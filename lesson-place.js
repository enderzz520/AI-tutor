// The small lesson "Hundreds, tens and ones": how a number is put together, ten of one kind make one of the next, and why the zero in the middle has to stay.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./lesson-common.js'), require('./lesson-steps.js'), { PICTURES: require('./pictures.js') });

// Everything the teacher says. The numbers of a question are only on the screen, never in here.
const PLACE_LINES = {
  'place-watch-0': 'Here are ten ones. Ten ones make one ten.',
  'place-watch-1': 'We swap them for one stick. We call the stick a ten.',
  'place-watch-2': 'Ten tens make one hundred. We swap ten sticks for one big square.',
  'place-watch-3': 'Now let us make a number. Three hundreds, no tens, and four ones.',
  'place-watch-4': 'We write three, zero, four. The zero says there are no tens.',
  'place-watch-5': 'What if we lose the zero? Now it is only thirty-four. So the zero must stay. Next, we will do some together.',

  'place-step-build': '*Make this number with blocks. Drag a block, or tap it.',
  'place-err-swapped': 'The first digit is for hundreds. The last digit is for ones.',
  'place-err-hundreds': 'Check the big squares. The first digit tells you how many.',
  'place-err-tens': 'Check the sticks. The middle digit tells you how many.',
  'place-err-ones': 'Check the little cubes. The last digit tells you how many.',
  'place-help-build': 'Look at the green digit in each place. Put in that many blocks.',
  'place-told-build': 'Here is the number, made with blocks.',

  'place-step-worth': 'Look at the yellow digit. *How much do its blocks make?',
  'place-err-digit': 'That is the digit. *Now look at its place. *Is it tens or hundreds?',
  'place-err-place': 'That is the wrong place. *Look at the word over the blocks. *Is it tens or hundreds?',
  'place-err-sticks': '*Look only at the green sticks. One stick is ten. *Count in tens.',
  'place-err-squares': '*Look only at the big blue squares. One square is one hundred. *Count in hundreds.',
  'place-help-worth': 'Touch each block and count on. Write the last number you say.',
  'place-told-worth': 'Here is how much the yellow digit is worth.',

  'place-step-ones': 'There are too many ones. *Pick ten ones to swap for one ten.',
  'place-step-tens': 'Now there are ten tens. *Pick them all, to swap for one hundred.',
  'place-err-few': 'That is not ten yet. Pick some more.',
  'place-err-many': 'That is more than ten. Tap one to put it back.',
  'place-help-pick': 'One full row has five. Two full rows make ten.',
  'place-told-pick': 'Here are ten, ready to swap.',

  'place-step-write': 'Ten ones are now one ten. *What number do the blocks show?',
  'place-err-lost': 'You swapped ten ones for a new ten. Count the new ten too.',
  'place-err-read': '*Count the hundreds first. Then count the tens. Then count the ones.',
  'place-help-read': 'Look at the green digits. Write them in the same order.',
  'place-told-number': 'Here is the number. Every place has one digit.',

  'place-step-digits': 'Look, now there are no tens. *Put one digit in each place.',
  'place-err-empty': 'One place is empty. Put a zero there, to hold the place.',
  'place-err-fill': 'Every place needs one digit. Count the blocks in each place.',
  'place-err-digits': 'Count the blocks in each place. Put that digit under them.',
  'place-help-digits': 'Hundreds go first, then tens, then ones. No blocks means zero.',

  'place-step-lose': 'Now we lose the zero. *What number is left?',
  'place-err-still': 'The zero is still there. Read only the other two digits.',
  'place-err-left': 'Look at the two digits that are left. Write them side by side.',
  'place-help-lose': 'Cross out the zero. Now read the number again.',
  'place-told-lose': 'Without the zero, the hundreds are only tens. So the zero must stay.',
  'place-right-zero': 'Yes. Now the hundreds are only tens. The number is much smaller. *So the zero must stay.',

  'place-alone': 'Now try one by yourself. What number do the blocks show?',
  'place-alone-zero': 'Here is another one. *Read the words. *Then write the number in digits.',
  'place-alone-many': 'Here is the last one. Look carefully at the ones.',
  'place-err-spot': 'The zero is in the wrong place. Which place has nothing in it?',
  'place-err-short': 'You need three digits. *Which place has nothing in it? *Write zero there.',
  'place-err-words': '*Read the words again. How many hundreds? How many tens? How many ones?',
  'place-err-extra': 'There are more than nine ones. Ten of them make one more ten.',
  'place-help-many': 'The line goes around ten ones. That is one more ten. *Now count all the tens.',

  'place-right': 'Yes, that is right.',
  'place-end': 'All done for today. Tell a grown-up why the zero must stay.',
  'place-end-soon': 'Good try today. Tell a grown-up what ten ones make.',
};

