import { canDownload, download, html } from '../dom.js';
import { parseLedger, summarize, THRESHOLD } from '../lib/parties.js';
import { toCSV } from '../lib/csv.js';
import { amount, fromISO, percent, plural, shortDate } from '../format.js';
import { badge, button, page } from '../ui.js';

const view = { importing: false, message: '', draft: '' };

export default {
  title: 'Related parties',
  render({ state: s }) {
    const parties = summarize(s.deals, s.revenue);
    const scale = Math.max(0.02, ...parties.map((p) => p.share));
    return page('Related parties', 'Deals totalled by party and compared with 1% of annual revenue', html`${button('toggle', view.importing ? 'Cancel import' : 'Import CSV')}${canDownload && button('export', 'Export CSV')}`, html`
      ${view.importing && html`<section class="panel"><header><h2>Import a ledger</h2></header><label>One deal on each line: date, party, amount, approved<textarea id="csv" rows="6" spellcheck="false" placeholder="2026-12-10, Wadi Haulage, 1500000, yes" data-input="draft">${view.draft}</textarea></label><p class="note ${view.message ? 'late' : ''}" role="alert">${view.message || 'This replaces the current ledger. You can undo it.'}</p>${button('import', 'Import deals', 'primary')}</section>`}
      <section class="panel"><header><h2>Position by party</h2><label class="inline">Annual revenue, SAR<input id="revenue" type="number" min="1" step="1000000" value="${s.revenue}" data-change="revenue"></label></header>
        <table class="stack"><thead><tr><th>Party</th><th class="n">Deals</th><th class="n">Total, SAR</th><th class="grow">Share of revenue</th><th></th></tr></thead>
        <tbody>${parties.map((p) => html`<tr><td data-l="Party"><b>${p.name}</b></td><td data-l="Deals" class="n">${p.deals}</td><td data-l="Total" class="n">${amount(p.total)}</td><td data-l="Share"><div class="share"><div><i class="${p.reached ? 'over' : ''}" style="width:${(p.share / scale) * 100}%"></i><u style="left:${(THRESHOLD / scale) * 100}%"></u></div><span>${percent(p.share, 2)}</span></div></td><td data-l="Check">${p.reached ? badge('Review disclosure', 'high') : badge('Below 1%', 'neutral')}</td></tr>`)}</tbody></table>
        <p class="note">The vertical mark is 1%. Totalling deals by party is a cautious choice; the compliance officer decides how the rule applies.</p></section>
      <section class="panel"><header><h2>Ledger</h2><span class="aside">${plural(s.deals.filter((d) => !d.approved).length, 'deal')} without approval</span></header>
        <table class="stack"><thead><tr><th>Date</th><th>Party</th><th class="n">Amount, SAR</th><th>Approved</th></tr></thead>
        <tbody>${s.deals.map((d, i) => html`<tr><td data-l="Date" class="nowrap">${shortDate(fromISO(d.date))}</td><td data-l="Party">${d.party}</td><td data-l="Amount" class="n">${amount(d.amount)}</td><td data-l="Approved"><input class="switch" id="ap-${i}" type="checkbox" role="switch" aria-label="Approved: ${d.party}" data-change="approve" data-i="${i}" ${d.approved ? html`checked` : ''}></td></tr>`)}</tbody></table>
        <p class="note">Demo data. The companies and amounts are fictional.</p></section>`);
  },
  input: { draft: (v) => { view.draft = v; } },
  change: {
    revenue: (v, { store, toast }, el) => { const n = Number(v); if (n > 0) store.update({ revenue: n }, 'Revenue changed'); else { toast('Enter a revenue above zero'); el.value = store.state.revenue; } },
    approve: (_, { state, store }, el) => store.update({ deals: state.deals.map((d, i) => (i === Number(el.dataset.i) ? { ...d, approved: el.checked } : d)) }, 'Approval changed'),
  },
  actions: {
    toggle: (_, { refresh }) => { view.importing = !view.importing; view.message = ''; refresh(); document.getElementById('csv')?.focus(); },
    import: (_, { store, refresh, toast }) => {
      const { deals, errors } = parseLedger(view.draft);
      if (errors.length || !deals.length) {
        view.message = errors.length ? `Nothing imported. Fix line ${errors.join(', ')}: use 2026-12-10, party, amount without commas, yes or no.` : 'Nothing to import yet.';
        refresh(); return;
      }
      view.importing = false; view.message = ''; view.draft = '';
      store.update({ deals }, 'Ledger imported');
      toast(`${plural(deals.length, 'deal')} imported`, true);
    },
    export: (_, { state, toast }) => {
      download('mithaq-ledger.csv', toCSV(['date', 'party', 'amount', 'approved'], state.deals.map((d) => [d.date, d.party, d.amount, d.approved ? 'yes' : 'no'])), 'text/csv');
      toast('Ledger exported');
    },
  },
};
