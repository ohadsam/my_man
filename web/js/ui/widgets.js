// Widget manager: every widget on the home screen with a live preview, its look (design, size, group, title) and saved designs.
// On Android it reads/writes the real widgets through the bridge; in a plain browser it edits a demo so designs can still be saved.
import { h, button as btn, openDialog, setChildren } from '../util.js';
import { t } from '../i18n.js';
import { native, onNativeEvent } from '../native.js';
import { getState, update } from '../store.js';
import { addDesign, removeDesign } from '../model.js';
import { WIDGET_THEMES, WIDGET_SIZES, MAX_WIDGET_TITLE, customLook, normColor, DEFAULT_CUSTOM } from '../widgetThemes.js';

const themeOf = (id) => WIDGET_THEMES.find((x) => x.id === id) ?? WIDGET_THEMES[0];

/** A small picture of the widget in a given look, using the real group/people of the app. */
function preview(cfg, state) {
  const th = cfg.color ? customLook(cfg.color) : themeOf(cfg.theme); const g = state.groups.find((x) => x.id === cfg.pinned) ?? state.groups[0];
  const people = state.people.filter((p) => p.group === g.id).slice(0, 2);
  const box = h('div', { class: 'wprev' + (cfg.size === 'compact' ? ' compact' : ''), role: 'img', 'aria-label': t('wPreview') });
  box.style.background = th.bg; box.style.setProperty('--ink', th.ink); box.style.setProperty('--muted', th.muted); box.style.setProperty('--accent', th.accent);
  const head = h('div', { class: 'wp-head' }, h('b', { class: 'wp-title' }, cfg.title || t('appName')), h('span', { class: 'wp-g' }, g.name));
  const rows = (people.length ? people : [{ name: t('wSample1') }, { name: t('wSample2') }]).map((p) => h('div', { class: 'wp-row' }, h('i', { class: 'wp-dot' }), h('span', {}, p.name)));
  box.append(head, ...rows); return box;
}

