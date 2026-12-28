// Ten kinds that fill the rest of the Year 2 and Year 3 gaps. Same question shape as pictures.js, used by the daily practice and by maths-more.html.
// The first nine gap kinds are maths-2.js. Words never name a school year. Typed answers have 3 digits at most.
// A wrong choice carries its own why. A typed answer carries traps: [[a wrong number, why]], which MATHS_3.why already reads.
// Map points: counting in 3s, equal shares, 10 or 100 more or less, properties of operations, mental multiplication and division,
// choosing units, modelling, following algorithms, ten times a place, numbers to one million.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js') });
const MATHS_MORE = (() => {
  const { int, oneOf, range, shuffle, NAMES, INK, PAPER, AGAIN, SKY, LEAF, SUN, CORAL, PLUM, TEAL, pic, svg, at, beside, below, titled, rect, circle, poly, label, line, path } = PICTURES.TOOLS;
  const T = { threes: 'mt_aHAM29nidj', shares: 'mt_Xp-rj46S2w', tens: 'mt_izien3ZX51', props: 'mt_Lb2ZnMdkYR', mental: 'mt_pjfmCMMPjO', units: 'mt_DOe893F6gN', life: 'mt_K3R0yaHVcx', follow: 'mt_zQfWqImxva', places: 'mt_QqG6IdmTSE', big: 'mt_JwP9QFv6gQ' };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const kid = rng => oneOf(rng, NAMES);
  const grouped = n => { const s = String(n); return s.length >= 5 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s; };
  const SMALL = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const chunk = n => n < 20 ? SMALL[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + SMALL[n % 10] : '') : `${SMALL[Math.floor(n / 100)]} hundred${n % 100 ? ' and ' + chunk(n % 100) : ''}`;
  // "and" only when the last three digits are under 100. A hundreds group after "thousand" follows a comma.
  const words = n => {
    if (n === 1000000) return 'one million';
    if (n < 1000) return chunk(n);
    const head = `${chunk(Math.floor(n / 1000))} thousand`, rest = n % 1000;
    if (!rest) return head;
    return rest < 100 ? `${head} and ${chunk(rest)}` : `${head}, ${chunk(rest)}`;
  };

  const safeNumber = v => Number.isInteger(v) && v >= 0 && v <= 1000000;
  const showNum = t => { const s = String(t); return /^\d+$/.test(s) && s.length >= 5 ? grouped(Number(s)) : s; };
  function choose4(rng, right, pairs) {
    const text = showNum(right), list = [[text, '']];
    for (const [v, why] of pairs) {
      const t = showNum(v);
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
    if (rng() < .8 && safeNumber(n) && n <= 999 && traps.length >= 3) return { unit, answer: n, traps };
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
    return pic(w, 124, line(8, y, w - 8, y, INK, 4, 'class="hop"') + jumps.map((j, i) => path(`M${xs[i]} ${y - 4}Q${(xs[i] + xs[i + 1]) / 2} ${y - 60} ${xs[i + 1] - 3} ${y - 8}m-13 -3l13 3l1 -13`, ['none', AGAIN], 3.5) + label((xs[i] + xs[i + 1]) / 2, 16, j, 21, `fill="${AGAIN}"`)).join('')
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
    // 4 parts, but not the same size
    unfair: { rects: [[0, 0, 70, 120], [70, 0, 50, 120], [120, 0, 35, 120], [155, 0, 25, 120]], angles: 0 },
    crooked: { rects: [[0, 0, 120, 60], [120, 0, 60, 60], [0, 60, 60, 60], [60, 60, 120, 60]], angles: 0 },
    eighths: { rects: [[0, 0, 45, 60], [45, 0, 45, 60], [90, 0, 45, 60], [135, 0, 45, 60], [0, 60, 45, 60], [45, 60, 45, 60], [90, 60, 45, 60], [135, 60, 45, 60]], angles: 8 },
  };
  const TRIS = [[[0, 0], [180, 0], [90, 60]], [[180, 0], [180, 120], [90, 60]], [[180, 120], [0, 120], [90, 60]], [[0, 120], [0, 0], [90, 60]]];
  const paint = i => COLOURS[i % COLOURS.length];
  function shape(kind, cls, round) {
    if (round) {
      const n = CUTS[kind].angles || 3, body = range(n, i => wedge(100, 100, 78, i * 2 * Math.PI / n, (i + 1) * 2 * Math.PI / n, paint(i), cls)).join('');
      if (kind === 'uneven') return pic(200, 200, [[0, Math.PI], [Math.PI, Math.PI * 1.3], [Math.PI * 1.3, Math.PI * 2]].map((a, i) => wedge(100, 100, 78, a[0], a[1], paint(i), cls)).join(''));
      return pic(200, 200, body);
    }
    if (kind === 'triangles') return pic(180, 120, TRIS.map((p, i) => poly(p, paint(i), 3, `class="${cls}"`)).join(''));
    const spec = kind === 'triangles' ? CUTS.grid : CUTS[kind];
    return pic(180, 120, spec.rects.map((r, i) => piece(...r, paint(i), cls)).join(''));
  }
  const PART = { 2: 'a half', 3: 'a third', 4: 'a quarter', 8: 'an eighth' };
  const NOT_FAIR = 'No, they are not the same size';
  const FAIR = { 2: 'Yes, they are halves', 3: 'Yes, they are thirds', 4: 'Yes, they are quarters', 8: 'Yes, they are eighths' };
  const partWhy = [['a half', 'Halves means 2 equal parts.'], ['a third', 'Thirds means 3 equal parts.'], ['a quarter', 'Quarters means 4 equal parts.'], ['a fifth', 'Count the parts again. There are not 5.'], ['an eighth', 'Eighths means 8 equal parts.']];
  const fairWhy = [['Yes, they are halves', 'Halves means 2 parts the same size.'], ['Yes, they are thirds', 'Thirds means 3 parts the same size.'], ['Yes, they are quarters', 'Quarters means 4 parts the same size.'], ['Yes, they are eighths', 'Eighths means 8 parts the same size.'], ];
  // "No" is always there to choose. n parts that are not the same size: the first wrong choice is the name for n parts.
  const fairOrNot = (rng, answer, n) => choose4(rng, answer, answer === NOT_FAIR ? [[FAIR[n], `Yes, there are ${n} parts. Now compare the biggest part with the smallest part. Do they match?`], ...shuffle(rng, fairWhy)] : [[NOT_FAIR, 'Put one part on top of another in your mind. They match.'], ...shuffle(rng, fairWhy)]);
  function named(rng, kind, round, askName) {
    const n = { halves: 2, thirds: 3, grid: 4, eighths: 8 }[kind];
    const picture = draw(shape(kind, 'part', round), round ? 'A circle cut into parts' : 'A rectangle cut into parts');
    if (askName) {
      const answer = PART[n];
      return { topic: T.shares, text: 'The parts are the same size. What is each part called?', picture, ...choose4(rng, answer, partWhy),
        steps: [`Count the parts. There are ${n}.`, `They are the same size, so each one is ${answer}.`], explain: picture };
    }
    const answer = FAIR[n];
    return { topic: T.shares, text: 'Are the parts of this shape the same size?', picture, ...fairOrNot(rng, answer, n),
      steps: [`There are ${n} parts and they match.`, `So ${answer[0].toLowerCase() + answer.slice(1)}.`], explain: picture };
  }
  function shaded(den, num, round) {
    const spec = { 2: CUTS.halves, 3: CUTS.thirds, 4: CUTS.grid, 8: CUTS.eighths }[den];
    // A colour is a [fill, stroke] pair. Passing the string '#fffdf8' paints fill '#' and stroke 'f', which the browser draws black.
    const plain = [PAPER, INK];
    if (round) return pic(200, 200, range(den, i => wedge(100, 100, 78, i * 2 * Math.PI / den, (i + 1) * 2 * Math.PI / den, i < num ? CORAL : plain, i < num ? 'on' : 'off')).join(''));
    return pic(180, 120, spec.rects.map((r, i) => piece(...r, i < num ? CORAL : plain, i < num ? 'on' : 'off')).join(''));
  }
  const NOT_EVEN = ['uneven', 'unfair', 'crooked'];
  function shares(rng, level) {
    if (level === 3) {
      const fair = ['grid', 'strips', 'triangles'], notFair = ['unfair', 'crooked', 'unfair', 'crooked', 'halves'], mode = int(rng, 1, 4);
      const first = mode === 1 || mode === 2 ? oneOf(rng, fair) : mode === 3 ? oneOf(rng, notFair) : 'unfair';
      const second = mode === 1 ? oneOf(rng, fair.filter(k => k !== first)) : mode === 3 ? oneOf(rng, fair) : mode === 2 ? oneOf(rng, notFair) : 'crooked';
      const left = shape(first, 'a', false), right = shape(second, 'b', false);
      const picture = draw(beside([below([left, pic(left.w, 28, label(left.w / 2, 8, 'First', 18))], 4), below([right, pic(right.w, 28, label(right.w / 2, 8, 'Second', 18))], 4)], 28), 'Two shapes cut into parts');
      const quarters = k => fair.includes(k);
      const rightAnswer = quarters(first) && quarters(second) ? 'Both show quarters' : quarters(first) ? 'Only the first shows quarters' : quarters(second) ? 'Only the second shows quarters' : 'Neither shows quarters';
      return { topic: T.shares, text: 'Look at both shapes. Which sentence is true?', picture, ...choose4(rng, rightAnswer, [['Both show quarters', 'Having 4 parts is not enough. Quarters are 4 parts of the same size. Check both shapes.'], ['Only the first shows quarters', 'Count the equal parts in the second shape too.'], ['Only the second shows quarters', 'Count the equal parts in the first shape too.'], ['Neither shows quarters', 'Four parts the same size are quarters, even when the parts are a different shape.']]),
        steps: ['Equal parts can be a different shape.', 'Quarters are 4 parts, and all 4 are the same size.', `${rightAnswer}.`], explain: picture };
    }
    if (level === 1) {
      const kind = oneOf(rng, ['halves', 'grid', 'uneven', 'unfair', 'crooked']), round = !['unfair', 'crooked'].includes(kind) && rng() < .5, n = kind === 'uneven' ? 3 : 4;
      if (NOT_EVEN.includes(kind)) {
        const picture = draw(shape(kind, 'part', round), round ? 'A circle cut into parts' : 'A rectangle cut into parts');
        return { topic: T.shares, text: 'Are the parts of this shape the same size?', picture, ...fairOrNot(rng, NOT_FAIR, n),
          steps: [`There are ${n} parts. Compare the biggest part with the smallest one.`, 'So no, they are not the same size.'], explain: picture };
      }
      return named(rng, kind, round, rng() < .5);
    }
    if (rng() < .4) return named(rng, oneOf(rng, ['thirds', 'eighths']), rng() < .5, rng() < .5);
    const den = oneOf(rng, [2, 3, 4, 8]), num = int(rng, 1, den - 1), round = rng() < .5, right = `${num}/${den}`;
    const picture = draw(shaded(den, num, round), round ? 'A circle with some parts coloured' : 'A rectangle with some parts coloured');
    const wrongs = [[`${den - num}/${den}`, 'That is the white part. Count the coloured parts.'], [`${num}/${den + 1}`, 'Count the parts again. The bottom number is how many equal parts there are.'], [`${num + 1}/${den}`, 'Count the coloured parts again.'], [`1/${den}`, 'That is only one part. Count every coloured part.'], [`${num}/${Math.max(2, den - 1)}`, 'The bottom number is the total number of parts.'], [`${den}/${den}`, 'That would be the whole shape. Count only the coloured parts.'], [`${num}/1`, 'The bottom number is how many equal parts, not 1.']];
    return { topic: T.shares, text: 'What fraction is coloured?', picture, ...choose4(rng, right, wrongs),
      steps: [`The shape has ${den} equal parts.`, `${num} of them ${num === 1 ? 'is' : 'are'} coloured, so the fraction is ${right}.`], explain: picture };
  }

  // ---------- 10 or 100 more or less, up to 1000 ----------
  const PLACE = [[1000000, 'millions', ''], [100000, 'hundred', 'thousands'], [10000, 'ten', 'thousands'], [1000, 'thousands', ''], [100, 'hundreds', ''], [10, 'tens', ''], [1, 'ones', '']];
  function placeBoxes(n, chart = 0, widest = n) { // widest: as many places as this number has
    const start = PLACE.findIndex(([w]) => widest >= w);
    const cols = PLACE.slice(start < 0 ? 6 : start);
    let left = n;
    const digits = cols.map(([w]) => { const d = Math.floor(left / w); left -= d * w; return d; });
    if (left || digits.some(d => d > 9)) throw new Error('bad places ' + n);
    // Wide enough that "thousands" does not run into the next column, including on a 7-place million.
    const W = cols.length >= 6 ? 108 : cols.length === 5 ? 104 : 112, size = cols.length >= 6 ? 16 : 18;
    const body = cols.map(([, a, b], i) => at(4 + i * W, 4, label(W / 2 - 2, b ? 14 : 22, a, size) + (b ? label(W / 2 - 2, 36, b, size) : '') + rect(4, 52, W - 12, 68, [PAPER, INK], 'stroke-width="3" rx="8"') + (cols[i][0] > n && i < cols.length - 1 ? '' : label(W / 2 - 2, 86, digits[i], 32, `data-worth="${cols[i][0]}" data-chart="${chart}" class="digit"`)))).join('');
    return pic(cols.length * W + 4, 136, body);
  }
  // The digits before and after × 10, ÷ 100 and the others: every digit moves to another place
  function moved(n, to, what) {
    const wide = Math.max(n, to);
    return draw(below([placeBoxes(n, 0, wide), pic(120, 34, label(60, 17, what, 24, `fill="${AGAIN}"`)), placeBoxes(to, 1, wide)], 4), 'The digits before and after');
  }
  // Says what happens to the hundreds or the tens, also when a ten goes over into the next hundred
  function stepWords(n, step, more) {
    const to = n + (more ? step : -step), sum = `${n} ${more ? '+' : '−'} ${step} = ${to}.`, h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, count = (k, one) => k === 1 ? `is 1 ${one}` : `are ${k || 'no'} ${one}s`;
    if (step === 100) return `There ${count(h, 'hundred')} in ${n}. One ${more ? 'more' : 'less'} makes ${h + (more ? 1 : -1)}: ${sum}`;
    if (more ? t < 9 : t > 0) return `There ${count(t, 'ten')} in the tens place. One ${more ? 'more' : 'less'} makes ${t + (more ? 1 : -1)}: ${sum}`;
    if (more) return `9 tens and 1 more ten make 10 tens. That is 1 new hundred and 0 tens: ${sum}`;
    return n === 1000 ? `1000 is the same as 100 tens. One less makes 99 tens: ${sum}` : `There are no tens to take. Swap 1 hundred for 10 tens. Take 1 ten, and 9 tens are left: ${sum}`;
  }
  function tens(rng, level) {
    if (level === 3) {
      const more = rng() < .55, n = more ? int(rng, 0, 890) : int(rng, 120, 1000);
      const mid = n + (more ? 100 : -100), answer = mid + (more ? 10 : -10);
      return { topic: T.tens, text: more ? `Add 100 to ${n}, then add 10. What number do you have?` : `Take 100 from ${n}, then take 10. What number do you have?`, picture: '', ...asAnswer(rng, answer, [[mid, more ? 'You added 100 and stopped. There is still 10 to add.' : 'You took away 100 and stopped. There is still 10 to take.'], [n + (more ? 10 : -10), more ? 'You added 10 and forgot the 100.' : 'You took away 10 and forgot the 100.'], [n, 'That is the number you started with.'], [answer + (more ? 10 : -10), 'You did the 10 twice.'], [n + (more ? 200 : -200), 'That changes the hundreds by 2. This is 100, then 10.']]),
        steps: [stepWords(n, 100, more), stepWords(mid, 10, more)], explain: draw(wideHops([n, mid, answer], [more ? '+100' : '−100', more ? '+10' : '−10']), 'Hundreds first, then tens') };
    }
    const step = level === 1 ? 10 : 100;
    const more = rng() < .55;
    let n = more ? int(rng, 0, Math.floor((1000 - step) / 10)) * 10 + int(rng, 0, 9) : int(rng, step + 10, 1000);
    if (step === 10 && rng() < .7) n = more ? int(rng, 0, 9) * 100 + 90 + int(rng, 0, 9) : int(rng, 1, 9) * 100 + int(rng, 0, 9);
    if (n + (more ? step : -step) > 1000 || n + (more ? step : -step) < 10) n = more ? 1000 - step : step + 10;
    const answer = n + (more ? step : -step), other = step === 10 ? 100 : 10, moved = n + (more ? other : -other);
    const picture = draw(placeBoxes(n), 'The number in its places');
    return { topic: T.tens, text: `What is ${step} ${more ? 'more' : 'less'} than ${n}?`, picture, ...asAnswer(rng, answer, [[n + (more ? 1 : -1), more ? 'You added 1. The jump is ' + step + '.' : 'You took away 1. The jump is ' + step + '.'], [n + (more ? -step : step), more ? 'That is ' + step + ' less, and the question asks for more.' : 'That is ' + step + ' more, and the question asks for less.'], [moved, `That changes the ${other === 100 ? 'hundreds' : 'tens'} by 1. This jump is ${step}.`], [answer + (more ? step : -step), 'You jumped twice.'], [n + (more ? step : -step) + (more ? 100 : -100) * (step === 10 ? 0 : 0) + 1, 'You changed the ones as well.']]),
      steps: [`Find the ${step === 100 ? 'hundreds' : 'tens'} of ${n} first.`, stepWords(n, step, more)], explain: draw(wideHops([n, answer], [`${more ? '+' : '−'}${step}`]), 'The jump') };
  }

  function dots(rows, cols) {
    const s = 28;
    return pic(cols * s + 8, rows * s + 8, range(rows, r => range(cols, c => circle(16 + c * s, 16 + r * s, 10, SUN, 'stroke-width="3"')).join('')).join(''));
  }
  function plates(n) {
    const s = 40;
    return pic(n * s + 8, s + 8, range(n, i => circle(s / 2 + 4 + i * s, s / 2 + 4, 14, [PAPER, INK], 'stroke-width="3" class="plate"')).join(''));
  }
  // ---------- Swap, regroup, or split a multiplication ----------
  function props(rng, level) {
    if (level === 1) {
      let a, b;
      do { a = int(rng, 3, 9); b = int(rng, 3, 9); } while (a === b);
      const right = `${b} × ${a}`;
      return { topic: T.props, text: `Which one is the same as ${a} × ${b}?`, picture: draw(dots(a, b), 'Rows and columns of dots'), ...expr(rng, right, [[`${a} + ${b}`, 'You added. These are groups, so use ×.'], [`${Math.max(a, b)} − ${Math.min(a, b)}`, 'You took one away from the other. Swap the factors instead.'], [`${a} × ${b - 1}`, `That is ${b - 1} groups of ${a}, one group too few.`], [`${a}${b}`, 'Putting the digits side by side is not multiplying.']]),
        steps: [`${a} × ${b} means ${a} groups of ${b}.`, `${b} groups of ${a} is the same number of things: ${b} × ${a} = ${a * b}.`], explain: draw(beside([titled(dots(a, b), `${a} × ${b} = ${a * b}`), titled(dots(b, a), `${b} × ${a} = ${a * b}`)], 40), 'The same dots, turned around') };
    }
    if (level === 2) {
      const a = int(rng, 2, 9), ones = int(rng, 2, 9), b = 10 + ones;
      const right = `${a} × 10 + ${a} × ${ones}`;
      return { topic: T.props, text: `Which one equals ${a} × ${b}?`, picture: '', ...expr(rng, right, [[`${a} × 10 + ${ones}`, `You multiplied ${a} by 10, but not by ${ones}. Both parts need × ${a}.`], [`${a} × 10 + ${a} × ${ones + 1}`, `${b} is 10 + ${ones}, not 10 + ${ones + 1}.`], [`${a} + 10 + ${ones}`, 'You added the three numbers. Each part is multiplied.'], [`${a} × ${ones} + 10`, `The 10 also has to be multiplied by ${a}.`]]),
        steps: [`Split ${b} into 10 + ${ones}.`, `${a} × 10 = ${a * 10} and ${a} × ${ones} = ${a * ones}.`, `Add the parts: ${a * 10} + ${a * ones} = ${a * b}.`], explain: draw(wideHops(['0', String(a * 10), String(a * b)], [`${a} × 10`, `${a} × ${ones}`]), 'The two parts added') };
    }
    if (rng() < .5) {
      let a, b;
      do { a = int(rng, 2, 5); b = int(rng, 2, 5); } while (a === b);
      const c = oneOf(rng, [2, 4, 5]);
      const right = `${a * b} × ${c}`;
      return { topic: T.props, text: `Which one equals ${a} × ${b} × ${c}?`, picture: draw(dots(a, b), 'Rows and columns of dots'), ...expr(rng, right, [[`${a} × ${b} + ${c}`, 'You added the last number. All three are multiplied.'], [`${a + b + c}`, 'You added. The signs are ×.'], [`${a} × ${b} × ${c + 1}`, 'Check the last factor. It changed.'], [`${a + b} × ${c}`, 'You added the first two. Multiply them.'], [`${a} × ${c} + ${b}`, 'You added a factor. All three are multiplied.'], [`${a * b} + ${c}`, 'You added the last number to the first product.']]),
        steps: [`First do ${a} × ${b} = ${a * b}.`, `Then ${a * b} × ${c} = ${a * b * c}.`, `${a} × ${b * c} gives the same answer. Multiply in any order.`], explain: draw(wideHops([a, a * b, a * b * c], [`× ${b}`, `× ${c}`]), 'Two of the numbers first') };
    }
    const a = int(rng, 3, 9), b = int(rng, 2, 9), product = a * b;
    return { topic: T.props, text: `Which one equals ${product} ÷ ${a}?`, picture: '', ...expr(rng, String(b), [[`${a} ÷ ${product}`, 'You swapped the two numbers. Division does not swap like multiplication.'], [String(a), `That is the number you divided by, not the answer.`], [String(product - a), 'You took away. This question is division.'], [String(product), 'That is the number you started with. You have not divided yet.'], [String(b + a), 'You added. This question is division.'], [String(product + a), 'You added the two numbers. Divide them.']]),
      steps: [`${product} ÷ ${a} asks how many groups of ${a} are in ${product}.`, `${b} × ${a} = ${product}, so the answer is ${b}.`], explain: draw(dots(b, a), `Groups of ${a}`) };
  }

  // ---------- Mental multiplication and division ----------
  function timesTen(rng, a, b) {
    const tens = b / 10, answer = a * b;
    return { topic: T.mental, text: `What is ${a} × ${b}?`, picture: '', ...asAnswer(rng, answer, [[a * tens, `You worked out ${a} × ${tens} and left off the zero. ${a} × ${b} is 10 times bigger.`], [a + b, 'You added. The sign is ×.'], [answer * 10, 'One zero is enough. You put on an extra one.'], [a * (tens + 1), `That is ${a} × ${tens + 1}, not ${a} × ${tens}.`]]),
      steps: [`Think of ${b} as ${tens} tens.`, `${a} × ${tens} tens = ${a * tens} tens.`, `${a * tens} tens is ${answer}, so ${a} × ${b} = ${answer}.`], explain: draw(titled(wideHops([`${tens} tens`, `${a * tens} tens`], [`× ${a}`]), `${a * tens} tens = ${answer}`), 'Tens first, then the number') };
  }
  function shareOut(rng, n, d) {
    const answer = n / d;
    return { topic: T.mental, text: `What is ${n} ÷ ${d}?`, picture: '', ...asAnswer(rng, answer, [[n * d, 'You multiplied. The sign is ÷.'], [answer * 10, 'The zero stays in the number you share, not as an extra one on the answer.'], [n - d, 'You took away. This question shares into equal groups.'], [d, 'That is how many are in a group, not the number of groups.'], [n + d, 'You added. The sign is ÷.']]),
      steps: [`Ask: how many groups of ${d} make ${n}?`, `${answer} × ${d} = ${n}, so ${n} ÷ ${d} = ${answer}.`], explain: draw(wideHops([0, n], [`${answer} × ${d}`]), 'The groups together') };
  }
  function mental(rng, level) {
    if (level === 1) {
      const roll = rng();
      if (roll < .2) {
        const a = int(rng, 2, 9), zero = rng() < .5, factor = zero ? 0 : 1, answer = zero ? 0 : a;
        const groups = zero ? draw(plates(a), 'Empty plates') : draw(dots(1, a), 'One group');
        return { topic: T.mental, text: `What is ${a} × ${factor}?`, picture: groups, ...asAnswer(rng, answer, zero ? [[a, 'You left the first number as it was. Groups of 0 are 0.'], [1, 'Multiplying by 0 is not 1.'], [a * 10, 'You put a zero on the end. × 0 means there are no groups.']] : [[1, 'You wrote the 1 and forgot the other factor.'], [a + 1, 'You added 1. × 1 leaves the number as it is.'], [a * 11, 'You wrote the digit twice. × 1 does not do that.']]),
          steps: zero ? [`${a} groups of 0 is still nothing.`, `${a} × 0 = 0.`] : [`1 group of ${a} is ${a}.`, `${a} × 1 = ${a}.`], explain: groups };
      }
      if (roll < .7) return timesTen(rng, int(rng, 2, 9), oneOf(rng, [20, 30, 40, 50]));
      const [n, d] = oneOf(rng, [[60, 3], [80, 4], [40, 2], [90, 3], [50, 5], [30, 3]]);
      return shareOut(rng, n, d);
    }
    if (level === 2) {
      if (rng() < .6) return timesTen(rng, int(rng, 2, 9), oneOf(rng, [60, 70, 80, 90]));
      const [n, d] = oneOf(rng, [[120, 3], [240, 6], [180, 3], [360, 4], [150, 5], [160, 4], [210, 3], [320, 8], [270, 9], [200, 5]]);
      return shareOut(rng, n, d);
    }
    const roll = rng();
    if (roll < .4) {
      const k = int(rng, 3, 9), kind = int(rng, 0, 3);
      const [a, b, c] = [[25, 4, k], [4, 25, k], [15, 2, k], [50, 2, k]][kind], answer = a * b * c;
      return { topic: T.mental, text: `What is ${a} × ${b} × ${c}?`, picture: '', ...asAnswer(rng, answer, [[a * b, `You stopped after ${a} × ${b}. You still have to do × ${c}.`], [b * c, `You did ${b} × ${c} and left out the ${a}.`], [a + b + c, 'You added the three numbers. Multiply them.'], [answer + a, 'You added a factor at the end. Multiply all three.']]),
        steps: [`${a} × ${b} = ${a * b} is a friendly pair. Do that first.`, `Then ${a * b} × ${c} = ${answer}.`], explain: draw(wideHops([a, a * b, answer], [`× ${b}`, `× ${c}`]), 'The friendly pair first') };
    }
    if (roll < .7) {
      const d = oneOf(rng, [20, 30, 40, 50, 60, 70, 80]), q = int(rng, 4, 9);
      return shareOut(rng, d * q, d);
    }
    let a = 6, mult = 80, c = 4, answer = 120;
    for (let i = 0; i < 40; i++) {
      const A = int(rng, 2, 9), M = oneOf(rng, [20, 30, 40, 50, 60, 70, 80, 90]), C = int(rng, 2, 9), ans = A * M / C;
      if (Number.isInteger(ans) && ans !== A && ans !== M && ans !== C && ans <= 999) { a = A; mult = M; c = C; answer = ans; break; }
    }
    return { topic: T.mental, text: `What is ${a} × ${mult} ÷ ${c}?`, picture: '', ...asAnswer(rng, answer, [[a * mult, `You did ${a} × ${mult} and forgot to divide by ${c}.`], [a * mult * c, 'The last sign is ÷, not ×.'], [a + mult, 'You added. The first sign is ×.'], [mult, `That is the middle number. You still have to use ${a} and ${c}.`], [answer + c, 'You added at the end. The last sign is ÷.']]),
      steps: [`Work from left to right. First ${a} × ${mult} = ${a * mult}.`, `Then ${a * mult} ÷ ${c} = ${answer}.`], explain: draw(wideHops([a, a * mult, answer], [`× ${mult}`, `÷ ${c}`]), 'One step after the other') };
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
  const an = thing => /^[aeiou]/.test(thing) ? 'An' : 'A', RIGHT = { cm: 'centimetres', m: 'metres', g: 'grams', kg: 'kilograms', mL: 'millilitres', L: 'litres' };
  // Why the bigger or the smaller unit of the same kind does not fit
  const SIZE_WHY = { cm: 'A metre is as long as a big step. That is much too long here.', m: 'A centimetre is only as wide as a finger. That is much too short here.', g: 'A kilogram is as heavy as a big bag of flour. That is much too heavy here.', kg: 'A gram is as light as a paper clip. That is much too light here.', mL: 'A litre is a whole carton of milk. That is much too big here.', L: 'A millilitre is only a few drops. That is much too small here.' };
  const PAIR = { cm: 'm', m: 'cm', g: 'kg', kg: 'g', mL: 'L', L: 'mL' };
  const UNIT_KIND = { cm: 'length', m: 'length', g: 'mass', kg: 'mass', mL: 'capacity', L: 'capacity', '°C': 'temp' };
  const otherKind = unit => ['cm', 'm', 'g', 'kg', 'mL', 'L', '°C'].filter(u => UNIT_KIND[u] !== UNIT_KIND[unit]);
  function unitPic(thing, n, claim) {
    return pic(460, 150, label(230, 48, thing, 28, 'class="thing"') + label(claim ? 160 : 230, 108, n, 42, 'class="shown"') + (claim ? label(300, 108, claim, 28, 'class="claim"') : ''));
  }
  const measureStem = (thing, tail, n) => {
    const article = /^[aeiou]/.test(thing) ? 'An' : 'A';
    return tail === 'weighs' || tail === 'holds' ? `${article} ${thing} ${tail} about ${n} ___` : `${article} ${thing} is about ${n} ___ ${tail}`;
  };
  const measureSentence = (thing, tail, n, unit) => {
    const article = /^[aeiou]/.test(thing) ? 'An' : 'A';
    if (tail === 'weighs' || tail === 'holds') return `${article} ${thing} ${tail} about ${n} ${unit}`;
    if (tail) return `${article} ${thing} is about ${n} ${unit} ${tail}`;
    return `${article} ${thing} is about ${n} ${unit}`;
  };
  const saidSentence = (who, thing, tail, n, unit) => {
    const article = /^[aeiou]/.test(thing) ? 'an' : 'a';
    if (tail === 'weighs' || tail === 'holds') return `${who} says ${article} ${thing} ${tail} about ${n} ${unit}`;
    if (tail) return `${who} says ${article} ${thing} is about ${n} ${unit} ${tail}`;
    return `${who} says a ${thing} is about ${n} ${unit}`;
  };
  // How much something holds is capacity. Grams would also be a sensible weight, so they are not a choice.
  const noMass = (unit, list) => (unit === 'mL' || unit === 'L') ? list.filter(u => u !== 'g' && u !== 'kg') : list;
  // Unless the water is measured with a jug: then grams and kilograms are wrong, and a good mistake to talk about.
  const JUG = { mL: true, L: true }, JUG_WHY = [['g', 'Grams say how heavy something is. A jug shows how much space the water fills.'], ['kg', 'Kilograms say how heavy something is. A jug shows how much space the water fills.']];
  function units(rng, level) {
    if (level === 3) {
      const who = kid(rng);
      if (rng() < .5) {
        const weather = rng() < .25;
        if (weather) {
          const [name, n] = oneOf(rng, WEATHER), said = oneOf(rng, ['cm', 'kg', 'mL']);
          const pool = ['cm', 'kg', 'mL', 'm', 'g', 'L'].filter(u => u !== said);
          return { topic: T.units, text: `${saidSentence(who, name, '', n, said)}. Which one should it say?`, picture: draw(unitPic(name, n, said), 'A temperature written with the wrong unit'), ...choose4(rng, `${n} °C`, pool.map(u => [`${n} ${u}`, `The unit ${u} does not measure how warm something is.`])),
            steps: ['We measure how warm or cold it is in degrees Celsius.', `So it should say ${n} °C.`], explain: draw(unitPic(name, n, '°C'), 'The temperature with the right unit') };
        }
        const [thing, tail, unit, sizes] = oneOf(rng, THINGS), n = oneOf(rng, sizes);
        const said = oneOf(rng, noMass(unit, ['cm', 'm', 'g', 'kg', 'mL', 'L']).filter(u => u !== unit));
        const pool = noMass(unit, ['cm', 'm', 'g', 'kg', 'mL', 'L', '°C']).filter(u => u !== unit && u !== said);
        return { topic: T.units, text: `${saidSentence(who, thing, tail, n, said)}. Which one should it say?`, picture: draw(unitPic(thing, n, said), 'A measure written with the wrong unit'), ...choose4(rng, `${n} ${unit}`, pool.map(u => [`${n} ${u}`, UNIT_WHY[u] + ` ${an(thing)} ${thing} is measured in ${RIGHT[unit]}.`])),
          steps: [UNIT_WHY[unit], measureSentence(thing, tail, n, unit) + '.'], explain: draw(unitPic(thing, n, unit), 'The measure with the right unit') };
      }
      const weather = rng() < .2;
      let thing, tail, n, unit;
      if (weather) { const row = oneOf(rng, WEATHER); thing = row[0]; n = row[1]; unit = '°C'; tail = ''; }
      else { const row = oneOf(rng, THINGS); thing = row[0]; tail = row[1]; unit = row[2]; n = oneOf(rng, row[3]); }
      const sentence = (num, u) => measureSentence(thing, tail, num, u);
      const wrongUnits = noMass(unit, otherKind(unit));
      return { topic: T.units, text: 'Which sentence is right?', picture: draw(unitPic(thing, n), 'The thing and the number'), ...choose4(rng, sentence(n, unit), [[sentence(n, wrongUnits[0]), UNIT_WHY[wrongUnits[0]] + ` This one needs ${unit}.`], [sentence(n * 10, unit), 'The number in the picture is not ten times bigger.'], [sentence(n, wrongUnits[1]), UNIT_WHY[wrongUnits[1]] + ` This one needs ${unit}.`]]),
        steps: [UNIT_WHY[unit], sentence(n, unit) + '.'], explain: draw(unitPic(thing, n, unit), 'The right unit') };
    }
    if (level === 1 && rng() < .2) {
      const [name, n] = oneOf(rng, WEATHER);
      return { topic: T.units, text: `A ${name} is about ${n} ___. Which unit fits?`, picture: draw(unitPic(name, n), 'A temperature'), ...choose4(rng, '°C', [['°C', UNIT_WHY['°C']], ['cm', 'Centimetres measure length, not how warm it is.'], ['kg', 'Kilograms measure weight, not how warm it is.'], ['mL', 'Millilitres measure a drink, not how warm it is.']]),
        steps: [UNIT_WHY['°C'], `${n} degrees Celsius is written ${n} °C.`], explain: draw(unitPic(name, n, '°C'), 'The temperature') };
    }
    const [thing, tail, unit, sizes] = oneOf(rng, THINGS), n = oneOf(rng, sizes);
    const ask = `${JUG[unit] ? 'We measure the water with a jug. ' : ''}${level === 1 ? 'Which unit fits?' : 'Which unit is the right size?'}`;
    const other = noMass(unit, otherKind(unit)).map(u => [u, u === '°C' ? 'Degrees Celsius measure temperature.' : UNIT_WHY[u] + ` This one needs ${unit}.`]);
    const wrongs = [[PAIR[unit], SIZE_WHY[unit]], ...other];
    return { topic: T.units, text: `${measureStem(thing, tail, n)}${JUG[unit] ? ' of water' : ''}. ${ask}`, picture: draw(unitPic(thing, n), 'The thing being measured'), ...choose4(rng, unit, JUG[unit] ? [wrongs[0], ...JUG_WHY, ...other] : wrongs),
      steps: [UNIT_WHY[unit], `${n} ${RIGHT[unit]} is a sensible size here, so the unit is ${unit}.`], explain: draw(unitPic(thing, n, unit), 'The right unit') };
  }

  // ---------- Multiplication, area, half, and converting units ----------
  function cells(cols, rows, skip) {
    const s = 40;
    const spots = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!(skip && r === rows - 1 && c === cols - 1)) spots.push([c, r]);
    return pic(cols * s + 16, rows * s + 16, spots.map(([c, r]) => rect(8 + c * s, 8 + r * s, 34, 34, TEAL, 'stroke-width="3" rx="4" class="cell"')).join(''));
  }
  function life(rng, level) {
    if (level === 1) {
      const cols = int(rng, 2, 6), rows = int(rng, 2, 5), skip = rng() < .5, answer = cols * rows - (skip ? 1 : 0);
      const per = 2 * (cols + rows), wrongs = [[per, 'You counted the distance around the edge. Count the squares inside.'], [cols + rows, 'You added the sides. Multiply the rows by the columns, then check a gap.'], [cols, 'That is one row. Count every row.'], [rows, 'That is one column. Count every column.'], [answer + 1, 'You filled a square that is not there.'], [answer - 1, 'You missed a square.']];
      return { topic: T.life, text: 'How many squares does this shape cover?', picture: draw(cells(cols, rows, skip), 'A shape on a grid'), unit: 'squares', ...asAnswer(rng, answer, wrongs),
        steps: skip ? [`A full rectangle of ${cols} by ${rows} would be ${cols * rows}.`, `One corner square is missing: ${cols * rows} − 1 = ${answer}.`] : [`There are ${rows} rows with ${cols} squares in each.`, `${rows} × ${cols} = ${answer}.`], explain: draw(cells(cols, rows, skip), 'The squares counted by the grid') };
    }
    if (level === 2 && rng() < .55) {
      // Three different lengths, exactly one of them the longest. The picture only gives the conversion, the same way the conversion questions do.
      const triples = [[[50, 'cm'], [2, 'm'], [1, 'm']], [[150, 'cm'], [3, 'm'], [1, 'm']], [[250, 'cm'], [1, 'm'], [4, 'm']], [[200, 'cm'], [3, 'm'], [1, 'm']], [[3, 'm'], [100, 'cm'], [4, 'm']], [[4, 'm'], [150, 'cm'], [2, 'm']], [[2, 'm'], [500, 'cm'], [3, 'm']], [[100, 'cm'], [3, 'm'], [2, 'm']], [[5, 'm'], [200, 'cm'], [3, 'm']], [[6, 'm'], [250, 'cm'], [4, 'm']], [[8, 'm'], [300, 'cm'], [5, 'm']], [[400, 'cm'], [2, 'm'], [5, 'm']], [[350, 'cm'], [1, 'm'], [4, 'm']], [[50, 'cm'], [2, 'm'], [300, 'cm']], [[7, 'm'], [150, 'cm'], [4, 'm']], [[80, 'cm'], [1, 'm'], [2, 'm']], [[90, 'cm'], [2, 'm'], [150, 'cm']], [[6, 'm'], [500, 'cm'], [4, 'm']], [[9, 'm'], [400, 'cm'], [7, 'm']], [[250, 'cm'], [4, 'm'], [300, 'cm']]];
      const items = oneOf(rng, triples).map(([n, u]) => ({ text: `${n} ${u}`, cm: u === 'm' ? n * 100 : n }));
      const winner = items.reduce((a, b) => a.cm > b.cm ? a : b);
      const fact = draw(pic(420, 100, label(210, 58, '1 m = 100 cm', 28)), 'How metres and centimetres match');
      return { topic: T.life, text: `Which is the longest, ${items[0].text}, ${items[1].text} or ${items[2].text}?`, picture: fact, ...choose4(rng, winner.text, [...items.filter(i => i !== winner).map(i => [i.text, `${i.text} is ${i.cm} cm. The longest is ${winner.cm} cm.`]), ['They are all the same', 'Change every length to centimetres. 1 m = 100 cm. They are not the same.']]),
        steps: ['Change metres to centimetres. 1 m = 100 cm.', `${items.map(i => `${i.text} is ${i.cm} cm`).join(' and ')}.`, `${winner.text} is the longest.`], explain: fact };
    }
    if (level === 2) {
      const toCm = rng() < .5, n = int(rng, 2, 12), answer = toCm ? n * 100 : n, from = toCm ? n : n * 100;
      const text = toCm ? `How many centimetres is ${n} m?` : `How many metres is ${from} cm?`;
      return { topic: T.life, text, picture: draw(pic(420, 120, label(210, 36, '1 m = 100 cm', 24) + label(210, 90, toCm ? `${n} m` : `${from} cm`, 32, 'class="shown"')), 'A conversion'), ...asAnswer(rng, answer, toCm ? [[n * 10, 'You added one zero. A metre has two zeros in centimetres: × 100.'], [n, 'You left the number as it was. The unit changed, so the number changes.'], [n * 1000, 'That is millimetres in a metre. Centimetres use × 100.']] : [[from, 'You did not change the unit. 100 cm = 1 m.'], [from / 10, 'You only dropped one zero. 100 cm = 1 m, so drop two zeros.'], [from * 10, 'You made it bigger. Centimetres are smaller, so the number of metres is smaller.']]),
        steps: toCm ? ['Every metre is 100 centimetres long.', `There are ${n} metres: ${n} × 100 = ${answer}.`] : ['Every 100 centimetres make 1 metre.', `See how many hundreds are in ${from}: ${from} ÷ 100 = ${answer}.`], explain: draw(wideHops([toCm ? `${n} m` : `${from} cm`, String(answer)], [toCm ? '× 100' : '÷ 100']), 'The conversion') };
    }
    const roll = rng();
    if (roll < .34) {
      const rows = int(rng, 3, 6), chairs = int(rng, 3, 6), books = oneOf(rng, [2, 3]), answer = rows * chairs * books;
      const grid = pic(chairs * 36 + 8, rows * 36 + 8, range(rows * chairs, i => rect(4 + (i % chairs) * 36, 4 + Math.floor(i / chairs) * 36, 30, 30, SUN, 'stroke-width="3" rx="4" class="chair"')).join(''));
      return { topic: T.life, text: `There are ${rows} rows of ${chairs} chairs. Each chair has ${books} books. How many books are there?`, picture: draw(grid, 'Rows of chairs'), unit: 'books', ...asAnswer(rng, answer, [[rows * chairs, 'That is the number of chairs. Each chair has more than one book.'], [chairs * books, 'That is one row of books. Count every row.'], [rows + chairs + books, 'You added. There are equal rows, so multiply.'], [rows * chairs + books, 'You added the books once. Multiply by the books.'], [rows * books, 'That is one column of books. Count every column.'], [answer + books, 'You added one extra book, not one book for every chair.']]),
        steps: [`First find how many chairs there are: ${rows} × ${chairs} = ${rows * chairs}.`, `Every chair has ${books} books: ${rows * chairs} × ${books} = ${answer}.`], explain: draw(wideHops([`${rows} rows`, `${rows * chairs} chairs`, `${answer} books`], [`× ${chairs}`, `× ${books}`]), 'Chairs, then books') };
    }
    if (roll < .67) {
      let w, h, area;
      do { w = int(rng, 3, 8); h = int(rng, 2, 6); area = w * h; } while (area === 2 * (w + h));
      const s = 36, left = 52, top = 28;
      const outline = rect(left, top, w * s, h * s, TEAL, 'stroke-width="3" rx="6"') + label(left + w * s / 2, 14, `${w} m`, 18) + label(24, top + h * s / 2, `${h} m`, 18);
      return { topic: T.life, text: `A rug is ${w} m long and ${h} m wide. How many square metres does it cover?`, picture: draw(pic(left + w * s + 16, top + h * s + 16, outline), 'A rug marked with its length and width'), unit: 'square metres', ...asAnswer(rng, area, [[2 * (w + h), 'You found the distance around the rug. Area covers the inside.'], [w + h, 'You added the sides. Area multiplies them.'], [w, 'That is only the length.'], [h, 'That is only the width.']]),
        steps: [`The rug is a rectangle ${w} by ${h}.`, `Area: ${w} × ${h} = ${area} square metres.`], explain: draw(pic(w * s + 8, h * s + 8, range(h, r => range(w, c => rect(c * s, r * s, 32, 32, TEAL, 'stroke-width="3" class="cell"')).join('')).join('')), 'One square for each square metre') };
    }
    const who = kid(rng), n = oneOf(rng, [50, 80, 100, 150, 200, 250]), answer = n * 2;
    return { topic: T.life, text: `A recipe needs ${n} g of flour. ${who} makes double. How many grams of flour?`, picture: draw(pic(220, 140, rect(50, 20, 120, 100, SUN, 'stroke-width="3" rx="16"') + label(110, 70, `${n} g`, 28, 'class="shown"')), 'A bag of flour'), unit: 'g', ...asAnswer(rng, answer, [[n, 'That is one recipe. Double means two of them.'], [n + 2, 'Double means × 2, not + 2.'], [n * 10, 'You put on a zero. Double means × 2.'], [Math.round(n / 2), 'That is half. The recipe is being doubled.']]),
      steps: [`One recipe uses ${n} g.`, `Double means two times as much: ${n} × 2 = ${answer}.`], explain: draw(wideHops(['0 g', `${n} g`, `${answer} g`], [`+ ${n}`, `+ ${n}`]), 'Two lots of flour') };
  }

  // ---------- Follow the steps, including one decision ----------
  function cards(lines) {
    const W = 520;
    return pic(W, lines.length * 42 + 8, lines.map((t, i) => rect(6, 6 + i * 42, W - 12, 36, [PAPER, INK], 'stroke-width="2.5" rx="8"') + label(W / 2, 24 + i * 42, t, 16, 'class="step"')).join(''));
  }
  const shownSteps = lines => draw(cards(lines), lines.join(' '));
  function follow(rng, level) {
    const explain = (points, jumps) => draw(wideHops(points.map(String), jumps), 'The steps worked out');
    const ask = 'Follow the steps. What do you have?';
    if (level === 1) {
      const n = int(rng, 3, 12), a = int(rng, 2, 9), addFirst = rng() < .5;
      const answer = addFirst ? (n + a) * 2 : n * 2 + a;
      const lines = addFirst ? [`Start with ${n}.`, `Add ${a}.`, 'Double it.'] : [`Start with ${n}.`, 'Double it.', `Add ${a}.`];
      const stopped = addFirst ? n + a : n * 2;
      return { topic: T.follow, text: ask, picture: shownSteps(lines), ...asAnswer(rng, answer, [[stopped, 'You did the first step and stopped. There is another step.'], [addFirst ? n * 2 + a : (n + a) * 2, 'You did the steps in the wrong order. Read from the top.'], [n + a, 'You added, but you also have to double.'], [n * 2, 'You doubled, but you also have to add.'], [n, 'That is the number you started with.'], [a, 'That is only the number you add. Do both steps.']]),
        steps: addFirst ? [`The first step is to add: ${n} + ${a} = ${n + a}.`, `Then double: ${n + a} × 2 = ${answer}.`] : [`The first step is to double: ${n} × 2 = ${n * 2}.`, `Then add: ${n * 2} + ${a} = ${answer}.`], explain: explain(addFirst ? [n, n + a, answer] : [n, n * 2, answer], addFirst ? [`+${a}`, '×2'] : ['×2', `+${a}`]) };
    }
    if (level === 2) {
      const n = int(rng, 4, 24), cut = int(rng, 8, 16), sub = int(rng, 1, Math.min(4, n - 1)), add = int(rng, 1, 5);
      const more = n > cut, answer = more ? n - sub : n + add, other = more ? n + add : n - sub;
      const lines = [`Start with ${n}.`, `If it is more than ${cut}, take away ${sub}.`, `If it is not, add ${add}.`];
      return { topic: T.follow, text: ask, picture: shownSteps(lines), ...asAnswer(rng, answer, [[other, `Check the first line. ${n} is ${more ? 'more' : 'not more'} than ${cut}, so use that line only.`], [n, 'You have not done the step yet.'], [n - sub + add, 'You did both lines. Only one of them matches.'], [more ? n + sub : n + add + sub, 'You went the wrong way on the line that matches.'], [n * 2, 'You doubled the starting number. Use the line that matches.'], [n + add + sub + 1, 'You used both lines and then added 1. Only one line matches.']]),
        steps: [`${n} is ${more ? 'more' : 'not more'} than ${cut}.`, more ? `So take away ${sub}: ${n} − ${sub} = ${answer}.` : `So add ${add}: ${n} + ${add} = ${answer}.`], explain: explain([n, answer], [more ? `−${sub}` : `+${add}`]) };
    }
    const roll = rng();
    if (roll < .34) {
      const n = int(rng, 3, 12), answer = n * 3;
      const lines = [`Start with ${n}.`, 'Double it.', `Add ${n} once more.`];
      return { topic: T.follow, text: ask, picture: shownSteps(lines), ...asAnswer(rng, answer, [[n * 2, `You doubled ${n} and stopped. Add ${n} once more.`], [n * 2 + 1, 'Add the starting number, not 1.'], [n * 4, 'You doubled twice. The last step adds the starting number once.'], [n + n, 'That is only two lots. The steps make three lots.']]),
        steps: [`Double: ${n} × 2 = ${n * 2}.`, `Add the starting number again: ${n * 2} + ${n} = ${answer}.`, `That is ${n} three times.`], explain: explain([n, n * 2, answer], ['×2', `+${n}`]) };
    }
    if (roll < .67) {
      const once = x => x % 2 ? x + 1 : x / 2;
      const n = int(rng, 5, 30), mid = once(n), answer = once(mid);
      const lines = [`Start with ${n}.`, 'Do this two times:', 'If the number is even, halve it.', 'If it is odd, add 1.'];
      return { topic: T.follow, text: ask, picture: shownSteps(lines), ...asAnswer(rng, answer, [[mid, 'That is after one time. Do the steps again.'], [n, 'You have not done the steps yet.'], [n + 2, 'You added 1 twice. An even number is halved instead.'], [n * 2, 'You doubled. Even numbers are halved, and odd numbers go up by 1.'], [mid + 2, 'Check the second number before you choose halve or add.']]),
        steps: [`${n} is ${n % 2 ? 'odd, so add 1' : 'even, so halve it'}: ${mid}.`, `${mid} is ${mid % 2 ? 'odd, so add 1' : 'even, so halve it'}: ${answer}.`], explain: explain([n, mid, answer], [n % 2 ? '+1' : '÷2', mid % 2 ? '+1' : '÷2']) };
    }
    const start = int(rng, 3, 16), add = int(rng, 2, 9), got = start * 2 + add;
    const lines = ['Doubled a number.', `Added ${add}.`, `Got ${got}.`];
    return { topic: T.follow, text: 'Follow the steps. What did I start with?', picture: shownSteps(lines), ...asAnswer(rng, start, [[got - add, `You took away ${add} and stopped. That number was doubled, so halve it.`], [start + add, 'You halved and then added again. Stop after the halving.'], [got, 'That is the number you ended with, not the one you started with.'], [start + 1, 'That is one more than the starting number.'], [add % 2 === 0 ? got / 2 : start + 2, add % 2 === 0 ? `You halved ${got} first. Undo the last step first: take away ${add}.` : 'You changed the starting number by 2. Undo the adding, then halve.']]),
      steps: [`Undo the adding first: ${got} − ${add} = ${got - add}.`, `Undo the doubling: ${got - add} ÷ 2 = ${start}.`], explain: explain([got, got - add, start], [`−${add}`, '÷2']) };
  }

  // ---------- A digit one place to the left is 10 times as big ----------
  const g = n => n >= 10000 ? grouped(n) : String(n);
  function placePair(rng, digit, smallPlaces, shift) {
    const big = digit * 10 ** (smallPlaces + shift), small = digit * 10 ** smallPlaces, answer = 10 ** shift;
    const fewer = 10 ** (shift - 1), picture = draw(beside([placeBoxes(big, 0), placeBoxes(small, 1)], 24), 'The same digit in two numbers');
    const tooFew = shift === 1 ? 'The digit itself is not the answer. Look at how far it moved.' : `That is ${shift - 1 === 1 ? 'one place' : shift - 1 + ' places'} too few. Each place is × 10.`;
    if (rng() < .5) {
      return { topic: T.places, text: `The ${digit} in ${g(big)} is how many times the ${digit} in ${g(small)}?`, picture, ...asAnswer(rng, answer, [[fewer, tooFew], [big - small, 'You found the difference. The question asks how many times as big.'], [digit, 'That is the digit. Its place decides what it is worth.'], [10 ** (shift + 1), 'That is one place too many.']]),
        steps: [`In ${g(small)}, the ${digit} is worth ${g(small)}.`, `In ${g(big)}, the ${digit} is worth ${g(big)}.`, `${g(big)} ÷ ${g(small)} = ${answer}. Each place to the left is × 10.`], explain: draw(placeBoxes(big), 'The bigger place') };
    }
    return { topic: T.places, text: `What is ${g(big)} ÷ ${g(small)}?`, picture, ...asAnswer(rng, answer, [[fewer, 'Count the places the digit moved. Each place is × 10.'], [big - small, 'You took away. The sign is ÷.'], [answer * 10, 'Count the zeros in the right place. One extra zero is 10 times too many.'], [big, 'You have not divided yet.']]),
      steps: [`Ask: how many times bigger is ${g(big)} than ${g(small)}? Each place to the left is 10 times bigger.`, `${g(small)} × ${answer} = ${g(big)}, so ${g(big)} ÷ ${g(small)} = ${answer}.`], explain: draw(placeBoxes(big), 'The number being divided') };
  }
  const PLACES_10 = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'];
  // What × 10, ÷ 100 and the others do to every digit
  function moves(by, sign) {
    const k = String(by).length - 1, far = k === 1 ? '1 place' : `${k} places`;
    return sign === '×' ? `× ${g(by)} moves every digit ${far} to the left. ${k === 1 ? 'A zero fills' : 'Zeros fill'} the empty ${k === 1 ? 'place' : 'places'}.` : `÷ ${g(by)} moves every digit ${far} to the right.`;
  }
  function timesBy(rng, left, right) {
    const answer = left * right;
    const other = right === 10 ? 100 : right === 100 ? 10 : 100;
    return { topic: T.places, text: `What is ${g(left)} × ${g(right)}?`, picture: '', ...asAnswer(rng, answer, [[left, 'You left the first number as it was. Multiplying puts zeros on the end.'], [left * other, 'Count the zeros. That is the wrong number of places.'], [answer + left, 'You added the first number again after the zeros.'], [left + right, 'You added. This question multiplies.']]),
      steps: [moves(right, '×'), `${g(left)} × ${g(right)} = ${g(answer)}.`], explain: moved(left, answer, `× ${g(right)}`) };
  }
  function timesWords(rng, n) {
    const answer = n * 10;
    return { topic: T.places, text: `What is 10 times ${g(n)}?`, picture: '', ...asAnswer(rng, answer, [[n, 'That is the number itself. 10 times it is bigger.'], [n * 100, 'That is 100 times the number. This is 10 times.'], [n + 10, 'You added 10. 10 times means × 10.'], [answer + n, 'You added the number again after the zero.']]),
      steps: [`10 times ${g(n)} is ${g(n)} × 10. ${moves(10, '×')}`, `The ${String(n)[0]} goes from the ${PLACES_10[String(n).length - 1]} to the ${PLACES_10[String(n).length]}: ${g(n)} × 10 = ${g(answer)}.`], explain: moved(n, answer, '× 10') };
  }
  function divideQ(rng, n, d) {
    const answer = n / d, extra = answer * 100 === n ? d : answer * 100;
    return { topic: T.places, text: `What is ${g(n)} ÷ ${g(d)}?`, picture: '', ...asAnswer(rng, answer, [[n, 'You have not divided yet.'], [answer * 10, 'That is one extra zero. Count the places again.'], [extra, 'Count the zeros. That is the wrong number of places.'], [n - d, 'You took away. The sign is ÷.'], [d, 'That is the number you divided by, not the answer.']]),
      steps: [d % 10 === 0 && /^10*$/.test(d) ? moves(d, '÷') : `Ask: how many groups of ${g(d)} make ${g(n)}?`, `${g(answer)} × ${g(d)} = ${g(n)}, so ${g(n)} ÷ ${g(d)} = ${g(answer)}.`], explain: moved(n, answer, `÷ ${g(d)}`) };
  }
  function reverseQ(rng, small, big) {
    const answer = big / small;
    return { topic: T.places, text: `${g(small)} is ${g(big)} ÷ what?`, picture: '', ...asAnswer(rng, answer, [[answer / 10, 'That is one place too few.'], [answer * 10, 'That is one place too many.'], [small, 'That is the first number. The question asks what you divide by.'], [big, 'You have not divided yet.']]),
      steps: [`Ask: how many groups of ${g(small)} make ${g(big)}? ${g(small)} × ${g(answer)} = ${g(big)}.`, `So ${g(big)} ÷ ${g(answer)} = ${g(small)}. The missing number is ${g(answer)}.`], explain: moved(big, small, `÷ ${g(answer)}`) };
  }
  function places(rng, level) {
    const digit = int(rng, 2, 9), roll = rng();
    if (level === 1) {
      const answer = digit * 10;
      if (roll < .4) return { topic: T.places, text: `What is ${digit} × 10?`, picture: '', ...asAnswer(rng, answer, [[digit, 'You left the number as it was. × 10 puts a zero on the end.'], [digit + 10, 'You added. The sign is ×.'], [digit * 100, 'That is × 100, two zeros. This is × 10.'], [answer + digit, 'You added the digit again after the zero.']]),
        steps: [moves(10, '×'), `The ${digit} goes from the ones to the tens: ${digit} × 10 = ${answer}.`], explain: moved(digit, answer, '× 10') };
      if (roll < .8) return { topic: T.places, text: `Which number is 10 times ${digit}?`, picture: '', ...asAnswer(rng, answer, [[digit, 'That is the digit itself. 10 times it is bigger.'], [digit + 10, 'You added 10. 10 times means × 10.'], [digit * 100, 'That is 100 times the digit.'], [answer + 10, 'You added an extra 10 after multiplying.']]),
        steps: [`10 times ${digit} is ${digit} × 10. ${moves(10, '×')}`, `The ${digit} goes from the ones to the tens: ${digit} × 10 = ${answer}.`], explain: moved(digit, answer, '× 10') };
      return placePair(rng, digit, 0, 1);
    }
    if (level === 2) {
      if (roll < .3) return timesWords(rng, int(rng, 2, 9) * 10);
      if (roll < .6) return timesBy(rng, int(rng, 2, 9) * 100, 10);
      if (roll < .85) return divideQ(rng, int(rng, 2, 9) * 1000, 10);
      const d = int(rng, 2, 9);
      return divideQ(rng, d * 1000, d * 100);
    }
    if (roll < .2) return timesBy(rng, digit * 10, 100);
    if (roll < .4) return timesBy(rng, digit, 1000);
    if (roll < .6) return divideQ(rng, digit * 1000, 100);
    if (roll < .8) {
      const which = int(rng, 0, 2);
      if (which === 0) return reverseQ(rng, digit * 10, digit * 100);
      if (which === 1) return reverseQ(rng, digit * 10, digit * 1000);
      return reverseQ(rng, digit, digit * 1000);
    }
    const shift = rng() < .5 ? 2 : 3;
    return placePair(rng, digit, shift === 3 ? 0 : int(rng, 0, 1), shift);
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
      add(n - rest + tens * 100, `${cap(chunk(rest))} is ${tens === 1 ? '1 ten' : `${tens} tens`}. You wrote it as ${tens === 1 ? '1 hundred' : `${tens} hundreds`}.`);
      add(n - rest + tens, `${cap(chunk(rest))} needs a zero on the end. You wrote ${tens === 1 ? '1 one' : `${tens} ones`}.`);
    } else if (rest === 0) {
      if (n >= 100) add(n / 100, 'You dropped two zeros.');
      if (n >= 10) add(n / 10, 'You dropped a zero, so this is 10 times too small.');
    }
    if (list.length < 3) add(n + 1, 'That is one more than the number.');
    if (list.length < 3) add(n - 1, 'That is one less than the number.');
    if (list.length < 3) add(n + 10, 'You added 1 ten. Read the digits as they are.');
    if (list.length < 3) add(n - 10, 'You took away 1 ten. Read the digits as they are.');
    return list;
  }
  function orderWhy(n, best) {
    const a = String(n), b = String(best);
    if (a.length !== b.length) return `${grouped(n)} has ${a.length} digits. ${grouped(best)} has ${b.length}. More digits means a bigger whole number.`;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return `Look at the ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][i]} digit: ${a[i]} and ${b[i]}. ${a[i] > b[i] ? grouped(n) : grouped(best)} is bigger.`;
    return 'Compare the digits from the left.';
  }
  function closeFour(rng) {
    const digits = oneOf(rng, [4, 5, 6]), share = rng() < .5 ? 1 : 2;
    const head = int(rng, share === 1 ? 1 : 10, share === 1 ? 9 : 99), tailLen = digits - share, list = [];
    while (list.length < 4) {
      const n = head * 10 ** tailLen + int(rng, 0, 10 ** tailLen - 1);
      if (!list.includes(n)) list.push(n);
    }
    return list;
  }
  // 40 302 → "4 ten thousands, 3 hundreds and 2 ones"
  function madeOf(n) {
    const one = ['hundred thousand', 'ten thousand', 'thousand', 'hundred', 'ten', 'one'], parts = String(n).padStart(6, '0').split('').map((d, i) => d === '0' ? '' : `${d} ${one[i]}${d === '1' ? '' : 's'}`).filter(Boolean);
    return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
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
      return { topic: T.big, text: `Which number is ${say}?`, picture: '', ...choose4(rng, grouped(n), pairs.map(([v, why]) => [grouped(v), why])),
        steps: n === 1000000 ? ['One million is a 1 followed by six zeros.', `The number is ${grouped(n)}.`] : [level === 1 ? `${cap(chunk(Math.floor(n / 1000)))} thousand is ${Math.floor(n / 1000)} in the thousands place.` : `Write ${Math.floor(n / 1000)} for the thousands.`, n % 1000 > 99 ? `The rest is ${chunk(n % 1000)}: ${n % 1000}.` : n % 1000 ? `The rest is ${chunk(n % 1000)}. It fills 3 places, so write ${String(n % 1000).padStart(3, '0')}.` : 'There is nothing after the thousands, so the other places are 0.', `The number is ${grouped(n)}.`], explain: draw(placeBoxes(n), 'Each digit in its place') };
    }
    if (level < 3) {
      const digits = level === 1 ? 4 : 5 + int(rng, 0, 1);
      let n = int(rng, 10 ** (digits - 1), 10 ** digits - 1);
      if (!String(n).includes('0')) n -= n % 10;
      return { topic: T.big, text: `Which number is made of ${madeOf(n)}?`, picture: '', ...choose4(rng, grouped(n), bigWrongs(n).map(([v, why]) => [grouped(v), why])),
        steps: ['Put every digit in its place. A place with nothing still needs a 0.', `That is ${words(n)}: ${grouped(n)}.`], explain: draw(placeBoxes(n), 'The same places') };
    }
    const list = closeFour(rng), show = n => grouped(n);
    const cardsOf = nums => pic(nums.length * 138 + 8, 100, nums.map((n, i) => at(8 + i * 138, 16, rect(0, 0, 128, 68, COLOURS[i], 'stroke-width="3" rx="10"') + label(64, 34, show(n), show(n).length > 7 ? 16 : 20, 'class="n"'))).join(''));
    if (rng() < .5) {
      const three = list.slice(0, 3), up = rng() < .5, order = [...three].sort((a, b) => up ? a - b : b - a), line = xs => xs.map(show).join(', ');
      const swap = (xs, i, j) => { const c = xs.slice(); [c[i], c[j]] = [c[j], c[i]]; return c; };
      const why = 'Compare from the left. A digit is out of order.';
      return { topic: T.big, text: `Which list goes from ${up ? 'smallest to biggest' : 'biggest to smallest'}?`, picture: draw(cardsOf(shuffle(rng, three)), 'Three numbers'), ...choose4(rng, line(order), [[line(swap(order, 0, 1)), why], [line(swap(order, 1, 2)), why], [line([...order].reverse()), why]]),
        steps: ['Compare the digits from the left.', line(order) + '.'], explain: draw(cardsOf(order), 'The numbers in order') };
    }
    const biggest = rng() < .5, best = (biggest ? Math.max : Math.min)(...list), cards = cardsOf(list);
    return { topic: T.big, text: `Which number is the ${biggest ? 'biggest' : 'smallest'}?`, picture: draw(cards, 'Four numbers'), ...choose4(rng, show(best), list.filter(n => n !== best).map(n => [show(n), orderWhy(n, best)])),
      steps: ['These numbers have the same number of digits and start the same way.', 'Compare the next digits from the left.', `${show(best)} is the ${biggest ? 'biggest' : 'smallest'}.`], explain: draw(cards, 'The four numbers') };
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
  return { KINDS, why, bigWrongs, hopsWide: wideHops };
})();
if (typeof module !== 'undefined') module.exports = MATHS_MORE;
