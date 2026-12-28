// A hint after the first wrong answer. It must not say the answer, and the records only know the first try.
const test = require('node:test');
const assert = require('node:assert/strict');
const { newState, record } = require('../core.js'), { SKILLS, THINK } = require('../questions.js'), { MAKERS } = require('../topics.js');
const T = require('../maths-try.js'), AGAIN = require('../maths-again.js'), S = require('../maths-sitting.js'), SETS = require('../maths-sets.js').SETS;
const repeat = seed => () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; };

const all = (n, rng) => [...SKILLS.flatMap(k => Array.from({ length: n * 3 }, () => ({ kind: 'math', id: k.id, ...k.make(rng) }))), ...THINK.flatMap(k => Array.from({ length: n * 3 }, () => ({ kind: 'think', id: k.id, ...k.make(rng) }))),
  ...[1, 2, 3].flatMap(level => [...MAKERS.flatMap(k => Array.from({ length: n }, () => k.make(rng, level))), ...SETS.flatMap(s => { const { then, ...q } = s.make(rng, level); return [q, ...then]; })].map(q => ({ kind: 'made', id: q.topic, level, ...q })))];
const wrongs = q => q.form || q.dial !== undefined ? [] : q.choices ? q.choices.map((_, i) => i).filter(i => i !== q.answer) : [...new Set([q.answer + 1, Math.max(q.answer - 1, 0), q.answer + 10, 0, 7, ...(q.traps ?? []).map(t => t[0])])].filter(n => n !== q.answer);

test('every hint is a sentence and never says the answer', () => {
  for (const q of all(12, repeat(4))) for (const given of wrongs(q)) {
    const hint = T.hint({ ...q, given });
    assert.ok(typeof hint === 'string' && hint.length > 8 && !/undefined|NaN|null/.test(hint), `${q.text}: ${hint}`);
    assert.ok(!T.tells(hint, q), `${q.text} (${given}): ${hint}`);
  }
});
test('a second try: not with two choices, not after an example, not for challenge questions', () => {
  assert.ok(T.canTry({ kind: 'made', choices: [1, 2, 3] }) && T.canTry({ kind: 'math' }) && T.canTry({ kind: 'think' }));
  assert.ok(!T.canTry({ kind: 'made', choices: [1, 2] }) && !T.canTry({ kind: 'made', example: true }) && !T.canTry({ kind: 'challenge' }) && !T.canTry({ kind: 'language' }));
  assert.ok(T.isDone({ ok: false }) && T.isDone({ ok: true }) && !T.isDone({}) && !T.isDone({ ok: false, trying: true }));
});
test('the hardest level hides the drawing of the story. Right with the drawing counts, but not towards another level', () => {
  const rng = repeat(8), hard = k => Array.from({ length: 80 }, () => MAKERS.find(m => m.id === k).make(rng, 3)).map(q => ({ kind: 'made', level: 3, ...q }));
  for (const k of ['steps', 'times']) assert.ok(hard(k).some(T.tucked), k);
  for (const q of [...hard('graph'), ...hard('money'), ...hard('time')]) assert.ok(!T.tucked(q), q.text);
  assert.ok(!T.tucked({ ...hard('steps').find(T.tucked), level: 2 }));
  const after = hinted => { const state = newState(), day = '2026-10-01', id = 'mt_CDa5AVakLE'; state.placement.done = true; state.topics[id] = { stage: 1, due: day, level: 2, run: 1 }; state.log.push({ date: day, seconds: 0, done: false, kind: 'practice' });
    state.session = { date: day, door: 'maths', kind: 'practice', pos: 0, at: 0, items: [{ kind: 'made', id, level: 2, ...(hinted && { hinted }) }] }; record(state, true, day); return state.topics[id]; };
  assert.deepEqual([after(false).level, after(true).level, after(true).run], [3, 2, 1]);
  assert.equal(after(true).stage, after(false).stage);
});
test('one sentence after a right choice', () => {
  for (const q of all(8, repeat(6))) if (q.choices) { const s = T.because(q); assert.ok(q.steps.includes(s)); }
});
test('after two mistakes the same idea is asked in another way', () => {
  const rng = repeat(12); let ways = 0, n = 0;
  for (const q of all(1, rng)) {
    const o = AGAIN.other({ ...q, again: true }, [q], rng);
    if (!o) continue;
    assert.ok(o.again && o.kind === q.kind && o.text && !o.then, q.text);
    const shown = x => JSON.stringify([x.text, x.picture, x.choices, x.cards]);
    assert.notEqual(shown(o), shown(q));
    if (q.kind === 'math') { const m = o.text.match(/^(\d+|\?) ([+−×÷]) (\d+|\?) = (\d+)$/); if (m) { const [a, b] = [m[1], m[3]].map(x => x === '?' ? o.answer : Number(x)); assert.equal({ '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[m[2]], Number(m[4])); } }
    n++; ways += o.other === 'way';
  }
  assert.ok(ways / n > .5, `${ways} of ${n}`);
  for (const id of AGAIN.STORIES.flat()) assert.ok(THINK.some(t => t.id === id), id);
  for (const { id } of THINK) assert.ok(AGAIN.STORIES.some(l => l.includes(id)), id);
});
