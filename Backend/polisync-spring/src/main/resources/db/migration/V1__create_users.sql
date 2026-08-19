-- V1: Create roles and users

CREATE TYPE user_role AS ENUM (
    'CITIZEN',
    'POLICE_OFFICER',
    'TRAFFIC_OFFICER',
    'MUNICIPAL_OFFICER',
    'HOSPITAL_ADMIN',
    'AMBULANCE_DRIVER',
    'ENVIRONMENTAL_OFFICER',
    'DISASTER_MANAGEMENT_OFFICER',
    'CITY_COMMISSIONER',
    'SYSTEM_ADMIN'
);

CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    phone           VARCHAR(20),
    password_hash   VARCHAR(255) NOT NULL,
    role            user_role    NOT NULL DEFAULT 'CITIZEN',
    active          BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    last_login_at   TIMESTAMPTZ
);

CREATE INDEX idx_users_email  ON users (email);
CREATE INDEX idx_users_role   ON users (role);
CREATE INDEX idx_users_active ON users (active);
