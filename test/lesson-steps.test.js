// The three lessons made of small steps: place value, times, paying and change.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { newSteps, questionOf, stepOf, stepsCheck, stepsNext } = require('../lesson-steps.js');
const { PLACE, placeNumber } = require('../lesson-place.js');
const { TIMES } = require('../lesson-times.js');
const { PAY } = require('../lesson-pay.js');
const { seeded } = require('../tools/pretend-child.js');

const ALL = [PLACE, TIMES, PAY], SEEDS = [...Array(300).keys()];
// Every step of many lessons done right: { l, step, p }
function* stepsOf(lesson, seeds = SEEDS) {
  for (const seed of seeds) {
    const l = newSteps(lesson, seeded(seed));
    while (l.part !== 'end') {
      const step = stepOf(lesson, l);
      if (!step) { stepsNext(lesson, l); continue; }
      yield { l, step, p: questionOf(l) };
      if (l.done) { stepsNext(lesson, l); continue; }
      step.solve?.(l.work); stepsCheck(lesson, l, step.want);
    }
  }
}

test('all right: every lesson comes to its end, with a line for every page', () => {
  for (const lesson of ALL) for (const seed of SEEDS) {
    const l = newSteps(lesson, seeded(seed));
    let n = 0;
    while (l.part !== 'end') {
      assert.ok(lesson.lines[l.say], l.say); assert.ok(n++ < 60, lesson.id);
      const step = stepOf(lesson, l);
      if (!step || l.done) { stepsNext(lesson, l); continue; }
      step.solve?.(l.work); stepsCheck(lesson, l, step.want);
      assert.equal(l.misses, 0);
    }
    assert.deepEqual([l.right, l.aloneTold, l.say], [l.alone.length, 0, `${lesson.key}-end`]);
  }
});

test('all wrong: two hints, then it is shown, and the lesson still comes to its end', () => {
  for (const lesson of ALL) for (const seed of SEEDS) {
    const l = newSteps(lesson, seeded(seed));
    while (l.part !== 'end') {
      const step = stepOf(lesson, l), before = l.say;
      if (!step || l.done) { stepsNext(lesson, l); continue; }
      const said = [], helps = [step.help].flat().map(h => typeof h === 'function' ? h(l.work) : h);
      for (let i = 0; i < 3; i++) { stepsCheck(lesson, l, step.hand ? undefined : step.want + 1); said.push(l.say); }
      if (step.hand) assert.ok(step.ok(l.work), `${before}: solve puts it right`);
      assert.deepEqual([l.done, l.told], [true, true]);
      assert.deepEqual(said.slice(1), [...helps, step.told]);
      for (const id of said) assert.ok(lesson.lines[id], id);
      assert.equal(new Set(said).size, 3, said.join());
    }
    assert.deepEqual([l.right, l.aloneTold, l.say], [0, l.alone.length, `${lesson.key}-end-soon`]);
  }
});

test('wrong once and then right does not count as right alone, and Check does nothing any more', () => {
  const l = newSteps(TIMES, seeded(1));
  while (l.part !== 'alone') { const step = stepOf(TIMES, l); if (step && !l.done) { step.solve?.(l.work); stepsCheck(TIMES, l, step.want); } else stepsNext(TIMES, l); }
  const { want } = stepOf(TIMES, l);
  stepsCheck(TIMES, l, want + 1); stepsCheck(TIMES, l, want); assert.deepEqual([l.done, l.told, l.right], [true, false, 0]);
  const now = structuredClone(l); stepsCheck(TIMES, l, 1); assert.deepEqual(l, now);
});

