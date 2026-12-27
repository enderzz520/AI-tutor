const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const { SKILLS, THINK } = require('../questions.js');
const { WORD_GROUPS, WORDS, SENTENCES } = require('../words.js');

// Repeatable random numbers (mulberry32).
const seeded = s => () => {
  s = s + 0x6D2B79F5 | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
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
      const people = [...new Set(q.text.match(/\b(Ben|Tom|Sam|Max|Emma|Jack|Grace|Ruby)\b/g) || [])];
      if (['moreThan', 'timesAsMany', 'sumAndGap'].includes(type.id)) assert.equal(people.length, 2, q.text);
      assert.ok(q.steps.length >= 2);
      q.steps.forEach(checkSums);
      assert.match(q.steps.at(-1), new RegExp(`\\b${q.answer}\\.$|= ${q.answer}\\.$`));
    }
    assert.ok(texts.size > 50, `${texts.size} different`);
  });
}

test('words: 100 unique words, each used in its own sentence', () => {
  assert.equal(WORD_GROUPS.flatMap(g => g[1]).length, 100);
  assert.equal(C.WORD_IDS.length, 100);
  for (const [word, sentence] of Object.entries(WORDS)) assert.match(sentence, new RegExp(`\\b${word}\\b`, 'i'));
});

test('sentences: 40, and each level has its own punctuation', () => {
  assert.equal(SENTENCES.length, 40);
  assert.equal(new Set(SENTENCES.map(s => s.text)).size, 40);
  for (const { level, text } of SENTENCES) {
    assert.match(text, /^“?[A-Z].*[.?!]”?$/);
    if (level === 1) assert.match(text, /^[A-Z][a-z ]*(I [a-z ]+)?\.$/);
    if (level === 2) { assert.match(text.slice(1), /[A-Z]|,|\?/); assert.doesNotMatch(text, /[’“]/); }
    if (level === 3) assert.match(text, /[’“]/);
    assert.equal(text.split('“').length, text.split('”').length);
    assert.doesNotMatch(text, /['"]/);
    // Names in dictation must have only one likely spelling.
    const people = [...text.matchAll(/(?<=[a-z,] )[A-Z][a-z]+|(?<!“)\b[A-Z][a-z]+(?= (?:and|lives|packed|said|asked)\b)/g)].map(m => m[0]);
    for (const name of people) assert.match(name, /^(Ben|Tom|Sam|Max|Emma|Jack|Sydney|Paris|Japan|Green|River|Monday|Friday|Sunday|July)$/, text);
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
// Runs one session and checks the rules that must always hold. isRight(item) answers. stopAfter: time runs out during that question.
const START = '2027-02-01'; // a Monday
const HARD = SKILLS.slice(10).map(s => s.id);
const wrongIds = s => ['math', 'words', 'topics'].flatMap(k => Object.keys(s[k]).filter(id => s[k][id].stage === 0));
function run(state, day, isRight, rng, stopAfter = Infinity) {
  const before = structuredClone(state);
  C.startSession(state, day, rng);
  const { items, kind } = state.session;
  if (kind === 'practice') {
    const of = k => items.filter(i => i.kind === k), ids = k => [...new Set(of(k).map(i => i.id))];
    assert.ok(of('math').length <= 4 && of('made').length <= 3 && of('word').length <= 3 && of('think').length === 1 && of('dict').length === 1);
    assert.equal(of('math').length, 2 * ids('math').length);
    for (const id of wrongIds(before)) assert.ok(items.some(i => i.id === id), `${id} was wrong but did not come back`);
    const lastSentence = Object.keys(before.dict.records).find(id => !before.dict.records[id].ok);
    if (lastSentence) assert.equal(of('dict')[0].id, lastSentence);
    const fresh = ids('math').filter(id => !before.math[id]);
    assert.ok(fresh.length <= 1);
    if (Object.values(before.math).filter(r => r.stage === 0).length >= 2) assert.equal(fresh.length, 0);
    assert.ok(ids('word').filter(id => !before.words[id]).length <= 2);
    if (Object.keys(before.math).length >= 2) assert.equal(of('math').length, 4);
    if (Object.keys(before.words).length >= 3) assert.equal(of('word').length, 3);
    for (let i = 0; i < of('math').length; i += 2) assert.notEqual(items[i].text, items[i + 1].text);
  }
  for (let k = 1; state.session; k++) {
    const item = state.session.items[state.session.pos], ok = isRight(item);
    if (item.kind === 'dict') item.marks = ok ? [true, true, true] : [true, false, true];
    C.record(state, ok, day);
    if (k === stopAfter) state.log.at(-1).seconds = C.LIMIT_SECONDS;
    C.next(state, day, rng);
  }
  return { items, kind };
}
const days = (skipWeek = -1) => Array.from({ length: 7 }, (_, w) => w).filter(w => w !== skipWeek)
  .flatMap(w => [0, 2, 4].map(d => C.addDays(START, w * 7 + d)));

// A pretend child: knows the first few skills and word groups, slips sometimes, and learns a skill after practising it a few times.
function child({ skills, groups, slip = 0, guess = null, learnAfter = 5 }, rng) {
  const seen = {}, groupOf = {};
  WORD_GROUPS.forEach(([, list], g) => list.forEach(([w]) => { groupOf[w] = g; }));
  return item => {
    if (guess !== null) return rng() < guess;
    if (rng() < slip) return false;
    if (item.kind === 'math' && C.SKILL_IDS.indexOf(item.id) < skills) return true;
    if (item.kind === 'word' && groupOf[item.id] < groups) return true;
    if (item.kind === 'think' || item.kind === 'dict') return rng() < 0.6;
    if (item.practice) seen[item.id] = (seen[item.id] || 0) + 1;
    return (seen[item.id] || 0) > (item.kind === 'word' ? 1 : learnAfter);
  };
}
const CHILDREN = {
  'knows everything': { skills: 18, groups: 20 },
  'Year 3 level': { skills: 12, groups: 13 },
  'Year 2 level': { skills: 7, groups: 7 },
  'just starting': { skills: 1, groups: 0 },
  'presses anything': { guess: 0.1 },
};
// Check-up plus 6 weeks. Returns the final state, what the check-up found, and every practice sum.
function sixWeeks(kind, seed, slip = 0, skipWeek = -1) {
  const rng = seeded(seed), state = C.newState(), answer = child({ slip, ...CHILDREN[kind] }, rng), sums = [];
  let found = null, first = null;
  for (const day of days(skipWeek)) {
    const s = run(state, day, item => { item.practice = !!found; return answer(item); }, rng);
    if (s.kind === 'practice') { first ??= { items: s.items, known: Object.keys(found.math) }; sums.push(...s.items.filter(i => i.kind === 'math').map(i => i.id)); }
    if (!found && state.placement.done) found = structuredClone(state);
  }
  return { state, found, first, sums };
}

test('check-up stops in the right place', () => {
  const at = kind => { const { placement, math, words, think } = sixWeeks(kind, 1).found; return { ...placement, math: Object.keys(math).length, words: Object.keys(words).length, think: think.start }; };
  const y3 = at('Year 3 level'), y2 = at('Year 2 level'), all = at('knows everything'), low = at('just starting');
  assert.deepEqual([y3.math, y3.notYet, y3.words, y3.groupsNotYet], [12, C.SKILL_IDS.slice(12, 15), 65, [13, 14, 15]]);
  assert.deepEqual([y2.math, y2.notYet, y2.words, y2.groupsNotYet], [7, C.SKILL_IDS.slice(7, 10), 35, [7, 8, 9]]);
  assert.deepEqual([all.math, all.notYet, all.words, all.groupsNotYet, all.think], [18, [], 100, [], 4]);
  assert.deepEqual([low.math, low.notYet, low.words, low.think], [1, C.SKILL_IDS.slice(1, 4), 0, 0]);
});

test('check-up: one slip is forgiven, two wrong is "not yet", known things return after 14 days', () => {
  const s = C.newState();
  let n = 0;
  run(s, START, item => item.kind === 'word' || ![1, 5, 6].includes(++n), seeded(1)); // slip on skill 1; both tries wrong on skill 4
  assert.deepEqual(s.placement.notYet, [C.SKILL_IDS[3]]);
  assert.deepEqual(s.math.within10, { stage: C.KNOWN, due: C.addDays(START, 14) });
  assert.equal(s.math[C.SKILL_IDS[3]], undefined);
  assert.equal(s.think.start, 4);
});

test('thinking questions start at type 5 only with more than 12 skills', () => {
  for (const [skills, start] of [[12, 0], [13, 4]]) {
    const s = C.newState();
    run(s, START, child({ skills, groups: 0 }, seeded(1)), seeded(1));
    assert.deepEqual([Object.keys(s.math).length, s.think.start, s.think.at], [skills, start, start]);
  }
});

test('check-up cut short after any question carries on and ends the same', () => {
  const whole = C.newState(), who = { skills: 5, groups: 4 };
  const asked = run(whole, START, child(who, seeded(1)), seeded(1)).items.length;
  for (let stop = 1; stop < asked; stop++) {
    const s = C.newState(), day2 = C.addDays(START, 2);
    run(s, START, child(who, seeded(1)), seeded(2), stop);
    assert.equal(s.placement.done, false);
    const saved = C.importBackup(C.exportBackup(s));
    assert.deepEqual(saved, s);
    const rest = run(saved, day2, child(who, seeded(1)), seeded(3));
    assert.equal(rest.kind, 'check');
    assert.equal(rest.items.length, asked - stop);
    assert.deepEqual([saved.placement.notYet, saved.placement.groupsNotYet, Object.keys(saved.math), Object.keys(saved.words)],
      [whole.placement.notYet, whole.placement.groupsNotYet, Object.keys(whole.math), Object.keys(whole.words)]);
  }
});

for (const kind of Object.keys(CHILDREN)) {
  test(`check-up + 6 weeks: ${kind}, 200 children`, () => {
    for (let seed = 0; seed < 200; seed++) {
      const { first, found } = sixWeeks(kind, seed, seed % 2 ? 0.05 : 0, seed % 7 - 1);
      assert.ok(found, 'check-up never finished');
      const fresh = new Set(first.items.filter(i => i.kind === 'math' && !first.known.includes(i.id)).map(i => i.id));
      assert.ok(fresh.size <= 1, 'first practice has more than 1 new skill');
    }
  });
}

test('first practice after the check-up: 1 new skill and 1 hard known one', () => {
  const { first } = sixWeeks('Year 3 level', 1), [fresh, old] = [...new Set(first.items.filter(i => i.kind === 'math').map(i => C.SKILL_IDS.indexOf(i.id)))];
  assert.ok(fresh === 12 && old >= 7 && old <= 11);
});

test('Year 3 level: most sums are not the easy ones', t => {
  let all = 0, easy = 0, beyond = 0;
  for (let seed = 0; seed < 200; seed++) {
    const { sums, found } = sixWeeks('Year 3 level', seed, 0.05);
    all += sums.length;
    easy += sums.filter(id => !HARD.includes(id)).length;
    beyond += sums.filter(id => !found.math[id]).length;
  }
  t.diagnostic(`first 10 (easy) skills: ${(100 * easy / all).toFixed(1)}% of sums; skills not known at the check-up: ${(100 * beyond / all).toFixed(1)}%`);
  assert.ok(easy / all < 0.4);
});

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

test('right answers go 3, 7, 14, 14 days', () => {
  const s = C.newState();
  Object.assign(s.placement, { done: true, notYet: ['within10'], groupsNotYet: [0] });
  let day = START;
  for (const gap of [3, 7, 14, 14]) {
    s.math = s.math.within10 ? { within10: s.math.within10 } : {}; // on its own, so nothing competes for the 3 places
    s.words = s.words.cake ? { cake: s.words.cake } : {};
    run(s, day, () => true, seeded(1));
    assert.equal(s.math.within10.due, C.addDays(day, gap));
    assert.equal(s.words.cake.due, C.addDays(day, gap));
    day = s.math.within10.due;
  }
});

test('one wrong of two goes back to the start, then 3 days again', () => {
  for (const wrongAt of [1, 2]) {
    const s = C.newState();
    s.placement.done = true;
    s.math.within10 = { stage: 2, due: START };
    let n = 0;
    run(s, START, () => ++n !== wrongAt, seeded(1));
    assert.deepEqual(s.math.within10, { stage: 0, due: START });
    run(s, C.addDays(START, 2), () => true, seeded(1));
    assert.deepEqual(s.math.within10, { stage: 1, due: C.addDays(START, 5) });
  }
});

test('fill questions: right changes nothing, wrong goes back to the start', () => {
  const s = C.newState();
  run(s, START, child({ skills: 6, groups: 6 }, seeded(1)), seeded(1));
  const day2 = C.addDays(START, 2), good = structuredClone(s), bad = structuredClone(s);
  const fills = run(good, day2, () => true, seeded(2)).items.filter(i => i.fill && i.kind !== 'made');
  assert.deepEqual([...new Set(fills.map(i => i.kind))], ['math', 'word']);
  run(bad, day2, () => false, seeded(2));
  for (const f of fills) {
    const k = f.kind === 'math' ? 'math' : 'words';
    assert.deepEqual(good[k][f.id], s[k][f.id]);
    assert.equal(bad[k][f.id].stage, 0);
  }
});

test('time up after one of two: right changes nothing, wrong goes back; the rest is untouched', () => {
  for (const ok of [true, false]) {
    const s = C.newState();
    s.placement.done = true;
    s.math = known(3, 2, START);
    s.words.cake = { stage: 1, due: START };
    const before = structuredClone(s), [first] = C.pick(C.SKILL_IDS, s.math, { size: 2 }, START);
    run(s, START, () => ok, seeded(1), 1);
    assert.equal(s.session, null);
    assert.deepEqual(s.math[first.id], ok ? before.math[first.id] : { stage: 0, due: START });
    delete s.math[first.id]; delete before.math[first.id];
    assert.deepEqual([s.math, s.words, s.think, s.dict], [before.math, before.words, before.think, before.dict]);
  }
});

test('time up at random points: limits hold and wrong ones still return', () => {
  for (let seed = 0; seed < 1000; seed++) {
    const rng = seeded(seed), s = C.newState();
    for (const day of days()) run(s, day, () => rng() < 0.7, rng, 1 + Math.floor(rng() * 20));
  }
});

test('thinking: a new kind each time, wrong repeats, 3 wrong in a row waits a week and asks for help', () => {
  const s = C.newState(), texts = [];
  s.placement.done = true;
  s.math = known(18, 3, C.addDays(START, 300)); // everything needed first is there,
  s.topics.mt_VAWV_l7J0D = { stage: 3, due: C.addDays(START, 300), level: 1, run: 0 }; // one-step word problems too
  let day = START;
  const go = ok => { const q = run(s, day, i => i.kind !== 'think' || ok, seeded(texts.length)).items.find(i => i.kind === 'think'); texts.push(q.text); day = C.addDays(day, 1); return q.id; };
  assert.equal(go(true), 'gainLose');
  assert.deepEqual([go(false), go(false)], ['moreThan', 'moreThan']);
  assert.notEqual(texts[1], texts[2]);
  assert.deepEqual(s.think.help, []);
  assert.equal(go(false), 'moreThan');
  assert.deepEqual(s.think.help, ['moreThan']);
  const later = Array.from({ length: 7 }, () => go(true));
  assert.deepEqual([later[0], later.indexOf('moreThan')], ['gainLose', 6]); // gainLose is due again after 3 days. moreThan comes back after a week
  assert.deepEqual(s.think.help, []);
  const all = new Set(later);
  for (let i = 0; i < 40; i++) all.add(go(true));
  assert.equal(all.size, 12);
});

test('thinking: starts at type 5 after a strong check-up, and still gets to the first four', () => {
  const s = C.newState(), seen = [];
  run(s, START, () => true, seeded(1));
  for (let i = 1; i < 40; i++) seen.push(run(s, C.addDays(START, i), () => true, seeded(i)).items.find(i => i.kind === 'think').id);
  assert.equal(seen[0], 'change');
  assert.equal(new Set(seen).size, 12);
});

test('sentences: 3 in a row right moves up, wrong ones return, skipped ones come later', () => {
  const s = C.newState();
  s.placement.done = true;
  const go = ok => run(s, C.addDays(START, s.log.length), i => i.kind !== 'dict' || ok, seeded(1)).items.at(-1).id;
  assert.deepEqual([go(true), go(true), go(false), go(true)], ['a1', 'a2', 'a3', 'a3']);
  assert.equal(s.dict.level, 1); // a second try does not count
  const seen = ['a1', 'a2', 'a3', go(true), go(true), go(true)];
  assert.deepEqual([seen.slice(3), s.dict.level], [['a4', 'a5', 'a6'], 2]);
  while (seen.length < 40) seen.push(go(true));
  assert.equal(new Set(seen).size, 40);
  assert.equal(go(true), 'a1'); // longest ago
});

// ---------- Backup ----------
test('backup and restore give the same records', () => {
  for (const kind of Object.keys(CHILDREN)) {
    const { state } = sixWeeks(kind, 5, 0.1);
    assert.deepEqual(C.importBackup(C.exportBackup(state)), state);
  }
});

test('starting the check-up again keeps history and sentences', () => {
  const { state } = sixWeeks('Year 2 level', 5), again = C.restartPlacement(state);
  assert.deepEqual([again.log, again.dict, again.math, again.words, again.placement.done], [state.log, state.dict, {}, {}, false]);
});

test('bad backups are refused', () => {
  const good = C.exportBackup(sixWeeks('Year 2 level', 1).state);
  C.importBackup(good);
  const edit = f => { const o = JSON.parse(good); f(o); return JSON.stringify(o); };
  for (const bad of ['', 'hello', 'null', '[]', '{}', '1', good.slice(0, -5),
    edit(o => { o.v = 1; }), edit(o => { delete o.words; }), edit(o => { o.math = []; }), edit(o => { o.log = {}; }),
    edit(o => { o.math.within10.stage = 9; }), edit(o => { o.math.within10.due = '2027-02-31'; }), edit(o => { o.math.within10 = null; }),
    edit(o => { o.math.toString = { stage: 1, due: START }; }), edit(o => { o.words['<b>'] = { stage: 1, due: START }; }),
    edit(o => { o.log[0].seconds = '5'; }), edit(o => { o.log[0].date = '<img>'; }), edit(o => { delete o.log[0].done; }), edit(o => { o.log[0].kind = 'x'; }),
    edit(o => { delete o.placement; }), edit(o => { o.placement.notYet = ['x']; }), edit(o => { o.placement.groupsNotYet = [20]; }),
    edit(o => { o.think.at = 12; }), edit(o => { o.think.help = ['x']; }), edit(o => { o.dict.level = 4; }), edit(o => { o.dict.records.z9 = { ok: true, date: START }; }),
    edit(o => { o.log.find(e => e.think).think.id = 'x'; }), edit(o => { o.log.find(e => e.dict).dict.marks = [true]; }),
  ]) assert.throws(() => C.importBackup(bad), undefined, bad.slice(0, 80));
});

// ---------- Time (an estimate from assumed seconds per question, not a measurement) ----------
test('estimated minutes', t => {
  const sum = id => { const i = C.SKILL_IDS.indexOf(id); return i < 4 ? 12 : i < 8 ? 25 : i === 8 || i === 9 ? 12 : i < 12 ? 50 : i === 16 ? 45 : 18; };
  const secs = (item, check) => ({ math: sum(item.id) + (check ? 0 : 5), think: 120, made: 75, word: 40, dict: 120 })[item.kind];
  const minutes = s => s.items.reduce((n, i) => n + secs(i, s.kind === 'check'), 0) / 60;
  for (const kind of ['knows everything', 'Year 3 level', 'Year 2 level', 'just starting']) {
    const rng = seeded(1), s = C.newState(), who = child(CHILDREN[kind], rng);
    const check = minutes(run(s, START, who, rng)), each = [];
    for (const day of days().slice(1)) each.push(minutes(run(s, day, i => { i.practice = true; return who(i); }, rng)));
    t.diagnostic(`${kind}: check-up ${check.toFixed(0)} min, practice ${Math.min(...each).toFixed(0)}-${Math.max(...each).toFixed(0)} min`);
    assert.ok(Math.max(...each) <= 15);
  }
});
