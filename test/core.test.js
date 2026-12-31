const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const { SKILLS, THINK } = require('../questions.js');
const { WORD_GROUPS, WORDS, SENTENCES } = require('../words.js');
const { MADE, LANGUAGE_TOPICS, CHALLENGES, topicOf } = require('../topics.js');
const { live, seeded } = require('../tools/pretend-child.js');

const calc = (a, op, b) => op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b;

// Independent rule per skill, checked on the numbers shown on screen.
const two = n => n >= 10 && n <= 99;
const RULES = {
  within10: (a, op, b, r) => a >= 1 && b >= 1 && a <= 10 && r >= 1 && r <= 10 && '+−'.includes(op),
  add20: (a, op, b, r) => op === '+' && a <= 9 && b <= 9 && r > 10 && r <= 20,
  sub20: (a, op, b, r) => op === '−' && a > 10 && a <= 20 && b >= 2 && b <= 9 && r > 0,
  add2d1d: (a, op, b, r) => op === '+' && two(a) && b >= 2 && b <= 9 && r <= 99,
  add2d2d: (a, op, b, r) => op === '+' && two(a) && two(b) && a % 10 + b % 10 < 10 && r <= 99,
  add2d2dCarry: (a, op, b, r) => op === '+' && two(a) && two(b) && a % 10 + b % 10 >= 10 && r <= 99,
  sub2d2d: (a, op, b, r) => op === '−' && two(a) && two(b) && a % 10 >= b % 10 && r > 0,
  sub2d2dBorrow: (a, op, b, r) => op === '−' && two(a) && two(b) && a % 10 < b % 10 && r > 0,
  add3: (a, op, b, r) => op === '+' && a > 100 && b > 100 && r <= 999 && (a % 10 + b % 10 >= 10 || a % 100 + b % 100 >= 100),
  sub3: (a, op, b, r) => op === '−' && a <= 999 && b > 100 && r > 0 && (a % 10 < b % 10 || a % 100 < b % 100),
  twos: (a, op, b, r) => op === '×' && (a === 2 || b === 2) && r <= 20,
  times5and10: (a, op, b, r) => op === '×' && [a, b].some(x => x === 5 || x === 10) && a <= 10 && b <= 10,
  times3and4: (a, op, b, r) => op === '×' && [a, b].some(x => x === 3 || x === 4) && a <= 10 && b <= 10,
  divide: (a, op, b, r) => op === '÷' && [2, 3, 4, 5, 10].includes(b) && r >= 2 && r <= 10,
  times6to9: (a, op, b, r) => op === '×' && [a, b].some(x => x >= 6) && a >= 3 && a <= 9 && b >= 3 && b <= 9,
  times2d1d: (a, op, b, r) => op === '×' && two(a) && a % 10 > 0 && b >= 3 && b <= 9 && r <= 999,
};
// Every sum written in a hint or a step must be true. Handles "1 + 2 + 3 = 6".
const checkSums = text => {
  for (const [, left, right] of text.matchAll(/((?:\d+ [+−×÷] )+\d+) = (\d+)/g)) {
    const [first, ...rest] = left.split(' ');
    let value = +first;
    for (let i = 0; i < rest.length; i += 2) value = calc(value, rest[i], +rest[i + 1]);
    assert.equal(value, +right, text);
  }
};

