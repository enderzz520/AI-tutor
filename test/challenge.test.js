// Works the answers out again from the words and the drawing the child sees, never from the numbers the question was made with.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { KINDS, why } = require('../challenge.js');
const MAP = require('../data/map.js');

function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const upTo = n => Array.from({ length: n + 1 }, (_, i) => i);
const sum = list => list.reduce((a, b) => a + b, 0);
const nums = text => (text.match(/\d+/g) ?? []).map(Number);
const all = (svg, re) => [...svg.matchAll(re)].map(m => m.slice(1));
const cents = t => t[0] === '$' ? Math.round(Number(t.slice(1)) * 100) : parseInt(t);
// The place of the only choice that fits
function only(q, fits) {
  const hits = q.choices.map((c, i) => fits(c.pic ?? c.text) ? i : -1).filter(i => i >= 0);
  assert.equal(hits.length, 1, `${hits.length} right choices: ${q.key}`);
  return hits[0];
}
const orders = l => l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map(o => [x, ...o]));
const round = n => Math.round(n * 2) / 2;
const cells = (svg, name = 'cell') => all(svg, new RegExp(`<rect x="([-\\d.]+)" y="([-\\d.]+)" width="([-\\d.]+)"[^>]*class="${name}"`, 'g')).map(([x, y, w]) => [round(x / w), round(y / w)]);
const norm = c => { const x = Math.min(...c.map(p => p[0])), y = Math.min(...c.map(p => p[1])); return c.map(([a, b]) => `${a - x},${b - y}`).sort().join(' '); };
const quarter = c => c.map(([x, y]) => [-y, x]), turns = c => [c, quarter(c), quarter(quarter(c)), quarter(quarter(quarter(c)))].map(norm);
const holes = svg => all(svg, /<circle cx="([\d.]+)" cy="([\d.]+)"[^>]*class="hole"/g).map(([x, y]) => [Math.floor((x - 4) / 28), Math.floor((y - 4) / 28)]);
const frames = svg => svg.split('stroke-width="2" rx="8"/>').slice(1).map(f => f.replace(/<\/g>(<\/g>)?(<g transform="translate\([^)]*\)">)?(<rect[^>]*)?$/, ''));

