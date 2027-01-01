// Inline UI icons (from the ChatGPT kit, design/myMan-kit/07-icons) built with createElementNS - no HTML parsing.
const NS = 'http://www.w3.org/2000/svg';
const D = {
  burger: 'M4 7h16M4 12h16M4 17h16', drag: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', plus: 'M12 5v14M5 12h14', close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 13l4 4L19 7', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', edit: 'M4 20h4L19 9l-4-4L4 16v4z', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  car: 'M4 16v-5l2-5h12l2 5v5M3 16h18M7 16v3M17 16v3M7 12h.01M17 12h.01',
  folder: 'M3 7h6l2 2h10v10H3z', sliders: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', users: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 3-5 6-5s6 2 6 5M16 5.5a3 3 0 0 1 0 5.5M18 14c2 .5 3 2.5 3 5',
  widgets: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', more: 'M5 12h.01M12 12h.01M19 12h.01', phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  chat: 'M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20z', sms: 'M4 5h16v11H9l-5 4z', mail: 'M4 6h16v12H4zM4 7l8 6 8-6', video: 'M3 7h12v10H3zM15 11l6-3v8l-6-3',
  left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', back: 'M15 6l-6 6 6 6', sort: 'M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3', columns: 'M4 5h7v14H4zM13 5h7v14h-7z',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', layers: 'M4 5h16v5H4zM4 14h16v5H4z', info: 'M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  download: 'M12 4v10M8 10l4 4 4-4M5 20h14', sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z', home: 'M4 11l8-7 8 7M6 10v10h12V10', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  screen: 'M7 3h10v18H7zM11 18h2', palette: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.5-2.5H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z', cloud: 'M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.7-1A4.5 4.5 0 0 1 17 18z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6', expand: 'M6 9l6-6 6 6M6 15l6 6 6-6', collapse: 'M6 4l6 6 6-6M6 20l6-6 6 6', heart: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
  filter: 'M4 5h16l-6 8v6l-4-2v-4z', compact: 'M4 6h16M4 10h16M4 14h16M4 18h16',
};
const THICK = new Set(['more', 'drag']);
export function icon(name, cls = 'ic') {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true');
  for (const attr of ['fill:none', 'stroke:currentColor', 'stroke-width:' + (THICK.has(name) ? 3.2 : 1.9), 'stroke-linecap:round', 'stroke-linejoin:round']) { const [k, v] = attr.split(':'); s.setAttribute(k, v); }
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', D[name]); s.append(p); return s;
}
