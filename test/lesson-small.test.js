// Two parts, stopping in the middle, and the smaller question after two mistakes: what every lesson does the same way (lessons.js, lesson-small.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadLessons, seeded } = require('../tools/pretend-child.js');
loadLessons();
const { LESSONS, LESSON_SAYS, halfway, needsSmall, inSmall, smallOne, smallCheck, smallNext, saidAloud } = require('../lessons.js');
const { newSteps, stepOf, stepsCheck, stepsNext } = require('../lesson-steps.js');
const { newLesson, lessonNext } = require('../lesson.js'), { newBarLesson, barNext } = require('../lesson-bar.js'), { newShareLesson, shareNext } = require('../lesson-share.js');

// The questions done alone, as the lesson keeps them
const aloneOf = (lesson, rng) => {
  if (lesson.make) { const l = newSteps(lesson, rng); return l.alone.map((_, index) => ({ ...l, part: 'alone', index, misses: 2 })); }
  const [l, next] = { sub2d: [newLesson(), lessonNext], bar: [newBarLesson(), barNext], share: [newShareLesson(), shareNext] }[lesson.id], out = [];
  for (let n = 0; n < 60 && l.part !== 'end'; n++) { if (l.part === 'together' && lesson.id !== 'sub2d') l.step = 9; if (l.part === 'together' && lesson.id === 'sub2d') l.step = 3; if (l.part === 'alone') out.push({ ...structuredClone(l), misses: 2 }); next(l, rng); }
  return out;
};
const plain = html => html.replace(/<[^>]*>/g, ''), value = s => { let n = null; for (const [, op, x] of s.matchAll(/([+−×÷]?)\s*(\d+)/g)) { const v = Number(x); n = n === null ? v : op === '+' ? n + v : op === '−' ? n - v : op === '×' ? n * v : n / v; } return n; };

test('every question done alone has a smaller one that can be answered, and it is not the big one', () => {
  for (const lesson of LESSONS) for (let seed = 1; seed <= 25; seed++) {
    const rng = seeded(seed), all = aloneOf(lesson, rng);
    assert.ok(all.length >= 2, lesson.id);
    for (const at of all) for (const n of [1, 2]) {
      const { q } = smallOne(lesson, at, n, rng), name = `${lesson.id} ${at.index} ${q.text}`;
      assert.deepEqual(JSON.parse(JSON.stringify(q)), q, `${name}: it is kept as plain data`);
      assert.ok(q.text && q.how.length && q.how.every(Boolean) && !/undefined|NaN|null/.test(JSON.stringify(q)), name);
      if (q.choices) { assert.equal(q.choices.length, 2, name); assert.notEqual(...q.choices); assert.ok([0, 1].includes(q.want), name); assert.ok(q.tip, name); continue; }
      assert.ok(Number.isInteger(q.want) && q.want >= 0 && q.want < 1000, name);
      for (const line of q.how) for (const [, sum, is] of plain(line).matchAll(/(\d+(?: [+−×÷] \d+)+) = (\d+)/g)) assert.equal(value(sum), Number(is), `${name}: ${line}`);
      const last = plain(q.how.at(-1)).match(/= (\d+)\.?$/); if (last) assert.equal(Number(last[1]), q.want, name);
      if (/^\d+ [+−×] \d+$/.test(q.text)) assert.equal(value(q.text), q.want, name);
      if (n === 1 && lesson.make && !lesson.subject) { const big = lesson.alone(at.alone[at.index]); assert.ok(q.text !== big.text && (big.want >= q.want || q.want < 100), name); }
    }
  }
});

test('656 − 465 went wrong twice: first 65 − 46', () => {
  const lesson = LESSONS.find(l => l.id === 'bigtake'), q = lesson.small({ a: 656, b: 465 }, 1, 1, Math.random);
  assert.deepEqual([q.text, q.want], ['65 − 46', 19]);
});

test('wrong twice: a smaller one, once for each question. When it is shown, one more. Then the big one again', () => {
  const lesson = LESSONS.find(l => l.id === 'bigtake'), l = newSteps(lesson, seeded(4));
  while (l.part !== 'alone') { const s = stepOf(lesson, l); if (s && !l.done) { s.solve?.(l.work); stepsCheck(lesson, l, s.want); } else stepsNext(lesson, l); }
  stepsCheck(lesson, l, 1); assert.ok(!needsSmall(lesson, l), 'after one mistake there is only a hint');
  stepsCheck(lesson, l, 1); assert.ok(needsSmall(lesson, l));
  l.small = smallOne(lesson, l, 1, seeded(1)); assert.ok(inSmall(l) && !needsSmall(lesson, l));
  const first = l.small.q.text;
  smallCheck(l.small, -1); assert.deepEqual([l.small.done, l.small.say], [false, 'small-no']);
  smallCheck(l.small, -1); assert.deepEqual([l.small.done, l.small.told, l.small.say], [true, true, 'small-told']);
  smallNext(lesson, l, seeded(2)); assert.ok(inSmall(l)); assert.deepEqual([l.small.n, l.small.done], [2, false]); assert.notEqual(l.small.q.text, first);
  smallCheck(l.small, l.small.q.want); assert.equal(l.small.say, 'small-yes');
  smallNext(lesson, l, seeded(2)); assert.ok(!inSmall(l) && !needsSmall(lesson, l), 'back to the big one');
  assert.deepEqual([l.part, l.index, l.misses, l.done], ['alone', 0, 2, false]);
  stepsCheck(lesson, l, stepOf(lesson, l).want); assert.deepEqual([l.done, l.right], [true, 0], 'it was not right at once');
  stepsNext(lesson, l); stepsCheck(lesson, l, 1); stepsCheck(lesson, l, 1); assert.ok(needsSmall(lesson, l), 'the next question has its own');
});

test('a long lesson has two parts of 5 minutes at most, and part two begins once', () => {
  for (const lesson of LESSONS) {
    assert.ok(lesson.partMinutes <= 5 && lesson.partMinutes * lesson.parts >= lesson.minutes, `${lesson.id}: ${lesson.partMinutes}`);
    if (!lesson.make) continue;
    const l = newSteps(lesson, seeded(1)), taps = [0, 0]; let breaks = 0;
    for (let n = 0; l.part !== 'end' && n < 200; n++) {
      const s = stepOf(lesson, l);
      if (s && !l.done) { s.solve?.(l.work); stepsCheck(lesson, l, s.want); } else stepsNext(lesson, l);
      taps[breaks]++;
      if (halfway(lesson, l)) { l.rested = '2027-01-01'; breaks++; }
    }
    assert.equal(breaks, lesson.parts - 1, lesson.id);
    assert.ok(Math.max(...taps) <= 18, `${lesson.id}: ${taps}`);
  }
});

test('what is read out: signs are words, and no line of the lessons is missing', () => {
  assert.equal(saidAloud('<span class="eq">65 − 46 = 19</span>'), '65 take away 46 equals 19');
  assert.equal(saidAloud('6 × 7 + 2 ÷ 1'), '6 times 7 plus 2 divided by 1');
  for (const line of Object.values(LESSON_SAYS)) assert.ok(line.split(/(?<=[.?!]) /).every(s => s.split(' ').length <= 12), line);
});
