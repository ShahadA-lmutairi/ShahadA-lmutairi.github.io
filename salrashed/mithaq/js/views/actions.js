import { canDownload, download, html } from '../dom.js';
import { PRIORITIES, STATUSES, ruleFor } from '../data.js';
import { toCSV } from '../lib/csv.js';
import { fromISO, shortDate } from '../format.js';
import { badge, button, daysLabel, option, page, statusTone } from '../ui.js';

const view = { query: '', status: '', sort: 'due', descending: false };
const order = { priority: (a) => PRIORITIES.indexOf(a.priority), status: (a) => STATUSES.indexOf(a.status) };
const value = (a) => (order[view.sort] ? order[view.sort](a) : a[view.sort]);

const visible = (actions) => actions
  .filter((a) => (!view.status || a.status === view.status) && `${a.id} ${a.title} ${a.owner} ${a.article ?? a.source}`.toLowerCase().includes(view.query.toLowerCase()))
  .sort((a, b) => (value(a) > value(b) ? 1 : value(a) < value(b) ? -1 : 0) * (view.descending ? -1 : 1));

const heading = (key, label) => html`<th aria-sort="${view.sort === key ? (view.descending ? 'descending' : 'ascending') : 'none'}"><button type="button" data-action="sort" data-key="${key}">${label}<span aria-hidden="true">${view.sort === key ? (view.descending ? '↓' : '↑') : ''}</span></button></th>`;

const drawer = (a, log) => {
  const rule = ruleFor(a.article);
  return html`<aside class="drawer" role="dialog" aria-label="${a.id}"><header><span class="id">${a.id}</span><a class="btn" id="close" href="#actions">Close</a></header>
    <h2>${a.title}</h2>
    <form data-id="${a.id}">
      <label>Status<select id="f-status" data-change="field" data-field="status">${STATUSES.map((s) => option(s, a.status))}</select></label>
      <label>Priority<select id="f-priority" data-change="field" data-field="priority">${PRIORITIES.map((s) => option(s, a.priority))}</select></label>
      <label>Owner<input id="f-owner" type="text" maxlength="60" value="${a.owner}" data-change="field" data-field="owner"></label>
      <label>Due<input id="f-due" type="date" value="${a.due}" data-change="field" data-field="due"></label>
    </form>
    <h3>Closed when</h3><p>${a.evidence}</p>
    ${rule ? html`<h3>Article ${a.article}, ${rule.guiding ? 'guiding' : 'mandatory'}</h3><p>${rule.summary}</p>` : html`<h3>Raised by monitoring</h3><p>${a.source}</p>`}
    <h3>History</h3>${log.length ? html`<ol class="log">${log.map((l) => html`<li>${l.text}<small>${new Date(l.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</small></li>`)}</ol>` : html`<p class="muted">No changes yet.</p>`}
  </aside>`;
};

export default {
  title: 'Action register',
  render({ state, today, param }) {
    const rows = visible(state.actions);
    const selected = state.actions.find((a) => a.id === param);
    return page('Action register', 'Follow-up on governance provisions, with an owner, a date and closing evidence', canDownload && button('export', 'Export CSV'), html`
      <form class="controls"><label class="wide">Search<input id="q" type="search" value="${view.query}" placeholder="Title, owner or article" data-input="query"></label>
        <label>Status<select id="fs" data-change="filter">${option('', view.status, 'All statuses')}${STATUSES.map((s) => option(s, view.status))}</select></label></form>
      <section class="panel flush"><table class="stack click"><thead><tr>${heading('id', 'ID')}${heading('title', 'Action')}${heading('owner', 'Owner')}${heading('due', 'Due')}${heading('priority', 'Priority')}${heading('status', 'Status')}</tr></thead>
        <tbody>${rows.map((a) => { const late = a.status !== 'Done' && fromISO(a.due) < today; return html`<tr class="${a.id === param ? 'on' : ''}" data-action="open" data-id="${a.id}"><td data-l="ID" class="id"><a href="#actions-${a.id}">${a.id}</a></td><td data-l="Action"><b>${a.title}</b><small class="sub">${a.article ? `Article ${a.article}` : `Monitoring, ${a.source}`}</small></td><td data-l="Owner">${a.owner}</td><td data-l="Due" class="nowrap">${shortDate(fromISO(a.due))}<small class="sub ${late ? 'late' : ''}">${a.status === 'Done' ? 'Closed' : daysLabel(today, fromISO(a.due))}</small></td><td data-l="Priority"><span class="dot ${a.priority.toLowerCase()}"></span>${a.priority}</td><td data-l="Status">${badge(a.status, statusTone[a.status])}</td></tr>`; })}</tbody></table>
        ${!rows.length && html`<p class="empty">No action matches. Clear the search or choose another status.</p>`}</section>
      <p class="note">Owners, dates and priorities are proposals made for this project. Changes are kept in this browser only.</p>
      ${selected && drawer(selected, state.log.filter((l) => l.id === param))}`);
  },
  input: { query: (v, { refresh }) => { view.query = v; refresh(); } },
  change: {
    filter: (v, { refresh }) => { view.status = v; refresh(); },
    field: (v, { state, store, toast }, el) => {
      const { id } = el.form.dataset;
      const { field } = el.dataset;
      const before = state.actions.find((a) => a.id === id);
      if (!v.trim()) { toast('This field cannot be empty'); el.value = before[field]; return; }
      if (before[field] === v) return;
      const show = (x) => (field === 'due' ? shortDate(fromISO(x)) : x);
      const text = `${field[0].toUpperCase()}${field.slice(1)} changed from ${show(before[field])} to ${show(v)}`;
      store.update({
        actions: state.actions.map((a) => (a.id === id ? { ...a, [field]: v } : a)),
        log: [{ id, text, at: Date.now() }, ...state.log].slice(0, 200),
      }, text);
      toast(`${id}: ${text}`, true);
    },
  },
  actions: {
    open: (el) => { if (!getSelection().toString()) location.hash = `actions-${el.dataset.id}`; },
    sort: (el, { refresh }) => { const { key } = el.dataset; view.descending = view.sort === key && !view.descending; view.sort = key; refresh(); },
    export: (_, { state, toast }) => {
      const cols = ['id', 'article', 'source', 'title', 'owner', 'due', 'priority', 'status', 'evidence'];
      download('mithaq-actions.csv', toCSV(cols, visible(state.actions).map((a) => cols.map((c) => a[c]))), 'text/csv');
      toast('Register exported');
    },
  },
};
