import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WIDGET_THEMES, WIDGET_SIZES, MAX_WIDGET_TITLE } from '../web/js/widgetThemes.js';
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
