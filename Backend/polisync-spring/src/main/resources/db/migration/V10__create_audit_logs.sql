-- V10: Audit logs

CREATE TYPE audit_action AS ENUM (
    'LOGIN',
    'LOGOUT',
    'REGISTER',
    'CREATE_INCIDENT',
    'UPDATE_INCIDENT',
    'DELETE_INCIDENT',
    'ASSIGN_INCIDENT',
    'RESOLVE_INCIDENT',
    'DISPATCH_AMBULANCE',
    'UPDATE_AMBULANCE',
    'UPDATE_HOSPITAL',
    'CREATE_USER',
    'UPDATE_USER',
    'DELETE_USER',
    'CHANGE_ROLE',
    'ADMIN_ACTION',
    'SYSTEM_EVENT'
);

CREATE TABLE audit_logs (
    id          BIGSERIAL PRIMARY KEY,
    actor_id    BIGINT       REFERENCES users (id) ON DELETE SET NULL,
    actor_email VARCHAR(255),
    action      audit_action NOT NULL,
    resource    VARCHAR(100),
    resource_id VARCHAR(100),
    ip_address  VARCHAR(45),
    metadata    JSONB,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_actor   ON audit_logs (actor_id);
CREATE INDEX idx_audit_logs_action  ON audit_logs (action);
CREATE INDEX idx_audit_logs_created ON audit_logs (created_at DESC);
CREATE INDEX idx_audit_logs_resource ON audit_logs (resource, resource_id);
