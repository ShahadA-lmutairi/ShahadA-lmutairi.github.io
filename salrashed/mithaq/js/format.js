const locale = { en: 'en-GB', ar: 'ar-SA-u-ca-gregory-nu-latn' };
export const longDate = (d, lang = 'en') => d.toLocaleDateString(locale[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const shortDate = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const fromISO = (s) => new Date(`${s}T00:00:00Z`);
export const amount = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });
export const millions = (n) => n.toFixed(1);
export const percent = (n, digits = 0) => `${(n * 100).toFixed(digits)}%`;
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