const placeNumber = ({ h, t, o }) => h * 100 + t * 10 + o;
// Three different digits from 2 to 9 (or up to `most`), so that no two mistakes look the same
const placeDigits = (rng, most = 9) => shuffleWith([2, 3, 4, 5, 6, 7, 8, 9].filter(n => n <= most), rng);

function makePlace(rng = Math.random) {
  const int = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1)), [a, b, c] = placeDigits(rng, 6), [d, e, f] = placeDigits(rng), [g, k] = placeDigits(rng);
  const [z, o] = placeDigits(rng);
  return {
    together: [
      { kind: 'build', h: a, t: b, o: c, look: rng() < .5 ? 't' : 'h' },
      { kind: 'ones', h: int(1, 4), t: int(1, 7), o: int(12, 16) },
      { kind: 'tens', h: z - 1, t: 10, o, cards: shuffleWith([z, o, 0], rng) },
    ],
    alone: [
      { kind: 'read', h: d, t: e, o: f },
      rng() < .5 ? { kind: 'zero', h: g, t: 0, o: k } : { kind: 'zero', h: g, t: k, o: 0 },
      { kind: 'many', h: int(1, 5), t: int(2, 7), o: int(12, 16) },
    ],
  };
}

const placeBuildMistake = ({ h, t, o }, work) => work.h === o && work.o === h ? 'place-err-swapped' : work.h !== h ? 'place-err-hundreds' : work.t !== t ? 'place-err-tens' : 'place-err-ones';
const pickMistake = work => work.picked.length < 10 ? 'place-err-few' : 'place-err-many';
const cardMistake = (cards, want) => cards[0] === null || cards[2] === null ? 'place-err-fill' : cards[1] === null ? 'place-err-empty' : cards.indexOf(0) !== want.indexOf(0) ? 'place-err-spot' : 'place-err-digits';

const PLACES = [['h', 'Hundreds', 100], ['t', 'Tens', 10], ['o', 'Ones', 1]];
// Picks ten things to swap. from and to: the letters of the places
const swapStep = (say, from, to) => ({
  hand: true, say, wrong: pickMistake, help: 'place-help-pick', told: 'place-told-pick', big: from,
  ok: work => work.picked.length === 10, solve: work => { work.picked = [...Array(10).keys()].map(String); }, after: work => { work[from] -= 10; work[to]++; work.picked = []; },
  note: () => 'Tap ten, or slide over them.', empty: work => !work.picked.length,
  cell(work, name, first) {
    if (first) work.off = work.picked.includes(name); // starting on a picked one puts things back
    work.picked = work.picked.filter(x => x !== name); if (!work.off) work.picked.push(name);
  },
  isOn: (work, name) => work.picked.includes(name),
});

