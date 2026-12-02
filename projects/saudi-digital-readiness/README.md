# Saudi Arabia's Digital Readiness vs the GCC, 2014–2023

An end-to-end data analysis project: **Python** for collecting and cleaning the data, **SQL** for analysis, and **Tableau / Power BI** for the dashboard.

**Author:** Shahad Almutairi · [LinkedIn](https://www.linkedin.com/in/shahad-almutairi-pmp%C2%AE-cgs%C2%AE-cdmp%E2%84%A2-90832518a)
**Data:** World Bank, World Development Indicators (public API), 6 GCC countries × 5 indicators × 10 years = 300 records

![Fixed broadband 2023](figures/02_broadband_2023.png)

---

## Business question
How has Saudi Arabia's digital infrastructure developed over the last decade, and where does it stand today against the other GCC countries?

This matters for the Kingdom's data and AI ambitions: national digital services, cloud and AI adoption all depend on connectivity and secure infrastructure.

## Key findings

| # | Finding | Evidence |
|---|---------|----------|
| 1 | **Saudi Arabia closed a 16-point internet gap with the GCC and now leads.** Internet use rose from 64.7% of the population in 2014 to 100% from 2021 onwards. In 2014 it was 16.3 points below the GCC average; by 2023 it was 1.1 points above. | SQL Q2 |
| 2 | **Saudi Arabia has the highest fixed broadband rate in the GCC.** Subscriptions per 100 people grew from 21.1 (2015) to 43.6 (2023), more than double. It ranked 1st in 2022 and 2023, ahead of the UAE (37.1), and more than twice the GCC average (20.2). | SQL Q3, Q4, Q5 |
| 3 | **Growth accelerated after 2020.** Fixed broadband grew 14.1% in 2020, 32.8% in 2021 and 23.7% in 2022. | SQL Q3 |
| 4 | **Secure servers are the gap to close.** Secure internet servers rose 5.5× (77 to 426 per million, 2014–2023), but Saudi Arabia still ranked 4th of 6 in 2023, far behind Bahrain (5,578) and the UAE (2,120). | SQL Q5, notebook |
| 5 | **Mobile subscriptions fell, then recovered.** From 181.9 per 100 (2014) to 130.6 (2017), then back to 157.8 (2023). The cause is outside this dataset and worth further investigation. | notebook |

## Data quality
Checks run in the notebook and in SQL Q1:

| Check | Result | Action |
|-------|--------|--------|
| Duplicate country–indicator–year keys | 0 | None needed |
| Years and countries as expected | 2014–2023, 6 countries | None needed |
| Percentages outside 0–100 | 0 | None needed |
| ICT service exports, UAE | 9 of 10 years missing | UAE excluded from that indicator; **not imputed** |
| Fixed broadband, Saudi Arabia 2014 | missing | Saudi broadband growth measured from 2015 |

## Project structure
```
saudi-digital-readiness/
├── data/
│   ├── raw/    wdi_gcc_digital_2014_2023.csv     ← from the World Bank API
│   └── clean/  gcc_digital_long.csv               ← tidy, for SQL / Tableau / Power BI
│               gcc_digital_wide.csv               ← one row per country-year
├── scripts/
│   ├── 01_fetch_worldbank.py      ← downloads the raw data
│   └── 03_load_sqlite.py          ← builds the SQLite database and runs all queries
├── notebooks/
│   └── 02_clean_and_analyse.ipynb ← quality checks, cleaning, analysis, charts
├── sql/
│   ├── 01_schema.sql              ← star schema: dim_country, dim_indicator, fact_indicator
│   └── 02_analysis.sql            ← 6 queries: CTEs, window functions, ranking, self-join
├── tableau/
│   └── BUILD_GUIDE.md             ← Tableau calculated fields (LOD) and Power BI DAX measures
└── figures/                       ← charts exported by the notebook
```

## How to run
```bash
pip install pandas matplotlib jupyter
python scripts/01_fetch_worldbank.py          # 1. download fresh data (optional, raw file included)
jupyter notebook notebooks/02_clean_and_analyse.ipynb   # 2. run all cells
python scripts/03_load_sqlite.py              # 3. load SQLite and run the SQL analysis
```

## Skills shown
- **Python (pandas, matplotlib):** API extraction, data-quality checks, reshaping long ↔ wide, analysis, charts
- **SQL:** schema design, CTEs, `LAG` and `RANK` window functions, conditional aggregation, self-joins
- **Tableau:** parameters, LOD expressions, dual-axis charts, table calculations
- **Power BI:** DAX measures with `CALCULATE`, `REMOVEFILTERS`, `RANKX`
- **Data quality:** DAMA dimensions (uniqueness, validity, completeness), documented decisions, no silent imputation

## Source
World Bank, World Development Indicators. Indicators: `IT.NET.USER.ZS`, `IT.NET.BBND.P2`, `IT.CEL.SETS.P2`, `IT.NET.SECR.P6`, `BX.GSR.CCIS.ZS`. Retrieved through the World Bank Indicators API on 2 December 2026. Values are used exactly as published by the World Bank.
