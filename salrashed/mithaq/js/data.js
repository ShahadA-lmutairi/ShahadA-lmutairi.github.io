// Public-source facts and demo records. Demo records are labelled in the interface.
export const COMPANY = 'Saleh Abdulaziz Al Rashed & Sons Co.';

export const SOURCES = {
  report: { name: 'Annual report 2025', url: 'https://www.saudiexchange.sa/Resources/fsPdf/32273_8607_2026-04-19_17-03-07_en.pdf' },
  cgr: { name: 'Corporate Governance Regulations, January 2023', url: 'https://gccbdi.org/sites/default/files/content-files/WEBSITE/Corporate%20Governance%20Regulations%20updated%2018%20January%202023.pdf' },
  exchange: { name: 'Saudi Exchange, financial deadlines', url: 'https://www.saudiexchange.sa/wps/portal/saudiexchange/rules-guidance/capital-market-overview/Restrictions-Periods-and-Financials-Deadline' },
  glossary: { name: 'CMA glossary, 2025', url: 'https://cma.gov.sa/en/RulesRegulations/Regulations/Documents/Glossary_of_Defined_Terms_Used_in_the_Regulations_and_Rules_of_CMA_EN_2025.pdf' },
  closed: { name: 'Closed periods, Financial Academy', url: 'https://cdn.fa.gov.sa/facdn-container/FAST/production/Docs/ar/Documents/Saudi%20Capital%20Market%20Rules%20and%20Regulations%20%E2%80%93%20Corporate%20Finance%20Edition%201.pdf' },
  thresholds: { name: 'Disclosure thresholds guide', url: 'https://www.elevare360advisory.com/en/insights/saudi-listed-company-disclosure-guide' },
};

export const EXCHANGE_DATES = [['2025-12-31', '2026-02-11'], ['2026-03-31', '2026-05-12'], ['2026-06-30', '2026-08-11'], ['2026-09-30', '2026-11-11']];

export const OBSERVATIONS = [['Implemented', 31, 'done'], ['In progress', 15, 'progress'], ['Not implemented', 14, 'open'], ['Risk accepted', 4, 'neutral']];

export const CHECKS = [
  { article: '16', name: 'Independent directors', required: '2, or a third if greater', reported: '2 of 6', pages: '72' },
  { article: '30', name: 'Board meetings', required: '4 a year', reported: '5', pages: '78' },
  { article: '54', name: 'Audit committee meetings', required: '4 a year', reported: '5 in person', pages: '82, 97' },
];

export const STATUSES = ['Open', 'In progress', 'Blocked', 'Done'];
export const PRIORITIES = ['High', 'Medium', 'Low'];

export const ACTIONS = [
  { id: 'GOV-01', article: '37', title: 'Approve a yearly training program for the board and committees', evidence: 'Approved plan and attendance record', owner: 'Board secretary', due: '2027-02-28', priority: 'High', status: 'In progress' },
  { id: 'GOV-02', article: '86(3)', title: 'Reconcile the company website with exchange filings', evidence: 'Signed monthly checklist', owner: 'Investor relations', due: '2027-01-31', priority: 'High', status: 'Open' },
  { id: 'GOV-03', article: '51(c)', title: 'Present options for an independent audit committee chair', evidence: 'Recorded board decision', owner: 'GRC', due: '2027-03-31', priority: 'High', status: 'Open' },
  { id: 'GOV-04', article: '39(e)', title: 'Scope and budget an external board evaluation', evidence: 'Evaluation report', owner: 'Nomination committee', due: '2027-06-30', priority: 'Medium', status: 'Open' },
  { id: 'GOV-05', article: '67', title: 'Compare a risk committee with audit committee oversight', evidence: 'Memo and board decision', owner: 'GRC', due: '2027-04-30', priority: 'Medium', status: 'Open' },
  { id: 'GOV-06', article: '92', title: 'Name who covers governance committee duties', evidence: 'Updated authority matrix', owner: 'GRC', due: '2027-04-30', priority: 'Medium', status: 'Open' },
  { id: 'GOV-07', article: '82', title: 'Document current employee participation programs', evidence: 'Program register', owner: 'Human resources', due: '2027-05-31', priority: 'Low', status: 'Open' },
  { id: 'GOV-08', article: '85', title: 'Choose social measures tied to operating sites', evidence: 'Yearly indicator report', owner: 'Sustainability', due: '2027-09-30', priority: 'Low', status: 'Open' },
];

