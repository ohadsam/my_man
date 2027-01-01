// Pointer drag for people rows: over a row = reorder before/after it; over a group target (tab, section header, column) = move to that group (end).
// Works in every view because targets are marked data-drop-group. Scrolls the page when the finger is near an edge.
import { peopleIn, movePerson } from '../model.js';

export function startDrag(e, { person, li, root, getState, update, manual }) {
  if (e.button > 0) return; e.preventDefault();
  const handle = e.currentTarget; handle.setPointerCapture(e.pointerId); li.classList.add('dragging'); document.body.classList.add('is-dragging');
  let drop = null; let x = e.clientX; let y = e.clientY;
  const clear = () => root.querySelectorAll('.drop-before,.drop-after,.drop-target').forEach((n) => n.classList.remove('drop-before', 'drop-after', 'drop-target'));
  const probe = () => {
    clear(); drop = null; const at = document.elementFromPoint(x, y); if (!at) return;
    const row = at.closest('.person'); const grp = at.closest('[data-drop-group]');
    if (row && row !== li) {
      const s = getState(); const target = s.people.find((q) => q.id === row.dataset.id); if (!target) return;
      const rect = row.getBoundingClientRect(); const after = y > rect.top + rect.height / 2; row.classList.add(after ? 'drop-after' : 'drop-before');
      if (!manual) { drop = { group: target.group, index: null }; grp?.classList.add('drop-target'); row.classList.remove('drop-before', 'drop-after'); return; }   // sorted view: only the group matters
      const siblings = peopleIn(s, target.group).filter((q) => q.id !== person.id); const idx = siblings.findIndex((q) => q.id === target.id);
      drop = { group: target.group, index: after ? idx + 1 : idx }; return;
    }
    if (grp) { grp.classList.add('drop-target'); drop = { group: grp.dataset.dropGroup, index: null }; }
  };
  const tick = setInterval(() => { if (y < 90) window.scrollBy(0, -14); else if (y > innerHeight - 140) window.scrollBy(0, 14); probe(); }, 40);
  const move = (ev) => { x = ev.clientX; y = ev.clientY; probe(); };
  const end = (ev) => {
    clearInterval(tick); handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', end); handle.removeEventListener('pointercancel', end);
    clear(); li.classList.remove('dragging'); document.body.classList.remove('is-dragging');
    if (ev.type === 'pointerup' && drop) update((s) => movePerson(s, person.id, drop.group, drop.index ?? undefined));
  };
  handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
}
