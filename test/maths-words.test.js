// Every kind of maths question at every level, made many times and read by tools/read-maths.js: no "1 eggs", no sentence without a start or an end, no step that only says the sum again.
const test = require('node:test');
const assert = require('node:assert/strict');
const { SOURCES, wrongIn, wrongWords, onlySums } = require('../tools/read-maths.js');
const { repeatable } = require('../core.js');

test('the reader finds what it is for', () => {
  assert.deepEqual([wrongWords('There is 1 eggs.').length, wrongWords('a dog runs.').length, wrongWords('A dog runs').length, wrongWords('There is 1 egg.').length], [1, 1, 1, 0]);
  assert.deepEqual([onlySums(['3 + 4 = 7.']), onlySums(['Count on from the bigger number: 3 + 4 = 7.'])], [true, false]);
});
test('nothing to look at in any kind at any level', () => {
  const found = {}; let n = 0;
  for (const { name, make } of SOURCES) for (let i = 0; i < 80; i++) { n++; for (const w of wrongIn(make(repeatable(i * 104729 + 7)))) found[`${name} | ${w}`] = 1; }
  assert.deepEqual(Object.keys(found).slice(0, 20), []); assert.ok(n > 10000, n);
});
