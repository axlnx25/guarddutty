-- ══════════════════════════════════════════════════════
--  V12 : Vue v_current_duty — permanence en cours
-- ══════════════════════════════════════════════════════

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
