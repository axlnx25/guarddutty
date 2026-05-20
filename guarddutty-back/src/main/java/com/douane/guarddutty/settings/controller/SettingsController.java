package com.douane.guarddutty.settings.controller;

import com.douane.guarddutty.scheduling.dto.GeneratePlanningRequest;
import com.douane.guarddutty.scheduling.service.PlanningGenerationService;
import com.douane.guarddutty.settings.dto.SettingsDto;
import com.douane.guarddutty.settings.dto.UpdateSettingsRequest;
import com.douane.guarddutty.settings.service.SettingsService;
import com.douane.guarddutty.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/settings")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
public class SettingsController {

    private final SettingsService          settingsService;
    private final PlanningGenerationService planningService;

    /** GET /api/settings?promotionId= */
    @GetMapping
    public ResponseEntity<ApiResponse<SettingsDto>> get(
            @RequestParam UUID promotionId) {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.getByPromotion(promotionId)));
    }

    /**
     * PUT /api/settings?promotionId=
     * Sauvegarde les paramètres puis régénère le planning futur.
     */
    @PutMapping
    public ResponseEntity<ApiResponse<SettingsDto>> update(
            @RequestParam UUID promotionId,
            @Valid @RequestBody UpdateSettingsRequest req) {

        SettingsDto saved = settingsService.update(promotionId, req);

        // Régénère les créneaux PLANIFIEE à partir de demain
        try {
            var genReq = new GeneratePlanningRequest();
            genReq.setPromotionId(promotionId);
            genReq.setFromDate(LocalDate.now().plusDays(1));
            genReq.setForceOverwrite(true);
            var result = planningService.generate(genReq);
            log.info("Planning régénéré après mise à jour des settings : {} créneaux", result.getDutiesCreated());
        } catch (Exception e) {
            log.warn("Régénération planning après settings échouée : {}", e.getMessage());
        }

        return ResponseEntity.ok(ApiResponse.ok(saved,
                "Configuration sauvegardée — planning régénéré"));
    }
}
