// Everything a person can look for, in one registry: it feeds the Settings screen AND global search, so a new option cannot be forgotten in one of them
// (tests/destinations.test.js checks every entry has both languages and a home). `title`/`keys` are i18n keys; the search reads BOTH languages.
import { norm } from './model.js';

/** section: where it lives in Settings (null = not a settings row). native: only offered inside the Android app. */
export const DESTINATIONS = [
  { id: 'widgets', section: 'home', icon: 'widgets', title: 'd.widgets', sub: 'd.widgetsSub', keys: 'dk.widgets' },
  { id: 'addPerson', section: 'home', icon: 'plus', title: 'd.addPerson', sub: 'd.addPersonSub', keys: 'dk.addPerson' },
  { id: 'contacts', section: 'home', icon: 'user', title: 'd.contacts', sub: 'd.contactsSub', keys: 'dk.contacts', native: true },
  { id: 'groups', section: 'people', icon: 'folder', title: 'd.groups', sub: 'd.groupsSub', keys: 'dk.groups' },
  { id: 'emergency', section: 'people', icon: 'heart', title: 'd.emergency', sub: 'd.emergencySub', keys: 'dk.emergency' },
  { id: 'gallery', section: 'people', icon: 'sparkle', title: 'd.gallery', sub: 'd.gallerySub', keys: 'dk.gallery' },
  { id: 'look', section: 'look', icon: 'palette', title: 'd.look', sub: 'd.lookSub', keys: 'dk.look' },
  { id: 'language', section: 'look', icon: 'globe', title: 'd.language', sub: 'd.languageSub', keys: 'dk.language' },
  { id: 'calls', section: 'calls', icon: 'bell', title: 'd.calls', sub: 'd.callsSub', keys: 'dk.calls', native: true },
  { id: 'quiet', section: 'calls', icon: 'bell', title: 'd.quiet', sub: 'd.quietSub', keys: 'dk.quiet', native: true },
  { id: 'permissions', section: 'calls', icon: 'shield', title: 'd.permissions', sub: 'd.permissionsSub', keys: 'dk.permissions', native: true },
  { id: 'cars', section: 'drive', icon: 'car', title: 'd.cars', sub: 'd.carsSub', keys: 'dk.cars', native: true },
  { id: 'driving', section: 'drive', icon: 'car', title: 'd.driving', sub: 'd.drivingSub', keys: 'dk.driving', native: true },
  { id: 'family', section: 'data', icon: 'users', title: 'd.family', sub: 'd.familySub', keys: 'dk.family' },
  { id: 'backup', section: 'data', icon: 'cloud', title: 'd.backup', sub: 'd.backupSub', keys: 'dk.backup' },
  { id: 'privacy', section: 'data', icon: 'shield', title: 'd.privacy', sub: 'd.privacySub', keys: 'dk.privacy' },
  { id: 'updates', section: 'about', icon: 'download', title: 'd.updates', sub: 'd.updatesSub', keys: 'dk.updates', native: true },
  { id: 'about', section: 'about', icon: 'info', title: 'd.about', sub: 'd.aboutSub', keys: 'dk.about' },
];
export const SECTIONS = ['home', 'people', 'look', 'calls', 'drive', 'data', 'about'];
export const visible = (isNative) => DESTINATIONS.filter((d) => isNative || !d.native);

const both = (tr, key) => `${tr(key, 'he')} ${tr(key, 'en')}`;
/** @returns {{people:object[], groups:object[], dests:object[]}} best matches first; an empty query finds nothing. */
export function searchAll({ people, groups }, q, tr, isNative) {
  const n = norm(q); const digits = n.replace(/\D/g, ''); if (!n) return { people: [], groups: [], dests: [] };
  const rank = (hay) => { const i = norm(hay).indexOf(n); return i < 0 ? -1 : i === 0 ? 0 : 1; };
  const byRank = (arr) => arr.sort((a, b) => a.r - b.r).map((x) => x.v);
  const pp = []; for (const p of people) { const r = rank(p.name); if (r >= 0) pp.push({ v: p, r }); else if (digits.length >= 3 && p.phones.some((ph) => ph.replace(/\D/g, '').includes(digits))) pp.push({ v: p, r: 2 }); }
  const gg = []; for (const g of groups) { const r = rank(g.name); if (r >= 0) gg.push({ v: g, r }); }
  const dd = []; for (const d of visible(isNative)) { const r = rank(`${both(tr, d.title)} ${both(tr, d.sub)} ${both(tr, d.keys)}`); if (r >= 0) dd.push({ v: d, r: rank(both(tr, d.title)) >= 0 ? 0 : 1 }); }
  return { people: byRank(pp).slice(0, 20), groups: byRank(gg), dests: byRank(dd) };
}