for (const skill of SKILLS) {
  test(`questions: ${skill.id}, 20000 checked`, () => {
    const rng = seeded(7), kinds = new Set();
    for (let i = 0; i < 20000; i++) {
      const q = skill.make(rng);
      assert.equal(q.text.split('?').length, 2, q.text);
      assert.ok(Number.isInteger(q.answer) && q.answer > 0 && q.answer <= 999, q.text);
      const shown = q.text.replace('?', q.answer);
      let m;
      if (skill.id === 'place3') {
        const [n, sum] = shown.split(' = ');
        assert.ok(+n > 100 && +n <= 999);
        const parts = sum.split(' + ').map(Number);
        assert.equal(parts.reduce((x, y) => x + y), +n, shown);
        for (const p of parts) assert.match(String(p), /^[1-9]0*$/);
        assert.equal(new Set(parts.map(p => String(p).length)).size, parts.length);
        assert.ok(q.hint.endsWith(`It means ${q.answer}.`));
        kinds.add(String(q.answer).length);
      } else if ((m = shown.match(/^(half|one third|one quarter) of (\d+) = (\d+)$/))) {
        const by = { half: 2, 'one third': 3, 'one quarter': 4 }[m[1]];
        assert.ok(skill.id === 'fractions' || (skill.id === 'twos' && by === 2 && +m[2] <= 20), shown);
        assert.equal(+m[2], by * m[3], shown);
        kinds.add(m[1]);
      } else {
        m = shown.match(/^(\d+) ([+−×÷]) (\d+) = (\d+)$/);
        assert.ok(m, shown);
        const [a, op, b, r] = [+m[1], m[2], +m[3], +m[4]];
        assert.equal(calc(a, op, b), r, shown);
        assert.ok(RULES[skill.id](a, op, b, r), shown);
        kinds.add(op);
      }
      checkSums(q.hint);
      assert.match(q.hint, new RegExp(`\\b${q.answer}\\b`));
      if (/Count/.test(q.hint)) assert.ok(q.hint.endsWith(` ${q.answer}.`), q.hint);
    }
    assert.equal(kinds.size, { within10: 2, twos: 2, place3: 3, fractions: 3 }[skill.id] || 1);
  });
}

