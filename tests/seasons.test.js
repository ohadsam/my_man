import test from 'node:test';
import assert from 'node:assert/strict';
import { seasonFor, SEASONS, SEASON_IDS, activeSeason, setSeasonPref } from '../web/js/seasons.js';
import { moodOf } from '../web/js/mood.js';

const at = (iso) => new Date(iso + 'T12:00:00');
const mem = () => { const m = new Map(); globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('holidays come from the Hebrew calendar', () => {
  assert.equal(seasonFor(at('2026-12-05')), 'hanukkah');    // 25 Kislev 5787
  assert.equal(seasonFor(at('2027-03-23')), 'purim');       // 14 Adar II
  assert.equal(seasonFor(at('2028-03-12')), 'purim');       // 14 Adar (not a leap year)
  assert.equal(seasonFor(at('2027-04-22')), 'pesach');      // 15 Nisan
  assert.equal(seasonFor(at('2026-09-12')), 'roshhashana'); // 1 Tishri
  assert.equal(seasonFor(at('2026-09-27')), 'sukkot');      // 16 Tishri
});
test('civil seasons fill the gaps; spring and autumn have none', () => {
  assert.equal(seasonFor(at('2027-01-01')), 'newyear');
  assert.equal(seasonFor(at('2027-01-20')), 'winter');
  assert.equal(seasonFor(at('2027-07-10')), 'summer');
  assert.equal(seasonFor(at('2027-05-10')), '');
});
test('every season has an emoji and a known effect; the preference can switch it off or force one', async () => {
  const { EFFECTS } = await import('../web/js/artList.js');
  for (const id of SEASON_IDS) { assert.ok(SEASONS[id].emoji); assert.ok(EFFECTS[SEASONS[id].effect], id); }
  mem(); assert.equal(activeSeason(at('2027-07-10')), 'summer');
  setSeasonPref('off'); assert.equal(activeSeason(at('2027-07-10')), '');
  setSeasonPref('purim'); assert.equal(activeSeason(at('2027-07-10')), 'purim');
  setSeasonPref('nonsense'); assert.equal(activeSeason(at('2027-07-10')), 'summer');
});
test('mood: surprised only when something waits and the person is not muted', () => {
  assert.equal(moodOf(2, false), 'oh'); assert.equal(moodOf(0, false), 'neutral'); assert.equal(moodOf(3, true), 'neutral');
});
