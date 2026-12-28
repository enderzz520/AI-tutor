// Every new way to ask is worked out again from its words alone, never from the numbers it was made with.
const test = require('node:test');
const assert = require('node:assert/strict');
const { WAYS, TOPIC, told, wrap } = require('../maths-ways.js');
const { why } = require('../maths-3.js');
const { NAMES } = require('../pictures.js').TOOLS;
const { MAKERS } = require('../topics.js');
const MAP = require('../data/map.js');

const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sum = l => l.reduce((a, b) => a + b, 0), range = n => Array.from({ length: n }, (_, i) => i), numbers = t => (t.match(/\d+/g) ?? []).map(Number);
// A sum in words: 3 × 4 + 5, from left to right with × and ÷ first
function value(t) {
  const parts = t.trim().split(/ ([+−]) /);
  const product = s => s.split(/ ([×÷]) /).reduce((a, x, i, l) => i % 2 ? a : i === 0 ? Number(x) : l[i - 1] === '×' ? a * x : a / x, 0);
  return parts.reduce((a, x, i) => i % 2 ? a : i === 0 ? product(x) : parts[i - 1] === '+' ? a + product(x) : a - product(x), 0);
}
const holds = t => { const [a, b] = t.split(' = '); return value(a) === value(b); };
const only = (q, fits) => { const hits = q.choices.map((c, i) => fits(c.text) ? i : -1).filter(i => i >= 0); assert.equal(hits.length, 1, `${hits.length} right choices: ${q.text} ${q.choices.map(c => c.text)}`); return hits[0]; };
const says = (q, n) => q.choices ? only(q, t => numbers(t).at(-1) === n && numbers(t).length === 1) : n;
const cents = t => { const [k, d] = [parseInt(t), t.match(/of (\$?)(\d+)/)]; return k * d[2] * (d[1] ? 100 : 1); };
const clock = t => { const [, h] = t.match(/(\d+)(?: o’clock)?$/); return h * 60 + (/^\d+ o/.test(t) ? 0 : /^quarter to/.test(t) ? -15 : /^quarter past/.test(t) ? 15 : /^half past/.test(t) ? 30 : (/ to /.test(t) ? -1 : 1) * parseInt(t)); };
const solve = (lo, hi, fits) => { const l = []; for (let n = lo; n <= hi; n++) if (fits(n)) l.push(n); assert.equal(l.length, 1, `answers that fit: ${l}`); return l[0]; };
const grow = (l, s) => l.every((n, i) => !i || n - l[i - 1] === s);

