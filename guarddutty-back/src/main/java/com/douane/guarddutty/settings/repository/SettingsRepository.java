package com.douane.guarddutty.settings.repository;

import com.douane.guarddutty.settings.domain.SystemSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface SettingsRepository extends JpaRepository<SystemSettings, UUID> {
    Optional<SystemSettings> findByPromotionId(UUID promotionId);
    boolean existsByPromotionId(UUID promotionId);
}
