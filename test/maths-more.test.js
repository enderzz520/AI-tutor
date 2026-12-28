// Works every answer out again from the drawing and the words the child sees, never from the numbers the question was made with.
const test = require('node:test');
const assert = require('node:assert/strict');
const { KINDS, why, bigWrongs } = require('../maths-more.js');
const { KINDS: PICTURE_KINDS, TOOLS } = require('../pictures.js');
const { KINDS: NEXT } = require('../maths-4.js');
const { KINDS: GAPS } = require('../maths-2.js');
const MAP = require('../data/map.js');

const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const all = (text, re) => [...text.matchAll(re)].map(m => m[1]);
const labels = (svg, name) => all(svg, new RegExp(`class="${name}"[^>]*>([^<]*)`, 'g'));
const count = (svg, name) => all(svg, new RegExp(`(class="${name}")`, 'g')).length;
const polygons = (svg, name) => all(svg, new RegExp(`(<polygon[^>]*class="${name}"[^>]*>)`, 'g')).map(p => p.match(/points="([^"]*)"/)[1].split(' ').map(x => x.split(',').map(Number)));
const area = p => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;
const sameSize = polys => { const areas = polys.map(area), big = Math.max(...areas); return polys.length > 0 && areas.every(a => Math.abs(a - areas[0]) / big < .02); };
const charts = svg => {
  const map = new Map();
  for (const m of svg.matchAll(/data-worth="(\d+)" data-chart="(\d+)" class="digit"[^>]*>(\d+)</g)) map.set(m[2], (map.get(m[2]) ?? 0) + Number(m[3]) * Number(m[1]));
  return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([, n]) => n);
};
const plain = t => Number(String(t).replace(/ /g, ''));
const grouped = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const pictTexts = svg => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);
const pick = (q, fits) => { const hits = q.choices.map((c, i) => fits(c.text) ? i : -1).filter(i => i >= 0); assert.equal(hits.length, 1, `${hits.length} right choices: ${q.text} [${q.choices.map(c => c.text)}]`); return hits[0]; };
const numeric = (q, n) => q.choices ? pick(q, t => plain(t) === n) : n;
const cm = t => { const [n, u] = t.split(' '); return (u === 'm' ? 100 : 1) * Number(n); };

