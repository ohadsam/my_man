// h(): the only DOM builder - text goes in as text nodes, never as HTML.
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (k === 'class') el.className = v; else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : String(v)); }
  for (const k of kids.flat()) if (k != null) el.append(k.nodeType ? k : document.createTextNode(String(k)));
  return el;
}
export function setChildren(el, ...kids) { el.textContent = ''; el.append(...kids.flat().filter((k) => k != null)); }
/** Opens a modal <dialog> built by build(close); resolves when closed. Esc / backdrop click closes it. Restores focus. */
export function openDialog(label, build) {
  const prev = document.activeElement; const d = h('dialog', { class: 'sheet', 'aria-label': label });
  const close = () => { d.close(); };
  d.append(build(close));
  d.addEventListener('close', () => { d.remove(); prev?.focus?.(); });
  d.addEventListener('click', (e) => { if (e.target === d) close(); });
  document.body.append(d); d.showModal(); return d;
}

/** A text button: `cls` is the class list (e.g. 'btn primary'). One helper for every dialog. */
export function button(label, cls, onClick) { const b = h('button', { type: 'button', class: cls }, label); b.addEventListener('click', onClick); return b; }
