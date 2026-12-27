import test from 'node:test';
import assert from 'node:assert/strict';
import { play, SOUNDS, soundOn, setSound } from '../web/js/sound.js';

const mem = () => { const m = new Map(); globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
test('sound table is sane: short, audible notes only', () => {
  for (const [name, notes] of Object.entries(SOUNDS)) { assert.ok(notes.length >= 1 && notes.length <= 5, name); for (const [f, d] of notes) { assert.ok(f >= 200 && f <= 2000); assert.ok(d > 0 && d <= 0.3); } }
});
test('plays one oscillator per note; off switch silences everything; no audio support is harmless', () => {
  mem(); let made = 0;
  globalThis.AudioContext = class { constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; }
    createOscillator() { made += 1; return { frequency: {}, connect() {}, start() {}, stop() {} }; }
    createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; } };
  assert.equal(soundOn(), true); assert.equal(play('happy'), true); assert.equal(made, SOUNDS.happy.length);
  setSound(false); assert.equal(soundOn(), false); made = 0; assert.equal(play('happy'), false); assert.equal(made, 0);
  setSound(true); assert.equal(play('nope'), false);
  delete globalThis.AudioContext; assert.equal(play('tap'), false);
});
