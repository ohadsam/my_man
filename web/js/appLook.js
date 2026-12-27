// The app's own look: day/night mode and an accent colour, both per phone (localStorage, like language). Presets only: every accent is checked for
// readable contrast in light and dark by a unit test that reads the CSS, so a person cannot pick an unreadable combination.
// theme-boot.js applies the same two values before first paint (no flash).
export const MODES = ['auto', 'light', 'dark'];
export const TEXTS = ['normal', 'large', 'xlarge'];
export const ACCENTS = ['coral', 'violet', 'teal', 'green', 'blue', 'brown', 'ink'];
const KEY = 'myman.look';
const read = () => { try { return JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') ?? {}; } catch { return {}; } };
export function getLook() { const l = read(); return { mode: MODES.includes(l.mode) ? l.mode : 'auto', accent: ACCENTS.includes(l.accent) ? l.accent : 'coral', text: TEXTS.includes(l.text) ? l.text : 'normal' }; }
export function applyLook(doc = document) {
  const { mode, accent, text } = getLook(); const dark = mode === 'dark' || (mode === 'auto' && !!globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches);
  doc.documentElement.dataset.theme = dark ? 'dark' : 'light'; doc.documentElement.dataset.accent = accent; doc.documentElement.dataset.text = text;
}
export function setLook(patch) { const next = { ...getLook(), ...patch }; try { globalThis.localStorage?.setItem(KEY, JSON.stringify(next)); } catch { /* blocked: applies for this session only */ } applyLook(); }
globalThis.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (getLook().mode === 'auto') applyLook(); });