// Probabilities and losses (SAR million) are invented.
export const RISKS = [
  { id: 'R1', name: 'Operating permit expires', control: { name: 'Permit register, alerts at 90, 60 and 30 days', probability: 0.35, impact: 0.8 }, owner: 'Site compliance', indicator: 'Permits inside 60 days of expiry', probability: 0.3, low: 0.8, high: 6 },
  { id: 'R2', name: 'Truck leaves over the weight limit', control: { name: 'Weighbridge check before the gate opens', probability: 0.3, impact: 0.7 }, owner: 'Dispatch', indicator: 'Share of loads over the limit', probability: 0.75, low: 0.1, high: 0.9 },
  { id: 'R3', name: 'Dust above the air quality limit', control: { name: 'Water spraying, monthly monitoring', probability: 0.45, impact: 0.6 }, owner: 'Environment', indicator: 'Readings within 10% of the limit', probability: 0.5, low: 0.3, high: 2 },
  { id: 'R4', name: 'Results published late or with an error', control: { name: 'Two-person review against the calendar', probability: 0.3, impact: 0.8 }, owner: 'Disclosure', indicator: 'Days left at final review', probability: 0.2, low: 0.4, high: 3 },
  { id: 'R5', name: 'Related party deal signed without approval', control: { name: 'Party register check before contract', probability: 0.3, impact: 0.7 }, owner: 'Procurement', indicator: 'Deals found after signature', probability: 0.22, low: 0.5, high: 4.5 },
  { id: 'R6', name: 'Serious injury near the working face', control: { name: 'Exclusion zone, stop-work authority', probability: 0.5, impact: 0.6 }, owner: 'Site safety', indicator: 'Near misses reported each month', probability: 0.35, low: 0.5, high: 5.5 },
];

export const DEALS = [
  { date: '2026-09-14', party: 'Wadi Haulage', amount: 2400000, approved: true },
  { date: '2026-10-06', party: 'Wadi Haulage', amount: 2100000, approved: true },
  { date: '2026-10-22', party: 'Summit Spare Parts', amount: 1250000, approved: false },
  { date: '2026-11-11', party: 'Wadi Haulage', amount: 1900000, approved: false },
  { date: '2026-11-25', party: 'Harrat Equipment', amount: 7800000, approved: true },
  { date: '2026-12-03', party: 'Summit Spare Parts', amount: 640000, approved: true },
];

export const RULES = [
  ['16', 'Board composition', 'Most members are non-executive. At least two, or a third if greater, are independent.', 0],
  ['30', 'Board meetings', 'At least four meetings a year, and one in every three months.', 0],
  ['37', 'Training', 'Training programs for board members, committee members and executives.', 1],
  ['39(e)', 'Board evaluation', 'A third party assesses the board every three years.', 1],
  ['51(a)', 'Audit committee', 'Three to five members, one with finance and accounting expertise.', 0],
  ['51(c)', 'Audit committee chair', 'The chair is an independent director.', 1],
  ['54', 'Audit committee meetings', 'At least four meetings in the financial year.', 0],
  ['67', 'Risk management committee', 'The chair and the majority are non-executive directors.', 1],
  ['69', 'Risk committee meetings', 'At least one meeting every six months.', 1],
  ['70', 'Internal control system', 'The board approves a system covering risk, governance rules and legal compliance.', 0],
  ['71', 'Independent units', 'Units for risk management and for internal audit. Outside firms may help, but the company stays responsible.', 0],
  ['72', 'Internal audit duties', 'Assess the control system and check compliance with laws and company policies.', 0],
  ['73', 'Internal audit unit', 'Reports to the audit committee, with unrestricted access to information.', 0],
  ['74', 'Internal audit plan', 'A full plan approved by the audit committee and updated every year.', 0],
  ['75', 'Internal audit reports', 'Written reports at least quarterly to the board and the audit committee.', 0],
  ['82', 'Employee incentives', 'Programs that involve employees and share results with them.', 1],
  ['85', 'Social initiatives', 'Programs that link social work to company performance.', 1],
  ['86(3)', 'Company website', 'The website carries all information that must be disclosed.', 1],
  ['87', 'Board report', 'States which provisions were applied, which were not, and why.', 0],
  ['92', 'Governance committee', 'A committee to oversee governance practice.', 1],
].map(([article, name, summary, guiding]) => ({ article, name, summary, guiding: !!guiding }));
export const ruleFor = (article) => RULES.find((r) => r.article === article);
