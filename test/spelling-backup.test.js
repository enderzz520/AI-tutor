// What spelling and listening remember goes through the backup.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const S = require('../spelling.js');
const DAY = '2027-02-01';

test('saved, backed up and brought back: the same. What is not known is left out, and the rest comes back', () => {
  const s = C.newState();
  s.words.because = s.words.zoo = { stage: 0, due: DAY };
  s.spell = { taught: { 'ai, ay': DAY }, missed: { zoo: 2, "can't": 1 }, built: { ship: { date: DAY, right: 1, of: 1 } }, heard: { hat: { date: DAY, right: 1, of: 2 } } };
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  assert.deepEqual(C.restartPlacement(s).spell, s.spell);
  for (const bad of [null, 5, 'x', [], { taught: [] }, { taught: { 'ai, ay': '<img>', constructor: DAY }, missed: { zoo: 99, nope: 1, toString: 1 }, built: { ship: { date: DAY, right: 2, of: 1 }, no: 1 }, heard: { hat: null }, more: 1 }])
    { const o = JSON.parse(C.exportBackup(s)); o.spell = bad; const back = C.importBackup(JSON.stringify(o)); assert.deepEqual([back.spell, back.words], [S.fresh(), s.words]); }
});
