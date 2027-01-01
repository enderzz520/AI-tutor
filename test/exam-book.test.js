// The monthly test in the app: when it comes, which paper each iPad gets, what it changes in the practice, and the backup.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');
const T = require('../topics.js');
const EXAM = require('../exam.js');
const BOOK = require('../exam-book.js');
const { live, pretendChild, seeded } = require('../tools/pretend-child.js');

const DAY = '2027-03-01', later = n => C.addDays(DAY, n), copy = structuredClone, { PARTS } = EXAM;
const rightFor = q => q.write ? q.tap ? { at: q.answer, word: q.write } : q.write : q.answer;
const wrongFor = q => q.order ? [...q.answer].reverse() : q.write ? q.tap ? { at: q.answer, word: 'zz' } : 'zz' : q.choices ? (q.answer + 1) % q.choices.length : q.tap ? q.answer ? 0 : 1 : q.answer + 1;
// One paper on one day. good(item, n): true, false or null (left out)
function doPaper(sheet, part, date, good = () => true) {
  EXAM.PLAN[part].forEach((_, n) => { if (part === 'maths' && n === EXAM.FIRST) EXAM.route(sheet); const x = EXAM.questions(sheet, part)[n], g = good(x, n); if (g !== null) EXAM.answer(sheet, part, n, g ? rightFor(x.q) : wrongFor(x.q)); });
  sheet.parts[part].seconds = 700; EXAM.handIn(sheet, part, date);
}
function doTest(state, date, good, seed = 3) { const t = EXAM.next(state.exam, date, seeded(seed)); PARTS.forEach((p, i) => doPaper(t, p, C.addDays(date, i), good)); return t; }

test('the first test: "where to start" is done, and then three days of practice', () => {
  const s = C.newState(), rng = seeded(1);
  for (let n = 0; n < 2; n++) { assert.equal(BOOK.due(s), null); live(s, later(n), () => true, rng); }
  assert.ok(s.placement.done);
  live(s, later(1), () => true, rng, Infinity, 'maths'); assert.equal(BOOK.due(s), null, 'the day "where to start" ended does not count');
  for (const n of [2, 3]) { live(s, later(n), () => true, rng); live(s, later(n), () => true, rng, Infinity, 'maths'); }
  assert.equal(BOOK.due(s), null, 'two days, however often');
  live(s, later(6), () => true, rng, Infinity, 'maths');
  assert.deepEqual([BOOK.due(s), BOOK.isOn(s, later(6)), BOOK.isOn(s, later(7))], [later(7), false, true]);
  assert.equal(BOOK.isOn(pretendChild(DAY), DAY), true, 'a child who has practised for weeks');
  assert.equal(BOOK.isOn(C.newState(), DAY), false);
});

test('then every four weeks. A grown-up can bring it on or put it off for a week', () => {
  const s = pretendChild(DAY); doTest(s, DAY);
  assert.equal(EXAM.open(s.exam), null);
  assert.deepEqual([BOOK.due(s), BOOK.isOn(s, later(29)), BOOK.isOn(s, later(30))], [later(30), false, true]);
  BOOK.putOff(s, later(30)); assert.deepEqual([30, 36, 37].map(n => BOOK.isOn(s, later(n))), [false, false, true]);
  BOOK.bringOn(s); assert.equal(BOOK.isOn(s, later(30)), true);
  const early = pretendChild(DAY); doTest(early, DAY); BOOK.bringOn(early); assert.equal(BOOK.isOn(early, later(5)), true);
  const t = EXAM.next(early.exam, later(5)); assert.deepEqual([early.exam.open, EXAM.open(early.exam)], [false, t]);
  doPaper(t, 'maths', later(5)); assert.equal(BOOK.isOn(early, later(60)), true, 'stays until all three are done'); BOOK.putOff(early, later(60)); assert.equal(BOOK.isOn(early, later(61)), false);
});

