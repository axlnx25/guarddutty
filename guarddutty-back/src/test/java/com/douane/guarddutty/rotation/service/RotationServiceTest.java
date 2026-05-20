package com.douane.guarddutty.rotation.service;

import com.douane.guarddutty.TestEntityHelper;
import com.douane.guarddutty.groups.domain.Group;
import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.rotation.domain.SideAssignment;
import com.douane.guarddutty.rotation.repository.SideAssignmentRepository;
import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.shared.domain.GuardSide;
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
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RotationServiceTest {

    @Mock SideAssignmentRepository sideAssignmentRepo;

    @InjectMocks RotationService rotationService;

    UUID promotionId;
    UUID groupId;
    Group group;
    Duty duty;
    List<Student> members;

    @BeforeEach
    void setUp() {
        promotionId = UUID.randomUUID();
        groupId = UUID.randomUUID();
        Promotion promotion = Promotion.builder().name("P").code("C").anneeScolaire("2024").build();
        TestEntityHelper.setId(promotion, promotionId);
        group = Group.builder().promotion(promotion).name("G1").build();
        TestEntityHelper.setId(group, groupId);
        duty = Duty.builder()
                .group(group)
                .promotion(promotion)
                .date(LocalDate.now())
                .startTime(LocalTime.of(6, 0))
                .endTime(LocalTime.of(8, 0))
                .build();
        TestEntityHelper.setId(duty, UUID.randomUUID());
        members = List.of(
                student("S1"), student("S2"), student("S3"), student("S4"));
    }

    private Student student(String suffix) {
        Student s = Student.builder()
                .nom("NOM" + suffix)
                .prenom("Prenom" + suffix)
                .build();
        TestEntityHelper.setId(s, UUID.randomUUID());
        return s;
    }

    @Test
    void firstPassage_splitsNorthAndSouth() {
        when(sideAssignmentRepo.findLastSideForStudent(any(), any(), any()))
                .thenReturn(Optional.empty());

        rotationService.assignSides(duty, members, promotionId);

        ArgumentCaptor<List<SideAssignment>> captor = ArgumentCaptor.forClass(List.class);
        verify(sideAssignmentRepo).saveAll(captor.capture());
        List<SideAssignment> saved = captor.getValue();

        long north = saved.stream().filter(a -> a.getSide() == GuardSide.NORTH).count();
        long south = saved.stream().filter(a -> a.getSide() == GuardSide.SOUTH).count();
        assertEquals(2, north);
        assertEquals(2, south);
    }

    @Test
    void secondPassage_invertsPositions() {
        // Premier passage simulé : tous NORTH
        when(sideAssignmentRepo.findLastSideForStudent(eq(groupId), eq(promotionId), eq(members.get(0).getId())))
                .thenReturn(Optional.of(assignment(members.get(0), GuardSide.NORTH)));
        when(sideAssignmentRepo.findLastSideForStudent(eq(groupId), eq(promotionId), eq(members.get(1).getId())))
                .thenReturn(Optional.of(assignment(members.get(1), GuardSide.NORTH)));
        when(sideAssignmentRepo.findLastSideForStudent(eq(groupId), eq(promotionId), eq(members.get(2).getId())))
                .thenReturn(Optional.of(assignment(members.get(2), GuardSide.NORTH)));
        when(sideAssignmentRepo.findLastSideForStudent(eq(groupId), eq(promotionId), eq(members.get(3).getId())))
                .thenReturn(Optional.of(assignment(members.get(3), GuardSide.NORTH)));

        rotationService.assignSides(duty, members, promotionId);

        ArgumentCaptor<List<SideAssignment>> captor = ArgumentCaptor.forClass(List.class);
        verify(sideAssignmentRepo).saveAll(captor.capture());
        List<SideAssignment> saved = captor.getValue();

        assertTrue(saved.stream().allMatch(a -> a.getSide() == GuardSide.SOUTH));
    }

    @Test
    void fourConsecutivePassages_alternateCorrectly() {
        GuardSide[] expectedAfterPassage = {
                GuardSide.NORTH, GuardSide.SOUTH, GuardSide.NORTH, GuardSide.SOUTH
        };

        for (int passage = 0; passage < 4; passage++) {
            final int passageNum = passage;
            reset(sideAssignmentRepo);
            when(sideAssignmentRepo.findLastSideForStudent(any(), any(), any()))
                    .thenAnswer(inv -> {
                        UUID studentId = inv.getArgument(2);
                        int idx = -1;
                        for (int i = 0; i < members.size(); i++) {
                            if (members.get(i).getId().equals(studentId)) {
                                idx = i;
                                break;
                            }
                        }
                        if (passageNum == 0) return Optional.empty();
                        GuardSide lastSide = (passageNum % 2 == 1) ? GuardSide.NORTH : GuardSide.SOUTH;
                        return Optional.of(assignment(members.get(idx), lastSide));
                    });

            Duty d = Duty.builder().group(group).promotion(group.getPromotion())
                    .date(LocalDate.now().plusDays(passage))
                    .startTime(LocalTime.of(6, 0))
                    .endTime(LocalTime.of(8, 0))
                    .build();
            TestEntityHelper.setId(d, UUID.randomUUID());

            rotationService.assignSides(d, members, promotionId);

            ArgumentCaptor<List<SideAssignment>> captor = ArgumentCaptor.forClass(List.class);
            verify(sideAssignmentRepo).saveAll(captor.capture());
            if (passageNum > 0) {
                long north = captor.getValue().stream()
                        .filter(a -> a.getSide() == GuardSide.NORTH).count();
                if (passageNum % 2 == 1) {
                    assertEquals(0, north, "Passage " + passageNum + " devrait inverser vers SOUTH");
                }
            }
        }
    }

    private SideAssignment assignment(Student s, GuardSide side) {
        return SideAssignment.builder()
                .student(s)
                .side(side)
                .duty(duty)
                .build();
    }
}
