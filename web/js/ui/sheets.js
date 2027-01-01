// Bottom sheets made of big rows (icon + title + subtitle): one look for every menu, so choices read the same everywhere.
import { h, openDialog, setChildren } from '../util.js';
import { t } from '../i18n.js';
import { icon } from '../icons.js';

/** One tappable row. `checked` (true/false) makes it a radio-like row with a tick; `chevron` shows that it opens something. */
export function row({ ic, title, sub, onClick, checked, danger, chevron, role, cls = '' }) {
  const b = h('button', { type: 'button', class: `row-btn${danger ? ' danger' : ''}${cls ? ' ' + cls : ''}`, role: role ?? (checked === undefined ? null : 'radio'), 'aria-checked': checked === undefined ? null : String(checked) },
    ic ? h('span', { class: 'row-ic' }, icon(ic)) : null, h('span', { class: 'row-tx' }, h('span', { class: 'row-title' }, title), sub ? h('span', { class: 'row-sub' }, sub) : null),
    checked !== undefined ? h('span', { class: 'row-tick' }, checked ? icon('check') : null) : chevron ? h('span', { class: 'row-go flip-rtl' }, icon('right')) : null);
  b.addEventListener('click', onClick); return b;
}
/** A sheet with a title and a list of rows built by `rows(close)`; Close is always there. */
export function actionSheet(title, rows) {
  return openDialog(title, (close) => { const x = h('button', { type: 'button', class: 'btn ghost' }, t('close')); x.addEventListener('click', close);
    return h('div', { class: 'menu sheet-body' }, h('h2', {}, title), h('div', { class: 'rows' }, rows(close)), h('div', { class: 'row-end' }, x)); });
}
/** Pick one of several options; applies at once and closes. `options` = [{id,label,sub?,ic?}]. */
export function choiceSheet(title, options, current, onPick) {
  return actionSheet(title, (close) => options.map((o) => row({ ic: o.ic, title: o.label, sub: o.sub, checked: o.id === current, onClick: () => { close(); onPick(o.id); } })));
}
export { setChildren };
