// Renders a person's avatar image (kit WebP, keyed from the ChatGPT pack). A contact photo will take precedence once the native bridge exists.
import { h } from '../util.js';
export const avatarImg = (id, cls = 'avatar') => h('img', { class: cls, src: `art/avatars/${id}.webp`, alt: '', width: 48, height: 48, loading: 'lazy', decoding: 'async' });
