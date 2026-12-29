// The home page: every door is always open, and leaving one for another loses nothing.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const T = require('../topics.js');
const { live, pretendChild, seeded } = require('../tools/pretend-child.js');

const START = '2027-02-01', copy = structuredClone, DOORS = Object.keys(C.DOORS), KINDS = { maths: ['made', 'math'], challenge: ['challenge'], reading: ['read'], language: ['language'], listen: ['word', 'dict'] };
const CHILDREN = { new: () => C.newState(), older: () => pretendChild(START), 'older, one check-up': () => { const s = C.newState(); live(s, C.addDays(START, -1), () => true, seeded(1)); return s; } };
const real = items => items.filter(i => !i.example && i.kind !== 'quick'); // the ten quick sums come before the questions, once a day
// Answers what is on the screen
const step = (s, ok, rng) => { const i = s.session.items[s.session.pos]; if (i.calm) { C.next(s, START, rng); return; } if (i.ok === undefined) { if (i.kind === 'dict') i.marks = [ok, true, true]; if (i.kind === 'read' && !ok) i.missed = 0; C.record(s, ok, START); } if (i.kind === 'read' && i.ok === false && s.session.kind === 'practice') C.readAgain(s, i); C.next(s, START, rng); };

for (const [name, make] of Object.entries(CHILDREN)) test(`doors, ${name} child: 5 or 6 questions of one kind, ten times in a row, right or wrong`, () => {
  for (const door of DOORS) for (const right of [true, false]) {
    const s = make(), rng = seeded(3), log = copy(s.log), old = Object.keys(C.progressOf(s));
    for (let n = 0; n < 10; n++) {
      const topics = copy(s.topics), { items } = live(s, START, () => right, rng, Infinity, door), asked = real(items);
      assert.ok(asked.every(i => KINDS[door].includes(i.kind)), door);
      if (door === 'reading') assert.deepEqual([new Set(asked.map(i => i.id)).size, asked.length], [1, C.textSize(asked[0].id)]);
      else if (door === 'challenge') assert.deepEqual([new Set(asked.map(i => i.id)).size, asked.length], [3, 3], 'three different kinds');
      else {
        const again = items.filter(i => i.again).length;
        assert.ok(again <= 3, `${door}: ${again} more`);
        assert.ok(asked.length === 5 + again || asked.length === 6 + again, `${door}: ${asked.length}, ${again} more`);
      }
      for (const i of asked) if (i.kind !== 'read' && !i.extra && !['word', 'challenge'].includes(KINDS[door][0]) && !topics[i.id]) assert.ok(items.find(x => x.id === i.id).example, 'shown first');
      assert.ok(C.estimate(items.filter(i => !i.again)) <= C.LIMIT_SECONDS);
      assert.deepEqual([s.log.at(-1).door, s.log.at(-1).day, s.log.at(-1).done], [door, undefined, true]);
    }
    assert.deepEqual(s.log.slice(0, log.length), log);
    for (const id of old) assert.ok(C.progressOf(s)[id], 'a record got lost');
    assert.equal(s.placement.done, make().placement.done, 'a door is not the start');
    assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  }
});

test('from door to door after every question: each goes on where it was, today too', () => {
  for (const make of Object.values(CHILDREN)) for (let seed = 1; seed <= 12; seed++) {
    const s = make(), rng = seeded(seed), before = s.log.length, all = ['today', ...DOORS], left = {}, open = new Set(all);
    for (let n = 0; open.size; n++) {
      assert.ok(n < 200, 'never ends');
      const door = [...open][Math.floor(rng() * open.size)];
      C.openDoor(s, START, door, rng);
      assert.equal(s.session.door, door);
      const i = s.session.items[s.session.pos];
      if (left[door] && i.kind !== 'read') assert.deepEqual(i, left[door], `${door} went on somewhere else`);
      step(s, rng() < .6, rng);
      if (s.session) left[door] = copy(s.session.items[s.session.pos]); else open.delete(door);
      if (s.session && left[door].kind === 'read') delete left[door]; // the text goes on wherever it is read
    }
    assert.deepEqual([s.parked, s.session], [{}, null]);
    assert.ok(s.log.slice(before).every(e => e.done));
    assert.ok(s.log.length - before <= 7, 'one entry for each door, and one more when the text was finished elsewhere');
  }
});

test('what was left yesterday does not go on: a new practice, and the answers stay', () => {
  const s = pretendChild(START), rng = seeded(1);
  C.openDoor(s, START, 'maths', rng);
  while (s.session.items[s.session.pos].example || s.session.items[s.session.pos].kind === 'quick') step(s, true, rng);
  const { id } = s.session.items[s.session.pos];
  step(s, false, rng);
  const { stage } = s.topics[id];
  assert.ok(stage <= 1, 'wrong: back to the beginning, or asked again tomorrow when it was known');
  C.openDoor(s, START, 'today', rng);
  C.openDoor(s, C.addDays(START, 1), 'maths', rng);
  assert.deepEqual([s.session.date, s.session.pos, s.topics[id].stage], [C.addDays(START, 1), 0, stage]);
});

test('today goes on after the first half of the start with a mixed practice, and the second half waits for another day', () => {
  const s = C.newState(), rng = seeded(1);
  const { items } = live(s, START, () => true, rng); // a short first half goes straight on, so that the day is not too short
  assert.deepEqual(s.log.map(e => [e.kind, e.day, e.done]), [['check', undefined, true], ['practice', 'language', true]], 'and a short one, without a text');
  assert.ok(!items.some(i => i.kind === 'read' && !i.line));
  assert.equal(live(s, C.addDays(START, 1), () => true, rng).kind, 'check');
  assert.ok(s.placement.done);
});
