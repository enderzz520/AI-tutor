// Checks the questions of language-2.js against the sentences in language-data-2.js, read here a second time in a different way.
const test = require('node:test');
const assert = require('node:assert/strict');
const { KINDS } = require('../language-2.js');
const D = require('../language-data-2.js');
require('../language-more-2.js'); // adds to the lists
require('../language-more-4.js'); // and D.first: level 1 of apos and speech, so that it is not level 2 again
const FIRST = require('../language-data.js');

function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const levelsOf = kind => kind.levels ?? [1, 2, 3];
const plain = s => s.replace(/ :: .*$/, '').replace(/\[([^|\]]+)[^\]]*\]/g, '$1').replace(/\*/g, '');
const an = t => /^[aeiou]/.test(t) ? `an ${t}` : `a ${t}`;
// The right sentence of every line, built here again
const listed = l => {
  const [before, ...rest] = l.split(' | '), after = rest.pop(), article = / an?$/.test(before), t = article ? rest.map(an) : rest;
  return `${before.replace(/ an?$/, '')} ${t.slice(0, -1).join(', ')} and ${t.at(-1)}${after === '.' ? '.' : ` ${after}`}`;
};
const RIGHT = {
  apos: { 1: [...D.first.short, ...D.first.owner].map(plain), 2: [...D.short, ...D.owner].map(plain), 3: [...D.owners, ...D.marked, ...D.unmarked].map(plain), 4: D.apos.map(plain) },
  sent: { 1: D.whole, 2: D.two.map(l => l.replace(' | ', ' ')), 3: D.three.map(l => l.replace(' | ', ' ').replace(' | ', ' ')), 4: D.four.map(l => l.replaceAll(' | ', ' ')) },
  list: { 1: D.list[0].map(listed), 2: D.list[1].map(listed), 3: D.list[2].map(listed) },
  speech: { 1: D.first.speech.map(l => `“${l.replace(' | ', '” ')}`), 2: D.speech.map(l => `“${l.replace(' | ', '” ')}`), 3: [...D.speechFirst.map(l => `${l.replace(' | ', ' “')}”`), ...D.speechTwo.map(l => { const [a, b, c] = l.split(' | '); return `“${a}” ${b} “${c}”`; }), ...D.told.map(l => l.replace(' | ', ' '))], 4: D.speechNew.map(l => { const [a, b, c] = l.split(' | '); return `“${a}” ${b} “${c}”`; }) },
  ...Object.fromEntries(['conj', 'art', 'homo', 'comp', 'plural'].map(id => [id, { 1: D[id][0].map(plain), 2: D[id][1].map(plain), 3: D[id][2].map(plain), ...(D[id][3] && { 4: D[id][3].map(plain) }) }])),
};
const everyRight = Object.values(RIGHT).flatMap(l => Object.values(l).flat());
const said = q => [q.text, q.sentence, ...q.choices.map(c => c.text + (c.slip ?? '')), ...q.steps].filter(Boolean).join(' | ');
const solved = q => q.sentence ? q.sentence.replace('___', q.choices[q.answer].text) : q.choices[q.answer].text;

test('every kind and level has at least 25 sentences, and no sentence is there twice, here or in language-data.js', () => {
  assert.deepEqual(Object.keys(RIGHT).sort(), KINDS.map(k => k.id).sort());
  for (const kind of KINDS) {
    assert.deepEqual(Object.keys(RIGHT[kind.id]).map(Number), levelsOf(kind));
    for (const l of levelsOf(kind)) assert.ok(RIGHT[kind.id][l].length >= 25, `${kind.id} ${l}: ${RIGHT[kind.id][l].length}`);
  }
  assert.deepEqual(everyRight.filter((s, i) => everyRight.indexOf(s) !== i), []);
  const before = new Set([...Object.values(FIRST).flat(2), ...Object.values(FIRST.end).flat()].filter(l => typeof l === 'string').map(l => l.replace(/^.* >> /, '').replace(/~/g, '')).map(plain));
  assert.deepEqual(everyRight.filter(s => before.has(s)), []);
});

