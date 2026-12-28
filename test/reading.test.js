const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const READING = require('../reading.js');
const { TEXTS } = require('../topics.js');
const FIRST = require('../reading-data.js');
const EXAM = require('../reading-data-exam.js');
const DATA = [...FIRST, ...require('../reading-data-2.js'), ...require('../reading-data-3.js'), ...require('../reading-data-4.js'), ...EXAM], ALL = [...READING.TEXTS, ...READING.EXAM];

function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const words = passage => READING.sentences(passage).join(' ').split(/\s+/).filter(w => /\w/.test(w)).length;
const each = f => ALL.forEach((t, i) => { const first = READING.ask(t, seeded(i + 1)); [first, ...first.then].forEach((q, n) => f(q, t, DATA[i].ask[n])); });
const KINDS = ['find', 'infer', 'order', 'feel', 'word', 'main', 'struct', 'craft', 'compare'];

test('forty-nine texts: 10, 12, 19 and 8 for the levels, with the right number of words', () => {
  assert.deepEqual([1, 2, 3, 4].map(l => READING.TEXTS.filter(t => t.level === l).length), [10, 12, 19, 8]);
  const LIMITS = { 1: [60, 100], 2: [100, 180], 3: [180, 280], 4: [280, 380] };
  for (const t of ALL) { const n = words(t), [lo, hi] = LIMITS[t.level]; assert.ok(n >= lo && n <= hi, `${t.id}: ${n} words`); }
  for (const type of ['story', 'facts', 'recipe', 'poster', 'letter', 'diary', 'notice', 'news', 'poem', 'program', 'signs', 'opinion', 'cycle', 'two', 'tale', 'interview']) assert.ok(READING.TEXTS.some(t => t.type === type), type);
});

test('five to seven questions, in the mix for the level', () => {
  for (const { id, level, ask } of DATA) {
    const n = (...kinds) => ask.filter(q => kinds.includes(q.kind)).length;
    assert.equal(ask.length, Math.min(level + 4, 7), id);
    assert.ok(ask.every(q => KINDS.includes(q.kind)), id);
    if (FIRST.some(t => t.id === id)) assert.ok(n('find') >= 2 && n('infer') >= 1 && n('find', 'infer') >= 3 && n('main') === (level === 1 ? 0 : 1) && (level === 1 || n('word') === 1), id);
    else if (level === 4) assert.ok(n('find') <= 2 && n('infer', 'feel') >= 1 && n('struct', 'craft') >= 1 && n('main', 'compare') >= 1, id); // hard to think about, not hard to find
    else assert.ok(n('find') >= 1 && n('infer', 'feel') >= 1 && n('struct', 'craft') >= 1 && n('main', 'compare') >= 1, id);
  }
});

test('every proof is in one sentence of the text, and only one', () => {
  for (const t of DATA) {
    const all = READING.sentences(t);
    for (const q of t.ask) for (const proof of q.proof ?? [q.tap]) assert.equal(all.filter(s => s.includes(proof)).length, 1, `${t.id}: ${proof}`);
  }
  each(q => { assert.ok(q.evidence.length); for (const n of q.evidence) assert.ok(READING.sentences(q.passage)[n], q.text); });
});

test('the right choice is there once, no choice comes twice, and every wrong choice has a reason', () => {
  each((q, t, source) => {
    assert.ok(q.text && q.steps[0] && /^<(svg|img) /.test(q.picture));
    if (q.choices) {
      assert.equal(q.choices.length, 4, q.text);
      assert.equal(new Set(q.choices.map(c => c.text.toLowerCase())).size, 4, q.text);
      assert.equal(q.choices[q.answer].text, source.right);
      q.choices.forEach((c, i) => assert.equal(Boolean(c.why), i !== q.answer, c.text));
    } else if (q.order) {
      assert.deepEqual(q.answer.map(i => q.order[i]), source.order);
      assert.notDeepEqual(q.order, source.order);
      assert.equal(new Set(q.order).size, source.order.length);
      assert.equal(source.proof.length, source.order.length);
      assert.ok(READING.right(q, q.answer) && !READING.right(q, [...q.answer].reverse()));
    } else {
      assert.ok(q.tap && READING.sentences(t)[q.answer].includes(source.tap));
      const hint = READING.hint(q);
      assert.ok(hint.includes(q.answer) && hint.length > 1, `the hint gives the answer away: ${q.text}`);
    }
  });
});

