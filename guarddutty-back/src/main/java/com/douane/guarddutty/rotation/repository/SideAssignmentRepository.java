package com.douane.guarddutty.rotation.repository;

import com.douane.guarddutty.rotation.domain.SideAssignment;
import com.douane.guarddutty.shared.domain.DutyStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Repository
public interface SideAssignmentRepository extends JpaRepository<SideAssignment, UUID> {

    List<SideAssignment> findByDutyId(UUID dutyId);

    @Query("""
        SELECT sa FROM SideAssignment sa
        JOIN FETCH sa.duty d
        JOIN FETCH d.group g
        WHERE sa.student.id = :studentId
        ORDER BY d.date DESC, d.startTime DESC
    """)
    List<SideAssignment> findAllByStudentId(@Param("studentId") UUID studentId);

    @Query("""
        SELECT sa FROM SideAssignment sa
        JOIN FETCH sa.duty d
        WHERE sa.student.id = :studentId
          AND d.status = :status
          AND d.date >= :today
        ORDER BY d.date ASC, d.startTime ASC
    """)
    List<SideAssignment> findUpcomingForStudent(
            @Param("studentId") UUID studentId,
            @Param("status")    DutyStatus status,
            @Param("today")     LocalDate today,
            Pageable pageable);

    @Query("""
        SELECT COUNT(sa) FROM SideAssignment sa
        WHERE sa.student.id = :studentId
          AND sa.duty.status = :status
    """)
    long countByStudentIdAndStatus(
            @Param("studentId") UUID studentId,
            @Param("status")    DutyStatus status);

    @Query("""
        SELECT sa.duty.id FROM SideAssignment sa
        WHERE sa.student.id = :studentId
          AND sa.duty.promotion.id = :promotionId
          AND sa.duty.date >= :from
    """)
    Set<UUID> findDutyIdsByStudentAndPromotion(
            @Param("studentId")   UUID studentId,
            @Param("promotionId") UUID promotionId,
            @Param("from")        LocalDate from);

    @Query("""
        SELECT sa FROM SideAssignment sa
        JOIN FETCH sa.student s
        WHERE sa.student.id = :studentId
          AND sa.duty.promotion.id = :promotionId
          AND sa.duty.date >= :from
    """)
    List<SideAssignment> findByStudentAndPromotion(
            @Param("studentId")   UUID studentId,
            @Param("promotionId") UUID promotionId,
            @Param("from")        LocalDate from);

    @Query("""
        SELECT sa FROM SideAssignment sa
        WHERE sa.duty.group.id = :groupId
          AND sa.duty.promotion.id = :promotionId
          AND sa.student.id = :studentId
        ORDER BY sa.duty.date DESC, sa.duty.startTime DESC
    """)
    Optional<SideAssignment> findLastSideForStudent(
            @Param("groupId")     UUID groupId,
            @Param("promotionId") UUID promotionId,
            @Param("studentId")   UUID studentId);

    @Modifying
    @Query("DELETE FROM SideAssignment sa WHERE sa.duty.id = :dutyId")
    void deleteByDutyId(@Param("dutyId") UUID dutyId);
}
