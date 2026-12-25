// Encrypted backup / device transfer. Text format "MYMAN1:" + base64(JSON{i,s,n,c}) : PBKDF2-SHA256 (310k) -> AES-256-GCM. Pure of DOM/storage; uses WebCrypto.
import { sanitize, LIMITS } from './model.js';
import { MAX_DESIGNS } from './widgetThemes.js';
import { MAX_CARS } from './cars.js';
const PREFIX = 'MYMAN1:'; const ITER = 310000; const enc = new TextEncoder(); const dec = new TextDecoder();
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function keyFor(password, salt, iter) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export const MIN_PASSWORD = 6;
export async function exportBackup(state, password, iter = ITER) {
  if (String(password).length < MIN_PASSWORD) throw new Error('weak-password');
  const salt = crypto.getRandomValues(new Uint8Array(16)); const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(password, salt, iter), enc.encode(JSON.stringify({ app: 'myman', exported: new Date().toISOString().slice(0, 10), state }))));
  return PREFIX + btoa(JSON.stringify({ i: iter, s: b64(salt), n: b64(iv), c: b64(ct) }));
}
/** Returns a sanitised state. Throws 'format' (not a MyMan backup / damaged) or 'password' (wrong password or tampered). */
export async function importBackup(text, password, names) {
  const t = String(text).trim(); if (!t.startsWith(PREFIX) || t.length > 3_000_000) throw new Error('format');
  let box; try { box = JSON.parse(atob(t.slice(PREFIX.length))); } catch { throw new Error('format'); }
  const iter = Number(box?.i); if (!(iter >= 1000 && iter <= 2_000_000) || typeof box.s !== 'string' || typeof box.n !== 'string' || typeof box.c !== 'string') throw new Error('format');
  let plain; try { plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.n) }, await keyFor(password, unb64(box.s), iter), unb64(box.c)); } catch { throw new Error('password'); }
  let data; try { data = JSON.parse(dec.decode(plain)); } catch { throw new Error('format'); }
  if (data?.app !== 'myman') throw new Error('format');
  return sanitize(data.state, names);
}
const tail = (p) => p.replace(/\D/g, '').slice(-9);
const sameNumber = (a, b) => a.phones.some((x) => tail(x).length >= 7 && b.phones.some((y) => tail(x) === tail(y)));
/** Merge an imported state into the current one: keeps everything here, adds people (matched by phone tail, else exact name) and groups (matched by name) that are new. */
export function mergeStates(cur, inc) {
  const groups = [...cur.groups]; const gmap = new Map();
  for (const g of inc.groups) { const hit = groups.find((x) => x.name.toLowerCase() === g.name.toLowerCase()); if (hit) gmap.set(g.id, hit.id); else if (groups.length < LIMITS.groups) { const id = groups.some((x) => x.id === g.id) ? g.id + '-i' : g.id; groups.push({ ...g, id }); gmap.set(g.id, id); } else gmap.set(g.id, groups[0].id); }
  const people = [...cur.people]; const taken = new Set(people.map((p) => p.id));
  for (const p of inc.people) {
    if (people.some((x) => sameNumber(x, p) || (!x.phones.length && !p.phones.length && x.name === p.name))) continue;
    if (people.length >= LIMITS.people) break;
    people.push({ ...p, id: taken.has(p.id) ? p.id + '-i' : p.id, group: gmap.get(p.group) ?? groups[0].id }); taken.add(people.at(-1).id);
  }
  const designs = [...(cur.designs ?? [])];
  for (const d of inc.designs ?? []) if (designs.length < MAX_DESIGNS && !designs.some((x) => x.name.toLowerCase() === d.name.toLowerCase())) designs.push({ ...d, id: designs.some((x) => x.id === d.id) ? d.id + '-i' : d.id, pinned: gmap.get(d.pinned) ?? (groups.some((g) => g.id === d.pinned) ? d.pinned : '') });
  const cars = [...(cur.cars ?? [])];
  for (const c of inc.cars ?? []) if (cars.length < MAX_CARS && !cars.some((x) => x.name.toLowerCase() === c.name.toLowerCase())) cars.push({ ...c, id: cars.some((x) => x.id === c.id) ? c.id + '-i' : c.id });
  return { v: 1, groups, people, designs, cars, settings: cur.settings };
}
