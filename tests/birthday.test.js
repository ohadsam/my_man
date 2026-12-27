import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanBirthday, daysUntil, upcoming } from '../web/js/birthday.js';
import { sanitizePerson } from '../web/js/model.js';

const d = (iso) => new Date(iso + 'T12:00:00');
test('only real MM-DD dates are kept', () => {
  assert.equal(cleanBirthday('03-09'), '03-09'); assert.equal(cleanBirthday('02-29'), '02-29');
  for (const bad of ['13-01', '00-10', '02-30', '04-31', '3-9', '2000-03-09', '', null, undefined, '03-09<x>']) assert.equal(cleanBirthday(bad), '', String(bad));
});
test('days until the next birthday, across year end and leap day', () => {
  assert.equal(daysUntil('03-09', d('2027-03-09')), 0); assert.equal(daysUntil('03-10', d('2027-03-09')), 1);
  assert.equal(daysUntil('01-02', d('2026-12-30')), 3); assert.equal(daysUntil('03-08', d('2027-03-09')), 365)     // 2028 is a leap year;
  assert.equal(daysUntil('02-29', d('2027-02-27')), 2);                   // 2027 has no Feb 29: celebrated on Mar 1
  assert.equal(daysUntil('', d('2027-03-09')), null);
});
test('upcoming lists the next few days, soonest first, and a person keeps the birthday through sanitising', () => {
  const people = [{ name: 'a', birthday: '03-11' }, { name: 'b', birthday: '03-09' }, { name: 'c', birthday: '07-01' }, { name: 'd' }];
  assert.deepEqual(upcoming(people, d('2027-03-09'), 3).map((x) => x.person.name + x.days), ['b0', 'a2']);
  assert.equal(sanitizePerson({ name: 'Eli', birthday: '03-09' }, ['g']).birthday, '03-09'); assert.equal(sanitizePerson({ name: 'Eli', birthday: 'junk' }, ['g']).birthday, '');
});
