// Update state shared by the banner and the settings dialog. The Android side does the work and reports through 'update' events.
import { native, onNativeEvent } from './native.js';
let info = { state: 'idle' }; const subs = new Set();
const set = (v) => { info = v; subs.forEach((f) => f(info)); };
export const getUpdate = () => info;
export const onUpdate = (f) => { subs.add(f); return () => subs.delete(f); };
if (native) onNativeEvent((name, value) => { if (name === 'update' && value && typeof value.state === 'string') set(value); });
export const checkNow = () => { if (native) { set({ state: 'checking' }); native.checkUpdate(); } };
export const installNow = () => { if (native) native.installUpdate(); };