test('two new iPads get other papers, and one iPad gets other papers three months in a row', () => {
  const book = () => ({ tests: [], open: false, later: null }), seeds = Array.from({ length: 300 }, () => EXAM.next(book(), DAY).seed);
  assert.equal(new Set(seeds).size, 300, 'every iPad begins somewhere else');
  assert.ok([0, 1, 2].every(set => seeds.filter(s => s % 3 === set).length > 60), 'the sets of texts too');
  const all = seed => ['maths', 'language'].map(p => JSON.stringify(EXAM.paper(seed, p).map(x => [x.q.text, x.q.sentence, x.q.picture])));
  for (let i = 0; i < 20; i += 2) all(seeds[i]).forEach((p, n) => assert.notEqual(p, all(seeds[i + 1])[n]));
  const one = book(), tests = [0, 30, 60].map(n => { const t = EXAM.next(one, later(n)); for (const p of PARTS) EXAM.handIn(t, p, later(n)); return t.seed; });
  assert.deepEqual(tests, [tests[0], tests[0] + 1, tests[0] + 2]);
  assert.equal(new Set(tests.flatMap(s => EXAM.paper(s, 'reading').map(x => x.q.passage.id))).size, 9);
});

test('six months without a text that was there before. A child who has done some of the old sets gets the new ones first', () => {
  const done = (book, n) => { const t = EXAM.next(book, later(n * 30), seeded(n + 1)); for (const p of PARTS) EXAM.handIn(t, p, later(n * 30)); return EXAM.paper(t.seed, 'reading')[0].q.passage.exam; };
  const fresh = { tests: [], open: false, later: null }, sets = Array.from({ length: 12 }, (_, n) => done(fresh, n));
  assert.deepEqual([new Set(sets.slice(0, 6)).size, sets.slice(6)], [6, sets.slice(0, 6)]);
  for (const first of [7, 8, 9]) for (const before of [1, 2, 3, 5]) { // tests with the seeds from before
    const tests = Array.from({ length: before }, (_, n) => { const t = { ...EXAM.start(first + n), began: DAY }; for (const p of PARTS) EXAM.handIn(t, p, DAY); return t; });
    const s = C.newState(); s.exam = { tests, open: false, later: null };
    const back = C.importBackup(C.exportBackup(s)).exam, old = tests.map(t => EXAM.score(t));
    assert.ok(back.tests.every(t => PARTS.every(p => EXAM.fits(t, p))), 'the questions are the same as before');
    const seen = new Set(tests.map(t => t.seed % 3 + 1)), next = Array.from({ length: 6 - seen.size }, (_, n) => done(back, n + 1));
    assert.equal(new Set([...seen, ...next]).size, 6, `${first} ${before}: ${next}`);
    assert.deepEqual(back.tests.slice(0, before).map(t => EXAM.score(t)), old);
    const more = C.newState(); more.exam = back; assert.deepEqual(C.importBackup(C.exportBackup(more)).exam, back);
  }
});

test('what was wrong is asked again in a few days, what was right counts as one right answer', () => {
  const s = pretendChild(DAY), before = copy(s), t = doTest(s, DAY, x => !['money', 'verb'].includes(x.id));
  assert.equal(BOOK.note(s), true); const once = copy(s); assert.equal(BOOK.note(s), false, 'only once'); assert.deepEqual(s, once);
  const [money, verb] = ['money', 'verb'].map(id => Object.values(t.parts).flatMap(p => p.marks).find(m => m.id === id).topic);
  const soon = (id, n) => { const old = before.topics[id]; return old?.stage === 0 && old.due < later(n) ? old.due : later(n); }; // a mistake that waits already does not wait longer
  assert.deepEqual([s.topics[money].stage, s.topics[money].due, s.topics[verb].stage, s.topics[verb].due], [0, soon(money, 3), 0, soon(verb, 4)]);
  for (const id in s.topics) if (id !== money && id !== verb) assert.ok(s.topics[id].stage <= Math.min((before.topics[id]?.stage ?? 0) + 1, C.KNOWN) && s.topics[id].stage >= (before.topics[id]?.stage ?? 0), `${id} moves one step at most`);
  assert.deepEqual(s.log.slice(before.log.length).map(e => [e.date, e.door, e.done, e.seconds, e.wrong]), [[DAY, 'exam', true, 700, [money]], [later(1), 'exam', true, 700, [verb]], [later(2), 'exam', true, 700, undefined]]);
  const asked = day => { const c = copy(s), kinds = []; for (const n of [0, 1]) for (const i of live(c, C.addDays(day, n), () => true, seeded(n)).items) kinds.push(i.id); return kinds; };
  assert.ok(asked(later(4)).includes(money) && asked(later(4)).includes(verb), 'new questions about both in the next two days of Today');
  assert.equal(C.nextDay(s, later(3)), C.nextDay(before, later(3)), 'the days of Today take turns as before');
});

