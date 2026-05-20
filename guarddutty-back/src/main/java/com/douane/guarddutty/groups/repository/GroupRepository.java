package com.douane.guarddutty.groups.repository;

import com.douane.guarddutty.groups.domain.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GroupRepository extends JpaRepository<Group, UUID> {

    List<Group> findByPromotionIdAndActiveTrue(UUID promotionId);

    boolean existsByPromotionIdAndName(UUID promotionId, String name);

    long countByPromotionId(UUID promotionId);

    @Query("SELECT g FROM Group g WHERE g.promotion.id = :promoId ORDER BY g.name")
    List<Group> findAllByPromotion(@Param("promoId") UUID promotionId);
}
