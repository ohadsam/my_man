import test from 'node:test';
import assert from 'node:assert/strict';
import { quietDue, cleanQuietDays, readSkip, todayKey } from '../web/js/lastSeen.js';
import { actionAt } from '../web/js/timeAction.js';
import { sanitizePerson, emptyState, sanitize, setQuietDays } from '../web/js/model.js';

const DAY = 86400000; const now = Date.UTC(2027, 0, 20, 12);
const P = (id, extra = {}) => ({ id, name: id, quiet: false, ...extra });
test('the person quiet for longest (at least N days) is suggested; never-called and muted people are not', () => {
  const people = [P('a'), P('b'), P('c'), P('d', { quiet: true }), P('e')];
  const last = { a: now - 3 * DAY, b: now - 20 * DAY, c: now - 40 * DAY, d: now - 90 * DAY };
  assert.deepEqual(quietDue(people, last, now, 14), { person: people[2], days: 40 });
  assert.equal(quietDue(people, last, now, 60), null);                   // nobody quiet that long (muted d is skipped)
  assert.equal(quietDue(people, last, now, 0), null);                    // switched off
  assert.equal(quietDue(people, last, now, 14, 'c').person.id, 'b');     // "later" skips today's choice
  assert.equal(quietDue(people, { a: 'x', b: now + DAY }, now, 1), null); // garbage and future dates are ignored
  assert.equal(quietDue(people, Object.create({ c: 1 }), now, 1), null);  // inherited keys are not data
});
test('allowed settings only, and "later" lasts one day', () => {
  assert.equal(cleanQuietDays('14'), 14); assert.equal(cleanQuietDays(5), 0); assert.equal(cleanQuietDays(undefined), 0);
  const d = new Date(2027, 0, 20, 9); const raw = JSON.stringify({ day: todayKey(d), id: 'c' });
  assert.equal(readSkip(raw, d), 'c'); assert.equal(readSkip(raw, new Date(2027, 0, 21, 9)), ''); assert.equal(readSkip('nonsense', d), ''); assert.equal(readSkip('{"day":1,"id":2}', d), '');
  assert.equal(setQuietDays(emptyState(), '30').settings.quietDays, 30); assert.equal(emptyState().settings.quietDays, 0);
  assert.equal(sanitize({ ...emptyState(), settings: { quietDays: 99 } }).settings.quietDays, 0);
});
test('different action in the morning / evening', () => {
  const at = (h) => new Date(2027, 0, 20, h, 0);
  const p = sanitizePerson({ name: 'Dana', phones: ['0541112222'], action: 'call', morning: 'whatsapp', evening: 'sms' }, ['g']);
  assert.deepEqual([p.morning, p.evening], ['whatsapp', 'sms']);
  for (const [h, want] of [[4, 'sms'], [5, 'whatsapp'], [11, 'whatsapp'], [12, 'call'], [17, 'call'], [18, 'sms'], [23, 'sms'], [0, 'sms']]) assert.equal(actionAt(p, at(h)), want, String(h));
  const q = sanitizePerson({ name: 'Eli', emails: ['e@x.io'], action: 'email', morning: 'call', evening: 'nonsense' }, ['g']);   // no phone: call is impossible
  assert.deepEqual([q.morning, q.evening], ['', '']); assert.equal(actionAt(q, at(8)), 'email');
  assert.equal(actionAt(sanitizePerson({ name: 'Z', phones: ['0541112222'] }, ['g']), at(8)), 'call');   // nothing set: the usual action
});
