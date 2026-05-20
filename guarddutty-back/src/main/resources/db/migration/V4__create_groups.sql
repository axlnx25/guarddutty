-- ══════════════════════════════════════════════════════
--  V4 : Table groups — groupes de permanence
-- ══════════════════════════════════════════════════════

CREATE TABLE groups (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    promotion_id    UUID        NOT NULL REFERENCES promotions(id) ON DELETE CASCADE,
    name            VARCHAR(50) NOT NULL,
    size            INTEGER     NOT NULL DEFAULT 4 CHECK (size >= 2),
    is_active       BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP   NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_groups_name_promo UNIQUE (promotion_id, name)
);

CREATE INDEX idx_groups_promotion_id ON groups(promotion_id);
CREATE INDEX idx_groups_is_active    ON groups(is_active);

COMMENT ON TABLE groups IS 'Groupes de permanence — par promotion';
