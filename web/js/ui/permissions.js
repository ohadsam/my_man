// Permissions screen: every permission the app can use, with its state and a way to grant it. Android only; the browser version needs none.
import { h, button, openDialog, setChildren } from '../util.js';
import { t } from '../i18n.js';
import { native, onNativeEvent } from '../native.js';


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
        native ? [permRow(t('permContacts'), t('permContactsWhy'), p.contacts, button(t('permAllow'), 'btn', () => native.requestContacts())),
          permRow(t('permCallLog'), t('permCallLogWhy'), p.callLog, button(t('permAllow'), 'btn', () => native.requestCallLog())),
          permRow(t('permNotif'), t('permNotifWhy'), p.notifications, button(t('permOpen'), 'btn', () => native.openNotificationAccess())),
          permRow(t('permInstall'), t('permInstallWhy'), p.install, h('span', { class: 'hint-s' }, t('permAskLater'))),
          permRow(t('permInternet'), t('permInternetWhy'), true)] : null,
        h('div', { class: 'row-end' }, button(t('close'), 'btn', close)));
    };
    draw(); root.addEventListener('close', off); return root;
  });
}
