-- ══════════════════════════════════════════════════════
--  V7 : Table duties — créneaux de permanence
-- ══════════════════════════════════════════════════════

CREATE TYPE duty_status AS ENUM ('PLANIFIEE','EN_COURS','TERMINEE','ANNULEE');

CREATE TABLE duties (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    promotion_id    UUID         NOT NULL REFERENCES promotions(id) ON DELETE RESTRICT,
    group_id        UUID         NOT NULL REFERENCES groups(id)     ON DELETE RESTRICT,
    date            DATE         NOT NULL,
    start_time      TIME         NOT NULL,
    end_time        TIME         NOT NULL,
    status          duty_status  NOT NULL DEFAULT 'PLANIFIEE',
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_duty_times CHECK (end_time > start_time)
);

-- Index critiques pour les requêtes fréquentes du scheduler
CREATE INDEX idx_duties_promotion_date_status ON duties(promotion_id, date, status);
CREATE INDEX idx_duties_group_id              ON duties(group_id);
CREATE INDEX idx_duties_date                  ON duties(date);
CREATE INDEX idx_duties_status                ON duties(status);

COMMENT ON TABLE duties IS 'Créneaux de permanence générés automatiquement';
COMMENT ON COLUMN duties.status IS 'PLANIFIEE → EN_COURS → TERMINEE | ANNULEE';
