// h(): the only DOM builder - text goes in as text nodes, never as HTML.
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (k === 'class') el.className = v; else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : String(v)); }
  for (const k of kids.flat()) if (k != null) el.append(k.nodeType ? k : document.createTextNode(String(k)));
  return el;
}
export function setChildren(el, ...kids) { el.textContent = ''; el.append(...kids.flat().filter((k) => k != null)); }
