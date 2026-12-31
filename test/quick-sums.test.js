const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), Q = require('../quick-sums.js'), { live, seeded } = require('../tools/pretend-child.js');
const DAY = '2027-02-01', r = stage => ({ stage, due: '2027-03-01' });
const child = math => Object.assign(C.newState(), { math, placement: { ...C.newState().placement, done: true } });
const does = (q, how) => { while (!Q.over(q)) { const [n, ms] = how(q, Q.answer(Q.now(q))); Q.give(q, n, ms); q.wrong = null; } return q; };

test('what makes ten and the sums that the child knows, ten different ones. Up to ten when nothing else is known', () => {
  for (const math of [{}, { twos: r(1), fractions: r(3) }]) { const { sums } = Q.item(child(math), seeded(1)); assert.equal(sums.length, 10); assert.ok(sums.every(([id, text]) => ['tens', 'within10'].includes(id) && Q.answer(text) <= 10)); }
  assert.equal(Q.answer('7 + ? = 10'), 3);
  for (let n = 1; n < 40; n++) {
    const q = Q.item(child({ add20: r(3), twos: r(2), times3and4: r(0), add2d2d: r(4) }), seeded(n));
    assert.equal(q.sums.length, 10); assert.equal(new Set(q.sums.map(s => s[1])).size, 10); assert.ok(q.extra);
    for (const [id, text] of q.sums) { assert.ok(['tens', 'add20', 'twos'].includes(id)); assert.match(text, id === 'tens' ? /^\d \+ \? = 10$/ : /^\d+ [+×] \d+ = \?$/); }
    assert.ok(new Set(q.sums.map(s => s[0])).size === 3);
  }
  for (const id of ['within10', 'add20', 'sub20', 'twos', 'times5and10', 'times3and4', 'times6to9']) assert.equal(Q.item(child({ [id]: r(2) }), seeded(3))?.sums.length, 10, id);
});
test('the two that took longest come again, wrong ones before slow ones, and again next time', () => {
  const s = child({ add20: r(3) }), q = Q.item(s, seeded(2)); let i = 0;
  does(q, (q, right) => { const at = i++; return [right + (at === 4), at === 7 ? 30000 : 2000 + at]; });
  assert.deepEqual([q.twice, i], [[4, 7], 12]); Q.finish(s, q, DAY);
  assert.deepEqual([s.quick.knew, s.quick.hard], [8, [q.sums[4], q.sums[7]]]); assert.equal(q.says, 'You knew 8 of the 10 straight away.');
  const next = Q.item(s, seeded(9)).sums.map(x => x[1]); for (const [, text] of s.quick.hard) assert.ok(next.includes(text));
  assert.equal(Q.forToday(s, DAY, seeded(1)), null); assert.ok(Q.forToday(s, '2027-02-02', seeded(1)));
});
test('last time is only named when it was not better', () => {
  const says = (last, slow) => { const s = child({ add20: r(3) }); s.quick = { date: '2027-01-30', knew: last, hard: [] }; let i = 0; const q = does(Q.item(s, seeded(4)), (q, right) => [right, i++ < slow ? 9000 : 3000]); Q.finish(s, q, DAY); return q.says; };
  assert.equal(says(7, 2), 'You knew 8 of the 10 straight away. That is 1 more than last time.'); assert.equal(says(8, 2), 'You knew 8 of the 10 straight away. Last time it was the same.');
  assert.equal(says(9, 2), 'You knew 8 of the 10 straight away.'); assert.equal(says(9, 10), 'You did all ten, and two of them twice.');
});
test('first behind the door Picture maths, once a day. No other record moves, and the backup keeps it', () => {
  const s = child({ add20: r(3), twos: r(2) }), math = structuredClone(s.math);
  const { items } = live(s, DAY, () => true, seeded(5), Infinity, 'maths'); assert.equal(items[0].kind, 'quick'); assert.ok(items.slice(1).every(i => i.kind !== 'quick') && items.length > 5);
  assert.equal(s.quick.date, DAY); assert.equal(s.log.at(-1).of, items.filter(i => !i.example && !i.extra && !i.again).length); assert.deepEqual(Object.keys(math).filter(id => s.math[id].stage < math[id].stage), []);
  assert.ok(live(s, DAY, () => true, seeded(6), Infinity, 'maths').items.every(i => i.kind !== 'quick'));
  assert.deepEqual(C.importBackup(C.exportBackup(s)).quick, s.quick); assert.equal('quick' in C.importBackup(C.exportBackup(child({}))), false);
  for (const bad of [5, { date: 'x', knew: 3 }, { date: DAY, knew: 99 }]) assert.equal(C.importBackup(JSON.stringify({ ...s, quick: bad }), []).quick, undefined);
  assert.deepEqual(C.importBackup(JSON.stringify({ ...s, quick: { date: DAY, knew: 3, hard: [['twos', '<b>'], ['twos', '2 × 4 = ?'], 7] } }), []).quick.hard, [['twos', '2 × 4 = ?']]);
});
