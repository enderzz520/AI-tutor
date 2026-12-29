// The small lesson "Paying and change": paying the right money, and counting up from the price to find the change. Money is in cents everywhere.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./lesson-common.js'), require('./lesson-steps.js'), { PICTURES: require('./pictures.js') });

// Everything the teacher says. The numbers of a question are only on the screen, never in here.
const PAY_LINES = {
  'pay-watch-0': 'This book costs three dollars sixty. We pay with ten dollars. How much money do we get back?',
  'pay-watch-1': 'The money we get back is called change. We start at the price, and count up.',
  'pay-watch-2': 'First, we go to the next whole dollar. Forty cents more makes four dollars.',
  'pay-watch-3': 'Then we count up to ten dollars. That is six dollars more.',
  'pay-watch-4': 'Forty cents and six dollars. The change is six dollars forty. Next, we will do some together.',

  'pay-step-exact': '*Pay the right money. Drag coins to the counter, or tap them.',
  'pay-err-too-much': 'That is too much money. Tap a coin to take it back.',
  'pay-err-too-little': 'That is not enough money yet. Put some more on.',
  'pay-help-exact': 'Put the dollars on first. Then put on the cents.',
  'pay-help-over': 'You have too much. Take one back, and look at the green number.',
  'pay-err-full': 'The counter is full. Take small coins back, and use bigger ones.',
  'pay-told-exact': 'Here is one way to pay the right money.',

  'pay-step-cents': 'Now we pay with a note, and we get change. *Start at the price. *Add coins to get to the next whole dollar.',
  'pay-step-next': 'Here is another one. *Start at the price. *Add coins to get to the next whole dollar.',
  'pay-err-past': 'You went past the next dollar. Tap a coin to take it back.',
  'pay-err-not-yet': 'You are not at the next dollar yet. Add another coin.',
  'pay-help-cents': 'One dollar is one hundred cents. How many more cents do you need?',
  'pay-told-cents': 'Here are the coins. Now we are at the next dollar.',

  'pay-step-dollars': '*Now add dollars. *Stop when you get to the money we paid.',
  'pay-err-over': 'That is more than we paid. Tap one to take it back.',
  'pay-err-under': 'You are not there yet. Add more dollars.',
  'pay-help-dollars': 'Count up one dollar at a time, from where you are now.',
  'pay-told-dollars': 'Here are the dollars. Now we are at the money we paid.',

  'pay-step-write': 'The money you added is the change. *Write the dollars first. *Then write the cents.',
  'pay-err-extra': 'That is one dollar too much. Count the dollars from the next dollar, not from the price.',
  'pay-err-cents': 'Check the cents. How many cents is it from the price to the next dollar?',
  'pay-err-dollars': 'The cents are right. Now check the dollars.',
  'pay-err-price': 'That is the price. How much money do we get back?',
  'pay-err-other': 'Go from the price to the next dollar. Then go up to the money we paid.',
  'pay-help-jumps': '*Look at the numbers over the jumps. *Write the dollars. Then write the cents.',
  'pay-help-change': 'Look at the two jumps. *Work out each jump. *Then put them together.',
  'pay-told-change': 'Here are the two jumps. Together, they are the change.',

  'pay-alone': 'Now try one by yourself. Find the price, and the money you pay. *How much do you get back?',
  'pay-alone-next': 'Here is another one. *Start at the price, and count up. *How much do you get back?',

  'pay-right': 'Yes, that is right.',
  'pay-end': 'All done for today. Tell a grown-up how to count up to find the change.',
  'pay-end-soon': 'Good try today. Tell a grown-up what change is.',
};

const cashText = c => c < 100 ? `${c}c` : c % 100 ? `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, '0')}` : `$${c / 100}`;
const nextDollar = price => Math.ceil(price / 100) * 100, added = list => list.reduce((a, b) => a + b, 0);

function makePay(rng = Math.random) {
  const pick = list => list[Math.floor(rng() * list.length)], cents = shuffleWith([20, 30, 40, 60, 70, 80, 90], rng), things = shuffleWith(['ball', 'kite', 'boat', 'drum', 'hat'], rng);
  const one = (dollars, paid, i) => ({ thing: things[i], price: pick(dollars) * 100 + cents[i], paid });
  return {
    together: [{ exact: true, ...one([1, 2, 3], 500, 0) }, one([2, 4, 5, 6], 1000, 1)],
    alone: [one([2, 4, 5, 6, 7], 1000, 2), one([11, 12, 13, 14, 15, 16], 2000, 3)],
  };
}

