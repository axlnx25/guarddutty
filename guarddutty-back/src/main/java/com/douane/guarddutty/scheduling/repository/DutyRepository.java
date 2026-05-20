package com.douane.guarddutty.scheduling.repository;

import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.shared.domain.DutyStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DutyRepository extends JpaRepository<Duty, UUID> {

    List<Duty> findByPromotionIdAndStatus(UUID promotionId, DutyStatus status);

    List<Duty> findByPromotionIdAndDateBetween(UUID promotionId, LocalDate from, LocalDate to);

    List<Duty> findByPromotionIdAndDateGreaterThanEqualOrderByDateAscStartTimeAsc(
            UUID promotionId, LocalDate from);

    @Query("""
        SELECT d FROM Duty d
        WHERE d.promotion.id = :promotionId
          AND d.status = 'PLANIFIEE'
          AND (d.date < :today
               OR (d.date = :today AND d.startTime <= :time))
        ORDER BY d.date ASC, d.startTime ASC
    """)
    List<Duty> findDutiesStartingBefore(
            @Param("promotionId") UUID promotionId,
            @Param("today")       LocalDate today,
            @Param("time")        LocalTime time);

    @Query("""
        SELECT d FROM Duty d
        WHERE d.group.id = :groupId
          AND d.promotion.id = :promotionId
          AND d.status IN ('PLANIFIEE','EN_COURS')
        ORDER BY d.date DESC, d.startTime DESC
        LIMIT 1
    """)
    Optional<Duty> findLastByGroupAndPromotion(
            @Param("groupId")     UUID groupId,
            @Param("promotionId") UUID promotionId);

    @Query("""
        SELECT d FROM Duty d
        WHERE d.promotion.id = :promotionId
          AND d.status = 'EN_COURS'
    """)
    List<Duty> findOngoingByPromotion(@Param("promotionId") UUID promotionId);

    long countByPromotionIdAndStatus(UUID promotionId, DutyStatus status);

    long countByGroupIdAndStatusIn(UUID groupId, List<DutyStatus> statuses);

    @Modifying
    @Query("DELETE FROM Duty d WHERE d.promotion.id = :promoId AND d.status = 'PLANIFIEE'")
    void deleteAllPlannedByPromotion(@Param("promoId") UUID promotionId);

    Page<Duty> findByPromotionId(UUID promotionId, Pageable pageable);
}
