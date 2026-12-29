// Small lesson 2: fractions of a collection (half, a third, a quarter) — sharing into equal plates and thinking backwards.
// Rules come first with no DOM dependency so Node can test them. Screens and drag/tap handlers are below.
if (typeof module !== 'undefined') globalThis.registerLesson = require('./lessons.js').registerLesson;

// Everything the teacher says. Each line is ready for its own audio recording later.
// Only the fixed watch example may say the problem's numbers.
const SHARE_LINES = {
  'share-watch-0': 'Let us find a quarter of twelve. A quarter means sharing into four equal plates, not taking away four.',
  'share-watch-1': 'Put one piece on each plate first. Everyone gets a fair share.',
  'share-watch-2': 'Keep sharing one by one until all twelve are on the plates. Every plate has the same number.',
  'share-watch-3': 'Now look at just one plate. One plate has three. So a quarter of twelve is three.',
  'share-watch-4': 'Now let us think backwards. One plate has three, and there are four equal plates. How many altogether?',
  'share-watch-5': 'Every plate gets three. Three, six, nine, twelve. Twelve altogether. Next, we will do some together.',

  'share-step-share': '*Share all the pieces equally onto the plates. Drag a piece or tap a plate.',
  'share-step-count': 'Every plate is fair. Look at just one plate. *How many pieces are on one plate?',
  'share-step-fill': 'Now think backwards. *Fill the other plates so every plate matches the first plate.',
  'share-step-whole': 'Every plate has the same number. *Now work out how many altogether.',
  'share-next-forward': 'Let us do another one together. *Share all the pieces equally onto the plates.',

  'share-err-take-away': 'Do not just take away a few pieces. Share every piece equally onto the plates.',
  'share-err-leftover': 'There are still pieces left in the tray. Share every piece onto a plate.',
  'share-err-unequal': 'The plates are not fair yet. Move pieces so every plate has the same number.',
  'share-help-share': 'Put one piece on each plate in turn until the tray is empty.',
  'share-told-share': 'Here they are, shared fairly onto every plate.',

  'share-err-sub-parts': 'That looks like taking away, not a fraction. Count the pieces on just one plate.',
  'share-err-num-plates': 'That is how many plates there are. Count the pieces on just one plate.',
  'share-err-counted-all': 'That is all the pieces together. Look at just one plate.',
  'share-err-close': 'You are very close. Count carefully and try again.',
  'share-err-count': 'Look at the highlighted plate and count each piece on it.',
  'share-help-count': 'Look only at the bright plate. Count each piece one by one.',
  'share-told-count': 'Here is how many pieces are on one plate.',

  'share-rev-empty': 'Every plate needs the same number. *Put pieces on the empty plates too.',
  'share-rev-unequal': 'All the plates must match the first plate. *Make every plate equal.',
  'share-rev-help-fill': 'Match the faint dots so every plate has the same number.',
  'share-rev-told-fill': 'Look. Every plate matches the first plate now.',

  'share-err-add-parts': 'Do not add the number of plates. Count the pieces on every plate together.',
  'share-err-one-plate': 'That is just one plate. Count all the plates altogether.',
  'share-err-whole': 'Count the pieces on all the plates together.',
  'share-help-whole': 'Add the pieces on each plate together to find the whole group.',
  'share-told-whole': 'Here is the whole group altogether.',

  'share-alone-fwd': 'Now try one by yourself. Draw equal plates in the box if you like.',
  'share-alone-rev': 'Now try a backwards one by yourself. Draw all the equal plates if you like.',
  'share-alone-fwd-hint': 'Draw equal plates in the box and share all the pieces fairly.',
  'share-alone-fwd-help': 'Here are the equal plates. Share the pieces fairly and find one plate.',
  'share-alone-fwd-told': 'Here they are shared fairly. Look at one plate.',
  'share-alone-rev-small': 'The whole group is bigger than one plate. Every plate gets that same number.',
  'share-alone-rev-hint': 'Draw all the equal plates in the box. Put the same number on every plate.',
  'share-alone-rev-help': 'Here are all the equal plates. Count every piece altogether.',
  'share-alone-rev-told': 'Here are all the plates altogether.',

  'share-right': 'Yes, that is right.',
  'share-end': 'All done for today. Tell a grown-up how sharing into equal plates works.',
  'share-end-soon': 'Good try today. Tell a grown-up what a fraction of a group means.',
};

const SHARE_FRACTIONS = {
  2: { parts: 2, name: 'a half', cap: 'A half' },
  3: { parts: 3, name: 'a third', cap: 'A third' },
  4: { parts: 4, name: 'a quarter', cap: 'A quarter' },
};

const SHARE_ITEMS = ['berries', 'stars', 'marbles', 'apples', 'biscuits', 'shells'];

