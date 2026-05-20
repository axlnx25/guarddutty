package com.douane.guarddutty.admin.controller;

import com.douane.guarddutty.admin.service.AuditService;
import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.auth.dto.CreateAdminRequest;
import com.douane.guarddutty.auth.dto.CreateAdminResponse;
import com.douane.guarddutty.auth.repository.UserRepository;
import com.douane.guarddutty.auth.service.AuthService;
import com.douane.guarddutty.shared.domain.Role;
import com.douane.guarddutty.shared.dto.ApiResponse;
import com.douane.guarddutty.shared.exception.ApiException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final AuthService    authService;
    private final AuditService   auditService;
    private final PasswordEncoder passwordEncoder;

    /** GET /api/admin/users — liste des admins */
    @GetMapping("/users")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listAdmins() {
        var admins = userRepository.findByRoleIn(List.of(Role.ADMIN, Role.SUPER_ADMIN))
                .stream()
                .map(u -> Map.<String, Object>of(
                        "id",         u.getId(),
                        "matricule",  u.getMatricule(),
                        "role",       u.getRole(),
                        "isActive",   u.isActive(),
                        "lastLogin",  u.getLastLogin() != null ? u.getLastLogin().toString() : ""
                ))
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(admins));
    }

    /** POST /api/admin/users — créer un admin */
    @PostMapping("/users")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CreateAdminResponse>> createAdmin(
            @Valid @RequestBody CreateAdminRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(authService.createAdmin(req)));
    }

    /** PUT /api/admin/users/{id}/reset-password — réinitialiser le mot de passe */
    @PutMapping("/users/{id}/reset-password")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, String>>> resetPassword(
            @PathVariable UUID id) {
        String tempPassword = authService.resetPassword(id);
        return ResponseEntity.ok(ApiResponse.ok(
                Map.of("temporaryPassword", tempPassword),
                "Mot de passe réinitialisé"));
    }

    /** PUT /api/admin/users/{id} — activer/suspendre un admin */
    @PutMapping("/users/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> updateAdminStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, Boolean> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Admin", id.toString()));
        Boolean isActive = body.get("isActive");
        if (isActive != null) user.setActive(isActive);
        userRepository.save(user);
        auditService.log("ADMIN_STATUS_CHANGED", "User", id,
                Map.of("isActive", isActive != null ? isActive : ""));
        return ResponseEntity.ok(ApiResponse.ok("Statut mis à jour"));
    }

    /** GET /api/admin/audit-logs */
    @GetMapping("/audit-logs")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAuditLogs(
            @RequestParam(defaultValue = "0")   int page,
            @RequestParam(defaultValue = "50")  int size) {
        return ResponseEntity.ok(ApiResponse.ok(auditService.getAll(page, size)));
    }
}
