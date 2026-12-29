// The monthly test: the same plan every time, other questions every time, and a score that can be trusted.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const EXAM = require('../exam.js');
const READING = require('../reading.js');
const { PARTS, PLAN } = EXAM;

// The plan, written here a second time: kind and level of every place
const TABLE = {
  maths: 'order1 place1 measure1 time1 pattern1 graph2 money2 shape2 chance2 sums2 sums3 map3 mass3 steps3 view3 spin3',
  language: 'spfix1 spfix1 spfix2 spfix3 spfind1 spfind1 spfind2 spfind3 end1 verb2 prep2 sent2 class3 pron3 cap3 apos3',
  reading: 'find1 find1 infer1 more1 find2 find2 infer2 more2 more2 find3 infer3 infer3 more3 more3 more3',
};
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const looks = q => q.keys ? q.keys[0] : q.text + q.picture + (q.passage?.id ?? '') + (q.choices ?? []).map(c => c.text ?? c.pic).sort().join();
const wrongFor = q => q.order ? [...q.answer].reverse() : q.write ? q.tap ? { at: q.answer, word: 'zz' } : 'zz' : q.choices ? (q.answer + 1) % q.choices.length : q.answer + 1;
const rightFor = q => q.write ? q.tap ? { at: q.answer, word: q.write } : q.write : q.answer;
// A made-up answer sheet. say(item, n) gives 'right', 'wrong' or null for each question.
function filled(seed, say, seconds = () => 60, parts = PARTS, old = false) {
  const sheet = EXAM.start(seed); if (old) delete sheet.parts.maths.path; // the papers from before maths had easier and harder questions
  for (const p of parts) {
    PLAN[p].forEach((_, n) => { if (p === 'maths' && n === EXAM.FIRST) EXAM.route(sheet); const x = EXAM.questions(sheet, p)[n]; sheet.parts[p].seconds = seconds(n); const s = say(x, n); if (s) EXAM.answer(sheet, p, n, s === 'right' ? rightFor(x.q) : wrongFor(x.q)); });
    sheet.parts[p].done = true;
  }
  return sheet;
}

for (const part of PARTS) test(`${part}: 200 seeds have the kinds and levels of the plan, no question twice, and one right answer`, () => {
  for (const seed of SEEDS) {
    const paper = EXAM.paper(seed, part), places = paper.map(x => x.id + x.level);
    if (part === 'reading') assert.deepEqual([...places].sort(), TABLE[part].split(' ').sort());
    else assert.equal(places.join(' '), TABLE[part]);
    assert.equal(new Set(paper.map(x => looks(x.q))).size, paper.length, `seed ${seed}: a question comes twice`);
    for (const x of paper) {
      const { q } = x;
      assert.ok(q.text && q.steps.length && !q.then);
      if (q.choices && !q.write) {
        assert.equal(new Set(q.choices.map(c => c.text ?? c.pic)).size, q.choices.length, q.text);
        assert.deepEqual(q.choices.map((_, i) => i).filter(i => EXAM.isRight(x, i)), [q.answer]);
      } else if (!q.write && !q.order) assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 1000);
      assert.ok(EXAM.isRight(x, rightFor(q)) && !EXAM.isRight(x, wrongFor(q)) && !EXAM.isRight(x, null));
    }
    if (part === 'reading') for (const level of [1, 2, 3]) assert.equal(new Set(paper.filter(x => x.level === level).map(x => x.q.passage.id)).size, 1);
    if (part === 'language') for (const { q } of paper.filter(x => x.q.write)) for (const { q: other } of paper) // no other question shows how to write the word
      if (other !== q) assert.ok(!new RegExp(`(?<![a-z’])${q.write}(?![a-z’])`, 'i').test([other.sentence, ...other.choices.map(c => c.text)].join(' ')), `seed ${seed}: ${q.write}`);
  }
});

test('three levels, about a third each, and two challenge questions', () => {
  for (const p of ['maths', 'language']) assert.deepEqual([1, 2, 3].map(l => PLAN[p].filter(s => s.level === l).length), [5, 5, 6]);
  assert.equal(PLAN.maths.filter(s => s.name.startsWith('挑战')).length, 2);
});

