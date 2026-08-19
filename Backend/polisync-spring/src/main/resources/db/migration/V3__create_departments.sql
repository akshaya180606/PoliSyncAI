-- V3: Departments

CREATE TYPE department_code AS ENUM (
    'POLICE',
    'TRAFFIC',
    'MUNICIPAL',
    'HEALTHCARE',
    'AMBULANCE',
    'ENVIRONMENT',
    'DISASTER_MANAGEMENT',
    'CITY_ADMINISTRATION',
    'PUBLIC'
);

CREATE TABLE departments (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(150) NOT NULL,
    code            department_code NOT NULL UNIQUE,
    description     TEXT,
    contact_email   VARCHAR(255),
    contact_phone   VARCHAR(20),
    active          BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Link users to departments
ALTER TABLE users ADD COLUMN department_id BIGINT REFERENCES departments (id) ON DELETE SET NULL;
CREATE INDEX idx_users_department ON users (department_id);
