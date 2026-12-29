// Nine more kinds of maths questions that fill gaps in what pictures.js covers, for Year 2 and Year 3. Made for the daily practice (see topics.js) and maths-2.html.
// A question looks the same as in pictures.js, and it also knows the thinking behind a mistake, as in challenge.js: every wrong choice has its own `why`,
// and typed answers have traps: [[a wrong number, why]].
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js'), MATHS_3: require('./maths-3.js') });
const MATHS_2 = (() => {
  const { columns, pictograph, tallyTable, THEMES, plates, ICONS, numberLine, titled, int, oneOf, range, sum, shuffle, some, NAMES, many, INK, PAPER, AGAIN, SKY, LEAF, SUN, CORAL, PLUM, TEAL, WOOD, BRIGHT, pic, svg, at, beside, below, rect, circle, line, path, poly, label } = PICTURES.TOOLS, { pick } = MATHS_3;
  const typed = (answer, unit, traps) => ({ answer, unit, traps: traps.filter(([n], i) => n !== answer && Number.isInteger(n) && n >= 0 && n <= 999 && traps.findIndex(t => t[0] === n) === i) });
  const cap = s => s[0].toUpperCase() + s.slice(1), DASH = 'stroke-dasharray="7 6"';

  // ---------- Fractions with the same bottom number ----------
  const PART = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 8: ['eighth', 'eighths'], 10: ['tenth', 'tenths'] };
  const parts = (n, d) => `${n} ${PART[d][n === 1 ? 0 : 1]}`;
  // One bar cut into d equal parts. runs: [how many, colour, class]. The rest stays white
  function strip(d, runs, w = 460) {
    const colours = runs.flatMap(([n, c, name]) => range(n, () => [c, name]));
    return pic(w + 4, 78, range(d, i => { const [c, name] = colours[i] ?? [[PAPER, INK], 'white']; return rect(2 + i * w / d, 3, w / d, 72, [c[0], INK], `stroke-width="3" class="cell ${name}"`); }).join(''));
  }
  // A sum on the page: whole numbers, signs, ? and fractions as [top, bottom]
  const sumRow = list => beside(list.map(x => {
    const one = (y, v, name) => (v === '?' ? rect(4, y - 23, 52, 46, [PAPER, INK], `stroke-width="2.5" rx="8" ${DASH}`) : '') + label(30, y, v, 36, `class="${name}"`);
    return Array.isArray(x) ? pic(60, 112, one(26, x[0], 'top') + line(4, 55, 56, 55, INK, 4) + one(86, x[1], 'bottom')) : x === '?' ? pic(60, 112, one(55, x, 'whole')) : pic(12 + String(x).length * 24, 112, label(6 + String(x).length * 12, 55, x, 38, `class="${typeof x === 'number' ? 'whole' : 'sign'}"`));
  }), 12);
  const SUM = 'A sum with fractions', BAR = 'A bar cut into equal parts', ONE_BAR = 'The bar is still cut into the same parts, so the bottom number stays';
  const splits = rng => { const d = oneOf(rng, [4, 5, 6, 8, 10]), a = int(rng, 1, d - 2), b = int(rng, 1, d - 1 - a); return { d, a, b }; };
  // Fractions that are worth the same as the right one are not wrong, so they are left out
  const fracs = (rng, [n, d], wrong) => pick(rng, `${n}/${d}`, wrong.filter(([a, b]) => a > 0 && b > 0 && a * d !== b * n).map(([a, b, why]) => [`${a}/${b}`, why]));
  function sameParts(rng, level) {
    const base = { topic: 'mt_a1FdAsRKOF' }, { d, a, b } = splits(rng), s = a + b, two = rng() < .5, [B, Y] = [[SKY, 'blue'], [SUN, 'yellow']], [who, other] = some(rng, NAMES, 2);
    const more = [[s + 1, d, 'Count the parts once more. That is one too many.'], [s - 1, d, 'Count the parts once more. That is one too few.'], [1, d, 'That is only one part.']];
    if (level === 1 && two) return { ...base, text: `${a}/${d} of this bar is blue. How many more ${PART[d][1]} make one whole bar?`, picture: svg(strip(d, [[a, ...B]]), BAR), ...typed(d - a, PART[d][1], [[a, `${parts(a, d)} ${a === 1 ? 'is' : 'are'} blue already. Count the white parts.`], [d, `${d} is all the parts. Some of them are blue already.`], [d + a, 'One whole bar has only the parts you see. Do not add.']]),
      steps: [`One whole bar is ${d}/${d}.`, `${d} − ${a} = ${d - a}, so ${a}/${d} + ${d - a}/${d} = ${d}/${d} = 1.`], explain: svg(strip(d, [[a, ...B], [d - a, ...Y]]), BAR) };
    if (level === 1) return { ...base, text: `${a}/${d} of the bar is blue and ${b}/${d} is yellow. What fraction is coloured altogether?`, picture: svg(strip(d, [[a, ...B], [b, ...Y]]), BAR), ...fracs(rng, [s, d], [[s, 2 * d, `You added the bottom numbers too. ${ONE_BAR} ${d}.`], [d - s, d, 'That is the white part. The question asks about the coloured parts.'], [a, d, 'That is only the blue part. Add the yellow part.'], [b, d, 'That is only the yellow part. Add the blue part.'], ...more]),
      steps: [`Every part is one ${PART[d][0]}. That does not change.`, `Count the coloured parts: ${a} + ${b} = ${s}. So it is ${s}/${d}.`], explain: svg(titled(strip(d, [[a, ...B], [b, ...Y]]), `${a}/${d} + ${b}/${d} = ${s}/${d}`), BAR) };
    if (level === 2) {
      const roll = rng(), minus = roll < .4;
      if (roll > .75) return { ...base, text: `${a}/${d} + ?/${d} = ${s}/${d}. What number is missing?`, picture: svg(sumRow([[a, d], '+', ['?', d], '=', [s, d]]), SUM), ...typed(b, '', [[s + a, `You added. Ask: ${a} and how many more make ${s}?`], [s, `${s} is the top number at the end. Take away the ${a} you had.`], [d, `${d} is the bottom number. It says how many parts the whole has.`]]),
        steps: [`All of them are ${PART[d][1]}, so look at the top numbers.`, `${a} + ${b} = ${s}, so ${a}/${d} + ${b}/${d} = ${s}/${d}.`], explain: svg(strip(d, [[a, ...B], [b, ...Y]]), BAR) };
      if (minus) return { ...base, text: `What is ${s}/${d} − ${a}/${d}?`, picture: svg(sumRow([[s, d], '−', [a, d], '=', '?']), SUM), ...fracs(rng, [b, d], [...(s + a <= d ? [[s + a, d, 'You added. The − sign means take away.']] : []), [b, 2 * d, `Do not add the bottom numbers. ${ONE_BAR} ${d}.`], [a, d, `That is what you take away. Find what is left.`], [s, d, 'That is what you start with. Take some away.'], ...more.map(([, , w], i) => [b + [1, -1, 0][i], d, w])]),
        steps: [`Both are ${PART[d][1]}, so the bottom number stays ${d}.`, `Take away the top numbers: ${s} − ${a} = ${b}. The answer is ${b}/${d}.`], explain: svg(titled(strip(d, [[b, ...B], [a, CORAL, 'gone']]), `${s}/${d} − ${a}/${d} = ${b}/${d}`), BAR) };
      return { ...base, text: `What is ${a}/${d} + ${b}/${d}?`, picture: svg(sumRow([[a, d], '+', [b, d], '=', '?']), SUM), ...fracs(rng, [s, d], [[s, 2 * d, `You added the bottom numbers too. ${ONE_BAR} ${d}.`], [Math.abs(a - b), d, 'You took away. The + sign means add.'], [a * b, d, 'You multiplied the top numbers. The + sign means add.'], ...more]),
        steps: [`Both are ${PART[d][1]}, so the bottom number stays ${d}.`, `Add the top numbers: ${a} + ${b} = ${s}. The answer is ${s}/${d}.`], explain: svg(titled(strip(d, [[a, ...B], [b, ...Y]]), `${a}/${d} + ${b}/${d} = ${s}/${d}`), BAR) };
    }
    const left = d - s, food = oneOf(rng, ['pizza', 'cake', 'pie', 'loaf of bread']);
    if (two) return { ...base, text: `${who} eats ${a}/${d} of a ${food}. ${other} eats ${b}/${d} of it. What fraction of the ${food} is left?`, picture: '', ...fracs(rng, [left, d], [[s, d, 'That is how much they ate. The question asks what is left.'], [s, 2 * d, `The bottom number stays ${d}. And find what is left, not what they ate.`], [d - a, d, `That is what is left after ${who} eats. ${other} eats some too.`], [d - b, d, `Take away the part that ${who} eats too.`], [left + 1, d, 'Count the parts once more. That is one too many.'], [1, d, 'That is only one part. Count all the parts that are left.']]),
      steps: [`They eat ${a}/${d} + ${b}/${d} = ${s}/${d}.`, `The whole ${food} is ${d}/${d}.`, `${d} − ${s} = ${left}, so ${left}/${d} is left.`], explain: svg(titled(strip(d, [[a, ...B], [b, ...Y]]), `${a}/${d} and ${b}/${d} are eaten`), BAR) };
    return { ...base, text: `What is 1 − ${s}/${d}?`, picture: svg(sumRow([1, '−', [s, d], '=', '?']), SUM), ...fracs(rng, [left, d], [[s - 1, d, `You took 1 from the ${s}. The 1 here is one whole, and that is ${d}/${d}.`], [s, d, 'That is what you take away. Find what is left.'], [1, d, 'That is only one part. The 1 in the sum is one whole.'], [left + 1, d, 'Count the parts once more. That is one too many.'], [d, s, 'The bottom number says how many parts the whole has. It has to stay.']]),
      steps: [`One whole is ${d}/${d}.`, `${d}/${d} − ${s}/${d} = ${left}/${d}.`], explain: svg(titled(strip(d, [[left, ...B], [s, CORAL, 'gone']]), `${d}/${d} − ${s}/${d} = ${left}/${d}`), BAR) };
  }

  // ---------- Whole numbers as fractions ----------
  const wholes = (n, d, c = SKY) => below(range(n, () => strip(d, [[d, c, 'on']], n > 3 ? 330 : 400)), n > 3 ? 6 : 12);
  const WHOLES = 'Whole bars, each cut into the same number of parts';
  function wholeNumbers(rng, level) {
    const base = { topic: 'mt_AYzE1EAvI0' }, roll = rng();
    let n = int(rng, 2, level === 1 ? 3 : level === 2 ? 4 : 5), d;
    do d = oneOf(rng, level === 1 ? [2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 8]); while (d === n || n * d > 24);
    const top = n * d, c = oneOf(rng, BRIGHT), show = svg(titled(wholes(n, d, c), `${n} = ${top}/${d}`), WHOLES);
    const why = { one: `${d}/${d} is only one whole. You need ${n} wholes.`, plus: `You added ${n} and ${d}. Every whole has ${parts(d, d)}, so count ${d} again and again.` };
    const steps = [`One whole is ${d}/${d}.`, `${n} wholes are ${n} × ${d} = ${top} ${PART[d][1]}, so ${n} = ${top}/${d}.`];
    if (level === 1 && roll < .5) return { ...base, text: `Each bar is one whole. How many ${PART[d][1]} are there in ${n} whole bars?`, picture: svg(wholes(n, d, c), WHOLES), ...typed(top, PART[d][1], [[d, `That is one bar. There are ${n} bars.`], [n + d, why.plus], [n, `${n} is the number of bars. Count the parts.`]]), steps, explain: show };
    if (level === 1) return { ...base, text: `This bar is cut into ${PART[d][1]}. Every part is coloured. Which fraction shows the whole bar?`, picture: svg(strip(d, [[d, c, 'on']]), BAR),
      ...fracs(rng, [d, d], [[1, d, 'That is only one part of the bar.'], [d, 1, `The bottom number says how many parts are in one whole. Here that is ${d}, not 1.`], [d - 1, d, 'Then one part would be white. Every part is coloured.'], [d + 1, d, `That is one part more than the whole bar.`]]), steps: [`The bar is cut into ${d} parts, so the bottom number is ${d}.`, `All ${d} parts are coloured, so it is ${d}/${d}. That is 1 whole.`], explain: svg(titled(strip(d, [[d, c, 'on']]), `${d}/${d} = 1`), BAR) };
    if (level === 2 && roll < .2) { const k = int(rng, 3, 9); return { ...base, text: `${k} = ?/1. What number is missing?`, picture: svg(sumRow([k, '=', ['?', 1]]), SUM), ...typed(k, '', [[1, `1/1 is only one whole. You need ${k} wholes.`], [k + 1, `Do not add the 1. It says that every whole is in 1 piece.`]]),
      steps: ['The bottom number 1 means that a whole is not cut. It is 1 piece.', `${k} wholes are ${k} pieces, so ${k} = ${k}/1.`], explain: svg(titled(beside(range(k, () => pic(44, 44, rect(3, 3, 38, 38, c, 'stroke-width="3" class="piece"'))), 8), `${k} = ${k}/1`), 'Whole squares that are not cut') }; }
    if (level === 2 && roll < .5) return { ...base, text: `${n} = ?/${d}. What number is missing?`, picture: svg(sumRow([n, '=', ['?', d]]), SUM), ...typed(top, '', [[n, `${n}/${d} is not ${n}. It is ${parts(n, d)}. Every whole has ${parts(d, d)}.`], [d, why.one], [n + d, why.plus]]), steps, explain: show };
    if (level === 2 && roll < .75) { const at2 = int(rng, 1, 2), D = oneOf(rng, [2, 3, 4]), right = at2 * D; return { ...base, text: 'Every jump on this line is the same size. Which fraction belongs at the arrow?', picture: svg(numberLine(0, 3, 3 * D, [0, 1, 2, 3], { arrow: at2 }), 'A number line'),
      ...fracs(rng, [right, D], [[at2, D, `That is ${many(at2, 'jump')} after 0. Count all the jumps up to the arrow.`], [right, 3 * D, `${3 * D} is all the jumps on the line. Count only the jumps from 0 to 1.`], [right + 1, D, 'Count the jumps again. Start with 1 at the first jump, not at 0.'], [right - 1, D, 'Count the jumps once more. That is one too few.']]),
      steps: [`From 0 to 1 there are ${D} jumps. Each jump is 1/${D}.`, `The arrow is ${right} jumps after 0, so it is ${right}/${D}. That is the same as ${at2}.`], explain: svg(titled(numberLine(0, 3, 3 * D, [0, 1, 2, 3], { band: [0, at2] }), `${at2} = ${right}/${D}`), 'A number line') }; }
    if (level === 2) return { ...base, text: `Which fraction is the same as ${n}?`, picture: svg(below(range(n, () => strip(1, [[1, c, 'whole']], 300)), 10), `${n} whole bars`), ...fracs(rng, [top, d], [[n, n, `${n}/${n} is one whole. You need ${n} wholes.`], [1, n, `That is one part of a whole. It is less than 1.`], [n + d, d, why.plus], [d, top, 'Top and bottom are the wrong way round. This is less than 1.']]), steps, explain: show };
    if (roll < .35) return { ...base, text: 'What whole number is this fraction?', picture: svg(sumRow([[top, d], '=', '?']), SUM), ...typed(n, '', [[top, `${top} is the number of parts. Put ${d} parts together to make each whole.`], [d, `${d} parts make one whole. How many wholes can you make?`], [top - d, `You took ${d} away once. That is one whole. Keep going and count the wholes.`], [1, `${d}/${d} is 1. Here you have more parts than that.`]]),
      steps: [`${parts(d, d)} make one whole.`, `${top} ÷ ${d} = ${n}, so ${top}/${d} = ${n}.`], explain: show };
    if (roll < .65) return { ...base, text: `${n} = ${top}/?. What number is missing?`, picture: svg(sumRow([n, '=', [top, '?']]), SUM), ...typed(d, '', [[n, `${top}/${n} is ${d}, not ${n}. Share the ${top} parts between ${n} wholes.`], [top, `${top}/${top} is only one whole.`], [top - n, `Do not take away. Share ${top} parts between ${n} wholes.`], [1, `${top}/1 is ${top} wholes.`]]),
      steps: [`${top} parts make ${n} wholes.`, `${top} ÷ ${n} = ${d}, so every whole has ${d} parts: ${n} = ${top}/${d}.`], explain: show };
    // which one can be made into wholes with nothing left over
    const wrong = shuffle(rng, [2, 3, 4, 5]).map(e => { const k = int(rng, 1, 3) * e + int(rng, 1, e - 1); return [k, e, `${parts(e, e)} make one whole. From ${k} ${PART[e][1]} you make ${many(Math.floor(k / e), 'whole')}, and ${k % e} ${k % e === 1 ? 'is' : 'are'} left over.`]; });
    return { ...base, text: 'Which of these fractions is the same as a whole number?', picture: '', ...fracs(rng, [top, d], wrong), steps: [`Make wholes and see if any parts are left over.`, `${parts(d, d)} make one whole. ${top} ÷ ${d} = ${n}, and nothing is left over.`], explain: show };
  }

  // ---------- Small units, big numbers ----------
  const UNITS = [['paper clip', 34], ['eraser', 58], ['crayon', 96], ['pencil', 168], ['spoon', 134], ['book', 230], ['ruler', 300]];
  const row = (n, w, c, name, h = 34) => pic(n * w + 4, h + 4, range(n, i => rect(2 + i * w, 2, w, h, c, `stroke-width="3" rx="5" class="${name}"`)).join(''));
  const lefts = (list, gap = 12) => { const w = Math.max(...list.map(p => p.w)); let y = 0; const body = list.map(p => { const g = at(0, y, p.body); y += p.h + gap; return g; }).join(''); return pic(w, y - gap, body); };
  const ribbon = w => pic(w + 4, 40, rect(2, 3, w, 34, PLUM, 'stroke-width="3" class="ribbon"'));
  const words = (text, w) => pic(w, 22, label(text.length * 4.6 + 2, 11, text, 17));
  const FILL = [['mugs of water', 'fill a jug', 'glass', 'holds less than a mug', 'glasses'], ['big blocks', 'balance a toy car', 'marble', 'weighs less than a big block', 'marbles'], ['long steps', 'cross the room', 'short step', 'covers less floor than a long step', 'short steps'], ['buckets of sand', 'fill the box', 'cup', 'holds less than a bucket', 'cups']];
  function units(rng, level) {
    const base = { topic: 'mt_e7tLi9SCIE' }, [who, other] = some(rng, NAMES, 2), half = rng() < .5;
    if (level === 1 && half) { // no numbers: which unit fits most often
      const list = some(rng, UNITS, 4), most = rng() < .5, right = [...list].sort((a, b) => most ? a[1] - b[1] : b[1] - a[1])[0];
      const drawn = lefts(list.map(([name, w], i) => pic(460, 36, rect(2, 4, w, 28, BRIGHT[i], `stroke-width="3" rx="6" class="unit" data-name="${name}"`) + label(w + 20 + name.length * 5.4, 18, name, 21))), 12);
      return { ...base, text: `${who} measures the same table with each of these. Which one gives the ${most ? 'biggest' : 'smallest'} number?`, picture: svg(drawn, 'Four things of different lengths'), ...pick(rng, right[0], list.filter(u => u !== right).map(([name]) => [name, most ? `The ${right[0]} is shorter than the ${name}, so more of them fit along the table.` : `The ${right[0]} is longer than the ${name}, so fewer of them fit along the table.`])),
        steps: ['The table does not change. Only the unit changes.', most ? 'The shorter the unit, the more of them fit.' : 'The longer the unit, the fewer of them fit.', `The ${most ? 'shortest' : 'longest'} one is the ${right[0]}.`], explain: svg(lefts([row(Math.floor(460 / right[1]), right[1], SUN, 'fit'), words(`${right[0]}: ${many(Math.floor(460 / right[1]), 'time')}`, 460), ...(([name, w]) => [row(Math.floor(460 / w), w, SKY, 'fit'), words(`${name}: ${many(Math.floor(460 / w), 'time')}`, 460)])(list.find(u => u !== right))]), 'Two units along the same length') };
    }
    if (level === 1) {
      const n = int(rng, 3, 6), k = n > 4 ? 2 : int(rng, 2, 4), u = 456 / (n * k), top = n * k;
      return { ...base, text: `The ribbon is ${n} long sticks long. Every long stick is as long as ${k} short sticks. How many short sticks long is the ribbon?`, picture: svg(lefts([ribbon(n * k * u), row(n, k * u, SUN, 'long'), row(k, u, SKY, 'short')]), 'A ribbon, long sticks and short sticks'),
        ...typed(top, 'short sticks', [[n, `A short stick covers less, so ${n} short sticks are not enough.`], [n + k, `Do not add. Every one of the ${n} long sticks needs ${k} short sticks.`], [k, `${k} short sticks are only one long stick.`], [n / k, 'Short sticks cover less, so you need more of them, not fewer.']]),
        steps: [`Put ${k} short sticks on each long stick.`, `${n} × ${k} = ${top}.`, 'The unit is smaller, so the number is bigger.'], explain: svg(lefts([ribbon(n * k * u), row(n, k * u, SUN, 'long'), row(top, u, SKY, 'short')]), 'The ribbon with long sticks and short sticks') };
    }
    if (level === 2) {
      const roll = rng();
      if (roll < .35) {
        const a = int(rng, 4, 9), b = a + int(rng, 3, 9), less = rng() < .5, [x, y] = half ? [a, b] : [b, a], right = (less ? y > x : y < x) ? other : who, wrong = right === who ? other : who;
        const card = (name, n) => pic(180, 100, rect(3, 3, 174, 94, [PAPER, INK], 'stroke-width="3" rx="12"') + label(90, 28, name, 24) + label(90, 66, `${n} sticks`, 27, 'class="count"'));
        return { ...base, text: `${who} and ${other} measure the same bench. ${who} counts ${x} sticks. ${other} counts ${y} sticks. Who has ${less ? 'shorter' : 'longer'} sticks?`, picture: svg(beside([card(who, x), card(other, y)], 30), 'Two cards with what they counted'),
          ...pick(rng, right, [[wrong, less ? `${wrong} counts fewer sticks, so those sticks are longer.` : `${wrong} counts more sticks, so those sticks are shorter.`], ['Their sticks are the same', 'With the same sticks, both of them would count the same number.'], ['You cannot tell', 'You can tell. The bench is the same, so the number shows how long the sticks are.']]),
          steps: ['The bench is the same for both of them.', less ? 'More sticks fit when the sticks are shorter.' : 'Fewer sticks fit when the sticks are longer.', `So it is ${right}.`], explain: svg(lefts([row(a, 440 / a, SUN, 'long'), words(`${a} sticks`, 444), row(b, 440 / b, SKY, 'short'), words(`${b} sticks`, 444)]), 'Long sticks and short sticks along the same bench') };
      }
      if (roll < .7) {
        const [big, does, one, less, small] = oneOf(rng, FILL), n = int(rng, 4, 8), right = n + int(rng, 2, 6);
        return { ...base, text: `It takes ${n} ${big} to ${does}. A ${one} ${less}. How many ${small} could it take?`, picture: svg(lefts([row(n, 440 / n, SUN, 'long'), words(`${n} ${big}`, 444)]), `${n} ${big}`),
          ...pick(rng, String(right), [[String(n), `That is the same number. But a ${one} ${less}, so you need more ${small}.`], [String(n - 1), `That is fewer. A ${one} ${less}, so you need more ${small}.`], [String(n - int(rng, 2, 3)), `That is fewer. A ${one} ${less}, so you need more ${small}.`]]),
          steps: [`A ${one} ${less}.`, `So you need more than ${n} ${small}.`, `Only ${right} is more than ${n}.`], explain: svg(lefts([row(n, 440 / n, SUN, 'long'), words(`${n} ${big}`, 444), row(right, 440 / right, SKY, 'short'), words(`${right} ${small}`, 444)]), 'Big units and small units for the same thing') };
      }
      const n = int(rng, 2, 8);
      return { ...base, text: `A rope is ${n} metres long. ${who} measures it again in centimetres. What number does ${who} get?`, picture: svg(lefts([pic(464, 26, rect(2, 6, 460, 14, WOOD, 'stroke-width="3" rx="7"')), row(n, 460 / n, SUN, 'long'), words('Each piece is 1 metre.', 464)]), 'A rope and metre sticks'), ...typed(n * 100, 'centimetres', [[n, 'A centimetre is much smaller than a metre, so the number has to be bigger.'], [n * 10, '1 metre is 100 centimetres, not 10.'], [100, 'That is only 1 metre of the rope.'], [100 + n, `Do not add. Every one of the ${n} metres is 100 centimetres.`]]),
        steps: ['1 metre is 100 centimetres.', `${n} metres are ${n} × 100 = ${n * 100} centimetres.`, 'The unit is smaller, so the number is bigger.'], explain: svg(lefts([row(n, 460 / n, SUN, 'long'), pic(464, 26, range(n, i => label(2 + (i + .5) * 460 / n, 13, 100, 20)).join('')), words(`${n} metres = ${n * 100} centimetres`, 464)]), 'Every metre is 100 centimetres') };
    }
    if (half) { // the ribbon stops in the middle of a long stick
      const k = int(rng, 3, 5), a = int(rng, 1, 3), r = int(rng, 1, k - 1), u = Math.min(28, 456 / ((a + 1) * k)), n = a * k + r, w = n * u;
      return { ...base, text: 'The ribbon is measured with long sticks and with short sticks. Which answer tells its length best?', picture: svg(lefts([ribbon(w), row(a + 1, k * u, SUN, 'long'), row(n, u, SKY, 'short')]), 'A ribbon, long sticks and short sticks'),
        ...pick(rng, many(n, 'short stick'), [[many(a, 'long stick'), 'The ribbon goes on after that. A piece of it is not measured.'], [many(a + 1, 'long stick'), 'The ribbon stops before the end of the last long stick. That is too long.'], [many(a * k, 'short stick'), `Count the short sticks to the end of the ribbon. There ${r === 1 ? 'is 1 more' : `are ${r} more`}.`]]),
        steps: ['Look at the end of the ribbon.', 'It is in the middle of a long stick, so long sticks do not fit.', `${n} short sticks end at the same place as the ribbon. Smaller units measure better.`], explain: svg(lefts([ribbon(w), row(a + 1, k * u, SUN, 'long'), row(n, u, SKY, 'short')]) , 'The short sticks end where the ribbon ends') };
    }
    const n = int(rng, 3, 6), k = int(rng, 2, 5), [a, b] = oneOf(rng, [['pencil', 'paper clips'], ['book', 'erasers'], ['ruler', 'crayons'], ['long step', 'shoes']]), top = n * k;
    return { ...base, text: `A desk is ${top} ${b} long. One ${a} is as long as ${k} ${b}. How many ${a}s long is the desk?`, picture: svg(lefts([row(top, 456 / top, SKY, 'short'), row(1, 456 / n, SUN, 'long')]), `${cap(b)} along the desk, and one ${a}`), ...typed(n, `${a}s`, [[top * k, `A ${a} is longer, so fewer of them fit. The number has to be smaller.`], [top - k, `You took away one ${a}. Find how many times ${k} fits into ${top}.`], [top + k, `Do not add. Fewer ${a}s fit, because they are longer.`], [top, `A ${a} is longer than one of the ${b}, so the number changes.`], [k, `${k} is how many ${b} make one ${a}.`]]),
      steps: [`Every ${k} ${b} make one ${a}.`, `${top} ÷ ${k} = ${n}.`, 'The unit is longer, so the number is smaller.'], explain: svg(lefts([row(top, 456 / top, SKY, 'short'), row(n, 456 / n, SUN, 'long')]), `${cap(b)} and ${a}s along the desk`) };
  }

  // ---------- Parallel and perpendicular ----------
  const spin = (deg, r) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];
  // A line through (x, y). name goes into the picture for each line that counts
  const stroke = ([x, y], deg, length, colour = SKY[1], name = 'ray') => { const [a, b] = spin(deg, length / 2); return line(x - a, y - b, x + a, y + b, colour, 6, `stroke-linecap="round" class="${name}"`); };
  const corner = (deg, x = 0, y = 0) => at(x, y, path('M16 0V16H0', ['none', AGAIN], 3), ` rotate(${Math.round(deg)})`);
  // Two lines in one tile. turn: how far the second one is turned from the first. apart: they do not touch
  function pair([deg, turn, apart, long, short, slide], tell) {
    const [x, y] = spin(deg + 90, apart / 2), [a, b] = spin(deg, slide), gaps = tell && !turn ? [-14, 14].map(s => { const [p, q] = spin(deg, s); return line(p - x, q - y, p + x, q + y, AGAIN, 3, 'stroke-dasharray="5 5"'); }).join('') : '';
    return pic(180, 160, rect(0, 0, 180, 160, ['none', 'none']) + at(90, 80, gaps + stroke([-x, -y], deg, long) + stroke([x + (turn ? 0 : a), y + (turn ? 0 : b)], deg + turn, short, CORAL[1]) + (tell && turn === 90 ? corner(deg) : '')));
  }
  const LINES = 'Two straight lines', ALWAYS = 'Parallel lines never meet, even when you make them longer.', SQUARE = 'Perpendicular lines make a square corner, like the corner of a page.';
  const POLYS = { // corners, pairs of parallel sides, square corners
    rectangle: [[0, 0], [130, 0], [130, 76], [0, 76]], square: [[0, 0], [100, 0], [100, 100], [0, 100]], parallelogram: [[40, 0], [150, 0], [110, 80], [0, 80]], rhombus: [[56, 0], [112, 72], [56, 144], [0, 72]], trapezium: [[34, 0], [92, 0], [140, 84], [0, 84]],
    corner: [[0, 0], [76, 0], [132, 86], [0, 86]], kite: [[46, 0], [92, 34], [46, 130], [0, 34]], hexagon: [[33, 0], [99, 0], [132, 57.2], [99, 114.4], [33, 114.4], [0, 57.2]], triangle: [[0, 0], [0, 90], [120, 90]],
  };
  const PAIRS = { rectangle: 2, square: 2, parallelogram: 2, rhombus: 2, trapezium: 1, corner: 1, kite: 0, hexagon: 3, triangle: 0 }, SQUARES = { rectangle: 4, square: 4, parallelogram: 0, rhombus: 0, trapezium: 0, corner: 2, kite: 0, hexagon: 0, triangle: 1 };
  function shape(name, deg, tell) {
    const turned = POLYS[name].map(([x, y]) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return [x * c - y * s, x * s + y * c]; }), X = Math.min(...turned.map(p => p[0])), Y = Math.min(...turned.map(p => p[1])), pts = turned.map(([x, y]) => [x - X + 10, y - Y + 10]);
    const n = pts.length, side = i => [pts[i], pts[(i + 1) % n]], way = i => { const [[a, b], [c, d]] = side(i); return [c - a, d - b]; };
    const same = tell === 'pairs' ? range(n).flatMap(i => range(n).filter(j => j > i && Math.abs(way(i)[0] * way(j)[1] - way(i)[1] * way(j)[0]) < 30).map(j => [i, j])) : [];
    const square = tell === 'corners' ? range(n).filter(i => Math.abs(way(i)[0] * way((i + n - 1) % n)[0] + way(i)[1] * way((i + n - 1) % n)[1]) < 30).map(i => { const [a, b] = way(i), [c, d] = way((i + n - 1) % n), l = Math.hypot(a, b) / 16, k = Math.hypot(c, d) / 16, [x, y] = pts[i]; return path(`M${(x + a / l).toFixed(1)} ${(y + b / l).toFixed(1)}l${(-c / k).toFixed(1)} ${(-d / k).toFixed(1)}l${(-a / l).toFixed(1)} ${(-b / l).toFixed(1)}`, ['none', AGAIN], 3.5); }).join('') : '';
    return pic(Math.max(...pts.map(p => p[0])) + 10, Math.max(...pts.map(p => p[1])) + 10, poly(pts, [tell ? PAPER : SUN[0], INK], 4, 'stroke-linejoin="round" class="shape"') + same.map((two, k) => two.map(i => line(...side(i)[0], ...side(i)[1], [SKY[1], CORAL[1], LEAF[1]][k], 8, 'stroke-linecap="round"')).join('')).join('') + square);
  }
  function lines(rng, level) {
    const base = { topic: 'mt_u23IGDxOpk' }, want = rng() < .5 || level < 3 ? 'parallel' : 'perpendicular', steps = [want === 'parallel' ? ALWAYS : SQUARE];
    const lean = () => oneOf(rng, [1, 2, 4, 5, 7, 8, 10, 11]) * 15 + int(rng, -3, 3); // never flat and never straight up
    if (level === 1 && rng() < .3) {
      const flat = rng() < .5, right = flat ? 0 : 90, tile = d => svg(pic(180, 160, rect(0, 0, 180, 160, ['none', 'none']) + stroke([90, 80], d, 120)), 'One straight line'), LEAN = 'This line leans. One end is higher than the other end.';
      return { ...base, text: `Which line is ${flat ? 'horizontal' : 'vertical'}?`, picture: '', ...pick(rng, right, [[90 - right, flat ? 'That one is vertical. It goes straight up and down.' : 'That one is horizontal. It goes straight across.'], [int(rng, 35, 55), LEAN], [int(rng, 145, 160), LEAN]], tile),
        steps: [flat ? 'Horizontal means flat, like the horizon where the sea meets the sky.' : 'Vertical means straight up and down, like a flagpole.', flat ? 'Both ends are at the same height.' : 'One end is right above the other end.'], explain: tile(right) };
    }
    const size = () => shuffle(rng, [int(rng, 100, 116), int(rng, 64, 80)]);
    if (level === 1 || level === 2 && rng() < .5) {
      const deg = () => level === 1 ? oneOf(rng, [0, 90, 45, 135]) : lean(), two = (turn, apart) => [deg(), turn, apart, ...size(), int(rng, -12, 12)];
      const near = two(oneOf(rng, [-1, 1]) * int(rng, 20, 28), 58), cross = s => two(s * int(rng, 38, 56), 0), par = two(0, int(rng, 40, 54)), per = two(90, 0), right = want === 'parallel' ? par : per;
      const wrong = want === 'parallel' ? [[near, 'These lines get closer at one end. Make them longer, and they will meet.'], [per, 'These lines cross and make square corners. Parallel lines never meet.'], [cross(1), 'These lines cross. Parallel lines never meet.']]
        : [[cross(1), 'These lines cross, but they do not make square corners.'], [par, 'These lines never meet. They are parallel.'], [level === 1 ? cross(-1) : near, level === 1 ? 'These lines cross, but two corners are wide and two are narrow.' : 'Even if you make these lines longer, they do not make a square corner.']];
      return { ...base, text: `Which two lines are ${want}?`, picture: '', ...pick(rng, right, wrong, p => svg(pair(p), LINES)), steps: [...steps, want === 'parallel' ? 'One line can be longer than the other. That does not matter.' : 'The lines can lean. Turn your head and look for the square corner.'], explain: svg(pair(right, true), LINES) };
    }
    if (level === 2) { // one red line, and four others to compare it with
      const deg = lean(), turns = shuffle(rng, [0, 90, int(rng, 24, 34), -int(rng, 32, 44)]), spots = [[76, 74], [424, 74], [76, 236], [424, 236]], right = turns.indexOf(want === 'parallel' ? 0 : 90), len = turns.map(() => int(rng, 78, 116));
      const draw = tell => pic(500, 310, rect(0, 0, 500, 310, ['none', 'none']) + stroke([250, 155], deg, 170, CORAL[1], 'red') + turns.map((t, i) => { const [a, b] = spin(deg + t + 90, 26), s = b > 0 ? -1 : 1; return stroke(spots[i], deg + t, len[i], tell && i === right ? LEAF[1] : SKY[1], `other" data-name="${'ABCD'[i]}`) + label(spots[i][0] + s * a, spots[i][1] + s * b, 'ABCD'[i], 26); }).join(''));
      const say = t => t === 0 ? 'This line never meets the red one. They are parallel.' : t === 90 ? want === 'parallel' ? 'This line would make a square corner with the red one. Parallel lines never meet.' : 'This line would make a square corner with the red one. They are perpendicular.' : want === 'parallel' ? 'This line leans a different way. Make both longer, and they will meet.' : 'Make both lines longer. They meet, but not in a square corner.';
      return { ...base, text: `Which line is ${want} to the red line?`, picture: svg(draw(), 'A red line and four blue lines'), ...pick(rng, `Line ${'ABCD'[right]}`, turns.map((t, i) => [`Line ${'ABCD'[i]}`, say(t)]).filter((_, i) => i !== right)),
        steps: [...steps, want === 'parallel' ? 'Look for the line that leans the same way as the red one. It can be shorter.' : 'Think of the red line as one side of a page. Look for the side next to it.'], explain: svg(draw(true), 'The answer is green') };
    }
    const pairs = want === 'parallel', kinds = pairs ? PAIRS : SQUARES, value = oneOf(rng, pairs ? [0, 1, 2, 2, 3] : [0, 1, 2, 4]), name = oneOf(rng, Object.keys(kinds).filter(k => kinds[k] === value)), deg = int(rng, 1, 23) * 15, n = POLYS[name].length;
    if (pairs) return { ...base, text: 'How many pairs of parallel sides does this shape have?', picture: svg(shape(name, deg), 'A flat shape'), ...typed(value, value === 1 ? 'pair' : 'pairs', [[2 * value, `You counted the sides. Two parallel sides make one pair.`], [n, 'You counted all the sides. Find two sides that never meet, and count that as one pair.'], [value - 1, 'Look at every side. Parallel sides can lean too.'], [value + 1, 'One of your pairs gets closer at one end. Those sides would meet.']]),
      steps: [ALWAYS, value ? `The same colour shows one pair. There ${value === 1 ? 'is 1 pair' : `are ${value} pairs`}.` : 'Here every side would meet every other side if you make them longer. So there are 0 pairs.'], explain: svg(shape(name, deg, 'pairs'), 'The shape with its parallel sides in colour') };
    return { ...base, text: 'At how many corners of this shape are the two sides perpendicular?', picture: svg(shape(name, deg), 'A flat shape'), ...typed(value, value === 1 ? 'corner' : 'corners', [[n, 'You counted all the corners. Count only the square corners.'], [value - 1, 'Check every corner with the corner of a page. You missed one.'], [value + 1, 'One of your corners is not square. It is too wide or too narrow.']]),
      steps: [SQUARE, value ? `The shape has ${many(value, 'square corner')}.` : 'Every corner of this shape is wider or narrower than that. So the answer is 0.'], explain: svg(shape(name, deg, 'corners'), 'The shape with its square corners marked') };
  }

  // ---------- Rows and columns ----------
  const dots = (r, c, colour = CORAL, lit = 0) => { const s = Math.min(44, 260 / r); return pic(c * s + 8, r * s + 8, range(r, y => range(c, x => circle(4 + (x + .5) * s, 4 + (y + .5) * s, s * .36, y < lit ? SUN : colour, 'stroke-width="2.5" class="dot"')).join('')).join('')); };
  const tiles = (r, c, colour) => pic(c * 48 + 8, r * 48 + 8, range(r, y => range(c, x => rect(4 + x * 48, 4 + y * 48, 48, 48, colour, 'stroke-width="3" class="tile"')).join('')).join(''));
  const rowsOf = (r, c) => `${many(r, 'row')} of ${c}`, ARRAY = 'Things in even rows and columns';
  const PLANTS = [['chairs', 'in a hall'], ['plants', 'in a garden'], ['eggs', 'in a tray'], ['stamps', 'on a page'], ['cupcakes', 'on a tray']];
  function arrays(rng, level) {
    const base = { topic: 'mt_GRWwTDZ3wD' }, roll = rng(), c1 = oneOf(rng, [CORAL, SKY, LEAF, PLUM, TEAL]);
    let r, c;
    do { r = int(rng, 2, level === 1 ? 5 : 6); c = int(rng, 2, level === 1 ? 6 : 8); } while (r === c || r * c < 6 || r * c > 40);
    const n = r * c, adding = `${range(r, () => c).join(' + ')} = ${n}`, add = `You added ${r} and ${c}. There are ${r} rows, and every row has ${c}.`, all = svg(titled(dots(r, c, c1), `${r} × ${c} = ${n}`), ARRAY);
    if (level === 1 && roll < .5) return { ...base, text: 'Rows go across. Which words match the picture?', picture: svg(dots(r, c, c1), ARRAY), ...pick(rng, rowsOf(r, c), shuffle(rng, [[rowsOf(c, r), 'You mixed up rows and columns. Rows go across, columns go down.'], [rowsOf(r + 1, c), 'Count the rows again. That is one too many.'], [rowsOf(r, c - 1), 'Count the dots in one row again. You missed one.'], [rowsOf(r, c + 1), 'Count the dots in one row again. That is one too many.']])),
      steps: [`Count the rows from top to bottom: ${r}.`, `Count the dots in one row: ${c}. So it is ${rowsOf(r, c)}, and that makes ${n}.`], explain: svg(titled(dots(r, c, c1, 1), rowsOf(r, c)), ARRAY) };
    if (level === 1) return { ...base, text: 'Every row has the same number of dots. How many dots are there altogether?', picture: svg(dots(r, c, c1), ARRAY), ...typed(n, 'dots', [[r + c, add], [n - c, 'You missed one row.'], [n - r, 'You missed one column.'], [2 * (r + c) - 4, 'You counted only the dots around the outside.'], [c, 'That is only one row.']]), steps: [`There are ${r} rows with ${c} in each row.`, `${adding}.`], explain: all };
    if (level === 2 && roll < .5) { // paint covers the middle, but one row and one column can be seen
      do { r = int(rng, 3, 5); c = int(rng, 4, 7); } while (r === c);
      const total = r * c, w = (c - 1) * 48 - 12, h = (r - 1) * 48 - 12, seen = r + c - 1, whole = tiles(r, c, [SKY[0], INK]);
      const spill = at(62, 62, rect(0, 0, w, h, ['#5b4a78', INK], 'stroke-width="3" rx="22" class="spill"'));
      return { ...base, text: 'Paint covers some of these tiles. How many tiles are there altogether, with the ones under the paint?', picture: svg(pic(whole.w, whole.h, whole.body + spill), 'Square tiles with paint on some of them'), ...typed(total, 'tiles', [[seen, 'You counted only the tiles you can see. There are more under the paint.'], [r + c, 'Do not add the row and the column. Every row has the same number of tiles.'], [total - c, 'You missed one row.'], [total - r, 'You missed one column.'], [total - seen, 'Those are the tiles under the paint. Count all of them.']]),
        steps: [`The top row has ${c} tiles. There are ${r} rows.`, `${range(r, () => c).join(' + ')} = ${total}, and ${r} × ${c} = ${total}.`], explain: svg(titled(whole, `${r} × ${c} = ${total}`), 'All the tiles') };
    }
    const [things, where] = oneOf(rng, PLANTS);
    if (level === 2) return { ...base, text: `There are ${n} ${things} ${where}. Every row has ${c}. How many rows are there?`, picture: svg(titled(dots(1, c, c1), 'The first row'), ARRAY), ...typed(r, 'rows', [[n - c, `You took away one row. Keep going until none are left, and count the rows.`], [n + c, `Do not add. Put the ${n} into rows of ${c}.`], [c, `${c} is how many are in one row. Count the rows.`], [r + 1, `${r + 1} rows of ${c} would be ${n + c}. That is too many.`], [r - 1, r === 2 ? `1 row of ${c} is only ${c}. Some are left.` : `${r - 1} rows of ${c} are only ${n - c}. Some are left.`]]),
      steps: [`Make rows of ${c} until you have ${n}.`, `${adding}. That is ${r} rows.`, `${n} ÷ ${c} = ${r}.`], explain: svg(titled(dots(r, c, c1), `${n} ÷ ${c} = ${r}`), ARRAY) };
    if (roll < .4) { // the same number in another shape
      const total = oneOf(rng, [12, 16, 18, 20, 24]), ways = shuffle(rng, range(5, i => i + 2).filter(x => total % x === 0 && total / x > 1 && total / x < 9).map(x => [x, total / x])), [a, b] = ways[0], right = ways.find(([x]) => x !== a && x !== b) ?? [b, a];
      const other = shuffle(rng, [[a, b + 1], [a + 1, b], [a, b - 1], [right[0], right[1] + 1], [right[0] + 1, right[1]], [a - 1, b]].filter(([x, y]) => x > 1 && x < 7 && y > 1 && x * y !== total)), list = [];
      for (const o of other) if (list.length < 3 && !list.some(l => l.join() === o.join())) list.push(o);
      return { ...base, text: `${a} rows of ${b} make a number. Which picture makes the same number?`, picture: '', ...pick(rng, right, list.map(o => [o, `Here you see ${rowsOf(...o)}. That is ${o[0] * o[1]}, not ${total}.`]), ([x, y]) => svg(dots(x, y, c1), ARRAY)),
        steps: [`${a} × ${b} = ${total}.`, `${right[0]} × ${right[1]} = ${total} too. The same dots can stand in other rows.`], explain: svg(beside([titled(dots(a, b, c1), `${a} × ${b} = ${total}`), titled(dots(...right, SKY), `${right[0]} × ${right[1]} = ${total}`)], 40), ARRAY) };
    }
    if (roll < .7) return { ...base, text: `${n} ${things} are put in ${r} equal rows. How many ${things} are in each row?`, picture: '', ...typed(c, things, [[n - r, `Do not take away. Share the ${n} between ${r} rows.`], [r, `${r} is the number of rows. How many are in each one?`], [n + r, `Do not add. Share the ${n} between ${r} rows.`], [c + 1, `${r} rows of ${c + 1} would be ${r * (c + 1)}. That is too many.`], [c - 1, `${r} rows of ${c - 1} are only ${r * (c - 1)}. Some are left.`]]),
      steps: [`Share ${n} into ${r} equal rows: ${n} ÷ ${r} = ${c}.`, `Check: ${r} × ${c} = ${n}.`], explain: svg(titled(dots(r, c, c1), `${n} ÷ ${r} = ${c}`), ARRAY) };
    const more = int(rng, 1, 2), end = (r + more) * c;
    return { ...base, text: `The picture shows the ${things} ${where}. ${more === 1 ? 'One more row' : 'Two more rows'} like these will come. How many ${things} will there be?`, picture: svg(dots(r, c, c1), ARRAY), ...typed(end, things, [[n, `That is how many there are now. ${more === 1 ? 'Another row comes' : 'Two more rows come'}.`], [n + more, `A row is not 1. Every new row has ${c}.`], [n + more * r, `You added a column. A new row has ${c}, because rows go across.`], ...(more === 2 ? [[n + c, 'You added only one row. Two more rows come.']] : [])]),
      steps: [`Now there are ${r} × ${c} = ${n}.`, `${more === 1 ? `One more row is ${c}` : `Two more rows are ${2 * c}`}: ${n} + ${more * c} = ${end}.`], explain: svg(titled(dots(r + more, c, c1), `${r + more} × ${c} = ${end}`), ARRAY) };
  }

  // ---------- The signs × and ÷ ----------
  const FOOD = [['apple', 'apples'], ['shell', 'shells'], ['fish', 'fish'], ['star', 'stars'], ['flower', 'flowers']], PLATE = 'Plates with the same number of things on each';
  function signs(rng, level) {
    const base = { topic: 'mt_zOWwLxa77y' }, roll = rng(), [icon, things] = oneOf(rng, FOOD);
    let g, k;
    do { g = int(rng, 2, level === 1 ? 5 : 6); k = int(rng, 2, level === 1 ? 5 : level === 2 ? 6 : 9); } while (g === k || g * k < 6);
    const n = g * k, groups = svg(plates(g, k, ICONS[icon], true), PLATE), minus = [`${n} − ${g} = ${n - g}`, 'The − sign means take away. Here the things are shared into equal groups.'];
    if (level === 1 && roll < .5) return { ...base, text: 'Which sum matches the picture?', picture: svg(plates(g, k, ICONS[icon]), PLATE), ...pick(rng, `${g} × ${k} = ${n}`, shuffle(rng, [[`${g} + ${k} = ${g + k}`, `This adds the plates and the ${things}. There are ${g} plates with ${k} on each one.`], [`${k} × ${k} = ${k * k}`, `That is ${k} plates with ${k} on each one. Count the plates.`], [`${g} × ${g} = ${g * g}`, `That is ${g} plates with ${g} on each one. Count the ${things} on one plate.`], [`${g + 1} × ${k} = ${n + k}`, 'That is one plate too many.']])),
      steps: [`There are ${g} equal groups with ${k} in each group.`, `The × sign means “groups of”: ${g} × ${k} = ${n}.`], explain: groups };
    if (level === 1) return { ...base, text: `${n} ${things} are shared equally onto ${g} plates. Which sum shows this?`, picture: svg(plates(g, k, ICONS[icon]), PLATE), ...pick(rng, `${n} ÷ ${g} = ${k}`, shuffle(rng, [minus, [`${n} ÷ ${g} = ${k + 1}`, `Count how many are on one plate. ${g} plates with ${k + 1} on each would need ${g * (k + 1)}.`], [`${n} + ${g} = ${n + g}`, 'The + sign means add. Sharing makes equal groups.'], [`${n} ÷ ${g} = ${n - g}`, `${n} − ${g} is ${n - g}, but ÷ means share equally. Count how many are on one plate.`]])),
      steps: [`Start with all ${n} ${things}. Share them into ${g} equal groups.`, `The ÷ sign means “shared into”: ${n} ÷ ${g} = ${k}.`], explain: groups };
    if (level === 2) {
      if (roll < .35) { // which sign belongs between
        const times = rng() < .5, [a, b, x] = times ? [g, k, n] : [n, g, k], right = times ? '×' : '÷', calc = { '+': a + b, '−': a - b, '×': a * b, '÷': a / b };
        if (Object.values(calc).filter(v => v === x).length === 1) return { ...base, text: 'Which sign is missing?', picture: svg(sumRow([a, '?', b, '=', x]), 'A sum with the sign missing'), ...pick(rng, right, ['+', '−', '×', '÷'].filter(s => s !== right).map(s => [s, s === '÷' ? `${a} ÷ ${b} makes a smaller number, not ${x}.` : `${a} ${s} ${b} is ${s === '−' && a < b ? 'less than 0' : calc[s]}, not ${x}.`])),
          steps: [times ? `${x} is much bigger than ${a} and ${b}. Try equal groups.` : `${x} is smaller than ${a}. Try − and ÷.`, `${a} ${right} ${b} = ${x}.`], explain: groups };
      }
      if (roll < .7) return { ...base, text: `Which one is the same as ${g} × ${k}?`, picture: svg(sumRow([g, '×', k]), 'A times sum'), ...pick(rng, range(g, () => k).join(' + '), [[`${g} + ${k}`, `The × sign is not +. ${g} × ${k} means ${g} groups of ${k}.`], [range(g + 1, () => k).join(' + '), `Count the ${k}s. There is one too many.`], [range(g, () => g).join(' + '), `Every group has ${k} in it, not ${g}.`]].filter(([t]) => sum(t.split(' + ').map(Number)) !== n)),
        steps: [`${g} × ${k} means ${g} groups of ${k}.`, `Write ${k} for each group: ${range(g, () => k).join(' + ')} = ${n}.`], explain: svg(plates(g, k, ICONS[icon]), PLATE) };
      const each = rng() < .5, [a, b] = [`How many ${things} each child gets`, `How many children there are`];
      return { ...base, text: each ? `${n} ${things} are shared by ${g} children. The sum is ${n} ÷ ${g} = ${k}. What does the ${k} tell you?` : `${n} ${things} are shared by ${g} children. The sum is ${n} ÷ ${g} = ${k}. What does the ${g} tell you?`, picture: svg(plates(g, k, ICONS[icon]), PLATE),
        ...pick(rng, each ? a : b, [[each ? b : a, each ? `There are ${g} children. The ${g} comes after the ÷ sign.` : `Each child gets ${k}. That is the answer of the sum.`], [`How many ${things} there are altogether`, `There are ${n} altogether. That number comes first.`], [`How many ${things} are left over`, 'All of them are shared. Nothing is left over.']]),
        steps: [`${n} is all the ${things}.`, `÷ ${g} means shared between ${g} children.`, `= ${k} means that each child gets ${k}.`], explain: groups };
    }
    if (roll < .35) return { ...base, text: `Look at ${g}, ${k} and ${n}. Which sum is true?`, picture: svg(dots(g, k, TEAL), ARRAY), ...pick(rng, `${n} ÷ ${k} = ${g}`, shuffle(rng, [[`${n} ÷ ${k} = ${g + 1}`, `${g + 1} groups of ${k} is ${(g + 1) * k}. That is one group too many.`], [`${g} × ${k - 1} = ${n}`, `Count the dots in one row again. ${g} × ${k - 1} is only ${g * (k - 1)}.`], [`${n} − ${k} = ${g}`, `${n} − ${k} is ${n - k}. The − sign takes ${k} away only once.`], ...(k + g === n ? [] : [[`${k} + ${g} = ${n}`, `${k} + ${g} is only ${k + g}. Look at the picture: ${g} rows of ${k} make ${n}. Which sum fits?`]])].filter(([t]) => t !== `${n} − ${k} = ${g}` || n - k !== g))),
      steps: [`${g} × ${k} = ${n}. That is ${g} rows of ${k}.`, `Turn it around: ${n} ÷ ${k} = ${g}.`], explain: svg(titled(dots(g, k, TEAL), `${n} ÷ ${k} = ${g}`), ARRAY) };
    if (roll < .65) return { ...base, text: `${n} ÷ ? = ${k}. What number is missing?`, picture: svg(sumRow([n, '÷', '?', '=', k]), 'A sharing sum with one number missing'), ...typed(g, '', [[n - k, `You took away. The ÷ sign means equal groups: what times ${k} makes ${n}?`], [k, `${n} ÷ ${k} is ${g}, not ${k}.`], [n + k, `Do not add. What times ${k} makes ${n}?`], [n, `${n} ÷ ${n} is 1.`]]), steps: [`Ask: what times ${k} makes ${n}?`, `${g} × ${k} = ${n}, so ${n} ÷ ${g} = ${k}.`], explain: svg(titled(dots(g, k, TEAL), `${n} ÷ ${g} = ${k}`), ARRAY) };
    const [a, b, c, d] = oneOf(rng, [[2, 6, 3, 4], [2, 6, 4, 3], [3, 6, 2, 9], [2, 9, 6, 3], [4, 5, 2, 10], [2, 8, 4, 4], [3, 8, 4, 6], [3, 8, 6, 4], [4, 6, 3, 8], [2, 10, 5, 4], [5, 6, 3, 10], [2, 9, 3, 6]]), T = a * b;
    return { ...base, text: `${a} × ${b} = ${c} × ?. Both sides are worth the same. What number is missing?`, picture: svg(sumRow([a, '×', b, '=', c, '×', '?']), 'Two times sums that are worth the same'), ...typed(d, '', [[T, `${T} is what each side is worth. Now find ${c} times what makes ${T}.`], [b, `${c} × ${b} is ${c * b}, but the other side is ${T}.`], [T * c, 'The equals sign does not mean “write the answer here”. Both sides are worth the same.'], [a + b - c, 'You added. Use the × sign on both sides.']]),
      steps: [`Work out the first side: ${a} × ${b} = ${T}.`, `Now find ${c} × ? = ${T}. ${c} × ${d} = ${T}, so it is ${d}.`], explain: svg(beside([titled(dots(a, b, SKY), `${a} × ${b} = ${T}`), titled(dots(c, d, CORAL), `${c} × ${d} = ${T}`)], 40), ARRAY) };
  }

  // ---------- Three digits in your head ----------
  const WORTH = [100, 10, 1], PLACE = ['hundred', 'ten', 'one'], digit = (n, i) => Math.floor(n / WORTH[i]) % 10;
  const boxes = (n, on = []) => pic(268, 102, range(3, i => at(4 + i * 88, 4, label(42, 11, ['Hundreds', 'Tens', 'Ones'][i], 17) + rect(3, 26, 78, 68, on.includes(i) ? SUN : [PAPER, INK], 'stroke-width="3" rx="9"') + label(42, 61, digit(n, i), 40))).join(''));
  const change = (a, b, text) => below([boxes(a), pic(268, 34, label(134, 16, text, 27, `fill="${AGAIN}"`)), boxes(b, range(3).filter(i => digit(a, i) !== digit(b, i)))], 6);
  const BOXES = 'The number before and after', three = list => svg(sumRow(list), 'A sum');
  function inHead(rng, level) {
    const base = { topic: 'mt_oDU_8zMZjp' }, plus = rng() < .5, sign = plus ? '+' : '−', i = level === 2 ? int(rng, 1, 2) : int(rng, 0, 2), w = WORTH[i], half = rng() < .5;
    let n, k, end;
    // level 1 stays in one place. After that the place next to it changes too
    do { n = int(rng, 112, 889); k = int(rng, 2, 9); end = n + (plus ? k : -k) * w; } while (end < 100 || end > 999 || n % 10 === 0 || (level === 1 || i === 0) !== (plus ? digit(n, i) + k < 10 : digit(n, i) >= k) || i === 2 && k < 3);
    const d = digit(n, i), next = PLACE[i - 1], x = k * w, part = Math.floor(n / w) % 100, stay = range(3).filter(j => digit(n, j) === digit(end, j)).map(j => `${PLACE[j]}s`);
    const steps = [`${x} is ${many(k, PLACE[i])}, so look at the ${PLACE[i]}s.`, d + k < 10 && plus || d >= k && !plus ? `${d} ${sign} ${k} = ${many(plus ? d + k : d - k, PLACE[i])}. The ${stay.join(' and ')} stay the same.` : plus ? `${d} + ${k} = ${d + k} ${PLACE[i]}s. That is 1 ${next} and ${many(d + k - 10, PLACE[i])}.` : `${many(d, PLACE[i])} ${d === 1 ? 'is' : 'are'} not enough, so open 1 ${next}: ${d + 10} − ${k} = ${many(d + 10 - k, PLACE[i])}.`, `${n} ${sign} ${x} = ${end}.`];
    const explain = svg(change(n, end, `${sign} ${x}`), BOXES), off = WORTH.filter(v => v !== w).map(v => [n + (plus ? k : -k) * v, `You ${plus ? 'added' : 'took away'} ${k * v}. ${x} is ${many(k, PLACE[i])}.`]), turned = [n + (plus ? -x : x), plus ? 'You took away. Here you have to add.' : 'You added. Here you have to take away.'];
    const lost = [plus ? end - 10 * w : end + 10 * w, plus ? `${d} + ${k} is more than 9 ${PLACE[i]}s. That makes 1 more ${next}.` : `You opened 1 ${next}, so there is one ${next} less now.`], flipped = [n + (k - 2 * d) * w, `You took ${d} from ${k}. You have only ${many(d, PLACE[i])}, so open 1 ${next}.`];
    if (level === 1) return { ...base, text: plus ? `Start with ${n}. Add ${many(k, PLACE[i])}. What number do you get?` : `Start with ${n}. Take away ${many(k, PLACE[i])}. What number do you get?`, picture: svg(boxes(n), 'A number with three digits'), ...typed(end, '', [...off, turned]), steps, explain };
    if (level === 2) return { ...base, text: `Work it out in your head. What is ${n} ${sign} ${x}?`, picture: three([n, sign, x, '=', '?']), ...typed(end, '', [lost, ...(plus ? [] : [flipped]), ...off, turned]), steps, explain };
    if (half) return { ...base, text: `${n} ${sign} ? = ${end}. What number is missing?`, picture: three([n, sign, '?', '=', end]), ...typed(x, '', [...WORTH.filter(v => v !== w).map(v => [k * v, `Look at which digits changed. ${many(k, PLACE[i])} ${k === 1 ? 'is' : 'are'} ${x}, not ${k * v}.`]), [end, 'That is the number at the end. Find how much it changed.'], [n + end, 'Do not add the two numbers. Find how far apart they are.']]),
      steps: [`Compare ${n} and ${end}.`, `The number ${plus ? 'grows' : 'gets smaller'} by ${many(k, PLACE[i])}. That is ${x}.`, `${n} ${sign} ${x} = ${end}.`], explain };
    // two steps, one after the other
    let j, m, last;
    for (let tries = 0; ; tries++) {
      if (tries > 50) return inHead(rng, level); // a few numbers have no second step that fits
      j = int(rng, 0, 2); m = int(rng, 2, 6) * WORTH[j]; last = end + (plus ? -m : m);
      if (j !== i && last >= 100 && last <= 999 && digit(last, i) === digit(end, i)) break;
    }
    const back = plus ? '−' : '+';
    return { ...base, text: `Do one step after the other. What is ${n} ${sign} ${x} ${back} ${m}?`, picture: three([n, sign, x, back, m, '=', '?']), ...typed(last, '', [[end, `That is only the first step. Now ${plus ? 'take away' : 'add'} ${m}.`], [end + (plus ? m : -m), `Look at the second sign. It is ${back}.`], [n + (plus ? -m : m), `You left out ${sign} ${x}.`], [n + (plus ? -x : x) + (plus ? -m : m), `Look at the first sign. It is ${sign}.`]]),
      steps: [`Start from the left. First ${n} ${sign} ${x} = ${end}.`, `Use that number for the second step: ${end} ${back} ${m} = ${last}.`], explain: svg(titled(change(end, last, `${back} ${m}`), `${n} ${sign} ${x} = ${end}`), BOXES) };
  }

  // ---------- Patterns in the times tables ----------
  // A piece of the times table. hide: the place that is empty. tell: write the answer there
  function table(rows, cols, hide, tell) {
    const S = 66, H = 50, cell = (x, y, text, look, more = '') => rect(2 + x * S, 2 + y * H, S, H, look, 'stroke-width="2.5"') + label(2 + (x + .5) * S, 2 + (y + .5) * H, text, 24, more);
    return pic((cols.length + 1) * S + 4, (rows.length + 1) * H + 4, cell(0, 0, '×', [SUN[0], INK]) + cols.map((c, x) => cell(x + 1, 0, c, [SUN[0], INK], 'class="across"')).join('') + rows.map((r, y) => cell(0, y + 1, r, [SUN[0], INK], 'class="down"') + cols.map((c, x) => { const it = hide[0] === y && hide[1] === x; return cell(x + 1, y + 1, it && !tell ? '?' : r * c, it ? ['#fdeeb5', AGAIN] : [PAPER, INK], `class="product"${it ? ` fill="${AGAIN}"` : ''}`); }).join('')).join(''));
  }
  const listed = nums => pic(490, 112, nums.map((n, i) => at(2 + i % 5 * 98, 2 + Math.floor(i / 5) * 56, rect(3, 3, 88, 46, i % 2 ? SKY : LEAF, 'stroke-width="2.5" rx="9"') + label(47, 26, n, 25, 'class="listed"'))).join(''));
  const TABLE = 'A piece of the times table', digits = n => sum([...String(n)].map(Number));
  // [sentence, does a number fit, what is wrong with one that does not]
  const RULES = [['All of them are even.', n => n % 2 === 0, n => `Look at ${n}. It is odd.`], ['All of them are odd.', n => n % 2 === 1, n => `Look at ${n}. It is even.`], ['They all end in 0 or 5.', n => n % 5 === 0, n => `Look at ${n}. It ends in ${n % 10}.`], ['They all end in 0.', n => n % 10 === 0, n => `Look at ${n}. It ends in ${n % 10}.`],
    ['The digits always add up to 9.', n => digits(n) === 9, n => `Look at ${n}. Its digits add up to ${digits(n)}.`], ['They go odd, even, odd, even.', (n, i) => n % 2 === (i + 1) % 2, (n, i) => `Look at ${n}. Here it has to be ${i % 2 ? 'even' : 'odd'}.`]];
  const ENDS = { 2: 'end in 0, 2, 4, 6 or 8', 5: 'end in 0 or 5', 10: 'end in 0' };
  const DOUBLES = [[2, 4], [3, 6], [4, 8], [5, 10]];
  function patterns(rng, level) {
    const base = { topic: 'mt_w6MxaaoMXZ' }, half = rng() < .5;
    if (level === 1 && half) {
      const r0 = int(rng, 2, 5), c0 = int(rng, 2, 5), rows = range(3, i => r0 + i), cols = range(4, i => c0 + i), y = int(rng, 0, 2), x = int(rng, 1, 3), r = rows[y], c = cols[x], n = r * c;
      return { ...base, text: 'This is a piece of the times table. What number is missing?', picture: svg(table(rows, cols, [y, x]), TABLE), ...typed(n, '', [[n - r + 1, `You added 1. In the row of ${r} every step is ${r}.`], [n - r + c, `Across this row every step is ${r}, not ${c}.`], [r + c, `You added ${r} and ${c}. This table is for ×.`], [n - r, 'That is the number before it. Go one step on.']]),
        steps: [`Look along the row of ${r}. The numbers go up by ${r}.`, `${n - r} + ${r} = ${n}, and ${r} × ${c} = ${n}.`], explain: svg(table(rows, cols, [y, x], true), TABLE) };
    }
    if (level === 1) {
      const t = oneOf(rng, [2, 5, 10]), first = int(rng, 6, 19), right = t * int(rng, Math.ceil(61 / t), Math.floor(199 / t)), bad = shuffle(rng, range(139, i => i + 61).filter(n => n % t)), like = bad.filter(n => t === 5 ? Math.floor(n / 10) % 10 === 5 : t === 10 ? n % 10 === 5 : Math.floor(n / 10) % 2 === 0);
      return { ...base, text: `The ${t} times table goes on and on. Which of these numbers is in it?`, picture: svg(listed(range(10, i => (i + 1) * t)), `The start of the ${t} times table`), ...pick(rng, String(right), [...like.slice(0, 2), ...bad].map(n => [String(n), `Numbers in the ${t} times table ${ENDS[t]}. ${n} ends in ${n % 10}.`])),
        steps: ['Look at the last digit of every number in the table.', `They ${ENDS[t]}.`, `${right} ends in ${right % 10}, so it is in the table.`], explain: svg(listed(range(10, i => right + (i - 5) * t)), `More of the ${t} times table`) };
    }
    if (level === 2 && half) {
      const [a, b] = oneOf(rng, DOUBLES), k = int(rng, 5, 9), n = a * k; // past the end of the drawing, so the answer is not there to read
      return { ...base, text: `Look at the ${a} times table and the ${b} times table. ${a} × ${k} = ${n}. What is ${b} × ${k}?`, picture: svg(table([a, b], range(4, i => i + 1), [-1, -1]), TABLE), ...typed(2 * n, '', [[n + 2, `Double does not mean 2 more. It means ${n} + ${n}.`], [n + k, `That is ${a + 1} × ${k}. You need ${b} × ${k}.`], [n + a, `Look down the table. Every number below is double the number above.`], [n, `That is ${a} × ${k}. The ${b} times table is double.`], [b + k, `You added ${b} and ${k}. The sign is ×.`]].filter(([v]) => v !== 2 * n)),
        steps: [`${b} is double ${a}. So every number in the ${b} times table is double.`, `${n} + ${n} = ${2 * n}, so ${b} × ${k} = ${2 * n}.`], explain: svg(table([a, b], range(4, i => Math.min(k, 7) - 1 + i), [1, k - Math.min(k, 7) + 1], true), TABLE) };
    }
    if (level === 2) {
      const t = oneOf(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10]), nums = range(10, i => (i + 1) * t), fits = ([, ok]) => nums.every(ok), [right] = some(rng, RULES.filter(fits), 1);
      return { ...base, text: `These numbers are in the ${t} times table. Which sentence is true?`, picture: svg(listed(nums), `The ${t} times table`), ...pick(rng, right[0], some(rng, RULES.filter(r => !fits(r)), 3).map(([text, ok, why]) => { const i = nums.findIndex((n, k) => !ok(n, k)); return [text, why(nums[i], i)]; })),
        steps: ['Check the sentence with every number, not only with the first one.', `${right[0]} That is true for all ten numbers.`], explain: svg(listed(nums), `The ${t} times table`) };
    }
    if (half) {
      const down = rng() < .4, b = int(rng, 4, 9);
      let a;
      do a = down ? 10 : int(rng, 4, 9); while (a === b);
      const n = a * b, z = down ? 9 : a + 1, end = z * b;
      return { ...base, text: `${a} × ${b} = ${n}. Use this to find ${z} × ${b}.`, picture: svg(dots(a, b, SKY), ARRAY), ...typed(end, '', [[down ? n - 1 : n + 1, `You changed it by 1. But one row is ${b}.`], [down ? n - 10 : n + a, `You ${down ? 'took away' : 'added'} ${a}. Every row has ${b}, so one row is ${b}.`], [n, `That is ${a} × ${b}. Now there is one row ${down ? 'less' : 'more'}.`], [down ? n + b : n - b, `You went the wrong way. ${z} rows are ${down ? 'fewer' : 'more'} than ${a} rows.`]]),
        steps: [`${z} × ${b} is one row of ${b} ${down ? 'less' : 'more'} than ${a} × ${b}.`, `${n} ${down ? '−' : '+'} ${b} = ${end}, so ${z} × ${b} = ${end}.`], explain: svg(titled(dots(z, b, SKY), `${z} × ${b} = ${end}`), ARRAY) };
    }
    const O = [3, 5, 7, 9], E = [2, 4, 6, 8], odd = rng() < .5, [p, q] = some(rng, O, 2), mixed = () => shuffle(rng, [oneOf(rng, O), oneOf(rng, E)]), name = ([x, y]) => `${x} × ${y}`;
    const right = odd ? [p, q] : mixed(), wrong = odd ? [mixed(), mixed(), mixed(), some(rng, E, 2), some(rng, E, 2)] : [[3, 5], [3, 7], [5, 7], [7, 9], [5, 9], [3, 9]];
    return { ...base, text: `Which one has an ${odd ? 'odd' : 'even'} answer? You can find out without working them all out.`, picture: '', ...pick(rng, name(right), shuffle(rng, wrong).map(w => { const e = w.find(x => x % 2 === 0); return [name(w), e ? `${e} is even. An even number times any number is even.` : `Both numbers are odd. Odd times odd is always odd: ${w[0] * w[1]}.`]; })),
      steps: ['If one of the numbers is even, you can make pairs, so the answer is even.', 'Only odd times odd is odd.', `${name(right)} = ${right[0] * right[1]}. That is ${odd ? 'odd' : 'even'}.`], explain: svg(titled(dots(...right, odd ? CORAL : LEAF), `${name(right)} = ${right[0] * right[1]}`), ARRAY) };
  }

  // ---------- The same numbers in two displays ----------
  const TWO = 'Two displays of the same numbers';
  // A table with the numbers written in it. hide: a row without its number
  function plain(theme, cats, values, hide = '') {
    return pic(250, 34 + cats.length * 48, label(125, 14, theme.title, 23) + cats.map((c, i) => at(2, 32 + i * 48, rect(0, 0, 150, 48, [i % 2 ? PAPER : '#eef6fa', '#b9c6cd'], 'stroke-width="2"') + rect(150, 0, 96, 48, [i % 2 ? PAPER : '#eef6fa', '#b9c6cd'], 'stroke-width="2"') + label(75, 24, cap(c), 21, 'class="cat"') + label(198, 24, c === hide ? '?' : values[i], 25, 'class="value"'))).join(''));
  }
  function displays(rng, level) {
    const base = { topic: 'mt_QpJydot2Kh' }, theme = oneOf(rng, THEMES), n = 3, cats = theme.noun === 'day' ? theme.cats.slice(0, n) : some(rng, theme.cats, n), who = oneOf(rng, NAMES), roll = rng(), two = (a, b) => svg(beside([a, b], 26), TWO);
    const draw = () => some(rng, level === 1 ? range(7, i => i + 2) : level === 2 ? range(5, i => 2 * i + 2) : range(28, i => i + 12).filter(v => v % 10 > 2 && v % 10 < 9 && v % 5), n), lead = l => { const [a, b] = [...l].sort((x, y) => y - x); return a - b; };
    let values = draw();
    while (level === 3 && lead(values) < 6) values = draw(); // the highest column has to stand out without reading a number
    const i = int(rng, 0, n - 1), c = cats[i], v = values[i], theme2 = { fruit: 'fruit', pet: 'pet', sport: 'sport', day: 'day' }[theme.noun];
    if (level === 1 && roll < .5) { // one column does not match
      const wrong = v + (v > 2 && rng() < .5 ? -1 : 1), drawn = values.map((x, k) => k === i ? wrong : x), tallied = rng() < .5 || Math.max(...values) > 6 /* a longer row of pictures makes the words too small next to the columns */, first = tell => (tallied ? tallyTable(theme, cats, values, tell) : pictograph(theme, cats, values, 1, tell));
      return { ...base, text: `Both displays should show the same numbers. Which column is wrong?`, picture: two(first([]), columns(theme, cats, drawn, 1)), ...pick(rng, cap(c), [...cats.filter(x => x !== c).map(x => [cap(x), `${cap(x)}: both displays show ${values[cats.indexOf(x)]}. That one is right.`]), ['No column is wrong', `Check ${cap(c)} again. One display shows ${v} and the other shows ${wrong}.`]]),
        steps: [`Read the same ${theme2} in both displays, one after the other.`, `${cap(c)}: the first one shows ${v}, but the column shows ${wrong}.`], explain: two(first([c]), columns(theme, cats, drawn, 1, [c])) };
    }
    if (level === 1) { // the column that is still missing
      const shown = values.map((x, k) => k === i ? 0 : x);
      return { ...base, text: `The column graph should show the same numbers as the tally marks. How high must the column for ${theme.noun === 'day' ? c : cap(c)} be?`, picture: two(tallyTable(theme, cats, values), columns(theme, cats, shown, 1, [], Math.max(...values))), ...typed(v, theme.unit, [[v + 1, 'Count the marks again. That is one too many.'], [v - 1, 'Count the marks again. That is one too few.'], [Math.ceil(v / 5), 'Every mark counts as 1. A bundle with a line across is 5.'], ...cats.filter(x => x !== c).map(x => [values[cats.indexOf(x)], `That is the number for ${cap(x)}. Look at the row for ${cap(c)}.`])]),
        steps: [`Find the row for ${cap(c)} and count the marks. A full bundle is 5.`, `There are ${v}, so the column goes up to ${v}.`], explain: two(tallyTable(theme, cats, values, [c]), columns(theme, cats, values, 1, [c])) };
    }
    if (level === 2) { // each picture stands for 2
      const back = roll < .5, shown = values.map((x, k) => k === i ? 0 : x);
      if (back) return { ...base, text: `The column graph shows the same numbers. How high must the column for ${cap(c)} be?`, picture: two(pictograph(theme, cats, values, 2), columns(theme, cats, shown, 2, [], Math.max(...values))), ...typed(v, theme.unit, [[v / 2, 'You counted the pictures. Look at the key: every picture stands for 2.'], [v + 2, 'Count the pictures again. That is one picture too many.'], [v - 2, 'Count the pictures again. That is one picture too few.'], ...cats.filter(x => x !== c).map(x => [values[cats.indexOf(x)], `That is the number for ${cap(x)}. Look at the row for ${cap(c)}.`])]),
        steps: ['Look at the key: every picture stands for 2.', `${cap(c)} has ${many(v / 2, 'picture')}: ${v / 2} × 2 = ${v}. The column goes up to ${v}.`], explain: two(pictograph(theme, cats, values, 2, [c]), columns(theme, cats, values, 2, [c])) };
      return { ...base, text: `${who} makes a picture graph with the same numbers. Every picture stands for 2 ${theme.unit}. How many pictures does ${cap(c)} need?`, picture: svg(columns(theme, cats, values, 2), `A column graph: ${theme.title}`), ...typed(v / 2, 'pictures', [[v, `${v} pictures would stand for ${2 * v}. Every picture stands for 2.`], [2 * v, 'You doubled it. One picture stands for 2, so you need fewer pictures.'], [v - 2, `Do not take 2 away. Find how many 2s make ${v}.`], ...cats.filter(x => x !== c).map(x => [values[cats.indexOf(x)] / 2, `That fits ${cap(x)}. Look at the column for ${cap(c)}.`])]),
        steps: [`The column for ${cap(c)} goes up to ${v}.`, `Every picture stands for 2: ${v} ÷ 2 = ${v / 2}.`], explain: two(columns(theme, cats, values, 2, [c]), pictograph(theme, cats, values, 2, [c])) };
    }
    const both = two(plain(theme, cats, values), columns(theme, cats, values, 10)), top = cats[values.indexOf(Math.max(...values))];
    const TITLE = ['The title', 'The title only says what the display is about. It has no numbers.'];
    if (roll < .35) return { ...base, text: `${who} needs the exact number for ${cap(c)}. Which part shows it best?`, picture: both, ...pick(rng, 'The table', [['The column graph', `The column for ${cap(c)} stops between two lines. There you can only guess.`], TITLE, ['The names under the columns', 'The names say which column it is. They do not say how many.']]),
      steps: [`In the graph the column for ${cap(c)} stops between two lines.`, `The table has the number: ${v}. A table is best for exact numbers.`], explain: two(plain(theme, cats, values), columns(theme, cats, values, 10, [c])) };
    if (roll < .65) return { ...base, text: `${who} wants to see the biggest one at once, without reading any numbers. Which part shows it best?`, picture: both, ...pick(rng, 'The columns', [['The table', 'In the table you have to read every number and compare them.'], TITLE, ['The names in the table', 'The names do not show which one has the most.']]),
      steps: ['The highest column is easy to see. You do not need any numbers.', `Here that is ${cap(top)}. A column graph is best for comparing.`], explain: two(plain(theme, cats, values), columns(theme, cats, values, 10, [top])) };
    // the graph has a number that the table lost
    const tens = some(rng, [10, 20, 30, 40, 50], n), t = tens[i], j = (i + 1) % n, more = tens[j] > t, gap = Math.abs(tens[j] - t);
    return { ...base, text: `One number is missing in the table. ${more ? theme.more(cats[j], c) : theme.fewer(c, cats[j])}`, picture: two(plain(theme, cats, tens, c), columns(theme, cats, tens, 10)), ...typed(gap, theme.unit, [[t, `That is the number for ${cap(c)}. Now compare it with ${cap(cats[j])}.`], [tens[j], `That is the number for ${cap(cats[j])}. Now compare it with ${cap(c)}.`], [tens[j] + t, 'You added them. Find the difference.'], [gap / 10, 'You counted the lines. Every line is 10 more.']]),
      steps: [`Read the missing number in the graph. ${cap(c)}: ${t}.`, `${cap(cats[j])}: ${tens[j]}.`, `Find the difference: ${Math.max(t, tens[j])} − ${Math.min(t, tens[j])} = ${gap}.`], explain: two(plain(theme, cats, tens), columns(theme, cats, tens, 10, [c, cats[j]])) };
  }

  const KINDS = [
    { id: 'sameparts', name: '同分母分数加减', codes: ['AC9M3N02'], topics: ['mt_a1FdAsRKOF'], make: sameParts },
    { id: 'wholes', name: '整数写成分数', codes: ['AC9M3N02'], topics: ['mt_AYzE1EAvI0'], make: wholeNumbers },
    { id: 'units', name: '单位越小数越大', codes: ['AC9M2M01'], topics: ['mt_e7tLi9SCIE'], make: units },
    { id: 'lines', name: '平行和垂直', codes: ['AC9M2SP01'], topics: ['mt_u23IGDxOpk'], make: lines },
    { id: 'arrays', name: '行和列', codes: ['AC9M2N05'], topics: ['mt_GRWwTDZ3wD'], make: arrays },
    { id: 'signs', name: '认识 × 和 ÷', codes: ['AC9M2N05'], topics: ['mt_zOWwLxa77y'], make: signs },
    { id: 'inhead', name: '三位数心算', codes: ['AC9M3A02'], topics: ['mt_oDU_8zMZjp'], make: inHead },
    { id: 'tablepatterns', name: '口诀里的规律', codes: ['AC9M3N07'], topics: ['mt_w6MxaaoMXZ'], make: patterns },
    { id: 'displays', name: '同一组数据两种图', codes: ['AC9M2ST02', 'AC9M3ST02'], topics: ['mt_QpJydot2Kh'], make: displays },
  ];
  return { KINDS };
})();

if (typeof module !== 'undefined') module.exports = MATHS_2;