// Reads the numbers back out of the story and finds the answer another way: by acting it out or trying every number.
const search = f => { const hits = Array.from({ length: 1000 }, (_, i) => i).filter(f); assert.equal(hits.length, 1); return hits[0]; };
const clock = s => { const [h, m] = s.split(':').map(Number); assert.ok(h >= 1 && h <= 12 && m < 60); return h * 60 + m; };
const SOLVE = {
  gainLose: [/has (\d+) .* gets (\d+) more, then gives (\d+) /, (a, b, c) => { let n = a; for (let i = 0; i < b; i++) n++; for (let i = 0; i < c; i++) n--; return n; }],
  moreThan: [/has (\d+) .* has (\d+) more/, (a, more) => search(t => t - a === a + more)],
  groupsPlus: [/are (\d+) \w+ with (\d+) .* are (\d+) more/, (n, each, extra) => { let t = extra; while (n--) t += each; return t; }],
  shareRest: [/has (\d+) .* eats (\d+), .* between (\d+) friends/, (all, eaten, f) => search(x => x * f + eaten === all)],
  change: [/notebook costs \$(\d+)\. A pen costs \$(\d+)\. \w+ buys (\d+) .* \$(\d+) note/, (a, b, n, note) => {
    assert.ok([10, 20, 50, 100].includes(note)); let left = note - b; while (n--) left -= a; return left; }],
  pattern: [/pattern: (\d+), (\d+), (\d+), (\d+), … .* the (\d)th/, (a, b, c, d, at) => {
    assert.ok(b - a === c - b && c - b === d - c); let n = d; for (let i = 4; i < at; i++) n += d - c; return n; }],
  enoughSeats: [/^(\d+) children .* holds (\d+)/, (n, cap) => { assert.ok(n % cap); let boats = 0; for (let left = n; left > 0; left -= cap) boats++; return boats; }],
  backwards: [/multiply it by (\d+), then I add (\d+)\. I get (\d+)/, (by, add, end) => search(x => x * by + add === end)],
  timesAsMany: [/has (\d+) times .* have (\d+) /, (by, total) => by * search(x => x + x * by === total)],
  sumAndGap: [/have (\d+) .* has (\d+) more/, (total, gap) => search(x => x + x + gap === total)],
  busStop: [/There are (\d+) people on the number (\d+) bus\..* (\d+) people get off and (\d+) people get on/, (a, line, off, on) => { assert.ok(Number(line) > 0); const seats = Array(a).fill(1); seats.splice(0, off); while (on--) seats.push(1); return seats.length; }],
  eggsUsed: [/^(\d+) hens lay (\d+) eggs each\. Dad uses (\d+)/, (n, each, used) => search(x => x + used === Array(n).fill(each).reduce((a, b) => a + b))],
  readBook: [/has (\d+) pages\. \w+ reads (\d+) pages every day for (\d+) days/, (all, each, days) => { while (days--) all -= each; return all; }],
  chain: [/has (\d+) .* has (\d+) more than .* has (\d+) fewer/, (n, more, less) => search(x => x + less - more === n)],
  threeDays: [/swims (\d+) laps in three days\. \w+ swims (\d+) laps on Monday and (\d+) on Tuesday/, (all, a, b) => search(x => a + b + x === all)],
  lineBetween: [/is number (\d+) in the line\. \w+ is number (\d+)/, (i, j) => { let n = 0; for (let k = i + 1; k < j; k++) n++; return n; }],
  emptyChairs: [/are (\d+) rows of (\d+) chairs .*\. (\d+) people sit/, (rows, each, sat) => { let free = 0; for (let r = 0; r < rows; r++) for (let c = 0; c < each; c++) if (sat-- <= 0) free++; return free; }],
  halfThen: [/has (\d+) grapes\. .* gives (\d+) grapes/, (all, give) => search(x => x + give + x + give === all)],
  comparePay: [/buys (\d+) pies for \$(\d+) each\. \w+ buys (\d+) pizzas for \$(\d+) each/, (n, p, m, q) => search(x => n * p + x === m * q)],
  lineBoth: [/are (\d+) children in front of \w+ and (\d+) children behind/, (front, back) => [...Array(front).fill('f'), 'me', ...Array(back).fill('b')].length],
  beforeGift: [/gives (\d+) \w+ to .* gives \w+ (\d+) more\. Now \w+ has (\d+)/, (gave, got, now) => search(x => x >= gave && x - gave + got === now)],
  moneyBefore: [/buys (\d+) .* for \$(\d+) each\. .* has \$(\d+) left/, (n, cost, left) => search(x => x - n * cost === left)],
  giveSame: [/has (\d+) \w+ and \w+ has (\d+)\./, (high, low) => search(x => high - x === low + x)],
  saveUp: [/costs \$(\d+)\. \w+ has \$(\d+) and saves \$(\d+)/, (cost, has, each) => { let w = 0; for (; has < cost; w++) has += each; return w; }],
  repack: [/are (\d+) big boxes with (\d+) .* bags, (\d+) in each bag/, (n, each, other) => { assert.equal(n * each % other, 0); return search(x => x * other === n * each); }],
  packsSpare: [/needs (\d+) balloons .* packs of (\d+)/, (need, size) => { let have = 0; while (have < need) have += size; assert.ok(have > need); return have - need; }],
  recipe: [/^(\d+) eggs make (\d+) pancakes\. .* takes (\d+) minutes\. .* make (\d+) pancakes/, (eggs, made, minutes, want) => search(x => x * made === eggs * want)],
  halfBack: [/gives (\d+) to .* are (\d+) crackers left/, (give, left) => search(x => x % 2 === 0 && x / 2 - give === left)],
  restOfThree: [/pick (\d+) lemons altogether\. \w+ picks (\d+)\. \w+ picks double/, (all, n) => search(x => n + n + n + x === all)],
  snail: [/goes up (\d+) cm\. .* slides down (\d+) cm\. .* after (\d+) days/, (up, down, days) => { let h = 0; while (days--) { h += up; h -= down; } return h; }],
  cuts: [/into (\d+) pieces\. Every cut takes (\d+) minutes/, (pieces, each) => { let have = 1, t = 0; while (have < pieces) { have++; t += each; } return t; }],
  busesCome: [/every (\d+) minutes\. The first \w+ comes at (\d+):00 and the last one at (\d+):00/, (every, from, to) => { let n = 0; for (let t = from * 60; t <= to * 60; t += every) n++; return n; }],
  growTotal: [/^On day (\d), \w+ does (\d+) .* does (\d+) more .* first (\d+) days/, (one, first, more, days) => { let all = 0; for (let d = 0; d < days; d++) all += first + d * more; return all; }],
  ageLater: [/is (\d+) years old and has (\d+) pet mice\. \w+ is (\d+) years older .* in (\d+) years/, (now, mice, older, later) => search(x => x - later - older === now)],
  fencePieces: [/side is (\d+) metres long\. .* pieces that are (\d+) metres/, (side, piece) => { assert.equal(4 * side % piece, 0); return search(x => x * piece === side + side + side + side); }],
  basket: [/^A box with (\d+) .* weighs (\d+) kg\. The empty box weighs (\d+) kg/, (n, all, empty) => search(x => x * n + empty === all)],
  legs: [/are (\d+) animals and (\d+) legs/, (n, legs) => search(s => s < n && s > 0 && s * 4 + (n - s) * 2 === legs)],
};
for (const type of THINK) {
  test(`thinking: ${type.id}, 20000 checked`, () => {
    const rng = seeded(11), texts = new Set();
    for (let i = 0; i < 20000; i++) {
      const q = type.make(rng);
      texts.add(q.text);
      let expected;
      if (type.id === 'time') { const [from, to] = q.text.match(/\d+:\d\d/g).map(clock); expected = to - from; assert.ok(expected <= 125); }
      else { const [pattern, solve] = SOLVE[type.id], m = q.text.match(pattern); assert.ok(m, q.text); expected = solve(...m.slice(1).map(Number)); }
      assert.equal(q.answer, expected, q.text);
      assert.ok(Number.isInteger(q.answer) && q.answer > 0 && q.answer <= 999, q.text);
      assert.doesNotMatch(q.text + q.steps.join(' '), /\d\.\d|[-−]\d|undefined|NaN|\b[01] (stickers|marbles|cards|shells|books|stamps|friends|notebooks)/);
      const people = [...new Set(q.text.match(/\b(Mum|Dad|Grandma|Grandpa|Ben|Tom|Sam|Max|Emma|Jack|Grace|Ruby)\b/g) || [])];
      if (['chain', 'restOfThree'].includes(type.id)) assert.equal(people.length, 3, q.text);
      if (['moreThan', 'timesAsMany', 'sumAndGap'].includes(type.id)) assert.equal(people.length, 2, q.text);
      if (THINK.indexOf(type) > 11) { // a mistake that is known gets its own words, and they never give the answer away
        assert.ok(q.traps.length >= 1 && q.traps.every(([n, why]) => n !== q.answer && why), q.text);
        for (const [, why] of q.traps) assert.ok(new RegExp(`\\b${q.answer}\\b`).test(q.text) || !new RegExp(`\\b${q.answer}\\b`).test(why), `${q.answer} is in: ${why}`);
      }
      assert.ok(q.steps.length >= 2);
      q.steps.forEach(checkSums);
      assert.match(q.steps.at(-1), new RegExp(`\\b${q.answer}\\.$|= ${q.answer}\\.$`));
    }
    assert.ok(texts.size > 50, `${texts.size} different`);
  });
}

