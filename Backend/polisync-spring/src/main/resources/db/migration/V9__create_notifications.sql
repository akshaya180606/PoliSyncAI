-- V9: Notifications

CREATE TYPE notification_type AS ENUM (
    'EMERGENCY_ALERT',
    'INCIDENT_UPDATE',
    'TRAFFIC_ADVISORY',
    'WEATHER_WARNING',
    'SYSTEM_NOTIFICATION',
    'DEPARTMENT_ALERT'
);

CREATE TABLE notifications (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT            REFERENCES users (id) ON DELETE CASCADE,
    title       VARCHAR(255)      NOT NULL,
    message     TEXT              NOT NULL,
    type        notification_type NOT NULL DEFAULT 'SYSTEM_NOTIFICATION',
    read        BOOLEAN           NOT NULL DEFAULT FALSE,
    severity    incident_severity NOT NULL DEFAULT 'LOW',
    incident_id BIGINT            REFERENCES incidents (id) ON DELETE SET NULL,
    broadcast   BOOLEAN           NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ       NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user    ON notifications (user_id);
CREATE INDEX idx_notifications_read    ON notifications (user_id, read);
CREATE INDEX idx_notifications_created ON notifications (created_at DESC);
CREATE INDEX idx_notifications_broadcast ON notifications (broadcast) WHERE broadcast = TRUE;
