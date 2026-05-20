-- ══════════════════════════════════════════════════════
--  V11 : Table audit_logs — journal des actions sensibles
-- ══════════════════════════════════════════════════════

CREATE TABLE audit_logs (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    action          VARCHAR(50)  NOT NULL,
    entity_type     VARCHAR(50)  NOT NULL,
    entity_id       UUID,
    performed_by    UUID         REFERENCES users(id) ON DELETE SET NULL,
    ip_address      VARCHAR(45),
    details         JSONB        DEFAULT '{}',
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_action      ON audit_logs(action);
CREATE INDEX idx_audit_logs_performed   ON audit_logs(performed_by);
CREATE INDEX idx_audit_logs_created_at  ON audit_logs(created_at DESC);

COMMENT ON TABLE audit_logs IS 'Journal des opérations sensibles pour audit';
COMMENT ON COLUMN audit_logs.details IS 'Données contextuelles en JSON (ex: champs modifiés)';
