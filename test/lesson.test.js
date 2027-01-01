const test = require('node:test');
const assert = require('node:assert/strict');
const { LESSON_LINES, LESSON_EXAMPLE, LESSON_SUMS, lessonSteps, lessonMistake, newLesson, lessonCheck, lessonNext, aloneOver } = require('../lesson.js');

// Plays a lesson. alone: for each sum done alone, right or wrong. Returns the parts in order, one for every sum.
function play(alone, giveStep = (l, s) => s.to) {
  const l = newLesson(), parts = [], answers = [...alone];
  for (let i = 0; i < 5; i++) { assert.equal(l.say, 'lesson-watch-' + i); lessonNext(l); }
  while (l.part !== 'end') {
    parts.push(l.part);
    if (l.part === 'together') while (l.step < 3 && l.misses < 3) {
      const step = l.sum.steps[l.step];
      lessonCheck(l, giveStep(l, step));
      if (l.misses === 3 && l.step < 2) lessonNext(l);
    }
    else { const good = answers.shift(); while (!aloneOver(l)) lessonCheck(l, l.sum.answer + (good ? 0 : 1)); }
    assert.ok(LESSON_LINES[l.say], l.say);
    lessonNext(l);
    assert.ok(LESSON_LINES[l.say], l.say);
  }
  assert.equal(new Set(l.used).size, l.used.length, 'no sum comes twice');
  assert.ok(!l.used.includes('54 28'));
  return { parts: parts.join(' '), end: l.say, used: l.used };
}

test('the example goes 54, 34, 30, 26', () => {
  assert.deepEqual(LESSON_EXAMPLE.steps, [{ from: 54, take: 20, to: 34 }, { from: 34, take: 4, to: 30 }, { from: 30, take: 4, to: 26 }]);
});

test('every sum that can come up keeps the rules, and every step is right', () => {
  assert.ok(LESSON_SUMS.length > 100);
  for (const [a, b] of LESSON_SUMS) {
    assert.ok(a <= 99 && b >= 11 && a % 10 > 0 && a % 10 < b % 10, `${a} ${b}`);
    const [tens, ones, rest] = lessonSteps(a, b);
    assert.deepEqual([tens.from, ones.from, rest.from], [a, tens.to, ones.to]);
    for (const s of [tens, ones, rest]) assert.ok(s.take > 0 && s.from - s.take === s.to);
    assert.ok(tens.take % 10 === 0 && tens.to > 20 && ones.to % 10 === 0 && ones.take < 10 && rest.take < 10);
    assert.equal(tens.take + ones.take + rest.take, b);
    assert.equal(rest.to, a - b);
  }
});

test('thousands of random lessons only use sums from that list', () => {
  const allowed = new Set(LESSON_SUMS.map(s => s.join(' '))), seen = new Set();
  for (let i = 0; i < 3000; i++) for (const s of play([false, true, true, true]).used) { assert.ok(allowed.has(s)); seen.add(s); }
  assert.ok(seen.size > LESSON_SUMS.length * .95);
});

test('hints fit the mistake and never give the answer', () => {
  assert.equal(lessonMistake({ from: 40, to: 38 }, 42), 'lesson-up');
  assert.equal(lessonMistake({ from: 40, to: 38 }, 39), 'lesson-close');
  assert.equal(lessonMistake({ from: 40, to: 38 }, 37), 'lesson-close');
  assert.equal(lessonMistake({ from: 40, to: 38 }, 40), 'lesson-other');
  assert.equal(lessonMistake({ from: 40, to: 38 }, 12), 'lesson-other');
  // Only the lines about the fixed example say any number, in digits or in words
  const words = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b/;
  for (const [id, text] of Object.entries(LESSON_LINES)) if (!id.startsWith('lesson-watch')) assert.doesNotMatch(text.replace(/\b(do one more|try one by|another one)\b/g, ''), words, id);
});

test('first mistake a hint, second the line, third the answer, then on to the next step', () => {
  for (let i = 0; i < 2000; i++) {
    const l = newLesson();
    for (let n = 0; n < 5; n++) lessonNext(l);
    const first = l.sum;
    for (let step = 0; step < 3; step++) {
      const { to } = first.steps[step], wrong = to + 1 + Math.floor(Math.random() * 60);
      lessonCheck(l, wrong); assert.match(l.say, /up|close|other/);
      lessonCheck(l, wrong); assert.equal(l.say, step ? 'lesson-line-ones' : 'lesson-line-tens');
      lessonCheck(l, wrong); assert.equal(l.say, 'lesson-told');
      assert.equal(l.step, step);
      lessonNext(l);
      if (step < 2) assert.deepEqual([l.sum, l.step, l.misses, l.say], [first, step + 1, 0, 'lesson-step-' + (step + 1)]);
    }
    assert.notEqual(l.sum, first);
    assert.deepEqual([l.part, l.step, l.misses], ['together', 0, 0]);
  }
});

test('alone: the first mistake gets a hint and another try, the second one the line and a smaller sum (lessons.js), the third one the answer. Only the first try counts', () => {
  const start = () => { const l = newLesson(); for (let n = 0; n < 5; n++) lessonNext(l); while (l.part !== 'alone') { l.step = 3; lessonNext(l); } return l; };
  for (const [slip, say] of [[1, 'lesson-close'], [10, 'lesson-other'], [100, 'lesson-up']]) {
    const l = start(); lessonCheck(l, l.sum.answer + slip);
    assert.deepEqual([aloneOver(l), l.say, l.right, l.wrong, l.of], [false, say, 0, 1, 1]);
    const fixed = structuredClone(l); lessonCheck(fixed, fixed.sum.answer);
    assert.deepEqual([aloneOver(fixed), fixed.say, fixed.right, fixed.wrong, fixed.of], [true, 'lesson-right', 0, 1, 1]);
    lessonCheck(l, l.sum.answer + slip);
    assert.deepEqual([aloneOver(l), l.say, l.right, l.wrong, l.of], [false, 'lesson-line-ones', 0, 1, 1]);
    lessonCheck(l, l.sum.answer + slip);
    assert.deepEqual([aloneOver(l), l.say, l.right, l.wrong, l.of], [true, 'lesson-alone-wrong', 0, 1, 1]);
    lessonNext(l); assert.deepEqual([aloneOver(l), l.misses], [false, 0]);
  }
  const kept = start(); Object.assign(kept, { given: 1, ok: false, wrong: 1, of: 1 }); // answered before this change
  assert.equal(aloneOver(kept), true);
});

test('the way through: both right ends it, a mistake gives one more round, never a third', () => {
  const start = 'together together alone alone', more = start + ' together alone alone';
  for (const [alone, parts, end] of [
    [[true, true], start, 'lesson-end'],
    [[false, true, true, true], more, 'lesson-end'], [[true, false, true, true], more, 'lesson-end'],
    [[false, false, false, true], more, 'lesson-end-soon'], [[true, false, true, false], more, 'lesson-end-soon'], [[false, false, false, false], more, 'lesson-end-soon'],
  ]) {
    const got = play(alone);
    assert.deepEqual([got.parts, got.end], [parts, end]);
  }
  assert.equal(play([true, true], (l, s) => s.to + 1).parts, start, 'being told every step does not stop the lesson');
});