function placeSteps(p) {
  if (p.kind === 'build') {
    const [, , size] = PLACES.find(x => x[0] === p.look), digit = p[p.look];
    return [
      { hand: true, say: 'place-step-build', wrong: work => placeBuildMistake(p, work), help: 'place-help-build', told: 'place-told-build',
        ok: work => PLACES.every(([k]) => work[k] === p[k]), solve: work => { for (const [k] of PLACES) work[k] = p[k]; },
        note: work => work.h + work.t + work.o ? 'Tap a place to take one back.' : '', empty: work => !(work.h + work.t + work.o),
        tray: () => `<div class="place-tray">${PLACES.map(([k, name, size]) => `<button data-take="${k}" aria-label="One block of ${size}">${blockArt(k)}<span>${size}</span></button>`).join('')}</div>`,
        tap(work, { take, drop }) { if (take) work[take] = Math.min(9, work[take] + 1); else if (drop !== 'mat') work[drop] = Math.max(0, work[drop] - 1); },
        drop(work, take) { work[take] = Math.min(9, work[take] + 1); } },
      { say: 'place-step-worth', want: digit * size, help: 'place-help-worth', told: 'place-told-worth', look: p.look, sum: `The ${digit} is worth `,
        wrong: n => n === digit ? 'place-err-digit' : [1, 10, 100].some(s => n === digit * s) ? 'place-err-place' : p.look === 't' ? 'place-err-sticks' : 'place-err-squares' },
    ];
  }
  if (p.kind === 'ones') return [
    swapStep('place-step-ones', 'o', 't'),
    { say: 'place-step-write', want: placeNumber(p), help: 'place-help-read', told: 'place-told-number', wrong: n => n === placeNumber(p) - 10 ? 'place-err-lost' : 'place-err-read' },
  ];
  const want = [p.h + 1, 0, p.o], left = want[0] * 10 + p.o;
  return [
    swapStep('place-step-tens', 't', 'h'),
    { hand: true, say: 'place-step-digits', wrong: work => cardMistake(work.cards, want), help: 'place-help-digits', told: 'place-told-number', digits: true,
      ok: work => work.cards.join() === want.join(), solve: work => { work.cards = want; },
      note: () => 'Drag each digit, or tap it and then tap a place.', empty: work => work.cards.every(c => c === null),
      tray: work => `<div class="place-cards">${p.cards.map(c => `<button class="bar-chip ${work.held === c ? 'picked' : ''} ${work.cards.includes(c) ? 'placed' : ''}" data-take="${c}">${c}</button>`).join('')}</div>`,
      tap(work, { take, drop }) {
        if (take) { const c = Number(take); work.held = work.held === c ? null : c; return; }
        if (work.held !== null) return this.drop(work, work.held, drop);
        const i = PLACES.findIndex(x => x[0] === drop); if (i >= 0) work.cards[i] = null;
      },
      drop(work, take, drop) {
        const i = PLACES.findIndex(x => x[0] === drop), c = Number(take);
        if (i < 0) return;
        work.cards = work.cards.map((x, k) => k === i ? c : x === c ? null : x); work.held = null;
      } },
    { say: 'place-step-lose', want: left, help: 'place-help-lose', told: 'place-told-lose', right: 'place-right-zero', lose: want, wrong: n => n === want[0] * 100 + p.o ? 'place-err-still' : 'place-err-left' },
  ];
}

function placeAlone(p) {
  const { h, t, o } = p, want = placeNumber(p), parts = [h * 100, (t + Math.floor(o / 10)) * 10, o % 10].filter(Boolean);
  const adding = `<span class="eq">${parts.join(' + ')} = ${want}</span>`, base = { want, told: 'place-told-number', help: 'place-help-read', text: 'What number do the blocks show?' };
  if (p.kind === 'zero') {
    const lost = h * 10 + t + o, moved = t ? h * 100 + t : h * 100 + o * 10;
    return { ...base, say: 'place-alone-zero', help: 'place-help-digits', text: `${h} hundreds and ${t || o} ${t ? 'tens' : 'ones'}. What number is it?`, wrong: n => n === lost ? 'place-err-short' : n === moved ? 'place-err-spot' : 'place-err-words',
      picture: l => l.misses === 2 || l.done ? mat(p, { digits: l.done ? [h, t, o] : null }) : '', explain: [`No ${t ? 'ones' : 'tens'}, so we write 0 there.`, adding] };
  }
  if (p.kind === 'many') return { ...base, noPad: true, say: 'place-alone-many', help: 'place-help-many', wrong: () => 'place-err-extra',
    picture: l => mat(l.done ? { h, t: t + 1, o: o - 10 } : p, { digits: l.done ? [h, t + 1, o - 10] : null, ring: l.misses === 2 }), explain: [`${o} ones = 1 ten and ${o - 10} ones.`, adding] };
  return { ...base, noPad: true, say: 'place-alone', wrong: n => n === o * 100 + t * 10 + h ? 'place-err-swapped' : 'place-err-read',
    picture: l => mat(p, { digits: l.misses === 2 || l.done ? [h, t, o] : null }), explain: [adding] };
}

