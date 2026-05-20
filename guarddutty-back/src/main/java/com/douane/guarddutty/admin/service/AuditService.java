package com.douane.guarddutty.admin.service;

import com.douane.guarddutty.auth.domain.User;
import jakarta.persistence.*;
import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Repository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

// ── AuditLog Entity (embeddé ici pour concision) ─────────────
@Entity
@Table(name = "audit_logs")
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
class AuditLog {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "action",      nullable = false, length = 50) private String action;
    @Column(name = "entity_type", nullable = false, length = 50) private String entityType;
    @Column(name = "entity_id")                                  private UUID   entityId;
    @Column(name = "performed_by")                               private UUID   performedBy;
    @Column(name = "ip_address",  length = 45)                   private String ipAddress;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "details", columnDefinition = "jsonb")
    @Builder.Default
    private Map<String, Object> details = Map.of();
    @Column(name = "created_at",  nullable = false)
    @Builder.Default private Instant createdAt = Instant.now();
}

// ── AuditLogRepository ────────────────────────────────────────
@Repository
interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {
    @Query("SELECT a FROM AuditLog a ORDER BY a.createdAt DESC")
    List<AuditLog> findAllOrderByDateDesc(org.springframework.data.domain.Pageable p);
}

// ── AuditService ──────────────────────────────────────────────
@Slf4j
@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditRepo;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(String action, String entityType, UUID entityId, Map<String, Object> details) {
        UUID performedBy = null;
        try {
            var auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof User u) {
                performedBy = u.getId();
            }
        } catch (Exception ignored) {}

        auditRepo.save(AuditLog.builder()
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .performedBy(performedBy)
                .details(details != null ? details : Map.of())
                .build());
    }

    public List<Map<String, Object>> getAll(int page, int size) {
        var pageable = org.springframework.data.domain.PageRequest.of(page, size);
        return auditRepo.findAllOrderByDateDesc(pageable).stream()
                .map(a -> {
                    Map<String, Object> entry = new java.util.HashMap<>();
                    entry.put("id",          a.getId());
                    entry.put("action",      a.getAction());
                    entry.put("entityType",  a.getEntityType());
                    entry.put("performedBy", a.getPerformedBy() != null ? a.getPerformedBy() : "");
                    entry.put("details",     a.getDetails());
                    entry.put("createdAt",   a.getCreatedAt().toString());
                    return entry;
                })
                .toList();
    }
}
