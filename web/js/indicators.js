// Missed-call / SMS / WhatsApp counts per person (Android only, opt-in). The phone computes them; this module only mirrors the counts and settings.
import { native, onNativeEvent } from './native.js';
const EMPTY = Object.freeze({ calls: 0, sms: 0, wa: 0 });
let counts = {}; let settings = { enabled: false, calls: true, sms: true, wa: true, number: true, sparkle: true }; const subs = new Set();
const emit = () => subs.forEach((f) => f());
export const onIndicators = (f) => { subs.add(f); return () => subs.delete(f); };
export const indicatorSettings = () => settings;
export const countsFor = (id) => counts[id] ?? EMPTY;
export const totalOf = (c) => c.calls + c.sms + c.wa;
export function refreshIndicators() {
  if (!native) return;
  try { settings = { ...settings, ...native.indicatorSettings() }; counts = settings.enabled ? native.indicators() : {}; } catch { counts = {}; }
  emit();
}
export function saveIndicatorSettings(patch) { settings = { ...settings, ...patch }; native?.setIndicatorSettings(settings); refreshIndicators(); }
export const clearIndicators = () => { native?.clearIndicators(); refreshIndicators(); };
if (native) { onNativeEvent((name) => { if (name === 'resume' || name === 'permissions') refreshIndicators(); }); refreshIndicators(); }
