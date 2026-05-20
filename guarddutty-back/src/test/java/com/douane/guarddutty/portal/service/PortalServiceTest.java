package com.douane.guarddutty.portal.service;

import com.douane.guarddutty.TestEntityHelper;
import com.douane.guarddutty.groups.repository.GroupMemberRepository;
import com.douane.guarddutty.portal.dto.*;
import com.douane.guarddutty.rotation.domain.SideAssignment;
import com.douane.guarddutty.rotation.repository.SideAssignmentRepository;
import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.scheduling.repository.DutyRepository;
import com.douane.guarddutty.settings.domain.SystemSettings;
import com.douane.guarddutty.settings.service.SettingsService;
import com.douane.guarddutty.shared.domain.DutyStatus;
import com.douane.guarddutty.shared.domain.GuardSide;
import com.douane.guarddutty.students.domain.Student;
import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.groups.domain.Group;
import com.douane.guarddutty.students.repository.StudentRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;

import java.lang.reflect.Field;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PortalServiceTest {

    @Mock StudentRepository studentRepo;
    @Mock DutyRepository dutyRepo;
    @Mock SideAssignmentRepository sideRepo;
    @Mock GroupMemberRepository memberRepo;
    @Mock SettingsService settingsService;

    @InjectMocks PortalService portalService;

    UUID userId;
    UUID studentId;
    UUID promotionId;
    Student student;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        studentId = UUID.randomUUID();
        promotionId = UUID.randomUUID();
        Promotion promotion = Promotion.builder().name("Promo").code("P1").anneeScolaire("2024").build();
        TestEntityHelper.setId(promotion, promotionId);
        User user = User.builder().matricule("SECRET-MAT-001").build();
        TestEntityHelper.setId(user, userId);
        student = Student.builder()
                .user(user)
                .promotion(promotion)
                .nom("OUEDRAOGO")
                .prenom("Ali")
                .build();
        TestEntityHelper.setId(student, studentId);
    }

    @Test
    void getMyPortal_neverExposesMatricule() throws Exception {
        when(studentRepo.findByUserId(userId)).thenReturn(Optional.of(student));
        when(memberRepo.findByStudentId(studentId)).thenReturn(Optional.empty());
        when(settingsService.getOrCreateByPromotion(promotionId)).thenReturn(
                SystemSettings.builder()
                        .startHour(LocalTime.of(6, 0))
                        .endHour(LocalTime.of(18, 0))
                        .slotDuration(2)
                        .groupSize(4)
                        .build());
        when(sideRepo.countByStudentIdAndStatus(any(), any())).thenReturn(0L);
        when(dutyRepo.countByPromotionIdAndStatus(any(), any())).thenReturn(0L);
        when(dutyRepo.findByPromotionIdAndStatus(any(), eq(DutyStatus.ANNULEE))).thenReturn(List.of());
        when(sideRepo.findUpcomingForStudent(any(), any(), any(), any())).thenReturn(List.of());

        MyPortalDto portal = portalService.getMyPortal(userId);

        String json = new ObjectMapper().writeValueAsString(portal);
        assertFalse(json.toLowerCase().contains("matricule"),
                "Le matricule ne doit jamais apparaître dans MyPortalDto");
        assertNull(getFieldValue(portal.getUser(), "matricule"));
    }

    @Test
    void getPlanning_neverExposesMatriculeInSlotMembers() throws Exception {
        Group group = Group.builder().name("G1").promotion(student.getPromotion()).build();
        TestEntityHelper.setId(group, UUID.randomUUID());
        Duty duty = Duty.builder()
                .promotion(student.getPromotion())
                .group(group)
                .date(LocalDate.now())
                .startTime(LocalTime.of(6, 0))
                .endTime(LocalTime.of(8, 0))
                .status(DutyStatus.PLANIFIEE)
                .build();
        TestEntityHelper.setId(duty, UUID.randomUUID());

        Student other = Student.builder()
                .nom("TRAORE")
                .prenom("Awa")
                .user(User.builder().matricule("OTHER-MAT").build())
                .build();
        TestEntityHelper.setId(other, UUID.randomUUID());

        SideAssignment assignment = SideAssignment.builder()
                .duty(duty)
                .student(other)
                .side(GuardSide.NORTH)
                .build();

        when(studentRepo.findByUserId(userId)).thenReturn(Optional.of(student));
        when(sideRepo.findDutyIdsByStudentAndPromotion(any(), any(), any())).thenReturn(Set.of());
        when(sideRepo.findByStudentAndPromotion(any(), any(), any())).thenReturn(List.of());
        when(dutyRepo.findByPromotionIdAndDateGreaterThanEqualOrderByDateAscStartTimeAsc(any(), any()))
                .thenReturn(List.of(duty));
        when(sideRepo.findByDutyId(duty.getId())).thenReturn(List.of(assignment));

        List<PlanningSlotDto> planning = portalService.getPlanning(userId);

        String json = new ObjectMapper().writeValueAsString(planning);
        assertFalse(json.contains("OTHER-MAT"));
        assertFalse(json.toLowerCase().contains("matricule"));
        for (PlanningSlotDto slot : planning) {
            for (PlanningSlotDto.SlotMember m : slot.getMembers()) {
                assertNull(getFieldValue(m, "matricule"));
            }
        }
    }

    @Test
    void getCurrentDuty_neverExposesMatriculeInMemberInfo() throws Exception {
        Group group = Group.builder().name("G1").promotion(student.getPromotion()).build();
        TestEntityHelper.setId(group, UUID.randomUUID());
        Duty duty = Duty.builder()
                .promotion(student.getPromotion())
                .group(group)
                .date(LocalDate.now())
                .startTime(LocalTime.of(6, 0))
                .endTime(LocalTime.of(8, 0))
                .status(DutyStatus.EN_COURS)
                .build();
        TestEntityHelper.setId(duty, UUID.randomUUID());

        SideAssignment sa = SideAssignment.builder()
                .duty(duty)
                .student(student)
                .side(GuardSide.NORTH)
                .build();

        when(dutyRepo.findOngoingByPromotion(promotionId)).thenReturn(List.of(duty));
        when(sideRepo.findByDutyId(duty.getId())).thenReturn(List.of(sa));

        Optional<CurrentDutyDto> current = portalService.getCurrentDuty(promotionId);

        assertTrue(current.isPresent());
        String json = new ObjectMapper().writeValueAsString(current.get());
        assertFalse(json.contains("SECRET-MAT-001"));
        assertFalse(json.toLowerCase().contains("matricule"));
        for (CurrentDutyDto.MemberInfo m : current.get().getNorth()) {
            assertNull(getFieldValue(m, "matricule"));
        }
    }

    private Object getFieldValue(Object obj, String fieldName) {
        if (obj == null) return null;
        try {
            Field f = obj.getClass().getDeclaredField(fieldName);
            f.setAccessible(true);
            return f.get(obj);
        } catch (NoSuchFieldException e) {
            return null;
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
