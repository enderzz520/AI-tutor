// How Today shares its time out between the papers of the test, how fast a strong child moves up, and that a child who has a hard time gets on too.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const T = require('../topics.js');
const S = require('../spelling.js');
const { live, seeded, loadLessons, learner } = require('../tools/pretend-child.js');
loadLessons();

const START = '2027-02-01', on = n => C.addDays(START, n), copy = structuredClone, mean = list => list.reduce((a, b) => a + b, 0) / list.length;
const share = p => (i, rng) => rng() < p;
function days(n, right, seed, look = () => {}, state = C.newState(), from = 0) {
  const rng = seeded(seed);
  for (let d = from; d < from + n; d++) { const old = copy(state), { items } = live(state, on(d), i => right(i, rng, state), rng, Infinity, 'today', true); look(old, on(d), items, state); }
  return state;
}

// ---------- The time, by paper ----------
const PAPER = { quick: 'maths', made: 'maths', math: 'maths', think: 'maths', challenge: 'maths', language: 'language', word: 'language', dict: 'language', sound: 'language', which: 'language', build: 'language', read: 'reading', short: 'reading', writing: 'writing', hear: 'listening', aloud: 'listening', decode: 'listening', lines: 'listening' };
const paperOf = i => i.kind === 'lesson' ? { reading: 'reading', writing: 'writing', english: 'language' }[LESSONS.find(l => l.id === i.id).subject] ?? 'maths' : PAPER[i.kind];
// Minutes for each paper on the clock of this child: it needs about 7 seconds where core.js counts 10. A lesson, a step of writing and what is listened to or read aloud take what they take
function minutes(items) {
  const out = {}, done = items.filter(i => !i.again && (i.minutes || i.example || i.ok !== undefined)), text = new Set();
  for (const i of done) {
    const paper = paperOf(i), all = i.kind === 'read' && text.has(i.id) ? C.READ_SECONDS[T.TEXTS[i.id]?.[0] ?? 1].ask : C.estimate([i]);
    if (i.kind === 'read') text.add(i.id);
    out[paper] = (out[paper] ?? 0) + all * (i.minutes || paper === 'listening' ? 1 : .7) / 60;
  }
  return out;
}
for (const [name, p] of [['always right', 1], ['9 in 10 right', .9], ['8 in 10 right', .8]]) test(`60 days, ${name}: maths 40 % of the time at most, English with spelling 20 %, reading 15 %, writing 15 to 22 %, listening about 10 %`, () => {
  const sum = {}, english = [], own = [], all = [];
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9]) days(60, share(p), seed, (old, day, items, now) => { // nine children: with three, one who reads easy texts moves every share by a point
    const m = minutes(items), whole = Object.values(m).reduce((a, b) => a + b, 0);
    for (const k in m) sum[k] = (sum[k] ?? 0) + m[k];
    if (now.log.findLast(e => !e.door).kind === 'check' || !old.log.some(e => e.day)) return;
    all.push(whole);
    assert.ok(items.filter(i => i.kind === 'challenge').length <= 1, 'one challenge question a day');
    if (items[0].kind !== 'lesson') english.push(items.filter(i => i.kind === 'language' && !i.example && !i.again).reduce((n, i) => n + (i.fix ? 2 : 1), 0)); // a text with mistakes takes as long as four questions
  });
  const whole = Object.values(sum).reduce((a, b) => a + b, 0), of = k => sum[k] / whole, says = JSON.stringify(Object.fromEntries(Object.keys(sum).map(k => [k, Math.round(of(k) * 100)])));
  assert.ok(of('maths') <= .4 && of('maths') >= .22 && of('language') >= .17 && of('reading') >= .15 && of('writing') >= .15 && of('writing') <= .24 && of('listening') >= .08 && of('listening') <= .14, says);
  // Round five: 20 minutes are the most for every child, where it was 27, and next to a reading text there are five questions about maths. So one day in eight has one English question: next to the longest texts. It was two on nine days in ten
  assert.ok(mean(english) >= 2.4 && english.filter(n => n >= 2).length >= english.length * .87, `${mean(english)} English questions a day, two or more on ${english.filter(n => n >= 2).length} of ${english.length}`);
  // On this clock (7 seconds for 10). By the table of core.js it is 19 minutes, see steady.test.js. It was 15
  assert.ok(mean(all) >= 14.5 && mean(all) <= 18.5 && Math.max(...all) <= 20.5, `${mean(all)} minutes, ${Math.max(...all)} at most`);
});

