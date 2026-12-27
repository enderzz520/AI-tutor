// Works every answer out again from the drawing and the words the child sees, never from the numbers the question was made with.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { KINDS } = require('../pictures.js');

function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const sum = list => list.reduce((a, b) => a + b, 0);
const near = (a, b, by = 0.02) => Math.abs(a - b) <= by;
const all = (svg, re) => [...svg.matchAll(re)].map(m => m.slice(1));
const count = (svg, name) => all(svg, new RegExp(`class="${name}"`, 'g')).length;
const labels = (svg, name) => all(svg, new RegExp(`class="${name}"[^>]*>([^<]*)<`, 'g')).map(m => m[0]);
const attr = (tag, name) => Number(tag.match(new RegExp(` ${name}="([^"]*)"`))[1]);
const points = tag => tag.match(/points="([^"]*)"/)[1].split(' ').map(p => p.split(',').map(Number));
const has = (text, re) => { const m = text.match(re); return m && m.slice(1); };
// The place of the only choice that fits
function only(q, fits, read = c => c.pic ?? c.text) {
  const hits = q.choices.map((c, i) => fits(read(c)) ? i : -1).filter(i => i >= 0);
  assert.equal(hits.length, 1, `${hits.length} right choices: ${q.text}`);
  return hits[0];
}

