import test from 'node:test';
import assert from 'node:assert/strict';
import { exportBackup, importBackup, mergeStates } from '../web/js/backup.js';
import * as M from '../web/js/model.js';
import { AVATARS } from '../web/js/avatarList.js';

let s = M.emptyState(); s = M.addPerson(s, { name: 'משה כהן', phones: ['050-123 4567'], group: 'g-family', action: 'sms', avatar: 'cat' });
s = M.addPerson(s, { name: 'Dana', emails: ['d@x.io'], group: 'g-work' });
const FAST = 2000;   // few iterations: speed only, the format is the same

test('export -> import round-trips the whole state', async () => {
  const text = await exportBackup(s, 'secret1', FAST); assert.ok(text.startsWith('MYMAN1:')); assert.ok(!text.includes('Dana'));
  assert.deepEqual(await importBackup(text, 'secret1'), s);
});
test('wrong password, damaged or foreign text are rejected with a clear reason', async () => {
  const text = await exportBackup(s, 'secret1', FAST);
  await assert.rejects(importBackup(text, 'nope!!'), /password/);
  await assert.rejects(importBackup(text.slice(0, -6) + 'AAAAAA', 'secret1'), /password|format/);
  for (const bad of ['', 'hello', 'MYMAN1:', 'MYMAN1:@@@', 'MYMAN1:' + btoa('{"i":5,"s":"","n":"","c":""}')]) await assert.rejects(importBackup(bad, 'secret1'), /format/);
  await assert.rejects(exportBackup(s, '123', FAST), /weak/);
});
test('import sanitises hostile content', async () => {
  const evil = { groups: [{ id: 'x', name: 'G' }], people: [{ id: 'p', name: '<b>x</b>', avatar: '../../x', phones: ['abc'] }] };
  const out = await importBackup(await exportBackup(evil, 'secret1', FAST), 'secret1');
  assert.ok(AVATARS.includes(out.people[0].avatar)); assert.deepEqual(out.people[0].phones, []);
});
test('merge keeps current data, adds only new people/groups, remaps groups', () => {
  let cur = M.emptyState(); cur = M.addPerson(cur, { name: 'Moshe', phones: ['0501234567'], group: 'g-family' });
  let inc = M.emptyState(); inc = M.addPerson(inc, { name: 'Moshe Cohen', phones: ['+972 50-123-4567'], group: 'g-family' }); inc = M.addPerson(inc, { name: 'Avi', phones: ['052 1112222'], group: 'g-work' });
  inc = M.addGroup(inc, 'Neighbours'); inc = M.addPerson(inc, { name: 'Rina', phones: ['053 3334444'], group: inc.groups[3].id });
  const out = mergeStates(cur, inc);
  assert.deepEqual(out.people.map((p) => p.name), ['Moshe', 'Avi', 'Rina']); assert.equal(out.groups.length, 4);
  assert.equal(out.people[1].group, 'g-work'); assert.equal(out.people[2].group, inc.groups[3].id);
  assert.equal(cur.people.length, 1, 'inputs untouched');
});

test('merging a backup keeps local designs and settings and adds new designs', async () => {
  const { mergeStates } = await import('../web/js/backup.js');
  let cur = M.setRegion(M.addDesign(M.emptyState(), { name: 'Mine', theme: 'dark' }), '44'); const inc = M.addDesign(M.addDesign(M.emptyState(), { name: 'Mine', theme: 'sunset' }), { name: 'Theirs', theme: 'ocean' });
  const out = mergeStates(cur, inc); assert.deepEqual(out.designs.map((d) => d.name), ['Mine', 'Theirs']); assert.equal(out.designs[0].theme, 'dark'); assert.equal(out.settings.region, '44');
});
