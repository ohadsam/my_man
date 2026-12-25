import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WIDGET_THEMES, WIDGET_SIZES, MAX_WIDGET_TITLE, normColor, customLook } from '../web/js/widgetThemes.js';
import * as M from '../web/js/model.js';

const kt = readFileSync('android/app/src/main/kotlin/com/ohadsam/myman/WidgetStyle.kt', 'utf8');

test('web and Android widget themes are identical (ids, order, colours)', () => {
  const rows = [...kt.matchAll(/Theme\("(\w+)", (null|0xFF[0-9A-F]{6}\.toInt\(\)), (null|0xFF[0-9A-F]{6}\.toInt\(\)), (null|0xFF[0-9A-F]{6}\.toInt\(\))/g)]
    .map((m) => ({ id: m[1], ink: m[2], muted: m[3], accent: m[4] }));
  assert.deepEqual(rows.map((r) => r.id), WIDGET_THEMES.map((x) => x.id));
  const hex = (v) => (v === 'null' ? null : '#' + v.slice(4, 10));
  rows.forEach((r, i) => { if (r.id === 'auto') return; const w = WIDGET_THEMES[i]; assert.equal(hex(r.ink), w.ink.toUpperCase(), r.id); assert.equal(hex(r.muted), w.muted.toUpperCase(), r.id); assert.equal(hex(r.accent), w.accent.toUpperCase(), r.id); });
  assert.match(kt, new RegExp(`MAX_TITLE = ${MAX_WIDGET_TITLE}`)); assert.match(kt, /SIZE_COMPACT = "compact"/); assert.deepEqual(WIDGET_SIZES, ['comfortable', 'compact']);
});

test('saved designs are sanitised and survive backup-shaped round trips', () => {
  let s = M.emptyState(); const g = s.groups[0].id;
  s = M.addDesign(s, { name: ' Family big ', theme: 'ocean', size: 'compact', pinned: g, title: 'x'.repeat(50), mode: 'folders' });
  assert.equal(s.designs.length, 1); assert.equal(s.designs[0].name, 'Family big'); assert.equal(s.designs[0].title.length, MAX_WIDGET_TITLE);
  s = M.addDesign(s, { name: 'Bad', theme: 'neon', size: 'huge', pinned: 'ghost', mode: 'x' }); const d = s.designs[1];
  assert.deepEqual([d.theme, d.size, d.pinned, d.mode], ['auto', 'comfortable', '', 'tabs']);
  assert.equal(M.addDesign(s, { name: '' }).designs.length, 2);
  const again = M.sanitize(JSON.parse(JSON.stringify(s))); assert.deepEqual(again.designs, s.designs);
  const noGroup = M.sanitize({ ...s, groups: [{ id: 'other', name: 'O', color: 'teal' }] }); assert.equal(noGroup.designs[0].pinned, '');
  assert.equal(M.removeDesign(s, s.designs[0].id).designs.length, 1);
  for (let i = 0; i < 30; i++) s = M.addDesign(s, { name: 'd' + i }); assert.ok(s.designs.length <= 12);
});

test('own colour: strict #RRGGBB, readable text chosen by brightness, same table as Android', () => {
  assert.equal(normColor(' #2f6fed '), '#2F6FED'); for (const bad of ['', 'red', '#12345', '#GGGGGG', '#1234567', null, undefined, 5]) assert.equal(normColor(bad), '');
  const l = customLook('#FFFFFF'); assert.deepEqual([l.dark, l.ink, l.muted, l.accent], [false, '#1B1F3B', '#565A78', '#C8412F']);
  const d = customLook('#102030'); assert.deepEqual([d.dark, d.ink, d.muted, d.accent], [true, '#FFFFFF', '#E3E6F5', '#FFFFFF']);
  assert.equal(customLook('#FFD166').dark, false); assert.equal(customLook('#C8412F').dark, true); assert.equal(customLook('#999999').dark, true); assert.equal(customLook('#AAAAAA').dark, false);
  for (const c of ['0xFF1B1F3B', '0xFF565A78', '0xFFC8412F', '0xFFE3E6F5']) assert.ok(kt.includes(c), c);                       // the same four colours are in WidgetStyle.kt
  assert.match(kt, /> 0\.6/); assert.match(kt, /0\.299 \* r \+ 0\.587 \* g \+ 0\.114 \* b/);
});
test('designs keep the own colour and drop a bad one', () => {
  let s = M.addDesign(M.emptyState(), { name: 'Blue', color: '#2f6fed' }); assert.equal(s.designs[0].color, '#2F6FED');
  s = M.addDesign(s, { name: 'Bad', color: 'javascript:1' }); assert.equal(s.designs[1].color, '');
  assert.deepEqual(M.sanitize(JSON.parse(JSON.stringify(s))).designs, s.designs);
});