// ---------- A strong child ----------
const ask = (s, item, ok, day, door = 'today') => { s.session = { date: day, door, kind: 'practice', pos: 0, items: [{ ...item }], at: s.log.length }; s.log.push({ date: day, seconds: 0, done: true, kind: 'practice' }); C.record(s, ok, day); s.session = null; };
const begun = () => { const s = C.newState(); s.placement.done = true; return s; };
test('right the first time and right again the next day: that is enough for two weeks, and it gets harder. After a mistake it takes the long way', () => {
  const id = 'mt_enj1sMcfOT', q = { kind: 'language', id }, s = begun(), r = () => [s.topics[id].stage, s.topics[id].due, s.topics[id].level];
  ask(s, q, true, on(0)); assert.deepEqual(r(), [1, on(1), 1]);
  ask(s, q, true, on(1)); assert.deepEqual(r(), [C.KNOWN, on(15), 2]);
  ask(s, q, true, on(15)); assert.deepEqual(r(), [C.KNOWN, on(45), 3], 'and harder again, and now it waits a month');
  ask(s, q, false, on(45)); assert.deepEqual(r(), [1, on(46), 3], 'one slip: it is asked again the next day');
  ask(s, q, false, on(46)); assert.deepEqual(r(), [0, on(46), 2], 'and back down');
  ask(s, q, true, on(46)); assert.deepEqual(r(), [1, on(49), 2], 'three days now, as for everybody');
  ask(s, q, true, on(49)); assert.equal(s.topics[id].stage, 2);
});
test('60 days, 9 in 10 right: Year 2 has begun, most of Year 3 has begun, and nobody meets more than 3 new points a day', () => {
  const left = [1, 2, 3, 4, 5, 6, 7, 8].map(seed => { const s = days(60, share(.9), seed), p = C.progressOf(s); return [2, 3].map(y => [...T.COVERED].filter(id => C.INDEX.byId[id].level === y && !p[id]).length); });
  // Today in round five: a day has 19 minutes by the table and not 21 to 27, what was wrong is not asked again and again, and next to a text there are four sums and one picture question. So fewer pictures, and fewer new points: 11 of Year 2 and 24 of Year 3 are left on day 60, and for a child who gets everything right Year 4 begins weeks earlier
  assert.ok(mean(left.map(x => x[0])) <= 12 && left.every(([two, three]) => two <= 16 && three <= 28) && mean(left.map(x => x[1])) <= 25, JSON.stringify(left)); // round five: it was 3 children with 2 of Year 2 at most for each. Of 48 children 5 had more than that before round five, too (1.1 on average, 5 at most), so it hung on the 3 that were picked. Now 8 children, and 2 on average
  // round three: 28 of Year 3. With writing in one go, short reads and quick sums there are fewer picture questions than without them, when it was 12
});
test('one hard question about a whole part of maths: right, and the others are taken as known until they are asked. Wrong, and nothing is', () => {
  const [id, a, b] = T.MADE, item = { kind: 'made', id, level: 3, skips: [a, b] };
  const s = begun(), t = begun();
  ask(s, item, true, on(0)); ask(t, item, false, on(0));
  for (const x of [a, b]) assert.ok(s.topics[x].guess && s.topics[x].stage === C.KNOWN && s.topics[x].due <= on(5) && !t.topics[x]);
  assert.deepEqual([s.topics[id].level, t.topics[id].level, t.topics[id].stage], [3, 1, 0]);
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
});
test('words: the two hardest of a group first. Both right: the group counts as known, and one of the others is asked now and then. One wrong: word by word', () => {
  const g = 'igh', [one, two] = [...SOUNDS[g].words].filter(w => !S.OLD.has(w)).sort((x, y) => y.length - x.length), rest = SOUNDS[g].words.filter(w => ![one, two].includes(w) && !S.OLD.has(w));
  for (const ok of [true, false]) {
    const s = begun();
    for (const [w, right] of [[one, true], [two, ok]]) { ask(s, { kind: 'word', id: w, last: true, probe: g }, right, on(0)); S.note(s, { id: w, ok: right, probe: g }, true, on(0)); }
    assert.ok(rest.length && rest.every(w => ok ? s.words[w].guess && s.words[w].due > on(14) : !s.words[w]));
    if (ok) { ask(s, { kind: 'word', id: rest[0], last: true }, false, on(21)); assert.ok(rest.slice(1).every(w => s.words[w].stage === 1), 'one of them wrong: the others are asked soon'); }
    assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  }
  const met = [1, 2, 3].map(seed => Object.keys(days(60, share(1), seed).words).filter(w => !S.OLD.has(w)).length);
  assert.ok(mean(met) >= 80, `${met} new words`); // before: 14, then 150. Round five: two minutes less a day, and for a child who gets everything right words make room for maths and a third question about English
});

