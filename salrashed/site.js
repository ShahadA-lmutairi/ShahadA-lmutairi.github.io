(() => {
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Navigation */
  const nav = $('nav');
  const setMenu = (open) => { nav.classList.toggle('open', open); $('menu').setAttribute('aria-expanded', open); $('menu').textContent = open ? 'Close' : 'Menu'; };
  $('menu').onclick = () => setMenu(!nav.classList.contains('open'));
  $('links').onclick = (e) => { if (e.target.closest('a')) setMenu(false); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* Ticker, progress bar, pointer light */
  const words0 = ['Corporate governance', 'Disclosure', 'Internal audit follow-up', 'Risk register', 'Related parties', 'Controls', 'SAP', 'Power BI', 'Saudi Exchange', 'Site compliance', 'Board reporting', 'Evidence'];
  $('ticker').innerHTML = [...words0, ...words0].map((t) => `<span>${t}</span>`).join('');
  const bar = () => { const d = document.documentElement; $('prog').style.transform = `scaleX(${d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight)})`; };
  addEventListener('scroll', bar, { passive: true });
  const film = $('film');
  if (calm) film.removeAttribute('loop'); else { const p = film.play(); if (p) p.catch(() => {}); }
  if (matchMedia('(hover: hover)').matches && !calm) {
    addEventListener('pointermove', (e) => { const g = e.target.closest && e.target.closest('.glow'); if (g) { const b = g.getBoundingClientRect(); g.style.setProperty('--x', `${e.clientX - b.left}px`); g.style.setProperty('--y', `${e.clientY - b.top}px`); } });
    const tilt = (area, el, k) => { area.addEventListener('pointermove', (e) => { const b = area.getBoundingClientRect(); el.style.transform = `perspective(1200px) rotateY(${((e.clientX - b.left) / b.width - .5) * k}deg) rotateX(${(.5 - (e.clientY - b.top) / b.height) * k}deg)`; }); area.addEventListener('pointerleave', () => { el.style.transform = ''; }); };
    tilt(document.querySelector('.hero'), document.querySelector('.card'), 7); const box = document.querySelector('.shot'); tilt(box, box, 5);
  }

  /* Previews cannot leave this page, so there the workspace opens in a layer on top of it. */
  if (location.hostname !== 'shahada-lmutairi.github.io') {
    let layer = null; let opener = null;
    const shut = () => { if (!layer) return; layer.remove(); layer = null; document.body.style.overflow = ''; if (opener) opener.focus({ preventScroll: true }); };
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]'); if (!a) return;
      const href = a.getAttribute('href');
      if (href.endsWith('.pdf')) { e.preventDefault(); let n = $('pdfnote'); if (!n) { n = document.createElement('p'); n.id = 'pdfnote'; n.setAttribute('role', 'status'); document.body.append(n); } n.textContent = 'The CV opens on the live site, not in this preview.'; n.className = 'on'; clearTimeout(n.t); n.t = setTimeout(() => { n.className = ''; }, 3500); return; }
      if (!href.startsWith('mithaq/')) return;
      e.preventDefault(); opener = a; layer = document.createElement('div'); layer.id = 'layer'; layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-label', 'Mithaq');
      layer.innerHTML = '<header><b>Mithaq</b><button type="button">Back to portfolio</button></header><iframe title="Mithaq workspace"></iframe>';
      layer.querySelector('iframe').src = href; layer.querySelector('button').onclick = shut; document.body.append(layer); document.body.style.overflow = 'hidden'; layer.querySelector('button').focus();
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
  }

  /* Content */
  $('certlist').innerHTML = [
    ['CGS', 'Certified Governance Specialist', 'Governance Academy, 2025', 'Reading a rule, deciding whether it applies, and knowing who must act.'],
    ['PMP', 'Project Management Professional', 'Project Management Institute, 2025', 'Keeping owners, dates and risks visible until the work is closed.'],
    ['GAFM', 'Fellow, Global Academy of Finance &amp; Management', 'GAFM, 2025', 'Working with finance teams in their own terms.'],
    ['CDMP', 'Certified Data Management Professional, Associate', 'DAMA International, 2026', 'Checking that the numbers behind a disclosure can be trusted.'],
    ['CPE', 'Certified Procurement Expert', 'Council of Procurement &amp; Supply Chain Professionals, 2026', 'Seeing contract and related party risks before anyone signs.'],
    ['CS50', 'Introduction to Artificial Intelligence with Python', 'Harvard University certificate, 2026', 'Building small tools that check work people do by hand.'],
  ].map(([a, n, by, use]) => `<article><span class="ab">${a}</span><h3>${n}</h3><p>${by}</p><p class="use">${use}</p></article>`).join('');

  $('fitlist').innerHTML = [
    ['Corporate governance, not cyber or IT', 'My governance work is corporate: boards, committees, disclosure, internal audit follow-up and related parties.', 'Match', 'yes'],
    ['Two to five years in governance and compliance', 'Two years in the project office of a national program: follow-up, reporting and coordination with government entities. It is related work, not a compliance title.', 'Related', ''],
    ['CMA rules and Tadawul disclosure', 'Mithaq summarises 20 governance articles and calculates disclosure dates. Its results matched four deadlines published by the Saudi Exchange.', 'Shown in Mithaq', 'yes'],
    ['Companies Law', 'I still need to study it in depth. It is first on my list for the first 30 days.', 'To develop', 'gap'],
    ['IFSAH, GRCP, ICCGO or CCO preferred', 'I hold the Certified Governance Specialist credential, not one of the four named.', 'Related', ''],
    ['Degree in business, finance, law or risk', 'My degrees are in languages and applied linguistics. I added certifications in governance, finance, projects and procurement.', 'Different path', 'gap'],
  ].map(([q, a, t, c]) => `<div><h3>${q}</h3><p>${a}</p><span class="tag ${c}">${t}</span></div>`).join('');

  $('facts').innerHTML = [
    ['March 2026', 'The company joined the Saudi Exchange main market under symbol 1324. 2027 will be its first full year of listed-company duties.'],
    ['7 quarries, 4 asphalt plants', 'Compliance here includes permits, dust, truck weights and site safety, as well as board papers.'],
    ['58 risks', 'In the 2025 register: 40 operational, 12 market and regulatory, 6 linked to the shares.'],
    ['Since 2023', 'The GRC department has been in place. The base exists, so the work is follow-through.'],
    ['637 trucks and SAP', 'Over 2,100 people, a large fleet and an SAP system. Controls can read real data instead of samples.'],
    ['Related parties', 'The 2025 report discloses them in detail. Approval before signing is a control to protect.'],
  ].map(([b, p]) => `<div><b>${b}</b><p>${p}</p></div>`).join('');

  $('camplist').innerHTML = [
    ['AI Fundamentals Bootcamp', 'SDAIA, 2026', 'In person'], ['AI Productivity Bootcamp', 'SDAIA, 2026', 'In person'], ['AI Foundation Program', 'Apple Academy, 2026', 'In person'],
    ['Institutional Excellence', 'SIDF Academy, 2026', ''], ['Power BI', 'Tuwaiq Academy, 2025', ''], ['Primavera P6', 'Simplilearn SkillUp', 'Online'],
  ].map(([n, by, m]) => `<div><h3>${n}</h3><p>${by}</p>${m ? `<em>${m}</em>` : ''}</div>`).join('');

  const site = 'https://shahada-lmutairi.github.io/';
  $('worklist').innerHTML = [
    ['masar', 'Masar', 'A project manager’s cockpit for a fictional ERP rollout.', 'masar/'], ['rased', 'Rased', 'Weekly service reports and indicators, with simulated data.', 'rased/'], ['sarya', 'Sarya', 'A planning console for a fictional 5G rollout.', 'sarya/'],
    ['payments', 'Saudi payments', 'A Power BI dashboard on electronic payments.', 'bedaya/'], ['wasel', 'Wasel', 'Sends Arabic customer messages to the right team.', 'wasel/'], ['sada', 'Sada', 'A crisis exercise about a fictional deepfake.', 'sada/'],
  ].map(([k, n, d, u]) => `<a href="${site}${u}"><div class="im"><img src="img/${k}.webp" width="1120" height="700" loading="lazy" alt=""></div><h3>${n}</h3><p>${d}</p></a>`).join('');

  /* Mithaq pages */
  const pages = [['overview', 'Overview', 'Deadlines, open actions and what needs attention today.'], ['calendar', 'Disclosure calendar', 'Results deadlines and closed periods, with an early publishing slider.'], ['actions', 'Action register', 'Owner, date, evidence and a history of every change.'], ['risks', 'Risk register', 'Six risks before and after controls, with 10,000 simulated years.'], ['parties', 'Related parties', 'Deals totalled by party against 1% of revenue.'], ['brief', 'Board brief', 'A one-page brief in English or Arabic.']];
  $('mods').innerHTML = pages.map(([, n, d], i) => `<button type="button" role="tab" aria-selected="${!i}"><b>${n}</b><span>${d}</span></button>`).join('');
  let page = 0; let held = calm;
  const hold = () => { held = true; $('mods').classList.add('held'); };
  if (calm) hold();
  $('mods').addEventListener('pointerdown', hold); $('mods').addEventListener('keydown', hold);
  [...$('mods').children].forEach((b, i) => {
    b.onclick = () => {
      page = i;
      [...$('mods').children].forEach((x) => x.setAttribute('aria-selected', x === b));
      const next = new Image();
      next.onload = () => { $('shot').style.opacity = 0; setTimeout(() => { $('shot').src = next.src; $('shot').alt = `Mithaq, ${pages[i][1].toLowerCase()}`; $('shot').style.opacity = 1; }, calm ? 0 : 200); };
      next.src = `img/mithaq-${pages[i][0]}.webp`;
    };
  });


  /* Continuous controls monitoring. Simulated readings, fixed rules, human decision. */
  let seed = 1324;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const feeds = [
    { id: 'weight', name: 'Truck weight', from: 'Weighbridge', unit: 't', limit: 45, lo: 36, hi: 50, every: 7, digits: 1, note: () => `Truck T-${100 + Math.floor(rnd() * 537)}. Demo limit 45 t`, next: () => 39 + rnd() * 5, bad: () => 46 + rnd() * 2.6,
      make: (v, n) => ({ title: `${n.split('.')[0]} weighs ${v.toFixed(1)} t`, text: 'It is above the limit. Hold it at the gate, unload the excess and weigh it again.', action: 'Review overweight loads and the gate control', owner: 'Dispatch', due: 7, source: 'Weighbridge' }) },
    { id: 'dust', name: 'Dust, one-hour average', from: 'Site sensor', unit: 'µg/m³', limit: 150, lo: 40, hi: 190, every: 12, digits: 0, note: () => 'Crusher line. Demo limit 150', next: (p) => Math.max(60, Math.min(138, p + (rnd() - .5) * 26)), bad: () => 156 + rnd() * 22,
      make: (v) => ({ title: `Dust reached ${v.toFixed(0)} µg/m³`, text: 'It is above the limit. Start water spraying, record the time and check the filter.', action: 'Check dust filters and spraying on the crusher line', owner: 'Environment', due: 3, source: 'Dust sensor' }) },
    { id: 'orders', name: 'Related party orders', from: 'SAP', unit: '% of revenue', limit: 1, lo: 0, hi: 1.5, every: 10, digits: 2, note: () => 'Running total, fictional vendor', next: (p) => (p > .93 ? .2 + rnd() * .15 : p + rnd() * .07), bad: () => 1.02 + rnd() * .2,
      make: (v) => ({ title: `Related party total is ${v.toFixed(2)}% of revenue`, text: 'The last order has no release in SAP. Stop the release and check approval and disclosure.', action: 'Confirm approval and disclosure for a related party order', owner: 'Procurement', due: 2, source: 'SAP orders' }) },
    { id: 'permit', name: 'Nearest permit expiry', from: 'Permit register', unit: 'days left', limit: 60, lo: 0, hi: 180, every: 15, below: true, digits: 0, note: () => 'Alert at 60 days', next: (p) => (p < 64 ? 165 : p - 4 - rnd() * 5), bad: () => 50 + rnd() * 9,
      make: (v) => ({ title: `A site permit expires in ${v.toFixed(0)} days`, text: 'No renewal is on file. Name an owner, file the renewal and agree what stops if it is late.', action: 'File the renewal for the next site permit to expire', owner: 'Site compliance', due: 14, source: 'Permit register' }) },
  ];
  $('tiles').innerHTML = feeds.map((f) => `<div class="tile" id="t-${f.id}"><header><h3>${f.name}</h3><span>${f.from}</span></header><div class="val"></div><svg viewBox="0 0 240 72" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="240" stroke="#ff8a4c" stroke-width="1.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/><polyline fill="none" stroke="#4d9fff" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg><p></p></div>`).join('');
  const yOf = (f, v) => 68 - ((Math.max(f.lo, Math.min(f.hi, v)) - f.lo) / (f.hi - f.lo)) * 64;
  feeds.forEach((f, i) => { f.el = $(`t-${f.id}`); f.data = []; f.last = f.below ? 150 : f.id === 'orders' ? .1 : (f.lo + f.limit) / 2; f.wait = 3 + i * 4; const l = f.el.querySelector('line'); l.setAttribute('y1', yOf(f, f.limit)); l.setAttribute('y2', yOf(f, f.limit)); });
  const queue = []; let approved = 0; let dismissed = 0; let serial = 0; let paused = false; let linked = true;
  const read = (f, quiet) => {
    const open = queue.some((t) => t.feed === f.id);
    f.wait -= 1;
    const alarm = !quiet && f.wait <= 0 && !open && queue.length < 2;
    const v = alarm ? f.bad() : f.next(f.last); f.last = alarm && f.id !== 'permit' ? (f.lo + f.limit) / 2 : v;
    if (alarm && f.id === 'orders') f.last = .15;
    f.data.push(v); if (f.data.length > 30) f.data.shift();
    const note = f.note(v); const hot = f.below ? v < f.limit : v > f.limit;
    f.el.classList.toggle('alert', hot); f.el.querySelector('.val').innerHTML = `${v.toFixed(f.digits)} <small>${f.unit}</small>`;
    f.el.querySelector('polyline').setAttribute('points', f.data.map((d, i) => `${(i + 30 - f.data.length) * (240 / 29)},${yOf(f, d).toFixed(1)}`).join(' '));
    f.el.querySelector('p').textContent = note;
    if (alarm) { f.wait = f.every + Math.floor(rnd() * 6); serial += 1; queue.push({ n: serial, feed: f.id, ...f.make(v, note) }); tickets(); }
  };
  const tickets = () => {
    const box = $('tickets');
    [...box.children].forEach((el) => { if (!queue.some((t) => String(t.n) === el.dataset.n)) el.remove(); });
    queue.forEach((t) => { if (!box.querySelector(`[data-n="${t.n}"]`)) { const el = document.createElement('div'); el.className = 'ticket'; el.dataset.n = t.n; el.innerHTML = `<b>${t.title}</b><p>${t.text}</p><div><button type="button" class="yes" data-do="yes">Approve</button><button type="button" data-do="no">Dismiss</button></div>`; box.append(el); } });
    if (!queue.length) box.innerHTML = '<p class="wait" data-n="">Nothing is waiting. The next alert will appear here.</p>';
    $('done').innerHTML = approved + dismissed ? `${approved} approved, ${dismissed} dismissed.${approved ? (linked ? ' <a href="mithaq/index.html#actions">See approved actions in Mithaq</a>' : ' This browser blocks storage, so they are not saved in Mithaq.') : ''}` : '';
  };
  /* Approved findings join the Mithaq register through the same browser storage. */
  const sendToMithaq = async (t) => {
    const KEY = 'mithaq:v1';
    const { ACTIONS } = await import('./mithaq/js/data.js');
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    const list = saved.actions || structuredClone(ACTIONS);
    const id = `CCM-${String(1 + Math.max(0, ...list.filter((a) => a.id.startsWith('CCM')).map((a) => Number(a.id.slice(4))))).padStart(2, '0')}`;
    list.push({ id, source: `${t.source}: ${t.title}`, title: t.action, evidence: 'Check result and a signed note', owner: t.owner, due: day(t.due), priority: 'High', status: 'Open' });
    localStorage.setItem(KEY, JSON.stringify({ ...saved, actions: list }));
  };
  let sending = Promise.resolve();
  $('tickets').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const i = queue.findIndex((t) => String(t.n) === b.closest('.ticket').dataset.n); if (i < 0) return;
    const [t] = queue.splice(i, 1);
    if (b.dataset.do === 'yes') { approved += 1; sending = sending.then(() => sendToMithaq(t)).then(() => { linked = true; }, () => { linked = false; }).then(tickets); } else dismissed += 1;
    tickets();
  };
  for (let i = 0; i < 24; i++) feeds.forEach((f) => read(f, true));
  feeds.forEach((f, i) => { f.wait = 2 + i * 5; }); tickets();
  let watching = false;
  setInterval(() => { if (watching && !paused && !document.hidden) feeds.forEach((f) => read(f)); }, 1200);
  $('pause').onclick = () => { paused = !paused; $('pause').textContent = paused ? 'Resume' : 'Pause'; };
  if (calm) $('pause').click();

  /* Question search over fixed notes: [English, Arabic, source, search words] */
  const NOTES = [
    ['The fleet has about 637 trucks and nearly 700 pieces of heavy equipment.', 'يضم الأسطول نحو 637 شاحنة وقرابة 700 معدة ثقيلة.', '2025 annual report, p. 47', 'truck trucks fleet vehicles equipment شاحنات شاحنة اسطول معدات'],
    ['The company runs 7 quarries, 4 asphalt plants and 14 crushers.', 'تشغّل الشركة 7 محاجر و4 مصانع أسفلت و14 كسارة.', '2025 annual report, p. 48', 'quarry quarries asphalt plants crushers sites locations محجر محاجر اسفلت مصانع كسارات مواقع'],
    ['It uses SAP ERP for supply chain, inventory, forecasting and financial reporting.', 'تستخدم نظام SAP لسلسلة الإمداد والمخزون والتوقعات والتقارير المالية.', '2025 annual report, pp. 11 and 22', 'sap erp system systems technology software digital it نظام انظمه تقنيه برنامج رقمي ساب'],
    ['The GRC department was set up in 2023. Internal audit was restructured in early 2024.', 'أُنشئت إدارة الحوكمة والمخاطر والالتزام في 2023، وأعيدت هيكلة المراجعة الداخلية مطلع 2024.', '2025 annual report, p. 68', 'grc department governance compliance team established اداره حوكمه التزام قسم'],
    ['The register lists 58 risks: 40 operational, 12 market and regulatory, and 6 linked to the shares.', 'يضم السجل 58 خطرًا: 40 تشغيليًا و12 مرتبطًا بالسوق والأنظمة و6 مرتبطة بالأسهم.', '2025 annual report, p. 67', 'risk risks register operational مخاطر خطر سجل'],
    ['The board reports penalties on air quality and permits, truck weights and dimensions, waste classification, parking and municipal rules. No amounts are given.', 'يذكر المجلس غرامات تتعلق بجودة الهواء والتصاريح، وأوزان الشاحنات وأبعادها، وتصنيف النفايات والمواقف والأنظمة البلدية، دون ذكر المبالغ.', '2025 annual report, p. 106', 'penalty penalties fine fines violation violations weight environment غرامات غرامه مخالفات مخالفه عقوبات وزن بيئه'],
    ['Of 64 internal audit observations, 31 were implemented, 15 were in progress, 14 were not implemented and 4 were accepted by management.', 'من 64 ملاحظة مراجعة داخلية: 31 منفذة، 15 قيد التنفيذ، 14 غير منفذة، و4 قبلت الإدارة مخاطرها.', '2025 annual report, p. 98', 'audit observations findings internal open مراجعه ملاحظات داخليه'],
    ['Eight provisions are listed as not applied: articles 37, 39(e), 51(c), 67, 82, 85, 86(3) and 92. All are guiding.', 'ثماني مواد غير مطبقة: 37 و39(هـ) و51(ج) و67 و82 و85 و86(3) و92، وكلها استرشادية.', '2025 annual report, p. 97', 'articles provisions applied unapplied gaps guiding missing مواد غير مطبقه استرشاديه فجوات'],
    ['The board has 6 members, 2 of them independent. It met 5 times in 2025.', 'يتكون المجلس من 6 أعضاء، منهم مستقلان. واجتمع 5 مرات في 2025.', '2025 annual report, pp. 72 and 78', 'board members independent directors meetings مجلس اداره اعضاء مستقل اجتماعات'],
    ['The audit committee has 4 members and held 5 in-person meetings in 2025.', 'تتكون لجنة المراجعة من 4 أعضاء، وعقدت 5 اجتماعات حضورية في 2025.', '2025 annual report, pp. 79 and 97', 'audit committee members meetings لجنه مراجعه اجتماعات اعضاء'],
    ['It holds ISO 9001, ISO 14001 and ISO 45001, covering quality, environment and safety.', 'حاصلة على شهادات ISO 9001 و14001 و45001 للجودة والبيئة والسلامة.', '2025 annual report, pp. 40 and 51', 'iso certificate quality environment safety ايزو جوده سلامه بيئه شهادات'],
    ['The group has over 2,100 employees.', 'لدى المجموعة أكثر من 2,100 موظف.', '2025 annual report', 'employees staff people workforce موظفين موظف عدد عمال'],
    ['The whistleblowing and risk management policies were approved by the board on 30 December 2024.', 'اعتمد المجلس سياستي الإبلاغ عن المخالفات وإدارة المخاطر في 30 ديسمبر 2024.', '2025 annual report, p. 68', 'whistleblowing policy policies approved سياسه سياسات ابلاغ بلاغات'],
    ['Interim results are due within 30 business days of the quarter end. Annual results are due within three months.', 'تُنشر القوائم الأولية خلال 30 يوم عمل من نهاية الربع، والسنوية خلال ثلاثة أشهر.', 'CMA rules on continuing obligations', 'deadline deadlines results interim annual quarter disclosure when publish موعد مواعيد نتائج قوائم افصاح ربع متى'],
    ['Directors and senior executives cannot deal from 15 calendar days before a quarter ends, or 30 before the year ends, until results are published.', 'يُحظر تعامل أعضاء المجلس وكبار التنفيذيين قبل نهاية الربع بـ15 يومًا تقويميًا، وقبل نهاية السنة بـ30 يومًا، حتى نشر النتائج.', 'Financial Academy, capital market rules', 'closed period dealing trade trading insiders ban حظر تداول تعامل فتره كبار'],
    ['A related party deal of 1% or more of revenue is a disclosure trigger.', 'التعامل مع طرف ذي علاقة بنسبة 1% أو أكثر من الإيرادات يستوجب الإفصاح.', 'Saudi disclosure thresholds guide', 'related party parties deal threshold disclosure طرف اطراف علاقه صفقه نسبه افصاح'],
    ['Independent directors must be at least two, or a third of the board if that is more. This is mandatory.', 'يجب ألا يقل الأعضاء المستقلون عن عضوين أو ثلث المجلس، أيهما أكثر. المادة إلزامية.', 'Corporate Governance Regulations, art. 16', 'independent directors minimum rule mandatory third مستقلين الحد الادنى الزامي ثلث'],
    ['The board must meet at least four times a year, and at least once every three months.', 'يجتمع المجلس أربع مرات في السنة على الأقل، ومرة كل ثلاثة أشهر على الأقل.', 'Corporate Governance Regulations, art. 30', 'board meet meetings minimum rule year اجتماع اجتماعات مجلس الحد الادنى'],
    ['Internal audit must report in writing to the board and the audit committee at least every quarter.', 'ترفع المراجعة الداخلية تقريرًا مكتوبًا للمجلس ولجنة المراجعة كل ربع سنة على الأقل.', 'Corporate Governance Regulations, art. 75', 'internal audit report quarterly rule تقرير مراجعه داخليه ربع'],
    ['A separate risk committee is guiding, not mandatory.', 'لجنة إدارة المخاطر المستقلة استرشادية وليست إلزامية.', 'Corporate Governance Regulations, art. 67', 'risk committee required mandatory guiding لجنه مخاطر الزاميه'],
  ];
  const STOP = new Set('the a an is are of in on for to does do did how many what which who when and or company it its have has with about كم ما هل من في على عن هو هي الشركه شركه عدد لدى كيف ماهي وش'.split(' '));
  const words = (s) => s.toLowerCase().replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').split(/[^a-z0-9\u0621-\u064A]+/).filter((w) => w && !STOP.has(w)).map((w) => (/^[\u0621-\u064A]/.test(w) ? w.replace(/^(وال|بال|لل|ال)/, '') : (w.length > 3 ? w.replace(/s$/, '') : w)));
  const index = NOTES.map(([en, ar, , keys]) => ({ keys: new Set(words(keys)), body: new Set([...words(en), ...words(ar)]) }));
  const weight = (w) => { const n = index.filter((d) => d.keys.has(w) || d.body.has(w)).length; return n ? Math.log(1 + NOTES.length / n) : 0; };
  const find = (q) => {
    const ws = [...new Set(words(q))];
    const score = index.map((d, i) => [ws.reduce((s, w) => s + (d.keys.has(w) ? 2 : d.body.has(w) ? 1 : 0) * weight(w), 0), i]).sort((a, b) => b[0] - a[0]);
    return score[0][0] >= 2 ? NOTES[score[0][1]] : null;
  };
  const say2 = (cls, text, src, rtl) => { const el = document.createElement('div'); el.className = cls; el.dir = rtl ? 'rtl' : 'ltr'; el.textContent = text; if (src) { const s = document.createElement('small'); s.textContent = src; s.dir = 'ltr'; el.append(s); } $('log').append(el); $('log').scrollTop = $('log').scrollHeight; };
  const ask = (q) => {
    const ar = /[\u0621-\u064A]/.test(q); const hit = find(q); say2('q', q, '', ar);
    if (hit) say2('a', hit[ar ? 1 : 0], hit[2], ar); else say2('a', ar ? 'ما وجدت إجابة في الملاحظات المتاحة. جرّب كلمة أخرى مثل: المخاطر أو الغرامات أو مواعيد الإفصاح.' : 'I found no answer in these notes. Try another word, such as risks, penalties or deadlines.', '', ar);
  };
  $('askform').onsubmit = (e) => { e.preventDefault(); const q = $('askq').value.trim(); if (q) { ask(q); $('askq').value = ''; } };
  $('chips').innerHTML = ['What penalties did the report list?', 'Which system does the company use?', 'كم عدد المخاطر في السجل؟', 'متى موعد نشر النتائج؟'].map((q) => `<button type="button" dir="auto">${q}</button>`).join('');
  $('chips').onclick = (e) => { const b = e.target.closest('button'); if (b) ask(b.textContent); };
  ask('How many trucks does the company run?');

  /* Tools */
  $('tools').innerHTML = [
    ['SAP ERP', 'Already in use at the company. Purchase orders and releases are the best source for related party and split order checks. I built a project demo around SAP methods, and I have not worked inside a live SAP system.', 'Company has it', 'yes'],
    ['Power BI', 'Overweight loads, open audit actions and days to each deadline, on one page for the committee. I built a Power BI dashboard on Saudi payments.', 'I use it', 'yes'],
    ['Python and SQL', 'Repeat the same check on every order and every load, not on a sample. Examples are below.', 'I use them', 'yes'],
    ['AI assistants', 'Search policies, compare the Arabic and English versions of a disclosure, and draft action notes. A person approves everything that leaves the team.', 'I use them', 'yes'],
    ['Continuous controls monitoring', 'ServiceNow announced AI agents for this on 10 November 2026, with general release expected in the first quarter of 2027. <a href="https://futurumgroup.com/insights/servicenows-agentic-continuous-control-monitoring-turns-failed-controls-into-tickets-and-fixes/">Source</a>. I would start with rules on existing data before buying a platform.', 'To propose', ''],
    ['Smart weighbridge and dust sensors', 'Plate-reading cameras matched with weighbridge records have been tested in quarries. <a href="https://www.mdpi.com/2673-6489/5/4/84">Study</a>. The report does not say whether the company uses them.', 'To propose', ''],
  ].map(([q, a, t, c2]) => `<div><h3>${q}</h3><p>${a}</p><span class="tag ${c2}">${t}</span></div>`).join('');
  $('codetabs').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'copycode') { try { await navigator.clipboard.writeText(document.querySelector('.code pre:not([hidden])').textContent); b.textContent = 'Copied'; } catch { b.textContent = 'Select to copy'; } setTimeout(() => { b.textContent = 'Copy'; }, 1600); return; }
    $('codetabs').querySelectorAll('[role=tab]').forEach((x) => { x.setAttribute('aria-selected', x === b); $(`code-${x.dataset.k}`).hidden = x !== b; });
  };

  let showing = false;
  setInterval(() => { if (showing && !held && !document.hidden) $('mods').children[(page + 1) % pages.length].click(); }, 5000);

  /* Three decisions. The second value is the exposure each choice leaves. */
  const cases = [
    { title: 'A supplier contract is ready to sign today', ctx: 'The supplier is a related party. The deal equals 1.3% of revenue, and there is no approval on file.', options: [['Let it go ahead and report it at month end', 20, 'Once it is signed, the approval is only paperwork, and the disclosure is late.'], ['Split it into two contracts below 1%', 24, 'The total has not changed. Splitting it hides the deal and makes the problem worse.'], ['Hold the signature, send it for approval and check disclosure', 3, 'The contract waits a little. The approval and the disclosure decision come before the commitment.']] },
    { title: 'The English and Arabic results do not match', ctx: 'One figure is different, and the deadline is in two days.', options: [['Trace the figure to the signed statements and correct it before publishing', 2, 'Two days is enough. Both versions then say the same thing from the first minute.'], ['Publish the Arabic version and fix the English later', 16, 'The versions must match. Readers of the English version would act on a wrong number.'], ['Publish both on time, then issue a correction', 18, 'The date is met, but the market has already read the error.']] },
    { title: 'A site permit expires in 20 days', ctx: 'Nobody has filed the renewal, and the site manager says it is always approved.', options: [['Mention it in the next quarterly report', 22, 'The permit would lapse before anyone reads the report.'], ['Name an owner today, file the renewal and agree what stops if it is late', 4, 'The risk now has a person, a date and a fallback.'], ['Wait for the site to confirm', 17, 'Waiting is how it reached 20 days.']] },
  ];
  let at = 0; let total = 60; let shown = 60;
  const meter = (text) => {
    const from = shown; const start = performance.now();
    const step = (t) => { const k = calm ? 1 : Math.min(1, Math.max(0, (t - start) / 600)); shown = Math.round(from + (total - from) * k); $('mval').textContent = shown; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    $('mbar').style.width = `${total}%`; $('mbar').style.background = total <= 25 ? '#57d6a0' : total <= 50 ? '#4d9fff' : '#ff8a4c';
    $('mtext').textContent = text;
  };
  const showCase = () => {
    const c = cases[at];
    $('case').innerHTML = `<p class="step">Decision ${at + 1} of 3</p><h3>${c.title}</h3><p class="ctx">${c.ctx}</p>${c.options.map(([t], i) => `<button type="button" class="opt" data-i="${i}">${t}</button>`).join('')}<div id="after"></div>`;
  };
  $('case').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'go') { at += 1; if (at === 3) { at = 0; total = 60; meter('Three open cases.'); } showCase(); return; }
    if (b.disabled || !b.dataset.i) return;
    const c = cases[at]; const pick = c.options[b.dataset.i]; const best = c.options.reduce((a, o) => (o[1] < a[1] ? o : a));
    $('case').querySelectorAll('.opt').forEach((o, i) => { o.disabled = true; if (c.options[i] === best) o.classList.add('best'); else if (o === b) o.classList.add('pick'); });
    total += pick[1] - 20;
    const end = at === 2;
    meter(end ? (total <= 15 ? 'A strong week. What is left is being watched by a named owner.' : total <= 35 ? 'Mostly closed, with something still to repair.' : 'The week ended with more open than it should.') : `${2 - at} case${at ? '' : 's'} still open.`);
    $('after').innerHTML = `<p class="why">${pick[2]}${pick === best ? '' : ' The choice marked in green is what I would do.'}</p><button type="button" class="btn white" id="go">${end ? 'Start again' : 'Next decision'}</button>`;
  };
  showCase(); meter('Three open cases.');

  /* Closing an action */
  const steps = [['Rule', 'Find the exact requirement, its source, and whether it is mandatory or guiding.'], ['Owner', 'One named person, not a department.'], ['Date', 'A realistic date with a reminder before it, not on it.'], ['Control', 'What will change so that the same gap does not come back.'], ['Evidence', 'The document that proves it is done, agreed at the start.'], ['Close', 'Check the evidence, close the action and report it to the committee.']];
  $('steps').innerHTML = steps.map(([n]) => `<li><button type="button"><b>${n}</b></button></li>`).join('');
  const items = [...$('steps').children]; let timer;
  const go = (i) => { items.forEach((li, k) => { li.className = k < i ? 'past' : k === i ? 'now' : ''; }); $('say').textContent = steps[i][1]; };
  const play = () => { clearInterval(timer); let i = 0; go(0); timer = setInterval(() => { i += 1; if (i > 5) clearInterval(timer); else go(i); }, 1700); };
  items.forEach((li, i) => { li.firstChild.onclick = () => { clearInterval(timer); go(i); }; });
  $('replay').onclick = play; go(0);

  /* Globe */
  const spots = [['Lancaster University, UK', 'Corpus Linguistics', 'One month, 2026', 54.05, -2.8, 'Lancaster'], ['Middlebury Institute, USA', 'Game Localization and Technology', 'Eight weeks, June to July 2026', 36.6, -121.9, 'United States'], ['Tokyo, Japan', 'Japan Game Business Bootcamp, Saudi Digital Academy with JCCME', 'Three weeks, 2026', 35.68, 139.69, 'Tokyo']];
  $('places').innerHTML = spots.map(([p, n, w]) => `<button type="button"><b>${p}</b><em>In person</em><span>${n}</span><span>${w}</span></button>`).join('');
  const c = $('globe'); const x = c.getContext('2d'); let S = 0; let rot = -0.75; let want = null; const tilt = 0.5; let drag = null; let onScreen = false;
  const home = [24.71, 46.68]; const dots = [];
  for (let i = 0; i < 1300; i++) { const y = 1 - (i / 1299) * 2; const r = Math.sqrt(1 - y * y); const t = i * 2.39996; dots.push([Math.cos(t) * r, y, Math.sin(t) * r]); }
  const vec = (lat, lon) => { const a = lat * Math.PI / 180; const b = -lon * Math.PI / 180; return [Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)]; };
  const project = (p) => { const X = p[0] * Math.cos(rot) - p[2] * Math.sin(rot); const Z = p[0] * Math.sin(rot) + p[2] * Math.cos(rot); return [S / 2 + X * S * .4, S / 2 - (p[1] * Math.cos(tilt) - Z * Math.sin(tilt)) * S * .4, p[1] * Math.sin(tilt) + Z * Math.cos(tilt)]; };
  const size = () => { const k = Math.min(devicePixelRatio || 1, 2); S = c.clientWidth; c.width = S * k; c.height = S * k; x.setTransform(k, 0, 0, k, 0, 0); };
  const paint = (t) => {
    x.clearRect(0, 0, S, S); x.fillStyle = '#0e2748'; x.beginPath(); x.arc(S / 2, S / 2, S * .4, 0, 7); x.fill();
    dots.forEach((d) => { const q = project(d); if (q[2] < 0) return; x.fillStyle = `rgba(156,201,245,${.15 + q[2] * .5})`; x.fillRect(q[0], q[1], 1.8, 1.8); });
    const A = vec(...home);
    spots.forEach((s) => { const B = vec(s[3], s[4]); const w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))); x.beginPath(); let pen = false;
      for (let i = 0; i <= 50; i++) { const k = i / 50; const m = Math.sin((1 - k) * w) / Math.sin(w); const n = Math.sin(k * w) / Math.sin(w); const h = 1 + .2 * Math.sin(Math.PI * k); const q = project(A.map((v, j) => (v * m + B[j] * n) * h)); if (q[2] < -.1) { pen = false; continue; } if (pen) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); pen = true; }
      x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.setLineDash([6, 5]); x.lineDashOffset = -t * 18; x.stroke(); x.setLineDash([]); });
    x.font = '600 14px "IBM Plex Sans", Arial, sans-serif';
    [[...home, 'Riyadh'], ...spots.map((s) => [s[3], s[4], s[5]])].forEach(([a, b, n], i) => { const q = project(vec(a, b)); if (q[2] < 0) return; x.fillStyle = i ? '#fff' : '#f0a63a'; x.beginPath(); x.arc(q[0], q[1], 5, 0, 7); x.fill(); x.textAlign = q[0] > S * .65 ? 'right' : 'left'; x.fillText(n, q[0] + (q[0] > S * .65 ? -10 : 10), q[1] - 9); });
  };
  let before = 0;
  const loop = (t) => { if (!onScreen) return; const dt = Math.min(.05, (t - before) / 1000); before = t; if (want !== null) { let d = (want - rot) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; rot += d * Math.min(1, dt * 4); } else if (!drag) rot += dt * .16; paint(t / 1000); if (!calm) requestAnimationFrame(loop); };
  [...$('places').children].forEach((b, i) => { b.onclick = () => { want = Math.PI / 2 + spots[i][4] * Math.PI / 180; if (calm) { rot = want; paint(0); } }; });
  c.onpointerdown = (e) => { drag = [e.clientX, rot]; want = null; c.setPointerCapture(e.pointerId); };
  c.onpointermove = (e) => { if (drag) { rot = drag[1] - (e.clientX - drag[0]) * .008; if (calm) paint(0); } };
  c.onpointerup = c.onpointercancel = () => { drag = null; };
  size(); paint(0); addEventListener('resize', () => { size(); paint(0); });

  /* Motion and current section. Without IntersectionObserver everything stays visible. */
  if (!('IntersectionObserver' in window)) { watching = true; return; }
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) requestAnimationFrame(loop); }).observe(c);
  new IntersectionObserver(([e]) => { watching = e.isIntersecting; }, { threshold: .15 }).observe(document.querySelector('.ccm'));
  new IntersectionObserver(([e]) => { showing = e.isIntersecting; }, { threshold: .5 }).observe(document.querySelector('.shot'));
  if (!calm) { const counts = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; counts.unobserve(e.target); const n = Number(e.target.dataset.n); const t0 = performance.now(); const step = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / 900)); e.target.textContent = Math.round(n * k); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); })); document.querySelectorAll('[data-n]').forEach((b) => { if (b.closest('.stats')) counts.observe(b); }); }
  let played = false;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !played && !calm) { played = true; play(); } }, { threshold: .6 }).observe($('steps'));
  const links = [...$('links').children];
  const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.hash === `#${e.target.id}`)); }), { rootMargin: '-45% 0px -50%' });
  document.querySelectorAll('section[id]').forEach((s) => spy.observe(s));
  document.querySelectorAll('.certs article, .tile, .job, .edu > div, .phases article, .fit > div').forEach((el) => el.classList.add('glow'));
  if (calm) return;
  const rise = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { rootMargin: '0px 0px -6%' });
  document.querySelectorAll('.certs article, .fit > div, .facts > div, .job, .phases article, .work a, .camps div, .finds > div').forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('rise'); rise.observe(el); } });
})();
