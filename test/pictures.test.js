// Works every answer out again from the drawing and the words the child sees, never from the numbers the question was made with.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { KINDS, verdict, blockKey } = require('../pictures.js');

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

// Sums with + − × ÷, worked out the usual way
function value(text) {
  const [first, ...rest] = text.split(/ (?=[+−×÷] )/), terms = [Number(first)];
  for (const r of rest) { const n = Number(r.slice(2)); if (r[0] === '×') terms.push(terms.pop() * n); else if (r[0] === '÷') terms.push(terms.pop() / n); else terms.push(r[0] === '+' ? n : -n); }
  return sum(terms);
}
const move = '\\(([-\\d.]+) ([-\\d.]+)\\)';
function gridOf(svg) { // the squares, their names and what is in them
  const cells = all(svg, /<rect x="([\d.]+)" y="([\d.]+)" width="64" height="64"/g).map(c => c.map(Number)), xs = [...new Set(cells.map(c => c[0]))].sort((a, b) => a - b), ys = [...new Set(cells.map(c => c[1]))].sort((a, b) => a - b);
  const named = name => all(svg, new RegExp(`(<text[^>]*class="${name}"[^>]*>)([^<]*)<`, 'g')), row1 = named('side').find(([, n]) => n === '1')[0], up = attr(row1, 'y') > ys.at(-1), number = r => up ? ys.length - r : r + 1;
  for (const [tag, l] of named('col')) assert.equal('ABCDEF'[xs.indexOf(attr(tag, 'x') - 32)], l);
  for (const [tag, n] of named('side')) assert.equal(number(ys.findIndex(y => attr(tag, 'y') > y && attr(tag, 'y') < y + 64)), Number(n));
  const at = ([x, y]) => { const c = xs.findIndex(v => x > v && x < v + 64), r = ys.findIndex(v => y > v && y < v + 64); return c < 0 || r < 0 ? null : [c, r]; };
  const things = Object.fromEntries(all(svg, new RegExp(`class="thing" data-name="(\\w+)" transform="translate${move}`, 'g')).map(([n, x, y]) => [n, at([Number(x), Number(y)])]));
  const steps = all(svg, /(<line[^>]*class="step"[^>]*>)/g).map(([l]) => [[attr(l, 'x1'), attr(l, 'y1')], [attr(l, 'x2'), attr(l, 'y2')]].map(at));
  return { things, steps, name: ([c, r]) => `${'ABCDEF'[c]}${number(r)}`, find: n => [...Array(xs.length)].flatMap((_, c) => ys.map((_, r) => [c, r])).find(([c, r]) => `${'ABCDEF'[c]}${number(r)}` === n) };
}
const TURN = { right: [1, 0], east: [1, 0], left: [-1, 0], west: [-1, 0], up: [0, -1], north: [0, -1], above: [0, -1], down: [0, 1], south: [0, 1], below: [0, 1] };
const DAYS_IN = { January: 31, February: 28, March: 31, April: 30, May: 31, June: 30, July: 31, August: 31, September: 30, October: 31, November: 30, December: 31 }, YEAR = Object.keys(DAYS_IN);
const WEEKDAYS = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' }, WEEK = Object.values(WEEKDAYS);
function month(svg) {
  const read = name => all(svg, new RegExp(`(<text[^>]*class="${name}"[^>]*>)([^<]*)<`, 'g')), heads = read('weekday').map(([t, d]) => [attr(t, 'x'), WEEKDAYS[d]]), [name, year] = labels(svg, 'month')[0].split(' ');
  // February has 28 or 29 days, so its calendar and the one of March say which year it is. That year has to begin the month on this day, and not be a leap year.
  if (name === 'February' || name === 'March') assert.ok(new Date(Date.UTC(year, 2, 0)).getUTCDate() === 28, year); else assert.equal(year, undefined);
  const cells = read('date').map(([t, n]) => ({ n: Number(n), day: heads.find(([x]) => Math.abs(x - attr(t, 'x')) < 33)[1] }));
  assert.deepEqual(cells.map(c => c.n), Array.from({ length: DAYS_IN[name] }, (_, i) => i + 1));
  cells.forEach((c, i) => i && assert.equal(WEEK.indexOf(c.day), (WEEK.indexOf(cells[i - 1].day) + 1) % 7));
  const first = WEEK.indexOf(cells[0].day);
  // k days after (or before) a date in this month
  return { name, cells, day: d => WEEK[(first + d - 1 + 70) % 7], date: d => { const i = YEAR.indexOf(name), before = YEAR[(i + 11) % 12]; return d < 1 ? `${d + DAYS_IN[before]} ${before}` : d > DAYS_IN[name] ? `${d - DAYS_IN[name]} ${YEAR[(i + 1) % 12]}` : `${d} ${name}`; } };
}
// Every balance: what is on each side, and which side is lower
function balances(svg) {
  const pans = svg.split('class="pan"').slice(1).map(p => ({ y: attr(p.match(/<rect[^>]*class="tray"[^>]*>/)[0], 'y'), things: all(p, /class="load" data-name="(\w+)"/g).map(m => m[0]), cubes: count(p, 'cube'), grams: sum(labels(p, 'gram').map(g => parseInt(g, 10))) }));
  return pans.flatMap((p, i) => i % 2 ? [] : [{ sides: [p, pans[i + 1]], lower: Math.sign(pans[i + 1].y - p.y) }]);
}
const near2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1;
const mirror = ([x, y], [cx, cy], a) => { const [dx, dy] = [x - cx, y - cy], c = Math.cos(2 * a), s = Math.sin(2 * a); return [cx + dx * c + dy * s, cy + dx * s - dy * c]; };
const folds = (pts, c, a) => pts.every(p => pts.some(q => near2(mirror(p, c, a), q)));
function foldCount(pts) { // tries every line from the middle through a corner or the middle of a side
  let k = 0, x = 0, y = 0;
  pts.forEach(([x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length], d = x1 * y2 - x2 * y1; k += d; x += (x1 + x2) * d; y += (y1 + y2) * d; });
  const c = [x / 3 / k, y / 3 / k], found = [];
  for (const p of pts.flatMap((p, i) => { const n = pts[(i + 1) % pts.length]; return [p, [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]]; })) {
    const a = (Math.atan2(p[1] - c[1], p[0] - c[0]) + Math.PI) % Math.PI;
    if (folds(pts, c, a) && !found.some(b => Math.abs(a - b) < .05 || Math.abs(a - b) > Math.PI - .05)) found.push(a);
  }
  return found.length;
}
const spots = svg => all(svg, new RegExp(`class="spot" data-look="(\\w+)" transform="translate${move}`, 'g')).map(([look, x, y]) => `${look} ${Number(x)} ${Number(y)}`);
const matches = svg => { const s = spots(svg); assert.ok(s.length >= 3); return s.every(m => { const [look, x, y] = m.split(' '); return s.includes(`${look} ${-x} ${y}`); }); };
function fromFold(svg) { // each coloured square: how far along the fold, how far out, and on which side
  const fold = svg.match(/<line[^>]*class="fold"[^>]*>/)[0], tall = attr(fold, 'x1') === attr(fold, 'x2');
  return all(svg, /<rect x="([-\d.]+)" y="([-\d.]+)" width="26"[^>]*class="on"/g).map(p => { const [x, y] = p.map(Number), [along, out] = tall ? [y, x] : [x, y]; return { key: `${along},${out < 0 ? -out - 26 : out}`, side: out < 0 }; });
}
const same = (a, b) => String([...a].sort()) === String([...b].sort());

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
  sums(q, t) {
    const shown = labels(q.picture, 'term'), pick = (q, n) => q.choices ? only(q, c => Number(c) === n) : n;
    let a;
    if (/What number is missing/.test(t)) {
      const fits = Array.from({ length: 200 }, (_, x) => x).filter(x => { const [l, r] = shown.join(' ').replace('?', x).split(' = '); return value(l) === value(r); });
      assert.equal(fits.length, 1);
      return pick(q, fits[0]);
    }
    if (/^Every plate/.test(t)) { const g = q.picture.split('class="group"').slice(1).map(p => count(p, 'thing')); assert.equal(new Set(g).size, 1); return only(q, c => c === g.join(' + ')); }
    if ((a = has(t, /how many more (\w+) than (\w+) there are/))) { const n = Object.fromEntries(q.picture.split('class="many" data-name="').slice(1).map(p => [p.match(/^\w+/)[0], count(p, 'thing')])); return only(q, c => value(c) === n[a[0]] - n[a[1]]); }
    if (/^Which story matches/.test(t)) {
      const [x, sign, y] = shown;
      assert.ok(t.includes(`${x} ${sign} ${y}?`));
      const kind = c => / in each$/.test(c) ? '×' : / shared by /.test(c) ? '÷' : /eaten|away/.test(c) ? '−' : '+';
      return only(q, c => { assert.deepEqual(c.match(/\d+/g), [x, y]); return kind(c) === sign; });
    }
    const tags = labels(q.picture, 'tag').filter(n => n !== '?');
    for (const n of tags) assert.ok(t.includes(n), 'the bags and the words say the same');
    const answer = (a = has(t, /has (\d+) \w+\. That is (\d+) more than/)) ? a[0] - a[1] : (a = has(t, /has (\d+) \w+\. That is (\d+) fewer than/)) ? Number(a[0]) + Number(a[1]) : (a = has(t, /gives away (\d+) .* has (\d+) left/)) ? Number(a[0]) + Number(a[1])
      : (a = has(t, /has (\d+) \w+\. There are (\d+) blue/)) ? a[0] - a[1] : (a = has(t, /has (\d+) \w+ and wants (\d+)/)) ? a[1] - a[0] : (a = has(t, /has (\d+) bags with (\d+) .* finds (\d+) more/)) ? a[0] * a[1] + Number(a[2]) : (a = has(t, /has (\d+) bags with (\d+) .* gives (\d+) /)) ? a[0] * a[1] - a[2] : null;
    return answer !== null && only(q, c => value(c) === answer);
  },
  order(q, t) {
    const pick = n => q.choices ? only(q, c => Number(c) === n) : n;
    let a;
    if ((a = has(t, /go (up|down) by one/))) { const n = labels(q.picture, 'num').map(Number), by = a[0] === 'up' ? 1 : -1; for (let i = 1; i < 4; i++) assert.equal(n[i] - n[i - 1], by); assert.ok(Number.isNaN(n[4])); return pick(n[3] + by); }
    if (/arrow/.test(t)) { const x = scale(q.picture, 'x')(Number(has(q.picture, /class="arrow" transform="translate\(([\d.]+)/)[0])), ticks = labels(q.picture, 'tick').map(Number); assert.ok(near(x, Math.round(x), .4)); if (/halfway/.test(t)) assert.ok(near(x, sum(ticks) / 2, .4)); return pick(Math.round(x)); }
    if ((a = has(t, /more than (\d+) pages, but fewer than (\d+)/))) { assert.deepEqual(labels(q.picture, 'tick'), a); return only(q, c => Number(c) > a[0] && Number(c) < a[1]); }
    if (/number chart/.test(t)) { const [x, y] = all(q.picture, /(<text[^>]*class="square"[^>]*>)([^<]*)</g).map(([g, n]) => ({ x: attr(g, 'x'), y: attr(g, 'y'), n })).sort((a, b) => (a.n === '?') - (b.n === '?')); return pick(Number(x.n) + Math.round((y.y - x.y) / 74) * 10 + Math.round((y.x - x.x) / 74)); }
    const up = labels(q.picture, 'tag').map(Number).sort((a, b) => a - b), low = /lowest|fewest|oldest/.test(t), i = /second/.test(t) ? 1 : 0;
    assert.equal(new Set(up).size, 4);
    return pick(up.at(low ? i : -1 - i));
  },
  map(q, t) {
    const g = gridOf(q.picture), item = c => g.things[c.toLowerCase()];
    let a;
    if ((a = has(t, /^What is in square (\w\d)\?/))) return only(q, c => String(item(c)) === String(g.find(a[0])));
    if ((a = has(t, /^What is one square (?:to the )?(\w+)(?: of)? (\w\d)\?/))) { const [c0, r0] = g.find(a[1]), [x, y] = TURN[a[0]]; return only(q, c => String(item(c)) === String([c0 + x, r0 + y])); }
    if ((a = has(t, /Which square is the (\w+) in\?/))) return only(q, c => c === g.name(item(a[0])));
    if ((a = has(t, /closest to the (\w+)\?/))) { const far = n => { const [p, o] = [item(n), item(a[0])]; return Math.abs(p[0] - o[0]) + Math.abs(p[1] - o[1]); }; assert.equal(q.choices.length, Object.keys(g.things).length - 1); const best = Math.min(...q.choices.map(c => far(c.text))); return only(q, c => far(c) === best); }
    if ((a = has(t, /^Start in square (\w\d)\./))) { const end = all(t, /(\d) squares? (\w+)/g).reduce(([c, r], [n, w]) => [c + TURN[w][0] * n, r + TURN[w][1] * n], g.find(a[0])); return only(q, c => /What do you find/.test(t) ? String(item(c)) === String(end) : c === g.name(end)); }
    if ((a = has(t, /^Each square is (\d+) metres .* walk (\w+)\?/))) { const n = g.steps.filter(([p, o]) => String([o[0] - p[0], o[1] - p[1]]) === String(TURN[a[1]])).length * a[0]; return q.choices ? only(q, c => Number(c) === n) : n; }
  },
  calendar(q, t) {
    const m = month(q.picture);
    let a;
    if ((a = has(t, /^How many (\w+day)s are there in (\w+)\?/))) { assert.equal(a[1], m.name); return m.cells.filter(c => c.day === a[0]).length; }
    if ((a = has(t, /date of the (\w+) (\w+) in/))) { const d = m.cells.filter(c => c.day === a[1])[['first', 'second', 'third', 'fourth'].indexOf(a[0])].n; return only(q, c => c === m.date(d)); }
    const d = Number(has(t, new RegExp(` on (\\d+) ${m.name}|Today is (\\d+) ${m.name}`)).find(Boolean));
    if (/tomorrow\?|yesterday/.test(t)) return only(q, c => c === m.day(d + (/tomorrow/.test(t) ? 1 : -1)));
    if ((a = has(t, /party is on (\d+) \w+\. How many days/))) { const today = Number(has(t, /^Today is (\d+)/)[0]); return q.choices ? only(q, c => Number(c) === a[0] - today) : a[0] - today; }
    if ((a = has(t, /exactly (\d) weeks later/))) return only(q, c => c === m.date(d + 7 * a[0]));
    if ((a = has(t, /starts tomorrow and lasts (\d+) days/))) return only(q, c => c === m.date(d + Number(a[0])));
    if ((a = has(t, /sent (\d+) days before/))) return only(q, c => c === m.day(d - a[0]));
    if ((a = has(t, /in (\d+) days\./))) return only(q, c => c === (/What date/.test(t) ? m.date : m.day)(d + Number(a[0])));
  },
  mass(q, t) {
    if (/two bags/.test(t)) {
      const deg = has(q.picture, /class="needle" transform="rotate\(([-\d.]+)\)"/)[0], marks = all(q.picture, /(<text[^>]*class="tick"[^>]*>)(\d)</g).map(([g, n]) => [Math.atan2(attr(g, 'x'), 22 * .35 - attr(g, 'y')) * 180 / Math.PI, Number(n)]);
      const both = marks.find(([d]) => near(((d - deg) % 360 + 540) % 360, 180, 1))[1], kg = c => c === 'half a kilogram' ? .5 : parseInt(c, 10) + (/half/.test(c) ? .5 : 0);
      return only(q, c => kg(c) === both / 2);
    }
    const s = balances(q.picture), what = c => c.replace(/^(The|One) /, '');
    if (/^Look at the scale\./.test(t)) { const [{ sides, lower }] = s, side = /heavier/.test(t) ? lower : -lower; return only(q, c => lower ? sides[side > 0 ? 1 : 0].things[0] === what(c) : c === 'They are the same'); }
    if (/three scales/.test(t)) {
      const heavier = s.map(({ sides, lower }) => { assert.ok(lower); return lower > 0 ? [sides[1].things[0], sides[0].things[0]] : [sides[0].things[0], sides[1].things[0]]; }), side = /heaviest/.test(t) ? 1 : 0;
      return only(q, c => !heavier.some(p => p[side] === what(c)));
    }
    for (const x of s) assert.equal(x.lower, 0, 'the scale is level');
    const pick = n => q.choices ? only(q, c => Number(c) === n) : n;
    if (/one \w+ or one/.test(t)) { const w = Object.fromEntries(s.map(({ sides: [l, r] }) => [l.things[0], r.cubes / l.things.length])), best = Math[/heavier/.test(t) ? 'max' : 'min'](...Object.values(w)); return only(q, c => w[what(c)] === best); }
    if (/cubes heavier/.test(t)) { const w = Object.fromEntries(s.map(({ sides: [l, r] }) => [l.things[0], r.cubes])), [x, y] = has(t, /is the (\w+) than the (\w+)/); return pick(w[x] - w[y]); }
    const [one, other] = [...s[0].sides].sort((a, b) => b.things.length - a.things.length), k = /grams/.test(t) ? 'grams' : 'cubes';
    return pick(other[k] - one[k]);
  },
  symmetry(q, t) {
    if (/the same on both sides/.test(t)) return only(q, p => matches(p) !== /NOT/.test(t));
    if (/half match/.test(t)) { const half = fromFold(q.picture); return only(q, p => { const other = fromFold(p); return half[0].side !== other[0].side && same(half.map(x => x.key), other.map(x => x.key)); }); }
    if (/Which line/.test(t)) { const [pts] = flats(q.picture), ok = Object.fromEntries(all(q.picture, /(<line[^>]*class="axis"[^>]*>).*?<text[^>]*>(\w)</g).map(([l, n]) => { const p = ['x1', 'y1', 'x2', 'y2'].map(k => attr(l, k)); return [n, folds(pts, p, Math.atan2(p[3] - p[1], p[2] - p[0]))]; })); return only(q, c => ok[c.at(-1)]); }
    if (/How many fold lines/.test(t)) { const n = foldCount(flats(q.picture)[0]); return q.choices ? only(q, c => Number(c) === n) : n; }
    const n = has(t, /exactly (\d) fold/);
    return n && only(q, p => foldCount(flats(p)[0]) === Number(n[0]));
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
  if (q.choices?.[0].pic && !/pizza|toy|half match/.test(q.text)) assert.equal(SOLVE[id]({ ...q, choices: q.choices.map((c, i) => i === q.answer ? { pic: q.explain } : c) }, q.text), q.answer, q.text);
  // Two drawings after a take away or an add: what there was, then what there is
  const both = /^(?:Take away|Add) \d+ tens?/.test(q.text) || q.explain.includes(' to start with');
  if (id === 'place' && !q.choices?.[0].pic) assert.ok(both ? blocks(q.explain) === blocks(q.picture) + q.answer : [blocks(q.picture), q.answer].includes(blocks(q.explain)), q.text);
  if (id === 'place') {
    for (const p of [q.picture, ...(q.choices || []).map(c => c.pic), q.explain].filter(p => p && count(p, 'hundred') + count(p, 'ten') + count(p, 'one'))) {
      assert.equal(count(p, 'key'), 0, 'the key is not part of the number');
      assert.deepEqual(blockKey(p).match(/= \d+/g), ['= 100', '= 10', '= 1']);
    }
  }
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
  if (id === 'measure' && count(q.picture, 'top')) {
    assert.deepEqual(heights(q.explain), heights(q.picture));
    const told = all(q.explain, /(<text[^>]*class="told"[^>]*>)/g).map(([g]) => attr(g, 'y')), dashed = all(q.explain, /(<line[^>]*class="top"[^>]*>)/g).map(([l]) => attr(l, 'y1'));
    assert.ok(told.length === 2 && Math.min(...told) - 20 > Math.max(...dashed), 'no dashed line runs through the heights');
  }
  if (id === 'order' || id === 'sums' && /missing/.test(q.text)) assert.ok(all(q.explain, />([^<]+)<\/text>/g).some(([w]) => w === (q.choices ? q.choices[q.answer].text : String(q.answer))), 'the drawing shows the answer');
  if (id === 'order') for (const [found] of all(q.explain, /(<text[^>]*class="found"[^>]*>)/g)) for (const [tick] of all(q.explain, /(<text[^>]*class="tick"[^>]*>)/g)) assert.ok(Math.abs(attr(found, 'x') - attr(tick, 'x')) >= 55 || attr(found, 'y') - attr(tick, 'y') > 20, 'the answer does not run into the next number');
  if (id === 'map') {
    const g = gridOf(q.explain), lit = all(q.explain, /<rect x="([\d.]+)" y="([\d.]+)" width="64" height="64" fill="#ffe27a"/g).length;
    if (/metres/.test(q.text)) assert.deepEqual(g.steps, gridOf(q.picture).steps);
    else assert.ok(lit === 1 || /closest/.test(q.text));
  }
  if (id === 'calendar') { // the numbered days are the days that were counted
    const days = has(q.text, / (\d+) days/), weeks = has(q.text, /(\d) weeks/), marks = all(q.explain, /r="10.5"/g).length;
    month(q.explain);
    if (days || weeks) assert.equal(marks, Number((days ?? weeks)[0]));
    if (/How many/.test(q.text)) assert.equal(String(marks), answer);
  }
  if (id === 'mass' && /cubes weigh|How many grams/.test(q.text)) { const [was, { sides, lower }] = balances(q.explain), [one, other] = [...sides].sort((a, b) => b.things.length - a.things.length); assert.deepEqual([was.lower, lower], [0, 0]); assert.deepEqual([was.sides], balances(q.picture).map(b => b.sides)); assert.equal(one.cubes + one.grams, 0); assert.equal(String(other.cubes + other.grams), answer); }
  if (id === 'symmetry') {
    if (/half match/.test(q.text)) { const f = fromFold(q.explain), [l, r] = [true, false].map(s => f.filter(x => x.side === s).map(x => x.key)); assert.ok(same(l, r)); }
    if (/How many fold lines/.test(q.text)) assert.equal(String(count(q.explain, 'axis')), answer);
    if (count(q.explain, 'axis')) { const [pts] = flats(q.explain); for (const [l] of all(q.explain, /(<line[^>]*class="axis"[^>]*>)/g)) { const p = ['x1', 'y1', 'x2', 'y2'].map(k => attr(l, k)); assert.ok(folds(pts, p, Math.atan2(p[3] - p[1], p[2] - p[0])), 'every line drawn is a fold line'); } }
  }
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
  assert.equal(KINDS.length, 16);
  for (const kind of KINDS) {
    const rng = seeded(7), got = new Set();
    for (const level of [1, 2, 3]) for (let i = 0; i < 300; i++) got.add(kind.make(rng, level).topic);
    assert.deepEqual([...got].sort(), [...kind.topics].sort());
    for (const t of kind.topics) assert.match(t, /^mt_[\w-]{10}$/);
    for (const c of kind.codes) assert.match(c, /^AC9M[234](N|A|M|SP|ST|P)\d\d$/);
  }
});

test('the sample page is not linked from the daily practice', () => {
  const root = path.join(__dirname, '..');
  for (const f of ['index.html', 'map.html', 'app.js', 'core.js', 'questions.js', 'words.js']) assert.doesNotMatch(fs.readFileSync(path.join(root, f), 'utf8'), /pictures(-page|\.html)/);
});

test('after the answer: a choice inside a sentence starts with a small letter, names keep their capital', () => {
  const rng = seeded(5), said = given => (q => verdict(q, given))({ choices: [{ text: 'The apple' }, { text: 'The drum' }, { text: 'Tuesday' }, { text: 'Line A' }, { text: 'Ben' }, { text: 'B3' }, { text: 'They are the same' }, { text: 'May' }], answer: 1 });
  assert.deepEqual([0, 2, 3, 4, 5, 6, 7].map(i => said(i).match(/chose (.*?)\. The answer is the drum\.$/)[1]), ['the apple', 'Tuesday', 'Line A', 'Ben', 'B3', 'they are the same', 'May']);
  assert.equal(said(1), 'Yes, that is right.');
  assert.equal(verdict({ answer: 5, unit: '$' }, 6), 'You wrote $6. The answer is $5.');
  assert.equal(verdict({ choices: [{ pic: '<svg>' }, { pic: '<svg>' }], answer: 1 }, 0), 'You chose A. The answer is B.');
  const capitals = new Set();
  for (const kind of KINDS) for (const level of [1, 2, 3]) for (let i = 0; i < 1000; i++) {
    const q = kind.make(rng, level);
    if (q.choices) q.choices.forEach((c, i) => { if (i !== q.answer) for (const [, word] of verdict(q, i).matchAll(/(?:chose|answer is) ([A-Z][a-z]\w*)/g)) capitals.add(word); });
  }
  for (const word of capitals) assert.match(word, /^(\w+day|Line|Ben|Tom|Sam|Max|Emma|Jack|Grace|Ruby|January|February|March|April|May|June|July|August|September|October|November|December)$/);
});
