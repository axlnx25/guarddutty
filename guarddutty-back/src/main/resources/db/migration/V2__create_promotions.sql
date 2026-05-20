-- ══════════════════════════════════════════════════════
--  V2 : Table promotions — entité de partition principale
-- ══════════════════════════════════════════════════════

CREATE TABLE promotions (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(150) NOT NULL,
    code            VARCHAR(50)  NOT NULL UNIQUE,
    annee_scolaire  VARCHAR(20)  NOT NULL,
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE promotions IS 'Promotions — unité de partition fonctionnelle';
COMMENT ON COLUMN promotions.code IS 'ex : PROMO-2024 — identifiant court unique';
