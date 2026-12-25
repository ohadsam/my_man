import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../web/js/model.js';
import { AVATARS } from '../web/js/avatarList.js';

const base = () => M.emptyState();
const add = (s, name, extra = {}) => M.addPerson(s, { name, phones: ['050-123 4567'], group: 'g-family', ...extra });

test('sanitize survives garbage and always yields >= 1 group', () => {
  for (const bad of [null, 5, 'x', [], {}, { groups: 'no', people: 7 }, { groups: [{ name: '' }] }]) {
    const s = M.sanitize(bad); assert.ok(s.groups.length >= 1); assert.deepEqual(s.people, []);
  }
});
test('sanitize strips control/bidi chars, bad avatar/group/action, duplicate ids, junk phones/emails', () => {
  const s = M.sanitize({ groups: [{ id: 'a', name: 'G\u202e', color: 'bogus' }, { id: 'a', name: 'dup' }], people: [
    { id: 'x', name: ' Moshe\u0000 ', phones: ['050-1234567', 'abc', ''], emails: ['nope', 'a@b.co'], avatar: '../../etc', group: 'zzz', action: 'email' },
    { id: 'x', name: 'dup id' }, { name: '' }, null] });
  assert.equal(s.groups.length, 1); assert.equal(s.groups[0].name, 'G'); assert.equal(s.groups[0].color, 'coral');
  assert.equal(s.people.length, 1); const p = s.people[0];
  assert.equal(p.name, 'Moshe'); assert.deepEqual(p.phones, ['0501234567']); assert.deepEqual(p.emails, ['a@b.co']);
  assert.ok(AVATARS.includes(p.avatar)); assert.equal(p.group, 'a'); assert.equal(p.action, 'email');
});
test('default action falls back to something the person can actually do', () => {
  let s = M.addPerson(base(), { name: 'Dana', emails: ['d@x.io'], action: 'call' });
  assert.equal(s.people[0].action, 'email');
  s = M.updatePerson(s, s.people[0].id, { phones: ['0501112222'], action: 'whatsappVideo' });
  assert.equal(s.people[0].action, 'whatsappVideo');
  assert.deepEqual(M.availableActions({ phones: [], emails: [] }), []);
});
test('add / update / remove are immutable', () => {
  const s0 = base(); const s1 = add(s0, 'Moshe'); assert.equal(s0.people.length, 0); assert.equal(s1.people.length, 1);
  const id = s1.people[0].id; const s2 = M.updatePerson(s1, id, { name: 'Moshe C' }); assert.equal(s1.people[0].name, 'Moshe'); assert.equal(s2.people[0].name, 'Moshe C');
  assert.equal(M.removePerson(s2, id).people.length, 0);
  assert.equal(add(s0, '   ').people.length, 0);
});
test('movePerson: across groups and reordering inside a group', () => {
  let s = base(); for (const n of ['A', 'B', 'C']) s = add(s, n); const [a, b, c] = s.people.map((p) => p.id);
  s = M.movePerson(s, c, 'g-family', 0); assert.deepEqual(M.peopleIn(s, 'g-family').map((p) => p.name), ['C', 'A', 'B']);
  s = M.movePerson(s, a, 'g-family'); assert.deepEqual(M.peopleIn(s, 'g-family').map((p) => p.name), ['C', 'B', 'A']);
  s = M.movePerson(s, b, 'g-work', 0); assert.deepEqual(M.peopleIn(s, 'g-work').map((p) => p.name), ['B']);
  assert.equal(M.movePerson(s, b, 'nope'), s); assert.equal(M.movePerson(s, 'nope', 'g-work'), s);
  assert.equal(s.people.length, 3);
});
test('groups: add, rename, recolour, reorder; deleting keeps people; last group is protected', () => {
  let s = add(base(), 'A'); s = M.addGroup(s, 'Neighbours'); assert.equal(s.groups.length, 4);
  const gid = s.groups[3].id; s = M.updateGroup(s, gid, { name: 'Hood', color: 'green' }); assert.equal(s.groups[3].name, 'Hood');
  s = M.updateGroup(s, gid, { name: '' }); assert.equal(s.groups[3].name, 'Hood', 'empty rename ignored');
  s = M.moveGroup(s, gid, 0); assert.equal(s.groups[0].id, gid);
  s = M.deleteGroup(s, 'g-family'); assert.equal(s.people[0].group, s.groups[0].id); assert.equal(s.people.length, 1);
  let t = M.sanitize({ groups: [{ id: 'only', name: 'Only' }], people: [] }); assert.equal(M.deleteGroup(t, 'only'), t);
});
test('search: name, niqqud/case-insensitive, phone digits', () => {
  let s = add(base(), 'משה כהן'); s = add(s, 'Dana Levi', { phones: ['+972 54-987 6543'] });
  assert.equal(M.search(s, 'מֹשֶׁה')[0]?.name, 'משה כהן'); assert.equal(M.search(s, 'dana')[0]?.name, 'Dana Levi');
  assert.equal(M.search(s, '9876543')[0]?.name, 'Dana Levi'); assert.equal(M.search(s, '').length, 0); assert.equal(M.search(s, '12').length, 0);
});
test('limits hold', () => { let s = base(); for (let i = 0; i < 40; i++) s = M.addGroup(s, 'g' + i); assert.equal(s.groups.length, M.LIMITS.groups); });
test('driving-mode flag: defaults off, only literal true turns it on, survives updates', () => {
  let s = add(base(), 'A'); assert.equal(s.people[0].drive, false);
  s = M.updatePerson(s, s.people[0].id, { drive: true }); assert.equal(s.people[0].drive, true);
  s = M.updatePerson(s, s.people[0].id, { name: 'A2' }); assert.equal(s.people[0].drive, true);
  assert.equal(M.sanitize({ groups: [{ id: 'g', name: 'G' }], people: [{ id: 'p', name: 'X', drive: 'yes' }] }).people[0].drive, false);
});
test('default avatar is stable per name and legacy ids stay valid', () => {
  assert.equal(M.defaultAvatar('Dana'), M.defaultAvatar('Dana')); assert.ok(M.AVATAR_IDS.includes('adult-neutral'));
  let s = M.addPerson(base(), { name: 'Dana', phones: ['0501112222'], avatar: 'adult-neutral' }); assert.equal(s.people[0].avatar, 'adult-neutral');
  s = M.addPerson(s, { name: 'Dana2', phones: ['0501112223'] }); assert.ok(AVATARS.includes(s.people[1].avatar));
});

test('region setting is sanitised and survives sanitize/merge', async () => {
  assert.equal(M.sanitizeRegion('+44'), '44'); assert.equal(M.sanitizeRegion('0097'), '97'); assert.equal(M.sanitizeRegion('abc'), '972'); assert.equal(M.sanitizeRegion('123456'), '1234'); assert.equal(M.sanitizeRegion(null), '972');
  let s = M.setRegion(M.emptyState(), '1'); assert.equal(M.sanitize(JSON.parse(JSON.stringify(s))).settings.region, '1'); assert.equal(M.sanitize({ groups: s.groups }).settings.region, '972');
});
