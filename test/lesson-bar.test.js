const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { LESSON_NAMES } = require('../lesson-common.js');
const B = require('../lesson-bar.js');
const { seeded } = require('../tools/pretend-child.js');

test('fixed watch example matches Ruby 24, Max 8 fewer, 40 altogether', () => {
  assert.deepEqual(B.BAR_EXAMPLE, {
    who1: 'Ruby', who2: 'Max', thing: 'stickers',
    a: 24, d: 8, rel: 'fewer', b: 16, total: 40,
  });
  assert.equal(B.barStoryText(B.BAR_EXAMPLE), 'Ruby has 24 stickers. Max has 8 fewer. How many do they have altogether?');
});

test('every problem in BAR_POOL keeps clean Year 2 number ranges and unambiguous answers', () => {
  const fewer = B.BAR_POOL.filter(p => p.rel === 'fewer');
  const more = B.BAR_POOL.filter(p => p.rel === 'more');
  assert.ok(fewer.length > 40 && more.length > 40);
  for (const p of B.BAR_POOL) {
    assert.ok(p.d >= 4 && p.d <= 12, JSON.stringify(p));
    assert.ok(p.b >= 8 && p.b !== p.d, JSON.stringify(p));
    assert.equal(p.b, p.rel === 'fewer' ? p.a - p.d : p.a + p.d);
    assert.equal(p.total, p.a + p.b);
    assert.ok(p.total <= 80, JSON.stringify(p));
    assert.ok(!(p.a === 24 && p.d === 8 && p.rel === 'fewer'), 'never repeats fixed example');
  }
});

test('makeBarProblem uses only fictional repo names and builds 3 valid plan choices', () => {
  const rng = seeded(7);
  for (let i = 0; i < 200; i++) {
    const rel = i % 2 ? 'more' : 'fewer';
    const p = B.makeBarProblem(rel, [], rng);
    assert.ok(LESSON_NAMES.includes(p.who1) && LESSON_NAMES.includes(p.who2) && p.who1 !== p.who2);
    assert.notEqual(`${p.who1}-${p.who2}`, 'Ruby-Max');
    assert.ok(B.BAR_ITEMS.includes(p.thing));
    assert.deepEqual(p.choices.map(c => c.kind).sort(), ['early', 'right', 'wrong-op']);
    const right = p.choices.find(c => c.kind === 'right');
    assert.ok(right.text.includes(rel === 'fewer' ? '−' : '+'));
  }
});