// What is said to a wrong answer: [the step, the given answer or table, the line]
const mistakes = {
  'place-step-build': p => [[{ h: p.o, t: p.t, o: p.h }, 'place-err-swapped'], [{ h: p.h + 1, t: p.t, o: p.o }, 'place-err-hundreds'], [{ h: p.h, t: p.t - 1, o: p.o }, 'place-err-tens'], [{ h: p.h, t: p.t, o: 0 }, 'place-err-ones']],
  'place-step-worth': p => [[p[p.look], 'place-err-digit'], [p[p.look] * (p.look === 'h' ? 10 : 100), 'place-err-place'], [placeNumber(p), p.look === 't' ? 'place-err-sticks' : 'place-err-squares']],
  'place-step-ones': () => [[{ picked: ['0'] }, 'place-err-few'], [{ picked: [...Array(11).keys()].map(String) }, 'place-err-many']],
  'place-step-tens': () => [[{ picked: ['0'] }, 'place-err-few']],
  'place-step-write': p => [[placeNumber(p) - 10, 'place-err-lost'], [placeNumber(p) + 100, 'place-err-read']],
  'place-step-digits': p => [[{ cards: [p.h + 1, null, p.o] }, 'place-err-empty'], [{ cards: [p.h + 1, p.o, 0] }, 'place-err-spot'], [{ cards: [p.o, 0, p.h + 1] }, 'place-err-digits'], [{ cards: [p.h + 1, null, null] }, 'place-err-fill']],
  'place-step-lose': p => [[(p.h + 1) * 100 + p.o, 'place-err-still'], [p.h + 1, 'place-err-left']],
  'place-alone': p => [[p.o * 100 + p.t * 10 + p.h, 'place-err-swapped'], [p.h, 'place-err-read']],
  'place-alone-zero': p => [[p.h * 10 + p.t + p.o, 'place-err-short'], [p.t ? p.h * 100 + p.t : p.h * 100 + p.o * 10, 'place-err-spot'], [p.h, 'place-err-words']],
  'place-alone-many': p => [[placeNumber(p) - 10, 'place-err-extra']],
  'times-step-build': p => [[{ r: p.c, c: p.r }, 'times-err-swapped'], [{ r: p.r - 1, c: p.r === p.c + 1 ? p.c + 2 : p.c }, 'times-err-rows'], [{ r: p.r, c: p.c + 1 }, 'times-err-each']],
  'times-step-count': p => [[p.r + p.c, 'times-err-added'], [p.r * p.c + 100, 'times-err-count']],
  'times-step-turn': p => [[p.c + 1, 'times-err-turn', { turned: false }], [p.r, 'times-err-not-rows', { turned: true }], [p.c + 1, 'times-err-rows', { turned: true }]],
  'times-step-same': p => [[p.r + p.c, 'times-err-added'], [p.r * p.c + 1, 'times-err-same']],
  'times-step-cut': () => [[{ cut: 4 }, 'times-err-cut']],
  'times-step-top': p => [[5 + p.c, 'times-err-added'], [4 * p.c, 'times-err-row-less'], [6 * p.c, 'times-err-row-more'], [5 * p.c + 1, 'times-err-close'], [99, 'times-err-count']],
  'times-step-rest': p => [[p.r - 5, 'times-err-rows-only']],
  'times-step-join': p => [[5 * p.c, 'times-err-top-only'], [5 * p.c + p.r - 5, 'times-err-add-rows'], [p.r * p.c + 2, 'times-err-join-close'], [99, 'times-err-join']],
  'times-alone': p => [[p.r + p.c, 'times-err-added'], [p.r * p.c + p.c, 'times-err-row-more'], [99, 'times-alone-hint']],
  'times-alone-next': p => [[p.r + p.c, 'times-err-added'], [99, 'times-err-turned']],
  'times-alone-last': p => [[5 * p.c, 'times-err-five-rows'], [5 * p.c + 1, 'times-err-add-rows'], [99, 'times-alone-more']],
  'pay-step-exact': p => [[{ on: [200, 200, 200] }, 'pay-err-too-much'], [{ on: [10] }, 'pay-err-too-little'], [{ on: Array(8).fill(10) }, 'pay-err-full', null, p.price > 80]],
  'pay-step-cents': () => [[{ on: [50, 50] }, 'pay-err-past']],
  'pay-step-next': () => [[{ on: [50, 50] }, 'pay-err-past'], [{ on: [] }, 'pay-err-not-yet']],
  'pay-step-dollars': () => [[{ on: [500, 500] }, 'pay-err-over'], [{ on: [] }, 'pay-err-under']],
  'pay-step-write': p => [[p.paid - p.price + 100, 'pay-err-extra'], [p.paid - p.price + 10, 'pay-err-cents'], [p.paid - p.price + 300, 'pay-err-dollars'], [0, 'pay-err-other']],
  'pay-alone': p => [[p.paid - p.price + 100, 'pay-err-extra']],
  'pay-alone-next': p => [[p.paid - p.price + 100, 'pay-err-extra'], [p.price, 'pay-err-price', null, p.price !== p.paid - p.price + 100]],
};

