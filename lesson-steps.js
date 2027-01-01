// How a lesson made of small steps works: watch, together, alone, tell a grown-up. lesson-place.js, lesson-times.js and lesson-pay.js only say what their steps are.
if (typeof module !== 'undefined') globalThis.registerLesson = require('./lessons.js').registerLesson;

// A lesson says { key, frames, make, steps, alone, begin }:
//   key         the start of the name of every line. The same lines are in all lessons: -watch-0…, -right, -end, -end-soon
//   make(rng)   { together: [question…], alone: [question…] }
//   begin(p)    what lies on the table at the start of a question done together
//   steps(p)    the steps of that question, alone(p) the one step of a question done alone
// A step says { say, wrong(given, work) or wrong(work), help, told } and one of these:
//               (help can be a function of the work too)
//   want        a number to write
//   hand: true, ok(work), solve(work)   something to do with the hands. solve does it for the child
//   after(work) what changes on the table before the next step. right: the line when it is right, at the last step only
const FRESH = { misses: 0, done: false, told: false, given: null, yes: false };
const newSteps = (lesson, rng = Math.random) => ({
  part: 'watch', frame: 0, moves: 0, ...lesson.make(rng), index: 0, step: 0, work: null,
  ...FRESH, right: 0, aloneTold: 0, say: `${lesson.key}-watch-0`,
});
const questionOf = l => l[l.part]?.[l.index];
const stepOf = (lesson, l) => l.part === 'together' ? lesson.steps(questionOf(l))[l.step] : l.part === 'alone' ? lesson.alone(questionOf(l)) : null;

function openQuestion(lesson, l, part, index) {
  Object.assign(l, FRESH, { part, index, step: 0 });
  l.work = part === 'together' ? lesson.begin(questionOf(l)) : null;
  l.say = stepOf(lesson, l).say;
}
function goOn(lesson, l, yes = false) {
  stepOf(lesson, l).after?.(l.work);
  Object.assign(l, FRESH, { step: l.step + 1, yes });
  l.say = stepOf(lesson, l).say;
}
const lastStep = (lesson, l) => l.part === 'alone' || l.step === lesson.steps(questionOf(l)).length - 1;

function stepsCheck(lesson, l, value) {
  const step = stepOf(lesson, l);
  if (!step || l.done) return;
  l.given = step.hand ? null : value;
  if (step.hand ? step.ok(l.work) : value === step.want) {
    if (l.part === 'alone' && !l.misses) { l.right++; l.run = (l.run ?? 0) + 1; } // run: right at once, one after the other
    l.moves++;
    if (lastStep(lesson, l)) Object.assign(l, { misses: 0, done: true, say: step.right ?? `${lesson.key}-right` });
    else goOn(lesson, l, true);
    return;
  }
  if (l.part === 'alone' && !l.misses) {
    const d = step.data, tell = n => d ? d.choices[n - 1] : lesson.write?.(n) ?? n, pic = d ? '' : String(step.picture?.(l) ?? '');
    const ask = d ? [d.above, d.passage?.join(' '), d.text === '___' ? `Which one is written correctly? ${d.choices.join(' / ')}` : d.text].filter(Boolean).join(' ') : [/^\S+ [+−×÷] \S+ =/.test(step.sum) ? '' : step.text, step.sum && `${step.sum}? ${step.unit ?? ''}`, [...pic.matchAll(/<span[^>]*>([^<]+)<\/span>/g)].map(m => m[1]).filter(() => pic.includes('kit-boxes')).join(', ')].filter(Boolean).join(' ');
    globalThis.noteSlip?.(ask, tell(value), tell(step.want), pic.split('<svg').length === 2 ? pic.match(/<svg[^]*<\/svg>/)[0] : null); // many small pictures only make sense in the lesson
  }
  l.misses++; l.run = 0;
  if (l.misses === 1) l.say = step.hand ? step.wrong(l.work) : step.wrong(value, l.work);
  else if (l.misses === 2) l.say = typeof step.help === 'function' ? step.help(l.work) : step.help;
  else {
    step.solve?.(l.work);
    if (l.part === 'alone') l.aloneTold++;
    Object.assign(l, { told: true, done: true, say: step.told });
  }
}

