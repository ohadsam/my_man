import test from 'node:test';
import assert from 'node:assert/strict';
import { uriFor, waNumber } from '../web/js/actions.js';
const p = { phones: ['050-123 4567'], emails: ['a@b.co'] };
test('waNumber: local 0-prefix, +, 00, already international', () => {
  assert.equal(waNumber('050-123 4567'), '972501234567'); assert.equal(waNumber('+1 (415) 555-0100'), '14155550100');
  assert.equal(waNumber('00447700900123'), '447700900123'); assert.equal(waNumber('972501234567'), '972501234567'); assert.equal(waNumber(''), '');
  assert.equal(waNumber('050 1234567', '44'), '44501234567');
});
test('uriFor builds the right link per action and null when data is missing', () => {
  assert.equal(uriFor('call', p), 'tel:0501234567'); assert.equal(uriFor('sms', p), 'sms:0501234567'); assert.equal(uriFor('email', p), 'mailto:a@b.co');
  for (const a of ['whatsapp', 'whatsappCall', 'whatsappVideo']) assert.equal(uriFor(a, p), 'https://wa.me/972501234567');
  assert.equal(uriFor('call', { phones: [], emails: [] }), null); assert.equal(uriFor('email', { phones: ['1'], emails: [] }), null); assert.equal(uriFor('nope', p), null);
});

test('country code is configurable: 0-numbers use it, + numbers never change', async () => {
  const { uriFor } = await import('../web/js/actions.js');
  const p = { phones: ['050-123 4567'], emails: [] };
  assert.equal(uriFor('whatsapp', p), 'https://wa.me/972501234567'); assert.equal(uriFor('whatsapp', p, '1'), 'https://wa.me/1501234567');
  assert.equal(uriFor('whatsapp', { phones: ['+44 7700 900123'], emails: [] }, '1'), 'https://wa.me/447700900123');
});