// Standard precedence, so + and − wait for × and ÷. The questions are built by splitting on + first.
function value(t) {
  const s = String(t).replace(/ /g, '');
  let i = 0;
  const factor = () => { let n = ''; while (/\d/.test(s[i])) n += s[i++]; if (!n) throw new Error('bad ' + t); return Number(n); };
  const term = () => { let n = factor(); while (s[i] === '×' || s[i] === '÷') { const op = s[i++]; const b = factor(); n = op === '×' ? n * b : n / b; } return n; };
  let n = term();
  while (s[i] === '+' || s[i] === '−') { const op = s[i++]; const b = term(); n = op === '+' ? n + b : n - b; }
  if (i !== s.length) throw new Error('left over in ' + t);
  return n;
}
const SMALL = Object.fromEntries(['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'].map((w, i) => [w, i + 1]));
const TENS = Object.fromEntries(['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'].map((w, i) => [w, (i + 2) * 10]));
function chunk(s) {
  const hundred = s.match(/^(one|two|three|four|five|six|seven|eight|nine) hundred(?: and (.*))?$/);
  if (hundred) return SMALL[hundred[1]] * 100 + (hundred[2] ? chunk(hundred[2]) : 0);
  const tens = s.match(/^(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:-(.*))?$/);
  if (tens) return TENS[tens[1]] + (tens[2] ? SMALL[tens[2]] : 0);
  if (!(s in SMALL)) throw new Error('cannot read ' + s);
  return SMALL[s];
}
function readWords(say) {
  if (say === 'one million') return 1000000;
  const m = say.match(/^(.*) thousand(?:, (.*)| and (.*))?$/);
  if (m) return chunk(m[1]) * 1000 + ((m[2] || m[3]) ? chunk(m[2] || m[3]) : 0);
  return chunk(say);
}
const UNIT = { pencil: 'cm', crayon: 'cm', book: 'cm', door: 'm', room: 'm', path: 'm', apple: 'g', muffin: 'g', tomato: 'g', 'school bag': 'kg', dog: 'kg', watermelon: 'kg', cup: 'mL', glass: 'mL', bottle: 'mL', bucket: 'L', 'watering can': 'L', tub: 'L', 'cold morning': '°C', 'warm afternoon': '°C', 'hot day': '°C' };
const TAIL = { pencil: 'long', crayon: 'long', book: 'long', door: 'tall', room: 'wide', path: 'long' };
const circles = svg => (svg.match(/<circle /g) || []).length;
const showBig = n => { const s = String(n); return s.length >= 5 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s; };
const COLOUR = /^(?:none|#[0-9a-fA-F]{3}|#[0-9a-fA-F]{4}|#[0-9a-fA-F]{6}|#[0-9a-fA-F]{8})$/;
const PAIR = { cm: 'm', m: 'cm', g: 'kg', kg: 'g', mL: 'L', L: 'mL' };
const SHARE = { 2: 'a half', 3: 'a third', 4: 'a quarter', 8: 'an eighth' };
const FAIR = { 2: 'Yes, they are halves', 3: 'Yes, they are thirds', 4: 'Yes, they are quarters', 8: 'Yes, they are eighths' };
const stepsOf = q => {
  const cards = labels(q.picture, 'step'), name = q.picture.match(/aria-label="([^"]*)"/)[1];
  assert.ok(cards.length >= 2, q.text);
  for (const card of cards) assert.ok(name.includes(card), card + ' :: ' + name);
  return cards;
};
function followAnswer(cards) {
  const start = cards[0].match(/^Start with (\d+)\.$/);
  assert.ok(start, cards.join(' | '));
  let x = Number(start[1]);
  if (cards[1] === 'Do this two times:') {
    assert.deepEqual(cards.slice(2), ['If the number is even, halve it.', 'If it is odd, add 1.']);
    const once = v => v % 2 ? v + 1 : v / 2;
    return once(once(x));
  }
  for (let i = 1; i < cards.length; i++) {
    const c = cards[i], addMore = c.match(/^Add (\d+) once more\.$/), add = c.match(/^Add (\d+)\.$/), take = c.match(/^If it is more than (\d+), take away (\d+)\.$/);
    if (c === 'Double it.') x *= 2;
    else if (addMore) { assert.equal(Number(addMore[1]), Number(start[1])); x += Number(addMore[1]); }
    else if (add) x += Number(add[1]);
    else if (take) {
      const next = cards[++i].match(/^If it is not, add (\d+)\.$/);
      assert.ok(next, cards.join(' | '));
      x = x > Number(take[1]) ? x - Number(take[2]) : x + Number(next[1]);
    } else assert.fail('bad step ' + c);
  }
  return x;
}

