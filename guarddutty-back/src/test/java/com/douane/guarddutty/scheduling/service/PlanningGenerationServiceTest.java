package com.douane.guarddutty.scheduling.service;

import com.douane.guarddutty.TestEntityHelper;
import com.douane.guarddutty.admin.service.AuditService;
import com.douane.guarddutty.groups.domain.Group;
import com.douane.guarddutty.groups.domain.GroupMember;
import com.douane.guarddutty.groups.repository.GroupMemberRepository;
import com.douane.guarddutty.groups.repository.GroupRepository;
import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.promotions.repository.PromotionRepository;
import com.douane.guarddutty.rotation.service.RotationService;
import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.scheduling.dto.GeneratePlanningRequest;
import com.douane.guarddutty.scheduling.dto.GeneratePlanningResult;
import com.douane.guarddutty.scheduling.repository.DutyRepository;
import com.douane.guarddutty.settings.domain.SystemSettings;
import com.douane.guarddutty.settings.service.SettingsService;
import com.douane.guarddutty.shared.domain.DutyStatus;
import com.douane.guarddutty.shared.exception.ApiException;
import com.douane.guarddutty.students.domain.Student;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PlanningGenerationServiceTest {

    @Mock DutyRepository dutyRepo;
    @Mock GroupRepository groupRepo;
    @Mock GroupMemberRepository memberRepo;
    @Mock PromotionRepository promotionRepo;
    @Mock SettingsService settingsService;
    @Mock RotationService rotationService;
    @Mock AuditService auditService;

    @InjectMocks PlanningGenerationService service;

    UUID promotionId;
    Promotion promotion;
    Group groupA;
    Group groupB;
    SystemSettings settings;

    @BeforeEach
    void setUp() {
        promotionId = UUID.randomUUID();
        promotion = Promotion.builder().name("Promo 2024").code("P2024")
                .anneeScolaire("2024-2025").active(true).build();
        TestEntityHelper.setId(promotion, promotionId);
        groupA = Group.builder().promotion(promotion).name("G1").active(true).build();
        TestEntityHelper.setId(groupA, UUID.randomUUID());
        groupB = Group.builder().promotion(promotion).name("G2").active(true).build();
        TestEntityHelper.setId(groupB, UUID.randomUUID());
        settings = SystemSettings.builder()
                .promotion(promotion)
                .startHour(LocalTime.of(6, 0))
                .endHour(LocalTime.of(10, 0))
                .slotDuration(2)
                .planningDays(1)
                .build();
    }

    @Test
    void generate_createsCorrectNumberOfSlots() {
        when(settingsService.getOrCreateByPromotion(promotionId)).thenReturn(settings);
        when(groupRepo.findByPromotionIdAndActiveTrue(promotionId)).thenReturn(List.of(groupA, groupB));
        when(dutyRepo.findByPromotionIdAndStatus(promotionId, DutyStatus.PLANIFIEE)).thenReturn(List.of());
        when(dutyRepo.findByPromotionIdAndDateBetween(any(), any(), any())).thenReturn(List.of());
        when(memberRepo.findByGroupId(any())).thenReturn(List.of());

        GeneratePlanningRequest req = new GeneratePlanningRequest();
        req.setPromotionId(promotionId);
        req.setFromDate(LocalDate.of(2026, 5, 18));
        req.setForceOverwrite(false);

        GeneratePlanningResult result = service.generate(req);

        // 06h-10h avec créneaux de 120 min = 2 slots/jour × 1 jour = 2 duties
        assertEquals(2, result.getDutiesCreated());
        verify(dutyRepo, times(2)).save(any(Duty.class));
    }

    @Test
    void generate_rotatesGroupsInCircularQueue() {
        when(settingsService.getOrCreateByPromotion(promotionId)).thenReturn(settings);
        when(groupRepo.findByPromotionIdAndActiveTrue(promotionId)).thenReturn(List.of(groupA, groupB));
        when(dutyRepo.findByPromotionIdAndStatus(promotionId, DutyStatus.PLANIFIEE)).thenReturn(List.of());
        when(dutyRepo.findByPromotionIdAndDateBetween(any(), any(), any())).thenReturn(List.of());
        when(memberRepo.findByGroupId(any())).thenReturn(List.of());

        GeneratePlanningRequest req = new GeneratePlanningRequest();
        req.setPromotionId(promotionId);
        req.setFromDate(LocalDate.of(2026, 5, 18));
        req.setForceOverwrite(false);

        service.generate(req);

        ArgumentCaptor<Duty> captor = ArgumentCaptor.forClass(Duty.class);
        verify(dutyRepo, times(2)).save(captor.capture());
        List<Duty> saved = captor.getAllValues();
        assertEquals(groupA.getId(), saved.get(0).getGroup().getId());
        assertEquals(groupB.getId(), saved.get(1).getGroup().getId());
    }

    @Test
    void generate_forceOverwrite_deletesPlannedDuties() {
        Duty existing = Duty.builder()
                .promotion(promotion)
                .group(groupA)
                .date(LocalDate.of(2026, 5, 18))
                .startTime(LocalTime.of(6, 0))
                .endTime(LocalTime.of(8, 0))
                .status(DutyStatus.PLANIFIEE)
                .build();
        TestEntityHelper.setId(existing, UUID.randomUUID());

        when(settingsService.getOrCreateByPromotion(promotionId)).thenReturn(settings);
        when(groupRepo.findByPromotionIdAndActiveTrue(promotionId)).thenReturn(List.of(groupA));
        when(dutyRepo.findByPromotionIdAndDateBetween(eq(promotionId), any(), any()))
                .thenReturn(new ArrayList<>(List.of(existing)));
        when(dutyRepo.findByPromotionIdAndStatus(promotionId, DutyStatus.PLANIFIEE)).thenReturn(List.of());
        when(memberRepo.findByGroupId(any())).thenReturn(List.of());

        GeneratePlanningRequest req = new GeneratePlanningRequest();
        req.setPromotionId(promotionId);
        req.setFromDate(LocalDate.of(2026, 5, 18));
        req.setForceOverwrite(true);

        GeneratePlanningResult result = service.generate(req);

        assertEquals(1, result.getDutiesDeleted());
        verify(dutyRepo).delete(existing);
    }

    @Test
    void generate_noGroups_throwsApiException() {
        when(settingsService.getOrCreateByPromotion(promotionId)).thenReturn(settings);
        when(groupRepo.findByPromotionIdAndActiveTrue(promotionId)).thenReturn(List.of());

        GeneratePlanningRequest req = new GeneratePlanningRequest();
        req.setPromotionId(promotionId);
        req.setFromDate(LocalDate.now());
        req.setForceOverwrite(false);

        ApiException ex = assertThrows(ApiException.class, () -> service.generate(req));
        assertEquals("NO_GROUPS", ex.getCode());
    }
}
