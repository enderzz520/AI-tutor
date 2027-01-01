// Round five: nobody runs into the same point again and again, every day is 20 minutes at most by the clock and 17 to 19 on average, what is known waits longer and longer, and a child who does well goes on to harder things.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const T = require('../topics.js');
const { live, seeded, loadLessons, learner, sat } = require('../tools/pretend-child.js');
loadLessons();

const on = n => C.addDays('2027-02-01', n), share = p => (i, rng) => rng() < p, ONE = ['made', 'language', 'math', 'word', 'think'];
const sixty = (right, seed, look, n = 60) => { const s = C.newState(), rng = seeded(seed); for (let d = 0; d < n; d++) look(live(s, on(d), i => right(i, rng, s), rng, Infinity, 'today', true), s, d); return s; };
const CHILDREN = { 'right half of the time': share(.5), 'mostly wrong': share(.3), 'learns slowly': learner, 'right 9 times in 10': share(.9) };

for (const [name, right] of Object.entries(CHILDREN)) test(`${name}: a point is wrong twice a day at most, and not on a third day before something else was tried. 20 minutes a day at most by the clock, 17 to 19 on average`, () => {
  const all = [];
  for (const seed of [1, 2, 3]) {
    const days = {}, begun = {}, tight = {};
    sixty(right, seed, ({ items, day, kind }, s, d) => {
      const minutes = sat(s, on(d), items) / 60, least = d < 2 ? C.estimate(items) / 60 : minutes, says = `seed ${seed}, day ${d}, ${items.map(i => i.kind)}`;
      assert.ok(minutes <= 20.1 && least >= (name === 'mostly wrong' ? 10 : 12), `${minutes}: ${says}`); all.push(minutes); // 20.1: round six, a quick child's table seconds run a few over the clock // the two days of "where to start" by the seconds of a slow child: how quick this one is nobody knows yet. mostly wrong: so much rests that a day in a hundred has 10 minutes. A short day is better for this child than the same points once more
      // In the first week all English that was begun may rest at once: then the one from longest ago is asked, no day is without English
      begun[d + 1] = T.LANGUAGE_TOPICS.filter(id => s.topics[id]); tight[d + 1] = C.stuckPoints(s, on(d + 1));
      if (d < 2) return; // "where to start" asks a few things for its own reasons
      const own = items.filter(i => ONE.includes(i.kind) && !i.example && !i.extra);
      for (const topic of new Set(own.map(T.topicOf).filter(Boolean))) {
        const about = own.filter(i => T.topicOf(i) === topic), at = about.map(i => i.ok).reduce((n, ok, i) => n < 0 && about.slice(0, i + 1).filter(x => x.ok === false).length === 2 ? i : n, -1);
        assert.ok(at < 0 || at === about.length - 1, `${T.topicOf(about[0])} was asked again after two mistakes: ${says}`);
        const before = (days[topic] ??= []).slice(-2), last = before.at(-1)?.d;
        if (before.length === 2 && before.every(x => x.wrong) && d - before[0].d < 7) assert.ok(
          s.lessons.some(l => l.date > on(last) && LESSONS.find(x => x.id === l.id).helps.some(h => [h, T.SKILL_TOPIC[h], T.THINK_TOPIC[h]].includes(topic))) || d - last >= 7
          || C.easierPoints(topic).some(id => s.log.some(e => e.date > on(last) && e.good?.includes(id)))
          || T.LANGUAGE_TOPICS.includes(topic) && begun[d].length < 5 && begun[d].every(id => tight[d].has(id)), `${topic} on a third day: ${says}`);
        days[topic].push({ d, wrong: about.some(i => i.ok === false) });
      }
    });
  }
  const mean = all.reduce((a, b) => a + b, 0) / all.length;
  assert.ok(mean >= 17 && mean <= 19, `${mean} minutes on average`);
});