const RULES = [
  [/The numbers go (up|down) by 3/, (q, [dir]) => {
    const shown = labels(q.picture, 'n'), gap = shown.indexOf('?'), step = dir === 'up' ? 3 : -3;
    const nums = shown.map(t => t === '?' ? null : Number(t));
    for (let i = 1; i < nums.length; i++) if (nums[i] != null && nums[i - 1] != null) assert.equal(nums[i] - nums[i - 1], step);
    return numeric(q, nums[gap - 1] + step);
  }],
  [/Start at (\d+)\. Count (on|back) two jumps of 3/, (q, [start, way]) => {
    const mark = way === 'on' ? '+3' : '−3';
    assert.deepEqual(labels(q.picture, 'n').filter(t => t !== '?'), [String(start)]);
    assert.equal([...q.picture.matchAll(/>(\+3|−3)</g)].map(m => m[1]).filter(m => m === mark).length, 2);
    return numeric(q, start + (way === 'on' ? 6 : -6));
  }],
  [/The parts are the same size/, q => { const p = polygons(q.picture, 'part'); assert.ok(sameSize(p) && SHARE[p.length]); return pick(q, t => t === SHARE[p.length]); }],
  [/Are the parts of this shape the same size/, q => { const p = polygons(q.picture, 'part'), fair = sameSize(p); return pick(q, t => t === (fair ? FAIR[p.length] : 'No, they are not the same size')); }],
  [/Look at both shapes/, q => {
    const left = polygons(q.picture, 'a'), right = polygons(q.picture, 'b');
    const quarters = p => p.length === 4 && sameSize(p), L = quarters(left), R = quarters(right);
    const sentence = L && R ? 'Both show quarters' : L ? 'Only the first shows quarters' : R ? 'Only the second shows quarters' : 'Neither shows quarters';
    return pick(q, t => t === sentence);
  }],
  [/What is (10|100) (more|less) than (\d+)/, (q, [step, dir, n]) => { assert.deepEqual(charts(q.picture), [n]); return numeric(q, n + (dir === 'more' ? step : -step)); }],
  [/(Add|Take) 100 (?:to|from) (\d+), then (?:add|take) 10/, (q, [way, n]) => { assert.deepEqual(charts(q.picture), [n]); return numeric(q, n + (way === 'Add' ? 110 : -110)); }],
  [/Which one is the same as (\d+) × (\d+)/, (q, [a, b]) => pick(q, t => value(t) === a * b)],
  [/Which one equals (.+)\?/, (q, [expr]) => { const goal = value(expr); return pick(q, t => value(t) === goal); }],
  [/What fraction is coloured/, q => {
    const on = polygons(q.picture, 'on'), off = polygons(q.picture, 'off');
    assert.ok(on.length && off.length && sameSize([...on, ...off]), q.text);
    return pick(q, t => t === `${on.length}/${on.length + off.length}`);
  }],
  [/What is (\d+) × (\d+) × (\d+)/, (q, [a, b, c]) => {
    const found = charts(q.picture), answer = a * b * c;
    if (found.length) assert.ok([a, b, c].includes(found[0]), q.text);
    assert.ok(!pictTexts(q.picture).includes(String(answer)), q.text);
    return numeric(q, answer);
  }],
  [/What is (\d+) × (\d+) ÷ (\d+)/, (q, [a, b, c]) => {
    assert.equal(a * b % c, 0, q.text);
    const answer = a * b / c, found = charts(q.picture);
    if (found.length) assert.ok([a, b, c].includes(found[0]), q.text);
    assert.ok(!pictTexts(q.picture).includes(String(answer)), q.text);
    return numeric(q, answer);
  }],
  [/What is 10 times (\d+)/, (q, [n]) => {
    assert.deepEqual(charts(q.picture), [n]);
    assert.ok(!pictTexts(q.picture).includes(String(n * 10)), q.text);
    return numeric(q, n * 10);
  }],
  [/What is (\d+) × (\d+)/, (q, [a, b]) => {
    const found = charts(q.picture), answer = a * b, texts = pictTexts(q.picture);
    if (b === 0) assert.equal(count(q.picture, 'plate'), a, q.text);
    else if (b === 1) assert.equal(circles(q.picture), a, q.text);
    else if (found.length) assert.ok(found.length === 1 && (found[0] === a || found[0] === b), `${found} ${q.text}`);
    assert.ok(!texts.includes(String(answer)), q.text);
    return numeric(q, answer);
  }],
  [/(\d[\d ]*) is (\d[\d ]*) ÷ what/, (q, [small, big]) => {
    const S = plain(small), B = plain(big);
    assert.equal(B % S, 0, q.text);
    const answer = B / S;
    assert.ok(answer === 10 || answer === 100 || answer === 1000, q.text);
    assert.deepEqual(charts(q.picture), [B]);
    assert.ok(!pictTexts(q.picture).includes(String(answer)), q.text);
    return numeric(q, answer);
  }],
  [/What is (\d[\d ]*) ÷ (\d[\d ]*)/, (q, [as, bs]) => {
    const a = plain(as), b = plain(bs), texts = pictTexts(q.picture);
    let left = a, groups = 0;
    while (left >= b) { left -= b; groups++; }
    assert.equal(left, 0, q.text);
    const found = charts(q.picture);
    if (found.length === 2) { assert.deepEqual(found, [a, b]); assert.ok(groups === 10 || groups === 100 || groups === 1000, q.text); }
    else if (found.length === 1) assert.deepEqual(found, [a]);
    // A digit of the number being divided may match the answer. That is not the answer written out.
    if (!(String(groups).length === 1 && String(a).includes(String(groups)))) assert.ok(!texts.includes(String(groups)), q.text);
    return numeric(q, groups);
  }],
  [/The (\d) in (\d[\d ]*) is how many times the (\d) in (\d[\d ]*)/, (q, [d, big, again, small]) => {
    const B = plain(big), S = plain(small);
    assert.equal(d, again);
    assert.equal(String(B).split(String(d)).length, 2);
    assert.equal(String(S).split(String(d)).length, 2);
    assert.deepEqual(charts(q.picture), [B, S]);
    const times = B / S;
    assert.ok(times === 10 || times === 100 || times === 1000, q.text);
    return numeric(q, times);
  }],
  [/says an? (.+) (holds about|weighs about|is about) (\d+) (\S+)(?: (long|tall|wide))?\. Which one should it say/, (q, [thing, verb, n, said, tail]) => {
    assert.equal(labels(q.picture, 'thing')[0], thing);
    assert.equal(labels(q.picture, 'shown')[0], String(n));
    assert.equal(labels(q.picture, 'claim')[0], said);
    const unit = UNIT[thing];
    assert.notEqual(unit, said);
    if (unit === 'mL' || unit === 'L') {
      assert.equal(verb, 'holds about', q.text);
      assert.ok(said !== 'g' && said !== 'kg', q.text);
      for (const c of q.choices) assert.doesNotMatch(c.text, /(?:^|\s)(?:g|kg)$/, c.text);
    } else if (unit === 'g' || unit === 'kg') assert.equal(verb, 'weighs about', q.text);
    else if (unit === 'cm' || unit === 'm') { assert.equal(verb, 'is about', q.text); assert.equal(tail, TAIL[thing], q.text); }
    else { assert.equal(verb, 'is about', q.text); assert.equal(tail, undefined, q.text); }
    assert.ok(!q.choices.some(c => c.text === `${n} ${said}`), q.text);
    return pick(q, t => t === `${n} ${unit}`);
  }],
  [/Which sentence is right/, q => {
    const thing = labels(q.picture, 'thing')[0], n = labels(q.picture, 'shown')[0], unit = UNIT[thing];
    const article = /^[aeiou]/.test(thing) ? 'An' : 'A';
    const expect = unit === 'mL' || unit === 'L' ? `${article} ${thing} holds about ${n} ${unit}`
      : unit === 'g' || unit === 'kg' ? `${article} ${thing} weighs about ${n} ${unit}`
        : unit === 'cm' || unit === 'm' ? `${article} ${thing} is about ${n} ${unit} ${TAIL[thing]}`
          : `${article} ${thing} is about ${n} ${unit}`;
    if (unit === 'mL' || unit === 'L') for (const c of q.choices) assert.doesNotMatch(c.text, /\d+ (?:g|kg)\b/, c.text + ' :: ' + q.text);
    return pick(q, t => t === expect);
  }],
  [/^(?:A|An) (.+?) (?:is about|weighs about|holds about) (\d+) ___/, (q, [thing, n]) => {
    assert.equal(labels(q.picture, 'thing')[0], thing);
    assert.equal(labels(q.picture, 'shown')[0], String(n));
    const unit = UNIT[thing], partner = PAIR[unit];
    if (unit === 'mL' || unit === 'L') {
      assert.match(q.text, /holds about/, q.text);
      // A child could think of the weight of the water. The jug says what is measured, so g and kg are wrong and worth thinking about.
      assert.match(q.text, /of water\. We measure the water with a jug\./, q.text);
      assert.ok(q.choices.some(c => c.text === 'g') && q.choices.some(c => c.text === partner), q.text);
    }
    if (partner) assert.ok(q.choices.some(c => c.text === partner), q.text);
    return pick(q, t => t === unit);
  }],
  [/How many squares does this shape cover/, q => numeric(q, count(q.picture, 'cell'))],
  [/Which is the longest, (.+), (.+) or (.+)\?/, (q, [a, b, c]) => {
    assert.ok(!q.picture.includes('class="bar"'), q.text);
    assert.ok(pictTexts(q.picture).includes('1 m = 100 cm'), q.text);
    const items = [a, b, c].map(t => ({ t, cm: cm(t) }));
    assert.equal(new Set(items.map(i => i.t)).size, 3, q.text);
    const max = Math.max(...items.map(i => i.cm));
    const winners = items.filter(i => i.cm === max);
    assert.equal(winners.length, 1, q.text);
    assert.ok(q.choices.some(ch => ch.text === 'They are all the same'), q.text);
    for (const ch of q.choices) assert.ok(items.some(i => i.t === ch.text) || ch.text === 'They are all the same', ch.text);
    return pick(q, t => t === winners[0].t);
  }],
  [/How many centimetres is (\d+) m/, (q, [n]) => { assert.equal(labels(q.picture, 'shown')[0], `${n} m`); return numeric(q, n * 100); }],
  [/How many metres is (\d+) cm/, (q, [n]) => { assert.equal(labels(q.picture, 'shown')[0], `${n} cm`); assert.equal(n % 100, 0); return numeric(q, n / 100); }],
  [/There are (\d+) rows of (\d+) chairs\. Each chair has (\d+) books/, (q, [r, c, b]) => { assert.equal(count(q.picture, 'chair'), r * c); return numeric(q, r * c * b); }],
  [/A rug is (\d+) m long and (\d+) m wide/, (q, [w, h]) => {
    assert.equal(count(q.picture, 'cell'), 0, q.text);
    assert.ok(q.picture.includes(`>${w} m<`) && q.picture.includes(`>${h} m<`), q.text);
    assert.notEqual(w * h, 2 * (w + h));
    return numeric(q, w * h);
  }],
  [/A recipe needs (\d+) g of flour\. (\w+) makes double/, (q, [n, name]) => { assert.ok(TOOLS.NAMES.includes(name)); assert.equal(labels(q.picture, 'shown')[0], `${n} g`); return numeric(q, n * 2); }],
  [/Follow the steps\. What do you have\?/, q => numeric(q, followAnswer(stepsOf(q)))],
  [/Follow the steps\. What did I start with\?/, q => {
    const cards = stepsOf(q);
    assert.equal(cards[0], 'Doubled a number.');
    const add = Number(cards[1].match(/^Added (\d+)\.$/)[1]), got = Number(cards[2].match(/^Got (\d+)\.$/)[1]);
    assert.equal((got - add) % 2, 0);
    return numeric(q, (got - add) / 2);
  }],
  [/Which number is the (biggest|smallest)/, (q, [way]) => {
    const nums = labels(q.picture, 'n').map(plain);
    assert.equal(new Set(nums.map(n => String(n).length)).size, 1, q.text);
    assert.ok(nums.map(String).every(s => s[0] === String(nums[0])[0]), q.text);
    const choices = q.choices.map(c => plain(c.text));
    assert.deepEqual(nums.slice().sort((a, b) => a - b), choices.slice().sort((a, b) => a - b));
    const best = (way === 'biggest' ? Math.max : Math.min)(...nums);
    assert.equal(nums.filter(n => n === best).length, 1);
    return choices.indexOf(best);
  }],
  [/Which list goes from (smallest to biggest|biggest to smallest)/, (q, [way]) => {
    const nums = labels(q.picture, 'n').map(plain);
    assert.equal(nums.length, 3, q.text);
    assert.ok(q.choices.every(c => c.text.split(', ').length === 3), q.text);
    assert.equal(q.steps.length, 2, q.text);
    assert.ok(q.steps[1].split(', ').length === 3, q.text);
    assert.equal(new Set(nums.map(n => String(n).length)).size, 1, q.text);
    assert.ok(nums.map(String).every(s => s[0] === String(nums[0])[0]), q.text);
    const sorted = nums.slice().sort((a, b) => way.startsWith('smallest') ? a - b : b - a);
    return pick(q, t => t === sorted.map(showBig).join(', '));
  }],
  [/Which number is 10 times (\d+)/, (q, [d]) => {
    assert.deepEqual(charts(q.picture), [d]);
    assert.ok(!pictTexts(q.picture).includes(String(d * 10)), q.text);
    return numeric(q, d * 10);
  }],
  [/Which number is (.+)\?/, (q, [say]) => {
    const n = readWords(say), rest = n % 1000;
    assert.equal(charts(q.picture).length, 0, q.text);
    assert.equal(count(q.picture, 'digit'), 0, q.text);
    if (n >= 1000 && n < 1000000 && rest >= 100) assert.match(say, /thousand, /);
    if (n >= 1000 && n < 1000000 && rest > 0 && rest < 100) assert.match(say, /thousand and /);
    assert.doesNotMatch(say, /thousand and (?:one|two|three|four|five|six|seven|eight|nine) hundred/);
    return pick(q, t => plain(t) === n);
  }],
  [/What number do the boxes show/, q => { const [n] = charts(q.picture); assert.ok(String(n).includes('0')); return pick(q, t => plain(t) === n); }],
];
function solve(q) {
  const hit = RULES.find(([re]) => re.test(q.text)) ?? assert.fail('no rule: ' + q.text);
  return hit[1](q, (q.text.match(hit[0]) ?? []).slice(1).map(x => /^-?\d+$/.test(x) ? Number(x) : x));
}

