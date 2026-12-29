const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const T = require('../topics.js');
const M = require('../map-rules.js');
const MAP = require('../data/map.js');
const { SKILLS, THINK } = require('../questions.js');
const { WORD_GROUPS, SENTENCES } = require('../words.js');
const { pretendChild, live, seeded } = require('../tools/pretend-child.js');

const START = '2027-02-01';
const topicIds = new Set(MAP.topics.map(t => t.id));

// ---------- Which knowledge point ----------
test('table: every kind of question is listed, on a real knowledge point or on none', () => {
  assert.deepEqual(Object.keys(T.SKILL_TOPIC).sort(), SKILLS.map(s => s.id).sort());
  assert.deepEqual(Object.keys(T.THINK_TOPIC).sort(), THINK.map(t => t.id).sort());
  assert.deepEqual(Object.keys(T.GROUP_TOPIC).sort(), WORD_GROUPS.map(g => g[0]).sort());
  assert.deepEqual(Object.keys(T.SENTENCE_TOPIC), SENTENCES.map(s => s.id));
  for (const table of [T.SKILL_TOPIC, T.THINK_TOPIC, T.GROUP_TOPIC, T.SENTENCE_TOPIC]) for (const [key, id] of Object.entries(table)) assert.ok(id === null || topicIds.has(id), key);
  assert.ok([...T.COVERED].every(id => topicIds.has(id)));
  assert.equal(T.topicOf({ kind: 'word', id: 'cake' }), T.GROUP_TOPIC['a_e, ai, ay']);
  assert.equal(T.topicOf({ kind: 'made', id: T.MADE[0] }), T.MADE[0]);
});

test('table: points that are not on the map are all known, and never count on it', () => {
  const rng = seeded(1), kinds = [...T.MAKERS, ...T.LANGUAGE_KINDS], asked = new Set(kinds.flatMap(k => k.topics));
  for (const kind of kinds) for (const level of [1, 2, 3]) for (let i = 0; i < 300; i++) asked.add(kind.make(rng, level).topic);
  assert.deepEqual([...asked].filter(id => !topicIds.has(id)).sort(), Object.keys(T.OFF_MAP).sort());
  for (const id of [...Object.values(T.OFF_MAP).flat(), ...T.LATE]) assert.ok([...T.MADE, ...T.LANGUAGE_TOPICS].includes(id), id);
  const s = C.newState();
  for (const id in T.OFF_MAP) s.topics[id] = { stage: 3, due: START, level: 3, run: 0 };
  assert.deepEqual(C.progressOf(s), {});
  assert.deepEqual(C.summary(s, START).mastered, []);
  assert.ok(Object.values(M.states(C.INDEX, C.progressOf(s))).every(x => x !== 'mastered' && x !== 'assumed'));
});

test('table: every point with picture questions can give one, at every level asked for', () => {
  const rng = seeded(1);
  for (const id of T.MADE) for (const level of [1, 2, 3]) {
    const q = T.makeQuestion(id, level, rng);
    assert.ok(q && q.topic === id && q.level >= 1 && q.level <= 3 && (q.form || !q.picture ? q.steps.length : q.explain) && !('then' in q), `${id} ${level}`);
  }
});

// ---------- Records of a question with a picture ----------
const ask = (s, id, more = {}) => { s.session = { date: START, door: 'today', kind: 'practice', pos: 0, items: [{ kind: 'made', id, fill: false, ...more }], at: s.log.length }; s.log.push({ date: START, seconds: 0, done: false, kind: 'practice' }); };
test('pictures: right waits a day and then 14 when it was never wrong, else 3, 7, 14 days. Wrong comes back, 2 in a row change the level', () => {
  const s = C.newState(), id = T.MADE[0];
  const go = (ok, day, more) => { ask(s, id, more); C.record(s, ok, day); const r = s.topics[id]; return [r.stage, r.due, r.level]; };
  const on = n => C.addDays(START, n);
  assert.deepEqual(go(true, START), [1, on(1), 1]);
  assert.deepEqual(go(true, on(1)), [3, on(15), 2]); // never wrong: this is enough
  delete s.topics[id]; s.log.push({ date: on(-1), seconds: 1, done: true, kind: 'practice', wrong: [id] });
  assert.deepEqual(go(true, START), [1, on(3), 1]);
  assert.deepEqual(go(true, START, { fill: true }), [1, on(3), 2]); // the second one the same day only moves the level
  assert.deepEqual(go(true, on(3)), [2, on(10), 2]);
  assert.deepEqual(go(true, on(10)), [3, on(24), 3]);
  assert.deepEqual(go(false, on(24)), [1, on(25), 3]); // right on three days: one mistake is a slip, and it is asked again the next day
  assert.deepEqual(go(false, on(25)), [0, on(25), 2]);
  assert.deepEqual(s.log.at(-1).wrong, [id]);
  delete s.topics[id];
  assert.deepEqual(go(true, START, { confirm: true }), [3, on(14), 1]); // probably known, and it was
  delete s.topics[id];
  assert.deepEqual(go(false, START, { confirm: true }), [0, START, 1]);
});

