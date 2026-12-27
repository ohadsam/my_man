// First-run welcome: three short steps, shown once while the list is still empty. Nothing is sent anywhere; a flag in localStorage remembers it was seen.
import { h, button as btn, openDialog } from '../util.js';
import { t } from '../i18n.js';
import { native } from '../native.js';
import { getState } from '../store.js';

const KEY = 'myman.welcome';
const seen = () => { try { return globalThis.localStorage?.getItem(KEY) === '1'; } catch { return true; } };
export function maybeWelcome() {
  if (seen() || getState().people.length > 0) return null;
  return openDialog(t('welcomeTitle'), (close) => {
    const done = () => { try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ } close(); };
    const steps = [t('welcome1'), t('welcome2'), native ? t('welcome3') : t('welcome3web')];
    return h('div', { class: 'menu' }, h('h2', {}, t('welcomeTitle')), h('ol', { class: 'steps' }, steps.map((x) => h('li', {}, x))), h('div', { class: 'row-end' }, btn(t('welcomeGo'), 'btn primary', done)));
  });
}
