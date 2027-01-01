// Dialogs: person form (add/edit), burger menu for one person, group manager.
import { play } from '../sound.js';
import { h, openDialog, setChildren } from '../util.js';
import { run } from '../actions.js';
import { t } from '../i18n.js';
import { icon } from '../icons.js';
import { avatarImg, personAvatar, ringImg } from './avatar.js';
import { RINGS, ANIM } from '../artList.js';
import { burst, themeEffect } from '../motion.js';
import { PICKER_IDS, GROUP_COLORS, defaultAvatar, availableActions, addPerson, updatePerson, removePerson, movePerson, addGroup, updateGroup, deleteGroup, moveGroup } from '../model.js';
import { update } from '../store.js';
import { native } from '../native.js';

const groupName = (g) => g.name;
function button(label, onClick, cls = 'btn', ic) { const b = h('button', { type: 'button', class: cls }, ic ? icon(ic) : null, h('span', {}, label)); b.addEventListener('click', onClick); return b; }
const field = (label, input) => h('label', { class: 'field' }, h('span', {}, label), input);

export function personForm(state, person, defaults = {}) {
  return openDialog(person ? t('edit') : t('add'), (close) => {
    const name = h('input', { type: 'text', maxlength: 60, autocomplete: 'off', value: person?.name ?? '' });
    const phone = h('input', { type: 'tel', maxlength: 24, dir: 'ltr', autocomplete: 'off', value: person?.phones[0] ?? '' });
    const bday = h('input', { type: 'date', value: person?.birthday ? '2000-' + person.birthday : '' });
    const email = h('input', { type: 'email', maxlength: 120, dir: 'ltr', autocomplete: 'off', value: person?.emails[0] ?? '' });
    const group = h('select', {}, state.groups.map((g) => h('option', { value: g.id }, groupName(g))));
    group.value = person?.group ?? defaults.group ?? state.groups[0].id;
    let avatar = person?.avatar ?? null;   // null = automatic (stable by name)
    let ring = person?.ring ?? '';
    const preview = h('div', { class: 'av-preview' });
    const shown = () => ({ avatar: avatar ?? person?.avatar ?? defaultAvatar(name.value || '?'), ring, contactKey: '' });
    const drawPreview = (state) => {
      const av = personAvatar(shown()); av.setAttribute('role', 'button'); av.tabIndex = 0; av.setAttribute('aria-label', t('avatarPoke'));
      const poke = () => { play('happy'); av.play('tap'); burst(themeEffect(shown().avatar), av); };
      av.addEventListener('click', poke); av.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } });
      setChildren(preview, av); if (state) setTimeout(() => av.play(state), 60); return av;
    };
    drawPreview();
    const grid = h('div', { class: 'avatar-grid', role: 'radiogroup', 'aria-label': t('avatar') });
    for (const id of PICKER_IDS) {
      const r = h('button', { type: 'button', class: 'avatar-opt', role: 'radio', 'aria-checked': String(id === avatar), 'aria-label': id.replaceAll('-', ' ') }, avatarImg(id));
      r.addEventListener('click', () => {
        avatar = id; for (const o of grid.children) o.setAttribute('aria-checked', String(o === r));
        const av = drawPreview(ANIM[id]?.pickme ? 'pickme' : ANIM[id] ? 'happy' : null); burst('sparkles', av);
      });
      grid.append(r);
    }
    const ringGrid = h('div', { class: 'ring-grid', role: 'radiogroup', 'aria-label': t('ring') });
    for (const id of ['', ...RINGS]) {
      const r = h('button', { type: 'button', class: 'avatar-opt ring-opt', role: 'radio', 'aria-checked': String(id === ring), 'aria-label': id ? id.replaceAll('-', ' ') : t('noRing') }, id ? ringImg(id) : h('span', { class: 'ring-none' }, t('noRing')));
      r.addEventListener('click', () => { ring = id; for (const o of ringGrid.children) o.setAttribute('aria-checked', String(o === r)); drawPreview(); });
      ringGrid.append(r);
    }
    const err = h('p', { class: 'err', role: 'alert' });
    const form = h('form', { class: 'form' }, h('h2', {}, person ? t('edit') : t('add')),
      field(t('name'), name), field(t('phone'), phone), field(t('email'), email), field(t('birthday'), bday), field(t('group'), group), h('p', { class: 'lbl' }, t('avatar')), preview, grid, h('p', { class: 'lbl' }, t('ring')), ringGrid, err,
      h('div', { class: 'row-end' }, button(t('cancel'), close, 'btn ghost'), h('button', { type: 'submit', class: 'btn primary' }, t('save'))));
    form.addEventListener('submit', (e) => {
      e.preventDefault(); if (!name.value.trim()) { err.textContent = t('needName'); name.focus(); return; }
      const data = { name: name.value, phones: phone.value ? [phone.value] : [], emails: email.value ? [email.value] : [], group: group.value, avatar: avatar ?? person?.avatar, ring, birthday: bday.value ? bday.value.slice(5) : '' };
      update((s) => (person ? updatePerson(s, person.id, { ...data, phones: merge(person.phones, data.phones), emails: merge(person.emails, data.emails) }) : addPerson(s, data)));
      close(); if (!person) burst('confetti-burst');
    });
    queueMicrotask(() => name.focus()); return form;
  });
}
const merge = (old, first) => (first.length ? [first[0], ...old.slice(1).filter((x) => x !== first[0])] : old.slice(1));