// ---------- Records from before the pictures ----------
// Written by hand in the format of the version before this one.
const OLD = {
  v: 2,
  placement: { done: true, date: START, skill: 10, missed: false, notYet: ['twos', 'times5and10', 'place3'], group: 5, groupsNotYet: [2, 3, 4] },
  math: { within10: { stage: 3, due: '2027-02-15' }, add20: { stage: 0, due: '2027-02-03' }, twos: { stage: 2, due: '2027-02-13' }, times5and10: { stage: 2, due: '2027-02-14' } },
  words: { cake: { stage: 3, due: '2027-02-15' }, home: { stage: 1, due: '2027-02-06' } },
  think: { at: 2, start: 0, misses: 1, help: ['moreThan'] },
  dict: { level: 1, streak: 1, records: { a1: { ok: true, date: '2027-02-03' }, a2: { ok: false, date: '2027-02-06' } } },
  log: [
    { date: START, seconds: 700.5, done: true, kind: 'check' },
    { date: '2027-02-03', seconds: 600, done: true, kind: 'practice', think: { id: 'gainLose', ok: true }, dict: { id: 'a1', marks: [true, true, true] } },
    { date: '2027-02-06', seconds: 610, done: false, kind: 'practice', think: { id: 'groupsPlus', ok: false }, dict: { id: 'a2', marks: [true, false, true] } },
  ],
};
test('old records and old backups open with nothing lost, and count on the map', () => {
  const s = C.importBackup(JSON.stringify(OLD));
  assert.deepEqual(s, { ...C.newState(), ...OLD, placement: { ...OLD.placement, lines: {}, tune: 0 } });
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  const p = C.progressOf(s), at = id => p[id] && p[id].stage;
  assert.equal(at(T.SKILL_TOPIC.within10), 3);
  assert.equal(at(T.SKILL_TOPIC.twos), 2);
  assert.equal(at(T.THINK_TOPIC.gainLose), 1, 'one of its two kinds is done');
  assert.equal(at(T.THINK_TOPIC.groupsPlus), 0);
  assert.equal(at(T.SENTENCE_TOPIC.a1), 0, 'right on day 3, wrong on day 6');
  assert.equal(at(T.WORD_TOPIC.cake), 1, '2 of its 20 words');
  C.writingEntry(s, '2027-02-07').done = true; // a day with writing has no words
  C.startSession(s, '2027-02-07', seeded(1));
  const has = id => s.session.items.some(i => i.id === id);
  const home = has('home');
  assert.ok(s.session.items.some(i => i.kind === 'made'));
  Object.assign(s, { session: null }).log.at(-1).done = true;
  s.challenge.kinds.latin = { date: '2027-02-07', how: 'alone' }; // a thinking question and a hard one take turns: now it is the thinking question's
  C.startSession(s, '2027-02-08', seeded(1)); // the language day after it
  assert.ok(has('add20') && has('a2') && has('groupsPlus'), 'wrong comes first');
  // Round five, two minutes less a day: a word that was right once can come a few days late. Two new words go first, for a child who spells well: that is worth more than the day it comes back on
  let back = home || has('home');
  for (const day of ['2027-02-08', '2027-02-09', '2027-02-10']) back ||= live(s, day, () => true, seeded(1)).items.some(i => i.id === 'home');
  assert.ok(back, 'the word that is due comes within four days');
});

