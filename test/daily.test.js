const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const T = require('../topics.js');
const M = require('../map-rules.js');
const MAP = require('../data/map.js');
const { SKILLS, THINK } = require('../questions.js');
const { WORD_GROUPS, SENTENCES } = require('../words.js');

const seeded = s => () => {
  s = s + 0x6D2B79F5 | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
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
  const rng = seeded(1), asked = new Set(T.MAKERS.flatMap(k => k.topics));
  for (const kind of T.MAKERS) for (const level of [1, 2, 3]) for (let i = 0; i < 300; i++) asked.add(kind.make(rng, level).topic);
  assert.deepEqual([...asked].filter(id => !topicIds.has(id)).sort(), Object.keys(T.OFF_MAP).sort());
  for (const id of [...Object.values(T.OFF_MAP).flat(), ...T.LATE]) assert.ok(T.MADE.includes(id), id);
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
    assert.ok(q && q.topic === id && q.level >= 1 && q.level <= 3 && q.explain && !('then' in q), `${id} ${level}`);
  }
});

// ---------- 30 days ----------
// What a point needs first, worked out here on its own: every required point with questions, looking past the ones without.
const before = Object.fromEntries(MAP.topics.map(t => [t.id, MAP.links.filter(l => l.to === t.id && l.strength === 'hard').map(l => l.from)]));
const needed = id => before[id].flatMap(i => T.COVERED.has(i) ? [i] : needed(i));
const behind = (id, seen = new Set()) => { for (const i of before[id]) if (!seen.has(i)) { seen.add(i); behind(i, seen); } return seen; };
const SECONDS = { math: 30, made: 75, think: 120, word: 40, dict: 120 }; // a guess for a slow child. See "estimated minutes" for the sums

// Check-up, then 30 days. knows: how many skills and word groups the child has at the check-up.
function month(isRight, { seed = 1, knows = 6, days = 30 } = {}) {
  const rng = seeded(seed), s = C.newState(), late = [], plans = [];
  let day = START;
  for (let d = 0; d <= days; d++, day = C.addDays(day, 1)) {
    const progress = C.progressOf(s), good = i => progress[i] && progress[i].stage >= 2;
    const sure = new Set(Object.keys(progress).filter(good).flatMap(id => [...behind(id)]).filter(id => !progress[id]));
    const old = structuredClone(s);
    C.startSession(s, day, rng);
    const { items, kind } = s.session;
    if (kind === 'practice') {
      const of = k => items.filter(i => i.kind === k);
      plans.push({ items: structuredClone(items), day });
      assert.ok(of('math').length >= 2 && of('math').length <= 4, `${of('math').length} sums`);
      assert.deepEqual([of('think').length, of('dict').length], [1, 1]);
      assert.ok(of('word').length >= 2 && of('word').length <= 3 && of('made').length <= 3);
      if (d > 1) assert.ok(of('made').length >= 2, 'too few picture questions');
      assert.equal(new Set(of('made').map(i => i.text + i.picture)).size, of('made').length, 'the same question twice');
      const seconds = items.reduce((n, i) => n + SECONDS[i.kind], 0);
      assert.ok(seconds <= C.LIMIT_SECONDS, `${seconds} seconds`);
      // Never something new before what it needs.
      const met = new Set([...s.placement.notYet.map(id => T.SKILL_TOPIC[id]), ...s.placement.groupsNotYet.map(g => T.GROUP_TOPIC[WORD_GROUPS[g][0]])]);
      const topics = [...new Set(items.map(T.topicOf).filter(Boolean))];
      for (const id of topics) if (topicIds.has(id) && !progress[id] && !sure.has(id)) for (const i of needed(id)) assert.ok(good(i) || sure.has(i), `${id} came before ${i}`);
      // Not on the map: what it needs first is there, and the Year 4 ones wait for level 2.
      for (const id of topics) if (!topicIds.has(id) && !old.topics[id]) {
        for (const i of T.OFF_MAP[id]) assert.ok(good(i) || sure.has(i) || old.topics[i] && old.topics[i].stage >= 2, `${id} came before ${i}`);
        const levels = Object.entries(old.topics).filter(([i]) => topicIds.has(i)).map(x => x[1].level);
        if (T.LATE.includes(id)) assert.ok(levels.filter(l => l > 1).length * 2 >= levels.length && levels.length >= 3, `${id} came too early`);
      }
      assert.ok(topics.filter(id => !progress[id] && !old.topics[id] && !sure.has(id) && !met.has(id)).length <= 2, 'more than 2 new points in a day');
      // Wrong last time: back in the very next practice.
      for (const [k, records] of [['math', old.math], ['word', old.words], ['made', old.topics]])
        for (const id in records) if (records[id].stage === 0) assert.ok(of(k).some(i => i.id === id), `${id} did not come back`);
      // Learnt lately: how many days after the due day it is checked.
      for (const [k, records] of [['math', old.math], ['word', old.words], ['made', old.topics]])
        for (const i of of(k)) if (records[i.id] && !i.fill && records[i.id].stage > 0 && records[i.id].stage < 3) late.push((Date.parse(day) - Date.parse(records[i.id].due)) / 864e5);
    }
    while (s.session) {
      const item = s.session.items[s.session.pos];
      const ok = kind === 'check' ? (item.kind === 'math' ? s.placement.skill : s.placement.group) < knows : isRight(item, rng);
      if (item.kind === 'dict') item.marks = [ok, true, true];
      C.record(s, ok, day);
      C.next(s, day, rng);
    }
    for (const id in progress) assert.ok(id in C.progressOf(s), 'a record got lost');
  }
  return { s, late, plans, today: C.addDays(day, -1) };
}
const mastered = s => Object.values(C.progressOf(s)).filter(r => r.stage >= 2).length;

