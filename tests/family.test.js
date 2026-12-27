import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeDesign, decodeDesign, designMessage, inviteMessage, setupState, APK_URL } from '../web/js/family.js';
import { emptyState } from '../web/js/model.js';

const design = { id: 'd-1', name: 'עיצוב סבתא', theme: 'sunset', size: 'large', pinned: 'g-family', title: 'משפחה', mode: 'folders', color: '#336699' };
const tr = (k) => ({ designMsg: 'Design: {n}', inviteMsg: 'Hello' })[k];

test('a design survives the trip, without group or id, and is re-validated', () => {
  const code = encodeDesign(design); assert.match(code, /^MYMAN-DESIGN:[A-Za-z0-9_-]+$/);
  const d = decodeDesign(`hello there\n${code}\nthanks`, ['g-family']);
  assert.equal(d.name, 'עיצוב סבתא'); assert.equal(d.color, '#336699'); assert.equal(d.pinned, ''); assert.notEqual(d.id, 'd-1');
});
test('junk, tampering and oversize give null, never an exception', () => {
  assert.equal(decodeDesign('nothing here'), null); assert.equal(decodeDesign('MYMAN-DESIGN:!!!!'), null); assert.equal(decodeDesign('MYMAN-DESIGN:AAAA'), null);
  const evil = 'MYMAN-DESIGN:' + Buffer.from(JSON.stringify({ name: '<img onerror=x>\u202e', theme: 'x', color: 'red', size: 9 })).toString('base64url');
  const d = decodeDesign(evil); assert.ok(d); assert.equal(d.theme, 'auto'); assert.equal(d.color, ''); assert.ok(!/[\u202e]/.test(d.name));
  assert.equal(decodeDesign('MYMAN-DESIGN:' + 'A'.repeat(5000)), null);
});
test('messages carry the code / the download link', () => {
  assert.ok(designMessage(design, tr).includes(encodeDesign(design))); assert.ok(designMessage(design, tr).startsWith('Design: עיצוב סבתא'));
  assert.ok(inviteMessage(tr).endsWith(APK_URL)); assert.ok(APK_URL.startsWith('https://github.com/ohadsam/my_man/'));
});
test('setup for a relative leaves out cars, contact links and personal choices', () => {
  const s = { ...emptyState({ family: 'a', friends: 'b', work: 'c' }), cars: [{ id: 'c1', name: 'x' }], designs: [design], people: [{ id: 'p1', name: 'A', contactKey: 'k9', phones: ['050'], group: 'g-family' }], settings: { region: '44', secret: 1 } };
  const a = setupState(s); assert.deepEqual(a.cars, []); assert.equal(a.people[0].contactKey, ''); assert.deepEqual(a.settings, { region: '44' }); assert.equal(a.designs.length, 1);
  const b = setupState(s, { people: false, designs: false }); assert.equal(b.people.length, 0); assert.equal(b.designs.length, 0);
});