test('mistake hints match each specific error type', () => {
  const fewer = { a: 26, d: 7, rel: 'fewer', b: 19, total: 45 };
  const more = { a: 18, d: 6, rel: 'more', b: 24, total: 42 };

  // Compare step
  assert.equal(B.barCompareMistake('fewer', 'longer'), 'bar-err-longer');
  assert.equal(B.barCompareMistake('more', 'shorter'), 'bar-err-shorter');
  assert.equal(B.barCompareMistake('fewer', 'same'), 'bar-err-same');

  // Label step
  assert.equal(B.barLabelMistake({ top: 'a', gap: 'q', bottom: 'd' }), 'bar-err-gap-on-bar');
  assert.equal(B.barLabelMistake({ top: 'q', gap: 'd', bottom: 'a' }), 'bar-err-wrong-q');
  assert.equal(B.barLabelMistake({ top: 'd', gap: 'a', bottom: 'q' }), 'bar-err-label-other');

  // Plan step
  assert.equal(B.barPlanMistake('fewer', 'wrong-op'), 'bar-err-plan-op-sub');
  assert.equal(B.barPlanMistake('more', 'wrong-op'), 'bar-err-plan-op-add');
  assert.equal(B.barPlanMistake('fewer', 'early'), 'bar-err-plan-early');

  // Calc 1 step
  assert.equal(B.barCalc1Mistake(fewer, 33), 'bar-err-wrong-op');
  assert.equal(B.barCalc1Mistake(more, 12), 'bar-err-wrong-op');
  assert.equal(B.barCalc1Mistake(fewer, 20), 'bar-err-close');
  assert.equal(B.barCalc1Mistake(fewer, 10), 'bar-err-calc1');

  // Calc 2 step
  assert.equal(B.barCalc2Mistake(fewer, 19), 'bar-err-one-step');
  assert.equal(B.barCalc2Mistake(fewer, 33), 'bar-err-used-gap');
  assert.equal(B.barCalc2Mistake(fewer, 7), 'bar-err-sub-total');
  assert.equal(B.barCalc2Mistake(fewer, 44), 'bar-err-close');
  assert.equal(B.barCalc2Mistake(fewer, 60), 'bar-err-calc2');

  // Alone step
  assert.equal(B.barAloneMistake(fewer, 19), 'bar-alone-one-step');
  assert.equal(B.barAloneMistake(fewer, 33), 'bar-alone-wrong-dir');
  assert.equal(B.barAloneMistake(fewer, 59), 'bar-alone-wrong-dir');
  assert.equal(B.barAloneMistake(fewer, 7), 'bar-alone-used-gap');
  assert.equal(B.barAloneMistake(fewer, 46), 'bar-err-close');
  assert.equal(B.barAloneMistake(fewer, 12), 'bar-alone-hint');
  assert.equal(B.barAloneMistake(more, 24), 'bar-alone-one-step');
  assert.equal(B.barAloneMistake(more, 12), 'bar-alone-wrong-dir');
});