test('empty records: nothing is known, and the parent page has nothing to say', () => {
  const s = C.newState();
  assert.deepEqual(C.progressOf(s), {});
  assert.deepEqual([C.summary(s, START).mastered, C.summary(s, START).stuck], [[], []]);
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
});

test('new records survive a backup, and bad ones are refused', () => {
  const s = pretendChild(START);
  assert.ok(Object.keys(s.topics).length && s.log.some(e => e.wrong));
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  const edit = f => { const o = JSON.parse(C.exportBackup(s)); f(o, Object.keys(o.topics)[0]); return JSON.stringify(o); };
  C.importBackup(edit(o => { o.topics.mt_goneFromTheMap = { stage: 1, due: START, level: 1, run: 0 }; })); // the map can change
  for (const bad of [edit(o => { o.topics = []; }), edit((o, id) => { o.topics[id].level = 4; }), edit((o, id) => { o.topics[id].run = 2; }), edit((o, id) => { delete o.topics[id].due; }),
    edit(o => { o.topics['<b>'] = { stage: 1, due: START, level: 1, run: 0 }; }), edit(o => { o.log[1].wrong = ['<b>']; }), edit(o => { o.log[1].wrong = 'x'; })]) assert.throws(() => C.importBackup(bad));
});

// ---------- For the grown-ups ----------
test('parent page: new this week needs a second right answer this week. Stuck means wrong on 3 days', () => {
  const s = C.newState(), today = C.addDays(START, 20), [a, b, c, d] = T.MADE, on = n => C.addDays(today, n);
  s.placement.done = true;
  s.topics = { [a]: { stage: 2, due: on(2), level: 1, run: 0 }, [b]: { stage: 2, due: on(-3), level: 1, run: 0 }, [c]: { stage: 0, due: on(-1), level: 1, run: 0 }, [d]: { stage: 0, due: on(-1), level: 1, run: 0 } };
  s.log = [-9, -4, -1].map(n => ({ date: on(n), seconds: 1, done: true, kind: 'practice', wrong: n === -9 ? [c] : [c, d] }));
  const sum = C.summary(s, today);
  assert.deepEqual([sum.mastered, sum.stuck, sum.next.length], [[a], [c], 3]);
});

test('the first three weeks bring opposites, clues in a story and words that mean the same, and new points of English take turns', () => {
  for (const level of [0, 3]) for (const seed of [3, 4, 5]) { // from the beginning, and everything right in "where to start"
    const s = C.newState(), rng = seeded(seed), first = {}, turns = [];
    for (let d = 1; d <= 40; d++) {
      const before = new Set(Object.keys(s.topics)), { items } = live(s, C.addDays(START, d - 1), item => s.placement.done ? rng() < 0.9 : level === 3, rng);
      for (const i of items) if (i.kind === 'language') first[i.name] ??= d;
      if (s.placement.done) turns.push(...Object.keys(s.topics).filter(id => !before.has(id) && T.ABOUT_WORDS.includes(id)).map(() => d));
      for (const i of items) if (i.id === 'mt_own_nearest' && !before.has(i.id)) { first.nearest ??= d; const p = C.progressOf(s), good = id => p[id]?.stage >= 2; assert.ok(s.topics.mt_9L3NQqgqRd || T.SHOWN_BY.mt_9L3NQqgqRd.some(good) || Object.keys(p).filter(id => C.INDEX.byId[id]?.subject === 'maths' && C.INDEX.byId[id].level > 1 && good(id)).length > 3, 'the number line comes first, or is known'); }
    }
    // Writing takes some of the time. Of 24 children, half have all three by day 11, and 20 by day 17. The slowest were at day 26 and day 32
    for (const [kind, by] of [['opposite', 18], ['context', 26], ['same', 32]]) assert.ok(first[kind] <= by, `${kind}: day ${first[kind]}`);
    assert.ok(first.opposite < first.same, 'opposites first');
    assert.ok(first.nearest <= 40, `nearest ten: day ${first.nearest}`);
    assert.equal(new Set(turns).size, turns.length, 'one new point about words in a day at most');
  }
  assert.deepEqual([...T.ABOUT_WORDS].sort(), [...new Set(T.LANGUAGE_KINDS.filter(k => ['same', 'opposite', 'parts', 'compound', 'meanings', 'context', 'shades', 'abc'].includes(k.id)).flatMap(k => k.topics))].sort());
});