test('the kinds come from the old papers: shared out by how often they were asked', () => {
  const share = (asked, places) => { // the largest parts that are left over get the last places
    const all = Object.values(asked).reduce((a, b) => a + b), exact = Object.entries(asked).map(([k, n]) => [k, n * places / all]), got = Object.fromEntries(exact.map(([k, x]) => [k, Math.floor(x)]));
    for (const [k] of exact.sort((a, b) => b[1] % 1 - a[1] % 1).slice(0, places - Object.values(got).reduce((a, b) => a + b))) got[k]++;
    return Object.fromEntries(Object.entries(got).filter(([, n]) => n));
  };
  const plan = p => PLAN[p].reduce((m, { id }) => { const k = ['view', 'spin'].includes(id) ? 'space' : id; return { ...m, [k]: (m[k] ?? 0) + 1 }; }, {});
  assert.deepEqual(plan('maths'), share({ sums: 19, graph: 15, steps: 14, money: 12, shape: 12, order: 12, map: 10, measure: 9, pattern: 9, place: 7, time: 7, mass: 6, chance: 6, addsub: 5, fraction: 4, calendar: 4, symmetry: 2, space: 22 }, 16));
  assert.deepEqual(plan('language'), share({ spfind: 65, spfix: 60, verb: 20, class: 16, pron: 14, sent: 12, prep: 10, end: 9, apos: 9, cap: 7, list: 6, speech: 6, conj: 5, art: 5, homo: 5, comp: 4, plural: 2 }, 16));
});

test('three months in a row share no text and no question', () => {
  for (let seed = 1; seed < 30; seed++) for (const part of PARTS) {
    const now = EXAM.paper(seed, part);
    for (const later of [1, 2]) {
      const then = new Set(EXAM.paper(seed + later, part).map(x => looks(x.q)));
      assert.deepEqual(now.filter(x => then.has(looks(x.q))).map(x => x.q.text), []);
      if (part === 'reading') assert.ok(!now.some(x => EXAM.paper(seed + later, part).some(y => y.q.passage.id === x.q.passage.id)));
    }
  }
});

test('new seeds: three in a row share no question, and six in a row no text', () => {
  const texts = seed => EXAM.paper(seed, 'reading').map(x => x.q.passage.id);
  for (let seed = 3e8 + 1; seed < 3e8 + 13; seed++) {
    for (const part of ['maths', 'language']) for (const later of [1, 2]) { const then = new Set(EXAM.paper(seed + later, part).map(x => looks(x.q))); assert.ok(!EXAM.paper(seed, part).some(x => then.has(looks(x.q)))); }
    assert.equal(new Set([0, 1, 2, 3, 4, 5].flatMap(n => texts(seed + n))).size, 18);
  }
});

test('a sheet from the time with three sets keeps its texts', () => {
  for (const seed of [1, 2, 3, 4, 99999999, 1e8]) assert.deepEqual([...new Set(EXAM.paper(seed, 'reading').map(x => x.q.passage.exam))], [seed % 3 + 1]);
});

test('stopping and going on: a saved sheet gives the same questions and answers in a new page', () => {
  const sheet = EXAM.start(8);
  EXAM.paper(8, 'language').slice(0, 7).forEach((x, n) => EXAM.answer(sheet, 'language', n, rightFor(x.q)));
  const seen = execFileSync(process.execPath, ['-e', `const E = require('./exam.js'), s = JSON.parse(process.argv[1]); E.paper(3, 'maths'); process.stdout.write(JSON.stringify({ fits: E.PARTS.map(p => E.fits(s, p)), questions: E.PARTS.map(p => E.paper(s.seed, p).map(x => x.q)), right: E.paper(8, 'language').filter((x, n) => E.isRight(x, s.parts.language.given[n])).length }))`, JSON.stringify(sheet)], { cwd: path.join(__dirname, '..'), maxBuffer: 1e8 });
  assert.deepEqual(JSON.parse(seen), JSON.parse(JSON.stringify({ fits: [true, true, true], questions: PARTS.map(p => EXAM.paper(8, p).map(x => x.q)), right: 7 })));
  sheet.parts.maths.print++;
  assert.equal(EXAM.fits(sheet, 'maths'), false, 'the questions have changed');
});

