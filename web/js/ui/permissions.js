// Permissions screen: EVERY permission the app can use, why, whether it is on, how to allow it, and a direct way to change it in the phone's own
// settings (Android stops showing its dialog after a "no", so the settings page is always one tap away). Android only; the browser version needs none.
import { h, button, openDialog, setChildren } from '../util.js';
import { t } from '../i18n.js';
import { native, onNativeEvent } from '../native.js';
import { getState } from '../store.js';
import { indicatorSettings } from '../indicators.js';
import { missing } from '../permCheck.js';

/** One row: name, what it is for, state, the button that fixes it, and (optional) a "change in settings" button that opens the right system page. */
export function permRow(name, why, granted, action, change) {
  return h('div', { class: 'perm-row' }, h('div', {}, h('strong', {}, name), h('div', { class: 'hint-s' }, why)),
    h('div', { class: 'perm-act' }, granted ? h('span', { class: 'ok' }, t('permOn')) : action ?? h('span', { class: 'hint-s' }, t('permOff')),
      change ? button(t('permChange'), 'btn ghost', change) : null));
}

/** App lock row: only offered when the phone itself has a screen lock; turning it on asks for that unlock once. */
function lockRow() {
  const l = native.lockStatus();
  if (!l.available) return permRow(t('lockName'), t('lockNone'), false);
  const row = permRow(t('lockName'), t('lockWhy'), l.enabled, button(t('lockTurnOn'), 'btn', () => native.setLock(true)));
  if (l.enabled) row.append(button(t('lockTurnOff'), 'btn', () => { native.setLock(false); row.replaceWith(lockRow()); }));
  return row;
}

/** The rows, in the order a person thinks about them: what each feature needs. */
function rows(p) {
  const ask = (name) => button(t('permAllow'), 'btn', () => native.requestPermission(name));
  const app = () => native.openAppSettings();
  return [
    permRow(t('permContacts'), t('permContactsWhy'), p.contacts, ask('contacts'), app),
    permRow(t('permCallLog'), t('permCallLogWhy'), p.callLog, ask('callLog'), app),
    ...(p.messages === false ? [] : [permRow(t('permNotif'), t('permNotifWhy'), p.notifications, button(t('permOpen'), 'btn', () => native.openNotificationAccess()), () => native.openNotificationAccess())]),
    permRow(t('permBluetooth'), t('permBluetoothWhy'), p.bluetooth, ask('bluetooth'), app),
    permRow(t('permPostNotif'), t('permPostNotifWhy'), p.postNotifications, ask('notifications'), () => native.openNotificationSettings()),
    permRow(t('permLocation'), t('permLocationWhy'), p.location, ask('location'), app),
    permRow(t('permBattery'), t('permBatteryWhy'), p.battery, button(t('permOpen'), 'btn', () => native.openBatterySettings()), () => native.openBatterySettings()),
    permRow(t('permInstall'), t('permInstallWhy'), p.install, button(t('permOpen'), 'btn', () => native.openInstallSettings()), () => native.openInstallSettings()),
    lockRow(),
    permRow(t('permInternet'), t('permInternetWhy'), true),
  ];
}

/** The warning list: turned-on features whose permission is missing (also used by the banner on the main screen). */
export function missingNow() { return native ? missing(native.permissions(), indicatorSettings(), getState().cars) : []; }

export function openPermissions() {
  return openDialog(t('permissions'), (close) => {
    const root = h('div', { class: 'menu' }); const off = native ? onNativeEvent((n) => { if (n === 'resume' || n === 'permissions') draw(); }) : () => {};
    const draw = () => {
      const p = native?.permissions() ?? {}; const gaps = native ? missing(p, indicatorSettings(), getState().cars) : [];
      setChildren(root, h('h2', {}, t('permissions')), h('p', { class: 'hint-s' }, native ? t('permHint') : t('permNone')),
        gaps.length ? h('div', { class: 'banner warn', role: 'status' }, h('strong', {}, t('permMissing')), h('ul', {}, gaps.map((g) => h('li', {}, `${t(g.feature)}: ${t('permNeed.' + g.perm)}`)))) : null,
        native ? rows(p) : null,
        native ? button(t('permAppSettings'), 'btn primary', () => native.openAppSettings()) : null,
        h('div', { class: 'row-end' }, button(t('close'), 'btn', close)));
    };
    draw(); root.addEventListener('close', off); return root;
  });
}
