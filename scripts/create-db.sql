-- Run once against your local Postgres:
--   psql -U postgres -f scripts/create-db.sql
--
-- Or with Docker compose credentials:
--   psql -U salon -d postgres -f scripts/create-db.sql

SELECT 'Creating database salon_management (ignore error if it already exists)...';

CREATE DATABASE salon_management;
