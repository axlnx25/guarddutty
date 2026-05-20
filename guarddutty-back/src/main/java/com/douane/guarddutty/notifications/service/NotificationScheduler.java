package com.douane.guarddutty.notifications.service;

import com.douane.guarddutty.promotions.repository.PromotionRepository;
import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.scheduling.repository.DutyRepository;
import com.douane.guarddutty.settings.service.SettingsService;
import com.douane.guarddutty.shared.domain.DutyStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
 * Tâche planifiée — tourne toutes les 60 secondes.
 *
 * Pour chaque promotion active :
 *   1. Charge l'alertDelay de la promotion
 *   2. Trouve les créneaux PLANIFIEE dont l'heure de début
 *      est dans les prochaines alertDelay minutes
 *   3. Les passe EN_COURS
 *   4. Envoie les rappels aux membres du groupe
 *
 * Marque également EN_COURS → TERMINEE les créneaux dont l'heure de fin est passée.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationScheduler {

    private final PromotionRepository   promotionRepo;
    private final DutyRepository        dutyRepo;
    private final SettingsService       settingsService;
    private final NotificationService   notifService;

    @Scheduled(fixedRateString = "${app.scheduler.check-interval-ms:60000}")
    @Transactional
    public void checkDuties() {
        LocalDate today = LocalDate.now();
        LocalTime now   = LocalTime.now();

        promotionRepo.findByActiveTrue().forEach(promotion -> {
            try {
                processPromotion(promotion.getId(), today, now);
            } catch (Exception e) {
                log.error("Erreur scheduler pour promotion {} : {}",
                        promotion.getId(), e.getMessage());
            }
        });
    }

    private void processPromotion(java.util.UUID promotionId,
                                   LocalDate today, LocalTime now) {

        int alertDelay;
        try {
            alertDelay = settingsService.getOrCreateByPromotion(promotionId).getAlertDelay();
        } catch (Exception e) {
            alertDelay = 15; // défaut si pas de config
        }

        LocalTime alertThreshold = now.plusMinutes(alertDelay);

        // PLANIFIEE → EN_COURS (si l'heure de début est atteinte ou dans alertDelay minutes)
        List<Duty> starting = dutyRepo.findDutiesStartingBefore(
                promotionId, today, alertThreshold);

        for (Duty duty : starting) {
            if (duty.getStatus() == DutyStatus.PLANIFIEE) {
                duty.setStatus(DutyStatus.EN_COURS);
                dutyRepo.save(duty);
                notifService.sendDutyReminder(duty);
                log.debug("Duty {} passée EN_COURS — groupe {}",
                        duty.getId(), duty.getGroup().getName());
            }
        }

        // EN_COURS → TERMINEE (si l'heure de fin est dépassée)
        List<Duty> ongoing = dutyRepo.findOngoingByPromotion(promotionId);
        for (Duty duty : ongoing) {
            boolean finishedToday = duty.getDate().equals(today)
                    && duty.getEndTime().isBefore(now);
            boolean finishedYesterday = duty.getDate().isBefore(today);

            if (finishedToday || finishedYesterday) {
                duty.setStatus(DutyStatus.TERMINEE);
                dutyRepo.save(duty);
                log.debug("Duty {} passée TERMINEE", duty.getId());
            }
        }
    }
}