const SHARE_EXAMPLE = { ...SHARE_FRACTIONS[4], dir: 'forward', each: 3, total: 12, item: 'berries' };

// Hands-on sharing pool (total <= 16 so every 60px token fits cleanly in <= 2 rows on iPad).
// Reverse pool guarantees each + parts !== total (no 2 + 2 === 2 * 2 ambiguity).
const SHARE_TOGETHER_POOL = {
  forward4: [2, 4].map(each => ({ ...SHARE_FRACTIONS[4], dir: 'forward', each, total: 4 * each })),
  forwardOther: [
    ...[2, 3, 4, 5].map(each => ({ ...SHARE_FRACTIONS[3], dir: 'forward', each, total: 3 * each })),
    ...[3, 4, 5, 6].map(each => ({ ...SHARE_FRACTIONS[2], dir: 'forward', each, total: 2 * each })),
  ],
  reverse: [
    ...[2, 4, 5].map(each => ({ ...SHARE_FRACTIONS[4], dir: 'reverse', each, total: 4 * each })),
    ...[3, 4, 5].map(each => ({ ...SHARE_FRACTIONS[3], dir: 'reverse', each, total: 3 * each })),
  ],
};

// Alone pool uses the scratchpad, so slightly larger collections work well too.
const SHARE_ALONE_POOL = {
  forward4: [2, 4, 5, 6].map(each => ({ ...SHARE_FRACTIONS[4], dir: 'forward', each, total: 4 * each })),
  forwardOther: [
    ...[3, 4, 5, 6, 7].map(each => ({ ...SHARE_FRACTIONS[3], dir: 'forward', each, total: 3 * each })),
    ...[4, 5, 6, 7, 8, 9].map(each => ({ ...SHARE_FRACTIONS[2], dir: 'forward', each, total: 2 * each })),
  ],
  reverse: [
    ...[2, 4, 5, 6].map(each => ({ ...SHARE_FRACTIONS[4], dir: 'reverse', each, total: 4 * each })),
    ...[3, 4, 5, 6].map(each => ({ ...SHARE_FRACTIONS[3], dir: 'reverse', each, total: 3 * each })),
    ...[4, 5, 6, 7, 8].map(each => ({ ...SHARE_FRACTIONS[2], dir: 'reverse', each, total: 2 * each })),
  ],
};

function sharePromptText(p) {
  return p.dir === 'forward'
    ? `Find ${p.name} of ${p.total} ${p.item}.`
    : `${p.cap} of the ${p.item} is ${p.each}. How many ${p.item} altogether?`;
}

function makeShareProblem(pool, used = [], rng = Math.random) {
  const usedSet = new Set(used);
  let free = pool.filter(p => !usedSet.has(`${p.parts}-${p.each}`));
  if (!free.length) free = pool;
  const pick = free[Math.floor(rng() * free.length)];
  const item = SHARE_ITEMS[Math.floor(rng() * SHARE_ITEMS.length)];
  return { ...pick, item };
}

// Mistake classifiers (pure, unit-tested)
function shareMoveMistake(prob, tray, plates) {
  const placed = prob.total - tray;
  if (tray > 0 && (placed === prob.parts || tray === prob.total - prob.parts)) return 'share-err-take-away';
  if (tray > 0) return 'share-err-leftover';
  return 'share-err-unequal';
}

function shareCountMistake({ parts, each, total }, given, alone = false) {
  if (given === total - parts) return 'share-err-sub-parts';
  if (given === parts && parts !== each) return 'share-err-num-plates';
  if (given === total) return 'share-err-counted-all';
  if (Math.abs(given - each) === 1) return 'share-err-close';
  return alone ? 'share-alone-fwd-hint' : 'share-err-count';
}

function shareFillMistake(plates) {
  return plates.some(n => n === 0) ? 'share-rev-empty' : 'share-rev-unequal';
}

function shareWholeMistake({ parts, each, total }, given, alone = false) {
  if (given === each + parts) return 'share-err-add-parts';
  if (given === each) return 'share-err-one-plate';
  if (alone && given < each) return 'share-alone-rev-small';
  if (Math.abs(given - total) === 1) return 'share-err-close';
  return alone ? 'share-alone-rev-hint' : 'share-err-whole';
}

// State machine
const newShareLesson = () => ({
  part: 'watch',
  frame: 0, // 0..5
  moves: 0,
  used: ['4-3'], // watch example is a quarter of 12 (4 plates, 3 each)
  prob: null,
  index: 0, // 0..2 in together, 0..2 in alone
  step: 0, // 0: manipulative (share or fill), 1: keypad (count or whole)
  misses: 0,
  doneStep: false,
  told: false,
  given: null,
  tray: 0,
  plates: [],
  selected: null, // null | 'tray' | plateIndex
  aloneTold: 0,
  right: 0, // done alone, right on the first try
  say: 'share-watch-0',
});

