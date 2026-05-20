package com.douane.guarddutty.scheduling.controller;

import com.douane.guarddutty.scheduling.dto.*;
import com.douane.guarddutty.scheduling.service.PlanningGenerationService;
import com.douane.guarddutty.scheduling.service.PlanningService;
import com.douane.guarddutty.shared.domain.DutyStatus;
import com.douane.guarddutty.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/planning")
@RequiredArgsConstructor
public class PlanningController {

    private final PlanningService           planningService;
    private final PlanningGenerationService generationService;

    /**
     * GET /api/planning?promotionId=&status=
     * Accessible : ELEVE (sa promo), ADMIN, SUPER_ADMIN
     */
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<DutyDto>>> getAll(
            @RequestParam(required = false) UUID       promotionId,
            @RequestParam(required = false) DutyStatus status) {
        return ResponseEntity.ok(ApiResponse.ok(planningService.findAll(promotionId, status)));
    }

    /** GET /api/planning/{id} */
    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<DutyDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(planningService.findById(id)));
    }

    /**
     * POST /api/planning/generate
     * Admin uniquement — génère le planning pour une promotion
     */
    @PostMapping("/generate")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<GeneratePlanningResult>> generate(
            @Valid @RequestBody GeneratePlanningRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(
                generationService.generate(req), "Planning généré avec succès"));
    }

    /**
     * POST /api/planning/generate-all
     * Super Admin — régénère le planning de toutes les promotions actives
     */
    @PostMapping("/generate-all")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<GeneratePlanningResult>>> generateAll() {
        return ResponseEntity.ok(ApiResponse.ok(
                generationService.generateAll(), "Régénération globale terminée"));
    }

    /**
     * PUT /api/planning/{id}/cancel
     * Annule un créneau PLANIFIEE uniquement
     */
    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> cancel(@PathVariable UUID id) {
        planningService.cancel(id);
        return ResponseEntity.ok(ApiResponse.ok("Créneau annulé"));
    }
}
