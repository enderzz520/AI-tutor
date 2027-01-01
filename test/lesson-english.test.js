// The lessons about English, thirteen about words and sentences, four about reading and three about writing: they end, every slip has its own line, and every sentence is sound.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { newSteps, questionOf, stepOf, stepsCheck, stepsNext } = require('../lesson-steps.js');
const ALL = [...require('../lesson-english.js').ENGLISH_LESSONS, ...require('../lesson-english-2.js').ENGLISH_LESSONS_2, ...require('../lesson-reading.js').READING_LESSONS, ...require('../lesson-writing.js').WRITING_LESSONS];
const { seeded } = require('../tools/pretend-child.js');
const SEEDS = [...Array(200).keys()];

test('twenty lessons, each with its own id, 6 to 8 minutes, watch, together and alone', () => {
  assert.deepEqual(ALL.map(l => l.id), ['en-stop', 'en-apos', 'en-past', 'en-speech', 'en-sound', 'en-words', 'en-join', 'en-they', 'en-many', 'en-bigger', 'en-parts', 'en-list', 'en-agree', 'en-find', 'en-clues', 'en-guess', 'en-main', 'en-why', 'en-flow', 'en-ends']);
  for (const [i, l] of ALL.entries()) { assert.equal(l.subject, i < 13 ? 'english' : i < 17 ? 'reading' : 'writing'); assert.ok(l.minutes >= 6 && l.minutes <= 8); assert.equal(l.captions.length, l.frames); for (let i = 0; i < l.frames; i++) assert.ok(l.watch(i)); assert.deepEqual([l.make(seeded(1)).together.length, l.make(seeded(1)).alone.length], [3, 3]); }
});

test('all right and all wrong: every lesson ends, with a line for every page, and three different ones for three slips', () => {
  for (const lesson of ALL) for (const seed of SEEDS) for (const right of [true, false]) {
    const l = newSteps(lesson, seeded(seed));
    let n = 0;
    while (l.part !== 'end') {
      assert.ok(lesson.lines[l.say], l.say); assert.ok(n++ < 60);
      const step = stepOf(lesson, l);
      if (!step || l.done) { stepsNext(lesson, l); continue; }
      if (right) { step.solve?.(l.work); stepsCheck(lesson, l, step.want); assert.equal(l.misses, 0); continue; }
      const said = [step.say];
      if (step.hand) l.work.at = step.data.want ? 0 : 1;
      for (let i = 0; i < 3; i++) { stepsCheck(lesson, l, step.want === 1 ? 2 : 1); said.push(l.say); }
      assert.ok(l.told); assert.equal(new Set(said).size, 4, said.join()); for (const id of said) assert.ok(lesson.lines[id], id);
    }
    assert.deepEqual([l.right, l.say], right ? [3, `${lesson.id}-end`] : [0, `${lesson.id}-end-soon`]);
    assert.deepEqual(JSON.parse(JSON.stringify(l)), l, 'it can wait half way');
  }
});

test('every wrong choice and every wrong word has a line, every line is said somewhere, and one choice is right', () => {
  for (const lesson of ALL) {
    const heard = new Set([...Array(lesson.frames).keys()].map(i => `watch-${i}`).concat('right', 'end', 'end-soon').map(x => `${lesson.id}-${x}`)), drawn = new Set();
    for (const seed of SEEDS) { const all = lesson.make(seeded(seed)); for (const [part, list] of Object.entries(all)) for (const p of list) for (const step of part === 'alone' ? [lesson.alone(p)] : lesson.steps(p)) {
      const s = step.data;
      if (s.put) { // every thing in every place where it does not belong
        drawn.add(s.put.parts.join() + (s.put.words ?? '')); assert.ok(s.put.parts.some(p => p[1]));
        const { chips, slots, want } = step.places;
        chips.forEach((c, i) => { for (const [slot] of slots) if (!(want[slot] ?? []).includes(c)) { const id = step.wrong({ on: { [i]: slot } }); assert.ok(lesson.lines[id], id); heard.add(id); } });
        for (const id of [step.say, step.help, step.told]) { assert.ok(lesson.lines[id], id); heard.add(id); }
        const work = lesson.begin(); step.solve(work); assert.ok(step.ok(work)); continue;
      }
      const spots = step.hand ? s.words.map((_, at) => at).filter(at => at !== s.want) : s.choices.map((_, i) => i + 1).filter(n => n !== s.want);
      drawn.add(s.words?.join() ?? s.text + s.above + (s.passage ?? ''));
      for (const x of spots) { const id = step.hand ? step.wrong({ at: x }) : step.wrong(x); assert.ok(lesson.lines[id], `${id} ${JSON.stringify(s)}`); assert.ok(s.errs[step.hand ? x : x - 1], JSON.stringify(s)); heard.add(id); }
      for (const id of [step.say, step.help, step.told]) { assert.ok(lesson.lines[id], id); heard.add(id); }
      if (step.hand) assert.ok(s.want >= 0 && s.words[s.want]);
      else { assert.equal(new Set(s.choices).size, s.choices.length); assert.ok(s.choices.length >= 2 && s.choices.length <= 4); assert.equal(s.text.split('___').length, 2); if (part === 'alone') assert.match(s.why, /[.]$/); }
      assert.doesNotMatch(JSON.stringify(s), /undefined|null,null|\*/);
    } }
    assert.deepEqual(Object.keys(lesson.lines).filter(id => !heard.has(id)), [], 'lines that are never said');
    assert.ok(drawn.size >= 24, `${lesson.id}: ${drawn.size}`);
  }
});

test('the lines are short, and the list to record has exactly these lines', () => {
  const list = fs.readFileSync(path.join(__dirname, '../docs/english-lesson-lines.md'), 'utf8');
  const lines = ALL.flatMap(l => Object.entries(l.lines));
  assert.equal(new Set(lines.map(x => x[0])).size, lines.length);
  for (const [id, text] of lines) {
    assert.match(text, /^[A-Z][A-Za-z ,.?'-]*[.?]$/, id);
    for (const s of text.split(/(?<=[.?]) /)) assert.ok(s.split(' ').length <= 18, `${id}: ${s}`);
    assert.ok(list.includes(`| ${id} | ${text} |`), id);
  }
  assert.equal(list.match(/^\| en-/gm).length, lines.length);
});

test('the styles stay inside these lessons', () => {
  const css = fs.readFileSync(path.join(__dirname, '../lesson-english.css'), 'utf8').replace(/\/\*[^]*?\*\//g, '');
  for (const [, s] of css.matchAll(/([^{}]+)\{/g)) assert.ok(s.trim().startsWith('[class*="lesson-en-"]') || s.trim().startsWith('@'), s);
});
