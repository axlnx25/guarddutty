package com.douane.guarddutty.portal.service;

import com.douane.guarddutty.groups.domain.GroupMember;
import com.douane.guarddutty.groups.repository.GroupMemberRepository;
import com.douane.guarddutty.portal.dto.*;
import com.douane.guarddutty.rotation.domain.SideAssignment;
import com.douane.guarddutty.rotation.repository.SideAssignmentRepository;
import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.scheduling.repository.DutyRepository;
import com.douane.guarddutty.settings.service.SettingsService;
import com.douane.guarddutty.shared.domain.DutyStatus;
import com.douane.guarddutty.shared.domain.GuardSide;
import com.douane.guarddutty.shared.exception.ApiException;
import com.douane.guarddutty.students.domain.Student;
import com.douane.guarddutty.students.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PortalService {

    private final StudentRepository        studentRepo;
    private final DutyRepository           dutyRepo;
    private final SideAssignmentRepository sideRepo;
    private final GroupMemberRepository    memberRepo;
    private final SettingsService          settingsService;

    @Transactional(readOnly = true)
    public MyPortalDto getMyPortal(UUID userId) {
        Student student = studentRepo.findByUserId(userId)
                .orElseThrow(() -> new ApiException("STUDENT_NOT_FOUND",
                        "Profil élève introuvable", HttpStatus.NOT_FOUND));

        UUID promotionId = student.getPromotion().getId();
        UUID studentId   = student.getId();

        Optional<GroupMember> gm = memberRepo.findByStudentId(studentId);

        var settings = settingsService.getOrCreateByPromotion(promotionId);
        int slotsPerDay = Math.max(1,
                (settings.getEndHour().toSecondOfDay() - settings.getStartHour().toSecondOfDay())
                / 60 / (settings.getSlotDuration() * 60));

        long effectuees     = sideRepo.countByStudentIdAndStatus(studentId, DutyStatus.TERMINEE);
        long aVenir         = sideRepo.countByStudentIdAndStatus(studentId, DutyStatus.PLANIFIEE);
        long totalPlanifies = dutyRepo.countByPromotionIdAndStatus(promotionId, DutyStatus.PLANIFIEE);
        long annuleesMois   = countAnnuleesThisMonth(promotionId);

        MyDutyDto nextDuty = findNextDuty(studentId);

        return MyPortalDto.builder()
                .user(MyPortalDto.UserInfo.builder()
                        .id(student.getId())
                        .nom(student.getNom())
                        .prenom(student.getPrenom())
                        .role("ELEVE")
                        .build())
                .promotion(MyPortalDto.PromotionInfo.builder()
                        .id(student.getPromotion().getId())
                        .name(student.getPromotion().getName())
                        .code(student.getPromotion().getCode())
                        .groupSize(settings.getGroupSize())
                        .slotsPerCycle(slotsPerDay)
                        .build())
                .group(gm.map(m -> MyPortalDto.GroupInfo.builder()
                        .id(m.getGroup().getId())
                        .name(m.getGroup().getName())
                        .memberCount((int) memberRepo.countByGroupId(m.getGroup().getId()))
                        .build()).orElse(null))
                .stats(MyPortalDto.StatsInfo.builder()
                        .effectuees(effectuees)
                        .aVenir(aVenir)
                        .totalPlanifies(totalPlanifies)
                        .annuleesMois(annuleesMois)
                        .build())
                .nextDuty(nextDuty)
                .build();
    }

    @Transactional(readOnly = true)
    public Optional<CurrentDutyDto> getCurrentDuty(UUID promotionId) {
        return dutyRepo.findOngoingByPromotion(promotionId)
                .stream().findFirst()
                .map(duty -> {
                    List<SideAssignment> assignments = sideRepo.findByDutyId(duty.getId());

                    List<CurrentDutyDto.MemberInfo> north = filterSide(assignments, GuardSide.NORTH);
                    List<CurrentDutyDto.MemberInfo> south = filterSide(assignments, GuardSide.SOUTH);

                    return CurrentDutyDto.builder()
                            .id(duty.getId())
                            .groupName(duty.getGroup().getName())
                            .date(duty.getDate().toString())
                            .startTime(duty.getStartTime().toString())
                            .endTime(duty.getEndTime().toString())
                            .north(north)
                            .south(south)
                            .build();
                });
    }

    @Transactional(readOnly = true)
    public List<MyDutyDto> getMyDuties(UUID userId) {
        Student student = studentRepo.findByUserId(userId)
                .orElseThrow(() -> new ApiException("STUDENT_NOT_FOUND",
                        "Profil élève introuvable", HttpStatus.NOT_FOUND));

        return sideRepo.findAllByStudentId(student.getId()).stream()
                .map(this::toMyDutyDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PlanningSlotDto> getPlanning(UUID userId) {
        Student student = studentRepo.findByUserId(userId)
                .orElseThrow(() -> new ApiException("STUDENT_NOT_FOUND",
                        "Profil introuvable", HttpStatus.NOT_FOUND));

        UUID promotionId = student.getPromotion().getId();
        UUID studentId   = student.getId();
        LocalDate from   = LocalDate.now();

        Set<UUID> myDutyIds = sideRepo.findDutyIdsByStudentAndPromotion(
                studentId, promotionId, from);

        Map<UUID, GuardSide> mySides = sideRepo.findByStudentAndPromotion(
                studentId, promotionId, from).stream()
                .collect(Collectors.toMap(
                        sa -> sa.getDuty().getId(),
                        SideAssignment::getSide,
                        (a, b) -> a));

        List<Duty> duties = dutyRepo.findByPromotionIdAndDateGreaterThanEqualOrderByDateAscStartTimeAsc(
                promotionId, from);

        return duties.stream().map(duty -> {
            List<SideAssignment> assignments = sideRepo.findByDutyId(duty.getId());

            List<PlanningSlotDto.SlotMember> members = assignments.stream()
                    .map(a -> PlanningSlotDto.SlotMember.builder()
                            .studentId(a.getStudent().getId())
                            .nom(a.getStudent().getNom())
                            .prenom(a.getStudent().getPrenom())
                            .side(a.getSide())
                            .build())
                    .toList();

            return PlanningSlotDto.builder()
                    .id(duty.getId())
                    .date(duty.getDate().toString())
                    .startTime(duty.getStartTime().toString())
                    .endTime(duty.getEndTime().toString())
                    .groupId(duty.getGroup().getId())
                    .groupName(duty.getGroup().getName())
                    .status(duty.getStatus())
                    .isMyDuty(myDutyIds.contains(duty.getId()))
                    .mySide(mySides.get(duty.getId()))
                    .members(members)
                    .build();
        }).toList();
    }

    private long countAnnuleesThisMonth(UUID promotionId) {
        YearMonth current = YearMonth.now();
        return dutyRepo.findByPromotionIdAndStatus(promotionId, DutyStatus.ANNULEE)
                .stream()
                .filter(d -> YearMonth.from(d.getDate()).equals(current))
                .count();
    }

    private MyDutyDto findNextDuty(UUID studentId) {
        return sideRepo.findUpcomingForStudent(
                        studentId, DutyStatus.PLANIFIEE, LocalDate.now(),
                        PageRequest.of(0, 1))
                .stream()
                .findFirst()
                .map(this::toMyDutyDto)
                .orElse(null);
    }

    private MyDutyDto toMyDutyDto(SideAssignment sa) {
        return MyDutyDto.builder()
                .id(sa.getDuty().getId())
                .date(sa.getDuty().getDate().toString())
                .startTime(sa.getDuty().getStartTime().toString())
                .endTime(sa.getDuty().getEndTime().toString())
                .groupName(sa.getDuty().getGroup().getName())
                .status(sa.getDuty().getStatus())
                .side(sa.getSide())
                .build();
    }

    private List<CurrentDutyDto.MemberInfo> filterSide(
            List<SideAssignment> assignments, GuardSide side) {
        return assignments.stream()
                .filter(a -> a.getSide() == side)
                .map(a -> CurrentDutyDto.MemberInfo.builder()
                        .studentId(a.getStudent().getId())
                        .nom(a.getStudent().getNom())
                        .prenom(a.getStudent().getPrenom())
                        .build())
                .toList();
    }
}
