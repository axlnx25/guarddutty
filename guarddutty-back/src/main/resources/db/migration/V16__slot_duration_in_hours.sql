-- Durée de créneau : minutes → heures (ex. 120 min → 2 h)

ALTER TABLE system_settings DROP CONSTRAINT IF EXISTS system_settings_slot_duration_check;

UPDATE system_settings
SET slot_duration = GREATEST(1, slot_duration / 60);

ALTER TABLE system_settings
    ALTER COLUMN slot_duration SET DEFAULT 2;

ALTER TABLE system_settings
    ADD CONSTRAINT system_settings_slot_duration_check
        CHECK (slot_duration >= 1 AND slot_duration <= 24);

COMMENT ON COLUMN system_settings.slot_duration IS 'Durée créneau en heures';
