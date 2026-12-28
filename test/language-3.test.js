// Checks the questions of language-3.js against the sentences in language-data-3.js, read here a second time in a different way.
const test = require('node:test');
const assert = require('node:assert/strict');
const { KINDS } = require('../language-3.js');
const D = require('../language-data-3.js'), FIRST = require('../language-data.js'), SECOND = require('../language-data-2.js');

function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
require('../language-more-3.js'); require('../language-words.js'); // add to the lists
const LEVELS = [1, 2, 3], levelsOf = kind => kind.levels ?? LEVELS, ids = KINDS.map(k => k.id), kindOf = id => KINDS.find(k => k.id === id);
const rowsOf = id => id === 'meanings' ? D.meanings.map(level => level.flatMap(([, ...s]) => s)) : D[id];
const plain = line => line.split(' :: ')[0].replace(/[*+]/g, '');
const said = q => [q.text, q.sentence, ...q.choices.map(c => c.text + (c.slip ?? '')), ...q.steps].join(' | ');

test('at least 40 different sentences for every kind, and no sentence is there twice, here or in the older lists', () => {
  assert.deepEqual(Object.keys(D).sort(), [...ids].sort());
  const mine = ids.flatMap(id => rowsOf(id).flat().map(plain));
  for (const id of ids) { assert.ok(new Set(rowsOf(id).flat().map(plain)).size >= 40, id); for (const level of rowsOf(id)) assert.ok(level.length >= 15, `${id} ${level.length}`); }
  assert.deepEqual(mine.filter((s, i) => mine.indexOf(s) !== i), []);
  const before = JSON.stringify([FIRST, SECOND]).replace(/\[([^|\]"]+)\|[^\]]*\]/g, '$1').replace(/[*~]/g, '');
  assert.deepEqual(mine.filter(s => /[.?!]$/.test(s) && !s.includes('___') && before.includes(`"${s}`)), []);
});

test('at least 60 for every level of the words, and clues in a story has a level 4', () => {
  for (const id of ids.filter(id => id !== 'abc')) assert.deepEqual(rowsOf(id).map(l => l.length < 60 ? `${id} ${l.length}` : ''), Array(id === 'context' ? 4 : 3).fill(''));
});

for (const kind of KINDS) for (const level of levelsOf(kind)) test(`${kind.id} level ${level}: 200 questions`, () => {
  const rng = seeded(level * 1000 + ids.indexOf(kind.id)), lines = rowsOf(kind.id)[level - 1], places = {}, seen = new Set();
  for (let i = 0; i < 200; i++) {
    const q = kind.make(rng, level), all = said(q), texts = q.choices.map(c => c.text), right = texts[q.answer];
    assert.ok(right, all);
    assert.ok(q.text.trim() && q.sentence.trim() && texts.every(t => t.trim()), all);
    assert.equal(new Set(texts.map(t => t.toLowerCase())).size, q.tap && kind.id === 'compound' ? new Set(q.sentence.replace(/\./g, '').toLowerCase().split(' ')).size : texts.length, `a choice is there twice: ${all}`);
    assert.ok(q.tap || texts.length >= 3 && texts.length <= 4, all);
    assert.doesNotMatch(all, /undefined|null|NaN|  |[+*:\]\[]{2}|\/[a-z-]+\b|['"]/, all);
    assert.ok(q.steps.length === 2 && q.steps.every(s => /^[A-Z“].*[.?!”]$/.test(s)), all);
    assert.ok(kind.topics.includes(q.topic), q.topic);
    assert.equal(q.keys.length, 1);
    assert.equal((q.sentence.match(/___/g) ?? []).length + (q.sentence.match(/\*/g) ?? []).length + (q.tap ? 1 : 0), 1, all);
    q.choices.forEach((c, n) => assert.equal(!c.slip, n === q.answer, all));
    if (kind.id !== 'abc') {
      const line = lines.find(l => plain(l) === q.sentence.replace('*', ''));
      assert.ok(line, `not from the list: ${q.sentence}`);
      if (!q.tap && kind.id !== 'meanings') assert.equal(line.split(' :: ')[1].split(' | ')[0].replace('+', ''), right);
      assert.equal(q.keys[0], q.sentence.replace('*', '').replace('___', right));
    }
    seen.add(q.keys[0]);
    if (q.tap) for (const [n, w] of q.sentence.split(' ').entries()) assert.equal(w.replace(/[.,!?]+$/, ''), texts[n]);
    if (!q.tap || kind.id === 'abc') (places[texts.length] ??= Array(texts.length).fill(0))[q.answer]++;
  }
  for (const [n, count] of Object.entries(places)) { const total = count.reduce((a, b) => a + b); if (total >= 60) for (const c of count) assert.ok(c > total / n * .5 && c < total / n * 1.6, `places ${count}`); }
  assert.ok(seen.size >= lines.length * .9, `only ${seen.size} different ones`);
});

test('ABC order is right, worked out by sorting', () => {
  for (const [i, level] of D.abc.entries()) for (const line of level) {
    const words = line.split(': ')[1].split(' ');
    assert.deepEqual([...words].sort(), words, line);
    assert.deepEqual([i, new Set(words.map(w => w[0])).size, new Set(words.map(w => w.slice(0, 2))).size], [i, [4, 2, 1][i], [4, 4, 5][i]], line);
  }
  const rng = seeded(9);
  for (const level of LEVELS) for (let i = 0; i < 300; i++) {
    const q = kindOf('abc').make(rng, level), texts = q.choices.map(c => c.text);
    if (q.tap) assert.equal(texts[q.answer], [...texts].sort().at(/first\.$/.test(q.text) ? 0 : -1));
    else { const [a, , b] = q.sentence.split(', '); assert.deepEqual(texts.filter(t => a < t && t < b), [texts[q.answer]]); }
  }
});

test('two words in one: the halves are the word, and a tapped sentence has only one', () => {
  for (const line of D.compound[0]) { const [s, c] = line.split(' :: '), [right, ...wrong] = c.split(' | '); assert.match(right, /^[a-z]+\+[a-z]+$/, s); assert.ok(!wrong.includes(right.split('+').reverse().join('')), s); }
  for (const line of D.compound[2].filter(l => l.includes('*'))) { assert.equal(line.split('+').length, 2); assert.doesNotMatch(line, /\b(into|today|inside|outside|without|upon|cannot|maybe|became|before|behind|another|some\w+|every\w+|any\w+|nobody|nothing|nowhere|grand\w+)\b/, line); }
});

test('a wrong word that was tapped is told what is wrong with it', () => {
  const rng = seeded(5);
  for (const level of LEVELS) for (let i = 0; i < 200; i++) {
    const q = kindOf('abc').make(rng, level), right = q.choices[q.answer].text;
    if (q.tap) for (const { text, slip } of q.choices) if (text !== right) {
      const [, which, a, b] = slip.match(/the (first|second) letters: (\w) comes before (\w)\.$/), n = which === 'first' ? 0 : 1, pair = /first\.$/.test(q.text) ? [right, text] : [text, right];
      assert.deepEqual([a, b], pair.map(w => w[n]), slip); assert.ok(a < b && (n === 0 || text[0] === right[0]), slip);
    }
  }
  for (let i = 0; i < 200; i++) { const q = kindOf('compound').make(rng, 3); if (q.tap) for (const { text, slip } of q.choices) if (slip) { const [, a, b] = slip.match(/^“(\w+)” is (?:a word, but “(\w+)”|not made of two smaller words)/); assert.equal((a + (b ?? '')).toLowerCase().replace('droped', 'dropped'), text.toLowerCase()); } }
});

test('words in a row: every row says from what to what, and the question does too', () => {
  for (const line of D.shades[1].filter(l => l.includes(', ___, '))) assert.match(line.split(' :: ')[3], /^[a-z ]+ to [a-z]+$/, line);
  for (const level of D.shades) for (const line of level) assert.equal(line.includes(', ___, '), line.split(' :: ').length === 4, line);
});

test('beginnings and endings: the word has the part, and no wrong choice names the part that is right', () => {
  for (const line of D.parts.flat()) {
    const [sentence, choices, part] = line.split(' :: '), [right, ...wrong] = choices.split(' | '), word = sentence.includes('___') ? right : sentence.match(/\*(\w+)/)[1], bit = part.replace('-', '');
    assert.ok(part.endsWith('-') ? word.startsWith(bit) : word.includes(bit), line);
    assert.ok(wrong.every(w => w.split('/')[1] !== part), line);
  }
});

test('clues are in the story word for word, and the asked word is not in the answer', () => {
  for (const line of [...D.context.flat(), ...D.shades.flat().filter(l => l.split(' :: ').length === 3), ...rowsOf('meanings').flat()]) { const f = line.split(' :: '); assert.ok(f[0].replace('*', '').includes(f.at(-1)), line); }
  for (const line of [...D.context, ...D.same, ...D.opposite].flat()) assert.ok(!line.split(' :: ')[1].split(' | ').some(c => c.split('/')[0] === line.match(/\*(\w+)/)[1]), line);
});

test('people only have names from the list, the spelling is Australian, and the sentences are short', () => {
  const known = new Set('Nan Ben Tom Sam Max Emma Jack Grace Ruby I Grandma Grandpa Mum Dad Biscuit Monday Friday Sunday March May Japan Uncle Australian ABC TV G B'.split(' '));
  const every = ids.flatMap(id => rowsOf(id).flat());
  for (const line of every) {
    for (const s of plain(line).split(/(?<=[.?!:]) /)) { assert.ok(s.split(' ').length <= 16, `too long: ${s}`); for (const w of s.split(' ').slice(1)) { const word = w.replace(/[.,?!:]+$/g, '').replace(/’\w*$/, ''); if (/^[A-Z]/.test(word)) assert.ok(known.has(word), `${w} in: ${line}`); } }
    assert.ok(plain(line).length <= 95, `${plain(line).length}: ${line}`);
  }
  assert.doesNotMatch(every.join(' '), /\b(color|favorite|gray|mom|neighbor|center|cookies?|candy|soccer|pajamas|practice for)\b/i);
});

test('every kind has curriculum codes, and asks about every knowledge point it lists', () => {
  assert.equal(KINDS.length, 8);
  for (const kind of KINDS) {
    const rng = seeded(7), got = new Set();
    for (const level of levelsOf(kind)) for (let i = 0; i < 300; i++) got.add(kind.make(rng, level).topic);
    assert.deepEqual([...got].sort(), [...kind.topics].sort());
    assert.equal(kind.topics.includes(null), !!kind.missing, 'say what the map does not have');
    for (const c of kind.codes) assert.match(c, /^AC9E[1234]L[AY]\d\d$/);
  }
});
