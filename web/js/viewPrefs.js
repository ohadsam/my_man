// How the People screen is laid out (per device, never part of the backup): view, sort, density, collapsed sections, side-by-side groups. Pure except read/write.
export const VIEWS = ['tabs', 'sections', 'columns'];
export const SORTS = ['manual', 'az', 'za', 'newest'];
export const DENSITIES = ['comfortable', 'compact'];
export const MAX_COLUMNS = 3;
const KEY = 'myman.ui';
export const defaultPrefs = () => ({ view: 'tabs', sort: 'manual', density: 'comfortable', collapsed: [], columns: [] });

/** Accepts anything stored and returns valid prefs; ids of groups that no longer exist are dropped. */
export function cleanPrefs(raw, groupIds = []) {
  const o = raw && typeof raw === 'object' ? raw : {}; const ids = new Set(groupIds);
  const list = (v, max) => [...new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string' && ids.has(x)) : [])].slice(0, max);
  return { view: VIEWS.includes(o.view) ? o.view : 'tabs', sort: SORTS.includes(o.sort) ? o.sort : 'manual', density: DENSITIES.includes(o.density) ? o.density : 'comfortable',
    collapsed: list(o.collapsed, 100), columns: list(o.columns, MAX_COLUMNS) };
}
/** The groups shown side by side: the saved choice, else the first two (or one). */
export const columnGroups = (prefs, groupIds) => { const c = prefs.columns.filter((id) => groupIds.includes(id)); return c.length ? c : groupIds.slice(0, 2); };
export const toggleIn = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
export function toggleColumn(prefs, id, groupIds) {
  const cur = columnGroups(prefs, groupIds); const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id].slice(-MAX_COLUMNS);
  return { ...prefs, columns: next.length ? next : cur };            // never zero columns
}
const collator = () => { try { return new Intl.Collator(['he', 'en'], { sensitivity: 'base', numeric: true }); } catch { return { compare: (a, b) => String(a).localeCompare(String(b)) }; } };
/** A sorted copy. `manual` keeps the saved order; `newest` = last added first. */
export function sortPeople(list, sort) {
  if (sort === 'az' || sort === 'za') { const c = collator(); const s = [...list].sort((a, b) => c.compare(a.name, b.name)); return sort === 'za' ? s.reverse() : s; }
  if (sort === 'newest') return [...list].reverse();
  return list;
}
export function readPrefs(groupIds) { try { return cleanPrefs(JSON.parse(localStorage.getItem(KEY)), groupIds); } catch { return cleanPrefs(null, groupIds); } }
export function writePrefs(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* blocked: the layout resets on reload */ } }
