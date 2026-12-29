// Every kind of maths question at every level, made many times and read by tools/read-maths.js: no "1 eggs", no sentence without a start or an end, no step that only says the sum again.
const test = require('node:test');
const assert = require('node:assert/strict');
const { SOURCES, wrongIn, oddChoices, wrongWords, onlySums } = require('../tools/read-maths.js');
const { repeatable } = require('../core.js');

test('the reader finds what it is for', () => {
  assert.deepEqual([wrongWords('There is 1 eggs.').length, wrongWords('a dog runs.').length, wrongWords('A dog runs').length, wrongWords('There is 1 egg.').length], [1, 1, 1, 0]);
  assert.deepEqual([onlySums(['3 + 4 = 7.']), onlySums(['Count on from the bigger number: 3 + 4 = 7.'])], [true, false]);
});
test('choices fit the question: only tens for “which ten”, and no choice twice', () => {
  const odd = (text, ...list) => oddChoices({ text, choices: list.map(text => ({ text })) });
  assert.deepEqual([odd('Which ten is 712 closest to?', '710', '720', '715'), odd('Which hundred is 712 closest to?', '700', '710'), odd('Which ten is 712 closest to?', '710', '720', '700'), odd('What is it?', '5', '5')], [['not a ten'], ['not a hundred'], [], ['the same choice twice']]);
});
test('the page for parents says 1 balloon, not 1 balloons', () => {
  const { miss } = require('../report.js'), ask = answer => miss({ kind: 'think', id: 'packsSpare', text: 'How many balloons are spare?', unit: 'balloons', answer, given: 3 - answer });
  assert.deepEqual([ask(1).right, ask(1).said, ask(2).said], ['1 balloon', '2 balloons', '1 balloon']);
});
test('nothing to look at in any kind at any level', () => {
  const found = {}; let n = 0;
  for (const { name, make } of SOURCES) for (let i = 0; i < 80; i++) { n++; for (const w of wrongIn(make(repeatable(i * 104729 + 7)))) found[`${name} | ${w}`] = 1; }
  assert.deepEqual(Object.keys(found).slice(0, 20), []); assert.ok(n > 10000, n);
});
