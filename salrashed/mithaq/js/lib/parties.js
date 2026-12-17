// Related party checks: totals per party against 1% of annual revenue.
export const THRESHOLD = 0.01;

export function summarize(deals, revenue) {
  const parties = new Map();
  for (const d of deals) {
    const key = d.party.trim().toLowerCase();
    const p = parties.get(key) ?? { name: d.party.trim(), total: 0, deals: 0, unapproved: 0 };
    p.total += d.amount;
    p.deals += 1;
    p.unapproved += d.approved ? 0 : 1;
    parties.set(key, p);
  }
  return [...parties.values()]
    .map((p) => ({ ...p, share: p.total / revenue, reached: p.total / revenue >= THRESHOLD }))
    .sort((a, b) => b.total - a.total);
}

export function parseLedger(text) {
  const deals = [];
  const errors = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const [date, party, amount, approved] = line.split(',').map((c) => c.trim());
    if (i === 0 && /date/i.test(date)) return;
    const value = Number(amount);
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && party && amount && value >= 0
      && /^(yes|no|y|n)$/i.test(approved ?? '');
    if (valid) deals.push({ date, party, amount: value, approved: /^y/i.test(approved) });
    else errors.push(i + 1);
  });
  return { deals, errors };
}