// ---------- Small lessons ----------
test('something big that is new begins with its lesson, two lessons a week at most, never on two days in a row', () => {
  for (const [p, some] of [[1, 3], [.9, 5]]) for (const seed of [1, 2]) {
    const s = days(60, share(p), seed), on = s.lessons.map(l => l.date);
    assert.ok(on.length >= some, `${on.length} lessons`);
    on.forEach((d, i) => assert.ok(!i || d > C.addDays(on[i - 1], 1)));
    on.forEach((d, i) => assert.ok(i < 2 || on[i - 2] <= C.addDays(d, -7), `${on}`));
  }
});
test('wrong twice on one day, or on two days: the lesson is there the next day', () => {
  const s = begun(), id = 'mt_GRWwTDZ3wD';
  s.log.push({ date: on(-9), seconds: 1, done: true, kind: 'practice' }, { date: on(-1), seconds: 1, done: true, kind: 'practice', day: 'reading' }, { date: on(0), seconds: 1, done: true, kind: 'practice', day: 'language', wrong: [id] });
  s.topics[id] = { stage: 0, due: on(0), level: 1, run: -1 };
  assert.equal(C.lessonToday(s, on(1), 'language'), null, 'once is not enough');
  s.log.at(-1).fresh = [{ kind: 'made', id, ok: false }];
  assert.ok(C.lessonToday(s, on(1), 'language').helps.includes(id));
  assert.equal(C.nextDay(s, on(1)), 'language', 'the text waits');
});

