// Slowly harder: when Year 4 begins, how much of it there is, the way back, and how many new points a practice may bring.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../core.js');
const T = require('../topics.js');
const M = require('../map-rules.js');
const MAP = require('../data/map.js');
const { KINDS } = require('../maths-4.js');
const { WORDS } = require('../words.js');
const { live, seeded } = require('../tools/pretend-child.js');
const { sixtyDays, CHILDREN, SEEDS } = require('../tools/three-children.js');

const START = '2027-02-01', on = n => C.addDays(START, n), level = id => C.INDEX.byId[id]?.level;
const YEAR_4 = [...T.COVERED].filter(id => level(id) === 4), needs = id => M.needs(C.INDEX, id);
const sure = { stage: 3, due: on(40), level: 1, run: 0 };
// Everything below Year 4 is known
const below = s => {
  for (const id of new Set([...T.MADE, ...T.LANGUAGE_TOPICS, ...T.READING_TOPICS])) if (level(id) !== 4) s.topics[id] = { ...sure };
  for (const id of C.SKILL_IDS) if (id !== 'times6to9') s.math[id] = { stage: 3, due: on(40) };
  for (const id of Object.keys(WORDS)) s.words[id] = { stage: 3, due: on(40) };
  return s;
};
const ready = () => { const s = C.newState(); s.placement.done = true; s.placement.date = C.addDays(START, -60); return s; };

test('every Year 4 point with questions waits for a point of Year 3, and only being right later on opens it', () => {
  assert.equal(YEAR_4.length, 12);
  for (const id of YEAR_4) {
    assert.ok(needs(id).some(i => level(i) >= 3), id);
    const all = r => Object.fromEntries(needs(id).map(i => [i, r]));
    assert.ok(!M.isOpen(C.INDEX, {}, id) && !M.isOpen(C.INDEX, all({ stage: 1 }), id));
    assert.ok(!M.isOpen(C.INDEX, all({ stage: 3, guess: true }), id), 'known from the start is not enough');
    assert.ok(M.isOpen(C.INDEX, all({ stage: 2 }), id));
    assert.ok(M.isOpen(C.INDEX, { [id]: { stage: 0 } }, id), 'once open it never closes');
  }
});

test('a guess is a guess until it was right in a check, in new records and in older ones', () => {
  const s = ready(), id = needs(YEAR_4.find(id => id === 'mt_h0CVtqI2xo'))[0], guess = () => C.progressOf(s)[id].guess;
  s.topics[id] = { stage: 3, due: C.addDays(s.placement.date, 14), level: 1, run: 0 }; // older: nothing happened since the start
  assert.equal(guess(), true);
  s.topics[id] = { ...sure, guess: true };
  assert.equal(guess(), true);
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  s.session = { date: START, door: 'today', kind: 'practice', pos: 0, items: [{ kind: 'made', id, fill: false }], at: 0 }; s.log.push({ date: START, seconds: 0, done: false, kind: 'practice' });
  C.record(s, true, START);
  assert.equal(guess(), undefined);
});

