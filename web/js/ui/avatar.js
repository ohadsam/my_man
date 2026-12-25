// A person's picture: the contact's photo (Android) or the chosen illustrated avatar, optionally inside a profile ring, optionally animated.
import { h } from '../util.js';
import { native } from '../native.js';
import { RINGS } from '../artList.js';
import { animate, ambient } from '../motion.js';
import { countsFor, totalOf, indicatorSettings } from '../indicators.js';

export const avatarImg = (id, cls = 'avatar') => h('img', { class: cls, src: `art/avatars/${id}.webp`, alt: '', width: 48, height: 48, loading: 'lazy', decoding: 'async' });
export const ringImg = (id) => h('img', { class: 'ring', src: `art/rings/${id}.webp`, alt: '', width: 48, height: 48, loading: 'lazy', decoding: 'async' });

const photos = new Map();   // contactKey -> data URI ('' = none), memory only
/**
 * Avatar view. Returns a box (.av) with .play(state) for happy / tap / pickme. `motion:false` keeps it still (lists of many rows use the visibility-aware player).
 * A contact photo, when present, replaces the illustration and is never animated.
 */
export function personAvatar(p, { motion = true, size } = {}) {
  const box = h('span', { class: 'av' + (p.ring && RINGS.includes(p.ring) ? ' ringed' : '') });
  if (size) box.style.setProperty('--av', `${size}px`);
  const img = avatarImg(p.avatar); box.append(img);
  const c = countsFor(p.id), cfg = indicatorSettings();
  if (!p.quiet && cfg.enabled && totalOf(c) > 0) {
    if (cfg.sparkle) ambient(box, 'missed-call-sparkle');
    if (cfg.number) box.append(h('span', { class: 'badge', 'aria-hidden': 'true' }, String(Math.min(99, totalOf(c)))));
  }
  if (box.classList.contains('ringed')) box.append(ringImg(p.ring));
  let ctl = { play() {}, stop() {} }, hasPhoto = false;
  if (motion) ctl = animate(box, p.avatar);
  box.play = (state) => { if (!hasPhoto) ctl.play(state); };
  if (native && p.contactKey) {
    const apply = (uri) => { if (uri) { hasPhoto = true; ctl.stop(); box.querySelector('.sprite:not(.ambient)')?.remove(); img.src = uri; img.style.visibility = ''; img.classList.add('photo'); } };
    if (photos.has(p.contactKey)) apply(photos.get(p.contactKey));
    else setTimeout(() => { let uri = ''; try { uri = native.contactPhoto(p.contactKey); } catch { /* no permission */ } photos.set(p.contactKey, uri); apply(uri); }, 0);
  }
  return box;
}
