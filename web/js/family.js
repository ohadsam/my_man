// Family & sharing helpers (pure): a widget design as a short pasteable code, the invitation text, and a "setup for a relative" state (no private details).
// Designs travel as text ("MYMAN-DESIGN:" + base64url JSON) so any chat app can carry them; the receiver's sanitiser re-validates everything.
import { sanitizeDesign } from './model.js';

export const APK_URL = 'https://github.com/ohadsam/my_man/releases/latest/download/myman.apk';
const DESIGN_TAG = 'MYMAN-DESIGN:';
const b64u = (str) => { const u8 = new TextEncoder().encode(str); let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''); };
const unb64u = (s) => { const bin = atob(s.replaceAll('-', '+').replaceAll('_', '/')); return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); };

/** The design as a code. Group and id are left out: they mean nothing on another phone. */
export function encodeDesign(d) { const { name, theme, size, title, mode, color } = d; return DESIGN_TAG + b64u(JSON.stringify({ name, theme, size, title, mode, color })); }
/** Finds a code anywhere in a pasted message; returns a sanitised design (fresh id, no group) or null. */
export function decodeDesign(text, groupIds = []) {
  const m = String(text).match(/MYMAN-DESIGN:([A-Za-z0-9_-]{4,3000})/); if (!m) return null;
  try { const raw = JSON.parse(unb64u(m[1])); return sanitizeDesign({ ...raw, id: '', pinned: '' }, groupIds); } catch { return null; }
}
/** A short, kind message to send with the code. `tr` = translator. */
export const designMessage = (d, tr) => `${tr('designMsg').replace('{n}', d.name)}\n${encodeDesign(d)}`;
export const inviteMessage = (tr) => `${tr('inviteMsg')}\n${APK_URL}`;
/** State for a relative: groups always; people / designs only if chosen; never cars (tied to this phone's Bluetooth), contact links or app settings. */
export function setupState(s, { people = true, designs = true } = {}) {
  return { ...s, people: people ? s.people.map((p) => ({ ...p, contactKey: '' })) : [], designs: designs ? (s.designs ?? []) : [], cars: [], settings: { region: s.settings?.region } };
}
