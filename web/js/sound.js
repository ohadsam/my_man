// Soft UI sounds, synthesised with WebAudio (no audio files, nothing downloaded). On by default at a low volume; one switch in Settings turns them off.
// Browsers only start audio after a tap, which is exactly when we play, so no autoplay problems.
const KEY = 'myman.sound';
/** name -> [[frequency Hz, seconds], ...] */
export const SOUNDS = { tap: [[784, 0.05]], pop: [[523, 0.05], [784, 0.08]], happy: [[659, 0.08], [784, 0.08], [1047, 0.14]], done: [[523, 0.07], [659, 0.07], [784, 0.07], [1047, 0.16]] };
export const soundOn = () => { try { return globalThis.localStorage?.getItem(KEY) !== '0'; } catch { return true; } };
export const setSound = (on) => { try { globalThis.localStorage?.setItem(KEY, on ? '1' : '0'); } catch { /* blocked: stays as is for this session */ } };
let ctx = null;
export function play(name) {
  const notes = SOUNDS[name]; if (!notes || !soundOn()) return false;
  try {
    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!AC) return false;
    ctx ??= new AC(); if (ctx.state === 'suspended') ctx.resume?.();
    let at = ctx.currentTime;
    for (const [freq, len] of notes) {
      const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = 'sine'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, at); gain.gain.exponentialRampToValueAtTime(0.06, at + 0.01); gain.gain.exponentialRampToValueAtTime(0.0001, at + len);
      osc.connect(gain); gain.connect(ctx.destination); osc.start(at); osc.stop(at + len + 0.02); at += len * 0.9;
    }
    return true;
  } catch { return false; }
}
/** One soft tap sound for every button press in the app (the specific sounds are played by the code that knows what happened). */
export function installTapSound(doc = document) { doc.addEventListener('click', (e) => { if (e.target.closest?.('button, [role=button]')) play('tap'); }, { capture: true }); }
