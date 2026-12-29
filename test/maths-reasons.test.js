// Once a week: which sentence says why? (maths-reasons.js)
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), T = require('../topics.js'), R = require('../maths-reasons.js'), { wrongIn } = require('../tools/read-maths.js'), { live, seeded, loadLessons } = require('../tools/pretend-child.js');
loadLessons();

// The first sentence is worked out again, with other rules than in the maker
const value = s => { const [a, sign, b] = s.split(' '); return sign === '+' ? +a + +b : sign === '−' ? a - b : a * b; };
const TRUE = {
  compare: ([a, b]) => a > b && a % 10 < b % 10, hundreds: ([a, b]) => a > b && a < 1000 && Math.floor(a / 10) % 10 < Math.floor(b / 10) % 10, digits: ([n, t, o]) => n === t * 10 + o && t * 10 > o && t < o,
  nearest: ([n, up, down]) => up - n < n - down, equals: (_, s) => { const [l, r] = s.replace(' is true.', '').split(' = '); return value(l) === value(r); },
  undo: (_, s) => { const [one, two] = s.replace(/\.$/, '').split(', so ').map(x => x.split(' = ')); return value(one[0]) === +one[1] && value(two[0]) === +two[1]; }, turned: ([a, b, c, d]) => a * b === c * d && a !== b,
  shares: (_, s) => Number(s.match(/\d+/)[0]) % (/^Two/.test(s) ? 2 : 5) !== 0, parts: () => 1 / 4 < 1 / 2, hand: ([h, a, b]) => h === a && b === h + 1, spin: ([n, k]) => n > k,
  coins: ([big, n, small]) => big * 100 > n * small,
};
test('twelve kinds: the first sentence is true, one reason, three wrong ones of three sorts, and good English', () => {
  assert.equal(R.KINDS.length, 12);
  let longest = 0, all = 0;
  for (const { id, topic } of R.KINDS) {
    assert.ok(T.MADE.includes(topic), id);
    for (let i = 0; i < 200; i++) {
      const q = R.make(id, seeded(i * 97 + 5)), says = q.text.replace(' Which sentence says why?', ''), whys = q.choices.filter((_, n) => n !== q.answer).map(c => c.why);
      assert.ok(TRUE[id]((says.match(/\d+/g) ?? []).map(Number), says), says);
      assert.equal(new Set(q.choices.map(c => c.text)).size, 4); assert.equal(q.choices[q.answer].why, undefined);
      assert.deepEqual(whys.map(w => ['That is true, but', 'That only says', 'That is not true'].findIndex(s => w.startsWith(s))).sort(), [0, 1, 2], says);
      assert.deepEqual(wrongIn(q), []);
      all++; longest += q.choices[q.answer].text.length === Math.max(...q.choices.map(c => c.text.length));
    }
  }
  assert.ok(longest < all / 2, 'the longest sentence is not the right one most of the time');
});

test('in Today once a week, about a point that was begun, and it changes no record of it', () => {
  for (const [share, seed] of [[.95, 1], [.8, 2], [.45, 3]]) {
    const s = C.newState(), rng = seeded(seed), days = [], kinds = [];
    for (let d = 0; d < 49; d++) {
      const day = C.addDays('2027-02-01', d), { items } = live(s, day, i => i.reason ? false : rng() < share, rng), own = items.filter(i => i.reason);
      assert.ok(own.length < 2);
      if (own.length) { days.push(d); kinds.push(own[0].reason); assert.ok(own[0].extra && s.topics[own[0].id]); assert.equal(s.reason.date, day); }
    }
    assert.ok(days.length >= 4 && days.every((d, i) => !i || d - days[i - 1] >= 7), `${share}: ${days}`);
    assert.ok(new Set(kinds).size > 2, String(kinds));
    assert.deepEqual(C.importBackup(C.exportBackup(s)).reason, s.reason);
  }
  // A child who gets half of it wrong knows little: a new kind all the same, never the same one again while there are others
  for (const right of [0, 1]) {
    const s = C.newState(), got = []; R.KINDS.slice(0, 4).forEach(({ topic }, i) => { s.topics[topic] = { stage: i ? 0 : right, due: '2027-03-01', level: 1, run: 0 }; });
    for (let w = 0; w < 8; w++) { const day = C.addDays('2027-02-01', w * 7), q = R.item(s, day, seeded(w)); got.push(q.reason); R.note(s, q.reason, day); }
    assert.equal(new Set(got.slice(0, 4)).size, 4, String(got)); assert.deepEqual(got.slice(4), got.slice(0, 4)); if (right) assert.equal(got[0], R.KINDS[0].id);
  }
  const s = C.newState(); s.topics[R.KINDS[0].topic] = { stage: 2, due: '2027-03-01', level: 1, run: 0 };
  const q = R.item(s, '2027-02-01', seeded(1)), before = structuredClone(s.topics);
  s.log.push({ date: '2027-02-01', seconds: 0, done: false, kind: 'practice' }); s.session = { date: '2027-02-01', door: 'today', kind: 'practice', pos: 0, items: [q], at: 0 };
  C.record(s, false, '2027-02-01'); assert.deepEqual(s.topics, before); assert.equal(R.item(s, '2027-02-07', seeded(1)), null); assert.ok(R.item(s, '2027-02-08', seeded(1)));
});
test('a record that is not right is left out, and an old one has none', () => {
  assert.deepEqual([R.clean(undefined), R.clean({ date: 'x', ids: [] }), R.clean({ date: '2027-02-01', ids: ['compare', 'x'] })], [{}, {}, { reason: { date: '2027-02-01', ids: ['compare'] } }]);
});