test('the two challenge questions go into the record of their kinds', () => {
  const s = pretendChild(DAY); for (const e of s.log) delete e.wrong; s.writing = []; /* round six: a whole-text test would take the quiet part and the challenge question would not fit; this test is only about the challenge record */ s.challenge = { level: 2, run: [], kinds: { view: { date: later(-20), how: 'alone' } } };
  const t = EXAM.next(s.exam, DAY, seeded(1)); doPaper(t, 'maths', DAY, (x, n) => x.id !== 'view' && n > 1); BOOK.note(s); // four of the first six are right: the ten of the plan
  assert.deepEqual(s.challenge, { level: 2, run: ['spin'], kinds: { view: { date: DAY, how: 'not' }, spin: { date: DAY, how: 'alone' } } });
  s.log.push({ date: later(1), seconds: 1, done: true, kind: 'practice', day: 'language', think: { id: 'groupsPlus', ok: true } }); // a thinking question and a hard one take turns: now it is the hard one's
  const asked = n => { const c = copy(s); C.startSession(c, later(n), seeded(1)); return c.session.items.filter(i => i.kind === 'challenge').map(i => i.id); };
  assert.deepEqual([asked(2).includes('view'), asked(3)[0]], [false, 'view']);
});

test('something never practised: right is a first step only, wrong comes back. A mistake that waits already does not wait longer', () => {
  const s = C.newState(); s.placement.done = true;
  s.topics.mt_AF2BeFQwfX = { stage: 0, due: DAY, level: 2, run: -1 };
  const t = EXAM.next(s.exam, DAY, seeded(1)); doPaper(t, 'maths', DAY, x => !['money', 'time'].includes(x.id)); BOOK.note(s);
  assert.deepEqual(s.topics.mt_AF2BeFQwfX, { stage: 0, due: DAY, level: 2, run: -1 });
  assert.deepEqual(s.topics.mt_HNOPGJYiRK, { stage: 0, due: later(3), level: 1, run: 0 });
  assert.deepEqual(s.topics.mt_VhBH8wrFC6, { stage: 1, due: later(3), level: 1, run: 0 });
  assert.ok(!Object.values(s.topics).some(r => r.stage > 1), 'nothing is known because of one test');
});

test('half a test: the backup brings it back with every answer, and older backups still work', () => {
  const s = pretendChild(DAY); doTest(s, later(-40), (x, n) => n % 4 ? true : n % 8 ? null : false); BOOK.note(s);
  const t = EXAM.next(s.exam, DAY); doPaper(t, 'maths', DAY, () => false);
  EXAM.paper(t.seed, 'language').slice(0, 9).forEach((x, n) => EXAM.answer(t, 'language', n, rightFor(x.q))); EXAM.answer(t, 'reading', 0, 3); t.parts.language.seconds = 333;
  const back = C.importBackup(C.exportBackup(s)); assert.deepEqual(back.exam, JSON.parse(JSON.stringify(s.exam))); assert.deepEqual(back.log, s.log);
  assert.ok(PARTS.every(p => EXAM.fits(EXAM.open(back.exam), p)));
  assert.deepEqual(C.restartPlacement(s).exam, s.exam);
  const { exam, ...old } = JSON.parse(C.exportBackup(pretendChild(DAY))); assert.deepEqual(C.importBackup(JSON.stringify(old)).exam, C.newState().exam);
  const { log, topics, words, math } = C.importBackup(JSON.stringify(old)); assert.deepEqual({ log, topics, words, math }, { log: old.log, topics: old.topics, words: old.words, math: old.math });
});

test('every sheet the page can save can be read back: 60 of them with all sorts of answers', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const rng = seeded(seed), s = C.newState(); doTest(s, DAY, () => [true, false, null][Math.floor(rng() * 3)], seed);
    assert.deepEqual(C.importBackup(C.exportBackup(s)).exam, JSON.parse(JSON.stringify(s.exam)));
  }
});

