// Entry point: loads the store, renders the home screen, registers the service worker.
import { t, LANG } from './i18n.js';
import { initStore } from './store.js';
import { renderHome } from './ui/home.js';
import { native } from './native.js';
import './appLook.js';
import { installTapSound } from './sound.js';
installTapSound();
document.documentElement.lang = LANG;
document.documentElement.dir = LANG === 'he' ? 'rtl' : 'ltr';
document.title = t('appName');
initStore({ family: t('g.family'), friends: t('g.friends'), work: t('g.work') });
renderHome(document.getElementById('app'));
// Android opens the app on the widget manager when a widget is added or reconfigured.
if (native && native.pendingWidget() >= 0) import('./ui/widgets.js').then((m) => m.openWidgetManager(0));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