// ---------- 60 days ----------
const runs = Object.fromEntries(Object.entries(CHILDREN).map(([name, right]) => [name, SEEDS.map(seed => sixtyDays(path.join(__dirname, '..'), right, seed))]));
const longer = SEEDS.map(seed => sixtyDays(path.join(__dirname, '..'), CHILDREN['全对'], seed, 90)); // Year 4 begins on day 60
// Before, up to 5 points of Year 2 and 17 of Year 3 were still closed on day 60. Now all of Year 2 has begun, and 21 of Year 3 are closed. The last ones open by day 90: writing, stories and reading aloud take their time in Today too.
test('always right: Year 2 has begun by day 60, Year 4 begins by day 62 and all of Year 3 by day 90. Often wrong never gets to Year 4', () => {
  for (const r of runs['全对']) assert.ok(r.left[2] === 0 && r.left[3] <= 21, `left to open: ${JSON.stringify(r.left)}`);
  for (const { left, last } of longer) { assert.ok(last[4] >= 14 && last[4] <= 62, `day ${last[4]}`); assert.deepEqual([left[2], left[3]], [0, 0], 'all open on day 90'); /* round six: writing moves the day by one */ }
  for (const r of runs['常错']) assert.ok(!r.last[4] && !YEAR_4.some(id => r.state.topics[id]) && !r.state.math.times6to9);
});
test('60 days, 80 % right: the ten Year 2 points that the most others build on have begun, 8 at least for every child', () => {
  const after = id => Object.keys(M.chain(C.INDEX, id, 'after')).length, ten = [...T.COVERED].filter(id => level(id) === 2).sort((a, b) => after(b) - after(a)).slice(0, 10);
  for (const { state } of runs['八成对']) { const p = C.progressOf(state), known = M.assumed(C.INDEX, p); assert.ok(ten.filter(id => p[id] || known.has(id)).length >= 8); }
});
test('no new Year 4 point before all of Year 2 in maths has begun, and one that has begun stays. English does not matter', () => {
  const early = [...T.COVERED].filter(id => level(id) === 2 && T.MADE.includes(id) && !C.SKILL_IDS.some(k => T.SKILL_TOPIC[k] === id) && !Object.keys(M.chain(C.INDEX, id, 'after')).length);
  assert.ok(early.length);
  const year4 = s => { C.openDoor(s, START, 'maths', seeded(1)); return s.session.items.filter(i => level(i.id) === 4).map(i => i.id); };
  assert.ok(year4(prepare()).length);
  const noEnglish = prepare(); noEnglish.words = {}; for (const id of [...T.LANGUAGE_TOPICS, ...T.READING_TOPICS]) delete noEnglish.topics[id];
  assert.ok(year4(noEnglish).length, 'a child who only does maths');
  for (const id of early) {
    const s = prepare(); delete s.topics[id];
    assert.deepEqual(year4(s), [], id);
    const begun = prepare(), old = YEAR_4.find(i => T.MADE.includes(i)); delete begun.topics[id]; begun.topics[old] = { stage: 1, due: START, level: 1, run: 0 };
    assert.deepEqual([...new Set(year4(begun))], [old], id);
  }
});
test('about every third new point is the one that has waited longest, the lower year first', () => {
  const named = name => MAP.topics.find(t => t.name === name).id, useful = named('Likelihood language'), small = named('Parallel and perpendicular lines');
  const begins = n => {
    const s = prepare(); delete s.topics[useful]; delete s.topics[small];
    s.log.push({ date: C.addDays(START, -1), seconds: 1, done: true, kind: 'practice', opened: YEAR_4.slice(0, n) });
    C.openDoor(s, START, 'maths', seeded(1));
    return s.log.at(-1).opened;
  };
  assert.deepEqual([level(useful), level(small)], [3, 2]);
  assert.deepEqual([begins(3), begins(4)], [[useful], [small]]);
});
test('60 days: one new Year 4 point a day, never more than a third of the questions, and the log says what began', () => {
  for (const list of [...Object.values(runs), longer]) for (const { perDay, state } of list) {
    for (const d of perDay) assert.ok(d.opened4 <= 1 && d.year4 <= d.asked / 3, JSON.stringify(d));
    const opened = state.log.flatMap(e => e.opened ?? []);
    assert.ok(opened.length && opened.every(id => state.topics[id] || C.progressOf(state)[id]));
    assert.deepEqual(C.importBackup(C.exportBackup(state)), state);
  }
});
const prepare = () => below(ready());

