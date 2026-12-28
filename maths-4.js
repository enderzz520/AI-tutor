// Ten more kinds of maths questions, for a child who is ready to go on after pictures.js. Made for the daily practice (see topics.js) and maths-4.html.
// A question looks the same as in pictures.js: { topic, text, picture, choices or unit, answer, strip, steps, explain }, and the drawings use the same tools.
// The words never say which school year this is: a child reads them. Typed answers have 3 digits at most, like the keys on the page.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js') });
const MATHS_4 = (() => {
  const { numberLine, texts, pics, bars, titled, int, oneOf, range, sum, shuffle, some, NAMES, INK, PAPER, AGAIN, SKY, LEAF, SUN, CORAL, PLUM, TEAL, PINK, BRIGHT, pic, svg, at, beside, below, rect, circle, line, path, poly, label } = PICTURES.TOOLS;
  const T = {
    place: 'mt_jY7uf0Cb7o', numbers: 'mt_lC_Q5mSL_I', tables: 'mt_K5jM7vlVhA', times: 'mt_18fK9sQdIz', left: 'mt_MCu_SNg_OW', parts: 'mt_ndGqFPWyen', equal: 'mt_Ep7TDFuYUa', tenths: 'mt_YzM5goBctT', decimals: 'mt_TqDq6jyOmL',
    around: 'mt_wE7-Gs9ENL', area: 'mt_y1n0Zwhoca', turn: 'mt_8OAGVdeTJ_', angles: 'mt_h0CVtqI2xo', clock: 'mt_4m8BimI4G5', addTimes: 'mt_AR-K72OIIO', twoSteps: 'mt_CDa5AVakLE', manySteps: 'mt_p-nbe0w_lf',
  };
  const two = rng => some(rng, NAMES, 2), colour = rng => oneOf(rng, [SKY, LEAF, SUN, CORAL, PLUM, TEAL, PINK]);
  const words = (rng, right, wrong) => texts(rng, String(right), wrong.map(String).filter(w => w !== 'NaN'));
  const plain = (w, h) => rect(0, 0, w, h, ['none', 'none']); // empty room, so small drawings are not blown up

  // ---------- Numbers with four digits ----------
  const PLACES = ['Thousands', 'Hundreds', 'Tens', 'Ones'], WORTH = [1000, 100, 10, 1], DISC = [CORAL, SKY, LEAF, SUN];
  const number = d => sum(d.map((n, i) => n * WORTH[i])), named = (n, i) => `${n} ${PLACES[i].toLowerCase().slice(0, n === 1 ? -1 : undefined)}`;
  // Discs in four columns. One disc is worth what is written on it. tell writes the value under each column.
  function chart(d, tell) {
    const W = 126, rows = Math.max(3, Math.ceil(Math.max(...d) / 3)), h = 40 + rows * 40, H = h + (tell ? 36 : 0);
    return pic(4 * W + 4, H + 4, d.map((n, i) => at(2 + i * W, 2, rect(0, 0, W, h, [PAPER, INK], 'stroke-width="2.5"') + rect(0, 0, W, 32, [DISC[i][0], INK], 'stroke-width="2.5"') + label(W / 2, 16, PLACES[i], 19)
      + range(n, k => { const x = 23 + k % 3 * 40, y = 53 + Math.floor(k / 3) * 40; return `<g class="disc" data-worth="${WORTH[i]}">${circle(x, y, 18, DISC[i], 'stroke-width="2"')}${label(x, y, WORTH[i], i ? 15 : 13)}</g>`; }).join('')
      + (tell ? label(W / 2, h + 19, n * WORTH[i], 22, `fill="${AGAIN}"`) : ''))).join(''));
  }
  const CHART = 'Counters in thousands, hundreds, tens and ones';
  // The digits of a number in boxes under the names of the places. on: the one that is asked about
  const digits = (d, on = -1) => pic(420, 124, d.map((n, i) => at(4 + i * 104, 4, label(50, 13, PLACES[i], 18) + rect(4, 32, 92, 80, i === on ? SUN : [PAPER, INK], `stroke-width="${i === on ? 5 : 3}" rx="10"`) + label(50, 73, n, 46, `class="digit${i === on ? ' on' : ''}"`))).join(''));
  const spread = d => d.map((n, i) => n * WORTH[i]).filter(Boolean).join(' + ');
  const swap = (d, i, j) => { const e = [...d]; [e[i], e[j]] = [e[j], e[i]]; return e; };
  const adds = d => [...d.map((n, i) => n ? `${named(n, i)}: ${n * WORTH[i]}.` : '').filter(Boolean), `Put the parts together: ${spread(d)} = ${number(d)}.`];

  function place(rng, level) {
    if (level === 1) {
      const d = some(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
      if (rng() < .5) {
        const e = d.map(n => Math.ceil(n * .6)); // fewer counters
        const n = number(e), near = [swap(e, 0, 1), swap(e, 1, 2), swap(e, 2, 3), swap(e, 0, 3)].map(number);
        return { topic: T.place, text: 'What number do the counters show?', picture: svg(chart(e), CHART), ...words(rng, n, [...shuffle(rng, near.filter(x => x !== n)), n + 100, n + 1000, n + 10]), steps: adds(e), explain: svg(chart(e, true), CHART) };
      }
      const i = int(rng, 0, 3), right = d[i] * WORTH[i];
      return { topic: T.place, text: `Look at the ${d[i]} in ${number(d)}. How much is it worth?`, picture: svg(digits(d, i), 'A number with one digit marked'), ...words(rng, right, shuffle(rng, WORTH.map(w => d[i] * w).filter(x => x !== right))),
        steps: [`The ${d[i]} is in the ${PLACES[i].toLowerCase()} place.`, `${d[i]} × ${WORTH[i]} = ${right}.`], explain: svg(digits(d, i), 'The number with its places') };
    }
    if (level === 2) { // one of the middle places is empty
      const d = [int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 6)], gap = int(rng, 1, 2);
      d[gap] = 0;
      const n = number(d), closed = Number(d.filter(Boolean).join('')), moved = number(swap(d, gap, gap + 1)), before = number(swap(d, gap, gap - 1));
      if (rng() < .5) return { topic: T.place, text: 'What number do the counters show? One place is empty.', picture: svg(chart(d), CHART), ...words(rng, n, [closed, moved, before === n ? n + 1000 : before, n + 1, n + 100]), steps: [...adds(d), `Write 0 in the ${PLACES[gap].toLowerCase()} place.`], explain: svg(chart(d, true), CHART) };
      const right = spread(d), e = [...d];
      return { topic: T.place, text: `Which sum makes ${n}?`, picture: svg(digits(d), 'A number with four digits'), ...words(rng, right, [spread(swap(e, gap, gap + 1)), spread(swap(e, gap, gap - 1)), spread(d.filter(Boolean).length === 3 ? [0, ...d.filter(Boolean)] : d), spread([d[0] + 1, ...d.slice(1)])]),
        steps: [`The ${PLACES[gap].toLowerCase()} place is 0, so nothing is added for it.`, ...adds(d).slice(-1)], explain: svg(chart(d, true), CHART) };
    }
    if (rng() < .5) { // more than nine in one place
      const i = int(rng, 1, 2), d = [int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 8)];
      d[i] = int(rng, 11, 15);
      const n = number(d), stuck = Number(d.join('')), lost = n - 10 * WORTH[i], k = d[i] - 10, fair = d.map((x, j) => j === i ? k : j === i - 1 ? x + 1 : x);
      return { topic: T.place, text: `There are ${named(d[i], i)}. What number do all the counters show?`, picture: svg(chart(d), CHART), ...words(rng, n, [lost, stuck, n + 10 * WORTH[i], n + WORTH[i]]),
        steps: [`10 ${PLACES[i].toLowerCase()} make 1 ${PLACES[i - 1].toLowerCase().slice(0, -1)}.`, `So ${named(d[i], i)} make 1 ${PLACES[i - 1].toLowerCase().slice(0, -1)} and ${named(k, i)}.`, `Put the new ${PLACES[i - 1].toLowerCase().slice(0, -1)} with the others. Add them: ${spread(fair)} = ${n}.`], explain: svg(chart(fair, true), CHART) };
    }
    const th = int(rng, 1, 9), h = int(rng, 1, 9), tens = rng() < .5, d = tens ? [0, th, h, 0] : [th, h, 0, 0], n = number(d), one = tens ? 'ten' : 'hundred', big = tens ? 'hundred' : 'thousand';
    return { topic: T.place, text: `How many ${one}s make ${n}?`, picture: svg(digits(d), 'A number with four digits'), unit: `${one}s`, answer: th * 10 + h,
      steps: [`1 ${big} is 10 ${one}s, so ${th} ${big}${th > 1 ? 's are' : ' is'} ${th * 10} ${one}s.`, `Add the ${h} ${one}${h > 1 ? 's' : ''}: ${th * 10} + ${h} = ${th * 10 + h}.`], explain: svg(chart(d, true), CHART) };
  }

  function numbers(rng, level) {
    if (level === 1) { // the same first digit in two of them
      const a = int(rng, 2, 8), [p, q, r] = some(rng, range(9, i => i + 1), 3), most = rng() < .5, d = [[a, p, q, r], [a, q, r, p], [a, r, p, q], [a + (most ? -1 : 1), 9 - (most ? 0 : 8), int(rng, 1, 8), int(rng, 1, 8)]];
      const list = d.map(number), x = (most ? Math.max : Math.min)(...list), mine = d[list.indexOf(x)], sorted = [...list].sort((m, n) => m - n);
      return { topic: T.numbers, text: `Which number is the ${most ? 'biggest' : 'smallest'}?`, picture: '', ...words(rng, x, list.filter(n => n !== x)),
        steps: [`Look at the thousands first. ${most ? 'The most' : 'The fewest'} is ${mine[0]} thousands.`, 'When the thousands are the same, look at the hundreds.', `From smallest to biggest: ${sorted.join(', ')}.`], explain: svg(digits(mine), 'The answer with its places') };
    }
    if (level === 2) {
      const from = int(rng, 1, 8) * 1000, k = oneOf(rng, [2, 3, 4, 6, 7, 8]), x = from + k * 100;
      return { topic: T.numbers, text: 'What number is the arrow pointing to?', picture: svg(numberLine(from, from + 1000, 10, [from, from + 1000], { arrow: x }), 'A number line'), ...words(rng, x, shuffle(rng, [from + k * 10, from + k, from + (10 - k) * 100, x + 1000]).filter(n => n !== x)),
        steps: [`From ${from} to ${from + 1000} there are 10 equal jumps. Each jump is 100.`, `Count ${k} jumps from ${from}: ${from} + ${k * 100} = ${x}.`], explain: svg(numberLine(from, from + 1000, 10, [from, from + 1000], { extra: [x] }), 'The number line with the answer') };
    }
    const mid = int(rng, 2, 9) * 1000, far = shuffle(rng, [int(rng, 2, 4) * 10, int(rng, 6, 9) * 10, int(rng, 11, 19) * 10, int(rng, 21, 40) * 10]), least = Math.min(...far), under = rng() < .5; // the closest one is often on the other side
    const list = far.map(f => f === least ? mid + (under ? -f : f) : mid + (rng() < .5 ? -f : f)), x = list[far.indexOf(least)];
    return { topic: T.numbers, text: `Which number is closest to ${mid}?`, picture: '', ...words(rng, x, list.filter(n => n !== x)),
      steps: ['Find how far away each number is.', ...list.map((n, i) => `${Math.max(n, mid)} − ${Math.min(n, mid)} = ${far[i]}.`), `The shortest way is ${least}, so it is ${x}.`], explain: svg(numberLine(mid - 500, mid + 500, 10, [mid - 500, mid + 500], { extra: [mid], band: [Math.min(x, mid), Math.max(x, mid)] }), `A number line with ${mid} in the middle`) };
  }

  // ---------- Times tables ----------
  const dots = (rows, each, from, c1, c2) => pic(each * 34 + 12, rows * 34 + 12, range(rows, r => range(each, k => circle(23 + k * 34, 23 + r * 34, 12, r < from ? c1 : c2, 'stroke-width="2.5" class="dot"')).join('')).join(''));
  const ROWS = 'Rows of dots with the same number in each row';
  const BOX = [['box', 'boxes', 'pencils'], ['tray', 'trays', 'cupcakes'], ['bag', 'bags', 'shells'], ['shelf', 'shelves', 'books'], ['team', 'teams', 'children']];
  const holders = (n, words, c = SUN) => { const per = n > 5 ? Math.ceil(n / 2) : n, row = k => beside(range(k, () => pic(78, 62, `<g class="holder">${rect(3, 3, 72, 56, c, 'stroke-width="3" rx="10"')}${label(39, 31, words, 27)}</g>`)), 10); return n > 5 ? below([row(per), row(n - per)], 10) : row(n); };
  function tables(rng, level) {
    if (level === 1) { // from an easy fact to the next one
      const each = int(rng, 6, 9), easy = oneOf(rng, [5, 10]), g = easy === 5 ? oneOf(rng, [6, 7]) : 9, n = g * each, more = g - easy, C = colour(rng);
      return { topic: T.tables, text: `${easy} rows of ${each} make ${easy * each}. How many dots are in ${g} rows of ${each}?`, picture: svg(dots(g, each, Math.min(easy, g), C, easy === 5 ? (C === SUN ? SKY : SUN) : C), ROWS), unit: 'dots', answer: n,
        steps: easy === 5 ? [`Start with the 5 rows you know: 5 × ${each} = ${5 * each}.`, `${g} rows is ${more} more row${more > 1 ? 's' : ''}: ${more} × ${each} = ${more * each}.`, `${5 * each} + ${more * each} = ${n}.`] : [`Start with 10 × ${each} = ${10 * each}.`, `9 rows is one row less: ${10 * each} − ${each} = ${n}.`],
        explain: svg(titled(dots(g, each, easy === 5 ? 5 : 9, C, SUN), `${g} × ${each} = ${n}`), ROWS) };
    }
    let a, b;
    do { a = int(rng, 3, 9); b = int(rng, 6, 9); } while (a === 5);
    const n = a * b, [one, many, things] = oneOf(rng, BOX), split = a > 5 ? 5 : 2;
    const way = [`Break the ${a} into ${split} and ${a - split}: ${split} × ${b} = ${split * b} and ${a - split} × ${b} = ${(a - split) * b}.`, `${split * b} + ${(a - split) * b} = ${n}, so ${a} × ${b} = ${n}.`];
    if (level === 2) return { topic: T.tables, text: `There are ${a} ${many}. Every ${one} has ${b} ${things}. How many ${things} are there altogether?`, picture: svg(holders(a, b), `${a} ${many} with a number on each`), unit: things, answer: n, steps: [`${a} ${many} with ${b} in each is ${a} × ${b}.`, ...way], explain: svg(titled(dots(a, b, split, SKY, SUN), `${a} × ${b} = ${n}`), ROWS) };
    if (rng() < .5) return { topic: T.tables, text: `${n} ${things} go into ${many}. Every ${one} has ${b} ${things}. How many ${many} are there?`, picture: svg(beside([pic(120, 70, rect(3, 3, 114, 64, SKY, 'stroke-width="3" rx="10"') + label(60, 35, n, 36, 'class="total"')), holders(1, b)], 40), 'The number altogether, and the number in one group'), unit: many, answer: a, steps: [`Ask: what times ${b} makes ${n}?`, `${a} × ${b} = ${n}, so ${n} ÷ ${b} = ${a}.`], explain: svg(titled(holders(a, b), `${a} × ${b} = ${n}`), `${a} ${many} with ${b} in each`) };
    const card = x => pic(74, 78, rect(3, 3, 68, 72, x === '?' ? [PAPER, INK] : SUN, `stroke-width="3" rx="10" ${x === '?' ? 'stroke-dasharray="7 6"' : ''}`) + label(37, 39, x, 34, 'class="card"')), sign = x => pic(26, 78, label(13, 39, x, 34, 'class="card"'));
    const show = x => beside([card(b), sign('×'), card(x), sign('='), card(n)], 6);
    return { topic: T.tables, text: 'What number is missing?', picture: svg(show('?'), 'A times sum with one number missing'), unit: '', answer: a, steps: [`Ask: how many ${b}s make ${n}?`, `Start from ${split} × ${b} = ${split * b}. Then ${a - split} more: ${n}.`, `So ${b} × ${a} = ${n}.`], explain: svg(show(a), 'The whole sum') };
  }

  // ---------- Times one digit ----------
  // A rectangle cut into hundreds, tens and ones: how wide each part is, and how much is in it.
  function slab(n, by, tell) {
    const own = [Math.floor(n / 100) * 100, Math.floor(n / 10) % 10 * 10, n % 10].filter(Boolean), W = own.map(p => p >= 100 ? 210 : p >= 10 ? 150 : 90);
    let x = 56;
    return pic(sum(W) + 62, 146, label(28, 92, `×${by}`, 28, 'class="by"') + own.map((p, i) => { const from = x; x += W[i]; return label(from + W[i] / 2, 18, p, 26, 'class="part-of"') + rect(from, 40, W[i], 102, [SKY, LEAF, SUN][3 - own.length + i], 'stroke-width="3"') + label(from + W[i] / 2, 91, tell ? p * by : '?', 28); }).join(''));
  }
  const SLAB = 'A rectangle cut into parts, one part for each place';
  const RIDES = [['bus', 'buses', 'seats'], ['train carriage', 'train carriages', 'seats'], ['box', 'boxes', 'crayons'], ['jar', 'jars', 'buttons'], ['album', 'albums', 'photos']];
  function times(rng, level) {
    let n, by;
    do {
      n = level === 1 ? int(rng, 12, 34) : level === 2 ? int(rng, 23, 98) : int(rng, 112, 332); by = level === 1 ? int(rng, 3, 5) : level === 2 ? int(rng, 4, 9) : int(rng, 3, 8);
    } while (n % 10 === 0 || n * by > 999 || level > 1 && n % 10 * by < 10 || level === 3 && Math.floor(n / 10) % 10 * by < 10 && Math.floor(n / 10) % 10);
    const [one, many, things] = oneOf(rng, RIDES), own = [Math.floor(n / 100) * 100, Math.floor(n / 10) % 10 * 10, n % 10].filter(Boolean), made = own.map(p => p * by);
    const steps = [`Break ${n} into easy parts: ${own.join(' + ')}.`, ...own.map(p => `${p} × ${by} = ${p * by}.`), `Add them: ${made.join(' + ')} = ${n * by}.`], explain = svg(slab(n, by, true), SLAB), picture = svg(slab(n, by), SLAB);
    if (level === 2 && rng() < .4) { // which way is right
      const [t, o] = own;
      return { topic: T.times, text: `Which one is the same as ${n} × ${by}?`, picture, ...words(rng, `${t} × ${by} + ${o} × ${by}`, [`${t} × ${by} + ${o}`, `${t} + ${o} × ${by}`, `${t / 10} × ${by} + ${o} × ${by}`]), steps: [`${n} is ${t} + ${o}. Both parts are taken ${by} times.`, `${t} × ${by} = ${t * by} and ${o} × ${by} = ${o * by}.`, `Together that is ${n * by}.`], explain };
    }
    return { topic: T.times, text: `One ${one} has ${n} ${things}. How many ${things} do ${by} ${many} have?`, picture, unit: things, answer: n * by, steps, explain };
  }

  // ---------- Some are left over ----------
  const SHARE = [['apples', 'baskets', 'basket'], ['stickers', 'cards', 'card'], ['marbles', 'jars', 'jar'], ['eggs', 'nests', 'nest'], ['beads', 'bowls', 'bowl']];
  const loose = (n, c) => { const per = Math.min(8, Math.ceil(n / 2)), rows = Math.ceil(n / per); return pic(per * 40 + 8, rows * 40 + 8, range(n, i => circle(24 + i % per * 40, 24 + Math.floor(i / per) * 40, 15, c, 'stroke-width="2.5" class="thing"')).join('')); };
  // Full groups, and the ones that are left with a dashed line around them
  function groups(g, each, left, c) {
    const per = Math.min(each, each > 6 ? 5 : 3), box = (n, dashed) => { const p = pic(per * 26 + 14, Math.ceil(each / per) * 26 + 14, rect(2, 2, per * 26 + 10, Math.ceil(each / per) * 26 + 10, dashed ? ['none', AGAIN] : [PAPER, INK], `stroke-width="3" rx="9" ${dashed ? 'stroke-dasharray="7 6"' : ''}`) + range(n, i => circle(20 + i % per * 26, 20 + Math.floor(i / per) * 26, 10, c, 'stroke-width="2"')).join('')); return p; };
    const list = [...range(g, () => box(each)), ...(left ? [titled(box(left, true), 'left', 60)] : [])], cols = Math.min(5, list.length);
    return below(range(Math.ceil(list.length / cols), r => beside(list.slice(r * cols, r * cols + cols), 12)), 12);
  }
  const LEFT = 'Equal groups, and the ones that are left over';
  function leftOver(rng, level) {
    const c = colour(rng), who = oneOf(rng, NAMES);
    let d, q, r;
    if (level === 1) {
      do { d = int(rng, 3, 5); q = int(rng, 2, 6); r = int(rng, 1, d - 1); } while (d * q + r > 24 || r === q);
      const n = d * q + r, [things, many, one] = oneOf(rng, SHARE), ask = rng() < .6;
      return { topic: T.left, text: `${who} shares these ${n} ${things} into ${d} ${many}. Every ${one} gets the same number. ${ask ? `How many ${things} are left over?` : `How many ${things} are in each ${one}?`}`, picture: svg(loose(n, c), `${n} ${things}`), unit: things, answer: ask ? r : q,
        steps: [`${d} × ${q} = ${d * q}. That is as close to ${n} as you can get.`, `So there are ${q} in each ${one}.`, `${n} − ${d * q} = ${r}, so ${r} ${r > 1 ? 'are' : 'is'} left over.`], explain: svg(groups(d, q, r, c), LEFT) };
    }
    const tags = (n, d, a, b) => svg(beside([pic(150, 100, rect(3, 3, 144, 64, SKY, 'stroke-width="3" rx="10"') + label(75, 35, n, 36, 'class="total"') + label(75, 84, a, 19)), pic(150, 100, rect(3, 3, 144, 64, SUN, 'stroke-width="3" rx="10"') + label(75, 35, d, 36, 'class="size"') + label(75, 84, b, 19))], 30), 'The number altogether, and the number in one group');
    if (level === 2) {
      do { d = int(rng, 3, 9); q = int(rng, 4, 9); r = int(rng, 1, d - 1); } while (d === 5 && rng() < .7 || r === q);
      const n = d * q + r, ask = rng() < .5, [things, many, one] = oneOf(rng, [['pencils', 'packs', 'pack'], ['bread rolls', 'bags', 'bag'], ['tennis balls', 'tubs', 'tub']]);
      return { topic: T.left, text: `${who} has ${n} ${things} and puts ${d} in every ${one}. ${ask ? `How many full ${many} can ${who} make?` : `When no more ${many} can be filled, how many ${things} are left over?`}`, picture: tags(n, d, 'altogether', `in one ${one}`), unit: ask ? many : things, answer: ask ? q : r,
        steps: [`Count in ${d}s and stop before ${n}: ${q} × ${d} = ${q * d}.`, `So there are ${q} full ${many}.`, `${n} − ${q * d} = ${r} left over.`], explain: svg(groups(q, d, r, c), LEFT) };
    }
    do { d = int(rng, 4, 9); q = int(rng, 3, 8); r = int(rng, 1, d - 1); } while (r === d - r || q === d - r);
    const n = d * q + r;
    if (rng() < .6) {
      const [say, unit, ask, one] = oneOf(rng, [[`A boat holds ${d} people. ${n} people want to cross at the same time.`, 'boats', 'How many boats do they need?', 'boat'], [`${n} children go to camp. A tent holds ${d} children.`, 'tents', 'How many tents do they need?', 'tent'], [`${who} has ${n} photos to put in a book. A page holds ${d} photos.`, 'pages', `How many pages does ${who} need for all of them?`, 'page']]);
      return { topic: T.left, text: `${say} ${ask}`, picture: tags(n, d, 'altogether', `${unit === 'pages' ? 'on' : 'in'} one ${one}`), unit, answer: q + 1, steps: [`${q} × ${d} = ${q * d}, so ${q} ${unit} are full.`, `${n} − ${q * d} = ${r}. ${r > 1 ? 'They need' : 'That one needs'} a place too.`, `${q} + 1 = ${q + 1} ${unit}.`], explain: svg(groups(q, d, r, c), LEFT) };
    }
    return { topic: T.left, text: `${who} has ${n} eggs. A carton holds ${d}. ${who} fills as many as possible. How many more eggs would fill the last carton?`, picture: tags(n, d, 'altogether', 'in one carton'), unit: 'eggs', answer: d - r,
      steps: [`${q} × ${d} = ${q * d}, so ${q} cartons are full.`, `${n} − ${q * d} = ${r} in the last carton.`, `It holds ${d}: ${d} − ${r} = ${d - r} more.`], explain: svg(groups(q, d, r, c), LEFT) };
  }

  // ---------- Fractions ----------
  const strip = (by, on, c, w = 400, h = 58) => pic(w + 6, h + 6, range(by, i => rect(3 + i * w / by, 3, w / by, h, on.includes(i) ? c : [PAPER, INK], `stroke-width="3" class="cell${on.includes(i) ? ' on' : ''}"`)).join(''));
  const PIECE = { 2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 12: 'twelfths' };
  const BAR = 'A bar cut into equal parts, with some parts coloured';
  const TIMES = { 2: [4, 6, 8, 10], 3: [6, 9, 12], 4: [8, 12], 5: [10] };
  const same = (a, b) => a[0] * b[1] === b[0] * a[1];
  function parts(rng, level) {
    const by = oneOf(rng, level === 1 ? [3, 5, 6, 8] : [5, 6, 8, 10]), c = colour(rng);
    let on;
    do on = int(rng, 2, by - 1); while (on * 2 === by);
    const f = (n, d) => `${n}/${d}`, cells = level === 1 ? range(on) : some(rng, range(by), on);
    if (level < 3) {
      const [n, says] = level === 1 ? [on, 'is coloured'] : [by - on, 'is not coloured'];
      return { topic: T.parts, text: `What fraction of the bar ${says}?`, picture: svg(strip(by, cells, c), BAR), ...words(rng, f(n, by), [f(by - n, by), f(n, by - n), f(by - n, n), f(n, by + 1), f(1, by)]),
        steps: [`There are ${by} equal parts, so each part is 1/${by}.`, `${n} ${n > 1 ? 'parts are' : 'part is'} ${level === 1 ? '' : 'not '}coloured: ${f(n, by)}.`], explain: svg(titled(strip(by, cells, c), f(n, by)), BAR) };
    }
    const [A, B] = two(rng), a = int(rng, 1, by - 3), b = int(rng, 1, by - a - 1), left = by - a - b;
    return { topic: T.parts, text: `A pie is cut into ${by} equal slices. ${A} eats ${a} and ${B} eats ${b}. What fraction of the pie is left?`, picture: svg(strip(by, [], c), `Something cut into ${by} equal parts`), ...words(rng, f(left, by), [f(a + b, by), f(left, a + b), f(1, left), f(left + 1, by), f(left - 1 || left + 2, by), f(left, by + 2)]),
      steps: [`They eat ${a} + ${b} = ${a + b} slices.`, `${by} − ${a + b} = ${left} ${left > 1 ? 'slices are' : 'slice is'} left.`, `Each slice is 1/${by}, so ${f(left, by)} is left.`], explain: svg(titled(strip(by, range(left), c), `${f(left, by)} is left`), BAR) };
  }
  function equal(rng, level) {
    const c = colour(rng), by = oneOf(rng, level === 1 ? [2, 3, 4] : level === 2 ? [2, 3, 4, 5] : [3, 4, 5]), on = level === 3 ? int(rng, 2, by - 1) : int(rng, 1, by - 1);
    const more = oneOf(rng, TIMES[by]), k = more / by, n = on * k, cell = (d, x) => strip(d, range(x), c, 200, 66);
    if (level === 1) {
      const other = shuffle(rng, [[more, n + 1], [more, n - 1], [by * 2, on], [by + 1, on], [6, 1], [8, 7], [5, 4]]).filter(([d, x], i, all) => all.findIndex(o => o[0] === d && o[1] === x) === i && x > 0 && x < d && !same([x, d], [on, by]) && Math.abs(x / d - on / by) > .07);
      return { topic: T.equal, text: `This bar is ${on}/${by} coloured. Which bar below has the same amount coloured?`, picture: svg(cell(by, on), BAR), strip: true, ...pics(rng, cell(more, n), other.map(o => cell(...o)), BAR),
        steps: [`The right bar is cut into ${more} equal parts and ${n} are coloured.`, `The coloured part is just as long, so ${on}/${by} = ${n}/${more}.`], explain: svg(below([titled(strip(by, range(on), c), `${on}/${by}`), titled(strip(more, range(n), c), `${n}/${more}`)], 14), 'Two bars with the same amount coloured') };
    }
    const both = tell => below([titled(strip(by, range(on), c), `${on}/${by}`), titled(strip(more, tell ? range(n) : [], c), `${tell ? n : '?'}/${more}`)], 14), steps = [`Cut every part into ${k}. Then ${by} parts become ${more}.`, `The ${on} coloured ${on > 1 ? 'parts become' : 'part becomes'} ${on} × ${k} = ${n}.`, `So ${on}/${by} = ${n}/${more}.`], explain = svg(both(true), 'Two bars with the same amount coloured');
    if (level === 2) return { topic: T.equal, text: `The two bars are the same length. How many ${PIECE[more]} are the same as ${on}/${by}?`, picture: svg(both(false), 'Two bars. The top one is partly coloured'), unit: PIECE[more], answer: n, steps, explain };
    const box = (a, b) => pic(96, 128, label(48, 30, a, 40, 'class="frac"') + line(16, 62, 80, 62, INK, 5) + label(48, 96, b, 40, 'class="frac"')), down = rng() < .5; // down: the missing number is in the smaller fraction
    const card = beside(down ? [box(n, more), pic(36, 128, label(18, 62, '=', 38)), box('?', by)] : [box(on, by), pic(36, 128, label(18, 62, '=', 38)), box('?', more)], 10);
    return { topic: T.equal, text: 'These two fractions are the same size. What number is missing?', picture: svg(card, 'Two fractions with one number missing'), unit: '', answer: down ? on : n,
      steps: down ? [`${more} ÷ ${k} = ${by}, so put every ${k} parts together.`, `${n} ÷ ${k} = ${on}.`, `So ${n}/${more} = ${on}/${by}.`] : steps, explain };
  }

  // ---------- Tenths and hundredths ----------
  const square = (n, c, s = 20) => pic(10 * s + 6, 10 * s + 6, range(100, i => rect(3 + Math.floor(i / 10) * s, 3 + i % 10 * s, s, s, i < n ? c : [PAPER, '#8b98a3'], `stroke-width="1.5" class="hundredth${i < n ? ' on' : ''}"`)).join('') + rect(3, 3, 10 * s, 10 * s, ['none', INK], 'stroke-width="3"'));
  const HUNDRED = 'A square cut into 100 equal parts, with some parts coloured';
  function tenths(rng, level) {
    const c = colour(rng), k = oneOf(rng, [2, 3, 4, 6, 7, 8]);
    if (level === 1) return { topic: T.tenths, text: 'The bar is cut into equal parts. What fraction is coloured?', picture: svg(strip(10, range(k), c), BAR), ...words(rng, `${k}/10`, [`${10 - k}/10`, `${k}/${10 - k}`, `1/${k}`]), steps: ['There are 10 equal parts. Each part is one tenth.', `${k} parts are coloured: ${k} tenths, or ${k}/10.`], explain: svg(titled(strip(10, range(k), c), `${k}/10`), BAR) };
    if (level === 2) {
      const axis = tell => { const X = i => 40 + i * 42; return pic(500, 128, line(20, 66, 480, 66, INK, 4) + range(11, i => line(X(i), i % 10 ? 56 : 50, X(i), i % 10 ? 76 : 82, INK, 3.5, 'class="mark"')).join('') + label(X(0), 104, 0, 24) + label(X(10), 104, 1, 24) + `<g class="arrow" transform="translate(${X(k)} 46)">${path('M0 0L-11 -15H-4V-38H4V-15H11Z', CORAL, 3)}</g>` + (tell ? label(X(k), 104, `${k}/10`, 24, `fill="${AGAIN}"`) : '')); };
      return { topic: T.tenths, text: 'Count in tenths from 0. Where is the arrow pointing?', picture: svg(axis(), 'A line from 0 to 1 with ten equal jumps'), ...words(rng, `${k}/10`, [`${k + 1}/10`, `${10 - k}/10`, `${k}/9`, `1/${k}`]), steps: ['From 0 to 1 there are 10 equal jumps. Each jump is one tenth.', `The arrow is ${k} jumps from 0, so it is at ${k}/10.`], explain: svg(axis(true), 'The line with the answer') };
    }
    if (rng() < .5) {
      const whole = int(rng, 1, 4), left = below([...range(whole, () => strip(10, range(10), c, 400, 30)), strip(10, range(k), c, 400, 30)], 8);
      return { topic: T.tenths, text: `Every bar is one whole, cut into tenths. How many tenths are coloured altogether?`, picture: svg(left, 'Bars cut into tenths'), unit: 'tenths', answer: whole * 10 + k, steps: ['One whole bar is 10 tenths.', `${whole} whole bar${whole > 1 ? 's make' : ' makes'} ${whole} × 10 = ${whole * 10} tenths.`, `${whole * 10} + ${k} = ${whole * 10 + k}.`], explain: svg(titled(left, `${whole * 10} + ${k} = ${whole * 10 + k} tenths`), 'Bars cut into tenths') };
    }
    const n = oneOf(rng, [2, 3, 4, 6, 7, 8, 9]), food = oneOf(rng, ['pies', 'pizzas', 'cakes']), one = food.slice(0, -1);
    return { topic: T.tenths, text: `10 children share ${n} ${food}. Every child gets the same amount. How much does one child get?`, picture: svg(below(range(Math.ceil(n / 5), r => beside(range(Math.min(5, n - r * 5), () => pic(76, 76, circle(38, 38, 33, SUN, 'stroke-width="3.5" class="whole"'))), 10)), 8), `${n} ${food}`), ...words(rng, `${n}/10 of a ${one}`, [`1/${n} of a ${one}`, `10/${n} of a ${one}`, `1/10 of a ${one}`]),
      steps: [`Cut every ${one} into 10 equal slices. One slice is 1/10.`, `Each child gets one slice from every ${one}: ${n} slices.`, `That is ${n}/10 of a ${one}.`], explain: svg(titled(strip(10, range(n), SUN), `${n} slices of 1/10 each`), BAR) };
  }
  function decimals(rng, level) {
    const c = colour(rng);
    if (level === 1) {
      const k = oneOf(rng, [2, 3, 4, 6, 7, 8, 9]);
      return { topic: T.decimals, text: 'This bar is one whole. Which number shows how much is coloured?', picture: svg(strip(10, range(k), c), BAR), ...words(rng, `0.${k}`, [`${k}.0`, `0.0${k}`, k === 9 ? '0.1' : `0.${10 - k}`]), steps: [`There are 10 equal parts and ${k} are coloured: ${k} tenths.`, `Tenths come first after the point: 0.${k}.`], explain: svg(titled(strip(10, range(k), c), `${k}/10 = 0.${k}`), BAR) };
    }
    const dec = n => `0.${String(n).padStart(2, '0').replace(/0$/, '')}`;
    if (level === 2) {
      const small = rng() < .3, n = small ? int(rng, 2, 9) : int(rng, 1, 8) * 10 + int(rng, 1, 9), t = Math.floor(n / 10), o = n % 10;
      return { topic: T.decimals, text: 'The big square is one whole. It has 100 small squares. Which number shows how much is coloured?', picture: svg(beside([pic(60, 10, plain(60, 10)), square(n, c), pic(60, 10, plain(60, 10))], 0), HUNDRED), ...words(rng, dec(n), small ? [`0.${n}`, `${n}.0`, `0.${n}${n}`] : [`${t}.${o}`, o === t ? `0.0${t}` : `0.${o}${t}`, `${n}.0`, `0.0${o}`]),
        steps: [`${n} of the 100 small squares are coloured: ${n}/100.`, small ? `There are 0 tenths and ${n} hundredths: ${dec(n)}.` : `That is ${t} tenth${t > 1 ? 's' : ''} and ${o} hundredth${o > 1 ? 's' : ''}: ${dec(n)}.`], explain: svg(titled(square(n, c), `${n}/100 = ${dec(n)}`), HUNDRED) };
    }
    // more digits do not make it bigger, and neither does a bigger last digit
    const most = rng() < .5, short = rng() < .5, t = int(rng, 3, 8), low = int(rng, 1, 9), last = int(rng, 6, 9);
    const rest = most ? short ? [t * 10, (t - 1) * 10 + last, (t - 2) * 10 + 5, low] : [t * 10 + 2, t * 10, (t - 1) * 10 + last, low] : short ? [low, 10 + last, 20, t * 10 + 5] : [(t - 1) * 10 + last, t * 10, t * 10 + 5, (t + 1) * 10 + 1];
    const nums = rest, x = (most ? Math.max : Math.min)(...nums), sorted = [...nums].sort((a, b) => a - b);
    return { topic: T.decimals, text: `Which number is the ${most ? 'biggest' : 'smallest'}?`, picture: '', ...words(rng, dec(x), shuffle(rng, nums.filter(n => n !== x).map(dec))),
      steps: ['Look at the tenths first. That is the digit after the point.', `In hundredths: ${sorted.map(n => `${dec(n)} is ${n}`).join(', ')}.`, `So the ${most ? 'biggest' : 'smallest'} is ${dec(x)}.`], explain: svg(beside(sorted.map(n => titled(square(n, n === x ? SUN : SKY, 11), dec(n), 60)), 14), 'One square for each number') };
  }

  // ---------- Around and inside ----------
  // Corners in cm, the sides that have a number, and their lengths
  function outline(pts, shown, tell) {
    const s = Math.min(300 / Math.max(...pts.map(p => p[0])), 190 / Math.max(...pts.map(p => p[1]))), P = pts.map(([x, y]) => [x * s + 72, y * s + 34]), w = Math.max(...P.map(p => p[0])) + 72, h = Math.max(...P.map(p => p[1])) + 34, turn = sum(pts.map(([x, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return x * b - a * y; }));
    return pic(w, h, poly(P, tell ? SUN : SKY, 5, 'stroke-linejoin="round" class="shape"') + P.map((p, i) => {
      if (!shown.includes(i) && !tell) return '';
      const q = P[(i + 1) % P.length], flat = p[1] === q[1], out = turn > 0 ? 1 : -1, len = side(pts, i), far = flat ? 18 : 36;
      return label((p[0] + q[0]) / 2 + (flat ? 0 : Math.sign(q[1] - p[1]) * far * out), (p[1] + q[1]) / 2 - (flat ? Math.sign(q[0] - p[0]) * far * out : 0), `${len} cm`, 21, `class="side" ${shown.includes(i) ? '' : `fill="${AGAIN}"`}`);
    }).join(''));
  }
  const side = (pts, i) => { const [a, b] = [pts[i], pts[(i + 1) % pts.length]]; return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); };
  const SHAPE = 'A shape with the lengths of its sides';
  function around(rng, level) {
    let w, h;
    do { w = int(rng, level === 1 ? 4 : 6, level === 1 ? 9 : 15); h = int(rng, 3, 9); } while (w - h < 2);
    const box = [[0, 0], [w, 0], [w, h], [0, h]];
    if (level < 3) {
      const shown = level === 1 ? [0, 1, 2, 3] : [0, 1], n = 2 * (w + h);
      return { topic: T.around, text: level === 1 ? 'An ant walks along every side, all the way around. How far does it walk?' : 'This shape is a rectangle. How far is it all the way around?', picture: svg(outline(box, shown), SHAPE), unit: 'cm', answer: n,
        steps: [level === 1 ? 'Add all four sides.' : 'Sides across from each other are the same length.', `${w} + ${h} + ${w} + ${h} = ${n}.`], explain: svg(outline(box, shown, true), SHAPE) };
    }
    // An L. Two sides have no number
    const W = int(rng, 8, 14), H = int(rng, 6, 9), a = int(rng, 3, W - 4), b = int(rng, 2, H - 3), pts = [[0, 0], [a, 0], [a, H - b], [W, H - b], [W, H], [0, H]], gone = rng() < .5 ? [0, 1] : [2, 3], all = range(6), n = 2 * (W + H);
    const [i, j] = gone, flat = i === 0 ? 0 : 2, up = i === 0 ? 1 : 3, across = flat ? [W, a] : [W, W - a], down = up === 1 ? [H, b] : [H, H - b];
    return { topic: T.around, text: 'Two sides have no number. Work them out. Then find how far it is all the way around.', picture: svg(outline(pts, all.filter(x => x !== i && x !== j)), SHAPE), unit: 'cm', answer: n,
      steps: [`The flat side with no number: ${across[0]} − ${across[1]} = ${side(pts, flat)} cm.`, `The upright side with no number: ${down[0]} − ${down[1]} = ${side(pts, up)} cm.`, `Add all six: ${all.map(x => side(pts, x)).join(' + ')} = ${n}.`], explain: svg(outline(pts, all.filter(x => x !== i && x !== j), true), SHAPE) };
  }
  // Squares on a grid. halves: { place: which corner is left out }. tell writes numbers
  function tiles(cols, rows, full, halves, c, { tell = false, ghost = false } = {}) {
    const S = 38, at0 = i => [4 + i % cols * S, 4 + Math.floor(i / cols) * S], cell = i => { const [x, y] = at0(i); return [[x, y], [x + S, y], [x + S, y + S], [x, y + S]]; };
    return pic(cols * S + 8, rows * S + 8, range(cols * rows, i => rect(...at0(i), S, S, [PAPER, ghost ? 'none' : '#b9c6cd'], 'stroke-width="1.5"')).join('') + full.map((i, n) => poly(cell(i), c, 2.5, 'class="full"') + (tell ? label(at0(i)[0] + S / 2, at0(i)[1] + S / 2, n + 1, 17) : '')).join('')
      + Object.entries(halves).map(([i, k]) => poly(cell(Number(i)).filter((_, n) => n !== k), c, 2.5, 'stroke-linejoin="round" class="halfway"')).join('') + (ghost ? rect(4, 4, cols * S, rows * S, ['none', INK], 'stroke-width="4" class="floor"') : ''));
  }
  const GRID = 'A shape on squared paper';
  function area(rng, level) {
    const c = colour(rng);
    if (level === 3) { // a floor with only the first row and the first column laid
      let w, h;
      do { w = int(rng, 5, 9); h = int(rng, 4, 7); } while (w === h);
      const laid = [...range(w), ...range(h - 1, i => (i + 1) * w)];
      return { topic: T.area, text: 'Some tiles are on the floor. How many tiles will cover the whole floor?', picture: svg(tiles(w, h, laid, {}, c, { ghost: true }), 'A floor with tiles along the top and down one side'), unit: 'tiles', answer: w * h,
        steps: [`There are ${w} tiles in one row.`, `There are ${h} rows.`, `${h} × ${w} = ${w * h}.`], explain: svg(tiles(w, h, range(w * h), {}, c, { tell: true, ghost: true }), 'The whole floor') };
    }
    const cols = 7, rows = 5, n = level === 1 ? int(rng, 9, 16) : int(rng, 6, 11), full = new Set([oneOf(rng, [9, 10, 11, 16, 17, 18, 23, 24, 25])]), free = i => [i % cols ? i - 1 : -1, (i + 1) % cols ? i + 1 : -1, i - cols, i + cols].filter(x => x >= 0 && x < cols * rows && !full.has(x));
    while (full.size < n) { full.add(oneOf(rng, [...full].flatMap(free))); }
    const list = [...full].sort((a, b) => a - b);
    if (level === 1) return { topic: T.area, text: 'How many squares does this shape cover?', picture: svg(tiles(cols, rows, list, {}, c), GRID), unit: 'squares', answer: n, steps: ['Count along each row, so that no square is missed.', `Rows from the top: ${range(rows, r => list.filter(i => Math.floor(i / cols) === r).length).filter(Boolean).join(' + ')} = ${n}.`], explain: svg(tiles(cols, rows, list, {}, c, { tell: true }), GRID) };
    // Each half square leans on a full one, with its long edge turned away
    const spots = [...new Set(list.flatMap(free))], h = oneOf(rng, [2, 4, 6]), halves = {};
    for (const i of some(rng, spots, h)) { const left = i % cols && full.has(i - 1), right = i % cols < cols - 1 && full.has(i + 1), up = full.has(i - cols); halves[i] = left ? up ? 2 : 1 : right ? up ? 3 : 0 : up ? 2 : 1; }
    const k = Object.keys(halves).length;
    if (k % 2) return area(rng, level);
    return { topic: T.area, text: 'Two half squares make one whole square. How many whole squares does this shape cover?', picture: svg(tiles(cols, rows, list, halves, c), GRID), unit: 'squares', answer: n + k / 2,
      steps: [`Count the whole squares: ${n}.`, `Count the half squares: ${k}. They make ${k} ÷ 2 = ${k / 2}.`, `${n} + ${k / 2} = ${n + k / 2}.`], explain: svg(tiles(cols, rows, list, halves, c, { tell: true }), GRID) };
  }

  // ---------- Angles ----------
  // Two arms from one corner. deg: how far it is open, turned: which way it points. The arms may be long or short: that changes nothing.
  function angle(deg, turned, a = 78, b = 78, { square: corner = false } = {}) {
    const R = 96, end = (t, r) => [R + r * Math.cos(t * Math.PI / 180), R - r * Math.sin(t * Math.PI / 180)], p = end(turned, a), q = end(turned + deg, b), arc = [end(turned, 26), end(turned + deg, 26)];
    const right = corner && [end(turned, 74), [end(turned, 74)[0] + end(turned + 90, 74)[0] - R, end(turned, 74)[1] + end(turned + 90, 74)[1] - R], end(turned + 90, 74)];
    return pic(2 * R, 2 * R, (corner ? poly([[R, R], ...right], ['#fdeeb5', '#8f6229'], 2.5, 'stroke-dasharray="7 6" class="corner"') : '')
      + path(`M${R} ${R}L${arc[0].map(x => x.toFixed(1)).join(' ')}A26 26 0 0 0 ${arc[1].map(x => x.toFixed(1)).join(' ')}Z`, [SKY[0], 'none'], 0) + [p, q].map(e => line(R, R, ...e, INK, 5.5, 'stroke-linecap="round" class="arm"')).join('') + circle(R, R, 4, [INK, INK]));
  }
  // The same without the empty room around it, for a drawing that is not one of four tiles
  function near(deg, turned, a = 78, b = 78, corner = false) {
    const rad = t => t * Math.PI / 180, ends = [[turned, a], [turned + deg, b], ...(corner ? [[turned, 74], [turned + 45, 105], [turned + 90, 74]] : [])].map(([t, r]) => [r * Math.cos(rad(t)), -r * Math.sin(rad(t))]).concat([[0, 0]]);
    const lo = i => Math.min(...ends.map(e => e[i]), -18) - 10, hi = i => Math.max(...ends.map(e => e[i]), 18) + 10;
    return pic(hi(0) - lo(0), hi(1) - lo(1), at(-lo(0) - 96, -lo(1) - 96, angle(deg, turned, a, b, { square: corner }).body));
  }
  const ANGLE = 'An angle: two lines that meet at a corner', any = rng => int(rng, 0, 23) * 15 + 5, arm = rng => oneOf(rng, [44, 60, 78, 88]);
  function turn(rng, level) {
    if (level === 3) {
      const all = some(rng, [30, 60, 90, 120, 150], 4), x = all[0], turned = any(rng);
      return { topic: T.turn, text: 'Which angle below is open just as far as this one? It may be turned.', picture: svg(near(x, turned), ANGLE), strip: true, ...pics(rng, angle(x, turned + oneOf(rng, [75, 135, 210]), arm(rng), arm(rng)), all.slice(1).map(d => angle(d, any(rng), arm(rng), arm(rng))), ANGLE),
        steps: ['Look only at how far the two lines are open.', 'How long they are does not matter. Which way they point does not matter.', `The right one fits on top of the first one.`], explain: svg(beside([near(x, 0), near(x, 0, 60, 60)], 30), 'The two angles turned the same way') };
    }
    const wide = rng() < .5, list = some(rng, level === 1 ? [25, 60, 95, 130, 165] : [30, 60, 90, 120, 150], 4), x = (wide ? Math.max : Math.min)(...list), sorted = [...list].sort((a, b) => a - b);
    // On level 2 the arms are a trap: the one that is open widest has short lines
    const draw = d => level === 1 ? angle(d, 0) : angle(d, any(rng), d === x === wide ? 44 : 88, d === x === wide ? 50 : 80);
    return { topic: T.turn, text: `Which angle is open the ${wide ? 'widest' : 'least'}?`, picture: '', ...pics(rng, draw(x), list.filter(d => d !== x).map(draw), ANGLE),
      steps: ['Look at how far the two lines are open at the corner.', level === 1 ? `The answer is the one that is ${wide ? 'most' : 'least'} open.` : 'Long lines do not make an angle bigger.'], explain: svg(beside(sorted.map(d => near(d, 0, 70, 70)), 24), 'The angles from the smallest to the biggest') };
  }
  function angles(rng, level) {
    const less = [30, 45, 60, 65], more = [115, 120, 135, 150];
    if (level === 1) {
      const d = oneOf(rng, [oneOf(rng, less), 90, oneOf(rng, more)]), says = ['Smaller than a right angle', 'The same as a right angle', 'Bigger than a right angle'], i = d < 90 ? 0 : d === 90 ? 1 : 2, t = oneOf(rng, [0, 90, 180, 270]);
      return { topic: T.angles, text: 'A right angle is like the corner of a page. How big is this angle?', picture: svg(near(d, t), ANGLE), ...words(rng, says[i], says.filter((_, j) => j !== i)), steps: ['Put the corner of a page on the angle.', ['The page covers the angle and more. It is smaller.', 'The page fits just right. It is a right angle.', 'The angle is open wider than the page. It is bigger.'][i]], explain: svg(near(d, t, 84, 84, true), 'The angle with a square corner on it') };
    }
    if (level === 2) {
      const big = rng() < .5, d = oneOf(rng, big ? more : less), rest = [90, ...some(rng, big ? less : more, 2)];
      return { topic: T.angles, text: big ? 'An obtuse angle is bigger than a right angle. Which one is obtuse?' : 'An acute angle is smaller than a right angle. Which one is acute?', picture: '', ...pics(rng, angle(d, any(rng), arm(rng), arm(rng)), rest.map(x => angle(x, any(rng), arm(rng), arm(rng))), ANGLE),
        steps: ['Hold the corner of a page against each angle.', big ? 'Only one is open wider than the page.' : 'Only one is open less than the page.'], explain: svg(near(d, 0, 84, 84, true), 'The angle with a square corner on it') };
    }
    const three = shuffle(rng, some(rng, [30, 60, 90, 120, 150], 3)), right = [...three].sort((a, b) => a - b).map(d => 'ABC'[three.indexOf(d)]).join(', '), orders = ['A, B, C', 'A, C, B', 'B, A, C', 'B, C, A', 'C, A, B', 'C, B, A'], under = d => d < 90 ? 'smaller than' : d > 90 ? 'bigger than' : 'the same as';
    const show = (list, f) => beside(list.map(d => titled(f(d), 'ABC'[three.indexOf(d)])), 30);
    return { topic: T.angles, text: 'Put the angles in order. Start with the smallest.', picture: svg(show(three, d => near(d, any(rng), arm(rng), arm(rng))), 'Three angles called A, B and C'), ...words(rng, right, [right.split(', ').reverse().join(', '), ...shuffle(rng, orders.filter(o => o !== right))]),
      steps: [...three.map((d, i) => `${'ABC'[i]} is ${under(d)} a right angle.`), `From the smallest: ${right}.`], explain: svg(show([...three].sort((a, b) => a - b), d => near(d, 0, 78, 78, true)), 'The angles in order, with a square corner on each') };
  }

  // ---------- Morning and afternoon ----------
  // Minutes after midnight
  const hour = t => Math.floor(t / 60) % 12 || 12, said = t => `${hour(t)}:${String(t % 60).padStart(2, '0')} ${t % 1440 < 720 ? 'am' : 'pm'}`;
  const long = m => [Math.floor(m / 60) && `${Math.floor(m / 60)} hour${m >= 120 ? 's' : ''}`, m % 60 && `${m % 60} minutes`].filter(Boolean).join(' ');
  const tag = (name, words) => pic(200, 104, label(100, 14, name, 20) + rect(3, 32, 194, 68, ['#24384a', INK], 'stroke-width="3" rx="12"') + label(100, 66, words, 34, 'fill="#c9f7d4" class="screen"'));
  function line12(stops, jumps) {
    const X = i => 60 + i * 400 / (stops.length - 1);
    return pic(520, 124, line(30, 78, 490, 78, INK, 4) + jumps.map((j, i) => path(`M${X(i) + 4} 70Q${(X(i) + X(i + 1)) / 2} 22 ${X(i + 1) - 4} 70`, ['none', AGAIN], 3.5) + label((X(i) + X(i + 1)) / 2, 22, j, 18, `fill="${AGAIN}"`)).join('') + stops.map((s, i) => circle(X(i), 78, 7, SUN, 'stroke-width="3"') + label(X(i), 106, s, 20)).join(''));
  }
  const LINE = 'A time line through 12 noon', EVENTS = ['The train trip', 'The school fair', 'The boat trip', 'The market', 'The cooking class'];
  const short = m => long(m).replace(/ hours?/, ' h').replace(' minutes', ' min');
  function noon(rng, level) {
    const what = oneOf(rng, EVENTS);
    if (level === 1) {
      const from = int(rng, 9, 11) * 60 + oneOf(rng, [0, 30]), h = int(rng, Math.floor((720 - from) / 60) + 1, 5), end = from + h * 60, first = 720 - from, other = t => said(t).replace(/am|pm/, x => x === 'am' ? 'pm' : 'am');
      return { topic: T.clock, text: `${what} starts at ${said(from)} and goes for ${h} hour${h > 1 ? 's' : ''}. When does it end?`, picture: svg(beside([tag('Starts', said(from)), tag('Goes for', long(h * 60))], 24), 'When it starts and how long it goes'), ...words(rng, said(end), [other(end), said(end + 60), said(from - h * 60)]),
        steps: [`From ${said(from)} to 12 noon is ${long(first)}.`, `Then ${long(h * 60 - first)} more. After noon the times are pm.`, `It ends at ${said(end)}.`], explain: svg(line12([said(from), '12 noon', said(end)], [short(first), short(h * 60 - first)]), LINE) };
    }
    const by = level === 2 ? 15 : 5;
    let from, end;
    do { from = 540 + int(rng, 0, 170 / by) * by; end = 720 + int(rng, 1, 240 / by) * by; } while (from >= 720 || !(from % 60) || !(end % 60) || level === 3 && (from % 15 === 0 || end % 15 === 0) || (end - from) % 60 === 0);
    const m = end - from, a = 720 - from, b = end - 720, steps = [`From ${said(from)} to 12 noon is ${long(a)}.`, `From 12 noon to ${said(end)} is ${long(b)}.`], explain = svg(line12([said(from), '12 noon', said(end)], [short(a), short(b)]), LINE);
    if (level === 2 || rng() < .5) return { topic: T.clock, text: `${what} starts at ${said(from)} and ends at ${said(end)}. How long does it go for?`, picture: svg(beside([tag('Starts', said(from)), tag('Ends', said(end))], 24), 'When it starts and when it ends'), ...words(rng, long(m), [long(m + 60), long(m > 60 ? m - 60 : m + 120), long(m + (m % 60 > 30 ? -30 : 30)), long(m + 15)]), steps: [...steps, `Together that is ${long(m)}.`], explain };
    // a stop on the way
    const rest = oneOf(rng, [10, 15, 20, 25]), all = m - rest;
    return { topic: T.clock, text: `${what} starts at ${said(from)} and ends at ${said(end)}. There is a break of ${rest} minutes. How long does it go for without the break?`, picture: svg(beside([tag('Starts', said(from)), tag('Ends', said(end))], 24), 'When it starts and when it ends'), ...words(rng, long(all), [long(m), long(m + rest), long(all + 60), long(all - 5)]), steps: [...steps, `Together that is ${long(m)}. Take away the break of ${rest} minutes.`, `That leaves ${long(all)}.`], explain };
  }

  // ---------- Two and three steps ----------
  const STORY = 'Bars that show the story';
  const show = (rows, last) => ({ picture: svg(bars(rows(false)), STORY), explain: svg(titled(bars(rows(true)), last), STORY) });
  function addTimes(rng, level) { // times first, then add
    const [A, B] = two(rng);
    if (level === 1) {
      const g = int(rng, 3, 5), n = oneOf(rng, [3, 4, 5, 10]), k = int(rng, 2, 9), t = oneOf(rng, ['stickers', 'marbles', 'cards']), end = g * n + k;
      return { topic: T.addTimes, text: `${A} buys ${g} packs with ${n} ${t} in each. ${A} already has ${k} at home. How many ${t} does ${A} have now?`, ...show(tell => [{ parts: [...range(g, () => [n, SKY]), [k, SUN]] }], `${g} × ${n} + ${k} = ${end}`), unit: t, answer: end, steps: [`First the packs: ${g} × ${n} = ${g * n}.`, `Then add the ones at home: ${g * n} + ${k} = ${end}.`] };
    }
    if (level === 2) {
      let a, n, b, k;
      do { a = int(rng, 2, 5); n = int(rng, 4, 8); b = int(rng, 2, 4); k = int(rng, 3, 9); } while (n === k || a === b);
      const end = a * n + b * k;
      return { topic: T.addTimes, text: `A hall has ${a} long tables with ${n} chairs and ${b} round tables with ${k} chairs. How many chairs are there altogether?`, ...show(() => [{ parts: [...range(a, () => [n, SKY]), ...range(b, () => [k, SUN])] }], `${a * n} + ${b * k} = ${end}`), unit: 'chairs', answer: end, steps: [`Long tables: ${a} × ${n} = ${a * n} chairs.`, `Round tables: ${b} × ${k} = ${b * k} chairs.`, `${a * n} + ${b * k} = ${end}.`] };
    }
    const n = int(rng, 6, 15), g = int(rng, 3, 5), end = n + g * n;
    return { topic: T.addTimes, text: `${A} picks ${n} lemons. ${B} picks ${g} times as many as ${A}. How many lemons do they have together?`, ...show(() => [{ name: A, parts: [[n, SUN]] }, { name: B, parts: range(g, () => [n, SKY]) }], `${n} + ${g * n} = ${end}`), unit: 'lemons', answer: end, steps: [`${B} picks ${g} × ${n} = ${g * n} lemons.`, `Do not forget the ones ${A} has.`, `${g * n} + ${n} = ${end}.`] };
  }
  function twoSteps(rng, level) { // adding and taking away with bigger numbers
    const [A, B] = two(rng);
    if (level === 1) {
      const a = int(rng, 24, 48) * 10, b = int(rng, 6, 12) * 10, c = int(rng, 4, 8) * 10 + 5, end = a - b + c;
      return { topic: T.twoSteps, text: `A shop has ${a} balloons. It sells ${b}. Then ${c} more come in. How many balloons does the shop have now?`, ...show(tell => [{ parts: [[a - b, SKY, tell ? a - b : '?'], [b, CORAL, `−${b}`, true]] }, { parts: [[a - b, SKY, tell ? a - b : '?'], [c, SUN, `+${c}`]] }], `${a} − ${b} + ${c} = ${end}`), unit: 'balloons', answer: end, steps: [`After selling: ${a} − ${b} = ${a - b}.`, `Then more come in: ${a - b} + ${c} = ${end}.`] };
    }
    if (level === 2) {
      const a = int(rng, 156, 389), k = int(rng, 28, 97), less = rng() < .5, b = less ? a - k : a + k, end = a + b;
      return { topic: T.twoSteps, text: `Farm A has ${a} sheep. Farm B has ${k} ${less ? 'fewer' : 'more'} sheep than Farm A. How many sheep are there on both farms?`, ...show(tell => [{ name: 'Farm A', parts: [[a, SKY]] }, { name: 'Farm B', parts: less ? [[b, SUN, tell ? b : '?'], [k, CORAL, `−${k}`, true]] : [[a, SUN, tell ? a : '?'], [k, LEAF, `+${k}`]] }], `${a} + ${b} = ${end}`), unit: 'sheep', answer: end, steps: [`Farm B has ${a} ${less ? '−' : '+'} ${k} = ${b} sheep.`, `Both farms: ${a} + ${b} = ${end}.`] };
    }
    let goal, a, b;
    do { goal = int(rng, 12, 24) * 100; a = int(rng, 41, 79) * 10; b = int(rng, 21, 60) * 10 + 5; } while (goal - a - b < 100 || goal - a - b > 999);
    const end = goal - a - b;
    return { topic: T.twoSteps, text: `A school wants ${goal} books for its new library. It gets ${a} in May and ${b} in June. How many more books does it need?`, ...show(tell => [{ parts: [[a, SKY], [b, SUN], [end, [PAPER, INK], tell ? end : '?', true]] }], `${goal} − ${a + b} = ${end}`), unit: 'books', answer: end, steps: [`So far: ${a} + ${b} = ${a + b} books.`, `Still to get: ${goal} − ${a + b} = ${end}.`, `Check: ${a + b} + ${end} = ${goal}.`] };
  }
  function manySteps(rng, level) { // all four kinds of sums, some with left overs
    const [A, B] = two(rng);
    if (level === 1) {
      const g = int(rng, 3, 6), n = int(rng, 4, 8), k = int(rng, 3, 9), all = g * n + k;
      return { topic: T.manySteps, text: `${A} bakes ${all} biscuits. ${k} of them burn. ${A} puts the rest into ${g} jars, the same number in each. How many biscuits are in one jar?`, ...show(tell => [{ parts: [...range(g, () => [n, SKY, tell ? n : '?']), [k, CORAL, `−${k}`, true]] }], `${g * n} ÷ ${g} = ${n}`), unit: 'biscuits', answer: n, steps: [`Take away the burnt ones: ${all} − ${k} = ${g * n}.`, `Share the rest: ${g * n} ÷ ${g} = ${n}.`] };
    }
    if (level === 2) {
      let p, n, d;
      do { p = int(rng, 3, 7); n = oneOf(rng, [4, 6, 8, 9]); d = int(rng, 5, 9); } while (!(p * n % d) || p * n < 2 * d || p * n % d === Math.floor(p * n / d));
      const all = p * n, q = Math.floor(all / d), r = all % d, ask = rng() < .5;
      return { topic: T.manySteps, text: `${A} buys ${p} packs of ${n} bread rolls. ${A} puts ${d} rolls on every plate. ${ask ? 'How many plates can be filled?' : 'How many rolls are left when no more plates can be filled?'}`, ...show(tell => tell ? [{ parts: range(p, () => [n, SKY]) }, { parts: [...range(q, () => [d, SUN]), [r, CORAL, r, true]] }] : [{ parts: range(p, () => [n, SKY]) }], `${q} plates, ${r} left`), unit: ask ? 'plates' : 'rolls', answer: ask ? q : r, steps: [`All the rolls: ${p} × ${n} = ${all}.`, `Fill the plates: ${q} × ${d} = ${q * d}, so ${q} plates.`, `Left over: ${all} − ${q * d} = ${r}.`] };
    }
    const n = int(rng, 3, 5), each = int(rng, 6, 12), pen = int(rng, 3, 9), note = n * each + pen < 48 ? 50 : 100, cost = n * each + pen, end = note - cost;
    return { topic: T.manySteps, text: `${A} buys ${n} books for $${each} each and a pen for $${pen}. ${A} pays with $${note}. How much money does ${A} get back?`, ...show(tell => [{ parts: [[note, LEAF, `$${note}`]] }, { parts: [...range(n, () => [each, SKY, `$${each}`]), [pen, SUN, `$${pen}`], [end, [PAPER, INK], tell ? `$${end}` : '?', true]] }], `$${note} − $${cost} = $${end}`), unit: '$', answer: end, steps: [`The books: ${n} × ${each} = ${n * each} dollars.`, `Add the pen: ${n * each} + ${pen} = ${cost} dollars.`, `From $${note}: ${note} − ${cost} = ${end} dollars back.`] };
  }

  // ---------- The list ----------
  const mix = (...makers) => (rng, level) => oneOf(rng, makers)(rng, level);
  const KINDS = [
    { id: 'thousands', name: '四位数', codes: ['AC9M3N01'], topics: [T.place, T.numbers], make: mix(place, numbers) },
    { id: 'tables', name: '乘除法口诀', codes: ['AC9M4A02'], topics: [T.tables], make: tables },
    { id: 'times', name: '乘一位数', codes: ['AC9M4N06'], topics: [T.times], make: times },
    { id: 'left', name: '有余数的除法', codes: ['AC9M5N07'], topics: [T.left], make: leftOver },
    { id: 'equal', name: '一样大的分数', codes: ['AC9M3N02', 'AC9M4N03'], topics: [T.parts, T.equal], make: mix(parts, equal) },
    { id: 'decimal', name: '十分位和百分位', codes: ['AC9M3N02', 'AC9M4N01', 'AC9M4N03'], topics: [T.tenths, T.decimals], make: mix(tenths, decimals) },
    { id: 'around', name: '一圈有多长和数方格', codes: ['AC9M4M02'], topics: [T.around, T.area], make: mix(around, area) },
    { id: 'angle', name: '角的大小', codes: ['AC9M3M05', 'AC9M4M04'], topics: [T.turn, T.angles], make: mix(turn, angles) },
    { id: 'noon', name: '上午、下午和过了多久', codes: ['AC9M4M03'], topics: [T.clock], make: noon },
    { id: 'steps', name: '两三步的应用题', codes: ['AC9M3N06', 'AC9M4N06', 'AC9M4N08'], topics: [T.addTimes, T.twoSteps, T.manySteps], make: mix(addTimes, twoSteps, manySteps) },
  ];
  return { KINDS };
})();
if (typeof module !== 'undefined') module.exports = MATHS_4;
