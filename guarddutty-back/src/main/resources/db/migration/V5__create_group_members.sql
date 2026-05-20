-- ══════════════════════════════════════════════════════
--  V5 : Table group_members — composition des groupes
-- ══════════════════════════════════════════════════════

CREATE TABLE group_members (
    id          UUID      PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id    UUID      NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    student_id  UUID      NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_group_member UNIQUE (group_id, student_id)
);

CREATE INDEX idx_group_members_group_id   ON group_members(group_id);
CREATE INDEX idx_group_members_student_id ON group_members(student_id);