test('score: all right, all wrong, half left out, and after the time', () => {
  const old = (say, seconds) => EXAM.score(filled(1, say, seconds, PARTS, true)), all = old(() => 'right'), none = old(() => 'wrong'), half = old((x, n) => n % 2 ? null : 'right');
  assert.deepEqual([all.right, all.of, all.skipped.length, all.late.length], [47, 47, 0, 0]);
  assert.deepEqual(all.parts.map(p => [p.part, p.right, p.of]), [['maths', 16, 16], ['language', 16, 16], ['reading', 15, 15]]);
  assert.deepEqual(all.levels.map(l => [l.right, l.of]), [[14, 14], [15, 15], [18, 18]]);
  assert.deepEqual([none.right, none.of, none.skipped.length], [0, 47, 0]);
  assert.deepEqual([half.right, half.of, half.skipped.length], [24, 47, 23]);
  for (const s of [all, none, half]) for (const list of [s.levels, s.kinds, s.parts]) { assert.equal(list.reduce((a, x) => a + x.of, 0), 47); assert.equal(list.reduce((a, x) => a + x.right, 0), s.right); }
  const late = old((x, n) => n === 13 ? null : n === 14 ? 'wrong' : 'right', n => n < 12 ? 1199 : 1200);
  assert.deepEqual(late.late.filter(x => x.part === 'maths'), [{ part: 'maths', n: 12, id: 'mass', right: true }, { part: 'maths', n: 14, id: 'view', right: false }, { part: 'maths', n: 15, id: 'spin', right: true }]);
  assert.deepEqual(JSON.parse(JSON.stringify(all)), all, 'a score can be saved');
});

test('answers: changed, taken back, half done, and none after handing in', () => {
  const sheet = EXAM.start(2), paper = EXAM.paper(2, 'language'), find = paper.findIndex(x => x.id === 'spfind'), { q } = paper[find];
  EXAM.answer(sheet, 'language', 0, 'zz'); EXAM.answer(sheet, 'language', 0, ` ${paper[0].q.write.toUpperCase()} `);
  assert.ok(EXAM.isRight(paper[0], sheet.parts.language.given[0]));
  assert.equal(EXAM.answered(paper[find], { at: q.answer, word: '' }), false);
  assert.equal(EXAM.isRight(paper[find], { at: q.answer ? 0 : 1, word: q.write }), false, 'the wrong word was tapped');
  const order = { q: READING.TEXTS.flatMap(t => { const { then, ...first } = READING.ask(t, () => .3); return [first, ...then]; }).find(q => q.order) }; // the texts of the test have none now
  assert.equal(EXAM.answered(order, order.q.answer.slice(0, 2)), false);
  sheet.parts.language.seconds = 1300; EXAM.answer(sheet, 'language', 0, null);
  assert.deepEqual([sheet.parts.language.given[0], sheet.parts.language.late[0]], [null, false]);
  sheet.parts.language.done = true; EXAM.answer(sheet, 'language', 0, 'late');
  assert.equal(sheet.parts.language.given[0], null);
});

test('a paper that was not handed in does not count', () => {
  const one = EXAM.score(filled(1, () => 'right', undefined, ['maths'], true)), two = EXAM.score(filled(2, () => 'wrong', undefined, PARTS, true));
  assert.deepEqual([one.right, one.of, one.parts.length, one.skipped.length], [16, 16, 1, 0]);
  const c = EXAM.compare(one, two);
  assert.deepEqual([c.parts.map(p => p.part), c.total], [['maths'], { before: 16, now: 0, of: 16, say: 'down' }]);
  assert.ok(c.kinds.every(k => k.part === 'maths') && c.areas.every(a => a.part === 'maths'));
});

