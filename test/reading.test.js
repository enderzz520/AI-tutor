const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const READING = require('../reading.js');
const { TEXTS } = require('../topics.js');
const FIRST = require('../reading-data.js');
const EXAM = require('../reading-data-exam.js');
const DATA = [...FIRST, ...require('../reading-data-2.js'), ...require('../reading-data-3.js'), ...require('../reading-data-4.js'), ...require('../reading-data-5.js'), ...EXAM], ALL = [...READING.TEXTS, ...READING.EXAM];

function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const words = passage => READING.sentences(passage).join(' ').split(/\s+/).filter(w => /\w/.test(w)).length;
const each = f => ALL.forEach((t, i) => { const first = READING.ask(t, seeded(i + 1)); [first, ...first.then].forEach((q, n) => f(q, t, DATA[i].ask[n])); });
const KINDS = ['find', 'infer', 'order', 'feel', 'word', 'main', 'struct', 'craft', 'compare'];

test('ninety-seven texts: 24, 24, 29 and 20 for the levels, with the right number of words', () => {
  assert.deepEqual([1, 2, 3, 4].map(l => READING.TEXTS.filter(t => t.level === l).length), [24, 24, 29, 20]);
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
  each(q => { assert.equal(new Set(q.evidence).size, q.evidence.length || 1); for (const n of q.evidence) assert.ok(READING.sentences(q.passage)[n], q.text); });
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
  assert.equal(seen.size, 97);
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

// The six sets for the monthly check are equally hard: at each level the same type of text, the same questions in the same order, and nearly the same number of words.
test('monthly check: six sets that match, one text for each level, and none of them in the practice', () => {
  assert.deepEqual(EXAM.map(t => [t.exam, t.level]), [1, 2, 3, 4, 5, 6].flatMap(set => [1, 2, 3].map(level => [set, level])));
  assert.equal(new Set([...DATA].map(t => t.id)).size, 115);
  assert.ok(EXAM.every(t => !(t.id in TEXTS)));
  for (const level of [1, 2, 3]) {
    const six = EXAM.filter(t => t.level === level), plan = t => [t.type, t.ask.map(q => [q.kind, q.topic, q.tap ? 'tap' : q.order ? 'order' : 'choose'])];
    for (const t of six) assert.deepEqual(plan(t), plan(six[0]), t.id);
    const n = six.map(words);
    assert.ok(Math.max(...n) - Math.min(...n) <= 10, `level ${level}: ${n}`);
  }
  assert.equal(READING.one('moon', 0, seeded(1)).passage.exam, 2);
});

test('the drawings that are files: each one is there, says what it shows, and waits until it is needed', () => {
  const root = path.join(__dirname, '..'), files = ALL.filter(t => t.picture.startsWith('<img'));
  assert.equal(files.length, 91);
  for (const { id, picture, alt } of files) {
    assert.ok(alt.length > 20 && picture.includes(`src="art/read-${id}.svg" alt="${alt}"`) && picture.includes('loading="lazy"'), id);
    assert.ok(fs.readFileSync(path.join(root, `art/read-${id}.svg`), 'utf8').startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300"'), id);
  }
});

// ---------- Help with the texts ----------
const plain = w => w.replaceAll('·', '');
test('hard words: 3 to 5 in every text of the practice, each to be tapped once, and never the word that a question asks about', () => {
  const { WORDS } = READING;
  assert.deepEqual(Object.keys(WORDS).sort(), READING.TEXTS.map(t => t.id).sort());
  for (const t of READING.TEXTS) {
    const list = Object.keys(WORDS[t.id]), html = READING.page(t, true), shown = [...html.matchAll(/<dfn data-w="([^"]+)"[^>]*>([^<]+)<\/dfn>/g)];
    assert.ok(list.length >= 3 && list.length <= 5, `${t.id}: ${list.length}`);
    assert.deepEqual(shown.map(m => m[1]).sort(), [...list].sort(), t.id);
    for (const [, w, seen] of shown) assert.equal(seen.toLowerCase(), plain(w).toLowerCase());
    assert.equal(html.replace(/<\/?dfn[^>]*>/g, ''), READING.page(t), 'nothing else changes on the page');
    for (const w of list) assert.ok(WORDS[t.id][w].split(' ').length <= 13 && !/[<>"&]/.test(w + WORDS[t.id][w]), w);
    for (const q of DATA.find(d => d.id === t.id).ask) for (const w of list) {
      const asked = [...q.ask.matchAll(/“([^”]+)”/g)].some(([, said]) => said.toLowerCase().replace(/[,.!?]/g, '') === plain(w).toLowerCase());
      assert.ok(!asked && !(q.kind === 'word' && q.tap && q.tap.toLowerCase() === plain(w).toLowerCase()), `${t.id}: ${w}`);
      if (q.right) assert.ok(!WORDS[t.id][w].toLowerCase().includes(q.right.toLowerCase().replace(/\.$/, '')), `${t.id}: ${w} gives an answer away`);
    }
  }
  for (const t of READING.EXAM) assert.ok(!READING.page(t, true).includes('<dfn'), 'none in the monthly check');
});

test('after a first wrong answer there is always one question to think about, and it does not say the answer. After the second one the yellow part comes, still without the answer', () => {
  each((q, t) => {
    const wrong = q.choices ? q.choices.map((_, i) => i).filter(i => i !== q.answer) : [0];
    for (const i of wrong) {
      const says = READING.nudge(q, i);
      assert.match(says, /\?/, `${t.id}: ${q.text}`);
      assert.ok(!/yellow (part|sentence)/.test(says), `${t.id}: nothing is yellow yet: ${says}`);
      assert.match(READING.nudge(q, i, true), /yellow part/);
      if (q.choices) { const right = q.choices[q.answer].text.toLowerCase().replace(/\.$/, ''); assert.ok(!new RegExp(`(?<![\\w’])${right.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w’])`).test(says.toLowerCase()) || t.exam, `${t.id}: ${says} = ${right}`); }
    }
  });
});

test('reading aloud: every sentence comes once and in order, a heading goes with what follows it', () => {
  for (const t of ALL) {
    const parts = READING.parts(t);
    assert.deepEqual(parts.flat(), READING.sentences(t).map((_, i) => i), t.id);
    assert.ok(parts.length >= 2 && parts.every(x => x.length), t.id);
  }
});

test('how to answer: two different examples for every kind, each with proof and one right answer', () => {
  assert.deepEqual(Object.keys(READING.METHODS).sort(), [...KINDS].sort());
  for (const [kind, demos] of Object.entries(READING.METHODS)) {
    assert.ok(demos.length >= 2 && new Set(demos.map(d => d.text.join())).size === demos.length, kind);
    for (const d of demos) {
      assert.ok(d.title && d.ask && d.steps.length >= 2, kind);
      for (const [says, lit] of d.steps) assert.ok(says && lit.every(n => d.text[n]), kind);
      assert.ok(d.try.proof.length && d.try.proof.every(n => d.try.text[n]) && d.try.why);
      const all = [d.try.right, ...d.try.wrong.map(w => w[0])];
      assert.ok(new Set(all).size === all.length && d.try.wrong.length === 2 && d.try.wrong.every(w => w[1]), kind);
    }
  }
});

test('which kind is taught: wrong in 2 of the last 5 texts, not again before new mistakes, and one a day', () => {
  const day = n => `2027-02-${String(n).padStart(2, '0')}`, reading = (missed, taught) => ({ texts: Object.fromEntries(missed.map((m, i) => [`t${i}`, { date: day(i + 1), missed: m }])), ...(taught && { taught }) });
  assert.equal(READING.toTeach(reading([]), day(20)), null);
  assert.equal(READING.toTeach(reading([['infer']]), day(20)), null);
  assert.equal(READING.toTeach(reading([['infer'], [], ['infer', 'find']]), day(20)), 'infer');
  assert.equal(READING.toTeach(reading([['infer'], ['infer'], [], [], [], []]), day(20)), null, 'too long ago');
  assert.equal(READING.toTeach(reading([['infer'], ['infer', 'main'], ['main'], ['main']]), day(20)), 'main', 'the one that went wrong most');
  const taught = { infer: { date: day(2), times: 1 } };
  assert.equal(READING.toTeach(reading([['infer'], ['infer'], ['infer']], taught), day(20)), null);
  assert.equal(READING.toTeach(reading([['infer'], ['infer'], ['infer'], ['infer']], taught), day(20)), 'infer');
  assert.equal(READING.toTeach(reading([['main'], ['main']], { infer: { date: day(20), times: 1 } }), day(20)), null);
});

test('no other page links to the sample page', () => {
  for (const f of ['index.html', 'app.js']) assert.ok(!fs.readFileSync(path.join(__dirname, '..', f), 'utf8').includes('reading.html'), f);
});
