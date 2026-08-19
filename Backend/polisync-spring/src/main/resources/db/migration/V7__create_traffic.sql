-- V7: Traffic

CREATE TYPE congestion_level AS ENUM (
    'LOW',
    'MODERATE',
    'HEAVY',
    'SEVERE'
);

CREATE TABLE traffic_zones (
    id              BIGSERIAL PRIMARY KEY,
    zone_code       VARCHAR(20)     NOT NULL UNIQUE,
    name            VARCHAR(255)    NOT NULL,
    latitude        DOUBLE PRECISION,
    longitude       DOUBLE PRECISION,
    description     TEXT,
    active          BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE traffic_records (
    id                  BIGSERIAL PRIMARY KEY,
    zone_id             BIGINT          NOT NULL REFERENCES traffic_zones (id) ON DELETE CASCADE,
    vehicle_count       INTEGER         NOT NULL DEFAULT 0,
    congestion_level    congestion_level NOT NULL DEFAULT 'LOW',
    average_speed_kmh   DOUBLE PRECISION,
    predicted_15min     congestion_level,
    predicted_30min     congestion_level,
    predicted_60min     congestion_level,
    recorded_at         TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_traffic_records_zone    ON traffic_records (zone_id);
CREATE INDEX idx_traffic_records_time    ON traffic_records (recorded_at DESC);
CREATE INDEX idx_traffic_zones_location  ON traffic_zones (latitude, longitude);
