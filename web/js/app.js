// Entry point: loads the store, renders the home screen, registers the service worker.
import { t, LANG } from './i18n.js';
import { initStore } from './store.js';
import { renderHome } from './ui/home.js';
document.documentElement.lang = LANG;
document.documentElement.dir = LANG === 'he' ? 'rtl' : 'ltr';
document.title = t('appName');
initStore({ family: t('g.family'), friends: t('g.friends'), work: t('g.work') });
renderHome(document.getElementById('app'));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
