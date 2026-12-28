const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../lesson-share.js');
const { seeded } = require('../tools/pretend-child.js');

test('fixed watch example is a quarter of 12 = 3', () => {
  assert.deepEqual(S.SHARE_EXAMPLE, {
    parts: 4, name: 'a quarter', cap: 'A quarter',
    dir: 'forward', each: 3, total: 12, item: 'berries',
  });
  assert.equal(S.sharePromptText(S.SHARE_EXAMPLE), 'Find a quarter of 12 berries.');
});

test('all problem pools keep clean ranges, exclude 4-3, and keep reverse each + parts !== total', () => {
  for (const group of [S.SHARE_TOGETHER_POOL, S.SHARE_ALONE_POOL]) {
    for (const [key, list] of Object.entries(group)) {
      assert.ok(list.length >= 2, key);
      for (const p of list) {
        assert.equal(p.total, p.parts * p.each);
        assert.ok([2, 3, 4].includes(p.parts));
        assert.ok(!(p.parts === 4 && p.each === 3), 'watch example is never repeated');
        if (group === S.SHARE_TOGETHER_POOL && p.dir === 'forward') assert.ok(p.total <= 16, JSON.stringify(p));
        if (p.dir === 'reverse') assert.notEqual(p.each + p.parts, p.total, 'adding plates must not match whole');
      }
    }
  }
});

test('shareMove and shareResetPlates enforce forward and reverse rules', () => {
  const l = S.newShareLesson();
  for (let i = 0; i < 6; i++) S.shareNext(l, seeded(1));
  assert.equal(l.part, 'together');
  assert.equal(l.prob.dir, 'forward');
  const total = l.prob.total;
  assert.equal(l.tray, total);
  assert.equal(S.shareMove(l, 'tray', 0), true);
  assert.equal(l.tray, total - 1);
  assert.equal(l.plates[0], 1);
  assert.equal(S.shareMove(l, 0, 1), true);
  assert.deepEqual(l.plates.slice(0, 2), [0, 1]);
  assert.equal(S.shareMove(l, 1, 'tray'), true);
  assert.equal(l.tray, total);
  assert.equal(S.shareMove(l, 0, 1), false, 'cannot move from empty plate');

  // Advance to reverse problem (together index 2)
  for (let p = 0; p < 2; p++) {
    l.tray = 0; l.plates = Array(l.prob.parts).fill(l.prob.each);
    S.shareCheck(l); S.shareCheck(l, l.prob.each); S.shareNext(l, seeded(1));
  }
  assert.equal(l.prob.dir, 'reverse');
  assert.equal(l.plates[0], l.prob.each);
  assert.equal(S.shareMove(l, 'basket', 0), false, 'plate 0 is locked');
  assert.equal(S.shareMove(l, 0, 1), false, 'cannot move off locked plate 0');
  assert.equal(S.shareMove(l, 'basket', 1), true);
  assert.equal(l.plates[1], 1);
  S.shareResetPlates(l);
  assert.equal(l.plates[0], l.prob.each);
  assert.ok(l.plates.slice(1).every(n => n === 0));
});

test('mistake hints target each specific misconception', () => {
  const q12 = { parts: 4, each: 3, total: 12 };
  const q8 = { parts: 4, each: 2, total: 8 };
  const t15 = { parts: 3, each: 5, total: 15 };

  // Forward share step
  assert.equal(S.shareMoveMistake(q12, 8, [4, 0, 0, 0]), 'share-err-take-away');
  assert.equal(S.shareMoveMistake(q12, 5, [3, 2, 1, 1]), 'share-err-leftover');
  assert.equal(S.shareMoveMistake(q12, 0, [4, 4, 2, 2]), 'share-err-unequal');

  // Forward count step (a quarter of 12 != 12 - 4 = 8!)
  assert.equal(S.shareCountMistake(q12, 8, false), 'share-err-sub-parts');
  assert.equal(S.shareCountMistake(q12, 4, false), 'share-err-num-plates');
  assert.equal(S.shareCountMistake(q12, 12, false), 'share-err-counted-all');
  assert.equal(S.shareCountMistake(q12, 2, false), 'share-err-close');
  assert.equal(S.shareCountMistake(t15, 9, false), 'share-err-count');
  assert.equal(S.shareCountMistake(t15, 9, true), 'share-alone-fwd-hint');
  assert.equal(S.shareCountMistake(q8, 4, true), 'share-err-sub-parts');

  // Reverse fill step
  assert.equal(S.shareFillMistake([3, 3, 0, 0]), 'share-rev-empty');
  assert.equal(S.shareFillMistake([3, 3, 2, 4]), 'share-rev-unequal');

  // Reverse whole step (3 + 4 = 7 trap!)
  assert.equal(S.shareWholeMistake(q12, 7, false), 'share-err-add-parts');
  assert.equal(S.shareWholeMistake(q12, 3, false), 'share-err-one-plate');
  assert.equal(S.shareWholeMistake(q12, 11, false), 'share-err-close');
  assert.equal(S.shareWholeMistake(q12, 20, false), 'share-err-whole');
  assert.equal(S.shareWholeMistake(q12, 2, true), 'share-alone-rev-small');
  assert.equal(S.shareWholeMistake(q12, 20, true), 'share-alone-rev-hint');
});

