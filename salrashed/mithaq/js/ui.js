import { html } from './dom.js';
import { daysBetween, utc } from './lib/calendar.js';
import { shortDate } from './format.js';

export const page = (title, subtitle, actions, body) => html`
  <header class="pagehead"><div><h1 tabindex="-1">${title}</h1><p>${subtitle}</p></div>${actions && html`<div class="tools">${actions}</div>`}</header>${body}`;

export const badge = (text, tone) => html`<span class="badge ${tone}">${text}</span>`;
export const button = (action, label, extra = '') => html`<button type="button" data-action="${action}" class="${extra}">${label}</button>`;
export const option = (value, current, label = value) => (String(value) === String(current)
  ? html`<option value="${value}" selected>${label}</option>` : html`<option value="${value}">${label}</option>`);
export const statusTone = { Open: 'neutral', 'In progress': 'progress', Blocked: 'high', Done: 'done' };

export function timeline(periods, from, to, today) {
  const span = to - from;
  const at = (d) => Math.max(0, Math.min(100, ((d - from) / span) * 100));
  const months = [];
  for (let d = utc(from.getUTCFullYear(), from.getUTCMonth() + 1, 1); d < to; d = utc(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)) months.push(d);
  const rows = periods.filter((p) => p.deadline > from && p.closedFrom < to);
  return html`<div class="gantt">
    <div class="months" aria-hidden="true">${months.filter((d) => at(d) < 95).map((d, i) => html`<span class="${i % 2 ? 'odd' : ''}" style="left:${at(d)}%">${d.toLocaleDateString('en', { month: 'short', timeZone: 'UTC' })}${d.getUTCMonth() === 0 ? html`<b>${d.getUTCFullYear()}</b>` : ''}</span>`)}</div>
    <div class="rows">${months.map((d) => html`<i class="grid" style="left:${at(d)}%"></i>`)}
      ${rows.map((p) => html`<div class="lane"><div class="bar" style="left:${at(p.closedFrom)}%;width:${at(p.planned) - at(p.closedFrom)}%" title="Closed ${shortDate(p.closedFrom)} to ${shortDate(p.planned)}"></div>
        ${p.deadline < to && html`<i class="due" style="left:${at(p.deadline)}%"></i>`}
        <span class="${at(p.closedFrom) > 45 ? 'before' : ''}" style="${at(p.closedFrom) > 45 ? `right:${100 - at(p.closedFrom)}` : `left:${at(p.deadline)}`}%">${p.name} ${p.year}</span></div>`)}
      ${today >= from && today <= to && html`<i class="today" style="left:${at(today)}%"><b>Today</b></i>`}</div></div>
    <p class="note key"><span><i class="kbar"></i>Dealing closed</span><span><i class="kdue"></i>Last day to publish</span></p>`;
}
export const daysLabel = (today, date) => { const n = daysBetween(today, date); return n < 0 ? `${-n} days late` : `${n} days`; };
