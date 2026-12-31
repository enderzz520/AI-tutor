// How hard every level of every point is (maths-grades.js), the questions between the levels (maths-bridge.js), and who gets what in Today.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), T = require('../topics.js'), G = require('../maths-grades.js'), B = require('../maths-bridge.js'), { live, seeded, loadLessons } = require('../tools/pretend-child.js');
loadLessons();
const { MADE } = T, bare = h => String(h ?? '').replace(/<[^>]*>/g, ''), drawn = h => [...String(h ?? '').matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);

test('every point has a place in the table, no level is easier than the one before, and none is more than a year harder', () => {
  assert.deepEqual(Object.keys(G.GRADES).sort(), [...MADE].sort());
  for (const [id, [a, b, c]] of Object.entries(G.GRADES)) assert.ok(a <= b && b <= c && b - a <= 1 && c - b <= 1, `${id}: ${a} ${b} ${c}`);
});

test('no level gives a harder question than was asked for', () => {
  const rng = seeded(5);
  for (const id of MADE) for (const level of [1, 2, 3]) for (let i = 0; i < 8; i++) { const q = T.makeQuestion(id, level, rng); assert.ok(q.level <= level, `${id} ${level}: ${q.text}`); assert.equal(!!q.stretch, G.isStretch(id, level), id); }
});

test('what is not marked as a challenge stays inside Year 3 and Year 4: no number over 10 000, no decimal, no perpendicular lines', () => {
  const rng = seeded(8);
  for (const id of MADE) for (const level of [1, 2, 3]) if (!G.isStretch(id, level)) for (let i = 0; i < 25; i++) {
    const q = T.makeQuestion(id, level, rng), right = q.choices ? q.choices[q.answer].text : q.form ? '' : q.answer, all = bare([q.text, right, ...(q.cards ?? []).map(c => c.t)].join(' | '));
    assert.ok(![...all.matchAll(/\d{1,3}(?: \d{3})+|\d{5,}/g)].some(m => Number(m[0].replace(/ /g, '')) > 10000), `${id} ${level}: ${all}`);
    assert.doesNotMatch(all, /(?<!\$)\b\d+\.\d|perpendicular/, `${id} ${level}`);
  }
});

// What a child who is right so often gets in 40 days of Today, after "where to start"
const asked = (share, seed, days = 40) => {
  const s = C.newState(), rng = seeded(seed), out = [];
  for (let d = 0; d < days; d++) for (const i of live(s, C.addDays('2027-02-01', d), i => rng() < share, rng).items) if (s.placement.done && i.ok !== undefined && !i.again && ['made', 'math', 'quick'].includes(i.kind)) out.push(i);
  return out;
};
const tooEasy = i => i.kind === 'made' ? G.gradeOf(i.id, i.level) <= G.EASY : i.kind === 'math' && i.id === 'within10';
test('10 − 3 and “which is lighter” are only for a child who cannot do them yet; challenges only for one who gets nearly everything right', () => {
  const able = [1, 3, 8].flatMap(seed => asked(.88, seed)), weak = asked(.4, 1), top = [1, 2].flatMap(seed => asked(1, seed, 80));
  assert.deepEqual(able.filter(tooEasy).map(i => i.text), []);
  assert.deepEqual(able.filter(i => i.stretch).map(i => i.text), []);
  assert.ok(weak.some(tooEasy)); assert.ok(!weak.some(i => i.stretch));
  assert.ok(top.some(i => i.stretch), 'a child who is always right meets some');
});
test('fit: the nearest level that suits the child, or none', () => {
  const [lines, light, big] = ['mt_u23IGDxOpk', 'mt_-P1kdZhHbL', 'mt_TqDq6jyOmL'], able = { easy: false, stretch: false };
  assert.deepEqual([G.fit(lines, 3, able), G.fit(lines, 3, { stretch: true }), G.fit(light, 1, able), G.fit(light, 2, { easy: true }), G.fit(big, 1, able), G.fit(big, 1, { stretch: true })], [2, 3, 3, 2, null, 1]); // which is lighter: only its third level, with three things, is hard enough for an able child
});