// For each kind: the answer, found in another way
const SOLVE = {
  backwards: q => { const [a, b] = nums(q.text), t = q.text; return only1(q, upTo(200).filter(n => (/half of them .* finds/.test(t) ? n / 2 + a : /half of what is left/.test(t) ? (n - a) / 2 : n / 2 - a) === b)); },
  ways: q => { const [set, total] = q.text.match(/lots of (.*) coins.*exactly (\S+)\?/).slice(1), kinds = set.match(/\$?\d+c?/g).map(cents); let ways = upTo(cents(total)).map(n => +!n); for (const k of kinds) for (let n = k; n < ways.length; n++) ways[n] += ways[n - k]; return ways.at(-1); },
  both: q => { const [lo, hi, ...rest] = nums(q.text.replace(/none (is|are) left/g, '0 are left')); const [p, i, r, j] = rest; return only1(q, upTo(hi - 1).filter(n => n > lo && n % p === i && n % r === j)); },
  spare: q => { const n = nums(q.text), t = q.text;
    return /biscuits/.test(t) ? (n[1] + n[2]) * n[3] : /muffins/.test(t) ? n[1] * n[2] - n[3] : /jar/.test(t) ? (n[1] + n[2]) / n[3] : /film/.test(t) ? n[3] - n[1] * n[2] : n[0] - n[2] + n[3]; },
  enough: q => {
    const [one, two, ask] = q.text.split('. '), people = q.choices.slice(0, 3).map(c => c.text), up = /(taller|older|faster|higher)/;
    const fits = orders(people).filter(o => [one, two].every(c => { const [a, b] = c.match(/^(\w+).* than (\w+)/).slice(1); return up.test(c) ? o.indexOf(a) < o.indexOf(b) : o.indexOf(b) < o.indexOf(a); }));
    const ends = new Set(fits.map(o => /(tallest|oldest|fastest|highest)/.test(ask) ? o[0] : o[2]));
    return only(q, t => ends.size === 1 ? ends.has(t) : t === 'We can’t tell.');
  },
  crossout: q => {
    const no = [...q.text.matchAll(/(\w+) does not \w+ the ([a-z ]+)\./g)].map(m => [m[1], m[2]]), things = q.choices.map(c => c.text.slice(4)), asked = q.text.match(/Which \w+ does (\w+)/)[1];
    const people = [...new Set([...all(q.picture, />([A-Z][a-z]+)</g).flat()])];
    const fits = orders(things).filter(o => no.every(([p, t]) => o[people.indexOf(p)] !== t));
    assert.equal(fits.length, 1);
    return only(q, t => t === `the ${fits[0][people.indexOf(asked)]}`);
  },
  cheapest: q => { const n = nums(q.text)[0], [[, one], [size, pack]] = all(q.picture, />(?:Pack of |Box of |Bag of )?(\d+)[^<]*<\/text><text[^>]*>\$(\d+)</g).map(p => p.map(Number)); return Math.min(...upTo(9).filter(k => k * size <= n).map(k => k * pack + (n - k * size) * one)); },
  cycle: q => { const n = nums(q.text)[0], shape = g => g.replace(/ (transform|class)="[^"]*"/g, ''), row = q.picture.split('<g transform="').slice(1).map(g => g.match(/>(<.*?\/>)/)[1]).map(shape); const L = upTo(7).slice(1).find(k => row.every((s, i) => s === row[i % k])); return only(q, p => shape(p).includes(row[(n - 1) % L])); },
  twice: q => { const [n, a, b] = nums(q.text); return a + b - n; },
  gaps: q => { const n = nums(q.text); return /log/.test(q.text) ? (n[0] - 1) * n[1] : /flag/.test(q.text) ? n[0] / n[1] + 1 : (n[2] - n[1]) * n[0]; },
  view: q => {
    const top = all(q.picture, /data-at="(\d),(\d),(\d)"/g).map(p => p.map(Number)), seen = norm(/bird/.test(q.text) ? top.map(([x, y]) => [x, y]).filter((c, i, l) => l.findIndex(d => d.join() === c.join()) === i) : top.map(([x, , z]) => [x, -z]).filter((c, i, l) => l.findIndex(d => d.join() === c.join()) === i));
    return only(q, p => norm(cells(p)) === seen);
  },
  hidden: q => all(q.picture, /data-at="(\d),(\d),(\d)"/g).length,
  jigsaw: q => { const rest = new Set(cells(q.picture).map(String)), w = Math.max(...cells(q.picture).map(c => c[0])), h = Math.max(...cells(q.picture).map(c => c[1])), W = Math.max(w, ...gapCells(q.picture).map(c => c[0])), H = Math.max(h, ...gapCells(q.picture).map(c => c[1])), gap = upTo(H).flatMap(y => upTo(W).map(x => [x, y])).filter(c => !rest.has(String(c))); return only(q, p => turns(gap).includes(norm(cells(p)))); },
  halves: q => only(q, p => { const by = colour => all(p, /<rect x="([\d.]+)" y="([\d.]+)" width="30" height="30" fill="(#\w+)"/g).filter(c => c[2] === colour).map(c => [c[0] / 30, c[1] / 30]); return turns(by('#9bd3ee')).includes(norm(by('#ffd65c'))); }),
  spin: q => {
    const dotted = p => { const c = cells(p), [x, y] = all(p, /<circle cx="([\d.]+)" cy="([\d.]+)"/g)[0].map(n => n / 30 - .5); return [...c, [x, y].map(Math.round).map(n => n + .001)]; }; // the dot is one more, slightly moved cell
    const times = /half/.test(q.text) ? 2 : /left/.test(q.text) ? 3 : 1, turn = c => { const [x, y] = c.at(-1).map(Math.round); return [...quarter(c.slice(0, -1)), [-y, x].map(n => n + .001)]; };
    let want = dotted(q.picture); for (let i = 0; i < times; i++) want = turn(want);
    const face = c => { const x = Math.min(...c.map(p => p[0])), y = Math.min(...c.map(p => p[1])); return c.map(([a, b]) => `${(a - x).toFixed(2)},${(b - y).toFixed(2)}`).sort().join(' '); };
    return only(q, p => face(dotted(p)) === face(want));
  },
  space: q => all(q.picture, /class="full"/g).length + sum(all(q.picture, /points="([^"]+)"[^>]*class="halfsq"/g).map(([p]) => { const [[a, b], [c, d], [e, f]] = p.split(' ').map(s => s.split(',').map(Number)); return Math.abs((c - a) * (f - b) - (e - a) * (d - b)) / 2 / 900; })),
  around: q => { const c = cells(q.picture), has = new Set(c.map(String)); return sum(c.map(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !has.has(String([x + a, y + b]))).length)); },
  punch: q => { const made = all(q.picture.split('stroke-dasharray="5 5"/>').at(-1), /<circle cx="([\d.]+)" cy="([\d.]+)"/g).map(([x, y]) => [Math.floor((x - 4) / 28), Math.floor((y - 4) / 28)]), side = made.every(c => c[0] > 1) && /x="60" y="4" width="56"/.test(q.picture); return only(q, p => holes(p).map(String).sort().join(' ') === made.flatMap(([x, y]) => [[x, y], side ? [3 - x, y] : [x, 3 - y]]).map(String).sort().join(' ')); },
  latin: q => {
    const shape = f => [f.match(/<(circle|rect|polygon|path)[^>]*?(?: points="[^"]*"| d="[^"]*")?/)[0].replace(/ fill.*/, ''), f.match(/fill="([^"]+)"/)[1]].join('|'), list = frames(q.picture), hole = list.findIndex(f => f.includes('>?<')), row = Math.floor(hole / 3);
    const others = upTo(8).filter(i => i !== hole), at = i => shape(list[i]).split('|'), left = k => [...new Set(others.map(i => at(i)[k]))].filter(v => !others.some(i => Math.floor(i / 3) === row && at(i)[k] === v) && !others.some(i => i % 3 === hole % 3 && at(i)[k] === v));
    assert.equal(left(0).length, 1); assert.equal(left(1).length, 1);
    return only(q, p => shape(p.split('<g ').at(-1)) === left(0)[0] + '|' + left(1)[0]);
  },
  overlay: q => { const parts = f => all(f, /(?:d="(M[^"]+)"|<circle[^>]* r="(11)")/g).map(m => m.find(Boolean)).sort().join(), list = frames(q.picture).map(parts), join = i => [...new Set([list[i], list[i + 1]].flatMap(s => s.split(',')))].sort().join(); assert.equal(join(0), list[2]); assert.equal(join(3), list[5]); return only(q, p => parts(p) === join(6)); },
  odd: q => only(q, p => {
    if (p.includes('class="dark"')) return all(p, /class="(dark)"/g).length !== all(p, /class="(light)"/g).length;
    if (p.includes('class="dot"')) return p.match(/points="([^"]+)"/)[1].split(' ').length !== all(p, /(class="dot")/g).length;
    const [a, b] = all(p, /<(\w+) (?:points="([^"]+)"|x="([^"]+)")/g).map(m => m.join()); return a !== b;
  }),
  changes: q => { const look = f => [Number(f.match(/rotate\((\d+)\)/)[1]), all(f, /<circle [^>]*r="(4)"/g).length], list = frames(q.picture).slice(0, 4).map(look), turn = (list[1][0] - list[0][0] + 360) % 360, more = list[1][1] - list[0][1]; list.slice(1).forEach(([a, n], i) => assert.deepEqual([a, n], [(list[i][0] + turn) % 360, list[i][1] + more])); return only(q, p => String(look(p)) === String([(list[3][0] + turn) % 360, list[3][1] + more])); },
  pairs: q => {
    const look = p => [norm(cells(p)), p.match(/fill="([^"]+)"[^>]*class="cell"/)[1]], [A, B, C] = frames(q.picture), flip = c => c.map(([x, y]) => [-x, y]), moves = [quarter, c => quarter(quarter(c)), c => quarter(quarter(quarter(c))), flip].filter(m => norm(m(cells(A))) === look(B)[0]);
    assert.equal(moves.length, 1, 'only one move explains the first pair');
    return only(q, p => String(look(p)) === String([norm(moves[0](cells(C))), look(B)[1]]));
  },
  walkers: q => {
    const RING = ['-21,-21', '0,-21', '21,-21', '21,0', '21,21', '0,21', '-21,21', '-21,0'], look = f => [f.match(/<circle cx="([-\d.]+)" cy="([-\d.]+)"/).slice(1).join(), f.match(/translate\(([-\d.]+) ([-\d.]+)\) scale/).slice(1).join()].map(s => RING.indexOf(s)), list = frames(q.picture).slice(0, 4).map(look), step = k => (list[1][k] - list[0][k] + 8) % 8;
    for (const k of [0, 1]) list.slice(1).forEach((f, i) => assert.equal(f[k], (list[i][k] + step(k)) % 8));
    return only(q, p => String(look(p)) === String([0, 1].map(k => (list[3][k] + step(k)) % 8)));
  },
};
const gapCells = svg => all(svg, /<rect x="([\d.]+)" y="([\d.]+)" width="30"[^>]*stroke-dasharray="4 4"/g).map(c => c.map(n => n / 30));
const faces = q => (q.choices ?? []).map(c => c.pic ?? c.text);
function only1(q, list) { assert.equal(list.length, 1, `${list.length} right numbers: ${q.text}`); return list[0]; }