function stepsNext(lesson, l) {
  l.moves++;
  if (l.part === 'watch') {
    if (l.frame < lesson.frames - 1) l.say = `${lesson.key}-watch-${++l.frame}`;
    else openQuestion(lesson, l, 'together', 0);
  } else if (!lastStep(lesson, l)) goOn(lesson, l);
  else if (l.index < l[l.part].length - 1) openQuestion(lesson, l, l.part, l.index + 1);
  else if (l.part === 'together') openQuestion(lesson, l, 'alone', 0);
  else Object.assign(l, { part: 'end', say: l.aloneTold >= 2 ? `${lesson.key}-end-soon` : `${lesson.key}-end` });
}

// ---------- Two steps for the hands ----------
// Put things where they belong. chips: what can be dragged, as html; two that look the same can change places. slots: [[name, what stands over it]…].
// want: { [slot]: [chips…] }, or ok(on) when there are more ways. slip(chip, slot): the line for a chip in the wrong place. solve only needs want.
// line(box): when the places are not a row of boxes but, for example, the gaps in a sentence. box(slot): the place itself
// one: only one thing fits in a place, and what lay there goes back. tall: long sentences, one under the other. need: how many must lie somewhere before Check
// It works with a drag, and with a tap on the thing and then on the place. work.on: { [number of the chip]: slot }
const placeStep = ({ say, chips, slots, want, ok, slip, other, note, line, tall, one = true, need = one ? Object.values(want).flat().length : 1, ...more }) => {
  const inside = (on, slot) => chips.map((c, i) => i).filter(i => on[i] === slot), same = (a, b) => a.length === b.length && [...a].sort().every((x, i) => x === [...b].sort()[i]);
  const good = on => ok ? ok(on) : slots.every(([s]) => same(inside(on, s).map(i => chips[i]), want[s] ?? []));
  const chip = (work, i) => `<button class="put-chip ${work.held === String(i) ? 'held' : ''}" data-take="${i}">${chips[i]}</button>`;
  return {
    say, hand: true, places: { chips, slots, want }, ok: work => good(work.on), empty: work => Object.keys(work.on).length < need,
    solve(work) { const free = chips.map((_, i) => i); work.on = {}; work.held = null; for (const [s] of slots) for (const c of want[s] ?? []) { const i = free.find(i => chips[i] === c); free.splice(free.indexOf(i), 1); work.on[i] = s; } },
    after(work) { work.on = {}; work.held = null; },
    wrong(work) { for (const [i, s] of Object.entries(work.on)) if (!(want[s] ?? []).includes(chips[i])) return slip?.(chips[i], s) ?? other; return other; },
    drop(work, take, drop) { if (one) for (const i of inside(work.on, drop)) delete work.on[i]; if (drop === 'tray') delete work.on[take]; else work.on[take] = drop; work.held = null; },
    tap(work, { take, drop }) {
      if (take !== undefined && take in work.on) { if (work.held === null) delete work.on[take]; else this.drop(work, work.held, work.on[take]); }
      else if (take !== undefined) work.held = work.held === take ? null : take;
      else if (work.held !== null) this.drop(work, work.held, drop);
    },
    note: work => note ?? (work.held === null ? 'Drag it, or tap it first.' : 'Now tap where it goes.'),
    table(work, done) {
      const box = s => `<span class="put-box ${inside(work.on, s).length ? 'full' : ''}" data-drop="${s}" role="button" tabindex="0">${inside(work.on, s).map(i => done ? `<span class="put-chip">${chips[i]}</span>` : chip(work, i)).join('')}</span>`;
      return line ? line(box) : `<div class="put-row ${tall ? 'tall' : ''}">${slots.map(([s, name]) => `<div class="put-place">${name ? `<b>${name}</b>` : ''}${box(s)}</div>`).join('')}</div>`;
    },
    tray: work => `<div class="put-tray ${tall ? 'tall' : ''}" data-drop="tray">${chips.map((_, i) => i in work.on ? '' : chip(work, i)).join('')}</div>`, ...more,
  };
};
// Colour boxes in a field, with one slide: from the corner to the last box. rows, cols: how big the field is. want: [rows, cols]. up: from the bottom, like the bar of a graph
// wrong(r, c): the line. field: how it looks, a class name. side: what stands next to every row, from the top. work.r, work.c: what is coloured
const paintStep = ({ say, rows, cols, want: [r, c], wrong, field = '', up = false, side = null, note, ...more }) => ({
  say, hand: true, paints: { rows, cols, want: [r, c], up }, ok: work => work.r === r && work.c === c, solve: work => Object.assign(work, { r, c }), empty: work => !work.r, after: work => Object.assign(work, { r: 0, c: 0 }), wrong: work => wrong(work.r, work.c),
  cell(work, name) { [work.r, work.c] = name.split(',').map(Number); },
  isOn: (work, name) => { const [y, x] = name.split(',').map(Number); return y <= work.r && x <= work.c; },
  note: () => note ?? 'Slide from the corner to the last box.',
  table(work, done) {
    const ys = [...Array(rows).keys()].map(y => up ? rows - y : y + 1);
    return `<div class="paint ${field}">${ys.map((y, i) => `<div>${side ? `<b>${side[i]}</b>` : ''}${[...Array(cols).keys()].map(x => `${y},${x + 1}`).map(name => done ? `<i class="${this.isOn(work, name) ? 'on' : ''}"></i>` : `<button data-cell="${name}" class="${this.isOn(work, name) ? 'on' : ''}" aria-label="${name.replace(',', ' and ')}"></button>`).join('')}</div>`).join('')}</div>`;
  }, ...more,
});

