// Small lesson 1: draw a bar picture to solve two-step word problems.
// Rules come first with no DOM dependency so Node can test them. Screens and drag/tap handlers are below.
if (typeof module !== 'undefined') globalThis.registerLesson = require('./lessons.js').registerLesson;
const _barCommon = typeof pickNamePair !== 'undefined' ? { LESSON_NAMES, pickNamePair, shuffleWith } : require('./lesson-common.js');

// Everything the teacher says. Each line is ready for its own audio recording later.
// Only the fixed watch example may say the problem's numbers.
const BAR_LINES = {
  'bar-watch-0': 'Let us solve a two-step problem. Ruby has twenty-four stickers. Max has eight fewer. How many do they have altogether?',
  'bar-watch-1': 'First, draw two bars. Max has eight fewer, so Max gets a shorter bar than Ruby.',
  'bar-watch-2': 'Next, mark what we know and the question marks. Twenty-four on Ruby, eight in the gap, and a question mark for Max and altogether.',
  'bar-watch-3': 'We cannot add both bars yet. Step one: twenty-four take away eight is sixteen. Max has sixteen stickers.',
  'bar-watch-4': 'Do not stop after step one. Step two: add both bars. Twenty-four plus sixteen is forty altogether. Next, we will do some together.',

  'bar-step-compare': '*First, make the second bar shorter or longer. Drag the handle or tap a button.',
  'bar-step-label': 'Now put each number and the question mark in the right place on the picture.',
  'bar-step-plan': 'Look at the bar picture. *What should we work out first?',
  'bar-step-calc1': 'Good choice. *Now work out the missing bar.',
  'bar-step-calc2': 'Now we know both bars. *Work out how many they have altogether.',
  'bar-next-problem': 'Let us do another one together. *First, make the second bar shorter or longer.',

  'bar-err-longer': 'Fewer means less, not more. Make the second bar shorter.',
  'bar-err-shorter': 'More means a bigger amount. Make the second bar longer.',
  'bar-err-same': 'The bars are not the same length. Make the second bar shorter or longer.',
  'bar-help-compare': 'Look at the highlighted word in the story. Should the second bar be shorter or longer?',
  'bar-told-compare': 'Here is the right bar. Look at which bar is longer.',

  'bar-err-gap-on-bar': 'That smaller number is the gap between the bars, not the whole bar. Put it in the gap.',
  'bar-err-wrong-q': 'We already know the first bar. Put the question mark on the bar we do not know.',
  'bar-err-label-other': 'Check the story again. Put the first amount on the first bar, and the difference in the gap.',
  'bar-help-label': 'Use the hints on the picture. First amount on the top bar, difference in the gap, question mark on the bottom bar.',
  'bar-told-label': 'Here is where each number goes. Now we can decide what to work out first.',

  'bar-err-plan-op-sub': 'The second bar is shorter. Take away to find a smaller bar.',
  'bar-err-plan-op-add': 'The second bar is longer. Add to find a bigger bar.',
  'bar-err-plan-early': 'We cannot find altogether yet. First work out the bar with the question mark.',
  'bar-help-plan': 'Look at the glowing bar and gap. Use the first bar and the gap to find the missing bar.',
  'bar-told-plan': 'Here is the first step we need. Let us work it out next.',

  'bar-err-wrong-op': 'Check whether to add or take away. Look at which bar is shorter.',
  'bar-err-close': 'You are very close. Check your counting and try again.',
  'bar-err-calc1': 'Use the first bar and the gap to find the second bar.',
  'bar-help-calc1': 'Look at the glowing bar and the sum. Work it out carefully.',
  'bar-told-calc1': 'Here is the second bar. Now we know both bars.',

  'bar-err-one-step': 'That is just the second bar. Do not stop yet. *Add both bars to find altogether.',
  'bar-err-used-gap': 'Do not add the gap. Add the two whole bars together.',
  'bar-err-sub-total': 'Altogether means put both bars together. Add them instead of taking away.',
  'bar-err-calc2': 'Add the top bar and the bottom bar to find how many altogether.',
  'bar-help-calc2': 'Look at the two glowing bar numbers. Add them together now.',
  'bar-told-calc2': 'Here is how many they have altogether.',

  'bar-alone': 'Now try one by yourself. Draw two bars in the box if you like.',
  'bar-alone-next': 'Here is another one. Draw two bars in the box if you like.',
  'bar-alone-one-step': 'Wait. That is only the first step. *Now add both people to find altogether.',
  'bar-alone-wrong-dir': 'Check the words fewer and more. Find the second bar first, then add both.',
  'bar-alone-used-gap': 'Do not use the gap by itself. Find the second bar first, then add both bars.',
  'bar-alone-hint': 'Draw two bars in the box. Find the missing bar first, then add both bars.',
  'bar-alone-bar': 'Here is the bar picture to help you. Find the missing bar, then add both bars.',
  'bar-alone-told': 'Here is how both steps work. Look at the two bars.',

  'bar-right': 'Yes, that is right.',
  'bar-end': 'All done for today. Tell a grown-up how the bar picture helped you.',
  'bar-end-soon': 'Good try today. Tell a grown-up how the two steps work.',
};

