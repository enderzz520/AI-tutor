// Works every answer out again from the drawing and the words the child sees, never from the numbers the question was made with.
const test = require('node:test');
const assert = require('node:assert/strict');
const { KINDS } = require('../maths-2.js');
const { KINDS: NEAR, why } = require('../maths-3.js');
const { KINDS: OLDER, TOOLS, verdict } = require('../pictures.js');
const { KINDS: LATER } = require('../maths-4.js');
const MAP = require('../data/map.js');

const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sum = list => list.reduce((a, b) => a + b, 0), all = (text, re) => [...text.matchAll(re)].map(m => m[1]);
const count = (svg, name) => all(svg, new RegExp(`(class="${name}")`, 'g')).length;
const labels = (svg, name) => all(svg, new RegExp(`class="${name}"[^>]*>([^<]*)<`, 'g'));
const numbers = text => (text.match(/\d+/g) ?? []).map(Number);
const near = (a, b) => Math.abs(a - b) < 1e-6;
const only = (q, fits) => { const hits = q.choices.map((c, i) => fits(c.pic ?? c.text) ? i : -1).filter(i => i >= 0); assert.equal(hits.length, 1, `${hits.length} right choices: ${q.text} ${q.choices.map(c => c.text)}`); return hits[0]; };
const says = (q, text) => only(q, t => t === text);
const value = t => { const [a, b = 1] = t.split('/').map(Number); return a / b; };
const width = (svg, name) => Number(svg.match(new RegExp(`width="([\\d.]+)"[^>]*class="${name}"`))[1]);
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---------- A sum on the page ----------
// The numbers and signs in reading order. A fraction is one entry: [top, bottom]
function row(svg) {
  const list = [];
  for (const [, name, text] of svg.matchAll(/class="(top|bottom|whole|sign)"[^>]*>([^<]*)</g)) name === 'bottom' ? list.push([list.pop(), text]) : list.push(text);
  return list;
}
const DO = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
// Is it true with this in the place of the question mark? From left to right: no sum here mixes × with +
function isTrue(list, x) {
  const put = t => t === '?' ? x : t, at = list.indexOf('='), num = t => Array.isArray(t) ? put(t[0]) / put(t[1]) : Number(put(t));
  const side = s => { let v = num(s[0]); for (let i = 1; i < s.length; i += 2) v = DO[put(s[i])](v, num(s[i + 1])); return v; };
  return near(side(list.slice(0, at)), side(list.slice(at + 1)));
}
function byTrying(q) {
  const list = row(q.picture);
  if (q.choices) return only(q, t => isTrue(list, t in DO ? t : value(t)));
  const fits = Array.from({ length: 1000 }, (_, i) => i).filter(i => isTrue(list, i));
  assert.equal(fits.length, 1, `${fits.length} numbers fit: ${list}`);
  return fits[0];
}
const trueSum = t => { const [a, s, b, , c] = t.split(' '); return near(DO[s](Number(a), Number(b)), Number(c)); };

// ---------- Lines ----------
const rays = (svg, name) => [...svg.matchAll(new RegExp(`<line x1="([\\d.-]+)" y1="([\\d.-]+)" x2="([\\d.-]+)" y2="([\\d.-]+)"[^>]*class="${name}"(?: data-name="(.)")?`, 'g'))].map(([, a, b, c, d, id]) => ({ id, way: [c - a, d - b], long: Math.hypot(c - a, d - b) }));
const angle = (p, q) => Math.acos(Math.min(1, Math.abs(p[0] * q[0] + p[1] * q[1]) / Math.hypot(...p) / Math.hypot(...q))) * 180 / Math.PI;
// Two lines are clearly parallel, clearly square, or clearly neither: a child must be able to see it
function meet(p, q) { const d = angle(p, q); if (d < 1) return 'parallel'; if (d > 89) return 'perpendicular'; assert.ok(d >= 15 && d <= 75, `too close to call: ${d}`); return 'neither'; }
const sides = svg => { const p = svg.match(/<polygon points="([^"]*)"[^>]*class="shape"/)[1].split(' ').map(x => x.split(',').map(Number)); return p.map(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; return [c - a, d - b]; }); };

