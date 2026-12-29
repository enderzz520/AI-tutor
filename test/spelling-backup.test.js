// What spelling and listening remember goes through the backup.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const S = require('../spelling.js');
const DAY = '2027-02-01';

test('saved, backed up and brought back: the same. What is not known is left out, and the rest comes back', () => {
  const s = C.newState();
  s.words.because = s.words.zoo = { stage: 0, due: DAY };
  s.spell = { taught: { 'ai, ay': DAY }, missed: { zoo: 2, "can't": 1 }, built: { ship: { date: DAY, right: 1, of: 1 } }, heard: { hat: { date: DAY, right: 1, of: 2 } }, left: { "don't": 2 },
    read: { frog: { date: DAY, times: 2, stuck: 2, words: ['frog', 'log'], seconds: [40, 31] } }, decode: { ee: { date: DAY, right: 1, of: 2 } }, check: { [DAY]: { id: 'frog', wrong: ['this'], marks: [true, false, true] }, '2027-01-25': { id: 'wetdog', wrong: [], marks: [true, true, true], done: true } }, lines: { frog: { date: DAY } }, tricky: { that: DAY } };
  s.spell.read.frog.ear = [2, 3]; s.spell.decode.ee.low = 2;
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  assert.deepEqual(C.restartPlacement(s).spell, s.spell);
  for (const bad of [null, 5, 'x', [], { taught: [] }, { taught: { 'ai, ay': '<img>', constructor: DAY }, missed: { zoo: 99, nope: 1, toString: 1 }, built: { ship: { date: DAY, right: 2, of: 1 }, no: 1 }, heard: { hat: null }, left: { nope: 1, frog: 99 }, read: { frog: { date: DAY, times: 1, stuck: 1, words: ['<b>'], seconds: [] }, no: 1, wetdog: { date: DAY, times: 1, stuck: 0, words: [], seconds: ['x'] } }, decode: { nope: { date: DAY, right: 1, of: 1 }, ee: 3 }, check: { x: { id: 'frog', wrong: [], marks: [true, true, true] }, [DAY]: { id: 'frog', wrong: ['<b>'], marks: [true, true, true] }, '2027-01-25': { id: 'no', wrong: [], marks: [1] } }, lines: { '<b>': { date: DAY }, frog: { date: 'x' }, zoo: 3 }, tricky: { nope: DAY, that: 'x', constructor: DAY }, more: 1 }])
    { const o = JSON.parse(C.exportBackup(s)); o.spell = bad; const back = C.importBackup(JSON.stringify(o)); assert.deepEqual([back.spell, back.words], [S.fresh(), s.words]); }
});