const BAR_ITEMS = ['stickers', 'shells', 'marbles', 'cards', 'stamps', 'beads'];

const BAR_EXAMPLE = {
  who1: 'Ruby', who2: 'Max', thing: 'stickers',
  a: 24, d: 8, rel: 'fewer', b: 16, total: 40,
};

// Clean two-step problems: comfortable two-digit sums, clear bar proportions, unambiguous mistake signatures (b !== d).
const BAR_POOL = [];
for (let a = 16; a <= 38; a++) {
  for (let d = 4; d <= 12; d++) {
    const b = a - d;
    if (b >= 8 && d <= Math.floor(a / 2) && a + b <= 80 && b !== d && !(a === 24 && d === 8)) {
      BAR_POOL.push({ a, d, rel: 'fewer', b, total: a + b });
    }
  }
}
for (let a = 12; a <= 30; a++) {
  for (let d = 4; d <= 12; d++) {
    const b = a + d;
    if (b <= 42 && d <= Math.floor(a * 0.7) && a + b <= 76 && b !== d) {
      BAR_POOL.push({ a, d, rel: 'more', b, total: a + b });
    }
  }
}

function barStoryText(p) {
  return `${p.who1} has ${p.a} ${p.thing}. ${p.who2} has ${p.d} ${p.rel}. How many do they have altogether?`;
}

function makeBarProblem(rel, used = [], rng = Math.random) {
  const usedSet = new Set(used);
  const usedA = new Set(used.map(k => Number(k.split('-')[0])));
  let free = BAR_POOL.filter(p => p.rel === rel && !usedSet.has(`${p.a}-${p.d}-${p.rel}`) && !usedA.has(p.a));
  if (!free.length) free = BAR_POOL.filter(p => p.rel === rel && !usedSet.has(`${p.a}-${p.d}-${p.rel}`));
  const pick = free[Math.floor(rng() * free.length)];
  const [who1, who2] = _barCommon.pickNamePair(rng, ['Ruby-Max']);
  const thing = BAR_ITEMS[Math.floor(rng() * BAR_ITEMS.length)];
  const op = rel === 'fewer' ? '−' : '+';
  const wrongOp = rel === 'fewer' ? '+' : '−';
  const choices = _barCommon.shuffleWith([
    { kind: 'right', text: `Find ${who2}: ${pick.a} ${op} ${pick.d}` },
    { kind: 'wrong-op', text: `Find ${who2}: ${pick.a} ${wrongOp} ${pick.d}` },
    { kind: 'early', text: 'Add both bars now' },
  ], rng);
  return { ...pick, who1, who2, thing, choices };
}

// Mistake classifiers (pure, unit-tested)
const barCompareMistake = (rel, barSize) =>
  barSize === 'same' ? 'bar-err-same' : rel === 'fewer' ? 'bar-err-longer' : 'bar-err-shorter';

const barLabelMistake = slots =>
  slots.bottom === 'd' ? 'bar-err-gap-on-bar'
    : (slots.top === 'q' || slots.gap === 'q') ? 'bar-err-wrong-q'
    : 'bar-err-label-other';

const barPlanMistake = (rel, choiceKind) =>
  choiceKind === 'early' ? 'bar-err-plan-early'
    : rel === 'fewer' ? 'bar-err-plan-op-sub' : 'bar-err-plan-op-add';

function barCalc1Mistake({ a, d, b, rel }, given) {
  const opposite = rel === 'fewer' ? a + d : a - d;
  if (given === opposite) return 'bar-err-wrong-op';
  if (Math.abs(given - b) === 1) return 'bar-err-close';
  return 'bar-err-calc1';
}

function barCalc2Mistake({ a, d, b, total, rel }, given) {
  if (given === b) return 'bar-err-one-step';
  if (given === a + d || (rel === 'more' && given === a - d)) return 'bar-err-used-gap';
  if (given === Math.abs(a - b)) return 'bar-err-sub-total';
  if (Math.abs(given - total) === 1) return 'bar-err-close';
  return 'bar-err-calc2';
}

function barAloneMistake({ a, d, b, total, rel }, given) {
  if (given === b) return 'bar-alone-one-step';
  const wrongB = rel === 'fewer' ? a + d : a - d;
  if (given === wrongB || given === a + wrongB) return 'bar-alone-wrong-dir';
  if (given === d) return 'bar-alone-used-gap';
  if (Math.abs(given - total) === 1) return 'bar-err-close';
  return 'bar-alone-hint';
}