// ---------- Drawings ----------
const BLOCK_SIZE = { h: [10, 10], t: [1, 10], o: [1, 1] };
// The same blocks as in the practice: blue squares, green sticks and yellow cubes
function blockArt(k) {
  const { rect, path, SKY, LEAF, SUN } = PICTURES.TOOLS, [w, h] = BLOCK_SIZE[k], colours = { h: SKY, t: LEAF, o: SUN }[k], lines = n => [...Array(n - 1).keys()].map(i => (i + 1) * 10);
  return `<svg class="block-${k}" viewBox="-1.5 -1.5 ${w * 10 + 3} ${h * 10 + 3}" aria-hidden="true">${rect(0, 0, w * 10, h * 10, colours, 'stroke-width="2" rx="1.5"')}${path(lines(w).map(x => `M${x} 0V${h * 10}`).join('') + lines(h).map(y => `M0 ${y}H${w * 10}`).join('') || 'M0 0', ['none', colours[1]], 1, 'opacity=".6"')}</svg>`;
}
// The table with its three places. digits: a digit over each place. cells: the letter of the place whose blocks can be picked.
// ring: a line around the first ten ones. glow: the place in yellow. slots: digit cards under the blocks. tap: the places can be tapped
function mat(n, { digits = null, cells = '', picked = [], glow = '', ring = false, slots = null, tap = false, added = '' } = {}) {
  const block = (k, i) => cells === k ? `<button class="pick ${picked.includes(String(i)) ? 'on' : ''}" data-cell="${i}" aria-label="${k === 'o' ? 'one' : 'ten'}">${blockArt(k)}</button>` : blockArt(k);
  return `<div class="place-mat ${cells ? `wide-${cells}` : ''}" ${tap || slots ? 'data-drop="mat"' : ''}>${PLACES.map(([k, name], i) => {
    const all = [...Array(n[k]).keys()].map(j => block(k, j)), ringed = ring && k === 'o' && all.length > 10 ? `<span class="ring">${all.slice(0, 10).join('')}</span>${all.slice(10).join('')}` : all.join('');
    const inner = `<b>${name}</b>${digits ? `<strong>${digits[i]}</strong>` : ''}<span class="blocks-${k} ${n[k] > 5 ? 'many' : ''} ${added === k ? 'added' : ''}">${ringed}</span>${slots ? `<strong class="place-slot">${slots[i] ?? ''}</strong>` : ''}`;
    return tap || slots ? `<button class="place-col" data-drop="${k}" aria-label="${name}: ${slots ? slots[i] ?? 'empty' : n[k]}">${inner}</button>` : `<div class="place-col ${glow === k ? 'glow' : ''}">${inner}</div>`;
  }).join('')}</div>`;
}
const bigNumber = (digits, look = -1, gone = -1) => `<p class="place-number">${digits.map((d, i) => `<span class="${i === look ? 'glow' : ''} ${i === gone ? 'gone' : ''}">${d}</span>`).join('')}</p>`;

