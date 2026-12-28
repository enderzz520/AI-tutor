// What Today promises: every part of Year 2 maths in time, one stuck point does not hold up the rest, a lesson before the third try, a careful start, and one door afterwards.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const T = require('../topics.js');
const { WORD_GROUPS, WORDS } = require('../words.js');
const { live, seeded, loadLessons } = require('../tools/pretend-child.js');
loadLessons();

const START = '2027-02-01', on = n => C.addDays(START, n), SEEDS = [1, 2, 3, 4, 5], copy = structuredClone;
// days of Today alone. look(state before, day, items)
function days(n, right, seed, look = () => {}, state = C.newState(), from = 0) {
  const rng = seeded(seed);
  for (let d = from; d < from + n; d++) { const old = copy(state), { items } = live(state, on(d), i => right(i, rng), rng); look(old, on(d), items, state); }
  return state;
}
const share = p => (i, rng) => rng() < p;

test('always, 9 in 10 or 8 in 10 right: all eleven parts of Year 2 maths were asked within 30 practices, and none takes more than 15 minutes', () => {
  assert.equal(Object.keys(T.AREAS).length, 11);
  for (const p of [1, .9, .8]) for (const seed of SEEDS) {
    const s = days(30, share(p), seed, (old, day, items, now) => assert.ok(now.log.at(-1).kind === 'check' || C.estimate(items.filter(i => !i.again)) <= C.LIMIT_SECONDS));
    assert.deepEqual(Object.keys(T.AREAS).filter(a => !C.metAreas(s).has(a)), [], `${p}, seed ${seed}`);
  }
});

test('at most 3 new points a day, 4 only in the first days after "where to start"', () => {
  for (const seed of SEEDS) days(40, share(.95), seed, (old, day, items, now) => assert.ok((now.log.at(-1).opened ?? []).length <= (old.placement.tune ? 4 : 3)));
});

test('one point that is always wrong takes one place at most, rests a day, and the rest goes on', () => {
  const COMPARE = T.AREAS.time[0], opened = s => new Set(s.log.flatMap(e => e.opened ?? [])).size;
  let withIt = 0, without = 0, stuck = 0;
  for (const seed of [...SEEDS, 6, 7, 8, 9, 10]) { // how many points open differs a lot from one seed to the next
    without += opened(days(60, share(.9), seed));
    let last = null;
    const s = days(60, (i, rng) => i.id !== COMPARE && rng() < .9, seed, (old, day, items) => {
      if (!C.stuckPoints(old, day).has(COMPARE)) { last = null; return; }
      const asked = items.filter(i => i.id === COMPARE && !i.example && !i.again);
      assert.ok(asked.length <= 1, `${asked.length} times on ${day}`);
      if (!asked.length) return;
      stuck++;
      assert.ok(last !== C.addDays(day, -1) || items[0].kind === 'lesson', 'it rests for a day, unless a lesson about it comes first');
      const at = items.indexOf(asked[0]);
      assert.ok(items[at - 1].example && items[at - 1].id === COMPARE || items[0].kind === 'lesson', 'shown again before it is asked');
      last = day;
    });
    withIt += opened(s);
    assert.equal(C.metAreas(s).size, 11);
  }
  assert.ok(stuck > 20 && withIt >= without * .8, `${withIt} points opened, ${without} without the hard one, stuck ${stuck} times`);
});

test('wrong on two days: Today begins with the small lesson, and its question follows', () => {
  let n = 0;
  for (const seed of SEEDS) days(60, (i, rng) => i.id !== 'fractions' && rng() < .95, seed, (old, day, items) => {
    const at = items.findIndex(i => i.kind === 'lesson');
    if (at < 0) return;
    n++;
    const lesson = LESSONS.find(l => l.id === items[0].id);
    assert.equal(at, 0); assert.equal(C.lessonToday(old, day, C.nextDay(old)), lesson);
    assert.ok(items.find(i => i.kind !== 'lesson' && !i.example) && C.estimate(items.filter(i => !i.again)) <= C.LIMIT_SECONDS);
    assert.ok(lesson.id !== 'share' || lesson.helps.includes(items[1].id), `${items[1].id} after ${lesson.id}`);
  });
  assert.ok(n >= SEEDS.length, `${n} lessons`);
});