test('Year 4 questions get one more of the same level, with different numbers or a different picture', () => {
  const shown = q => JSON.stringify((q.choices || []).map(c => c.text ?? c.pic).sort());
  const same = (a, b) => a.text === b.text && (a.picture || '') === (b.picture || '') && (a.sentence || '') === (b.sentence || '') && shown(a) === shown(b);
  assert.equal(KINDS.length, 10);
  for (const kind of KINDS) for (const lv of [1, 2, 3]) {
    const q = kind.make(seeded(lv * 17 + kind.id.length), lv), item = { kind: 'made', id: q.topic, level: lv, ...q }, s = ready();
    s.log.push({ date: START, seconds: 0, done: false, kind: 'practice', door: 'maths' });
    s.session = { date: START, door: 'maths', kind: 'practice', pos: 0, items: [item], at: 0 };
    C.record(s, false, START);
    C.next(s, START, seeded(1));
    const extra = s.session && s.session.items[1];
    assert.equal(extra && extra.again, true, `${kind.id} ${lv}`);
    assert.deepEqual([extra.kind, extra.id, extra.level], ['made', q.topic, lv]);
    assert.ok(!same(extra, item), `${kind.id} ${lv}`);
  }
});

test('the question after a mistake does not open a Year 4 point', () => {
  const s = prepare();
  C.openDoor(s, START, 'maths', seeded(1));
  const item = s.session.items.find(i => !i.example && level(i.id) === 4);
  assert.ok(item);
  while (s.session.items[s.session.pos] !== item) {
    if (s.session.items[s.session.pos].ok === undefined) C.record(s, true, START);
    C.next(s, START, seeded(2));
  }
  const opened = [...(s.log.at(-1).opened || [])], year4 = opened.filter(id => level(id) === 4);
  assert.deepEqual(year4, [item.id]);
  C.record(s, false, START);
  const ofAfter = s.log.at(-1).of, rightAfter = s.log.at(-1).right;
  C.next(s, START, seeded(2));
  const extra = s.session.items[s.session.pos];
  assert.equal(extra.again, true);
  assert.equal(extra.id, item.id);
  C.record(s, true, START);
  assert.equal(s.topics[item.id].stage, 0);
  assert.equal(s.log.at(-1).of, ofAfter);
  assert.equal(s.log.at(-1).right, rightAfter);
  assert.deepEqual(s.log.at(-1).opened, opened);
  assert.deepEqual(Object.keys(C.progressOf(s)).filter(id => level(id) === 4), [item.id]);
});

test('the question after a mistake does not push Year 4 past a third of the maths questions', () => {
  const s = prepare();
  C.openDoor(s, START, 'maths', seeded(1));
  const item = s.session.items.find(i => !i.example && level(i.id) === 4);
  assert.ok(item);
  s.session.pos = s.session.items.indexOf(item);
  C.record(s, false, START);
  C.next(s, START, seeded(2));
  const maths = s.session.items.filter(i => !i.example && (i.kind === 'made' || i.kind === 'math' || i.kind === 'challenge'));
  const year4 = maths.filter(i => level(i.id) === 4);
  assert.ok(year4.some(i => i.again) && year4.length <= maths.length / 3, `${year4.length} of ${maths.length}`);
});

test('one new Year 4 point a day, through every door', () => {
  const s = prepare();
  for (let d = 0; d < 8; d++) {
    const before = new Set(Object.keys({ ...C.progressOf(s) }));
    for (const door of ['maths', 'today', 'maths', 'language']) live(s, on(d), () => true, seeded(d), Infinity, door);
    const fresh = Object.keys(C.progressOf(s)).filter(id => !before.has(id) && level(id) === 4);
    assert.ok(fresh.length <= 1 && (d || fresh.length === 1), `${fresh}`);
  }
});

