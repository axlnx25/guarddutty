package com.douane.guarddutty.notifications.controller;

import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.notifications.dto.NotificationDto;
import com.douane.guarddutty.notifications.dto.SendNotificationRequest;
import com.douane.guarddutty.notifications.service.NotificationService;
import com.douane.guarddutty.shared.dto.ApiResponse;
import com.douane.guarddutty.students.repository.StudentRepository;
import com.douane.guarddutty.shared.exception.ApiException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notifService;
    private final StudentRepository   studentRepo;

    /**
     * GET /api/notifications
     * Retourne les notifications de l'élève connecté.
     */
    @GetMapping
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<ApiResponse<List<NotificationDto>>> getMyNotifications(
            @AuthenticationPrincipal User user) {
        UUID studentId = resolveStudentId(user);
        return ResponseEntity.ok(ApiResponse.ok(notifService.getForStudent(studentId)));
    }

    /**
     * GET /api/notifications/unread-count
     * Polling 30s par le frontend pour le badge navbar.
     */
    @GetMapping("/unread-count")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(
            @AuthenticationPrincipal User user) {
        UUID studentId = resolveStudentId(user);
        return ResponseEntity.ok(ApiResponse.ok(notifService.countUnread(studentId)));
    }

    /**
     * PUT /api/notifications/{id}/read
     * Marque une notification comme lue.
     */
    @PutMapping("/{id}/read")
    @PreAuthorize("hasRole('ELEVE')")
    public ResponseEntity<ApiResponse<Void>> markRead(
            @PathVariable UUID id,
            @AuthenticationPrincipal User user) {
        UUID studentId = resolveStudentId(user);
        notifService.markRead(id, studentId);
        return ResponseEntity.ok(ApiResponse.ok("Notification lue"));
    }

    /**
     * POST /api/notifications
     * Envoi d'un message administratif — Admin uniquement.
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> send(
            @Valid @RequestBody SendNotificationRequest req) {
        notifService.send(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Message envoyé"));
    }

    // ── Helper ────────────────────────────────────────────────

    private UUID resolveStudentId(User user) {
        return studentRepo.findByUserId(user.getId())
                .map(s -> s.getId())
                .orElseThrow(() -> new ApiException("STUDENT_NOT_FOUND",
                        "Profil élève introuvable", HttpStatus.NOT_FOUND));
    }
}
