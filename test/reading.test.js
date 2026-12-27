const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const READING = require('../reading.js');
const FIRST = require('../reading-data.js');
const DATA = [...FIRST, ...require('../reading-data-2.js')];

function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const words = passage => READING.sentences(passage).join(' ').split(/\s+/).filter(w => /\w/.test(w)).length;
const each = f => READING.TEXTS.forEach((t, i) => { const first = READING.ask(t, seeded(i + 1)); [first, ...first.then].forEach((q, n) => f(q, t, DATA[i].ask[n])); });
const KINDS = ['find', 'infer', 'order', 'feel', 'word', 'main', 'struct', 'craft', 'compare'];

test('twenty-four texts: 8, 9 and 7 for the levels, with the right number of words', () => {
  assert.deepEqual([1, 2, 3].map(l => READING.TEXTS.filter(t => t.level === l).length), [8, 9, 7]);
  const LIMITS = { 1: [60, 100], 2: [100, 180], 3: [180, 280] };
  for (const t of READING.TEXTS) { const n = words(t), [lo, hi] = LIMITS[t.level]; assert.ok(n >= lo && n <= hi, `${t.id}: ${n} words`); }
  for (const type of ['story', 'facts', 'recipe', 'poster', 'letter', 'notice', 'news', 'poem', 'program', 'signs', 'opinion', 'cycle', 'two', 'tale', 'interview']) assert.ok(READING.TEXTS.some(t => t.type === type), type);
});

test('five to seven questions, in the mix for the level', () => {
  for (const { id, level, ask } of DATA) {
    const n = (...kinds) => ask.filter(q => kinds.includes(q.kind)).length;
    assert.equal(ask.length, level + 4, id);
    assert.ok(ask.every(q => KINDS.includes(q.kind)), id);
    if (FIRST.some(t => t.id === id)) assert.ok(n('find') >= 2 && n('infer') >= 1 && n('find', 'infer') >= 3 && n('main') === (level === 1 ? 0 : 1) && (level === 1 || n('word') === 1), id);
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
    assert.ok(q.text && q.steps[0] && q.picture.startsWith('<svg'));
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
    const level = i % 3 + 1, q = READING.KINDS[0].make(seeded(i), level);
    assert.equal(q.passage.level, level);
    seen.add(q.passage.id);
    for (const x of [q, ...q.then]) { assert.equal(x.passage, q.passage); assert.ok(READING.KINDS[0].topics.includes(x.topic)); if (x.choices) places[x.answer]++; }
  }
  assert.equal(seen.size, 24);
  for (const n of places) assert.ok(n / places.reduce((a, b) => a + b) > .2);
  assert.deepEqual(READING.make(seeded(5), 2), READING.make(seeded(5), 2));
});

test('the page shows every sentence once, in order', () => {
  for (const t of READING.TEXTS) {
    const shown = [...READING.page(t).matchAll(/data-s="(\d+)">(.*?)<\/span>/g)];
    assert.deepEqual(shown.map(m => Number(m[1])), READING.sentences(t).map((_, i) => i));
    assert.deepEqual(shown.map(m => m[2].replace(/<\/?b>/g, '')), READING.sentences(t));
  }
});

test('no other page links to the sample page', () => {
  for (const f of ['index.html', 'app.js']) assert.ok(!fs.readFileSync(path.join(__dirname, '..', f), 'utf8').includes('reading.html'), f);
});
