import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanPrefs, sortPeople, toggleIn, toggleColumn, columnGroups, defaultPrefs } from '../web/js/viewPrefs.js';
const G = ['a', 'b', 'c', 'd'];
test('cleanPrefs: garbage becomes defaults, unknown groups are dropped, lists are capped', () => {
  assert.deepEqual(cleanPrefs(null, G), defaultPrefs()); assert.deepEqual(cleanPrefs('x', G), defaultPrefs());
  const p = cleanPrefs({ view: 'columns', sort: 'az', density: 'compact', collapsed: ['a', 'zzz', 'a'], columns: ['a', 'b', 'c', 'd', 'q'] }, G);
  assert.deepEqual([p.view, p.sort, p.density, p.collapsed], ['columns', 'az', 'compact', ['a']]); assert.equal(p.columns.length, 3);
  assert.equal(cleanPrefs({ view: '<b>', sort: {} }, G).view, 'tabs');
});
test('sortPeople: manual keeps order, az/za use Hebrew+English collation, newest reverses, input is not mutated', () => {
  const l = [{ name: 'Dana' }, { name: 'אבי' }, { name: 'Avi' }, { name: 'bob' }]; const before = JSON.stringify(l);
  assert.deepEqual(sortPeople(l, 'manual'), l); assert.deepEqual(sortPeople(l, 'az').map((x) => x.name), ['אבי', 'Avi', 'bob', 'Dana']);
  assert.deepEqual(sortPeople(l, 'newest').map((x) => x.name), ['bob', 'Avi', 'אבי', 'Dana']);
  const az = sortPeople(l, 'az').map((x) => x.name); assert.deepEqual(sortPeople(l, 'za').map((x) => x.name), [...az].reverse()); assert.equal(az.indexOf('Avi') < az.indexOf('bob'), true);
  assert.equal(JSON.stringify(l), before);
});
test('columns: default is the first two groups; toggling adds/removes, keeps at least one and at most three', () => {
  const p = defaultPrefs(); assert.deepEqual(columnGroups(p, G), ['a', 'b']);
  let q = toggleColumn(p, 'c', G); assert.deepEqual(q.columns, ['a', 'b', 'c']); q = toggleColumn(q, 'd', G); assert.deepEqual(q.columns, ['b', 'c', 'd']);
  q = toggleColumn({ ...p, columns: ['a'] }, 'a', G); assert.deepEqual(q.columns, ['a']);   // cannot remove the last one
  assert.deepEqual(toggleIn(['a'], 'a'), []); assert.deepEqual(toggleIn([], 'a'), ['a']);
});