test('wrong twice in a row on a Year 4 point: the points before it come first, and it waits for them', () => {
  for (const id of YEAR_4.filter(id => T.MADE.includes(id) && MATHS_GRADES.fit(id, 1, {}) !== null)) { // the others are challenges on every level and wait for a child who gets nearly all right (maths-grades.js)
    const s = ready(), before = needs(id);
    for (const t of T.MADE) if (level(t) === 2) s.topics[t] = { ...sure }; // Year 2 maths is learnt, so Year 4 questions are not held back (maths-grades.js: later)
    for (const i of before) if (T.MADE.includes(i)) s.topics[i] = { ...sure }; else for (const k of C.SKILL_IDS) if (T.SKILL_TOPIC[k] === i) s.math[k] = { stage: 3, due: on(40) };
    s.topics[id] = { stage: 2, due: START, level: 2, run: 0 };
    const answer = (item, ok, day) => { s.session = { date: day, door: 'today', kind: 'practice', pos: 0, items: [{ fill: false, ...item }], at: s.log.length }; s.log.push({ date: day, seconds: 0, done: true, kind: 'practice' }); C.record(s, ok, day); s.session = null; };
    const due = i => { const r = s.topics[i] ?? s.math[C.SKILL_IDS.findLast(k => T.SKILL_TOPIC[k] === i)]; return r.due <= on(1); };
    answer({ kind: 'made', id }, false, START);
    assert.ok(!before.some(due), 'once is not enough');
    answer({ kind: 'made', id }, false, on(1));
    assert.ok(before.every(due), id);
    assert.ok(before.every(i => C.progressOf(s)[i].stage === 3), 'nothing is taken away');
    C.openDoor(s, on(1), 'maths', seeded(1));
    const asked = [...new Set(s.session.items.map(i => i.id))], pictures = before.filter(i => s.topics[i]);
    assert.ok(!asked.includes(id), 'it waits');
    // Two places in front may go to a part of Year 2 that is due and to something new
    for (const i of pictures.slice(0, 5)) assert.ok(asked.indexOf(i) >= 0 && asked.indexOf(i) <= pictures.length + 1, `${i} does not come first`);
    for (const i of before) if (s.topics[i]) answer({ kind: 'made', id: i }, true, on(2)); else for (const k of C.SKILL_IDS) if (T.SKILL_TOPIC[k] === i) { s.math[k] = { stage: 3, due: on(40) }; answer({ kind: 'math', id: k }, true, on(2)); } // the point before it was right again: it need not wait any more
    Object.assign(s, { session: null, parked: {} });
    C.openDoor(s, on(3), 'maths', seeded(1));
    assert.ok(s.session.items.some(i => i.id === id), 'and then it comes back, after a day of rest');
  }
});

