package com.douane.guarddutty.portal.controller;

import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.portal.dto.*;
import com.douane.guarddutty.portal.service.PortalService;
import com.douane.guarddutty.shared.dto.ApiResponse;
import com.douane.guarddutty.students.repository.StudentRepository;
import com.douane.guarddutty.shared.exception.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/portal")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ELEVE')")
public class PortalController {

    private final PortalService     portalService;
    private final StudentRepository studentRepo;

    /**
     * GET /api/portal/me
     * Tableau de bord complet de l'élève connecté.
     * Jamais de matricule dans la réponse.
     */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<MyPortalDto>> getMe(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.ok(portalService.getMyPortal(user.getId())));
    }

    /**
     * GET /api/portal/current-duty
     * Permanence en cours pour la promotion de l'élève.
     * Retourne null si aucune en cours.
     * Polling 30s côté frontend.
     */
    @GetMapping("/current-duty")
    public ResponseEntity<ApiResponse<CurrentDutyDto>> getCurrentDuty(
            @AuthenticationPrincipal User user) {
        UUID promotionId = resolvePromotionId(user.getId());
        Optional<CurrentDutyDto> duty = portalService.getCurrentDuty(promotionId);
        return ResponseEntity.ok(ApiResponse.ok(duty.orElse(null)));
    }

    /**
     * GET /api/portal/my-duties
     * Historique des permanences personnelles de l'élève.
     */
    @GetMapping("/my-duties")
    public ResponseEntity<ApiResponse<List<MyDutyDto>>> getMyDuties(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.ok(portalService.getMyDuties(user.getId())));
    }

    /**
     * GET /api/planning (partagé avec l'admin — voir PlanningController)
     * Ici on expose la vue planning filtrée pour l'élève via /portal/planning
     */
    @GetMapping("/planning")
    public ResponseEntity<ApiResponse<List<PlanningSlotDto>>> getPlanning(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.ok(portalService.getPlanning(user.getId())));
    }

    // ── Helper ────────────────────────────────────────────────

    private UUID resolvePromotionId(UUID userId) {
        return studentRepo.findByUserId(userId)
                .map(s -> s.getPromotion().getId())
                .orElseThrow(() -> new ApiException("STUDENT_NOT_FOUND",
                        "Profil élève introuvable", HttpStatus.NOT_FOUND));
    }
}
