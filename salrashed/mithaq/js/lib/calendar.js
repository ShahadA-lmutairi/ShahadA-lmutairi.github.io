// Disclosure deadlines and closed periods, Main Market, year ending 31 December.
// The CMA glossary defines "day" as a business day. Closed periods use calendar days.
const DAY = 864e5;
const INTERIM_LIMIT = 30;

export const utc = (y, m, d) => new Date(Date.UTC(y, m, d));
export const addDays = (date, n) => new Date(+date + n * DAY);
export const daysBetween = (a, b) => Math.round((b - a) / DAY);
export const iso = (date) => date.toISOString().slice(0, 10);

const isWeekend = (date) => date.getUTCDay() > 4; // Friday, Saturday

export function addBusinessDays(date, n) {
  let d = date;
  while (n > 0) {
    d = addDays(d, 1);
    if (!isWeekend(d)) n--;
  }
  return d;
}

const PERIODS = [
  { id: 'q1', name: 'First quarter', ar: 'نتائج الربع الأول', end: [2, 31] },
  { id: 'q2', name: 'Second quarter', ar: 'نتائج الربع الثاني', end: [5, 30] },
  { id: 'q3', name: 'Third quarter', ar: 'نتائج الربع الثالث', end: [8, 30] },
  { id: 'fy', name: 'Annual', ar: 'القوائم السنوية', end: [11, 31] },
];

export function reportingPeriods(year, { holidays = 0, leadDays = 0 } = {}) {
  return PERIODS.map(({ id, name, ar, end }) => {
    const annual = id === 'fy';
    const periodEnd = utc(year, ...end);
    const deadline = annual
      ? utc(year + 1, 2, 31)
      : addBusinessDays(periodEnd, INTERIM_LIMIT + holidays);
    const planned = new Date(Math.max(addDays(periodEnd, 1), addDays(deadline, -leadDays)));
    return { id, name, ar, year, periodEnd, deadline, planned, closedFrom: addDays(periodEnd, annual ? -30 : -15) };
  });
}

export function openDays(year, options) {
  const periods = [reportingPeriods(year - 1, options)[3], ...reportingPeriods(year, options)];
  let open = 0;
  for (let d = utc(year, 0, 1); d < utc(year + 1, 0, 1); d = addDays(d, 1)) {
    if (!periods.some((p) => d >= p.closedFrom && d <= p.planned)) open++;
  }
  return open;
}

export function nextDeadline(today) {
  const y = today.getUTCFullYear();
  return [...reportingPeriods(y - 1), ...reportingPeriods(y)].find((p) => p.deadline >= today);
}

export function toICS(periods, stamp) {
  const day = (d) => iso(d).replaceAll('-', '');
  const event = (uid, date, summary) => [
    'BEGIN:VEVENT', `UID:${uid}@mithaq`, `DTSTAMP:${day(stamp)}T000000Z`,
    `DTSTART;VALUE=DATE:${day(date)}`, `SUMMARY:${summary}`, 'END:VEVENT',
  ];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mithaq//EN',
    ...periods.flatMap((p) => [
      ...event(`${p.year}-${p.id}-closed`, p.closedFrom, `Closed period starts: ${p.name} ${p.year}`),
      ...event(`${p.year}-${p.id}-due`, p.deadline, `Last day to publish: ${p.name} ${p.year}`),
    ]),
    'END:VCALENDAR'].join('\r\n');
}