// State machine
const newBarLesson = () => ({
  part: 'watch',
  frame: 0,
  moves: 0,
  used: [],
  prob: null,
  index: 0,
  step: 0, // 0: compare, 1: label, 2: plan, 3: calc1, 4: calc2
  misses: 0,
  doneStep: false,
  told: false,
  given: null,
  barSize: 'same',
  slots: { top: null, gap: null, bottom: null },
  selectedChip: null,
  aloneTold: 0,
  right: 0, // done alone, right on the first try
  say: 'bar-watch-0',
});

function barLoadProblem(l, rel, say, rng) {
  const prob = makeBarProblem(rel, l.used, rng);
  l.used.push(`${prob.a}-${prob.d}-${prob.rel}`);
  Object.assign(l, {
    prob,
    step: 0,
    misses: 0,
    doneStep: false,
    told: false,
    given: null,
    barSize: 'same',
    slots: { top: null, gap: null, bottom: null },
    selectedChip: null,
    say,
  });
}

function barSetSize(l, size) {
  if (l.part !== 'together' || l.step !== 0 || l.doneStep) return;
  if (['shorter', 'same', 'longer'].includes(size)) l.barSize = size;
}

function barPlaceChip(l, slot, chip) {
  if (l.part !== 'together' || l.step !== 1 || l.doneStep) return;
  if (!['top', 'gap', 'bottom'].includes(slot) || !['a', 'd', 'q'].includes(chip)) return;
  // If chip is already in another slot, swap with target slot's existing chip (if any).
  const prevSlot = ['top', 'gap', 'bottom'].find(s => l.slots[s] === chip);
  const existing = l.slots[slot];
  if (prevSlot) l.slots[prevSlot] = existing ?? null;
  l.slots[slot] = chip;
  l.selectedChip = null;
}

function barClearSlot(l, slot) {
  if (l.part !== 'together' || l.step !== 1 || l.doneStep) return;
  if (['top', 'gap', 'bottom'].includes(slot)) l.slots[slot] = null;
}

function barCheck(l, value) {
  if (l.doneStep) return;
  if (l.part === 'together') {
    if (l.step === 0) {
      const want = l.prob.rel === 'fewer' ? 'shorter' : 'longer';
      if (l.barSize === want) {
        Object.assign(l, { step: 1, misses: 0, given: null, moves: l.moves + 1, say: 'bar-step-label' });
      } else {
        l.misses++;
        if (l.misses === 1) l.say = barCompareMistake(l.prob.rel, l.barSize);
        else if (l.misses === 2) l.say = 'bar-help-compare';
        else Object.assign(l, { barSize: want, told: true, doneStep: true, say: 'bar-told-compare' });
      }
      return;
    }
    if (l.step === 1) {
      if (!l.slots.top || !l.slots.gap || !l.slots.bottom) return;
      if (l.slots.top === 'a' && l.slots.gap === 'd' && l.slots.bottom === 'q') {
        Object.assign(l, { step: 2, misses: 0, given: null, selectedChip: null, moves: l.moves + 1, say: 'bar-step-plan' });
      } else {
        l.misses++;
        if (l.misses === 1) l.say = barLabelMistake(l.slots);
        else if (l.misses === 2) l.say = 'bar-help-label';
        else Object.assign(l, { slots: { top: 'a', gap: 'd', bottom: 'q' }, selectedChip: null, told: true, doneStep: true, say: 'bar-told-label' });
      }
      return;
    }
    if (l.step === 2) {
      const idx = Number(value);
      const picked = l.prob.choices[idx];
      if (!picked) return;
      l.given = idx;
      if (picked.kind === 'right') {
        Object.assign(l, { step: 3, misses: 0, given: null, moves: l.moves + 1, say: 'bar-step-calc1' });
      } else {
        l.misses++;
        if (l.misses === 1) l.say = barPlanMistake(l.prob.rel, picked.kind);
        else if (l.misses === 2) l.say = 'bar-help-plan';
        else Object.assign(l, { told: true, doneStep: true, say: 'bar-told-plan' });
      }
      return;
    }
    if (l.step === 3) {
      const n = Number(value);
      l.given = n;
      if (n === l.prob.b) {
        Object.assign(l, { step: 4, misses: 0, given: null, moves: l.moves + 1, say: 'bar-step-calc2' });
      } else {
        l.misses++;
        if (l.misses === 1) l.say = barCalc1Mistake(l.prob, n);
        else if (l.misses === 2) l.say = 'bar-help-calc1';
        else Object.assign(l, { told: true, doneStep: true, say: 'bar-told-calc1' });
      }
      return;
    }
    if (l.step === 4) {
      const n = Number(value);
      l.given = n;
      if (n === l.prob.total) {
        Object.assign(l, { doneStep: true, told: false, misses: 0, moves: l.moves + 1, say: 'bar-right' });
      } else {
        l.misses++;
        if (l.misses === 1) l.say = barCalc2Mistake(l.prob, n);
        else if (l.misses === 2) l.say = 'bar-help-calc2';
        else Object.assign(l, { told: true, doneStep: true, say: 'bar-told-calc2' });
      }
    }
    return;
  }
  if (l.part === 'alone') {
    const n = Number(value);
    l.given = n;
    if (n === l.prob.total) {
      if (!l.misses) l.right++;
      Object.assign(l, { doneStep: true, told: false, moves: l.moves + 1, say: 'bar-right' });
    } else {
      const p = l.prob;
      if (!l.misses) globalThis.noteSlip?.(`${p.who1} has ${p.a} ${p.thing}. ${p.who2} has ${p.d} ${p.rel}. How many do they have altogether?`, n, p.total);
      l.misses++;
      if (l.misses === 1) l.say = barAloneMistake(l.prob, n);
      else if (l.misses === 2) l.say = 'bar-alone-bar';
      else Object.assign(l, { told: true, doneStep: true, aloneTold: l.aloneTold + 1, say: 'bar-alone-told' });
    }
  }
}

