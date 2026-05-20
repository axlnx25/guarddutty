-- ══════════════════════════════════════════════════════
--  V8 : Table side_assignments — positions Nord/Sud
-- ══════════════════════════════════════════════════════

CREATE TYPE guard_side AS ENUM ('NORTH','SOUTH');

CREATE TABLE side_assignments (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    duty_id     UUID        NOT NULL REFERENCES duties(id)   ON DELETE CASCADE,
    student_id  UUID        NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    side        guard_side  NOT NULL,
    created_at  TIMESTAMP   NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_side_assignment UNIQUE (duty_id, student_id)
);

CREATE INDEX idx_side_assignments_duty_id    ON side_assignments(duty_id);
CREATE INDEX idx_side_assignments_student_id ON side_assignments(student_id);

COMMENT ON TABLE side_assignments IS 'Affectation Nord/Sud par permanence';
