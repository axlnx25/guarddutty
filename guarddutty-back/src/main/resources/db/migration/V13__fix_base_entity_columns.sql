-- ══════════════════════════════════════════════════════
--  V13 : Ajouter les colonnes manquantes héritées de BaseEntity
--  group_members et notification_reads n'avaient pas updated_at
-- ══════════════════════════════════════════════════════

-- group_members
ALTER TABLE group_members
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();

-- notification_reads
ALTER TABLE notification_reads
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();