test('the right choice does not stand out by being the longest', () => {
  let longest = 0, all = 0;
  each(q => { if (q.choices) { all++; longest += q.choices.every((c, i) => i === q.answer || c.text.length < q.choices[q.answer].text.length); } });
  assert.ok(longest / all < .4, `${longest} of ${all}`);
});

test('make() gives a text of the level, its questions together, and the right choice in every place', () => {
  const places = [0, 0, 0, 0], seen = new Set();
  for (let i = 0; i < 600; i++) {
    const level = i % 4 + 1, q = READING.KINDS[0].make(seeded(i), level);
    assert.equal(q.passage.level, level);
    seen.add(q.passage.id);
    for (const x of [q, ...q.then]) { assert.equal(x.passage, q.passage); assert.ok(READING.KINDS[0].topics.includes(x.topic)); if (x.choices) places[x.answer]++; }
  }
  assert.equal(seen.size, 49);
  assert.ok(READING.EXAM.every(t => !seen.has(t.id)), 'the texts for the monthly check stay out');
  for (const n of places) assert.ok(n / places.reduce((a, b) => a + b) > .2);
  assert.deepEqual(READING.make(seeded(5), 2), READING.make(seeded(5), 2));
});

test('the page shows every sentence once, in order', () => {
  for (const t of ALL) {
    const shown = [...READING.page(t).matchAll(/data-s="(\d+)">(.*?)<\/span>/g)];
    assert.deepEqual(shown.map(m => Number(m[1])), READING.sentences(t).map((_, i) => i));
    assert.deepEqual(shown.map(m => m[2].replace(/<\/?b>/g, '')), READING.sentences(t));
  }
});

// The three sets for the monthly check are equally hard: at each level the same type of text, the same questions in the same order, and nearly the same number of words.
test('monthly check: three sets that match, one text for each level, and none of them in the practice', () => {
  assert.deepEqual(EXAM.map(t => [t.exam, t.level]), [1, 2, 3].flatMap(set => [1, 2, 3].map(level => [set, level])));
  assert.equal(new Set([...DATA].map(t => t.id)).size, 58);
  assert.ok(EXAM.every(t => !(t.id in TEXTS)));
  for (const level of [1, 2, 3]) {
    const three = EXAM.filter(t => t.level === level), plan = t => [t.type, t.ask.map(q => [q.kind, q.topic, q.tap ? 'tap' : q.order ? 'order' : 'choose'])];
    for (const t of three) assert.deepEqual(plan(t), plan(three[0]), t.id);
    const n = three.map(words);
    assert.ok(Math.max(...n) - Math.min(...n) <= 10, `level ${level}: ${n}`);
  }
  assert.equal(READING.one('moon', 0, seeded(1)).passage.exam, 2);
});

test('the drawings that are files: each one is there, says what it shows, and waits until it is needed', () => {
  const root = path.join(__dirname, '..'), files = ALL.filter(t => t.picture.startsWith('<img'));
  assert.equal(files.length, 34);
  for (const { id, picture, alt } of files) {
    assert.ok(alt.length > 20 && picture.includes(`src="art/read-${id}.svg" alt="${alt}"`) && picture.includes('loading="lazy"'), id);
    assert.ok(fs.readFileSync(path.join(root, `art/read-${id}.svg`), 'utf8').startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300"'), id);
  }
});

test('no other page links to the sample page', () => {
  for (const f of ['index.html', 'app.js']) assert.ok(!fs.readFileSync(path.join(__dirname, '..', f), 'utf8').includes('reading.html'), f);
});