// ---------- How many new points ----------
test('new points in a practice: 1 to 3, by the last three practices, and 2 when there is nothing to go by', () => {
  const s = C.newState(), pace = (...list) => { s.log = list.map(right => ({ date: START, seconds: 1, done: true, kind: 'practice', of: 20, right })); return C.newTopics(s); };
  assert.deepEqual([pace(), pace(20, 20), pace(20, 20, 20), pace(19, 19, 19), pace(18, 18, 18), pace(17, 17, 17), pace(16, 16, 16), pace(12, 12, 12), pace(11, 11, 11), pace(0, 0, 0)], [2, 2, 3, 3, 3, 3, 3, 2, 1, 1]); // round five: 3 from three in four right, so that a child with 8 in 10 gets to harder things
  assert.equal(pace(0, 0, 20, 20, 20), 3, 'only the last three');
  s.placement.tune = 3; assert.equal(pace(20, 20, 20), 4, 'just after "where to start"'); s.placement.tune = 0;
  s.log = [1, 2, 3].map(() => ({ date: START, seconds: 1, done: true, kind: 'practice' }));
  assert.equal(C.newTopics(s), 2, 'older practices did not count');
  const bad = { ...C.newState(), log: [{ date: START, seconds: 1, done: true, kind: 'practice', of: 2, right: 3 }] };
  assert.throws(() => C.importBackup(C.exportBackup(bad)));
});
// Two or more wrong ones in a subject are put right first, before anything new there
// In the first weeks the parts of Year 2 maths that are due go ahead
test('new points: as long as both subjects have some, neither takes more than five practices in a row, six in the first weeks', () => {
  const subject = id => C.INDEX.byId[id]?.subject ?? (T.MADE.includes(id) ? 'maths' : 'english');
  // After four in a row the other subject goes ahead (ONE_SUBJECT in core.js). 0 of 90 other children had more
  for (const right of [1, .9, .8, .45]) for (const seed of [...SEEDS, 401, 402]) {
    const s = C.newState(), rng = seeded(seed);
    let row = [];
    for (let d = 0; d < 60; d++) {
      const p = C.progressOf(s), known = M.assumed(C.INDEX, p), first = i => (T.ALSO_FIRST[i] ?? []).every(x => known.has(x) || M.isMastered(p, x));
      const open = [T.MADE, T.LANGUAGE_TOPICS].map(list => list.filter(i => s.topics[i]?.stage === 0).length < 2 && list.some(i => T.ON_MAP.has(i) && !p[i] && !known.has(i) && first(i) && M.isOpen(C.INDEX, p, i, known)));
      live(s, on(d), () => rng() < right, rng);
      const { opened } = s.log.findLast(e => !e.door); // writing at the end has its own entry
      if (!open.every(Boolean)) row = [];
      else if (opened) { const now = new Set(opened.map(subject)); row = now.size === 1 && row[0] === [...now][0] ? [...row, row[0]] : now.size === 1 ? [...now] : []; }
      assert.ok(row.length <= (d < 25 ? 6 : 5), `${right} ${seed} day ${d}: ${row.length} times ${row[0]}`);
    }
  }
});

// ---------- For the grown-ups, and not for the child ----------
test('the parent page says which year, what moved up and what opens next', () => {
  assert.equal(C.mathsYear(C.newState(), START), null);
  const { state } = longer[0], began = state.log.find(e => e.opened?.some(id => YEAR_4.includes(id))).date, y = C.mathsYear(state, C.addDays(began, 7));
  assert.ok([2, 3, 4].includes(y.main) && y.up.length && y.up.every(id => YEAR_4.includes(id)));
  const often = C.mathsYear(runs['常错'][0].state, on(60));
  assert.ok(often.main < 4 && !often.up.length && level(often.next) < 4);
});
test('no page of the child names a year', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  for (const f of ['index.html', 'app.js', 'home.js', 'english.js', 'maths-4.js', 'pictures.js']) assert.doesNotMatch(read(f).replace(/^\s*\/\/.*$|\s\/\/ .*$|<!--.*?-->/gm, ''), /\bYear [1-9]/, f);
  assert.match(read('map.js'), /if \(!child\) for \(let y = 0; y < YEARS\.length/);
});

// ---------- The map from before ----------
test('star map: the Year 4 stars came later and moved none of the older ones', () => {
  const source = fs.readFileSync(path.join(__dirname, '../map.js'), 'utf8'), box = { matchMedia: () => ({ matches: true }), sessionStorage: { getItem: () => 1 }, document: {} };
  vm.runInNewContext(`${source.slice(0, source.indexOf('// ---------- What a star looks like'))};this.place = placeStars`, box);
  const old = MAP.topics.filter(t => t.level < 4), ids = new Set(old.map(t => t.id)), links = MAP.links.filter(l => ids.has(l.from) && ids.has(l.to));
  const spots = map => Object.fromEntries(box.place(M.indexMap(map)).map(s => [s.id, [s.x, s.y, s.z, s.phase, `${s.tint}`]])), now = spots(MAP), then = spots({ topics: old, links });
  assert.equal(old.length, 309);
  for (const id in then) assert.deepEqual([...now[id]], [...then[id]]);
  assert.equal(Object.keys(now).length, MAP.topics.length);
  for (const l of MAP.links) assert.ok(!(level(l.from) === 4 && level(l.to) < 4), 'nothing older waits for Year 4');
});