test('broken backups of a test are not taken', () => {
  const s = C.newState(); doTest(s, DAY, () => false); const good = JSON.parse(C.exportBackup(s)); C.importBackup(JSON.stringify(good));
  for (const spoil of [e => { e.tests[0].seed = 'x'; }, e => { e.tests[0].began = 'soon'; }, e => { delete e.tests[0].parts.maths; }, e => { e.tests[0].parts.maths.given[0] = '<b>'; }, e => { e.tests[0].parts.maths.marks[0].topic = 'x'; },
    e => { delete e.tests[0].parts.maths.date; }, e => { e.tests[0].parts.maths.marks[0].ask = 5; }, e => { e.tests = 1; }, e => { e.later = 'x'; }]) {
    const bad = copy(good); spoil(bad.exam); assert.throws(() => C.importBackup(JSON.stringify(bad)), String(spoil));
  }
});

test('questions that changed in the middle: only the paper that is not handed in begins again', () => {
  const book = C.newState().exam, t = EXAM.next(book, DAY); doPaper(t, 'maths', DAY); EXAM.answer(t, 'language', 0, 'cat'); const maths = copy(t.parts.maths);
  t.parts.language.print++; EXAM.restart(t, 'language');
  assert.ok(EXAM.fits(t, 'language')); assert.deepEqual([t.parts.language.given[0], t.parts.maths], [null, maths]);
  t.version = 99; EXAM.restart(t, 'language'); assert.ok(EXAM.fits(t, 'language') && EXAM.fits(t, 'reading')); assert.deepEqual(t.parts.maths, maths);
});

test('advice: at most two groups, the weakest first, never one with one or two questions', () => {
  const of = good => { const s = C.newState(); return BOOK.advice(EXAM.score(doTest(s, DAY, good))); };
  assert.deepEqual(of(() => true), []);
  assert.deepEqual(of(x => x.id !== 'money'), [{ part: 'maths', name: '数和运算', right: 6, of: 7 }].filter(g => g.right / g.of < .8), 'one slip is no advice');
  const two = of(x => x.area !== '拼写' && x.id !== 'infer'); assert.deepEqual(two.map(g => [g.part, g.name, g.right]), [['language', '拼写', 0], ['reading', '推一推', 0]]);
  assert.equal(of(() => false).length, 2);
  for (const g of of(() => false)) assert.ok(g.of > 2);
});

test('every point of the test has questions in the practice, or is left alone', () => {
  const missing = new Set(), s = C.newState(); doTest(s, DAY, () => false); BOOK.note(s);
  for (let seed = 1; seed <= 30; seed++) for (const p of PARTS) for (const x of EXAM.paper(seed, p)) { assert.match(x.q.topic, /^mt_/); if (!T.COVERED.has(x.q.topic) && !T.makersOf(x.q.topic).length) missing.add(x.id + ' ' + x.q.topic); }
  for (const x of missing) assert.ok(!(x.split(' ')[1] in s.topics), x);
  assert.equal(EXAM.paper(1, 'maths').find(x => x.id === 'steps').q.topic, T.THINK_TOPIC.groupsPlus);
  assert.deepEqual([...new Set([...missing].map(x => x.split(' ')[0]))].sort(), ['more', 'spin', 'view'], 'spin and view are recorded by kind, the others are points of reading that are not on the map');
});

test('the pages: the texts of the test are not loaded with the practice, and nothing is sent anywhere', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), page = read('index.html');
  assert.ok(!page.includes('reading-data-exam.js') && read('exam.html').includes('reading-data-exam.js'));
  assert.ok(page.indexOf('"exam.js"') < page.indexOf('"core.js"') && page.indexOf('"exam-book.js"') < page.indexOf('"app.js"') && read('map.html').includes('"exam.js"'));
  for (const f of ['exam.js', 'exam-page.js', 'exam-book.js']) assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|https?:|marble_island/.test(read(f)), f);
  for (const f of ['index.html', 'app.js', 'home.js', 'exam-book.js', 'parent.js']) assert.ok(!read(f).includes('?sample'), f);
});
