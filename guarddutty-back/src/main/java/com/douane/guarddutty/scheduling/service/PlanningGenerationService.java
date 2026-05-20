package com.douane.guarddutty.scheduling.service;

import com.douane.guarddutty.admin.service.AuditService;
import com.douane.guarddutty.groups.domain.Group;
import com.douane.guarddutty.groups.domain.GroupMember;
import com.douane.guarddutty.groups.repository.GroupMemberRepository;
import com.douane.guarddutty.groups.repository.GroupRepository;
import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.promotions.repository.PromotionRepository;
import com.douane.guarddutty.rotation.service.RotationService;
import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.scheduling.dto.GeneratePlanningRequest;
import com.douane.guarddutty.scheduling.dto.GeneratePlanningResult;
import com.douane.guarddutty.scheduling.repository.DutyRepository;
import com.douane.guarddutty.settings.domain.SystemSettings;
import com.douane.guarddutty.settings.service.SettingsService;
import com.douane.guarddutty.shared.domain.DutyStatus;
import com.douane.guarddutty.shared.exception.ApiException;
import com.douane.guarddutty.students.domain.Student;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;

/**
 * Moteur de génération du planning des permanences.
 *
 * Algorithme :
 *  1. Charger les paramètres de la promotion (SystemSettings)
 *  2. Charger les groupes actifs avec leurs membres
 *  3. Supprimer les créneaux PLANIFIEE futurs si forceOverwrite=true
 *  4. Pour chaque jour de l'horizon, pour chaque créneau horaire :
 *     - Prendre le groupe suivant dans la file circulaire
 *     - Créer un Duty
 *     - Appeler RotationService pour assigner les positions N/S
 *  5. Retourner le résumé
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PlanningGenerationService {

    private final DutyRepository        dutyRepo;
    private final GroupRepository       groupRepo;
    private final GroupMemberRepository memberRepo;
    private final PromotionRepository   promotionRepo;
    private final SettingsService       settingsService;
    private final RotationService       rotationService;
    private final AuditService          auditService;

    @Transactional
    public GeneratePlanningResult generate(GeneratePlanningRequest req) {
        UUID promotionId = req.getPromotionId();

        // Charger la configuration de la promotion
        SystemSettings settings = settingsService.getOrCreateByPromotion(promotionId);

        // Vérifier qu'il y a des groupes actifs
        List<Group> groups = groupRepo.findByPromotionIdAndActiveTrue(promotionId);
        if (groups.isEmpty()) {
            throw new ApiException("NO_GROUPS",
                    "Aucun groupe actif trouvé pour cette promotion",
                    org.springframework.http.HttpStatus.UNPROCESSABLE_ENTITY);
        }

        // Supprimer les planifiés futurs si demandé
        int deleted = 0;
        if (req.isForceOverwrite()) {
            deleted = dutyRepo.findByPromotionIdAndDateBetween(
                    promotionId, req.getFromDate(),
                    req.getFromDate().plusDays(settings.getPlanningDays()))
                    .stream()
                    .filter(d -> d.getStatus() == DutyStatus.PLANIFIEE)
                    .mapToInt(d -> { dutyRepo.delete(d); return 1; })
                    .sum();
        }

        // Déterminer le point de départ de la file circulaire
        // On reprend là où on s'est arrêté (dernier groupe planifié)
        int startGroupIndex = findStartGroupIndex(groups, promotionId);

        // Générer les créneaux
        int slotsPerDay = computeSlotsPerDay(settings);
        LocalDate endDate = req.getFromDate().plusDays(settings.getPlanningDays() - 1L);

        int totalCreated = 0;
        int groupIndex   = startGroupIndex;
        int daysPlanned  = 0;

        for (LocalDate day = req.getFromDate(); !day.isAfter(endDate); day = day.plusDays(1)) {
            daysPlanned++;
            for (int slot = 0; slot < slotsPerDay; slot++) {
                Group group = groups.get(groupIndex % groups.size());
                groupIndex++;

                LocalTime startTime = settings.getStartHour()
                        .plusHours((long) slot * settings.getSlotDuration());
                LocalTime endTime   = startTime
                        .plusHours(settings.getSlotDuration());

                // Ne pas créer si un créneau existe déjà (date + groupe + heure)
                if (dutyExists(promotionId, group.getId(), day, startTime)) continue;

                Duty duty = Duty.builder()
                        .promotion(group.getPromotion())
                        .group(group)
                        .date(day)
                        .startTime(startTime)
                        .endTime(endTime)
                        .status(DutyStatus.PLANIFIEE)
                        .build();
                dutyRepo.save(duty);

                // Assigner les positions N/S
                List<Student> members = memberRepo.findByGroupId(group.getId())
                        .stream().map(GroupMember::getStudent).toList();

                if (!members.isEmpty()) {
                    rotationService.assignSides(duty, members, promotionId);
                }

                totalCreated++;
            }
        }

        auditService.log("PLANNING_GENERATED", "Duty", promotionId,
                Map.of("dutiesCreated", totalCreated, "dutiesDeleted", deleted,
                        "fromDate", req.getFromDate().toString()));

        log.info("Planning généré — promotion={}, créneaux={}, jours={}",
                promotionId, totalCreated, daysPlanned);

        return GeneratePlanningResult.builder()
                .dutiesCreated(totalCreated)
                .dutiesDeleted(deleted)
                .daysPlanned(daysPlanned)
                .build();
    }

    @Transactional
    public List<GeneratePlanningResult> generateAll() {
        LocalDate fromDate = LocalDate.now();
        return promotionRepo.findByActiveTrue().stream()
                .map(promotion -> generateForPromotion(promotion, fromDate))
                .toList();
    }

    private GeneratePlanningResult generateForPromotion(Promotion promotion, LocalDate fromDate) {
        try {
            GeneratePlanningRequest req = new GeneratePlanningRequest();
            req.setPromotionId(promotion.getId());
            req.setFromDate(fromDate);
            req.setForceOverwrite(false);
            return generate(req);
        } catch (Exception e) {
            log.error("Erreur génération planning promotion {} : {}",
                    promotion.getId(), e.getMessage());
            return GeneratePlanningResult.builder()
                    .dutiesCreated(0)
                    .dutiesDeleted(0)
                    .daysPlanned(0)
                    .build();
        }
    }

    // ── Helpers ───────────────────────────────────────────────

    private int computeSlotsPerDay(SystemSettings s) {
        int totalMinutes = (int) (s.getEndHour().toSecondOfDay() - s.getStartHour().toSecondOfDay()) / 60;
        return Math.max(1, totalMinutes / (s.getSlotDuration() * 60));
    }

    /**
     * Trouve le prochain index de groupe à utiliser en se basant
     * sur le dernier créneau PLANIFIEE créé pour cette promotion.
     */
    private int findStartGroupIndex(List<Group> groups, UUID promotionId) {
        List<Duty> recent = dutyRepo.findByPromotionIdAndStatus(promotionId, DutyStatus.PLANIFIEE);
        if (recent.isEmpty()) return 0;

        // Trier par date/heure descending et trouver le dernier groupe utilisé
        recent.sort(Comparator.comparing(Duty::getDate)
                .thenComparing(Duty::getStartTime).reversed());
        UUID lastGroupId = recent.get(0).getGroup().getId();

        for (int i = 0; i < groups.size(); i++) {
            if (groups.get(i).getId().equals(lastGroupId)) {
                return (i + 1) % groups.size();
            }
        }
        return 0;
    }

    private boolean dutyExists(UUID promotionId, UUID groupId, LocalDate date, LocalTime startTime) {
        return dutyRepo.findByPromotionIdAndDateBetween(promotionId, date, date)
                .stream()
                .anyMatch(d -> d.getGroup().getId().equals(groupId)
                        && d.getStartTime().equals(startTime));
    }
}