/** Burger menu for one person: default action, move to group, edit, remove. Each choice applies immediately. */
/** Long-press the action chip: every way to reach this person, one big button each, run right now (the default action is not changed). */
export function quickDial(person) {
  return openDialog(person.name, (close) => h('div', { class: 'menu' }, h('h2', {}, person.name), h('div', { class: 'choices' }, availableActions(person).map((a) => {
    const b = h('button', { type: 'button', class: 'choice big' }, h('span', {}, t('a.' + a))); b.addEventListener('click', () => { close(); run(person, a); }); return b;
  })), h('div', { class: 'row-end' }, button(t('close'), close, 'btn ghost'))));
}

const ACTION_ICON = { call: 'phone', whatsapp: 'chat', whatsappCall: 'phone', whatsappVideo: 'video', sms: 'sms', email: 'mail' };
/** A titled, collapsible block of a sheet (closed by default; the summary line tells the current choice). */
const acc = (title, current, body, open = false) => h('details', { class: 'acc', open: open ? true : null }, h('summary', {}, h('span', { class: 'acc-t' }, title), current ? h('span', { class: 'acc-v' }, current) : null, h('span', { class: 'acc-c' }, icon('down'))), h('div', { class: 'acc-b' }, body));

/** Menu of one person: reach them now (big buttons), then settings grouped in collapsible blocks, then edit / remove. Each choice applies immediately. */
export function personMenu(state, person) {
  return openDialog(person.name, (close) => {
    const acts = availableActions(person);
    const now = h('div', { class: 'quick-row', role: 'group', 'aria-label': t('reachNow') }, acts.map((a) => {
      const b = h('button', { type: 'button', class: 'quick' }, h('span', { class: 'quick-ic' }, icon(ACTION_ICON[a] ?? 'phone')), h('span', {}, t('a.' + a))); b.addEventListener('click', () => { close(); run(person, a); }); return b; }));
    const actionList = h('div', { class: 'choices', role: 'radiogroup', 'aria-label': t('defaultAction') }, acts.map((a) => {
      const b = h('button', { type: 'button', class: 'choice', role: 'radio', 'aria-checked': String(a === person.action) }, icon('check'), h('span', {}, t('a.' + a)));
      b.addEventListener('click', () => { update((s) => updatePerson(s, person.id, { action: a })); close(); if (a !== person.action) burst('heart-burst'); }); return b;
    }));
    const timed = (key) => { const sel = h('select', { 'aria-label': t('timed.' + key) }, h('option', { value: '' }, t('timedSame')), ...acts.map((a) => h('option', { value: a }, t('a.' + a))));
      sel.value = person[key] ?? ''; sel.addEventListener('change', () => update((s) => updatePerson(s, person.id, { [key]: sel.value })));
      return h('label', { class: 'field' }, h('span', {}, t('timed.' + key)), sel); };
    const groups = h('div', { class: 'choices' }, state.groups.filter((g) => g.id !== person.group).map((g) => {
      const b = h('button', { type: 'button', class: 'choice' }, h('span', { class: `dot c-${g.color}` }), h('span', {}, groupName(g)));
      b.addEventListener('click', () => { update((s) => movePerson(s, person.id, g.id)); close(); }); return b;
    }));
    const driveToggle = h('button', { type: 'button', class: 'choice', role: 'switch', 'aria-checked': String(person.drive) }, icon('check'), h('span', {}, t('driveShow')));
    driveToggle.addEventListener('click', () => { update((s) => updatePerson(s, person.id, { drive: !person.drive })); close(); });
    const quietToggle = h('button', { type: 'button', class: 'choice', role: 'switch', 'aria-checked': String(!person.quiet) }, icon('check'), h('span', {}, t('indShowFor')));
    quietToggle.addEventListener('click', () => { update((s) => updatePerson(s, person.id, { quiet: !person.quiet })); close(); });
    const grp = state.groups.find((g) => g.id === person.group);
    return h('div', { class: 'menu person-menu' }, h('div', { class: 'pm-head' }, personAvatar(person, { motion: false }), h('div', {}, h('h2', {}, person.name), h('span', { class: 'hint-s' }, grp ? groupName(grp) : ''))),
      h('p', { class: 'lbl' }, t('reachNow')), now,
      acc(t('defaultAction'), t('a.' + person.action), actionList),
      acc(t('timedTitle'), [person.morning, person.evening].some(Boolean) ? t('timedOn') : t('timedSame'), [timed('morning'), timed('evening'), h('p', { class: 'hint-s' }, t('timedHint'))]),
      state.groups.length > 1 ? acc(t('moveTo'), grp ? groupName(grp) : '', groups) : null,
      acc(t('pmShow'), null, [driveToggle, native ? quietToggle : null]),
      h('div', { class: 'row-end' },
        button(t('edit'), () => { close(); personForm(state, person); }, 'btn', 'edit'),
        button(t('remove'), () => { update((s) => removePerson(s, person.id)); close(); }, 'btn danger', 'trash'),
        button(t('close'), close, 'btn ghost')));
  });
}

