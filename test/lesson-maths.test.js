// The twelve lessons of lesson-maths.js and lesson-maths-2.js. Every answer is worked out again from what the child sees: the words, the numbers and the drawing.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { newSteps, questionOf, stepOf, stepsCheck, stepsNext } = require('../lesson-steps.js');
const ALL = Object.values({ ...require('../lesson-maths.js'), ...require('../lesson-maths-2.js') });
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

test('there are twelve, and each goes watch, together, alone, and to its end, right or wrong', () => {
  assert.equal(ALL.length, 12);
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
  parts: { bottom: d => parts(d).length, top: d => coloured(d), alone: (d, t) => /bottom/.test(t) ? parts(d).length : /more/.test(t) ? parts(d).length - coloured(d) : coloured(d),
    equal: (d, t, p, step) => { const even = o => { const cuts = [...o[1].matchAll(/A88 88 0 (\d) 1 ([\d.]+)[ ,]([\d.]+)Z/g)].map(m => Math.atan2(m[2] - 100, 100 - m[3])), size = cuts.map((c, i) => ((c - (cuts[i - 1] ?? 0)) + 8 * Math.PI) % (2 * Math.PI)); return new Set(size.map(s => (s % (2 * Math.PI)).toFixed(1))).size === 1; }, right = step.options.filter(even); assert.equal(right.length, 1); return right[0][0]; },
    bigger: (d, t, p, step) => { const n = o => Number(bare(o[1]).slice(1)); return n(step.options[0]) < n(step.options[1]) ? 'a' : 'b'; } },
  corners: { sides: d => points(d)[0].length, name: d => ({ 3: '3', 4: '4' }[points(d)[0].length] ?? '0'), alone: (d, t) => /How many sides/.test(t) ? points(d)[0].length : /square corners/.test(t) ? squares(points(d)[0]) : points(d).filter(p => p.length === 3).length,
    square: (d, t, p, step) => { const right = step.options.filter(o => { const pts = o[1].match(/d="M([^"]*)"/)[1].split('L').map(x => x.split(' ').map(Number)); return squares([pts[0], pts[1], pts[2]].map(x => x)) && Math.abs((pts[0][0] - pts[1][0]) * (pts[2][0] - pts[1][0]) + (pts[0][1] - pts[1][1]) * (pts[2][1] - pts[1][1])) < 60; }); assert.equal(right.length, 1); return right[0][0]; } },
  around: { all: (d, t, p, step) => around(d, step.look(true)), alone: (d, t, p, step) => around(d, step.look(true), t), square: d => points4(d), opposite: d => parseInt(sides(d)[0], 10) },
  facts: { two: (d, t) => 2 * t.split(' ')[2], four: (d, t) => 4 * t.split(' ')[2], ten: (d, t) => 10 * t.split(' ')[2], double: (d, t) => titleSum(t), less: (d, t) => titleSum(t), alone: (d, t) => titleSum(bare(t).match(/\d+ × \d+/)[0]) },
  stories: { work: (d, t) => story(t), alone: (d, t) => story(t), sum: (d, t, p, step) => { const n = t.match(/\d+/g).map(Number), want = story(t); return step.options.find(o => titleSum(o[1]) === want && n.every(x => o[1].includes(x)))[0]; },
    // The longer bar belongs to the one with more, and the groups are equal
    draw: (d, t, p, step) => { const names = t.match(/\b(?:Ruby|Max|Ben|Emma|Sam|Grace|Jack|Tom)\b/g), first = names && (/That is/.test(t) ? names[0] : names[1]), n = t.match(/\d+/g).map(Number), right = step.options.filter(o => { const texts = [...o[1].matchAll(/<text[^>]*>([^<]*)</g)].map(m => m[1]); return names ? texts[0] === first : texts.length === n[0] && texts.every(x => +x === n[1]); }); assert.equal(right.length, 1, t); return right[0][0]; } },
  graphs: { scale: d => { const t = [...d.matchAll(/class="tick"[^>]*>(\d+)</g)].map(m => +m[1]); return t[1] - t[0]; }, key: d => Number(d.match(/class="key"[^>]*>= (\d+)/)[1]), read: (d, t, p, step) => graph(d, step.sum.split(':')[0]), pictures: (d, t, p, step) => graph(d, step.sum.split(':')[0]), other: (d, t, p, step) => graph(d, step.sum.split(':')[0]), more: (d, t, p, step) => titleSum(step.sum),
    alone: (d, t) => { const names = t.match(/\b\w+day\b/g); return names.reduce((n, x) => n + graph(d, x), 0); } },
  howlong: { alone: (d, t) => { const [a, b] = t.match(/\d+:\d\d/g).map(minutes); if (/When does it end/.test(t)) return clock(a + Number(t.match(/takes (\d+)/)[1])); if (/ pm/.test(t)) return (b + 720 - a) / 60; return b < a ? b + 720 - a : b - a; },
    to: (d, t) => { const a = minutes(t.match(/\d+:\d\d/)[0]); return Math.ceil(a / 60) * 60 - a; }, after: (d, t) => minutes(t.match(/\d+:\d\d/g)[1]) % 60, hours: (d, t) => { const [a, b] = t.match(/\d+:\d\d/g).map(minutes); return Math.floor((b < a ? b + 720 : b) / 60) - Math.ceil(a / 60); },
    all: (d, t, p, step) => { const [a, b] = t.match(/\d+:\d\d/g).map(minutes); return (b < a ? b + 720 : b) - a - 60 * (step.sum ? parseInt(step.sum, 10) : 0); }, left: (d, t) => { const a = minutes(t.match(/\d+:\d\d/)[0]); return Number(t.match(/takes (\d+)/)[1]) - (Math.ceil(a / 60) * 60 - a); }, end: (d, t) => clock(minutes(t.match(/\d+:\d\d/)[0]) + Number(t.match(/takes (\d+)/)[1])) },
};
const points4 = d => sides(d).length;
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
    const name = alone ? 'alone' : step.say.slice(lesson.id.length + 6).replace(/-new$/, ''), solve = SOLVE[lesson.id][name];
    assert.ok(solve, `${lesson.id} ${name}`);
    assert.equal(solve(drawing, bare(words), p, step), step.hand ? step.right_is : step.want, `${step.say}: ${bare(words)}`);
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
