// Works every answer out again from the drawing and the words the child sees, never from the numbers the question was made with.
const test = require('node:test');
const assert = require('node:assert/strict');
const { KINDS, why } = require('../maths-more.js');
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
  const m = say.match(/^(.*) thousand(?: and (.*))?$/);
  if (m) return chunk(m[1]) * 1000 + (m[2] ? chunk(m[2]) : 0);
  return chunk(say);
}
const UNIT = { pencil: 'cm', crayon: 'cm', book: 'cm', door: 'm', room: 'm', path: 'm', apple: 'g', muffin: 'g', tomato: 'g', 'school bag': 'kg', dog: 'kg', watermelon: 'kg', cup: 'mL', glass: 'mL', bottle: 'mL', bucket: 'L', 'watering can': 'L', tub: 'L', 'cold morning': '°C', 'warm afternoon': '°C', 'hot day': '°C' };
const SHARE = { 2: 'a half', 3: 'a third', 4: 'a quarter' };
const FAIR = { 2: 'Yes, they are halves', 3: 'Yes, they are thirds', 4: 'Yes, they are quarters' };
const stepsOf = q => { for (const card of labels(q.picture, 'step')) assert.ok(q.text.toLowerCase().includes(card.replace(/\.$/, '').toLowerCase()), card + ' :: ' + q.text); };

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
  [/Which one is the same as (\d+) × (\d+)/, (q, [a, b]) => pick(q, t => value(t) === a * b)],
  [/Which one equals (.+)\?/, (q, [expr]) => { const goal = value(expr); return pick(q, t => value(t) === goal); }],
  [/What is (\d+) × (\d+) × (\d+)/, (q, [a, b, c]) => { assert.equal(charts(q.picture).length, 0); for (const n of [a, b, c]) assert.ok(q.picture.includes(`>${n}<`)); return numeric(q, a * b * c); }],
  [/What is (\d+) × (\d+)/, (q, [a, b]) => { const found = charts(q.picture); if (found.length) assert.deepEqual(found, [b]); else assert.ok(q.picture.includes(`>${a}<`) && q.picture.includes(`>${b}<`)); return numeric(q, a * b); }],
  [/What is (\d+) ÷ (\d+)/, (q, [a, b]) => {
    const found = charts(q.picture);
    let left = a, groups = 0;
    while (left >= b) { left -= b; groups++; }
    assert.equal(left, 0);
    if (found.length === 2) { assert.deepEqual(found, [a, b]); assert.ok(groups === 10 || groups === 100); }
    else assert.deepEqual(found, [a]);
    return numeric(q, groups);
  }],
  [/The (\d) in (\d+) is how many times the (\d) in (\d+)/, (q, [d, big, again, small]) => {
    assert.equal(d, again);
    assert.equal(String(big).split(String(d)).length, 2);
    assert.equal(String(small).split(String(d)).length, 2);
    assert.deepEqual(charts(q.picture), [big, small]);
    const times = big / small;
    assert.ok(times === 10 || times === 100);
    return numeric(q, times);
  }],
  [/says an? (.+) is about (\d+) (\S+)\. Which one should it say/, (q, [thing, n, said]) => {
    assert.equal(labels(q.picture, 'thing')[0], thing);
    assert.equal(labels(q.picture, 'shown')[0], String(n));
    assert.equal(labels(q.picture, 'claim')[0], said);
    assert.notEqual(UNIT[thing], said);
    return pick(q, t => t === `${n} ${UNIT[thing]}`);
  }],
  [/^(?:A|An) (.+?) (?:is about|weighs about|holds about) (\d+) ___/, (q, [thing, n]) => {
    assert.equal(labels(q.picture, 'thing')[0], thing);
    assert.equal(labels(q.picture, 'shown')[0], String(n));
    return pick(q, t => t === UNIT[thing]);
  }],
  [/How many squares does this shape cover/, q => numeric(q, count(q.picture, 'cell'))],
  [/Which is longer, (.+) or (.+)\?/, (q, [a, b]) => {
    assert.deepEqual(labels(q.picture, 'end'), [a, b]);
    const widths = [...q.picture.matchAll(/width="([\d.]+)"[^>]*class="bar"/g)].map(m => Number(m[1]));
    const [A, B] = [cm(a), cm(b)];
    if (A === B) assert.equal(widths[0], widths[1]);
    else {
      assert.equal(widths[0] > widths[1], A > B);
      const [long, short] = [Math.max(widths[0], widths[1]), Math.min(widths[0], widths[1])];
      assert.ok(short * 2 <= long, `the shorter bar is obvious: ${short} and ${long}`);
    }
    return pick(q, t => t === (A === B ? 'They are the same' : A > B ? a : b));
  }],
  [/How many centimetres is (\d+) m/, (q, [n]) => { assert.equal(labels(q.picture, 'shown')[0], `${n} m`); return numeric(q, n * 100); }],
  [/How many metres is (\d+) cm/, (q, [n]) => { assert.equal(labels(q.picture, 'shown')[0], `${n} cm`); assert.equal(n % 100, 0); return numeric(q, n / 100); }],
  [/There are (\d+) rows of (\d+) chairs\. Each chair has (\d+) books/, (q, [r, c, b]) => { assert.equal(count(q.picture, 'chair'), r * c); return numeric(q, r * c * b); }],
  [/A rug is (\d+) m long and (\d+) m wide/, (q, [w, h]) => { assert.equal(count(q.picture, 'cell'), w * h); assert.notEqual(w * h, 2 * (w + h)); return numeric(q, w * h); }],
  [/A recipe needs (\d+) g of flour\. (\w+) makes double/, (q, [n, name]) => { assert.ok(TOOLS.NAMES.includes(name)); assert.equal(labels(q.picture, 'shown')[0], `${n} g`); return numeric(q, n * 2); }],
  [/There are (\d+) apples\. Half of them are red/, (q, [n]) => { assert.equal(count(q.picture, 'apple'), n); assert.equal(count(q.picture, 'red'), n / 2); return numeric(q, n / 2); }],
  [/Start with (\d+)\. Add (\d+)\. Double it/, (q, [n, a]) => { stepsOf(q); return numeric(q, (n + a) * 2); }],
  [/Start with (\d+)\. Double it\. Add (\d+) once more/, (q, [n]) => { stepsOf(q); return numeric(q, n * 3); }],
  [/Start with (\d+)\. Double it\. Add (\d+)\./, (q, [n, a]) => { stepsOf(q); return numeric(q, n * 2 + a); }],
  [/Start with (\d+)\. If it is more than (\d+), take away (\d+)\. If it is not, add (\d+)/, (q, [n, cut, sub, add]) => { stepsOf(q); return numeric(q, n > cut ? n - sub : n + add); }],
  [/Start with (\d+)\. Do this two times/, (q, [n]) => { stepsOf(q); let x = n; for (let i = 0; i < 2; i++) x = x % 2 ? x + 1 : x / 2; return numeric(q, x); }],
  [/I doubled a number, then added (\d+), and got (\d+)/, (q, [add, got]) => { stepsOf(q); assert.equal((got - add) % 2, 0); return numeric(q, (got - add) / 2); }],
  [/Which number is the (biggest|smallest)/, (q, [way]) => {
    const nums = labels(q.picture, 'n').map(plain);
    const choices = q.choices.map(c => plain(c.text));
    assert.deepEqual(nums.slice().sort((a, b) => a - b), choices.slice().sort((a, b) => a - b));
    const best = (way === 'biggest' ? Math.max : Math.min)(...nums);
    assert.equal(nums.filter(n => n === best).length, 1);
    return choices.indexOf(best);
  }],
  [/Which number is (.+)\?/, (q, [say]) => { const n = readWords(say); assert.deepEqual(charts(q.picture), [n]); return pick(q, t => plain(t) === n); }],
  [/What number do the boxes show/, q => { const [n] = charts(q.picture); assert.ok(String(n).includes('0')); return pick(q, t => plain(t) === n); }],
];
function solve(q) {
  const hit = RULES.find(([re]) => re.test(q.text)) ?? assert.fail('no rule: ' + q.text);
  return hit[1](q, (q.text.match(hit[0]) ?? []).slice(1).map(x => /^-?\d+$/.test(x) ? Number(x) : x));
}

const used = new Set(), ALLOW = new Set(['The', 'Look', 'What', 'Which', 'How', 'Are', 'Start', 'Count', 'Double', 'Add', 'If', 'Do', 'There', 'Each', 'Half', 'An']);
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
    for (const line of q.text.split(/(?<=[.?]) /)) assert.ok(line.split(' ').length <= 20, line);
    assert.doesNotMatch([q.text, q.unit, ...q.steps, ...(q.choices ?? []).map(c => c.text)].join(' '), /\byear\b|\bgrade\b|\bmath\b|\bcolor\b|\bcenter\b|\bcentimeters?\b|\bmeters?\b|\bliters?\b/i);
    assert.doesNotMatch(q.text, /\d,\d/);
    for (const name of q.text.match(/\b[A-Z][a-z]+\b/g) ?? []) assert.ok(TOOLS.NAMES.includes(name) || ALLOW.has(name), name + ' in ' + q.text);
  }
  assert.equal(asked[kind.topics[0]], 200);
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
