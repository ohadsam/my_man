// Renders a person's avatar image (kit WebP, keyed from the ChatGPT pack). A contact photo will take precedence once the native bridge exists.
import { h } from '../util.js';
import { native } from '../native.js';
export const avatarImg = (id, cls = 'avatar') => h('img', { class: cls, src: `art/avatars/${id}.webp`, alt: '', width: 48, height: 48, loading: 'lazy', decoding: 'async' });

const photos = new Map();   // contactKey -> data URI ('' = none), memory only
/** A person's picture: the contact's photo when the phone has one (loaded lazily), else the chosen avatar. */
export function personAvatar(p) {
  const img = avatarImg(p.avatar);
  if (native && p.contactKey) {
    const apply = (uri) => { if (uri) { img.src = uri; img.classList.add('photo'); } };
    if (photos.has(p.contactKey)) apply(photos.get(p.contactKey));
    else setTimeout(() => { let uri = ''; try { uri = native.contactPhoto(p.contactKey); } catch { /* no permission */ } photos.set(p.contactKey, uri); apply(uri); }, 0);
  }
  return img;
}