const used = new Set(), ALLOW = new Set(['The', 'Look', 'What', 'Which', 'How', 'Are', 'Start', 'Count', 'Double', 'Add', 'If', 'Do', 'There', 'Each', 'Half', 'An', 'Follow', 'Take', 'We']);
for (const kind of KINDS) for (const level of [1, 2, 3]) test(`${kind.id} ${level}: 200 questions, worked out again`, () => {
  const rng = seeded(level * 1000 + KINDS.indexOf(kind)), asked = {};
  for (let i = 0; i < 20000 && (asked[kind.topics[0]] ?? 0) < 200; i++) {
    const q = kind.make(rng, level);
    assert.ok(kind.topics.includes(q.topic));
    asked[q.topic] = (asked[q.topic] ?? 0) + 1;
    used.add(RULES.findIndex(([re]) => re.test(q.text)));
    const expect = solve(q);
    assert.equal(q.answer, expect, `${q.text} ${q.steps.join(' ')}`);
    if (q.choices) {
      const shown = q.choices.map(c => c.text);
      assert.equal(new Set(shown).size, shown.length, q.text);
      assert.equal(shown.length, 4, q.text);
      assert.equal(why(q, q.answer), '');
      q.choices.forEach((c, i) => { if (i !== q.answer) { assert.ok(c.why && !/^The answer is/.test(c.why), c.text); assert.equal(why(q, i), c.why); } });
    } else {
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 999 && typeof q.unit === 'string', q.text);
      assert.equal(why(q, q.answer), '');
      assert.ok(q.traps.length >= 3, q.text);
      for (const [k, v] of q.traps) assert.equal(why(q, k), v);
    }
    assert.ok(q.picture.startsWith('<svg') && q.steps.length >= 2 && q.explain.startsWith('<svg') && !/NaN|undefined/.test(JSON.stringify(q)), q.text);
    assert.ok([q.picture, q.explain].every(pic => /<(?:circle|ellipse|rect|path|polygon|polyline|line|text)\b/.test(pic)), `empty picture: ${q.text}`);
    for (const pic of [q.picture, q.explain]) for (const m of pic.matchAll(/\b(?:fill|stroke)="([^"]*)"/g)) assert.match(m[1], COLOUR, `${m[1]} in ${q.text}`);
    if (/[×÷]/.test(q.text)) assert.ok(!q.picture.includes('class="hop"'), q.text);
    for (const line of q.text.split(/(?<=[.?]) /)) assert.ok(line.split(' ').length <= 20, line);
    assert.doesNotMatch([q.text, q.unit, ...q.steps, ...(q.choices ?? []).map(c => c.text)].join(' '), /\byear\b|\bgrade\b|\bmath\b|\bcolor\b|\bcenter\b|\bcentimeters?\b|\bmeters?\b|\bliters?\b/i);
    assert.doesNotMatch(q.text, /\d,\d/);
    const drawn = pictTexts(q.picture);
    // The answer may be written on the picture only when the child is counting objects, comparing sizes, or reading the digits the question asks for.
    // A digit of the number being divided may match the answer by chance. The place boxes still show that number.
    const showsAnswer = /How many squares does this shape cover|Which number is the (biggest|smallest)|What number do the boxes show/.test(q.text);
    const answerText = q.choices ? q.choices[q.answer].text : String(q.answer);
    const digitOfIt = /÷/.test(q.text) && /^\d$/.test(answerText) && labels(q.picture, 'digit').includes(answerText);
    if (!showsAnswer && !digitOfIt) assert.ok(!drawn.includes(answerText), `${answerText} is written on the picture for: ${q.text}`);
    for (const text of [q.text, ...q.steps, ...(q.choices ?? []).map(c => c.text), ...drawn]) {
      for (const raw of text.match(/\d(?:[ \d]*\d)?/g) || []) {
        const digits = raw.replace(/ /g, '');
        if (digits.length >= 5) assert.equal(raw, grouped(Number(digits)), `${raw} in ${q.text}`);
        if (digits.length === 4) assert.equal(raw, digits, `a four-digit number stays unspaced: ${raw} in ${q.text}`);
      }
    }
    for (const name of q.text.match(/\b[A-Z][a-z]+\b/g) ?? []) assert.ok(TOOLS.NAMES.includes(name) || ALLOW.has(name), name + ' in ' + q.text);
  }
  assert.equal(asked[kind.topics[0]], 200);
});

