// Widgets screen: pick a kind, see it at its real size in your own look, add it to the home screen (with feedback and step-by-step help when the phone
// does not confirm), then manage the widgets already there. On Android it reads/writes the real widgets through the bridge; in a browser it is a demo.
import { h, button as btn, setChildren } from '../util.js';
import { t } from '../i18n.js';
import { icon } from '../icons.js';
import { native, onNativeEvent } from '../native.js';
import { getState, update } from '../store.js';
import { addDesign, removeDesign } from '../model.js';
import { WIDGET_THEMES, WIDGET_SIZES, MAX_WIDGET_TITLE, normColor, DEFAULT_CUSTOM } from '../widgetThemes.js';
import { KINDS, kindOf, renderPreview } from '../widgetPreview.js';

export const defaultLook = () => ({ theme: 'auto', size: 'comfortable', pinned: '', title: '', mode: 'tabs', color: '' });
let focusId = -1;                                  // widget the phone just asked us to configure
export const focusWidget = (id) => { focusId = id; };

function editor(state, w, onSaved) {
  const cfg = { theme: w.theme, size: w.size, pinned: w.pinned, title: w.title, mode: w.mode, color: normColor(w.color) };
  const pv = h('div', { class: 'pv-wrap' }); const draw = () => setChildren(pv, renderPreview(w.kind ?? 'large', cfg, getState()));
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


/** Numbered manual steps (always available: some launchers never show the "add" dialog). */
function manualSteps(open) {
  return h('details', { class: 'acc help', open: open ? true : null }, h('summary', {}, h('span', { class: 'acc-t' }, t('wHelpTitle')), h('span', { class: 'acc-c' }, icon('down'))),
    h('div', { class: 'acc-b' }, h('ol', { class: 'steps' }, [1, 2, 3, 4].map((n) => h('li', {}, t('wStep' + n)))), h('p', { class: 'hint-s' }, t('wHelpBrand')),
      native ? btn(t('permAppSettings'), 'btn', () => native.openAppSettings()) : null));
}

function addPanel(state) {
  let kind = 'large'; const cfg = defaultLook();
  const pv = h('div', { class: 'pv-stage' }); const info = h('div', { class: 'pv-info' }); const look = h('div', { class: 'pv-look' }); const status = h('p', { class: 'status', role: 'status' }); const help = h('div', {});
  const draw = () => { const k = kindOf(kind); setChildren(pv, renderPreview(kind, cfg, getState()));
    setChildren(info, h('h3', {}, t('wk.' + kind)), h('p', { class: 'hint-s' }, t('wkd.' + kind)), h('p', { class: 'chip-size' }, icon('screen'), ` ${k.cells[0]} × ${k.cells[1]} ${t('wCells')}`));
    drawLook(); };
  const kinds = h('div', { class: 'kinds', role: 'radiogroup', 'aria-label': t('wKind') }, KINDS.map((k) => {
    const mini = renderPreview(k.id, defaultLook(), state); mini.classList.add('mini'); mini.removeAttribute('role'); mini.setAttribute('aria-hidden', 'true');
    const b = h('button', { type: 'button', class: 'kind', role: 'radio', 'aria-checked': String(k.id === kind) }, h('span', { class: 'kind-pv' }, mini), h('span', { class: 'kind-n' }, t('wk.' + k.id)));
    b.addEventListener('click', () => { kind = k.id; for (const o of kinds.children) o.setAttribute('aria-checked', String(o === b)); status.textContent = ''; setChildren(help); draw(); }); return b;
  }));
  const drawLook = () => {
    if (!kindOf(kind).list) { setChildren(look, h('p', { class: 'hint-s' }, t('wkNoLook'))); return; }
    const themes = h('div', { class: 'ring-grid', role: 'radiogroup', 'aria-label': t('wTheme') }, WIDGET_THEMES.map((th) => { const sw = h('span', { class: 'sw' }); sw.style.background = th.bg;
      const b = h('button', { type: 'button', class: 'avatar-opt swatch-theme', role: 'radio', 'aria-checked': String(!cfg.color && th.id === cfg.theme), 'aria-label': t('wt.' + th.id) }, sw, h('small', {}, t('wt.' + th.id)));
      b.addEventListener('click', () => { cfg.theme = th.id; cfg.color = ''; draw(); }); return b; }));
    const colorIn = h('input', { type: 'color', value: cfg.color || DEFAULT_CUSTOM, 'aria-label': t('wOwnColor') }); colorIn.addEventListener('input', () => { cfg.color = normColor(colorIn.value); setChildren(pv, renderPreview(kind, cfg, getState())); });
    const size = h('div', { class: 'choices two', role: 'radiogroup', 'aria-label': t('wSize') }, WIDGET_SIZES.map((id) => { const b = h('button', { type: 'button', class: 'choice', role: 'radio', 'aria-checked': String(cfg.size === id) }, h('span', {}, t('ws.' + id)));
      b.addEventListener('click', () => { cfg.size = id; draw(); }); return b; }));
    const group = h('select', {}, h('option', { value: '' }, t('wAllGroups')), ...state.groups.map((g) => h('option', { value: g.id }, g.name))); group.value = cfg.pinned; group.addEventListener('change', () => { cfg.pinned = group.value; setChildren(pv, renderPreview(kind, cfg, getState())); });
    const title = h('input', { type: 'text', maxlength: MAX_WIDGET_TITLE, autocomplete: 'off', value: cfg.title, placeholder: t('appName'), 'aria-label': t('wTitle') }); title.addEventListener('input', () => { cfg.title = title.value; setChildren(pv, renderPreview(kind, cfg, getState())); });
    setChildren(look, h('p', { class: 'lbl' }, t('wTheme')), themes, h('label', { class: 'own-color' }, h('span', {}, t('wOwnColor')), colorIn), h('p', { class: 'lbl' }, t('wSize')), size,
      h('label', { class: 'field' }, h('span', {}, t('wGroup')), group), h('label', { class: 'field' }, h('span', {}, t('wTitle')), title));
  };
  const canPin = !!native?.canPinWidget();
  const hint = native && canPin ? null : h('p', { class: 'hint-s' }, native ? t('wCantPin') : t('wNoNative'));   // replaced by the status line once the person taps the button
  const add = btn(t('wAddToHome'), 'btn primary big', () => {
    if (hint) hint.hidden = true;
    if (!native) { status.textContent = t('wNoNative'); return; }
    if (!canPin) { status.textContent = t('wCantPin'); setChildren(help, manualSteps(true)); return; }
    const before = native.widgetCount?.() ?? -1; const res = native.pinWidget(kind, kindOf(kind).list ? { ...cfg } : {});
    if (res === false || res === 'unsupported' || res === 'error') { status.textContent = t('wCantPin'); setChildren(help, manualSteps(true)); return; }
    status.textContent = t('wAsked'); setChildren(help);
    const off = onNativeEvent((n) => { if ((n === 'widgets' || n === 'resume' || n === 'widgetPinned') && (native.widgetCount?.() ?? -1) > before) done(); });
    const done = () => { off(); clearTimeout(timer); status.textContent = t('wAdded'); setChildren(help); };
    const timer = setTimeout(() => { off(); if ((native.widgetCount?.() ?? -1) > before) { done(); return; } status.textContent = t('wNotYet'); setChildren(help, manualSteps(true)); }, 9000);
  });
  draw();
  return h('section', { class: 'wizard card', 'aria-label': t('wAddTitle') }, h('h2', {}, t('wAddTitle')), h('p', { class: 'hint-s' }, t('wAddLead')), kinds, pv, h('p', { class: 'hint-s center' }, t('wApprox')), info, look,
    h('div', { class: 'row-end' }, add), status, help, hint, manualSteps(false));
}

/** The Widgets screen. */
export function mountWidgets(root) {
  const render = () => {
    const state = getState();
    const list = native ? native.widgets().map((w, i) => ({ ...w, n: i + 1 })) : [{ id: 0, n: 1, theme: 'auto', size: 'comfortable', pinned: '', title: '', mode: 'tabs' }];
    const cards = list.map((w) => { const card = editor(state, { ...w, kind: w.kind ?? 'large' }, (_c, what) => { if (what === 'redraw' || what === 'designs') render(); });
      const d = h('details', { class: 'acc wmine', open: w.id === focusId ? true : null }, h('summary', {}, h('span', { class: 'acc-t' }, w.id ? `${t('widget')} ${w.n}` : t('wDemo')), h('span', { class: 'acc-v' }, t('wt.' + (w.theme ?? 'auto'))), h('span', { class: 'acc-c' }, icon('down'))), h('div', { class: 'acc-b' }, card));
      if (w.id === focusId) queueMicrotask(() => d.scrollIntoView?.()); return d; });
    const own = state.designs ?? [];
    const keep = root.querySelector('.wizard'); const wizard = keep ?? addPanel(state);
    setChildren(root, h('div', { class: 'screen widgets-screen' }, h('h2', { class: 'screen-title' }, t('wManager')), wizard,
      h('section', { class: 'mine', 'aria-label': t('wMine') }, h('h2', {}, t('wMine')), native ? h('p', { class: 'hint-s' }, t('wHint')) : null,
        ...(native && list.length === 0 ? [h('p', { class: 'hint' }, t('wNone'))] : []), ...cards),
      own.length ? h('section', {}, h('h3', {}, t('wDesigns')), ...own.map((d) => h('div', { class: 'row-line' }, h('span', {}, `${d.name} · ${t('wt.' + d.theme)}`), btn(t('remove'), 'btn ghost', () => { update((s) => removeDesign(s, d.id)); render(); })))) : null));
  };
  render(); focusId = -1;
  const off = native ? onNativeEvent((n) => { if (n === 'widgets' && root.isConnected) render(); }) : () => {};
  return off;
}
