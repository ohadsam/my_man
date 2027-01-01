import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.navigator ??= { language: 'he' };
const { STRINGS, t } = await import('../web/js/i18n.js');
const { DESTINATIONS, SECTIONS, searchAll, visible } = await import('../web/js/destinations.js');
test('every destination has a title, a subtitle and keywords in both languages and a known section', () => {
  const ids = new Set();
  for (const d of DESTINATIONS) {
    assert.ok(!ids.has(d.id), 'unique id ' + d.id); ids.add(d.id); assert.ok(SECTIONS.includes(d.section), d.id + ' section');
    for (const k of [d.title, d.sub, d.keys]) for (const l of ['he', 'en']) assert.ok(STRINGS[l][k], `${d.id}: ${k} missing in ${l}`);
  }
  for (const s of SECTIONS) assert.ok(STRINGS.he['sec.' + s] && STRINGS.en['sec.' + s], 'section title ' + s);
});
test('browser build hides phone-only destinations', () => { assert.ok(visible(false).every((d) => !d.native)); assert.ok(visible(true).length > visible(false).length); });
const state = { people: [{ name: 'Dana', phones: ['0541234567'] }, { name: 'משה כהן', phones: [] }], groups: [{ id: 'g', name: 'Family' }] };
const find = (q, native = true) => searchAll(state, q, t, native);
test('search finds people, groups and settings in either language, whatever the app language', () => {
  assert.deepEqual(find('dan').people.map((p) => p.name), ['Dana']); assert.deepEqual(find('054123').people.map((p) => p.name), ['Dana']);
  assert.deepEqual(find('כהן').people.map((p) => p.name), ['משה כהן']); assert.deepEqual(find('fam').groups.map((g) => g.name), ['Family']);
  assert.ok(find('widget').dests.some((d) => d.id === 'widgets')); assert.ok(find('ווידג').dests.some((d) => d.id === 'widgets'));
  assert.ok(find('גיבוי').dests.some((d) => d.id === 'backup')); assert.ok(find('backup').dests.some((d) => d.id === 'backup'));
  assert.ok(find('dark').dests.some((d) => d.id === 'look')); assert.ok(find('גודל טקסט').dests.some((d) => d.id === 'look'));
  assert.ok(find('bluetooth').dests.some((d) => d.id === 'cars')); assert.ok(!find('bluetooth', false).dests.some((d) => d.id === 'cars'));
  assert.deepEqual(find('   '), { people: [], groups: [], dests: [] }); assert.deepEqual(find('zzzzqq').dests, []);
});
