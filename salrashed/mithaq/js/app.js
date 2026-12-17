import { html, patch } from './dom.js';
import { createStore } from './store.js';
import { utc } from './lib/calendar.js';
import { RISKS, RULES } from './data.js';
import overview from './views/overview.js';
import calendar from './views/calendar.js';
import actions from './views/actions.js';
import report from './views/report.js';
import risks from './views/risks.js';
import parties from './views/parties.js';
import rules from './views/rules.js';
import brief from './views/brief.js';
import about from './views/about.js';

const views = { overview, calendar, actions, report, risks, parties, rules, brief, about };
const main = document.getElementById('main');
const $ = (id) => document.getElementById(id);
const now = new Date();
const today = utc(now.getFullYear(), now.getMonth(), now.getDate());

const route = () => {
  const [name, ...rest] = location.hash.slice(1).split('-');
  return views[name] ? { name, param: rest.join('-') } : { name: 'overview', param: '' };
};

const store = createStore(() => refresh());
const context = () => ({ state: store.state, store, today, param: route().param, refresh, toast });

function refresh() {
  const { name } = route();
  patch(main, views[name].render(context()));
  document.title = name === 'overview' ? 'Mithaq GRC workspace' : `${views[name].title} | Mithaq`;
  document.querySelectorAll('nav a').forEach((a) => (a.hash === `#${name}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $('undo').disabled = !store.canUndo;
}

let timer;
function toast(message, undoable = false) {
  patch($('toast'), html`<span>${message}</span>${undoable && html`<button type="button" id="toast-undo">Undo</button>`}`);
  $('toast').classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => $('toast').classList.remove('show'), 5000);
}
const undo = () => { const label = store.undo(); if (label) toast(`Undone: ${label}`); };

// One listener per event type; each view declares what it handles.
for (const type of ['input', 'change']) {
  main.addEventListener(type, (e) => {
    const key = e.target.dataset[type];
    if (key) views[route().name][type]?.[key]?.(e.target.value, context(), e.target);
  });
}
main.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action], a, input, select');
  if (el?.dataset.action) views[route().name].actions?.[el.dataset.action]?.(el, context());
});
main.addEventListener('submit', (e) => e.preventDefault());

let last = route();
addEventListener('hashchange', () => {
  const next = route();
  document.body.classList.remove('menu');
  $('menu').setAttribute('aria-expanded', 'false');
  refresh();
  if (next.name !== last.name) { scrollTo(0, 0); main.querySelector('h1').focus({ preventScroll: true }); }
  else if (next.param) $('close')?.focus({ preventScroll: true });
  else if (last.param) main.querySelector(`a[href="#actions-${last.param}"]`)?.focus();
  last = next;
});

/* Command palette */
const commands = () => [
  ...Object.entries(views).map(([k, v]) => ({ label: v.title, hint: 'Page', href: `#${k}` })),
  ...store.state.actions.map((a) => ({ label: `${a.id} ${a.title}`, hint: 'Action', href: `#actions-${a.id}` })),
  ...RISKS.map((r) => ({ label: `${r.id} ${r.name}`, hint: 'Risk', href: '#risks' })),
  ...RULES.map((r) => ({ label: `Article ${r.article} ${r.name}`, hint: 'Regulation', href: '#rules' })),
];
let matches = [];
let active = 0;
function renderPalette() {
  const words = $('pq').value.toLowerCase().split(/\s+/).filter(Boolean);
  matches = commands().filter((c) => words.every((w) => c.label.toLowerCase().includes(w))).slice(0, 9);
  active = Math.min(active, Math.max(0, matches.length - 1));
  patch($('results'), matches.length ? html`${matches.map((c, i) => html`<li role="option" id="opt-${i}" aria-selected="${i === active}" data-i="${i}"><span>${c.label}</span><small>${c.hint}</small></li>`)}` : html`<li class="none">No results</li>`);
  $('pq').setAttribute('aria-activedescendant', matches.length ? `opt-${active}` : '');
}
const openPalette = () => { $('pq').value = ''; active = 0; $('palette').showModal(); renderPalette(); };
const go = (i) => { if (matches[i]) { $('palette').close(); location.hash = matches[i].href; } };
$('pq').addEventListener('input', () => { active = 0; renderPalette(); });
$('pq').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % (matches.length || 1); renderPalette(); }
  if (e.key === 'Enter') { e.preventDefault(); go(active); }
});
$('results').addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) go(Number(li.dataset.i)); });
$('palette').addEventListener('click', (e) => { if (e.target === $('palette')) $('palette').close(); });

$('search').addEventListener('click', openPalette);
$('undo').addEventListener('click', undo);
$('reset').addEventListener('click', () => { store.reset(); toast('Demo data restored', true); });
$('toast').addEventListener('click', (e) => { if (e.target.id === 'toast-undo') undo(); });
$('menu').addEventListener('click', () => $('menu').setAttribute('aria-expanded', String(document.body.classList.toggle('menu'))));
addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.nodeName);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
  else if (e.key === '/' && !typing) { e.preventDefault(); openPalette(); }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); undo(); }
  else if (e.key === 'Escape' && route().param && !$('palette').open) location.hash = route().name;
});

if (self !== top) $('home').remove();

refresh();
