import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../web/js/model.js';
import { sanitizeCar, saveCar, removeCar, carForDevice, MAX_CARS, CAR_ICONS } from '../web/js/cars.js';
import { missing } from '../web/js/permCheck.js';
import { mergeStates } from '../web/js/backup.js';

test('a car is sanitised: name required, icon from the list, device address validated, notify defaults on', () => {
  assert.equal(sanitizeCar({ name: '  ' }), null); assert.equal(sanitizeCar(null), null);
  const c = sanitizeCar({ name: 'Mazda', icon: '💣', device: { a: 'aa:bb:cc:dd:ee:ff', n: 'Mazda BT' } });
  assert.equal(c.icon, CAR_ICONS[0]); assert.deepEqual(c.device, { a: 'AA:BB:CC:DD:EE:FF', n: 'Mazda BT' }); assert.equal(c.notify, true); assert.ok(c.id);
  assert.equal(sanitizeCar({ name: 'x', device: { a: 'garbage', n: '' } }).device, null); assert.equal(sanitizeCar({ name: 'x', notify: false }).notify, false);
});
test('saving adds, then edits by id; delete removes; the list is capped', () => {
  let s = M.emptyState(); s = saveCar(s, { name: 'A' }); const id = s.cars[0].id; s = saveCar(s, { id, name: 'B', icon: '🚙' });
  assert.equal(s.cars.length, 1); assert.equal(s.cars[0].name, 'B'); assert.equal(s.cars[0].icon, '🚙'); assert.equal(removeCar(s, id).cars.length, 0);
  for (let i = 0; i < MAX_CARS + 3; i++) s = saveCar(s, { name: 'c' + i }); assert.equal(s.cars.length, MAX_CARS);
});
test('cars survive sanitize (corrupt input dropped) and a device finds its car by address, else by name', () => {
  const s = M.sanitize({ groups: [{ id: 'g', name: 'F' }], cars: [{ name: 'Kia', device: { a: '', n: 'KIA CONNECT' } }, { name: 'Mazda', device: { a: '11:22:33:44:55:66', n: 'x' } }, 7, null] });
  assert.equal(s.cars.length, 2); assert.equal(M.sanitize({}).cars.length, 0);
  assert.equal(carForDevice(s.cars, { a: '11:22:33:44:55:66', n: 'whatever' }).name, 'Mazda'); assert.equal(carForDevice(s.cars, { a: 'AA:AA:AA:AA:AA:AA', n: 'KIA CONNECT' }).name, 'Kia'); assert.equal(carForDevice(s.cars, { a: 'AA:AA:AA:AA:AA:AA', n: 'other' }), null);
});
test('merging a backup adds new cars by name and keeps local ones', () => {
  const cur = saveCar(M.emptyState(), { name: 'Mazda', icon: '🚙' }); const inc = saveCar(saveCar(M.emptyState(), { name: 'mazda' }), { name: 'Kia' });
  const out = mergeStates(cur, inc); assert.deepEqual(out.cars.map((c) => c.name), ['Mazda', 'Kia']); assert.equal(out.cars[0].icon, '🚙');
});
test('missing permissions: only for features that are turned on', () => {
  const all = { callLog: false, notifications: false, bluetooth: false, postNotifications: false, carWatch: false };
  assert.deepEqual(missing(all, { enabled: false }, []), []);
  assert.deepEqual(missing(all, { enabled: true, calls: true, sms: false, wa: false }, []).map((g) => g.key), ['featIndCalls:callLog']);
  assert.deepEqual(missing(all, { enabled: true, calls: false, sms: true, wa: false }, []).map((g) => g.key), ['featIndMsgs:notifications']);
  const cars = [{ device: { a: 'AA:BB:CC:DD:EE:FF', n: 'x' } }, { device: null }];
  assert.deepEqual(missing(all, {}, cars).map((g) => g.perm), ['bluetooth', 'postNotifications']);
  assert.deepEqual(missing({ bluetooth: true, postNotifications: true, carWatch: false }, {}, cars).map((g) => g.perm), ['carWatch']);
  assert.deepEqual(missing({ bluetooth: true, postNotifications: true, carWatch: true }, {}, cars), []);
  assert.deepEqual(missing(all, {}, [{ device: null }]), []);                  // a car with no linked device needs nothing
});
