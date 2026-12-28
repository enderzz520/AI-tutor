// Works every answer out again from the drawing and the words the child sees, never from the numbers the question was made with.
const test = require('node:test');
const assert = require('node:assert/strict');
const { KINDS, why, turnTo, timeOn } = require('../maths-3.js');
const { KINDS: OLDER, verdict } = require('../pictures.js');
const { KINDS: LATER } = require('../maths-4.js');
const MAP = require('../data/map.js');

const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sum = list => list.reduce((a, b) => a + b, 0);
const only = (q, fits) => { const hits = q.choices.map((c, i) => fits(c.pic ?? c.text) ? i : -1).filter(i => i >= 0); assert.equal(hits.length, 1, `${hits.length} right choices: ${q.text} ${q.choices.map(c => c.text)}`); return hits[0]; };
// The time from how far the hands are turned: the minutes from the long one, the hour from the short one
function hands(svg) {
  const [, h, m] = svg.match(/class="hour" transform="rotate\(([\d.]+)\)".*class="minute" transform="rotate\(([\d.]+)\)"/).map(Number), minutes = m / 6;
  assert.ok(Number.isInteger(minutes) && Math.abs(h - Math.floor(h / 30) * 30 - minutes / 2) < .01, 'the short hand goes along with the minutes');
  assert.equal((svg.match(/<line [^>]*stroke-width="(?:2|3\.5)"/g) ?? []).length, 60, 'every minute has a mark');
  return Math.floor(h / 30) * 60 + minutes;
}
// Words or digits to minutes after 12. 9:74 is no time
function time(text) {
  const d = text.match(/^(\d+):(\d\d)$/);
  if (d) return d[2] < 60 && d[1] >= 1 && d[1] <= 12 ? d[1] % 12 * 60 + Number(d[2]) : NaN;
  const [, m, way, h] = text.match(/^(\d+) minutes? (past|to) (\d+)$/);
  return (h % 12 * 60 + (way === 'to' ? 720 - m : Number(m))) % 720;
}

// [the words of the question, the answer worked out from what is on the screen]
const RULES = [
  [/^What time does the clock show/, q => only(q, t => time(t) === hands(q.picture))],
  [/^Which clock shows (.+)\?/, (q, [t]) => only(q, s => hands(s) === time(t))],
  [/^Which words say/, q => only(q, t => time(t) === hands(q.picture))],
  [/^How many minutes is it until (\d+) o’clock/, (q, [h]) => { let t = hands(q.picture), n = 0; while (t % 60) { t = (t + 1) % 720; n++; } assert.equal(t / 60, h % 12); return only(q, x => Number(x) === n); }],
  [/^Move the hands\. Make the clock show (.+)\./, (q, [t]) => time(t)],
  [/^It is (\d+:\d\d) now.* (\d+) minutes later/, (q, [t, n]) => { assert.equal(hands(q.picture), time(t), 'the clock starts at the time now'); return (time(t) + Number(n)) % 720; }],
  [/takes (\d+) minutes\. When does it end/, (q, [n]) => only(q, t => time(t) === (hands(q.picture) + Number(n)) % 720)],
];
const used = new Set();
function solve(q) { const i = RULES.findIndex(([re]) => re.test(q.text)); assert.ok(i >= 0, `no rule: ${q.text}`); used.add(i); return RULES[i][1](q, q.text.match(RULES[i][0]).slice(1)); }

