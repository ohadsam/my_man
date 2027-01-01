// Offline shell. VERSION is bumped by scripts/bump-version.mjs; same-origin only.
const VERSION = '0.20.0';
const CACHE = 'myman-' + VERSION;
const SHELL = ['index.html', 'theme-boot.js', 'manifest.webmanifest', 'css/app.css', 'js/app.js', 'js/util.js', 'js/i18n.js', 'js/appVersion.js', 'js/model.js', 'js/lastSeen.js', 'js/timeAction.js', 'js/store.js', 'js/icons.js', 'js/avatarList.js', 'js/ui/avatar.js', 'js/ui/dialogs.js', 'js/ui/people.js', 'js/ui/sheets.js', 'js/ui/drag.js', 'js/ui/go.js', 'js/ui/search.js', 'js/widgetPreview.js', 'js/viewPrefs.js', 'js/destinations.js', 'js/i18nNav.js', 'js/ui/contacts.js', 'js/ui/settings.js', 'js/backup.js', 'js/updates.js', 'js/motion.js', 'js/artList.js', 'js/ui/gallery.js', 'js/ui/widgets.js', 'js/ui/indicators.js', 'js/ui/cars.js', 'js/cars.js', 'js/appLook.js', 'js/birthday.js', 'js/ui/privacy.js', 'js/ui/welcome.js', 'js/sound.js', 'js/seasons.js', 'js/mood.js', 'js/family.js', 'js/relink.js', 'js/ui/family.js', 'js/permCheck.js', 'js/ui/permissions.js', 'js/indicators.js', 'js/widgetThemes.js', 'js/native.js', 'js/actions.js', 'version.json'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (u.origin !== location.origin || e.request.method !== 'GET') return;
  if (u.pathname.endsWith('version.json')) { e.respondWith(fetch(e.request).catch(() => caches.match(e.request))); return; }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((res) => { if (res.ok && u.pathname.includes('/art/')) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return res; })));
});
