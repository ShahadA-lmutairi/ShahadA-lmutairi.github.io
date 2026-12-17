import { canDownload, download, html } from '../dom.js';
import { addBusinessDays, iso, openDays, reportingPeriods, toICS, utc } from '../lib/calendar.js';
import { EXCHANGE_DATES } from '../data.js';
import { fromISO, shortDate } from '../format.js';
import { button, option, page, timeline } from '../ui.js';

const options = (s) => ({ holidays: s.holidays, leadDays: s.leadDays });
const whole = (v, max) => Math.min(max, Math.max(0, Math.floor(Number(v) || 0)));

export default {
  title: 'Disclosure calendar',
  render({ state: s, today }) {
    const periods = reportingPeriods(s.year, options(s));
    const open = openDays(s.year, options(s));
    const latest = openDays(s.year, { ...options(s), leadDays: 0 });
    return page('Disclosure calendar', 'Results deadlines and closed periods for directors and senior executives', canDownload && button('ics', 'Export .ics'), html`
      <form class="controls">
        <label>Financial year<select id="year" data-change="year">${[2026, 2027, 2028].map((y) => option(y, s.year))}</select></label>
        <label>Public holidays in each interim window<input id="holidays" type="number" min="0" max="15" value="${s.holidays}" data-input="holidays"></label>
        <label class="wide">Publish ahead of the deadline: <b>${s.leadDays} days</b><input id="lead" type="range" min="0" max="30" value="${s.leadDays}" data-input="leadDays"></label>
      </form>
      <section class="panel"><header><h2>${open} open days in ${s.year}</h2><span class="aside">${s.leadDays ? `${open - latest} more than publishing on the last day` : 'If every report is published on its last day'}</span></header>
        ${timeline([reportingPeriods(s.year - 1, options(s))[3], ...periods], utc(s.year, 0, 1), utc(s.year + 1, 3, 10), today)}</section>
      <section class="panel"><header><h2>Schedule</h2></header>
        <table class="stack"><thead><tr><th>Period</th><th>Period ends</th><th>Dealing closes</th><th>Planned publication</th><th>Last day to publish</th></tr></thead>
        <tbody>${periods.map((p) => html`<tr><td data-l="Period"><b>${p.name}</b></td><td data-l="Period ends">${shortDate(p.periodEnd)}</td><td data-l="Dealing closes">${shortDate(p.closedFrom)}</td><td data-l="Planned">${shortDate(p.planned)}</td><td data-l="Last day"><b>${shortDate(p.deadline)}</b></td></tr>`)}</tbody></table></section>
      <section class="panel"><header><h2>Checked against Saudi Exchange dates</h2></header>
        <table class="stack"><thead><tr><th>Quarter end</th><th>Calculated</th><th>Published</th><th>Result</th></tr></thead>
        <tbody>${EXCHANGE_DATES.map(([end, due]) => { const d = addBusinessDays(fromISO(end), 30); return html`<tr><td data-l="Quarter end">${shortDate(fromISO(end))}</td><td data-l="Calculated">${shortDate(d)}</td><td data-l="Published">${shortDate(fromISO(due))}</td><td data-l="Result">${iso(d) === due ? 'Match' : 'Different'}</td></tr>`; })}</tbody></table>
        <p class="note">Interim results are due within 30 business days, annual results within three months. Weekends are Friday and Saturday. Official holidays are not filled in for you.</p></section>`);
  },
  input: {
    holidays: (v, { store }) => store.update({ holidays: whole(v, 15) }),
    leadDays: (v, { store }) => store.update({ leadDays: whole(v, 30) }),
  },
  change: { year: (v, { store }) => store.update({ year: Number(v) }) },
  actions: {
    ics: (_, { state, today, toast }) => {
      download(`mithaq-${state.year}.ics`, toICS(reportingPeriods(state.year, options(state)), today), 'text/calendar');
      toast('Calendar exported');
    },
  },
};