for (const kind of KINDS) for (const level of [1, 2, 3]) test(`${kind.id} ${level}: 600 questions, worked out again`, () => {
  const rng = seeded(level * 1000 + KINDS.indexOf(kind)), places = [0, 0, 0, 0];
  for (let i = 0; i < 600; i++) {
    const q = kind.make(rng, level);
    assert.ok(kind.topics.includes(q.topic));
    assert.equal(q.answer, solve(q), `${q.text} ${q.steps.join(' ')}`);
    if (q.choices) {
      const shown = q.choices.map(c => c.pic ?? c.text);
      assert.equal(new Set(shown).size, 4, q.text);
      places[q.answer]++;
      q.choices.forEach((c, k) => assert.equal(!!why(q, k), k !== q.answer, `every wrong choice says why: ${q.text}`));
    } else {
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 999 && typeof q.unit === 'string');
      assert.equal(why(q, q.answer), '');
      assert.ok(q.dial !== q.answer && hands(q.picture) === q.dial); for (const g of [0, 1, 59, 60, 61, 300, 719].map(x => (q.answer + x) % 720).filter(g => g !== q.answer)) assert.ok(why(q, g).length > 20);
    }
    assert.ok(q.steps.length >= 2 && q.explain.startsWith('<svg') && !/NaN|undefined|null/.test(JSON.stringify(q)), q.text);
    // Short enough for a child of 7, and never a word about school years
    const slips = q.choices ? q.choices.map((_, k) => why(q, k)) : [];
    for (const line of [q.text, ...q.steps, ...slips].flatMap(t => t.split(/(?<=[.?:]) /))) assert.ok(line.split(' ').length <= 20, line);
    assert.doesNotMatch([q.text, q.unit, ...q.steps, ...slips].join(' '), /\byear\b|\bgrade\b|\bmath\b|\bcolor\b|\bcenter\b|\b1 minutes\b|\b1 small marks\b/i);
  }
  for (const n of places) assert.ok(Math.abs(n / sum(places) - 1 / 4) < .09, `the right choice is in every place about as often: ${places}`);
});

test('a hand that is moved: one minute at a time, and the short hand goes along', () => {
  const at = (h, m) => h % 12 * 60 + m, minute = (t, m) => turnTo(t, 'minute', m * 6), hour = (t, deg) => turnTo(t, 'hour', deg);
  assert.equal(minute(at(2, 0), 1), at(2, 1));
  assert.equal(minute(at(2, 0), 1.4), at(2, 1), 'it stops at a mark, never between two');
  assert.equal(minute(at(2, 59), 0), at(3, 0), 'over the 12 a new hour begins'); assert.equal(minute(at(2, 59), 60), at(3, 0));
  assert.equal(minute(at(4, 0), 47), at(3, 47), 'back from 4 o’clock: 13 minutes to 4');
  assert.equal(minute(at(12, 0), 59), at(11, 59)); assert.equal(minute(at(12, 59), 0), at(1, 0));
  for (let t = 0; t < 720; t++) { assert.equal(hour(0 + t % 60, t / 2), t, 'the short hand stands where the minutes say'); assert.equal(minute(t, t % 60), t); }
  // all the way around, one mark after the other
  let t = at(12, 0); for (let m = 1; m <= 720; m++) { t = minute(t, m % 60); assert.equal(t, m % 720); }
});

test('hands: only the exact minute is right, and the words fit the mistake', () => {
  const q = { dial: 0, unit: '', answer: 2 * 60 + 36 }, say = (h, m) => why(q, h % 12 * 60 + m);
  assert.equal(verdict(q, q.answer), 'Yes, that is right.');
  assert.equal(verdict(q, q.answer + 1), 'You made 2:37. The answer is 2:36.');
  assert.match(say(2, 37), /very close/); assert.match(say(2, 35), /very close/);
  assert.match(say(3, 36), /has not reached 3 yet/); assert.match(say(7, 10), /mixed up the two hands/); assert.match(say(2, 24), /wrong way round/);
  assert.match(say(2, 7), /count in 5s to 35, then 1 small mark more/); assert.match(say(9, 50), /Start with the hour/);
  assert.deepEqual([timeOn(q, ''), timeOn({ dial: 118 }, ''), timeOn({ dial: 118 }, '0')], [0, 118, 0]);
});

test('a question that says nothing about its mistakes is fine too', () => {
  for (const q of [{ text: 'A question from before', answer: 5 }, { text: 'A question from before', answer: 0, choices: [{ text: 'a' }, { text: 'b' }] }, { answer: 5 }]) assert.equal(why(q, 1), '');
});

test('every kind and point is new, on the map, and has its codes', () => {
  const byId = Object.fromEntries(MAP.topics.map(t => [t.id, t])), others = [...OLDER, ...LATER], ids = KINDS.flatMap(k => k.topics);
  assert.equal(new Set(ids).size, ids.length);
  for (const k of KINDS) { assert.ok(!others.some(o => o.id === k.id) && /[一-鿿]/.test(k.name)); for (const id of k.topics) assert.ok(byId[id] && !others.some(o => o.topics.includes(id)) && byId[id].codes.some(c => k.codes.includes(c)), id); }
  assert.equal(used.size, RULES.length, `rules never used: ${RULES.filter((_, i) => !used.has(i)).map(r => r[0])}`);
});
