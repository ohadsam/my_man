// Indicators settings: what to show (missed calls, SMS, WhatsApp; number and/or sparkle) and the two permissions behind it. Off by default.
import { h, openDialog, setChildren } from '../util.js';
import { t } from '../i18n.js';
import { native, onNativeEvent } from '../native.js';
import { onIndicators, indicatorSettings, saveIndicatorSettings, clearIndicators } from '../indicators.js';
import { permRow } from './permissions.js';

const btn = (label, cls, fn) => { const b = h('button', { type: 'button', class: cls }, label); b.addEventListener('click', fn); return b; };
const check = (key, label) => { const c = h('input', { type: 'checkbox' }); c.checked = !!indicatorSettings()[key]; c.addEventListener('change', () => saveIndicatorSettings({ [key]: c.checked }));
  return h('label', { class: 'check-row' }, c, h('span', {}, label)); };

export function openIndicators() {
  return openDialog(t('indTitle'), (close) => {
    const root = h('div', { class: 'menu' }); const draw = () => {
      if (!native) { setChildren(root, h('h2', {}, t('indTitle')), h('p', { class: 'hint' }, t('indNoNative')), btn(t('close'), 'btn', close)); return; }
      const p = native.permissions(); const s = indicatorSettings();
      setChildren(root, h('h2', {}, t('indTitle')), h('p', { class: 'hint-s' }, t('indPrivacy')),
        check('enabled', t('indEnable')),
        h('fieldset', { class: 'ind-set', disabled: !s.enabled }, h('legend', {}, t('indWhat')),
          check('calls', t('indCallsOpt')), permRow(t('permCallLog'), t('permCallLogWhy'), p.callLog, btn(t('permAllow'), 'btn', () => native.requestCallLog())),
          check('sms', t('indSmsOpt')), check('wa', t('indWaOpt')),
          permRow(t('permNotif'), t('permNotifWhy'), p.notifications, btn(t('permOpen'), 'btn', () => native.openNotificationAccess())),
          h('p', { class: 'lbl' }, t('indHow')), check('number', t('indNumber')), check('sparkle', t('indSparkle'))),
        h('p', { class: 'hint-s' }, t('indPerPerson')),
        h('div', { class: 'row-end' }, btn(t('indClear'), 'btn ghost', () => { clearIndicators(); draw(); }), btn(t('close'), 'btn', close)));
    };
    draw(); const offs = [onNativeEvent((n) => { if (n === 'resume' || n === 'permissions') draw(); }), onIndicators(() => { if (root.isConnected) draw(); })];
    root.closest('dialog')?.addEventListener('close', () => offs.forEach((f) => f())); queueMicrotask(() => root.closest('dialog')?.addEventListener('close', () => offs.forEach((f) => f()))); return root;
  });
}
