import { html } from '../dom.js';
import { addDays, daysBetween, nextDeadline, reportingPeriods, utc } from '../lib/calendar.js';
import { summarize } from '../lib/parties.js';
import { exposure, rate } from '../lib/risk.js';
import { OBSERVATIONS, RISKS } from '../data.js';
import { fromISO, percent, plural, shortDate } from '../format.js';
import { page, timeline } from '../ui.js';

const attention = ({ state, today }) => {
  const items = [];
  for (const d of state.deals.filter((x) => !x.approved)) {
    items.push({ rank: 0, level: 'High', title: `${d.party}: deal without a recorded approval`, meta: shortDate(fromISO(d.date)), href: '#parties' });
  }
  for (const a of state.actions.filter((x) => x.status !== 'Done')) {
    const left = daysBetween(today, fromISO(a.due));
    if (left < 0 || a.status === 'Blocked') items.push({ rank: 1, level: 'High', title: a.title, meta: left < 0 ? `${-left} days late` : 'Blocked', href: `#actions-${a.id}` });
    else if (left <= 60) items.push({ rank: 2, level: 'Medium', title: a.title, meta: `Due in ${plural(left, 'day')}`, href: `#actions-${a.id}` });
  }
  for (const r of RISKS) {
    if (rate(exposure(r, state.controls.includes(r.id))).level === 'High') items.push({ rank: 3, level: 'High', title: `${r.name}: control not running`, meta: r.owner, href: '#risks' });
  }
  return items.sort((a, b) => a.rank - b.rank);
};

export default {
  title: 'Overview',
  render(ctx) {
    const { state, today } = ctx;
    const next = nextDeadline(today);
    const left = daysBetween(today, next.deadline);
    const closed = today >= next.closedFrom;
    const open = state.actions.filter((a) => a.status !== 'Done').length;
    const parties = summarize(state.deals, state.revenue);
    const items = attention(ctx);
    const start = utc(today.getUTCFullYear(), today.getUTCMonth(), 1);
    const periods = [today.getUTCFullYear() - 1, today.getUTCFullYear(), today.getUTCFullYear() + 1].flatMap((y) => reportingPeriods(y));
    return page('Overview', `Position on ${shortDate(today)}`, null, html`
      <dl class="figures">
        <div><dt>Next results deadline</dt><dd>${left}<small>days</small></dd><p>${next.name} ${next.year}, ${shortDate(next.deadline)}</p></div>
        <div><dt>Dealing window</dt><dd>${closed ? 'Closed' : 'Open'}</dd><p>${closed ? 'Until results are published' : `Closes ${shortDate(next.closedFrom)}`}</p></div>
        <div><dt>Governance actions open</dt><dd>${open}<small>of ${state.actions.length}</small></dd><p>Report follow-up and live controls</p></div>
        <div><dt>Parties at 1% of revenue</dt><dd>${parties.filter((p) => p.reached).length}<small>of ${parties.length}</small></dd><p>Demo ledger</p></div>
      </dl>
      <section class="panel"><header><h2>Closed periods, next 12 months</h2><a href="#calendar">Open calendar</a></header>
        ${timeline(periods, start, addDays(start, 365), today)}</section>
      <div class="split">
        <section class="panel"><header><h2>Needs attention</h2><span class="count">${items.length}</span></header>
          ${items.length ? html`<ul class="list">${items.slice(0, 8).map((i) => html`<li><a href="${i.href}"><span class="dot ${i.level.toLowerCase()}"></span><span>${i.title}</span><small>${i.meta}</small></a></li>`)}</ul>` : html`<p class="empty">Nothing is late, blocked or missing an approval.</p>`}</section>
        <section class="panel"><header><h2>Internal audit observations, 2025</h2><a href="#report">Open report review</a></header>
          <div class="stackbar" role="img" aria-label="${OBSERVATIONS.map(([n, c]) => `${n} ${c}`).join(', ')}">${OBSERVATIONS.map(([, n, k]) => html`<i class="${k}" style="flex:${n}"></i>`)}</div>
          <table class="plain"><tbody>${OBSERVATIONS.map(([name, n, k]) => html`<tr><td><span class="dot ${k}"></span>${name}</td><td class="n">${n}</td><td class="n">${percent(n / 64)}</td></tr>`)}</tbody></table>
          <p class="note">64 observations in total. 29 were still open at year end.</p></section>
      </div>`);
  },
};