for (const kind of KINDS) test(`${kind.id}: 500 questions`, { concurrency: true }, () => {
  const rng = seeded(KINDS.indexOf(kind) + 40), keys = new Set(), places = new Set();
  for (let i = 0; i < 500; i++) {
    const q = kind.make(rng), said = [q.text, ...q.hints, ...q.steps, ...(q.choices ?? []).flatMap(c => [c.text ?? '', c.why ?? '']), ...(q.traps ?? []).map(t => t[1])].filter(Boolean).join(' | ');
    keys.add(q.key);
    assert.equal(SOLVE[kind.id](q), q.answer, `${q.text} ${q.key}`);
    assert.doesNotMatch(said + q.picture + q.explain + faces(q).join(), /undefined|NaN|null|\[object/, said);
    assert.doesNotMatch(said, /  |−\d|\b1 (groups|dots|holes|squares|boxes|packs|bags)\b/, said);
    assert.ok(kind.topics.includes(q.topic), `${kind.id} ${q.topic}`);
    assert.equal(q.hints.length, 2);
    assert.ok(q.steps.length >= 2 && q.steps.every(s => /[.?]$/.test(s)) && q.explain.startsWith('<svg'), said);
    if (q.choices) {
      places.add(q.answer);
      assert.ok(faces(q).length >= 3 && faces(q).length <= 4 && new Set(faces(q)).size === faces(q).length, `a choice is there twice: ${said}`);
      q.choices.forEach((c, n) => assert.equal(!c.why, n === q.answer, `every wrong choice says why: ${said}`));
      assert.ok(q.choices.every((c, n) => n === q.answer || why(q, n)));
    } else {
      assert.ok(Number.isInteger(q.answer) && q.answer > 0 && q.answer < 100, said);
      assert.ok(q.traps.length && q.traps.every(([n, text]) => Number.isInteger(n) && n >= 0 && n !== q.answer && text), said);
      assert.equal(new Set(q.traps.map(t => t[0])).size, q.traps.length);
    }
  }
  assert.ok(keys.size >= 30, `only ${keys.size} different questions`);
  if (places.size) assert.ok(places.size >= 3, 'the right choice moves around');
});

// Both hints can be read before Check, so they must not say the answer. What may stand in a hint, also when it happens to be the same number or name:
// a sentence copied from the question, a number given in the question or its drawing, and these numbers, which count something else:
const NOT_THE_ANSWER = {
  cheapest: /^\d+ single ones cost \d+ × \d+ = \d+ dollars/, // the price of fewer things than the question asks for
  twice: /^\d+ \+ \d+ = \d+|two times/g, // the two groups together, before taking away
  gaps: /^Draw a short path first: \d+ metres|^2 pieces need 1 cut, and 3 pieces need 2 cuts|^From floor 1 to floor 2 is one move. From floor 1 to floor 3 is two moves/, // a smaller example
};
const WORD = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
function tells(kind, q) {
  const right = q.choices ? q.choices[q.answer].text : q.answer, given = [...nums(q.text), ...all(q.picture, />([^<]+)</g).flatMap(m => nums(m[0]))];
  return q.hints.some(hint => {
    let left = hint.replace(NOT_THE_ANSWER[kind.id] ?? '', '');
    for (const s of q.text.split(/(?<=[.?]) /)) left = left.replace(s, '');
    if (q.choices) return right ? left.includes(right) : /\b(picture|tile|answer|choice) [A-D]\b/i.test(left); // drawings only have a letter
    return nums(left).some(n => n === right && !given.includes(n)) || new RegExp(`\\b${WORD[right] ?? '-'}\\b`, 'i').test(left);
  });
}
for (const kind of KINDS) test(`${kind.id}: no hint says the answer`, { concurrency: true }, () => {
  for (let seed = 0; seed < 1000; seed++) {
    const q = kind.make(seeded(seed));
    assert.ok(!tells(kind, q), `seed ${seed}: ${q.text} ${q.hints.join(' ')} Answer: ${q.choices?.[q.answer].text ?? q.answer}`);
    if (kind.id === 'cheapest') assert.ok(nums(q.text)[0] > nums(q.hints[1])[0], 'the hint is about fewer things');
  }
});

test('“We can’t tell” is right about half of the time', () => {
  const rng = seeded(3), make = KINDS.find(k => k.id === 'enough').make, n = upTo(999).filter(() => make(rng).answer === 3).length;
  assert.ok(n > 400 && n < 600, n);
});

test('24 kinds, each with a group, a difficulty and a knowledge point, or a note about what the map lacks', () => {
  assert.deepEqual(Object.values(Object.groupBy(KINDS, k => k.group)).map(l => l.length), [10, 8, 6]);
  assert.equal(new Set(KINDS.map(k => k.id)).size, 24);
  const onMap = new Set(MAP.topics.map(t => t.id));
  for (const k of KINDS) {
    assert.ok([1, 2, 3].includes(k.hard));
    if (k.topics.some(t => !onMap.has(t))) assert.ok(k.missing, `${k.id} has to say what is missing`);
  }
});

test('the sample page is not linked', () => {
  const root = path.join(__dirname, '..');
  for (const f of ['index.html', 'app.js', 'home.js', 'parent.js', 'core.js']) assert.doesNotMatch(fs.readFileSync(path.join(root, f), 'utf8'), /challenge-page|challenge\.html/);
});