// [the words, the answer from the words]
const RULES = [
  // rows of numbers
  [/How much do they go up each time/, q => { const l = numbers(q.text); assert.ok(grow(l, l[1] - l[0])); return l[1] - l[0]; }],
  [/^([\d, ]+)\. The numbers should go up by (\d+)/, (q, row, s) => { const l = numbers(row); return solve(0, 999, bad => l.filter(n => n === bad).length === 1 && l.every((n, i) => n === bad || n === l[0] + i * s) && bad !== l[0]); }],
  [/^A row starts at (\d+) and goes up by (\d+) each time\. Which number never comes/, (q, a, s) => only(q, t => (t - a) % s !== 0 || t < +a)],
  [/^A row starts at (\d+) and goes up by (\d+) each time\. What is the (\d+)(?:st|nd|rd|th) number/, (q, a, s, n) => { let x = +a; for (let i = 1; i < n; i++) x += +s; return x; }],
  [/^There are (\d+) numbers in a row\. They go up by (\d+) each time\. The last one is (\d+)/, (q, n, s, end) => { let x = +end; for (let i = 1; i < n; i++) x -= s; return x; }],
  [/sits on (\d+)\. Every jump is (\d+) long.* get to (\d+)/, (q, a, s, end) => { let x = +a, k = 0; while (x < end) { x += +s; k++; } assert.equal(x, +end); return k; }],
  [/^([\d, ]+), … What number comes next/, (q, row) => { const l = numbers(row); assert.ok(grow(l, l[1] - l[0])); return l.at(-1) + l[1] - l[0]; }],
  [/^([\d, ]+), … What is the 6th number/, (q, row) => { const l = numbers(row); assert.ok(grow(l, l[1] - l[0]) && l.length === 4); return says(q, l[3] + 2 * (l[1] - l[0])); }],
  [/^([\d, ]+), … Which rule makes/, (q, row) => { const l = numbers(row); return only(q, t => { const [a, s] = numbers(t); return l.every((n, i) => n === a + i * s); }); }],
  [/puts 3 tennis balls in every tube.* fills (\d+) tubes/, (q, k) => sum(range(+k).map(() => 3))],
  [/^Count in 3s from 0\. Which number comes between (\d+) and (\d+)/, (q, a, b) => solve(+a + 1, b - 1, n => n % 3 === 0)],
  [/^(\d+) is in the (\d+) times table\. Which number comes after/, (q, n, k) => solve(+n + 1, +n + +k, x => x % k === 0)],
  [/in the (\d+) times table\. Which one is NOT/, (q, k) => only(q, t => t % k !== 0)],
  [/in the (\d+) times table and also in the (\d+) times table/, (q, a, b) => only(q, t => t % a === 0 && t % b === 0)],
  [/^Start at 0 and count in (\d+)s\. .* get to (\d+)/, (q, k, n) => { let c = 0; for (let x = 0; x < n; x += +k) c++; return c; }],
  [/^I am in the (\d+) times table\. I am more than (\d+) and less than (\d+)/, (q, k, a, b) => solve(+a + 1, b - 1, n => n % k === 0)],
  // tens and ones
  [/^What number is (?:(\d+) hundreds, )?(\d+) tens and (\d+) ones?\?/, (q, h, t, o) => 100 * (h ?? 0) + 10 * t + +o],
  [/^I have (\d) tens\. My ones digit is (\d) more than my tens digit/, (q, t, k) => solve(10, 99, n => Math.floor(n / 10) === +t && n % 10 === +t + +k)],
  [/^I have (\d) hundreds\. My tens digit is (\d) less than my hundreds digit\. I have no ones/, (q, h, k) => solve(100, 999, n => Math.floor(n / 100) === +h && Math.floor(n / 10) % 10 === h - k && n % 10 === 0)],
  [/^You have three cards: (\d), (\d) and (\d)\. What is the (biggest|smallest)/, (q, a, b, c, end) => { const all = [a + b + c, a + c + b, b + a + c, b + c + a, c + a + b, c + b + a].map(Number); return end === 'biggest' ? Math.max(...all) : Math.min(...all); }],
  [/^Which one is NOT (\d+)\?/, (q, n) => only(q, t => { const [a, b] = numbers(t); return 10 * a + b !== +n; })],
  // money
  [/pays with a \$(\d+) note\. \w+ gets \$(\d+) back/, (q, note, back) => solve(1, +note, p => p + +back === +note)],
  [/has (\d+) coins of (\d+)c and (\d+) coins of (\d+)c/, (q, a, x, b, y) => a * x + b * y],
  [/pays \$(\d+) for a \w+ and a (\w+)\. The \w+ costs \$(\d+)\. How much does the (\w+) cost/, (q, all, second, a, asked) => { assert.equal(second, asked); return all - a; }],
  [/^How many (\d+)c coins make \$(\d+)/, (q, c, d) => { let k = 0; for (let x = 0; x < d * 100; x += +c) k++; return k; }],
  [/^Which one is the most money/, q => { const best = Math.max(...q.choices.map(c => cents(c.text))); return only(q, t => cents(t) === best); }],
  // clocks
  [/^It is (.+)\. What time was it (\d) hours ago/, (q, now, k) => only(q, t => t.replace(/\d+/, '') === now.replace(/\d+/, '') && (numbers(now)[0] - k + 12) % 12 === numbers(t)[0] % 12)],
  [/^The clock shows half past (\d+)\. Where is the short hand/, (q, h) => only(q, t => t === `Halfway between ${h} and ${+h + 1}`)],
  [/^The long hand of a clock points to the (\d+)/, (q, p) => solve(0, 59, m => m / 60 === p / 12)],
  [/^It is (\d+):(\d\d)\. How many minutes is it until (\d+) o’clock/, (q, h, m, to) => to * 60 - h * 60 - m],
  [/^Which time is the (earliest|latest)/, (q, end) => { const l = q.choices.map(c => clock(c.text)); return only(q, t => clock(t) === (end === 'earliest' ? Math.min(...l) : Math.max(...l))); }],
  [/^Which one takes the longest/, q => { const long = t => { const [a, b, c, d] = numbers(t); return c * 60 + d - a * 60 - b; }, best = Math.max(...q.choices.map(c => long(c.text))); return only(q, t => long(t) === best); }],
  // signs
  [/^(\d+) × (\d+) = (\d+)\. Use this\. What is (\d+) ÷ (\d+)/, (q, a, b, n, m, d) => { assert.ok(a * b === +n && n === m); return m / d; }],
  [/^([\d+ ]+) = \? × (\d+)/, (q, l, k) => sum(l.split(' + ').map(Number)) / k],
  [/^(\d+) is (\d+) equal groups/, (q, n, g) => n / g],
  [/^Three of these are true\. Which one is NOT true/, q => only(q, t => !holds(t))],
  [/^Which question does (\d+) ÷ (\d+) ask/, (q, n, g) => only(q, t => t === `How many ${g}s are in ${n}?`)],
  // graphs
  [/^In a picture graph, every picture stands for (\d+) books\. The row for Monday has (\d+)/, (q, key, k) => key * k],
  [/stands for (\d+) votes\. Soccer has (\d+) votes\. \w+ has drawn (\d+)/, (q, key, n, have) => n / key - have],
  [/(\d+) full bundles of 5 and (\d) more/, (q, b, r) => 5 * b + +r],
  [/^You draw a column graph for (.+)\. How should/, (q, l) => { const list = numbers(l), top = Math.max(...list); return only(q, t => { const s = numbers(t)[0]; return list.every(n => n % s === 0) && top / s <= 10; }); }],
  // 10 and 100
  [/^(\d+) (more|less) than my number is (\d+)/, (q, s, way, n) => solve(0, 999, x => (way === 'more' ? x + +s : x - s) === +n)],
  [/^(\d+) and (\d+)\. How much more is the second/, (q, a, b) => b - a],
  [/^([\d?, ]+)\. You count in (\d+)s/, (q, row, s) => { const l = row.split(', '); return solve(0, 999, x => grow(l.map(n => n === '?' ? x : Number(n)), +s)); }],
  [/^What is (\d+) (more|less) than (\d+)\? Four/, (q, s, way, n) => says(q, way === 'more' ? +n + +s : n - s)],
  [/^You are on (\d+)\. You make one jump/, (q, n) => only(q, t => ![10, 100].includes(Math.abs(t - n)))],
  [/^How many jumps of 10 take you from (\d+) to (\d+)/, (q, a, b) => { let k = 0; for (let x = +a; x < b; x += 10) k++; return k; }],
  [/has (\d+) cards and gets a pack of (\d+)/, (q, n, s) => +n + +s],
  [/has (\d+) balloons and sells a pack of (\d+)/, (q, n, s) => n - s],
  // rows, rugs and recipes
  [/^A window has (\d+) square panes\. There are (\d+) rows/, (q, n, r) => n / r],
  [/has (\d+) rows of (\d+) squares\. \w+ colours one (half|quarter)/, (q, r, c, part) => r * c / (part === 'half' ? 2 : 4)],
  [/rope that is (\d+) m long\. \w+’s rope is (\d+) cm/, (q, m, cm) => m * 100 - cm],
  [/^A mat covers (\d+) square metres\. It is (\d+) m long/, (q, n, l) => n / l],
  [/^Pancakes for 2 people need (\d+) g of flour\. \w+ makes pancakes for (\d+)/, (q, n, k) => n / 2 * k],
  [/^Which garden bed covers the most/, q => { const size = t => numbers(t)[0] * numbers(t)[1], best = Math.max(...q.choices.map(c => size(c.text))); return only(q, t => size(t) === best); }],
  // places
  [/^(\d+) times my number is (\d+)/, (q, by, n) => n / by],
  [/has 10 boxes with (\d+) beads/, (q, c) => 10 * c],
  [/^How many tens make (\d+)/, (q, n) => n / 10],
  [/^What is (\d+) × (\d+)\? Four/, (q, a, b) => says(q, a * b)],
  [/^In three pairs the second number is 10 times/, q => only(q, t => numbers(t)[0] * 10 !== numbers(t)[1])],
  [/^A (\d) stands in the (\w+) place\. It moves to the (\w+) place/, (q, d, a, b) => { const w = { ones: 1, tens: 10, hundreds: 100 }; return w[b] / w[a]; }],
  // properties
  [/^(\d+) × (\d+) = (\d+)\. What is (\d+) × (\d+)/, (q, a, b, n, c, d) => { assert.ok(a * b === +n && a === d && b === c); return c * d; }],
  [/^(\d+) × (\d+) = (\d+) × \?\. What/, (q, a, b, c) => a * b / c],
  [/^(\d+) × (\d+) = (\d+) × 10 \+ (\d+) × \?/, (q, a, b, c, d) => (a * b - c * 10) / d],
  [/^(\d+) × 10 = (\d+) and (\d+) × (\d+) = (\d+)\. What is (\d+) × (\d+)/, (q, a, n, b, o, m, c, d) => { assert.ok(a * 10 === +n && b * o === +m); return c * d; }],
  [/^Which one is NOT the same as (.+)\?/, (q, s) => only(q, t => value(t) !== value(s))],
  [/^What is (\d+) × (\d+) × (\d+)\? Look/, (q, a, b, c) => a * b * c],
  [/^In which pair do you NOT get the same answer/, q => only(q, t => { const [a, b] = t.split(' and '); return value(a) !== value(b); })],
  [/^(\d+) × 9 = (\d+) × \? − (\d+)\./, (q, a, b, k) => (a * 9 + +k) / b],
  // in your head
  [/^(\d+) × \? = (\d+)\./, (q, a, n) => n / a],
  [/has (\d+) points\. That is (\d+) times as many/, (q, n, a) => n / a],
  [/^Two friends share (\d+) stickers/, (q, n) => solve(0, 999, x => x + x === +n)],
  [/^What is 4 × (\d+)\? Double/, (q, n) => 4 * n],
  [/find 9 × (\d+) and starts with 10 × (\d+) = (\d+)/, (q, a, b, n) => n - 9 * a],
  [/^Three of these make (\d+)\. Which one does NOT/, (q, n) => only(q, t => value(t) !== +n)],
  // machines
  [/^A machine (adds|takes away) (\d+)\. The number (\d+) comes out/, (q, way, k, out) => solve(0, 999, x => (way === 'adds' ? x + +k : x - k) === +out)],
  [/^A machine doubles a number and then adds (\d+)\. (\d+) goes in/, (q, k, n) => 2 * n + +k],
  [/^A machine adds (\d+) and then doubles\. (\d+) goes in/, (q, k, n) => 2 * (+n + +k)],
  [/^A machine always does the same thing\. (\d+) goes in and (\d+) comes out\. (\d+) goes in and (\d+) comes out\. Now (\d+)/, (q, a, x, b, y, c) => { assert.ok(x / a === y / b && x - a !== y - b); return c * x / a; }],
  [/What does the machine do/, q => { const l = numbers(q.text), pairs = [[l[0], l[1]], [l[2], l[3]], [l[4], l[5]]]; return only(q, t => pairs.every(([a, b]) => { const k = numbers(t)[0]; return (/^Add/.test(t) ? a + k : /^Take/.test(t) ? a - k : /^Times/.test(t) ? a * k : 2 * a) === b; })); }],
  [/^Start with (\d+)\. Take away (\d+) again and again\. Stop when you get a number under (\d+)/, (q, n, s, stop) => { let x = +n; while (x >= stop) x -= s; return x; }],
  [/^A machine multiplies every whole number by (\d+)\. Which number can NEVER/, (q, k) => only(q, t => t % k !== 0)],
  [/^Start with (\d+)\. Add (\d+)\. Do that (\d+) times/, (q, n, s, k) => { let x = +n; for (let i = 0; i < k; i++) x += +s; return x; }],
  [/^Start with (\d+)\. Double it again and again\. .* until you get (\d+)/, (q, n, end) => { let x = +n, k = 0; while (x < end) { x *= 2; k++; } assert.equal(x, +end); return k; }],
  // bigger groups
  [/^(\d+) boxes have the same number of crayons\. There are (\d+)/, (q, b, n) => n / b],
  [/works out (\d+) × (\d+)\. First comes (\d+) × (\d+) = (\d+)/, (q, a, b, t, c, n) => { assert.ok(b === c && t * c === +n); return a * b - n; }],
  [/^A ticket costs \$(\d+)\. \w+ has \$50 and buys (\d+)/, (q, c, k) => 50 - c * k],
  [/^(\d+) boxes have (\d+) pencils altogether\. Every box has (\d+)\. .* in (\d+) boxes/, (q, k, n, each, m) => { assert.equal(k * each, +n); return m * each; }],
  [/has (\d+) bags with (\d+) marbles in each\. \w+ has (\d+) bags with (\d+)/, (q, a, x, b, y) => a * x - b * y],
];
const used = new Set();
function answer(q) { const hits = RULES.map(([re], i) => re.test(q.text) ? i : -1).filter(i => i >= 0); assert.equal(hits.length, 1, `${hits.length} rules: ${q.text}`); used.add(hits[0]); return RULES[hits[0]][1](q, ...q.text.match(RULES[hits[0]][0]).slice(1)); }

