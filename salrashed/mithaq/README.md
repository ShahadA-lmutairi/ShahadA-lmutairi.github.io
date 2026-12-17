# Mithaq

A governance, risk and compliance workspace for Saudi listed companies, built for a GRC Specialist application by Shahad Dyieb Almutairi.

Live: https://shahada-lmutairi.github.io/salrashed/mithaq/

## What it does

| Page | Purpose |
| --- | --- |
| Disclosure calendar | Works out results deadlines and closed periods, and shows how many trading days early publication adds. Exports `.ics`. |
| Action register | Tracks the eight governance provisions the 2025 annual report lists as not applied. Sort, search, edit, history, undo, CSV. |
| Annual report review | Compares the published report with the Corporate Governance Regulations. |
| Risk register | Rates six risks before and after controls and simulates yearly loss over 10,000 trials. |
| Related parties | Totals deals by party against 1% of revenue. Imports and exports CSV. |
| Board brief | Writes a one-page brief in English or Arabic from the current data. |

## Run it

No build step and no dependencies.

```
npm start     # http://localhost:8080
npm test      # Node 20 or later
```

## Structure

```
js/lib/     date, risk, ledger and CSV logic; no DOM access, covered by tests
js/views/   one module per page
js/store.js state, undo and browser storage
js/dom.js   escaped templates and in-place updates
js/data.js  public facts, demo records and sources
tests/      unit tests
```

## Decisions

- The CMA glossary defines a day as a business day, so interim deadlines count 30 business days. Closed periods use calendar days. The tests check four 2026 dates published by the Saudi Exchange.
- Deals with the same party are added together before the 1% check. This is cautious; the compliance officer decides how the rule applies.
- The simulation is seeded, so the same controls always give the same result.

## Limits

- Risks, losses, companies in the ledger, owners and due dates are demo data.
- Article summaries use the January 2023 English text. Check the current Arabic text before relying on them.
- Official holidays must be entered by hand.
- This is a personal project. It does not represent the company and is not legal advice.
