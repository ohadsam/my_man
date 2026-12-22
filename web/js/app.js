// Entry point: renders the (skeleton) home screen and registers the service worker.
import { h, setChildren } from './util.js';
import { t, LANG } from './i18n.js';
import { APP_VERSION } from './appVersion.js';
document.documentElement.lang = LANG;
document.documentElement.dir = LANG === 'he' ? 'rtl' : 'ltr';
setChildren(document.getElementById('app'), h('main', { class: 'home' },
  h('h1', {}, t('appName')), h('p', {}, t('tagline')), h('p', { class: 'soon' }, t('soon')),
  h('p', { class: 'ver' }, `${t('version')} ${APP_VERSION}`)));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