for (const [id, list] of Object.entries(WAYS)) test(`${id}: ${list.length} more ways, 500 for every level, worked out again`, () => {
  const rng = seeded(id.length * 7919), places = [0, 0, 0, 0];
  list.forEach(([lo, hi, make], way) => {
    const texts = new Set();
    for (let level = lo; level <= hi; level++) for (let i = 0; i < 500; i++) {
      const made = make(rng, level);
      if (!made) continue;
      const q = told({ topic: TOPIC[id], ...made }), about = `${id} ${way}: ${q.text}`;
      texts.add(q.text + (q.choices ?? []).map(c => c.text).sort());
      assert.equal(q.answer, answer(q), about);
      assert.ok(MAP.topics.some(t => t.id === q.topic), q.topic);
      assert.doesNotMatch(JSON.stringify(q), /undefined|NaN|null/, about);
      if (q.choices) {
        assert.equal(q.choices.length, 4); assert.equal(new Set(q.choices.map(c => c.text)).size, 4, about); places[q.answer]++;
        q.choices.forEach((c, j) => assert.equal(Boolean(c.why), j !== q.answer, about));
      } else {
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 999, about);
        assert.ok(q.traps.length >= 2, `${q.traps.length} known mistakes: ${about}`);
        for (const [n, words] of q.traps) { assert.ok(n !== q.answer && n >= 0 && words, about); assert.equal(why(q, n), words); }
      }
      assert.ok(q.steps.length >= 2 && (!q.explain || q.explain.startsWith('<svg')), about);
      for (const line of q.text.split(/(?<=[.?]) /)) assert.ok(line.split(' ').length <= 22, line);
    }
    assert.ok(texts.size >= 5, `${id} ${way}: only ${texts.size} different questions`);
  });
  if (sum(places) > 200) for (const n of places) assert.ok(Math.abs(n / sum(places) - .25) < .08, String(places));
});
test('every rule is used', () => assert.deepEqual(RULES.filter((r, i) => !used.has(i)).map(r => String(r[0])), []));