test('the usual mistakes are told apart, and every line of a lesson can be heard', () => {
  for (const lesson of ALL) {
    const heard = new Set([...Array(lesson.frames).keys()].map(i => `${lesson.key}-watch-${i}`).concat(`${lesson.key}-right`, `${lesson.key}-end`, `${lesson.key}-end-soon`));
    for (const { l, step, p } of stepsOf(lesson)) {
      if (l.done) { heard.add(l.say); continue; }
      const same = `${step.say} ${JSON.stringify(p)}`;
      for (const id of [step.say, typeof step.help === 'function' ? step.help({ on: [500, 500, 500] }) : step.help, typeof step.help === 'function' ? step.help({ on: [] }) : step.help, step.told]) { assert.ok(lesson.lines[id], id); heard.add(id); }
      assert.ok(mistakes[step.say], step.say);
      for (const [given, line, work = l.work, fits = true] of mistakes[step.say](p)) {
        if (!fits) continue;
        if (step.hand) assert.equal(step.ok({ ...l.work, ...given }), false, same);
        assert.equal(step.hand ? step.wrong({ ...l.work, ...given }) : step.wrong(given, work), line, `${same} ${JSON.stringify(given)}`);
        heard.add(line);
      }
    }
    assert.deepEqual(Object.keys(lesson.lines).filter(id => !heard.has(id)), [], 'lines that are never said');
  }
});

test('rows can be made one at a time, and a touch inside starts again', () => {
  const l = newSteps(TIMES, seeded(1)); while (l.part === 'watch') stepsNext(TIMES, l);
  const step = stepOf(TIMES, l), slide = (...cells) => { cells.forEach((c, i) => step.cell(l.work, c, !i)); return [l.work.r, l.work.c]; };
  assert.deepEqual(slide('0,0', '0,1', '0,2'), [1, 3]); assert.deepEqual(slide('1,0'), [2, 3]); assert.deepEqual(slide('1,0', '1,1'), [2, 2]);
  assert.deepEqual(slide('0,0', '4,4', '3,3'), [4, 4], 'the finger can go back');
});

test('the numbers are sound', () => {
  for (const { step, p } of stepsOf(PLACE)) if (step.want) assert.ok(step.want < 1000 && Number.isInteger(step.want), JSON.stringify(p));
  for (const { step, p, l } of stepsOf(TIMES)) {
    if (step.want) assert.ok(step.want <= 56);
    if (l.part === 'alone') assert.ok(![46, 64, 67, 76].includes(p.r * 10 + p.c) && p.r !== p.c, 'not the ones the teacher showed');
  }
  for (const { p } of stepsOf(PAY)) {
    assert.ok(p.price % 10 === 0 && p.price % 100 && p.price < p.paid && [500, 1000, 2000].includes(p.paid));
    const change = p.paid - p.price; assert.ok(change >= 100 && change < 1000, 'three digits to write');
  }
});

test('the lines are short and simple, say no number of the question, and read well aloud', () => {
  for (const lesson of ALL) for (const [id, text] of Object.entries(lesson.lines)) {
    assert.ok(id.startsWith(lesson.key + '-'), id);
    assert.match(text, /^[A-Z][A-Za-z ,.?'-]*[.?]$/, id);
    for (const s of text.split(/(?<=[.?]) /)) assert.ok(s.split(' ').length <= 16, `${id}: ${s}`);
  }
});

test('the files are loaded in the right order, and keep nothing and send nothing', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const at = ['lessons', 'lesson-common', 'lesson-steps', 'lesson-place', 'lesson-times', 'lesson-pay'].map(f => html.indexOf(`"${f}.js"`));
  assert.ok(at.every((x, i) => x > (at[i - 1] ?? 0)), at.join());
  for (const f of ['lesson-steps', 'lesson-place', 'lesson-times', 'lesson-pay']) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, `../${f}.js`), 'utf8'), /localStorage|fetch\(|XMLHttp|https?:\/\/(?!www\.w3)/, f);
});

