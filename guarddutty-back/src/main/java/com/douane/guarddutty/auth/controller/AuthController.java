package com.douane.guarddutty.auth.controller;

import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.auth.dto.*;
import com.douane.guarddutty.auth.service.AuthService;
import com.douane.guarddutty.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * POST /api/auth/login
     * Corps : { matricule, password }
     * Réponse : { accessToken, passwordMustChange, user }
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(authService.login(req)));
    }

    /**
     * PUT /api/auth/change-password
     * Nécessite d'être authentifié (même avec passwordMustChange=true).
     */
    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody ChangePasswordRequest req) {
        authService.changePassword(currentUser.getId(), req);
        return ResponseEntity.ok(ApiResponse.ok("Mot de passe modifié avec succès"));
    }

    /**
     * POST /api/auth/logout
     * Invalide le token JWT côté serveur (blacklist).
     */
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @RequestHeader("Authorization") String authHeader) {
        authService.logout(authHeader);
        return ResponseEntity.ok(ApiResponse.ok("Déconnexion réussie"));
    }

    /**
     * POST /api/auth/admin
     * Crée un compte administrateur — réservé au Super Admin.
     */
    @PostMapping("/admin")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CreateAdminResponse>> createAdmin(
            @Valid @RequestBody CreateAdminRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(authService.createAdmin(req),
                "Compte administrateur créé"));
    }
}