test('a lesson is never on a reading day, and Today goes on when it is put off', () => {
  const log = [0, 2].map(d => ({ date: on(d), seconds: 1, done: true, kind: 'practice', day: 'language', sums: ['fractions'] })), s = Object.assign(C.newState(), { log });
  s.placement.done = true; s.math.fractions = { stage: 0, due: on(3) };
  assert.equal(C.lessonToday(s, on(4), 'reading'), null);
  assert.equal(C.lessonToday(s, on(4), 'language').id, 'share');
  s.log.push({ date: on(3), seconds: 1, done: true, kind: 'practice', day: 'reading' });
  C.startSession(s, on(4), seeded(1));
  assert.ok(s.session.items[0].kind === 'lesson' && LESSONS.find(l => l.id === 'share').helps.includes(s.session.items[1].id));
  C.next(s, on(4));
  assert.deepEqual([s.session.pos, s.lessons, s.session.items[1].ok], [1, [], undefined]);
});

// ---------- Where to start ----------
const start = right => { const s = C.newState(), rng = seeded(1), items = [0, 1].map(d => live(s, on(d), right, rng).items); return { s, items }; };
test('start: eight words before the groups count as known, and a wrong word brings the level down', () => {
  const { s, items } = start(() => true), asked = items.flat().filter(i => i.kind === 'word');
  assert.equal(asked.length, 8);
  assert.ok(Object.values(s.words).every(r => r.guess), 'all of them are only a guess');
  let n = 0;
  const { s: half } = start(i => i.kind !== 'word' || ++n % 2 > 0); // one of two in every group
  assert.equal(half.placement.group, 0); assert.equal(Object.keys(half.words).length, 0);
});

test('start: what is taught at the end counts for nothing', () => {
  const right = start(i => i.teach || i.line !== 'verb').s, wrong = start(i => !i.teach && i.line !== 'verb').s;
  for (const s of [right, wrong]) { s.log.forEach(e => delete e.fresh); s.session = null; }
  assert.deepEqual(right, wrong);
});

test('guesses: every group of words is asked about in the first week, and a wrong one is no longer known', () => {
  const { s } = start(() => true), day = on(8), due = WORD_GROUPS.filter(([, list]) => list.some(([word]) => s.words[word]?.due <= day)).length;
  assert.ok(due >= 12, `${due} groups`);
  const id = Object.keys(s.topics).find(x => s.topics[x].guess && s.topics[x].stage === C.KNOWN && T.MADE.includes(x)), before = C.summary(s, on(1));
  assert.ok(before.maybe.includes(id) && !before.mastered.includes(id));
  s.session = { date: on(3), door: 'today', kind: 'practice', pos: 0, items: [{ kind: 'made', id }], at: s.log.length }; s.log.push({ date: on(3), seconds: 0, done: false, kind: 'practice', day: 'language' });
  C.record(s, false, on(3));
  assert.equal(s.topics[id].stage, 0); assert.ok(!C.summary(s, on(3)).maybe.includes(id));
});

test('guesses: two weeks later none that was never asked still counts as known because of the start, but older records keep theirs', () => {
  const s = days(12, share(.9), 2), old = copy(s);
  for (const id in s.topics) if (s.topics[id].guess && !s.topics[id].run && s.topics[id].stage === C.KNOWN) assert.ok(C.addDays(s.topics[id].due, 2) >= on(11), id);
  Object.assign(old, start(() => true).s); old.placement.date = on(-60);
  const before = copy(old.topics);
  C.startSession(old, on(20), seeded(1));
  assert.deepEqual(old.topics, before);
});

test('the parent page: "looks known" and "known" are two lists, and the numbers of words add up', () => {
  const { s } = start(() => true), first = C.summary(s, on(1));
  assert.deepEqual([first.mastered, first.words.known, first.words.maybe], [[], 0, Object.keys(s.words).filter(id => WORDS[id]).length]);
  days(40, share(1), 3, undefined, s, 2);
  const later = C.summary(s, on(41));
  assert.ok(later.words.known > 0 && !later.maybe.some(id => later.mastered.includes(id)));
});