function shareLoadProblem(l, pool, say, rng) {
  const prob = makeShareProblem(pool, l.used, rng);
  l.used.push(`${prob.parts}-${prob.each}`);
  const plates = Array(prob.parts).fill(0);
  if (prob.dir === 'reverse') plates[0] = prob.each;
  Object.assign(l, {
    prob,
    step: 0,
    misses: 0,
    doneStep: false,
    told: false,
    given: null,
    tray: prob.dir === 'forward' ? prob.total : 0,
    plates,
    selected: null,
    say,
  });
}

function shareMove(l, from, to) {
  if (l.part !== 'together' || l.step !== 0 || l.doneStep) return false;
  const { parts, dir, each } = l.prob;
  if (dir === 'forward') {
    if (from === 'tray' && Number.isInteger(to) && to >= 0 && to < parts && l.tray > 0) {
      l.tray--; l.plates[to]++; l.selected = null; return true;
    }
    if (Number.isInteger(from) && from >= 0 && from < parts && to === 'tray' && l.plates[from] > 0) {
      l.plates[from]--; l.tray++; l.selected = null; return true;
    }
    if (Number.isInteger(from) && Number.isInteger(to) && from !== to && from >= 0 && from < parts && to >= 0 && to < parts && l.plates[from] > 0) {
      l.plates[from]--; l.plates[to]++; l.selected = null; return true;
    }
    return false;
  }
  // reverse: plate 0 is locked at `each`
  const maxPerPlate = each + 3;
  if (from === 'basket' && Number.isInteger(to) && to >= 1 && to < parts && l.plates[to] < maxPerPlate) {
    l.plates[to]++; l.selected = null; return true;
  }
  if (Number.isInteger(from) && from >= 1 && from < parts && to === 'basket' && l.plates[from] > 0) {
    l.plates[from]--; l.selected = null; return true;
  }
  if (Number.isInteger(from) && Number.isInteger(to) && from !== to && from >= 1 && from < parts && to >= 1 && to < parts && l.plates[from] > 0 && l.plates[to] < maxPerPlate) {
    l.plates[from]--; l.plates[to]++; l.selected = null; return true;
  }
  return false;
}

function shareResetPlates(l) {
  if (l.part !== 'together' || l.step !== 0 || l.doneStep) return;
  if (l.prob.dir === 'forward') {
    l.tray = l.prob.total;
    l.plates = Array(l.prob.parts).fill(0);
  } else {
    l.plates = Array(l.prob.parts).fill(0);
    l.plates[0] = l.prob.each;
  }
  l.selected = null;
}

function shareCheck(l, value) {
  if (l.doneStep) return;
  if (l.part === 'together') {
    const p = l.prob;
    if (l.step === 0) {
      if (p.dir === 'forward') {
        if (l.tray === 0 && l.plates.every(n => n === p.each)) {
          Object.assign(l, { step: 1, misses: 0, given: null, selected: null, moves: l.moves + 1, say: 'share-step-count' });
        } else {
          l.misses++;
          if (l.misses === 1) l.say = shareMoveMistake(p, l.tray, l.plates);
          else if (l.misses === 2) l.say = 'share-help-share';
          else Object.assign(l, { tray: 0, plates: Array(p.parts).fill(p.each), selected: null, told: true, doneStep: true, say: 'share-told-share' });
        }
      } else {
        if (l.plates.every(n => n === p.each)) {
          Object.assign(l, { step: 1, misses: 0, given: null, selected: null, moves: l.moves + 1, say: 'share-step-whole' });
        } else {
          l.misses++;
          if (l.misses === 1) l.say = shareFillMistake(l.plates);
          else if (l.misses === 2) l.say = 'share-rev-help-fill';
          else Object.assign(l, { plates: Array(p.parts).fill(p.each), selected: null, told: true, doneStep: true, say: 'share-rev-told-fill' });
        }
      }
      return;
    }
    // step === 1 (keypad)
    const n = Number(value);
    l.given = n;
    if (p.dir === 'forward') {
      if (n === p.each) {
        Object.assign(l, { doneStep: true, told: false, misses: 0, moves: l.moves + 1, say: 'share-right' });
      } else {
        l.misses++;
        if (l.misses === 1) l.say = shareCountMistake(p, n, false);
        else if (l.misses === 2) l.say = 'share-help-count';
        else Object.assign(l, { told: true, doneStep: true, say: 'share-told-count' });
      }
    } else {
      if (n === p.total) {
        Object.assign(l, { doneStep: true, told: false, misses: 0, moves: l.moves + 1, say: 'share-right' });
      } else {
        l.misses++;
        if (l.misses === 1) l.say = shareWholeMistake(p, n, false);
        else if (l.misses === 2) l.say = 'share-help-whole';
        else Object.assign(l, { told: true, doneStep: true, say: 'share-told-whole' });
      }
    }
    return;
  }
  if (l.part === 'alone') {
    const p = l.prob, n = Number(value), want = p.dir === 'forward' ? p.each : p.total;
    l.given = n;
    if (n === want) {
      if (!l.misses) l.right++;
      Object.assign(l, { doneStep: true, told: false, moves: l.moves + 1, say: 'share-right' });
    } else {
      if (!l.misses) globalThis.noteSlip?.(sharePromptText(p), n, want);
      l.misses++;
      if (p.dir === 'forward') {
        if (l.misses === 1) l.say = shareCountMistake(p, n, true);
        else if (l.misses === 2) l.say = 'share-alone-fwd-help';
        else Object.assign(l, { told: true, doneStep: true, aloneTold: l.aloneTold + 1, say: 'share-alone-fwd-told' });
      } else {
        if (l.misses === 1) l.say = shareWholeMistake(p, n, true);
        else if (l.misses === 2) l.say = 'share-alone-rev-help';
        else Object.assign(l, { told: true, doneStep: true, aloneTold: l.aloneTold + 1, say: 'share-alone-rev-told' });
      }
    }
  }
}

