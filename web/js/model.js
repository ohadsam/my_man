// Pure data model for people + groups: sanitising on read and immutable operations. No DOM, no storage.
import { cleanBirthday } from './birthday.js';
import { cleanQuietDays } from './lastSeen.js';
import { AVATARS, LEGACY, FALLBACKS } from './avatarList.js';
import { RINGS } from './artList.js';
import { sanitizeCar, MAX_CARS } from './cars.js';
import { WIDGET_THEME_IDS, WIDGET_SIZES, WIDGET_MODES, MAX_WIDGET_TITLE, MAX_DESIGNS, normColor } from './widgetThemes.js';

export const ACTIONS = ['call', 'whatsapp', 'whatsappCall', 'whatsappVideo', 'sms', 'email'];
export const GROUP_COLORS = ['coral', 'violet', 'teal', 'amber', 'green', 'ink'];
export const AVATAR_IDS = [...AVATARS, ...LEGACY, ...FALLBACKS];   // all valid ids (legacy V1 kept so old data stays valid)
export const PICKER_IDS = [...AVATARS, ...FALLBACKS];            // what the avatar picker offers
/** Stable default avatar for a name, so people without a chosen avatar still look distinct. */
export const defaultAvatar = (name) => { let h = 0; for (const c of String(name)) h = (h * 31 + c.codePointAt(0)) >>> 0; return AVATARS[h % AVATARS.length]; };
export const LIMITS = { name: 60, groupName: 30, phone: 24, email: 120, people: 5000, groups: 30, perPerson: 5 };

