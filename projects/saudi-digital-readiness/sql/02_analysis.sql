-- Saudi Digital Readiness vs GCC: analysis queries
-- Tested on SQLite 3.53. Standard SQL with window functions (also runs on PostgreSQL).

-- Q1. Data quality: missing values by indicator and country
SELECT f.indicator_code,
       f.country_code,
       COUNT(*)                                        AS years,
       SUM(CASE WHEN f.value IS NULL THEN 1 ELSE 0 END) AS missing_years
FROM   fact_indicator f
GROUP BY f.indicator_code, f.country_code
HAVING SUM(CASE WHEN f.value IS NULL THEN 1 ELSE 0 END) > 0
ORDER BY missing_years DESC;


-- Q2. Saudi Arabia vs the GCC average, internet users, by year
WITH net AS (
    SELECT country_code, year, value
    FROM   fact_indicator
    WHERE  indicator_code = 'IT.NET.USER.ZS'
)
SELECT n.year,
       ROUND(MAX(CASE WHEN n.country_code = 'SAU' THEN n.value END), 1)            AS ksa_pct,
       ROUND(AVG(n.value), 1)                                                      AS gcc_avg_pct,
       ROUND(MAX(CASE WHEN n.country_code = 'SAU' THEN n.value END) - AVG(n.value), 1) AS gap_pts
FROM   net n
GROUP BY n.year
ORDER BY n.year;


-- Q3. Year-on-year change in Saudi fixed broadband (LAG window function)
SELECT year,
       ROUND(value, 2)                                              AS broadband_per_100,
       ROUND(value - LAG(value) OVER (ORDER BY year), 2)            AS yoy_change,
       ROUND(100.0 * (value - LAG(value) OVER (ORDER BY year))
             / LAG(value) OVER (ORDER BY year), 1)                  AS yoy_pct
FROM   fact_indicator
WHERE  country_code = 'SAU'
  AND  indicator_code = 'IT.NET.BBND.P2'
  AND  value IS NOT NULL
ORDER BY year;


-- Q4. GCC ranking on fixed broadband each year (RANK partitioned by year)
WITH ranked AS (
    SELECT f.year,
           c.country_name,
           ROUND(f.value, 1) AS broadband_per_100,
           RANK() OVER (PARTITION BY f.year ORDER BY f.value DESC) AS gcc_rank
    FROM   fact_indicator f
    JOIN   dim_country c ON c.country_code = f.country_code
    WHERE  f.indicator_code = 'IT.NET.BBND.P2'
      AND  f.value IS NOT NULL
)
SELECT year, country_name, broadband_per_100, gcc_rank
FROM   ranked
WHERE  country_name = 'Saudi Arabia'
ORDER BY year;


-- Q5. 2023 snapshot: every country, four indicators side by side (conditional aggregation)
SELECT c.country_name,
       ROUND(MAX(CASE WHEN f.indicator_code = 'IT.NET.USER.ZS' THEN f.value END), 1) AS internet_users_pct,
       ROUND(MAX(CASE WHEN f.indicator_code = 'IT.NET.BBND.P2' THEN f.value END), 1) AS broadband_per_100,
       ROUND(MAX(CASE WHEN f.indicator_code = 'IT.CEL.SETS.P2' THEN f.value END), 1) AS mobile_per_100,
       ROUND(MAX(CASE WHEN f.indicator_code = 'IT.NET.SECR.P6' THEN f.value END), 1) AS secure_servers_per_m
FROM   fact_indicator f
JOIN   dim_country c ON c.country_code = f.country_code
WHERE  f.year = 2023
GROUP BY c.country_name
ORDER BY broadband_per_100 DESC;


-- Q6. Growth multiple 2015 -> 2023 for Saudi Arabia (self-join)
SELECT i.metric,
       ROUND(a.value, 1)            AS value_2015,
       ROUND(b.value, 1)            AS value_2023,
       ROUND(b.value / a.value, 2)  AS growth_multiple
FROM   fact_indicator a
JOIN   fact_indicator b ON b.country_code = a.country_code
                       AND b.indicator_code = a.indicator_code
                       AND b.year = 2023
JOIN   dim_indicator i  ON i.indicator_code = a.indicator_code
WHERE  a.country_code = 'SAU'
  AND  a.year = 2015
  AND  a.indicator_code <> 'BX.GSR.CCIS.ZS'
ORDER BY growth_multiple DESC;
