-- Saudi Digital Readiness vs GCC: database schema (SQLite / PostgreSQL compatible)
-- Load data/clean/gcc_digital_long.csv into fact_indicator.

DROP TABLE IF EXISTS dim_country;
DROP TABLE IF EXISTS dim_indicator;
DROP TABLE IF EXISTS fact_indicator;

CREATE TABLE dim_country (
    country_code  CHAR(3) PRIMARY KEY,
    country_name  VARCHAR(60) NOT NULL
);

CREATE TABLE dim_indicator (
    indicator_code  VARCHAR(20) PRIMARY KEY,
    metric          VARCHAR(30) NOT NULL,
    indicator_name  VARCHAR(120) NOT NULL
);

CREATE TABLE fact_indicator (
    country_code    CHAR(3)     NOT NULL REFERENCES dim_country(country_code),
    indicator_code  VARCHAR(20) NOT NULL REFERENCES dim_indicator(indicator_code),
    year            INTEGER     NOT NULL,
    value           NUMERIC,            -- NULL = not reported by the World Bank
    PRIMARY KEY (country_code, indicator_code, year)
);
