// Inline UI icons (from the ChatGPT kit, design/myMan-kit/07-icons) built with createElementNS - no HTML parsing.
const NS = 'http://www.w3.org/2000/svg';
const D = {
  burger: 'M4 7h16M4 12h16M4 17h16', drag: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', plus: 'M12 5v14M5 12h14', close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 13l4 4L19 7', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', edit: 'M4 20h4L19 9l-4-4L4 16v4z', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  car: 'M4 16v-5l2-5h12l2 5v5M3 16h18M7 16v3M17 16v3M7 12h.01M17 12h.01',
  folder: 'M3 7h6l2 2h10v10H3z', sliders: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',
};
export function icon(name, cls = 'ic') {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true');
  for (const attr of ['fill:none', 'stroke:currentColor', 'stroke-width:3', 'stroke-linecap:round', 'stroke-linejoin:round']) { const [k, v] = attr.split(':'); s.setAttribute(k, v); }
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', D[name]); s.append(p); return s;
}
