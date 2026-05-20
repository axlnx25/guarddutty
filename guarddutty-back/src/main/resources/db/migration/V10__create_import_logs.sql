-- ══════════════════════════════════════════════════════
--  V10 : Table import_logs — traçabilité des imports Excel
-- ══════════════════════════════════════════════════════

CREATE TABLE import_logs (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    file_name       VARCHAR(255) NOT NULL,
    promotion_id    UUID         REFERENCES promotions(id) ON DELETE SET NULL,
    imported_by     UUID         REFERENCES users(id)      ON DELETE SET NULL,
    total_rows      INTEGER      NOT NULL DEFAULT 0,
    success_rows    INTEGER      NOT NULL DEFAULT 0,
    failed_rows     INTEGER      NOT NULL DEFAULT 0,
    duplicate_rows  INTEGER      NOT NULL DEFAULT 0,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE import_logs IS 'Historique des imports de fichiers Excel';
