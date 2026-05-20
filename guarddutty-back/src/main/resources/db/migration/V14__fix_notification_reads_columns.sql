-- ══════════════════════════════════════════════════════
--  V14 : Ajouter created_at manquant dans notification_reads
-- ══════════════════════════════════════════════════════

ALTER TABLE notification_reads
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT NOW();