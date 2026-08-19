-- V4: Incidents

CREATE TYPE incident_category AS ENUM (
    'ACCIDENT',
    'FIRE',
    'CRIME',
    'MEDICAL',
    'FLOOD',
    'GARBAGE',
    'POTHOLE',
    'STREETLIGHT',
    'WATER',
    'TRAFFIC',
    'ENVIRONMENTAL',
    'FALLEN_TREE',
    'OTHER'
);

CREATE TYPE incident_severity AS ENUM (
    'LOW',
    'MEDIUM',
    'HIGH',
    'CRITICAL'
);

CREATE TYPE incident_status AS ENUM (
    'REPORTED',
    'AI_ANALYZED',
    'ASSIGNED',
    'IN_PROGRESS',
    'DISPATCHED',
    'RESOLVED',
    'REJECTED'
);

CREATE TABLE incidents (
    id                  BIGSERIAL PRIMARY KEY,
    incident_code       VARCHAR(30)       NOT NULL UNIQUE,
    title               VARCHAR(255)      NOT NULL,
    description         TEXT              NOT NULL,
    category            incident_category NOT NULL,
    severity            incident_severity NOT NULL DEFAULT 'LOW',
    status              incident_status   NOT NULL DEFAULT 'REPORTED',
    reported_by_id      BIGINT            REFERENCES users (id) ON DELETE SET NULL,
    assigned_department_id BIGINT         REFERENCES departments (id) ON DELETE SET NULL,
    assigned_officer_id BIGINT            REFERENCES users (id) ON DELETE SET NULL,
    latitude            DOUBLE PRECISION,
    longitude           DOUBLE PRECISION,
    address             VARCHAR(500),
    image_url           VARCHAR(1000),
    ai_classification   VARCHAR(255),
    ai_confidence       INTEGER,
    ai_priority         incident_severity,
    ai_summary          TEXT,
    ai_recommended_actions TEXT,
    ai_recommended_department VARCHAR(100),
    resolved_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ       NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ       NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ
);

CREATE INDEX idx_incidents_code       ON incidents (incident_code);
CREATE INDEX idx_incidents_status     ON incidents (status);
CREATE INDEX idx_incidents_severity   ON incidents (severity);
CREATE INDEX idx_incidents_category   ON incidents (category);
CREATE INDEX idx_incidents_reporter   ON incidents (reported_by_id);
CREATE INDEX idx_incidents_department ON incidents (assigned_department_id);
CREATE INDEX idx_incidents_created    ON incidents (created_at DESC);
CREATE INDEX idx_incidents_location   ON incidents (latitude, longitude);
CREATE INDEX idx_incidents_deleted    ON incidents (deleted_at) WHERE deleted_at IS NULL;

CREATE TABLE incident_notes (
    id          BIGSERIAL PRIMARY KEY,
    incident_id BIGINT      NOT NULL REFERENCES incidents (id) ON DELETE CASCADE,
    author_id   BIGINT      REFERENCES users (id) ON DELETE SET NULL,
    note        TEXT        NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_incident_notes_incident ON incident_notes (incident_id);
