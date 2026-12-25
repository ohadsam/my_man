// Cars: each has a name, an icon, and (optionally) the Bluetooth device that means "I am in this car". Pure data helpers, like model.js.
// Saved in the encrypted state (so they are edited, kept and backed up); the phone's background watcher reads the same state.
import { clean, newId } from './model.js';
export const MAX_CARS = 10;
export const CAR_ICONS = ['🚗', '🚙', '🚕', '🚐', '🏎️', '🚚', '🏍️', '🚌'];
const MAC = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/;
const cleanAddr = (a) => { const x = String(a ?? '').trim().toUpperCase(); return MAC.test(x) ? x : ''; };

/** One car. `device` is null when no Bluetooth device is linked yet; `notify` = offer driving mode when it connects. */
export function sanitizeCar(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = clean(raw.name, 40); if (!name) return null;
  const a = cleanAddr(raw.device?.a); const n = clean(raw.device?.n, 40);
  return { id: clean(raw.id, 80) || newId('c'), name, icon: CAR_ICONS.includes(raw.icon) ? raw.icon : CAR_ICONS[0], device: a || n ? { a, n } : null, notify: raw.notify !== false };
}
export function saveCar(s, raw) {                                   // add (no id / unknown id) or edit (known id)
  const c = sanitizeCar(raw); if (!c) return s; const cars = s.cars ?? [];
  const i = cars.findIndex((x) => x.id === c.id);
  if (i >= 0) return { ...s, cars: cars.map((x, j) => (j === i ? c : x)) };
  return cars.length < MAX_CARS ? { ...s, cars: [...cars, c] } : s;
}
export const removeCar = (s, id) => ({ ...s, cars: (s.cars ?? []).filter((c) => c.id !== id) });
/** Which saved car a paired device belongs to (by address, else by name - names survive a new phone). */
export const carForDevice = (cars, d) => (cars ?? []).find((c) => c.device && ((c.device.a && c.device.a === d.a) || (!c.device.a && c.device.n && c.device.n === d.n))) ?? null;