function changeMistake({ price, paid }, n) {
  const want = paid - price;
  if (n === want + 100) return 'pay-err-extra';
  if (n === price) return 'pay-err-price';
  if (n % 100 === want % 100) return 'pay-err-dollars';
  return Math.floor(n / 100) === Math.floor(want / 100) || n % 100 === price % 100 ? 'pay-err-cents' : 'pay-err-other';
}
// The fewest coins and notes for an amount
function fewest(amount, kinds) { const list = []; for (const k of [...kinds].sort((a, b) => b - a)) while (amount >= k) { list.push(k); amount -= k; } return list; }

const full = work => work.on.length >= 8;
// Puts coins on the counter until they are worth `want`
const coinStep = (kinds, want, over, under, more) => ({
  hand: true, ok: work => added(work.on) === want, wrong: work => added(work.on) > want ? over : full(work) ? 'pay-err-full' : under, solve: work => { work.on = fewest(want, kinds); }, empty: work => !work.on.length,
  tray: () => `<div class="pay-tray">${kinds.map(k => `<button data-take="${k}" aria-label="${cashText(k)}">${cashArt(k)}</button>`).join('')}</div>`,
  tap(work, { take, drop }) { if (take) this.drop(work, take); else if (drop !== 'counter') work.on = work.on.filter((_, i) => i !== Number(drop)); },
  drop(work, take) { if (!full(work)) work.on = [...work.on, Number(take)]; }, ...more,
  help: work => added(work.on) > want ? 'pay-help-over' : more.help, note: work => full(work) ? 'The counter is full.' : '',
});
function paySteps(p) {
  const { price, paid } = p, stop = nextDollar(price), want = paid - price;
  return [
    ...(p.exact ? [coinStep([10, 20, 50, 100, 200], price, 'pay-err-too-much', 'pay-err-too-little', { say: 'pay-step-exact', help: 'pay-help-exact', told: 'pay-told-exact', part: 'exact', after: work => { work.on = []; } })] : []),
    coinStep([10, 20, 50], stop - price, 'pay-err-past', 'pay-err-not-yet', { say: p.exact ? 'pay-step-cents' : 'pay-step-next', help: 'pay-help-cents', told: 'pay-told-cents', part: 'cents', after: work => { work.cents = work.on; work.on = []; } }),
    coinStep([100, 200, 500], paid - stop, 'pay-err-over', 'pay-err-under', { say: 'pay-step-dollars', help: 'pay-help-dollars', told: 'pay-told-dollars', part: 'dollars', after: work => { work.dollars = work.on; work.on = []; } }),
    { say: 'pay-step-write', want, wrong: n => changeMistake(p, n), help: 'pay-help-jumps', told: 'pay-told-change', part: 'write', sum: 'Change: ' },
  ];
}
function payAlone(p) {
  const { price, paid, thing } = p, stop = nextDollar(price), want = paid - price;
  return { want, say: paid === 1000 ? 'pay-alone' : 'pay-alone-next', wrong: n => changeMistake(p, n), help: 'pay-help-change', told: 'pay-told-change', sum: 'Change: ',
    text: `The ${thing} costs ${cashText(price)}. You pay with ${cashText(paid)}. How much change do you get?`,
    picture: l => l.misses === 2 || l.done ? jumps(p, l.done ? 2 : 0) : `<div class="pay-scene small">${toyArt(p)}${cashArt(paid)}</div>`,
    explain: [`From ${cashText(price)} to ${cashText(stop)}: ${cashText(stop - price)}.`, `From ${cashText(stop)} to ${cashText(paid)}: ${cashText(paid - stop)}.`, `Together: ${cashText(want)}.`] };
}

// ---------- Drawings ----------
const draw = ({ w, h, body }, label) => PICTURES.TOOLS.svg({ w, h, body }, label);
const cashArt = c => draw(PICTURES.TOOLS.cash(c), cashText(c)), toyArt = ({ thing, price }) => draw(PICTURES.TOOLS.toy(thing, price), `${thing}, ${cashText(price)}`);
// From the price to the next dollar, then to the money paid. known: how many of the two jumps say how long they are
const jumps = ({ price, paid }, known, middle) => { const stop = nextDollar(price), names = [price, stop, paid].map(cashText); if (middle) names[1] = middle; return `<div class="pay-line">${draw(PICTURES.TOOLS.hops(names, [stop - price, paid - stop].map((c, i) => i < known ? `+${cashText(c)}` : '?')), 'Two jumps, from the price to the money paid')}</div>`; };
// The coins on the counter. Without `tap` they stay there
const counter = (list, tap, name = 'The counter') => `<div class="pay-counter ${list.length > 8 ? 'packed' : list.length > 5 ? 'full' : ''}" ${tap ? 'data-drop="counter"' : ''}>${list.map((c, i) => tap ? `<button data-drop="${i}" aria-label="Take back ${cashText(c)}">${cashArt(c)}</button>` : cashArt(c)).join('') || `<span>${name}</span>`}</div>`;