// ---------- Displays ----------
// { Apples: 5, ... } from the heights of the columns and the scale next to them
function columns(svg) {
  const part = svg.slice(svg.search(/<text[^>]*class="tick"/)), ticks = [...part.matchAll(/<text x="[\d.]+" y="([\d.]+)"[^>]*class="tick">(\d+)</g)].map(m => [Number(m[1]), Number(m[2])]);
  const [[y0, v0], [y1, v1]] = ticks, one = (y0 - y1) / (v1 - v0), heights = all(part, /height="([\d.]+)"[^>]*class="bar"/g).map(Number);
  return Object.fromEntries(labels(part, 'cat').slice(0, heights.length).map((c, i) => [c, Math.round(heights[i] / one)]));
}
// The same from the rows of a tally table or a picture graph
function rows(svg) {
  const key = Number(svg.match(/class="key">= (\d+)/)?.[1] ?? 1);
  return Object.fromEntries(svg.split('<g class="row">').slice(1).map(r => [labels(r, 'cat')[0], count(r, 'stroke') + key * count(r, 'whole')]));
}
const written = svg => { const v = labels(svg, 'value'), c = labels(svg, 'cat'); return Object.fromEntries(v.map((x, i) => [c[i], x])); };

const SENTENCES = { 'All of them are even.': l => l.every(n => n % 2 === 0), 'All of them are odd.': l => l.every(n => n % 2), 'They all end in 0 or 5.': l => l.every(n => /[05]$/.test(n)), 'They all end in 0.': l => l.every(n => /0$/.test(n)),
  'The digits always add up to 9.': l => l.every(n => sum([...String(n)].map(Number)) === 9), 'They go odd, even, odd, even.': l => l.every((n, i) => n % 2 !== i % 2) };

