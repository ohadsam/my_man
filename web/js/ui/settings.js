// Settings screen: one grouped list (same registry as global search) and the small sheets behind each row:
// look, language + region, backup / restore, updates, emergency contact, "not spoken for" reminder, about.
import { h, button as btn, openDialog, setChildren } from '../util.js';
import { t } from '../i18n.js';
import { icon } from '../icons.js';
import { native, onNativeEvent } from '../native.js';
import { getState, setState, update } from '../store.js';
import { setRegion, setEmergency, setQuietDays } from '../model.js';
import { QUIET_OPTIONS } from '../lastSeen.js';
import { motionOn, setMotion } from '../motion.js';
import { MODES, ACCENTS, TEXTS, getLook, setLook } from '../appLook.js';
import { LANG, setLang } from '../i18n.js';
import { getUpdate, onUpdate, checkNow, installNow } from '../updates.js';
import { relink } from '../relink.js';
import { soundOn, setSound, play } from '../sound.js';
import { SEASON_IDS, seasonPref, setSeasonPref } from '../seasons.js';
import { exportBackup, importBackup, mergeStates, MIN_PASSWORD } from '../backup.js';
import { DESTINATIONS, SECTIONS, visible } from '../destinations.js';
import { row } from './sheets.js';

const names = () => ({ family: t('g.family'), friends: t('g.friends'), work: t('g.work') });
const field = (label, input) => h('label', { class: 'field' }, h('span', {}, label), input);
const closeBtn = (close) => h('div', { class: 'row-end' }, btn(t('close'), 'btn ghost', close));

/** Look: day/night, text size, accent colour, season theme, sounds, animations. */
export function openLook() {
  return openDialog(t('d.look'), (close) => {
    const look = getLook();
    const group = (items, current, label, text, onPick, cls) => { const r = h('div', { class: cls, role: 'radiogroup', 'aria-label': label });
      for (const id of items) { const b = h('button', { type: 'button', class: cls === 'choices' ? 'choice' : '', role: 'radio', 'aria-checked': String(id === current), 'aria-label': text(id) }, cls === 'choices' ? h('span', {}, text(id)) : null);
        if (cls !== 'choices') { b.dataset.accent = id; b.style.background = 'var(--primary)'; }
        b.addEventListener('click', () => { onPick(id); for (const o of r.children) o.setAttribute('aria-checked', String(o === b)); }); r.append(b); } return r; };
    const season = h('select', {}, ...['auto', 'off', ...SEASON_IDS].map((id) => h('option', { value: id }, t('season.' + id)))); season.value = seasonPref(); season.addEventListener('change', () => { setSeasonPref(season.value); location.reload(); });
    const snd = h('input', { type: 'checkbox' }); snd.checked = soundOn(); snd.addEventListener('change', () => { setSound(snd.checked); if (snd.checked) play('happy'); });
    const mot = h('input', { type: 'checkbox' }); mot.checked = motionOn(); mot.addEventListener('change', () => { setMotion(mot.checked); location.reload(); });
    return h('div', { class: 'menu' }, h('h2', {}, t('d.look')),
      h('p', { class: 'lbl' }, t('lookMode')), group(MODES, look.mode, t('lookMode'), (m) => t('mode.' + m), (m) => setLook({ mode: m }), 'choices'),
      h('p', { class: 'lbl' }, t('lookText')), group(TEXTS, look.text, t('lookText'), (x) => t('text.' + x), (x) => setLook({ text: x }), 'choices'),
      h('p', { class: 'lbl' }, t('lookAccent')), group(ACCENTS, look.accent, t('lookAccent'), (a) => t('accent.' + a), (a) => setLook({ accent: a }), 'accent-grid'),
      field(t('seasonLabel'), season), h('label', { class: 'check-row' }, snd, h('span', {}, t('soundLabel'))),
      h('label', { class: 'check-row' }, mot, h('span', {}, t('animations'))), h('p', { class: 'hint-s' }, t('animationsHint')), closeBtn(close));
  });
}

/** Language and the country code used for WhatsApp numbers. */
export function openLanguage() {
  return openDialog(t('d.language'), (close) => {
    const sel = h('select', {}, h('option', { value: 'he' }, t('langHe')), h('option', { value: 'en' }, t('langEn'))); sel.value = LANG; sel.addEventListener('change', () => { setLang(sel.value); location.reload(); });
    const r = h('input', { type: 'text', inputmode: 'numeric', dir: 'ltr', maxlength: 4, autocomplete: 'off', value: getState().settings?.region ?? '972' });
    r.addEventListener('change', () => { update((s) => setRegion(s, r.value)); r.value = getState().settings.region; });
    return h('div', { class: 'menu' }, h('h2', {}, t('d.language')), field(t('language'), sel), field(t('region'), r), h('p', { class: 'hint-s' }, t('regionHint')), closeBtn(close));
  });
}

export function openEmergency() {
  return openDialog(t('d.emergency'), (close) => {
    const sel = h('select', {}, h('option', { value: '' }, t('emergencyNone')), ...getState().people.map((p) => h('option', { value: p.id }, p.name))); sel.value = getState().settings?.emergency ?? '';
    sel.addEventListener('change', () => update((st) => setEmergency(st, sel.value)));
    return h('div', { class: 'menu' }, h('h2', {}, t('d.emergency')), field(t('emergencyWho'), sel), h('p', { class: 'hint-s' }, t('emergencyHint')), closeBtn(close));
  });
}

