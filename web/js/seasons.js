// Seasonal / holiday theme: a small emoji, a coloured line under the header and (once per visit) a friendly effect. Decoration only: text colours never change.
// Holidays come from the phone's own Hebrew calendar (Intl), so no table of dates and no network.
export const SEASONS = {
  hanukkah: { emoji: '🕎', effect: 'sparkles' }, purim: { emoji: '🎭', effect: 'confetti-burst' }, pesach: { emoji: '🌼', effect: 'sparkles' },
  roshhashana: { emoji: '🍎', effect: 'sparkles' }, sukkot: { emoji: '🌿', effect: 'sparkles' }, newyear: { emoji: '🎉', effect: 'confetti-burst' },
  winter: { emoji: '❄️', effect: 'snowflakes' }, summer: { emoji: '☀️', effect: 'sparkles' },
};
export const SEASON_IDS = Object.keys(SEASONS);
const KEY = 'myman.season';
export const seasonPref = () => { try { const v = globalThis.localStorage?.getItem(KEY); return v === 'off' || SEASON_IDS.includes(v) ? v : 'auto'; } catch { return 'auto'; } };
export const setSeasonPref = (v) => { try { globalThis.localStorage?.setItem(KEY, v); } catch { /* ignore */ } };
function hebrew(date) {
  try { const parts = new Intl.DateTimeFormat('en-u-ca-hebrew', { month: 'long', day: 'numeric' }).formatToParts(date); return { month: parts.find((p) => p.type === 'month')?.value ?? '', day: Number(parts.find((p) => p.type === 'day')?.value) }; } catch { return { month: '', day: 0 }; }
}
/** Which season/holiday a date falls in ('' = none). Pure. Hebrew holidays first, then the civil year. */
export function seasonFor(date) {
  const { month, day } = hebrew(date); const m = date.getMonth() + 1, d = date.getDate();
  if (month === 'Tishri' && day <= 2) return 'roshhashana';
  if (month === 'Tishri' && day >= 15 && day <= 22) return 'sukkot';
  if ((month === 'Kislev' && day >= 25) || (month === 'Tevet' && day <= 3)) return 'hanukkah';
  if ((month === 'Adar' || month === 'Adar II') && day >= 13 && day <= 15) return 'purim';
  if (month === 'Nisan' && day >= 15 && day <= 21) return 'pesach';
  if ((m === 12 && d >= 29) || (m === 1 && d <= 2)) return 'newyear';
  if (m === 12 || m <= 2) return 'winter';
  if (m >= 6 && m <= 8) return 'summer';
  return '';
}
export const activeSeason = (date = new Date()) => { const p = seasonPref(); return p === 'off' ? '' : p === 'auto' ? seasonFor(date) : p; };
