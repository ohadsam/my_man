// Birthdays: a plain "MM-DD" per person (no year, no age). Pure.
const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export function cleanBirthday(v) {
  const m = /^(\d{2})-(\d{2})$/.exec(String(v ?? '')); if (!m) return '';
  const mo = Number(m[1]), d = Number(m[2]); return mo >= 1 && mo <= 12 && d >= 1 && d <= DAYS[mo - 1] ? v : '';
}
/** Days from `date` until the next birthday (0 = today); null when none is set. Feb 29 is celebrated on Mar 1 in common years. */
export function daysUntil(b, date = new Date()) {
  if (!cleanBirthday(b)) return null;
  const [mo, d] = b.split('-').map(Number); const t0 = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  for (const year of [date.getFullYear(), date.getFullYear() + 1]) {
    const leap = new Date(year, 1, 29).getMonth() === 1; const at = mo === 2 && d === 29 && !leap ? Date.UTC(year, 2, 1) : Date.UTC(year, mo - 1, d);
    if (at >= t0) return Math.round((at - t0) / 86400000);
  }
  return null;
}
/** People whose birthday is within `within` days, soonest first: [{person, days}]. */
export const upcoming = (people, date = new Date(), within = 3) => people.map((person) => ({ person, days: daysUntil(person.birthday, date) })).filter((x) => x.days !== null && x.days <= within).sort((a, b) => a.days - b.days);
