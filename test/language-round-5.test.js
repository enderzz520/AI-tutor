// No level asks the sentences of another one, answers without choices, a word that we do not know, and new words on another day: language-more-4.js, language-more-5.js and language-type.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../topics.js'), C = require('../core.js'), TYPE = require('../language-type.js'), TRY = require('../language-try.js'), AGAIN = require('../language-more-5.js');
const { live, seeded } = require('../tools/pretend-child.js');
const kindOf = id => T.LANGUAGE_KINDS.find(k => k.id === id), levelsOf = id => T.LEVEL_4[id] ? [1, 2, 3, 4] : [1, 2, 3], right = q => q.choices[q.answer].text;
const drawn = (id, level, n = 2500) => { const rng = seeded(level * 31); return Array.from({ length: n }, () => kindOf(id).make(rng, level)); };

test('no two levels of a kind share a sentence, and every level has 30 or more, those with marks, commas and exact words 40 or more', () => {
  for (const { id } of T.LANGUAGE_KINDS) {
    const where = new Map(), few = {};
    for (const level of levelsOf(id)) {
      const keys = new Set(drawn(id, level, 5000).flatMap(q => q.keys));
      for (const k of keys) { assert.ok(!where.has(k), `${id} ${where.get(k)} and ${level}: ${k}`); where.set(k, level); }
      few[level] = keys.size / (id === 'both' ? 2 : 1); // a question of “both” has two sentences
    }
    for (const [level, n] of Object.entries(few)) assert.ok(n >= (/^(end|apos|where|both|exact)$/.test(id) ? 40 : 30), `${id} ${level}: ${n}`);
  }
});

test('where a child can type the answer, about one in three names no words to choose from, and every answer that makes sense is right', () => {
  let open = 0, all = 0;
  for (const id of ['end', 'apos', 'owner', 'tense', 'plural', 'comp', 'verb', 'homo', 'same', 'opposite', 'parts']) for (const level of levelsOf(id)) for (const q of drawn(id, level, 600)) {
    if (id === 'end' && level === 1) continue; // whole sentences
    all++;
    if (!q.type) continue;
    assert.doesNotMatch(q.text, /: “?\w.*(,| or )/, q.text); open++;
    assert.match(q.text, /^[A-Z].*\.$/);
    for (const w of [right(q), ...q.accept ?? []]) assert.ok(TYPE.good(q, w));
    for (const w of q.accept ?? []) assert.ok(!q.choices.some((c, i) => i !== q.answer && c.text === w), `${w} is right and wrong: ${q.sentence}`);
    if (q.open) assert.match(q.open, /^Type (the|What).*: .* or .*\.$/);
  }
  assert.ok(open / all > .3 && open / all < .45, `${open} of ${all}`);
  for (const id of ['same', 'opposite']) for (const [word, list] of Object.entries(AGAIN.answers[id])) assert.ok(list.every(w => /^[a-z]+([ -][a-z]+)*$/.test(w) && w !== word), `${word}: ${list}`);
});

test('a word that we do not know is no mistake: the question names its choices, and only then it counts', () => {
  const fresh = () => ({ kind: 'language', name: 'same', ...drawn('same', 1).find(q => q.type) }), q = fresh();
  assert.ok(q.open);
  assert.equal(TYPE.unsure(q, right(q)), false); assert.equal(TYPE.unsure(q, q.choices.find((c, i) => i !== q.answer).text), false, 'one of the wrong words is wrong');
  assert.equal(TYPE.unsure(q, right(q) + 'x'), false, 'one letter too many is a slip of the letters'); assert.equal(TYPE.unsure(q, '?'), false);
  assert.equal(TYPE.unsure(q, 'zebra'), true);
  assert.match(q.text, /: “.+” or “.+”\.$/); assert.ok(q.text.includes(right(q))); assert.match(TYPE.note(q), /I do not know “zebra” here, so it does not count/);
  assert.equal(TYPE.unsure(q, 'zebra'), false, 'once only'); assert.ok(TRY.canTry(q));
  const other = fresh(), word = other.accept?.[0]; if (word) { other.given = word; assert.equal(TYPE.shown(other), word); }
  assert.match(TYPE.result({ ...fresh(), given: 'zebra' }), /answer is “/);
});

