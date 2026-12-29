// The hint after the first wrong answer in spelling, and what a sentence says at its end.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../spelling-try.js'), S = require('../spelling.js');
const { SOUNDS, SOUND_WORDS } = require('../words-2.js');

test('which spelling: the hint says what was made and where to look, never the answer', () => {
  for (const g of Object.keys(T.LOOK)) assert.ok(SOUNDS[g], g);
  for (const g of Object.values(SOUNDS)) for (const [n, { word, marked, wrong }] of g.asks.entries()) for (const given of [1, 2]) {
    const [made, look] = T.which({ id: g.name, n, given, order: [0, 1, 2] }), right = marked.match(/\[(.*)\]/)[1];
    assert.ok(made.includes(marked.replace(/\[.*\]/, wrong[given - 1])) && !made.includes(`“${word}”`)); assert.match(look, /[.?]$/); assert.ok(look.length < 125, look);
    if (right.length > 1 && right !== 'or') assert.doesNotMatch(look, new RegExp(`\\b${right}\\b`), `${g.name}: ${look}`);
  }
});

test('boxes: what is right stays, the others are empty', () => {
  const q = { tiles: ['s', 't', 'r', 'ee', 't', 'ea', 'd'], put: [0, 1, 2, 5, 4] }, parts = SOUND_WORDS.find(w => w.word === 'street').parts;
  T.boxes(q, parts); assert.deepEqual(q.put, [0, 1, 2, null, 4]); assert.match(T.boxesSay(q, parts)[0], /^4 of 5/);
});

test('capital letters and marks: a hint for every sentence, without the answer', () => {
  const words = ['on', 'monday', 'ruby', 'ran'];
  assert.match(T.caps([1, 2], [0, 1, 2], words)[0], /begins/); assert.match(T.caps([0, 3], [0, 1, 2], words).join(' '), /“ran” does not need a capital letter.*2 more/); assert.match(T.caps([0, 1, 2, 3], [0, 1, 2], words)[1], /others are right/);
  for (const { id, text } of SENTENCES) { assert.ok(T.marks(text).length < 90); assert.ok(!T.marks(text).includes(text)); }
});

test('the end of a sentence: only what to try next time, and nothing when all was right', () => {
  const id = SENTENCES.find(s => s.text.endsWith('?') && !/“|, /.test(s.text)).id, first = S.wordsOf(id)[0];
  assert.deepEqual(T.nextTime({ id, marks: [true, true, true] }), []);
  assert.deepEqual(T.nextTime({ id, marks: [false, false, false], slips: ['beach'], firstCaps: [1] }), [{ word: 'beach' }, { word: first, why: 'needs a capital letter' }, { why: 'question mark at the end' }]);
  assert.deepEqual(T.nextTime({ id, marks: [false, true, true], hard: ['soup'] }), [{ word: 'soup' }], 'begun before the slips were kept');
});

test('no page of a sound has two rules on it: the ch sound does not teach what a says after w', () => {
  assert.ok(SOUNDS['tch, dge'].looks.every(([when]) => /tch/.test(when))); for (const g of Object.values(SOUNDS)) if (g.name !== 'wa') assert.doesNotMatch(g.looks.flat().join(' '), /after w\b(?!,)/, g.name);
});
