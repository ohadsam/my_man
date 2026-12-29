// "Not spoken for X days": who to suggest calling, from the date of the last call with each person (the phone reads the call log; opt-in, off by default).
export const QUIET_OPTIONS = [0, 7, 14, 30];
export const cleanQuietDays = (v) => (QUIET_OPTIONS.includes(Number(v)) ? Number(v) : 0);
const DAY = 86400000;
/** The one person who has gone longest without a call, if at least `days` days; null otherwise. People never called (no record) are not nagged about. */
export function quietDue(people, last, now, days, skipped = '') {
  if (!days) return null;
  let best = null;
  for (const p of people) {
    if (p.quiet || p.id === skipped || !Object.hasOwn(last, p.id)) continue;
    const t = Number(last[p.id]); if (!Number.isFinite(t) || t > now) continue;
    const n = Math.floor((now - t) / DAY); if (n >= days && (!best || n > best.days)) best = { person: p, days: n };
  }
  return best;
}
/** "Later" hides the card for the rest of today only. Stored as { day, id }; anything else is ignored. */
export const todayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export function readSkip(raw, d = new Date()) { try { const o = JSON.parse(raw); return o && o.day === todayKey(d) && typeof o.id === 'string' ? o.id : ''; } catch { return ''; } }
