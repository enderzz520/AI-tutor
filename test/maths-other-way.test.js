// The same point again within a week is asked in other words, when there are other words.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), T = require('../topics.js'), S = require('../maths-sitting.js'), { live, seeded } = require('../tools/pretend-child.js');
const START = '2027-02-01', on = n => C.addDays(START, n);

test('is that right? The answer, the two others and the words fit, for every kind with a number as its answer', () => {
  const rng = seeded(3), sides = [0, 0, 0]; let n = 0;
  for (const id of T.MADE) for (const level of [1, 2, 3]) for (let i = 0; i < 6; i++) {
    const made = T.makeQuestion(id, level, rng, false), real = made && S.asNumber(made)?.answer, q = made && S.checkIt(made, rng);
    if (!q) continue;
    n++; sides[q.answer]++;
    const said = Number(q.text.match(/ says \$?(\d+)[^.]*\. Is that right\?$/)[1]);
    assert.equal(q.answer, said === real ? 0 : real > said ? 1 : 2, q.text);
    assert.equal(q.choices.length, 3); q.choices.forEach((c, i) => assert.equal(!!c.why, i !== q.answer)); assert.ok(q.steps.at(-1).includes(real), q.text); assert.equal(q.unit, undefined);
    assert.doesNotMatch(q.text + q.steps, /undefined|NaN|\b1 (cubes|marbles|stars|dollars|squares|plates)\b/);
  }
  assert.ok(n > 300 && Math.min(...sides) > n / 5, `${n}: ${sides}`);
});
test('a point with one way of asking has other words here: the same picture and answers, and what went wrong is still explained', () => {
  const rng = seeded(5), W = require('../maths-why.js'); let n = 0;
  for (const id of ['mt_PZ909yPrEC', 'mt_-P1kdZhHbL', 'mt_4lp_b5Pzik']) for (let i = 0; i < 40; i++) {
    const made = T.makeQuestion(id, 1, rng, false), q = S.reword(made);
    if (!q) continue;
    n++; assert.deepEqual({ ...q, text: made.text }, made); assert.ok(!S.sameTemplate(made, q), q.text); assert.doesNotMatch(q.text, /\$/);
    q.choices.forEach((c, at) => { if (at !== q.answer) assert.equal(W.slip(q, at), W.slip(made, at), q.text); });
  }
  assert.ok(n > 80, `${n}`);
});
test('half right for 60 days: at most a third comes again in the same words within a week (it was more than half)', () => {
  let again = 0, same = 0; // six children, no longer two: since round four a day has fewer picture questions, so two of them had only 33 that came again
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const s = C.newState(), rng = seeded(seed), seen = {};
    for (let d = 0; d < 60; d++) {
      const made = live(s, on(d), () => rng() < .5, rng).items.filter(i => i.kind === 'made' && !i.again && !i.example);
      for (const i of made) { const old = (seen[i.id] ?? []).filter(x => d - x.d < 7); if (old.length) { again++; same += old.some(o => !o.check === !i.check && S.sameTemplate(o, i)); } }
      for (const i of made) (seen[i.id] ??= []).push({ d, text: i.text, check: i.check });
    }
    assert.ok(Object.values(s.ways).every(l => l.length <= 6)); assert.ok(JSON.stringify(s.ways).length < 60000);
    assert.deepEqual(C.importBackup(C.exportBackup(s)).ways, s.ways);
  }
  assert.ok(again > 80 && same / again < .34, `${same} of ${again}`);
});
test('a record that is not right is left out, and an older one has none', () => {
  const s = C.newState(), [id] = T.MADE; assert.equal('ways' in C.importBackup(C.exportBackup(s)), false);
  const read = ways => C.importBackup(JSON.stringify({ ...s, ways }), []).ways;
  assert.equal(read(7), undefined); assert.equal(read({ nobody: [{ date: START, text: 'a' }] }), undefined);
  assert.deepEqual(read({ [id]: [{ date: START, text: '<b>' }, { date: 'x', text: 'a' }, { date: START, text: 'how many n', check: true, more: 1 }] }), { [id]: [{ date: START, text: 'how many n', check: true }] });
});
