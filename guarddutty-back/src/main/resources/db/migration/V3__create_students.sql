-- ══════════════════════════════════════════════════════
--  V3 : Table students — élèves
-- ══════════════════════════════════════════════════════

CREATE TABLE students (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    promotion_id    UUID         NOT NULL REFERENCES promotions(id) ON DELETE RESTRICT,
    nom             VARCHAR(100) NOT NULL,
    prenom          VARCHAR(100) NOT NULL,
    telephone       VARCHAR(20),
    statut          VARCHAR(10)  NOT NULL DEFAULT 'ACTIF' CHECK (statut IN ('ACTIF','SUSPENDU')),
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_students_user_id      ON students(user_id);
CREATE INDEX idx_students_promotion_id ON students(promotion_id);
CREATE INDEX idx_students_statut       ON students(statut);

COMMENT ON TABLE students IS 'Données académiques des élèves';
COMMENT ON COLUMN students.statut IS 'ACTIF ou SUSPENDU (soft delete)';
