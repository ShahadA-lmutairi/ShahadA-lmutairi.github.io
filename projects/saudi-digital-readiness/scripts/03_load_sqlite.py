"""
Load the clean data into a local SQLite database and run every query in sql/02_analysis.sql.

Run:  python scripts/03_load_sqlite.py
Output: data/gcc_digital.db  (+ query results printed to the screen)
"""
import sqlite3
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "data" / "gcc_digital.db"

df = pd.read_csv(ROOT / "data" / "clean" / "gcc_digital_long.csv")

con = sqlite3.connect(DB)
con.executescript((ROOT / "sql" / "01_schema.sql").read_text())
df[["country_code", "country_name"]].drop_duplicates().to_sql("dim_country", con, if_exists="append", index=False)
df[["indicator_code", "metric", "indicator_name"]].drop_duplicates().to_sql("dim_indicator", con, if_exists="append", index=False)
df[["country_code", "indicator_code", "year", "value"]].to_sql("fact_indicator", con, if_exists="append", index=False)

queries = [q.strip() for q in (ROOT / "sql" / "02_analysis.sql").read_text().split(";") if "SELECT" in q]
pd.set_option("display.width", 160)
for q in queries:
    title = next(line for line in q.splitlines() if line.startswith("-- Q"))
    print("\n" + title)
    print(pd.read_sql_query(q, con).to_string(index=False))
con.close()