test('compare: up, down, about the same, and nothing to say about one or two questions', () => {
  const low = EXAM.score(filled(1, x => x.level === 1 ? 'right' : 'wrong')), high = EXAM.score(filled(2, () => 'right')), nearly = EXAM.score(filled(3, (x, n) => n === 0 ? 'wrong' : 'right'));
  const up = EXAM.compare(low, high), down = EXAM.compare(high, low), same = EXAM.compare(high, nearly);
  assert.deepEqual([up.total.say, down.total.say, same.total.say], ['up', 'down', 'same']);
  assert.ok(same.parts.every(p => p.say === 'same'));
  for (const c of [up, down, same]) for (const k of c.kinds) assert.equal(k.say === 'few', k.of <= 2, k.name);
  assert.equal(up.kinds.find(k => k.id === 'spfix').say, 'up');
  assert.equal(EXAM.compare({ ...low, version: 0 }, high), null);
});

test('no NAPLAN bands', () => {
  for (const f of ['exam.js', 'exam-page.js', 'exam-book.js']) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), /naplan|\bband\b|等级/i);
});

test('reading: only the eighteen texts for the test, the same kinds of question every time', () => {
  const kinds = seed => EXAM.paper(seed, 'reading').map(x => x.q.kind), used = new Set();
  for (const seed of Array.from({ length: 12 }, (_, i) => 3e8 + 1 + i)) { assert.deepEqual(kinds(seed), kinds(1)); for (const x of EXAM.paper(seed, 'reading')) used.add(x.q.passage.id); }
  assert.deepEqual([...used].sort(), READING.EXAM.map(t => t.id).sort());
  assert.ok(READING.TEXTS.every(t => !used.has(t.id)));
});

test('handing in keeps what was right, so the score stays when the questions change', () => {
  const sheet = filled(4, (x, n) => n % 3 ? 'right' : n % 2 ? 'wrong' : null), before = EXAM.score(sheet);
  for (const p of PARTS) EXAM.handIn(sheet, p, '2027-03-01');
  assert.deepEqual(EXAM.score(sheet), before);
  sheet.seed = 5; assert.deepEqual({ ...EXAM.score(sheet), seed: 4 }, before, 'the questions are not looked at again');
  for (const p of PARTS) for (const m of sheet.parts[p].marks) {
    assert.match(m.topic, /^mt_/); assert.equal('ask' in m, !m.right);
    if (!m.right) { assert.ok(m.ask && m.answer && Boolean(m.said) !== Boolean(m.skipped), m.ask); assert.doesNotMatch(m.ask + m.said + m.answer, /<|undefined|null|NaN/); }
  }
});