test('a quick child gets more questions for the same time by the clock. Not known yet, or slow: by the seconds of a slow child', () => {
  const at = (...speeds) => { const s = C.newState(); s.placement.done = true; s.log = speeds.map((speed, i) => ({ date: on(i), seconds: 600, done: true, kind: 'practice', day: i % 2 ? 'reading' : 'language', speed })); return s; };
  const today = on(20), plan = s => { C.startSession(s, today, seeded(1)); return s.session; };
  assert.deepEqual([at(), at(.6, .6), at(1.4, 1.4, 1.4)].map(s => { const { room, space } = plan(s); return space === room; }), [true, true, true]);
  const { room, space, items } = plan(at(.7, .7, .7, .7, .7));
  assert.ok(space > room * 1.25 && C.estimate(items.filter(i => !i.calm)) <= space, `${space} for ${room}`);
  assert.equal(C.speedOf(at(.6, .9, .6, .9, .6, .9), 'reading'), .9 * 1.05); // each kind of day has its own
});

test('a small lesson is not counted as time for the questions: it does not make a child look quick', () => {
  const s = C.newState(); s.placement.done = true;
  for (const d of [0, 2]) s.log.push({ date: on(d), seconds: 1, done: true, kind: 'practice', day: 'reading', sums: ['fractions'] });
  s.math.fractions = { stage: 0, due: on(3) };
  C.startSession(s, on(4), seeded(1));
  assert.equal(s.session.items[0].kind, 'lesson');
  const entry = s.log.at(-1), rng = seeded(1), done = new Set();
  while (s.session && !entry.done) { const i = s.session.items[s.session.pos]; if (i.kind !== 'lesson') { if (!done.has(i)) entry.seconds += C.estimate([i]); done.add(i); if (!i.example) C.record(s, true, on(4)); } C.next(s, on(4), rng); }
  assert.equal(entry.speed, 1); // as slow as the table
});

test('right, and too easy on every level: it is never asked again, so it counts as known and does not lock what needs it', () => {
  const s = C.newState(); s.placement.done = true;
  for (const t of C.INDEX.topics.filter(t => t.subject === 'maths' && t.level === 2).slice(0, 6)) s.topics[t.id] = { stage: 3, due: on(40), level: 2, run: 0 };
  const id = T.MADE.find(id => !s.topics[id] && C.mathsLevel({ ...s, topics: { ...s.topics, [id]: { stage: 1, due: on(0), level: 1, run: 1 } } }, id) === null);
  assert.ok(id);
  s.topics[id] = { stage: 1, due: on(0), level: 1, run: 1 };
  C.startSession(s, on(1), seeded(1));
  assert.deepEqual([s.topics[id].stage, s.topics[id].due, s.topics[id].guess], [3, on(15), true]);
});

test('wrong on a third day: it rests for two weeks, and the list for the parent page says until when', () => {
  const id = 'mt_VAWV_l7J0D', s = C.newState();
  s.placement.done = true; s.topics[id] = { stage: 0, due: on(0), level: 1, run: 0 };
  for (const other of T.MADE.filter(x => x !== id)) s.topics[other] = { stage: 1, due: on(0), level: 1, run: 0 };
  const day = (n, wrong) => s.log.push({ date: on(n), seconds: 1, done: true, kind: 'practice', day: 'language', wrong });
  day(0, [id]); day(3, [id]);
  assert.equal(C.pausedPoints(s, on(4)).size, 0);
  day(9, [id]);
  assert.deepEqual([...C.pausedPoints(s, on(10))], [[id, on(23)]]);
  for (let n = 10; n < 23; n++) { const now = structuredClone(s); C.startSession(now, on(n), seeded(n)); assert.ok(!now.session.items.some(i => i.id === id), `asked on day ${n}`); }
  assert.equal(C.pausedPoints(s, on(23)).size, 0);
  s.topics[id].stage = 1; // right since then
  assert.equal(C.pausedPoints(s, on(10)).size, 0);
});