function shareNext(l, rng = Math.random) {
  l.moves++;
  if (l.part === 'watch') {
    if (l.frame < 5) { l.say = 'share-watch-' + ++l.frame; return; }
    l.part = 'together';
    l.index = 0;
    shareLoadProblem(l, SHARE_TOGETHER_POOL.forward4, 'share-step-share', rng);
    return;
  }
  if (l.part === 'together') {
    if (l.told && l.step === 0) {
      const nextSay = l.prob.dir === 'forward' ? 'share-step-count' : 'share-step-whole';
      Object.assign(l, { step: 1, misses: 0, told: false, doneStep: false, given: null, say: nextSay });
      return;
    }
    if (l.index === 0) {
      l.index = 1;
      shareLoadProblem(l, SHARE_TOGETHER_POOL.forwardOther, 'share-next-forward', rng);
    } else if (l.index === 1) {
      l.index = 2;
      shareLoadProblem(l, SHARE_TOGETHER_POOL.reverse, 'share-step-fill', rng);
    } else {
      l.part = 'alone';
      l.index = 0;
      l.aloneTold = 0;
      shareLoadProblem(l, SHARE_ALONE_POOL.forward4, 'share-alone-fwd', rng);
    }
    return;
  }
  if (l.part === 'alone') {
    if (l.index === 0) {
      l.index = 1;
      shareLoadProblem(l, SHARE_ALONE_POOL.forwardOther, 'share-alone-fwd', rng);
    } else if (l.index === 1) {
      l.index = 2;
      shareLoadProblem(l, SHARE_ALONE_POOL.reverse, 'share-alone-rev', rng);
    } else {
      Object.assign(l, { part: 'end', say: l.aloneTold >= 2 ? 'share-end-soon' : 'share-end' });
    }
  }
}

if (typeof module !== 'undefined') {
  module.exports = {
    SHARE_LINES, SHARE_FRACTIONS, SHARE_ITEMS, SHARE_EXAMPLE, SHARE_TOGETHER_POOL, SHARE_ALONE_POOL,
    sharePromptText, makeShareProblem,
    shareMoveMistake, shareCountMistake, shareFillMistake, shareWholeMistake,
    newShareLesson, shareMove, shareResetPlates, shareCheck, shareNext,
  };
}

