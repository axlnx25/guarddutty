package com.douane.guarddutty.students.service;

import com.douane.guarddutty.TestEntityHelper;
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
import com.douane.guarddutty.shared.exception.ApiException;
import com.douane.guarddutty.students.domain.Student;
import com.douane.guarddutty.students.dto.CreateStudentRequest;
import com.douane.guarddutty.students.dto.UpdateStudentRequest;
import com.douane.guarddutty.students.mapper.StudentMapper;
import com.douane.guarddutty.students.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock StudentRepository studentRepo;
    @Mock UserRepository userRepo;
    @Mock PromotionRepository promotionRepo;
    @Mock GroupRepository groupRepo;
    @Mock GroupMemberRepository groupMemberRepo;
    @Mock PasswordEncoder passwordEncoder;
    @Mock StudentMapper mapper;
    @Mock AuditService auditService;

    @InjectMocks StudentService studentService;

    UUID promoA;
    UUID promoB;
    Promotion promotionA;
    Promotion promotionB;
    Student student;
    User user;

    @BeforeEach
    void setUp() {
        promoA = UUID.randomUUID();
        promoB = UUID.randomUUID();
        promotionA = Promotion.builder().code("PA").name("Promo A").anneeScolaire("2024").build();
        TestEntityHelper.setId(promotionA, promoA);
        promotionB = Promotion.builder().code("PB").name("Promo B").anneeScolaire("2024").build();
        TestEntityHelper.setId(promotionB, promoB);
        user = User.builder().matricule("2024-001").role(Role.ELEVE).active(true).build();
        TestEntityHelper.setId(user, UUID.randomUUID());
        student = Student.builder()
                .user(user)
                .promotion(promotionA)
                .nom("DUPONT")
                .prenom("Jean")
                .statut(StudentStatus.ACTIF)
                .build();
        TestEntityHelper.setId(student, UUID.randomUUID());
    }

    @Test
    void create_duplicateMatricule_throwsDuplicateMatricule() {
        CreateStudentRequest req = new CreateStudentRequest();
        req.setMatricule("2024-001");
        req.setNom("DUPONT");
        req.setPrenom("Jean");
        req.setPromotionId(promoA);

        when(userRepo.existsByMatricule("2024-001")).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class, () -> studentService.create(req));
        assertEquals("DUPLICATE_MATRICULE", ex.getCode());
    }

    @Test
    void update_promotionChange_removesFromGroup() {
        Group g = Group.builder().promotion(promotionA).name("G1").build();
        TestEntityHelper.setId(g, UUID.randomUUID());
        GroupMember gm = GroupMember.builder()
                .student(student)
                .group(g)
                .build();

        UpdateStudentRequest req = new UpdateStudentRequest();
        req.setNom("DUPONT");
        req.setPrenom("Jean");
        req.setPromotionId(promoB);
        req.setStatut(StudentStatus.ACTIF);

        when(studentRepo.findById(student.getId())).thenReturn(Optional.of(student));
        when(promotionRepo.findById(promoB)).thenReturn(Optional.of(promotionB));
        when(groupMemberRepo.findByStudentId(student.getId())).thenReturn(Optional.of(gm));
        when(mapper.toDto(any())).thenReturn(
                com.douane.guarddutty.students.dto.StudentDto.builder().id(student.getId()).build());

        studentService.update(student.getId(), req);

        verify(groupMemberRepo).delete(gm);
    }
}
