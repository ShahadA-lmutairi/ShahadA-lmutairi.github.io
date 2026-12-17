// Cells starting with = + - @ are prefixed so a spreadsheet never runs them.
const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
export const toCSV = (header, rows) => [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