const area = pts => Math.abs(sum(pts.map(([x, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return x * b - a * y; }))) / 2;
const blocks = svg => count(svg, 'hundred') * 100 + count(svg, 'ten') * 10 + count(svg, 'one');
const parts = svg => all(svg, /(<polygon[^>]*class="part[^>]*>)/g).map(([t]) => ({ size: area(points(t)), on: t.includes('part on') }));
const coloured = svg => { const p = parts(svg); return sum(p.filter(x => x.on).map(x => x.size)) / sum(p.map(x => x.size)); };
const FRACTIONS = { 'one half': 1 / 2, 'one quarter': 1 / 4, 'three quarters': 3 / 4, 'one eighth': 1 / 8 };
const cents = text => text.endsWith('c') ? Number(text.slice(0, -1)) : Math.round(Number(text.slice(1)) * 100);
const cash = svg => svg.split('class="cash"').slice(1).map(s => { const text = s.match(/<text[^>]*>([^<]*)</)[1]; if (text === '50c') assert.equal(points(s).length, 12, 'the 50c coin has 12 sides'); return cents(text); });
function clocks(svg) {
  return all(svg, /class="hour" transform="rotate\(([\d.]+)\)".*?class="minute" transform="rotate\(([\d.]+)\)"/g).map(([h, m]) => {
    const t = Math.round(h * 2), minutes = Math.round(m / 6);
    assert.ok(near(t % 60, minutes) && near(t / 2, Number(h)), 'the hour hand moves with the minutes');
    return t;
  });
}
function clockTime(text) { // words or digits to minutes after 12
  const d = has(text, /^(\d+):(\d\d)$/);
  if (d) return d[0] % 12 * 60 + Number(d[1]);
  const [, first, way, h] = text.match(/^(\S+)(?: minutes)?(?: (past|to))? ?(\S+)$/);
  if (h === 'o’clock') return first % 12 * 60;
  const m = { half: 30, quarter: 15 }[first] ?? Number(first);
  return (h % 12 * 60 + (way === 'to' ? -m : m) + 720) % 720;
}
const flats = svg => all(svg, /(<polygon[^>]*class="flat[^>]*>)/g).map(([t]) => points(t));
function solid(svg) { // faces from Euler's rule: corners − edges + faces = 2
  const ends = all(svg, /(<line[^>]*class="edge[^>]*>)/g).map(([t]) => [[attr(t, 'x1'), attr(t, 'y1')], [attr(t, 'x2'), attr(t, 'y2')]]);
  const corners = new Set(ends.flat().map(String)), long = ends.map(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]));
  return { edges: ends.length, corners: corners.size, faces: ends.length - corners.size + 2, cube: near(long[0], long[1], 1) };
}
function quad(pts) {
  const v = pts.map((p, i) => { const n = pts[(i + 1) % 4]; return [n[0] - p[0], n[1] - p[1]]; }), long = v.map(([x, y]) => Math.hypot(x, y));
  const cos = (a, b) => (v[a][0] * v[b][0] + v[a][1] * v[b][1]) / long[a] / long[b];
  return { four: pts.length === 4, equal: Math.max(...long) - Math.min(...long) < 1, square: [0, 1, 2, 3].every(i => near(cos(i, (i + 1) % 4), 0)), parallel: [cos(0, 2), cos(1, 3)].filter(c => near(c, -1, .003)).length };
}
// Reads a place on a drawn scale from two of its labels
function scale(svg, axis) {
  const ticks = all(svg, /(<text[^>]*class="tick"[^>]*>)([^<]*)</g).map(([t, n]) => [attr(t, axis), Number(n)]), [a, b] = [ticks[0], ticks.at(-1)];
  return p => a[1] + (p - a[0]) / (b[0] - a[0]) * (b[1] - a[1]);
}
const SHIFT = { 19: 19 * .35 }; // a label sits a little below the line it names
function lengths(svg) {
  const at = scale(svg, 'x'), out = {};
  for (const [t] of all(svg, /(<line[^>]*class="end"[^>]*>)/g)) (out[t.match(/data-name="(\w+)"/)[1]] ??= []).push(at(attr(t, 'x1')));
  return Object.fromEntries(Object.entries(out).map(([k, [a, b]]) => [k, Math.round((b - a) * 10) / 10]));
}
function heights(svg) {
  const at = scale(svg, 'y'), tops = all(svg, /(<line[^>]*class="top"[^>]*>)/g).map(([t]) => Math.round(at(attr(t, 'y1') + SHIFT[19]) * 10) / 10);
  return Object.fromEntries(labels(svg, 'who').map((n, i) => [n, tops[i]]));
}
function graph(svg) {
  const cats = labels(svg, 'cat');
  if (count(svg, 'stroke')) return Object.fromEntries(svg.split('class="row"').slice(1).map((r, i) => [cats[i].toLowerCase(), count(r, 'stroke')]));
  if (count(svg, 'row')) {
    const each = Number(labels(svg, 'key')[0].match(/\d+/)[0]);
    return Object.fromEntries(svg.split('class="row"').slice(1).map((r, i) => [cats[i].toLowerCase(), (count(r, 'whole') + count(r, 'half') / 2) * each]));
  }
  const at = scale(svg, 'y');
  return Object.fromEntries(all(svg, /(<rect[^>]*class="bar"[^>]*>)/g).map(([t], i) => {
    assert.ok(near(at(attr(t, 'y') + attr(t, 'height') + SHIFT[19]), 0, .1), 'a column starts at 0');
    return [cats[i].toLowerCase(), Math.round(at(attr(t, 'y') + SHIFT[19]) * 10) / 10];
  }));
}
const letters = (svg, name) => svg.split(`class="${name}"`).slice(1).map(s => s.match(/<text[^>]*>([^<]*)</)[1]);
const times = (list, colour) => list.filter(l => l === colour[0].toUpperCase()).length;
const word = (hit, n) => hit === 0 ? 'impossible' : hit === n ? 'certain' : hit / n > .6 ? 'likely' : hit / n < .4 ? 'unlikely' : 'too close to half';

const SOLVE = {
  place(q, t) {
    if (/^Which number do the blocks show/.test(t)) return only(q, c => Number(c) === blocks(q.picture));
    if (/^Which sum matches/.test(t)) return only(q, c => sum(c.split(' + ').map(Number)) === blocks(q.picture));
    const n = blocks(q.picture), m = Number(has(t, /show (\d+)\./)?.[0] ?? n);
    assert.equal(m, n, 'the words and the blocks say the same number');
    let a;
    if ((a = has(t, /^Which blocks make (\d+)\?/))) return only(q, p => blocks(p) === Number(a[0]));
    if (/^What number do the blocks show/.test(t)) return n;
    if ((a = has(t, /^Add (\d+) more tens/))) return n + a[0] * 10;
    if ((a = has(t, /^Take away (\d+) tens/))) return n - a[0] * 10;
    if ((a = has(t, /Swap 1 ten for ones\. Now there are (\d+) tens/))) return n - a[0] * 10;
    if (/Swap every hundred for tens/.test(t)) return n / 10;
    if ((a = has(t, /again with only (\d+) hundreds\. Keep the (\d+) ones?\./))) { assert.equal(Number(a[1]), count(q.picture, 'one')); return (n - a[0] * 100 - a[1]) / 10; }
  },
  pattern(q, t) {
    const far = has(t, /in picture (\d+)\?/);
    if (far) { const [a, b, c] = q.picture.split('class="stage"').slice(1).map(s => count(s, 'tile')); assert.equal(c - b, b - a); return a + (far[0] - 1) * (b - a); }
    const nums = labels(q.picture, 'num'), gap = nums.indexOf('?'), known = nums.map(Number), i = gap > 1 ? 0 : gap + 1, step = known[i + 1] - known[i], first = known[i] - step * i;
    known.forEach((n, k) => k === gap || assert.equal(n, first + step * k));
    assert.equal(step > 0 ? 'up' : 'down', has(t, /go (up|down)/)[0]);
    return first + step * gap;
  },
  fraction(q, t) {
    let a;
    if ((a = has(t, /^Which picture has (.+) coloured\?/))) { const i = only(q, p => near(coloured(p), FRACTIONS[a[0]], .004)), sizes = parts(q.choices[i].pic).map(p => p.size); assert.ok(Math.max(...sizes) / Math.min(...sizes) < 1.01, 'equal parts'); return i; }
    if ((a = has(t, /wants the (biggest|smallest) one/))) { const s = q.choices.map(c => coloured(c.pic)), best = Math[a[0] === 'biggest' ? 'max' : 'min'](...s); return only(q, p => coloured(p) === best); }
    if ((a = has(t, /^Cut every whole pizza into (\w+)\./))) { const s = all(q.picture, /(<polygon[^>]*class="pizza"[^>]*>)/g).map(([p]) => area(points(p))), n = sum(s) / Math.max(...s) * { halves: 2, quarters: 4, eighths: 8 }[a[0]]; assert.ok(near(n, Math.round(n), .05)); return Math.round(n); }
    if ((a = has(t, /^This is only (.+) of \w+’s/))) return count(q.picture, 'thing') / FRACTIONS[a[0]];
    if ((a = has(t, /gives away (.+) of these/))) return count(q.picture, 'thing') * FRACTIONS[a[0]];
  },
  money(q, t) {
    const total = sum(cash(q.picture)), prices = labels(q.picture, 'price').map(cents);
    if (/^How many cents/.test(t)) return total;
    let a;
    if ((a = has(t, /exactly (\S+)\?/))) return only(q, p => sum(cash(p)) === cents(a[0]));
    if (/How many more cents/.test(t)) return prices[0] - total;
    if (/How many cents change/.test(t)) return total - prices[0];
    if (/How much change/.test(t) && q.choices) return only(q, c => cents(c) === total - prices[0]);
    if (/^How much money/.test(t)) return only(q, c => cents(c) === total);
    if (/Which toy can/.test(t)) return only(q, p => cents(labels(p, 'price')[0]) <= total);
    if (/How many more dollars/.test(t)) return (prices[0] - total) / 100;
    if (/How much change/.test(t)) { assert.equal(prices.length, /both toys/.test(t) ? 2 : 1); return (total - sum(prices)) / 100; }
  },
  time(q, t) {
    const [now, end] = clocks(q.picture);
    let a;
    if (/^What time does/.test(t)) return only(q, c => clockTime(c) === now);
    if ((a = has(t, /^Which clock shows (.+)\?/))) { const want = a[0] === 'the same time' ? clockTime(q.picture.match(/>(\d+:\d\d)</)[1]) : clockTime(a[0]); return only(q, p => clocks(p)[0] === want); }
    if ((a = has(t, /be in (.+)\?/))) { const add = { 'one hour': 60, 'half an hour': 30 }[a[0]] ?? parseInt(a[0], 10); return only(q, c => clockTime(c) === (now + add) % 720); }
    if (/How many minutes long/.test(t)) return (end - now + 720) % 720;
  },
  shape(q, t) {
    let a;
    const corners = p => p.filter((c, i) => { const [u, v] = [p[(i + 1) % p.length], p.at(i - 1)].map(n => [n[0] - c[0], n[1] - c[1]]), cos = (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v); assert.ok(Math.abs(cos) < .01 || Math.abs(cos) > .17, 'no corner is nearly a right angle'); return Math.abs(cos) < .01; }).length;
    if (/do the hands make a right angle/.test(t)) return only(q, p => { const t = clocks(p)[0], gap = Math.abs(t / 2 - t % 60 * 6) % 360; assert.ok(gap === 90 || gap === 270 || Math.min(Math.abs(gap - 90), Math.abs(gap - 270)) >= 30); return gap === 90 || gap === 270; });
    if (/How many right angles/.test(t)) return corners(flats(q.picture)[0]);
    if ((a = has(t, /exactly (\d) right angles?/))) return only(q, p => corners(flats(p)[0]) === Number(a[0]));
    const SIDES = { triangle: 3, square: 4, pentagon: 5 };
    if ((a = has(t, /has (\d+) more sides? than a (\w+)/))) return only(q, p => flats(p)[0].length === SIDES[a[1]] + Number(a[0]));
    if (/^How many corners do these two/.test(t)) return sum(flats(q.picture).map(p => p.length));
    if ((a = has(t, /of these shapes have (\d) sides/))) return flats(q.picture).filter(p => p.length === Number(a[0])).length;
    if (/can roll, and/.test(t)) return only(q, p => !count(p, 'edge') && !p.includes('<circle'));
    if ((a = has(t, /How many (faces|corners|edges) does this/))) return solid(q.picture)[a[0]];
    if (/Every face is a square/.test(t)) return only(q, p => solid(p).faces === 6 && solid(p).cube);
    if (/faces are not all the same/.test(t)) return only(q, p => solid(p).faces === 6 && !solid(p).cube);
    if (/Only 2 of them are triangles/.test(t)) return only(q, p => solid(p).faces === 5 && solid(p).corners === 6);
    if (/4 of them are triangles/.test(t)) return only(q, p => solid(p).faces === 5 && solid(p).corners === 5);
    const test = /no square corners/.test(t) ? s => s.equal && !s.square : /sides are not all/.test(t) ? s => s.square && !s.equal : /4 square corners/.test(t) ? s => s.square && s.equal : /Only 2 of my sides are parallel/.test(t) ? s => s.parallel === 1 : null;
    return test && only(q, p => { const s = quad(flats(p)[0]); return s.four && test(s); });
  },
  measure(q, t) {
    let a;
    if ((a = has(t, /How long is the (\w+)\?/))) return lengths(q.picture)[a[0]];
    if ((a = has(t, /longer is the (\w+) than the (\w+)/))) { const l = lengths(q.picture); return l[a[0]] - l[a[1]]; }
    if (/end to end/.test(t)) return sum(Object.values(lengths(q.picture)));
    if (/water/.test(t)) {
      const litres = c => c === 'half a litre' ? .5 : parseInt(c, 10) + (/and a half/.test(c) ? .5 : 0), at = scale(q.picture, 'y'), [one, two] = all(q.picture, /(<line[^>]*class="water"[^>]*>)/g).map(([l]) => Math.round((at(attr(l, 'y1') + 23 * .35)) * 100) / 100);
      a = has(t, /up to the (\d) litre line/);
      return only(q, c => litres(c) === (a ? a[0] - one : /altogether/.test(t) ? one + two : two ? Math.abs(one - two) : one));
    }
    const h = heights(q.picture);
    if (/the tallest/.test(t)) return Math.max(...Object.values(h)) - Math.min(...Object.values(h));
    if ((a = has(t, /taller is (.+) than (.+)\?/))) return h[a[0]] - h[a[1]];
  },
  graph(q, t) {
    const g = graph(q.picture), values = Object.values(g), total = sum(values), asked = t.split(/choose|chose|were/).slice(1).join(' ');
    const named = Object.keys(g).map(c => [asked.toLowerCase().search(new RegExp(`\\b${c}\\b`)), c]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(([, c]) => g[c]);
    if (/comes second/.test(t)) { const second = [...values].sort((a, b) => b - a)[1]; return only(q, c => g[c.toLowerCase()] === second); }
    if (/\bthe most\b/.test(t) && q.choices) return only(q, c => g[c.toLowerCase()] === Math.max(...values));
    if (/most and the fewest/.test(t)) return Math.max(...values) - Math.min(...values);
    if (/^How many more/.test(t)) return named[0] - named[1];
    if (/^How many fewer/.test(t)) return named[1] - named[0];
    if (/\bnot\b/.test(t)) return total - named[0];
    if (named.length === 2) return named[0] + named[1];
    if (/altogether\?$/.test(t) && !named.length) return total;
    if (named.length === 1) return named[0];
  },
  chance(q, t) {
    const jar = letters(q.picture, 'marble');
    let a;
    if ((a = has(t, /How likely is it to be (\w+)(?: or (\w+))?\?/))) return only(q, w => w === word(sum(a.filter(Boolean).map(c => times(jar, c))), jar.length));
    if ((a = has(t, /takes out (\d) (\w+) marbles .* How likely is (\w+)\?/))) { assert.ok(times(jar, a[1]) >= a[0]); return only(q, w => w === word(times(jar, a[2]) - (a[1] === a[2] ? a[0] : 0), jar.length - a[0])); }
    if ((a = has(t, /For which jar is (\w+) (\w+)\?/))) return only(q, p => { const l = letters(p, 'marble'); return word(times(l, a[0]), l.length) === a[1]; });
    if ((a = has(t, /wants a (\w+) marble .* the (best|worst) chance/))) { const p = q.choices.map(c => { const l = letters(c.pic, 'marble'); return times(l, a[0]) / l.length; }); return only(q, x => { const l = letters(x, 'marble'); return times(l, a[0]) / l.length === Math[a[1] === 'best' ? 'max' : 'min'](...p); }); }
    if ((a = has(t, /colour is (most|least) likely/))) { const s = letters(q.picture, 'sector'), n = q.choices.map(c => times(s, c.text)); assert.equal(sum(n), s.length); return only(q, c => times(s, c) === Math[a[0] === 'most' ? 'max' : 'min'](...n)); }
    if ((a = has(t, /a number (greater|less) than (\d+)\?/))) { const n = labels(q.picture, 'card').map(Number); return only(q, w => w === word(n.filter(x => a[0] === 'greater' ? x > a[1] : x < a[1]).length, n.length)); }
  },
  position(q, t) {
    const cells = all(q.picture, /class="cell" data-thing="(\w*)" transform="translate\(([\d.]+) ([\d.]+)\)"/g).map(([name, x, y]) => ({ name, x: Number(x), y: Number(y) })), level = k => [...new Set(cells.map(c => c[k]))].sort((a, b) => a - b), xs = level('x'), ys = level('y');
    const named = cells.filter(c => c.name).map(c => c.name);
    assert.equal(new Set(named).size, named.length, 'everything is there once');
    const place = n => { const c = cells.find(c => c.name === n.toLowerCase()); return [ys.indexOf(c.y), xs.indexOf(c.x)]; };
    const spot = s => { // words to row and column
      const [, r, up, c, side] = s.match(/^(?:the )?(\w+) row(?: from the (\w+))?, (?:on the |in the )?(\w+)(?: from the (\w+))?$/i);
      const row = up ? parseInt(r, 10) - 1 : ['top', 'middle', 'bottom'].indexOf(r.toLowerCase()), col = side ? parseInt(c, 10) - 1 : ['left', 'middle', 'right'].indexOf(c);
      return [up === 'bottom' ? ys.length - 1 - row : row, side === 'right' ? xs.length - 1 - col : col];
    };
    const walk = (from, s) => all(s, /(\d) (right|left|up|down)/g).reduce(([r, c], [n, way]) => [r + ({ down: 1, up: -1 }[way] ?? 0) * n, c + ({ right: 1, left: -1 }[way] ?? 0) * n], place(from));
    let a;
    if ((a = has(t, /^What is in (.+)\?/))) return only(q, c => String(place(c)) === String(spot(a[0])));
    if ((a = has(t, /^Where is the (\w+)\?/))) return only(q, c => String(spot(c)) === String(place(a[0])));
    if ((a = has(t, /^Start at the (\w+)\. (Go .+)\. What/))) return only(q, c => String(place(c)) === String(walk(...a)));
    if ((a = has(t, /from the (\w+) to the (\w+)\?/))) return only(q, c => String(walk(a[0], c)) === String(place(a[1])));
  },
};

// Every sum in an explanation has to be true.
function checkSums(text) {
  for (const [left, right] of all(text, /((?:\d+ [+−×÷] )+\d+) = (\d+)/g)) {
    const [first, ...rest] = left.split(/ (?=[+−×÷])/);
    const value = rest.reduce((v, r) => { const n = Number(r.slice(2)); return { '+': v + n, '−': v - n, '×': v * n, '÷': v / n }[r[0]]; }, Number(first));
    assert.equal(value, Number(right), text);
  }
}

// The explanation has to show the right answer too.
function checkExplanation(id, q) {
  const steps = q.steps.join(' ').toLowerCase(), answer = q.choices ? q.choices[q.answer].text : String(q.answer);
  if (answer && id !== 'position') assert.ok(steps.includes(answer.toLowerCase()), `the steps never say ${answer}: ${steps}`);
  // The drawing in the explanation, put in place of the right choice, has to be the right choice as well.
  if (q.choices?.[0].pic && !/pizza|toy/.test(q.text)) assert.equal(SOLVE[id]({ ...q, choices: q.choices.map((c, i) => i === q.answer ? { pic: q.explain } : c) }, q.text), q.answer, q.text);
  if (id === 'place' && !q.choices?.[0].pic) assert.ok([blocks(q.picture), q.answer].includes(blocks(q.explain)), q.text);
  if (id === 'money' && cash(q.explain).length && q.picture) assert.equal(sum(cash(q.explain)), sum(cash(q.picture)));
  if (id === 'pattern' && count(q.explain, 'num')) assert.equal(Number(labels(q.explain, 'num')[labels(q.picture, 'num').indexOf('?')]), q.answer);
  if (id === 'pattern' && count(q.explain, 'tile')) assert.equal(count(q.explain, 'tile'), q.answer);
  if (/How many (edges|corners) does/.test(q.text)) {
    const spots = all(q.explain, /<circle cx="([\d.]+)" cy="([\d.]+)"/g).map(p => p.map(Number));
    assert.equal(spots.length, q.answer);
    spots.forEach((p, i) => spots.slice(i + 1).forEach(o => assert.ok(Math.hypot(p[0] - o[0], p[1] - o[1]) >= 24, 'the numbers do not cover each other')));
  }
  if (count(q.picture, 'water')) for (const s of [q.picture, q.explain]) {
    const numbers = all(s, /<text x="([\d.]+)"[^>]*class="tick"/g), lines = all(s, /<line x1="([\d.]+)"/g);
    assert.ok(numbers.length && lines.length);
    assert.ok(Math.max(...numbers.map(Number)) + 10 < Math.min(...lines.map(Number)), 'no line runs through the numbers on the jug');
  }
  if (id === 'graph') assert.deepEqual(graph(q.explain), graph(q.picture));
  if (id === 'measure' && count(q.picture, 'end')) assert.deepEqual(lengths(q.explain), lengths(q.picture));
  if (id === 'measure' && count(q.picture, 'top')) assert.deepEqual(heights(q.explain), heights(q.picture));
}

for (const kind of KINDS) for (const level of [1, 2, 3]) test(`${kind.id} level ${level}: 500 questions, answers worked out again from the drawing`, () => {
  const rng = seeded(level * 1000 + KINDS.indexOf(kind)), seen = new Set();
  const all500 = Array.from({ length: 500 }, () => kind.make(rng, level)).flatMap(q => [q, ...(q.then ?? [])]);
  for (const q of all500) {
    const said = [q.text, q.unit ?? '', ...q.steps, ...(q.choices ?? []).map(c => c.text)].filter(Boolean).join(' | ');
    const mine = SOLVE[kind.id](q, q.text);
    assert.notEqual(mine, undefined, `no way to check: ${q.text}`);
    assert.ok(near(mine, q.answer, 1e-6), `${q.text} worked out ${mine}, the question says ${q.answer}`);
    assert.ok(Number.isInteger(q.answer));
    if (q.choices) {
      assert.ok(q.choices.length >= 3 && q.choices.length <= 4);
      assert.equal(new Set(q.choices.map(c => c.pic ?? c.text)).size, q.choices.length, 'no two choices are the same');
      assert.ok(q.answer >= 0 && q.answer < q.choices.length);
    } else {
      assert.ok(q.answer >= 1 && q.answer <= 999, `the number keys can write ${q.answer}`);
      assert.equal(typeof q.unit, 'string');
    }
    assert.match(q.text, /^[A-Z].*\?$/);
    assert.doesNotMatch(said, /undefined|NaN|null|  |\.\.| -\d|(^|[=(,|] ?)−\d/, said);
    assert.doesNotMatch(said, /\b1 (tens|ones|hundreds|sides|parts|minutes|shapes|marbles)\b|(?<!1 )\b1 out of \d+ are|color(?!s?\w)/, said);
    for (const s of q.text.split(/(?<=[.?]) /)) assert.ok(s.split(' ').length <= 16, `too long: ${s}`);
    assert.ok(q.steps.length >= 2 && q.steps.every(s => /[.]$/.test(s)), said);
    q.steps.forEach(checkSums);
    for (const svg of [q.picture, q.explain, ...(q.choices ?? []).map(c => c.pic ?? '')]) if (svg) {
      assert.doesNotMatch(svg, /undefined|NaN|Infinity|="-?\d+e/);
      assert.equal(all(svg, /<(svg)\b/g).length, all(svg, /<\/(svg)>/g).length);
    }
    assert.ok(q.explain && (q.picture || q.choices[0].pic));
    assert.ok(kind.topics.includes(q.topic), q.topic);
    checkExplanation(kind.id, q);
    seen.add(q.text + q.picture + q.choices?.map(c => c.pic ?? c.text).join());
  }
  assert.ok(seen.size > 150, `only ${seen.size} different questions`);
});

test('every kind has curriculum codes, and asks about every knowledge point it lists', () => {
  assert.equal(KINDS.length, 10);
  for (const kind of KINDS) {
    const rng = seeded(7), got = new Set();
    for (const level of [1, 2, 3]) for (let i = 0; i < 300; i++) got.add(kind.make(rng, level).topic);
    assert.deepEqual([...got].sort(), [...kind.topics].sort());
    for (const t of kind.topics) assert.match(t, /^mt_[\w-]{10}$/);
    for (const c of kind.codes) assert.match(c, /^AC9M[23](N|A|M|SP|ST|P)\d\d$/);
  }
});

test('the sample page is not linked, and the daily practice does not load it', () => {
  const root = path.join(__dirname, '..');
  for (const f of ['index.html', 'app.js', 'core.js', 'questions.js', 'words.js']) assert.doesNotMatch(fs.readFileSync(path.join(root, f), 'utf8'), /pictures/);
});
