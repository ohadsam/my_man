// Entry point: the shell (app bar + bottom navigation + one screen at a time), hash routing, and start-up hooks.
import { t, LANG } from './i18n.js';
import { initStore } from './store.js';
import { native, onNativeEvent } from './native.js';
import './appLook.js';
import { installTapSound } from './sound.js';
import { icon } from './icons.js';
import { h, setChildren } from './util.js';
import { mountPeople } from './ui/people.js';
import { mountWidgets, focusWidget } from './ui/widgets.js';
import { mountSettings } from './ui/settings.js';
import { openSearch } from './ui/search.js';
import { openDestination } from './ui/go.js';
import { activeSeason, SEASONS } from './seasons.js';

installTapSound();
document.documentElement.lang = LANG;
document.documentElement.dir = LANG === 'he' ? 'rtl' : 'ltr';
document.title = t('appName');
initStore({ family: t('g.family'), friends: t('g.friends'), work: t('g.work') });

const ROUTES = [{ id: 'people', ic: 'users', label: 'navPeople', mount: mountPeople }, { id: 'widgets', ic: 'widgets', label: 'navWidgets', mount: mountWidgets }, { id: 'settings', ic: 'sliders', label: 'navSettings', mount: mountSettings }];
const routeOf = () => { const r = location.hash.replace(/^#\/?/, ''); return ROUTES.some((x) => x.id === r) ? r : 'people'; };
const nav = { go: (r) => { if (routeOf() === r && location.hash === '#/' + r) paint(); else location.hash = '#/' + r; }, search: () => openSearch(nav), open: (id) => openDestination(id, nav) };

const season = activeSeason(); if (season) document.documentElement.dataset.season = season;
const screen = h('main', { id: 'screen', class: 'screen-host', tabindex: '-1' });
const bar = h('nav', { class: 'bottomnav', 'aria-label': t('navMain') }, ROUTES.map((r) => { const b = h('button', { type: 'button', class: 'nav-item', 'data-route': r.id }, icon(r.ic), h('span', {}, t(r.label))); b.addEventListener('click', () => nav.go(r.id)); return b; }));
const searchBtn = h('button', { type: 'button', class: 'icon-btn appbar-btn', 'aria-label': t('searchAll'), title: t('searchAll') }, icon('search')); searchBtn.addEventListener('click', nav.search);
const drive = native ? h('button', { type: 'button', class: 'icon-btn appbar-btn', 'aria-label': t('driveMode'), title: t('driveMode') }, icon('car')) : null; drive?.addEventListener('click', () => native.openDriving());
const header = h('header', { class: 'appbar' }, h('div', { class: 'brand' }, h('span', { class: 'logo', 'aria-hidden': 'true' }, icon('users')), h('h1', {}, t('appName'), season ? h('span', { class: 'season', 'aria-hidden': 'true' }, SEASONS[season].emoji) : null)), h('div', { class: 'appbar-acts' }, searchBtn, drive));
setChildren(document.getElementById('app'), h('div', { class: 'shell' }, header, screen, bar));

let dispose = null;
function paint() {
  dispose?.(); const id = routeOf(); const r = ROUTES.find((x) => x.id === id);
  for (const b of bar.children) { if (b.dataset.route === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
  screen.replaceChildren(); dispose = r.mount(screen, nav); screen.dataset.route = id; window.scrollTo(0, 0);
}
window.addEventListener('hashchange', paint);
paint();
// Android opens the app on the Widgets screen when a widget is added or reconfigured, or from the launcher shortcut (long-press the app icon).
const pending = native ? native.pendingWidget() : -1;
if (pending >= 0) { focusWidget(pending); nav.go('widgets'); }
const launch = native?.launchRoute?.() ?? ''; if (ROUTES.some((x) => x.id === launch)) nav.go(launch); else if (launch === 'add') nav.open('addPerson');
if (native) onNativeEvent((name, value) => {
  if (name !== 'route') return; const w = native.pendingWidget(); if (w >= 0) focusWidget(w);
  if (ROUTES.some((x) => x.id === value)) nav.go(value); else if (value === 'add') nav.open('addPerson');
});
/** Android back button: close the top sheet, else leave the current screen for People; false = let the phone go back / close the app. */
globalThis.__myManBack = () => {
  const open = [...document.querySelectorAll('dialog[open]')].pop(); if (open) { open.close(); return true; }
  if (routeOf() !== 'people') { nav.go('people'); return true; } return false;
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