test('the styles of these lessons stay inside them: other pages use short names like pick, turn and ring too', () => {
  const css = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\/\*[^]*?\*\//g, '');
  const selectors = text => [...text.matchAll(/([^{}]+)\{/g)].map(m => m[1].trim()).filter(x => !x.startsWith('@')).flatMap(x => x.split(/,(?![^(]*\))/)).map(x => x.trim());
  const inside = x => /^\.(lesson-(teach|pay|bar|share)|teach-ghost)\b/.test(x), all = selectors(css('lessons.css'));
  // Every class that the drawings and pages of the new lessons use
  const names = new Set(['lesson-steps.js', 'lesson-place.js', 'lesson-times.js', 'lesson-pay.js'].flatMap(f => [...fs.readFileSync(path.join(__dirname, '..', f), 'utf8').matchAll(/class="([^>]*?)"/g)].flatMap(m => m[1].match(/[a-z][a-z-]+/g) ?? [])));
  const shared = ['lesson-tag', 'do-note', 'bar-chip', 'picked', 'placed']; // used by the older lessons as well, and named for them
  const loose = all.filter(x => !inside(x) && !/^\.(bar|share)-/.test(x) && (x.match(/\.[a-z][\w-]*/g) ?? []).some(c => names.has(c.slice(1)) && !shared.includes(c.slice(1))));
  assert.deepEqual(loose, []);
  // And the whole part of the new lessons, whatever the names
  const part = fs.readFileSync(path.join(__dirname, '../lessons.css'), 'utf8').match(/The lessons made of steps[^]*?\*\/([^]*?)\/\* Parent page/)[1].replace(/\/\*[^]*?\*\//g, '');
  assert.ok(selectors(part).length > 80); assert.deepEqual(selectors(part).filter(x => !inside(x)), []);
});

test('tools/tall-steps.js has the questions that need the most room', () => {
  const TALL = require('../tools/tall-steps.js'), most = {}, listed = {};
  // The most of everything a question can have, by lesson, part and kind of question
  const note = (into, id, part, p) => {
    const keep = (what, n) => { const at = `${id} ${part} ${p.kind ?? p.paid} ${what}`; into[at] = Math.max(into[at] ?? 0, n); };
    for (const k of ['h', 't', 'o', 'r', 'c']) if (p[k] !== undefined) keep(k, p[k]);
    if (p.thing) id === 'pay' ? keep(p.thing, 1) : keep('thing', p.thing.length);
  };
  for (const lesson of ALL) {
    for (const part of ['together', 'alone']) for (const p of TALL[lesson.id][part]) note(listed, lesson.id, part, p);
    for (const seed of [...Array(3000).keys()]) { const all = lesson.make(seeded(seed)); for (const part of ['together', 'alone']) for (const p of all[part]) note(most, lesson.id, part, p); }
    const says = new Set(); for (const { l, step } of stepsOf(lesson, SEEDS.slice(0, 40))) if (l.part === 'together' && step.hand) says.add(step.say);
    for (const say of says) assert.ok(TALL[lesson.id].works[say]?.length, say);
  }
  for (const at in most) assert.ok(listed[at] >= most[at], `${at}: ${most[at]}, listed ${listed[at]}`);
});

test('the first wrong try at a question done alone is told to the parent page, in every lesson made of steps', () => {
  for (const f of ['lesson-maths', 'lesson-maths-2', 'lesson-english', 'lesson-reading', 'lesson-writing']) require(`../${f}.js`);
  const all = require('../lessons.js').LESSONS.filter(l => l.alone), told = []; assert.ok(all.length > 25); globalThis.noteSlip = (ask, said, right, pic) => told.push({ ask, said: String(said), right: String(right), pic });
  for (const lesson of all) for (const seed of [1, 2, 3]) {
    const made = lesson.make(seeded(seed)); made.alone.forEach((p, index) => {
      const l = { ...newSteps(lesson, seeded(seed)), ...made, part: 'alone', index, work: null }, { want, data } = stepOf(lesson, l), n = told.length, wrong = data ? want % data.choices.length + 1 : want + 1;
      stepsCheck(lesson, l, wrong); stepsCheck(lesson, l, wrong); assert.equal(told.length, n + 1, 'once'); const m = told.at(-1);
      assert.ok(m.ask.trim().length > 8 && m.said && m.right && m.said !== m.right, `${lesson.id}: ${JSON.stringify(m)}`); assert.doesNotMatch(m.ask + m.said + m.right, /undefined|null|NaN|\[object/, lesson.id);
    });
  }
  delete globalThis.noteSlip;
});