// ---------- A child who has a hard time ----------
test('often wrong: Today is not longer than for others, more than before is right, and the child gets on', () => {
  const how = (right, seeds = [1, 2, 3]) => seeds.map(seed => {
    let ok = 0, of = 0; const all = [];
    const s = days(60, right, seed, (old, day, items, now) => { const e = now.log.findLast(e => e.day); if (!e || old.log.filter(e => e.of).length < 6) return; ok += e.right; of += e.of; all.push(Object.values(minutes(items)).reduce((a, b) => a + b, 0)); });
    const known = n => { const p = C.progressOf(n); return Object.values(p).filter(r => r.stage > 1 && !r.guess).length; };
    return { right: ok / of, long: mean(all), known: known(s), s };
  });
  const kid = how((i, rng, s) => learner(i, rng, s), [1, 2, 3, 4, 5, 6, 7, 8, 9]), poor = how(share(.45)), half = how(share(.5)), well = how(share(.9));
  assert.ok(mean(kid.map(x => x.right)) >= .6, `${kid.map(x => x.right)}`);
  assert.ok(mean(kid.map(x => x.known)) >= 40, `${kid.map(x => x.known)}`);
  for (const list of [poor, half]) assert.ok(mean(list.map(x => x.known)) >= 6, `${list.map(x => x.known)}`); // about 10 on average, but for one child it can be 3 or 18: the answers are only chance
  for (const x of [...poor, ...half]) assert.ok(x.long < mean(well.map(w => w.long)) + 1, `${x.long} minutes`); // round five: every day has 15 to 20 minutes, for every child. It was two minutes less
});
test('wrong twice on the easiest level: what it needs first is asked, and it waits for that', () => {
  const s = begun(), id = T.MADE.find(id => C.INDEX.byId[id]?.level === 2 && M_NEEDS(id).length && M_NEEDS(id).every(i => T.MADE.includes(i))), first = M_NEEDS(id);
  s.topics[id] = { stage: 1, due: on(0), level: 1, run: 1 };
  ask(s, { kind: 'made', id }, false, on(0)); assert.ok(first.every(i => !s.topics[i]), 'once is not enough');
  ask(s, { kind: 'made', id }, false, on(1)); assert.ok(first.every(i => s.topics[i].due <= on(1)), 'they are asked now');
  C.openDoor(s, on(4), 'maths', seeded(1));
  assert.ok(!s.session.items.some(i => i.id === id), 'it waits');
  s.session = null;
  for (const i of first) ask(s, { kind: 'made', id: i }, true, on(4));
  C.openDoor(s, on(4), 'maths', seeded(1));
  assert.ok(s.session.items.some(i => i.id === id), 'and comes back');
});
const M_NEEDS = id => needs(C.INDEX, id);
test('always wrong: no lesson comes a third time in two weeks, and the lesson for a grown-up and the child together has a name', () => {
  for (const seed of [1, 2]) {
    let named = 0;
    const s = days(40, share(0), seed, (old, day) => { named += !!C.lessonForTwo(old, day); });
    for (const l of s.lessons) assert.ok(s.lessons.filter(x => x.id === l.id && x.date >= l.date && x.date < C.addDays(l.date, 14)).length <= 2, l.id);
    assert.ok(named > 5 && LESSONS.some(l => l.id === C.lessonForTwo(s, on(40))));
  }
});

// ---------- The day of a paper ----------
test('on a day with a paper of the monthly test, Today is five minutes, with no text and nothing at the end', () => {
  const s = days(20, share(.9), 1);
  globalThis.EXAM_BOOK = { isOn: () => true };
  try {
    C.startSession(s, on(20), seeded(1));
    const { items } = s.session;
    assert.ok(items.length >= 3 && C.estimate(items) <= 5 * 60 && items.every(i => ['made', 'language', 'math'].includes(i.kind)), `${items.map(i => i.kind)}`);
  } finally { delete globalThis.EXAM_BOOK; }
});

test('nobody does the paper: Today is short on two days, then as long as ever. After a paper it is short again, and a backup keeps that', () => {
  const s = days(20, share(.9), 1), long = n => { live(s, on(n), i => share(.9)(i, seeded(n)), seeded(n)); return !s.log.findLast(e => e.day).brief; };
  globalThis.EXAM_BOOK = { isOn: () => true }; globalThis.EXAM = require('../exam.js');
  try {
    assert.deepEqual([20, 21, 22, 23, 24].map(long), [false, false, true, true, true]);
    s.log.push({ date: on(24), seconds: 900, done: true, kind: 'practice', door: 'exam' });
    assert.deepEqual([25, 26, 27].map(long), [false, false, true]);
    assert.equal(C.importBackup(C.exportBackup(s)).log.filter(e => e.brief).length, 4);
  } finally { delete globalThis.EXAM_BOOK; delete globalThis.EXAM; }
});

// ---------- Where to start ----------
test('the second day of "where to start" is about ten questions: a line that goes like the one before needs one', () => {
  for (const [right, most] of [[() => true, 9], [() => false, 9], [i => (i.level ?? 1) < 3, 14], [i => (i.level ?? 2) < 2, 10]]) {
    const s = C.newState(), rng = seeded(1); live(s, on(0), right, rng);
    const n = live(s, on(1), right, rng).items.filter(i => i.line || i.warm || i.easy || i.group !== undefined).length; // without the few easy questions that follow a short one
    assert.ok(s.placement.done && n <= most, `${n} questions`);
  }
});