const BOOK = { thing: 'book', price: 360, paid: 1000 };
const PAY = registerSteps({
  id: 'pay', key: 'pay', name: 'Paying and change', zh: '付钱和找零', minutes: 7, frames: 5, lines: PAY_LINES,
  helps: ['change', 'mt_AF2BeFQwfX', 'mt_pbuhUQJjtt', 'mt_iQYPw8bMfN'],
  picture: `<svg viewBox="0 0 160 110" aria-hidden="true"><path d="M8 10Q80 2 152 9Q157 55 151 101Q80 108 9 102Q3 55 8 10Z" fill="#d9ecd9"/><rect x="24" y="22" width="80" height="42" rx="4" fill="#a6cff0" stroke="#2f6d9f" stroke-width="3"/><circle cx="106" cy="72" r="19" fill="#f3cb58" stroke="#9a6d0d" stroke-width="3"/><circle cx="60" cy="80" r="16" fill="#dbe2e7" stroke="#71808b" stroke-width="3"/>
    <g font-family="system-ui, sans-serif" font-weight="700" text-anchor="middle" fill="#1d2f3f"><text x="64" y="51" font-size="23">$10</text><text x="106" y="79" font-size="19">$2</text><text x="60" y="85" font-size="14">20c</text></g></svg>`,
  make: makePay, steps: paySteps, alone: payAlone,
  begin: () => ({ on: [], cents: [], dollars: [] }),
  // Three digits, written as $_.__
  write: n => { const d = String(n).padEnd(3, '_'); return `$${d[0]}.${d.slice(1)}`; }, ready: text => text.length === 3,
  press: (typed, key) => key === 'clear' ? '' : key === 'back' ? typed.slice(0, -1) : (typed + key).slice(0, 3),
  keys: () => `<p class="do-note">Dollars first, then two digits for the cents.</p>${keypad().replaceAll('data-key', 'data-digit').replace(/(data-do="check"[^>]*?)( disabled)?>/, (_, a) => `${a}${typed.length < 3 ? ' disabled' : ''}>`)}`,
  captions: ['The price is $3.60.', 'Start at $3.60.', '$3.60 + 40c = $4', '$4 + $6 = $10', 'The change is $6.40.'],
  watch: frame => (frame ? '' : `<div class="pay-scene">${toyArt(BOOK)}${cashArt(BOOK.paid)}</div>`) + (frame ? jumps(BOOK, Math.min(frame - 1, 2), frame === 1 ? '?' : '') : '') + (frame === 4 ? counter([20, 20, 500, 100]) : ''),
  stage(l, step) {
    const p = questionOf(l), { work } = l, { price, paid } = p, on = added(work.on), tap = step.hand && !l.done;
    if (step.part === 'exact') return `<div class="pay-scene">${toyArt(p)}</div>${counter(work.on, tap)}${l.misses === 2 || l.done ? `<p class="pay-now">On the counter: <b>${cashText(on)}</b></p>` : ''}`;
    const scene = `<div class="pay-with"><p class="share-title small">Price ${cashText(price)}. We pay with ${cashText(paid)}.</p>${cashArt(paid)}</div>`;
    if (step.part === 'write') return scene + jumps(p, 2) + counter([...work.cents, ...work.dollars]);
    const from = step.part === 'cents' ? price : nextDollar(price);
    return scene + jumps(p, (step.part === 'cents' ? 0 : 1) + (l.done ? 1 : 0)) + counter(work.on, tap, 'Change') + `<p class="pay-now">Now you are at <b>${cashText(from + on)}</b></p>`;
  },
  tell: 'Tell a grown-up how to count up to find the change.', tellSoon: 'Tell a grown-up what change is.',
  parent: () => `<li><b>今天学了：</b>找零就是从价钱往上数，先到下一个整元，再到付的钱；数上去的钱就是找回的钱。</li>
    <li><b>问孩子：</b>「$3.60 的书，付 $10，为什么找回的不是 $7.40？」</li>
    <li><b>听到这个意思就是懂了：</b>40 分已经走到 $4，从 $4 到 $10 只有 $6，所以是 $6.40。用中文、英文说都行。</li>`,
});
if (typeof module !== 'undefined') module.exports = { PAY, PAY_LINES, changeMistake, cashText };
