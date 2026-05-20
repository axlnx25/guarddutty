package com.douane.guarddutty.students.repository;

import com.douane.guarddutty.shared.domain.StudentStatus;
import com.douane.guarddutty.students.domain.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface StudentRepository extends JpaRepository<Student, UUID> {

    Optional<Student> findByUserId(UUID userId);

    boolean existsByUserMatricule(String matricule);

    @Query("""
        SELECT s FROM Student s
        JOIN FETCH s.user u
        JOIN FETCH s.promotion p
        WHERE (:promotionId IS NULL OR s.promotion.id = :promotionId)
          AND (:statut IS NULL OR s.statut = :statut)
        """)
    Page<Student> findWithFilters(
            @Param("promotionId") UUID promotionId,
            @Param("statut")      StudentStatus statut,
            Pageable pageable);

    @Query("""
        SELECT s FROM Student s
        JOIN FETCH s.user u
        JOIN FETCH s.promotion p
        WHERE (:promotionId IS NULL OR s.promotion.id = :promotionId)
          AND (:statut IS NULL OR s.statut = :statut)
          AND (
               LOWER(s.nom) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(s.prenom) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(u.matricule) LIKE LOWER(CONCAT('%', :search, '%'))
          )
        """)
    Page<Student> findWithFiltersAndSearch(
            @Param("promotionId") UUID promotionId,
            @Param("statut")      StudentStatus statut,
            @Param("search")      String search,
            Pageable pageable);

    long countByPromotionId(UUID promotionId);

    long countByPromotionIdAndStatut(UUID promotionId, StudentStatus statut);
}