test('SHARE_LINES use Australian English and no random problem numbers outside watch', () => {
  const us = /\b(color|favorite|center|math|gray|mom|candy|cookie|cookies)\b/i;
  const nums = /\d|\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b/i;
  for (const [id, text] of Object.entries(S.SHARE_LINES)) {
    assert.doesNotMatch(text, us, id);
    if (!id.startsWith('share-watch-')) assert.doesNotMatch(text, nums, id);
  }
});

function runShareLesson(mode, rng) {
  const l = S.newShareLesson();
  for (let i = 0; i < 6; i++) {
    assert.equal(l.say, 'share-watch-' + i);
    S.shareNext(l, rng);
  }
  const seen = [];
  while (l.part !== 'end') {
    const p = l.prob;
    seen.push(`${l.part}-${p.dir}`);
    if (l.part === 'together') {
      if (p.dir === 'forward') {
        if (mode === 'twice' || mode === 'told') {
          for (let k = 0; k < p.parts; k++) S.shareMove(l, 'tray', 0);
          S.shareCheck(l); assert.equal(l.say, 'share-err-take-away');
          S.shareCheck(l); assert.equal(l.say, 'share-help-share');
        }
        if (mode === 'told') {
          S.shareCheck(l); assert.equal(l.say, 'share-told-share');
          assert.equal(l.tray, 0); assert.deepEqual(l.plates, Array(p.parts).fill(p.each));
          S.shareNext(l, rng);
        } else {
          S.shareResetPlates(l);
          for (let k = 0; k < p.total; k++) S.shareMove(l, 'tray', k % p.parts);
          S.shareCheck(l); assert.equal(l.step, 1);
        }
        if (mode === 'twice' || mode === 'told') {
          S.shareCheck(l, p.total - p.parts); assert.equal(l.say, 'share-err-sub-parts');
          S.shareCheck(l, p.total); assert.equal(l.say, 'share-help-count');
        }
        if (mode === 'told') {
          S.shareCheck(l, p.total); assert.equal(l.say, 'share-told-count');
        } else {
          S.shareCheck(l, p.each); assert.equal(l.say, 'share-right');
        }
      } else {
        if (mode === 'twice' || mode === 'told') {
          S.shareCheck(l); assert.equal(l.say, 'share-rev-empty');
          S.shareCheck(l); assert.equal(l.say, 'share-rev-help-fill');
        }
        if (mode === 'told') {
          S.shareCheck(l); assert.equal(l.say, 'share-rev-told-fill');
          assert.deepEqual(l.plates, Array(p.parts).fill(p.each));
          S.shareNext(l, rng);
        } else {
          for (let i = 1; i < p.parts; i++) for (let k = 0; k < p.each; k++) S.shareMove(l, 'basket', i);
          S.shareCheck(l); assert.equal(l.step, 1);
        }
        if (mode === 'twice' || mode === 'told') {
          S.shareCheck(l, p.each + p.parts); assert.equal(l.say, 'share-err-add-parts');
          S.shareCheck(l, p.each); assert.equal(l.say, 'share-help-whole');
        }
        if (mode === 'told') {
          S.shareCheck(l, p.each); assert.equal(l.say, 'share-told-whole');
        } else {
          S.shareCheck(l, p.total); assert.equal(l.say, 'share-right');
        }
      }
      S.shareNext(l, rng);
    } else {
      const want = p.dir === 'forward' ? p.each : p.total;
      const wrong = p.dir === 'forward' ? p.total - p.parts : p.each + p.parts;
      if (mode === 'twice' || mode === 'told') {
        S.shareCheck(l, wrong); assert.equal(l.say, p.dir === 'forward' ? 'share-err-sub-parts' : 'share-err-add-parts');
        S.shareCheck(l, wrong); assert.equal(l.say, p.dir === 'forward' ? 'share-alone-fwd-help' : 'share-alone-rev-help');
      }
      if (mode === 'told') {
        S.shareCheck(l, wrong); assert.equal(l.say, p.dir === 'forward' ? 'share-alone-fwd-told' : 'share-alone-rev-told');
      } else {
        S.shareCheck(l, want); assert.equal(l.say, 'share-right');
      }
      S.shareNext(l, rng);
    }
    assert.ok(S.SHARE_LINES[l.say], l.say);
  }
  assert.equal(new Set(l.used).size, 7, 'watch 4-3 + 6 distinct session problems');
  return { seen, end: l.say };
}

test('full walkthroughs: all right, wrong twice every step, and told every step', () => {
  const expected = [
    'together-forward', 'together-forward', 'together-reverse',
    'alone-forward', 'alone-forward', 'alone-reverse',
  ];
  assert.deepEqual(runShareLesson('right', seeded(1)), { seen: expected, end: 'share-end' });
  assert.deepEqual(runShareLesson('twice', seeded(2)), { seen: expected, end: 'share-end' });
  assert.deepEqual(runShareLesson('told', seeded(3)), { seen: expected, end: 'share-end-soon' });
  for (let s = 10; s < 110; s++) assert.equal(runShareLesson('right', seeded(s)).end, 'share-end');
});

test('page loads lesson-share.js and keeps everything local in memory', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const html = read('index.html');
  assert.ok(html.indexOf('lesson-common.js') < html.indexOf('lesson-share.js') && html.indexOf('lesson-share.js') < html.indexOf('parent.js'));
  assert.ok(!/localStorage|fetch\(|XMLHttpRequest|https?:/.test(read('lesson-share.js')));
});
