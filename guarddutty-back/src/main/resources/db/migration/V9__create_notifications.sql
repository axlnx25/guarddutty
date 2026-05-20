-- ══════════════════════════════════════════════════════
--  V9 : Tables notifications + notification_reads
-- ══════════════════════════════════════════════════════

CREATE TYPE notification_type  AS ENUM ('RAPPEL','ANNONCE');
CREATE TYPE recipient_scope    AS ENUM ('ALL','PROMOTION','GROUP','INDIVIDUAL');

CREATE TABLE notifications (
    id              UUID               PRIMARY KEY DEFAULT gen_random_uuid(),
    title           VARCHAR(200)       NOT NULL,
    message         TEXT               NOT NULL,
    type            notification_type  NOT NULL,
    recipient_scope recipient_scope    NOT NULL DEFAULT 'ALL',
    promotion_id    UUID               REFERENCES promotions(id) ON DELETE SET NULL,
    group_id        UUID               REFERENCES groups(id)     ON DELETE SET NULL,
    recipient_id    UUID               REFERENCES students(id)   ON DELETE SET NULL,
    sent_by         UUID               REFERENCES users(id)      ON DELETE SET NULL,
    created_at      TIMESTAMP          NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_scope       ON notifications(recipient_scope);
CREATE INDEX idx_notifications_promotion   ON notifications(promotion_id);
CREATE INDEX idx_notifications_created_at  ON notifications(created_at DESC);

CREATE TABLE notification_reads (
    id              UUID      PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID      NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
    student_id      UUID      NOT NULL REFERENCES students(id)      ON DELETE CASCADE,
    read_at         TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_notification_read UNIQUE (notification_id, student_id)
);

CREATE INDEX idx_notif_reads_student ON notification_reads(student_id);