export const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, max);
const cleanPhone = (s) => clean(s, LIMITS.phone).replace(/[^\d+*#]/g, '');
const cleanEmail = (s) => { const e = clean(s, LIMITS.email); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : ''; };
export const newId = (p) => p + '-' + (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36));

/** Which actions a person can actually do, from the data they have. */
export function availableActions(p) {
  const hasPhone = p.phones.length > 0;
  return ACTIONS.filter((a) => (a === 'email' ? p.emails.length > 0 : hasPhone));
}
const pickDefault = (p, wanted) => { const av = availableActions(p); return av.includes(wanted) ? wanted : (av[0] ?? 'call'); };

export function sanitizePerson(raw, groupIds) {
  if (!raw || typeof raw !== 'object') return null;
  const name = clean(raw.name, LIMITS.name); if (!name) return null;
  const p = {
    id: clean(raw.id, 80) || newId('p'), name,
    phones: (Array.isArray(raw.phones) ? raw.phones : []).map(cleanPhone).filter(Boolean).slice(0, LIMITS.perPerson),
    emails: (Array.isArray(raw.emails) ? raw.emails : []).map(cleanEmail).filter(Boolean).slice(0, LIMITS.perPerson),
    ring: RINGS.includes(raw.ring) ? raw.ring : '',
    quiet: raw.quiet === true,
    birthday: cleanBirthday(raw.birthday),
    avatar: AVATAR_IDS.includes(raw.avatar) ? raw.avatar : defaultAvatar(name),
    contactKey: clean(raw.contactKey, 200),   // device contact lookup key (photo comes from the contact when present)
    group: groupIds.includes(raw.group) ? raw.group : groupIds[0],
    drive: raw.drive === true,     // shown on the driving-mode screen
  };
  p.action = pickDefault(p, raw.action);
  const timed = (v) => (availableActions(p).includes(v) ? v : '');   // optional different action in the morning / evening
  p.morning = timed(raw.morning); p.evening = timed(raw.evening);
  return p;
}
export function sanitizeGroup(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = clean(raw.name, LIMITS.groupName); if (!name) return null;
  return { id: clean(raw.id, 80) || newId('g'), name, color: GROUP_COLORS.includes(raw.color) ? raw.color : 'coral' };
}

export function emptyState(names = { family: 'Family', friends: 'Friends', work: 'Work' }) {
  return { v: 1, groups: [{ id: 'g-family', name: names.family, color: 'coral' }, { id: 'g-friends', name: names.friends, color: 'violet' }, { id: 'g-work', name: names.work, color: 'teal' }], people: [], designs: [], cars: [], settings: { region: DEFAULT_REGION, emergency: '', quietDays: 0 } };
}
/** Country code (1-4 digits, no leading 0) that gets put in front of numbers starting with a single 0 when building WhatsApp links. */
export const DEFAULT_REGION = '972';
export const sanitizeRegion = (v) => { const d = String(v ?? '').replace(/\D/g, '').replace(/^0+/, '').slice(0, 4); return d || DEFAULT_REGION; };
export const setEmergency = (s, id) => ({ ...s, settings: { ...s.settings, emergency: s.people.some((x) => x.id === id) ? id : '' } });
export const setQuietDays = (s, v) => ({ ...s, settings: { ...s.settings, quietDays: cleanQuietDays(v) } });
export const setRegion = (s, v) => ({ ...s, settings: { ...s.settings, region: sanitizeRegion(v) } });
/** A saved widget look (preset). Same fields as one widget's settings; `pinned` must name an existing group, else ''. */
export function sanitizeDesign(raw, groupIds) {
  if (!raw || typeof raw !== 'object') return null;
  const name = clean(raw.name, 30); if (!name) return null;
  return { id: clean(raw.id, 80) || newId('d'), name, theme: WIDGET_THEME_IDS.includes(raw.theme) ? raw.theme : 'auto', size: WIDGET_SIZES.includes(raw.size) ? raw.size : 'comfortable',
    pinned: groupIds.includes(raw.pinned) ? raw.pinned : '', title: clean(raw.title, MAX_WIDGET_TITLE), mode: WIDGET_MODES.includes(raw.mode) ? raw.mode : 'tabs', color: normColor(raw.color) };
}
export function addDesign(s, d) { const x = sanitizeDesign(d, s.groups.map((g) => g.id)); return x && (s.designs ?? []).length < MAX_DESIGNS ? { ...s, designs: [...(s.designs ?? []), x] } : s; }
export const removeDesign = (s, id) => ({ ...s, designs: (s.designs ?? []).filter((d) => d.id !== id) });
/** Accepts anything (corrupt storage, imported file) and returns a valid state. */
export function sanitize(raw, fallbackNames) {
  if (!raw || typeof raw !== 'object') return emptyState(fallbackNames);
  const seen = new Set(); const groups = [];
  for (const g of (Array.isArray(raw.groups) ? raw.groups : []).slice(0, LIMITS.groups)) { const s = sanitizeGroup(g); if (s && !seen.has(s.id)) { seen.add(s.id); groups.push(s); } }
  if (!groups.length) return { ...emptyState(fallbackNames), people: [], designs: [] };
  const ids = groups.map((g) => g.id); const pids = new Set(); const people = [];
  for (const r of (Array.isArray(raw.people) ? raw.people : []).slice(0, LIMITS.people)) { const p = sanitizePerson(r, ids); if (p && !pids.has(p.id)) { pids.add(p.id); people.push(p); } }
  const dseen = new Set(); const designs = [];
  for (const r of (Array.isArray(raw.designs) ? raw.designs : []).slice(0, MAX_DESIGNS)) { const d = sanitizeDesign(r, ids); if (d && !dseen.has(d.id)) { dseen.add(d.id); designs.push(d); } }
  const cseen = new Set(); const cars = [];
  for (const r of (Array.isArray(raw.cars) ? raw.cars : []).slice(0, MAX_CARS)) { const c = sanitizeCar(r); if (c && !cseen.has(c.id)) { cseen.add(c.id); cars.push(c); } }
  return { v: 1, groups, people, designs, cars, settings: { region: sanitizeRegion(raw.settings?.region), emergency: people.some((x) => x.id === raw.settings?.emergency) ? raw.settings.emergency : '', quietDays: cleanQuietDays(raw.settings?.quietDays) } };
}

// ---- operations (all return a NEW state) ----
export const peopleIn = (s, gid) => s.people.filter((p) => p.group === gid);
export function addGroup(s, name, color) {
  const g = sanitizeGroup({ name, color: color ?? GROUP_COLORS[s.groups.length % GROUP_COLORS.length] });
  return g && s.groups.length < LIMITS.groups ? { ...s, groups: [...s.groups, g] } : s;
}
export function updateGroup(s, id, patch) {
  return { ...s, groups: s.groups.map((g) => (g.id === id ? (sanitizeGroup({ ...g, ...patch, id }) ?? g) : g)) };
}
/** Deleting a group never deletes people: they move to the first remaining group. The last group cannot be deleted. */
export function deleteGroup(s, id) {
  if (s.groups.length < 2 || !s.groups.some((g) => g.id === id)) return s;
  const groups = s.groups.filter((g) => g.id !== id);
  return { ...s, groups, people: s.people.map((p) => (p.group === id ? { ...p, group: groups[0].id } : p)) };
}
export function moveGroup(s, id, toIndex) {
  const from = s.groups.findIndex((g) => g.id === id); if (from < 0) return s;
  const groups = [...s.groups]; const [g] = groups.splice(from, 1); groups.splice(Math.max(0, Math.min(toIndex, groups.length)), 0, g);
  return { ...s, groups };
}
export function addPerson(s, raw) {
  if (s.people.length >= LIMITS.people) return s;
  const p = sanitizePerson({ ...raw, id: undefined }, s.groups.map((g) => g.id)); return p ? { ...s, people: [...s.people, p] } : s;
}
export function updatePerson(s, id, patch) {
  const ids = s.groups.map((g) => g.id);
  return { ...s, people: s.people.map((p) => (p.id === id ? (sanitizePerson({ ...p, ...patch, id }, ids) ?? p) : p)) };
}
export const removePerson = (s, id) => ({ ...s, people: s.people.filter((p) => p.id !== id) });
/** Move a person to a group at a position among that group's people (toIndex = index in the group's own list; omitted = end). */
export function movePerson(s, id, toGroup, toIndex) {
  const p = s.people.find((x) => x.id === id); if (!p || !s.groups.some((g) => g.id === toGroup)) return s;
  const rest = s.people.filter((x) => x.id !== id); const target = rest.filter((x) => x.group === toGroup);
  const moved = { ...p, group: toGroup };
  const before = toIndex == null || toIndex >= target.length ? null : target[Math.max(0, toIndex)];
  if (!before) return { ...s, people: [...rest, moved] };
  const at = rest.indexOf(before); return { ...s, people: [...rest.slice(0, at), moved, ...rest.slice(at)] };
}

// ---- search ----
export const norm = (s) => String(s ?? '').normalize('NFKD').replace(/[\u0591-\u05c7\u0300-\u036f]/g, '').toLowerCase().trim();
export function search(s, q) {
  const n = norm(q); const digits = n.replace(/\D/g, ''); if (!n) return [];
  return s.people.filter((p) => norm(p.name).includes(n) || (digits.length >= 3 && p.phones.some((ph) => ph.replace(/\D/g, '').includes(digits))));
}