test('the last step says the answer, in every kind at every level', () => {
  const rng = seeded(5);
  for (const k of MAKERS) for (let i = 0; i < 150; i++) {
    const q = k.make(rng, 1 + i % 3);
    if (q.form || q.dial !== undefined) continue;
    const a = q.choices ? q.choices[q.answer].text ?? `picture ${'ABCD'[q.answer]}` : String(q.answer), last = q.steps.at(-1).replace(/<[^>]*>/g, '');
    assert.ok(last.toLowerCase().replace(/\s/g, '').includes(a.toLowerCase().replace(/\s/g, '').replace(/\.$/, '')), `${q.text} = ${a}: ${last}`);
  }
});
test('the kinds that come most often: 12 directions or more, and at least half of the answers are typed', () => {
  const rng = seeded(6), nouns = new RegExp(`\\b(${NAMES.join('|')}|apples?|bananas?|mangoes|grapes|dogs?|cats?|fish|rabbits|soccer|netball|tennis|cricket|\\w+day|shells?|ball|kite|book|boat|drum|hat|cap|puzzle|game|star|flower|squares?|triangles?|circles|diamonds|crayons?|pencils?|jar|box|bus|album|train carriage|carriages|seats|photos|buttons|dollars|cents|note|coin|trip|film|lesson|swimming|bus|a|goes)\\b`, 'g');
  for (const id of Object.keys(WAYS)) {
    const kind = MAKERS.find(k => k.id === id), seen = new Set();
    for (let i = 0; i < 1500; i++) { const q = kind.make(rng, 1 + i % 3); seen.add((q.form ?? '') + q.text.replace(/[\d$:?,.]+/g, '#').replace(nouns, '_').replace(/[_# ]+/g, ' ')); }
    assert.ok(seen.size >= 12, `${id}: ${seen.size}`);
  }
  let typed = 0, all = 0;
  for (const id of ['tens', 'inhead', 'steps', 'times', 'life', 'mental']) { const kind = MAKERS.find(k => k.id === id); let t = 0; for (let i = 0; i < 600; i++) { const q = kind.make(rng, 1 + i % 3); t += !q.choices && !q.form; } typed += t; all += 600; assert.ok(t / 600 > .45, `${id}: ${t / 600}`); }
  assert.ok(typed / all > .5, String(typed / all));
});
test('a kind without more ways stays as it was, and questions that are done already are not touched', () => {
  const [k] = wrap([{ id: 'x', make: () => ({ text: 'a', answer: 4, steps: ['2 + 2 = 4.'] }) }]);
  assert.deepEqual(k.make(seeded(1), 1).steps, ['2 + 2 = 4.']);
  assert.deepEqual(told({ text: 'a', unit: 'c', answer: 4, steps: ['Count.'] }).steps, ['Count.', 'The answer is 4c.']);
  assert.deepEqual(told({ text: 'a', choices: [{ pic: 'x' }, { pic: 'y' }], answer: 1, steps: ['Look.'] }).steps, ['Look.', 'The answer is picture B.']);
});
