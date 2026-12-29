// Home screen: group tabs, the people list (drag handle + burger per person), add-person and group buttons.
import { h, setChildren, button as btn } from '../util.js';
import { t } from '../i18n.js';
import { icon } from '../icons.js';
import { getState, update, subscribe } from '../store.js';
import { peopleIn, movePerson, search, availableActions } from '../model.js';
import { personAvatar } from './avatar.js';
import { contactPicker } from './contacts.js';
import { settingsDialog } from './settings.js';
import { native, onNativeEvent } from '../native.js';
import { openPermissions, missingNow } from './permissions.js';
import { run } from '../actions.js';
import { getUpdate, onUpdate, installNow } from '../updates.js';
import { burst } from '../motion.js';
import { countsFor, totalOf, indicatorSettings, onIndicators } from '../indicators.js';
import { play } from '../sound.js';
import { actionAt } from '../timeAction.js';
import { quietDue, readSkip, todayKey } from '../lastSeen.js';
import { upcoming, daysUntil } from '../birthday.js';
import { maybeWelcome } from './welcome.js';
import { openFamily } from './family.js';
import { activeSeason, SEASONS } from '../seasons.js';
import { personForm, personMenu, groupManager, quickDial } from './dialogs.js';

let active = null;
let quietLast = {};                      // personId -> last call time (phone only; read again whenever the app comes back)
const skipRaw = () => { try { return localStorage.getItem('myman.quietSkip') ?? ''; } catch { return ''; } };
let lastRead = 0;
const readLast = (force) => { if (!native || !getState().settings?.quietDays || (!force && Date.now() - lastRead < 30000)) return; lastRead = Date.now(); try { quietLast = native.lastContacts(); } catch { quietLast = {}; } };
let query = '';   // in-app search (people from every group); filters reset on reload, like the owner's rules say

