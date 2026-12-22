import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.navigator ??= { language: 'he' };
const { STRINGS } = await import('../web/js/i18n.js');
test('he and en have the same keys (parity)', () => { assert.deepEqual(Object.keys(STRINGS.he).sort(), Object.keys(STRINGS.en).sort()); });
