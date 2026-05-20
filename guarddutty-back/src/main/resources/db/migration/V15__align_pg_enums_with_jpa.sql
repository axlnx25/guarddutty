-- Aligner les colonnes ENUM PostgreSQL sur VARCHAR pour Hibernate @Enumerated(STRING)
-- + colonnes updated_at manquantes sur notifications et side_assignments

DROP VIEW IF EXISTS v_current_duty;

ALTER TABLE duties
    ALTER COLUMN status DROP DEFAULT;

ALTER TABLE duties
    ALTER COLUMN status TYPE VARCHAR(20) USING status::text;

ALTER TABLE duties
    ALTER COLUMN status SET DEFAULT 'PLANIFIEE';

ALTER TABLE side_assignments
    ALTER COLUMN side TYPE VARCHAR(10) USING side::text;

ALTER TABLE notifications
    ALTER COLUMN type TYPE VARCHAR(20) USING type::text;

ALTER TABLE notifications
    ALTER COLUMN recipient_scope DROP DEFAULT;

ALTER TABLE notifications
    ALTER COLUMN recipient_scope TYPE VARCHAR(20) USING recipient_scope::text;

ALTER TABLE notifications
    ALTER COLUMN recipient_scope SET DEFAULT 'ALL';

ALTER TABLE notifications
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();

ALTER TABLE side_assignments
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();

DROP TYPE IF EXISTS duty_status;
DROP TYPE IF EXISTS guard_side;
DROP TYPE IF EXISTS notification_type;
DROP TYPE IF EXISTS recipient_scope;
-- (types supprimés si plus référencés)

CREATE OR REPLACE VIEW v_current_duty AS
SELECT
    d.id          AS duty_id,
    d.promotion_id,
    d.group_id,
    g.name        AS group_name,
    d.date,
    d.start_time,
    d.end_time,
    sa.student_id,
    s.nom,
    s.prenom,
    sa.side
FROM duties d
JOIN groups           g  ON g.id = d.group_id
JOIN side_assignments sa ON sa.duty_id = d.id
JOIN students         s  ON s.id = sa.student_id
WHERE d.status = 'EN_COURS';

COMMENT ON VIEW v_current_duty IS 'Permanence(s) actuellement en cours par promotion';