export function openQuiet() {
  return openDialog(t('quietTitle'), (close) => {
    const sel = h('select', {}, ...QUIET_OPTIONS.map((n) => h('option', { value: String(n) }, n ? t('quietDaysN').replace('{n}', String(n)) : t('quietOff')))); sel.value = String(getState().settings?.quietDays ?? 0);
    sel.addEventListener('change', () => update((st) => setQuietDays(st, sel.value)));
    return h('div', { class: 'menu' }, h('h2', {}, t('quietTitle')), field(t('quietTitle'), sel), h('p', { class: 'hint-s' }, t('quietHint')), closeBtn(close));
  });
}

/** Encrypted backup: export (copy / share / file or Drive) and restore (merge or replace). */
export function openBackup() {
  return openDialog(t('backupTitle'), (close) => {
    const status = h('p', { class: 'status', role: 'status' });
    const say = (m, bad) => { status.textContent = m; status.className = bad ? 'status err' : 'status'; };
    const pw = h('input', { type: 'password', autocomplete: 'new-password', 'aria-label': t('password'), placeholder: t('password') });
    const out = h('textarea', { class: 'blob', readonly: true, rows: 4, 'aria-label': t('backupText'), dir: 'ltr' }); out.hidden = true;
    const row2 = h('div', { class: 'row-end' }); row2.hidden = true;
    row2.append(btn(t('copy'), 'btn', async () => { try { await navigator.clipboard.writeText(out.value); say(t('copied')); } catch { out.select(); say(''); } }));
    if (native) row2.append(btn(t('share'), 'btn', () => native.shareText(out.value)));
    const make = btn(t('makeBackup'), 'btn primary', async () => {
      if (pw.value.length < MIN_PASSWORD) { say(t('e.weak'), true); pw.focus(); return; }
      say(t('working')); try { out.value = await exportBackup(getState(), pw.value); out.hidden = false; row2.hidden = false; say(''); } catch { say(t('e.weak'), true); }
    });
    const inText = h('textarea', { class: 'blob', rows: 3, 'aria-label': t('pasteHere'), placeholder: t('pasteHere'), dir: 'ltr' });
    const inPw = h('input', { type: 'password', autocomplete: 'current-password', 'aria-label': t('password'), placeholder: t('password') });
    const mode = h('select', { 'aria-label': t('importTitle') }, h('option', { value: 'merge' }, t('importMerge')), h('option', { value: 'replace' }, t('importReplace')));
    if (native) row2.append(btn(t('saveFile'), 'btn', () => native.saveBackupFile(out.value)));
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
    return h('div', { class: 'menu' }, h('h2', {}, t('backupTitle')), h('p', { class: 'hint-s' }, t('backupHelp')), pw, make, out, row2,
      h('h3', {}, t('importTitle')), inText, pickFile, inPw, mode, restore, status, closeBtn(close));
  });
}

/** Version + update check (Android) or a plain about text (browser). */
export function openUpdates() {
  return openDialog(t('d.updates'), (close) => {
    const msg = h('p', { class: 'status', role: 'status' });
    const auto = h('input', { type: 'checkbox' }); auto.checked = native.autoCheck(); auto.addEventListener('change', () => native.setAutoCheck(auto.checked));
    const check = btn(t('checkNow'), 'btn', checkNow); const install = btn(t('installUpdate'), 'btn primary', installNow); install.hidden = true;
    const draw = (u) => {
      const key = u.state === 'error' ? (u.reason === 'sha' ? 'u.sha' : 'u.error') : 'u.' + u.state;
      msg.textContent = u.state === 'idle' ? '' : t(key).replace('{v}', u.version ?? '').replace('{p}', String(u.pct ?? 0));
      install.hidden = !['available', 'permission'].includes(u.state); check.disabled = ['checking', 'downloading', 'installing'].includes(u.state);
    };
    draw(getUpdate()); const off = onUpdate(draw); queueMicrotask(() => document.querySelector('dialog[open]')?.addEventListener('close', off));
    return h('div', { class: 'menu' }, h('h2', {}, t('d.updates')), h('p', { class: 'hint-s' }, `${t('curVersion')}: ${native.appVersion()}. ${t('updateNote')}`),
      h('label', { class: 'check-row' }, auto, h('span', {}, t('autoCheck'))), check, install, msg, closeBtn(close));
  });
}

export function openAbout() {
  return openDialog(t('d.about'), (close) => h('div', { class: 'menu' }, h('h2', {}, t('appName')), h('p', {}, t('tagline')),
    h('p', { class: 'hint-s' }, `${t('version')}: ${native ? native.appVersion() : 'web'}`), h('p', { class: 'hint-s' }, t('aboutPrivacy')), closeBtn(close)));
}

/** The Settings screen. `open(id)` opens a destination (see ui/go.js). */
export function mountSettings(root, nav) {
  const groups = SECTIONS.filter((s) => s !== 'home').map((s) => ({ s, items: visible(!!native).filter((d) => d.section === s) })).filter((g) => g.items.length);
  const find = h('button', { type: 'button', class: 'find-fake' }, icon('search'), h('span', {}, t('searchAll')));
  find.addEventListener('click', nav.search);
  setChildren(root, h('div', { class: 'screen settings-screen' }, h('h2', { class: 'screen-title' }, t('settings')), find,
    ...groups.map((g) => h('section', { class: 'set-group', 'aria-label': t('sec.' + g.s) }, h('h3', { class: 'set-title' }, t('sec.' + g.s)),
      h('div', { class: 'rows card-rows' }, g.items.map((d) => row({ ic: d.icon, title: t(d.title), sub: t(d.sub), chevron: true, onClick: () => nav.open(d.id) })))))));
  return () => {};
}