/** Group manager: add, rename, recolour, reorder, delete. */
export function groupManager(getState) {
  return openDialog(t('groups'), (close) => {
    const root = h('div', { class: 'menu' });
    const render = () => {
      const s = getState(); root.replaceChildren(); root.append(h('h2', {}, t('groups')));
      s.groups.forEach((g, i) => {
        const nm = h('input', { type: 'text', maxlength: 30, value: g.name, 'aria-label': t('rename') });
        nm.addEventListener('change', () => { update((x) => updateGroup(x, g.id, { name: nm.value })); render(); });
        const col = h('div', { class: 'colors', role: 'radiogroup', 'aria-label': t('color') }, GROUP_COLORS.map((c) => {
          const b = h('button', { type: 'button', class: `swatch c-${c}`, role: 'radio', 'aria-checked': String(c === g.color), 'aria-label': t('c.' + c) });
          b.addEventListener('click', () => { update((x) => updateGroup(x, g.id, { color: c })); render(); }); return b;
        }));
        const up = button(t('moveUp'), () => { update((x) => moveGroup(x, g.id, i - 1)); render(); }, 'icon-btn', 'up'); up.disabled = i === 0; up.setAttribute('aria-label', t('moveUp') + ' ' + g.name);
        const dn = button(t('moveDown'), () => { update((x) => moveGroup(x, g.id, i + 1)); render(); }, 'icon-btn', 'down'); dn.disabled = i === s.groups.length - 1; dn.setAttribute('aria-label', t('moveDown') + ' ' + g.name);
        const del = button(t('remove'), () => { update((x) => deleteGroup(x, g.id)); render(); }, 'icon-btn danger', 'trash'); del.disabled = s.groups.length < 2; del.setAttribute('aria-label', t('deleteGroup') + ': ' + g.name); del.title = t('deleteGroup');
        root.append(h('div', { class: 'grp-row' }, nm, col, h('div', { class: 'row-end' }, up, dn, del)));
      });
      root.append(h('div', { class: 'row-end' }, button(t('addGroup'), () => { update((x) => addGroup(x, t('addGroup'))); render(); }, 'btn', 'plus'), button(t('close'), close, 'btn primary')));
    };
    render(); return root;
  });
}