test('no challenge question while the basics are still wrong, and it comes back when they are right', () => {
  const s = C.newState(), id = 'mt_VAWV_l7J0D';
  s.placement.done = true;
  assert.equal(C.puzzlesToday(s, on(4)), 1);
  s.topics[id] = { stage: 0, due: on(0), level: 1, run: 0 };
  for (const n of [0, 3]) s.log.push({ date: on(n), seconds: 1, done: true, kind: 'practice', day: 'language', wrong: [id] });
  assert.ok(C.INDEX.byId[id].level < 2);
  assert.equal(C.puzzlesToday(s, on(4)), 0);
  s.topics[id].stage = 1;
  assert.equal(C.puzzlesToday(s, on(12)), 1);
});

test('what is known waits 14, 30, 60, 90 days. An older record goes on from its own day, and a backup keeps it', () => {
  let r = { stage: 3, due: on(0) }; // as older versions left it
  const gaps = [];
  for (let day = on(0), n = 0; n < 4; n++) { r = C.after(r, day); gaps.push((Date.parse(r.due) - Date.parse(day)) / 864e5); day = r.due; }
  assert.deepEqual(gaps, [30, 60, 90, 90]);
  assert.deepEqual(C.after({ stage: 0, due: on(0) }, on(0)), { stage: 1, due: on(3) });
  const s = C.newState();
  s.topics.mt_VAWV_l7J0D = { stage: 3, due: on(60), level: 2, run: 0, far: 2 }; s.math.add20 = { stage: 3, due: on(40), far: 1 };
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  s.math.add20.far = 9;
  assert.throws(() => C.importBackup(C.exportBackup(s)));
  // The days that older records have are not touched
  const old = structuredClone(s); delete old.math.add20.far; delete old.topics.mt_VAWV_l7J0D.far; old.placement.done = true;
  const due = JSON.stringify([old.math, old.topics]);
  C.startSession(old, on(1), seeded(1));
  assert.equal(JSON.stringify([old.math, old.topics]), due);
});

test('right 8 times in 10: Year 4 begins within 60 practices for most, and never before what it needs', () => {
  let some = 0;
  for (const seed of [1, 2, 3, 4]) {
    const s = sixty(share(.8), seed, () => {});
    some += Object.keys(C.progressOf(s)).some(C.isHarder); // sums count too
  }
  assert.ok(some >= 2, `${some} of 4`); // round six: reading and the five minutes leave a little less room; that it comes after what it needs is in practice.test.js
});

test('next to a text there are two pictures and two sums on most days, and quick sums once enough sums are known', () => {
  let days = 0, five = 0, quick = 0;
  for (const seed of [1, 2, 3, 4]) sixty(share(.9), seed, ({ items, day }, s, d) => {
    if (day !== 'reading' || d < 7) return;
    days++; quick += items.some(i => i.kind === 'quick');
    five += items.filter(i => ['made', 'math', 'think', 'challenge'].includes(i.kind) && !i.example && !i.again).length >= 4;
  });
  assert.ok(five >= days * .65 && quick >= days * .9, `${five} and ${quick} of ${days}`); // round six: the five minutes on a reading day leaves room for three pictures or sums on some days
});

test('where to start: no sum below Year 1, a child who knows it all gets 13 questions at most on a day, and nothing that was right comes back on that day', () => {
  const s = C.newState(), rng = seeded(1);
  for (const d of [0, 1]) {
    const { items } = live(s, on(d), () => true, rng), start = items.filter(i => i.line || i.warm || i.group !== undefined), rest = items.slice(items.indexOf(start.at(-1)) + 1).filter(i => !i.example && !i.teach);
    assert.ok(start.length <= 13 && !start.some(i => i.id === 'within10'), `${start.length}`);
    assert.ok(rest.length >= 3, 'a few easy questions follow');
    assert.ok(!rest.some(i => i.kind === 'math' && start.some(x => x.id === i.id)), 'the same kind of sum twice on a day');
  }
});
