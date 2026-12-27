// Before first paint: day/night mode and accent (same rules as js/appLook.js, kept tiny and classic-script so the page never flashes).
(function () {
  var l = {}; try { l = JSON.parse(localStorage.getItem('myman.look') || '{}') || {}; } catch (e) { l = {}; }
  var dark = l.mode === 'dark' || (l.mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'; document.documentElement.dataset.accent = l.accent || 'coral'; document.documentElement.dataset.text = l.text || 'normal';
})();
