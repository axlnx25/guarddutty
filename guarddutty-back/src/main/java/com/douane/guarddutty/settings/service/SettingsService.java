package com.douane.guarddutty.settings.service;

import com.douane.guarddutty.admin.service.AuditService;
import com.douane.guarddutty.promotions.repository.PromotionRepository;
import com.douane.guarddutty.settings.domain.SystemSettings;
import com.douane.guarddutty.settings.dto.SettingsDto;
import com.douane.guarddutty.settings.dto.UpdateSettingsRequest;
import com.douane.guarddutty.settings.mapper.SettingsMapper;
import com.douane.guarddutty.settings.repository.SettingsRepository;
import com.douane.guarddutty.shared.exception.ApiException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class SettingsService {

    private final SettingsRepository  settingsRepo;
    private final PromotionRepository promotionRepo;
    private final SettingsMapper      mapper;
    private final AuditService        auditService;

    @Transactional(readOnly = true)
    public SettingsDto getByPromotion(UUID promotionId) {
        return settingsRepo.findByPromotionId(promotionId)
                .map(mapper::toDto)
                .orElseThrow(() -> ApiException.promotionHasNoConfig(promotionId.toString()));
    }

    /**
     * Récupère les settings ou crée des settings par défaut si inexistants.
     * Utilisé par le PlanningGenerationService.
     */
    @Transactional
    public SystemSettings getOrCreateByPromotion(UUID promotionId) {
        return settingsRepo.findByPromotionId(promotionId)
                .orElseGet(() -> {
                    var promotion = promotionRepo.findById(promotionId)
                            .orElseThrow(() -> ApiException.promotionNotFound(promotionId.toString()));
                    var defaults = SystemSettings.builder().promotion(promotion).build();
                    return settingsRepo.save(defaults);
                });
    }

    @Transactional
    public SettingsDto update(UUID promotionId, UpdateSettingsRequest req) {
        SystemSettings settings = settingsRepo.findByPromotionId(promotionId)
                .orElseGet(() -> {
                    var promotion = promotionRepo.findById(promotionId)
                            .orElseThrow(() -> ApiException.promotionNotFound(promotionId.toString()));
                    return SystemSettings.builder().promotion(promotion).build();
                });

        LocalTime start = LocalTime.parse(req.getStartHour());
        LocalTime end   = LocalTime.parse(req.getEndHour());

        if (!end.isAfter(start)) {
            throw new ApiException("INVALID_HOURS",
                    "L'heure de fin doit être après l'heure de début",
                    HttpStatus.BAD_REQUEST, "endHour");
        }

        int totalMinutes = (int) (end.toSecondOfDay() - start.toSecondOfDay()) / 60;
        int slotDurationMinutes = req.getSlotDuration() * 60;
        if (totalMinutes < slotDurationMinutes) {
            throw new ApiException("INVALID_SLOT_DURATION",
                    "La durée du créneau dépasse la plage horaire disponible",
                    HttpStatus.BAD_REQUEST, "slotDuration");
        }

        settings.setStartHour(start);
        settings.setEndHour(end);
        settings.setSlotDuration(req.getSlotDuration());
        settings.setGroupSize(req.getGroupSize());
        settings.setAlertDelay(req.getAlertDelay());
        settings.setPlanningDays(req.getPlanningDays());

        settingsRepo.save(settings);

        auditService.log("SETTINGS_UPDATED", "SystemSettings", settings.getId(),
                Map.of("promotionId", promotionId, "slotDuration", req.getSlotDuration()));

        return mapper.toDto(settings);
    }
}
