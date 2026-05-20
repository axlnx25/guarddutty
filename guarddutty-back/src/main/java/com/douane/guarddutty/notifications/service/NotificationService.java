package com.douane.guarddutty.notifications.service;

import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.auth.repository.UserRepository;
import com.douane.guarddutty.groups.repository.GroupRepository;
import com.douane.guarddutty.groups.repository.GroupMemberRepository;
import com.douane.guarddutty.notifications.domain.Notification;
import com.douane.guarddutty.notifications.domain.NotificationRead;
import com.douane.guarddutty.notifications.dto.NotificationDto;
import com.douane.guarddutty.notifications.dto.SendNotificationRequest;
import com.douane.guarddutty.notifications.repository.NotificationReadRepository;
import com.douane.guarddutty.notifications.repository.NotificationRepository;
import com.douane.guarddutty.promotions.repository.PromotionRepository;
import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.shared.exception.ApiException;
import com.douane.guarddutty.students.domain.Student;
import com.douane.guarddutty.students.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository     notifRepo;
    private final NotificationReadRepository readRepo;
    private final StudentRepository          studentRepo;
    private final GroupRepository            groupRepo;
    private final GroupMemberRepository      memberRepo;
    private final PromotionRepository        promotionRepo;
    private final UserRepository             userRepo;

    // ── Lecture (portail élève) ───────────────────────────────

    @Transactional(readOnly = true)
    public List<NotificationDto> getForStudent(UUID studentId) {
        Student student = studentRepo.findById(studentId)
                .orElseThrow(() -> ApiException.notFound("Student", studentId.toString()));

        UUID promotionId = student.getPromotion().getId();
        UUID groupId = memberRepo.findByStudentId(studentId)
                .map(m -> m.getGroup().getId())
                .orElse(null);

        List<Notification> notifs = notifRepo.findForStudent(promotionId, groupId, studentId);
        Set<UUID> readIds = readRepo.findReadNotificationIdsByStudentId(studentId);

        return notifs.stream()
                .map(n -> NotificationDto.builder()
                        .id(n.getId())
                        .title(n.getTitle())
                        .body(n.getMessage())
                        .type(n.getType())
                        .read(readIds.contains(n.getId()))
                        .createdAt(n.getCreatedAt().toString())
                        .build())
                .toList();
    }

    @Transactional(readOnly = true)
    public long countUnread(UUID studentId) {
        List<NotificationDto> all = getForStudent(studentId);
        return all.stream().filter(n -> !n.isRead()).count();
    }

    // ── Marquer lue ───────────────────────────────────────────

    @Transactional
    public void markRead(UUID notificationId, UUID studentId) {
        if (readRepo.existsByNotificationIdAndStudentId(notificationId, studentId)) return;

        Notification notif = notifRepo.findById(notificationId)
                .orElseThrow(() -> ApiException.notFound("Notification", notificationId.toString()));
        Student student = studentRepo.findById(studentId)
                .orElseThrow(() -> ApiException.notFound("Student", studentId.toString()));

        readRepo.save(NotificationRead.builder()
                .notification(notif)
                .student(student)
                .build());
    }

    // ── Envoi (admin) ─────────────────────────────────────────

    @Transactional
    public void send(SendNotificationRequest req) {
        User currentUser = getCurrentUser();

        var builder = Notification.builder()
                .title(req.getTitle().trim())
                .message(req.getMessage().trim())
                .type(req.getType())
                .recipientScope(req.getRecipientScope())
                .sentBy(currentUser);

        if (req.getPromotionId() != null) {
            builder.promotion(promotionRepo.findById(req.getPromotionId())
                    .orElseThrow(() -> ApiException.promotionNotFound(req.getPromotionId().toString())));
        }
        if (req.getGroupId() != null) {
            builder.group(groupRepo.findById(req.getGroupId())
                    .orElseThrow(() -> ApiException.notFound("Group", req.getGroupId().toString())));
        }
        if (req.getRecipientId() != null) {
            builder.recipient(studentRepo.findById(req.getRecipientId())
                    .orElseThrow(() -> ApiException.notFound("Student", req.getRecipientId().toString())));
        }

        notifRepo.save(builder.build());
        log.info("Notification envoyée : '{}' scope={}", req.getTitle(), req.getRecipientScope());
    }

    // ── Rappels automatiques (appelé par le Scheduler) ────────

    @Transactional
    public void sendDutyReminder(Duty duty) {
        var members = memberRepo.findByGroupId(duty.getGroup().getId());
        if (members.isEmpty()) return;

        String title   = "Permanence dans " + duty.getGroup().getPromotion().getName();
        String message = String.format(
                "Votre groupe %s est en permanence de %s à %s. Présentez-vous à la guérite.",
                duty.getGroup().getName(),
                duty.getStartTime(), duty.getEndTime());

        var notif = Notification.builder()
                .title(title)
                .message(message)
                .type(com.douane.guarddutty.shared.domain.NotificationType.RAPPEL)
                .recipientScope(com.douane.guarddutty.shared.domain.RecipientScope.GROUP)
                .promotion(duty.getPromotion())
                .group(duty.getGroup())
                .build();

        notifRepo.save(notif);
        log.info("Rappel envoyé pour duty {} — groupe {}", duty.getId(), duty.getGroup().getName());
    }

    @Transactional
    public void sendCancellationNotice(Duty duty) {
        String message = String.format(
                "Le créneau de permanence du %s (%s–%s) pour le groupe %s a été annulé.",
                duty.getDate(), duty.getStartTime(), duty.getEndTime(),
                duty.getGroup().getName());

        Notification notif = Notification.builder()
                .title("Permanence annulée")
                .message(message)
                .type(com.douane.guarddutty.shared.domain.NotificationType.ANNONCE)
                .recipientScope(com.douane.guarddutty.shared.domain.RecipientScope.GROUP)
                .promotion(duty.getPromotion())
                .group(duty.getGroup())
                .build();

        notifRepo.save(notif);
    }

    // ── Helpers ───────────────────────────────────────────────

    private User getCurrentUser() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof User u) return u;
        throw new ApiException("UNAUTHORIZED", "Authentification requise",
                org.springframework.http.HttpStatus.UNAUTHORIZED);
    }
}