// ---------- The questions between the levels, worked out a second time ----------
const num = Number, sum = list => list.reduce((a, b) => a + b, 0), missing = parts => { // a sum with one □: every number up to 100 is tried
  const [left, right] = parts.join(' ').split('='), value = side => side.trim().split(/ (?=[+−])/).reduce((n, p) => { const [, sign, x] = p.trim().match(/^([+−]?) ?(\d+)$/); return n + (sign === '−' ? -x : num(x)); }, 0);
  return Array.from({ length: 100 }, (_, x) => x).filter(x => value(left.replace(/[?□]/, x)) === value(right.replace(/[?□]/, x)));
};
const SOLVE = [
  [/^There are (\d+) \w+ with (\d+) .* altogether\?$/, m => m[1] * m[2]], [/ has (\d+) bags with (\d+) .* altogether\?$/, m => m[1] * m[2]],
  [/^(\d+) children share these (\d+) /, m => m[2] / m[1]], [/^Put these (\d+) \w+ into bags of (\d+)\./, m => m[1] / m[2]],
  [/ has (\d+) \w+(?: \w+)? and finds (\d+) more\./, m => num(m[1]) + num(m[2])],
  [/^((?:(\d+) \+ )+\2) is the same as \? × \2\./, m => m[1].split(' + ').length],
  [/^How many days are there in (\d+) weeks\?$/, m => m[1] * 7],
  [/^Today is (\d+) (\w+)\. .* is on (\d+) (\w+)\. How many days/, m => ((Date.parse(`${m[3]} ${m[4]} 2027 UTC`) - Date.parse(`${m[1]} ${m[2]} 2027 UTC`)) / 864e5 + 365) % 365],
  [/^How many dollars are there altogether\?$/, (m, q) => sum(drawn(q.picture).filter(t => /^\$\d+$/.test(t)).map(t => num(t.slice(1))))],
  [/What number is missing\?$/, (m, q) => { const all = missing(drawn(q.picture)); assert.equal(all.length, 1, q.text); return all[0]; }],
  [/^The numbers go (up|down) by one/, (m, q) => num(drawn(q.picture).filter(t => /^\d+$/.test(t)).at(-1)) + (m[1] === 'up' ? 1 : -1)],
  [/^It is (\d+) o’clock now\. .* (\d+) hours? later\.$/, m => (m[1] * 60 + m[2] * 60) % 720], [/^It is (\d+):(\d\d) now\. .* (\d+) minutes later\.$/, m => (m[1] * 60 + num(m[2]) + num(m[3])) % 720],
];
test('the questions between the levels: right when they are worked out again, the wrong answers have other numbers, and the last step ends at the answer', () => {
  let solved = 0, seen = new Set();
  for (const [topic, levels] of Object.entries(B.TABLE)) for (const [level, make] of Object.entries(levels)) for (let i = 0; i < 60; i++) {
    const q = make(seeded(i * 31 + 7), num(level), topic), text = bare(q.text), hit = SOLVE.find(([re]) => re.test(text)), name = `${topic} ${level}: ${text}`;
    if (hit) { solved++; seen.add(topic + level); assert.equal(q.answer, hit[1](text.match(hit[0]), q), name); }
    if (q.form === 'order') { // numbers and slices: in the order that was asked for
      const row = [...String(q.answer)].map(d => parseInt(q.cards[d - 1].t, 10)); if (row.some(Number.isNaN)) continue;
      const sorted = [...row].sort((a, b) => /biggest\.$|smallest slices\.$/.test(text) ? b - a : a - b); // more slices are smaller ones
      seen.add(topic + level); assert.deepEqual(row, sorted, name); continue;
    }
    if (q.choices) { assert.equal(new Set(q.choices.map(c => c.text ?? c.pic)).size, q.choices.length, name); continue; }
    if (q.dial !== undefined) continue;
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 1000, name); assert.ok(!q.traps.some(([n]) => n === q.answer), name);
    assert.match(bare(q.steps.at(-1)), new RegExp(`(?<!\\d)${q.answer}(?!\\d)`), name);
  }
  assert.ok(solved > 1000 && seen.size >= 23, `${solved} ${seen.size}`);
});
