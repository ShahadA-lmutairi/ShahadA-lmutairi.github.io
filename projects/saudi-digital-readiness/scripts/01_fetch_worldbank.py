"""
Download the raw data for this project from the World Bank Indicators API.

Run:  python scripts/01_fetch_worldbank.py
Output: data/raw/wdi_gcc_digital_2014_2023.csv
"""
import csv
import json
import urllib.request
from pathlib import Path

COUNTRIES = ["SAU", "ARE", "QAT", "KWT", "BHR", "OMN"]
INDICATORS = {
    "IT.NET.USER.ZS": "Individuals using the Internet (% of population)",
    "IT.NET.BBND.P2": "Fixed broadband subscriptions (per 100 people)",
    "IT.CEL.SETS.P2": "Mobile cellular subscriptions (per 100 people)",
    "IT.NET.SECR.P6": "Secure Internet servers (per 1 million people)",
    "BX.GSR.CCIS.ZS": "ICT service exports (% of service exports, BoP)",
}
START, END = 2014, 2023
OUT = Path(__file__).resolve().parents[1] / "data" / "raw" / "wdi_gcc_digital_2014_2023.csv"


def fetch(indicator: str) -> list[dict]:
    url = (
        f"https://api.worldbank.org/v2/country/{';'.join(COUNTRIES)}/indicator/{indicator}"
        f"?format=json&date={START}:{END}&per_page=500"
    )
    with urllib.request.urlopen(url, timeout=30) as r:
        meta, records = json.load(r)
    return records or []


def main() -> None:
    rows = []
    for code, name in INDICATORS.items():
        for rec in fetch(code):
            rows.append([
                rec["countryiso3code"],
                rec["country"]["value"],
                code,
                name,
                int(rec["date"]),
                "" if rec["value"] is None else rec["value"],
            ])
    rows.sort(key=lambda r: (r[2], r[0], r[4]))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["country_code", "country_name", "indicator_code", "indicator_name", "year", "value"])
        w.writerows(rows)
    print(f"Saved {len(rows)} rows to {OUT}")


if __name__ == "__main__":
    main()
