// Settings: encrypted backup / transfer (export, copy, share, restore with merge or replace).
import { h, button as btn, openDialog } from '../util.js';
import { t } from '../i18n.js';
import { native, onNativeEvent } from '../native.js';
import { getState, setState, update } from '../store.js';
import { setRegion, setEmergency, setQuietDays } from '../model.js';
import { QUIET_OPTIONS } from '../lastSeen.js';
import { motionOn, setMotion } from '../motion.js';
import { openGallery } from './gallery.js';
import { openWidgetManager } from './widgets.js';
import { openIndicators } from './indicators.js';
import { openPermissions } from './permissions.js';
import { openCars } from './cars.js';
import { MODES, ACCENTS, getLook, setLook } from '../appLook.js';
import { LANG, setLang } from '../i18n.js';
import { getUpdate, onUpdate, checkNow, installNow } from '../updates.js';
import { relink } from '../relink.js';
import { openFamily } from './family.js';
import { openPrivacy } from './privacy.js';
import { TEXTS } from '../appLook.js';
import { soundOn, setSound, play } from '../sound.js';
import { SEASON_IDS, seasonPref, setSeasonPref } from '../seasons.js';
import { exportBackup, importBackup, mergeStates, MIN_PASSWORD } from '../backup.js';

const names = () => ({ family: t('g.family'), friends: t('g.friends'), work: t('g.work') });
const field = (label, input) => h('label', { class: 'field' }, h('span', {}, label), input);