// [the words of the question, the answer worked out from what is on the screen]
const RULES = [
  [/^(What is [\d/]+ [+−]|[\d/?]+ [+−×÷=] .*What number is missing|What whole number is this|Which sign is missing|Work it out in your head|Do one step after)/, q => {
    if (/^(What is|\d)/.test(q.text)) assert.deepEqual((q.text.match(/\d+/g) ?? []).sort(), (q.picture.replace(/<[^>]*>/g, ' ').match(/\d+/g) ?? []).sort(), 'the words and the picture have the same sum');
    return byTrying(q);
  }],
  // the same bottom number
  [/^(\d+)\/(\d+) of this bar is blue\. How many more/, (q, [a, d]) => { assert.deepEqual([count(q.picture, 'cell blue'), count(q.picture, 'cell blue') + count(q.picture, 'cell white')], [a, d]); return count(q.picture, 'cell white'); }],
  [/^(\d+)\/(\d+) of the bar is blue and (\d+)\/\d+ is yellow/, (q, [a, d, b]) => { const [x, y, z] = ['blue', 'yellow', 'white'].map(c => count(q.picture, `cell ${c}`)); assert.deepEqual([x, y, x + y + z], [a, b, d]); return only(q, t => near(value(t), (x + y) / d)); }],
  [/ eats .* is left\?/, q => { const [a, b] = q.text.match(/\d+\/\d+/g).map(value); return only(q, t => near(value(t), 1 - a - b)); }],
  // whole numbers as fractions
  [/^Each bar is one whole.* in (\d+) whole bars/, (q, [n]) => { assert.equal(new Set(all(q.picture, /translate\(\d+ ([\d.]+)\)/g)).size, n); return count(q.picture, 'cell on'); }],
  [/^This bar is cut into/, q => { const n = count(q.picture, 'cell on'); assert.equal(count(q.picture, 'cell white'), 0); return says(q, `${n}/${n}`); }],
  [/^Every jump on this line/, q => { const at = Number(q.picture.match(/class="arrow" transform="translate\(([\d.]+)/)[1]), ends = [...q.picture.matchAll(/<line x1="([\d.]+)" y1="[\d.]+" x2="\1"/g)].map(m => Number(m[1])), lo = Math.min(...ends), hi = Math.max(...ends), top = Number(labels(q.picture, 'tick').at(-1)); return only(q, t => Math.abs(value(t) - (at - lo) / (hi - lo) * top) < .01); }],
  [/^Which fraction is the same as (\d+)/, (q, [n]) => { assert.equal(count(q.picture, 'cell whole'), n); return only(q, t => near(value(t), n)); }],
  [/^Which of these fractions is the same as a whole/, q => only(q, t => Number.isInteger(value(t)))],
  // small units
  [/measures the same table.* (biggest|smallest) number/, (q, [end]) => { const list = [...q.picture.matchAll(/width="([\d.]+)"[^>]*class="unit" data-name="([^"]+)"/g)].map(m => [Number(m[1]), m[2]]).sort((a, b) => a[0] - b[0]); assert.equal(list.length, 4); return says(q, (end === 'biggest' ? list[0] : list[3])[1]); }],
  [/^The ribbon is (\d+) long sticks long.* as long as (\d+) short/, (q, [n, k]) => { const [r, l, s] = ['ribbon', 'long', 'short'].map(c => width(q.picture, c)); assert.ok(Math.abs(r / l - n) < .05 && Math.abs(l / s - k) < .05); return Math.round(r / s); }],
  [/^(\w+) and (\w+) measure the same bench.* (shorter|longer) sticks/, (q, [a, b, way]) => { const [x, y] = labels(q.picture, 'count').map(t => parseInt(t)); assert.deepEqual([x, y], numbers(q.text)); return says(q, (way === 'shorter') === (x > y) ? a : b); }],
  [/^It takes (\d+) /, (q, [n]) => { assert.equal(count(q.picture, 'long'), n); return only(q, t => Number(t) > n); }],
  [/^A rope is (\d+) metres long/, (q, [n]) => { assert.equal(count(q.picture, 'long'), n); return sum(Array(n).fill(100)); }],
  [/^The ribbon is measured with/, q => { const [r, l, s] = ['ribbon', 'long', 'short'].map(c => width(q.picture, c)), n = Math.round(r / s), over = r / l % 1; assert.ok(Math.abs(r / s - n) < .05 && over > .15 && over < .85); return says(q, `${n} short stick${n === 1 ? '' : 's'}`); }],
  [/^A desk is (\d+) .* as long as (\d+) /, (q, [n, k]) => { assert.equal(count(q.picture, 'short'), n); assert.ok(Math.abs(width(q.picture, 'long') / width(q.picture, 'short') - k) < .1); let left = n, times = 0; while (left > 0) { left -= k; times++; } assert.equal(left, 0); return times; }],
  // parallel and perpendicular
  [/^Which line is (horizontal|vertical)\?/, (q, [want]) => only(q, s => { const [{ way: [x, y] }] = rays(s, 'ray'); const lean = angle([x, y], [1, 0]); assert.ok(lean < 1 || lean > 89 || lean > 15 && lean < 75); return want === 'horizontal' ? lean < 1 : lean > 89; })],
  [/^Which two lines are (parallel|perpendicular)/, (q, [want]) => only(q, s => { const [a, b] = rays(s, 'ray'); assert.ok(Math.max(a.long, b.long) / Math.min(a.long, b.long) > 1.2, 'one line is longer'); return meet(a.way, b.way) === want; })],
  [/^Which line is (parallel|perpendicular) to the red/, (q, [want]) => { const [red] = rays(q.picture, 'red'), others = rays(q.picture, 'other'); assert.equal(others.length, 4); assert.ok(angle(red.way, [1, 0]) > 10 && angle(red.way, [0, 1]) > 10, 'the red line leans'); return only(q, t => meet(others.find(o => `Line ${o.id}` === t).way, red.way) === want); }],
  [/^How many pairs of parallel sides/, q => { const s = sides(q.picture); return sum(s.map((a, i) => s.slice(i + 1).filter(b => angle(a, b) < 1).length)); }],
  [/^At how many corners/, q => { const s = sides(q.picture); return s.filter((a, i) => angle(a, s[(i + 1) % s.length]) > 89).length; }],
  // rows and columns
  [/^Rows go across/, q => { const y = all(q.picture, /cy="([\d.]+)"/g), r = new Set(y).size; assert.equal(y.length % r, 0); return says(q, `${r} rows of ${y.length / r}`); }],
  [/^Every row has the same number of dots/, q => count(q.picture, 'dot')],
  [/^Paint covers/, q => { const spill = q.picture.match(/translate\((\d+) (\d+)\)"><rect [^>]*class="spill"/).slice(1).map(Number); assert.ok(spill.every(n => n > 52 && n < 100), 'the first row and the first column can be seen'); return count(q.picture, 'tile'); }],
  [/^There are (\d+) .* Every row has (\d+)/, (q, [n, c]) => { assert.equal(count(q.picture, 'dot'), c); let left = n, r = 0; while (left > 0) { left -= c; r++; } assert.equal(left, 0); return r; }],
  [/^(\d+) rows of (\d+) make a number/, (q, [a, b]) => only(q, s => count(s, 'dot') === a * b)],
  [/^(\d+) \w+ are put in (\d+) equal rows/, (q, [n, r]) => Array.from({ length: n }, (_, i) => i % r).filter(x => x === 0).length],
  [/^The picture shows the .* (One|Two) more/, (q, [k]) => { const y = all(q.picture, /cy="([\d.]+)"/g); return y.length + y.length / new Set(y).size * (k === 'One' ? 1 : 2); }],
  // the signs
  [/^Which sum matches the picture/, q => { const g = count(q.picture, 'group'), n = count(q.picture, 'thing'); return says(q, `${g} × ${n / g} = ${n}`); }],
  [/^(\d+) \w+ are shared equally onto (\d+) plates/, (q, [n, g]) => { assert.deepEqual([count(q.picture, 'thing'), count(q.picture, 'group')], [n, g]); return says(q, `${n} ÷ ${g} = ${n / g}`); }],
  [/^Which one is the same as (\d+) × (\d+)/, (q, [a, b]) => only(q, t => sum(t.split(' + ').map(Number)) === a * b)],
  [/ are shared by (\d+) children.* does the (\d+) tell you/, (q, [g, x]) => only(q, t => x === g ? t === 'How many children there are' : /each child gets$/.test(t) && count(q.picture, 'thing') / g === x)],
  [/Which sum is true/, q => only(q, trueSum)],
  // three digits
  [/^Start with (\d+)\. (Add|Take away) (\d+) (hundred|ten|one)s?\./, (q, [n, way, k, what]) => { assert.deepEqual(numbers(q.picture.replace(/<[^>]*>/g, ' ')).join(''), String(n)); for (let i = 0; i < k; i++) n += (way === 'Add' ? 1 : -1) * { hundred: 100, ten: 10, one: 1 }[what]; return n; }],
  // the times tables
  [/^This is a piece of the times table/, q => { const [a, d, p] = ['across', 'down', 'product'].map(c => labels(q.picture, c)), i = p.indexOf('?'); p.forEach((x, k) => assert.ok(k === i || Number(x) === a[k % a.length] * d[Math.floor(k / a.length)])); return a[i % a.length] * d[Math.floor(i / a.length)]; }],
  [/^The (\d+) times table goes on/, (q, [t]) => { const l = labels(q.picture, 'listed').map(Number); assert.deepEqual(l, l.map((_, i) => (i + 1) * t)); return only(q, x => Number(x) % l[0] === 0); }],
  [/^Look at the (\d+) times table.* What is (\d+) × (\d+)/, (q, [, b, k]) => { assert.ok(!labels(q.picture, 'across').map(Number).includes(k), 'the answer is not there to read'); return b * k; }],
  [/^These numbers are in the/, q => { const l = labels(q.picture, 'listed').map(Number); return only(q, t => SENTENCES[t](l)); }],
  [/^(\d+) × (\d+) = (\d+)\. Use this to find (\d+) × (\d+)/, (q, [a, b, n, z, c]) => { assert.deepEqual([count(q.picture, 'dot'), b], [n, c]); return n + (z - a) * n / a; }],
  [/^Which one has an (odd|even) answer/, (q, [want]) => only(q, t => numbers(t).reduce((a, b) => a * b) % 2 === (want === 'odd' ? 1 : 0))],
  // two displays
  [/^Both displays should show/, q => { const a = rows(q.picture), b = columns(q.picture), odd = Object.keys(b).filter(c => a[c] !== b[c]); assert.equal(odd.length, 1); return says(q, odd[0]); }],
  [/^The column graph (?:should show|shows) the same.* column for (\w+) be/, (q, [c]) => { const a = rows(q.picture), b = columns(q.picture); assert.equal(b[c], 0); for (const x in b) assert.ok(x === c || a[x] === b[x]); assert.ok(a[c] <= Math.max(...labels(q.picture, 'tick').map(Number)), 'it fits on the scale'); return a[c]; }],
  [/makes a picture graph.* stands for (\d+) .* does (\w+) need/, (q, [each, c]) => columns(q.picture)[c] / each],
  [/needs the exact number for (\w+)/, (q, [c]) => { const a = written(q.picture), b = columns(q.picture); for (const x in b) assert.ok(near(b[x], Number(a[x]))); assert.ok(b[c] % 10, 'it stops between two lines'); return says(q, 'The table'); }],
  [/wants to see the biggest one/, q => { const [x, y] = Object.values(columns(q.picture)).sort((a, b) => b - a); assert.ok(x - y >= 6, `the highest column stands out: ${x} and ${y}`); return says(q, 'The columns'); }],
  [/^One number is missing in the table.* (more|fewer) /, (q, [way]) => { const a = written(q.picture), b = columns(q.picture); assert.deepEqual(Object.keys(b).filter(c => Number(a[c]) !== b[c]).map(c => a[c]), ['?']);
    const [x, y] = Object.keys(b).map(c => [q.text.replace(/^.*?\. /, '').toLowerCase().indexOf(c.toLowerCase()), b[c]]).filter(([at]) => at >= 0).sort((p, r) => p[0] - r[0]).map(p => p[1]); assert.ok(way === 'more' ? x > y : x < y, q.text); return Math.abs(x - y); }],
];
const used = new Set();
function solve(q) { const i = RULES.findIndex(([re]) => re.test(q.text)); assert.ok(i >= 0, `no rule: ${q.text}`); used.add(i); return RULES[i][1](q, q.text.match(RULES[i][0]).slice(1).map(x => Number.isNaN(Number(x)) ? x : Number(x))); }

for (const kind of KINDS) for (const level of [1, 2, 3]) test(`${kind.id} ${level}: 1000 questions, worked out again`, () => {
  const rng = seeded(level * 1000 + KINDS.indexOf(kind)), places = [0, 0, 0, 0];
  for (let i = 0; i < 1000; i++) {
    const q = kind.make(rng, level);
    assert.ok(kind.topics.includes(q.topic));
    assert.equal(q.answer, solve(q), `${q.text} ${q.steps.join(' ')}`);
    let slips;
    if (q.choices) {
      assert.equal(new Set(q.choices.map(c => c.pic ?? c.text)).size, 4, q.text);
      places[q.answer]++;
      slips = q.choices.map((_, k) => why(q, k));
      slips.forEach((s, k) => assert.equal(!!s, k !== q.answer, `every wrong choice says why: ${q.text}`));
    } else {
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 999 && typeof q.unit === 'string', 'fits on the keys');
      assert.ok(q.traps.length && !why(q, q.answer), q.text);
      slips = q.traps.map(([n]) => why(q, n));
    }
    assert.ok(q.steps.length >= 2 && q.explain.startsWith('<svg') && !/NaN|undefined|null/.test(JSON.stringify(q)), q.text);
    // Short enough for a child of 7, and never a word about school years
    const lines = [q.text, ...q.steps, ...slips], words = [...lines, q.unit ?? '', ...(q.choices ?? []).map(c => c.text ?? '')].join(' ');
    for (const line of lines.flatMap(t => t.split(/(?<=[.?:]) /))) assert.ok(line.split(' ').length <= 20, line);
    assert.doesNotMatch(words, /\byear\b|\bgrade\b|\bmath\b|\bcolor\b|\bcenter\b|(?<![\d/.] ?)\b1 (?:ones|tens|hundreds|rows|pictures|wholes|halves|thirds|quarters|fifths|sixths|eighths|tenths|jumps|sticks)\b/i);
    for (const name of q.text.match(/\b(?!It\b)[A-Z][a-z]+(?= (?:eats|measures|counts|makes|needs|wants|and [A-Z]))/g) ?? []) assert.ok(TOOLS.NAMES.includes(name), name);
  }
  const n = sum(places);
  if (n > 150) for (const x of places) assert.ok(Math.abs(x / n - 1 / 4) < .09, `the right choice is in every place about as often: ${places}`);
});

test('a choice that is a whole sentence is quoted when the child reads what was chosen', () => {
  const q = { choices: [{ text: 'All of them are odd.' }, { text: 'They all end in 0.' }], answer: 1 };
  assert.equal(verdict(q, 0), 'You chose “All of them are odd”. The answer is “They all end in 0”.');
});

test('every kind and point is new, on the map, and has its codes', () => {
  const byId = Object.fromEntries(MAP.topics.map(t => [t.id, t])), others = [...OLDER, ...NEAR, ...LATER], ids = KINDS.flatMap(k => k.topics);
  assert.equal(new Set(ids).size, 9);
  for (const k of KINDS) { assert.ok(!others.some(o => o.id === k.id) && /[一-鿿]/.test(k.name)); for (const id of k.topics) assert.ok(byId[id] && !others.some(o => o.topics.includes(id)) && byId[id].codes.some(c => k.codes.includes(c)), id); }
  assert.equal(used.size, RULES.length, `rules never used: ${RULES.filter((_, i) => !used.has(i)).map(r => r[0])}`);
});
