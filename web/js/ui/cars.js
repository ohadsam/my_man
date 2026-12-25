// Cars: pick which paired Bluetooth devices are "my car"; when one connects the phone offers driving mode (one tap). Android only.
import { h, button, openDialog, setChildren } from '../util.js';
import { t } from '../i18n.js';
import { native, onNativeEvent } from '../native.js';

export function openCars() {
  return openDialog(t('carsTitle'), (close) => {
    const root = h('div', { class: 'menu' }); const off = onNativeEvent((n) => { if (n === 'resume' || n === 'permissions') draw(); });
    const draw = () => {
      const st = native.carStatus(); const chosen = new Map(st.cars.map((c) => [c.a, c]));
      const save = () => native.setCars([...chosen.values()]);
      const rows = st.devices.map((d) => {
        const box = h('input', { type: 'checkbox', checked: chosen.has(d.a), 'aria-label': d.n || d.a });
        box.addEventListener('change', () => { if (box.checked) chosen.set(d.a, { a: d.a, n: d.n }); else chosen.delete(d.a); save(); });
        return h('label', { class: 'car-row' }, box, h('span', {}, d.n || d.a));
      });
      setChildren(root, h('h2', {}, t('carsTitle')), h('p', { class: 'hint-s' }, t('carsHint')),
        st.granted ? (rows.length ? rows : h('p', { class: 'hint' }, t('carsNone'))) : button(t('permAllow'), 'btn', () => native.requestCarPermissions()),
        h('div', { class: 'row-end' }, button(t('close'), 'btn', close)));
    };
    draw(); root.addEventListener('close', off); return root;
  });
}