export function settingsDialog() {
  return openDialog(t('settings'), (close) => {
    const status = h('p', { class: 'status', role: 'status' });
    const say = (m, bad) => { status.textContent = m; status.className = bad ? 'status err' : 'status'; };
    // export
    const pw = h('input', { type: 'password', autocomplete: 'new-password', 'aria-label': t('password'), placeholder: t('password') });
    const out = h('textarea', { class: 'blob', readonly: true, rows: 4, 'aria-label': t('backupText'), dir: 'ltr' }); out.hidden = true;
    const row = h('div', { class: 'row-end' }); row.hidden = true;
    row.append(btn(t('copy'), 'btn', async () => { try { await navigator.clipboard.writeText(out.value); say(t('copied')); } catch { out.select(); say(''); } }));
    if (native) row.append(btn(t('share'), 'btn', () => native.shareText(out.value)));
    const make = btn(t('makeBackup'), 'btn primary', async () => {
      if (pw.value.length < MIN_PASSWORD) { say(t('e.weak'), true); pw.focus(); return; }
      say(t('working')); try { out.value = await exportBackup(getState(), pw.value); out.hidden = false; row.hidden = false; say(''); } catch { say(t('e.weak'), true); }
    });
    // import
    const inText = h('textarea', { class: 'blob', rows: 3, 'aria-label': t('pasteHere'), placeholder: t('pasteHere'), dir: 'ltr' });
    const inPw = h('input', { type: 'password', autocomplete: 'current-password', 'aria-label': t('password'), placeholder: t('password') });
    const mode = h('select', { 'aria-label': t('importTitle') }, h('option', { value: 'merge' }, t('importMerge')), h('option', { value: 'replace' }, t('importReplace')));
    // backup to a file / Google Drive through the phone's own file picker (Android)
    if (native) row.append(btn(t('saveFile'), 'btn', () => native.saveBackupFile(out.value)));
    const pickFile = native ? btn(t('openFile'), 'btn', () => native.pickBackupFile()) : null;
    const off = native ? onNativeEvent((n, v) => { if (n === 'backupFile') { if (v) { inText.value = v; say(t('fileLoaded')); } else say(t('e.format'), true); } if (n === 'backupSaved') say(v ? t('fileSaved') : t('fileFailed'), !v); }) : null;
    queueMicrotask(() => document.querySelector('dialog[open]')?.addEventListener('close', () => off?.()));
    const restore = btn(t('doImport'), 'btn primary', async () => {
      say(t('working'));
      try {
        const inc = await importBackup(inText.value, inPw.value, names());
        const next = relink(mode.value === 'replace' ? inc : mergeStates(getState(), inc));
        setState(next); say(t('imported').replace('{n}', String(inc.people.length))); inText.value = ''; inPw.value = '';
      } catch (e) { say(t('e.' + (e.message === 'password' ? 'password' : 'format')), true); }
    });
    // updates (Android only)
    let updates = null;
    if (native) {
      const msg = h('p', { class: 'status', role: 'status' });
      const auto = h('input', { type: 'checkbox' }); auto.checked = native.autoCheck(); auto.addEventListener('change', () => native.setAutoCheck(auto.checked));
      const check = btn(t('checkNow'), 'btn', checkNow); const install = btn(t('installUpdate'), 'btn primary', installNow); install.hidden = true;
      const draw = (u) => {
        const key = u.state === 'error' ? (u.reason === 'sha' ? 'u.sha' : 'u.error') : 'u.' + u.state;
        msg.textContent = u.state === 'idle' ? '' : t(key).replace('{v}', u.version ?? '').replace('{p}', String(u.pct ?? 0));
        install.hidden = !['available', 'permission'].includes(u.state); check.disabled = ['checking', 'downloading', 'installing'].includes(u.state);
      };
      draw(getUpdate()); const off = onUpdate(draw); queueMicrotask(() => document.querySelector('dialog[open]')?.addEventListener('close', off));
      updates = [h('h3', {}, t('updates')), h('p', { class: 'hint-s' }, `${t('curVersion')}: ${native.appVersion()}. ${t('updateNote')}`),
        h('label', { class: 'check-row' }, auto, h('span', {}, t('autoCheck'))), check, install, msg];
    }
    const look = getLook();
    const group = (items, current, label, text, onPick, cls) => { const row = h('div', { class: cls, role: 'radiogroup', 'aria-label': label });
      for (const id of items) { const b = h('button', { type: 'button', class: cls === 'choices' ? 'choice' : '', role: 'radio', 'aria-checked': String(id === current), 'aria-label': text(id) }, cls === 'choices' ? h('span', {}, text(id)) : null);
        if (cls !== 'choices') b.dataset.accent = id, b.style.background = 'var(--primary)';
        b.addEventListener('click', () => { onPick(id); for (const o of row.children) o.setAttribute('aria-checked', String(o === b)); }); row.append(b); } return row; };
    const appearance = h('div', {}, h('h3', {}, t('lookTitle')),
      group(MODES, look.mode, t('lookMode'), (m) => t('mode.' + m), (m) => setLook({ mode: m }), 'choices'),
      h('p', { class: 'lbl' }, t('lookText')), group(TEXTS, look.text, t('lookText'), (x) => t('text.' + x), (x) => setLook({ text: x }), 'choices'),
      h('p', { class: 'lbl' }, t('lookAccent')), group(ACCENTS, look.accent, t('lookAccent'), (a) => t('accent.' + a), (a) => setLook({ accent: a }), 'accent-grid'),
      (() => { const sel = h('select', {}, ...['auto', 'off', ...SEASON_IDS].map((id) => h('option', { value: id }, t('season.' + id)))); sel.value = seasonPref(); sel.addEventListener('change', () => { setSeasonPref(sel.value); location.reload(); }); return h('label', { class: 'field' }, h('span', {}, t('seasonLabel')), sel); })(),
      (() => { const c = h('input', { type: 'checkbox' }); c.checked = soundOn(); c.addEventListener('change', () => { setSound(c.checked); if (c.checked) play('happy'); }); return h('label', { class: 'check-row' }, c, h('span', {}, t('soundLabel'))); })());
    return h('div', { class: 'menu' }, h('h2', {}, t('settings')), appearance,
      h('label', { class: 'field' }, t('language'), (() => { const sel = h('select', {}, h('option', { value: 'he' }, t('langHe')), h('option', { value: 'en' }, t('langEn'))); sel.value = LANG; sel.addEventListener('change', () => { setLang(sel.value); location.reload(); }); return sel; })()),
      h('label', { class: 'check-row' }, (() => { const c = h('input', { type: 'checkbox' }); c.checked = motionOn(); c.addEventListener('change', () => { setMotion(c.checked); location.reload(); }); return c; })(), h('span', {}, t('animations'))),
      h('p', { class: 'hint-s' }, t('animationsHint')), btn(t('gallery'), 'btn', () => openGallery()), btn(t('wManager'), 'btn', () => openWidgetManager()), (native ? btn(t('carsTitle'), 'btn', () => openCars()) : null), btn(t('familyTitle'), 'btn', () => openFamily()), btn(t('privacyTitle'), 'btn', () => openPrivacy()), btn(t('indTitle'), 'btn', () => openIndicators()), btn(t('permissions'), 'btn', () => openPermissions()),
      (() => { const sel = h('select', {}, h('option', { value: '' }, t('emergencyNone')), ...getState().people.map((p) => h('option', { value: p.id }, p.name))); sel.value = getState().settings?.emergency ?? ''; sel.addEventListener('change', () => update((st) => setEmergency(st, sel.value)));
        return h('div', {}, h('label', { class: 'field' }, h('span', {}, t('emergencyWho')), sel), h('p', { class: 'hint-s' }, t('emergencyHint'))); })(),
      native ? (() => { const sel = h('select', {}, ...QUIET_OPTIONS.map((n) => h('option', { value: String(n) }, n ? t('quietDaysN').replace('{n}', String(n)) : t('quietOff')))); sel.value = String(getState().settings?.quietDays ?? 0); sel.addEventListener('change', () => update((st) => setQuietDays(st, sel.value)));
        return h('div', {}, h('label', { class: 'field' }, h('span', {}, t('quietTitle')), sel), h('p', { class: 'hint-s' }, t('quietHint'))); })() : null,
      h('label', { class: 'field' }, h('span', {}, t('region')), (() => { const r = h('input', { type: 'text', inputmode: 'numeric', dir: 'ltr', maxlength: 4, autocomplete: 'off', value: getState().settings?.region ?? '972' });
        r.addEventListener('change', () => { update((s) => setRegion(s, r.value)); r.value = getState().settings.region; }); return r; })()), h('p', { class: 'hint-s' }, t('regionHint')),
      updates,
      h('h3', {}, t('backupTitle')), h('p', { class: 'hint-s' }, t('backupHelp')), pw, make, out, row,
      h('h3', {}, t('importTitle')), inText, pickFile, inPw, mode, restore, status,
      h('div', { class: 'row-end' }, btn(t('close'), 'btn ghost', close)));
  });
}
