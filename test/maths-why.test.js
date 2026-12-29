// The words for a mistake, in the questions that do not bring their own (maths-why.js)
const test = require('node:test');
const assert = require('node:assert/strict');
const { why } = require('../maths-3.js');
const { SKILLS, THINK } = require('../questions.js');
const PARTS = [...require('../pictures.js').KINDS, ...require('../estimate.js').KINDS, ...require('../maths-4.js').KINDS];

const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const holds = (text, a) => new RegExp(`(?:^|[^\\d:.])${a.replace(/[.$]/g, '\\$&')}(?![:.]?\\d)`).test(text);
function check(q) {
  const right = q.choices ? q.choices[q.answer].text ?? '' : String(q.answer), said = [];
  assert.equal(why(q, q.answer), '');
  const given = q.choices ? q.choices.map((c, i) => i).filter(i => i !== q.answer) : Array.from({ length: Math.max(120, q.answer + 105, ...(q.text.match(/\d+/g) ?? []).map(n => Number(n) + 1)) }, (_, i) => i).filter(i => i !== q.answer);
  for (const g of given) {
    const words = why(q, g);
    if (q.choices) assert.ok(words, `no words: ${q.text} [${q.choices[g].text}]`);
    if (!words) continue;
    said.push(words);
    assert.doesNotMatch(words, /undefined|NaN|null|\$\{/, q.text);
    assert.ok(words.length < 150 && /[.?!]$/.test(words), words);
    if (/\d/.test(right)) assert.ok(!holds(words, right) || holds(q.text + (q.picture ?? '').replace(/<[^>]*>/g, ' '), right), `gives the answer away: ${q.text} = ${right}: ${words}`);
  }
  if (!q.choices) assert.ok(new Set(said).size >= 2, `only ${said.length} known mistakes: ${q.text} = ${q.answer}`);
}
for (const kind of PARTS) test(`${kind.id}: every wrong choice has words, every typed answer at least 2 known mistakes`, () => {
  const rng = seeded(41);
  for (let i = 0; i < 240; i++) check(kind.make(rng, 1 + i % 3));
});
test('the sums and the first 12 thinking questions too', () => {
  const rng = seeded(42);
  for (const kind of [...SKILLS, ...THINK.slice(0, 12)]) for (let i = 0; i < 60; i++) check(kind.make(rng));
});

test('the words name the mistake that was made', () => {
  const say = (text, answer, given) => why({ text, answer, steps: [] }, given);
  assert.match(say('47 + 25 = ?', 72, 62), /forgot the new ten/);
  assert.match(say('47 + 25 = ?', 72, 612), /side by side/);
  assert.match(say('47 + 25 = ?', 72, 22), /took away/);
  assert.match(say('52 − 27 = ?', 25, 35), /smaller digit from the bigger/);
  assert.match(say('52 − 27 = ?', 25, 79), /You added/);
  assert.match(say('303 − 128 = ?', 175, 225), /smaller digit from the bigger/);
  assert.match(say('24 × 3 = ?', 72, 64), /multiplied the 20 by 3/);
  assert.match(say('24 × 3 = ?', 72, 60), /not the 4/);
  assert.equal(say('47 + 25 = ?', 72, 300), '', 'nothing when no known mistake leads there');
  assert.equal(say('A question from an older version', 72, 71), '');
  const clock = (h, m) => `<svg><line class="hour" transform="rotate(${h * 30 + m / 2})"/><line class="minute" transform="rotate(${m * 6})"/></svg>`;
  const q = { text: 'What time does the clock show?', picture: clock(2, 30), steps: [], answer: 0, choices: ['2:30', '6:10', '3:30', '2:00'].map(text => ({ text })) };
  assert.match(why(q, 1), /mixed up the two hands/);
  assert.match(why(q, 2), /minutes are right/);
  assert.match(why(q, 3), /hour is right/);
});

test('one too many: the words fit how the two numbers were found', () => {
  const rng = seeded(43), graph = PARTS.find(k => k.id === 'graph'), mass = PARTS.find(k => k.id === 'mass'), measure = PARTS.find(k => k.id === 'measure'), seen = new Set();
  for (let i = 0; i < 900; i++) for (const kind of [graph, mass, measure]) {
    const q = kind.make(rng, 1 + i % 3);
    if (q.choices) continue;
    for (const g of [q.answer - 1, q.answer + 1]) {
      const words = why(q, g);
      assert.doesNotMatch(words, /first number|Count on again/, q.text); // nobody counts on from a number here
      if (/^How many (more|fewer) .* than |^Find the most/.test(q.text) && /Each picture is/.test(q.steps[0]) && !/only|added|counted/.test(words)) { assert.match(words, /Look at the key|Read both numbers/); if (/Look at the key/.test(words)) seen.add('key'); }
      if (/^How much longer/.test(q.text) && /line too many|space is missing/.test(words)) seen.add('spaces');
      if (/^Both scales .* heavier/.test(q.text) && /cubes on each scale/.test(words)) seen.add('scales');
    }
  }
  assert.deepEqual([...seen].sort(), ['key', 'scales', 'spaces']);
});
test('sums: added, a lost 0 and counting on are told apart', () => {
  const say = (text, answer, given) => why({ text, answer, steps: [] }, given);
  assert.match(say('20 − 7 = ?', 13, 27), /You added/);
  assert.match(say('13 + 17 = ?', 30, 3), /0 is missing/);
  assert.match(say('13 + 18 = ?', 31, 13), /swapped the tens and the ones/);
  assert.match(say('9 + 4 = ?', 13, 12), /number you start with/);
  assert.match(say('17 + 57 = ?', 74, 73), /Check the ones/);
});
test('a date two weeks away is still that day of the week', () => {
  const q = { text: 'What is the date of the first Tuesday in May?', steps: [], picture: '', answer: 0, choices: ['3', '17', '10', '4'].map(text => ({ text })) };
  assert.match(why(q, 1), /is a Tuesday, but not the first one/);
  assert.match(why(q, 3), /not a Tuesday/);
});
test('on every map the numbers go up from the bottom, next to the letters', () => {
  const rng = seeded(44), map = PARTS.find(k => k.id === 'map');
  for (let i = 0; i < 200; i++) {
    const q = map.make(rng, 1 + i % 3), side = [...q.picture.matchAll(/<text x="[\d.]+" y="([\d.]+)"[^>]*class="side"[^>]*>(\d)/g)].map(m => [Number(m[1]), Number(m[2])]);
    assert.ok(side.length);
    for (const [y, n] of side) for (const [z, k] of side) assert.equal(y < z, n > k);
  }
});
