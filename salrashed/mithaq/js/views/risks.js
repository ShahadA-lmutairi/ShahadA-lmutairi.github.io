import { html } from '../dom.js';
import { RISKS } from '../data.js';
import { chanceAbove, exposure, histogram, mean, percentile, rate, simulate } from '../lib/risk.js';
import { millions, percent } from '../format.js';
import { button, page } from '../ui.js';

const MAX = 14;
const BINS = 35;
const baseline = simulate(RISKS, () => false);
let cache = { key: null, losses: null };
export const lossesFor = (controls) => {
  const key = [...controls].sort().join();
  if (cache.key !== key) cache = { key, losses: simulate(RISKS, (r) => controls.includes(r.id)) };
  return cache.losses;
};

const matrix = (controls) => {
  const cells = [];
  for (let impact = 5; impact; impact--) for (let likelihood = 1; likelihood <= 5; likelihood++) {
    const here = RISKS.filter((r) => { const x = rate(exposure(r, controls.includes(r.id))); return x.impact === impact && x.likelihood === likelihood; });
    const score = impact * likelihood;
    cells.push(html`<div class="${score >= 15 ? 'high' : score >= 8 ? 'medium' : 'low'}">${here.map((r) => html`<b>${r.id}</b>`)}</div>`);
  }
  return cells;
};

const chart = (losses, appetite) => {
  const a = histogram(baseline, MAX, BINS);
  const b = histogram(losses, MAX, BINS);
  const top = Math.max(...a, ...b);
  return html`<div class="hist" role="img" aria-label="Simulated yearly loss with and without controls"><div class="cols">${b.map((n, i) => html`<div><i class="base" style="height:${(a[i] / top) * 100}%"></i><i class="${(i / BINS) * MAX >= appetite ? 'over' : ''}" style="height:${(n / top) * 100}%"></i></div>`)}<span class="limit" style="left:${(appetite / MAX) * 100}%"><b>Appetite</b></span></div>
    <div class="scale">${[0, 2, 4, 6, 8, 10, 12].map((v) => html`<span style="left:${(v / MAX) * 100}%">${v}</span>`)}</div></div>`;
};

export default {
  title: 'Risk register',
  render({ state: s }) {
    const losses = lossesFor(s.controls);
    const figure = (label, now, before) => html`<tr><td>${label}</td><td class="n">${before}</td><td class="n"><b>${now}</b></td></tr>`;
    return page('Risk register', 'Six operating and disclosure risks, before and after controls', html`${button('all', 'Turn all on')}${button('none', 'Turn all off')}`, html`
      <section class="panel flush"><table class="stack"><thead><tr><th>ID</th><th>Risk</th><th>Control</th><th>Owner</th><th>Before</th><th>Now</th><th>Running</th></tr></thead>
        <tbody>${RISKS.map((r) => { const on = s.controls.includes(r.id); const x = rate(exposure(r, false)); const y = rate(exposure(r, on)); return html`<tr><td data-l="ID" class="id">${r.id}</td><td data-l="Risk"><b>${r.name}</b><small class="sub">Watch: ${r.indicator.toLowerCase()}</small></td><td data-l="Control">${r.control.name}</td><td data-l="Owner">${r.owner}</td><td data-l="Before" class="nowrap"><span class="dot ${x.level.toLowerCase()}"></span>${x.level} ${x.score}</td><td data-l="Now" class="nowrap"><span class="dot ${y.level.toLowerCase()}"></span>${y.level} ${y.score}</td><td data-l="Running"><input class="switch" id="sw-${r.id}" type="checkbox" role="switch" aria-label="${r.control.name}" data-change="control" data-id="${r.id}" ${on ? html`checked` : ''}></td></tr>`; })}</tbody></table></section>
      <div class="split">
        <section class="panel"><header><h2>Position after controls</h2></header><div class="matrix"><span class="y">Impact</span><div class="cells">${matrix(s.controls)}</div><span class="x">Likelihood</span></div></section>
        <section class="panel"><header><h2>Yearly loss, SAR million</h2><span class="aside">10,000 simulated years</span></header>
          ${chart(losses, s.appetite)}
          <label class="range">Risk appetite: <b>SAR ${millions(s.appetite)}m</b><input id="appetite" type="range" min="1" max="12" step="0.5" value="${s.appetite}" data-input="appetite"></label>
          <table class="plain"><thead><tr><th></th><th class="n">No controls</th><th class="n">Now</th></tr></thead><tbody>
            ${figure('Average year', millions(mean(losses)), millions(mean(baseline)))}
            ${figure('Passed one year in ten', millions(percentile(losses, 0.9)), millions(percentile(baseline, 0.9)))}
            ${figure('Chance of passing appetite', percent(chanceAbove(losses, s.appetite)), percent(chanceAbove(baseline, s.appetite)))}</tbody></table></section>
      </div>
      <p class="note">Demo data. Every probability, loss and control effect is invented to show the method. Grey bars show the same years with no controls.</p>`);
  },
  input: { appetite: (v, { store }) => store.update({ appetite: Number(v) }) },
  change: {
    control: (_, { state, store }, el) => {
      const { id } = el.dataset;
      store.update({ controls: el.checked ? [...state.controls, id] : state.controls.filter((c) => c !== id) }, `${id} control ${el.checked ? 'on' : 'off'}`);
    },
  },
  actions: {
    all: (_, { store }) => store.update({ controls: RISKS.map((r) => r.id) }, 'All controls on'),
    none: (_, { store }) => store.update({ controls: [] }, 'All controls off'),
  },
};