// ---------- A strong child ----------
test('always right: Foundation and Year 1 maths is left alone after 4 harder points, and Year 4 begins within 44 practices', () => {
  for (const seed of SEEDS) {
    let first = 0, n = 0;
    days(46, share(1), seed, (old, day, items, now) => {
      n++;
      const p = C.progressOf(old), maths = id => C.INDEX.byId[id]?.subject === 'maths', learnt = Object.keys(p).filter(id => maths(id) && C.INDEX.byId[id].level > 1 && p[id].stage >= 2).length;
      const opened = now.log.at(-1).opened ?? [];
      if (learnt >= 4) assert.deepEqual(opened.filter(id => maths(id) && C.INDEX.byId[id].level < 2), []);
      if (opened.some(id => C.INDEX.byId[id]?.level === 4)) first ||= n;
    });
    assert.ok(first && first <= 44, `seed ${seed}: practice ${first}`);
  }
});

test('challenge: fewer than half of the last five kinds of a level alone is a level down, and it can go up again', () => {
  const s = C.newState(), ask = (id, ok, day) => C.recordChallenge(s, { id, ok, told: 0 }, on(day)), kinds = T.CHALLENGES.filter(k => k.hard === 2).map(k => k.id);
  s.challenge.level = 2;
  ask(kinds[0], false, 0); ask(kinds[1], false, 1); ask(kinds[2], false, 2);
  assert.equal(s.challenge.level, 2, 'three say too little');
  ask(kinds[3], false, 3);
  assert.equal(s.challenge.level, 1);
  T.CHALLENGES.filter(k => k.hard === 1).slice(0, 3).forEach((k, i) => ask(k.id, true, 4 + i));
  assert.equal(s.challenge.level, 2);
});

// ---------- After Today ----------
test('the one door: a lesson, then the next step of a text, then the door that waited longest. It stays the same all day', () => {
  const s = C.newState(), door = (n = 10) => C.nextDoor(s, on(n)), entry = (n, more) => ({ date: on(n), seconds: 300, done: true, kind: 'practice', ...more });
  assert.equal(door(0), null, 'not while the start is looked for');
  s.placement.done = true; s.log = [entry(8, { day: 'language' }), entry(9, { day: 'reading' })];
  assert.equal(door(), 'write', 'no text yet');
  s.writing = [{ id: 'x', date: on(9) }];
  assert.ok(Object.keys(C.DOORS).includes(door()), 'a text was finished yesterday');
  s.log.push(...Object.keys(C.DOORS).map((d, i) => entry(9, { door: d })));
  assert.equal(door(), null, 'every door was used');
  s.log.find(e => e.door === 'listen').date = on(5);
  s.log.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  assert.equal(door(), 'listen');
  s.log.push(entry(10, { door: 'listen' }));
  assert.equal(door(), 'listen', 'done, and still the one of today');
  s.log.pop(); s.writing[0].date = null;
  assert.equal(door(), 'write', 'a text in the middle');
  for (const n of [6, 8]) s.log.push(entry(n, { door: 'maths', sums: ['fractions'] }));
  s.log.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  s.log.push(entry(10, { day: 'reading' }));
  assert.equal(door(), 'lessons');
});

test('records from before this version: nothing is lost and the next day is an ordinary Today', () => {
  const s = days(20, share(.85), 4);
  for (const r of [...Object.values(s.topics), ...Object.values(s.words)]) delete r.guess; // as older versions left them
  for (const e of s.log) for (const k of ['opened', 'sums', 'of', 'right']) delete e[k];
  const old = C.importBackup(C.exportBackup(s)), now = copy(old);
  C.startSession(now, on(20), seeded(1));
  assert.ok(now.session.kind === 'practice' && now.session.items.length >= 8 && C.estimate(now.session.items) <= C.LIMIT_SECONDS);
  for (const k of ['topics', 'math', 'words', 'dict', 'writing', 'lessons', 'challenge']) assert.deepEqual(now[k], old[k], k);
  assert.deepEqual(now.log.slice(0, -1), old.log);
});

test('a day with a lesson in Today: the door after it is the same before and after, right or wrong', () => {
  let n = 0;
  for (const seed of SEEDS) for (const after of [true, false]) {
    const s = C.newState(), rng = seeded(seed);
    for (let d = 0; d < 50; d++) {
      const lesson = s.placement.done && C.lessonToday(s, on(d), C.nextDay(s)), before = C.nextDoor(s, on(d));
      live(s, on(d), i => lesson ? after : i.id !== T.AREAS.time[0] && rng() < .8, rng);
      if (lesson) { n++; assert.equal(C.nextDoor(s, on(d)), before, `day ${d}`); }
    }
  }
  assert.ok(n > 10, `${n} lessons`);
});