test('words: the first 100, and every word used in its own sentence', () => {
  assert.equal(WORD_GROUPS.flatMap(g => g[1]).length, 100);
  for (const [word, sentence] of Object.entries(WORDS)) assert.match(sentence, new RegExp(`\\b${word}\\b`, 'i'));
});

test('sentences: 120, 40 of each level, and each level has its own punctuation', () => {
  assert.deepEqual([1, 2, 3].map(l => SENTENCES.filter(s => s.level === l).length), [40, 40, 40]);
  assert.equal(new Set(SENTENCES.map(s => s.text)).size, 120);
  for (const { level, text } of SENTENCES) {
    assert.match(text, /^“?[A-Z].*[.?!]”?$/);
    if (level === 1) assert.match(text, /^[A-Z][a-z ]*(I [a-z ]+)?\.$/);
    if (level === 2) { assert.match(text.slice(1), /[A-Z]|,|\?/); assert.doesNotMatch(text, /[’“]/); }
    if (level === 3) assert.match(text, /[’“]/);
    assert.equal(text.split('“').length, text.split('”').length);
    assert.doesNotMatch(text, /['"]/);
    // Names in dictation must have only one likely spelling.
    const people = [...text.matchAll(/(?<=[a-z,] )[A-Z][a-z]+|(?<!“)\b[A-Z][a-z]+(?= (?:and|lives|packed|said|asked)\b)/g)].map(m => m[0]);
    for (const name of people) assert.match(name, /^(Mum|Dad|Grandma|Grandpa|Ben|Tom|Sam|Max|Emma|Jack|Ruby|Grace|Sydney|Paris|Japan|Perth|Darwin|Hobart|Bondi|Beach|Green|River|Monday|Tuesday|Friday|Saturday|Sunday|June|July|August|October)$/, text);
  }
});

test('dates: month end, leap day, year end, daylight saving', () => {
  assert.equal(C.addDays('2027-01-30', 3), '2027-02-02');
  assert.equal(C.addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(C.addDays('2026-12-26', 14), '2027-01-09');
  assert.equal(C.addDays('2027-04-03', 3), '2027-04-06');
  assert.equal(C.addDays('2027-10-02', 3), '2027-10-05');
  assert.equal(C.dateStr(new Date(2027, 0, 5, 0, 5)), '2027-01-05');
});

// ---------- Practising ----------
// The check-up and whole weeks of practice are in practice.test.js.
const START = '2027-02-01'; // a Monday
// One language day (it has every kind of question but reading). A text and a story were done today, so there is no quiet part at the end.
const run = (state, day, isRight, rng, stopAfter) => {
  if (state.log.findLast(e => e.done && e.day)?.day !== 'reading') state.log.push({ date: START, seconds: 1, done: true, kind: 'practice', day: 'reading' });
  C.writingEntry(state, day).done = true; state.spell.heard.a = { date: day, right: 1, of: 1 };
  return live(state, day, isRight, rng, stopAfter);
};
const some = seed => { const s = C.newState(), rng = seeded(seed); for (let d = 0; d < 21; d++) live(s, C.addDays(START, d), () => rng() < 0.8, rng); return s; };

// All pictures and English questions known and no challenge question ready, so nothing takes time from the sums
const calm = () => { const s = C.newState(); s.placement.done = true; s.reason = { date: C.addDays(START, 300), ids: [] }; /* no question about why, which takes the place of two sums */ for (const id of [...MADE, ...LANGUAGE_TOPICS]) s.topics[id] = { stage: 3, due: C.addDays(START, 300), level: 1, run: 0 }; s.challenge.kinds = Object.fromEntries(CHALLENGES.map(k => [k.id, { date: C.addDays(START, 300), how: 'alone' }])); return s; };

// ---------- Review rules ----------
const known = (n, stage, due) => Object.fromEntries(C.SKILL_IDS.slice(0, n).map(id => [id, { stage, due }]));
const picked = (records, day = START) => C.pick(C.SKILL_IDS, records, { fresh: C.SKILL_IDS.filter(id => !records[id]).slice(0, 1), size: 3 }, day).map(p => C.SKILL_IDS.indexOf(p.id));
test('choosing: wrong first, new only when there is room, then checks, then the hardest known', () => {
  const later = C.addDays(START, 9), ago = n => C.addDays(START, -n), id = C.SKILL_IDS;
  assert.deepEqual(picked(known(6, 3, later)), [6, 5, 4]); // nothing due: new + hardest known
  assert.deepEqual(picked(known(6, 3, START)), [6, 5, 4]); // all due the same day: hardest first
  assert.deepEqual(picked({ ...known(6, 3, START), [id[0]]: { stage: 3, due: ago(2) } }), [6, 0, 5]); // longest overdue check
  assert.deepEqual(picked({ ...known(6, 3, START), [id[2]]: { stage: 0, due: ago(1) } }), [2, 6, 5]);
  assert.deepEqual(picked({ ...known(6, 3, START), [id[2]]: { stage: 0, due: ago(1) }, [id[1]]: { stage: 0, due: ago(1) } }), [2, 1, 5]); // 2 wrong: no new
  assert.deepEqual(picked({ ...known(6, 3, START), [id[2]]: { stage: 1, due: ago(1) }, [id[1]]: { stage: 2, due: ago(3) } }), [1, 2, 6]); // learning and due
  assert.deepEqual(picked({ ...known(6, 1, START), [id[0]]: { stage: 0, due: START }, [id[3]]: { stage: 1, due: ago(4) } }), [0, 3, 5]); // more than fit
  assert.deepEqual(picked(known(18, 3, later)), [17, 16, 15]); // nothing left to learn
});

test('right answers go 3, 7, 14, 30, 60, 90, 90 days after a mistake. A sum that was never wrong: 1, 14, 30', () => {
  for (const gaps of [[3, 7, 14, 30, 60, 90, 90], [1, 14, 30]]) {
    const s = calm();
    if (gaps[0] === 3) s.log.push({ date: C.addDays(START, -9), seconds: 1, done: true, kind: 'practice', wrong: [topicOf({ kind: 'math', id: 'sub20' })] });
    Object.assign(s.placement, { notYet: ['sub20'], groupsNotYet: [0] });
    let day = START;
    for (const gap of gaps) {
      s.math = { ...known(C.SKILL_IDS.length, 3, C.addDays(START, 900)), sub20: s.math.sub20 }; if (!s.math.sub20) delete s.math.sub20; // on its own, so nothing new competes for the place
      s.words = { ...Object.fromEntries(C.WORD_IDS.map(id => [id, { stage: 3, due: C.addDays(START, 900) }])), cake: s.words.cake }; if (!s.words.cake) delete s.words.cake;
      run(s, day, () => true, seeded(1));
      assert.equal(s.math.sub20.due, C.addDays(day, gap));
      if (gaps[0] === 3) assert.equal(s.words.cake.due, C.addDays(day, gap)); // words always go this way
      day = s.math.sub20.due;
    }
  }
});

// Round five: one slip in what was right on two days comes back the next day, for every child, and only wrong again it begins anew
test('one wrong of two: again the next day. Wrong then too: back to the start, then 3 days again', () => {
  for (const wrongAt of [1, 2]) {
    const s = calm();
    s.math = { ...known(C.SKILL_IDS.length, 3, C.addDays(START, 300)), sub20: { stage: 2, due: START } }; // nothing new competes for the place
    let n = 0;
    const slip = i => i.kind !== 'math' || ++n !== wrongAt, next = C.addDays(START, 2);
    run(s, START, slip, seeded(1));
    assert.deepEqual(s.math.sub20, { stage: 1, due: C.addDays(START, 1) });
    n = 0;
    run(s, next, slip, seeded(1));
    assert.deepEqual(s.math.sub20, { stage: 0, due: next });
    s.log.forEach(e => delete e.wrong); // or it rests now
    run(s, C.addDays(START, 4), () => true, seeded(1));
    assert.deepEqual(s.math.sub20, { stage: 1, due: C.addDays(START, 7) });
  }
});

test('fill questions: right changes nothing, wrong goes back to the start', () => {
  const s = calm();
  s.log = [1, 2, 3].map(n => ({ date: C.addDays(START, n - 60), seconds: 1, done: true, kind: 'practice', day: 'language' })); // the fourth language day has no short read, so the sums have their time
  s.math = known(C.SKILL_IDS.length, 3, C.addDays(START, 14));
  for (const [, list] of WORD_GROUPS) for (const [w] of list) s.words[w] = { stage: 3, due: C.addDays(START, 14) };
  // 2027-02-04 is the third day, with no quick sums: the sums that are known fill the time (quick sums take their place on the other days)
  const day2 = C.addDays(START, 3), good = structuredClone(s), bad = structuredClone(s);
  const fills = run(good, day2, () => true, seeded(2)).items.filter(i => i.fill && ['math', 'word'].includes(i.kind));
  assert.deepEqual([...new Set(fills.map(i => i.kind))], ['math', 'word']);
  const asked = run(bad, day2, () => false, seeded(2)).items; // round five: what is wrong twice makes the rest of it go
  for (const f of fills) {
    const k = f.kind === 'math' ? 'math' : 'words';
    assert.deepEqual(good[k][f.id], s[k][f.id]);
    if (asked.some(i => i.kind === f.kind && i.id === f.id)) assert.equal(bad[k][f.id].stage, 0);
  }
});

test('time up after one of two: right changes nothing, wrong goes back; the rest is untouched', () => {
  for (const ok of [true, false]) {
    const s = calm();
    s.math = known(3, 2, START);
    s.words.cake = { stage: 1, due: START };
    const before = structuredClone(s), [first] = C.pick(C.SKILL_IDS, s.math, { size: 1 }, START);
    // The same answers, so an extra question before the sums does not move the point where time runs out.
    const { items } = run(structuredClone(s), START, () => ok, seeded(1)), sum = items.findIndex(i => i.kind === 'math' && !i.again), at = sum + items.slice(0, sum).filter(i => i.kind === 'short').length; // a short read has two questions
    run(s, START, () => ok, seeded(1), at + 1);
    assert.equal(s.session, null);
    assert.deepEqual(s.math[first.id], ok ? before.math[first.id] : { stage: 1, due: C.addDays(START, 1) });
    delete s.math[first.id]; delete before.math[first.id];
    assert.deepEqual([s.math, s.words, s.dict], [before.math, before.words, before.dict]);
  }
});

test('time up at random points: it always carries on', () => {
  for (let seed = 0; seed < 200; seed++) {
    const rng = seeded(seed), s = C.newState();
    for (let d = 0; d < 21; d++) live(s, C.addDays(START, d), () => rng() < 0.7, rng, 1 + Math.floor(rng() * 20));
  }
});

test('thinking: a new kind each time, wrong comes again, wrong on 2 days waits a week, and 3 wrong in a row asks for help', () => {
  const s = C.newState(), texts = [];
  s.placement.done = true;
  s.math = known(18, 3, C.addDays(START, 300)); // everything needed first is there,
  s.topics.mt_VAWV_l7J0D = { stage: 3, due: C.addDays(START, 300), level: 1, run: 0 }; // one-step word problems too
  s.challenge.kinds = Object.fromEntries(CHALLENGES.map(k => [k.id, { date: C.addDays(START, 300), how: 'alone' }])); // no challenge question is ready, so there is a thinking question every day
  let day = START;
  const go = ok => { const q = run(s, day, i => i.kind !== 'think' || (ok.call ? ok(i) : ok), seeded(texts.length)).items.find(i => i.kind === 'think'); texts.push(q.text); day = C.addDays(day, 1); return q.id; };
  assert.equal(go(true), 'gainLose');
  assert.deepEqual([go(false), go(false)], ['moreThan', 'moreThan']);
  assert.notEqual(texts[1], texts[2]);
  assert.deepEqual(s.think.help, []);
  // Round five: not a third day in a row. It comes when something easier was right, or after a week
  const later = [];
  while (later.at(-1) !== 'moreThan') { later.push(go(i => i.id !== 'moreThan')); assert.ok(later.length < 12, later.join()); }
  assert.ok(later.length > 1);
  assert.deepEqual(s.think.help, ['moreThan']);
  s.think.help = [];
  assert.deepEqual(s.think.help, []);
  const all = new Set(later);
  for (let i = 0; i < 160; i++) all.add(go(true));
  assert.equal(all.size, THINK.length);
});

test('thinking: starts at type 8 when everything was right at the start, and still gets to the first ones', () => {
  const s = C.newState(), seen = [];
  for (const d of [0, 1]) live(s, C.addDays(START, d), () => true, seeded(1));
  for (let i = 2; i < 300; i++) seen.push(...run(s, C.addDays(START, i), () => true, seeded(i)).items.filter(i => i.kind === 'think' && !i.example).map(i => i.id)); // every other day
  assert.equal(seen[0], 'enoughSeats');
  assert.equal(new Set(seen).size, THINK.length);
});

test('sentences: 3 in a row right moves up, wrong ones return, skipped ones come later', () => {
  const s = C.newState();
  s.placement.done = true;
  const go = ok => run(s, C.addDays(START, s.log.filter(e => e.day).length), i => i.kind !== 'dict' || ok, seeded(1)).items.find(i => i.kind === 'dict')?.id ?? go(ok); // now and then there is no time for one
  assert.deepEqual([go(true), go(true), go(false), go(true)], ['a1', 'a2', 'a3', 'a3']);
  assert.equal(s.dict.level, 1); // a second try does not count
  const seen = ['a1', 'a2', 'a3', go(true), go(true), go(true)];
  assert.deepEqual([seen.slice(3), s.dict.level], [['a4', 'a5', 'a6'], 2]);
  while (seen.length < 120) seen.push(go(true));
  assert.equal(new Set(seen).size, 120);
  assert.equal(go(true), 'a1'); // longest ago
});

// ---------- Backup ----------
test('bad backups are refused', () => {
  const good = C.exportBackup(some(1));
  C.importBackup(good);
  const edit = f => { const o = JSON.parse(good); f(o); return JSON.stringify(o); };
  for (const bad of ['', 'hello', 'null', '[]', '{}', '1', good.slice(0, -5),
    edit(o => { o.v = 1; }), edit(o => { delete o.words; }), edit(o => { o.math = []; }), edit(o => { o.log = {}; }),
    edit(o => { o.math.within10.stage = 9; }), edit(o => { o.math.within10.due = '2027-02-31'; }), edit(o => { o.math.within10 = null; }),
    edit(o => { o.math.toString = { stage: 1, due: START }; }), edit(o => { o.words['<b>'] = { stage: 1, due: START }; }),
    edit(o => { o.log[0].seconds = '5'; }), edit(o => { o.log[0].date = '<img>'; }), edit(o => { delete o.log[0].done; }), edit(o => { o.log[0].kind = 'x'; }),
    edit(o => { delete o.placement; }), edit(o => { o.placement.notYet = ['x']; }), edit(o => { o.placement.groupsNotYet = [20]; }),
    edit(o => { o.think.at = THINK.length; }), edit(o => { o.think.help = ['x']; }), edit(o => { o.dict.level = 4; }), edit(o => { o.dict.records.z9 = { ok: true, date: START }; }),
    edit(o => { o.log.find(e => e.think).think.id = 'x'; }), edit(o => { o.log.find(e => e.dict).dict.marks = [true]; }),
  ]) assert.throws(() => C.importBackup(bad), undefined, bad.slice(0, 80));
});
