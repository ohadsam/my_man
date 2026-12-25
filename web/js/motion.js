// Sprite player for the ChatGPT art: character animations, pick-me, expressions and one-shot effects. Pure DOM + timers, no canvas.
// Battery rules: nothing runs while the page is hidden or the element is off-screen; reduced-motion or the Settings switch shows still frames only.
import { h } from './util.js';
import { ANIM, EFFECTS } from './artList.js';

const KEY = 'myman.anim';
export const motionOn = () => {
  try { if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false; return globalThis.localStorage?.getItem(KEY) !== '0'; } catch { return true; }
};
export const setMotion = (on) => { try { globalThis.localStorage?.setItem(KEY, on ? '1' : '0'); } catch { /* ignore */ } };

const src = (dir, id) => `art/${dir}/${id}.webp`;
/** A sprite element showing frame `i` of an n-frame horizontal strip. */
export function sprite(url, n) {
  const el = h('div', { class: 'sprite', 'aria-hidden': 'true' });
  el.style.backgroundImage = `url("${url}")`; el.style.backgroundSize = `${n * 100}% 100%`; el.dataset.n = String(n);
  return el;
}
export const showFrame = (el, i) => { const n = Number(el.dataset.n); el.style.backgroundPositionX = n > 1 ? `${(i * 100) / (n - 1)}%` : '0'; };

/** Plays frames with per-frame durations (ms array or one number for the whole clip). Returns stop(). */
export function playClip(el, n, ms, { loop = false, onEnd } = {}) {
  const dur = Array.isArray(ms) ? ms : Array(n).fill(ms / n);
  let i = 0, timer = 0, stopped = false;
  const step = () => {
    if (stopped || !el.isConnected) return;
    if (document.hidden) { timer = setTimeout(step, 500); return; }
    showFrame(el, i);
    const wait = dur[i]; i += 1;
    if (i >= n) { if (!loop) { timer = setTimeout(() => { if (!stopped) onEnd?.(); }, wait); return; } i = 0; }
    timer = setTimeout(step, wait);
  };
  step();
  return () => { stopped = true; clearTimeout(timer); };
}

const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver((es) => { for (const e of es) e.target._visible?.(e.isIntersecting); }, { rootMargin: '80px' }) : null;

/**
 * Makes a character come alive inside `box` (an element with position:relative). `controls.play(state)` plays happy / tap / pickme once and goes
 * back to idle. Without animation data (or with motion off) it does nothing and the still avatar stays.
 */
export function animate(box, id, { idle = true } = {}) {
  const def = ANIM[id]; const ctl = { play() {}, stop() {} };
  if (!def || !motionOn()) return ctl;
  const sp = sprite(src('anim', `${id}-idle`), def.idle.n); showFrame(sp, 0); box.append(sp);
  const pre = new Image(); pre.onload = () => { const a = box.querySelector('.avatar'); if (a && !a.classList.contains('photo')) a.style.visibility = 'hidden'; }; pre.src = src('anim', `${id}-idle`);
  let stop = () => {}, visible = !io, current = 'idle', running = false;
  const start = (state, once) => {
    stop(); current = state; const d = def[state === 'pickme' ? 'pickme' : state]; if (!d) return;
    sp.style.backgroundImage = `url("${src(state === 'pickme' ? 'pickme' : 'anim', state === 'pickme' ? id : `${id}-${state}`)}")`; sp.style.backgroundSize = `${d.n * 100}% 100%`; sp.dataset.n = String(d.n);
    running = true;
    stop = playClip(sp, d.n, d.ms, { loop: !once, onEnd: () => { start('idle', false); } });
  };
  sp._visible = (v) => { visible = v; if (!v) { stop(); running = false; } else if (!running && idle) start(current === 'idle' ? 'idle' : 'idle', false); };
  if (io) io.observe(sp); else if (idle) start('idle', false);
  return { play: (state) => { if (visible && def[state === 'pickme' ? 'pickme' : state]) start(state, true); }, stop: () => { stop(); io?.unobserve(sp); } };
}

/** One-shot (or short loop) effect centred on an element or on the screen. Cleans itself up. */
export function burst(effectId, anchor, fixedSize) {
  const def = EFFECTS[effectId]; if (!def || !motionOn()) return;
  const r = anchor?.getBoundingClientRect?.() ?? { left: innerWidth / 2 - 40, top: innerHeight / 3, width: 80, height: 80 };
  const size = fixedSize ?? Math.max(160, Math.min(320, r.width * 2.4));
  const el = sprite(src('effects', effectId), def.n); el.classList.add('fx');
  Object.assign(el.style, { left: `${r.left + r.width / 2 - size / 2}px`, top: `${r.top + r.height / 2 - size / 2}px`, width: `${size}px`, height: `${size}px` });
  document.body.append(el);
  const loops = def.loop ? Math.max(1, Math.round(2000 / def.ms)) : 1; let k = 0;
  const run = () => playClip(el, def.n, def.ms, { onEnd: () => { k += 1; if (k < loops) run(); else el.remove(); } });
  run();
}
/** Which effect a character likes to bring along when poked. */
export const themeEffect = (id) => ({ 'grandpa-guitar': 'music-notes', 'barista-cat': 'coffee-steam', 'young-wizard': 'sparkles', 'dragonfly-fairy': 'sparkles', 'flower-robot': 'heart-burst' })[id] ?? 'sparkles';

/** A looping effect behind/around an avatar box (e.g. the missed-call sparkle). Stops when off-screen, hidden or when the element leaves the page. */
export function ambient(box, effectId) {
  const def = EFFECTS[effectId]; if (!def || !motionOn()) return null;
  const el = sprite(src('effects', effectId), def.n); el.classList.add('ambient'); box.append(el); showFrame(el, 0);
  let stop = () => {}; let on = false;
  el._visible = (v) => { if (v && !on) { on = true; stop = playClip(el, def.n, def.ms, { loop: true }); } else if (!v && on) { on = false; stop(); } };
  if (io) io.observe(el); else el._visible(true);
  return el;
}