// ---------- Screens & interactive handlers (browser only) ----------
{
  let shareState = null;
  let shareDrag = null; // { from: 'tray'|'basket'|plateIndex, pointerId, startX, startY, moved, ghost }
  let shareDragAt = -Infinity;

  const ITEM_SVG = {
    berries: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 9c-7 0-12 5-11 13 1 8 7 14 11 14s10-6 11-14c1-8-4-13-11-13Z" fill="#d94444" stroke="#8a2020" stroke-width="2"/><path d="M14 10c3-4 9-4 12 0-3 2-9 2-12 0Z" fill="#2e8540"/><circle cx="15" cy="19" r="1.4" fill="#ffe17d"/><circle cx="23" cy="18" r="1.4" fill="#ffe17d"/><circle cx="19" cy="25" r="1.4" fill="#ffe17d"/><circle cx="25" cy="26" r="1.4" fill="#ffe17d"/></svg>',
    stars: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4l4.8 9.8 10.8 1.6-7.8 7.6 1.8 10.8L20 28.7l-9.6 5.1 1.8-10.8-7.8-7.6 10.8-1.6Z" fill="#ffd24c" stroke="#a66f0c" stroke-width="2" stroke-linejoin="round"/></svg>',
    marbles: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="14" fill="#4f8fb0" stroke="#1d4f6b" stroke-width="2"/><path d="M12 16c4-4 12-4 16 1-4 4-12 4-16-1Z" fill="#9ed3f0" opacity=".8"/><circle cx="14" cy="13" r="3" fill="#fff" opacity=".8"/></svg>',
    apples: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 12c-7-3-13 3-12 11 1 8 6 13 12 11 6 2 11-3 12-11 1-8-5-14-12-11Z" fill="#6db84b" stroke="#366b21" stroke-width="2"/><path d="M20 12V6" stroke="#6b4423" stroke-width="2.5" stroke-linecap="round"/><path d="M20 9c4-4 8-3 9 1-4 2-7 1-9-1Z" fill="#3b8c3b"/></svg>',
    biscuits: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="14" fill="#e5b56b" stroke="#8a5a1c" stroke-width="2"/><circle cx="14" cy="15" r="2.2" fill="#5c3615"/><circle cx="24" cy="14" r="2" fill="#5c3615"/><circle cx="17" cy="25" r="2.2" fill="#5c3615"/><circle cx="26" cy="23" r="2" fill="#5c3615"/></svg>',
    shells: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 25c0-10 6-17 13-17s13 7 13 17l-6 7H13Z" fill="#f29b7e" stroke="#9e472d" stroke-width="2" stroke-linejoin="round"/><path d="M20 8v24M14 10l4 22M26 10l-4 22" stroke="#9e472d" stroke-width="1.5" opacity=".7"/></svg>',
  };

  const iconHtml = (item, cls = 'share-icon') => `<span class="${cls}">${ITEM_SVG[item] || ITEM_SVG.berries}</span>`;

  function platesHtml(p, counts, opts = {}) {
    const {
      interactive = false,
      lockedZero = false,
      selected = null,
      highlightFirst = false,
      dimRest = false,
      ghostEach = 0,
      showUnknownRest = false,
      fresh = false,
      compact = false,
    } = opts;

    return `<div class="share-plates cols-${p.parts} ${compact ? 'compact' : ''}" role="group" aria-label="${p.parts} equal plates">
      ${counts.map((n, i) => {
        const locked = lockedZero && i === 0;
        const hi = highlightFirst && i === 0;
        const dim = dimRest && i > 0;
        const sel = selected === i;
        const ghosts = !locked && ghostEach > n ? Array.from({ length: ghostEach - n }, () => '<span class="share-ghost-dot" aria-hidden="true"></span>').join('') : '';
        const icons = showUnknownRest && i > 0
          ? '<span class="plate-q">?</span>'
          : Array.from({ length: n }, () => iconHtml(p.item, `share-icon ${fresh ? 'fresh' : ''}`)).join('') + ghosts;
        const badge = locked ? '<span class="plate-tag">1st plate</span>' : '';
        const tag = interactive && !locked ? 'button' : 'div';
        const attrs = interactive && !locked
          ? `type="button" data-share-plate="${i}" aria-label="Plate ${i + 1}, ${n} ${p.item}"`
          : `aria-label="Plate ${i + 1}, ${n} ${p.item}"`;
        return `<${tag} class="share-plate ${hi ? 'highlight' : ''} ${dim ? 'dim' : ''} ${sel ? 'picked' : ''} ${locked ? 'locked' : ''}" ${attrs}>
          ${badge}<div class="plate-items">${icons}</div>
        </${tag}>`;
      }).join('')}
    </div>`;
  }

  function shareWatchView(l, text) {
    const p = SHARE_EXAMPLE, f = l.frame;
    const captions = [
      'A quarter means 4 equal plates.',
      'One for each plate.',
      'Share until none are left.',
      'a quarter of 12 = 3',
      '1 plate has 3. How many altogether?',
      '3 + 3 + 3 + 3 = 12',
    ];
    const title = f < 4 ? 'a quarter of 12' : '1 plate has 3. How many altogether?';
    const trayCount = f === 0 ? 12 : f === 1 ? 8 : 0;
    const plateCounts = [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [3, 3, 3, 3],
      [3, 3, 3, 3],
      [3, 0, 0, 0],
      [3, 3, 3, 3],
    ][f];
    const tray = trayCount ? `<div class="share-watch-tray" aria-label="${trayCount} berries left">${Array.from({ length: trayCount }, () => iconHtml(p.item, 'share-icon watch-icon')).join('')}</div>` : '';
    const plates = platesHtml(p, plateCounts, {
      highlightFirst: f === 3 || f === 4,
      dimRest: f === 3,
      showUnknownRest: f === 4,
      fresh: f === 1 || f === 2 || f === 5,
    });
    const show = `<p class="share-title">${title}</p>${tray}${plates}
      ${noVoice ? lessonNoVoice(text) : `<div class="says">${art('buddy-pebble')}<p>${captions[f]}</p></div>`}`;
    return lessonPage(l.moves, show, lessonGo, 'listen lesson-share phase-watch');
  }

  function shareTogetherView(l, text) {
    const p = l.prob;
    const progress = `<p class="lesson-tag">Together ${l.index + 1} of 3</p>`;
    const prompt = `<p class="share-title small">${sharePromptText(p)}</p>`;
    const hintPrefix = l.misses && l.step === 1 && l.given !== null ? `You wrote ${l.given}. ` : '';
    const hint = `<p class="hint ${l.misses ? 'again' : ''}" role="status">${hintPrefix}${text}</p>`;
    const warn = noVoice ? '<p class="warn">This iPad cannot read aloud. Ask a grown-up to read it to you.</p>' : '';

    if (l.step === 0 && p.dir === 'forward') {
      const trayTokens = l.tray > 0
        ? Array.from({ length: l.tray }, (_, k) =>
          `<button type="button" class="share-token ${l.selected === 'tray' && k === 0 ? 'picked' : ''}" data-share-token="${k}" aria-label="${p.item} piece">${iconHtml(p.item)}</button>`).join('')
        : '<span class="tray-empty">All pieces are on plates.</span>';
      const tray = l.doneStep ? '' : `<div class="share-tray ${l.tray === 0 ? 'empty' : ''}" data-share-tray>${trayTokens}</div>`;
      const plates = platesHtml(p, l.plates, {
        interactive: !l.doneStep,
        selected: l.selected,
        ghostEach: l.misses === 2 ? p.each : 0,
      });
      const show = `${progress}${prompt}${tray}${plates}${hint}${warn}`;
      const act = l.doneStep
        ? lessonGo
        : `<p class="do-note">Drag a piece to a plate, or tap a plate.</p>
           <button type="button" class="choice-btn" data-share-reset>Start sharing again</button>
           <button class="go" data-do="check">Check</button>`;
      return lessonPage(l.moves, show, act, 'lesson-share phase-together step-share');
    }

    if (l.step === 0 && p.dir === 'reverse') {
      const basket = l.doneStep ? '' : `<div class="share-basket-bar" data-share-basket-zone>
        <button type="button" class="share-basket ${l.selected === 'basket' ? 'picked' : ''}" data-share-basket>${iconHtml(p.item)}<span>Add to a plate</span></button>
        <button type="button" class="choice-btn" data-share-reset>Clear plates</button>
      </div>`;
      const plates = platesHtml(p, l.plates, {
        interactive: !l.doneStep,
        lockedZero: true,
        selected: l.selected,
        ghostEach: l.misses === 2 ? p.each : 0,
      });
      const show = `${progress}${prompt}${basket}${plates}${hint}${warn}`;
      const act = l.doneStep
        ? lessonGo
        : `<p class="do-note">Tap a plate to add one.</p>
           <button class="go" data-do="check">Check</button>`;
      return lessonPage(l.moves, show, act, 'lesson-share phase-together step-fill');
    }

    // step === 1 (keypad: forward count OR reverse whole)
    const plates = platesHtml(p, l.plates, {
      highlightFirst: p.dir === 'forward',
      dimRest: p.dir === 'forward' && l.misses === 2,
      compact: true,
    });
    const sumText = Array(p.parts).fill(p.each).join(' + ');
    const row = p.dir === 'forward'
      ? `<p class="row now share-eq">${p.name} of ${p.total} = <span class="slot">${l.doneStep ? p.each : typed}</span></p>`
      : `<p class="row now share-eq">${l.misses === 2 || l.doneStep ? `<span class="eq">${sumText}</span> = ` : 'Altogether = '}<span class="slot">${l.doneStep ? p.total : typed}</span></p>`;
    const show = `${progress}${prompt}${plates}${row}${hint}${warn}`;
    return lessonPage(l.moves, show, l.doneStep ? lessonGo : keypad(), 'lesson-share phase-together step-num');
  }

  function shareAloneView(l, text) {
    const p = l.prob;
    const progress = `<p class="lesson-tag">By yourself ${l.index + 1} of 3</p>`;
    const prompt = `<p class="share-title small">${sharePromptText(p)}</p>`;
    const showScaffold = l.misses === 2 || l.doneStep;
    let visual = '';
    if (showScaffold) {
      const counts = p.dir === 'forward'
        ? (l.doneStep ? Array(p.parts).fill(p.each) : Array(p.parts).fill(0))
        : Array(p.parts).fill(p.each);
      visual = platesHtml(p, counts, {
        highlightFirst: p.dir === 'forward' && l.doneStep,
        showUnknownRest: false,
        compact: true,
      });
    }
    const want = p.dir === 'forward' ? p.each : p.total;
    const eqLabel = p.dir === 'forward' ? `${p.name} of ${p.total} = ` : 'Altogether = ';
    const row = `<p class="row now share-eq">${eqLabel}<span class="slot">${l.doneStep ? want : typed}</span></p>`;
    const hintPrefix = l.misses && !l.doneStep && l.given !== null ? `You wrote ${l.given}. ` : '';
    const hint = l.misses && !l.doneStep ? `<p class="hint again" role="status">${hintPrefix}${text}</p>` : '';
    const warn = noVoice && !l.misses && !l.doneStep ? lessonNoVoice(text) : '';
    const scratch = showScaffold ? '' : `${tools('Use the box if you like.')}${pad(0, false)}`;
    const show = `${progress}${prompt}${visual}${row}${hint}${warn}${scratch}`;
    let act;
    if (l.doneStep) {
      const sumText = Array(p.parts).fill(p.each).join(' + ');
      const stepLine = p.dir === 'forward'
        ? `Share ${p.total} onto ${p.parts} equal plates: <span class="eq">${p.total} ÷ ${p.parts} = ${p.each}</span>`
        : `${p.parts} equal plates of ${p.each}: <span class="eq">${sumText} = ${p.total}</span>`;
      const verdict = l.told
        ? `<p class="verdict again" role="status">The answer is ${want}.</p><ol class="steps"><li>${stepLine}</li></ol>`
        : `<p class="verdict" role="status">${text}</p><ol class="steps"><li>${stepLine}</li></ol>`;
      act = `${verdict}${lessonGo}`;
    } else {
      act = keypad();
    }
    return lessonPage(l.moves, show, act, 'lesson-share phase-alone');
  }

  function shareEndView(l) {
    return lessonEnd(l.aloneTold >= 2, 'Tell a grown-up how sharing into equal plates works.');
  }

  function cleanupShareDrag() {
    if (shareDrag?.ghost) shareDrag.ghost.remove();
    shareDrag = null;
  }

  function onShareEvent(e) {
    const l = shareState;
    if (!l || l.part !== 'together' || l.step !== 0 || l.doneStep) { cleanupShareDrag(); return; }

    if (e.type === 'click') {
      if (performance.now() - shareDragAt < 80) return;
      if (e.target.closest('[data-share-reset]')) {
        shareResetPlates(l);
        renderLessonStage();
        return;
      }
      const tokenBtn = e.target.closest('[data-share-token]');
      if (tokenBtn && l.prob.dir === 'forward') {
        l.selected = l.selected === 'tray' ? null : 'tray';
        renderLessonStage();
        return;
      }
      const basketBtn = e.target.closest('[data-share-basket]');
      if (basketBtn && l.prob.dir === 'reverse') {
        l.selected = l.selected === 'basket' ? null : 'basket';
        renderLessonStage();
        return;
      }
      const plateBtn = e.target.closest('[data-share-plate]');
      if (plateBtn) {
        const idx = Number(plateBtn.dataset.sharePlate);
        if (l.prob.dir === 'forward') {
          if (Number.isInteger(l.selected) && l.selected !== idx) {
            shareMove(l, l.selected, idx);
          } else if (l.selected === idx) {
            l.selected = null;
          } else if (l.tray > 0) {
            shareMove(l, 'tray', idx);
          } else if (l.plates[idx] > 0) {
            l.selected = idx;
          }
        } else {
          if (Number.isInteger(l.selected) && l.selected !== idx) {
            shareMove(l, l.selected, idx);
          } else {
            shareMove(l, 'basket', idx);
          }
        }
        renderLessonStage();
        return;
      }
      if (e.target.closest('[data-share-tray]') && Number.isInteger(l.selected) && l.prob.dir === 'forward') {
        shareMove(l, l.selected, 'tray');
        renderLessonStage();
      }
      return;
    }

    if (e.type === 'pointerdown' && !e.button) {
      const tokenBtn = e.target.closest('[data-share-token]');
      if (tokenBtn && l.prob.dir === 'forward' && l.tray > 0) {
        shareDrag = { from: 'tray', pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false, ghost: null };
        return;
      }
      const basketBtn = e.target.closest('[data-share-basket]');
      if (basketBtn && l.prob.dir === 'reverse') {
        shareDrag = { from: 'basket', pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false, ghost: null };
        return;
      }
      const plateBtn = e.target.closest('[data-share-plate]');
      if (plateBtn) {
        const idx = Number(plateBtn.dataset.sharePlate);
        if (l.plates[idx] > 0 && (l.prob.dir === 'forward' || idx > 0)) {
          shareDrag = { from: idx, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false, ghost: null };
        }
      }
      return;
    }

    if (e.type === 'pointermove' && shareDrag && e.pointerId === shareDrag.pointerId) {
      const dist = Math.hypot(e.clientX - shareDrag.startX, e.clientY - shareDrag.startY);
      if (!shareDrag.moved && dist > 10) {
        shareDrag.moved = true;
        const g = document.createElement('div');
        g.className = 'drag-ghost share-ghost';
        g.innerHTML = iconHtml(l.prob.item);
        document.body.append(g);
        shareDrag.ghost = g;
      }
      if (shareDrag.ghost) {
        shareDrag.ghost.style.left = e.clientX + 'px';
        shareDrag.ghost.style.top = e.clientY + 'px';
      }
      return;
    }

    if ((e.type === 'pointerup' || e.type === 'pointercancel') && shareDrag && e.pointerId === shareDrag.pointerId) {
      const d = shareDrag;
      cleanupShareDrag();
      if (e.type === 'pointercancel' || !d.moved) return;
      shareDragAt = performance.now();
      const hitEl = document.elementFromPoint(e.clientX, e.clientY);
      const plateHit = hitEl?.closest('[data-share-plate]');
      if (plateHit) {
        if (shareMove(l, d.from, Number(plateHit.dataset.sharePlate))) renderLessonStage();
        return;
      }
      if (Number.isInteger(d.from)) {
        if (l.prob.dir === 'forward' && hitEl?.closest('[data-share-tray]')) {
          if (shareMove(l, d.from, 'tray')) renderLessonStage();
        } else if (l.prob.dir === 'reverse') {
          if (shareMove(l, d.from, 'basket')) renderLessonStage();
        }
      }
    }
  }

  registerLesson({
    id: 'share', name: 'A half, a third, a quarter', zh: '一堆东西的几分之一', minutes: 10, helps: ['fractions', 'mt_cFltwUQi-d'],
    picture: `<svg viewBox="0 0 160 110" aria-hidden="true"><path d="M8 10Q80 2 152 9Q157 55 151 101Q80 108 9 102Q3 55 8 10Z" fill="#fbdccf"/><g fill="#fffdf6" stroke="#4b3a2a" stroke-width="3"><ellipse cx="48" cy="34" rx="27" ry="19" fill="#fdeeb5" stroke="#17624f" stroke-width="4"/><ellipse cx="112" cy="34" rx="27" ry="19"/><ellipse cx="48" cy="78" rx="27" ry="19"/><ellipse cx="112" cy="78" rx="27" ry="19"/></g>
      <g fill="#7a3fa0"><circle cx="40" cy="39" r="5"/><circle cx="56" cy="39" r="5"/><circle cx="48" cy="26" r="5"/><circle cx="104" cy="39" r="5"/><circle cx="120" cy="39" r="5"/><circle cx="112" cy="26" r="5"/><circle cx="40" cy="83" r="5"/><circle cx="56" cy="83" r="5"/><circle cx="48" cy="70" r="5"/><circle cx="104" cy="83" r="5"/><circle cx="120" cy="83" r="5"/><circle cx="112" cy="70" r="5"/></g></svg>`,
    lines: SHARE_LINES,
    start(kept) { cleanupShareDrag(); shareState = kept ?? newShareLesson(); },
    keep: () => shareState,
    sayId() { return shareState.say; },
    view() {
      const l = shareState, text = SHARE_LINES[l.say];
      return { watch: shareWatchView, together: shareTogetherView, alone: shareAloneView, end: shareEndView }[l.part](l, text);
    },
    check() {
      const l = shareState;
      if (l.part === 'together' && l.step === 0) {
        shareCheck(l);
      } else {
        if (!typed) return;
        shareCheck(l, Number(typed));
        typed = '';
      }
      lessonSay();
    },
    next() {
      cleanupShareDrag();
      const before = shareState.prob;
      shareNext(shareState);
      typed = '';
      if (shareState.prob !== before) strokes = [];
      lessonSay();
    },
    result: () => shareState.part === 'end' ? { right: shareState.right, of: 3 } : null,
    onEvent: onShareEvent,
    parent() {
      return `<li><b>今天学了：</b>几分之一就是把一堆东西平均分到同样多的盘子里，看一个盘子有几个；反过来，知道一个盘子有几个，就能算出全部有几个。</li>
        <li><b>问孩子：</b>「12 颗莓果的四分之一（a quarter of 12）为什么不是 12 减 4？如果一个盘子有 3 颗，4 个一样的盘子一共多少颗？」</li>
        <li><b>听到这个意思就是懂了：</b>四分之一是平均分给 4 个盘子，每盘 3 颗；反过来 4 个盘子都是 3 颗，3+3+3+3 一共 12 颗。用中文、英文说都行。</li>`;
    },
  });
}
