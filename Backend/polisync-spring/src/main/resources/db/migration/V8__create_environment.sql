-- V8: Environment

CREATE TYPE flood_risk_level AS ENUM (
    'LOW',
    'MEDIUM',
    'HIGH',
    'CRITICAL'
);

CREATE TABLE environment_records (
    id              BIGSERIAL PRIMARY KEY,
    aqi             INTEGER,
    aqi_label       VARCHAR(50),
    temperature     DOUBLE PRECISION,
    humidity        DOUBLE PRECISION,
    rainfall_mm     DOUBLE PRECISION,
    flood_risk      flood_risk_level NOT NULL DEFAULT 'LOW',
    latitude        DOUBLE PRECISION,
    longitude       DOUBLE PRECISION,
    location_name   VARCHAR(255),
    source          VARCHAR(100),
    recorded_at     TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_env_records_time     ON environment_records (recorded_at DESC);
CREATE INDEX idx_env_records_location ON environment_records (latitude, longitude);

CREATE TABLE flood_zones (
    id              BIGSERIAL PRIMARY KEY,
    zone_code       VARCHAR(20)      NOT NULL UNIQUE,
    name            VARCHAR(255)     NOT NULL,
    latitude        DOUBLE PRECISION,
    longitude       DOUBLE PRECISION,
    risk_level      flood_risk_level NOT NULL DEFAULT 'LOW',
    radius_meters   INTEGER          NOT NULL DEFAULT 500,
    description     TEXT,
    active          BOOLEAN          NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);

CREATE TABLE environment_alerts (
    id          BIGSERIAL PRIMARY KEY,
    title       VARCHAR(255)     NOT NULL,
    message     TEXT             NOT NULL,
    severity    incident_severity NOT NULL DEFAULT 'LOW',
    active      BOOLEAN          NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    expires_at  TIMESTAMPTZ
);

CREATE INDEX idx_env_alerts_active ON environment_alerts (active);
