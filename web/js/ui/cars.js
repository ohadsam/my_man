// Cars: add, edit and delete your cars. Each has a name, an icon and (optionally) the paired Bluetooth device that means "I am in this car".
// Saved in the encrypted state (and the backup). When the phone connects to a linked device a notification offers driving mode. Android only.
import { h, button as btn, openDialog, setChildren } from '../util.js';
import { t } from '../i18n.js';
import { native, onNativeEvent } from '../native.js';
import { getState, update, subscribe } from '../store.js';
import { saveCar, removeCar, CAR_ICONS, MAX_CARS } from '../cars.js';

/** The form for one car (null = new). Returns the dialog. */
function carForm(car) {
  return openDialog(car ? t('carEdit') : t('carAdd'), (close) => {
    const root = h('div', { class: 'menu' }); let icon = car?.icon ?? CAR_ICONS[0]; let device = car?.device ?? null; let notify = car?.notify !== false;
    const name = h('input', { type: 'text', maxlength: 40, autocomplete: 'off', value: car?.name ?? '' });
    const draw = () => {
      const bt = native.pairedDevices();
      const opts = [h('option', { value: '' }, t('carNoDevice')), ...bt.devices.map((d) => h('option', { value: d.a }, d.n || d.a))];
      if (device && !bt.devices.some((d) => d.a === device.a)) opts.push(h('option', { value: device.a || '#saved' }, `${device.n || device.a} ✓`));   // saved but not paired on this phone (e.g. restored backup)
      const sel = h('select', { 'aria-label': t('carDevice') }, opts); sel.value = device ? (device.a || '#saved') : '';
      sel.addEventListener('change', () => { const d = bt.devices.find((x) => x.a === sel.value); device = d ? { a: d.a, n: d.n } : sel.value === '#saved' ? device : null; });
      const icons = h('div', { class: 'icon-row', role: 'radiogroup', 'aria-label': t('carIcon') }, CAR_ICONS.map((i) => {
        const b = h('button', { type: 'button', class: 'icon-btn', role: 'radio', 'aria-checked': String(i === icon), 'aria-label': i }, i); b.addEventListener('click', () => { icon = i; icons.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', String(x === b))); }); return b; }));
      const nb = h('input', { type: 'checkbox' }); nb.checked = notify; nb.addEventListener('change', () => { notify = nb.checked; });
      const err = h('p', { class: 'err', role: 'alert' });
      setChildren(root, h('h2', {}, car ? t('carEdit') : t('carAdd')),
        h('label', { class: 'field' }, h('span', {}, t('carName')), name), h('p', { class: 'lbl' }, t('carIcon')), icons,
        h('label', { class: 'field' }, h('span', {}, t('carDevice')), sel),
        bt.granted ? (bt.devices.length ? null : h('p', { class: 'hint-s' }, t('carPair'))) : h('div', {}, h('p', { class: 'hint-s' }, t('carNeedBt')), btn(t('permAllow'), 'btn', () => native.requestPermission('bluetooth'))),
        h('label', { class: 'check-row' }, nb, h('span', {}, t('carNotify'))), err,
        h('div', { class: 'row-end' }, car ? btn(t('carDelete'), 'btn ghost', () => { update((s) => removeCar(s, car.id)); close(); }) : null,
          btn(t('cancel'), 'btn', close),
          btn(t('save'), 'btn primary', () => { if (!name.value.trim()) { err.textContent = t('needName'); return; }
            update((s) => saveCar(s, { id: car?.id, name: name.value, icon, device, notify })); close(); })));
    };
    draw(); const off = onNativeEvent((n) => { if (n === 'permissions' && root.isConnected) draw(); }); root.addEventListener('close', off); return root;
  });
}

export function openCars() {
  return openDialog(t('carsTitle'), (close) => {
    const root = h('div', { class: 'menu' });
    const draw = () => {
      const cars = getState().cars ?? [];
      setChildren(root, h('h2', {}, t('carsTitle')), h('p', { class: 'hint-s' }, t('carsHint')),
        cars.length ? h('ul', { class: 'car-list' }, cars.map((c) => { const b = h('button', { type: 'button', class: 'btn car-item' }, h('span', { class: 'car-ico', 'aria-hidden': 'true' }, c.icon), h('span', {}, c.name), h('span', { class: 'hint-s' }, c.device ? (c.device.n || c.device.a) : '')); b.addEventListener('click', () => carForm(c)); return h('li', {}, b); }))
          : h('p', { class: 'hint' }, t('carsNone')),
        cars.length >= MAX_CARS ? h('p', { class: 'hint-s' }, t('carFull')) : btn(t('carAdd'), 'btn primary', () => carForm(null)),
        h('div', { class: 'row-end' }, btn(t('close'), 'btn', close)));
    };
    draw(); const off = subscribe(() => { if (root.isConnected) draw(); }); root.addEventListener('close', off); return root;
  });
}
