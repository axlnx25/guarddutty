package com.douane.guarddutty.shared.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.transaction.annotation.EnableTransactionManagement;

/**
 * Active :
 *   - JPA Auditing (createdAt / updatedAt automatiques via @CreatedDate)
 *   - Scheduling (@Scheduled pour le NotificationScheduler)
 *   - Gestion transactionnelle
 */
@Configuration
@EnableJpaAuditing
@EnableScheduling
@EnableTransactionManagement
public class JpaAuditingConfig {
}
