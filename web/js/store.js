// Persistence: localStorage with an in-memory fallback (storage blocked). Sanitised on every read.
import { sanitize, emptyState } from './model.js';
const KEY = 'myman.state.v1';
let mem = null; const listeners = new Set();
let names;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return mem; } };
let state = null;
export function initStore(defaultGroupNames) { names = defaultGroupNames; state = sanitize(read() ?? mem, names); return state; }
export const getState = () => state ?? initStore();
export function setState(next) {
  state = next; mem = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* blocked or full: memory copy keeps working this session */ }
  listeners.forEach((f) => f(next));
}
export const update = (fn) => setState(fn(getState()));
export const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const resetForTests = () => { state = emptyState(names); };
