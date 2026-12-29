// The challenge questions in the daily practice: which kinds come, and what is kept about them.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const T = require('../topics.js');
const { live, seeded } = require('../tools/pretend-child.js');

const START = '2027-02-01', on = n => C.addDays(START, n), hard = id => T.CHALLENGES.find(k => k.id === id).hard;
// The first Today was yesterday: it is short and has no challenge question
const child = challenge => { const s = C.newState(); s.placement.done = true; s.log.push({ date: on(-1), seconds: 1, done: true, kind: 'practice', day: 'language' }); Object.assign(s.challenge, challenge); return s; };
// Answers one kind on a day: right or wrong, with this many hints
const ask = (s, id, day, ok, told) => { s.session = { date: day, door: 'challenge', kind: 'practice', pos: 0, items: [{ kind: 'challenge', id, ...(told && { told }) }], at: s.log.length }; s.log.push({ date: day, seconds: 0, done: false, kind: 'practice', door: 'challenge' }); C.record(s, ok, day); s.session = null; return s.challenge.kinds[id].how; };
const door = (s, day, seed = 1, right = () => true) => live(s, day, right, seeded(seed), Infinity, 'challenge').items.map(i => i.id);

test('kept by kind: alone, with help, or not yet. No knowledge point moves', () => {
  const s = child();
  assert.deepEqual([ask(s, 'latin', START, true), ask(s, 'space', START, true, 2), ask(s, 'spare', START, false), ask(s, 'spin', START, false, 3)], ['alone', 'help', 'not', 'not']);
  assert.deepEqual([s.topics, C.progressOf(s), s.log.some(e => e.wrong)], [{}, {}, false]);
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
});

test('a level opens after 3 different kinds of it right in a row', () => {
  const s = child(), level = () => s.challenge.level;
  ask(s, 'latin', START, true); ask(s, 'space', START, true); ask(s, 'spare', START, false); assert.equal(level(), 1);
  ask(s, 'spare', on(3), true); ask(s, 'latin', on(7), true); ask(s, 'latin', on(8), true); assert.equal(level(), 1, 'the same kind twice is one kind');
  ask(s, 'space', on(8), true, 1); assert.equal(level(), 2, 'right with a hint is right');
  ask(s, 'latin', on(9), false); ask(s, 'spin', on(9), true); ask(s, 'odd', on(9), true); ask(s, 'latin', on(9), false); ask(s, 'view', on(10), true); assert.equal(level(), 3, 'an easier kind does not count');
});

test('again on the same day: right changes nothing, on another day it does', () => {
  const s = child();
  ask(s, 'latin', START, false); assert.equal(ask(s, 'latin', START, true), 'not');
  ask(s, 'space', START, true); ask(s, 'spare', START, true); assert.deepEqual([s.challenge.level, s.challenge.run], [1, ['space', 'spare']]);
  assert.equal(ask(s, 'latin', on(1), true), 'alone'); assert.equal(s.challenge.level, 2);
  assert.equal(ask(s, 'latin', on(1), false), 'not', 'wrong always counts');
});

test('the door is always open: new ones first, then the ones that waited, then the ones from longest ago', () => {
  const all = (level, date) => Object.fromEntries(T.CHALLENGES.filter(k => k.hard <= level).map(k => [k.id, { date, how: 'alone' }]));
  const s = child({ level: 2, kinds: { ...all(2, on(9)), odd: { date: on(1), how: 'alone' }, view: { date: on(5), how: 'alone' } } });
  delete s.challenge.kinds.spin;
  assert.deepEqual(door(s, on(10)), ['spin', 'odd', 'view']);
  for (let n = 0; n < 12; n++) { const { level } = s.challenge, ids = door(s, on(10), n, () => n % 2 > 0); assert.equal(new Set(ids).size, 3); assert.ok(ids.every(id => hard(id) <= Math.max(level, s.challenge.level))); }
  const fresh = child();
  for (let n = 0; n < 5; n++) assert.deepEqual(door(fresh, START, n, () => false).filter(id => hard(id) !== 1), []);
});

test('the same kind is not in Today while it waits behind the door, and comes last behind the door while it waits in Today', () => {
  for (let seed = 1; seed < 9; seed++) {
    const s = child({ level: 2 }), rng = seeded(seed), ids = () => s.session.items.filter(i => i.kind === 'challenge').map(i => i.id);
    C.openDoor(s, START, 'challenge', rng); const behind = ids();
    C.openDoor(s, START, 'today', rng); assert.ok(ids().length === 1 && !behind.includes(ids()[0]));
    const other = child({ level: 2 });
    C.openDoor(other, START, 'today', rng); const waits = other.session.items.find(i => i.kind === 'challenge').id;
    C.openDoor(other, START, 'challenge', rng); assert.ok(!other.session.items.some(i => i.id === waits));
  }
});

test('Today: nothing ready means a thinking question', () => {
  const s = child({ kinds: { latin: { date: START, how: 'alone' }, space: { date: START, how: 'help' }, spare: { date: START, how: 'not' }, ...Object.fromEntries(['shoptable', 'holes', 'secret'].map(id => [id, { date: on(1), how: 'alone' }])) } });
  const kinds = day => { const c = structuredClone(s); C.startSession(c, day, seeded(1)); return c.session.items.filter(i => ['think', 'challenge'].includes(i.kind) && !i.example).map(i => i.kind === 'think' ? 'think' : i.id); };
  assert.deepEqual(kinds(on(2)), ['think']);
  s.log.push({ date: on(2), seconds: 1, done: true, kind: 'practice', day: 'language', think: { id: 'th_x', ok: true } }); // they take turns: now it is the hard question's
  assert.deepEqual(kinds(on(3)), ['spare']);
  assert.ok(['space'].includes(kinds(on(7)).filter(x => x !== 'spare')[0] ?? 'space'));
});

test('speech marks and apostrophes wait for full stops and capitals', () => {
  const [stops, capitals] = T.ALSO_FIRST.mt_IntmJBg4VQ, late = [...Object.keys(T.ALSO_FIRST), 'mt_own_speech'], r = stage => ({ stage, due: on(300), level: 1, run: 0 });
  for (const ready of [false, true]) {
    const s = child(); s.topics[stops] = r(3); s.topics[capitals] = r(ready ? 2 : 1);
    const seen = new Set();
    for (let n = 0; n < 40; n++) for (const i of live(s, on(n), i => ready || i.id !== capitals, seeded(n), Infinity, 'language').items) seen.add(i.id);
    assert.equal(late.some(id => seen.has(id)), ready, [...seen].join());
  }
});