test('an exclamation mark after a plain sentence is no mistake, after a question it is', () => {
  for (const level of [1, 2, 3, 4]) for (const q of drawn('end', level).filter(q => q.type)) {
    if (right(q) === '?') { assert.equal(TYPE.unsure({ ...q }, '!'), false); assert.match(TYPE.result({ ...q, given: '!' }), /question mark.*strong feeling/); }
    if (right(q) !== '.') continue;
    assert.ok(!q.choices.some(c => c.text === '!')); assert.equal(TYPE.unsure({ ...q }, '?'), false);
    const x = { ...q }; assert.equal(TYPE.unsure(x, '!'), true); assert.match(x.text, /full stop/); assert.match(TYPE.note(x), /can be right when somebody is loud/);
  }
});

test('the owner to type is named, so “his” or “her” is no answer', () => {
  for (const id of ['owner', 'apos']) for (const level of [1, 2, 3]) for (const q of drawn(id, level).filter(q => q.type)) assert.match(q.text, /Type “.+” so that it shows the owner\.$|is short for/);
});

test('a new word comes back on another day in another sentence', () => {
  const words = new Set(AGAIN.again.map(a => a.word)), first = levelsOf('context').flatMap(l => drawn('context', l, 1500)), rng = seeded(8);
  const keys = new Set(first.flatMap(q => q.keys)), wordOf = q => q.sentence.match(/\*(\w+)/)[1].toLowerCase();
  assert.deepEqual(new Set(first.map(wordOf)), words, 'every new word has a second sentence');
  for (const { word, sentence, clue } of AGAIN.again) { assert.ok(!keys.has(sentence.replace('*', '')), `${word}: the second sentence never comes first`); assert.ok(sentence.replace('*', '').includes(clue), word); assert.ok(sentence.toLowerCase().includes(`*${word}`), word); }
  const [a, b] = first, said = [...a.keys, ...b.keys];
  assert.equal(AGAIN.next(rng, []), null, 'nothing met yet'); assert.equal(AGAIN.next(rng, said, said), null, 'not on the same day');
  const q = AGAIN.next(rng, said, b.keys);
  assert.equal(wordOf(q), wordOf(a)); assert.notEqual(q.keys[0], a.keys[0]); assert.equal(right(q), right(a)); assert.equal(q.choices.length, 4); assert.ok(q.choices.every((c, i) => i === q.answer || c.slip.includes(c.text)));
  assert.equal(AGAIN.next(rng, [...said, ...q.keys], b.keys), null, 'the second sentence was asked, too');
});

test('names of kinds of words come with what they mean and an example', () => {
  const texts = [1, 2, 3].flatMap(l => drawn('class', l).map(q => q.text));
  for (const t of texts) if (/(action|naming|describing) word/.test(t)) assert.match(t, /^An? (action|naming|describing) word .* as “.*Tap the \1 word\.$/);
  assert.ok(texts.some(t => /^What is the .* like\? Tap the word that describes it\.$/.test(t))); assert.ok(!texts.some(t => /^Which word describes/.test(t)));
});

test('a or an: the wrong choices are what children say, also nothing at all', () => {
  for (const q of drawn('art', 1)) assert.deepEqual(q.choices.map(c => c.text.toLowerCase()).sort(), ['(nothing)', 'a', 'an']);
});

test('Today and the Language door: in the first week after a level goes up, no sentence that the child has seen before', () => {
  let old = 0, asked = 0, ups = 0;
  for (const seed of [1, 2, 3, 4]) {
    const state = C.newState(), rng = seeded(seed), seen = new Set(), up = {};
    let day = '2027-02-01';
    for (let n = 0; n < 28; n++, day = C.addDays(day, 1)) for (const door of ['today', 'language']) {
      const before = Object.fromEntries(Object.entries(state.topics).map(([id, r]) => [id, r.level])), { items } = live(state, day, () => rng() < .92, rng, Infinity, door, true);
      for (const item of items) {
        if (item.kind !== 'language' || item.example || item.ok === undefined) continue;
        if (n - up[item.id] < 7) { asked++; old += item.keys.some(k => seen.has(k)); }
        item.keys.forEach(k => seen.add(k));
      }
      for (const id of T.LANGUAGE_TOPICS) if (state.topics[id]?.level > (before[id] ?? 9)) { up[id] = n; ups++; }
    }
  }
  assert.ok(ups > 40 && asked > 100, `${ups} times up, ${asked} questions`);
  assert.ok(old / asked < .01, `${old} of ${asked}`); // not none at all: a point with few sentences borrows some of the next level when its own are used up
});
