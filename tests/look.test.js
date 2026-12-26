import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MODES, ACCENTS } from '../web/js/appLook.js';

const css = readFileSync('web/css/app.css', 'utf8');
const lum = (hex) => { const v = parseInt(hex.slice(1), 16); const c = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const base = (sel) => css.match(new RegExp(`${sel}\\s*\\{([^}]*)\\}`))[1];
const full = (h) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h);
const v = (block, name) => full(base0(block, name));
const base0 = (block, name) => block.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{3,6})\\b`))[1];
const light = base(':root'); const dark = base('\\[data-theme=dark\\]');

test('every accent preset is readable as text and as a button in light and dark', () => {
  assert.deepEqual(ACCENTS.length, 7); assert.deepEqual(MODES, ['auto', 'light', 'dark']);
  for (const a of ACCENTS) {
    const l = a === 'coral' ? v(light, 'primary') : css.match(new RegExp(`\\[data-accent=${a}\\]\\s*\\{\\s*--primary:\\s*(#[0-9A-Fa-f]{6})`))[1];
    const d = a === 'coral' ? v(dark, 'primary') : css.match(new RegExp(`\\[data-accent=${a}\\]\\[data-theme=dark\\]\\s*\\{\\s*--primary:\\s*(#[0-9A-Fa-f]{6})`))[1];
    for (const [name, p, onP, card, bg] of [['light', l, v(light, 'on-primary'), v(light, 'card'), v(light, 'bg')], ['dark', d, v(dark, 'on-primary'), v(dark, 'card'), v(dark, 'bg')]]) {
      assert.ok(ratio(p, onP) >= 4.5, `${a}/${name}: button text ${ratio(p, onP).toFixed(2)}`); assert.ok(ratio(p, card) >= 4.5, `${a}/${name}: on card ${ratio(p, card).toFixed(2)}`); assert.ok(ratio(p, bg) >= 4.5, `${a}/${name}: on page ${ratio(p, bg).toFixed(2)}`);
    }
  }
});
