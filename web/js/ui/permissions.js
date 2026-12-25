// Permissions screen: every permission the app can use, with its state and a way to grant it. Android only; the browser version needs none.
import { h, openDialog, setChildren } from '../util.js';
import { t } from '../i18n.js';
import { native, onNativeEvent } from '../native.js';

const btn = (label, fn) => { const b = h('button', { type: 'button', class: 'btn' }, label); b.addEventListener('click', fn); return b; };

/** One row: name, what it is for, state, and the button that fixes it (or null when granted / not applicable). */
export function permRow(name, why, granted, action) {
  return h('div', { class: 'perm-row' }, h('div', {}, h('strong', {}, name), h('div', { class: 'hint-s' }, why)),
    granted ? h('span', { class: 'ok' }, t('permOn')) : action ?? h('span', { class: 'hint-s' }, t('permOff')));
}

export function openPermissions() {
  return openDialog(t('permissions'), (close) => {
    const root = h('div', { class: 'menu' }); const off = native ? onNativeEvent((n) => { if (n === 'resume' || n === 'permissions') draw(); }) : () => {};
    const draw = () => {
      const p = native?.permissions() ?? {};
      setChildren(root, h('h2', {}, t('permissions')), h('p', { class: 'hint-s' }, native ? t('permHint') : t('permNone')),
        native ? [permRow(t('permContacts'), t('permContactsWhy'), p.contacts, btn(t('permAllow'), () => native.requestContacts())),
          permRow(t('permCallLog'), t('permCallLogWhy'), p.callLog, btn(t('permAllow'), () => native.requestCallLog())),
          permRow(t('permNotif'), t('permNotifWhy'), p.notifications, btn(t('permOpen'), () => native.openNotificationAccess())),
          permRow(t('permInstall'), t('permInstallWhy'), p.install, h('span', { class: 'hint-s' }, t('permAskLater'))),
          permRow(t('permInternet'), t('permInternetWhy'), true)] : null,
        h('div', { class: 'row-end' }, btn(t('close'), close)));
    };
    draw(); root.addEventListener('close', off); return root;
  });
}
