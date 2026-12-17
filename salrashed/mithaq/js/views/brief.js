import { canDownload, html } from '../dom.js';
import { RISKS, COMPANY } from '../data.js';
import { daysBetween, nextDeadline } from '../lib/calendar.js';
import { chanceAbove, percentile } from '../lib/risk.js';
import { summarize } from '../lib/parties.js';
import { longDate, millions, percent, plural } from '../format.js';
import { button, page } from '../ui.js';
import { lossesFor } from './risks.js';

const view = { lang: 'en' };

function facts({ state: s, today }) {
  const next = nextDeadline(today);
  const losses = lossesFor(s.controls);
  return {
    next, left: daysBetween(today, next.deadline), closed: today >= next.closedFrom,
    running: s.controls.length, p90: millions(percentile(losses, 0.9)), chance: percent(chanceAbove(losses, s.appetite)), appetite: millions(s.appetite),
    reached: summarize(s.deals, s.revenue).filter((p) => p.reached).map((p) => p.name),
    missing: s.deals.filter((d) => !d.approved).length,
    open: s.actions.filter((a) => a.status !== 'Done'), blocked: s.actions.filter((a) => a.status === 'Blocked'), total: s.actions.length,
  };
}

const text = {
  en: (f) => [
    ['Disclosure', `${f.next.name} ${f.next.year} results are due by ${longDate(f.next.deadline)}, ${f.left} days from now. The dealing window ${f.closed ? 'is closed until they are published' : `closes on ${longDate(f.next.closedFrom)}`}.`],
    ['Governance actions', `${f.open.length} of ${f.total} actions are open${f.blocked.length ? `, and ${f.blocked.length} blocked` : ''}.`],
    ['Risk (demo data)', `${f.running} of ${RISKS.length} controls are running. One year in ten would cost more than SAR ${f.p90} million. The chance of passing the SAR ${f.appetite} million appetite is ${f.chance}.`],
    ['Related parties (demo data)', `${f.reached.length ? `${f.reached.join(' and ')} reached 1% of revenue and ${f.reached.length > 1 ? 'need' : 'needs'} a disclosure review.` : 'No party reached 1% of revenue.'} ${f.missing ? `${plural(f.missing, 'deal')} ${f.missing > 1 ? 'have' : 'has'} no recorded approval.` : 'Every deal has a recorded approval.'}`],
    ['Decision needed', f.missing ? 'Approve or stop the deals that have no approval.' : f.blocked.length ? 'Remove what is holding the blocked actions.' : f.running < RISKS.length ? 'Agree an owner and a date for each control that is not running.' : 'None.'],
  ],
  ar: (f) => [
    ['الإفصاح', `آخر موعد لنشر ${f.next.ar} لعام ${f.next.year} هو ${longDate(f.next.deadline, 'ar')}، والأيام المتبقية: ${f.left}. ${f.closed ? 'فترة الحظر سارية حتى النشر.' : `تبدأ فترة الحظر في ${longDate(f.next.closedFrom, 'ar')}.`}`],
    ['إجراءات الحوكمة', `الإجراءات المفتوحة: ${f.open.length} من ${f.total}. المتعثرة: ${f.blocked.length}.`],
    ['المخاطر (بيانات تجريبية)', `الضوابط المطبقة: ${f.running} من ${RISKS.length}. سنة واحدة من كل عشر سنوات تتجاوز خسائرها ${f.p90} مليون ريال. احتمال تجاوز حد المخاطر المقبول (${f.appetite} مليون ريال): ${f.chance}.`],
    ['الأطراف ذات العلاقة (بيانات تجريبية)', `أطراف بلغت 1% من الإيرادات: ${f.reached.length}. تعاملات دون موافقة مسجلة: ${f.missing}.`],
    ['القرار المطلوب', f.missing ? 'اعتماد التعاملات التي لا تحمل موافقة أو إيقافها.' : f.blocked.length ? 'معالجة ما يعطل الإجراءات المتعثرة.' : f.running < RISKS.length ? 'تحديد مالك وموعد لكل ضابط غير مطبق.' : 'لا يوجد.'],
  ],
};
const title = { en: 'Governance, risk and compliance brief', ar: 'موجز الحوكمة والمخاطر والالتزام' };

export default {
  title: 'Board brief',
  render: (ctx) => page('Board brief', 'Written from the current calendar, registers and ledger', html`<div class="segment" role="group" aria-label="Language">${[['en', 'English'], ['ar', 'العربية']].map(([k, l]) => html`<button type="button" data-action="lang" data-lang="${k}" aria-pressed="${view.lang === k}">${l}</button>`)}</div>${button('copy', 'Copy')}${canDownload && button('print', 'Print or save PDF', 'primary')}`, html`
    <article class="paper" lang="${view.lang}" dir="${view.lang === 'ar' ? 'rtl' : 'ltr'}"><p class="to">Sample prepared for ${COMPANY}</p><h2>${title[view.lang]}</h2><p class="date">${longDate(ctx.today, view.lang)}</p>
      ${text[view.lang](facts(ctx)).map(([h, p]) => html`<h3>${h}</h3><p>${p}</p>`)}</article>
    <p class="note">A sample document for this project. It is not issued by the company.</p>`),
  actions: {
    lang: (el, { refresh }) => { view.lang = el.dataset.lang; refresh(); },
    print: () => print(),
    copy: async (_, ctx) => {
      const body = [title[view.lang], longDate(ctx.today, view.lang), ...text[view.lang](facts(ctx)).map(([h, p]) => `${h}\n${p}`)].join('\n\n');
      try { await navigator.clipboard.writeText(body); ctx.toast('Brief copied'); } catch { ctx.toast('Copying is blocked here. Select the text instead.'); }
    },
  },
};