test('BAR_LINES use Australian English and no random problem numbers outside watch', () => {
  const us = /\b(color|favorite|center|math|gray|mom|candy|cookie|cookies)\b/i;
  const nums = /\d|\b(three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b/i;
  for (const [id, text] of Object.entries(B.BAR_LINES)) {
    assert.doesNotMatch(text, us, id);
    if (!id.startsWith('bar-watch-')) assert.doesNotMatch(text, nums, id);
  }
});

function runBarLesson(mode, rng) {
  const l = B.newBarLesson();
  for (let i = 0; i < 5; i++) {
    assert.equal(l.say, 'bar-watch-' + i);
    B.barNext(l, rng);
  }
  const seenParts = [];
  while (l.part !== 'end') {
    seenParts.push(`${l.part}-${l.prob.rel}`);
    const p = l.prob;
    if (l.part === 'together') {
      // Step 0: compare
      const wantSize = p.rel === 'fewer' ? 'shorter' : 'longer';
      const wrongSize = p.rel === 'fewer' ? 'longer' : 'shorter';
      if (mode === 'twice' || mode === 'told') {
        B.barSetSize(l, wrongSize); B.barCheck(l); assert.equal(l.misses, 1); assert.ok(B.BAR_LINES[l.say]);
        B.barSetSize(l, 'same'); B.barCheck(l); assert.equal(l.say, 'bar-help-compare');
      }
      if (mode === 'told') {
        B.barCheck(l); assert.equal(l.say, 'bar-told-compare'); assert.equal(l.doneStep, true);
        B.barNext(l, rng);
      } else {
        B.barSetSize(l, wantSize); B.barCheck(l); assert.equal(l.step, 1);
      }

      // Step 1: label
      if (mode === 'twice' || mode === 'told') {
        B.barPlaceChip(l, 'top', 'a'); B.barPlaceChip(l, 'gap', 'q'); B.barPlaceChip(l, 'bottom', 'd');
        B.barCheck(l); assert.equal(l.say, 'bar-err-gap-on-bar');
        B.barCheck(l); assert.equal(l.say, 'bar-help-label');
      }
      if (mode === 'told') {
        B.barCheck(l); assert.equal(l.say, 'bar-told-label'); assert.deepEqual(l.slots, { top: 'a', gap: 'd', bottom: 'q' });
        B.barNext(l, rng);
      } else {
        B.barPlaceChip(l, 'top', 'a'); B.barPlaceChip(l, 'gap', 'd'); B.barPlaceChip(l, 'bottom', 'q');
        B.barCheck(l); assert.equal(l.step, 2);
      }

      // Step 2: plan
      const rightIdx = p.choices.findIndex(c => c.kind === 'right');
      const earlyIdx = p.choices.findIndex(c => c.kind === 'early');
      if (mode === 'twice' || mode === 'told') {
        B.barCheck(l, earlyIdx); assert.equal(l.say, 'bar-err-plan-early');
        B.barCheck(l, earlyIdx); assert.equal(l.say, 'bar-help-plan');
      }
      if (mode === 'told') {
        B.barCheck(l, earlyIdx); assert.equal(l.say, 'bar-told-plan');
        B.barNext(l, rng);
      } else {
        B.barCheck(l, rightIdx); assert.equal(l.step, 3);
      }

      // Step 3: calc1
      const wrong1 = p.rel === 'fewer' ? p.a + p.d : p.a - p.d;
      if (mode === 'twice' || mode === 'told') {
        B.barCheck(l, wrong1); assert.equal(l.say, 'bar-err-wrong-op');
        B.barCheck(l, wrong1); assert.equal(l.say, 'bar-help-calc1');
      }
      if (mode === 'told') {
        B.barCheck(l, wrong1); assert.equal(l.say, 'bar-told-calc1');
        B.barNext(l, rng);
      } else {
        B.barCheck(l, p.b); assert.equal(l.step, 4);
      }

      // Step 4: calc2
      if (mode === 'twice' || mode === 'told') {
        B.barCheck(l, p.b); assert.equal(l.say, 'bar-err-one-step');
        B.barCheck(l, p.b); assert.equal(l.say, 'bar-help-calc2');
      }
      if (mode === 'told') {
        B.barCheck(l, p.b); assert.equal(l.say, 'bar-told-calc2');
      } else {
        B.barCheck(l, p.total); assert.equal(l.say, 'bar-right');
      }
      B.barNext(l, rng);
    } else {
      // Alone
      if (mode === 'twice' || mode === 'told') {
        B.barCheck(l, p.b); assert.equal(l.say, 'bar-alone-one-step');
        B.barCheck(l, p.b); assert.equal(l.say, 'bar-alone-bar');
      }
      if (mode === 'told') {
        B.barCheck(l, p.b); assert.equal(l.say, 'bar-alone-told');
      } else {
        B.barCheck(l, p.total); assert.equal(l.say, 'bar-right');
      }
      B.barNext(l, rng);
    }
    assert.ok(B.BAR_LINES[l.say], l.say);
  }
  assert.equal(new Set(l.used).size, 5, '5 distinct problems per session');
  return { seenParts, end: l.say };
}

test('full walkthroughs: all right, wrong twice every step, and told every step', () => {
  const expected = ['together-fewer', 'together-more', 'alone-fewer', 'alone-more', 'alone-fewer'];
  assert.deepEqual(runBarLesson('right', seeded(1)), { seenParts: expected, end: 'bar-end' });
  assert.deepEqual(runBarLesson('twice', seeded(2)), { seenParts: expected, end: 'bar-end' });
  assert.deepEqual(runBarLesson('told', seeded(3)), { seenParts: expected, end: 'bar-end-soon' });
  for (let s = 10; s < 110; s++) assert.equal(runBarLesson('right', seeded(s)).end, 'bar-end');
});

test('page loads lesson-bar.js and keeps everything local in memory', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const html = read('index.html');
  assert.ok(html.includes('lessons.css'));
  assert.ok(html.indexOf('lesson.js') < html.indexOf('lesson-common.js') && html.indexOf('lesson-common.js') < html.indexOf('lesson-bar.js'));
  assert.ok(!/localStorage|fetch\(|XMLHttpRequest|https?:/.test(read('lesson-bar.js')));
});
