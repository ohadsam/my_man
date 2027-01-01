// Global search: one box that finds people, groups, and every setting or feature (either language), and takes you straight there.
import { h, openDialog, setChildren } from '../util.js';
import { t } from '../i18n.js';
import { icon } from '../icons.js';
import { getState } from '../store.js';
import { native } from '../native.js';
import { searchAll, visible } from '../destinations.js';
import { personMenu } from './dialogs.js';
import { personAvatar } from './avatar.js';
import { row } from './sheets.js';

const SUGGEST = ['widgets', 'addPerson', 'look', 'backup', 'cars', 'permissions'];

export function openSearch(nav) {
  const d = openDialog(t('searchAll'), (close) => {
    const input = h('input', { type: 'search', class: 'find big', placeholder: t('searchPlaceholder'), 'aria-label': t('searchAll'), autocomplete: 'off', maxlength: 40 });
    const out = h('div', { class: 'search-out', role: 'region', 'aria-live': 'polite', 'aria-label': t('searchResults') });
    const go = (fn) => () => { close(); queueMicrotask(fn); };
    const destRow = (d) => row({ ic: d.icon, title: t(d.title), sub: t(d.sub), chevron: true, onClick: go(() => nav.open(d.id)) });
    const block = (title, rows) => (rows.length ? h('section', { class: 'search-sec' }, h('h3', {}, title), h('div', { class: 'rows card-rows' }, rows)) : null);
    const draw = () => {
      const s = getState(); const q = input.value.trim();
      if (!q) { setChildren(out, h('p', { class: 'hint-s' }, t('searchHint')), block(t('searchTry'), visible(!!native).filter((d) => SUGGEST.includes(d.id)).map(destRow))); return; }
      const r = searchAll(s, q, t, !!native);
      const people = r.people.map((p) => row({ title: p.name, sub: s.groups.find((g) => g.id === p.group)?.name, onClick: go(() => personMenu(getState(), p)), chevron: true }));
      people.forEach((el, i) => el.prepend(h('span', { class: 'row-av' }, personAvatar(r.people[i], { motion: false }))));
      const groups = r.groups.map((g) => row({ ic: 'folder', title: g.name, sub: t('searchGroup'), chevron: true, onClick: go(() => { import('./people.js').then((m) => { m.focusGroup(g.id); nav.go('people'); }); }) }));
      const any = people.length + groups.length + r.dests.length;
      setChildren(out, any ? [block(t('searchSettings'), r.dests.map(destRow)), block(t('people'), people), block(t('groups'), groups)] : h('p', { class: 'hint', role: 'status' }, t('searchNone').replace('{q}', q)));
    };
    input.addEventListener('input', draw); draw(); queueMicrotask(() => input.focus());
    const x = h('button', { type: 'button', class: 'btn ghost' }, t('close')); x.addEventListener('click', close);
    return h('div', { class: 'menu search-box' }, h('div', { class: 'search-top' }, icon('search'), input), out, h('div', { class: 'row-end' }, x));
  });
  d.classList.add('tall'); return d;
}
