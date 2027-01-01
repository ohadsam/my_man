// People screen: banners, a layout toolbar (view / sort / density), three views of the same people (tabs, all groups in sections, groups side by side),
// person cards with one big action, drag between groups in every view, and a round "add" button.
import { h, setChildren, button as btn } from '../util.js';
import { t } from '../i18n.js';
import { icon } from '../icons.js';
import { getState, update, subscribe } from '../store.js';
import { peopleIn, movePerson, search, availableActions } from '../model.js';
import { personAvatar } from './avatar.js';
import { contactPicker } from './contacts.js';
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
import { choiceSheet, actionSheet, row } from './sheets.js';
import { startDrag } from './drag.js';
import { readPrefs, writePrefs, cleanPrefs, sortPeople, toggleIn, toggleColumn, columnGroups, VIEWS, SORTS, MAX_COLUMNS } from '../viewPrefs.js';

export const ACTION_ICON = { call: 'phone', whatsapp: 'chat', whatsappCall: 'phone', whatsappVideo: 'video', sms: 'sms', email: 'mail' };
let pendingGroup = null;
/** Global search asks the People screen to show this group (applied on the next draw). */
export const focusGroup = (id) => { pendingGroup = id; };
const TIP_KEY = 'myman.tip.widgets';
const skipRaw = () => { try { return localStorage.getItem('myman.quietSkip') ?? ''; } catch { return ''; } };
const tipHidden = () => { try { return localStorage.getItem(TIP_KEY) === '1'; } catch { return true; } };
const VIEW_ICON = { tabs: 'folder', sections: 'layers', columns: 'columns' };

