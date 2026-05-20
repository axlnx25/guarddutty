-- ══════════════════════════════════════════════════════
--  V6 : Table system_settings — configuration par promotion
-- ══════════════════════════════════════════════════════

CREATE TABLE system_settings (
    id              UUID     PRIMARY KEY DEFAULT gen_random_uuid(),
    promotion_id    UUID     NOT NULL UNIQUE REFERENCES promotions(id) ON DELETE CASCADE,
    start_hour      TIME     NOT NULL DEFAULT '06:00',
    end_hour        TIME     NOT NULL DEFAULT '18:00',
    slot_duration   INTEGER  NOT NULL DEFAULT 120 CHECK (slot_duration >= 30),
    group_size      INTEGER  NOT NULL DEFAULT 4   CHECK (group_size >= 2),
    alert_delay     INTEGER  NOT NULL DEFAULT 15  CHECK (alert_delay >= 0),
    planning_days   INTEGER  NOT NULL DEFAULT 30  CHECK (planning_days >= 7),
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE system_settings IS 'Configuration métier par promotion';
COMMENT ON COLUMN system_settings.slot_duration IS 'Durée créneau en minutes';
COMMENT ON COLUMN system_settings.alert_delay   IS 'Minutes avant envoi du rappel';
COMMENT ON COLUMN system_settings.planning_days IS 'Horizon de planification en jours';
