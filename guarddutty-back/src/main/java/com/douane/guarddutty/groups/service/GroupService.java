package com.douane.guarddutty.groups.service;

import com.douane.guarddutty.admin.service.AuditService;
import com.douane.guarddutty.groups.domain.Group;
import com.douane.guarddutty.groups.domain.GroupMember;
import com.douane.guarddutty.groups.dto.*;
import com.douane.guarddutty.groups.repository.GroupMemberRepository;
import com.douane.guarddutty.groups.repository.GroupRepository;
import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.promotions.repository.PromotionRepository;
import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.scheduling.repository.DutyRepository;
import com.douane.guarddutty.shared.domain.DutyStatus;
import com.douane.guarddutty.shared.domain.StudentStatus;
import com.douane.guarddutty.shared.exception.ApiException;
import com.douane.guarddutty.students.domain.Student;
import com.douane.guarddutty.students.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class GroupService {

    private final GroupRepository       groupRepo;
    private final GroupMemberRepository memberRepo;
    private final StudentRepository     studentRepo;
    private final PromotionRepository   promotionRepo;
    private final DutyRepository        dutyRepo;
    private final AuditService          auditService;

    // ── Lecture ───────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<GroupDto> findAll(UUID promotionId) {
        if (promotionId == null) {
            throw new ApiException("PROMOTION_ID_REQUIRED",
                    "Le paramètre promotionId est obligatoire",
                    HttpStatus.BAD_REQUEST, "promotionId");
        }
        return groupRepo.findByPromotionIdAndActiveTrue(promotionId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public GroupDto findById(UUID id) {
        return toDto(getOrThrow(id));
    }

    // ── Création ──────────────────────────────────────────────

    @Transactional
    public GroupDto create(CreateGroupRequest req) {
        Promotion promotion = promotionRepo.findById(req.getPromotionId())
                .orElseThrow(() -> ApiException.promotionNotFound(req.getPromotionId().toString()));

        if (groupRepo.existsByPromotionIdAndName(req.getPromotionId(), req.getName().trim())) {
            throw new ApiException("DUPLICATE_GROUP_NAME",
                    "Un groupe '" + req.getName() + "' existe déjà dans cette promotion",
                    org.springframework.http.HttpStatus.CONFLICT, "name");
        }

        Group group = Group.builder()
                .promotion(promotion)
                .name(req.getName().trim())
                .size(4) // taille par défaut — redéfinie via settings
                .active(true)
                .build();

        groupRepo.save(group);
        auditService.log("GROUP_CREATED", "Group", group.getId(),
                Map.of("name", group.getName(), "promotion", promotion.getCode()));

        return toDto(group);
    }

    // ── Mise à jour des membres ───────────────────────────────

    @Transactional
    public GroupDto updateMembers(UUID groupId, UpdateGroupMembersRequest req) {
        Group group = getOrThrow(groupId);

        // Supprimer tous les membres actuels
        memberRepo.deleteByGroupId(groupId);

        // Ajouter les nouveaux membres
        for (UUID studentId : req.getMemberIds()) {
            Student student = studentRepo.findById(studentId)
                    .orElseThrow(() -> ApiException.notFound("Student", studentId.toString()));

            // Retirer l'élève de son groupe actuel s'il en a un
            memberRepo.findByStudentId(studentId).ifPresent(memberRepo::delete);

            GroupMember member = GroupMember.builder()
                    .group(group)
                    .student(student)
                    .build();
            memberRepo.save(member);
        }

        auditService.log("GROUP_MEMBERS_UPDATED", "Group", groupId,
                Map.of("memberCount", req.getMemberIds().size()));

        return toDto(group);
    }

    // ── Suppression ───────────────────────────────────────────

    @Transactional
    public void delete(UUID id) {
        Group group = getOrThrow(id);

        // Bloquer si permanences futures planifiées
        long futureDuties = dutyRepo.countByGroupIdAndStatusIn(id,
                List.of(DutyStatus.PLANIFIEE, DutyStatus.EN_COURS));
        if (futureDuties > 0) {
            throw ApiException.groupHasFutureDuties(group.getName(), (int) futureDuties);
        }

        memberRepo.deleteByGroupId(id);
        group.setActive(false);
        groupRepo.save(group);

        auditService.log("GROUP_DELETED", "Group", id,
                Map.of("name", group.getName()));
    }

    // ── Génération automatique ────────────────────────────────

    @Transactional
    public GenerateGroupsResult generate(GenerateGroupsRequest req) {
        Promotion promotion = promotionRepo.findById(req.getPromotionId())
                .orElseThrow(() -> ApiException.promotionNotFound(req.getPromotionId().toString()));

        // Si reset : désactiver tous les groupes existants et vider leurs membres
        if (req.isReset()) {
            List<Group> existing = groupRepo.findAllByPromotion(req.getPromotionId());
            for (Group g : existing) {
                memberRepo.deleteByGroupId(g.getId());
                g.setActive(false);
                groupRepo.save(g);
            }
        }

        // Récupérer les élèves actifs sans groupe
        List<Student> studentsToAssign = studentRepo
                .findWithFilters(req.getPromotionId(), StudentStatus.ACTIF,
                        org.springframework.data.domain.Pageable.unpaged())
                .getContent()
                .stream()
                .filter(s -> req.isReset() || memberRepo.findByStudentId(s.getId()).isEmpty())
                .sorted(Comparator.comparing(Student::getNom).thenComparing(Student::getPrenom))
                .collect(Collectors.toList());

        if (studentsToAssign.isEmpty()) {
            return GenerateGroupsResult.builder()
                    .groupsCreated(0).studentsAssigned(0).studentsWithoutGroup(0).build();
        }

        // Partitionner en groupes de req.groupSize
        int groupSize    = req.getGroupSize();
        int totalStudents = studentsToAssign.size();
        int groupsNeeded  = (int) Math.ceil((double) totalStudents / groupSize);

        // Déterminer le prochain indice de nom de groupe (A, B, C, ...)
        long existingCount = groupRepo.countByPromotionId(req.getPromotionId());
        int  groupsCreated = 0;
        int  assigned      = 0;

        for (int i = 0; i < groupsNeeded; i++) {
            String groupName = "Groupe " + groupLetter((int) existingCount + i);

            Group group = Group.builder()
                    .promotion(promotion)
                    .name(groupName)
                    .size(groupSize)
                    .active(true)
                    .build();
            groupRepo.save(group);
            groupsCreated++;

            // Assigner les élèves de cette tranche
            int from = i * groupSize;
            int to   = Math.min(from + groupSize, totalStudents);

            for (int j = from; j < to; j++) {
                Student s = studentsToAssign.get(j);
                memberRepo.save(GroupMember.builder().group(group).student(s).build());
                assigned++;
            }
        }

        int withoutGroup = totalStudents - assigned;
        auditService.log("GROUPS_GENERATED", "Group", req.getPromotionId(),
                Map.of("groupsCreated", groupsCreated, "studentsAssigned", assigned));

        log.info("Groupes générés : {} groupes, {} élèves, {} sans groupe",
                groupsCreated, assigned, withoutGroup);

        return GenerateGroupsResult.builder()
                .groupsCreated(groupsCreated)
                .studentsAssigned(assigned)
                .studentsWithoutGroup(withoutGroup)
                .build();
    }

    // ── Helpers ───────────────────────────────────────────────

    private Group getOrThrow(UUID id) {
        return groupRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Group", id.toString()));
    }

    private GroupDto toDto(Group group) {
        List<GroupMember> members  = memberRepo.findByGroupId(group.getId());
        List<GroupDto.MemberInfo> memberInfos = members.stream()
                .map(m -> GroupDto.MemberInfo.builder()
                        .studentId(m.getStudent().getId())
                        .nom(m.getStudent().getNom())
                        .prenom(m.getStudent().getPrenom())
                        .build())
                .toList();

        // Prochaine permanence planifiée
        List<Duty> futureDuties = dutyRepo
                .findByPromotionIdAndDateGreaterThanEqualOrderByDateAscStartTimeAsc(
                        group.getPromotion().getId(), LocalDate.now())
                .stream()
                .filter(d -> d.getGroup().getId().equals(group.getId())
                        && d.getStatus() == DutyStatus.PLANIFIEE)
                .toList();

        // Permanence en cours
        GroupDto.DutyInfo currentDuty = dutyRepo
                .findOngoingByPromotion(group.getPromotion().getId())
                .stream()
                .filter(d -> d.getGroup().getId().equals(group.getId()))
                .findFirst()
                .map(d -> GroupDto.DutyInfo.builder()
                        .startTime(d.getStartTime().toString())
                        .endTime(d.getEndTime().toString())
                        .build())
                .orElse(null);

        GroupDto.DutyInfo nextDuty = futureDuties.isEmpty() ? null
                : GroupDto.DutyInfo.builder()
                        .date(futureDuties.get(0).getDate().toString())
                        .startTime(futureDuties.get(0).getStartTime().toString())
                        .endTime(futureDuties.get(0).getEndTime().toString())
                        .build();

        return GroupDto.builder()
                .id(group.getId())
                .promotionId(group.getPromotion().getId())
                .name(group.getName())
                .size(group.getSize())
                .active(group.isActive())
                .memberCount(members.size())
                .members(memberInfos)
                .nextDuty(nextDuty)
                .currentDuty(currentDuty)
                .build();
    }

    // Génère "A", "B", ..., "Z", "AA", "AB", ...
    private String groupLetter(int index) {
        StringBuilder sb = new StringBuilder();
        do {
            sb.insert(0, (char) ('A' + index % 26));
            index = index / 26 - 1;
        } while (index >= 0);
        return sb.toString();
    }
}
