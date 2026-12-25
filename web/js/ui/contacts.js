// "Add from contacts": permission explained first, then search; tapping a result adds the person to the current group (Android only).
import { h, openDialog } from '../util.js';
import { t } from '../i18n.js';
import { native, onNativeEvent } from '../native.js';
import { update } from '../store.js';
import { addPerson, defaultAvatar } from '../model.js';
import { personAvatar } from './avatar.js';

export function contactPicker(state, group) {
  return openDialog(t('fromContacts'), (close) => {
    const body = h('div', { class: 'menu' });
    const draw = () => {
      body.textContent = ''; body.append(h('h2', {}, t('fromContacts')));
      if (!native.hasContacts()) {
        const ask = h('button', { type: 'button', class: 'btn primary' }, t('allow')); ask.addEventListener('click', () => native.requestContacts());
        body.append(h('p', {}, t('contactsAllow')), ask, h('button', { type: 'button', class: 'btn ghost', onclick: null }, t('close')));
        body.lastChild.addEventListener('click', close); return;
      }
      const q = h('input', { type: 'search', maxlength: 60, autocomplete: 'off', 'aria-label': t('search'), placeholder: t('contactsHint') });
      const list = h('ul', { class: 'results' });
      const show = () => {
        list.textContent = ''; const found = native.searchContacts(q.value);
        if (!found.length) { list.append(h('li', { class: 'hint' }, t('noResults'))); return; }
        for (const c of found) {
          const person = { name: c.name, phones: c.phones, emails: c.emails, contactKey: c.key, group };
          const b = h('button', { type: 'button', class: 'choice' }, h('span', {}, c.name)); b.prepend(personAvatar({ avatar: defaultAvatar(c.name), contactKey: c.key }));
          b.addEventListener('click', () => { update((s) => addPerson(s, person)); b.disabled = true; b.append(h('span', { class: 'chip' }, '✓ ' + t('added'))); });
          list.append(h('li', {}, b));
        }
      };
      q.addEventListener('input', show); body.append(q, list, h('div', { class: 'row-end' }, (() => { const b = h('button', { type: 'button', class: 'btn primary' }, t('close')); b.addEventListener('click', close); return b; })())); show(); q.focus();
    };
    const off = onNativeEvent((name, granted) => { if (name === 'contacts') { if (granted) draw(); else body.append(h('p', { class: 'err' }, t('contactsDenied'))); } });
    queueMicrotask(() => body.closest('dialog')?.addEventListener('close', off));
    draw(); return body;
  });
}