const PLACE = registerSteps({
  id: 'place', key: 'place', name: 'Hundreds, tens and ones', zh: '位值：百、十、一', minutes: 8, frames: 6, lines: PLACE_LINES,
  helps: ['place3', 'mt_aPBzD28_mT', 'mt_THl9GLxwoL', 'mt_8gy7uxRlF6', 'mt_VFsuftfvYM', 'mt_F_zEAJ8VIo', 'mt_9L3NQqgqRd'],
  picture: `<svg viewBox="0 0 160 110" aria-hidden="true"><path d="M8 10Q80 2 152 9Q157 55 151 101Q80 108 9 102Q3 55 8 10Z" fill="#d5e9f4"/><g stroke-width="2.5"><path d="M22 20h50v50h-50zM22 32.500h50M22 45h50M22 57.500h50M34.500 20v50M47 20v50M59.500 20v50" fill="#9bd3ee" stroke="#2a78a0"/><path d="M88 20h10v50h-10zM88 32.500h10M88 45h10M88 57.500h10" fill="#a9d67c" stroke="#4a8229"/><path d="M118 58h12v12h-12zM134 58h12v12h-12zM118 42h12v12h-12z" fill="#ffd65c" stroke="#a97708"/></g>
    <g font-family="Edu SA Beginner" font-size="24" font-weight="700" text-anchor="middle" fill="#1d2f3f"><text x="47" y="95">1</text><text x="93" y="95">1</text><text x="131" y="95">3</text></g></svg>`,
  make: makePlace, steps: placeSteps, alone: placeAlone,
  begin: p => p.kind === 'build' ? { h: 0, t: 0, o: 0 } : { h: p.h, t: p.t, o: p.o, picked: [], cards: [null, null, null], held: null },
  captions: ['10 ones', '10 ones = 1 ten', '10 tens = 1 hundred', '3 hundreds, 0 tens, 4 ones', '304', '304 is not 34.'],
  watch(frame) {
    const row = (k, n) => `<span class="swap-from from-${k}">${blockArt(k).repeat(n)}</span>`, swap = (k, to) => `<div class="swap">${row(k, 10)}<b>=</b><span class="swap-to">${blockArt(to)}</span></div>`;
    if (frame < 3) return [`<div class="swap">${row('o', 10)}</div>`, swap('o', 't'), swap('t', 'h')][frame];
    if (frame === 5) return `<div class="versus">${[[3, 0, 4], [0, 3, 4]].map(([h, t, o]) => `<div>${mat({ h, t, o })}${bigNumber(h ? [h, t, o] : [t, o])}</div>`).join('')}</div>`;
    return mat({ h: 3, t: 0, o: 4 }, { digits: frame === 4 ? [3, 0, 4] : null });
  },
  stage(l, step) {
    const p = questionOf(l), { work } = l, help = l.misses === 2;
    if (p.kind === 'build') return bigNumber([p.h, p.t, p.o], step.look ? PLACES.findIndex(x => x[0] === step.look) : -1) + mat(work, { digits: step.hand && (help || l.done) ? [p.h, p.t, p.o] : null, tap: step.hand && !l.done, glow: step.look });
    if (step.lose) return bigNumber(step.lose, -1, 1) + mat(l.done ? { h: 0, t: work.h, o: work.o } : work);
    if (step.digits) return mat(work, { slots: work.cards, digits: help ? [work.h, work.t, work.o].map(n => n || 'no blocks') : null, added: 'h' });
    if (step.hand) return mat(work, { cells: step.big, picked: work.picked });
    return mat(work, { digits: help || l.done ? [work.h, work.t, work.o] : null, added: 't' });
  },
  tell: 'Tell a grown-up why 304 is not 34.', tellSoon: 'Tell a grown-up what ten ones make.',
  parent: () => `<li><b>今天学了：</b>10 个一换 1 个十，10 个十换 1 个百；哪一位没有，就写 0 占住。</li>
    <li><b>问孩子：</b>「304 中间的 0 能不能不写？为什么？」</li>
    <li><b>听到这个意思就是懂了：</b>0 说的是没有十。不写就变成 34，3 就不是 3 个百，成了 3 个十。用中文、英文说都行。</li>`,
});
if (typeof module !== 'undefined') module.exports = { PLACE, PLACE_LINES, placeNumber };
