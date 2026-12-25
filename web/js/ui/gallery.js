// Art gallery (Settings): every animated character with its states, expressions, effects and profile rings, so the art can be checked on the phone.
import { h, openDialog } from '../util.js';
import { t } from '../i18n.js';
import { ANIM, EXPR, EFFECTS, RINGS } from '../artList.js';
import { personAvatar, ringImg } from './avatar.js';
import { burst } from '../motion.js';

const btn = (label, fn) => { const b = h('button', { type: 'button', class: 'btn' }, label); b.addEventListener('click', fn); return b; };

export function openGallery() {
  return openDialog(t('gallery'), (close) => {
    const root = h('div', { class: 'gallery menu' }, h('h2', {}, t('gallery')), h('p', { class: 'hint-s' }, t('galleryHint')));
    root.append(h('h3', {}, t('galleryChars')));
    for (const id of Object.keys(ANIM)) {
      const av = personAvatar({ avatar: id, ring: '' }, { size: 96 });
      const exprImg = h('img', { class: 'avatar', alt: '', width: 72, height: 72, src: `art/expr/${id}-neutral.webp` });
      const exprs = h('div', { class: 'row exprs' }, exprImg, ...EXPR[id].map((s) => btn(t('ex.' + s), () => { exprImg.src = `art/expr/${id}-${s}.webp`; })));
      const states = ['happy', 'tap', ...(ANIM[id].pickme ? ['pickme'] : [])].map((s) => btn(t('st.' + s), () => av.play(s)));
      root.append(h('div', { class: 'gchar' }, av, h('div', { class: 'gbody' }, h('strong', {}, id.replaceAll('-', ' ')), h('div', { class: 'row' }, ...states), exprs)));
    }
    root.append(h('h3', {}, t('galleryEffects')), h('div', { class: 'row' }, ...Object.keys(EFFECTS).map((id) => { const b = btn(id.replaceAll('-', ' '), () => burst(id, b)); return b; })));
    root.append(h('h3', {}, t('galleryRings')), h('div', { class: 'row' }, ...RINGS.map((id) => personAvatar({ avatar: 'mum-tote', ring: id }, { motion: false, size: 84 }))));
    root.append(h('div', { class: 'row-end' }, btn(t('close'), close)));
    return root;
  });
}