function editor(state, w, onSaved) {
  const cfg = { theme: w.theme, size: w.size, pinned: w.pinned, title: w.title, mode: w.mode, color: normColor(w.color) };
  const pv = h('div', {}); const draw = () => setChildren(pv, preview(cfg, getState()));
  const status = h('p', { class: 'status', role: 'status' });
  const themes = h('div', { class: 'ring-grid', role: 'radiogroup', 'aria-label': t('wTheme') });
  for (const th of WIDGET_THEMES) {
    const b = h('button', { type: 'button', class: 'avatar-opt swatch-theme', role: 'radio', 'aria-checked': String(th.id === cfg.theme), 'aria-label': t('wt.' + th.id) }, (() => { const sw = h('span', { class: 'sw' }); sw.style.background = th.bg; return sw; })(), h('small', {}, t('wt.' + th.id)));
    b.addEventListener('click', () => { cfg.theme = th.id; cfg.color = ''; colorOn.checked = false; for (const o of themes.children) o.setAttribute('aria-checked', String(o === b)); draw(); });
    themes.append(b);
  }
  // own colour: a free colour for the background (text colour is chosen to stay readable); picking a built-in look clears it
  const colorIn = h('input', { type: 'color', value: cfg.color || DEFAULT_CUSTOM, 'aria-label': t('wOwnColor') });
  const colorOn = h('input', { type: 'checkbox' }); colorOn.checked = !!cfg.color;
  const syncColor = () => { cfg.color = colorOn.checked ? normColor(colorIn.value) : ''; draw(); };
  colorOn.addEventListener('change', syncColor); colorIn.addEventListener('input', () => { colorOn.checked = true; syncColor(); });
  const ownColor = h('div', { class: 'own-color' }, h('label', { class: 'check-row' }, colorOn, h('span', {}, t('wOwnColor'))), colorIn);
  const picture = native && w.id ? h('div', { class: 'pic-row' }, h('p', { class: 'lbl' }, t('wPicture')), h('p', { class: 'hint-s' }, w.picture ? t('wPictureSet') : t('wPictureHint')),
    h('div', { class: 'row-end' }, w.picture ? btn(t('wPictureRemove'), 'btn ghost', () => { native.removeWidgetPicture(w.id); onSaved(cfg, 'redraw'); }) : null, btn(t('wPictureChoose'), 'btn', () => native.pickWidgetPicture(w.id)))) : null;
  const radios = (key, ids, label, labelKey) => { const row = h('div', { class: 'choices', role: 'radiogroup', 'aria-label': label });
    for (const id of ids) { const b = h('button', { type: 'button', class: 'choice', role: 'radio', 'aria-checked': String(cfg[key] === id) }, h('span', {}, t(labelKey + id)));
      b.addEventListener('click', () => { cfg[key] = id; for (const o of row.children) o.setAttribute('aria-checked', String(o === b)); draw(); }); row.append(b); } return row; };
  const group = h('select', {}, h('option', { value: '' }, t('wAllGroups')), ...state.groups.map((g) => h('option', { value: g.id }, g.name))); group.value = cfg.pinned;
  group.addEventListener('change', () => { cfg.pinned = group.value; draw(); });
  const title = h('input', { type: 'text', maxlength: MAX_WIDGET_TITLE, autocomplete: 'off', value: cfg.title, placeholder: t('appName') });
  title.addEventListener('input', () => { cfg.title = title.value; draw(); });
  const mode = radios('mode', ['tabs', 'folders'], t('wMode'), 'wm.');
  const designs = state.designs ?? [];
  const apply = h('select', {}, h('option', { value: '' }, t('wApplyDesign')), ...designs.map((d) => h('option', { value: d.id }, d.name)));
  apply.addEventListener('change', () => { const d = designs.find((x) => x.id === apply.value); if (!d) return; Object.assign(cfg, { theme: d.theme, size: d.size, pinned: d.pinned, title: d.title, mode: d.mode, color: d.color ?? '' }); onSaved(cfg, 'redraw'); });
  const save = btn(t('wSave'), 'btn primary', () => { cfg.title = title.value; const ok = native ? native.saveWidget(w.id, cfg) : true; status.textContent = ok ? t('wSaved') : t('wSaveFailed'); });
  const designName = h('input', { type: 'text', maxlength: 30, autocomplete: 'off', placeholder: t('wDesignName') });
  const saveDesign = btn(t('wSaveDesign'), 'btn', () => {
    const name = designName.value.trim() || `${t('wDesign')} ${(getState().designs ?? []).length + 1}`;
    update((s) => addDesign(s, { ...cfg, name })); status.textContent = t('wDesignSaved'); onSaved(cfg, 'designs');
  });
  draw();
  return h('section', { class: 'wcard' }, h('h3', {}, w.id ? `${t('widget')} ${w.n}` : t('wDemo')), pv,
    h('p', { class: 'lbl' }, t('wTheme')), themes, ownColor, picture, h('p', { class: 'lbl' }, t('wSize')), radios('size', WIDGET_SIZES, t('wSize'), 'ws.'),
    h('label', { class: 'field' }, h('span', {}, t('wGroup')), group), h('label', { class: 'field' }, h('span', {}, t('wTitle')), title),
    h('p', { class: 'lbl' }, t('wMode')), mode, designs.length ? h('label', { class: 'field' }, h('span', {}, t('wDesigns')), apply) : null,
    h('label', { class: 'field' }, h('span', {}, t('wDesignName')), designName), h('div', { class: 'row-end' }, saveDesign, save), status);
}

export function openWidgetManager(focusId = -1) {
  return openDialog(t('wManager'), (close) => {
    const root = h('div', { class: 'menu widgets' });
    const render = () => {
      const state = getState(); const list = native ? native.widgets().map((w, i) => ({ ...w, n: i + 1 })) : [{ id: 0, n: 1, theme: 'auto', size: 'comfortable', pinned: '', title: '', mode: 'tabs' }];
      const cards = list.map((w) => editor(state, w, (_cfg, what) => { if (what === 'redraw' || what === 'designs') render(); }));
      const own = state.designs ?? [];
      setChildren(root, h('h2', {}, t('wManager')), h('p', { class: 'hint-s' }, native ? t('wHint') : t('wNoNative')),
        ...(native && list.length === 0 ? [h('p', { class: 'hint' }, t('wNone'))] : []),
        ...cards,
        native?.canPinWidget() ? h('div', { class: 'row-end' }, ...['large', 'small', 'wide', 'person', 'missed', 'stack'].map((k) => btn(t('wAdd.' + k), 'btn', () => native.pinWidget(k)))) : null,
        own.length ? h('div', {}, h('h3', {}, t('wDesigns')), ...own.map((d) => h('div', { class: 'row' }, h('span', {}, `${d.name} · ${t('wt.' + d.theme)}`), btn(t('remove'), 'btn ghost', () => { update((s) => removeDesign(s, d.id)); render(); })))) : null,
        h('div', { class: 'row-end' }, btn(t('close'), 'btn', close)));
      if (focusId >= 0) root.querySelector('.wcard')?.scrollIntoView?.();
    };
    render(); const off = native ? onNativeEvent((n) => { if (n === 'widgets' && root.isConnected) render(); }) : () => {}; root.addEventListener('close', off); return root;
  });
}