export function renderHome(root) {
  const season = activeSeason(); if (season) document.documentElement.dataset.season = season; else delete document.documentElement.dataset.season;
  const draw = () => {
    const s = getState(); if (!s.groups.some((g) => g.id === active)) active = s.groups[0].id;
    const grouped = peopleIn(s, active); const list = query ? search(s, query) : grouped;
    const tabs = h('div', { class: 'tabs', role: 'tablist', 'aria-label': t('groups') }, s.groups.map((g) => {
      const b = h('button', { type: 'button', class: `tab c-${g.color}`, role: 'tab', id: 'tab-' + g.id, 'data-group': g.id, 'aria-selected': String(g.id === active), 'aria-controls': 'panel' },
        h('span', { class: `dot c-${g.color}` }), h('span', { class: 'tab-name' }, g.name), h('span', { class: 'count' }, peopleIn(s, g.id).length));
      b.addEventListener('click', () => { active = g.id; draw(); }); return b;
    }));
    const manage = h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('groups'), title: t('groups') }, icon('folder'));
    manage.addEventListener('click', () => groupManager(getState));
    const cog = h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('settings'), title: t('settings') }, icon('sliders'));
    cog.addEventListener('click', settingsDialog);
    const drive = native ? h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('driveMode'), title: t('driveMode') }, icon('car')) : null;
    drive?.addEventListener('click', () => native.openDriving());
    const add = h('button', { type: 'button', class: 'btn primary' }, icon('plus'), h('span', {}, t('add')));
    add.addEventListener('click', () => personForm(getState(), null, { group: active }));
    const fromContacts = native ? h('button', { type: 'button', class: 'btn' }, h('span', {}, t('fromContacts'))) : null;
    fromContacts?.addEventListener('click', () => contactPicker(getState(), active));
    const gaps = native ? missingNow() : [];
    const permBanner = gaps.length ? h('div', { class: 'banner warn', role: 'status' }, h('span', {}, t('permBanner')), btn(t('permBannerGo'), 'btn primary', openPermissions)) : null;
    const bd = upcoming(s.people, new Date(), 3);
    const bdBanner = bd.length ? h('div', { class: 'banner', role: 'status' }, ...bd.map(({ person, days }) => {
      const wa = availableActions(person).includes('whatsapp') ? 'whatsapp' : person.action;
      return h('div', { class: 'bday-row' }, h('span', {}, `🎂 ${days === 0 ? t('birthdayToday') : t('birthdaySoon').replace('{n}', String(days))}: ${person.name}`),
        days === 0 ? btn(t('birthdayGreet'), 'btn primary', () => { play('happy'); run(person, wa); }) : null);
    })) : null;
    readLast();
    const due = native && getState().settings?.quietDays ? quietDue(s.people, quietLast, Date.now(), s.settings.quietDays, readSkip(skipRaw())) : null;
    const quietCard = due ? h('div', { class: 'banner quiet-card', role: 'status' }, h('span', {}, t('quietMsg').replace('{name}', due.person.name).replace('{n}', String(due.days))),
      h('div', { class: 'row-end' }, btn(t('a.' + actionAt(due.person)), 'btn primary', () => { play('pop'); run(due.person, actionAt(due.person)); }),
        btn(t('quietLater'), 'btn ghost', () => { try { localStorage.setItem('myman.quietSkip', JSON.stringify({ day: todayKey(), id: due.person.id })); } catch { /* blocked: it shows again */ } draw(); }))) : null;
    const ul = h('div', { class: 'panel', id: 'panel', role: 'tabpanel', 'aria-labelledby': 'tab-' + active }, h('ul', { class: query ? 'people searching' : 'people' }, list.map((p) => row(p, list))));
    const box = s.people.length >= 4 ? h('input', { type: 'search', class: 'find', value: query, placeholder: t('findPeople'), 'aria-label': t('findPeople'), autocomplete: 'off', maxlength: 40 }) : null;
    box?.addEventListener('input', () => {                       // update only the list so the keyboard stays open
      query = box.value; const found = query ? search(getState(), query) : peopleIn(getState(), active);
      const inner = ul.querySelector('ul'); inner.classList.toggle('searching', !!query); inner.replaceChildren(...found.map((p) => row(p, found))); tabbar.hidden = !!query;
      hint.textContent = query && !found.length ? t('noResults') : ''; hint.hidden = !hint.textContent;
    });
    const tabbar = h('div', { class: 'tabbar' }, tabs, manage); tabbar.hidden = !!query;
    const hint = h('p', { class: 'hint', role: 'status' }, query && !list.length ? t('noResults') : ''); hint.hidden = !hint.textContent;
    setChildren(root, h('main', { class: 'home' },
      h('header', { class: 'top' }, h('h1', {}, t('appName'), season ? h('span', { class: 'season', 'aria-hidden': 'true' }, SEASONS[season].emoji) : null), h('div', { class: 'row-end' }, fromContacts, add, drive, cog)),
      permBanner, bdBanner, quietCard, box, tabbar,
      getUpdate().state === 'available' ? h('div', { class: 'banner update', role: 'status' }, h('span', {}, `${t('updateBanner')} (${getUpdate().version})`), (() => { const b = h('button', { type: 'button', class: 'btn primary' }, t('installUpdate')); b.addEventListener('click', installNow); return b; })()) : null,
      s.people.length === 0 ? h('div', {}, h('p', { class: 'hint' }, t('empty')), btn(t('haveSetup'), 'btn', openFamily)) : !query && list.length === 0 ? h('p', { class: 'hint' }, t('emptyGroup')) : null, hint, ul));
  };
  const indLine = (p) => {
    const c = countsFor(p.id); if (p.quiet || !indicatorSettings().enabled || totalOf(c) === 0) return null;
    const part = (n, icon, key) => (n > 0 ? h('span', { role: 'img', title: `${n} ${t(key)}`, 'aria-label': `${n} ${t(key)}` }, `${icon} `, h('b', {}, String(n))) : null);
    return h('div', { class: 'ind-line', role: 'status' }, part(c.calls, '📞', 'indCalls'), part(c.sms, '✉', 'indSms'), part(c.wa, '🟢', 'indWa'));
  };
  const row = (p, list) => {
    const handle = h('button', { type: 'button', class: 'handle', 'aria-label': `${t('drag')}: ${p.name}`, title: t('drag') }, icon('drag'));
    const burger = h('button', { type: 'button', class: 'icon-btn', 'aria-label': `${t('menu')}: ${p.name}`, 'aria-haspopup': 'dialog' }, icon('burger'));
    burger.addEventListener('click', () => personMenu(getState(), p));
    const act = actionAt(p);
    const go = h('button', { type: 'button', class: 'chip-btn', 'aria-label': `${t('a.' + act)}: ${p.name}` }, t('a.' + act));
    const av = personAvatar(p);
    go.addEventListener('contextmenu', (e) => { e.preventDefault(); quickDial(p); });     // long-press on Android
    go.addEventListener('click', () => { play('pop'); av.play('happy'); run(p, act); });
    const li = h('li', { class: 'person', 'data-id': p.id }, handle, av,
      h('div', { class: 'info' }, h('span', { class: 'pname' }, p.name, daysUntil(p.birthday) === 0 ? h('span', { class: 'bday', role: 'img', 'aria-label': t('birthdayToday') }, ' 🎂') : null), go), burger, indLine(p));
    handle.addEventListener('keydown', (e) => {                       // keyboard alternative to dragging
      const i = list.indexOf(p); const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : null;
      if (to === null || to < 0 || to >= list.length) return; e.preventDefault();
      update((s) => movePerson(s, p.id, p.group, to > i ? to + 1 : to));
      requestAnimationFrame(() => root.querySelector(`[data-id="${p.id}"] .handle`)?.focus());
    });
    handle.addEventListener('pointerdown', (e) => startDrag(e, p, li, root));
    return li;
  };
  let belled = false;
  const ring = () => { const b = root.querySelector('.banner.update'); if (b && !belled) { belled = true; burst('bell-ring', b.querySelector('span') ?? b, 110); } };
  const seasonFx = () => { if (!season) return; try { if (sessionStorage.getItem('myman.seasonfx')) return; sessionStorage.setItem('myman.seasonfx', '1'); } catch { /* blocked: show it every load */ } const h1 = root.querySelector('h1'); if (h1) burst(SEASONS[season].effect, h1, 220); };
  subscribe(draw); onNativeEvent((n) => { if ((n === 'resume' || n === 'permissions') && root.isConnected) { readLast(true); draw(); } }); onUpdate(() => { draw(); ring(); }); onIndicators(draw); draw(); ring(); seasonFx(); setTimeout(maybeWelcome, 300);
}

