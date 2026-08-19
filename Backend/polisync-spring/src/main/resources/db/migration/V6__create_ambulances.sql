-- V6: Ambulances

CREATE TYPE ambulance_status AS ENUM (
    'AVAILABLE',
    'DISPATCHED',
    'EN_ROUTE',
    'ON_SCENE',
    'TRANSPORTING',
    'AT_HOSPITAL',
    'OFFLINE'
);

CREATE TABLE ambulances (
    id                  BIGSERIAL PRIMARY KEY,
    vehicle_number      VARCHAR(20)      NOT NULL UNIQUE,
    hospital_id         BIGINT           REFERENCES hospitals (id) ON DELETE SET NULL,
    driver_id           BIGINT           REFERENCES users (id) ON DELETE SET NULL,
    status              ambulance_status NOT NULL DEFAULT 'AVAILABLE',
    latitude            DOUBLE PRECISION,
    longitude           DOUBLE PRECISION,
    current_incident_id BIGINT           REFERENCES incidents (id) ON DELETE SET NULL,
    active              BOOLEAN          NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ambulances_status   ON ambulances (status);
CREATE INDEX idx_ambulances_hospital ON ambulances (hospital_id);
CREATE INDEX idx_ambulances_location ON ambulances (latitude, longitude);
CREATE INDEX idx_ambulances_active   ON ambulances (active);

CREATE TABLE emergency_dispatches (
    id              BIGSERIAL PRIMARY KEY,
    incident_id     BIGINT      NOT NULL REFERENCES incidents (id) ON DELETE CASCADE,
    ambulance_id    BIGINT      REFERENCES ambulances (id) ON DELETE SET NULL,
    dispatcher_id   BIGINT      REFERENCES users (id) ON DELETE SET NULL,
    hospital_id     BIGINT      REFERENCES hospitals (id) ON DELETE SET NULL,
    dispatch_time   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    arrival_time    TIMESTAMPTZ,
    hospital_arrival_time TIMESTAMPTZ,
    status          VARCHAR(50) NOT NULL DEFAULT 'DISPATCHED',
    notes           TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dispatches_incident  ON emergency_dispatches (incident_id);
CREATE INDEX idx_dispatches_ambulance ON emergency_dispatches (ambulance_id);
CREATE INDEX idx_dispatches_status    ON emergency_dispatches (status);
