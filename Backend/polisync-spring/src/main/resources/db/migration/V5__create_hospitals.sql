-- V5: Hospitals

CREATE TYPE emergency_availability AS ENUM (
    'AVAILABLE',
    'LIMITED',
    'FULL'
);

CREATE TABLE hospitals (
    id                      BIGSERIAL PRIMARY KEY,
    name                    VARCHAR(255)             NOT NULL,
    address                 VARCHAR(500),
    area                    VARCHAR(150),
    latitude                DOUBLE PRECISION,
    longitude               DOUBLE PRECISION,
    phone                   VARCHAR(20),
    emergency_available     emergency_availability   NOT NULL DEFAULT 'AVAILABLE',
    total_beds              INTEGER                  NOT NULL DEFAULT 0,
    available_beds          INTEGER                  NOT NULL DEFAULT 0,
    icu_beds                INTEGER                  NOT NULL DEFAULT 0,
    available_icu_beds      INTEGER                  NOT NULL DEFAULT 0,
    oxygen_available        BOOLEAN                  NOT NULL DEFAULT TRUE,
    ambulance_facility      BOOLEAN                  NOT NULL DEFAULT FALSE,
    active                  BOOLEAN                  NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ              NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ              NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_hospitals_location  ON hospitals (latitude, longitude);
CREATE INDEX idx_hospitals_emergency ON hospitals (emergency_available);
CREATE INDEX idx_hospitals_active    ON hospitals (active);
