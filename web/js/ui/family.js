// Family & sharing screen: send the app to a relative, share/import a widget design, prepare/import a setup file for a relative.
import { h, button as btn, openDialog } from '../util.js';
import { t } from '../i18n.js';
import { native } from '../native.js';
import { getState, setState } from '../store.js';
import { addDesign } from '../model.js';
import { inviteMessage, designMessage, decodeDesign, setupState } from '../family.js';
import { exportBackup, importBackup, mergeStates, MIN_PASSWORD } from '../backup.js';
import { play } from '../sound.js';
import { relink } from '../relink.js';

const names = () => ({ family: t('g.family'), friends: t('g.friends'), work: t('g.work') });
/** Share sheet on Android, Web Share elsewhere, else copy. Resolves to a short status message. */
export async function shareOut(text) {
  if (native?.shareText(text)) return '';
  if (navigator.share) { try { await navigator.share({ text }); return ''; } catch { /* cancelled: fall through to copy */ } }
  try { await navigator.clipboard.writeText(text); return t('copied'); } catch { return t('copyFail'); }
}
const section = (title, ...kids) => h('section', { class: 'fam' }, h('h3', {}, title), ...kids);

export function openFamily() {
  return openDialog(t('familyTitle'), (close) => {
    const status = h('p', { class: 'status', role: 'status' }); const say = (m, bad) => { status.textContent = m; status.className = bad ? 'status err' : 'status'; };
    const invite = section(t('inviteTitle'), h('p', { class: 'hint-s' }, t('inviteHelp')), btn(t('shareBtn'), 'btn primary', async () => say(await shareOut(inviteMessage(t)))));
    const designs = getState().designs ?? [];
    const pick = h('select', { 'aria-label': t('designPick') }, ...designs.map((d) => h('option', { value: d.id }, d.name)));
    const shareD = btn(t('shareBtn'), 'btn', async () => { const d = designs.find((x) => x.id === pick.value); if (d) say(await shareOut(designMessage(d, t))); });
    const inD = h('textarea', { class: 'blob', rows: 2, dir: 'ltr', 'aria-label': t('designPaste'), placeholder: t('designPaste') });
    const addD = btn(t('designAdd'), 'btn', () => {
      const s = getState(); const d = decodeDesign(inD.value, s.groups.map((g) => g.id));
      if (!d) { say(t('designBad'), true); return; }
      const next = addDesign(s, d); if (next === s) { say(t('designFull'), true); return; }
      setState(next); inD.value = ''; play('done'); say(t('designAdded'));
    });
    const design = section(t('designTitle'), designs.length ? h('div', { class: 'row-end' }, pick, shareD) : h('p', { class: 'hint-s' }, t('designNone')), h('p', { class: 'lbl' }, t('designGot')), inD, addD);
    const cPeople = h('input', { type: 'checkbox' }), cDes = h('input', { type: 'checkbox' }); cPeople.checked = true; cDes.checked = true;
    const pw = h('input', { type: 'password', autocomplete: 'new-password', 'aria-label': t('password'), placeholder: t('password') });
    const make = btn(t('setupMake'), 'btn primary', async () => {
      if (pw.value.length < MIN_PASSWORD) { say(t('e.weak'), true); pw.focus(); return; }
      say(t('working')); try { const code = await exportBackup(setupState(getState(), { people: cPeople.checked, designs: cDes.checked }), pw.value); say(await shareOut(`${t('setupMsg')}\n${code}`)); } catch { say(t('e.weak'), true); }
    });
    const setup = section(t('setupTitle'), h('p', { class: 'hint-s' }, t('setupHelp')),
      h('label', { class: 'check-row' }, cPeople, h('span', {}, t('setupPeople'))), h('label', { class: 'check-row' }, cDes, h('span', {}, t('setupDesigns'))), pw, make);
    const inS = h('textarea', { class: 'blob', rows: 3, dir: 'ltr', 'aria-label': t('pasteHere'), placeholder: t('pasteHere') });
    const inPw = h('input', { type: 'password', autocomplete: 'current-password', 'aria-label': t('password'), placeholder: t('password') });
    const take = btn(t('doImport'), 'btn', async () => {
      const m = inS.value.match(/MYMAN1:[A-Za-z0-9+/=]+/); if (!m) { say(t('e.format'), true); return; }
      say(t('working'));
      try { const inc = await importBackup(m[0], inPw.value, names()); setState(relink(mergeStates(getState(), inc))); play('done'); say(t('imported').replace('{n}', String(inc.people.length))); inS.value = ''; inPw.value = ''; }
      catch (e) { say(e.message === 'password' ? t('e.password') : t('e.format'), true); }
    });
    const got = section(t('setupGot'), inS, inPw, take);
    return h('div', { class: 'menu' }, h('h2', {}, t('familyTitle')), invite, design, setup, got, status, h('div', { class: 'row-end' }, btn(t('close'), 'btn', close)));
  });
}
