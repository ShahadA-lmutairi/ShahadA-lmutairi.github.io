import test from 'node:test';
import assert from 'node:assert/strict';
import { addBusinessDays, iso, nextDeadline, openDays, reportingPeriods, toICS, utc } from '../js/lib/calendar.js';
import { chanceAbove, histogram, percentile, rate, simulate, TRIALS } from '../js/lib/risk.js';
import { parseLedger, summarize } from '../js/lib/parties.js';
import { toCSV } from '../js/lib/csv.js';
import { ACTIONS, DEALS, EXCHANGE_DATES, OBSERVATIONS, RISKS, ruleFor } from '../js/data.js';

test('interim deadlines match the dates published by the Saudi Exchange', () => {
  for (const [end, due] of EXCHANGE_DATES) assert.equal(iso(addBusinessDays(new Date(end), 30)), due);
});
test('holidays move interim deadlines but not the annual one', () => {
  const [q1, , , fy] = reportingPeriods(2027, { holidays: 2 });
  assert.equal(iso(q1.deadline), '2027-05-16');
  assert.equal(iso(fy.deadline), '2028-03-31');
});
test('closed periods start 15 and 30 calendar days before the period ends', () => {
  const p = reportingPeriods(2027);
  assert.equal(iso(p[0].closedFrom), '2027-03-16');
  assert.equal(iso(p[3].closedFrom), '2027-12-01');
});
test('publishing early opens the window for longer', () => {
  assert.equal(openDays(2027), 86);
  assert.equal(openDays(2027, { leadDays: 20 }), 150);
});
test('next deadline in December is the annual one', () => {
  assert.equal(iso(nextDeadline(utc(2026, 11, 16)).deadline), '2027-03-31');
});
test('calendar file holds two events per period', () => {
  assert.equal(toICS(reportingPeriods(2027), utc(2026, 11, 16)).match(/BEGIN:VEVENT/g).length, 8);
});
test('simulation is repeatable and controls never raise the loss', () => {
  const none = simulate(RISKS, () => false);
  const all = simulate(RISKS, () => true);
  assert.deepEqual(none, simulate(RISKS, () => false));
  assert.equal(none.length, TRIALS);
  assert.ok(percentile(all, 0.9) < percentile(none, 0.9));
  assert.ok(chanceAbove(all, 5) <= chanceAbove(none, 5));
  assert.equal(histogram(none, 14, 28).reduce((a, b) => a + b), TRIALS);
});
test('risk rating bands', () => {
  assert.equal(rate({ probability: 0.35, high: 5.5 }).level, 'High');
  assert.equal(rate({ probability: 0.05, high: 0.5 }).score, 1);
});
test('deals are totalled by party, ignoring letter case', () => {
  const [first, second] = summarize([...DEALS, { party: 'WADI HAULAGE', amount: 2e6, approved: true }], 6e8);
  assert.equal(first.name, 'Wadi Haulage');
  assert.equal(first.deals, 4);
  assert.ok(first.reached && second.reached);
});
test('ledger import reports bad lines', () => {
  const { deals, errors } = parseLedger('date,party,amount,approved\n2027-01-01, A, 10, yes\n2027-01-02, B, ten, no\n2027-13-01, C, 1, no');
  assert.equal(deals.length, 1);
  assert.deepEqual(errors, [3, 4]);
});
test('CSV quotes commas and neutralises formulas', () => {
  assert.equal(toCSV(['a', 'b'], [['x,y', '=1+1']]), 'a,b\r\n"x,y",\'=1+1');
});
test('every action points at a guiding article, and observations add up', () => {
  assert.ok(ACTIONS.every((a) => ruleFor(a.article)?.guiding));
  assert.equal(OBSERVATIONS.reduce((n, [, c]) => n + c, 0), 64);
});
