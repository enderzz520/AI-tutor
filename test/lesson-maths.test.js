// The twenty-three lessons of lesson-maths.js, -2.js, -3.js and -4.js. Every answer is worked out again from what the child sees: the words, the numbers and the drawing.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { newSteps, questionOf, stepOf, stepsCheck, stepsNext } = require('../lesson-steps.js');
const ALL = Object.values({ ...require('../lesson-maths.js'), ...require('../lesson-maths-2.js'), ...require('../lesson-maths-3.js'), ...require('../lesson-maths-4.js') });
const { seeded } = require('../tools/pretend-child.js');

const SEEDS = [...Array(250).keys()];
// Every step of many lessons, done right
function* stepsOf(lesson, seeds = SEEDS) {
  for (const seed of seeds) {
    const l = newSteps(lesson, seeded(seed));
    while (l.part !== 'end') {
      const step = stepOf(lesson, l);
      if (!step || l.done) { stepsNext(lesson, l); continue; }
      yield { l, step, p: questionOf(l) };
      step.solve?.(l.work); stepsCheck(lesson, l, step.want);
    }
  }
}
const bare = html => html.replace(/<[^>]*>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<');

test('there are twenty-three, and each goes watch, together, alone, and to its end, right or wrong', () => {
  assert.equal(ALL.length, 23);
  for (const lesson of ALL) for (const seed of SEEDS) for (const right of [true, false]) {
    const l = newSteps(lesson, seeded(seed));
    let n = 0;
    while (l.part !== 'end') {
      assert.ok(lesson.lines[l.say], l.say); assert.ok(n++ < 60, lesson.id);
      const step = stepOf(lesson, l);
      if (!step || l.done) { stepsNext(lesson, l); continue; }
      if (right) { step.solve?.(l.work); stepsCheck(lesson, l, step.want); assert.equal(l.misses, 0); continue; }
      const said = [];
      for (let i = 0; i < 3; i++) { stepsCheck(lesson, l, step.hand ? undefined : step.want + 1); said.push(l.say); }
      assert.deepEqual([l.done, l.told, ...said.slice(1)], [true, true, step.help, step.told]);
      assert.equal(new Set(said).size, 3, said.join()); for (const id of said) assert.ok(lesson.lines[id], id);
    }
    assert.deepEqual([l.alone.length, l.right, l.say], [3, right ? 3 : 0, `${lesson.id}-end${right ? '' : '-soon'}`]);
    assert.ok(l.together.length === 3 && lesson.captions.length === lesson.frames && lesson.frames === 6);
  }
});

test('different mistakes get different help, and every line can be heard', () => {
  for (const lesson of ALL) {
    const heard = new Set([...Array(lesson.frames).keys()].map(i => `${lesson.id}-watch-${i}`).concat(['right', 'end', 'end-soon'].map(x => `${lesson.id}-${x}`))), kinds = {};
    for (const { step } of stepsOf(lesson)) {
      if (step.paints) { for (const id of [step.say, step.help, step.told]) heard.add(id); const { rows, cols, want: [r, c] } = step.paints; for (let y = 1; y <= rows; y++) for (let x = 1; x <= cols; x++) if (y !== r || x !== c) { const id = step.wrong({ r: y, c: x }); assert.ok(lesson.lines[id], id); heard.add(id); } continue; }
      if (step.places) { for (const id of [step.say, step.help, step.told]) { assert.ok(lesson.lines[id], id); heard.add(id); } const { chips, slots } = step.places, oth = step.wrong({ on: {} }); assert.ok(lesson.lines[oth], oth); heard.add(oth); for (const [s] of slots) for (let i = 0; i < chips.length; i++) { const id = step.wrong({ on: { [i]: s } }); assert.ok(lesson.lines[id], id); heard.add(id); } continue; }
      for (const id of [step.say, step.other, step.help, step.told, ...step.slips.map(s => s[1])]) { assert.ok(lesson.lines[id], id); heard.add(id); }
      const values = step.slips.map(s => s[0]);
      assert.equal(new Set(values).size, values.length, step.say);
      for (const [v, line] of step.slips) { assert.equal(step.hand ? step.wrong({ pick: v }) : step.wrong(v), line); assert.notEqual(v, step.hand ? step.right_is : step.want); }
      const k = kinds[step.say] ??= new Set(); for (const s of step.slips) k.add(s[1]); k.add(step.other);
    }
    assert.deepEqual(Object.keys(lesson.lines).filter(id => !heard.has(id)), [], `${lesson.id}: lines that are never said`);
    for (const say in kinds) if (/-alone/.test(say)) assert.ok(kinds[say].size >= 2, `${say}: ${[...kinds[say]]}`);
  }
});

test('the lines are short and simple, say no number of the question, and read well aloud', () => {
  for (const lesson of ALL) for (const [id, text] of Object.entries(lesson.lines)) {
    assert.match(text, /^[A-Z][A-Za-z ,.?'-]*[.?]$/, id);
    for (const s of text.split(/(?<=[.?]) /)) assert.ok(s.split(' ').length <= 16, `${id}: ${s}`);
  }
});

// ---------- Worked out again ----------
const digits = n => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
const hands = svg => { const [, hour] = svg.match(/class="(?:hour)"[^>]*rotate\(([\d.]+)\)/), [, minute] = svg.match(/class="(?:minute)"[^>]*rotate\(([\d.]+)\)/); const m = Math.round(minute / 6) % 60; return [Math.round((hour - m / 2) / 30) % 12 || 12, m]; };
const boxes = html => [...html.matchAll(/<span class="([^"]*)">([^<]*)<\/span>/g)].map(m => m[2]);
const missing = list => { const i = list.indexOf('?'), n = list.map(Number), k = n.findIndex((v, j) => !Number.isNaN(v) && !Number.isNaN(n[j + 1])), by = n[k + 1] - n[k]; n.forEach((v, j) => { if (!Number.isNaN(v)) assert.equal(v, n[k] + (j - k) * by, list.join()); }); return n[k] + (i - k) * by; };
const parts = html => [...html.matchAll(/class="part"[^>]*fill="([^"]*)"/g)].map(m => m[1]), coloured = html => parts(html).filter(c => c !== '#fffdf8').length;
const points = svg => [...svg.matchAll(/<path class="shape" d="M([^Z]*)Z"/g)].map(m => m[1].split('L').map(p => p.split(' ').map(Number)));
const squares = pts => pts.filter((p, i) => { const [a, b] = [pts.at(i - 1), pts[(i + 1) % pts.length]], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]]; return Math.abs((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) < .02; }).length;
const sides = svg => [...svg.matchAll(/class="side"[^>]*>([^<]*)</g)].map(m => m[1]);
const minutes = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const clock = t => (Math.floor(t / 60) % 12 || 12) * 100 + t % 60;
function story(text) {
  const n = text.match(/\d+/g).map(Number), names = text.match(/\b(?:Ruby|Max|Ben|Emma|Sam|Grace|Jack|Tom)\b/g) ?? [];
  if (/shared by/.test(text)) return n[0] / n[1];
  if (/^There are/.test(text)) return n[0] * n[1];
  if (/How many more/.test(text)) return n[0] - n[1];
  if (/That is \d+ more than/.test(text)) { assert.notEqual(names[0], names[1]); return n[0] - n[1]; }
  assert.equal(names[1], names[3], text); assert.equal(names[0], names[2], text);
  return n[0] + n[1];
}
function graph(html, name) { // what the drawing shows for a name, without the numbers of the explanation
  const cats = [...html.matchAll(/class="cat"[^>]*>([^<]*)</g)].map(m => m[1]), i = cats.indexOf(name);
  if (/class="key"/.test(html)) return html.split('class="row"').slice(1)[i].split('class="whole"').length - 1 + (0) === 0 ? 0 : (html.split('class="row"').slice(1)[i].split('class="whole"').length - 1) * Number(html.match(/class="key"[^>]*>= (\d+)/)[1]);
  const bars = [...html.matchAll(/<rect([^>]*class="bar"[^>]*)>/g)].map(m => Number(m[1].match(/height="([\d.]+)"/)[1])), ticks = [...html.matchAll(/<text[^>]*y="([\d.]+)"[^>]*class="tick"[^>]*>(\d+)</g)].map(m => [Number(m[1]), Number(m[2])]);
  return Math.round(bars[i] / (ticks[0][0] - ticks[1][0]) * (ticks[1][1] - ticks[0][1]));
}
const titleSum = t => { const [a, op, b] = bare(t).split(' '); return { '+': +a + +b, '−': a - b, '×': a * b }[op]; };
// { lesson: { step: (what is drawn, the words over it, the question) => the answer } }
const SOLVE = {
  clock: { hour: d => hands(d)[0], minutes: d => hands(d)[1], fives: d => Math.floor(hands(d)[1] / 5) * 5, marks: d => hands(d)[1], alone: d => hands(d)[0] * 100 + hands(d)[1],
    words: (d, t, p, step) => { const [h, m] = hands(d), next = h % 12 + 1; return step.options.find(o => o[1] === (m === 15 ? `quarter past ${h}` : m === 30 ? `half past ${h}` : `quarter to ${next}`))[0]; } },
  numbers: { jump: d => { const n = boxes(d).slice(0, 2).map(Number); return Math.abs(n[1] - n[0]); }, next: d => missing(boxes(d)), down: d => missing(boxes(d)), gap: d => missing(boxes(d)), alone: d => missing(boxes(d)) },
  bigadd: { all: (d, t) => titleSum(t), ones: (d, t) => { const [a, , b] = t.split(' '); return a % 10 + b % 10; }, tens: (d, t) => { const [a, , b] = t.split(' '); return Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 + (a % 10 + b % 10 > 9); }, alone: (d, t) => titleSum(t) },
  bigtake: { all: (d, t) => titleSum(t), ones: (d, t) => titleSum(t) % 10, tens: (d, t) => Math.floor(titleSum(t) / 10) % 10, nine: (d, t) => Math.floor(titleSum(t) / 10) % 10, alone: (d, t) => titleSum(t),
    enough: (d, t) => { const [a, , b] = t.split(' '); return a % 10 < b % 10 ? 'no' : 'yes'; }, where: (d, t) => { const [a] = t.split(' '); return digits(a)[1] === 0 ? 'hundreds' : 'tens'; } },
  compare: { bigger: (d, t, p, step) => String(Math.max(...step.options.map(o => o[1]))), most: (d, t, p, step) => String(Math.max(...step.options.map(o => o[1]))), least: (d, t, p, step) => String(Math.min(...step.options.map(o => o[1]))),
    sign: d => { const [a, b] = bare(d).match(/\d+/g).map(Number); return a > b ? 'more' : a < b ? 'less' : 'same'; },
    alone: (d, t) => {
      const box = bare(t).match(/^(\d)\?(\d) is (bigger|smaller) than (\d+)/);
      if (box) { const fits = [...Array(10).keys()].filter(x => { const n = Number(`${box[1]}${x}${box[2]}`); return box[3] === 'bigger' ? n > box[4] : n < box[4]; }); assert.equal(fits.length, 1, `only one digit fits: ${bare(t)}`); return fits[0]; }
      return Math[/biggest/.test(t) ? 'max' : 'min'](...d.match(/\d+/g).map(Number));
    } },
  parts: { colour: d => `1,${d.match(/<b>(\d+)<\/b>/)[1]}`, bottom: d => parts(d).length, top: d => coloured(d), alone: (d, t) => /bottom/.test(t) ? parts(d).length : /more/.test(t) ? parts(d).length - coloured(d) : coloured(d),
    equal: (d, t, p, step) => { const even = o => { const cuts = [...o[1].matchAll(/A88 88 0 (\d) 1 ([\d.]+)[ ,]([\d.]+)Z/g)].map(m => Math.atan2(m[2] - 100, 100 - m[3])), size = cuts.map((c, i) => ((c - (cuts[i - 1] ?? 0)) + 8 * Math.PI) % (2 * Math.PI)); return new Set(size.map(s => (s % (2 * Math.PI)).toFixed(1))).size === 1; }, right = step.options.filter(even); assert.equal(right.length, 1); return right[0][0]; },
    bigger: (d, t, p, step) => { const n = o => Number(bare(o[1]).slice(1)); return n(step.options[0]) < n(step.options[1]) ? 'a' : 'b'; } },
  corners: { sides: d => points(d)[0].length, name: d => ({ 3: '3', 4: '4' }[points(d)[0].length] ?? '0'), alone: (d, t) => /How many sides/.test(t) ? points(d)[0].length : /square corners/.test(t) ? squares(points(d)[0]) : points(d).filter(p => p.length === 3).length,
    square: (d, t, p, step) => { const right = step.options.filter(o => { const pts = o[1].match(/d="M([^"]*)"/)[1].split('L').map(x => x.split(' ').map(Number)); return squares([pts[0], pts[1], pts[2]].map(x => x)) && Math.abs((pts[0][0] - pts[1][0]) * (pts[2][0] - pts[1][0]) + (pts[0][1] - pts[1][1]) * (pts[2][1] - pts[1][1])) < 60; }); assert.equal(right.length, 1); return right[0][0]; } },
  around: { all: (d, t, p, step) => around(d, step.look(true)), alone: (d, t, p, step) => around(d, step.look(true), t), square: (d, t) => { const n = t.match(/(\d+) cm/)[1]; return `${n},${n}`; }, opposite: d => parseInt(sides(d)[0], 10) },
  facts: { two: (d, t) => 2 * t.split(' ')[2], four: (d, t) => 4 * t.split(' ')[2], ten: (d, t) => 10 * t.split(' ')[2], double: (d, t) => titleSum(t), less: (d, t) => titleSum(t), alone: (d, t) => titleSum(bare(t).match(/\d+ × \d+/)[0]) },
  stories: { work: (d, t) => story(t), alone: (d, t) => story(t), sum: (d, t, p, step) => { const n = t.match(/\d+/g).map(Number), want = story(t); return step.options.find(o => titleSum(o[1]) === want && n.every(x => o[1].includes(x)))[0]; },
    // The longer bar belongs to the one with more, and the groups are equal
    draw: (d, t, p, step) => { const names = t.match(/\b(?:Ruby|Max|Ben|Emma|Sam|Grace|Jack|Tom)\b/g), first = names && (/That is/.test(t) ? names[0] : names[1]), n = t.match(/\d+/g).map(Number), right = step.options.filter(o => { const texts = [...o[1].matchAll(/<text[^>]*>([^<]*)</g)].map(m => m[1]); return names ? texts[0] === first : texts.length === n[0] && texts.every(x => +x === n[1]); }); assert.equal(right.length, 1, t); return right[0][0]; } },
  graphs: { bar: (d, t, p, step) => { const n = +bare(d).match(/: (\d+)/)[1], rows = [...step.table({ r: 0, c: 0 }).matchAll(/<b>(\d+)<\/b>/g)].map(m => +m[1]); return `${rows.length - rows.indexOf(n)},1`; }, scale: d => { const t = [...d.matchAll(/class="tick"[^>]*>(\d+)</g)].map(m => +m[1]); return t[1] - t[0]; }, key: d => Number(d.match(/class="key"[^>]*>= (\d+)/)[1]), read: (d, t, p, step) => graph(d, step.sum.split(':')[0]), pictures: (d, t, p, step) => graph(d, step.sum.split(':')[0]), other: (d, t, p, step) => graph(d, step.sum.split(':')[0]), more: (d, t, p, step) => titleSum(step.sum),
    alone: (d, t) => { const names = t.match(/\b\w+day\b/g); return names.reduce((n, x) => n + graph(d, x), 0); } },
  howlong: { alone: (d, t) => { const [a, b] = t.match(/\d+:\d\d/g).map(minutes); if (/When does it end/.test(t)) return clock(a + Number(t.match(/takes (\d+)/)[1])); if (/ pm/.test(t)) return (b + 720 - a) / 60; return b < a ? b + 720 - a : b - a; },
    to: (d, t) => { const a = minutes(t.match(/\d+:\d\d/)[0]); return Math.ceil(a / 60) * 60 - a; }, after: (d, t) => minutes(t.match(/\d+:\d\d/g)[1]) % 60, hours: (d, t) => { const [a, b] = t.match(/\d+:\d\d/g).map(minutes); return Math.floor((b < a ? b + 720 : b) / 60) - Math.ceil(a / 60); },
    all: (d, t, p, step) => { const [a, b] = t.match(/\d+:\d\d/g).map(minutes); return (b < a ? b + 720 : b) - a - 60 * (step.sum ? parseInt(step.sum, 10) : 0); }, left: (d, t) => { const a = minutes(t.match(/\d+:\d\d/)[0]); return Number(t.match(/takes (\d+)/)[1]) - (Math.ceil(a / 60) * 60 - a); }, end: (d, t) => clock(minutes(t.match(/\d+:\d\d/)[0]) + Number(t.match(/takes (\d+)/)[1])) },
};
const fairShare = t => { const [n, by] = t.match(/\d+/g).map(Number); assert.equal(n % by, 0, t); return n / by; };
const picked = (step, fits) => { const right = step.options.filter(o => fits(o[1])); assert.equal(right.length, 1, JSON.stringify(step.options)); return right[0][0]; };
const pans = d => d.split('class="pan"').slice(1).map(p => ({ low: Number(p.match(/<rect[^>]*?y="([\d.-]+)"/)[1]), things: [...p.matchAll(/data-name="(\w+)"/g)].map(m => m[1]), cubes: p.split('class="cube"').length - 1 }));
const scales = d => { const p = pans(d); return p.flatMap((x, i) => i % 2 ? [] : [[x, p[i + 1]]]); };
const beats = d => scales(d).map(([l, r]) => { assert.notEqual(l.low, r.low); return l.low > r.low ? [l.things[0], r.things[0]] : [r.things[0], l.things[0]]; }); // [heavy, light]
const levels = d => scales(d).map(([l, r]) => { assert.equal(l.low, r.low); return (r.cubes - l.cubes) / l.things.length; });
const waters = d => [...d.matchAll(/<line[^>]*y1="([\d.]+)"[^>]*class="water"/g)].map(m => (262 - m[1]) / 44);
const inWords = v => v % 1 ? `${Math.floor(v)} and a half litres` : v === 1 ? '1 litre' : `${v} litres`;
// Which weekday a date is, read from the drawing: the names at the top and the dates under them
function month(d) {
  const at = c => [...d.matchAll(new RegExp(`<text x="([\\d.]+)" y="[\\d.]+"[^>]*class="${c}"[^>]*>([^<]*)<`, 'g'))].map(m => [Number(m[1]), m[2]]), heads = at('weekday');
  return at('date').map(([x, n]) => [Number(n), heads.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a)[1]]);
}
const datesOf = (d, day) => month(d).filter(x => day.startsWith(x[1])).map(x => x[0]), NTH = { first: 0, second: 1, third: 2, fourth: 3 };
const nth = (d, t) => { const [, n, day] = t.match(/the (\w+) (\w+day)/i); return datesOf(d, day)[NTH[n]]; };
const about = (t, to) => { const [a, b] = t.match(/\d+/g).map(n => Math.round(n / to) * to); return /gives/.test(t) ? a - b : a + b; };
const arrow = d => { const x = Number(d.match(/class="arrow" transform="translate\(([\d.]+)/)[1]), t = [...d.matchAll(/<text x="([\d.]+)"[^>]*class="tick"[^>]*>(\d+)</g)].map(m => [Number(m[1]), Number(m[2])]); return t[0][1] + (x - t[0][0]) / (t[1][0] - t[0][0]) * (t[1][1] - t[0][1]); };
const twoSteps = t => { const n = t.match(/\d+/g).map(Number); if (/packs/.test(t)) return { first: n[0] * n[1], all: n[0] * n[1] + n[3], spare: `$${n[2]} a pack` }; if (/years old/.test(t)) return { first: n[1] + n[2], all: n[1] + n[2] - n[3], spare: `${n[0]} years old` }; return { first: n[0] * n[1], all: n[3] - n[0] * n[1], spare: `${n[2]} pages` }; };
Object.assign(SOLVE, {
  needed: { spare: (d, t, p, step) => picked(step, o => o === twoSteps(t).spare), packs: (d, t) => twoSteps(t).first, come: (d, t) => twoSteps(t).first, pay: (d, t) => twoSteps(t).first, 'then-packs': (d, t) => twoSteps(t).all, 'then-come': (d, t) => twoSteps(t).all, 'then-pay': (d, t) => twoSteps(t).all, alone: (d, t) => twoSteps(t).all },
  divide: { ask: (d, t) => /shared by/.test(t) ? 'each' : 'groups', share: (d, t) => fairShare(t), bags: (d, t) => fairShare(t), sum: (d, t) => fairShare(t), alone: (d, t) => /^How many/.test(t) ? fairShare(t.match(/\d+/g).reverse().join()) : fairShare(t),
    check: (d, t, p, step) => { const n = Number(t.match(/\d+/)[0]); assert.equal(titleSum(step.sum), n); return n; },
    match: (d, t, p, step) => { const [n, by] = t.match(/\d+/g); return picked(step, o => o.startsWith(`${n} `) && (o.includes(`shared by ${by} `) || o.includes(`with ${by} in every bag`))); } },
  undo: { whole: (d, t, p, step) => titleSum(step.sum), back: (d, t, p, step) => titleSum(step.sum), other: (d, t, p, step) => titleSum(step.sum), now: (d, t) => titleSum(t.match(/\d+ − \d+/)[0]), mend: (d, t) => titleSum(t.match(/\d+ − \d+/)[0]), check: (d, t, p, step) => { const n = t.match(/\d+/g); assert.equal(step.sum, `${n[2]} + ${n[1]} = `); return titleSum(step.sum); },
    think: (d, t, p, step) => { const [w, a] = t.match(/\d+/g); assert.equal(step.sum + step.unit, `${a} +  = ${w}`); return w - a; }, fair: (d, t) => { const [, sum, says] = t.match(/(\d+ − \d+) = (\d+)/); return titleSum(sum) === Number(says) ? 'yes' : 'no'; },
    alone: (d, t) => { const n = t.match(/\d+/g).map(Number); return /take away/.test(t) ? n[0] + n[1] : /I add/.test(t) ? n[1] - n[0] : n[0] - n[1]; } },
  weigh: { heavier: d => beats(d)[0][0], lighter: d => beats(d)[0][1], heaviest: d => { const [x, y] = beats(d); assert.equal(x[1], y[0]); return x[0]; }, cubes: d => levels(d)[0], 'cubes-two': d => levels(d)[0], more: d => { const [a, b] = levels(d); return a - b; }, off: d => scales(d)[0][0].cubes, now: d => levels(d)[0],
    alone: (d, t) => { const l = levels(d); if (l.length === 1) return l[0]; const s = scales(d), n = x => l[s.findIndex(p => p[0].things[0] === x)], [, a, b] = t.match(/is the (\w+) than the (\w+)/); return n(a) - n(b); } },
  jugs: { small: () => 'half', read: (d, t, p, step) => picked(step, o => o === inWords(waters(d)[0])), 'read-next': (d, t, p, step) => picked(step, o => o === inWords(waters(d)[0])), 'read-last': (d, t, p, step) => picked(step, o => o === inWords(waters(d)[0])), now: d => waters(d)[0], more: (d, t) => t.match(/\d+/)[0] - waters(d)[0], both: d => waters(d)[0] + waters(d)[1],
    alone: (d, t) => /cups/.test(t) ? waters(d)[0] * 2 : /line/.test(t) ? t.match(/\d+/)[0] - waters(d)[0] : waters(d)[0] },
  about: { ten: d => Math.round(arrow(d) / 10) * 10, hundred: d => Math.round(arrow(d) / 100) * 100, next: (d, t, p) => { const n = Number(t.match(/\d+/g)[1]); assert.equal(Math.round(arrow(d)), n); return Math.round(n / p.to) * p.to; }, plus: (d, t, p) => about(t, p.to), minus: (d, t, p) => about(t, p.to), alone: (d, t) => /hundred/.test(t) ? Math.round(t.match(/\d+/)[0] / 100) * 100 : about(t, 10) },
  dates: { day: (d, t, p, step) => { const short = month(d).find(x => x[0] === p.d)[1]; return picked(step, o => o.startsWith(short)); }, week: (d, t, p) => p.d + 7, first: (d, t) => datesOf(d, t.match(/\w+day/)[0])[0], nth, left: (d, t) => Math.max(...month(d).map(x => x[0])) - t.match(/\d+/)[0], over: (d, t) => { const [day, k] = t.match(/\d+/g).map(Number); return day + k - Math.max(...month(d).map(x => x[0])); },
    alone: (d, t) => { if (/What is the date of the/.test(t)) return nth(d, t); const n = t.match(/\d+/g).map(Number); return /ago/.test(t) ? n[0] - 7 * n[1] : n[0] + n[1]; } },
});
const points4 = d => sides(d).length;
const placeKey = want => JSON.stringify(Object.keys(want).sort().map(k => [k, [...(want[k] ?? [])].sort()]));
const strip = html => html.replace(/<[^>]*>/g, ' ').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
// ---------- lesson-maths-4: units, left, starts, equal ----------
const UNIT_BIG = {
  long: { big: ['a classroom', 'a street', 'a swimming pool', 'a football field', 'a train'], small: ['a pencil', 'a shoe', 'a spoon', 'a leaf', 'a finger'] },
  heavy: { big: ['a bike', 'a big dog', 'a chair', 'a sack of potatoes', 'a table'], small: ['a letter', 'an egg', 'a pencil', 'a strawberry', 'a sock'] },
  wet: { big: ['a full bath', 'a big bucket', 'a fish tank', 'a garden pond', 'a washing machine'], small: ['a teaspoon', 'an egg cup', 'a bottle cap', 'a small cup', 'a doll’s teapot'] },
};
const bagNums = t => { const m = t.match(/(\d+) \w+ go into bags\. There are (\d+) in every bag/); assert.ok(m, t); return [+m[1], +m[2]]; };
const boatNums = t => { const m = t.match(/(\d+) children go in boats\. (\d+) children fit in each boat/); assert.ok(m, t); return [+m[1], +m[2]]; };
const typedTime = n => ((Math.floor(n / 60) % 12) || 12) * 100 + n % 60;
const evalPlus = e => { const parts = e.split(/([+−])/).map(x => x.trim()); let n = Number(parts[0]); assert.ok(!Number.isNaN(n), e); for (let i = 1; i < parts.length; i += 2) n = parts[i] === '+' ? n + Number(parts[i + 1]) : n - Number(parts[i + 1]); return n; };
const solveEq = text => { const [L, R] = text.split('=').map(x => x.trim()), has = x => /\?/.test(x); assert.notEqual(has(L), has(R), text); const known = evalPlus(has(L) ? R : L), u = (has(L) ? L : R).trim(), parts = u.split(/([+−])/).map(x => x.trim()).filter(Boolean); if (parts[0] === '?') { const op = parts[1], c = Number(parts[2]); return op === '+' ? known - c : known + c; } return known - Number(parts[0]); };
const LONG_MINS = { 'half an hour': 30, '45 minutes': 45, '1 hour': 60, '75 minutes': 75, 'an hour and a half': 90, '100 minutes': 100, '2 hours': 120 };
Object.assign(SOLVE, {
  units: {
    sort: (d, t, p, step) => { const kind = t.startsWith('How long') ? 'long' : t.startsWith('How heavy') ? 'heavy' : 'wet', { big, small } = UNIT_BIG[kind], chips = step.places.chips.map(strip); return placeKey({ big: chips.filter(c => big.includes(c)), small: chips.filter(c => small.includes(c)) }); },
    change: (d, t, p, step) => { const a = +strip(step.sum).match(/(\d+) m =/)[1], n = +strip(d).match(/1 m = (\d+) cm/)[1]; return a * n; },
    mix: (d, t, p, step) => { const m = strip(step.sum).match(/(\d+) (m|L|kg) and (\d+) (cm|mL|g) =/); assert.ok(m, step.sum); return +m[1] * (m[2] === 'm' ? 100 : 1000) + +m[3]; },
    more: (d, t, p, step) => { const val = s => /^1 (L|kg)$/.test(s) ? 1000 : +s.match(/^(\d+)/)[1], options = step.options.map(([k, html]) => [k, strip(html)]); return options.sort((a, b) => val(b[1]) - val(a[1]))[0][0]; },
    alone: (d, t) => { if (/How many centimetres/.test(t)) { const m = t.match(/is (\d+) m and (\d+) cm/); assert.ok(m, t); return +m[1] * 100 + +m[2]; } if (/take out/.test(t)) return 1000 - +t.match(/take out (\d+) g/)[1]; return 1000 / +t.match(/One cup holds (\d+) mL/)[1]; },
  },
  left: {
    full: (d, t) => { const [n, by] = bagNums(t); return Math.floor(n / by); },
    rest: (d, t) => { const [n, by] = bagNums(t); return n % by; },
    name: (d, t) => { const [n, by] = bagNums(t); return placeKey({ q: [String(Math.floor(n / by))], r: [String(n % by)] }); },
    check: (d, t, p, step) => { const m = strip(step.sum).match(/(\d+) × (\d+) \+ (\d+) =/); assert.ok(m, step.sum); return +m[1] * +m[2] + +m[3]; },
    'full-boats': (d, t) => { const [n, by] = boatNums(t); return Math.floor(n / by); },
    all: (d, t) => { const [n, by] = boatNums(t); return Math.ceil(n / by); },
    alone: (d, t) => { if (/boats/.test(t)) { const [n, by] = boatNums(t); return Math.ceil(n / by); } const [n, by] = bagNums(t); return /left over/.test(t) ? n % by : Math.floor(n / by); },
  },
  starts: {
    back: (d, t) => { const m = t.match(/ends at (\d+):(\d+) and takes (\d+) minutes/); assert.ok(m, t); return +m[2]; },
    left: (d, t, p, step) => { const m = strip(step.sum).match(/(\d+) − (\d+) =/); assert.ok(m, step.sum); return +m[1] - +m[2]; },
    start: (d, t, p, step) => { const m = t.match(/ends at (\d+):(\d+) and takes (\d+) minutes/); assert.ok(m, t); return typedTime(+m[1] * 60 + +m[2] - +m[3]); },
    order: (d, t, p, step) => { const chips = step.places.chips.map(strip), by = [...chips].sort((a, b) => LONG_MINS[a] - LONG_MINS[b]); assert.ok(by.every(x => x in LONG_MINS), chips.join()); return placeKey({ a: [by[0]], b: [by[1]], c: [by[2]] }); },
    alone: (d, t) => { if (/1 hour and/.test(t)) return 60 + +t.match(/takes 1 hour and (\d+) minutes/)[1]; const m = t.match(/(\d+) minutes\. It (?:ends|has to be over) at (\d+):(\d+)/); assert.ok(m, t); return typedTime(+m[2] * 60 + +m[3] - +m[1]); },
  },
  equal: {
    sort: (d, t, p, step) => { const same = c => { const [l, r] = c.split('='); return evalPlus(l) === evalPlus(r); }, chips = step.places.chips.map(strip); return placeKey({ yes: chips.filter(same), no: chips.filter(c => !same(c)) }); },
    side: (d, t, p, step) => evalPlus(strip(step.sum).replace('=', '')),
    gap: (d, t, p, step) => solveEq(strip(d)),
    alone: (d, t, p, step) => solveEq(strip(d)),
  },
});

// The numbers of the question have to be enough: a rectangle shows two sides next to each other, a square shows one
function around(asked, full, text = '') {
  const a = sides(asked), f = sides(full).map(s => parseInt(s, 10));
  a.forEach((s, i) => assert.ok(!s || s === '?' || parseInt(s, 10) === f[i]));
  if (a.filter(Boolean).length < a.length && text) assert.match(text, a.filter(Boolean).length === 2 ? /rectangle/ : /square/);
  if (a.filter(Boolean).length < a.length) assert.ok(f[0] === f[2] && f[1] === f[3]);
  return f.reduce((x, y) => x + y);
}

for (const lesson of ALL) test(`${lesson.id}: every answer, worked out again from the page`, () => {
  const seen = new Set();
  for (const { l, step, p } of stepsOf(lesson)) {
    const alone = l.part === 'alone', words = alone ? step.text : p.title, drawing = alone ? step.picture({ misses: 0, done: false }) : step.look?.(false, false) ?? '';
    const name = alone ? 'alone' : step.say.replace(/^[a-z0-9]+-(step-)?/, '').replace(/-new$/, ''), solve = SOLVE[lesson.id][name];
    assert.ok(solve, `${lesson.id} ${name}`);
    assert.equal(solve(drawing, bare(words), p, step), step.paints ? step.paints.want.join() : step.places ? placeKey(step.places.want) : step.hand ? step.right_is : step.want, `${step.say}: ${bare(words)}`);
    seen.add(name);
    const all = [words, drawing, step.look?.(true, false), step.look?.(true, true), step.tray?.(l.work ?? {}), ...(step.explain ?? []), step.sum, step.unit].join(' ');
    assert.doesNotMatch(all, /undefined|NaN|\[object|null/, step.say);
    if (!step.hand) assert.ok(Number.isInteger(step.want) && step.want >= 0 && step.want < 1300, step.say);
    if (alone) { // the explanation says the answer, and its sums are true
      const text = step.explain.map(bare).join(' ');
      for (const [, a, op, b, c, e] of text.matchAll(/(?<![\d/] ?[+×÷−]? ?)(\d+) ([+−×÷]) (\d+)(?: \+ (\d+))? = (\d+)(?!\/)/g)) assert.equal({ '+': +a + +b, '−': a - b, '×': a * b, '÷': a / b }[op] + Number(c ?? 0), Number(e), text);
      assert.ok(text.includes(String(lesson.write?.(step.want) ?? step.want)), text);
    }
  }
  assert.deepEqual(Object.keys(SOLVE[lesson.id]).filter(k => !seen.has(k)), []);
});

test('the three questions done alone are not the ones done together, and the numbers change', () => {
  for (const lesson of ALL) {
    const texts = new Set();
    for (const seed of SEEDS) { const bare = list => list.map(({ seed, i, ...p }) => p), all = lesson.make(seeded(seed)), q = { together: bare(all.together), alone: bare(all.alone) }; texts.add(JSON.stringify(q.alone)); const plain = q.alone.map(p => JSON.stringify(p)); assert.ok(!q.together.some(t => plain.includes(JSON.stringify(t)))); }
    assert.ok(texts.size > (lesson.id === 'facts' ? 90 : 150), `${lesson.id}: ${texts.size}`);
  }
});

test('a lesson that was left half way goes on after a trip through JSON, at every step', () => {
  for (const lesson of ALL) for (const seed of SEEDS.slice(0, 20)) {
    let l = newSteps(lesson, seeded(seed)), twin = newSteps(lesson, seeded(seed)); const pages = x => { const s = stepOf(lesson, x); return JSON.stringify([x, s, s && lesson.stage?.(x, s), s?.picture?.(x)]); };
    while (l.part !== 'end') {
      newSteps(lesson, seeded(seed + 999)); l = JSON.parse(JSON.stringify(l)); // another lesson in between
      assert.equal(pages(l), pages(twin)); assert.ok(JSON.stringify(l).length < 4000, `${lesson.id}: ${JSON.stringify(l).length}`);
      for (const x of [l, twin]) { const step = stepOf(lesson, x); if (!step || x.done) stepsNext(lesson, x); else { step.solve?.(x.work); stepsCheck(lesson, x, step.want); } }
    }
    const old = newSteps(lesson, seeded(seed)); while (old.part === 'watch') stepsNext(lesson, old); old.together[0].title += '!';
    assert.throws(() => stepOf(lesson, old), /another question/, 'changed since: it starts again');
  }
});

test('passed: only when the last two done alone were right at once', () => {
  let told; globalThis.registerLesson = x => { told = x; };
  const { registerSteps } = require('../lesson-steps.js'), lesson = ALL[0]; registerSteps(lesson);
  for (const [oks, passed] of [['111', true], ['011', true], ['110', false], ['101', false], ['000', false]]) {
    const l = newSteps(lesson, seeded(5)); told.start(l); let n = 0;
    while (l.part !== 'end') {
      const step = stepOf(lesson, l); if (!step || l.done) { stepsNext(lesson, l); continue; }
      if (l.part === 'alone' && oks[l.index] === '0' && !l.misses) stepsCheck(lesson, l, step.want + 1); // a slip, and then right
      step.solve?.(l.work); stepsCheck(lesson, l, step.want); assert.ok(n++ < 40);
    }
    assert.deepEqual(told.result(), { right: [...oks].filter(x => x === '1').length, of: 3, passed }, oks);
  }
});

test('the files are loaded in the right order, and keep nothing and send nothing', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), at = ['pictures', 'lessons', 'lesson-common', 'lesson-steps', 'lesson-kit', 'lesson-maths', 'lesson-maths-2', 'app'].map(f => html.indexOf(`"${f}.js"`));
  assert.ok(at.every((x, i) => x > (at[i - 1] ?? 0)), at.join());
  for (const f of ['lesson-kit', 'lesson-maths', 'lesson-maths-2']) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, `../${f}.js`), 'utf8'), /localStorage|fetch\(|XMLHttp|https?:/, f);
});

test('docs/lesson-lines.md lists every line that has no recording yet', () => {
  const doc = fs.readFileSync(path.join(__dirname, '../docs/lesson-lines.md'), 'utf8');
  for (const lesson of ALL) for (const [id, text] of Object.entries(lesson.lines)) assert.ok(doc.includes(`| ${id} | ${text} |`), id);
});