/** Pointer-based drag: over a row = reorder before/after it; over a tab = move to that group (end). */
function startDrag(e, p, li, root) {
  if (e.button > 0) return; e.preventDefault();
  const handle = e.currentTarget; handle.setPointerCapture(e.pointerId); li.classList.add('dragging');
  let drop = null;                                                    // { group, index } or null
  const clear = () => { root.querySelectorAll('.drop-before,.drop-after,.drop-tab').forEach((n) => n.classList.remove('drop-before', 'drop-after', 'drop-tab')); };
  const move = (ev) => {
    clear(); drop = null;
    const at = document.elementFromPoint(ev.clientX, ev.clientY); if (!at) return;
    const tab = at.closest('.tab'); const row = at.closest('.person');
    if (tab) { tab.classList.add('drop-tab'); drop = { group: tab.dataset.group, index: null }; return; }
    if (row && row !== li) {
      const rect = row.getBoundingClientRect(); const after = ev.clientY > rect.top + rect.height / 2;
      const s = getState(); const target = s.people.find((x) => x.id === row.dataset.id); if (!target) return;
      const siblings = peopleIn(s, target.group).filter((x) => x.id !== p.id); const idx = siblings.findIndex((x) => x.id === target.id);
      row.classList.add(after ? 'drop-after' : 'drop-before'); drop = { group: target.group, index: after ? idx + 1 : idx };
    }
  };
  const end = (ev) => {
    handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', end); handle.removeEventListener('pointercancel', end);
    clear(); li.classList.remove('dragging');
    if (ev.type === 'pointerup' && drop) update((s) => movePerson(s, p.id, drop.group, drop.index ?? undefined));
  };
  handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
}