// ---------- Maths: six questions, then easier or harder ones ----------
const upTo = (seed, right) => filled(seed, (x, n) => n < right ? 'right' : n < 6 ? 'wrong' : 'right', undefined, ['maths']); // so many of the first six are right
test('maths: the first six are two of each level, and how many are right decides about the other ten', () => {
  const places = s => EXAM.questions(s, 'maths').map(x => x.id + x.level), first = 'order1 time1 graph2 money2 sums3 map3';
  for (let right = 0; right <= 6; right++) { const s = upTo(5, right); assert.equal(places(s).slice(0, 6).join(' '), first); assert.equal(s.parts.maths.path, right < 3 ? 'easy' : right < 5 ? 'middle' : 'hard'); }
  assert.deepEqual([...places(upTo(5, 4))].sort(), TABLE.maths.split(' ').sort(), 'the middle way is the plan of the old papers');
  assert.equal(places(upTo(5, 0)).slice(6).join(' '), 'place1 measure1 pattern1 flat1 chance1 sums1 symmetry1 mass2 sums2 steps2');
  assert.equal(places(upTo(5, 6)).slice(6).join(' '), 'place3 measure3 pattern3 shape3 chance3 steps3 view3 both4 twice4 halves4');
  const s = EXAM.start(5); assert.equal(s.parts.maths.path, '');
  EXAM.answer(s, 'maths', 6, 0); assert.equal(s.parts.maths.path, 'easy', 'nothing was right');
  EXAM.questions(s, 'maths').slice(0, 6).forEach((x, n) => EXAM.answer(s, 'maths', n, rightFor(x.q))); EXAM.route(s); assert.equal(s.parts.maths.path, 'easy', 'going back changes no question that comes after');
  const hand = EXAM.start(5); EXAM.handIn(hand, 'maths', '2027-03-01'); assert.deepEqual([hand.parts.maths.path, hand.parts.maths.marks.length], ['easy', 16]);
});
test('all three ways, 100 seeds: no question twice, one right answer, and three months in a row share none', () => {
  for (const path of ['easy', 'middle', 'hard']) for (let seed = 1; seed <= 100; seed++) {
    const paper = EXAM.paper(seed, 'maths', path); assert.equal(paper.length, 16); assert.equal(new Set(paper.map(x => looks(x.q))).size, 16);
    for (const x of paper) { assert.match(x.q.topic, /^mt_/); if (x.q.choices) assert.equal(new Set(x.q.choices.map(c => c.text ?? c.pic)).size, x.q.choices.length); else assert.ok(Number.isInteger(x.q.answer) && x.q.answer >= 0 && x.q.answer < 1000); }
    if (seed < 25) for (const other of ['easy', 'middle', 'hard']) { const then = new Set([1, 2].flatMap(n => EXAM.paper(seed + n, 'maths', other).map(x => looks(x.q)))); assert.ok(!paper.some(x => then.has(looks(x.q))), `${seed} ${path} ${other}`); }
  }
});
test('the ruler: harder right answers count more, and the old papers are on it too', () => {
  const marks = (...list) => list.flatMap(([level, right, of]) => Array.from({ length: of }, (_, i) => ({ level, right: i < right }))), at = (...list) => EXAM.ruler(marks(...list)).score;
  const same = at([1, 5, 5], [2, 3, 5], [3, 1, 6]), hard = at([1, 2, 2], [2, 2, 2], [3, 5, 9], [4, 0, 3]), easy = at([1, 9, 9], [2, 0, 5], [3, 0, 2]);
  assert.ok(easy < same && same < hard, `${easy} ${same} ${hard}: 9 of 16 right each time`);
  for (const [level, middle] of [[1, 30], [2, 50], [3, 70], [4, 90]]) assert.ok(Math.abs(at([level, 40, 80]) - middle) <= 2, `half of level ${level}`);
  assert.ok(at([1, 5, 5], [2, 5, 5], [3, 6, 6]) > 80 && at([1, 0, 5], [2, 0, 5], [3, 0, 6]) < 20);
  const old = filled(1, x => x.level < 3 ? 'right' : 'wrong', undefined, PARTS, true), now = filled(2, x => x.level < 3 ? 'right' : 'wrong');
  const c = EXAM.compare(EXAM.score(old), EXAM.score(now));
  assert.equal(c.maths.say, 'same', JSON.stringify(c.maths)); assert.deepEqual(c.parts.map(p => p.part), ['language', 'reading']); assert.equal(c.total.of, 31); assert.ok([...c.kinds, ...c.areas].every(k => k.part !== 'maths'));
  const better = EXAM.compare(EXAM.score(upTo(1, 1)), EXAM.score(upTo(2, 6))); assert.equal(better.maths.say, 'up'); assert.deepEqual(better.parts, []);
});
test('a sheet from before has its own questions and is compared as before', () => {
  const sheet = EXAM.start(3), old = structuredClone(sheet); delete old.parts.maths.path; assert.equal(EXAM.fits(old, 'maths'), false);
  assert.equal(EXAM.questions(old, 'maths').map(x => x.id + x.level).join(' '), TABLE.maths);
  const one = structuredClone(filled(1, () => 'right')), two = structuredClone(filled(2, () => 'right')); for (const s of [one, two]) { delete s.parts.maths.path; s.parts.maths.marks = EXAM.paper(s.seed, 'maths').map((x, n) => ({ id: x.id, level: x.level, topic: x.q.topic, right: n < 9 })); }
  const c = EXAM.compare(EXAM.score(one), EXAM.score(two)); assert.equal(c.maths, undefined); assert.deepEqual(c.parts.map(p => p.part), PARTS); assert.equal(c.total.of, 47);
});
