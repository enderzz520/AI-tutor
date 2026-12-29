// Works every answer out again from the words and the table the child sees, never from the numbers the question was made with.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), T = require('../topics.js'), { NAMES } = require('../pictures.js').TOOLS, { KINDS, why } = require('../challenge-2.js'), MAP = require('../data/map.js');
const { seeded } = require('../tools/pretend-child.js');
const NEW = KINDS.filter(k => k.test), START = '2027-02-01', on = n => C.addDays(START, n);

const nums = t => (t.match(/\d+/g) ?? []).map(Number), sum = l => l.reduce((a, b) => a + b, 0);
const mins = t => { const [h, m] = t.split(':').map(Number); return (h < 7 ? h + 12 : h) * 60 + m; }, times = t => t.match(/\d+:\d\d/g).map(mins); // all of it happens between 7 in the morning and 7 at night
// The table as rows of texts, read from where the words stand
function grid(svg) {
  const cells = [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"[^>]*>([^<]*)<\/text>/g)].map(([, x, y, t]) => ({ x: Number(x), y: Math.round(y), t }));
  return [...new Set(cells.map(c => c.y))].sort((a, b) => a - b).map(y => cells.filter(c => c.y === y).sort((a, b) => a.x - b.x).map(c => c.t));
}
const only = (q, fits) => { const hits = q.choices.flatMap((c, i) => fits(c.text) ? [i] : []); assert.equal(hits.length, 1, `${hits.length} fit: ${q.text}`); return hits[0]; };
const run = (a, s, b) => s === '×' ? a * b : s === '+' ? a + b : a - b;
const digits = n => [...String(n)].map(Number);
function byClues(q, from, to) {
  const ok = n => q.text.split(/(?<=\.) /).filter(s => s.endsWith('.')).every(s => {
    const [a, b] = nums(s), d = digits(n), ones = d.at(-1), tens = d.at(-2);
    if (/more than \d+ and less than/.test(s) || /between/.test(s)) return n > a && n < b;
    if (/count in/.test(s)) return n % a === 0;
    if (/add up/.test(s)) return sum(d) === a;
    if (/odd/.test(s)) return n % 2 === 1; if (/even/.test(s)) return n % 2 === 0;
    if (/ones digit is double/.test(s)) return tens > 0 && ones === 2 * tens;
    if (/tens digit is \d+ times/.test(s)) return ones > 0 && tens === a * ones;
    if (/tens digit is \d+ more/.test(s)) return tens === ones + a;
    if (/ones digit is \d+ more/.test(s)) return ones === tens + a;
    assert.fail(s);
  });
  const hits = []; for (let n = from; n <= to; n++) if (ok(n)) hits.push(n);
  assert.equal(hits.length, 1, `${hits}: ${q.text}`); return hits[0];
}
const SOLVE = {
  shoptable: q => { const price = Object.fromEntries(grid(q.picture).slice(1).map(([g, p]) => [g, Number(p.slice(1))])), named = [...q.text.matchAll(/(\d+) (\w+)/g)].map(m => [Number(m[1]), Object.keys(price).find(g => m[2] === g || m[2].startsWith(g.replace(/s$/, '')))]).filter(m => m[1]), [a, b] = named.map(([n, g]) => n * price[g]);
    return /How much more/.test(q.text) ? a - b : /change/.test(q.text) ? nums(q.text).at(-1) - a - b : a + b; },
  holes: q => { const g = grid(q.picture), n = r => r.filter(x => /^\d+$/.test(x)).map(Number);
    if (/How many more/.test(q.text)) return Math.abs(sum(n(g[1])) - sum(n(g[2])));
    if (g[1].includes('?')) return n(g[3])[0] - n(g[2]).at(-1) - n(g[1])[0];
    return sum(n(g[1])) + sum(n(g[2])); },
  secret: q => byClues(q, 10, 99), threedigits: q => byClues(q, 100, 999),
  stall: q => { const rows = grid(q.picture).slice(1).map(([g, p, n]) => [g, Number(p.slice(1)) * n]); if (/still missing/.test(q.text)) return nums(q.text).at(-1) - sum(rows.map(r => r[1])); const [a, b] = q.text.match(/rows (\w+) and (\w+)/).slice(1).map(g => rows.find(r => r[0] === g)[1]); return a - b; },
  threesteps: q => { const n = nums(q.text), t = q.text; return /stickers/.test(t) ? n[0] * n[1] - n[2] - n[3] : /lemons/.test(t) ? (n[0] + n[1] - n[2]) / n[3] : /pages/.test(t) ? n[0] - 3 * n[1] : /tables/.test(t) ? n[0] * n[1] + n[2] * n[3] - n[4] : (n[0] * n[1] - n[2]) / n[3]; },
  packtrip: q => { const [a, b, hold, price] = nums(q.text); let cars = 0; while (cars * hold < a + b) cars++; return cars * price; },
  moneytime: q => { const [a, b] = times(q.text), n = nums(q.text.replace(/\d+:\d\d/g, '')), long = (b - a) / 60; return /half an hour/.test(q.text) ? long * 2 * n[0] : /washes/.test(q.text) ? n[1] - long * n[0] : n[0] + (long - 1) * n[1]; },
  timetable: q => { const rows = grid(q.picture).slice(1).map(([b, x, y]) => [b, mins(x), mins(y)]); if (/least time/.test(q.text)) { const best = Math.min(...rows.map(r => r[2] - r[1])); return only(q, t => rows.some(r => r[0] === t && r[2] - r[1] === best)); }
    const [stop, late] = times(q.text); return only(q, t => rows.some(r => r[0] === t && r[1] >= stop && r[2] < late)); },
  budget: q => { const rows = grid(q.picture).slice(1), [free, leave] = times(q.text), money = nums(q.text)[0]; return only(q, t => { const [, s, l, c] = rows.find(r => r[0] === t); return Number(c.slice(1)) <= money && mins(s) >= free && mins(s) + parseInt(l) <= leave; }); },
  clockback: q => { const [t] = times(q.text), n = nums(q.text.replace(/\d+:\d\d/g, '')); return only(q, x => mins(x) === t - sum(n)); },
  slipstep: q => { // the right signs come from the story
    const [n, p, b, end] = nums(q.text), t = q.text, right = /caps/.test(t) ? x => [[n, '×', p], [x[0], '+', b], [end, '−', x[1]]] : /marbles/.test(t) ? x => [[n, '×', p], [x[0], '+', b], [x[1], '−', end]] : x => [[n, '×', p], [x[0], '−', b], [x[1], '+', end]];
    const lines = grid(q.picture).slice(1).map(r => r.at(-1).match(/(\d+) (.) (\d+) = (\d+)/).slice(1)), said = lines.map(l => Number(l[3])), bad = right(said).findIndex(([a, s, c], i) => lines[i].slice(0, 3).join() !== [a, s, c].join() || run(a, s, c) !== said[i]);
    return only(q, x => x === `Line ${bad + 1}`); },
};
for (const k of NEW) test(`${k.id}: the answer, the reasons and the hints of 300 questions`, () => {
  const rng = seeded(7), keys = new Set();
  for (let i = 0; i < 300; i++) {
    const q = k.make(rng), about = `${q.key}: ${q.text}`; keys.add(q.key);
    assert.equal(q.answer, SOLVE[k.id](q), about);
    const right = q.choices ? q.choices[q.answer].text : q.answer, says = new RegExp(`(?<![\\d:])${right}(?![\\d:])`);
    if (q.choices) { assert.equal(new Set(q.choices.map(c => c.text)).size, q.choices.length); q.choices.forEach((c, i) => assert.equal(i !== q.answer, !!why(q, i), about)); }
    else { assert.ok(Number.isInteger(q.answer) && q.answer > 0 && q.answer < 1000, about); assert.ok(q.traps.length > 2 && q.traps.every(([n, w]) => n !== q.answer && w), about); assert.equal(new Set(q.traps.map(t => t[0])).size, q.traps.length, about); }
    assert.equal(q.hints.length, 2); for (const h of q.hints) assert.ok(!says.test(h) || says.test(q.text) || says.test(q.picture), `${about} | ${h}`);
    assert.ok(q.steps.length > 1 && q.explain.startsWith('<svg'), about);
    const all = [q.text, ...q.hints, ...q.steps, ...(q.choices ?? []).map(c => c.why ?? ''), ...(q.traps ?? []).map(t => t[1])].join(' ');
    assert.doesNotMatch(all + q.picture + q.explain, /undefined|NaN|null|[一-鿿]/); assert.doesNotMatch(all, /\b1 (?!(has|is|adds)\b)[a-z]+s\b/, about);
    for (const [, name] of all.matchAll(/(?:^|[.?] )([A-Z][a-z]+) (?:buys|has|reads|bakes|fills|plants|washes|gets|wants|works)\b/g)) assert.ok(['Everybody', 'Class', 'It', ...NAMES].includes(name), name);
  }
  assert.ok(keys.size >= 30, keys.size);
});

test('12 kinds, four of each level at most, each with points of the map', () => {
  const onMap = new Set(MAP.topics.map(t => t.id));
  assert.deepEqual([KINDS.length, NEW.length, ...[1, 2, 3].map(h => NEW.filter(k => k.hard === h).length)], [36, 12, 3, 5, 4]);
  assert.ok(NEW.every(k => k.topics.every(t => onMap.has(t))));
  assert.deepEqual(T.CHALLENGES.filter(k => k.test).map(k => k.id).sort(), NEW.map(k => k.id).sort());
});

test('half of the challenge questions are like the last ones of a test, and the older kinds go on', () => {
  for (const [door, size, level] of [[true, 3, 1], [true, 3, 3], [false, 1, 3], [false, 2, 3]]) {
    const s = C.newState(), rng = seeded(size + level), seen = []; s.challenge.level = level;
    for (let n = 0; n < 40; n++) for (const id of C.pickChallenges(s, on(n), size, door, rng)) { seen.push(id); s.challenge.kinds[id] = { date: on(n), how: 'alone' }; }
    const share = seen.filter(id => NEW.some(k => k.id === id)).length / seen.length;
    assert.ok(share > .4 && share < .68, `${share} of ${seen.length}, ${size} at level ${level}`);
    if (level === 3) assert.ok(new Set(seen).size > 30, `${new Set(seen).size} kinds in 40 days`);
  }
});
