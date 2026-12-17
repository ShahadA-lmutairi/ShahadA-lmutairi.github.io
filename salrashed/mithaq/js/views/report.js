import { html } from '../dom.js';
import { ACTIONS, CHECKS, OBSERVATIONS, SOURCES, ruleFor } from '../data.js';
import { percent } from '../format.js';
import { page } from '../ui.js';

export default {
  title: 'Annual report review',
  render: ({ state }) => page('Annual report review', 'Published 2025 annual report against the Corporate Governance Regulations', html`<a class="btn" href="${SOURCES.report.url}">Open the report</a>`, html`
    <p class="finding">The eight provisions the company reports as not applied are all guiding. None is mandatory.</p>
    <section class="panel"><header><h2>Provisions not applied</h2><span class="aside">Report p. 97</span></header>
      <table class="stack"><thead><tr><th>Article</th><th>Provision</th><th>What it asks for</th><th>Type</th><th>Action</th></tr></thead>
      <tbody>${ACTIONS.map((a) => { const r = ruleFor(a.article); return html`<tr><td data-l="Article" class="id">${a.article}</td><td data-l="Provision"><b>${r.name}</b></td><td data-l="Asks for">${r.summary}</td><td data-l="Type">Guiding</td><td data-l="Action"><a href="#actions-${a.id}">${a.id}</a><small class="sub">${state.actions.find((x) => x.id === a.id).status}</small></td></tr>`; })}</tbody></table></section>
    <div class="split">
      <section class="panel"><header><h2>Mandatory minimums</h2></header>
        <table class="stack"><thead><tr><th>Requirement</th><th>Minimum</th><th>Reported</th></tr></thead><tbody>${CHECKS.map((c) => html`<tr><td data-l="Requirement"><b>${c.name}</b><small class="sub">Article ${c.article}, report p. ${c.pages}</small></td><td data-l="Minimum">${c.required}</td><td data-l="Reported">${c.reported}</td></tr>`)}</tbody></table>
        <p class="note">All three were met.</p></section>
      <section class="panel"><header><h2>Internal audit follow-up</h2><span class="aside">Report p. 98</span></header>
        <div class="units" role="img" aria-label="64 observations by status">${OBSERVATIONS.map(([, n, k]) => Array.from({ length: n }, () => html`<i class="${k}"></i>`))}</div>
        <table class="plain"><tbody>${OBSERVATIONS.map(([name, n, k]) => html`<tr><td><span class="dot ${k}"></span>${name}</td><td class="n">${n}</td><td class="n">${percent(n / 64, 1)}</td></tr>`)}</tbody></table></section>
    </div>
    <p class="note">The report covers the year before the March 2026 listing. Article text is the January 2023 English version; check the current Arabic text before relying on it.</p>`),
};