test('every number from 1 001 to 1 000 000 has three wrong choices, and each reason is true', () => {
  const tens = ['', 'ten', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  // [the reason, the wrong numbers it is true for]
  const REASONS = [
    [/^A zero is missing, so the other digits slide across\.$/, n => [...String(n)].flatMap((d, i, all) => d === '0' ? [Number(all.toSpliced(i, 1).join(''))] : [])],
    [/^An extra zero on the end makes the number 10 times bigger\.$/, n => [n * 10]],
    [/^(\d) is in the ones place\. You moved it to the tens\.$/, (n, d) => n % 1000 === +d ? [n - d + d * 10] : []],
    [/^(\d) is in the ones place\. You moved it to the hundreds\.$/, (n, d) => n % 1000 === +d ? [n - d + d * 100] : []],
    [/^(\w+) is (\d) tens?\. You wrote it as (\d) hundreds?\.$/, (n, word, d, h) => word.toLowerCase() === tens[d] && d === h && n % 1000 === d * 10 ? [n - d * 10 + d * 100] : []],
    [/^(\w+) needs a zero on the end\. You wrote (\d) ones?\.$/, (n, word, d) => word.toLowerCase() === tens[d] && n % 1000 === d * 10 ? [n - d * 10 + +d] : []],
    [/^You dropped two zeros\.$/, n => [n / 100]],
    [/^You dropped a zero, so this is 10 times too small\.$/, n => [n / 10]],
    [/^That is one more than the number\.$/, n => [n + 1]],
    [/^That is one less than the number\.$/, n => [n - 1]],
    [/^You added 1 ten\. Read the digits as they are\.$/, n => [n + 10]],
    [/^You took away 1 ten\. Read the digits as they are\.$/, n => [n - 10]],
  ];
  const used = new Set(), bad = [];
  for (let n = 1001; n < 1000000; n++) {
    const wrongs = bigWrongs(n), seen = new Set([n]);
    for (const [v, reason] of wrongs) {
      const at = REASONS.findIndex(([re]) => re.test(reason));
      if (at < 0 || !Number.isInteger(v) || v < 0 || v > 1000000 || !REASONS[at][1](n, ...reason.match(REASONS[at][0]).slice(1)).includes(v)) bad.push(`${n}: ${v} ${reason}`);
      used.add(at);
      seen.add(v);
    }
    if (wrongs.length < 3 || seen.size !== wrongs.length + 1) bad.push(`${n}: ${wrongs.map(([v]) => v)}`);
  }
  assert.deepEqual([bad.length, bad.slice(0, 12)], [0, []]);
  assert.deepEqual(REASONS.filter((_, i) => !used.has(i)).map(([re]) => re.source), []);
  // One million has its own wrong choices. These rolls lead to it.
  const rolls = [0, 0], rest = seeded(1), q = KINDS.find(k => k.id === 'big').make(() => rolls.shift() ?? rest(), 2);
  assert.equal(q.text, 'Which number is one million?');
  const reasons = { '100 000': 'A hundred thousand has five zeros. A million has six.', '10 000': 'Ten thousand is much smaller than a million.', '999 999': 'That is one less than a million.', '1 000 000': undefined };
  assert.deepEqual(Object.fromEntries(q.choices.map(c => [c.text, c.why])), reasons);
  assert.equal(q.choices[q.answer].text, '1 000 000');
});

test('level 2 number names stay short in the first step', () => {
  const kind = KINDS.find(k => k.id === 'big'), rng = seeded(77);
  let seen = 0;
  for (let i = 0; i < 4000 && seen < 80; i++) {
    const q = kind.make(rng, 2), say = q.text.match(/^Which number is (?!10 times )(.+)\?$/);
    if (!say || say[1] === 'one million') continue;
    seen++;
    // "seven hundred and seventy-seven thousand." is the longest thousands line. The old line repeated the whole name and wrapped onto a fifth line.
    assert.ok(q.steps[0].length <= 41, q.steps[0]);
  }
  assert.ok(seen >= 80);
});

test('levels do not share a question, and most kinds have 30 or more', () => {
  const counts = {};
  for (const kind of KINDS) {
    const sets = [1, 2, 3].map(level => {
      const rng = seeded(level * 333 + kind.id.length * 17), seen = new Set();
      for (let i = 0; i < 2000; i++) {
        const q = kind.make(rng, level);
        const ans = q.choices ? q.choices[q.answer].text : String(q.answer);
        seen.add(`${q.text}\n${ans}\n${q.picture}`);
      }
      counts[`${kind.id} ${level}`] = seen.size;
      if (kind.id !== 'threes' && kind.id !== 'shares') assert.ok(seen.size >= 30, `${kind.id} ${level} has ${seen.size}`);
      return seen;
    });
    for (const sig of sets[0]) assert.ok(!sets[1].has(sig), `${kind.id} level 1 also appears at level 2`);
    for (const sig of sets[1]) assert.ok(!sets[2].has(sig), `${kind.id} level 2 also appears at level 3`);
  }
  console.log(counts);
});

test('place-value answers are not mostly one number', () => {
  const kind = KINDS.find(k => k.id === 'places');
  for (const level of [1, 2, 3]) {
    const rng = seeded(level * 91), counts = new Map();
    for (let i = 0; i < 600; i++) {
      const q = kind.make(rng, level);
      const ans = q.choices ? q.choices[q.answer].text : String(q.answer);
      counts.set(ans, (counts.get(ans) ?? 0) + 1);
    }
    const top = Math.max(...counts.values());
    assert.ok(top / 600 <= 1 / 3 + 0.02, `places ${level} top answer ${top}/600`);
  }
});

test('the right choice is in every place about as often', () => {
  for (const kind of KINDS) for (const level of [1, 2, 3]) {
    const rng = seeded(level + 50), places = [0, 0, 0, 0];
    let n = 0;
    for (let i = 0; i < 1500; i++) { const q = kind.make(rng, level); if (q.choices) { places[q.answer]++; n++; } }
    if (n > 150) for (const x of places) assert.ok(Math.abs(x / n - .25) < .09, `${kind.id} ${level}: ${places}`);
  }
});

test('every kind is new, on the map, and keeps the map level and codes', () => {
  const byId = Object.fromEntries(MAP.topics.map(t => [t.id, t]));
  const taken = new Set([...PICTURE_KINDS, ...NEXT, ...GAPS].map(k => k.id));
  assert.deepEqual(KINDS.map(k => k.id), ['threes', 'shares', 'tens', 'props', 'mental', 'rightunit', 'life', 'follow', 'places', 'big']);
  for (const k of KINDS) {
    assert.equal(k.topics.length, 1);
    assert.ok(!taken.has(k.id) && /[一-鿿]/.test(k.name));
    const topic = byId[k.topics[0]];
    assert.ok(topic, k.topics[0]);
    assert.ok(k.id === 'places' ? topic.level === 4 : topic.level === 2 || topic.level === 3, topic.id);
    assert.deepEqual([...k.codes].sort(), [...topic.codes].sort(), topic.name);
  }
  assert.equal(used.size, RULES.length, `rules never used: ${RULES.filter((_, i) => !used.has(i)).map(r => r[0])}`);
});

test('a wrong answer is followed by one more of the same point and level', () => {
  const C = require('../core.js');
  const shown = q => JSON.stringify((q.choices || []).map(c => c.text ?? c.pic).sort());
  const same = (a, b) => a.text === b.text && (a.picture || '') === (b.picture || '') && shown(a) === shown(b);
  const START = '2027-02-01';
  for (const kind of KINDS) for (const lv of [1, 2, 3]) {
    const q = kind.make(seeded(lv * 17 + kind.id.length), lv), s = C.newState();
    s.placement.done = true; s.placement.date = '2026-12-01';
    s.log.push({ date: START, seconds: 0, done: false, kind: 'practice', door: 'maths' });
    s.session = { date: START, door: 'maths', kind: 'practice', pos: 0, items: [{ kind: 'made', id: q.topic, level: lv, ...q }], at: 0 };
    C.record(s, false, START);
    C.next(s, START, seeded(1));
    const extra = s.session && s.session.items[1];
    assert.equal(extra && extra.again, true, `${kind.id} ${lv}`);
    assert.deepEqual([extra.kind, extra.id, extra.level], ['made', q.topic, lv]);
    assert.ok(!same(extra, q), `${kind.id} ${lv}`);
  }
});
