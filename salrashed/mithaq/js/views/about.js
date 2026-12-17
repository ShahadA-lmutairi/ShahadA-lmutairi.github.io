import { html } from '../dom.js';
import { SOURCES } from '../data.js';
import { page } from '../ui.js';

const CERTIFICATIONS = [['Certified Governance Specialist', 'Governance Academy', 2025], ['Project Management Professional (PMP)', 'PMI', 2025], ['Fellow', 'Global Academy of Finance & Management (GAFM)', 2025], ['Certified Data Management Professional (CDMP), Associate', 'DAMA International', 2026], ['Certified Procurement Expert (CPE)', 'CPSCP', 2026], ['CS50’s Introduction to Artificial Intelligence with Python', 'Harvard University', 2026]];
const LINKEDIN = 'https://www.linkedin.com/in/shahad-almutairi-pmp%C2%AE-cgs%C2%AE-cdmp%E2%84%A2-90832518a';

export default {
  title: 'About',
  render: () => page('Shahad Dyieb Almutairi', 'Certified Governance Specialist, Riyadh', html`<a class="btn" href="${LINKEDIN}">LinkedIn</a><a class="btn" href="https://github.com/ShahadA-lmutairi">GitHub</a><a class="btn primary" href="mailto:Xok.xsh@gmail.com">Email</a>`, html`
    <div class="split about"><div>
      <section class="panel"><header><h2>Experience</h2></header>
        <h3>PMO Specialist, Population Census Project<small>2021 to 2023</small></h3><p class="muted">General Authority for Statistics (GASTAT), Riyadh</p>
        <ul><li>Prepared progress reports for a census covering 32.2 million people</li><li>Tracked tasks, owners and deadlines through to closure</li><li>Prepared meeting packs, minutes and action logs</li><li>Checked program data and coordinated with government entities</li></ul>
        <h3>Trainee, Tamkeen Program<small>April 2026 to April 2027</small></h3><p class="muted">Saudi Press Agency Academy, Riyadh, full time and in person</p>
        <ul><li>Institutional communication, international protocol and government relations</li><li>Editing and fact-checking in Arabic and English</li></ul></section>
      <section class="panel"><header><h2>Education</h2></header><table class="plain"><tbody>
        <tr><td><b>Master’s in Applied Linguistics</b><small class="sub">Qassim University, GPA 4.53/5</small></td><td class="n">2026</td></tr><tr><td><b>Bachelor’s in Languages</b><small class="sub">Qassim University, GPA 4.78/5</small></td><td class="n">2020</td></tr><tr><td><b>English</b><small class="sub">STEP, Qiyas</small></td><td class="n">97/100</td></tr></tbody></table></section></div>
    <div><section class="panel"><header><h2>Professional certifications</h2></header><table class="plain"><tbody>${CERTIFICATIONS.map(([n, by, y]) => html`<tr><td><b>${n}</b><small class="sub">${by}</small></td><td class="n">${y}</td></tr>`)}</tbody></table></section>
      <section class="panel"><header><h2>About this project</h2></header><p>Mithaq was built for a GRC Specialist application. It uses plain JavaScript modules, with no framework or build step, and unit tests for the date, risk and ledger logic. Nothing you enter leaves your browser.</p>
        <p class="note">Sources: ${Object.values(SOURCES).map((s, i) => html`${i ? ', ' : ''}<a href="${s.url}">${s.name}</a>`)}.</p><p class="note">A personal project from public sources. It does not represent the company and is not legal advice.</p></section></div></div>`),
};