if (typeof module !== 'undefined') module.exports = { newSteps, questionOf, stepOf, stepsCheck, stepsNext, placeStep, paintStep };

// ---------- On the screen ----------
// More of a lesson, for the screen only:
//   watch(frame)   the picture, and captions[frame] the words under it
//   stage(l, step) what is on the table. step.sum and step.unit stand before and after the number to write
//   step.tray(work), step.note(work), step.empty(work)   what lies next to the table, what to do with it, and whether nothing was done yet
//   step.tap(work, { take, drop }), step.drop(work, take, drop)   something was tapped, or dragged to a place. data-take: can be dragged. data-drop: a place
//   step.table(work, done)   what the hands work on, when it is not next to the table (placeStep, paintStep)
//   step.cell(work, name, first), step.isOn(work, name)           a finger went over [data-cell]. first: it came down there
//   step.picture(l) for a question done alone, step.noPad (no box to draw in), step.explain       lines that say how it is done
//   write(number or typed text), keys()   when a number is not just digits. wrote(number): how to say what the child chose
//   tell, tellSoon what to tell a grown-up, after a good day and after a hard one
function registerSteps(lesson) {
  let l = null, drag = null, sweep = null, dragged = -Infinity;
  const write = lesson.write ?? (n => n), letGo = () => { drag?.ghost?.remove(); drag = sweep = null; };
  const redraw = () => { if (screen === 'lesson') renderLessonStage(); };
  const row = step => `<p class="row now teach-eq">${step.sum ?? ''}<span class="slot">${l.done ? write(step.want) : write(typed)}</span>${step.unit ?? ''}</p>`;
  const wroteThat = step => step.hand || l.given === null ? '' : lesson.wrote?.(l.given) ?? `You wrote ${write(l.given)}. `;
  const hint = (step, text) => `<p class="hint ${l.misses ? 'again' : ''}" role="status">${l.misses ? wroteThat(step) : ''}${text}</p>`;
  const kind = `lesson-teach lesson-${lesson.id}`;

  function watchPage(text) {
    return lessonPage(l.moves, lesson.watch(l.frame) + (noVoice ? lessonNoVoice(text) : `<div class="says">${art('buddy-pebble')}<p>${lesson.captions[l.frame]}</p></div>`), lessonGo, `listen ${kind}`);
  }
  function togetherPage(text) {
    const step = stepOf(lesson, l), warn = noVoice ? '<p class="warn">This iPad cannot read aloud. Ask a grown-up to read it to you.</p>' : '';
    const show = `<p class="lesson-tag">Together ${l.index + 1} of ${l.together.length}${l.yes && !l.misses ? ' <b class="step-yes">✓ Yes!</b>' : ''}</p>${lesson.stage(l, step)}${step.hand ? '' : row(step)}${hint(step, text)}${warn}`;
    const act = l.done ? lessonGo : step.hand
      ? `${step.note?.(l.work) ? `<p class="do-note">${step.note(l.work)}</p>` : ''}${step.tray?.(l.work) ?? ''}<button class="go" data-do="check" ${step.empty(l.work) ? 'disabled' : ''}>Check</button>`
      : lesson.keys?.() ?? keypad();
    return lessonPage(l.moves, show, act, `${kind} phase-together`);
  }
  function alonePage(text) {
    const step = stepOf(lesson, l), helped = l.misses === 2 || l.done;
    const show = `<p class="lesson-tag">By yourself ${l.index + 1} of ${l.alone.length}</p><p class="share-title small">${step.text}</p>${step.picture(l)}${row(step)}
      ${l.misses && !l.done ? hint(step, text) : ''}${noVoice && !l.misses && !l.done ? lessonNoVoice(text) : ''}${helped || step.noPad ? '' : tools('Use the box if you like.') + pad(0, false)}`;
    const act = l.done ? `<p class="verdict ${l.told ? 'again' : ''}" role="status">${l.told && !lesson.wrote ? `The answer is ${write(step.want)}.` : text}</p><ol class="steps">${step.explain.map(x => `<li>${x}</li>`).join('')}</ol>${lessonGo}` : lesson.keys?.() ?? keypad();
    return lessonPage(l.moves, show, act, `${kind} phase-alone`);
  }

  function onEvent(e) {
    const step = l && stepOf(lesson, l);
    if (!step || l.done) return letGo();
    const near = name => e.target.closest?.(`[data-${name}]`);
    if (e.type === 'click') {
      if (performance.now() - dragged < 80) return;
      if (near('digit')) { typed = lesson.press(typed, near('digit').dataset.digit); return redraw(); }
      if (near('cell') && !e.detail) { step.cell(l.work, near('cell').dataset.cell, true); return redraw(); } // a keyboard
      const b = near('take') ?? near('drop');
      if (b && step.tap) { step.tap(l.work, b.dataset); redraw(); }
    } else if (e.type === 'pointerdown' && !e.button && !drag && !sweep) {
      const cell = near('cell'), from = near('take');
      if (cell && step.cell) { sweep = { id: e.pointerId, last: cell.dataset.cell }; step.cell(l.work, sweep.last, true); colour(step); }
      else if (from && step.drop) drag = { id: e.pointerId, take: from.dataset.take, x: e.clientX, y: e.clientY, look: from.innerHTML };
    } else if (e.type === 'pointermove' && sweep?.id === e.pointerId) {
      const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]')?.dataset.cell;
      if (cell && cell !== sweep.last) { sweep.last = cell; step.cell(l.work, cell, false); colour(step); }
    } else if (e.type === 'pointermove' && drag?.id === e.pointerId) {
      if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) {
        drag.ghost = document.createElement('div'); drag.ghost.className = 'drag-ghost teach-ghost'; drag.ghost.innerHTML = drag.look; document.body.append(drag.ghost);
      }
      if (drag.ghost) Object.assign(drag.ghost.style, { left: e.clientX + 'px', top: e.clientY + 'px' });
    } else if (['pointerup', 'pointercancel'].includes(e.type)) {
      if (sweep?.id === e.pointerId) { letGo(); return redraw(); }
      if (drag?.id !== e.pointerId) return;
      const { take, ghost } = drag;
      letGo();
      if (!ghost) return; // only a tap: the click comes next
      dragged = performance.now();
      const to = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]');
      if (to) { step.drop(l.work, take, to.dataset.drop); redraw(); }
    }
  }
  // While the finger is down, only the colours change. Drawing the page again would take the thing away from under it.
  const colour = step => { for (const c of document.querySelectorAll('[data-cell]')) c.classList.toggle('on', step.isOn(l.work, c.dataset.cell)); };

  registerLesson({
    ...lesson, onEvent, sayId: () => l.say, now: () => l,
    start(kept) { letGo(); l = kept ?? newSteps(lesson); },
    keep: () => l,
    view() {
      const text = lesson.lines[l.say];
      return l.part === 'end' ? lessonEnd(l.aloneTold >= 2, l.aloneTold >= 2 ? lesson.tellSoon : lesson.tell) : { watch: watchPage, together: togetherPage, alone: alonePage }[l.part](text);
    },
    check() {
      const step = stepOf(lesson, l);
      if (!step.hand && (!typed || lesson.ready && !lesson.ready(typed))) return;
      stepsCheck(lesson, l, Number(typed));
      typed = '';
      lessonSay();
    },
    next() {
      letGo();
      const before = questionOf(l);
      stepsNext(lesson, l);
      typed = '';
      if (questionOf(l) !== before) strokes = [];
      lessonSay();
    },
    result: () => l.part === 'end' ? { right: l.right, of: l.alone.length, passed: l.run >= 2 } : null,
  });
  return lesson;
}
if (typeof module !== 'undefined') module.exports.registerSteps = registerSteps;
