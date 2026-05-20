package com.douane.guarddutty.scheduling.service;

import com.douane.guarddutty.admin.service.AuditService;
import com.douane.guarddutty.notifications.service.NotificationService;
import com.douane.guarddutty.rotation.domain.SideAssignment;
import com.douane.guarddutty.rotation.service.RotationService;
import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.scheduling.dto.DutyDto;
import com.douane.guarddutty.scheduling.repository.DutyRepository;
import com.douane.guarddutty.shared.domain.DutyStatus;
import com.douane.guarddutty.shared.exception.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PlanningService {

    private final DutyRepository         dutyRepo;
    private final RotationService        rotationService;
    private final NotificationService    notifService;
    private final AuditService           auditService;

    @Transactional(readOnly = true)
    public List<DutyDto> findAll(UUID promotionId, DutyStatus status) {
        if (promotionId == null) {
            throw new ApiException("PROMOTION_ID_REQUIRED",
                    "Le paramètre promotionId est obligatoire",
                    HttpStatus.BAD_REQUEST, "promotionId");
        }

        List<Duty> duties;
        if (status != null) {
            duties = dutyRepo.findByPromotionIdAndStatus(promotionId, status);
        } else {
            LocalDate today = LocalDate.now();
            duties = dutyRepo.findByPromotionIdAndDateBetween(
                    promotionId, today.minusDays(30), today.plusDays(60));
        }
        return duties.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public DutyDto findById(UUID id) {
        return toDto(getOrThrow(id));
    }

    @Transactional
    public void cancel(UUID id) {
        Duty duty = getOrThrow(id);
        if (duty.getStatus() != DutyStatus.PLANIFIEE) {
            throw ApiException.dutyCantBeCancelled(duty.getStatus().name());
        }
        duty.setStatus(DutyStatus.ANNULEE);
        dutyRepo.save(duty);

        notifService.sendCancellationNotice(duty);

        auditService.log("DUTY_CANCELLED", "Duty", id,
                Map.of("date", duty.getDate().toString(),
                        "group", duty.getGroup().getName()));
    }

    // ── Helpers ───────────────────────────────────────────────

    private Duty getOrThrow(UUID id) {
        return dutyRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Duty", id.toString()));
    }

    private DutyDto toDto(Duty duty) {
        List<SideAssignment> assignments = rotationService.getAssignments(duty.getId());
        return DutyDto.builder()
                .id(duty.getId())
                .promotionId(duty.getPromotion().getId())
                .promotionName(duty.getPromotion().getName())
                .groupId(duty.getGroup().getId())
                .groupName(duty.getGroup().getName())
                .date(duty.getDate().toString())
                .startTime(duty.getStartTime().toString())
                .endTime(duty.getEndTime().toString())
                .status(duty.getStatus())
                .assignments(assignments.stream()
                        .map(a -> DutyDto.AssignmentDto.builder()
                                .studentId(a.getStudent().getId())
                                .nom(a.getStudent().getNom())
                                .prenom(a.getStudent().getPrenom())
                                .side(a.getSide())
                                .build())
                        .toList())
                .build();
    }
}
