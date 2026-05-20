package com.douane.guarddutty.promotions.repository;

import com.douane.guarddutty.promotions.domain.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PromotionRepository extends JpaRepository<Promotion, UUID> {
    List<Promotion> findByActiveTrue();
    boolean existsByCode(String code);
}
