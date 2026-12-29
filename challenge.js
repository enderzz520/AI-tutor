// Challenge questions: 24 kinds (12 more are in challenge-2.js), and each one needs an idea of its own. The numbers stay small. For the daily practice (the rules are in core.js) and challenge.html.
//
// CHALLENGE.KINDS[i] says { id, name, group, hard, topics, missing, make }. hard: 1, 2 or 3. missing: what the knowledge map has no point for, or ''.
// make(rng) gives one question:
//   text     what the child reads
//   picture  the drawing for the question, or ''
//   choices  [{ text }] or [{ pic }], and answer is the place of the right one. Every wrong choice says why: the thinking behind that mistake
//   answer   without choices: a whole number, and unit is its name. traps: [[a wrong number, why]]
//   hints    two of them: how to think, then the first step. The third hint is the whole explanation:
//   steps    how to work it out and why, one line at a time
//   explain  a drawing that shows how
//   key      what the question is made of, without the names of the people. Two questions with the same key are the same question
//   topic    the knowledge point (mt_…, see data/map.js), or null when nothing on the map fits
if (typeof module !== 'undefined') globalThis.PICTURES = require('./pictures.js');
const CHALLENGE = (() => {
  const { int, oneOf, range, sum, shuffle, some, NAMES, many, INK, PAPER, AGAIN, SKY, LEAF, SUN, CORAL, PLUM, TEAL, PINK, WOOD, pic, svg, at, beside, below, rect, circle, line, path, poly, label, badge, TICK } = PICTURES.TOOLS;
  const TRY_AGAIN = 2000;
  // Makes questions until one is good. f gives nothing when the numbers do not work out.
  const until = f => rng => { for (let i = 0; i < TRY_AGAIN; i++) { const q = f(rng); if (q) return q; } throw new Error('no question'); };

  // The right choice and up to three wrong ones, in any order. Wrong ones that look like another choice are left out; too few gives nothing.
  function choose(rng, right, wrong, { n = 4, about = '' } = {}) {
    const face = c => c.text ?? c.pic.body, all = [right];
    for (const w of wrong) if (all.length < n && !all.some(c => face(c) === face(w))) all.push(w);
    if (all.length < n) return null;
    const choices = shuffle(rng, all);
    return { answer: choices.indexOf(right), choices: choices.map(c => c.pic ? { ...c, pic: svg(c.pic, about) } : c) };
  }
  const typed = (answer, unit, traps) => ({ answer, unit, traps: traps.filter(([n], i) => n !== answer && n >= 0 && Number.isInteger(n) && traps.findIndex(t => t[0] === n) === i) });
  const DARK = [INK, INK], WHITE = [PAPER, INK], NONE = ['none', INK];
  const CROSS = (x, y, s = 1) => path(`M${x - 8 * s} ${y - 8 * s}l${16 * s} ${16 * s}M${x + 8 * s} ${y - 8 * s}l${-16 * s} ${16 * s}`, ['none', AGAIN], 4 * s, 'stroke-linecap="round"');
  const arrow = (x1, y1, x2, y2, colour = INK, w = 4) => {
    const long = Math.hypot(x2 - x1, y2 - y1), [ux, uy] = [(x2 - x1) / long, (y2 - y1) / long], [bx, by] = [x2 - ux * 13, y2 - uy * 13];
    return line(x1, y1, bx, by, colour, w) + poly([[x2, y2], [bx - uy * 8, by + ux * 8], [bx + uy * 8, by - ux * 8]], [colour, colour], 1);
  };
  const words = (text, size = 20) => pic(text.length * size * .58 + 8, size * 1.5, label((text.length * size * .58 + 8) / 2, size * .75, text, size));
  // rows of short texts. '+' at the start of a cell draws a tick, '-' a cross. on: the rows with a yellow background
  function table(rows, { on = [], head = true } = {}) {
    const size = 19, wide = rows[0].map((_, c) => Math.max(44, ...rows.map(r => String(r[c]).length * size * .57 + 22))), H = 36;
    let body = '';
    rows.forEach((r, y) => { let x = 2; r.forEach((cell, c) => {
      const mid = [x + wide[c] / 2, 2 + y * H + H / 2];
      body += rect(x, 2 + y * H, wide[c], H, [on.includes(y) ? '#fdeeb5' : head && !y ? '#edf3f5' : '#fff', INK], 'stroke-width="2"')
        + (cell === '+' ? TICK(...mid, .85) : cell === '-' ? CROSS(...mid, .8) : label(...mid, cell, size));
      x += wide[c];
    }); });
    return pic(sum(wide) + 4, rows.length * H + 4, body);
  }

  // ==================== More than one step, and thinking ====================
  const THINGS = ['shells', 'marbles', 'stickers', 'cards', 'beads', 'stamps'];

  // Start at the end and undo every step
  const backwards = until(rng => {
    const [a, b, c] = some(rng, NAMES, 3), t = oneOf(rng, THINGS), kind = int(rng, 1, 3), end = int(rng, 3, 15), k = int(rng, 2, 9);
    const half = ['give half', '÷ 2', '× 2'], less = [`give ${k}`, `− ${k}`, `+ ${k}`], more = [`find ${k}`, `+ ${k}`, `− ${k}`];
    const moves = kind === 1 ? [half, more] : kind === 2 ? [less, half] : [half, less];
    const undo = (n, m) => m[2] === '× 2' ? n * 2 : m === less ? n + k : n - k;
    const mid = undo(end, moves[1]), start = undo(mid, moves[0]);
    if (mid < 2 || start > 50) return;
    const story = kind === 1 ? `${a} gives half of them to ${b}, then finds ${k} more.` : kind === 2 ? `${a} gives ${k} to ${b}, then gives half of what is left to ${c}.` : `${a} gives half of them to ${b}, then gives ${k} to ${c}.`;
    const other = undo(undo(end, moves[0]), moves[1]);
    const chain = (list, signs, back) => { let x = 0, body = ''; list.forEach((n, i) => { body += rect(x + 2, 30, 64, 46, i === (back ? 2 : 0) ? SUN : WHITE, 'stroke-width="3" rx="10"') + label(x + 34, 53, n, 24); if (i < 2) body += arrow(x + 72, 53, x + 146, 53) + label(x + 107, 30, signs[i], 21); x += 152; }); return pic(372, 82, body); };
    return { topic: 'mt_3JgrHY221M', key: [kind, end, k].join(), text: `${a} has some ${t}. ${story} Now ${a} has ${end}. How many ${t} did ${a} have at the start?`, picture: '',
      ...typed(start, t, [[other, 'You undid the steps in the wrong order. Undo the last step first.'], [mid, 'That is how many there were after the first step. Undo one more step.'],
        [kind === 1 ? (end + k) * 2 : mid + (kind === 2 ? -k : 0), kind === 1 ? 'Going back, every step turns around. Finding more becomes taking away.' : 'Going back, every step turns around. Giving away becomes adding.'], [end * 2, 'You only undid the half.'], [Math.floor(mid / 2), 'To undo a half, double the number.']]),
      hints: ['You know the end, not the start. Go back from the end, one step at a time.', `Now there are ${end}. The last step was “${moves[1][0]}”. What was there just before that?`],
      steps: ['We know the end, so we start there and undo each step.', `Undo the last step: ${end} ${moves[1][2]} = ${mid}.`, `Undo the first step: ${mid} ${moves[0][2]} = ${start}.${moves[0] === half ? ' The other half was just as big, so we double.' : ''}`, `Check from the start: ${start} ${moves[0][1]} = ${mid}, and ${mid} ${moves[1][1]} = ${end}.`],
      explain: svg(below([words('The story'), chain([start, mid, end], [moves[0][1], moves[1][1]], false), words('Going back'), chain([end, mid, start], [moves[1][2], moves[0][2]], true)], 4), 'The story as a chain, and the same chain going back') };
  });

  // Find every way, in order
  const COINS = { 5: '5c', 10: '10c', 20: '20c', 50: '50c', 100: '$1', 200: '$2' };
  const money = c => c < 100 ? `${c}c` : `$${c % 100 ? (c / 100).toFixed(2) : c / 100}`;
  function ways(total, set) { // set from big to small
    const [first, ...rest] = set;
    return rest.length ? range(Math.floor(total / first) + 1).reverse().flatMap(n => ways(total - n * first, rest).map(w => [n, ...w])) : total % first ? [] : [[total / first]];
  }
  const coin = (x, y, c) => circle(x, y, 27, c >= 100 ? SUN : ['#d9e0e4', '#5f6f7a'], 'stroke-width="3"') + label(x, y, COINS[c], 20);
  const allWays = until(rng => {
    const set = oneOf(rng, [[10, 5], [20, 10], [20, 5], [20, 10, 5], [50, 10], [50, 20, 10], [200, 100], [20, 10, 5], [50, 20, 10]]), total = int(rng, 3, 24) * set.at(-1), list = ways(total, set), n = list.length, who = oneOf(rng, NAMES);
    if (n < 3 || n > 7 || total < set[0] || total > 1200) return;
    const mixed = list.filter(w => w.filter(Boolean).length === set.length).length, names = set.map(c => COINS[c]), said = names.slice(0, -1).join(', ') + ' and ' + names.at(-1);
    return { topic: 'mt_pbuhUQJjtt', key: [total, set].join(), text: `${who} has lots of ${said} coins. How many different ways can ${who} make exactly ${money(total)}? The order of the coins does not matter.`,
      picture: svg(pic(set.length * 72, 64, set.map((c, i) => coin(36 + i * 72, 32, c)).join('')), 'The coins'),
      ...typed(n, 'ways', [[mixed, 'You only counted the ways that use every kind of coin. One kind on its own is a way too.'], [n - 1, 'You are one short. Write the ways in order, so that none gets lost.'], [n + 1, 'You have one too many. Look for the same way written twice.'], [set.length, 'That is how many kinds of coins there are, not how many ways.']]),
      hints: ['Make a list, and go in order. Then you do not miss a way or count one twice.', `Start with as many ${names[0]} coins as you can: ${list[0][0]}. What else do you need to make ${money(total)}? Then use one ${names[0]} coin less.`],
      steps: ['A list in order shows when we have found every way.', `Start with the most ${names[0]} coins, ${list[0][0]}. Then use one less each time, down to none.`, ...(set.length > 2 ? [`For each number of ${names[0]} coins, do the same with the ${names[1]} coins.`] : []), `The list has ${n} rows, so there are ${n} ways.`],
      explain: svg(table([names, ...list]), 'Every way in a table: how many of each coin') };
  });

  // Two things have to be true at the same time
  const bothTrue = until(rng => {
    const [p, r] = some(rng, [3, 4, 5, 6, 10], 2), [i, j] = [int(rng, 0, 1) * int(rng, 0, p - 1), int(rng, 1, r - 1)], lo = int(rng, 1, 5) * 5 + 5, hi = lo + oneOf(rng, [10, 15, 20]);
    const inside = range(hi - lo - 1, k => lo + 1 + k), one = inside.filter(n => n % p === i), fits = one.filter(n => n % r === j), two = inside.filter(n => n % r === j);
    if (fits.length !== 1 || one.length < 3 || one.length > 7 || two.length < 2) return;
    const [n] = fits, who = oneOf(rng, NAMES), t = oneOf(rng, THINGS), left = k => k ? `${k} ${k === 1 ? 'is' : 'are'} left over` : 'none are left over';
    return { topic: 'mt_iNdrM2-oJf', key: [p, i, r, j, lo, hi].join(), text: `${who} has more than ${lo} ${t}, but fewer than ${hi}. When ${who} puts them in rows of ${p}, ${left(i)}. When ${who} puts them in rows of ${r}, ${left(j)}. How many ${t} does ${who} have?`, picture: '',
      ...typed(n, t, [...one.filter(x => x !== n).map(x => [x, `${x} works for rows of ${p}. Now try rows of ${r}: ${x % r ? `${x % r} left over` : 'none left over'}.`]), ...two.filter(x => x !== n).map(x => [x, `${x} works for rows of ${r}. Now try rows of ${p}: ${x % p ? `${x % p} left over` : 'none left over'}.`])]),
      hints: ['Both clues must be true. Use one clue to make a short list. Then test the list with the other clue.', `Which numbers between ${lo} and ${hi} make rows of ${p} with ${i ? `${i}` : 'none'} left over? One of them is ${one.find(x => x !== n)}.`],
      steps: ['One clue alone leaves too many numbers. The second clue picks one of them.', `Rows of ${p}, ${left(i)}: ${one.join(', ')}.`, `Put each of these in rows of ${r}. Only ${n} has ${j} left over.`],
      explain: svg(table([['Number', `Rows of ${p}`, `Rows of ${r}`], ...one.map(x => [x, `${i} left over`, `${x % r} left over`])], { on: [one.indexOf(n) + 1] }), 'The short list, tested with the second clue') };
  });

  // One number in the story does nothing
  const spare = until(rng => {
    const [who] = some(rng, NAMES, 1), kind = int(rng, 1, 5), u = int(rng, 6, 12);
    let a, b, c, story, unit, n, sums, facts, no;
    if (kind === 1) { [a, b, c] = [int(rng, 2, 5), int(rng, 2, 5), int(rng, 3, 5)]; n = (a + b) * c; unit = 'biscuits'; no = [`${u} months old`, 'Pickles’ age'];
      story = `Pickles the dog is ${u} months old. Pickles eats ${a} biscuits every morning and ${b} every night. How many biscuits does Pickles eat in ${c} days?`;
      sums = [`One day: ${a} + ${b} = ${a + b} biscuits.`, `${c} days: ${c} × ${a + b} = ${n}.`]; facts = [`${a} every morning`, `${b} every night`, `${c} days`]; }
    if (kind === 2) { [a, b, c] = [int(rng, 3, 5), int(rng, 4, 6), int(rng, 2, 9)]; n = a * b - c; unit = 'muffins'; no = [`$${u} for the tray`, 'the price'];
      story = `A tray of muffins costs $${u}. It has ${a} rows with ${b} muffins in each row. ${who}’s family eats ${c} muffins. How many muffins are left?`;
      sums = [`On the tray: ${a} × ${b} = ${a * b} muffins.`, `Take away the ones they eat: ${a * b} − ${c} = ${n}.`]; facts = [`${a} rows`, `${b} in each row`, `${c} eaten`]; }
    if (kind === 3) { [c, n] = [int(rng, 2, 5), int(rng, 3, 7)]; a = int(rng, 4, c * n - 4); b = c * n - a; if (b < 4) return; unit = 'buttons'; no = [`${u} cm tall`, 'the height of the jar'];
      story = `A jar is ${u} centimetres tall. It has ${a} red buttons and ${b} blue buttons in it. ${c} friends share all the buttons equally. How many buttons does each friend get?`;
      sums = [`Altogether: ${a} + ${b} = ${a + b} buttons.`, `Share them: ${a + b} ÷ ${c} = ${n}.`]; facts = [`${a} red`, `${b} blue`, `${c} friends`]; }
    if (kind === 4) { [a, b] = [int(rng, 2, 5), int(rng, 5, 9)]; c = 50; n = c - a * b; unit = '$'; no = [`${u * 10} minutes long`, 'how long the film is'];
      story = `A film is ${u * 10} minutes long. One ticket costs $${b}. ${who} buys ${a} tickets and pays with a $50 note. How much change does ${who} get?`;
      sums = [`The tickets: ${a} × ${b} = ${a * b} dollars.`, `The change: 50 − ${a * b} = ${n} dollars.`]; facts = [`${a} tickets`, `$${b} each`, '$50 note']; }
    if (kind === 5) { [a, b, c] = [int(rng, 12, 25), int(rng, 3, 9), int(rng, 3, 9)]; if (b === c) return; n = a - b + c; unit = 'people'; no = [`bus number ${u * 10 + 1}`, 'the number of the bus'];
      story = `There are ${a} people on bus number ${u * 10 + 1}. At the first stop, ${b} people get off and ${c} get on. How many people are on the bus now?`;
      sums = [`Some get off: ${a} − ${b} = ${a - b}.`, `Some get on: ${a - b} + ${c} = ${n}.`]; facts = [`${a} people`, `${b} get off`, `${c} get on`]; }
    const x = kind === 4 ? u * 10 : kind === 5 ? u * 10 + 1 : u, half = { 1: a + b, 2: a * b, 3: a + b, 4: a * b, 5: a - b }[kind];
    return { topic: kind === 5 ? 'mt_yTWxkzzoOZ' : 'mt_anAe11HAEH', key: [kind, a, b, c].join(), text: story, picture: '',
      ...typed(n, unit, [[half, 'That is only the first step. Read the question again.'], [n + x, `You added ${no[1]}. The question does not need it.`], [Math.abs(n - x), `You took away ${no[1]}. The question does not need it.`], ...(kind === 1 ? [[a + b * c, 'Both the morning and the night happen every day.'], [a * c + b, 'Both the morning and the night happen every day.']] : []), ...(kind === 5 ? [[a + b - c, 'Getting off makes the number smaller. Getting on makes it bigger.'], [a + b + c, 'People who get off are not on the bus any more.']] : [])]),
      hints: ['One number in this story does not help. Read the question first. Then look for the numbers you need.', `You do not need ${no[1]}. ${{ 1: 'How many biscuits is that in one day?', 2: 'How many muffins were on the tray?', 3: 'How many buttons are in the jar?', 4: 'How much do all the tickets cost?', 5: 'How many people are left after some get off?' }[kind]}`],
      steps: [`We leave out ${no[1]}, because it changes nothing in the answer.`, ...sums],
      explain: svg(table([['In the story', 'Do we need it?'], [no[0], '-'], ...facts.map(f => [f, '+'])]), 'What we need and what we do not need') };
  });

  // Is there enough to know?
  const RANK = [['is taller than', 'is shorter than', 'tallest', 'shortest', 'tall'], ['is older than', 'is younger than', 'oldest', 'youngest', 'old'], ['runs faster than', 'runs slower than', 'fastest', 'slowest', 'fast'], ['lives on a higher floor than', 'lives on a lower floor than', 'on the highest floor', 'on the lowest floor', 'high']];
  const enough = until(rng => {
    const [up, down, most, least, word] = oneOf(rng, RANK), [A, B, C] = some(rng, NAMES, 3), shape = oneOf(rng, ['line', 'top', 'top', 'low', 'low']), high = rng() < .5;
    const pairs = shuffle(rng, { line: [[A, B], [B, C]], top: [[A, B], [A, C]], low: [[A, C], [B, C]] }[shape]), flips = [rng() < .4, rng() < .4];
    const tell = ([x, y], flip) => flip ? `${y} ${down} ${x}` : `${x} ${up} ${y}`, clues = pairs.map((p, i) => tell(p, flips[i]));
    const orders = [[A, B, C], [A, C, B], [B, A, C], [B, C, A], [C, A, B], [C, B, A]].filter(o => pairs.every(([x, y]) => o.indexOf(x) < o.indexOf(y))); // from most to least
    const ends = [...new Set(orders.map(o => high ? o[0] : o[2]))], known = ends.length === 1, ask = high ? most : least, CANNOT = 'We can’t tell.';
    if (known && rng() < .35) return; // about half of them cannot be known
    const verb = word === 'fast' ? 'runs the' : word === 'high' ? 'lives' : 'is the', right = known ? ends[0] : CANNOT;
    const why = x => { const c = pairs.findIndex(([p, q]) => (high ? q : p) === x); return c >= 0 ? `Look at this clue again: ${clues[c]}.` : `${x} could be the one. But ${ends.find(e => e !== x)} could be the one too.`; };
    const bars = (o, title) => pic(190, 150, o.map((x, i) => rect(14 + i * 58, 24 + i * 28, 44, 92 - i * 28, [SKY, SUN, PLUM][[A, B, C].indexOf(x)], 'stroke-width="3" rx="4"') + label(36 + i * 58, 134, x, 17)).join('') + line(4, 116, 186, 116) + label(95, 10, title, 17));
    const list = shuffle(rng, [A, B, C]).map(x => x === right ? { text: x } : { text: x, why: why(x) });
    const choices = [...list, known ? { text: CANNOT, why: `The clues are enough here. ${pairs.length > 1 && shape === 'line' ? 'Put the two clues together.' : `Look at who is in both clues.`}` } : { text: CANNOT }];
    return { topic: word === 'tall' ? 'mt_skYly2Qm01' : null, key: [word, shape, high, ...flips, pairs[0].includes(A) && pairs[0].includes(B)].join(), text: `${clues[0]}. ${clues[1]}. Who ${verb} ${ask}?`, picture: '', choices, answer: choices.findIndex(c => c.text === right),
      hints: ['Draw the three people in a line, from most to least. Is there more than one way to draw it?', `Start with the first clue: ${clues[0]}. Draw those two. Where can the third person go?`],
      steps: known ? [`We draw every line-up that fits both clues. In ${orders.length === 1 ? 'the only one' : 'each of them'}, ${right} ${verb} ${ask}.`, 'So the clues are enough to know.']
        : [`Two different line-ups fit both clues.`, `In one, ${ends[0]} ${verb} ${ask}. In the other, it is ${ends[1]}.`, 'No clue tells us which one is real, so we can’t tell.'],
      explain: svg(beside(orders.map((o, i) => bars(o, orders.length === 1 ? 'The only way' : `Way ${i + 1}`)), 30), 'Every line-up that fits the clues') };
  });

  // Cross out in a table what cannot be
  const SETS = [['pet', 'has', ['cat', 'dog', 'fish', 'bird', 'rabbit']], ['fruit', 'has', ['apple', 'pear', 'mango', 'peach', 'lemon']], ['hat', 'wears', ['red hat', 'blue hat', 'green hat', 'black hat', 'white hat']], ['instrument', 'plays', ['drums', 'flute', 'piano', 'violin', 'guitar']]];
  const crossOut = until(rng => {
    const [noun, verb, all] = oneOf(rng, SETS), people = some(rng, NAMES, 3), [x, y, z] = some(rng, all, 3), who = shuffle(rng, people), [P, Q, R] = who; // P has z, Q has y, R has x
    const has = { [P]: z, [Q]: y, [R]: x }, not = { has: 'does not have', wears: 'does not wear', plays: 'does not play' }[verb], base = { has: 'have', wears: 'wear', plays: 'play' }[verb];
    const clues = shuffle(rng, [[P, x], [P, y], [Q, x]]), things = shuffle(rng, [x, y, z]), asked = oneOf(rng, [Q, R]); // P is too easy: the two clues about P are enough
    const said = clues.map(([p, t]) => `${p} ${not} the ${t}.`);
    const grid = cell => table([['', ...things], ...people.map(p => [p, ...things.map(t => cell(p, t))])]);
    const why = t => { const c = clues.findIndex(([p, u]) => p === asked && u === t); return c >= 0 ? `Clue ${c + 1} says that ${asked} ${not} the ${t}.` : `Only ${Object.keys(has).find(p => has[p] === t)} can have the ${t}. Everyone else is crossed out.`; };
    const list = things.map(t => t === has[asked] ? { text: `the ${t}` } : { text: `the ${t}`, why: why(t).replace(/can have/, `can ${base}`) });
    return { topic: null, key: [noun, [x, y, z].sort(), things.indexOf(x), things.indexOf(y), who.indexOf(asked), clues.map(([p, t]) => who.indexOf(p) + t)].join(), text: `Three friends each ${base} one ${noun}. The ${noun}s are all different. ${said.join(' ')} Which ${noun} does ${asked} ${base}?`,
      picture: svg(grid(() => ''), 'An empty table with the friends and the things'), choices: list, answer: things.indexOf(has[asked]),
      hints: ['Use the table. Put a cross where a clue says no. Look for a row or a column with only one empty box.', `Put in the three crosses first. ${P} has two crosses. So what is left for ${P}?`],
      steps: ['A cross rules something out. When only one box is left, that must be it.', `${P} cannot ${base} the ${x} or the ${y}, so ${P} ${verb} the ${z}.`, `Now the ${z} is taken. ${Q} cannot ${base} the ${x}, so ${Q} ${verb} the ${y}.`, `Only the ${x} is left for ${R}.`],
      explain: svg(grid((p, t) => has[p] === t ? '+' : '-'), 'The table with every box filled in') };
  });

  // Packs or single ones: which mix costs least?
  const BUY = [['muffin', 'Pack'], ['pencil', 'Box'], ['bread roll', 'Bag'], ['balloon', 'Pack'], ['lemon', 'Bag'], ['sticker', 'Pack']];
  const priceTag = (top, price, colours) => pic(170, 88, path('M20 4H162Q166 4 166 8V80Q166 84 162 84H20L4 44Z', colours) + circle(22, 44, 5, WHITE, 'stroke-width="2"') + label(96, 26, top, 19) + label(96, 58, price, 28));
  const cheapest = until(rng => {
    const [item, pack] = oneOf(rng, BUY), size = int(rng, 3, 6), one = int(rng, 2, 4), price = size * one + (rng() < .2 ? int(rng, 1, 2) : -int(rng, 1, 5)), n = int(rng, size + 1, size * 3 + 2), who = oneOf(rng, NAMES);
    const cost = k => k * price + Math.max(0, n - k * size) * one, options = range(Math.floor(n / size) + 1, k => ({ k, more: n - k * size, cost: cost(k) })), best = Math.min(...options.map(o => o.cost)), full = Math.ceil(n / size);
    if (price < 3 || n % size === 0 || full * price <= best || best > 60) return;
    const win = options.find(o => o.cost === best), good = price < size * one, packs = k => many(k, pack.toLowerCase()).replace(/boxs/, 'boxes');
    return { topic: 'mt_iQYPw8bMfN', key: [size, one, price, n].join(), text: `${who} needs exactly ${n} ${item}s. What is the lowest price ${who} can pay?`, picture: svg(beside([priceTag(`1 ${item}`, `$${one}`, SKY), priceTag(`${pack} of ${size}`, `$${price}`, SUN)]), 'Two price tags'),
      ...typed(best, '$', [[n * one, `That is the price for ${n} single ones. A ${pack.toLowerCase()} is cheaper than ${size} single ones.`], [options.at(-1).cost, `Look at the ${pack.toLowerCase()} again. ${size} single ones cost only $${size * one}.`], [full * price, `That buys ${full * size}, which is too many. Single ones can fill the last places.`], ...options.filter(o => o.cost !== best).map(o => [o.cost, 'That way works, but another way costs less.']), [Math.floor(n / size) * price, `That buys only ${Math.floor(n / size) * size}. There are still some to buy.`]]),
      hints: [`You can mix. First find out if a ${pack.toLowerCase()} is a good buy.`, `${size} single ones cost ${size} × ${one} = ${size * one} dollars. The ${pack.toLowerCase()} of ${size} costs $${price}. Which is better?`],
      steps: [`Compare the same number: ${size} single ones cost $${size * one}, and the ${pack.toLowerCase()} costs $${price}.`, good ? `The ${pack.toLowerCase()} is better, so buy as many as fit into ${n}: ${packs(win.k)}.` : `Here the ${pack.toLowerCase()} costs more, so buy only single ones.`,
        good ? `${win.more} more: ${packs(win.k)} and ${win.more} single, ${win.k * price} + ${win.more * one} = ${best} dollars.` : `${n} × ${one} = ${best} dollars.`],
      explain: svg(table([[`${pack === 'Box' ? 'Boxes' : pack + 's'}`, 'Single', 'Price'], ...options.map(o => [o.k, o.more, `$${o.cost}`])], { on: [options.indexOf(win) + 1] }), 'Every way to buy, with its price') };
  });

  // Whole groups first, then the ones left over
  const five = (r, k = .45) => range(10, i => { const a = Math.PI * (i / 5 - .5), q = i % 2 ? r * k : r; return [q * Math.cos(a), q * Math.sin(a)]; });
  const sided = (n, r, turn = 0) => range(n, i => { const a = 2 * Math.PI * i / n - Math.PI / 2 + turn; return [r * Math.cos(a), r * Math.sin(a)]; });
  const SHAPES = { // about 40 wide, centred on 0, 0
    circle: c => circle(0, 0, 19, c, 'stroke-width="3"'), square: c => rect(-17, -17, 34, 34, c, 'stroke-width="3"'), triangle: c => poly([[0, -20], [21, 16], [-21, 16]], c), star: c => poly(five(23), c), diamond: c => poly([[0, -23], [16, 0], [0, 23], [-16, 0]], c),
    heart: c => path('M0 19C-30 -2 -18 -24 0 -10C18 -24 30 -2 0 19Z', c), cross: c => poly([[-7, -20], [7, -20], [7, -7], [20, -7], [20, 7], [7, 7], [7, 20], [-7, 20], [-7, 7], [-20, 7], [-20, -7], [-7, -7]], c),
  };
  const HUE = { circle: SKY, square: SUN, triangle: LEAF, star: CORAL, diamond: PLUM, heart: PINK, cross: TEAL };
  const place = n => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
  const cycle = until(rng => {
    const kinds = some(rng, Object.keys(SHAPES), int(rng, 3, 4)), unit = shuffle(rng, kinds.length === 3 ? [...kinds, ...some(rng, kinds, int(rng, 0, 2))] : kinds), L = unit.length, n = int(rng, 3 * L + 1, 40), at0 = (n - 1) % L, right = unit[at0];
    if (range(L - 1, i => i + 1).some(k => L % k === 0 && unit.every((s, i) => s === unit[i % k])) || unit.some((s, i) => s === unit[(i + 1) % L])) return;
    const full = Math.floor((n - 1) / L), left = n - full * L, tile = s => pic(60, 60, at(30, 30, SHAPES[s](HUE[s]))), row = (list, more) => pic(list.length * 50 + (more ? 44 : 0), 54, list.map((s, i) => at(25 + i * 50, 27, SHAPES[s](HUE[s]))).join('') + (more ? label(list.length * 50 + 20, 24, '…', 30) : ''));
    const c = choose(rng, { pic: tile(right) }, kinds.filter(s => s !== right).map(s => ({ pic: tile(s), why: s === unit[0] && left === L ? `That one starts a group. But ${L} × ${full + 1} = ${n}, so the ${place(n)} ends a group.` : s === unit[0] ? 'That one starts a new group. Count how many are left over after the whole groups.' : s === unit[L - 1] && left !== L ? `That one ends a group. But ${n} is not a number of whole groups.` : `That is not number ${left} in the group.` })), { n: kinds.length, about: 'A shape' });
    return { topic: 'mt_ZjIFGc6zPW', key: [unit, n].join(), text: `The pattern keeps going in the same way. Which shape is the ${place(n)}?`, picture: svg(row([...unit, ...unit, ...unit.slice(0, 1)], true), 'A row of shapes that repeats'), strip: true, ...c,
      hints: ['You do not need to draw them all. Find the group that repeats.', `The group has ${L} shapes. How many whole groups fit before the ${place(n)}?`],
      steps: [`${L} shapes repeat, so every group of ${L} looks the same. We can jump over whole groups.`, ...(left === L ? [`${full + 1} groups make ${full + 1} × ${L} = ${n}.`, `So the ${place(n)} is the very last one of group ${full + 1}. It is number ${L} in the group.`] : [`${full} groups make ${full} × ${L} = ${full * L}.`, `The ${place(n)} is ${left} more, so it is number ${left} in the group.`])],
      explain: svg(below([words(`${full} whole groups: 1 to ${full * L}`), pic(L * 50 + 8, 92, rect(2 + at0 * 50 + 2, 3, 46, 84, ['#fdeeb5', AGAIN], 'stroke-width="3" rx="8"') + unit.map((s, i) => at(29 + i * 50, 30, SHAPES[s](HUE[s])) + label(29 + i * 50, 70, full * L + i + 1, 19)).join(''))], 8), 'The next group, with its numbers') };
  });

  // Some are counted twice
  const LIKES = [['children are at a party', 'eat cake', 'eat fruit', 'eats cake, fruit or both'], ['children are at the beach', 'swim', 'dig in the sand', 'swims, digs or does both'], ['children are in the art room', 'paint', 'draw', 'paints, draws or does both'], ['children are in the park', 'play on the swings', 'play on the slide', 'plays on the swings, the slide or both']];
  const twice = until(rng => {
    const [where, one, two, all] = oneOf(rng, LIKES), both = int(rng, 2, 6), a = both + int(rng, 2, 8), b = both + int(rng, 2, 8), n = a + b - both;
    if (n > 18 || a === b) return;
    const W = 36, row = pic(n * W + 8, 128, rect(4, 20, a * W, 40, ['#d7eef9', SKY[1]], 'stroke-width="3" rx="10"') + rect(4 + (n - b) * W, 68, b * W, 40, ['#fdeeb5', SUN[1]], 'stroke-width="3" rx="10"')
      + range(n, i => (i < a ? circle(4 + i * W + W / 2, 40, 11, SKY, 'stroke-width="2.5"') : '') + (i >= n - b ? circle(4 + i * W + W / 2, 88, 11, SUN, 'stroke-width="2.5"') : '')).join('')
      + rect(4 + (a - both) * W, 6, both * W, 116, ['none', AGAIN], 'stroke-width="4" rx="8" stroke-dasharray="8 6"'));
    return { topic: 'mt_yTWxkzzoOZ', key: [n, a, b].join(), text: `${n} ${where}. ${a} of them ${one} and ${b} of them ${two}. Every child ${all}. How many children do both?`, picture: '',
      ...typed(both, 'children', [[a + b, 'You added them. The children who do both are counted twice in that number.'], [Math.abs(a - b), 'That is how many more do one than the other.'], [n - a, `That is how many only ${two}.`], [n - b, `That is how many only ${one}.`]]),
      hints: [`Add ${a} and ${b}. Is that more than all the children? Why?`, `${a} + ${b} = ${a + b}, but there are only ${n} children. Who was counted two times?`],
      steps: [`${a} + ${b} = ${a + b}. That is more than ${n}, so some children were counted twice.`, 'A child who does both is in each group, so that child is counted one time too many.', `The extra ones are the children who do both: ${a + b} − ${n} = ${both}.`],
      explain: svg(below([words(`${a} ${one}`, 18), row, words(`${b} ${two}`, 18)], 2), 'One column for each child. The box shows who does both') };
  });

  // Gaps and things are not the same number
  const gaps = until(rng => {
    const who = oneOf(rng, NAMES), kind = int(rng, 1, 3), n = int(rng, 3, 8), k = int(rng, 2, 6);
    if (kind === 1) return { topic: 'mt_anAe11HAEH', key: [1, n, k].join(), text: `${who} saws a long log into ${n} pieces. Each cut takes ${k} minutes. How many minutes does it take altogether?`, picture: '',
      ...typed((n - 1) * k, 'minutes', [[n * k, `You counted ${n} cuts. The last cut makes two pieces, so there is one cut less than pieces.`], [n + k, 'Each cut takes the same time, so multiply.'], [(n + 1) * k, 'There are not more cuts than pieces. Draw the log and look.'], [n - 1, 'That is how many cuts there are. Now find the minutes.']]),
      hints: ['Draw the log. Are there as many cuts as pieces? Try 2 pieces first, then 3.', `2 pieces need 1 cut, and 3 pieces need 2 cuts. How many cuts make ${n} pieces?`],
      steps: ['The first cut makes 2 pieces. After that, every cut makes one more piece.', `So the cuts are one less than the pieces: ${n} − 1 = ${n - 1} cuts.`, `${n - 1} × ${k} = ${(n - 1) * k} minutes.`],
      explain: svg(pic(n * 56 + 16, 100, range(n, i => rect(8 + i * 56, 34, 56, 42, WOOD, 'stroke-width="3"') + label(36 + i * 56, 55, i + 1, 20)).join('') + range(n - 1, i => line(64 + i * 56, 24, 64 + i * 56, 86, AGAIN, 5) + label(64 + i * 56, 12, i + 1, 18, `fill="${AGAIN}"`)).join('')), 'The log with its pieces and its cuts') };
    if (kind === 2) return { topic: 'mt_anAe11HAEH', key: [2, n, k].join(), text: `A straight path is ${n * k} metres long. There is a flag every ${k} metres, and one at each end. How many flags are there?`, picture: '',
      ...typed(n + 1, 'flags', [[n, 'That is how many gaps there are. Every gap has a flag after it, and there is one more at the start.'], [n - 1, 'You left out the flags at the two ends.'], [n + 2, 'One end is already counted with the last gap.'], [n * k, 'That is how long the path is.']]),
      hints: [`Draw a short path first: ${k * 2} metres. How many flags does it have?`, `How many gaps of ${k} metres fit into ${n * k} metres? Then think about the flags at the ends.`],
      steps: [`The gaps: ${n * k} ÷ ${k} = ${n}.`, 'Every gap has a flag at its end. The very first flag has no gap before it.', `So there is one flag more than gaps: ${n} + 1 = ${n + 1}.`],
      explain: svg(pic(n * 56 + 50, 104, line(20, 76, 20 + n * 56, 76, WOOD[1], 6) + range(n + 1, i => line(20 + i * 56, 76, 20 + i * 56, 26, INK, 4) + poly([[21 + i * 56, 26], [44 + i * 56, 35], [21 + i * 56, 44]], CORAL, 2) + label(20 + i * 56, 12, i + 1, 17)).join('') + range(n, i => label(48 + i * 56, 94, `${k} m`, 16)).join('')), 'The path with its flags and its gaps') };
    return { topic: 'mt_anAe11HAEH', key: [3, n, k].join(), text: `A lift takes ${k} seconds to go up one floor. ${who} rides from floor 1 to floor ${n + 1} without stopping. How many seconds does it take?`, picture: '',
      ...typed(n * k, 'seconds', [[(n + 1) * k, `The lift starts on floor 1, so it does not go up ${n + 1} floors.`], [n + 1 + k, 'Every floor takes the same time, so multiply.'], [n, 'That is how many floors the lift goes up. Now find the seconds.'], [(n - 1) * k, 'Count again how many times the lift goes up one floor.']]),
      hints: ['Draw the floors. Count the moves between them, not the floors.', `From floor 1 to floor 2 is one move. From floor 1 to floor 3 is two moves. How many moves is it to floor ${n + 1}?`],
      steps: ['Floor 1 is where the ride starts. It takes no time to get there.', `So there is one move less than floors: ${n + 1} − 1 = ${n} moves.`, `${n} × ${k} = ${n * k} seconds.`],
      explain: svg(pic((n + 1) * 62 + 8, 128, range(n + 1, i => rect(4 + i * 62, 112 - 24 - i * 9, 54, 24 + i * 9, SKY, 'stroke-width="3"') + label(31 + i * 62, 98, i + 1, 19)).join('') + range(n, i => arrow(35 + i * 62, 76 - i * 9, 82 + i * 62, 68 - i * 9, AGAIN, 3)).join('')), 'The floors as steps, with an arrow for each move') };
  });

  // ==================== Shapes and space ====================
  // ---------- Stacks of cubes. h[y][x] is how many cubes stand there; x goes right and y comes to the front ----------
  // Heights never grow towards the front, so the top of every pile can be seen and nothing hides behind.
  const E = 30, IX = E * .87, IY = E * .5;
  function stackOf(rng, wide, deep, high) {
    const h = range(deep, () => Array(wide).fill(0));
    for (let y = 0; y < deep; y++) for (let x = 0; x < wide; x++) h[y][x] = int(rng, 0, Math.min(high, y ? h[y - 1][x] : high, x ? h[y][x - 1] : high));
    return h;
  }
  function cubes(h, { yellow = '', numbers = false } = {}) { // yellow: the side to look at, front (with an arrow) or above
    const deep = h.length, wide = h[0].length, high = Math.max(...h.flat()), X0 = deep * IX + 6, Y0 = high * E + 6, p = (x, y, z) => [X0 + (x - y) * IX, Y0 + (x + y) * IY - z * E];
    let body = '';
    for (let y = 0; y < deep; y++) for (let x = 0; x < wide; x++) for (let z = 0; z < h[y][x]; z++) {
      body += poly([p(x, y + 1, z), p(x + 1, y + 1, z), p(x + 1, y + 1, z + 1), p(x, y + 1, z + 1)], [yellow === 'front' ? SUN[0] : '#6fb6da', INK], 2.5, 'stroke-linejoin="round"') + poly([p(x + 1, y, z), p(x + 1, y + 1, z), p(x + 1, y + 1, z + 1), p(x + 1, y, z + 1)], ['#3f86ab', INK], 2.5, 'stroke-linejoin="round"')
        + poly([p(x, y, z + 1), p(x + 1, y, z + 1), p(x + 1, y + 1, z + 1), p(x, y + 1, z + 1)], [yellow === 'above' ? SUN[0] : '#d7eef9', INK], 2.5, `stroke-linejoin="round" class="top" data-at="${x},${y},${z}"`);
      if (numbers && z === h[y][x] - 1) body += label(...p(x + .5, y + .5, z + 1), z + 1, 17);
    }
    const w = (deep + wide) * IX + 12, tall = Y0 + (deep + wide) * IY + 8;
    if (yellow !== 'front') return pic(w, tall, body);
    const [ax, ay] = p(wide / 2, deep + .25, 0), tip = [ax + 10, ay + 2], tail = [ax - 28, ay + 24], left = Math.max(0, 40 - tail[0]);
    return pic(w + left, Math.max(tall, tail[1] + 26), at(left, 0, body + arrow(...tail, ...tip, AGAIN, 6) + label(tail[0] - 4, tail[1] + 14, 'front', 18, `fill="${AGAIN}"`)));
  }
  const CUBES = 'A stack of cubes';
  // A flat drawing of squares. cells: [[x, y]]
  const S = 30;
  const box = cells => { const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs) + 1, h: Math.max(...ys) - Math.min(...ys) + 1 }; };
  const norm = cells => { const b = box(cells); return cells.map(([x, y, ...rest]) => [x - b.x, y - b.y, ...rest]).sort((p, q) => p[1] - q[1] || p[0] - q[0]); };
  const turned = (cells, times = 1) => { let c = cells; for (let i = 0; i < times; i++) c = c.map(([x, y, ...r]) => [-y, x, ...r]); return norm(c); }; // clockwise on the page
  const flipped = cells => norm(cells.map(([x, y, ...r]) => [-x, y, ...r]));
  const name = cells => norm(cells).join(' ');
  const spins = cells => range(4, i => name(turned(cells, i)));
  const sameTile = (a, b) => spins(a).includes(name(b)), sameSize = (a, b) => sameTile(a, b) || sameTile(flipped(a), b);
  const oneSided = cells => !sameTile(cells, flipped(cells)); // flipping it over makes a different tile
  const inside = (cells, x, y) => cells.some(c => c[0] === x && c[1] === y);
  const NEXT = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const edges = cells => cells.flatMap(([x, y]) => [[1, 0, x + 1, y, x + 1, y + 1], [0, 1, x + 1, y + 1, x, y + 1], [-1, 0, x, y + 1, x, y], [0, -1, x, y, x + 1, y]].filter(([dx, dy]) => !inside(cells, x + dx, y + dy)).map(e => e.slice(2)));
  const outline = (cells, s = S, colour = INK, width = 4) => path(edges(cells).map(([a, b, c, d]) => `M${a * s} ${b * s}L${c * s} ${d * s}`).join(''), ['none', colour], width, 'stroke-linecap="round"');
  const squares = (cells, colours = SKY, s = S) => cells.map(([x, y, dot]) => rect(x * s, y * s, s, s, [colours[0], colours[1]], 'stroke-width="1.5" class="cell"') + (dot ? circle((x + .5) * s, (y + .5) * s, s * .24, DARK) : '')).join('');
  const tile = (cells, colours = SKY, { room = 0, s = S } = {}) => { const c = norm(cells), b = box(c), w = Math.max(room, b.w), h = Math.max(room, b.h); return pic(w * s + 8, h * s + 8, at(4 + (w - b.w) * s / 2, 4 + (h - b.h) * s / 2, squares(c, colours, s) + outline(c, s))); };
  function grow(rng, n, ok = () => true) { // n squares that hang together
    const cells = [[0, 0]];
    for (let i = 0; cells.length < n; i++) { if (i > 300) return null; const [x, y] = oneOf(rng, cells), [dx, dy] = oneOf(rng, NEXT), c = [x + dx, y + dy]; if (!inside(cells, ...c) && ok(...c)) cells.push(c); }
    return norm(cells);
  }
  function together(cells) { const seen = [cells[0]]; for (const [x, y] of seen) for (const [dx, dy] of NEXT) if (inside(cells, x + dx, y + dy) && !inside(seen, x + dx, y + dy)) seen.push([x + dx, y + dy]); return seen.length === cells.length; }

  const view = until(rng => {
    const h = stackOf(rng, 3, int(rng, 2, 3), 3), deep = h.length, n = sum(h.flat());
    if (n < 5 || n > 13 || !h[0][1] || !h[1][0]) return;
    const cols = list => list.flatMap((k, x) => range(k, z => [x, -z])), from = { above: h.flatMap((r, y) => r.flatMap((k, x) => k ? [[x, y]] : [])), front: cols(range(3, x => h[0][x])), side: cols(range(deep, y => h[deep - 1 - y][0])) };
    const way = oneOf(rng, ['above', 'front']), right = from[way], pic1 = (c, why) => ({ pic: tile(c, SUN, { room: 3 }), why }), id = name(right);
    const extra = c => { const b = box(c), spots = range(b.w * b.h, i => [b.x + i % b.w, b.y + Math.floor(i / b.w)]), off = spots.filter(s => !inside(c, ...s)), some1 = oneOf(rng, off.length ? off : [[b.x + b.w, b.y + b.h - 1]]); return [...c, some1]; };
    const wrong = way === 'above' ? [[from.front, 'That is what you see from the front.'], [from.side, 'That is what you see from the side.'], [extra(right), 'One square is too many. No cube stands in that place.'], [right.filter(c => !(c[0] === right.at(-1)[0] && c[1] === right.at(-1)[1])), 'One square is missing. The low cubes count too.']]
      : [[flipped(right), 'That is what you see from the back.'], [from.above, 'That is what you see from above.'], [cols(range(3, x => sum(h.map(r => r[x])))).slice(0, 9), 'You put the cubes behind on top. From the front, they hide behind each other.'], [extra(right), 'One square is too many. Count the tallest pile in each row from front to back.'], [from.side, 'That is what you see from the side.']];
    // From above there is no up or down, so a turned copy of the right one would be right as well.
    const usable = wrong.filter(([c]) => c.length && together(c) && box(c).h < 5 && (way === 'above' ? !sameSize(c, right) : name(c) !== id));
    const c = choose(rng, pic1(right), shuffle(rng, usable).map(([w, why]) => pic1(w, why)), { about: 'Squares seen from one side' });
    if (!c || c.choices.length < 4) return;
    return { topic: 'mt_QNxFnxikCN', key: [way, h.join('/')].join(), text: way === 'above' ? 'A bird looks down on these cubes from above. It sees only the yellow sides. What does the bird see?' : 'You look at these cubes from the front, where the arrow is. You see only the yellow sides. What do you see?', picture: svg(cubes(h, { yellow: way }), CUBES), ...c,
      hints: [way === 'above' ? 'From above you cannot see how tall a pile is. You only see its top.' : 'From the front you cannot see how far back a cube is. You only see how high each row goes.', way === 'above' ? `How many piles are there? Each pile makes one square.` : `Start on the left. How high is the tallest pile there?`],
      steps: way === 'above' ? [`From above, a tall pile and a low pile look the same: one square each.`, `There are ${right.length} piles, so there are ${right.length} squares.`, 'Put the squares where the piles stand. The numbers show how tall each pile is.']
        : ['From the front, cubes behind each other look like one square.', `So we only need the tallest pile in each row: ${h[0].filter(Boolean).join(', ')} from left to right.`],
      explain: svg(beside([cubes(h, { yellow: way, numbers: true }), arrowPic(), tile(right, SUN)], 20), 'The cubes, and what you see') };
  });
  const arrowPic = (text = '') => pic(64, 50, arrow(4, 32, 60, 32) + (text ? label(30, 12, text, 15) : ''));

  const hidden = until(rng => {
    const h = stackOf(rng, 3, int(rng, 2, 3), 3), n = sum(h.flat()), all = h.flatMap((r, y) => r.flatMap((k, x) => range(k, z => ({ x, y, z, k }))));
    const seen = all.filter(c => c.z === c.k - 1 || (h[c.y][c.x + 1] ?? 0) <= c.z || (h[c.y + 1]?.[c.x] ?? 0) <= c.z).length, tops = h.flat().filter(Boolean).length, high = Math.max(...h.flat());
    if (n < 7 || n > 18 || seen > n - 1 || high < 2 || h[0].join() === h.at(-1).join() && h[0][0] === h[0][2]) return;
    const layers = range(high, z => h.flat().filter(k => k > z).length);
    return { topic: 'mt_QNxFnxikCN', key: h.join('/'), text: 'How many cubes are in this stack? Some cubes are hidden under other cubes.', picture: svg(cubes(h), CUBES),
      ...typed(n, 'cubes', [[seen, 'You counted the cubes that you can see. There are more under the others.'], [tops, 'That is how many piles there are. Some piles have more than one cube.'], [n - 1, 'One cube is missing. A cube at the top needs cubes under it, all the way down.'], [seen - 1, 'Some cubes hide under the others.']]),
      hints: ['A cube cannot float. What must be under every high cube?', `Count pile by pile. How many cubes are in the tallest pile? It has ${h[0][0]}.`],
      steps: ['We cannot see every cube, but each pile must go down to the floor.', `So we can write on top of each pile how many cubes it has.`, `Add all the piles: ${h.flat().filter(Boolean).join(' + ')} = ${n}.`, `Check by floors, from the bottom: ${layers.join(' + ')} = ${n}.`],
      explain: svg(cubes(h, { numbers: true }), 'The stack, with the number of cubes on top of each pile') };
  });

  const jigsaw = until(rng => {
    const w = int(rng, 4, 5), t = int(rng, 3, 4), n = int(rng, 4, 5), hole0 = grow(rng, n), b = box(hole0);
    if (b.w > w || b.h > t || b.w * b.h === n || !oneSided(hole0)) return;
    const [dx, dy] = [int(rng, 0, w - b.w), int(rng, 0, t - b.h)], hole = hole0.map(([x, y]) => [x + dx, y + dy]), rest = range(w * t, i => [i % w, Math.floor(i / w)]).filter(c => !inside(hole, ...c));
    if (!rest.length) return;
    const turn = int(rng, 1, 3), piece = turned(hole, turn), used = [piece], wrong = [{ pic: tile(turned(flipped(hole), int(rng, 0, 3)), SUN, { room: 4 }), why: 'That piece only fits if you flip it over. Turning is not enough.' }];
    used.push(flipped(hole));
    for (let i = 0; i < 60 && wrong.length < 3; i++) { const m = i % 3 === 2 ? n - 1 : n, c = grow(rng, m); if (!c || used.some(u => sameSize(u, c)) || box(c).w > 4 || box(c).h > 4) continue; used.push(c); wrong.push({ pic: tile(c, SUN, { room: 4 }), why: m === n ? `It has ${n} squares, but its shape is not the shape of the gap.` : `It has only ${m} squares. The gap has ${n}.` }); }
    const c = choose(rng, { pic: tile(piece, SUN, { room: 4 }) }, wrong, { about: 'A piece made of squares' });
    if (!c) return;
    const board = filled => pic(w * S + 8, t * S + 8, at(4, 4, squares(rest, SKY) + (filled ? squares(hole, SUN) + outline(hole) : hole.map(([x, y]) => rect(x * S, y * S, S, S, ['#fff', '#5f6f7a'], 'stroke-width="1.5" stroke-dasharray="4 4"')).join('')) + outline(rest)));
    return { topic: 'mt_MqqR7VUoz1', key: [w, t, name(hole), dx, dy].join(), text: 'Which piece fills the white gap? You can turn the piece, but you cannot flip it over.', picture: svg(board(false), 'A puzzle with a gap'), ...c,
      hints: ['Count the squares in the gap first. Then look for its longest straight part.', `The gap has ${n} squares. Which pieces have ${n} squares? Now turn them in your head.`],
      steps: [`The piece must have as many squares as the gap: ${n}.`, 'It must also have the same bends. A flipped piece bends to the other side, so it does not fit.', `Turn piece ${'ABCD'[c.answer]} ${turn === 2 ? 'halfway around' : 'a quarter turn'} and it fits.`],
      explain: svg(beside([tile(piece, SUN), arrowPic('turn'), board(true)], 20), 'The piece, turned and put into the gap') };
  });

  // Every way to cut a shape into two parts that hang together. The first square is always in the first part
  function cuts(cells) {
    const list = [], n = cells.length;
    for (let m = 1; m < 1 << n; m += 2) { const a = cells.filter((_, i) => m >> i & 1), b = cells.filter((_, i) => !(m >> i & 1)); if (a.length > 1 && b.length > 1 && Math.abs(a.length - b.length) <= 4 && together(a) && together(b)) list.push([a, b]); }
    return list;
  }
  const halves = until(rng => {
    const n = int(rng, 4, 6), a = grow(rng, n);
    if (!a || a.length === 4 && box(a).w * box(a).h === 4) return;
    // The same piece again, moved or with a quarter turn, in every place where the two touch. A half turn would not do: then every fair cut is right
    const copy = turned(a, oneOf(rng, [0, 1, 3])), joined = range(81, i => copy.map(([x, y]) => [x + i % 9 - 4, y + Math.floor(i / 9) - 4])).filter(m => !m.some(c => inside(a, ...c))).map(m => norm([...a, ...m])).filter(c => together(c) && box(c).w <= 5 && box(c).h <= 5);
    if (!joined.length) return;
    const all = oneOf(rng, joined), size = box(all);
    const options = cuts(all), good = options.filter(([p, q]) => sameTile(p, q)), bad = shuffle(rng, options.filter(([p, q]) => !sameSize(p, q)));
    const even = bad.filter(([p, q]) => p.length === q.length).slice(0, 2), odd = bad.filter(([p, q]) => p.length !== q.length);
    if (!good.length || !even.length) return;
    const draw = ([p, q]) => pic(size.w * S + 8, size.h * S + 8, at(4, 4, squares(p, SKY) + squares(q, SUN) + outline(p) + outline(q))), win = oneOf(rng, good);
    const c = choose(rng, { pic: draw(win) }, [...even, ...odd].map(([p, q]) => ({ pic: draw([p, q]), why: p.length === q.length ? `Both pieces have ${p.length} squares, but they do not have the same shape.` : `One piece has ${p.length} squares and the other has ${q.length}.` })), { about: 'A shape cut into two pieces' });
    if (!c) return;
    return { topic: 'mt_Xp-rj46S2w', key: [...spins(all), ...spins(flipped(all))].sort()[0], text: 'This shape is cut into two pieces in four ways. Which cut makes two pieces that are the same size and the same shape? You can turn a piece to check.', picture: '', ...c,
      hints: ['Same size is not enough. Would one piece fit exactly on top of the other?', `The whole shape has ${2 * n} squares. How many squares must each piece have?`],
      steps: [`Each piece needs half of the ${2 * n} squares: ${n}.`, 'Then check the shape. Turn one piece in your head and put it on the other.', `Only in ${'ABCD'[c.answer]} do the two pieces match all the way around.`],
      explain: svg(beside([draw(win), arrowPic(), tile(win[0], SKY), words('=', 34), tile(win[0], SUN)], 16), 'The two pieces side by side, turned the same way') };
  });

  const TURNS = [null, ['a quarter turn to the right, like the hands of a clock', 'a quarter turn'], ['a half turn', 'a half turn'], ['a quarter turn to the left, the opposite way to the hands of a clock', 'a quarter turn to the left']];
  const spin = until(rng => {
    const base = grow(rng, int(rng, 4, 5)), b = box(base);
    if (!oneSided(base) || Math.max(b.w, b.h) > 4) return;
    const dot = int(rng, 0, base.length - 1), start = base.map((c, i) => i === dot ? [...c, 1] : c), times = int(rng, 1, 3), room = Math.max(b.w, b.h), colour = oneOf(rng, [SKY, LEAF, SUN, PLUM]);
    if (name(turned(start, 2)) === name(start)) return; // it would look the same after a half turn
    const show = c => tile(c, colour, { room }), flip = turned(flipped(start), int(rng, 0, 3)), other = [1, 2, 3].filter(t => t !== times);
    const c = choose(rng, { pic: show(turned(start, times)) }, [{ pic: show(flip), why: 'That tile was flipped over. Turning never makes a mirror picture.' }, ...shuffle(rng, [...other.map(t => ({ pic: show(turned(start, t)), why: times === 2 ? 'That is only a quarter turn. A half turn puts it upside down.' : t === 2 ? 'That is a half turn. It went too far.' : 'That is a quarter turn the other way.' })), { pic: show(start), why: 'That tile has not moved.' }])], { about: 'A tile with a dot' });
    if (!c) return;
    const path1 = times === 2 ? [0, 1, 2] : [0, times];
    return { topic: 'mt_Y9XKzLrUAZ', key: [name(start), dot, times].join(), text: `Turn this tile ${TURNS[times][0]}. How does it look now?`, picture: svg(show(start), 'A tile with a dot'), ...c,
      hints: ['Turn the page, or your head, in the same way. Watch the dot.', `Pick the ${start.find(x => x[2])[1] === 0 ? 'top' : 'bottom'} edge of the tile. Where does it go after ${TURNS[times][1]}?`],
      steps: [times === 2 ? 'A half turn is two quarter turns. What was at the top is now at the bottom.' : times === 1 ? 'A quarter turn to the right moves the top edge to the right side.' : 'A quarter turn to the left moves the top edge to the left side.', 'Everything turns together, so the dot stays on the same square of the tile.', 'A flipped tile looks like the picture in a mirror. No turn can make that.'],
      explain: svg(beside(path1.flatMap((t, i) => i ? [arrowPic(times === 3 ? 'left' : 'right'), show(turned(start, t))] : [show(turned(start, t))]), 14), 'The tile, turned step by step') };
  });

  const halfSquares = until(rng => {
    const base = grow(rng, int(rng, 5, 9)), k = oneOf(rng, [2, 2, 4, 4, 6]), b0 = box(base);
    if (b0.w > 5 || b0.h > 4) return;
    // A half square leans on one full square, or on two that meet in a corner.
    const spots = shuffle(rng, base.flatMap(([x, y]) => NEXT.map(([dx, dy]) => [x + dx, y + dy])).filter((c, i, l) => !inside(base, ...c) && l.findIndex(d => d.join() === c.join()) === i)), used = [];
    for (const [x, y] of spots) if (used.length < k && !used.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) <= 1)) { const [dx, dy] = oneOf(rng, NEXT.filter(([p, q]) => inside(base, x + p, y + q))), other = dx ? [0, oneOf(rng, [1, -1])] : [oneOf(rng, [1, -1]), 0]; used.push([x, y, dx || other[0], dy || other[1]]); }
    if (used.length < k) return;
    const all = [...base, ...used.map(([x, y]) => [x, y])], b = box(all);
    if (b.w > 6 || b.h > 5) return;
    const n = base.length + k / 2, corner = ([x, y, sx, sy]) => [[x + (sx > 0 ? 1 : 0), y + (sy > 0 ? 1 : 0)], [x + (sx > 0 ? 0 : 1), y + (sy > 0 ? 1 : 0)], [x + (sx > 0 ? 1 : 0), y + (sy > 0 ? 0 : 1)]];
    const draw = tell => { let full = 0; return pic((b.w + 1) * S + 4, (b.h + 1) * S + 4, at(2 + (.5 - b.x) * S, 2 + (.5 - b.y) * S,
      range((b.w) * (b.h), i => rect((b.x + i % b.w) * S, (b.y + Math.floor(i / b.w)) * S, S, S, ['#fff', '#c3ccd2'], 'stroke-width="1.5"')).join('')
      + base.map(([x, y]) => rect(x * S, y * S, S, S, [LEAF[0], LEAF[1]], 'stroke-width="1.5" class="full"') + (tell ? label((x + .5) * S, (y + .5) * S, ++full, 15) : '')).join('')
      + used.map((u, i) => { const pts = corner(u).map(([x, y]) => [x * S, y * S]), mid = [0, 1].map(j => sum(pts.map(p => p[j])) / 3); return poly(pts, tell ? [[SUN, CORAL, PLUM][Math.floor(i / 2)][0], LEAF[1]] : LEAF, 1.5, 'class="halfsq"') + (tell ? label(...mid, base.length + 1 + Math.floor(i / 2), 12) : ''); }).join(''))); };
    return { topic: null, key: [name(base), used.map(u => u.join(' ')).sort()].join('|'), text: 'How many small squares cover the same space as the green shape?', picture: svg(draw(false), 'A green shape on squares'),
      ...typed(n, 'squares', [[base.length + k, 'You counted each half as a whole square. Two halves make one square.'], [base.length, 'You left out the halves. They cover space too.'], [n - 1, 'Count the whole squares once more, then the halves.'], [n + 1, 'Count the whole squares once more, then the halves.']]),
      hints: ['Some parts are only half a square. What do two halves make?', 'Count the whole squares first, and put a dot in each one. Then count the halves.'],
      steps: ['The space is made of whole squares and half squares, so we count them one kind at a time.', `Whole squares: ${base.length}.`, `Half squares: ${k}. Two halves cover one square, so that is ${k} ÷ 2 = ${k / 2}.`, `Altogether: ${base.length} + ${k / 2} = ${n}.`],
      explain: svg(draw(true), 'The shape with numbers: two halves share one number') };
  });

  const around = until(rng => {
    const cells = grow(rng, int(rng, 5, 9)), b = box(cells), e = edges(cells), n = e.length, area = cells.length;
    if (b.w > 5 || b.h > 4 || b.w * b.h === area || n === area) return;
    // no hole, and no two squares that only touch in a corner: then there is one way around
    const open = range((b.w + 2) * (b.h + 2), i => [i % (b.w + 2) - 1, Math.floor(i / (b.w + 2)) - 1]).filter(c => !inside(cells, ...c));
    if (!together(open) || cells.some(([x, y]) => [[1, 1], [1, -1]].some(([p, q]) => inside(cells, x + p, y + q) && !inside(cells, x + p, y) && !inside(cells, x, y + q)))) return;
    const walk = [e.reduce((p, q) => q[1] < p[1] || q[1] === p[1] && q[0] < p[0] ? q : p)]; // from the top left
    const first = walk[0]; while (walk.length < n) { const l = walk.at(-1); walk.push(e.find(s => s[0] === l[2] && s[1] === l[3])); }
    const touching = cells.filter(([x, y]) => NEXT.some(([p, q]) => !inside(cells, x + p, y + q))).length, D = 60;
    const draw = tell => pic(b.w * D + 48, b.h * D + 48, at(24, 24, squares(cells, SUN, D) + outline(cells, D) + (tell ? walk.map(([x1, y1, x2, y2], i) => { const [dx, dy] = [x2 - x1, y2 - y1]; return label((x1 + x2) / 2 * D + dy * 13, (y1 + y2) / 2 * D - dx * 13, i + 1, 17); }).join('') + circle(first[0] * D, first[1] * D, 6, [AGAIN, AGAIN]) : '')));
    return { topic: null, key: name(cells), text: 'Each side of a small square is 1 centimetre long. An ant walks all the way around the edge of the shape, once. How many centimetres does the ant walk?', picture: svg(draw(false), 'A shape made of squares'),
      ...typed(n, 'centimetres', [[area, 'You counted the squares inside. The ant walks along the edge.'], [touching, 'You counted squares. A square at a corner can have two or three sides on the edge.'], [n - 1, 'One side is missing. Mark the place where you start.'], [n + 1, 'You counted one side twice. Mark the place where you start.'], [n - 2, 'Do not jump over the places where the edge goes in.']]),
      hints: ['The ant walks on the edge, not inside. Count sides, not squares.', 'Put your finger on one corner. Go around and count every small side, also where the edge goes in.'],
      steps: ['The way around is made of small sides. Each one is 1 centimetre.', 'Start at the dot, go around once, and count each side.', `The last side is number ${n}, so the ant walks ${n} centimetres.`, `The shape has ${area} squares inside, but that is a different thing: the space, not the way around.`],
      explain: svg(draw(true), 'The shape with a number on every side') };
  });

  const punch = until(rng => {
    const across = rng() < .5, spots = shuffle(rng, range(8, i => across ? [i % 2 + 2, Math.floor(i / 2)] : [i % 4, Math.floor(i / 4) + 2])).slice(0, int(rng, 1, 3)); // holes in the right half, or in the bottom half
    const mirror = ([x, y]) => across ? [3 - x, y] : [x, 3 - y], slide = ([x, y]) => across ? [x - 2, y] : [x, y - 2], around1 = ([x, y]) => [3 - x, 3 - y], D = 28;
    const sheet = holes => pic(4 * D + 8, 4 * D + 8, rect(4, 4, 4 * D, 4 * D, ['#fdeeb5', SUN[1]], 'stroke-width="3"') + [...holes].sort((a, b) => a[1] - b[1] || a[0] - b[0]).map(([x, y]) => circle(4 + (x + .5) * D, 4 + (y + .5) * D, 8, WHITE, 'stroke-width="2.5" class="hole"')).join('') + (across ? line(4 + 2 * D, 6, 4 + 2 * D, 2 + 4 * D, SUN[1], 2, 'stroke-dasharray="5 5"') : line(6, 4 + 2 * D, 2 + 4 * D, 4 + 2 * D, SUN[1], 2, 'stroke-dasharray="5 5"')));
    const plus = f => [...spots, ...spots.map(f)], c = choose(rng, { pic: sheet(plus(mirror)) }, [{ pic: sheet(plus(slide)), why: 'The second half was only moved over. Unfolding makes a mirror picture.' }, { pic: sheet(spots), why: 'The holes go through both layers of paper.' }, { pic: sheet(plus(around1)), why: 'The second half is upside down. Unfolding makes a mirror picture.' }, { pic: sheet(spots.map(mirror)), why: 'The holes go through both layers of paper.' }], { about: 'A sheet of paper with holes' });
    if (!c) return;
    const folded = pic(4 * D + 8, 4 * D + 8, rect(4, 4, 4 * D, 4 * D, ['none', '#b9c4ca'], 'stroke-width="2" stroke-dasharray="5 5"') + (across ? rect(4 + 2 * D, 4, 2 * D, 4 * D, ['#fbdc7a', SUN[1]], 'stroke-width="3"') : rect(4, 4 + 2 * D, 4 * D, 2 * D, ['#fbdc7a', SUN[1]], 'stroke-width="3"')) + spots.map(([x, y]) => circle(4 + (x + .5) * D, 4 + (y + .5) * D, 8, WHITE, 'stroke-width="2.5"')).join(''));
    const plain = sheet([]), fold = pic(plain.w, plain.h, plain.body + (across ? path(`M${4 + .8 * D} ${4 + 1.6 * D}Q${4 + 2 * D} ${4 + .4 * D} ${4 + 3 * D} ${4 + 1.4 * D}`, ['none', AGAIN], 4) + poly([[4 + 3.3 * D, 4 + 1.8 * D], [4 + 3.2 * D, 4 + 1.2 * D], [4 + 2.75 * D, 4 + 1.6 * D]], [AGAIN, AGAIN], 1) : path(`M${4 + 1.6 * D} ${4 + .8 * D}Q${4 + .4 * D} ${4 + 2 * D} ${4 + 1.4 * D} ${4 + 3 * D}`, ['none', AGAIN], 4) + poly([[4 + 1.8 * D, 4 + 3.3 * D], [4 + 1.2 * D, 4 + 3.2 * D], [4 + 1.6 * D, 4 + 2.75 * D]], [AGAIN, AGAIN], 1)));
    const links = pic(plain.w, plain.h, sheet(plus(mirror)).body + spots.map(s => { const m = mirror(s); return line(4 + (s[0] + .5) * D, 4 + (s[1] + .5) * D, 4 + (m[0] + .5) * D, 4 + (m[1] + .5) * D, AGAIN, 2.5); }).join(''));
    return { topic: 'mt_hR2Y7NhMSY', key: [across, spots.map(s => s.join(' ')).sort()].join('|'), text: `A sheet of paper is folded in half. Then ${spots.length === 1 ? 'a hole is' : `${spots.length} holes are`} made through both layers. How does the paper look when it is open again?`, picture: svg(beside([fold, arrowPic(), folded], 18), 'The paper is folded, then holes are made'), ...c,
      hints: ['The fold line works like a mirror. How many holes will there be?', `There are 2 layers, so ${spots.length === 1 ? 'one hole becomes 2 holes' : `${spots.length} holes become ${spots.length * 2} holes`}. Is each hole near the fold line or far from it?`],
      steps: [`Each hole goes through 2 layers, so there are ${spots.length} × 2 = ${spots.length * 2} holes.`, 'When the paper opens, one half flips over. So the fold line is a mirror.', 'A hole near the fold line has its partner near the line too. A hole far away has its partner far away.'],
      explain: svg(links, 'The open paper. Lines join each hole with its partner') };
  });

  // ==================== Patterns, only with pictures ====================
  const FILLS = [['#fff', INK], ['#ffd65c', INK], ['#33566f', INK]], CELL = 66; // white, yellow and dark: also different without colour
  const cell = body => pic(CELL, CELL, at(CELL / 2, CELL / 2, body));
  const framed = (list, cols, holes = []) => pic(cols * 74 + 4, Math.ceil(list.length / cols) * 74 + 4, list.map((b, i) => at(4 + i % cols * 74, 4 + Math.floor(i / cols) * 74, rect(0, 0, 70, 70, [holes.includes(i) ? '#fdeeb5' : '#fff', '#b9a77f'], 'stroke-width="2" rx="8"') + at(35, 35, b ?? label(0, 0, '?', 38)))).join(''));
  const NEXT_ASK = 'Which picture goes in the box with the question mark?';

  // Every row and every column has each shape and each filling once
  const latin = until(rng => {
    const shapes = some(rng, ['circle', 'square', 'triangle', 'star', 'diamond', 'heart'], 3), fills = shuffle(rng, FILLS), k = oneOf(rng, [1, 2]), hole = int(rng, 0, 8);
    const at2 = i => { const [r, c] = [Math.floor(i / 3), i % 3]; return [(r + k * c) % 3, (r + (3 - k) * c) % 3]; }, draw = ([s, f]) => SHAPES[shapes[s]](fills[f]), [s, f] = at2(hole), list = range(9, i => draw(at2(i)));
    const wrong = shuffle(rng, [[(s + 1) % 3, f], [s, (f + 1) % 3], [(s + 2) % 3, f], [s, (f + 2) % 3], [(s + 1) % 3, (f + 2) % 3]]).map(o => ({ pic: cell(draw(o)), why: o[0] !== s ? 'This row already has that shape. Every shape comes once in each row.' : 'The shape is right. But this row already has that colour.' }));
    return { topic: null, key: [shapes, fills.map(x => x[0]), k, hole].join(), text: NEXT_ASK, picture: svg(framed(list.map((b, i) => i === hole ? null : b), 3, [hole]), 'Nine boxes with shapes. One box has a question mark'), ...choose(rng, { pic: cell(draw([s, f])) }, wrong, { about: 'A shape' }),
      hints: ['Look along each row. Which shapes do you see? Which colours?', `First find only the shape. Look at the row with the question mark. Which shape is missing there?`],
      steps: ['Two things change, so we look at them one at a time.', `Every row has the same three shapes. The ${shapes[s]} is missing in this row.`, `Every row also has white, yellow and dark. ${{ '#fff': 'White', '#ffd65c': 'Yellow', '#33566f': 'Dark' }[fills[f][0]]} is missing in this row.`, 'Check with the column. It works there too.'],
      explain: svg(framed(list, 3, [hole]), 'All nine boxes filled in') };
  });

  // The third picture is the first two on top of each other
  const STROKES = ['M-22 -22H22', 'M-22 22H22', 'M-22 -22V22', 'M22 -22V22', 'M-22 -22L22 22', 'M22 -22L-22 22', 'M0 -22V22', 'M-22 0H22'];
  const overlay = until(rng => {
    const draw = set => [...set].sort().map(i => i === 8 ? circle(0, 0, 11, NONE, 'stroke-width="4"') : path(STROKES[i], NONE, 4, 'stroke-linecap="round"')).join('');
    const rows = range(3, () => { const m = some(rng, range(9), int(rng, 3, 4)), cut = m.length === 4 ? 2 : int(rng, 1, 2); return [m.slice(0, cut), m.slice(cut), m]; });
    if (new Set(rows.flatMap(r => r.slice(0, 2)).map(s => [...s].sort().join())).size < 6 || new Set(rows.map(r => [...r[2]].sort().join())).size < 3) return;
    const [a, b, both] = rows[2], drop = oneOf(rng, both), less = both.filter(x => x !== drop), more = [...both, oneOf(rng, range(9).filter(x => !both.includes(x)))];
    const c = choose(rng, { pic: cell(draw(both)) }, shuffle(rng, [{ pic: cell(draw(a)), why: 'That is only the first picture. The second one has to be in it too.' }, { pic: cell(draw(b)), why: 'That is only the second picture. The first one has to be in it too.' }, { pic: cell(draw(more)), why: 'One part is too many. It is in neither of the two pictures.' }, { pic: cell(draw(less)), why: 'One part is missing.' }]), { about: 'A picture made of lines' });
    if (!c) return;
    const all = rows.flat().map(draw);
    return { topic: null, key: rows.map(r => r.slice(0, 2).map(s => [...s].sort().join('')).join('+')).join('/'), text: NEXT_ASK, picture: svg(framed(all.map((x, i) => i === 8 ? null : x), 3, [8]), 'Nine boxes with lines. The last one has a question mark'), ...c,
      hints: ['Look at the top row. How do the first two pictures make the third one?', 'Put the first picture on top of the second one. Which lines do you see then?'],
      steps: ['Test an idea on the top row, then on the second row. It must work for both.', 'The third picture has every line of the first one and every line of the second one.', 'Do the same in the last row: draw the first picture, then add the second one to it.'],
      explain: svg(beside([framed([all[6]], 1), words('+', 34), framed([all[7]], 1), words('=', 34), framed([all[8]], 1, [0])], 10), 'The first picture and the second picture make the third one') };
  });

  // Three follow a rule and one does not. Nothing else may split them into three and one: not round and straight, not odd and even.
  const dots = (n, gap = 13) => range(n, i => { const row = Math.floor(i / 3), inRow = Math.min(3, n - row * 3), rows = Math.ceil(n / 3); return circle((i % 3 - (inRow - 1) / 2) * gap, (row - (rows - 1) / 2) * gap, 4.2, DARK, 'class="dot"'); }).join('');
  const oddOne = until(rng => {
    const kind = int(rng, 1, 3); let bad = int(rng, 0, 3), draw, why, rule, tell, first, key;
    if (kind === 1) { // as many dots as corners
      const sides = shuffle(rng, [3, 4, 5, 6]), n = sides.map((s, i) => i === bad ? s + oneOf(rng, [2, -2]) : s); if (n[bad] < 1 || new Set(n).size < 4) return;
      draw = i => poly(sided(sides[i], 31), [[SKY, SUN, LEAF, PINK][i][0], INK]) + at(0, sides[i] === 3 ? 5 : 0, dots(n[i], sides[i] === 3 ? 11 : 13)); why = i => `It has ${sides[i]} corners and ${n[i]} dots. That fits the rule.`; tell = i => `${sides[i]} and ${n[i]}`; key = [sides, n];
      rule = [`In three of them, there are as many dots as corners.`, `${'ABCD'[bad]} has ${sides[bad]} corners but ${many(n[bad], 'dot')}.`]; first = 'Count the corners of each shape. Then count the dots in it.';
    } else if (kind === 2) { // the small one looks like the big one
      const [x, y, u] = shuffle(rng, ['square', 'triangle', 'diamond']), outer = shuffle(rng, ['star', 'cross', x, y]); bad = outer.indexOf(x);
      const inner = outer.map((s, i) => i === bad ? u : s), f = shuffle(rng, [SKY, SUN, LEAF, PINK]);
      draw = i => at(0, 0, SHAPES[outer[i]](['#fff', INK]), outer[i] === 'diamond' ? ' scale(1.35)' : ' scale(1.4)') + at(0, outer[i] === 'triangle' ? 6 : 0, SHAPES[inner[i]]([f[i][0], INK]), ` scale(${{ star: .4, cross: .42, diamond: .5 }[outer[i]] ?? .58})`); why = i => `It has a small ${outer[i]} in a big ${outer[i]}. That fits the rule.`; tell = i => outer[i] === inner[i] ? 'same' : 'not same'; key = [outer, inner];
      rule = ['In three of them, the small shape is the same as the big shape.', `${'ABCD'[bad]} has a ${inner[bad]} inside a ${outer[bad]}.`]; first = 'Look at the big shape. Then look at the small shape in it.';
    } else { // exactly one half is coloured
      const parts = shuffle(rng, [4, 6, 8, 10]), on = parts.map((p, i) => p / 2 + (i === bad ? oneOf(rng, [-2, 2]) : 0)); if (on[bad] < 1 || new Set(on).size < 4) return;
      const pick = parts.map((p, i) => some(rng, range(p), on[i]));
      draw = i => { const cols = parts[i] / 2, w = 60 / cols, h = Math.min(w, 26); return range(parts[i], k => rect(-30 + k % cols * w, (Math.floor(k / cols) - 1) * h, w, h, [pick[i].includes(k) ? '#33566f' : '#fff', INK], `stroke-width="2.5" class="${pick[i].includes(k) ? 'dark' : 'light'}"`)).join(''); }; why = i => `${on[i]} of its ${parts[i]} boxes are dark. That is one half, so it fits the rule.`; tell = i => `${on[i]} of ${parts[i]}`; key = [parts, pick.map(p => p.sort((a, b) => a - b).join(' '))];
      rule = ['In three of them, exactly one half is dark.', `${'ABCD'[bad]} has ${on[bad]} dark ${on[bad] === 1 ? 'box' : 'boxes'} out of ${parts[bad]}. That is not one half.`]; first = 'Count the dark boxes in each one. Then count the white boxes.';
    }
    return { topic: 'mt_ylXdiVRAYv', key: [kind, bad, ...key].join('|'), text: 'Three pictures follow the same rule. Which one does not?', picture: '', answer: bad, choices: range(4, i => ({ pic: svg(cell(draw(i)), 'A picture'), ...(i === bad ? {} : { why: why(i) }) })),
      hints: ['All four look different, so the colour or the size is not the rule. Look for something that happens inside each picture.', first],
      steps: ['A good rule must fit three pictures and leave out exactly one.', ...rule],
      explain: svg(beside(range(4, i => pic(92, 126, label(46, 12, 'ABCD'[i], 18) + at(11, 26, rect(0, 0, 70, 70, [i === bad ? '#fdeeb5' : '#fff', '#b9a77f'], 'stroke-width="2" rx="8"') + at(35, 35, draw(i))) + label(46, 112, tell(i), 16))), 6), 'The four pictures with what we counted') };
  });

  // Two things change in every step
  const TURN_SAY = { 45: 'half of a quarter turn', 90: 'a quarter turn' };
  const twoChanges = until(rng => {
    const by = oneOf(rng, [45, 90]), way = oneOf(rng, [1, -1]), start = int(rng, 0, 7) * 45, up = oneOf(rng, [1, -1]), n0 = up > 0 ? int(rng, 1, 2) : int(rng, 5, 6), k = 4;
    const hand = a => at(0, -8, circle(0, 0, 21, ['#fff', INK], 'stroke-width="3"') + `<g transform="rotate(${((a % 360) + 360) % 360})">${line(0, 0, 0, -9, AGAIN, 5) + poly([[0, -19], [6, -8], [-6, -8]], [AGAIN, AGAIN], 1)}</g>`), frame = (a, n) => hand(a) + range(n, i => circle((i - (n - 1) / 2) * 10.5, 25, 4, DARK)).join('');
    const a = i => start + way * by * i, n = i => n0 + up * i, list = range(k + 1, i => frame(a(i), n(i)));
    const c = choose(rng, { pic: cell(list[k]) }, shuffle(rng, [{ pic: cell(frame(a(k), n(k - 1))), why: 'The arrow is right. But the number of dots changes too.' }, { pic: cell(frame(a(k - 1), n(k))), why: 'The dots are right. But the arrow turns too.' }, { pic: cell(frame(a(k - 1) - way * by, n(k))), why: 'The dots are right. But the arrow turned back the other way.' }, { pic: cell(frame(a(k) + way * 45, n(k))), why: 'The dots are right. But the arrow turned too far.' }]), { about: 'An arrow and dots' });
    if (!c) return;
    return { topic: 'mt_W3VOAuFwVw', key: [by, way, start, up, n0].join(), text: 'The pictures change in the same way each time. Which picture comes next?', picture: svg(framed([...list.slice(0, k), null], k + 1, [k]), 'Four pictures and a box with a question mark'), strip: true, ...c,
      hints: ['Two things change. Look at only one of them first.', `Look only at the dots: ${range(k, n).join(', ')}. What comes next? Then look only at the arrow.`],
      steps: ['Two things change at the same time, so we follow each one alone.', `The dots go ${range(k, n).join(', ')}, so the next number is ${n(k)}.`, `The arrow makes ${TURN_SAY[by]} ${way > 0 ? 'to the right' : 'to the left'} each time. Do it once more.`, 'The answer must be right in both.'],
      explain: svg(framed(list, k + 1, [k]), 'All five pictures') };
  });

  // The second pair changes in the same way as the first pair
  const pairs = until(rng => {
    const good = () => { for (;;) { const c = grow(rng, int(rng, 4, 5)), b = box(c); if (oneSided(c) && name(turned(c, 2)) !== name(c) && Math.max(b.w, b.h) <= 3) return c; } }, A = good(), C = good();
    if (sameSize(A, C)) return;
    const move = int(rng, 1, 4), MOVE = [null, [c => turned(c, 1), 'makes a quarter turn to the right'], [c => turned(c, 3), 'makes a quarter turn to the left'], [flipped, 'flips over, like in a mirror'], [c => turned(c, 2), 'makes a half turn']][move], [f, g] = some(rng, [0, 1, 2], 2), s = 20;
    const draw = (c, k) => { const n = norm(c), b = box(n); return at(-b.w * s / 2, -b.h * s / 2, squares(n, [FILLS[k][0], INK], s) + outline(n, s, INK, 3)); };
    const other = { 1: c => turned(c, 3), 2: c => turned(c, 1), 3: c => turned(c, 2), 4: flipped }[move], F = ['white', 'yellow', 'dark'];
    const c = choose(rng, { pic: cell(draw(MOVE[0](C), g)) }, shuffle(rng, [{ pic: cell(draw(C, g)), why: 'The colour is right. But the shape has to move too.' }, { pic: cell(draw(MOVE[0](C), f)), why: 'The shape moved in the right way. But the colour has to change too.' }, { pic: cell(draw(other(C), g)), why: 'The colour is right. But the shape moved in a different way.' }]), { about: 'A shape made of squares' });
    if (!c) return;
    const row = (x, k, y, l, q) => [framed([draw(x, k)], 1), arrowPic(), framed([q ? null : draw(y, l)], 1, q === false || q ? [0] : [])];
    return { topic: null, key: [move, f, g, name(A), name(C)].join('|'), text: 'The top shape changes in two ways. Change the bottom shape in the same two ways. What do you get?', picture: svg(below([beside(row(A, f, MOVE[0](A), g), 14), beside(row(C, f, null, g, true), 14)], 10), 'Two pairs of shapes. The last one is missing'), ...c,
      hints: ['Two things happen to the top shape. Find them one at a time.', `The colour goes from ${F[f]} to ${F[g]}. Now look only at the shape. Did it turn, or did it flip over?`],
      steps: ['We find the rule in the top pair, and then use it in the bottom pair.', `Colour: ${F[f]} becomes ${F[g]}.`, `Shape: it ${MOVE[1]}.`, 'Do both to the bottom shape.'],
      explain: svg(below([beside(row(A, f, MOVE[0](A), g), 14), beside(row(C, f, MOVE[0](C), g, false), 14)], 10), 'Both pairs, filled in') };
  });

  // Two things walk around the boxes, each in its own way
  const RING = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];
  const walkers = until(rng => {
    const a = int(rng, 1, 2), b = -int(rng, 1, 2), [p, q] = some(rng, range(8), 2), k = 4, spot = (s, d, i) => ((s + d * i) % 8 + 8) % 8;
    if (range(k + 1).some(i => spot(p, a, i) === spot(q, b, i))) return;
    const G = 21, draw = (x, y) => range(9, i => rect((i % 3 - 1.5) * G, (Math.floor(i / 3) - 1.5) * G, G, G, ['#fff', '#8d9aa3'], 'stroke-width="1.5"')).join('') + circle((RING[x][0] - 1) * G, (RING[x][1] - 1) * G, 7, DARK) + at((RING[y][0] - 1) * G, (RING[y][1] - 1) * G, SHAPES.star([SUN[0], INK]), ' scale(.42)');
    const X = spot(p, a, k), Y = spot(q, b, k), wrong = [[spot(p, a, k - 1), Y, 'The star is right. But the dot has to move too.'], [X, spot(q, b, k - 1), 'The dot is right. But the star has to move too.'], [spot(p, a, k - 2), Y, 'The star is right. But the dot went the wrong way.'], [X, spot(q, b, k - 2), 'The dot is right. But the star went the wrong way.'], [(X + 1) % 8, Y, 'The star is right. But the dot went one box too far.']].filter(([x, y]) => x !== y);
    const c = choose(rng, { pic: cell(draw(X, Y)) }, shuffle(rng, wrong).map(([x, y, why]) => ({ pic: cell(draw(x, y)), why })), { about: 'A dot and a star in nine boxes' });
    if (!c) return;
    const list = range(k + 1, i => draw(spot(p, a, i), spot(q, b, i))), go = n => `${n} ${n === 1 ? 'box' : 'boxes'}`;
    return { topic: null, key: [a, b, p, q].join(), text: 'The dot and the star walk around the outside boxes. Each one has its own rule. Which picture comes next?', picture: svg(framed([...list.slice(0, k), null], k + 1, [k]), 'Four pictures and a box with a question mark'), strip: true, ...c,
      hints: ['Follow only the dot first. Forget the star.', 'Put your finger on the dot and follow it. How many boxes does it go each time? Which way?'],
      steps: ['Two things move, so we follow them one at a time.', `The dot walks ${go(a)} around the outside each time, the way a clock goes.`, `The star walks ${go(-b)} each time, the other way.`, 'Move each of them once more from the last picture.'],
      explain: svg(framed(list, k + 1, [k]), 'All five pictures') };
  });

  const THINK = '多步和推理', SPACE = '图形和空间', PATTERN = '找图形规律', NOT_ON_MAP = '星图上没有对应的点：';
  const KINDS = [
    { id: 'backwards', name: '倒着推', group: THINK, hard: 2, topics: ['mt_3JgrHY221M'], missing: '', make: backwards },
    { id: 'ways', name: '列出所有可能', group: THINK, hard: 2, topics: ['mt_pbuhUQJjtt'], missing: '有认钱，没有「按顺序列出所有可能」', make: allWays },
    { id: 'both', name: '两个条件同时满足', group: THINK, hard: 3, topics: ['mt_iNdrM2-oJf'], missing: '有除法的意思，没有「两个条件一起用」', make: bothTrue },
    { id: 'spare', name: '多给了没用的数', group: THINK, hard: 1, topics: ['mt_anAe11HAEH', 'mt_yTWxkzzoOZ'], missing: '有两步题，没有「挑出有用的数」', make: spare },
    { id: 'enough', name: '条件够不够', group: THINK, hard: 2, topics: ['mt_skYly2Qm01', null], missing: `${NOT_ON_MAP}判断条件够不够。比高矮时用「按长度排序」，比年龄、快慢和楼层时没有`, make: enough },
    { id: 'crossout', name: '用表格排除', group: THINK, hard: 2, topics: [null], missing: `${NOT_ON_MAP}用表格推理`, make: crossOut },
    { id: 'cheapest', name: '怎样买最便宜', group: THINK, hard: 3, topics: ['mt_iQYPw8bMfN'], missing: '有钱的应用题，没有「比较几种方案」', make: cheapest },
    { id: 'cycle', name: '先分组再看剩余', group: THINK, hard: 2, topics: ['mt_ZjIFGc6zPW'], missing: '有找重复的一组（一年级），没有「用除法跳到很后面」', make: cycle },
    { id: 'twice', name: '重复数了的人', group: THINK, hard: 3, topics: ['mt_yTWxkzzoOZ'], missing: '有两步加减，没有「两组有重叠」', make: twice },
    { id: 'gaps', name: '间隔和个数', group: THINK, hard: 2, topics: ['mt_anAe11HAEH'], missing: '有两步题，没有「间隔比个数少 1」', make: gaps },
    { id: 'view', name: '从上面和正面看', group: SPACE, hard: 2, topics: ['mt_QNxFnxikCN'], missing: '有用立体图形搭东西（一年级），没有「从不同方向看」', make: view },
    { id: 'hidden', name: '看不见的方块', group: SPACE, hard: 2, topics: ['mt_QNxFnxikCN'], missing: '有用立体图形搭东西（一年级），没有「数藏起来的方块」', make: hidden },
    { id: 'jigsaw', name: '拼图', group: SPACE, hard: 2, topics: ['mt_MqqR7VUoz1'], missing: '', make: jigsaw },
    { id: 'halves', name: '切成一样的两块', group: SPACE, hard: 3, topics: ['mt_Xp-rj46S2w'], missing: '', make: halves },
    { id: 'spin', name: '转动和翻转', group: SPACE, hard: 2, topics: ['mt_Y9XKzLrUAZ'], missing: '有转动（一年级），没有「转和翻不一样」', make: spin },
    { id: 'space', name: '数方格求面积', group: SPACE, hard: 1, topics: [null], missing: `${NOT_ON_MAP}面积（澳洲课纲四年级 AC9M4M02）`, make: halfSquares },
    { id: 'around', name: '走一圈有多长', group: SPACE, hard: 2, topics: [null], missing: `${NOT_ON_MAP}周长（澳洲课纲四年级 AC9M4M02）`, make: around },
    { id: 'punch', name: '折纸打孔', group: SPACE, hard: 2, topics: ['mt_hR2Y7NhMSY'], missing: '编号在 os-taxonomy 里有，我们的星图没有收（补全对称图形）', make: punch },
    { id: 'latin', name: '九格里每行都不重复', group: PATTERN, hard: 1, topics: [null], missing: `${NOT_ON_MAP}看行和列找规律`, make: latin },
    { id: 'overlay', name: '两张图叠起来', group: PATTERN, hard: 2, topics: [null], missing: `${NOT_ON_MAP}看行和列找规律`, make: overlay },
    { id: 'odd', name: '哪个不同类', group: PATTERN, hard: 2, topics: ['mt_ylXdiVRAYv'], missing: '有分类（学前），没有「自己找出分类的规则」', make: oddOne },
    { id: 'changes', name: '转动和数量一起变', group: PATTERN, hard: 2, topics: ['mt_W3VOAuFwVw'], missing: '有数的规律，没有「两种变化同时发生」', make: twoChanges },
    { id: 'pairs', name: '照样子变', group: PATTERN, hard: 3, topics: [null], missing: `${NOT_ON_MAP}找出两个图形之间的变化`, make: pairs },
    { id: 'walkers', name: '两个一起走', group: PATTERN, hard: 3, topics: [null], missing: `${NOT_ON_MAP}同时跟两个移动的东西`, make: walkers },
  ];
  // What to say about a wrong answer. given: the number, or the place of the choice
  const why = (q, given) => q.choices ? q.choices[given].why : q.traps.find(([n]) => n === given)?.[1];
  return { KINDS, why, TOOLS: { until, choose, typed, table } }; // TOOLS: for challenge-2.js
})();

if (typeof module !== 'undefined') module.exports = CHALLENGE;