function barNext(l, rng = Math.random) {
  l.moves++;
  if (l.part === 'watch') {
    if (l.frame < 4) { l.say = 'bar-watch-' + ++l.frame; return; }
    l.part = 'together';
    l.index = 0;
    barLoadProblem(l, 'fewer', 'bar-step-compare', rng);
    return;
  }
  if (l.part === 'together') {
    if (l.told && l.step < 4) {
      const stepSays = ['bar-step-compare', 'bar-step-label', 'bar-step-plan', 'bar-step-calc1', 'bar-step-calc2'];
      Object.assign(l, { step: l.step + 1, misses: 0, told: false, doneStep: false, given: null, say: stepSays[l.step + 1] });
      return;
    }
    if (l.index < 1) {
      l.index = 1;
      barLoadProblem(l, 'more', 'bar-next-problem', rng);
    } else {
      l.part = 'alone';
      l.index = 0;
      l.aloneTold = 0;
      barLoadProblem(l, 'fewer', 'bar-alone', rng);
    }
    return;
  }
  if (l.part === 'alone') {
    if (l.index < 2) {
      l.index++;
      barLoadProblem(l, l.index === 1 ? 'more' : 'fewer', 'bar-alone-next', rng);
    } else {
      Object.assign(l, { part: 'end', say: l.aloneTold >= 2 ? 'bar-end-soon' : 'bar-end' });
    }
  }
}

if (typeof module !== 'undefined') {
  module.exports = {
    BAR_LINES, BAR_ITEMS, BAR_EXAMPLE, BAR_POOL,
    barStoryText, makeBarProblem,
    barCompareMistake, barLabelMistake, barPlanMistake, barCalc1Mistake, barCalc2Mistake, barAloneMistake,
    newBarLesson, barSetSize, barPlaceChip, barClearSlot, barCheck, barNext,
  };
}