for (const knows of [0, 3, 6, 12, 18]) {
  test(`30 days, everything right, ${knows} skills to begin with: always something to do, and it gets ahead`, t => {
    for (let seed = 1; seed <= 10; seed++) {
      const { s, late, plans } = month(() => true, { seed, knows });
      assert.ok(mastered(s) >= 25, `only ${mastered(s)} mastered`);
      assert.ok(Math.max(...late) <= 7, `${Math.max(...late)} days late`);
      assert.ok(late.filter(n => n <= 1).length / late.length > 0.6);
      assert.ok(plans.flatMap(p => p.items).some(i => i.level === 3));
      if (seed === 1) t.diagnostic(`${mastered(s)} mastered, checks at most ${Math.max(...late)} days late, ${Math.round(100 * late.filter(n => n <= 1).length / late.length)}% within a day`);
    }
  });
  test(`30 days, everything wrong, ${knows} skills to begin with: small, the same things come back, nothing moves on`, () => {
    for (let seed = 1; seed <= 10; seed++) {
      const { s, plans, today } = month(() => false, { seed, knows });
      assert.equal(plans.length, 30);
      assert.ok(Object.values(s.topics).every(r => r.stage === 0 && r.level === 1));
      const { mastered: news, stuck } = C.summary(s, today);
      assert.deepEqual(news, []);
      assert.ok(stuck.length > 0);
    }
  });
  test(`30 days, half right, ${knows} skills to begin with`, () => {
    for (let seed = 1; seed <= 10; seed++) assert.ok(mastered(month((item, rng) => rng() < 0.5, { seed, knows }).s) >= 1);
  });
}

test('a year, everything right: every point with questions is mastered, so nothing on the way is locked for good', () => {
  const { s } = month(() => true, { knows: 0, days: 150 });
  assert.deepEqual(T.MADE.filter(id => !s.topics[id]), []);
  const states = M.states(C.INDEX, C.progressOf(s));
  assert.deepEqual([...T.COVERED].filter(id => !['mastered', 'learning'].includes(states[id])), []);
});

// ---------- Records of a question with a picture ----------
const ask = (s, id, more = {}) => { s.session = { date: START, kind: 'practice', pos: 0, items: [{ kind: 'made', id, fill: false, ...more }] }; s.log.push({ date: START, seconds: 0, done: false, kind: 'practice' }); };
test('pictures: right waits 3, 7, 14 days, wrong comes back, 2 in a row change the level', () => {
  const s = C.newState(), id = T.MADE[0];
  const go = (ok, day, more) => { ask(s, id, more); C.record(s, ok, day); const r = s.topics[id]; return [r.stage, r.due, r.level]; };
  const on = n => C.addDays(START, n);
  assert.deepEqual(go(true, START), [1, on(3), 1]);
  assert.deepEqual(go(true, START, { fill: true }), [1, on(3), 2]); // the second one the same day only moves the level
  assert.deepEqual(go(true, on(3)), [2, on(10), 2]);
  assert.deepEqual(go(true, on(10)), [3, on(24), 3]);
  assert.deepEqual(go(false, on(24)), [0, on(24), 3]);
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
  assert.deepEqual(s, { ...OLD, topics: {}, session: null });
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  const p = C.progressOf(s), at = id => p[id] && p[id].stage;
  assert.equal(at(T.SKILL_TOPIC.within10), 3);
  assert.equal(at(T.SKILL_TOPIC.twos), 2);
  assert.equal(at(T.THINK_TOPIC.gainLose), 1, 'one of its two kinds is done');
  assert.equal(at(T.THINK_TOPIC.groupsPlus), 0);
  assert.equal(at(T.SENTENCE_TOPIC.a1), 0, 'right on day 3, wrong on day 6');
  assert.equal(at(T.WORD_TOPIC.cake), 1, '2 of its 20 words');
  C.startSession(s, '2027-02-07', seeded(1));
  const has = id => s.session.items.some(i => i.id === id);
  assert.ok(has('add20') && has('home') && has('groupsPlus') && has('a2'), 'wrong or due comes first');
  assert.ok(s.session.items.some(i => i.kind === 'made'));
});

test('a practice begun in the version before this one can be finished', () => {
  const s = C.importBackup(JSON.stringify(OLD)), sum = { text: '3 + 4 = ?', answer: 7, hint: '' };
  s.session = { date: '2027-02-07', kind: 'practice', pos: 0, items: [{ kind: 'math', id: 'add20', fill: false, ...sum }, { kind: 'math', id: 'add20', fill: false, last: true, ...sum },
    { kind: 'think', id: 'moreThan', text: '', answer: 1, unit: '', steps: [] }, { kind: 'word', id: 'home', fill: false, last: true }, { kind: 'dict', id: 'a2', marks: [true, true, true] }] };
  s.log.push({ date: '2027-02-07', seconds: 0, done: false, kind: 'practice' });
  while (s.session) { C.record(s, true, '2027-02-07'); C.next(s, '2027-02-07'); }
  assert.deepEqual([s.math.add20.stage, s.words.home.stage, s.dict.records.a2.ok, s.think.help, s.log.at(-1).done], [1, 2, true, [], true]);
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
});

test('empty records: nothing is known, and the parent page has nothing to say', () => {
  const s = C.newState();
  assert.deepEqual(C.progressOf(s), {});
  assert.deepEqual([C.summary(s, START).mastered, C.summary(s, START).stuck], [[], []]);
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
});

test('new records survive a backup, and bad ones are refused', () => {
  const { s } = month((item, rng) => rng() < 0.7);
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
