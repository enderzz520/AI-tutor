// Maths questions about being close: which ten or hundred is nearest, and about how many. For the daily practice (see topics.js) and pictures.html.
// A question looks the same as in pictures.js, and the drawings use the same tools. No number is ever exactly halfway: there both ends would be right.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js') });
const ESTIMATE = (() => {
  const { numberLine, texts, int, oneOf, range, shuffle, some, NAMES, INK, PAPER, AGAIN, SKY, SUN, CORAL, TEAL, PLUM, BRIGHT, pic, svg, at, beside, rect, circle, path, label } = PICTURES.TOOLS;
  const LINE = 'A number line', NEAREST = 'mt_own_nearest', ABOUT = 'mt_QaYfeVL-0C', near = (n, to) => Math.round(n / to) * to;
  const WORD = { 10: 'ten', 100: 'hundred' };
  const all = (rng, right, wrong) => texts(rng, String(right), wrong.filter(n => n >= 0).map(String));

  // ---------- Which ten, which hundred ----------
  const THINGS = [['shells', 'has'], ['stickers', 'has'], ['marbles', 'has'], ['steps', 'takes'], ['beads', 'has'], ['footy cards', 'has'], ['points', 'gets'], ['pages', 'reads']];
  // One number between two tens (or two hundreds)
  function between(rng, to, n, marks) {
    const lo = Math.floor(n / to) * to, hi = lo + to, x = near(n, to), far = x === lo ? hi : lo, [thing, does] = oneOf(rng, THINGS), who = oneOf(rng, NAMES), other = to === 100 ? near(n, 10) : near(n, 100);
    const ends = [`From ${n} back to ${lo} is ${n - lo}.`, `From ${n} up to ${hi} is ${hi - n}.`, `${Math.min(n - lo, hi - n)} is less than ${Math.max(n - lo, hi - n)}, so ${n} is closest to ${x}.`];
    // the other end, the middle, the wrong place (tens for hundreds), one too far
    return { topic: NEAREST, text: `${who} ${does} ${n} ${thing}. Which ${WORD[to]} is ${n} closest to?`, picture: svg(numberLine(lo, hi, marks ? 10 : 1, [lo, hi], { arrow: n }), LINE),
      ...all(rng, x, [far, ...(other % to && other !== n ? [other] : []), lo + to / 2, x === lo ? lo - to : hi + to]), steps: ends,
      explain: svg(numberLine(lo, hi, marks ? 10 : 2, [lo, hi], { hops: [[lo, n, n - lo], [n, hi, hi - n]], extra: [n] }), LINE) };
  }
  // Four numbers, one of them close to the ten or hundred
  function closest(rng, to, target, gaps) {
    const [best, ...rest] = gaps, sides = shuffle(rng, [1, 1, -1, -1]), nums = [best, ...rest].map((g, i) => target + sides[i] * g), x = nums[0], up = [...nums].sort((a, b) => a - b), from = target - to, end = target + to;
    return { topic: NEAREST, text: `Which number is closest to ${target}?`, picture: svg(numberLine(from, end, 20, [from, target, end]), LINE), ...all(rng, x, nums.slice(1)),
      steps: [`Find how far each number is from ${target}.`, ...up.map(n => `${n} is ${Math.abs(n - target)} away.`), `${x} is the closest.`], explain: svg(numberLine(from, end, 20, [from, target, end], { hops: [[Math.min(x, target), Math.max(x, target), best]], extra: [x] }), LINE) };
  }
  // Not near a five or a fifty, where it is hard to see
  const ones = rng => oneOf(rng, [1, 2, 3, 4, 6, 7, 8, 9]), tens = rng => oneOf(rng, [1, 2, 3, 4, 6, 7, 8, 9]) * 10;
  function nearest(rng, level) {
    if (level === 1) return rng() < .65 ? between(rng, 10, int(rng, 1, 8) * 10 + ones(rng), true) : closest(rng, 10, int(rng, 2, 9) * 10, [int(rng, 1, 2), int(rng, 4, 5), int(rng, 6, 7), int(rng, 8, 9)]);
    if (level === 2) return rng() < .5 ? between(rng, 100, int(rng, 1, 8) * 100 + tens(rng), true) : between(rng, 10, int(rng, 10, 98) * 10 + ones(rng), true);
    const kind = rng();
    if (kind < .4) return between(rng, 100, int(rng, 1, 8) * 100 + int(rng, 1, 9) * 10 + ones(rng), false); // 351 to 359 look like the middle, so look at the tens
    if (kind < .65) return closest(rng, 100, int(rng, 2, 8) * 100, [int(rng, 5, 14), int(rng, 22, 35), int(rng, 42, 55), int(rng, 65, 90)]);
    // Turned around: the hundred is known, the number is not
    const x = int(rng, 2, 8) * 100, side = rng() < .5 ? 1 : -1, n = x + side * int(rng, 21, 44), wrong = [x + side * int(rng, 56, 79), x - side * int(rng, 56, 79), x + side * int(rng, 105, 140)];
    return { topic: NEAREST, text: `${oneOf(rng, NAMES)} thinks of a number. The hundred closest to it is ${x}. Which number could it be?`, picture: svg(numberLine(x - 100, x + 100, 2, [x - 100, x, x + 100]), LINE), ...all(rng, n, wrong),
      steps: [`Halfway from ${x - 100} to ${x} is ${x - 50}. Halfway from ${x} to ${x + 100} is ${x + 50}.`, `The number has to be between ${x - 50} and ${x + 50}.`, `Only ${n} is there.`], explain: svg(numberLine(x - 100, x + 100, 4, [x - 100, x, x + 100], { band: [x - 50, x + 50], extra: [n] }), LINE) };
  }

  // ---------- About how many ----------
  const JAR = colour => path('M-34 -36V-28Q-48 -22 -48 -8V36Q-48 50 -34 50H34Q48 50 48 36V-8Q48 -22 34 -28V-36Z', ['#e6f4f8', '#6d94a6'], 3) + rect(-38, -48, 76, 14, colour, 'stroke-width="3" rx="4"');
  // Jars with a number on each
  const jars = nums => beside(nums.map((n, i) => pic(120, 112, at(60, 54, JAR(BRIGHT[i % BRIGHT.length]) + rect(-40, -10, 80, 40, [PAPER, INK], 'stroke-width="2.5" rx="8"') + label(0, 10, n, 28, 'class="tag"')))), 22);
  const EASY = (n, to) => n % to ? `${n} is close to ${near(n, to)}.` : `${n} is already easy.`;
  // The wrong answers that children really get come first, then others. All of them stay far away, so no other one is close.
  const far = (rng, x, real, to) => all(rng, x, [...new Set([...real, ...shuffle(rng, [x + 2 * to, x - 2 * to, x + 3 * to]), x + 4 * to])].filter(v => v > 0 && Math.abs(v - x) >= 2 * to));
  // A number that is close to a ten or hundred but not on it
  const by = (rng, x, most) => x + (rng() < .5 ? -1 : 1) * int(rng, 1, most);

  // Dots with a ring around ten of them
  function dots(rng) {
    const groups = oneOf(rng, [3, 4, 5, 6]), n = groups * 10 + int(rng, -1, 1), colour = oneOf(rng, [SKY, CORAL, TEAL, PLUM]), S = 19, W = 5 * S + 14, H = 2 * S + 16, cols = groups > 4 ? 3 : 2;
    const spots = range(n, i => { const g = Math.min(Math.floor(i / 10), groups - 1), k = i - g * 10, c = k % 5, r = k > 9 ? 2 : Math.floor(k / 5); return [g % cols * W + 18 + c * S + int(rng, -3, 3), Math.floor(g / cols) * H + 18 + r * S - (k > 9 ? 4 : 0) + int(rng, -2, 2)]; });
    const ring = g => rect(g % cols * W + 4, Math.floor(g / cols) * H + 4, W - 6, H - 6, ['none', AGAIN], 'stroke-width="3" rx="16" stroke-dasharray="7 5" class="ring"');
    const draw = rings => svg(pic(cols * W + 4, Math.ceil(groups / cols) * H + 12, spots.map(([x, y]) => circle(x, y, 6.5, colour, 'stroke-width="2" class="dot"')).join('') + range(rings, ring).join('')), 'Dots, with a ring around ten of them'), x = groups * 10;
    return { topic: ABOUT, text: 'The ring has 10 dots in it. About how many dots are there in all?', picture: draw(1), ...far(rng, x, [], 10),
      steps: ['Do not count every dot. Look for more groups as big as the ring.', `There are about ${groups} groups of 10.`, `${groups} × 10 = ${x}, so there are about ${x} dots.`], explain: draw(groups) };
  }
  // hops from 0 to the estimate, one after the other
  function hopLine(end, jumps, extra) {
    let from = 0;
    const hops = jumps.map(j => { const hop = [Math.min(from, from + j), Math.max(from, from + j), `${j < 0 ? '−' : '+'}${Math.abs(j)}`]; from += j; return hop; });
    return svg(numberLine(0, end, 10, [0, end], { hops, extra: [extra] }), LINE);
  }
  const round = (n, to) => Math.ceil(n / to) * to;

  function add(rng, to) {
    const p = int(rng, 2, 5), r = int(rng, p === 5 ? 1 : 2, 4), most = to === 10 ? 2 : 12, a = by(rng, p * to, most), b = by(rng, r * to, most), x = (p + r) * to, [thing] = oneOf(rng, THINGS.slice(0, 3)), who = oneOf(rng, NAMES);
    return { topic: ABOUT, text: `${who} has two jars of ${thing}. Do not work it out exactly. About how many ${thing} are there in all?`, picture: svg(jars([a, b]), 'Two jars with numbers'),
      ...far(rng, x, [Math.abs(p - r) * to, p * to], to), // took away, or used only one jar
      steps: [EASY(a, to), EASY(b, to), `${p * to} + ${r * to} = ${x}, so there are about ${x}.`], explain: hopLine(10 * to, [p * to, r * to], x) };
  }
  function take(rng, to) {
    const p = int(rng, 6, 9), r = int(rng, 2, p - 3), most = to === 10 ? 2 : 12, a = by(rng, p * to, most), b = by(rng, r * to, most), x = (p - r) * to, who = oneOf(rng, NAMES), thing = oneOf(rng, ['stickers', 'beads', 'footy cards']);
    return { topic: ABOUT, text: `${who} has ${a} ${thing} and gives away ${b}. Do not work it out exactly. About how many are left?`, picture: svg(jars([a]), 'A jar with a number'),
      ...far(rng, x, [(p + r) * to, p * to], to), // added, or took nothing away
      steps: [EASY(a, to), EASY(b, to), `${p * to} − ${r * to} = ${x}, so there are about ${x} left.`], explain: hopLine(10 * to, [p * to, -r * to], x) };
  }
  // The same number again and again
  function times(rng) {
    const k = int(rng, 3, 5), p = int(rng, 2, 5), n = by(rng, p * 10, 1), x = k * p * 10, [thing] = oneOf(rng, THINGS.slice(0, 3));
    return { topic: ABOUT, text: `Each jar has ${n} ${thing}. Do not work it out exactly. About how many ${thing} are there in all?`, picture: svg(jars(range(k, () => n)), 'Jars with numbers'),
      ...far(rng, x, [p * 10, (k + p) * 10], p * 10), // used one jar, or added the two numbers
      steps: [EASY(n, 10), `There are ${k} jars: ${k} × ${p * 10} = ${x}.`, `So there are about ${x}.`], explain: hopLine(round(x, 100), range(k, () => p * 10), x) };
  }
  // Four children, one answer that cannot be right: the tens and ones just written next to each other, or the wrong sum
  function silly(rng, level) {
    const to = level === 3 ? 100 : 10, plus = rng() < .5, p = plus ? int(rng, 2, 5) : int(rng, 6, 9), r = plus ? int(rng, 2, 4) : int(rng, 2, 3);
    const a = by(rng, p * to, level === 3 ? 9 : 2), b = by(rng, r * to, level === 3 ? 9 : 2), exact = plus ? a + b : a - b, x = (plus ? p + r : p - r) * to, other = plus ? a - b : a + b, slip = to === 10 ? 1 : 10;
    const bad = plus && rng() < .5 ? exact * 10 + int(rng, 0, 9) : Math.abs(other - exact) >= 3 * to ? Math.abs(other) : exact * 10;
    const who = some(rng, NAMES, 4), near = [exact, exact + slip, exact - slip], said = shuffle(rng, [bad, ...near]), answer = said.indexOf(bad), sumText = `${a} ${plus ? '+' : '−'} ${b}`;
    const card = pic(200, 64, rect(2, 2, 196, 60, SUN, 'stroke-width="3" rx="12"') + label(100, 32, sumText, 32, 'class="task"'));
    const bubbles = beside(who.map((w, i) => pic(100, 96, path('M12 2H88Q98 2 98 12V46Q98 56 88 56H58L50 68L42 56H12Q2 56 2 46V12Q2 2 12 2Z', [PAPER, INK], 3) + label(50, 29, said[i], 26, `class="said" data-name="${w}"`) + label(50, 82, w, 20))), 14);
    const picture = more => svg(pic(464, 184, at(132, 4, card.body) + at((464 - bubbles.w) / 2, 80, bubbles.body) + (more ? rect((464 - bubbles.w) / 2 + answer * 114 - 5, 76, 110, 103, ['none', AGAIN], 'stroke-width="4" rx="14" stroke-dasharray="8 6"') : '')), 'A sum, and what four children say');
    return { topic: ABOUT, text: 'Four children work out this sum. One answer is much too big or too small. Whose answer cannot be right?', picture: picture(false), choices: who.map(text => ({ text })), answer,
      steps: [EASY(a, to), EASY(b, to), `${p * to} ${plus ? '+' : '−'} ${r * to} = ${x}, so the answer is about ${x}.`, `${bad} is much too ${bad > x ? 'big' : 'small'}.`], explain: picture(true) };
  }
  function about(rng, level) {
    const kind = rng();
    if (level === 1) return kind < .5 ? dots(rng) : add(rng, 10);
    if (level === 2) return kind < .3 ? add(rng, 10) : kind < .65 ? take(rng, 10) : silly(rng, 2);
    return kind < .25 ? add(rng, 100) : kind < .5 ? take(rng, 100) : kind < .75 ? times(rng) : silly(rng, 3);
  }

  // codes, topics: see pictures.js. mt_own_nearest is not on the map, so it has an id of our own.
  const KINDS = [
    { id: 'nearest', name: '最接近哪个十、哪个百', codes: ['AC9M2N01', 'AC9M3N01'], topics: [NEAREST], make: nearest },
    { id: 'about', name: '大约是多少', codes: ['AC9M2N04', 'AC9M3N05'], topics: [ABOUT], make: about },
  ];
  return { KINDS };
})();

if (typeof module !== 'undefined') module.exports = ESTIMATE;
