// A picture of each widget kind in a chosen look and at its real grid size (columns x rows), using the person's own people and faces.
// It approximates the Android layouts (spacing differs a little) - the page says so; the real widget is always the reference.
import { h } from './util.js';
import { t } from './i18n.js';
import { icon } from './icons.js';
import { avatarImg } from './ui/avatar.js';
import { WIDGET_THEMES, customLook } from './widgetThemes.js';

/** id, launcher size in cells [columns, rows], and whether it has the list look settings (design, size, group, title, mode). */
export const KINDS = [
  { id: 'large', cells: [4, 3], list: true }, { id: 'wide', cells: [4, 2], list: true }, { id: 'small', cells: [2, 2], list: true },
  { id: 'person', cells: [2, 2], list: false }, { id: 'stack', cells: [2, 2], list: false }, { id: 'missed', cells: [3, 2], list: false }, { id: 'emergency', cells: [2, 1], list: false },
];
export const kindOf = (id) => KINDS.find((k) => k.id === id) ?? KINDS[0];
const themeOf = (id) => WIDGET_THEMES.find((x) => x.id === id) ?? WIDGET_THEMES[0];
/** 'auto' follows the phone: the preview shows the light or the dark variant, whichever the phone uses now. */
export const look = (cfg) => { if (cfg.color) return customLook(cfg.color); if (cfg.theme !== 'auto') return themeOf(cfg.theme); return themeOf(globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); };

const face = (p, cls = 'wp-av') => (p?.avatar ? avatarImg(p.avatar, cls) : h('i', { class: 'wp-dot' }));
const samples = (state, cfg, n) => {
  const pool = state.people.filter((p) => !cfg.pinned || p.group === cfg.pinned); const out = pool.slice(0, n);
  const fake = [t('wSample1'), t('wSample2'), t('wSample1') + ' 2', t('wSample2') + ' 2', t('wSample1') + ' 3', t('wSample2') + ' 3'];
  while (out.length < n) out.push({ name: fake[out.length % fake.length], fake: true }); return out;
};
const actIcon = (p) => icon({ call: 'phone', whatsapp: 'chat', whatsappCall: 'phone', whatsappVideo: 'video', sms: 'sms', email: 'mail' }[p?.action] ?? 'phone');

/** @param cfg {theme,size,pinned,title,mode,color}  @returns an element with role=img; width = cells * CELL (never wider than its container). */
export function renderPreview(kindId, cfg, state) {
  const k = kindOf(kindId); const th = look(cfg); const [cols, rows] = k.cells;
  const box = h('div', { class: `wprev2 k-${k.id}${cfg.size === 'compact' ? ' compact' : ''}`, role: 'img', 'aria-label': `${t('wPreview')}: ${t('wk.' + k.id)}` });
  box.style.setProperty('--cols', String(cols)); box.style.setProperty('--rows', String(rows)); 
  box.style.background = th.bg; box.style.setProperty('--ink', th.ink); box.style.setProperty('--muted', th.muted); box.style.setProperty('--accent', th.accent);
  const g = state.groups.find((x) => x.id === cfg.pinned) ?? state.groups[0];
  if (k.id === 'emergency') { box.style.background = '#B3261E'; box.style.setProperty('--ink', '#fff'); box.append(h('div', { class: 'wp-sos' }, icon('phone'), h('b', {}, t('wk.emergency')))); return box; }
  if (k.id === 'person') { const [p] = samples(state, cfg, 1); box.append(face(p, 'wp-big'), h('b', { class: 'wp-name' }, p.name), h('span', { class: 'wp-pill' }, actIcon(p), t('a.' + (p.action ?? 'call')))); return box; }
  if (k.id === 'stack') { const [p] = samples(state, cfg, 1); box.append(h('i', { class: 'wp-layer l2' }), h('i', { class: 'wp-layer l1' }), h('div', { class: 'wp-top' }, face(p, 'wp-big'), h('b', { class: 'wp-name' }, p.name))); return box; }
  if (k.id === 'missed') {
    box.append(h('div', { class: 'wp-head' }, h('b', { class: 'wp-title' }, t('wk.missedTitle'))), ...samples(state, { pinned: '' }, 3).map((p, i) => h('div', { class: 'wp-row' }, face(p), h('span', { class: 'wp-n' }, p.name), h('span', { class: 'wp-badge' }, String(3 - i)))));
    return box;
  }
  const n = k.id === 'small' ? 2 : k.id === 'wide' ? 2 : cfg.size === 'compact' ? 6 : 4;
  const head = h('div', { class: 'wp-head' }, h('b', { class: 'wp-title' }, cfg.title || t('appName')), h('span', { class: 'wp-g' }, g.name));
  const tabs = k.id === 'large' || k.id === 'wide' ? h('div', { class: 'wp-tabs' }, state.groups.slice(0, 3).map((x, i) => h('span', { class: `wp-tab${(cfg.pinned ? x.id === cfg.pinned : i === 0) ? ' on' : ''}` }, x.name))) : null;
  box.append(head, tabs, h('div', { class: k.id === 'wide' ? 'wp-grid' : 'wp-list' }, samples(state, cfg, n).map((p) => h('div', { class: 'wp-row' }, face(p), h('span', { class: 'wp-n' }, p.name), h('span', { class: 'wp-act' }, actIcon(p))))));
  return box;
}