// ---------- Screens & interactive handlers (browser only) ----------
{
  let barState = null;
  let barDrag = null; // { kind: 'handle'|'chip', chip?, startX, ghost?, pointerId }
  let barDragAt = -Infinity;

  const barStoryHtml = (p, highlightRel = false) =>
    `<p class="bar-story">${p.who1} has <b>${p.a}</b> ${p.thing}. ${p.who2} has <b>${p.d}</b> <span class="kw ${highlightRel ? 'glow' : ''}">${p.rel}</span>. How many do they have <b>altogether</b>?</p>`;

  const chipText = (p, chip) => chip === 'a' ? String(p.a) : chip === 'd' ? String(p.d) : chip === 'q' ? '?' : '';

  // Renders the two-bar diagram for watch, together (all 5 steps), and alone scaffold/solution.
  function barDiagram(p, opts = {}) {
    const {
      mode = 'static', // 'compare' | 'label' | 'static'
      barSize = p.rel === 'fewer' ? 'shorter' : 'longer',
      showBars = true,
      topVal = String(p.a),
      gapVal = String(p.d),
      bottomVal = '?',
      totalVal = '?',
      showGap = true,
      showTotal = true,
      glowTop = false,
      glowGap = false,
      glowBottom = false,
      glowTotal = false,
      slots = null,
      helpLabel = false,
      compact = false,
      fresh = '',
    } = opts;

    const topPct = mode === 'compare' ? 62 : barSize === 'shorter' ? 76 : 52;
    const botPct = mode === 'compare'
      ? (barSize === 'shorter' ? 40 : barSize === 'longer' ? 84 : 62)
      : (barSize === 'shorter' ? 52 : 76);

    const slotBtn = (name, val, hint, extraCls = '') => {
      const filled = slots && slots[name];
      return `<button type="button" class="bar-slot ${filled ? 'filled' : 'empty'} ${extraCls}" data-bar-slot="${name}" aria-label="${name} slot">${filled ? chipText(p, filled) : (hint || 'Tap')}</button>`;
    };

    const topContent = mode === 'label'
      ? slotBtn('top', topVal, helpLabel ? p.who1 : '')
      : `<span class="bar-val">${topVal}</span>`;
    const botContent = mode === 'label'
      ? slotBtn('bottom', bottomVal, helpLabel ? '?' : '')
      : `<span class="bar-val">${bottomVal}</span>`;
    const gapContent = mode === 'label'
      ? slotBtn('gap', gapVal, helpLabel ? 'gap' : '', 'gap-slot')
      : `<span class="bar-val">${gapVal}</span>`;

    const gapBox = (isOnTop) => !showGap ? '' :
      `<div class="bar-gap ${glowGap ? 'glow' : ''} ${fresh === 'gap' ? 'fresh' : ''}" style="flex:${Math.abs(topPct - botPct)} 1 0">${gapContent}</div>`;

    const handle = mode === 'compare'
      ? `<button type="button" class="bar-handle" data-bar-handle aria-label="Drag to make ${p.who2}'s bar shorter or longer">◄ ►</button>`
      : '';

    const row1 = `<div class="bar-row">
      <span class="bar-name">${p.who1}</span>
      <div class="bar-track">
        ${showBars ? `<div class="bar-fill top ${glowTop ? 'glow' : ''} ${fresh === 'bars' ? 'fresh' : ''}" style="flex:${topPct} 0 0">${topContent}</div>` : '<div class="bar-ghost"></div>'}
        ${showBars && barSize === 'longer' && mode !== 'compare' ? gapBox(true) : ''}
        <div class="bar-spacer" style="flex:${Math.max(0, 100 - Math.max(topPct, mode === 'compare' ? topPct : Math.max(topPct, botPct)))} 1 0"></div>
      </div>
    </div>`;

    const row2 = `<div class="bar-row">
      <span class="bar-name">${p.who2}</span>
      <div class="bar-track">
        ${showBars ? `<div class="bar-fill bottom ${glowBottom ? 'glow' : ''} ${fresh === 'bars' ? 'fresh' : ''}" data-bar-bottom style="flex:${botPct} 0 0">${botContent}${handle}</div>` : '<div class="bar-ghost"></div>'}
        ${showBars && barSize === 'shorter' && mode !== 'compare' ? gapBox(false) : ''}
        <div class="bar-spacer" style="flex:${Math.max(0, 100 - Math.max(botPct, mode === 'compare' ? botPct : Math.max(topPct, botPct)))} 1 0"></div>
      </div>
    </div>`;

    const bracket = showTotal ? `<div class="bar-total ${glowTotal ? 'glow' : ''} ${fresh === 'total' ? 'fresh' : ''}">
      <span class="bar-brace" aria-hidden="true"></span>
      <span class="bar-total-val">${totalVal}</span>
    </div>` : '';

    return `<div class="bar-diagram ${compact ? 'compact' : ''}" role="img" aria-label="Bar model for ${p.who1} and ${p.who2}">
      <div class="bar-rows">${row1}${row2}</div>
      ${bracket}
    </div>`;
  }

  function barWatchView(l, text) {
    const p = BAR_EXAMPLE, f = l.frame;
    const captions = [
      'Read the story.',
      'Max has fewer, so his bar is shorter.',
      'Put in what we know and the ?.',
      'Step 1: 24 − 8 = 16',
      'Step 2: 24 + 16 = 40',
    ];
    const diag = barDiagram(p, {
      showBars: f >= 1,
      showGap: f >= 2,
      showTotal: f >= 2,
      topVal: f >= 2 ? String(p.a) : '',
      gapVal: f >= 2 ? String(p.d) : '',
      bottomVal: f >= 3 ? String(p.b) : f >= 2 ? '?' : '',
      totalVal: f >= 4 ? String(p.total) : '?',
      glowBottom: f === 3,
      glowTop: f === 4,
      glowTotal: f === 4,
      fresh: f === 1 ? 'bars' : f === 2 ? 'gap' : f === 4 ? 'total' : '',
    });
    const show = `${barStoryHtml(p, f === 1)}${diag}
      ${noVoice ? lessonNoVoice(text) : `<div class="says">${art('buddy-pebble')}<p>${captions[f]}</p></div>`}`;
    return lessonPage(l.moves, show, lessonGo, 'listen lesson-bar phase-watch');
  }

  function barTogetherView(l, text) {
    const p = l.prob, op = p.rel === 'fewer' ? '−' : '+';
    const progress = `<p class="lesson-tag">Together ${l.index + 1} of 2</p>`;
    const hintPrefix = l.misses && l.step >= 3 && l.given !== null ? `You wrote ${l.given}. ` : '';
    const hint = `<p class="hint ${l.misses ? 'again' : ''}" role="status">${hintPrefix}${text}</p>`;
    const warn = noVoice ? '<p class="warn">This iPad cannot read aloud. Ask a grown-up to read it to you.</p>' : '';

    if (l.step === 0) {
      const diag = barDiagram(p, {
        mode: l.doneStep ? 'static' : 'compare',
        barSize: l.barSize,
        showGap: l.doneStep,
        showTotal: false,
        topVal: '', gapVal: '', bottomVal: '',
      });
      const sizeBtns = l.doneStep ? '' : `<div class="bar-size-btns">
        <button type="button" class="choice-btn" data-bar-size="shorter" aria-pressed="${l.barSize === 'shorter'}">Shorter</button>
        <button type="button" class="choice-btn" data-bar-size="longer" aria-pressed="${l.barSize === 'longer'}">Longer</button>
      </div>`;
      const show = `${progress}${barStoryHtml(p, l.misses === 2)}${diag}${hint}${warn}`;
      const act = l.doneStep ? lessonGo : `${sizeBtns}<button class="go" data-do="check">Check</button>`;
      return lessonPage(l.moves, show, act, 'lesson-bar phase-together step-compare');
    }

    if (l.step === 1) {
      const used = new Set(Object.values(l.slots).filter(Boolean));
      const chips = ['a', 'd', 'q'].map(c => {
        const placed = used.has(c);
        return `<button type="button" class="bar-chip ${placed ? 'placed' : ''} ${l.selectedChip === c ? 'picked' : ''}" data-bar-chip="${c}" ${placed ? 'disabled' : ''}>${chipText(p, c)}</button>`;
      }).join('');
      const diag = barDiagram(p, {
        mode: l.doneStep ? 'static' : 'label',
        slots: l.slots,
        topVal: String(p.a), gapVal: String(p.d), bottomVal: '?',
        totalVal: '?',
        helpLabel: l.misses === 2,
      });
      const ready = Boolean(l.slots.top && l.slots.gap && l.slots.bottom);
      const show = `${progress}${barStoryHtml(p)}${diag}${l.doneStep ? '' : `<div class="bar-chips" role="group" aria-label="Numbers to place">${chips}</div>`}${hint}${warn}`;
      const act = l.doneStep ? lessonGo : `<p class="do-note">Tap a tile, then tap a box.</p><button class="go" data-do="check" ${ready ? '' : 'disabled'}>Check</button>`;
      return lessonPage(l.moves, show, act, 'lesson-bar phase-together step-label');
    }

    if (l.step === 2) {
      const diag = barDiagram(p, {
        topVal: String(p.a), gapVal: String(p.d), bottomVal: '?', totalVal: '?',
        glowBottom: l.misses === 2 || l.doneStep,
        glowGap: l.misses === 2 || l.doneStep,
      });
      const rightIdx = p.choices.findIndex(c => c.kind === 'right');
      const btns = p.choices.map((c, i) => {
        const cls = l.doneStep && i === rightIdx ? 'right' : '';
        return `<button type="button" class="choice-btn ${cls}" data-pick="${i}" aria-pressed="${typed === String(i)}" ${l.doneStep ? 'disabled' : ''}>${c.text}</button>`;
      }).join('');
      const show = `${progress}${barStoryHtml(p)}${diag}${hint}${warn}`;
      const act = l.doneStep ? `<div class="bar-choices">${btns}</div>${lessonGo}` : `<div class="bar-choices">${btns}</div>${checkButton(typed !== '')}`;
      return lessonPage(l.moves, show, act, 'lesson-bar phase-together step-plan');
    }

    if (l.step === 3) {
      const diag = barDiagram(p, {
        topVal: String(p.a), gapVal: String(p.d),
        bottomVal: l.told ? String(p.b) : '?',
        totalVal: '?',
        glowTop: l.misses === 2,
        glowGap: l.misses === 2,
        glowBottom: true,
        compact: true,
      });
      const row = `<p class="row now bar-eq">${p.who2}: <span class="eq">${p.a} ${op} ${p.d}</span> = <span class="slot">${l.told ? p.b : typed}</span></p>`;
      const show = `${progress}${barStoryHtml(p)}${diag}${row}${hint}${warn}`;
      return lessonPage(l.moves, show, l.doneStep ? lessonGo : keypad(), 'lesson-bar phase-together step-calc');
    }

    // step === 4 (altogether)
    const diag = barDiagram(p, {
      topVal: String(p.a), gapVal: String(p.d),
      bottomVal: String(p.b),
      totalVal: l.doneStep ? String(p.total) : '?',
      glowTop: l.misses === 2 || l.doneStep,
      glowBottom: l.misses === 2 || l.doneStep,
      glowTotal: true,
      compact: true,
    });
    const prevRow = `<p class="row bar-eq done">${p.who2}: <span class="eq">${p.a} ${op} ${p.d} = ${p.b}</span><span class="tick">✓</span></p>`;
    const nowLabel = l.misses === 2 || l.doneStep ? `<span class="eq">${p.a} + ${p.b}</span> = ` : 'Altogether = ';
    const nowRow = `<p class="row now bar-eq">${nowLabel}<span class="slot">${l.doneStep ? p.total : typed}</span></p>`;
    const show = `${progress}${barStoryHtml(p)}${diag}<div class="bar-eqs">${prevRow}${nowRow}</div>${hint}${warn}`;
    return lessonPage(l.moves, show, l.doneStep ? lessonGo : keypad(), 'lesson-bar phase-together step-calc');
  }

  function barAloneView(l, text) {
    const p = l.prob, op = p.rel === 'fewer' ? '−' : '+';
    const progress = `<p class="lesson-tag">By yourself ${l.index + 1} of 3</p>`;
    const showBar = l.misses === 2 || l.doneStep;
    const diag = showBar ? barDiagram(p, {
      topVal: String(p.a),
      gapVal: String(p.d),
      bottomVal: l.doneStep ? String(p.b) : '?',
      totalVal: l.doneStep ? String(p.total) : '?',
      glowBottom: l.doneStep,
      glowTotal: l.doneStep,
      compact: true,
    }) : '';
    const eqRow = `<p class="row now bar-eq">Altogether = <span class="slot">${l.doneStep ? p.total : typed}</span></p>`;
    const hintPrefix = l.misses && !l.doneStep && l.given !== null ? `You wrote ${l.given}. ` : '';
    const hint = l.misses && !l.doneStep ? `<p class="hint again" role="status">${hintPrefix}${text}</p>` : '';
    const warn = noVoice && !l.misses && !l.doneStep ? lessonNoVoice(text) : '';
    const scratch = showBar ? '' : `${tools('Use the box if you like.')}${pad(0, false)}`;
    const show = `${progress}${barStoryHtml(p)}${diag}${eqRow}${hint}${warn}${scratch}`;
    let act;
    if (l.doneStep) {
      const verdict = l.told
        ? `<p class="verdict again" role="status">The answer is ${p.total}.</p><ol class="steps"><li><span class="eq">${p.a} ${op} ${p.d} = ${p.b}</span></li><li><span class="eq">${p.a} + ${p.b} = ${p.total}</span></li></ol>`
        : `<p class="verdict" role="status">${text}</p><ol class="steps"><li><span class="eq">${p.a} ${op} ${p.d} = ${p.b}</span></li><li><span class="eq">${p.a} + ${p.b} = ${p.total}</span></li></ol>`;
      act = `${verdict}${lessonGo}`;
    } else {
      act = keypad();
    }
    return lessonPage(l.moves, show, act, 'lesson-bar phase-alone');
  }

  function barEndView(l) {
    return lessonEnd(l.aloneTold >= 2, 'Tell a grown-up how the bar picture helped you.');
  }

  function cleanupBarDrag() {
    if (barDrag?.ghost) barDrag.ghost.remove();
    barDrag = null;
  }

  function onBarEvent(e) {
    const l = barState;
    if (!l || l.part !== 'together' || l.doneStep) { cleanupBarDrag(); return; }

    if (e.type === 'click') {
      if (performance.now() - barDragAt < 80) return;
      const sizeBtn = e.target.closest('[data-bar-size]');
      if (sizeBtn && l.step === 0) {
        barSetSize(l, sizeBtn.dataset.barSize);
        renderLessonStage();
        return;
      }
      const chipBtn = e.target.closest('[data-bar-chip]');
      if (chipBtn && l.step === 1 && !chipBtn.disabled) {
        const c = chipBtn.dataset.barChip;
        l.selectedChip = l.selectedChip === c ? null : c;
        renderLessonStage();
        return;
      }
      const slotBtn = e.target.closest('[data-bar-slot]');
      if (slotBtn && l.step === 1) {
        const s = slotBtn.dataset.barSlot;
        if (l.selectedChip) barPlaceChip(l, s, l.selectedChip);
        else if (l.slots[s]) barClearSlot(l, s);
        renderLessonStage();
        return;
      }
      return;
    }

    if (e.type === 'pointerdown' && !e.button) {
      const handle = e.target.closest('[data-bar-handle]');
      if (handle && l.step === 0) {
        e.preventDefault();
        barDrag = { kind: 'handle', pointerId: e.pointerId, startX: e.clientX, startSize: l.barSize };
        return;
      }
      const chipBtn = e.target.closest('[data-bar-chip]');
      if (chipBtn && l.step === 1 && !chipBtn.disabled) {
        barDrag = { kind: 'chip', pointerId: e.pointerId, chip: chipBtn.dataset.barChip, startX: e.clientX, startY: e.clientY, moved: false, ghost: null };
      }
      return;
    }

    if (e.type === 'pointermove' && barDrag && e.pointerId === barDrag.pointerId) {
      if (barDrag.kind === 'handle') {
        const dx = e.clientX - barDrag.startX;
        const basePct = barDrag.startSize === 'shorter' ? 40 : barDrag.startSize === 'longer' ? 84 : 62;
        const nextPct = Math.max(36, Math.min(88, basePct + dx / 3));
        const nextSize = nextPct < 52 ? 'shorter' : nextPct > 72 ? 'longer' : 'same';
        const barEl = document.querySelector('[data-bar-bottom]');
        if (barEl) barEl.style.flex = `${nextPct} 0 0`;
        barDrag.nextSize = nextSize;
        return;
      }
      if (barDrag.kind === 'chip') {
        const dist = Math.hypot(e.clientX - barDrag.startX, e.clientY - barDrag.startY);
        if (!barDrag.moved && dist > 10) {
          barDrag.moved = true;
          const g = document.createElement('div');
          g.className = 'drag-ghost';
          g.textContent = chipText(l.prob, barDrag.chip);
          document.body.append(g);
          barDrag.ghost = g;
        }
        if (barDrag.ghost) {
          barDrag.ghost.style.left = e.clientX + 'px';
          barDrag.ghost.style.top = e.clientY + 'px';
        }
      }
      return;
    }

    if ((e.type === 'pointerup' || e.type === 'pointercancel') && barDrag && e.pointerId === barDrag.pointerId) {
      const d = barDrag;
      cleanupBarDrag();
      if (e.type === 'pointercancel') { renderLessonStage(); return; }
      if (d.kind === 'handle' && d.nextSize) {
        barDragAt = performance.now();
        barSetSize(l, d.nextSize);
        renderLessonStage();
        return;
      }
      if (d.kind === 'chip' && d.moved) {
        barDragAt = performance.now();
        const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-bar-slot]');
        if (hit) {
          barPlaceChip(l, hit.dataset.barSlot, d.chip);
          renderLessonStage();
        }
      }
    }
  }

  registerLesson({
    id: 'bar', name: 'Two steps with a picture', zh: '两步应用题画图', minutes: 10, helps: ['moreThan'],
    picture: `<svg viewBox="0 0 160 110" aria-hidden="true"><path d="M8 10Q80 2 152 9Q157 55 151 101Q80 108 9 102Q3 55 8 10Z" fill="#d6ebf5"/><g stroke="#1d2f3f" stroke-width="3" stroke-linejoin="round"><path d="M20 26H138V50H20Z" fill="#ffd65c"/><path d="M20 62H94V86H20Z" fill="#a9d98a"/><path d="M94 62H138V86H94Z" fill="none" stroke-dasharray="6 5"/></g>
      <text x="57" y="81" text-anchor="middle" font-family="Edu SA Beginner" font-size="22" font-weight="700" fill="#1d2f3f">?</text></svg>`,
    lines: BAR_LINES,
    start(kept) { cleanupBarDrag(); barState = kept ?? newBarLesson(); },
    keep: () => barState,
    sayId() { return barState.say; },
    view() {
      const l = barState, text = BAR_LINES[l.say];
      return { watch: barWatchView, together: barTogetherView, alone: barAloneView, end: barEndView }[l.part](l, text);
    },
    check() {
      const l = barState;
      if (l.part === 'together' && (l.step === 0 || l.step === 1)) {
        barCheck(l);
      } else {
        if (!typed) return;
        barCheck(l, Number(typed));
        typed = '';
      }
      lessonSay();
    },
    next() {
      cleanupBarDrag();
      const before = barState.prob;
      barNext(barState);
      typed = '';
      if (barState.prob !== before) strokes = [];
      lessonSay();
    },
    result: () => barState.part === 'end' ? { right: barState.right, of: 3 } : null,
    onEvent: onBarEvent,
    parent() {
      return `<li><b>今天学了：</b>做两步应用题时，先画出长短两条，标出知道的数和问号，先算出不知道的那一条，再把两条加起来。</li>
        <li><b>问孩子：</b>「Ruby 有 24 张贴纸，Max 比她少 8 张，问一共几张。为什么不能算出 16 就交卷？」</li>
        <li><b>听到这个意思就是懂了：</b>16 只是 Max 的，题目问的是两个人一共多少，还要把 24 和 16 加起来得 40。用中文、英文说都行。</li>`;
    },
  });
}
