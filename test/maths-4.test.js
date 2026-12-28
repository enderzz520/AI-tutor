// Works every answer out again from the drawing and the words the child sees, never from the numbers the question was made with.
const test = require('node:test');
const assert = require('node:assert/strict');
const { KINDS } = require('../maths-4.js');
const { KINDS: OLDER, TOOLS } = require('../pictures.js');
const MAP = require('../data/map.js');

const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sum = list => list.reduce((a, b) => a + b, 0), all = (text, re) => [...text.matchAll(re)].map(m => m[1]);
const count = (svg, name) => all(svg, new RegExp(`(class="${name}")`, 'g')).length;
const labels = (svg, name) => all(svg, new RegExp(`class="${name}"[^>]*>([^<]*)<`, 'g'));
const numbers = text => (text.match(/\d+/g) ?? []).map(Number);
const cross = ([a, b], [c, d]) => a * d === b * c, asFraction = t => t.match(/(\d+)\/(\d+)/).slice(1).map(Number);
const hundredths = t => { const [, a, b] = t.match(/^(\d+)\.(\d+)$/); return Number(a) * 100 + Number(b.padEnd(2, '0').slice(0, 2)) + (b.length > 2 ? .5 : 0); };
const minutes = t => { const [, h, m, half] = t.match(/(\d+):(\d\d) (am|pm)/); return h % 12 * 60 + Number(m) + (half === 'pm' ? 720 : 0); };
const length = t => Number(t.match(/(\d+) hour/)?.[1] ?? 0) * 60 + Number(t.match(/(\d+) minutes/)?.[1] ?? 0);
// How far each angle is open, by the dot product of its two arms
function opened(svg) {
  const arms = [...svg.matchAll(/<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"[^>]*class="arm"/g)].map(m => m.slice(1).map(Number)).map(([a, b, c, d]) => [c - a, d - b]);
  return arms.filter((_, i) => i % 2 === 0).map((p, i) => { const q = arms[2 * i + 1]; return Math.round(Math.acos((p[0] * q[0] + p[1] * q[1]) / Math.hypot(...p) / Math.hypot(...q)) * 180 / Math.PI); });
}
const polygons = (svg, name) => all(svg, new RegExp(`(<polygon[^>]*class="${name}"[^>]*>)`, 'g')).map(p => p.match(/points="([^"]*)"/)[1].split(' ').map(x => x.split(',').map(Number)));
const area = p => Math.abs(sum(p.map(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return x * b - a * y; }))) / 2;
const only = (q, fits, read = c => c.pic ?? c.text) => { const hits = q.choices.map((c, i) => fits(read(c)) ? i : -1).filter(i => i >= 0); assert.equal(hits.length, 1, `${hits.length} right choices: ${q.text} ${q.choices.map(c => c.text)}`); return hits[0]; };
const most = (q, value, way = Math.max) => { const v = q.choices.map(c => value(c.pic ?? c.text)), best = way(...v); assert.equal(v.filter(x => x === best).length, 1, q.text); return v.indexOf(best); };
const mark = svg => { const at = Number(svg.match(/class="arrow" transform="translate\(([\d.]+)/)[1]), ends = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="\1" y2="([\d.]+)"/g)].map(m => Number(m[1])); return (at - Math.min(...ends)) / (Math.max(...ends) - Math.min(...ends)); };
const near = (a, b) => Math.abs(a - b) < .01;

// [the words of the question, the answer worked out from what is on the screen]
const RULES = [
  [/counters show/, q => { const n = sum(all(q.picture, /data-worth="(\d+)"/g).map(Number)); return only(q, t => Number(t) === n); }],
  [/^Look at the (\d) in (\d+)\. How much/, (q, [d, n]) => { const s = String(n); assert.equal(s.split(String(d)).length, 2, 'the digit is there once'); return only(q, t => Number(t) === d * 10 ** (3 - s.indexOf(d))); }],
  [/^Which sum makes (\d+)/, (q, [n]) => only(q, t => sum(numbers(t)) === n)],
  [/^How many (?:ten|hundred)s make (\d+)/, (q, [n]) => n / (q.unit === 'tens' ? 10 : 100)],
  [/^What number is the arrow/, q => { const [a, b] = labels(q.picture, 'tick').map(Number); return only(q, t => near((t - a) / (b - a), mark(q.picture))); }],
  [/^Which number is closest to (\d+)/, (q, [n]) => most(q, t => Math.abs(t - n), Math.min)],
  [/^Which number is the (biggest|smallest)/, q => most(q, t => t.includes('.') ? hundredths(t) : Number(t), /biggest/.test(q.text) ? Math.max : Math.min)],
  [/^\d+ rows of (\d+) make \d+\. How many dots/, (q, [each]) => { const n = numbers(q.text); assert.equal(n[0] * n[1], n[2]); assert.equal(n[4], each); assert.equal(count(q.picture, 'dot'), n[3] * each); return count(q.picture, 'dot'); }],
  [/^There are \d+ \w+\. Every \w+ has/, q => { const held = all(q.picture, /class="holder">.*?<text[^>]*>(\d+)</g).map(Number); assert.deepEqual([held.length, held[0]], numbers(q.text)); return sum(held); }],
  [/^\d+ \w+ go into/, q => { const [n, each] = numbers(q.text); let left = n, g = 0; while (left > 0) { left -= each; g++; } assert.equal(left, 0); return g; }],
  [/^What number is missing/, q => { const [a, , x, , b] = labels(q.picture, 'card'); assert.equal(x, '?'); return only({ choices: Array.from({ length: 13 }, (_, i) => ({ text: i })), text: q.text }, i => a * i === Number(b)); }],
  [/^One [a-z ]+ has \d+/, q => { const [n, by] = numbers(q.text); assert.equal(sum(labels(q.picture, 'part-of').map(Number)), n); assert.equal(labels(q.picture, 'by')[0], `×${by}`); return sum(Array(by).fill(n)); }],
  [/^Which one is the same as (\d+) × (\d+)/, (q, [n, by]) => only(q, t => sum(t.split(' + ').map(x => numbers(x).reduce((a, b) => a * b))) === n * by)],
  [/shares these (\d+) \w+ into (\d+)/, (q, [n, d]) => { assert.equal(count(q.picture, 'thing'), n); let left = n; while (left >= d) left -= d; return /left over/.test(q.text) ? left : (n - left) / d; }],
  [/ puts (\d+) in every/, q => { const [n, d] = numbers(q.text); assert.deepEqual([labels(q.picture, 'total')[0], labels(q.picture, 'size')[0]].map(Number), [n, d]); return /full/.test(q.text) ? Math.floor(n / d) : n % d; }],
  [/How many (?:boats|tents|pages)/, q => Math.ceil(Number(labels(q.picture, 'total')[0]) / Number(labels(q.picture, 'size')[0]))],
  [/has (\d+) eggs\. A carton holds (\d+)/, (q, [n, d]) => { let k = 0; while ((n + k) % d) k++; return k; }],
  [/^What fraction of the bar is (not )?coloured|^The bar is cut into equal/, q => { const on = count(q.picture, 'cell on'), off = count(q.picture, 'cell'); return only(q, t => cross(asFraction(t), [/not/.test(q.text) ? off : on, on + off])); }],
  [/^A pie is cut/, q => { const [by, a, b] = numbers(q.text); assert.equal(count(q.picture, 'cell'), by); return only(q, t => cross(asFraction(t), [by - a - b, by])); }],
  [/^This bar is (\d+)\/(\d+) coloured/, (q, [a, b]) => { const f = svg => [count(svg, 'cell on'), count(svg, 'cell') + count(svg, 'cell on')]; assert.deepEqual(f(q.picture), [a, b]); return only(q, s => cross(f(s), [a, b])); }],
  [/^The two bars are the same length.* (\d+)\/(\d+)\?/, (q, [a, b]) => { const cells = count(q.picture, 'cell') + count(q.picture, 'cell on') - b; assert.equal(a * cells % b, 0); return a * cells / b; }],
  [/^These two fractions/, q => { const [a, b, c, d] = labels(q.picture, 'frac').map(Number); return Number.isNaN(a) ? c * b / d : a * d / b; }],
  [/^Count in tenths/, q => only(q, t => { const [a, b] = asFraction(t); return near(a / b, mark(q.picture)); })],
  [/^Every bar is one whole/, q => count(q.picture, 'cell on')],
  [/^10 children share (\d+)/, (q, [n]) => { assert.equal(count(q.picture, 'whole'), n); return only(q, t => cross(asFraction(t), [n, 10])); }],
  [/^This bar is one whole/, q => only(q, t => near(hundredths(t) / 100, count(q.picture, 'cell on') / 10))],
  [/^The big square/, q => { assert.equal(count(q.picture, 'hundredth on') + count(q.picture, 'hundredth'), 100); return only(q, t => hundredths(t) === count(q.picture, 'hundredth on')); }],
  [/all the way around/, q => { // the side with the biggest number says how long 1 cm is in the drawing
    const [p] = polygons(q.picture, 'shape'), long = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }), shown = labels(q.picture, 'side').map(t => parseInt(t)), one = Math.max(...long) / Math.max(...shown);
    const sides = long.map(x => Math.round(x / one)); for (const n of shown) assert.ok(sides.includes(n)); assert.equal(shown.length, sides.length - (/no number/.test(q.text) ? 2 : /rectangle/.test(q.text) ? 2 : 0)); return sum(sides); }],
  [/does this shape cover/, q => sum([...polygons(q.picture, 'full'), ...polygons(q.picture, 'halfway')].map(area)) / 38 ** 2],
  [/^Some tiles/, q => { const w = Number(q.picture.match(/width="([\d.]+)" height="([\d.]+)"[^>]*class="floor"/)[1]), h = Number(q.picture.match(/width="([\d.]+)" height="([\d.]+)"[^>]*class="floor"/)[2]); assert.equal(count(q.picture, 'full'), (w + h) / 38 - 1); return Math.round(w * h / 38 ** 2); }],
  [/^Which angle is open the (widest|least)/, q => most(q, s => opened(s)[0], /widest/.test(q.text) ? Math.max : Math.min)],
  [/^Which angle below/, q => only(q, s => Math.abs(opened(s)[0] - opened(q.picture)[0]) < 3)],
  [/^A right angle is like/, q => { const d = opened(q.picture)[0]; assert.ok(d === 90 || Math.abs(d - 90) >= 20); return only(q, t => t.startsWith(d < 90 ? 'Smaller' : d > 90 ? 'Bigger' : 'The same')); }],
  [/^An (obtuse|acute) angle/, q => only(q, s => /obtuse/.test(q.text) ? opened(s)[0] > 92 : opened(s)[0] < 88)],
  [/^Put the angles in order/, q => { const d = opened(q.picture); return only(q, t => t.split(', ').map(x => d['ABC'.indexOf(x)]).every((x, i, l) => !i || l[i - 1] < x)); }],
  [/goes for (\d+) hours?\. When/, (q, [h]) => only(q, t => minutes(t) === minutes(q.text) + h * 60)],
  [/starts at (?:.*) and ends at/, q => { const [from, to] = all(q.text, /(\d+:\d\d [ap]m)/g).map(minutes), rest = Number(q.text.match(/break of (\d+)/)?.[1] ?? 0); assert.deepEqual(labels(q.picture, 'screen').map(minutes), [from, to]); assert.ok(from < 720 && to > 720); return only(q, t => length(t) === to - from - rest); }],
  [/already has/, q => { const [g, n, k] = numbers(q.text); return Array.from({ length: g }, () => n).reduce((a, b) => a + b, k); }],
  [/^A hall has/, q => sum(all(q.picture, /<text[^>]*>(\d+)</g).map(Number))],
  [/times as many as/, q => { const [n, g] = numbers(q.text); return n * (g + 1); }],
  [/^A shop has/, q => { const [a, b, c] = numbers(q.text); return a + c - b; }],
  [/^Farm A has/, q => { const [a, k] = numbers(q.text); return 2 * a + (/fewer/.test(q.text) ? -k : k); }],
  [/^A school wants/, q => { const [goal, a, b] = numbers(q.text); return goal - b - a; }],
  [/burn/, q => { const [n, k, g] = numbers(q.text); assert.equal((n - k) % g, 0); return (n - k) / g; }],
  [/packs of \d+ bread rolls/, q => { const [p, n, d] = numbers(q.text); let left = p * n, plates = 0; while (left >= d) { left -= d; plates++; } assert.ok(left && left !== plates); return /filled\?$/.test(q.text) && /plates can be filled\?/.test(q.text) && !/left/.test(q.text) ? plates : left; }],
  [/pays with/, q => { const [n, each, pen, note] = numbers(q.text); return note - pen - n * each; }],
];
function solve(q) { const [re, work] = RULES.find(([re]) => re.test(q.text)) ?? assert.fail(`no rule: ${q.text}`); return work(q, q.text.match(re).slice(1).map(x => Number.isNaN(Number(x)) ? x : Number(x))); }

const used = new Set();
for (const kind of KINDS) for (const level of [1, 2, 3]) test(`${kind.id} ${level}: 200 for every knowledge point, worked out again`, () => {
  const rng = seeded(level * 1000 + KINDS.indexOf(kind)), asked = {};
  for (let i = 0; i < 20000 && (Object.keys(asked).length < kind.topics.length || Object.values(asked).some(n => n < 200)); i++) {
    const q = kind.make(rng, level);
    assert.ok(kind.topics.includes(q.topic));
    asked[q.topic] = (asked[q.topic] ?? 0) + 1;
    used.add(RULES.findIndex(([re]) => re.test(q.text)));
    assert.equal(q.answer, solve(q), `${q.text} ${q.steps.join(' ')}`);
    if (q.choices) {
      const shown = q.choices.map(c => c.pic ?? c.text);
      assert.equal(new Set(shown).size, shown.length, q.text);
      assert.equal(shown.length, /like the corner of a page/.test(q.text) ? 3 : 4, q.text);
      assert.ok(q.answer >= 0 && q.answer < shown.length);
    } else assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 999 && typeof q.unit === 'string', 'fits on the keys');
    assert.ok(q.steps.length >= 2 && q.explain.startsWith('<svg') && !/NaN|undefined|null/.test(JSON.stringify(q)), q.text);
    // Short enough for a child of 7, and never a word about school years
    for (const line of q.text.split(/(?<=[.?]) /)) assert.ok(line.split(' ').length <= 20, line);
    assert.doesNotMatch([q.text, q.unit, ...q.steps, ...(q.choices ?? []).map(c => c.text ?? '')].join(' '), /\byear\b|\bgrade\b|\bmath\b|\bcolor\b|\bcenter\b/i);
    for (const name of q.text.match(/\b(?!It\b)[A-Z][a-z]+(?= (?:has|buys|bakes|picks|shares|eats|puts|pays|fills|already))/g) ?? []) assert.ok(TOOLS.NAMES.includes(name), name);
  }
  assert.deepEqual(Object.keys(asked).sort(), [...kind.topics].sort(), 'every knowledge point has questions at this level');
});

test('the right choice is in every place about as often', () => {
  for (const kind of KINDS) for (const level of [1, 2, 3]) {
    const rng = seeded(level + 50), places = { 3: [0, 0, 0], 4: [0, 0, 0, 0] };
    for (let i = 0; i < 1500; i++) { const q = kind.make(rng, level); if (q.choices) places[q.choices.length][q.answer]++; }
    for (const [n, list] of Object.entries(places)) if (sum(list) > 150) for (const x of list) assert.ok(Math.abs(x / sum(list) - 1 / n) < .09, `${kind.id} ${level}: ${list}`);
  }
});

test('every kind and point is new, on the map, and has its codes', () => {
  const byId = Object.fromEntries(MAP.topics.map(t => [t.id, t])), older = new Set(OLDER.flatMap(k => k.topics)), ids = KINDS.flatMap(k => k.topics);
  assert.equal(KINDS.length, 10);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(KINDS.every(k => !OLDER.some(o => o.id === k.id) && k.codes.length && /[一-鿿]/.test(k.name)));
  for (const k of KINDS) for (const id of k.topics) { assert.ok(byId[id] && !older.has(id), id); assert.ok(byId[id].level >= 3); assert.ok(byId[id].codes.some(c => k.codes.includes(c)), byId[id].name); }
  assert.equal(used.size, RULES.length, `rules never used: ${RULES.filter((_, i) => !used.has(i)).map(r => r[0])}`);
});