for (const kind of KINDS) for (const level of levelsOf(kind)) test(`${kind.id} level ${level}: 500 questions`, () => {
  const rng = seeded(level * 1000 + KINDS.indexOf(kind)), seen = new Set(), correct = new Set(RIGHT[kind.id][level]);
  for (let i = 0; i < 500; i++) {
    const q = kind.make(rng, level), all = said(q), texts = q.choices.map(c => c.text);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < texts.length, all);
    assert.ok(correct.has(solved(q)), `not a sentence from the list: ${solved(q)}`);
    seen.add(solved(q));
    assert.equal(q.keys[0], solved(q));
    assert.ok(new Set(q.keys).size === q.keys.length && q.keys.every(k => correct.has(k)), all);
    assert.doesNotMatch(all, /undefined|null|NaN|  |\$|\*|\[|\]|::/, all);
    assert.ok(q.steps.length && q.steps.every(s => /^[A-Z“].*[.?!”]$/.test(s)), all);
    assert.ok(kind.topics.includes(q.topic), q.topic);
    assert.ok(!q.tap && !q.write && q.picture === '');
    assert.equal(new Set(texts).size, texts.length, `a choice is there twice: ${all}`);
    assert.ok(texts.length >= 3 && texts.length <= 4, all);
    if (q.sentence) {
      assert.equal(q.sentence.split('___').length, 2);
      texts.forEach((t, n) => assert.equal(everyRight.includes(q.sentence.replace('___', t)), n === q.answer, `right and wrong: ${all}`));
    } else {
      texts.forEach((t, n) => assert.equal(everyRight.includes(t), n === q.answer, `right and wrong: ${t}`));
      q.choices.forEach((c, n) => assert.equal(!c.slip, n === q.answer, all));
    }
  }
  assert.ok(seen.size >= 25, `only ${seen.size} different sentences`);
});

test('the kinds that tests ask most have more sentences, and a level 4', () => {
  const most = KINDS.filter(k => levelsOf(k).includes(4));
  assert.deepEqual(most.map(k => k.id), ['apos', 'sent', 'speech', 'conj', 'homo']);
  for (const { id } of most) for (const [l, list] of Object.entries(RIGHT[id])) assert.ok(list.length >= (l === '4' ? 30 : 50), `${id} ${l}: ${list.length}`);
});

test('without level 1, a kind gives level 2', () => {
  for (const kind of KINDS.filter(k => !levelsOf(k).includes(1))) for (let i = 0; i < 200; i++) assert.ok(RIGHT[kind.id][2].includes(solved(kind.make(seeded(i), 1))), kind.id);
});

test('apostrophes, commas and speech marks: the wrong sentences differ from the right one only in their marks', () => {
  const bare = s => s.replace(/[’,“”?!.]/g, '');
  for (const id of ['list', 'speech']) for (const level of levelsOf(KINDS.find(k => k.id === id)).slice(-2)) for (let i = 0; i < 200; i++) {
    const q = KINDS.find(k => k.id === id).make(seeded(i), level);
    for (const c of q.choices) assert.equal(bare(c.text), bare(solved(q)));
    if (id === 'list') assert.ok(!q.choices.some(c => /, and /.test(c.text)), 'a comma before “and” can be right too');
  }
});

test('a or an goes with the sound of the next word', () => {
  const silent = ['hour', 'honest'], you = ['uniform', 'unicorn'];
  for (const s of D.art.flat().map(plain)) for (const [, article, word] of s.matchAll(/\b(an?) (\w+)/gi)) assert.equal(article.toLowerCase(), silent.includes(word) || /^[aeiou]/.test(word) && !you.includes(word) ? 'an' : 'a', s);
});

test('people only have names from the list, and the spelling is Australian', () => {
  const known = new Set('Ben Tom Sam Max Emma Jack Grace Ruby I Grandma Grandpa Mum Dad Biscuit Button Monday Tuesday Thursday Friday Sunday May June'.split(' '));
  for (const line of [...everyRight, ...Object.values(D.pieces).flat()]) for (const s of line.split(/(?<=[.?!]”?) /)) for (const w of s.split(' ').slice(1)) {
    const word = w.replace(/^“|[.,?!”]+$/g, '').replace(/’\w*$/, '');
    if (/^[A-Z]/.test(word) && !w.startsWith('“')) assert.ok(known.has(word), `${w} in: ${line}`);
  }
  assert.doesNotMatch(everyRight.join(' '), /\b(color|favorite|gray|mom|neighbor|center|cookies?|candy|soccer|pajamas|practicing)\b/i);
  assert.doesNotMatch(everyRight.join(' '), /['"]/, 'curly marks only');
});

test('every kind has curriculum codes, and asks about every knowledge point it lists', () => {
  assert.equal(KINDS.length, 9);
  for (const kind of KINDS) {
    const rng = seeded(7), got = new Set();
    for (const level of levelsOf(kind)) for (let i = 0; i < 300; i++) got.add(kind.make(rng, level).topic);
    assert.deepEqual([...got].sort(), [...kind.topics].sort());
    assert.equal(kind.topics.includes(null), !!kind.missing, 'say what the map does not have');
    for (const c of kind.codes) assert.match(c, /^AC9E[1234]L[AY]\d\d$/);
  }
});
