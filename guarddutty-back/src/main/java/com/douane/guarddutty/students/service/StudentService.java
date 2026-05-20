package com.douane.guarddutty.students.service;

import com.douane.guarddutty.admin.service.AuditService;
import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.auth.repository.UserRepository;
import com.douane.guarddutty.groups.domain.Group;
import com.douane.guarddutty.groups.domain.GroupMember;
import com.douane.guarddutty.groups.repository.GroupMemberRepository;
import com.douane.guarddutty.groups.repository.GroupRepository;
import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.promotions.repository.PromotionRepository;
import com.douane.guarddutty.shared.domain.Role;
import com.douane.guarddutty.shared.domain.StudentStatus;
import com.douane.guarddutty.shared.dto.PagedResponse;
import com.douane.guarddutty.shared.exception.ApiException;
import com.douane.guarddutty.students.domain.Student;
import com.douane.guarddutty.students.dto.*;
import com.douane.guarddutty.students.mapper.StudentMapper;
import com.douane.guarddutty.students.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository    studentRepo;
    private final UserRepository       userRepo;
    private final PromotionRepository  promotionRepo;
    private final GroupRepository      groupRepo;
    private final GroupMemberRepository groupMemberRepo;
    private final PasswordEncoder      passwordEncoder;
    private final StudentMapper        mapper;
    private final AuditService         auditService;

    // ── Lecture ───────────────────────────────────────────────

    @Transactional(readOnly = true)
    public PagedResponse<StudentDto> findAll(
            UUID promotionId, String search, StudentStatus statut,
            int page, int size) {

        var pageable = PageRequest.of(page, size, Sort.by("nom").ascending());
        String q = search != null && !search.isBlank() ? search.trim() : null;

        Page<Student> students = q == null
                ? studentRepo.findWithFilters(promotionId, statut, pageable)
                : studentRepo.findWithFiltersAndSearch(promotionId, statut, q, pageable);

        Page<StudentDto> dtos = students.map(s -> enrichWithGroup(mapper.toDto(s), s));
        return PagedResponse.of(dtos);
    }

    @Transactional(readOnly = true)
    public StudentDto findById(UUID id) {
        Student s = getOrThrow(id);
        return enrichWithGroup(mapper.toDto(s), s);
    }

    // ── Création ──────────────────────────────────────────────

    @Transactional
    public StudentDto create(CreateStudentRequest req) {
        String matricule = req.getMatricule().trim().toUpperCase();

        // Vérifier unicité du matricule
        if (userRepo.existsByMatricule(matricule)) {
            throw ApiException.duplicateMatricule(matricule);
        }

        Promotion promotion = promotionRepo.findById(req.getPromotionId())
                .orElseThrow(() -> ApiException.promotionNotFound(req.getPromotionId().toString()));

        // Créer le compte utilisateur avec mot de passe provisoire
        // Le mot de passe provisoire = matricule (simple, changé à la 1ère connexion)
        User user = User.builder()
                .matricule(matricule)
                .passwordHash(passwordEncoder.encode(matricule))
                .role(Role.ELEVE)
                .active(true)
                .passwordMustChange(true)
                .build();
        userRepo.save(user);

        Student student = Student.builder()
                .user(user)
                .promotion(promotion)
                .nom(req.getNom().trim().toUpperCase())
                .prenom(req.getPrenom().trim())
                .telephone(req.getTelephone() != null ? req.getTelephone().trim() : null)
                .statut(StudentStatus.ACTIF)
                .build();
        studentRepo.save(student);

        // Assigner au groupe si fourni
        if (req.getGroupId() != null) {
            assignToGroup(student, req.getGroupId());
        }

        auditService.log("STUDENT_CREATED", "Student", student.getId(),
                Map.of("matricule", matricule, "promotion", promotion.getCode()));

        return enrichWithGroup(mapper.toDto(student), student);
    }

    // ── Modification ──────────────────────────────────────────

    @Transactional
    public StudentDto update(UUID id, UpdateStudentRequest req) {
        Student student = getOrThrow(id);

        Promotion promotion = promotionRepo.findById(req.getPromotionId())
                .orElseThrow(() -> ApiException.promotionNotFound(req.getPromotionId().toString()));

        // Si changement de promotion → retirer du groupe actuel
        if (!student.getPromotion().getId().equals(req.getPromotionId())) {
            groupMemberRepo.findByStudentId(student.getId())
                    .ifPresent(groupMemberRepo::delete);
        }

        student.setNom(req.getNom().trim().toUpperCase());
        student.setPrenom(req.getPrenom().trim());
        student.setTelephone(req.getTelephone() != null ? req.getTelephone().trim() : null);
        student.setPromotion(promotion);
        student.setStatut(req.getStatut());

        // Synchroniser l'état du compte utilisateur avec le statut de l'élève
        student.getUser().setActive(req.getStatut() == StudentStatus.ACTIF);
        userRepo.save(student.getUser());

        studentRepo.save(student);

        auditService.log("STUDENT_UPDATED", "Student", student.getId(),
                Map.of("statut", req.getStatut()));

        return enrichWithGroup(mapper.toDto(student), student);
    }

    // ── Statut (suspend/réactiver) ────────────────────────────

    @Transactional
    public StudentDto setStatus(UUID id, StudentStatus newStatus) {
        Student student = getOrThrow(id);
        student.setStatut(newStatus);
        student.getUser().setActive(newStatus == StudentStatus.ACTIF);
        userRepo.save(student.getUser());
        studentRepo.save(student);

        auditService.log("STUDENT_STATUS_CHANGED", "Student", id,
                Map.of("statut", newStatus));

        return enrichWithGroup(mapper.toDto(student), student);
    }

    // ── Helpers ───────────────────────────────────────────────

    private Student getOrThrow(UUID id) {
        return studentRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Student", id.toString()));
    }

    private void assignToGroup(Student student, UUID groupId) {
        Group group = groupRepo.findById(groupId)
                .orElseThrow(() -> ApiException.notFound("Group", groupId.toString()));

        // Retirer de l'ancien groupe si présent
        groupMemberRepo.findByStudentId(student.getId())
                .ifPresent(groupMemberRepo::delete);

        GroupMember member = GroupMember.builder()
                .group(group)
                .student(student)
                .build();
        groupMemberRepo.save(member);
    }

    /**
     * Enrichit le DTO avec les infos de groupe (groupId + groupName).
     * Ces champs ne sont pas mappés par MapStruct car ils viennent
     * d'une table différente (group_members).
     */
    StudentDto enrichWithGroup(StudentDto base, Student student) {
        Optional<GroupMember> gm = groupMemberRepo.findByStudentId(student.getId());
        if (gm.isEmpty()) return base;

        Group g = gm.get().getGroup();
        return StudentDto.builder()
                .id(base.getId())
                .matricule(base.getMatricule())
                .nom(base.getNom())
                .prenom(base.getPrenom())
                .telephone(base.getTelephone())
                .promotionId(base.getPromotionId())
                .promotionCode(base.getPromotionCode())
                .groupId(g.getId())
                .groupName(g.getName())
                .statut(base.getStatut())
                .build();
    }
}
