// "What MyMan keeps" screen: plain-language list of what is stored on this phone, what never happens, and a two-tap "delete everything".
import { h, button as btn, openDialog } from '../util.js';
import { t } from '../i18n.js';
import { native } from '../native.js';
import { getState, setState } from '../store.js';
import { emptyState } from '../model.js';

const names = () => ({ family: t('g.family'), friends: t('g.friends'), work: t('g.work') });
export function openPrivacy() {
  return openDialog(t('privacyTitle'), (close) => {
    const s = getState(); const status = h('p', { class: 'status', role: 'status' });
    const li = (text) => h('li', {}, text);
    let armed = false;
    const wipe = btn(t('wipeAll'), 'btn danger', () => {
      if (!armed) { armed = true; wipe.textContent = t('wipeSure'); return; }
      try { for (const k of Object.keys(localStorage)) if (k.startsWith('myman.') && k !== 'myman.lang') localStorage.removeItem(k); } catch { /* blocked */ }
      native?.clearIndicators(); setState(emptyState(names())); status.textContent = t('wiped'); armed = false; wipe.textContent = t('wipeAll');
    });
    return h('div', { class: 'menu' }, h('h2', {}, t('privacyTitle')),
      h('h3', {}, t('privacyKept')), h('ul', { class: 'plain' },
        li(`${t('privacyCounts')}: ${s.people.length} / ${s.groups.length} / ${(s.designs ?? []).length} / ${(s.cars ?? []).length}`), li(native ? t('privacyWhereApp') : t('privacyWhereWeb')), li(t('privacyPrefs'))),
      h('h3', {}, t('privacyNever')), h('ul', { class: 'plain' }, li(t('privacyNo1')), li(t('privacyNo2')), li(t('privacyNo3'))),
      h('div', { class: 'row-end' }, wipe, btn(t('close'), 'btn', close)), status);
  });
}
