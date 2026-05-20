package com.douane.guarddutty.rotation.service;

import com.douane.guarddutty.rotation.domain.SideAssignment;
import com.douane.guarddutty.rotation.repository.SideAssignmentRepository;
import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.shared.domain.GuardSide;
import com.douane.guarddutty.students.domain.Student;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * Calcule et persiste les positions Nord/Sud pour chaque permanence.
 *
 * Règle métier :
 *  - Divise les membres du groupe en 2 moitiés (indices pairs → NORTH, impairs → SOUTH)
 *  - Au prochain passage du même groupe : les positions sont inversées
 *  - Si un membre n'a jamais fait de permanence → NORTH par défaut
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class RotationService {

    private final SideAssignmentRepository sideAssignmentRepo;

    /**
     * Calcule les positions N/S pour un nouveau créneau.
     *
     * @param duty       le créneau à assigner
     * @param members    les membres du groupe (dans l'ordre souhaité)
     * @param promotionId nécessaire pour requêter l'historique de la promo
     */
    @Transactional
    public void assignSides(Duty duty, List<Student> members, UUID promotionId) {
        if (members.isEmpty()) return;

        UUID groupId = duty.getGroup().getId();

        // Récupérer la dernière position de chaque membre pour ce groupe/promo
        Map<UUID, GuardSide> lastSides = new HashMap<>();
        for (Student s : members) {
            sideAssignmentRepo.findLastSideForStudent(groupId, promotionId, s.getId())
                    .ifPresent(sa -> lastSides.put(s.getId(), sa.getSide()));
        }

        // Déterminer si on doit inverser : vrai si la majorité était NORTH la dernière fois
        long lastNorthCount = lastSides.values().stream()
                .filter(side -> side == GuardSide.NORTH).count();
        boolean invertSides = lastNorthCount >= (members.size() / 2.0);

        // Assigner en alternant
        List<SideAssignment> assignments = new ArrayList<>();
        for (int i = 0; i < members.size(); i++) {
            Student s = members.get(i);
            GuardSide side;

            if (lastSides.containsKey(s.getId())) {
                // Inverser la position précédente
                side = invertSides
                        ? (lastSides.get(s.getId()) == GuardSide.NORTH ? GuardSide.SOUTH : GuardSide.NORTH)
                        : lastSides.get(s.getId());
            } else {
                // Première fois : moitié NORTH, moitié SOUTH selon la position dans la liste
                side = i < (members.size() / 2) ? GuardSide.NORTH : GuardSide.SOUTH;
            }

            assignments.add(SideAssignment.builder()
                    .duty(duty)
                    .student(s)
                    .side(side)
                    .build());
        }

        sideAssignmentRepo.saveAll(assignments);
        log.debug("Sides assignés pour duty {} : {} NORTH, {} SOUTH",
                duty.getId(),
                assignments.stream().filter(a -> a.getSide() == GuardSide.NORTH).count(),
                assignments.stream().filter(a -> a.getSide() == GuardSide.SOUTH).count());
    }

    /**
     * Récupère les assignments d'un créneau.
     */
    @Transactional(readOnly = true)
    public List<SideAssignment> getAssignments(UUID dutyId) {
        return sideAssignmentRepo.findByDutyId(dutyId);
    }
}
