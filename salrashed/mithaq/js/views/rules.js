import { html } from '../dom.js';
import { RULES, SOURCES } from '../data.js';
import { badge, option, page } from '../ui.js';

const view = { query: '', type: '' };
export default {
  title: 'Regulations',
  render({ state }) {
    const rows = RULES.filter((r) => (!view.type || String(r.guiding) === view.type) && `${r.article} ${r.name} ${r.summary}`.toLowerCase().includes(view.query.toLowerCase()));
    return page('Regulations', 'Selected articles of the CMA Corporate Governance Regulations, summarised', html`<a class="btn" href="${SOURCES.cgr.url}">Open the source text</a>`, html`
      <form class="controls"><label class="wide">Search<input id="rq" type="search" value="${view.query}" placeholder="Audit, website, training" data-input="query"></label>
        <label>Type<select id="rt" data-change="type">${option('', view.type, 'All articles')}${option('false', view.type, 'Mandatory')}${option('true', view.type, 'Guiding')}</select></label></form>
      <section class="panel flush"><table class="stack"><thead><tr><th>Article</th><th>Subject</th><th>Summary</th><th>Type</th><th>Action</th></tr></thead>
        <tbody>${rows.map((r) => { const a = state.actions.find((x) => x.article === r.article); return html`<tr><td data-l="Article" class="id">${r.article}</td><td data-l="Subject"><b>${r.name}</b></td><td data-l="Summary">${r.summary}</td><td data-l="Type">${badge(r.guiding ? 'Guiding' : 'Mandatory', r.guiding ? 'neutral' : 'progress')}</td><td data-l="Action">${a ? html`<a href="#actions-${a.id}">${a.id}</a>` : html`<span class="muted">None</span>`}</td></tr>`; })}</tbody></table>
        ${!rows.length && html`<p class="empty">No article matches. Try a shorter word.</p>`}</section>
      <p class="note">Summaries of the January 2023 English text. Check the current Arabic text before relying on them.</p>`);
  },
  input: { query: (v, { refresh }) => { view.query = v; refresh(); } },
  change: { type: (v, { refresh }) => { view.type = v; refresh(); } },
};