/** Mounts the screen into `root`; returns a function that removes every listener it added. */
export function mountPeople(root, nav) {
  let active = null, query = '', quietLast = {}, lastRead = 0, belled = false;
  let prefs = readPrefs(getState().groups.map((g) => g.id));
  const season = activeSeason();
  const readLast = (force) => { if (!native || !getState().settings?.quietDays || (!force && Date.now() - lastRead < 30000)) return; lastRead = Date.now(); try { quietLast = native.lastContacts(); } catch { quietLast = {}; } };
  const setPrefs = (patch) => { prefs = cleanPrefs({ ...prefs, ...patch }, getState().groups.map((g) => g.id)); writePrefs(prefs); draw(); };
  const groupIds = () => getState().groups.map((g) => g.id);

  const indLine = (p) => {
    const c = countsFor(p.id); if (p.quiet || !indicatorSettings().enabled || totalOf(c) === 0) return null;
    const part = (n, ic, key) => (n > 0 ? h('span', { role: 'img', title: `${n} ${t(key)}`, 'aria-label': `${n} ${t(key)}` }, `${ic} `, h('b', {}, String(n))) : null);
    return h('div', { class: 'ind-line', role: 'status' }, part(c.calls, '📞', 'indCalls'), part(c.sms, '✉', 'indSms'), part(c.wa, '🟢', 'indWa'));
  };

  /** One person. `mini` = the narrow card used in side-by-side columns. */
  const card = (p, list, mini) => {
    const manual = prefs.sort === 'manual';
    const handle = h('button', { type: 'button', class: 'handle', 'aria-label': `${t('drag')}: ${p.name}`, title: t('drag') }, icon('drag'));
    const more = h('button', { type: 'button', class: 'icon-btn more', 'aria-label': `${t('menu')}: ${p.name}`, 'aria-haspopup': 'dialog' }, icon('more'));
    more.addEventListener('click', () => personMenu(getState(), p));
    const act = actionAt(p);
    const go = h('button', { type: 'button', class: 'act', 'aria-label': `${t('a.' + act)}: ${p.name}` }, icon(ACTION_ICON[act] ?? 'phone'), h('span', { class: 'act-label' }, t('a.' + act)));
    const av = personAvatar(p, { motion: !mini });
    go.addEventListener('contextmenu', (e) => { e.preventDefault(); quickDial(p); });
    go.addEventListener('click', () => { play('pop'); av.play('happy'); run(p, act); });
    const li = h('li', { class: `person${mini ? ' mini' : ''}`, 'data-id': p.id },
      handle, av, h('div', { class: 'info' }, h('span', { class: 'pname' }, p.name, daysUntil(p.birthday) === 0 ? h('span', { class: 'bday', role: 'img', 'aria-label': t('birthdayToday') }, ' 🎂') : null), go), more, indLine(p));
    handle.addEventListener('keydown', (e) => {                       // keyboard alternative to dragging
      const i = list.indexOf(p); const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : null;
      if (to === null || to < 0 || to >= list.length || !manual) return; e.preventDefault();
      update((s) => movePerson(s, p.id, p.group, to > i ? to + 1 : to));
      requestAnimationFrame(() => root.querySelector(`[data-id="${p.id}"] .handle`)?.focus());
    });
    handle.addEventListener('pointerdown', (e) => startDrag(e, { person: p, li, root, getState, update, manual }));
    return li;
  };
  const listFor = (gid) => sortPeople(peopleIn(getState(), gid), prefs.sort);
  const ul = (people, mini) => h('ul', { class: 'people' }, people.map((p) => card(p, people, mini)));
  const emptyNote = (gid) => h('p', { class: 'hint small', 'data-drop-group': gid }, t('emptyGroup'));
  const groupHead = (g, n) => h('span', { class: 'ghead' }, h('span', { class: `dot c-${g.color}` }), h('span', { class: 'tab-name' }, g.name), h('span', { class: 'count' }, String(n)));

  // ---- the three views ----
  const tabsView = (s) => {
    const tabs = h('div', { class: 'tabs', role: 'tablist', 'aria-label': t('groups') }, s.groups.map((g) => {
      const b = h('button', { type: 'button', class: `tab c-${g.color}`, role: 'tab', id: 'tab-' + g.id, 'data-group': g.id, 'data-drop-group': g.id, 'aria-selected': String(g.id === active), 'aria-controls': 'panel' }, groupHead(g, peopleIn(s, g.id).length));
      b.addEventListener('click', () => { active = g.id; draw(); }); return b;
    }));
    const list = listFor(active);
    return h('div', { class: 'view-tabs' }, h('div', { class: 'tabbar' }, tabs),
      h('div', { class: 'panel', id: 'panel', role: 'tabpanel', 'aria-labelledby': 'tab-' + active, 'data-drop-group': active }, list.length ? ul(list) : emptyNote(active)));
  };
  const sectionsView = (s) => h('div', { class: 'view-sections' }, s.groups.map((g) => {
    const open = !prefs.collapsed.includes(g.id); const list = listFor(g.id);
    const head = h('button', { type: 'button', class: 'sec-head', 'aria-expanded': String(open), 'data-drop-group': g.id }, h('span', { class: open ? 'chev' : 'chev flip-rtl' }, icon(open ? 'down' : 'right')), groupHead(g, list.length));
    head.addEventListener('click', () => setPrefs({ collapsed: toggleIn(prefs.collapsed, g.id) }));
    return h('section', { class: 'sec', 'aria-label': g.name, 'data-drop-group': g.id }, head, open ? (list.length ? ul(list) : emptyNote(g.id)) : null);
  }));
  const columnsView = (s) => {
    const ids = columnGroups(prefs, groupIds()); const chips = h('div', { class: 'col-pick', role: 'group', 'aria-label': t('colsPick') }, s.groups.map((g) => {
      const on = ids.includes(g.id); const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(on) }, h('span', { class: `dot c-${g.color}` }), g.name);
      b.addEventListener('click', () => setPrefs(toggleColumn(prefs, g.id, groupIds()))); return b;
    }));
    const cols = h('div', { class: `cols n${ids.length}` }, ids.map((id) => { const g = s.groups.find((x) => x.id === id); const list = listFor(id);
      return h('section', { class: 'col', 'aria-label': g.name, 'data-drop-group': id }, h('h2', { class: 'col-head', 'data-drop-group': id }, groupHead(g, list.length)), list.length ? ul(list, true) : emptyNote(id)); }));
    return h('div', { class: 'view-columns' }, chips, h('p', { class: 'hint small' }, t('colsHint').replace('{n}', String(MAX_COLUMNS))), cols);
  };
  const searchView = (found) => h('div', { class: 'view-search' }, found.length ? ul(found) : h('p', { class: 'hint', role: 'status' }, t('noResults')));
  const bodyFor = (s) => (query ? searchView(search(s, query)) : prefs.view === 'sections' ? sectionsView(s) : prefs.view === 'columns' ? columnsView(s) : tabsView(s));

  // ---- toolbar ----
  const tool = (ic, label, onClick, extra = {}) => { const b = h('button', { type: 'button', class: 'tool', ...extra }, icon(ic), h('span', { class: 'tool-label' }, label)); b.addEventListener('click', onClick); return b; };
  const toolbar = (s) => {
    const viewLabel = { tabs: t('viewTabs'), sections: t('viewSections'), columns: t('viewColumns') }; const sortLabel = { manual: t('sortManual'), az: t('sortAz'), za: t('sortZa'), newest: t('sortNewest') };
    const view = tool(VIEW_ICON[prefs.view], viewLabel[prefs.view], () => choiceSheet(t('view'), VIEWS.map((v) => ({ id: v, label: viewLabel[v], sub: t('view.' + v), ic: VIEW_ICON[v] })), prefs.view, (v) => setPrefs({ view: v })), { 'aria-label': `${t('view')}: ${viewLabel[prefs.view]}` });
    const sort = tool('sort', sortLabel[prefs.sort], () => choiceSheet(t('sort'), SORTS.map((x) => ({ id: x, label: sortLabel[x] })), prefs.sort, (x) => setPrefs({ sort: x })), { 'aria-label': `${t('sort')}: ${sortLabel[prefs.sort]}` });
    const compact = prefs.density === 'compact';
    const dense = tool('compact', compact ? t('densityCompact') : t('densityComfortable'), () => setPrefs({ density: compact ? 'comfortable' : 'compact' }), { 'aria-pressed': String(compact), 'aria-label': t('density') });
    const groups = tool('folder', t('groups'), () => groupManager(getState), { 'aria-label': t('groups'), title: t('groups') });
    const all = prefs.view === 'sections' ? tool(prefs.collapsed.length ? 'expand' : 'collapse', prefs.collapsed.length ? t('expandAll') : t('collapseAll'), () => setPrefs({ collapsed: prefs.collapsed.length ? [] : groupIds() })) : null;
    return h('div', { class: 'toolbar', role: 'toolbar', 'aria-label': t('layout') }, view, sort, dense, all, groups);
  };

  // ---- banners ----
  const banners = (s) => {
    const out = [];
    const gaps = native ? missingNow() : [];
    if (gaps.length) out.push(h('div', { class: 'banner warn', role: 'status' }, h('span', {}, t('permBanner')), btn(t('permBannerGo'), 'btn primary', openPermissions)));
    const bd = upcoming(s.people, new Date(), 3);
    if (bd.length) out.push(h('div', { class: 'banner', role: 'status' }, ...bd.map(({ person, days }) => {
      const wa = availableActions(person).includes('whatsapp') ? 'whatsapp' : person.action;
      return h('div', { class: 'bday-row' }, h('span', {}, `🎂 ${days === 0 ? t('birthdayToday') : t('birthdaySoon').replace('{n}', String(days))}: ${person.name}`),
        days === 0 ? btn(t('birthdayGreet'), 'btn primary', () => { play('happy'); run(person, wa); }) : null);
    })));
    readLast();
    const due = native && s.settings?.quietDays ? quietDue(s.people, quietLast, Date.now(), s.settings.quietDays, readSkip(skipRaw())) : null;
    if (due) out.push(h('div', { class: 'banner quiet-card', role: 'status' }, h('span', {}, t('quietMsg').replace('{name}', due.person.name).replace('{n}', String(due.days))),
      h('div', { class: 'row-end' }, btn(t('a.' + actionAt(due.person)), 'btn primary', () => { play('pop'); run(due.person, actionAt(due.person)); }),
        btn(t('quietLater'), 'btn ghost', () => { try { localStorage.setItem('myman.quietSkip', JSON.stringify({ day: todayKey(), id: due.person.id })); } catch { /* blocked: it shows again */ } draw(); }))));
    if (getUpdate().state === 'available') out.push(h('div', { class: 'banner update', role: 'status' }, h('span', {}, `${t('updateBanner')} (${getUpdate().version})`), btn(t('installUpdate'), 'btn primary', installNow)));
    if (native && s.people.length > 0 && !tipHidden() && native.widgets().length === 0) {
      const close = h('button', { type: 'button', class: 'icon-btn tip-x', 'aria-label': t('tipHide') }, icon('close')); close.addEventListener('click', () => { try { localStorage.setItem(TIP_KEY, '1'); } catch { /* shows again */ } draw(); });
      out.push(h('div', { class: 'tip-card', role: 'region', 'aria-label': t('tipWidgetTitle') }, h('span', { class: 'tip-ic' }, icon('widgets')), h('div', { class: 'tip-tx' }, h('b', {}, t('tipWidgetTitle')), h('span', {}, t('tipWidgetText'))),
        btn(t('tipWidgetGo'), 'btn primary', () => nav.go('widgets')), close));
    }
    return out;
  };

  const addPerson = () => personForm(getState(), null, { group: active });
  const fab = () => { const b = h('button', { type: 'button', class: 'fab', 'aria-label': t('add') }, icon('plus'), h('span', { class: 'fab-label' }, t('add')));
    b.addEventListener('click', () => (native ? actionSheet(t('add'), (close) => [row({ ic: 'plus', title: t('add'), sub: t('addSub'), onClick: () => { close(); addPerson(); } }),
      row({ ic: 'user', title: t('fromContacts'), sub: t('fromContactsSub'), onClick: () => { close(); contactPicker(getState(), active); } })]) : addPerson())); return b; };

  let holder = null;
  function draw() {
    const s = getState(); if (pendingGroup && s.groups.some((g) => g.id === pendingGroup)) { active = pendingGroup; if (prefs.view === 'columns') prefs = { ...prefs, view: 'tabs' }; } pendingGroup = null;
    if (!s.groups.some((g) => g.id === active)) active = s.groups[0].id;
    prefs = cleanPrefs(prefs, groupIds());
    const empty = s.people.length === 0;
    const box = s.people.length >= 4 ? h('input', { type: 'search', class: 'find', value: query, placeholder: t('findPeople'), 'aria-label': t('findPeople'), autocomplete: 'off', maxlength: 40 }) : null;
    holder = h('div', { class: `body dens-${prefs.density}` }, empty ? null : bodyFor(s));
    box?.addEventListener('input', () => { query = box.value; setChildren(holder, bodyFor(getState())); });       // update only the list so the keyboard stays open
    setChildren(root, h('div', { class: 'screen people-screen' },
      ...banners(s), box, empty ? null : toolbar(s),
      empty ? h('div', { class: 'empty' }, personAvatar({ avatar: 'mum-tote', id: 'empty', name: '' }, { motion: false }), h('h2', {}, t('emptyTitle')), h('p', { class: 'hint' }, t('empty')),
        h('div', { class: 'empty-acts' }, btn(t('add'), 'btn primary', addPerson), native ? btn(t('fromContacts'), 'btn', () => contactPicker(getState(), active)) : null, btn(t('haveSetup'), 'btn', openFamily))) : holder,
      empty ? null : fab()));
  }
  const ring = () => { const b = root.querySelector('.banner.update'); if (b && !belled) { belled = true; burst('bell-ring', b.querySelector('span') ?? b, 110); } };
  const seasonFx = () => { if (!season) return; try { if (sessionStorage.getItem('myman.seasonfx')) return; sessionStorage.setItem('myman.seasonfx', '1'); } catch { /* blocked: show every load */ } const h1 = document.querySelector('h1'); if (h1) burst(SEASONS[season].effect, h1, 220); };
  const offs = [subscribe(draw), onNativeEvent((n) => { if ((n === 'resume' || n === 'permissions' || n === 'widgets') && root.isConnected) { readLast(true); draw(); } }), onUpdate(() => { draw(); ring(); }), onIndicators(draw)];
  draw(); ring(); seasonFx(); const w = setTimeout(maybeWelcome, 300);
  return () => { offs.forEach((f) => f()); clearTimeout(w); };
}
