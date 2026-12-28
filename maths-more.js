// Ten kinds that fill the rest of the Year 2 and Year 3 gaps. Same question shape as pictures.js, used by the daily practice and by maths-more.html.
// The first nine gap kinds are maths-2.js. Words never name a school year. Typed answers have 3 digits at most.
// A wrong choice carries its own why. A typed answer carries traps: [[a wrong number, why]], which MATHS_3.why already reads.
// Map points: counting in 3s, equal shares, 10 or 100 more or less, properties of operations, mental multiplication and division,
// choosing units, modelling, following algorithms, ten times a place, numbers to one million.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js') });
const MATHS_MORE = (() => {
  const { int, oneOf, range, shuffle, NAMES, INK, PAPER, AGAIN, SKY, LEAF, SUN, CORAL, PLUM, TEAL, pic, svg, at, beside, below, rect, circle, poly, label, line, path } = PICTURES.TOOLS;
  const T = { threes: 'mt_aHAM29nidj', shares: 'mt_Xp-rj46S2w', tens: 'mt_izien3ZX51', props: 'mt_Lb2ZnMdkYR', mental: 'mt_pjfmCMMPjO', units: 'mt_DOe893F6gN', life: 'mt_K3R0yaHVcx', follow: 'mt_zQfWqImxva', places: 'mt_QqG6IdmTSE', big: 'mt_JwP9QFv6gQ' };
  const kid = rng => oneOf(rng, NAMES);
  const grouped = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const SMALL = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const chunk = n => n < 20 ? SMALL[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + SMALL[n % 10] : '') : `${SMALL[Math.floor(n / 100)]} hundred${n % 100 ? ' and ' + chunk(n % 100) : ''}`;
  // Australian: "and" before a remainder under 100. Remainders of 100 or more are not used.
  const words = n => n === 1000000 ? 'one million' : n < 1000 ? chunk(n) : n % 1000 ? `${chunk(Math.floor(n / 1000))} thousand and ${chunk(n % 1000)}` : `${chunk(Math.floor(n / 1000))} thousand`;

  const safeNumber = v => Number.isInteger(v) && v >= 0 && v <= 1000000;
  function choose4(rng, right, pairs) {
    const text = String(right), list = [[text, '']];
    for (const [v, why] of pairs) {
      const t = String(v);
      if (!why || t === text || t.startsWith('-') || t.includes('.') || list.some(([x]) => x === t)) continue;
      list.push([t, why]);
      if (list.length === 4) break;
    }
    if (list.length < 4) throw new Error(`only ${list.length} choices for ${text}`);
    const all = shuffle(rng, list);
    return { choices: all.map(([t, why]) => ({ text: t, ...(why && { why }) })), answer: all.findIndex(([t]) => t === text) };
  }
  // A typed answer when it fits on the keys, otherwise four choices. traps explains a typed mistake.
  function asAnswer(rng, n, pairs, unit = '') {
    const clean = [];
    for (const [v, why] of pairs) {
      if (!safeNumber(v) || v === n || !why || clean.some(([x]) => x === v)) continue;
      clean.push([v, why]);
      if (clean.length === 6) break;
    }
    if (clean.length < 3) throw new Error('not enough mistakes for ' + n);
    const traps = clean.filter(([v]) => v <= 999);
    if (rng() < .4 && safeNumber(n) && n <= 999 && traps.length >= 3) return { unit, answer: n, traps };
    return choose4(rng, n, clean);
  }
  const worth = t => {
    const s = String(t).replace(/ /g, '');
    if (/^\d+$/.test(s)) return +s;
    if (s.includes('+')) return s.split('+').reduce((a, p) => a + worth(p), 0);
    if (s.includes('−')) { const [h, ...r] = s.split('−'); return r.reduce((a, p) => a - worth(p), worth(h)); }
    if (s.includes('×')) return s.split('×').reduce((a, p) => a * worth(p), 1);
    if (s.includes('÷')) { const [a, b] = s.split('÷'); return worth(a) / worth(b); }
    return NaN;
  };
  function expr(rng, right, pairs) {
    const goal = worth(right), used = new Set([goal]), out = [];
    if (!Number.isFinite(goal)) throw new Error('bad sum ' + right);
    for (const [v, why] of pairs) {
      const n = worth(v);
      if (!Number.isFinite(n) || used.has(n)) continue;
      used.add(n);
      out.push([v, why]);
    }
    return choose4(rng, right, out);
  }
  const draw = (p, name) => svg(p, name);
  // Same jumps as the money pictures, but the first label can be a sum, so the ends sit far enough in.
  function wideHops(points, jumps) {
    const wide = (t, size) => String(t).length * size * 0.72 + 10;
    const xs = [wide(points[0], 23) / 2 + 8];
    for (let i = 0; i < jumps.length; i++) {
      const gap = Math.max(150, wide(jumps[i], 21) + 36, (wide(points[i], 23) + wide(points[i + 1], 23)) / 2 + 20);
      xs.push(xs[i] + gap);
    }
    const w = xs.at(-1) + wide(points.at(-1), 23) / 2 + 8, y = 76;
    return pic(w, 124, line(8, y, w - 8, y, INK, 4) + jumps.map((j, i) => path(`M${xs[i]} ${y - 4}Q${(xs[i] + xs[i + 1]) / 2} ${y - 60} ${xs[i + 1] - 3} ${y - 8}m-13 -3l13 3l1 -13`, ['none', AGAIN], 3.5) + label((xs[i] + xs[i + 1]) / 2, 16, j, 21, `fill="${AGAIN}"`)).join('')
      + points.map((p, i) => circle(xs[i], y, 7, [SUN[0], INK], 'stroke-width="3"') + label(xs[i], y + 32, p, 23)).join(''));
  }

  // ---------- Counting in 3s, from 0 up to 30 ----------
  function boxes(nums, gap) {
    const W = 68;
    return pic(nums.length * W + 8, 96, nums.map((t, i) => at(4 + i * W, 16, rect(0, 0, 60, 64, i === gap ? [PAPER, AGAIN] : SKY, `stroke-width="3" rx="10"${i === gap ? ' stroke-dasharray="7 6"' : ''}`) + label(30, 32, t, 28, 'class="n"'))).join(''));
  }
  function jumps(start, back) {
    const W = 120, y = 78, x = i => 50 + i * W;
    return pic(3 * W, 130, range(2, i => `<path d="M${x(i) + 16} ${y - 8}Q${x(i) + W / 2} ${y - 58} ${x(i + 1) - 16} ${y - 8}" fill="none" stroke="${AGAIN}" stroke-width="3"/>` + label(x(i) + W / 2, 18, back ? '−3' : '+3', 18, `fill="${AGAIN}"`)).join('')
      + range(3, i => rect(x(i) - 30, y - 28, 60, 56, i ? [PAPER, INK] : SKY, 'stroke-width="3" rx="10"') + label(x(i), y, i ? '?' : start, 26, 'class="n"')).join(''));
  }
  function threes(rng, level) {
    const line = range(11, i => i * 3);
    if (level === 3) {
      const back = rng() < .5, start = line[int(rng, back ? 2 : 0, back ? 10 : 8)], answer = start + (back ? -6 : 6);
      const one = start + (back ? -3 : 3), way = back ? 'back' : 'on';
      return { topic: T.threes, text: `Start at ${start}. Count ${way} two jumps of 3. What number do you land on?`, picture: draw(jumps(start, back), 'Two jumps of 3'), ...asAnswer(rng, answer, [[one, 'That is only one jump of 3. Take another jump.'], [start + (back ? -1 : 1), 'Each jump is 3, not 1.'], [start + (back ? -2 : 2), 'You counted in 2s. These jumps are 3.'], [start + (back ? 3 : -3), back ? 'You counted on. This one counts back.' : 'You counted back. This one counts on.'], [start + (back ? -9 : 9), 'That is three jumps. Stop after two.']]),
        steps: [`One jump of 3 from ${start} lands on ${one}.`, `Another jump of 3 lands on ${answer}.`], explain: draw(wideHops([start, one, answer], [back ? '−3' : '+3', back ? '−3' : '+3']), 'The two jumps') };
    }
    const up = level === 1, from = int(rng, 0, 6), nums = line.slice(from, from + 5), shown = up ? nums : [...nums].reverse(), gap = int(rng, 1, 3), answer = shown[gap];
    const step = up ? 3 : -3, neighbour = shown[gap - 1];
    return { topic: T.threes, text: `The numbers go ${up ? 'up' : 'down'} by 3. What number is missing?`, picture: draw(boxes(shown.map((n, i) => i === gap ? '?' : n), gap), 'Numbers with one missing'), ...asAnswer(rng, answer, [[answer + 1, 'The jump is 3, not 1.'], [answer - 1, 'The jump is 3, not 1.'], [neighbour + (up ? 2 : -2), 'You counted in 2s. These numbers jump by 3.'], [neighbour - step, up ? 'You counted back. This row goes up.' : 'You counted on. This row goes down.'], [shown[gap + 1] + step, 'That jumps past the next number.']]),
      steps: [`The number before the gap is ${neighbour}.`, `${up ? 'Add' : 'Take away'} 3: ${neighbour} ${up ? '+' : '−'} 3 = ${answer}.`], explain: draw(boxes(shown, -1), 'The numbers with the gap filled') };
  }

  // ---------- Equal shares of a circle or a rectangle ----------
  const piece = (x, y, w, h, colour, cls) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], colour, 3, `class="${cls}"`);
  function wedge(cx, cy, r, a0, a1, colour, cls) {
    const pts = [[cx, cy]];
    for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return poly(pts, colour, 3, `class="${cls}"`);
  }
  const COLOURS = [SKY, LEAF, SUN, CORAL, PLUM, TEAL];
  const CUTS = {
    halves: { rects: [[0, 0, 90, 120], [90, 0, 90, 120]], angles: 2 },
    thirds: { rects: [[0, 0, 60, 120], [60, 0, 60, 120], [120, 0, 60, 120]], angles: 3 },
    grid: { rects: [[0, 0, 90, 60], [90, 0, 90, 60], [0, 60, 90, 60], [90, 60, 90, 60]], angles: 4 },
    strips: { rects: [[0, 0, 180, 30], [0, 30, 180, 30], [0, 60, 180, 30], [0, 90, 180, 30]], angles: 4 },
    uneven: { rects: [[0, 0, 100, 120], [100, 0, 50, 120], [150, 0, 30, 120]], angles: 0 },
  };
  const TRIS = [[[0, 0], [180, 0], [90, 60]], [[180, 0], [180, 120], [90, 60]], [[180, 120], [0, 120], [90, 60]], [[0, 120], [0, 0], [90, 60]]];
  function shape(kind, cls, round) {
    if (round) {
      const n = CUTS[kind].angles || 3, body = range(n, i => wedge(100, 100, 78, i * 2 * Math.PI / n, (i + 1) * 2 * Math.PI / n, COLOURS[i], cls)).join('');
      if (kind === 'uneven') return pic(200, 200, [[0, Math.PI], [Math.PI, Math.PI * 1.3], [Math.PI * 1.3, Math.PI * 2]].map((a, i) => wedge(100, 100, 78, a[0], a[1], COLOURS[i], cls)).join(''));
      return pic(200, 200, body);
    }
    if (kind === 'triangles') return pic(180, 120, TRIS.map((p, i) => poly(p, COLOURS[i], 3, `class="${cls}"`)).join(''));
    const spec = kind === 'triangles' ? CUTS.grid : CUTS[kind];
    return pic(180, 120, spec.rects.map((r, i) => piece(...r, COLOURS[i], cls)).join(''));
  }
  const PART = { 2: 'a half', 3: 'a third', 4: 'a quarter' };
  const FAIR = { 2: 'Yes, they are halves', 3: 'Yes, they are thirds', 4: 'Yes, they are quarters' };
  function shares(rng, level) {
    if (level === 3) {
      const fair = ['grid', 'strips', 'triangles'], mode = int(rng, 1, 4);
      const first = mode === 1 || mode === 2 ? oneOf(rng, fair) : mode === 3 ? oneOf(rng, ['uneven', 'halves']) : 'uneven';
      const second = mode === 1 ? oneOf(rng, fair.filter(k => k !== first)) : mode === 3 ? oneOf(rng, fair) : mode === 2 ? oneOf(rng, ['uneven', 'halves']) : 'halves';
      const left = shape(first, 'a', false), right = shape(second, 'b', false);
      const picture = draw(beside([below([left, pic(left.w, 28, label(left.w / 2, 8, 'First', 18))], 4), below([right, pic(right.w, 28, label(right.w / 2, 8, 'Second', 18))], 4)], 28), 'Two shapes cut into parts');
      const quarters = k => fair.includes(k);
      const rightAnswer = quarters(first) && quarters(second) ? 'Both show quarters' : quarters(first) ? 'Only the first shows quarters' : quarters(second) ? 'Only the second shows quarters' : 'Neither shows quarters';
      return { topic: T.shares, text: 'Look at both shapes. Which sentence is true?', picture, ...choose4(rng, rightAnswer, [['Both show quarters', 'Quarters are 4 parts the same size. Check both shapes.'], ['Only the first shows quarters', 'Count the equal parts in the second shape too.'], ['Only the second shows quarters', 'Count the equal parts in the first shape too.'], ['Neither shows quarters', 'Four parts the same size are quarters, even when the parts are a different shape.']]),
        steps: ['Fair shares are the same size. The parts do not have to be the same shape.', rightAnswer === 'Both show quarters' ? 'Each shape has 4 parts the same size, so both show quarters.' : 'Count only the shapes whose 4 parts are the same size.'], explain: picture };
    }
    const round = rng() < .4, kind = oneOf(rng, level === 1 ? ['halves', 'thirds', 'grid'] : ['halves', 'thirds', 'grid', 'strips', 'triangles', 'uneven']), name = { halves: 'halves', thirds: 'thirds', grid: 'quarters', strips: 'quarters', triangles: 'quarters', uneven: 'uneven' }[kind];
    const picture = draw(shape(kind, 'part', round && kind !== 'triangles'), round ? 'A circle cut into parts' : 'A rectangle cut into parts');
    if (rng() < .55 && name !== 'uneven') {
      const answer = PART[name === 'halves' ? 2 : name === 'thirds' ? 3 : 4];
      return { topic: T.shares, text: 'The parts are the same size. Each part is a what?', picture, ...choose4(rng, answer, [['a half', 'Halves means 2 equal parts.'], ['a third', 'Thirds means 3 equal parts.'], ['a quarter', 'Quarters means 4 equal parts.'], ['a fifth', 'Count the parts again. There are not 5.']]),
        steps: [`Count the parts. There are ${answer === 'a half' ? 2 : answer === 'a third' ? 3 : 4}.`, `They are the same size, so each one is ${answer}.`], explain: picture };
    }
    const answer = name === 'uneven' ? 'No, they are not the same size' : FAIR[name === 'halves' ? 2 : name === 'thirds' ? 3 : 4];
    return { topic: T.shares, text: 'Are the parts of this shape the same size?', picture, ...choose4(rng, answer, [['Yes, they are halves', 'Halves means 2 parts the same size.'], ['Yes, they are thirds', 'Thirds means 3 parts the same size.'], ['Yes, they are quarters', 'Quarters means 4 parts the same size.'], ['No, they are not the same size', 'Fair shares match. Here the parts are different sizes.']]),
      steps: name === 'uneven' ? ['Look at the width of each part.', 'They are not the same, so these are not fair shares.'] : [`There are ${answer === FAIR[2] ? 2 : answer === FAIR[3] ? 3 : 4} parts and they match.`, `So ${answer[0].toLowerCase() + answer.slice(1)}.`.replace('yes, ', 'Yes, ')], explain: picture };
  }

  // ---------- 10 or 100 more or less, up to 1000 ----------
  const PLACE = [[1000000, 'millions', ''], [100000, 'hundred', 'thousands'], [10000, 'ten', 'thousands'], [1000, 'thousands', ''], [100, 'hundreds', ''], [10, 'tens', ''], [1, 'ones', '']];
  function placeBoxes(n, chart = 0) {
    const start = PLACE.findIndex(([w]) => n >= w);
    const cols = PLACE.slice(start < 0 ? 6 : start);
    let left = n;
    const digits = cols.map(([w]) => { const d = Math.floor(left / w); left -= d * w; return d; });
    if (left || digits.some(d => d > 9)) throw new Error('bad places ' + n);
    // Wide enough that "thousands" does not run into the next column, including on a 7-place million.
    const W = cols.length >= 6 ? 108 : cols.length === 5 ? 104 : 112, size = cols.length >= 6 ? 16 : 18;
    const body = cols.map(([, a, b], i) => at(4 + i * W, 4, label(W / 2 - 2, b ? 14 : 22, a, size) + (b ? label(W / 2 - 2, 36, b, size) : '') + rect(4, 52, W - 12, 68, [PAPER, INK], 'stroke-width="3" rx="8"') + label(W / 2 - 2, 86, digits[i], 32, `data-worth="${cols[i][0]}" data-chart="${chart}" class="digit"`))).join('');
    return pic(cols.length * W + 4, 136, body);
  }
  function tens(rng, level) {
    const step = level === 1 ? 10 : level === 2 ? 100 : oneOf(rng, [10, 100]);
    const more = rng() < .55;
    let n = more ? int(rng, 0, Math.floor((1000 - step) / 10)) * 10 + int(rng, 0, 9) : int(rng, step, 1000);
    if (step === 10 && rng() < .7) n = more ? int(rng, 0, 9) * 100 + 90 + int(rng, 0, 9) : int(rng, 1, 9) * 100 + int(rng, 0, 9);
    if (n + (more ? step : -step) > 1000 || n + (more ? step : -step) < 0) n = more ? 1000 - step : step;
    const answer = n + (more ? step : -step), other = step === 10 ? 100 : 10, moved = n + (more ? other : -other);
    const picture = draw(placeBoxes(n), 'The number in its places');
    return { topic: T.tens, text: `What is ${step} ${more ? 'more' : 'less'} than ${n}?`, picture, ...asAnswer(rng, answer, [[n + (more ? 1 : -1), more ? 'You added 1. The jump is ' + step + '.' : 'You took away 1. The jump is ' + step + '.'], [n + (more ? -step : step), more ? 'That is ' + step + ' less, and the question asks for more.' : 'That is ' + step + ' more, and the question asks for less.'], [moved, `That changes the ${other === 100 ? 'hundreds' : 'tens'} by 1. This jump is ${step}.`], [answer + (more ? step : -step), 'You jumped twice.'], [n + (more ? step : -step) + (more ? 100 : -100) * (step === 10 ? 0 : 0) + 1, 'You changed the ones as well.']]),
      steps: [`Find the ${step === 100 ? 'hundreds' : 'tens'} digit of ${n}.`, `${more ? 'Add' : 'Take away'} ${step}: ${n} ${more ? '+' : '−'} ${step} = ${answer}.`], explain: draw(wideHops([n, answer], [`${more ? '+' : '−'}${step}`]), 'The jump') };
  }

  // ---------- Swap, regroup, or split a multiplication ----------
  function props(rng, level) {
    if (level === 1) {
      let a, b;
      do { a = int(rng, 3, 9); b = int(rng, 3, 9); } while (a === b);
      const right = `${b} × ${a}`;
      return { topic: T.props, text: `Which one is the same as ${a} × ${b}?`, picture: draw(wideHops([`${a} × ${b}`, right], ['swap']), 'The two factors swap places'), ...expr(rng, right, [[`${a} + ${b}`, 'You added. These are groups, so use ×.'], [`${Math.max(a, b)} − ${Math.min(a, b)}`, 'You took one away from the other. Swap the factors instead.'], [`${a} × ${b - 1}`, `That is ${b - 1} groups of ${a}, one group too few.`], [`${a}${b}`, 'Putting the digits side by side is not multiplying.']]),
        steps: [`${a} × ${b} means ${a} groups of ${b}.`, `${b} groups of ${a} is the same number of things: ${b} × ${a} = ${a * b}.`], explain: draw(wideHops([`${a} × ${b}`, `${a * b}`], ['=']), 'Both multiplications') };
    }
    if (level === 2) {
      const a = int(rng, 3, 8), ones = int(rng, 2, 5), b = 10 + ones;
      const right = `${a} × 10 + ${a} × ${ones}`;
      return { topic: T.props, text: `Which one equals ${a} × ${b}?`, picture: draw(placeBoxes(b), 'The number split into tens and ones'), ...expr(rng, right, [[`${a} × 10 + ${ones}`, `You multiplied ${a} by 10, but not by ${ones}. Both parts need × ${a}.`], [`${a} × 10 + ${a} × ${ones + 1}`, `${b} is 10 + ${ones}, not 10 + ${ones + 1}.`], [`${a} + 10 + ${ones}`, 'You added the three numbers. Each part is multiplied.'], [`${a} × ${ones} + 10`, `The 10 also has to be multiplied by ${a}.`]]),
        steps: [`Split ${b} into 10 + ${ones}.`, `${a} × 10 = ${a * 10} and ${a} × ${ones} = ${a * ones}.`, `Add the parts: ${a * 10} + ${a * ones} = ${a * b}.`], explain: draw(wideHops([`${a} × 10`, `${a} × ${ones}`, String(a * b)], [`${a * 10}`, `${a * ones}`]), 'The two parts added') };
    }
    if (rng() < .5) {
      let a, b;
      do { a = int(rng, 2, 5); b = int(rng, 2, 5); } while (a === b);
      const c = oneOf(rng, [2, 4, 5]);
      const right = `${a * b} × ${c}`;
      return { topic: T.props, text: `Which one equals ${a} × ${b} × ${c}?`, picture: draw(wideHops([a, b, c, a * b * c], ['×', '×', '=']), 'Three factors'), ...expr(rng, right, [[`${a} × ${b} + ${c}`, 'You added the last number. All three are multiplied.'], [`${a + b + c}`, 'You added. The signs are ×.'], [`${a} × ${b} × ${c + 1}`, 'Check the last factor. It changed.'], [`${a + b} × ${c}`, 'You added the first two. Multiply them.'], [`${a} × ${c} + ${b}`, 'You added a factor. All three are multiplied.'], [`${a * b} + ${c}`, 'You added the last number to the first product.']]),
        steps: [`First do ${a} × ${b} = ${a * b}.`, `Then ${a * b} × ${c} = ${a * b * c}.`, `${a} × ${b * c} gives the same answer. Multiply in any order.`], explain: draw(wideHops([`${a} × ${b}`, `${a * b} × ${c}`, String(a * b * c)], ['=', '=']), 'One way to group the factors') };
    }
    const a = int(rng, 3, 9), b = int(rng, 2, 9), product = a * b;
    return { topic: T.props, text: `Which one equals ${product} ÷ ${a}?`, picture: draw(wideHops([product, a, b], ['÷', '=']), 'A division'), ...expr(rng, String(b), [[`${a} ÷ ${product}`, 'You swapped the two numbers. Division does not swap like multiplication.'], [String(a), `That is the number you divided by, not the answer.`], [String(product - a), 'You took away. This question is division.'], [String(product), 'That is the number you started with. You have not divided yet.'], [String(b + a), 'You added. This question is division.'], [String(product + a), 'You added the two numbers. Divide them.']]),
      steps: [`${product} ÷ ${a} asks how many groups of ${a} are in ${product}.`, `${b} × ${a} = ${product}, so the answer is ${b}.`], explain: draw(wideHops([`${b} × ${a}`, String(product)], ['=']), 'The matching multiplication') };
  }

  // ---------- Mental multiplication and division ----------
  function mental(rng, level) {
    if (level === 1 && rng() < .25) {
      const a = int(rng, 2, 9), zero = rng() < .5, answer = zero ? 0 : a;
      return { topic: T.mental, text: `What is ${a} × ${zero ? 0 : 1}?`, picture: draw(wideHops([a, zero ? 0 : 1, answer], ['×', '=']), 'A multiplication'), ...asAnswer(rng, answer, zero ? [[a, 'You left the first number as it was. Groups of 0 are 0.'], [1, 'Multiplying by 0 is not 1.'], [a * 10, 'You put a zero on the end. × 0 means there are no groups.']] : [[1, 'You wrote the 1 and forgot the other factor.'], [a + 1, 'You added 1. × 1 leaves the number as it is.'], [a * 11, 'You wrote the digit twice. × 1 does not do that.']]),
        steps: zero ? [`${a} groups of 0 is still nothing.`, `${a} × 0 = 0.`] : [`1 group of ${a} is ${a}.`, `${a} × 1 = ${a}.`], explain: draw(wideHops([`${a} × ${zero ? 0 : 1}`, String(answer)], ['=']), 'The answer') };
    }
    if (level < 3 && rng() < .55) {
      const a = int(rng, 2, 9), tens = level === 1 ? oneOf(rng, [2, 3, 4, 5]) : oneOf(rng, [4, 6, 7, 8, 9]), b = tens * 10, answer = a * b;
      return { topic: T.mental, text: `What is ${a} × ${b}?`, picture: draw(placeBoxes(b), 'The tens number'), ...asAnswer(rng, answer, [[a * tens, `You worked out ${a} × ${tens} and left off the zero. ${a} × ${b} is 10 times bigger.`], [a + b, 'You added. The sign is ×.'], [answer * 10, 'One zero is enough. You put on an extra one.'], [a * (tens + 1), `That is ${a} × ${tens + 1}, not ${a} × ${tens}.`]]),
        steps: [`${b} is ${tens} tens.`, `${a} × ${tens} = ${a * tens}, so ${a} × ${b} = ${answer}.`], explain: draw(wideHops([`${a} × ${tens}`, String(a * tens), String(answer)], ['=', 'add the zero']), 'Use the smaller fact, then the zero') };
    }
    if (level > 1 && rng() < .5) {
      const [a, c] = rng() < .5 ? [2, 5] : [4, 5], b = int(rng, 3, 9), answer = a * b * c;
      return { topic: T.mental, text: `What is ${a} × ${b} × ${c}?`, picture: draw(wideHops([a, b, c], ['×', '×']), 'Three factors'), ...asAnswer(rng, answer, [[a * b, `You stopped after ${a} × ${b}. There is still a × ${c}.`], [b * c, `You did ${b} × ${c} and left out the ${a}.`], [a + b + c, 'You added the three numbers. Multiply them.'], [a * b * c * 10, 'No extra zero this time. None of the factors is a ten.']]),
        steps: [`${a} × ${c} = ${a * c} is a friendly pair. Do that first.`, `Then ${a * c} × ${b} = ${answer}.`], explain: draw(wideHops([`${a} × ${c}`, `${a * c} × ${b}`, String(answer)], ['=', '=']), 'The friendly pair first') };
    }
    const pairs = level === 1 ? [[60, 3], [80, 4], [40, 2], [90, 3], [50, 5], [30, 3]] : level === 2 ? [[120, 3], [240, 6], [180, 3], [360, 4], [150, 5], [80, 4]] : [[240, 6], [360, 4], [480, 6], [360, 9], [250, 5], [420, 6], [180, 9]];
    const [n, d] = oneOf(rng, pairs), answer = n / d;
    return { topic: T.mental, text: `What is ${n} ÷ ${d}?`, picture: draw(placeBoxes(n), 'The number being shared'), ...asAnswer(rng, answer, [[n * d, 'You multiplied. The sign is ÷.'], [n / d / 10, 'You dropped a zero from the answer.'], [answer * 10, 'The zero stays in the number you share, not as an extra one on the answer.'], [n - d, 'You took away. This question shares into equal groups.'], [d, 'That is how many groups, not how many are in each group.']]),
      steps: [`${answer} × ${d} = ${n}.`, `So ${n} ÷ ${d} = ${answer}.`], explain: draw(wideHops([`${answer} × ${d}`, String(n)], ['=']), 'Check with multiplication') };
  }

  // ---------- Choose the unit ----------
  // noun, sentence tail, unit, and a sensible size. The unit comes from what is being measured.
  const THINGS = [
    ['pencil', 'long', 'cm', [12, 15, 18]], ['crayon', 'long', 'cm', [10, 12, 14]], ['book', 'long', 'cm', [20, 24, 28]],
    ['door', 'tall', 'm', [2]], ['room', 'wide', 'm', [4, 5, 6]], ['path', 'long', 'm', [3, 5, 8]],
    ['apple', 'weighs', 'g', [120, 150, 180]], ['muffin', 'weighs', 'g', [80, 100, 140]], ['tomato', 'weighs', 'g', [90, 110, 160]],
    ['school bag', 'weighs', 'kg', [3, 4, 5]], ['dog', 'weighs', 'kg', [8, 12, 20]], ['watermelon', 'weighs', 'kg', [2, 4, 6]],
    ['cup', 'holds', 'mL', [150, 200, 250]], ['glass', 'holds', 'mL', [200, 250]], ['bottle', 'holds', 'mL', [400, 600]],
    ['bucket', 'holds', 'L', [5, 8, 10]], ['watering can', 'holds', 'L', [4, 6, 8]], ['tub', 'holds', 'L', [8, 10]],
  ];
  const WEATHER = [['cold morning', 8], ['warm afternoon', 22], ['hot day', 35]];
  const UNIT_WHY = { cm: 'Centimetres measure a small length.', m: 'Metres measure a long length, like a door or a path.', g: 'Grams measure a light weight.', kg: 'Kilograms measure a heavy weight.', mL: 'Millilitres measure a small drink.', L: 'Litres measure a big amount, like a bucket.', '°C': 'Temperature is measured in degrees Celsius.' };
  function unitPic(thing, n, claim) {
    return pic(460, 150, circle(70, 78, 42, SKY, 'stroke-width="3"') + label(250, 48, thing, 26, 'class="thing"') + label(250, 105, n, 42, 'class="shown"') + (claim ? label(360, 105, claim, 28, 'class="claim"') : ''));
  }
  function units(rng, level) {
    if (level === 3 && rng() < .45) {
      const weather = rng() < .3, who = kid(rng);
      if (weather) {
        const [name, n] = oneOf(rng, WEATHER), said = oneOf(rng, ['cm', 'kg', 'mL']);
        return { topic: T.units, text: `${who} says a ${name} is about ${n} ${said}. Which one should it say?`, picture: draw(unitPic(name, n, said), 'A temperature written with the wrong unit'), ...choose4(rng, `${n} °C`, [[`${n} ${said}`, `${said} does not measure how warm something is.`], [`${n} cm`, UNIT_WHY.cm], [`${n} kg`, UNIT_WHY.kg], [`${n} mL`, UNIT_WHY.mL], [`${n} °C`, UNIT_WHY['°C']]]),
          steps: ['How warm or cold something is uses degrees Celsius.', `A ${name} of about ${n} is ${n} °C.`] , explain: draw(unitPic(name, n, '°C'), 'The temperature with the right unit') };
      }
      const [thing, tail, unit, sizes] = oneOf(rng, THINGS), n = oneOf(rng, sizes), said = oneOf(rng, ['cm', 'm', 'g', 'kg', 'mL', 'L'].filter(u => u !== unit));
      const article = /^[aeiou]/.test(thing) ? 'an' : 'a';
      return { topic: T.units, text: `${who} says ${article} ${thing} is about ${n} ${said}. Which one should it say?`, picture: draw(unitPic(thing, n, said), 'A measure written with the wrong unit'), ...choose4(rng, `${n} ${unit}`, [[`${n} ${said}`, `That is the unit ${who} said. It does not match a ${thing}.`], ...['cm', 'm', 'g', 'kg', 'mL', 'L'].filter(u => u !== unit && u !== said).slice(0, 3).map(u => [`${n} ${u}`, UNIT_WHY[u] + ` A ${thing} uses ${unit}.`])]),
        steps: [UNIT_WHY[unit], `So a ${thing} of about ${n} is ${n} ${unit}.`], explain: draw(unitPic(thing, n, unit), 'The measure with the right unit') };
    }
    if (rng() < .2) {
      const [name, n] = oneOf(rng, WEATHER);
      return { topic: T.units, text: `A ${name} is about ${n} ___. Which unit fits?`, picture: draw(unitPic(name, n), 'A temperature'), ...choose4(rng, '°C', [['°C', UNIT_WHY['°C']], ['cm', 'Centimetres measure length, not how warm it is.'], ['kg', 'Kilograms measure weight, not how warm it is.'], ['mL', 'Millilitres measure a drink, not how warm it is.']]),
        steps: [UNIT_WHY['°C'], `${n} degrees Celsius is written ${n} °C.`], explain: draw(unitPic(name, n, '°C'), 'The temperature') };
    }
    const row = oneOf(rng, THINGS), [thing, tail, unit, sizes] = row, n = oneOf(rng, sizes);
    const article = /^[aeiou]/.test(thing) ? 'An' : 'A';
    const sentence = tail === 'weighs' || tail === 'holds' ? `${article} ${thing} ${tail} about ${n} ___. Which unit fits?` : `${article} ${thing} is about ${n} ___ ${tail}. Which unit fits?`;
    const wrongs = ['cm', 'm', 'g', 'kg', 'mL', 'L', '°C'].filter(u => u !== unit).map(u => [u, u === '°C' ? 'Degrees Celsius measure temperature.' : UNIT_WHY[u] + ` This one needs ${unit}.`]);
    return { topic: T.units, text: sentence, picture: draw(unitPic(thing, n), 'The thing being measured'), ...choose4(rng, unit, wrongs),
      steps: [UNIT_WHY[unit], `The number ${n} and a ${thing} go together, so the unit is ${unit}.`], explain: draw(unitPic(thing, n, unit), 'The right unit') };
  }

  // ---------- Multiplication, area, half, and converting units ----------
  function cells(cols, rows, skip) {
    const s = 40;
    const spots = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!(skip && r === rows - 1 && c === cols - 1)) spots.push([c, r]);
    return pic(cols * s + 16, rows * s + 16, spots.map(([c, r]) => rect(8 + c * s, 8 + r * s, 34, 34, TEAL, 'stroke-width="3" rx="4" class="cell"')).join(''));
  }
  function comparePic(a, b) {
    const biggest = Math.max(a.cm, b.cm), w = cm => Math.round(cm / biggest * 280);
    const row = (y, item) => label(78, y, item.text, 20, 'class="end"') + rect(160, y - 14, w(item.cm), 28, SKY, 'stroke-width="3" rx="6" class="bar"');
    return pic(470, 120, row(36, a) + row(90, b));
  }
  function life(rng, level) {
    if (level === 1) {
      const cols = int(rng, 3, 6), rows = int(rng, 2, 4), skip = rng() < .5, answer = cols * rows - (skip ? 1 : 0);
      const per = 2 * (cols + rows), wrongs = [[per, 'You counted the distance around the edge. Count the squares inside.'], [cols + rows, 'You added the sides. Multiply the rows by the columns, then check a gap.'], [cols, 'That is one row. Count every row.'], [rows, 'That is one column. Count every column.'], [answer + 1, 'You filled a square that is not there.'], [answer - 1, 'You missed a square.']];
      return { topic: T.life, text: 'How many squares does this shape cover?', picture: draw(cells(cols, rows, skip), 'A shape on a grid'), unit: 'squares', ...asAnswer(rng, answer, wrongs),
        steps: skip ? [`A full rectangle of ${cols} by ${rows} would be ${cols * rows}.`, `One corner square is missing: ${cols * rows} − 1 = ${answer}.`] : [`There are ${rows} rows with ${cols} squares in each.`, `${rows} × ${cols} = ${answer}.`], explain: draw(cells(cols, rows, skip), 'The squares counted by the grid') };
    }
    if (level === 2 && rng() < .55) {
      // Lengths that differ do so by enough that the shorter bar is at most half as long. Equal lengths stay equal, so 1 m and 100 cm look the same.
      const pairs = [[[150, 'cm'], [3, 'm']], [[250, 'cm'], [1, 'm']], [[200, 'cm'], [2, 'm']], [[3, 'm'], [100, 'cm']], [[4, 'm'], [150, 'cm']], [[2, 'm'], [500, 'cm']], [[100, 'cm'], [1, 'm']]];
      const [p, q] = oneOf(rng, pairs).map(([n, u]) => ({ text: `${n} ${u}`, cm: u === 'm' ? n * 100 : n }));
      const answer = p.cm === q.cm ? 'They are the same' : p.cm > q.cm ? p.text : q.text;
      const twist = p.text.startsWith('2 ') ? '2 cm' : '20 cm';
      return { topic: T.life, text: `Which is longer, ${p.text} or ${q.text}?`, picture: draw(comparePic(p, q), 'Two lengths drawn to scale'), ...choose4(rng, answer, [[p.text, p.cm === q.cm ? `${p.text} is the same length as ${q.text}. Neither is longer.` : `${p.text} is ${p.cm} cm. Compare that with ${q.cm} cm.`], [q.text, q.cm === p.cm ? `${q.text} is the same length as ${p.text}. Neither is longer.` : `${q.text} is ${q.cm} cm. Compare that with ${p.cm} cm.`], ['They are the same', 'Change both to centimetres first. 1 m = 100 cm.'], [twist, 'The 2 in 2 m is not 2 cm. 2 m = 200 cm.']]),
        steps: ['Change metres to centimetres. 1 m = 100 cm.', p.cm === q.cm ? `${p.text} and ${q.text} are both ${p.cm} cm, so they are the same.` : `${p.text} is ${p.cm} cm and ${q.text} is ${q.cm} cm. ${answer} is longer.`], explain: draw(comparePic(p, q), 'The two lengths') };
    }
    if (level === 2) {
      const toCm = rng() < .5, n = int(rng, 2, 8), answer = toCm ? n * 100 : n, from = toCm ? n : n * 100;
      const text = toCm ? `How many centimetres is ${n} m?` : `How many metres is ${from} cm?`;
      return { topic: T.life, text, picture: draw(pic(420, 120, label(210, 36, '1 m = 100 cm', 24) + label(210, 90, toCm ? `${n} m` : `${from} cm`, 32, 'class="shown"')), 'A conversion'), ...asAnswer(rng, answer, toCm ? [[n * 10, 'You added one zero. A metre has two zeros in centimetres: × 100.'], [n, 'You left the number as it was. The unit changed, so the number changes.'], [n * 1000, 'That is millimetres in a metre. Centimetres use × 100.']] : [[from, 'You did not change the unit. 100 cm = 1 m.'], [from / 10, 'You only dropped one zero. 100 cm = 1 m, so drop two zeros.'], [from * 10, 'You made it bigger. Centimetres are smaller, so the number of metres is smaller.']]),
        steps: ['1 m = 100 cm.', toCm ? `${n} × 100 = ${answer}.` : `${from} ÷ 100 = ${answer}.`], explain: draw(wideHops([toCm ? `${n} m` : `${from} cm`, String(answer)], [toCm ? '× 100' : '÷ 100']), 'The conversion') };
    }
    const roll = rng();
    if (roll < .34) {
      const rows = int(rng, 3, 6), chairs = int(rng, 3, 6), books = oneOf(rng, [2, 3]), answer = rows * chairs * books;
      const grid = pic(chairs * 36 + 8, rows * 36 + 8, range(rows * chairs, i => rect(4 + (i % chairs) * 36, 4 + Math.floor(i / chairs) * 36, 30, 30, SUN, 'stroke-width="3" rx="4" class="chair"')).join(''));
      return { topic: T.life, text: `There are ${rows} rows of ${chairs} chairs. Each chair has ${books} books. How many books are there?`, picture: draw(grid, 'Rows of chairs'), unit: 'books', ...asAnswer(rng, answer, [[rows * chairs, 'That is the number of chairs. Each chair has more than one book.'], [chairs * books, 'That is one row of books. Count every row.'], [rows + chairs + books, 'You added. There are equal rows, so multiply.'], [rows * chairs + books, 'You added the books once. Multiply by the books.'], [rows * books, 'That is one column of books. Count every column.'], [answer + books, 'You added one extra book, not one book for every chair.']]),
        steps: [`The chairs: ${rows} × ${chairs} = ${rows * chairs}.`, `The books: ${rows * chairs} × ${books} = ${answer}.`], explain: draw(wideHops([`${rows} × ${chairs}`, `${rows * chairs} × ${books}`, String(answer)], ['=', '=']), 'Chairs, then books') };
    }
    if (roll < .67) {
      let w, h, area;
      do { w = int(rng, 3, 6); h = int(rng, 2, 5); area = w * h; } while (area === 2 * (w + h));
      const s = 36, body = range(h, r => range(w, c => rect(36 + c * s, 28 + r * s, 32, 32, TEAL, 'stroke-width="3" rx="3" class="cell"')).join('')).join('');
      return { topic: T.life, text: `A rug is ${w} m long and ${h} m wide. How many square metres does it cover?`, picture: draw(pic(w * s + 56, h * s + 48, body + label(36 + w * s / 2, 12, `${w} m`, 16) + label(16, 28 + h * s / 2, `${h} m`, 16)), 'A rug marked in metres'), unit: 'square metres', ...asAnswer(rng, area, [[2 * (w + h), 'You found the distance around the rug. Area covers the inside.'], [w + h, 'You added the sides. Area multiplies them.'], [w, 'That is only the length.'], [h, 'That is only the width.']]),
        steps: [`The rug is a rectangle ${w} by ${h}.`, `Area: ${w} × ${h} = ${area} square metres.`], explain: draw(pic(w * s + 8, h * s + 8, range(h, r => range(w, c => rect(c * s, r * s, 32, 32, TEAL, 'stroke-width="3" class="cell"')).join('')).join('')), 'One square for each square metre') };
    }
    if (rng() < .5) {
      const who = kid(rng), n = oneOf(rng, [50, 80, 100, 150, 200, 250]), answer = n * 2;
      return { topic: T.life, text: `A recipe needs ${n} g of flour. ${who} makes double. How many grams of flour?`, picture: draw(pic(220, 140, rect(50, 20, 120, 100, SUN, 'stroke-width="3" rx="16"') + label(110, 70, `${n} g`, 28, 'class="shown"')), 'A bag of flour'), unit: 'g', ...asAnswer(rng, answer, [[n, 'That is one recipe. Double means two of them.'], [n + 2, 'Double means × 2, not + 2.'], [n * 10, 'You put on a zero. Double means × 2.'], [Math.round(n / 2), 'That is half. The recipe is being doubled.']]),
        steps: [`One recipe uses ${n} g.`, `Double: ${n} × 2 = ${answer}.`], explain: draw(wideHops([`${n} g`, `${n} g`, `${answer} g`], ['+', '=']), 'Two lots of flour') };
    }
    const who = kid(rng), n = oneOf(rng, [8, 10, 12, 14, 16, 18]), red = n / 2;
    const cols = Math.min(6, n), s = 42, apple = range(n, i => { const x = 22 + (i % cols) * s, y = 22 + Math.floor(i / cols) * s; return `<g class="apple">${circle(x, y, 16, i < red ? CORAL : LEAF, 'stroke-width="3"')}${i < red ? `<circle cx="${x}" cy="${y}" r="6" fill="${SUN[0]}" stroke="${SUN[1]}" stroke-width="2" class="red"/>` : ''}</g>`; }).join('');
    return { topic: T.life, text: `There are ${n} apples. Half of them are red. How many apples are red?`, picture: draw(pic(cols * s + 8, Math.ceil(n / cols) * s + 8, apple), 'Apples, half of them red'), unit: 'apples', ...asAnswer(rng, red, [[n, 'That is all the apples. Half of them is less.'], [2, 'Half does not mean the answer is 2. Split the apples into 2 equal groups.'], [n * 2, 'You doubled. Half is ÷ 2.'], [red + 1, 'The two groups have to match. One more red apple would not be half.']]),
      steps: [`Half means ÷ 2.`, `${n} ÷ 2 = ${red}.`], explain: draw(wideHops([`${n} apples`, String(red)], ['÷ 2']), 'Half the apples') };
  }

  // ---------- Follow the steps, including one decision ----------
  function cards(lines) {
    const W = 520;
    return pic(W, lines.length * 42 + 8, lines.map((t, i) => rect(6, 6 + i * 42, W - 12, 36, [PAPER, INK], 'stroke-width="2.5" rx="8"') + label(W / 2, 24 + i * 42, t, 16, 'class="step"')).join(''));
  }
  function follow(rng, level) {
    const explain = (points, jumps) => draw(wideHops(points.map(String), jumps), 'The steps worked out');
    if (level === 1) {
      const n = int(rng, 3, 12), a = int(rng, 2, 9), addFirst = rng() < .5;
      const answer = addFirst ? (n + a) * 2 : n * 2 + a;
      const lines = addFirst ? [`Start with ${n}.`, `Add ${a}.`, 'Double it.'] : [`Start with ${n}.`, 'Double it.', `Add ${a}.`];
      const stopped = addFirst ? n + a : n * 2;
      return { topic: T.follow, text: `${lines.join(' ')} What do you have?`, picture: draw(cards(lines), 'The steps to follow'), ...asAnswer(rng, answer, [[stopped, 'You did the first step and stopped. There is another step.'], [addFirst ? n * 2 + a : (n + a) * 2, 'You did the steps in the wrong order. Read from the top.'], [n + a, 'You added, but you also have to double.'], [n * 2, 'You doubled, but you also have to add.'], [n, 'That is the number you started with.'], [a, 'That is only the number you add. Do both steps.']]),
        steps: addFirst ? [`Add first: ${n} + ${a} = ${n + a}.`, `Then double: ${n + a} × 2 = ${answer}.`] : [`Double first: ${n} × 2 = ${n * 2}.`, `Then add: ${n * 2} + ${a} = ${answer}.`], explain: explain(addFirst ? [n, n + a, answer] : [n, n * 2, answer], addFirst ? [`+${a}`, '×2'] : ['×2', `+${a}`]) };
    }
    if (level === 2) {
      const n = int(rng, 4, 24), cut = int(rng, 8, 16), sub = int(rng, 1, Math.min(4, n - 1)), add = int(rng, 1, 5);
      const more = n > cut, answer = more ? n - sub : n + add, other = more ? n + add : n - sub;
      const lines = [`Start with ${n}.`, `If it is more than ${cut}, take away ${sub}.`, `If it is not, add ${add}.`];
      return { topic: T.follow, text: `${lines.join(' ')} What do you have?`, picture: draw(cards(lines), 'The steps to follow'), ...asAnswer(rng, answer, [[other, `Check the first line. ${n} is ${more ? 'more' : 'not more'} than ${cut}, so use that line only.`], [n, 'You have not done the step yet.'], [n - sub + add, 'You did both lines. Only one of them matches.'], [more ? n + sub : n + add + sub, 'You went the wrong way on the line that matches.'], [n * 2, 'You doubled the starting number. Use the line that matches.'], [n + add + sub + 1, 'You used both lines and then added 1. Only one line matches.']]),
        steps: [`${n} is ${more ? 'more' : 'not more'} than ${cut}.`, more ? `So take away ${sub}: ${n} − ${sub} = ${answer}.` : `So add ${add}: ${n} + ${add} = ${answer}.`], explain: explain([n, answer], [more ? `−${sub}` : `+${add}`]) };
    }
    const roll = rng();
    if (roll < .34) {
      const n = int(rng, 3, 12), answer = n * 3;
      const lines = [`Start with ${n}.`, 'Double it.', `Add ${n} once more.`];
      return { topic: T.follow, text: `${lines.join(' ')} What do you have?`, picture: draw(cards(lines), 'The steps to follow'), ...asAnswer(rng, answer, [[n * 2, `You doubled ${n} and stopped. Add ${n} once more.`], [n * 2 + 1, 'Add the starting number, not 1.'], [n * 4, 'You doubled twice. The last step adds the starting number once.'], [n + n, 'That is only two lots. The steps make three lots.']]),
        steps: [`Double: ${n} × 2 = ${n * 2}.`, `Add the starting number again: ${n * 2} + ${n} = ${answer}.`, `That is ${n} three times.`], explain: explain([n, n * 2, answer], ['×2', `+${n}`]) };
    }
    if (roll < .67) {
      const once = x => x % 2 ? x + 1 : x / 2;
      const n = int(rng, 5, 30), mid = once(n), answer = once(mid);
      const lines = [`Start with ${n}.`, 'Do this two times:', 'If the number is even, halve it.', 'If it is odd, add 1.'];
      return { topic: T.follow, text: `${lines.join(' ')} What do you have?`, picture: draw(cards(lines), 'The steps to follow'), ...asAnswer(rng, answer, [[mid, 'That is after one time. Do the steps again.'], [n, 'You have not done the steps yet.'], [n + 2, 'You added 1 twice. An even number is halved instead.'], [n * 2, 'You doubled. Even numbers are halved, and odd numbers go up by 1.'], [mid + 2, 'Check the second number before you choose halve or add.']]),
        steps: [`${n} is ${n % 2 ? 'odd, so add 1' : 'even, so halve it'}: ${mid}.`, `${mid} is ${mid % 2 ? 'odd, so add 1' : 'even, so halve it'}: ${answer}.`], explain: explain([n, mid, answer], [n % 2 ? '+1' : '÷2', mid % 2 ? '+1' : '÷2']) };
    }
    const start = int(rng, 3, 16), add = int(rng, 2, 9), got = start * 2 + add;
    const lines = [`I doubled a number, then added ${add}, and got ${got}.`, 'What did I start with?'];
    return { topic: T.follow, text: lines.join(' '), picture: draw(cards([`Doubled a number.`, `Added ${add}.`, `Got ${got}.`]), 'What was done to the number'), ...asAnswer(rng, start, [[got - add, `You took away ${add} and stopped. That number was doubled, so halve it.`], [start + add, 'You halved and then added again. Stop after the halving.'], [got, 'That is the number you ended with, not the one you started with.'], [start + 1, 'That is one more than the starting number.'], [add % 2 === 0 ? got / 2 : start + 2, add % 2 === 0 ? `You halved ${got} first. Undo the last step first: take away ${add}.` : 'You changed the starting number by 2. Undo the adding, then halve.']]),
      steps: [`Undo the adding first: ${got} − ${add} = ${got - add}.`, `Undo the doubling: ${got - add} ÷ 2 = ${start}.`], explain: explain([got, got - add, start], [`−${add}`, '÷2']) };
  }

  // ---------- A digit one place to the left is 10 times as big ----------
  function places(rng, level) {
    const digit = int(rng, 2, 9);
    const shift = level < 3 ? 1 : 2;
    const smallPlaces = level === 1 ? 0 : int(rng, 0, 2);
    const big = digit * 10 ** (smallPlaces + shift), small = digit * 10 ** smallPlaces, answer = 10 ** shift;
    if (rng() < .55) {
      return { topic: T.places, text: `The ${digit} in ${big} is how many times the ${digit} in ${small}?`, picture: draw(beside([placeBoxes(big, 0), placeBoxes(small, 1)], 24), 'The same digit in two numbers'), ...asAnswer(rng, answer, [[10 ** (shift - 1) || 1, shift === 1 ? 'The digit itself is not the answer. Look at how far it moved.' : 'That is one place. This digit moved two places, so × 10 again.'], [big - small, 'You found the difference. The question asks how many times as big.'], [digit, 'That is the digit. Its place decides what it is worth.'], [10 ** (shift + 1), 'That is one place too many.']]),
        steps: [`In ${small}, the ${digit} is worth ${small}.`, `In ${big}, the ${digit} is worth ${big}.`, `${big} ÷ ${small} = ${answer}. Each place to the left is × 10.`], explain: draw(wideHops([small, big], [`× ${answer}`]), 'How many times as big') };
    }
    const dividend = digit * 10 ** (smallPlaces + shift), divisor = digit * 10 ** smallPlaces;
    return { topic: T.places, text: `What is ${dividend} ÷ ${divisor}?`, picture: draw(beside([placeBoxes(dividend, 0), placeBoxes(divisor, 1)], 24), 'The two numbers'), ...asAnswer(rng, answer, [[10 ** (shift - 1) || digit, 'Count the places the digit moved. Each place is × 10.'], [dividend - divisor, 'You took away. The sign is ÷.'], [answer * 10, 'Count the zeros in the right place. One extra zero is 10 times too many.'], [dividend, 'You have not divided yet.']]),
      steps: [`${divisor} × ${answer} = ${dividend}.`, `So ${dividend} ÷ ${divisor} = ${answer}.`], explain: draw(wideHops([`${divisor} × ${answer}`, String(dividend)], ['=']), 'Check with multiplication') };
  }

  // ---------- Read, write, and order numbers up to one million ----------
  function bigWrongs(n) {
    const rest = n % 1000, list = [];
    const add = (v, why) => { if (safeNumber(v) && v !== n && !list.some(([x]) => x === v)) list.push([v, why]); };
    if (String(n).includes('0')) add(Number(String(n).replace('0', '')), 'A zero is missing, so the other digits slide across.');
    if (n <= 100000) add(n * 10, 'An extra zero on the end makes the number 10 times bigger.');
    if (rest > 0 && rest < 10) {
      add(n - rest + rest * 10, `${rest} is in the ones place. You moved it to the tens.`);
      add(n - rest + rest * 100, `${rest} is in the ones place. You moved it to the hundreds.`);
    } else if (rest >= 10 && rest < 100 && rest % 10 === 0) {
      const tens = rest / 10;
      add(n - rest + tens * 100, `${chunk(rest)} is ${tens} tens. You wrote it as ${tens} hundreds.`);
      add(n - rest + tens, `${chunk(rest)} needs a zero on the end. You wrote ${tens} ones.`);
    } else if (rest === 0) {
      if (n >= 100) add(n / 100, 'You dropped two zeros.');
      if (n >= 10) add(n / 10, 'You dropped a zero, so this is 10 times too small.');
    }
    if (list.length < 3) add(n + 1, 'That is one more than the number.');
    if (list.length < 3) add(n - 1, 'That is one less than the number.');
    if (list.length < 3) add(n + 10, 'You added 1 ten. Read the digits as they are.');
    return list;
  }
  function orderWhy(n, best) {
    const a = String(n), b = String(best);
    if (a.length !== b.length) return `${grouped(n)} has ${a.length} digits. ${grouped(best)} has ${b.length}. More digits means a bigger whole number.`;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return `Look at the ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][i]} digit: ${a[i]} and ${b[i]}. ${a[i] > b[i] ? grouped(n) : grouped(best)} is bigger.`;
    return 'Compare the digits from the left.';
  }
  function big(rng, level) {
    if (level < 3 && rng() < .6) {
      let n;
      if (level === 1) n = int(rng, 1, 9) * 1000 + (rng() < .5 ? int(rng, 1, 9) : int(rng, 10, 99));
      else if (rng() < .2) n = 1000000;
      else if (rng() < .65) {
        let rest = int(rng, 0, 999);
        if (rest && rest % 100 === 0) rest += int(rng, 1, 9);
        n = int(rng, 100, 999) * 1000 + rest;
      } else n = (rng() < .5 ? int(rng, 1, 9) * 100 : int(rng, 2, 9) * 10) * 1000 + oneOf(rng, [0, 1, 2, 5, 6, 8, 10, 20, 40, 50]);
      const say = words(n);
      const pairs = n === 1000000 ? [[100000, 'A hundred thousand has five zeros. A million has six.'], [10000, 'Ten thousand is much smaller than a million.'], [999999, 'That is one less than a million.'], [1000, 'A thousand has three zeros. A million has six.']] : bigWrongs(n);
      return { topic: T.big, text: `Which number is ${say}?`, picture: draw(placeBoxes(n), 'The number in its places'), ...choose4(rng, grouped(n), pairs.map(([v, why]) => [grouped(v), why])),
        steps: n === 1000000 ? ['One million is a 1 followed by six zeros.', grouped(n) + '.'] : [`${say} is ${n >= 1000 ? chunk(Math.floor(n / 1000)) + ' thousand' : say}.`, n % 1000 ? `The rest is ${chunk(n % 1000)}. Keep the zeros in the empty places.` : 'There is nothing after the thousands, so the other places are 0.', grouped(n) + '.'], explain: draw(placeBoxes(n), 'Each digit in its place') };
    }
    if (level === 1 || rng() < .45) {
      const digits = level === 1 ? 4 : 5 + int(rng, 0, 1);
      let n = int(rng, 10 ** (digits - 1), 10 ** digits - 1);
      if (!String(n).includes('0')) n -= n % 10;
      return { topic: T.big, text: 'What number do the boxes show?', picture: draw(placeBoxes(n), 'A number in its places'), ...choose4(rng, grouped(n), bigWrongs(n).map(([v, why]) => [grouped(v), why])),
        steps: ['Read the places from the left. A 0 still takes a place.', `The boxes show ${words(n)}: ${grouped(n)}.`] , explain: draw(placeBoxes(n), 'The same places') };
    }
    const biggest = rng() < .5;
    const list = [];
    while (list.length < 4) {
      const digits = oneOf(rng, [4, 5, 5, 6, 6]);
      const n = int(rng, 10 ** (digits - 1), 10 ** digits - 1);
      if (!list.includes(n)) list.push(n);
    }
    if (rng() < .5) list[0] = int(rng, 100000, 999999), list[1] = int(rng, 10000, 99999);
    const best = (biggest ? Math.max : Math.min)(...list);
    const cards = pic(560, 100, list.map((n, i) => at(8 + i * 138, 16, rect(0, 0, 128, 68, COLOURS[i], 'stroke-width="3" rx="10"') + label(64, 34, grouped(n), grouped(n).length > 7 ? 16 : 20, 'class="n"'))).join(''));
    return { topic: T.big, text: `Which number is the ${biggest ? 'biggest' : 'smallest'}?`, picture: draw(cards, 'Four numbers'), ...choose4(rng, grouped(best), list.filter(n => n !== best).map(n => [grouped(n), orderWhy(n, best)])),
      steps: ['Compare how many digits there are. More digits means a bigger number.', 'When the lengths match, compare digits from the left.', `${grouped(best)} is the ${biggest ? 'biggest' : 'smallest'}.`], explain: draw(cards, 'The four numbers') };
  }

  const KINDS = [
    { id: 'threes', name: '三个三个地数', codes: ['AC9M2A01'], topics: [T.threes], make: threes },
    { id: 'shares', name: '平均分成几份', codes: [], topics: [T.shares], make: shares },
    { id: 'tens', name: '多10或多100', codes: [], topics: [T.tens], make: tens },
    { id: 'props', name: '换顺序来乘', codes: [], topics: [T.props], make: props },
    { id: 'mental', name: '心算乘除', codes: ['AC9M3N04', 'AC9M4A02', 'AC9M4N05', 'AC9M4N06'], topics: [T.mental], make: mental },
    { id: 'rightunit', name: '选对单位', codes: ['AC9M3M01', 'AC9M4M01', 'AC9M5M01'], topics: [T.units], make: units },
    { id: 'life', name: '生活里的乘法', codes: ['AC9M3N06'], topics: [T.life], make: life },
    { id: 'follow', name: '照指令算', codes: ['AC9M3N07', 'AC9M4N09'], topics: [T.follow], make: follow },
    { id: 'places', name: '左移一位', codes: ['AC9M4N05'], topics: [T.places], make: places },
    { id: 'big', name: '很大的数', codes: ['AC9M3N01'], topics: [T.big], make: big },
  ];
  const why = (q, given) => given === null || given === undefined || given === q.answer ? '' : q.choices ? q.choices[given]?.why ?? '' : q.traps?.find(([n]) => n === given)?.[1] ?? '';
  return { KINDS, why };
})();
if (typeof module !== 'undefined') module.exports = MATHS_MORE;
