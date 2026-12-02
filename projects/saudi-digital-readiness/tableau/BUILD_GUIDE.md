# Dashboard build guide: Tableau Public and Power BI

Both dashboards use the same clean file: `data/clean/gcc_digital_long.csv`.

Target layout (one page, 1200 × 800):

```
┌───────────────────────────────────────────────────────────────┐
│ Title: Saudi Arabia's Digital Readiness vs the GCC, 2014–2023 │
├──────────────┬──────────────┬──────────────┬──────────────────┤
│ KPI: Internet│ KPI: Fixed   │ KPI: Secure  │ Filter: Indicator│
│ users 2023   │ broadband    │ servers 2023 │ (parameter)      │
├──────────────┴──────────────┴──────────────┴──────────────────┤
│ Line: Saudi Arabia vs GCC average for the selected indicator  │
├───────────────────────────────┬───────────────────────────────┤
│ Bar: 2023 ranking, KSA in navy│ Table: KSA rank in GCC by year│
└───────────────────────────────┴───────────────────────────────┘
Footer: Source: World Bank WDI (API), retrieved 2 Dec 2026
```

Colours: Saudi Arabia `#0B2A55` (navy), GCC average `#E8711A` (orange), other countries `#B8C0CC` (grey).

---

## A. Tableau Public

### 1. Connect
Tableau Public → Connect → Text file → `gcc_digital_long.csv`.
Check data types: `year` = Number (whole) and convert it to **Discrete**, `value` = Number (decimal).

### 2. Parameter: choose the indicator
- Create Parameter **p_Indicator**, data type String, List, values = the five `indicator_name` values.
- Show the parameter control.
- Calculated field **Selected Value**:
  ```
  IF [Indicator Name] = [p_Indicator] THEN [Value] END
  ```

### 3. Calculated fields
- **Is KSA**
  ```
  [Country Code] = "SAU"
  ```
- **GCC Average (LOD)**: average of all six countries for that year and indicator, unaffected by country filters
  ```
  { FIXED [Year], [Indicator Code] : AVG([Value]) }
  ```
- **KSA Gap to GCC (pts)**
  ```
  SUM(IF [Is KSA] THEN [Value] END) - AVG([GCC Average (LOD)])
  ```
- **GCC Rank** (table calculation, compute using Country Code, restart every Year)
  ```
  RANK(SUM([Selected Value]), 'desc')
  ```

### 4. Sheets
1. **KPI cards** (three sheets): filter Country Code = SAU, Year = 2023, one indicator each. Show the value in large text.
2. **Trend**: Columns = Year, Rows = `Selected Value` (filtered to SAU) and `GCC Average (LOD)` as a dual axis, synchronised. KSA solid navy line, GCC dashed orange line.
3. **2023 Ranking**: Rows = Country Name, Columns = `Selected Value`, filter Year = 2023, sort descending, colour by `Is KSA`.
4. **Rank table**: Rows = Year, Text = `GCC Rank`, filter Country Code = SAU.

### 5. Dashboard and publish
- New Dashboard, size 1200 × 800, add the sheets in the layout above, add the footer text with the source.
- Add the parameter control top right.
- File → Save to Tableau Public. Copy the link into your CV and portfolio.

---

## B. Power BI

### 1. Load and model
Get data → Text/CSV → `gcc_digital_long.csv` → Transform data:
- `year` → Whole number, `value` → Decimal number.
- Close & Apply.

### 2. Measures (DAX)
```DAX
Selected Value = SUM ( gcc_digital_long[value] )

KSA Value =
CALCULATE ( [Selected Value], gcc_digital_long[country_code] = "SAU" )

GCC Average =
CALCULATE (
    AVERAGE ( gcc_digital_long[value] ),
    REMOVEFILTERS ( gcc_digital_long[country_code], gcc_digital_long[country_name] )
)

KSA Gap to GCC = [KSA Value] - [GCC Average]

GCC Rank =
RANKX (
    ALLSELECTED ( gcc_digital_long[country_name] ),
    [Selected Value],
    ,
    DESC,
    DENSE
)
```

### 3. Visuals
- Slicer on `indicator_name` (single select).
- Three Card visuals with `KSA Value`, page filter Year = 2023, one per indicator.
- Line chart: X = year, Y = `KSA Value` and `GCC Average`.
- Bar chart: Y = country_name, X = `Selected Value`, filter Year = 2023, conditional colour for Saudi Arabia.
- Text box footer with the data source.

### 4. Share
Save the `.pbix` into the `powerbi/` folder of this repository and export a PDF and PNG of the page into `figures/`.
