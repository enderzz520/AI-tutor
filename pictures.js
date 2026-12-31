// Maths questions with pictures. Everything is drawn here as SVG, and every answer comes from the same numbers as the drawing.
// The daily practice takes its picture questions from here (see topics.js), and pictures.html shows them all.
//
// PICTURES.KINDS[i].make(rng, level) gives one question. level: 1 = start of Year 2, 2 = end of Year 2, 3 = Year 3.
//   text     what the child reads
//   picture  the drawing for the question, or '' when the choices are the drawings
//   choices  [{ text }] or [{ pic }], and answer is the place of the right one; without choices, answer is a whole number and unit is its name
//   strip    true when the choices fit side by side, so the drawing above them can be bigger
//   steps    how to work it out, one line at a time
//   explain  a drawing that shows how
//   then     more questions about the same drawing, to be asked one after the other
//   topic    the knowledge point (mt_…) in github.com/withmarbleapp/os-taxonomy, commit d0e6832, data/topics.json
const PICTURES = (() => {
  const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
  const oneOf = (rng, list) => list[int(rng, 0, list.length - 1)];
  const range = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i));
  const sum = list => list.reduce((a, b) => a + b, 0);
  function shuffle(rng, list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = int(rng, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const some = (rng, list, n) => shuffle(rng, list).slice(0, n);
  const NAMES = ['Ben', 'Tom', 'Sam', 'Max', 'Emma', 'Jack', 'Grace', 'Ruby'];
  const many = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

  // The right choice among the wrong ones, in any order. Wrong ones that are the same as another choice are left out.
  function choose(rng, right, wrong, n = 4) {
    const all = [right];
    for (const w of wrong) if (all.length < n && !all.includes(w)) all.push(w);
    const mixed = shuffle(rng, all);
    return { choices: mixed, answer: mixed.indexOf(right) };
  }
  const texts = (rng, right, wrong, n) => { const c = choose(rng, right, wrong, n); return { ...c, choices: c.choices.map(text => ({ text })) }; };
  const pics = (rng, right, wrong, label, n) => { const c = choose(rng, right, wrong, n); return { ...c, choices: c.choices.map(pic => ({ pic: svg(pic, label) })) }; };

  // ---------- Drawing ----------
  const INK = '#1d2f3f', PAPER = '#fffdf8', AGAIN = '#b4501a';
  // [fill, outline]
  const SKY = ['#9bd3ee', '#2a78a0'], LEAF = ['#a9d67c', '#4a8229'], SUN = ['#ffd65c', '#a97708'], CORAL = ['#ff9f82', '#bd4326'],
    PLUM = ['#cfaee6', '#76489a'], TEAL = ['#86d5c6', '#1f7a6b'], PINK = ['#f8b1cb', '#b0446f'], WOOD = ['#e3bd86', '#8f6229'];
  const BRIGHT = [SKY, LEAF, SUN, CORAL, PLUM, TEAL, PINK];
  const r1 = n => Math.round(n * 10) / 10;

  // A drawing is { w, h, body } until svg() makes it into a picture.
  const pic = (w, h, body) => ({ w, h, body });
  const svg = ({ w, h, body }, label) => `<svg viewBox="0 0 ${r1(w)} ${r1(h)}" width="${r1(w)}" height="${r1(h)}" style="max-width:${Math.round(w * 1.6)}px" role="img" aria-label="${label}">${body}</svg>`;
  const at = (x, y, body, more = '') => `<g transform="translate(${r1(x)} ${r1(y)})${more}">${body}</g>`;
  const beside = (list, gap = 24) => {
    const h = Math.max(...list.map(p => p.h));
    let x = 0;
    const body = list.map(p => { const g = at(x, (h - p.h) / 2, p.body); x += p.w + gap; return g; }).join('');
    return pic(x - gap, h, body);
  };
  const below = (list, gap = 16) => {
    const w = Math.max(...list.map(p => p.w));
    let y = 0;
    const body = list.map(p => { const g = at((w - p.w) / 2, y, p.body); y += p.h + gap; return g; }).join('');
    return pic(w, y - gap, body);
  };
  const rect = (x, y, w, h, [fill, line] = [PAPER, INK], more = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}" stroke="${line}" ${more}/>`;
  const circle = (x, y, r, [fill, line] = [PAPER, INK], more = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${line}" ${more}/>`;
  const line = (x1, y1, x2, y2, stroke = INK, width = 3, more = '') => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${stroke}" stroke-width="${width}" ${more}/>`;
  const path = (d, [fill, stroke] = ['none', INK], width = 3, more = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${more}/>`;
  const poly = (pts, [fill, stroke] = [PAPER, INK], width = 3, more = '') => `<polygon points="${pts.map(p => p.map(r1).join()).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${more}/>`;
  // Words and numbers, centred on (x, y).
  const label = (x, y, text, size = 22, more = '') => `<text x="${r1(x)}" y="${r1(y + size * .35)}" font-size="${size}" ${more}>${text}</text>`;
  const DASH = 'stroke-dasharray="7 6"';
  const badge = (x, y, text, r = 15) => circle(x, y, r, [INK, PAPER], 'stroke-width="2"') + label(x, y, text, r * 1.15, `fill="${PAPER}"`);
  const TICK = (x, y, s = 1) => circle(x, y, 13 * s, ['#17624f', PAPER], 'stroke-width="2"') + path(`M${r1(x - 6 * s)} ${y}l${4 * s} ${5 * s}l${8 * s} ${-9 * s}`, ['none', PAPER], 3 * s);

  // Small things to count, about 40 wide, centred on 0,0.
  const ICONS = {
    apple: path('M0-9C-8-17-19-10-18 2C-17 13-8 20 0 16C8 20 17 13 18 2C19-10 8-17 0-9Z', ['#f2705a', '#a52f20'], 2.5) + path('M0-9Q0-15 4-19', ['none', '#7a4a21'], 3) + path('M4-13Q12-22 17-15Q11-9 4-13Z', LEAF, 2),
    star: poly(range(10, i => { const a = Math.PI * (i / 5 - .5), r = i % 2 ? 9 : 19; return [r * Math.cos(a), r * Math.sin(a)]; }), SUN, 2.5),
    shell: path('M0 16L-6 11C-24 2-17-17 0-17C17-17 24 2 6 11Z', PINK, 2.5) + path('M0 13V-15M-3 12Q-13 0-11-11M3 12Q13 0 11-11', ['none', PINK[1]], 2),
    fish: path('M9 0L20-10V10Z', CORAL, 2.5) + path('M-19 0Q-6-15 12 0Q-6 15-19 0Z', CORAL, 2.5) + circle(-10, -2, 2, [INK, INK]),
    flower: range(5, i => { const a = Math.PI * (i * .4 - .5); return circle(11 * Math.cos(a), 11 * Math.sin(a), 7.5, PLUM, 'stroke-width="2.5"'); }).join('') + circle(0, 0, 6.5, SUN, 'stroke-width="2.5"'),
    face: circle(0, 0, 17, SUN, 'stroke-width="2.5"') + circle(-6, -4, 2, [INK, INK]) + circle(6, -4, 2, [INK, INK]) + path('M-8 4Q0 13 8 4', ['none', INK], 2.5),
  };

  // ---------- Place value ----------
  const CELL = 10;
  const grid = (cols, rows, colours) => rect(0, 0, cols * CELL, rows * CELL, colours, 'stroke-width="2" rx="1.5"')
    + path(range(cols - 1, i => `M${(i + 1) * CELL} 0V${rows * CELL}`).join('') + range(rows - 1, i => `M0 ${(i + 1) * CELL}H${cols * CELL}`).join(''), ['none', colours[1]], 1, 'opacity=".6"');
  const FLAT = grid(10, 10, SKY), ROD = grid(1, 10, LEAF), ONE = grid(1, 1, SUN);
  // ring puts a dashed line around the first ten rods or ones, tell writes the value under each part
  function blocks(h, t, o, { ring = '', tell = false } = {}) {
    const rows = [], tellH = tell ? 34 : 0;
    const note = (x, text) => tell ? label(x, 124, text, 19) : '';
    for (let i = 0; i < h; i += 4) {
      const n = Math.min(4, h - i), last = i + 4 >= h;
      rows.push(pic(n * 112 - 12, 100 + (last ? tellH : 0), range(n, k => at(k * 112, 0, FLAT, '').replace('<g', '<g class="hundred"')).join('') + (last ? note(n * 56 - 6, `${many(h, 'hundred')} = ${h * 100}`) : '')));
    }
    const parts = [];
    if (t) {
      const room = ring === 'tens' && t > 10 ? 10 : 0, own = t * 15 - 5 + room, w = Math.max(own, tell ? 124 : 0), x0 = (w - own) / 2;
      parts.push(pic(w, 100 + tellH, (ring === 'tens' ? rect(x0 - 5, -6, 155, 112, ['none', AGAIN], `stroke-width="3" rx="8" ${DASH}`) : '')
        + range(t, k => at(x0 + k * 15 + (k > 9 ? room : 0), 0, ROD).replace('<g', '<g class="ten"')).join('') + note(w / 2, `${many(t, 'ten')} = ${t * 10}`)));
    }
    if (o) {
      const cols = Math.min(5, o) * 17 - 7, w = Math.max(cols, tell ? 104 : 0), x0 = (w - cols) / 2, room = ring === 'ones' && o > 10 ? 10 : 0, y0 = 107 - Math.ceil(o / 5) * 17 - room;
      parts.push(pic(w, 100 + tellH, (ring === 'ones' ? rect(x0 - 6, y0 - 6, 90, 39, ['none', AGAIN], `stroke-width="3" rx="8" ${DASH}`) : '')
        + range(o, k => at(x0 + k % 5 * 17, y0 + Math.floor(k / 5) * 17 + (k > 9 ? room : 0), ONE).replace('<g', '<g class="one"')).join('') + note(w / 2, `${o} ${o === 1 ? 'one' : 'ones'}`)));
    }
    if (parts.length) rows.push(beside(parts, 28));
    const drawn = below(rows, 16), w = Math.max(drawn.w + 16, 210); // never blown up too far
    return pic(w, drawn.h + 16, at((w - drawn.w) / 2, 8, drawn.body));
  }
  // The key sits beside the question, not in the drawing. A count of the blocks must not see it.
  const blockKey = (...parts) => parts.some(p => /class="(?:hundred|ten|one)"/.test(p || ''))
    ? '<p class="place-key"><span><i class="flat"></i>= 100</span><span><i class="rod"></i>= 10</span><span><i class="one"></i>= 1</span></p>' : '';
  const BLOCKS = 'Number blocks: squares of a hundred, sticks of ten and single ones';
  const numberSteps = (h, t, o) => {
    const parts = [h && h * 100, t && t * 10, o].filter(Boolean);
    return [...(h ? [`Hundreds: ${h} × 100 = ${h * 100}.`] : []), ...(t ? [`Tens: ${t} × 10 = ${t * 10}.`] : []), ...(o ? [`Ones: ${o}.`] : []), `Add them: ${parts.join(' + ')} = ${sum(parts)}.`];
  };
  const read = (h, t, o, topic) => ({ topic, text: 'What number do the blocks show?', picture: svg(blocks(h, t, o), BLOCKS), unit: '', answer: h * 100 + t * 10 + o,
    steps: numberSteps(h, t, o), explain: svg(blocks(h, t, o, { tell: true, ring: o > 9 ? 'ones' : t > 9 ? 'tens' : '' }), BLOCKS) });

  // The blocks of the question first, then what they turn into. gone: how many tens get a line through them
  function beforeAfter(from, to, sum, gone = 0) {
    const first = blocks(...from), name = `${from[0] * 100 + from[1] * 10 + from[2]} to start with`;
    if (gone) { let i = 0; first.body = first.body.replace(/<g class="ten"[^>]*>.*?<\/g>/gs, g => i++ < from[1] - gone ? g : g.replace(/<\/g>$/, `${line(-3, 96, 13, 4, AGAIN, 5, 'class="gone"')}</g>`)); }
    return svg(below([titled(first, name), titled(blocks(...to), sum)], 18), BLOCKS);
  }

  function place(rng, level) {
    const kind = int(rng, 1, 3);
    if (level === 1) {
      if (kind === 1) return read(0, int(rng, 2, 7), int(rng, 11, 18), 'mt_THl9GLxwoL');
      if (kind === 2) {
        const t = int(rng, 3, 6), o = int(rng, 1, 9), k = int(rng, 2, 3), up = rng() < .5, end = up ? t + k : t - k;
        return { topic: 'mt_THl9GLxwoL', text: up ? `Add ${k} more tens to these blocks. What number do you get?` : `Take away ${k} tens from these blocks. What number is left?`,
          picture: svg(blocks(0, t, o), BLOCKS), unit: '', answer: end * 10 + o,
          steps: [`The blocks show ${many(t, 'ten')} and ${many(o, 'one')}: ${t * 10 + o}.`, `${up ? 'Add' : 'Take away'} ${k} tens: ${t * 10 + o} ${up ? '+' : '−'} ${k * 10} = ${end * 10 + o}.`],
          explain: beforeAfter([0, t, o], [0, end, o], `${t * 10 + o} ${up ? '+' : '−'} ${k * 10} = ${end * 10 + o}`, up ? 0 : k) };
      }
      const t = int(rng, 3, 7), o = int(rng, 1, 7), right = [0, t - 1, o + 10], n = t * 10 + o;
      return { topic: 'mt_THl9GLxwoL', text: `Which blocks make ${n}?`, picture: '',
        ...pics(rng, blocks(...right), shuffle(rng, [[0, t, o + 10], [0, t - 1, o], [0, t - 1, o + (o < 6 ? 12 : 8)], ...(o > 1 && o !== t ? [[0, o, t]] : [])]).map(b => blocks(...b)), BLOCKS),
        steps: [`${many(t - 1, 'ten')} make ${(t - 1) * 10}.`, `${o + 10} ones are one more ten and ${o}.`, `Add them: ${(t - 1) * 10} + ${o + 10} = ${n}.`],
        explain: svg(blocks(...right, { tell: true, ring: 'ones' }), BLOCKS) };
    }
    if (level === 2) {
      if (kind === 1) return read(int(rng, 1, 3), int(rng, 11, 16), int(rng, 0, 9), 'mt_aPBzD28_mT');
      if (kind === 2) {
        const t = int(rng, 4, 9), o = int(rng, 1, 7);
        return { topic: 'mt_THl9GLxwoL', text: `These blocks show ${t * 10 + o}. Swap 1 ten for ones. Now there are ${t - 1} tens. How many ones are there?`,
          picture: svg(blocks(0, t, o), BLOCKS), unit: 'ones', answer: 10 + o,
          steps: ['1 ten is the same as 10 ones.', `Put them with the ${many(o, 'one')}: 10 + ${o} = ${10 + o}.`, `Check: ${(t - 1) * 10} + ${10 + o} = ${t * 10 + o}.`],
          explain: svg(blocks(0, t - 1, 10 + o, { tell: true, ring: 'ones' }), BLOCKS) };
      }
      const h = int(rng, 1, 3), t = int(rng, 1, 9);
      return { topic: 'mt_8gy7uxRlF6', text: `These blocks show ${h * 100 + t * 10}. Swap every hundred for tens. How many tens are there now?`,
        picture: svg(blocks(h, t, 0), BLOCKS), unit: 'tens', answer: h * 10 + t,
        steps: ['1 hundred is the same as 10 tens.', `${many(h, 'hundred')}: ${h} × 10 = ${h * 10} tens.`, `Add the other tens: ${h * 10} + ${t} = ${h * 10 + t}.`],
        explain: svg(blocks(h, t, 0, { tell: true }), BLOCKS) };
    }
    if (kind === 1) return read(int(rng, 2, 4), int(rng, 11, 15), int(rng, 11, 18), 'mt_aPBzD28_mT');
    if (kind === 2) {
      const h = int(rng, 3, 7), t = int(rng, 1, 5), o = int(rng, 1, 9), k = int(rng, t + 1, 9), n = h * 100 + t * 10 + o, left = n - k * 10;
      return { topic: 'mt_ewmuMMPAzP', text: `Take away ${k} tens from these blocks. What number is left?`, picture: svg(blocks(h, t, o), BLOCKS), unit: '', answer: left,
        steps: [`The blocks show ${n}. There ${t === 1 ? 'is' : 'are'} only ${many(t, 'ten')}.`, `Swap 1 hundred for 10 tens. Now there are ${t + 10} tens.`, `Take away ${k} tens: ${t + 10} − ${k} = ${t + 10 - k} tens.`, `${(h - 1) * 100} + ${(t + 10 - k) * 10} + ${o} = ${left}.`],
        explain: beforeAfter([h, t, o], [h - 1, t + 10 - k, o], `${n} − ${k * 10} = ${left}`) };
    }
    const h = int(rng, 3, 5), t = int(rng, 1, 8), o = int(rng, 1, 9), n = h * 100 + t * 10 + o;
    return { topic: 'mt_ewmuMMPAzP', text: `These blocks show ${n}. Make ${n} again with only ${h - 1} hundreds. Keep the ${many(o, 'one')}. How many tens do you need?`,
      picture: svg(blocks(h, t, o), BLOCKS), unit: 'tens', answer: 10 + t,
      steps: ['Swap 1 hundred for 10 tens.', `Add the ${many(t, 'ten')} you had: 10 + ${t} = ${10 + t}.`, `Check: ${(h - 1) * 100} + ${(10 + t) * 10} + ${o} = ${n}.`],
      explain: svg(blocks(h - 1, 10 + t, o, { tell: true, ring: 'tens' }), BLOCKS) };
  }

  const spread = (h, t, o) => [h * 100, t * 10, o].filter(Boolean).join(' + ');
  // A three-digit number: pick it, or pick how it is made up
  function threeDigits(rng, level) {
    const h = int(rng, 1, 4), t = int(rng, level === 1 ? 1 : 0, 9), o = int(rng, t ? 0 : 1, 9), n = h * 100 + t * 10 + o, loose = level === 3 && t < 9 && h > 1; // loose: 1 hundred is shown as 10 tens
    const shown = loose ? [h - 1, t + 10, o] : [h, t, o], base = { picture: svg(blocks(...shown), BLOCKS), explain: svg(blocks(...shown, { tell: true, ring: loose ? 'tens' : '' }), BLOCKS) };
    if (rng() < .5) return { ...base, topic: 'mt_aPBzD28_mT', text: 'Which number do the blocks show?', ...texts(rng, String(n), shuffle(rng, [h * 100 + o * 10 + t, t * 100 + h * 10 + o, h * 10 + t || 1, n + 100, n + 10, Number(`${h}0${t}${o}`)]).filter(x => x > 9).map(String)), steps: numberSteps(...shown) };
    return { ...base, topic: 'mt_VFsuftfvYM', text: 'Which sum matches the blocks?', ...texts(rng, spread(h, t, o), shuffle(rng, [spread(h, o, t), [h * 10, t, o].filter(Boolean).join(' + '), spread(h + 1, t, o), spread(h, t + 1, o), [h, t, o].filter(Boolean).join(' + ')])),
      steps: [...numberSteps(...shown).slice(0, -1), ...(loose ? [`${t + 10} tens are 1 hundred and ${many(t, 'ten')}.`] : []), `So the number is ${n}: ${spread(h, t, o)}.`] };
  }

  // ---------- Patterns ----------
  // Numbers on lily pads or train carriages. gap is the hidden one. jumps draws the steps and fills the gap.
  function trail(nums, gap, skin, jump = '') {
    const W = 84, top = jump ? 56 : 8, y = top + 44, w = nums.length * W + 12;
    const back = skin === 'pond'
      ? rect(1, top - 6, w - 2, 100, ['#d3edf5', '#9ccfe0'], 'stroke-width="2" rx="26"') + range(nums.length, i => path(`M${20 + i * 82} ${top + 86}q7-6 14 0t14 0`, ['none', '#8cc4d8'], 2)).join('')
      : line(6, top + 88, w - 6, top + 88, '#8b7355', 5) + line(20, y + 14, w - 20, y + 14, INK, 5);
    const item = (n, i) => {
      const x = 48 + i * W, shown = i !== gap || jump, c = i === gap ? (jump ? SUN : [PAPER, INK]) : skin === 'pond' ? LEAF : BRIGHT[[0, 3, 1, 4, 2, 5][i % 6]];
      const more = `stroke-width="3" ${i === gap && !jump ? DASH : ''}`;
      const body = skin === 'pond' ? path(`M${x + 15} ${y - 15}L${x + 19} ${y - 31}A36 36 0 1 0 ${x + 32} ${y - 17}Z`, c, 3, i === gap && !jump ? DASH : '')
        : rect(x - 36, y - 28, 72, 56, c, `rx="9" ${more}`) + [-20, 20].map(d => circle(x + d, top + 77, 10, ['#52636f', INK], 'stroke-width="3"') + circle(x + d, top + 77, 3, [PAPER, PAPER])).join('');
      return body + label(x, y + (skin === 'pond' ? 3 : 0), shown ? n : '?', 27, 'class="num"');
    };
    const arcs = jump ? range(nums.length - 1, i => { const x = 48 + i * W; return path(`M${x + 6} ${top - 2}Q${x + W / 2} ${top - 34} ${x + W - 8} ${top - 5}m-11 -5l11 5l3 -11`, ['none', AGAIN], 3) + label(x + W / 2, top - 38, jump, 20, `fill="${AGAIN}"`); }).join('') : '';
    return pic(w, top + 100, back + nums.map(item).join('') + arcs);
  }
  // Picture k has a first column of `base` tiles and k - 1 more columns of `step` tiles.
  const TILE = { square: c => rect(-10, -10, 20, 20, c, 'stroke-width="2.5" rx="3" class="tile"'), circle: c => circle(0, 0, 10.5, c, 'stroke-width="2.5" class="tile"'), diamond: c => poly([[0, -12], [12, 0], [0, 12], [-12, 0]], c, 2.5, 'class="tile"') };
  function tower(base, step, k, tile, colour, tell) {
    const s = 26, h = Math.max(base, step) * s, top = tell ? 28 : 0;
    const cols = range(k, c => range(c ? step : base, r => at(c * s * (tell ? 1.5 : 1) + (tell ? 20 : 13), top + h - r * s - 13, TILE[tile](tell && c ? [CORAL, SUN][c % 2] : colour))).join('')
      + (tell ? label(c * s * 1.5 + 20, top + h - (c ? step : base) * s - 14, c ? `+${step}` : base, 18) : ''));
    return pic(tell ? k * s * 1.5 + 2 : k * s, top + h, cols.join(''));
  }
  const titled = (p, text, w = 0) => below([p, pic(Math.max(w, text.length * 10.5), 24, label(Math.max(w, text.length * 10.5) / 2, 12, text, 19))], 8);

  function pattern(rng, level) {
    if (rng() < .4) {
      const step = level === 1 ? int(rng, 2, 3) : level === 2 ? int(rng, 3, 5) : int(rng, 4, 6), base = int(rng, 1, step - 1), far = level + 3;
      const tile = oneOf(rng, Object.keys(TILE)), colour = oneOf(rng, [SKY, LEAF, PLUM, TEAL, PINK]), answer = base + step * (far - 1);
      const named = { square: 'squares', circle: 'circles', diamond: 'diamonds' }[tile], count = k => base + step * (k - 1);
      const row = beside(range(3, k => { const p = titled(tower(base, step, k + 1, tile, colour), `Picture ${k + 1}`); return pic(p.w, p.h, `<g class="stage">${p.body}</g>`); }), 40);
      return { topic: 'mt_W3VOAuFwVw', text: `The same number of ${named} is added each time. How many ${named} will be in picture ${far}?`, picture: svg(row, `A growing pattern of ${named}`), unit: named, answer,
        steps: [`Count them: ${[1, 2, 3].map(count).join(', ')}.`, `Find the rule: ${count(2)} − ${count(1)} = ${step}. Add ${step} each time.`, `Keep going: ${range(far - 3, i => `picture ${i + 4} has ${count(i + 4)}`).join(', ')}.`],
        explain: svg(titled(tower(base, step, far, tile, colour, true), `Picture ${far}`), `Picture ${far} of the pattern`) };
    }
    const step = oneOf(rng, [[2, 3, 5, 10], [3, 4, 5, 10, 20], [4, 6, 7, 8, 9, 25, 50]][level - 1]), n = 6, down = rng() < [.25, .5, .5][level - 1];
    let low;
    do low = step >= 20 ? int(rng, 1, 40) * 5 : int(rng, level === 1 ? 1 : 6, [20, 60, 150][level - 1]); while (low % step === 0); // not just the times table
    const up = range(n, i => low + step * i), nums = down ? up.reverse() : up;
    const gap = level === 1 ? int(rng, 3, 5) : int(rng, level === 3 ? 0 : 1, 5), sign = down ? '−' : '+', skin = oneOf(rng, ['pond', 'train']);
    const [a, b] = gap > 1 ? [0, 1] : [2, 3], from = gap ? gap - 1 : 1, back = gap ? sign : down ? '+' : '−';
    return { topic: step === 10 ? 'mt_OkSJfrmFb_' : 'mt_W3VOAuFwVw', text: `The numbers go ${down ? 'down' : 'up'} by the same amount each time. What number is missing?`, picture: svg(trail(nums, gap, skin), 'A number pattern with one number missing'), unit: '', answer: nums[gap],
      steps: [`Find the rule: ${Math.max(nums[a], nums[b])} − ${Math.min(nums[a], nums[b])} = ${step}. ${down ? 'Take away' : 'Add'} ${step} each time.`,
        gap ? `Go on from ${nums[from]}: ${nums[from]} ${back} ${step} = ${nums[gap]}.` : `Go back from ${nums[from]}: ${nums[from]} ${back} ${step} = ${nums[gap]}.`],
      explain: svg(trail(nums, gap, skin, sign + step), 'The pattern with every step drawn') };
  }

  // ---------- Fractions ----------
  const arc = (r, a, b) => range(Math.ceil((b - a) / 6) + 1, i => { const t = Math.min(b, a + i * 6) * Math.PI / 180; return [r * Math.sin(t), -r * Math.cos(t)]; });
  // A 140 by 140 shape cut into parts. cuts is a list of part sizes that add up to 1. on says which parts are coloured.
  const CUT = {
    pie: cuts => { let a = 0; return cuts.map(c => { const from = a; a += c * 360; return [[70, 70], ...arc(66, from, a).map(([x, y]) => [x + 70, y + 70])]; }); },
    bar: cuts => { let x = 4; return cuts.map(c => { const from = x; x += c * 132; return [[from, 24], [x, 24], [x, 116], [from, 116]]; }); },
    tiles: cuts => { const rows = cuts.length / 2; return cuts.map((_, i) => { const x = 4 + i % 2 * 66, h = 132 / rows, y = 4 + Math.floor(i / 2) * h; return [[x, y], [x + 66, y], [x + 66, y + h], [x, y + h]]; }); },
  };
  const cut = (how, cuts, on, colour, tell) => {
    const parts = CUT[how](cuts), mid = p => how === 'pie' ? [(p[0][0] + 2.1 * p[Math.ceil(p.length / 2)][0]) / 3.1, (p[0][1] + 2.1 * p[Math.ceil(p.length / 2)][1]) / 3.1] : [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2];
    return pic(140, 140, parts.map((p, i) => poly(p, [on.includes(i) ? colour[0] : PAPER, INK], 3, `stroke-linejoin="round" class="part${on.includes(i) ? ' on' : ''}"`)).join('') + (tell ? parts.map((p, i) => label(...mid(p), i + 1, 18)).join('') : ''));
  };
  const even = n => range(n, () => 1 / n);
  const FRACTION = { 2: 'one half', 3: 'one third', 4: 'one quarter', 8: 'one eighth' };
  const PARTS = { 2: 'halves', 4: 'quarters', 8: 'eighths' };
  const SHAPE = 'A shape cut into parts, with some parts coloured';
  // Things in rows. groups draws a box around each equal group and lights up the first `lit` of them.
  function heap(n, icon, groups = 0, lit = 1) {
    if (!groups) {
      const per = n <= 12 ? 5 : n <= 24 ? 7 : 8, rows = Math.ceil(n / per);
      return pic(per * 46 + 20, rows * 46 + 16, rect(2, 2, per * 46 + 16, rows * 46 + 12, ['#f6ead0', '#d8c7a6'], 'stroke-width="3" rx="20"') + range(n, i => at(33 + i % per * 46 + (Math.floor(i / per) === rows - 1 ? (rows * per - n) * 23 : 0), 31 + Math.floor(i / per) * 46, `<g class="thing">${ICONS[icon]}</g>`)).join(''));
    }
    const each = n / groups, per = groups <= 3 ? Math.min(3, each) : Math.min(2, each), w = per * 44 + 16, h = Math.ceil(each / per) * 44 + 14;
    const box = g => pic(w, h, rect(2, 2, w - 4, h - 4, g < lit ? ['#fdeeb5', '#17624f'] : [PAPER, '#c9b78f'], `stroke-width="${g < lit ? 4 : 3}" rx="12"`) + range(each, i => at(30 + i % per * 44, 29 + Math.floor(i / per) * 44, ICONS[icon])).join(''));
    const row = from => beside(range(Math.min(4, groups - from), g => titled(box(from + g), String(each), 20)), 10);
    return groups > 4 ? below([row(0), row(4)], 8) : row(0);
  }
  const THINGS = { apple: 'apples', star: 'stars', shell: 'shells', flower: 'flowers', fish: 'fish' };

  function fraction(rng, level) {
    const kind = int(rng, 1, 3), colour = oneOf(rng, [SKY, LEAF, SUN, CORAL, PLUM, TEAL]), icon = oneOf(rng, Object.keys(THINGS)), things = THINGS[icon], who = oneOf(rng, NAMES);
    const ways = by => by === 8 ? ['pie', 'tiles'] : ['pie', 'bar', ...(by === 4 ? ['tiles'] : [])];
    const part = (by, on, tell) => cut(oneOf(rng, ways(by)), even(by), some(rng, range(by), on), colour, tell);
    if (kind === 1 && level < 3) {
      const by = level === 1 ? oneOf(rng, [2, 4]) : 8, how = oneOf(rng, ways(by));
      const uneven = by === 2 ? cut('pie', [.3, .7], [int(rng, 0, 1)], colour) : by === 4 ? cut(oneOf(rng, ['pie', 'bar']), [.12, .38, .15, .35], [int(rng, 0, 3)], colour) : cut('pie', [.05, .2, .06, .19, .05, .2, .06, .19], [int(rng, 0, 7)], colour);
      const others = (by === 2 ? [[3, 1], [4, 1]] : by === 4 ? [[2, 1], [3, 1], [8, 1]] : [[4, 1], [2, 1], [6, 1], [8, 2]]).map(([n, on]) => cut(n === 6 ? 'pie' : oneOf(rng, ways(n)), even(n), some(rng, range(n), on), colour));
      return { topic: by === 8 ? 'mt_gC-6JXAG5S' : 'mt_g3W0mdADVu', text: `Which picture has ${FRACTION[by]} coloured?`, picture: '', ...pics(rng, cut(how, even(by), [int(rng, 0, by - 1)], colour), [uneven, ...some(rng, others, 2)], SHAPE),
        steps: [`${by === 2 ? 'Halves' : by === 4 ? 'Quarters' : 'Eighths'} means ${by} equal parts. The parts must be the same size.`, `One of the ${by} equal parts is coloured. That is ${FRACTION[by]}.`],
        explain: svg(cut(how, even(by), [0], colour, true), SHAPE) };
    }
    if (kind === 2 && level === 2) {
      const big = rng() < .5, bys = [2, 4, 8, 3], right = big ? 2 : 8, one = n => cut('pie', even(n), [0], SUN);
      return { topic: 'mt_hyvHv2BCwb', text: `These pizzas are the same size. ${who} gets one yellow slice and wants the ${big ? 'biggest' : 'smallest'} one. Which pizza is best?`, picture: '', ...pics(rng, one(right), bys.filter(n => n !== right).map(one), 'A pizza cut into equal slices'),
        steps: ['More slices means each slice is smaller.', `The pizza with ${right} equal slices has the ${big ? 'biggest' : 'smallest'} slices.`],
        explain: svg(beside([2, 4, 8].map(n => titled(one(n), FRACTION[n])), 28), 'One half, one quarter and one eighth of a pizza') };
    }
    if (kind === 1) { // the same fraction in smaller parts
      const [name, by, on] = oneOf(rng, [['one half', 8, 4], ['one half', 4, 2], ['one quarter', 8, 2], ['three quarters', 8, 6]]), size = on / by;
      const wrong = [[8, 4], [4, 2], [8, 2], [8, 6], [8, 3], [8, 5], [4, 1], [4, 3]].filter(([b, n]) => n / b !== size);
      const how = oneOf(rng, ways(by)), small = by / 4 === 2 && name !== 'one half' ? 2 : 0;
      return { topic: 'mt_gC-6JXAG5S', text: `Which picture has ${name} coloured?`, picture: '', ...pics(rng, cut(how, even(by), some(rng, range(by), on), colour), some(rng, wrong, 3).map(([b, n]) => part(b, n)), SHAPE),
        steps: [`There are ${by} equal parts and ${on} are coloured.`, small ? on === 2 ? '2 of 8 equal parts are as much as 1 of 4. That is one quarter.' : `2 eighths make one quarter, so ${on} eighths make ${name}.` : `Half of ${by} is ${on}, so ${on} ${PARTS[by]} make one half.`],
        explain: svg(cut(how, even(by), range(on), colour, true), SHAPE) };
    }
    if (level === 3 && kind === 2) {
      const by = oneOf(rng, [2, 4, 8]), each = int(rng, by === 8 ? 2 : 3, by === 8 ? 4 : 8);
      return { topic: 'mt_cFltwUQi-d', text: `This is only ${FRACTION[by]} of ${who}’s ${things}. How many ${things} does ${who} have altogether?`, picture: svg(heap(each, icon), `Some ${things}`), unit: things, answer: by * each,
        steps: [`There are ${by} ${PARTS[by]} in the whole group.`, `Each part has ${each}: ${by} × ${each} = ${by * each}.`], explain: svg(heap(by * each, icon, by), `${by} equal groups of ${things}`) };
    }
    const three = level === 3 && rng() < .6, by = three ? 4 : level === 1 ? oneOf(rng, [2, 4]) : level === 2 ? oneOf(rng, [4, 8]) : 8, each = level === 1 ? int(rng, by === 2 ? 4 : 2, by === 2 ? 8 : 4) : by === 8 ? int(rng, 2, 4) : int(rng, 3, 7), n = by * each, on = three ? 3 : 1;
    return { topic: 'mt_cFltwUQi-d', text: `${who} gives away ${three ? 'three quarters' : FRACTION[by]} of these ${things}. How many ${things} does ${who} give away?`, picture: svg(heap(n, icon), `A group of ${things}`), unit: things, answer: each * on,
      steps: [`Count them all: ${n}.`, `Share them into ${by} equal groups: ${n} ÷ ${by} = ${each}.`, ...(three ? [`Take 3 of the groups: 3 × ${each} = ${3 * each}.`] : [])],
      explain: svg(heap(n, icon, by, on), `${by} equal groups of ${things}`) };
  }

  // Whole pizzas and one with only some slices left. cutUp cuts and numbers every slice.
  function pizzas(whole, by, left, cutUp) {
    let n = 0;
    const slice = (from, to) => { const a = (from + to) / 2 * Math.PI / 180, full = to - from === 360, spot = (d, r) => [d * Math.sin(r), -d * Math.cos(r)]; return poly(full ? arc(56, 0, 360).slice(1) : [[0, 0], ...arc(56, from, to)], SUN, 4, 'stroke-linejoin="round" class="pizza"') + (cutUp ? badge(...spot(34, a), ++n, 12) : range(full ? 5 : Math.max(1, Math.round((to - from) / 72)), i => { const b = (from + (i + .5) * (to - from) / (full ? 5 : Math.max(1, Math.round((to - from) / 72)))) * Math.PI / 180; return circle(...spot(34, b), 7, ['#e2654d', '#a52f20'], 'stroke-width="2"'); }).join('')); };
    const one = k => pic(120, 120, at(60, 60, k === by && !cutUp ? slice(0, 360) : range(k, i => slice(i * 360 / by, (i + 1) * 360 / by)).join('')));
    const all = [...range(whole, () => one(by)), one(left)], per = all.length > 4 ? 3 : all.length === 4 ? 2 : all.length;
    return below(range(Math.ceil(all.length / per), i => beside(all.slice(i * per, (i + 1) * per), 16)), 10);
  }
  function cutWholes(rng, level) {
    const by = level === 1 ? 2 : level === 2 ? 4 : oneOf(rng, [4, 8]), whole = level === 1 ? int(rng, 2, 5) : by === 8 ? int(rng, 1, 2) : level === 2 ? int(rng, 1, 3) : int(rng, 3, 5), left = int(rng, 1, by - 1);
    return { topic: by === 2 ? 'mt_-hTTat0mBR' : by === 4 ? 'mt_g3W0mdADVu' : 'mt_gC-6JXAG5S', text: `Cut every whole pizza into ${PARTS[by]}. How many ${PARTS[by]} are there altogether?`, picture: svg(pizzas(whole, by, left), 'Some whole pizzas and part of a pizza'), unit: PARTS[by], answer: whole * by + left,
      steps: [`One whole pizza makes ${by} ${PARTS[by]}.`, `${whole} whole pizza${whole === 1 ? ' makes' : 's make'} ${whole} × ${by} = ${whole * by}.`, `Add the ${left === 1 ? FRACTION[by] : `${left} ${PARTS[by]}`} left over: ${whole * by} + ${left} = ${whole * by + left}.`],
      explain: svg(pizzas(whole, by, left, true), `Every pizza cut into ${PARTS[by]}`) };
  }

  // ---------- Money ----------
  const SILVER = ['#dbe2e7', '#71808b'], GOLD = ['#f3cb58', '#9a6d0d'];
  const WIDE = { 5: 19.4, 10: 23.6, 20: 28.7, 50: 31.7, 100: 25, 200: 20.5 }; // the real widths in mm
  const NOTE = { 500: ['#f3b7d3', '#a34577', 130], 1000: ['#a6cff0', '#2f6d9f', 137], 2000: ['#f7a98c', '#b0452a', 144], 5000: ['#f6d873', '#97700c', 151] };
  const dollars = c => `$${c / 100}`, price = c => c % 100 ? `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, '0')}` : dollars(c), face = c => c < 100 ? `${c}c` : price(c);
  function cash(c) {
    if (NOTE[c]) {
      const [fill, edge, mm] = NOTE[c], w = mm * 1.05, h = 70;
      return pic(w, h, `<g class="cash">${rect(1.5, 1.5, w - 3, h - 3, [fill, edge], 'stroke-width="3" rx="5"')}${path(`M${w * .55} 3Q${w * .72} 24 ${w * .6} ${h - 3}M${w * .64} 3Q${w * .81} 24 ${w * .69} ${h - 3}`, ['none', edge], 2, 'opacity=".45"')}${rect(w - 27, 10, 15, h - 20, [PAPER, edge], 'stroke-width="1.5" rx="7" opacity=".7"')}${label(w * .3, h / 2, face(c), 32)}</g>`);
    }
    const colours = c < 100 ? SILVER : GOLD, r = WIDE[c] * 1.35, twelve = k => range(12, i => { const a = (i + .5) * Math.PI / 6; return [r + k / Math.cos(Math.PI / 12) * Math.cos(a), r + k / Math.cos(Math.PI / 12) * Math.sin(a)]; });
    const edge = c === 50 ? poly(twelve(r - 1.5), colours, 3, 'stroke-linejoin="round"') + poly(twelve(r - 7), ['none', colours[1]], 1.2, 'opacity=".6"') : circle(r, r, r - 1.5, colours, 'stroke-width="3"') + circle(r, r, r - 6.5, ['none', colours[1]], 'stroke-width="1.2" opacity=".6"');
    return pic(2 * r, 2 * r, `<g class="cash">${edge}${label(r, r, face(c), { 5: 23, 10: 24, 20: 28, 50: 31, 100: 28, 200: 25 }[c])}</g>`);
  }
  // Coins and notes in rows, at most `wide` across. totals writes the running total under each one.
  function rowsOf(list, wide, totals) {
    const rows = [[]], high = Math.max(...list.map(c => cash(c).h));
    let x = 0, total = 0;
    for (const c of list) {
      total += c;
      const coin = cash(c), p = totals ? titled(pic(coin.w, high, at(0, (high - coin.h) / 2, coin.body)), face(total), 54) : coin;
      if (x && x + p.w > wide) { rows.push([]); x = 0; }
      rows.at(-1).push(p); x += p.w + 14;
    }
    return below(rows.map(r => beside(r, 14)), 14);
  }
  function purse(list, wide = 380, totals = false) {
    const p = rowsOf(list, wide, totals), w = Math.max(p.w + 48, 200), h = p.h + 56;
    if (totals) return pic(p.w + 8, p.h + 8, at(4, 4, p.body));
    return pic(w, h, rect(2, 14, w - 4, h - 16, ['#cdeae1', TEAL[1]], 'stroke-width="3" rx="26"') + rect(10, 22, w - 20, h - 32, ['none', '#7fbfae'], 'stroke-width="2" rx="20" stroke-dasharray="6 6"')
      + rect(w / 2 - 34, 8, 68, 12, GOLD, 'stroke-width="2.5" rx="6"') + circle(w / 2 - 7, 7, 5.5, GOLD, 'stroke-width="2.5"') + circle(w / 2 + 7, 7, 5.5, GOLD, 'stroke-width="2.5"') + at((w - p.w) / 2, 33, p.body));
  }
  const TOYS = {
    ball: circle(50, 50, 38, CORAL, 'stroke-width="3"') + path('M50 12Q26 50 50 88M50 12Q74 50 50 88M13 42Q50 58 87 42', ['none', CORAL[1]], 3),
    kite: poly([[50, 4], [82, 40], [50, 84], [18, 40]], SKY, 3, 'stroke-linejoin="round"') + path('M50 4V84M18 40H82', ['none', SKY[1]], 2.5) + path('M50 84q12 4 4 10t6 6', ['none', INK], 2.5),
    book: rect(20, 10, 62, 80, PLUM, 'stroke-width="3" rx="5"') + rect(20, 10, 12, 80, ['#a87cc7', PLUM[1]], 'stroke-width="3" rx="4"') + at(57, 46, ICONS.star),
    boat: path('M48 8V62', ['none', INK], 4) + poly([[52, 12], [86, 56], [52, 56]], SUN, 3) + poly([[44, 22], [44, 56], [20, 56]], [PAPER, SUN[1]], 3) + path('M8 64H92Q84 90 68 90H32Q16 90 8 64Z', CORAL, 3),
    drum: path('M14 32V74A36 14 0 0 0 86 74V32', TEAL, 3) + path('M14 36L32 86L50 46L68 86L86 36', ['none', PAPER], 3) + `<ellipse cx="50" cy="32" rx="36" ry="14" fill="${PAPER}" stroke="${TEAL[1]}" stroke-width="3"/>` + line(40, 30, 14, 6, WOOD[1], 5) + line(60, 30, 86, 6, WOOD[1], 5),
    hat: path('M24 66Q22 18 50 18Q78 18 76 66Z', LEAF, 3) + `<ellipse cx="50" cy="68" rx="44" ry="12" fill="${LEAF[0]}" stroke="${LEAF[1]}" stroke-width="3"/>` + path('M25 54Q50 64 75 54', ['none', CORAL[1]], 6),
  };
  const toy = (name, cents) => pic(116, 146, at(8, 0, TOYS[name]) + path('M4 125L18 107H110Q114 107 114 111V139Q114 143 110 143H18Z', [PAPER, INK], 2.5) + circle(17, 125, 3, [INK, INK]) + label(68, 125, price(cents), 24, 'class="price"'));
  // A line with jumps along it, for change and for time
  function hops(points, jumps) {
    const gap = Math.min(190, 440 / jumps.length), w = gap * jumps.length + 90, x = i => 45 + i * gap, y = 76;
    return pic(w, 124, line(10, y, w - 10, y, INK, 4) + jumps.map((j, i) => path(`M${x(i)} ${y - 4}Q${x(i) + gap / 2} ${y - 60} ${x(i + 1) - 3} ${y - 8}m-13 -3l13 3l1 -13`, ['none', AGAIN], 3.5) + label(x(i) + gap / 2, 16, j, 21, `fill="${AGAIN}"`)).join('')
      + points.map((p, i) => circle(x(i), y, 7, [SUN[0], INK], 'stroke-width="3"') + label(x(i), y + 32, p, 23)).join(''));
  }
  const MONEY = 'Coins and notes';

  function money(rng, level) {
    const kind = int(rng, 1, 3), who = oneOf(rng, NAMES), [name, other] = some(rng, Object.keys(TOYS), 2);
    const pick = (list, n) => range(n, () => oneOf(rng, list));
    const down = list => [...list].sort((a, b) => b - a);
    const adding = list => { let t = list[0]; return [`Start with the biggest: ${face(t)}.`, ...(list.length > 1 ? [`Keep adding: ${list.slice(1).map(c => face(t += c)).join(', ')}.`] : [])]; };
    const addedUp = list => svg(purse(down(list), 400, true), 'The money added up one at a time');
    const wallet = l => l === 1 ? [...pick([500, 1000], int(rng, 0, 1)), ...pick([100, 200], int(rng, 3, 4))] : l === 2 ? [...pick([500, 1000], int(rng, 0, 1)), ...pick([100, 200], int(rng, 1, 3)), ...pick([5, 10, 20, 50], int(rng, 2, 3))] : [oneOf(rng, [1000, 2000]), ...pick([500, 1000], int(rng, 0, 1)), ...pick([100, 200], int(rng, 1, 3)), ...pick([5, 10, 20, 50], int(rng, 2, 3))];
    if (kind === 1 && level === 1) {
      let list;
      do list = pick([5, 10, 20, 50], int(rng, 3, 5)); while (sum(list) > 95 || new Set(list).size < 2);
      return { topic: 'mt_AF2BeFQwfX', text: 'How many cents are there altogether?', picture: svg(purse(list), MONEY), unit: 'cents', answer: sum(list), steps: adding(down(list)), explain: addedUp(list) };
    }
    if (kind === 1) {
      let list, total;
      do { list = shuffle(rng, wallet(level)); total = sum(list); } while (total % 100 === 0);
      const wrong = [total + 100, total - 100, total + 10, total - 10, total + 5, total + 50].filter(c => c > 0);
      return { topic: 'mt_pbuhUQJjtt', text: 'How much money is there altogether?', picture: svg(purse(list), MONEY), ...texts(rng, price(total), shuffle(rng, wrong).map(price)), steps: adding(down(list)), explain: addedUp(list) };
    }
    if (kind === 2) { // only one toy costs no more than the money
      const list = shuffle(rng, wallet(level)), total = sum(list), unit = level === 1 ? 100 : 10, can = total - int(rng, 0, 2) * unit;
      const costs = [can, ...some(rng, [1, 2, 3, 4, 5], 3).map(k => total + k * unit)], names = some(rng, Object.keys(TOYS), 4);
      return { topic: 'mt_iQYPw8bMfN', text: `${who} has this much money. Which toy can ${who} buy?`, strip: true, picture: svg(purse(list), MONEY), ...pics(rng, toy(names[0], can), costs.slice(1).map((c, i) => toy(names[i + 1], c)), 'A toy with its price'),
        steps: [...adding(down(list)), `${who} has ${price(total)}. The ${names[0]} costs ${price(can)}. The other toys cost more than ${price(total)}.`], explain: addedUp(list) };
    }
    if (level === 1) {
      const list = shuffle(rng, wallet(1)), total = sum(list), more = int(rng, 2, 9), cost = total + more * 100;
      return { topic: 'mt_iQYPw8bMfN', text: `${who} wants to buy the ${name}. How many more dollars does ${who} need?`, picture: svg(beside([toy(name, cost), purse(list, 220)]), 'A toy with its price, and coins and notes'), unit: '$', answer: more,
        steps: [`Add up the money: ${dollars(total)}.`, `The ${name} costs ${dollars(cost)}.`, `Find the difference: ${cost / 100} − ${total / 100} = ${more}.`], explain: svg(hops([dollars(total), dollars(cost)], [`+${dollars(more * 100)}`]), 'A jump from the money to the price') };
    }
    if (level === 2) {
      const cost = int(rng, 3, 18) * 100, note = cost < 500 ? 500 : cost < 1000 ? 1000 : 2000, change = (note - cost) / 100;
      return { topic: 'mt_AF2BeFQwfX', text: `${who} buys the ${name} and pays with this note. How much change does ${who} get?`, picture: svg(beside([toy(name, cost), purse([note], 220)], 36), 'A toy with its price, and a note'), unit: '$', answer: change,
        steps: [`Start at the price, ${dollars(cost)}. Count up to ${dollars(note)}.`, `${note / 100} − ${cost / 100} = ${change}.`], explain: svg(hops([dollars(cost), dollars(note)], [`+${dollars(note - cost)}`]), 'A jump from the price to the note') };
    }
    const a = int(rng, 4, 22), b = int(rng, 4, 22), total = a + b, note = total < 20 ? 2000 : 5000, change = note / 100 - total, ten = Math.ceil(total / 10) * 10, stop = ten !== total && ten < note / 100;
    return { topic: 'mt_AF2BeFQwfX', text: `${who} buys both toys and pays with this note. How much change does ${who} get?`, picture: svg(beside([toy(name, a * 100), toy(other, b * 100), purse([note], 220)], 20), 'Two toys with their prices, and a note'), unit: '$', answer: change,
      steps: [`Add the prices: ${a} + ${b} = ${total}.`, `Take it away from ${dollars(note)}: ${note / 100} − ${total} = ${change}.`],
      explain: svg(stop ? hops([`$${total}`, `$${ten}`, dollars(note)], [`+$${ten - total}`, `+$${note / 100 - ten}`]) : hops([`$${total}`, dollars(note)], [`+$${change}`]), 'Jumps from the total to the note') };
  }

  function coins(rng, level) {
    const kind = int(rng, 1, 3), who = oneOf(rng, NAMES), name = oneOf(rng, Object.keys(TOYS)), sorted = list => [...list].sort((a, b) => b - a);
    const small = n => range(n, () => oneOf(rng, [5, 10, 20, 50])), big = level === 1 ? [] : range(int(rng, 1, 2), () => oneOf(rng, [100, 200]));
    if (kind === 1) { // one purse has exactly the right money
      let lists;
      do lists = range(4, () => shuffle(rng, [...(level === 3 ? [500] : []), ...(level === 1 ? [] : range(int(rng, 1, 2), () => oneOf(rng, [100, 200]))), ...small(level === 1 ? int(rng, 3, 4) : 2)])); while (new Set(lists.map(sum)).size < 4 || Math.max(...lists.map(sum)) - Math.min(...lists.map(sum)) > [60, 200, 200][level - 1] || lists.some(l => level === 1 && sum(l) > 95));
      const want = sum(lists[0]), draw = l => purse(l, 170);
      return { topic: 'mt_AF2BeFQwfX', text: `Which purse has exactly ${face(want)}?`, picture: '', ...pics(rng, draw(lists[0]), lists.slice(1).map(draw), MONEY), steps: ['Add up the money in each purse. Start with the biggest.', `This purse makes ${sorted(lists[0]).reduce((said, c, i, l) => [...said, face(sum(l.slice(0, i + 1)))], []).join(', ')}.`], explain: svg(purse(sorted(lists[0]), 400, true), 'The money added up one at a time') };
    }
    if (kind === 2) { // change
      const pays = [100, 200, 500][level - 1], cost = level === 3 ? int(rng, 21, 97) * 5 : pays - int(rng, 1, 18) * 5, change = pays - cost, stop = Math.ceil(cost / 100) * 100, two = stop !== cost && stop !== pays;
      const ask = level === 3 ? texts(rng, face(change), shuffle(rng, [change + 100, change + 10, change - 10, change + 5, change + 50].filter(c => c > 0)).map(face)) : { unit: 'cents', answer: change };
      return { topic: 'mt_AF2BeFQwfX', text: `${who} buys the ${name} and pays with this ${level === 3 ? 'note' : 'coin'}. ${level === 3 ? 'How much change' : 'How many cents change'} does ${who} get?`, picture: svg(beside([toy(name, cost), purse([pays], 220)], 36), 'A toy with its price, and the money'), ...ask,
        steps: [`Start at the price, ${face(cost)}. Count up to ${face(pays)}.`, two ? `${face(stop - cost)} takes you to ${face(stop)}. Then ${face(pays - stop)} more takes you to ${face(pays)}.` : `${level === 1 ? '$1 is the same as 100c. ' : ''}You count up ${face(change)}.`, `The change is ${face(change)}.`],
        explain: svg(two ? hops([face(cost), face(stop), face(pays)], [`+${face(stop - cost)}`, `+${face(pays - stop)}`]) : hops([face(cost), face(pays)], [`+${face(change)}`]), 'Jumps from the price to the money') };
    }
    let list;
    do list = shuffle(rng, [...big, ...small(level === 1 ? 3 : 2)]); while (level === 1 && sum(list) > 85);
    const total = sum(list), more = int(rng, 1, level === 1 ? Math.floor((95 - total) / 5) : 18) * 5, cost = total + more;
    return { topic: 'mt_iQYPw8bMfN', text: `${who} wants to buy the ${name}. How many more cents does ${who} need?`, picture: svg(beside([toy(name, cost), purse(list, 220)]), 'A toy with its price, and coins'), unit: 'cents', answer: more,
      steps: [`Add up the money: ${face(total)}.`, `The ${name} costs ${face(cost)}.`, `Count up from ${face(total)} to ${face(cost)}: ${more} cents.`], explain: svg(hops([face(total), face(cost)], [`+${more}c`]), 'A jump from the money to the price') };
  }

  // ---------- Clocks ----------
  const HOUR = CORAL[1], MINUTE = '#1f6f9c';
  const norm = t => ((t % 720) + 720) % 720; // minutes after 12
  const hourOf = t => Math.floor(norm(t) / 60) || 12, minuteOf = t => norm(t) % 60;
  const digital = t => `${hourOf(t)}:${String(minuteOf(t)).padStart(2, '0')}`;
  function spoken(t) {
    const m = minuteOf(t), h = hourOf(t), next = hourOf(t + 60);
    return m === 0 ? `${h} o’clock` : m === 15 ? `quarter past ${h}` : m === 30 ? `half past ${h}` : m === 45 ? `quarter to ${next}` : m < 30 ? `${m} minutes past ${h}` : `${60 - m} minutes to ${next}`;
  }
  const hand = (deg, length, width, colour, name) => `<g class="${name}" transform="rotate(${r1(deg)})">${line(0, 14, 0, -length, colour, width, 'stroke-linecap="round"')}${poly([[-width * 1.1, -length + 8], [0, -length - 9], [width * 1.1, -length + 8]], [colour, colour], 2, 'stroke-linejoin="round"')}</g>`;
  // tell marks how far the minute hand has come, counting in fives around the outside
  // fine: longer marks for the minutes, and a long hand that reaches them
  function clock(t, tell = false, fine = false) {
    const c = tell ? 152 : 124, m = minuteOf(t), spot = (deg, r) => [r * Math.sin(deg * Math.PI / 180), -r * Math.cos(deg * Math.PI / 180)];
    const wedge = tell && m ? poly([[0, 0], ...arc(66, 0, m * 6)], ['#cfe9f5', 'none'], 0) : '';
    const fives = tell ? range(Math.max(1, Math.floor(m / 5)), i => { const n = m ? (i + 1) * 5 : 0; return label(...spot(n * 6, 138), n, 19, `fill="${MINUTE}"`); }).join('') : '';
    return pic(2 * c, 2 * c, at(c, c, circle(0, 0, 118, SUN, 'stroke-width="3"') + circle(0, 0, 106, [PAPER, SUN[1]], 'stroke-width="3"') + wedge
      + range(60, i => line(...spot(i * 6, i % 5 ? fine ? 93 : 99 : fine ? 89 : 94), ...spot(i * 6, 103), INK, i % 5 ? fine ? 2 : 1.5 : 3.5)).join('') + range(12, i => label(...spot((i + 1) * 30, fine ? 76 : 83), i + 1, 21)).join('')
      + hand(norm(t) / 2, 35, 8, HOUR, 'hour') + hand(m * 6, fine ? 82 : 61, 5, MINUTE, 'minute') + circle(0, 0, 7, [INK, INK]) + fives));
  }
  const screen = t => pic(220, 92, rect(3, 3, 214, 80, PLUM, 'stroke-width="3" rx="18"') + rect(18, 15, 184, 56, ['#24384a', INK], 'stroke-width="2" rx="9"') + label(110, 43, digital(t), 44, 'fill="#c9f7d4" letter-spacing="2"') + path('M44 84v6M176 84v6', ['none', PLUM[1]], 7, 'stroke-linecap="round"'));
  const CLOCK = 'A clock face';
  function clockSteps(t) {
    const m = minuteOf(t), h = hourOf(t), next = hourOf(t + 60);
    return [m ? `The long blue hand points to ${m / 5}. Count in 5s from 12: ${m} minutes.` : 'The long blue hand points to 12, so it is an exact hour.',
      m ? `The short red hand is between ${h} and ${next}, so it is after ${h} o’clock.` : `The short red hand points to ${h}.`, ...(m ? [`The time is ${digital(t)}${m % 15 ? '' : `, or ${spoken(t)}`}.`] : [`It is ${h} o’clock.`])];
  }

  function time(rng, level) {
    const kind = int(rng, 1, 3), h = int(rng, 1, 12), m = level === 1 ? oneOf(rng, kind === 3 ? [0, 15, 30, 45] : [15, 30, 45]) : oneOf(rng, [5, 10, 15, 20, 25, 35, 40, 45, 50, 55]), t = norm(h * 60 + m);
    const swapped = norm(Math.round(m / 5) * 60 + (h % 12) * 5), near = shuffle(rng, [t + 60, t - 60, norm(Math.floor(t / 60) * 60 + (60 - m) % 60), swapped, t + 30, t - 15].map(norm)).filter(x => x !== t);
    const topic = m % 30 ? 'mt_HNOPGJYiRK' : 'mt_0XxyaQLRhn';
    if (kind === 1 && level < 3) {
      const say = level === 1 ? spoken : digital;
      return { topic, text: 'What time does the clock show?', picture: svg(clock(t), CLOCK), ...texts(rng, say(t), near.filter(x => level > 1 || x % 15 === 0).map(say)), steps: clockSteps(t), explain: svg(clock(t, true), CLOCK) };
    }
    if (kind === 2) {
      const words = level !== 2, p = { ...pics(rng, clock(t), [...new Set(near)].map(x => clock(x)), CLOCK) };
      return { topic, text: words ? `Which clock shows ${spoken(t)}?` : 'Which clock shows the same time?', picture: words ? '' : svg(screen(t), 'A digital clock'), ...p, steps: words && m > 30 ? [`${m === 45 ? 'Quarter' : `${60 - m} minutes`} to ${hourOf(t + 60)} is the same as ${digital(t)}.`, ...clockSteps(t)] : clockSteps(t), explain: svg(clock(t, true), CLOCK) };
    }
    if (level === 3 && kind === 1) {
      const length = int(rng, 4, 17) * 5, end = t + length, what = oneOf(rng, ['swimming lesson', 'film', 'soccer game', 'bus trip']), hour = Math.floor(t / 60) * 60 + 60, over = end > hour && t % 60;
      const first = hour - t, rest = end - hour;
      return { topic: 'mt_4emC463IyW', text: `The clocks show when a ${what} starts and ends. How many minutes long is it?`, picture: svg(beside([titled(clock(t), 'Start'), titled(clock(end), 'End')], 20), 'Two clocks, one for the start and one for the end'), unit: 'minutes', answer: length,
        steps: [`It starts at ${digital(t)} and ends at ${digital(end)}.`, ...(over ? [`From ${digital(t)} to ${digital(hour)} is ${first} minutes.`, `From ${digital(hour)} to ${digital(end)} is ${rest} minutes.`, `Add them: ${first} + ${rest} = ${length}.`] : [`From ${digital(t)} to ${digital(end)} is ${length} minutes.`])],
        explain: svg(over ? hops([digital(t), digital(hour), digital(end)], [`${first} minutes`, `${rest} minutes`]) : hops([digital(t), digital(end)], [`${length} minutes`]), 'A time line') };
    }
    const add = level === 1 ? 60 : level === 2 ? 30 : int(rng, 4, 11) * 5, end = norm(t + add), say = level === 1 ? spoken : digital, hour = Math.floor(t / 60) * 60 + 60, over = add < 60 && t + add > hour;
    return { topic: level === 3 ? 'mt_IL86kadLSS' : topic, text: `The clock shows the time now. What time will it be in ${add === 60 ? 'one hour' : add === 30 ? 'half an hour' : `${add} minutes`}?`, picture: svg(clock(t), CLOCK),
      ...texts(rng, say(end), shuffle(rng, [t, end + 60, end - 60, end + 15, end - 5].filter((_, i) => level > 1 || i !== 4).map(norm)).map(say)),
      steps: [`Now it is ${say(t)}.`, ...(over ? [`${hour - t} minutes later it is ${digital(hour)}.`, `${add - hour + t} more minutes makes ${digital(end)}.`] : [add === 60 ? `One hour later the long hand is back in the same place. The short hand has moved on to the next hour: ${say(end)}.` : `${add} minutes later it is ${digital(end)}.`])],
      explain: svg(add === 60 ? beside([titled(clock(t), 'Now'), titled(clock(end), 'One hour later')], 20) : over ? hops([digital(t), digital(hour), digital(end)], [`${hour - t} minutes`, `${add - hour + t} minutes`]) : hops([digital(t), digital(end)], [`${add} minutes`]), add === 60 ? 'Two clocks' : 'A time line') };
  }

  // ---------- Shapes ----------
  const ngon = n => range(n, i => [50 + 50 * Math.sin(2 * Math.PI * i / n), 50 - 50 * Math.cos(2 * Math.PI * i / n)]);
  // Corners in order. The names are the ones used in explanations.
  const FLATS = {
    triangle: [ngon(3), [[0, 0], [0, 80], [100, 80]], [[0, 90], [30, 0], [110, 90]]],
    square: [[[0, 0], [86, 0], [86, 86], [0, 86]]], rectangle: [[[0, 0], [120, 0], [120, 62], [0, 62]]], rhombus: [[[48, 0], [96, 64], [48, 128], [0, 64]]],
    parallelogram: [[[34, 0], [130, 0], [96, 66], [0, 66]]], trapezium: [[[28, 0], [88, 0], [120, 74], [0, 74]]], kite: [[[42, 0], [84, 28], [42, 124], [0, 28]]],
    pentagon: [ngon(5), [[0, 44], [50, 0], [100, 44], [100, 104], [0, 104]], [[0, 0], [80, 0], [118, 40], [80, 80], [0, 80]]],
    hexagon: [ngon(6), [[0, 34], [34, 0], [96, 0], [124, 44], [96, 80], [20, 80]]], heptagon: [ngon(7)], octagon: [ngon(8), [[30, 0], [80, 0], [120, 26], [120, 60], [80, 86], [30, 86], [0, 60], [0, 26]]],
  };
  const SIDES = { triangle: 3, square: 4, rectangle: 4, rhombus: 4, parallelogram: 4, trapezium: 4, kite: 4, pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8 };
  // Turned by deg and fitted into a square of `size`.
  function turned(pts, deg, size) {
    const a = deg * Math.PI / 180, out = pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
    const xs = out.map(p => p[0]), ys = out.map(p => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], k = (size - 16) / Math.max(x1 - x0, y1 - y0);
    return out.map(([x, y]) => [size / 2 + (x - (x0 + x1) / 2) * k, size / 2 + (y - (y0 + y1) / 2) * k]);
  }
  const flat = (pts, colour, more = '') => poly(pts, colour, 4, `stroke-linejoin="round" class="flat" ${more}`);
  // Numbers on the sides, or on the corners
  function counted(pts, colour, corners, start = 1) {
    const cx = sum(pts.map(p => p[0])) / pts.length, cy = sum(pts.map(p => p[1])) / pts.length;
    return at(22, 22, flat(pts, colour) + pts.map(([x, y], i) => {
      const [x2, y2] = pts[(i + 1) % pts.length], px = corners ? x : (x + x2) / 2, py = corners ? y : (y + y2) / 2, d = Math.hypot(px - cx, py - cy);
      return badge(px + (px - cx) / d * 5, py + (py - cy) / d * 5, start + i);
    }).join(''));
  }
  const SOLIDS = { // corners, edges, edges at the back, faces to paint, and the faces laid out: [how many, name, corners]
    cube: { v: [[0, 44], [100, 44], [100, 144], [0, 144], [44, 0], [144, 0], [144, 100], [44, 100]], back: ['37', '67', '47'], paint: ['0123', '0154', '1562'], faces: [[6, 'square', [[0, 0], [60, 0], [60, 60], [0, 60]]]] },
    box: { v: [[0, 34], [140, 34], [140, 114], [0, 114], [40, 0], [180, 0], [180, 80], [40, 80]], back: ['37', '67', '47'], paint: ['0123', '0154', '1562'], faces: [[2, 'top', [[0, 0], [84, 0], [84, 28], [0, 28]]], [2, 'front', [[0, 0], [84, 0], [84, 48], [0, 48]]], [2, 'end', [[0, 0], [28, 0], [28, 48], [0, 48]]]] },
    prism: { v: [[0, 130], [50, 30], [100, 130], [80, 100], [130, 0], [180, 100]], back: ['03', '34', '35'], paint: ['012', '1254'], faces: [[2, 'triangle', [[0, 60], [32, 0], [64, 60]]], [3, 'rectangle', [[0, 0], [70, 0], [70, 48], [0, 48]]]] },
    pyramid: { v: [[0, 122], [110, 146], [164, 104], [54, 84], [82, 0]], back: ['03', '23', '34'], paint: ['014', '124'], faces: [[1, 'square', [[0, 0], [60, 0], [60, 60], [0, 60]]], [4, 'triangle', [[0, 60], [32, 0], [64, 60]]]] },
  };
  const EDGES = { cube: ['01', '12', '23', '03', '45', '56', '67', '47', '04', '15', '26', '37'], prism: ['01', '12', '02', '34', '45', '35', '03', '14', '25'], pyramid: ['01', '12', '23', '03', '04', '14', '24', '34'] };
  EDGES.box = EDGES.cube;
  // How far along an edge its number goes, where the middle would be too close to another number
  const APART = { prism: { '03': .85, '35': .3 }, cube: { '37': .7, '67': .7, '47': .7 } };
  APART.box = APART.cube;
  const SOLID_NAME = { cube: 'cube', box: 'rectangular prism', prism: 'triangular prism', pyramid: 'square pyramid', cylinder: 'cylinder', cone: 'cone', sphere: 'sphere' };
  const facesOf = s => sum(SOLIDS[s].faces.map(f => f[0]));
  function solid(name, colour, { hidden = true, tell = '' } = {}) {
    const [fill, edge] = colour, oval = (y, f = fill) => `<ellipse cx="60" cy="${y}" rx="54" ry="18" fill="${f}" stroke="${edge}" stroke-width="4"/>`;
    if (name === 'cylinder') return pic(120, 160, path('M6 24V134A54 18 0 0 0 114 134V24', colour, 4) + oval(24, '#fff9') + path('M6 134A54 18 0 0 1 114 134', ['none', edge], 2.5, DASH));
    if (name === 'cone') return pic(120, 160, path('M6 134L60 6L114 134A54 18 0 0 1 6 134Z', colour, 4, 'stroke-linejoin="round"') + path('M6 134A54 18 0 0 1 114 134', ['none', edge], 2.5, DASH));
    if (name === 'sphere') return pic(120, 160, circle(60, 86, 54, colour, 'stroke-width="4"') + path('M6 86A54 18 0 0 0 114 86', ['none', edge], 2.5) + path('M6 86A54 18 0 0 1 114 86', ['none', edge], 2.5, DASH) + path('M28 62Q36 46 52 42', ['none', '#fffc'], 7, 'stroke-linecap="round"'));
    const { v, back, paint } = SOLIDS[name], w = Math.max(...v.map(p => p[0])), h = Math.max(...v.map(p => p[1])), pt = i => v[i], shade = ['0', '.3', '.55'];
    const edges = EDGES[name], corner = (e, k) => pt(+e[k]);
    const marks = tell === 'corners' ? v.map((p, i) => badge(...p, i + 1, 14)) : tell === 'edges' ? edges.map((e, i) => { const t = APART[name]?.[e] ?? .5; return badge(...[0, 1].map(k => corner(e, 0)[k] * (1 - t) + corner(e, 1)[k] * t), i + 1, 12); }) : [];
    return pic(w + 32, h + 32, at(16, 16, paint.map((f, i) => { const p = [...f].map(c => pt(+c)); return poly(p, colour, 0) + poly(p, [i === 1 && name !== 'pyramid' && name !== 'prism' ? '#fff' : edge, 'none'], 0, `opacity="${i ? (i === 1 && name !== 'pyramid' && name !== 'prism' ? '.45' : '.28') : '0'}"`); }).join('')
      + edges.map(e => { const far = back.includes(e); return far && !hidden ? '' : line(...corner(e, 0), ...corner(e, 1), edge, far ? 2.5 : 4, `stroke-linecap="round" class="edge" ${far ? DASH : ''}`); }).join('') + marks.join('')));
  }
  // Every face of a solid, laid out flat and numbered
  function laidOut(name, colour) {
    let n = 0;
    const all = SOLIDS[name].faces.flatMap(([many, , pts]) => range(many, () => { const w = Math.max(...pts.map(p => p[0])), h = Math.max(...pts.map(p => p[1])); return pic(w + 6, h + 6, at(3, 3, poly(pts, colour, 3, 'stroke-linejoin="round"') + label(w / 2, h * (pts.length === 3 ? .66 : .5), ++n, 20))); }));
    return below([solid(name, colour), beside(all, 8)], 14);
  }
  const FACES = { cube: '6 square faces', box: '6 faces: top and bottom, front and back, and 2 ends', prism: '5 faces: 2 triangles and 3 rectangles', pyramid: '5 faces: 1 square and 4 triangles' };

  function shape(rng, level) {
    const kind = int(rng, 1, 3), colours = shuffle(rng, BRIGHT);
    const draw = (name, i = 0, size = 150) => { const pts = turned(oneOf(rng, FLATS[name]), int(rng, 0, 23) * 15, size); return { name, pts, colour: colours[i % 7], p: pic(size, size, flat(pts, colours[i % 7])) }; };
    const an = n => /^[aeo]/.test(n) ? 'an' : 'a';
    if (level === 1 && kind === 1 || level === 2 && kind === 1 && rng() < .5) {
      const start = level === 1 ? oneOf(rng, ['triangle', 'square']) : oneOf(rng, ['square', 'pentagon']), more = level === 1 ? int(rng, 1, 6 - SIDES[start]) : int(rng, 2, 8 - SIDES[start]), n = SIDES[start] + more, group = k => oneOf(rng, Object.keys(SIDES).filter(s => SIDES[s] === k)), right = draw(group(n));
      const wrong = some(rng, [3, 4, 5, 6, 7, 8].filter(k => k !== n && Math.abs(k - n) < 4), 3).map((k, i) => draw(group(k), i + 1).p);
      return { topic: 'mt_sBcRdUfAzV', text: `Which shape has ${more === 1 ? '1 more side' : `${more} more sides`} than a ${start}?`, picture: '', ...pics(rng, right.p, wrong, 'A flat shape'), steps: [`A ${start} has ${SIDES[start]} sides: ${SIDES[start]} + ${more} = ${n}.`, 'Go around each shape and count every side once.', `This one has ${n} sides. It is ${an(right.name)} ${right.name}.`],
        explain: svg(pic(214, 214, counted(turned(right.pts, 0, 170), right.colour)), 'The shape with its sides counted') };
    }
    if (level === 1 && kind === 2) {
      const [a, b] = some(rng, ['triangle', 'square', 'rectangle', 'trapezium', 'pentagon', 'hexagon', 'octagon'], 2).map((n, i) => draw(n, i)), [x, y] = [SIDES[a.name], SIDES[b.name]];
      return { topic: 'mt_sBcRdUfAzV', text: 'How many corners do these two shapes have altogether?', picture: svg(beside([a.p, b.p], 40), 'Two flat shapes'), unit: 'corners', answer: x + y,
        steps: [`Count the corners of each shape: ${x} and ${y}.`, `Add them: ${x} + ${y} = ${x + y}.`], explain: svg(beside([pic(194, 194, counted(a.pts, a.colour, true)), pic(194, 194, counted(b.pts, b.colour, true, x + 1))], 20), 'The two shapes with their corners counted') };
    }
    if (level < 3 && kind === 3) {
      const n = level === 1 ? 6 : 8, target = level === 1 ? oneOf(rng, [3, 4]) : oneOf(rng, [4, 5, 6]), right = Object.keys(SIDES).filter(s => SIDES[s] === target), wrong = Object.keys(SIDES).filter(s => SIDES[s] !== target && (level === 2 || SIDES[s] < 7)), hits = int(rng, 2, n - 2);
      const all = shuffle(rng, range(n, i => draw(oneOf(rng, i < hits ? right : wrong), i, 100))), per = n / 2, scene = tell => pic(per * 118, 236, all.map((s, i) => at(i % per * 118 + 9, Math.floor(i / per) * 118 + 9, s.p.body + (tell && SIDES[s.name] === target ? TICK(50, 50, 1.2) : ''))).join(''));
      return { topic: 'mt_zuOGOGFAKb', text: `How many of these shapes have ${target} sides?`, picture: svg(scene(), 'Some flat shapes'), unit: 'shapes', answer: hits,
        steps: ['Count the sides of each shape. Shapes can be turned any way.', `${hits} shapes have ${target} sides.`], explain: svg(scene(true), 'The right shapes have a tick') };
    }
    const colour = colours[0];
    if (level === 2 && kind === 1) {
      const right = oneOf(rng, ['cylinder', 'cone']), flatSolids = some(rng, Object.keys(SOLIDS), 2);
      return { topic: 'mt_fEuoBYw6bU', text: 'Which object can roll, and can also stand still on a flat face?', picture: '', ...pics(rng, solid(right, colours[0]), [solid('sphere', colours[1]), ...flatSolids.map((s, i) => solid(s, colours[i + 2]))], 'A solid object'),
        steps: ['To roll, it needs a curved side.', 'To stand still, it needs a flat face.', `The ${right} has both. The sphere has no flat face.`], explain: svg(titled(solid(right, colours[0]), right), `The ${right}`) };
    }
    if (level === 2) {
      const name = oneOf(rng, Object.keys(SOLIDS));
      return { topic: 'mt_Mnodea7mG_', text: 'The dashed lines are at the back. How many faces does this object have?', picture: svg(solid(name, colour), 'A solid object with flat faces'), unit: 'faces', answer: facesOf(name),
        steps: ['A face is a flat side. Count the front, the back and the bottom too.', `${an(SOLID_NAME[name])[0].toUpperCase()} ${SOLID_NAME[name]} has ${FACES[name]}.`], explain: svg(laidOut(name, colour), 'The object with every face laid out flat') };
    }
    if (kind === 1) {
      const name = oneOf(rng, Object.keys(SOLIDS)), corners = rng() < .4, n = corners ? SOLIDS[name].v.length : EDGES[name].length, what = corners ? 'corners' : 'edges';
      return { topic: 'mt_Mnodea7mG_', text: `The dashed lines are at the back. How many ${what} does this object have?`, picture: svg(solid(name, colour), 'A solid object with flat faces'), unit: what, answer: n,
        steps: [corners ? 'A corner is a point where edges meet.' : 'An edge is a line where two faces meet.', `Count the ones at the back too. There are ${n}.`], explain: svg(solid(name, colour, { tell: what }), `The object with its ${what} counted`) };
    }
    if (kind === 2) {
      const name = oneOf(rng, Object.keys(SOLIDS)), clue = { cube: 'I have 6 faces. Every face is a square.', box: 'I have 6 faces. My faces are not all the same.', prism: 'I have 5 faces. Only 2 of them are triangles.', pyramid: 'I have 5 faces. 4 of them are triangles.' }[name];
      return { topic: 'mt_UooUHC_V7U', text: `${clue} Which object am I?`, picture: '', ...pics(rng, solid(name, colours[0]), Object.keys(SOLIDS).filter(s => s !== name).map((s, i) => solid(s, colours[i + 1])), 'A solid object with flat faces'),
        steps: [`Look for ${FACES[name]}.`, `It is a ${SOLID_NAME[name]}.`], explain: svg(laidOut(name, colours[0]), 'The object with every face laid out flat') };
    }
    const name = oneOf(rng, ['square', 'rectangle', 'rhombus', 'trapezium']), right = draw(name);
    const clue = { square: 'I have 4 square corners. My 4 sides are all the same length.', rectangle: 'I have 4 square corners. My sides are not all the same length.', rhombus: 'My 4 sides are all the same length. I have no square corners.', trapezium: 'I have 4 sides. Only 2 of my sides are parallel.' }[name];
    const wrong = { square: ['rectangle', 'rhombus', 'trapezium', 'kite', 'parallelogram'], rectangle: ['square', 'parallelogram', 'trapezium', 'rhombus'], rhombus: ['square', 'rectangle', 'parallelogram', 'kite'], trapezium: ['square', 'rectangle', 'parallelogram', 'rhombus'] }[name];
    const why = { square: 'It has square corners, like the corner of a page, and equal sides.', rectangle: 'It has square corners, like the corner of a page. Two sides are longer than the others.', rhombus: 'Its sides are equal, but its corners are not like the corner of a page.', trapezium: 'Parallel sides stay the same distance apart. Only one pair does that here.' }[name];
    return { topic: 'mt_Xt1cRqaBOW', text: `${clue} Which shape am I?`, picture: '', ...pics(rng, right.p, some(rng, wrong, 3).map((s, i) => draw(s, i + 1).p), 'A flat shape'), steps: ['Check every clue for each shape.', why, `It is a ${name}.`],
      explain: svg(titled(pic(194, 194, counted(right.pts, right.colour)), name), `The ${name} with its sides counted`) };
  }

  // Shapes with a known number of right angles. No other corner is close to one. Two sides lie flat and stand straight up, so that a page can be held against them.
  const SQUARE_CORNERS = { 1: [[[0, 0], [0, 80], [100, 80]], [[0, 0], [0, 100], [100, 100], [60, 30]]], 2: [[[0, 0], [66, 0], [120, 80], [0, 80]], [[0, 30], [55, 0], [110, 30], [110, 104], [0, 104]]], 4: [FLATS.square[0], FLATS.rectangle[0]], 0: [FLATS.triangle[0], FLATS.rhombus[0], FLATS.parallelogram[0], ngon(5), ngon(6)] };
  function rightAngle(rng, level) {
    const topic = 'mt_MFfYcnv6Tv', colours = shuffle(rng, BRIGHT);
    if (level === 1 || level === 2 && rng() < .4) {
      const h = oneOf(rng, [3, 9]), wrong = some(rng, [1, 2, 4, 5, 6, 7, 8, 10, 11], 3);
      const mark = poly([[0, 0], [0, -24], [h === 3 ? 24 : -24, -24], [h === 3 ? 24 : -24, 0]], ['none', AGAIN], 4), c = clock(h * 60);
      return { topic, text: 'A right angle is a square corner. On which clock do the hands make a right angle?', picture: '', ...pics(rng, c, wrong.map(x => clock(x * 60)), CLOCK), steps: ['A right angle looks like the corner of a page.', `At ${h} o’clock one hand points straight up and the other points straight across.`], explain: svg(pic(c.w, c.h, c.body + at(124, 124, mark)), 'The clock with its right angle marked') };
    }
    const n = int(rng, 0, 2) || 4, shape = k => turned(oneOf(rng, SQUARE_CORNERS[k]), Math.floor(int(rng, 1, 23) / 6) * 90, 170), right = shape(n);
    const mark = pts => pts.map((p, i) => { const [u, v] = [pts[(i + 1) % pts.length], pts.at(i - 1)].map(q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; }); return Math.abs(u[0] * v[0] + u[1] * v[1]) > .02 ? '' : path(`M${[u, [u[0] + v[0], u[1] + v[1]], v].map(d => `${r1(p[0] + d[0] * 20)} ${r1(p[1] + d[1] * 20)}`).join('L')}`, ['none', INK], 4); }).join('');
    const show = svg(pic(170, 170, flat(right, colours[0]) + mark(right)), 'The shape with its right angles marked');
    if (level === 2) return { topic, text: 'A right angle is a square corner. How many right angles does this shape have?', picture: svg(pic(170, 170, flat(right, colours[0])), 'A flat shape'), unit: 'right angles', answer: n, steps: ['Hold the corner of a page against each corner.', `${n === 1 ? '1 corner fits' : `${n} corners fit`}, so the answer is ${n}.`], explain: show };
    return { topic, text: `Which shape has exactly ${n === 1 ? '1 right angle' : `${n} right angles`}?`, picture: '', ...pics(rng, pic(170, 170, flat(right, colours[0])), [0, 1, 2, 4].filter(k => k !== n).map((k, i) => pic(170, 170, flat(shape(k), colours[i + 1]))), 'A flat shape'), steps: ['A right angle is a square corner. Hold the corner of a page against each corner.', `${n === 1 ? '1 corner fits' : `${n} corners fit`} on this shape.`], explain: show };
  }

  // ---------- Length ----------
  const CM = 31;
  // Things lying above a ruler. items: [name, from, to, colours]. tell draws the length of each one.
  function ruler(items, tell) {
    const long = Math.max(12, ...items.map(i => i[2])), row = 58, y = items.length * row + 14 + (tell ? 22 : 0), w = long * CM + 40, X = cm => 20 + cm * CM;
    const draw = ([name, a, b, [fill, edge]], i) => {
      const x = X(a), x2 = X(b), m = i * row + 32 + (tell ? 22 : 0);
      const body = name === 'pencil' ? rect(x + 12, m - 11, x2 - x - 40, 22, [fill, edge], 'stroke-width="3"') + rect(x + 1.5, m - 11, 14, 22, PINK, 'stroke-width="3" rx="5"') + poly([[x2 - 28, m - 11], [x2 - 1.5, m], [x2 - 28, m + 11]], WOOD, 3, 'stroke-linejoin="round"') + poly([[x2 - 10, m - 3.5], [x2 - 1.5, m], [x2 - 10, m + 3.5]], [INK, INK], 1)
        : name === 'ribbon' ? path(`M${x + 1.5} ${m - 11}H${x2 - 1.5}l-9 11l9 11H${x + 1.5}l9 -11Z`, [fill, edge], 3, 'stroke-linejoin="round"')
        : rect(x + 1.5, m - 11, x2 - x - 24, 22, [fill, edge], 'stroke-width="3" rx="4"') + poly([[x2 - 22, m - 9], [x2 - 1.5, m - 4], [x2 - 1.5, m + 4], [x2 - 22, m + 9]], [fill, edge], 3, 'stroke-linejoin="round"') + path(`M${x + 14} ${m - 11}v22M${x2 - 32} ${m - 11}v22`, ['none', edge], 2.5);
      return [x, x2].map((p, k) => line(p, m - 16, p, y, tell ? AGAIN : '#8d9aa5', 2, `class="end" data-name="${name}" ${DASH}`)).join('') + body + (tell ? path(`M${x + 2} ${m - 18}H${x2 - 2}m0 -5v10M${x + 2} ${m - 23}v10`, ['none', AGAIN], 2.5) + label((x + x2) / 2, m - 32, `${b - a} cm`, 19, `fill="${AGAIN}" class="halo"`) : '');
    };
    return pic(w, y + 66, items.map(draw).join('') + rect(4, y, w - 8, 62, ['#fbe5a8', SUN[1]], 'stroke-width="3" rx="6"')
      + range(long * 2 + 1, i => line(20 + i * CM / 2, y + 1.5, 20 + i * CM / 2, y + (i % 2 ? 9 : 18), INK, i % 2 ? 1.5 : 2.5)).join('') + range(long + 1, i => label(X(i), y + 32, i, 19, 'class="tick"')).join('') + label(22, y + 51, 'cm', 15));
  }
  // Tall things next to a scale. items: { name, value, look }
  function tall(kind, items, { max, tick, every, tell = [] }) {
    const H = 270, base = 300, Y = v => base - v / max * H, step = 100, w = 70 + items.length * step + 10;
    const lines = range(max / tick + 1, i => { const v = i * tick, named = v % every === 0; return line(56, Y(v), w - 6, Y(v), named ? '#b9c6cd' : '#dfe7ea', named ? 2 : 1.5) + (named ? label(30, Y(v), v, 19, 'class="tick"') : ''); }).join('');
    const plant = (x, y, c) => path(`M${x} ${base}Q${x + 5} ${(y + base) / 2} ${x} ${y + 26}`, ['none', LEAF[1]], 6) + [[-1, .3], [1, .55]].map(([s, k]) => { const ly = base - (base - y - 40) * k; return base - y > 90 ? path(`M${x + 2} ${ly}q${s * 14} -16 ${s * 30} -8q${s * -10} 14 ${s * -30} 8Z`, LEAF, 2.5) : ''; }).join('')
      + range(8, i => { const a = i * Math.PI / 4; return circle(x + 14 * Math.cos(a), y + 22 + 14 * Math.sin(a), 7, c, 'stroke-width="2"'); }).join('') + circle(x, y + 22, 9, WOOD, 'stroke-width="2.5"');
    const child = (x, y, c, hair) => { // the head stays the same size, the body grows
      const neck = y + 44, hip = neck + (base - neck) * .48;
      return path(`M${x - 8} ${hip - 4}V${base - 5}M${x + 8} ${hip - 4}V${base - 5}`, ['none', '#3f5f86'], 11, 'stroke-linecap="butt"') + path(`M${x - 17} ${base - 3}h13M${x + 4} ${base - 3}h13`, ['none', INK], 6, 'stroke-linecap="round"') + path(`M${x - 17} ${neck + 9}L${x - 25} ${hip - 4}M${x + 17} ${neck + 9}L${x + 25} ${hip - 4}`, ['none', '#e9b48c'], 7, 'stroke-linecap="round"')
        + path(`M${x - 12} ${neck}H${x + 12}L${x + 22} ${neck + 14}L${x + 16} ${neck + 20}V${hip}H${x - 16}V${neck + 20}L${x - 22} ${neck + 14}Z`, c, 2.5, 'stroke-linejoin="round"') + circle(x, y + 24, 19, ['#f3c6a0', '#a8744a'], 'stroke-width="2.5"')
        + path(`M${x - 20} ${y + 24}Q${x - 23} ${y + 1.5} ${x} ${y + 1.5}Q${x + 23} ${y + 1.5} ${x + 20} ${y + 24}Q${x + 13} ${y + 10} ${x - 4} ${y + 12}Q${x - 15} ${y + 13} ${x - 20} ${y + 24}Z`, [hair, '#3d2817'], 2) + circle(x - 7, y + 25, 2, [INK, INK]) + circle(x + 7, y + 25, 2, [INK, INK]) + path(`M${x - 6} ${y + 32}Q${x} ${y + 38} ${x + 6} ${y + 32}`, ['none', INK], 2);
    };
    const guides = items.map(({ name, value }, i) => { const on = tell.includes(name); return line(56, Y(value), 70 + (i + .5) * step + 24, Y(value), on ? AGAIN : '#7b8a95', on ? 3 : 2, `class="top" ${DASH}`); }).join('');
    return pic(w, tell.length ? 358 : 336, lines + guides + line(56, 26, 56, base, INK, 3) + items.map(({ name, value, look }, i) => {
      const x = 70 + step / 2 + i * step, y = Y(value), on = tell.includes(name);
      return (kind === 'plant' ? plant(x, y, look) : child(x, y, ...look)) + label(x, 319, name, 19, 'class="who"') + (on ? label(x, 342, `${value} cm`, 20, `fill="${AGAIN}" class="told"`) : '');
    }).join('') + line(50, base, w - 4, base, '#8f6229', 5) + label(30, 319, 'cm', 16));
  }
  const HAIR = ['#5b3a1e', '#2d2320', '#c98a3b', '#a5502a'];

  function measure(rng, level) {
    const kind = int(rng, 1, 2), cs = shuffle(rng, [SKY, LEAF, CORAL, PLUM, TEAL]), two = some(rng, ['pencil', 'ribbon', 'crayon'], 2);
    if (kind === 1) {
      const items = two.map((name, i) => { const a = level === 1 ? 0 : int(rng, 1, 5), n = int(rng, 4, level === 1 ? 12 : 14 - a - 1); return [name, a, a + n, cs[i]]; }), size = i => items[i][2] - items[i][1];
      if (level === 2) {
        const [name, a, b] = items[0], one = [items[0]];
        return { topic: 'mt_KaF0SQvaiu', text: `Look at where the ${name} starts and ends. How long is the ${name}?`, picture: svg(ruler(one), `A ${name} above a ruler`), unit: 'cm', answer: b - a,
          steps: [`It starts at ${a} and ends at ${b}. It does not start at 0.`, `Find the difference: ${b} − ${a} = ${b - a}.`], explain: svg(ruler(one, true), `The ${name} with its length`) };
      }
      if (size(0) === size(1)) items[1][2] += items[1][2] < 14 ? 1 : -1;
      const [big, small] = size(0) > size(1) ? [0, 1] : [1, 0], gap = size(big) - size(small), started = level === 3, plus = level === 3 && rng() < .4;
      return { topic: started ? 'mt_6oxQPNLHNv' : 'mt_KaF0SQvaiu', text: plus ? `The ${two[0]} and the ${two[1]} are put end to end. How long are they altogether?` : `How much longer is the ${two[big]} than the ${two[small]}?`, picture: svg(ruler(items), `A ${two[0]} and a ${two[1]} above a ruler`), unit: 'cm', answer: plus ? size(0) + size(1) : gap,
        steps: [...[0, 1].map(i => started ? `The ${two[i]} goes from ${items[i][1]} to ${items[i][2]}: ${items[i][2]} − ${items[i][1]} = ${size(i)} cm.` : `The ${two[i]} is ${size(i)} cm long.`), plus ? `Add them: ${size(0)} + ${size(1)} = ${size(0) + size(1)}.` : `Find the difference: ${size(big)} − ${size(small)} = ${gap}.`],
        explain: svg(ruler(items, true), 'Both things with their lengths') };
    }
    const kid = level === 3, n = level === 1 ? 2 : 3, opts = [{ max: 12, tick: 1, every: 2 }, { max: 50, tick: 5, every: 10 }, { max: 160, tick: 10, every: 20 }][level - 1];
    const values = some(rng, level === 1 ? range(8, i => i + 4) : level === 2 ? range(7, i => 15 + i * 5) : range(6, i => 100 + i * 10), n), names = kid ? some(rng, NAMES, n) : ['Plant A', 'Plant B', 'Plant C'].slice(0, n);
    const items = names.map((name, i) => ({ name, value: values[i], look: kid ? [cs[i], oneOf(rng, HAIR)] : [SUN, PINK, PLUM][i] })), order = [...items].sort((a, b) => b.value - a.value);
    const ends = level > 1 && rng() < .5, [hi, lo] = ends || n === 2 ? [order[0], order.at(-1)] : some(rng, order, 2).sort((a, b) => b.value - a.value), gap = hi.value - lo.value, view = tell => svg(tall(kid ? 'child' : 'plant', items, { ...opts, tell }), kid ? 'Children next to a height chart' : 'Plants next to a height chart');
    return { topic: level === 1 ? 'mt_KaF0SQvaiu' : 'mt_6oxQPNLHNv', text: ends ? `How much taller is the tallest ${kid ? 'child' : 'plant'} than the shortest ${kid ? 'child' : 'plant'}?` : `How much taller is ${hi.name} than ${lo.name}?`, picture: view([]), unit: 'cm', answer: gap,
      steps: [`Follow the dashed lines to the numbers. ${hi.name} is ${hi.value} cm.`, `${lo.name} is ${lo.value} cm.`, `Find the difference: ${hi.value} − ${lo.value} = ${gap}.`], explain: view([hi.name, lo.name]) };
  }

  // A measuring jug marked in litres and half litres. to shades the water that is still to go in.
  const TOP = 5;
  function jug(level, { tell = false, to = 0 } = {}) {
    const Y = v => 262 - v * 44, sea = ['#a8dcf2', '#3f94bd'];
    return pic(250, 284, path('M52 24L40 8H190V258Q190 276 172 276H70Q52 276 52 258Z', ['#f4fafc', 'none'], 0) + path('M190 70H214Q236 70 236 94V170Q236 194 214 194H190', ['none', '#6d94a6'], 11)
      + (to ? rect(54, Y(to), 134, Y(level) - Y(to), ['#fdeeb5', AGAIN], `stroke-width="2.5" ${DASH}`) : '')
      + path(`M54 ${Y(level)}H188V258Q188 274 172 274H70Q54 274 54 258Z`, [sea[0], 'none'], 0) + line(54, Y(level), 188, Y(level), sea[1], 4, 'class="water"')
      + path('M52 24L40 8H190V258Q190 276 172 276H70Q52 276 52 258Z', ['none', '#6d94a6'], 5, 'stroke-linejoin="round"')
      + range(TOP * 2, i => { const v = (i + 1) / 2, whole = v % 1 === 0; return line(54, Y(v), whole ? 92 : 76, Y(v), INK, whole ? 3.5 : 2.5) + (whole ? label(30, Y(v), v, 23, 'class="tick"') : ''); }).join('') + label(150, 24, 'litres', 18)
      + (tell ? line(54, Y(level), 188, Y(level), AGAIN, 4.5, DASH) + (to ? line(54, Y(to), 188, Y(to), AGAIN, 4.5, DASH) : '') : ''));
  }
  const litres = v => v === .5 ? 'half a litre' : v === 1 ? '1 litre' : v % 1 ? `${Math.floor(v)} and a half litres` : `${v} litres`;
  function water(rng, level) {
    const v = int(rng, 1, 8) / 2, reads = x => x % 1 ? `The water is halfway between ${Math.floor(x)} and ${Math.ceil(x)}: ${litres(x)}.` : `The water is at the ${x} line: ${litres(x)}.`, close = x => shuffle(rng, [x + .5, x - .5, x + 1, x - 1, x + 1.5].filter(y => y > 0)).map(litres), pictured = 'A jug of water with a scale in litres';
    if (level === 1) { const x = int(rng, 1, 9) / 2; return { topic: 'mt_4lp_b5Pzik', text: 'How much water is in the jug?', picture: svg(jug(x), pictured), ...texts(rng, litres(x), close(x)), steps: ['Look across from the top of the water to the scale. A short line is half a litre.', reads(x)], explain: svg(jug(x, { tell: true }), pictured) }; }
    if (level === 2) { const to = int(rng, Math.floor(v) + 1, TOP), more = to - v; return { topic: 'mt_4lp_b5Pzik', text: `How much more water will fill the jug up to the ${to} litre line?`, picture: svg(jug(v), pictured), ...texts(rng, litres(more), close(more)), steps: [reads(v), `Count up in halves from there to ${to}: ${litres(more)}.`], explain: svg(jug(v, { tell: true, to }), pictured) }; }
    let w;
    do w = int(rng, 1, 9) / 2; while (w === v);
    const plus = rng() < .5, answer = plus ? v + w : Math.abs(v - w);
    return { topic: 'mt_6oxQPNLHNv', text: plus ? 'How much water is there altogether?' : 'How much more water is in one jug than in the other?', picture: svg(beside([jug(v), jug(w)], 16), 'Two jugs of water'), ...texts(rng, litres(answer), close(answer)), steps: [`First jug: ${litres(v)}.`, `Second jug: ${litres(w)}.`, `${plus ? 'Put them together' : 'Find the difference'}: ${litres(answer)}.${plus && v % 1 && w % 1 ? ' Two halves make 1 whole litre.' : ''}`], explain: svg(beside([v, w].map(x => titled(jug(x, { tell: true }), litres(x).replace(' and a half', '½').replace('half a litre', '½ litre'))), 16), 'Both jugs with the water read off') };
  }

  // ---------- Graphs ----------
  const chosen = (title, noun, cats) => ({ title, noun, cats, unit: 'children', icon: 'face', more: (a, b) => `How many more children chose ${a} than ${b}?`, fewer: (a, b) => `How many fewer children chose ${b} than ${a}?`, or: (a, b) => `How many children chose ${a} or ${b}?`, not: a => `How many children did not choose ${a}?`, all: 'How many children chose altogether?', one: a => `How many children chose ${a}?`, most: `Which ${noun} did the most children choose?` });
  const byDay = (title, unit, done, icon) => ({ title, noun: 'day', cats: ['Monday', 'Tuesday', 'Friday', 'Sunday'], unit, icon, more: (a, b) => `How many more ${unit} were ${done} on ${a} than on ${b}?`, fewer: (a, b) => `How many fewer ${unit} were ${done} on ${b} than on ${a}?`, or: (a, b) => `How many ${unit} were ${done} on ${a} and ${b} altogether?`, not: a => `How many ${unit} were ${done} on the days that were not ${a}?`, all: `How many ${unit} were ${done} altogether?`, one: a => `How many ${unit} were ${done} on ${a}?`, most: `On which day were the most ${unit} ${done}?` });
  const THEMES = [chosen('Favourite fruit', 'fruit', ['apples', 'bananas', 'mangoes', 'grapes']), chosen('Favourite pet', 'pet', ['dogs', 'cats', 'fish', 'rabbits']), chosen('Favourite sport', 'sport', ['soccer', 'netball', 'tennis', 'cricket']),
    byDay('Apples picked', 'apples', 'picked', 'apple'), byDay('Shells found', 'shells', 'found', 'shell'), byDay('Fish seen', 'fish', 'seen', 'fish')];
  const cap = s => s[0].toUpperCase() + s.slice(1);

  function columns(theme, cats, values, scale, tell = [], most = Math.max(...values)) { // most: how high the scale has to go
    const top = Math.ceil((most + 1) / scale) * scale, H = 220, base = 266, Y = v => base - v / top * H, step = 104, w = 64 + cats.length * step + 6;
    return pic(w, 304, label(w / 2, 14, theme.title, 23) + range(top / scale + 1, i => line(56, Y(i * scale), w - 4, Y(i * scale), '#cfd9de', 2) + label(36, Y(i * scale), i * scale, 19, 'class="tick"')).join('')
      + cats.map((c, i) => { const x = 64 + i * step + 20, on = tell.includes(c); return rect(x, Y(values[i]), 64, base - Y(values[i]), [SKY, CORAL, LEAF, PLUM][i], `stroke-width="3" class="bar"`) + label(x + 32, 286, cap(c), 19, 'class="cat"') + (on ? label(x + 32, Y(values[i]) - 13, values[i], 23, `fill="${AGAIN}" class="halo"`) : ''); }).join('')
      + line(56, 40, 56, base, INK, 3) + line(54, base, w - 4, base, INK, 3));
  }
  function pictograph(theme, cats, values, each, tell = []) {
    const S = 38, left = 106, most = Math.max(...values.map(v => Math.ceil(v / each))), w = left + most * S + 54, W = Math.max(w, 320), icon = ICONS[theme.icon], row = 50;
    const half = (x, y) => `<svg class="half" x="${x - 20}" y="${y - 20}" width="20" height="40" viewBox="-20 -20 20 40">${icon}</svg>`;
    const rows = cats.map((c, i) => { const y = 34 + i * row, mid = y + row / 2, full = Math.floor(values[i] / each); return `<g class="row">${rect(2, y, W - 4, row, [i % 2 ? PAPER : '#f3f8ef', '#cfd9de'], 'stroke-width="2"')}${label(54, mid, cap(c), 20, 'class="cat"')}${range(full, k => at(left + 22 + k * S, mid, icon).replace('<g', '<g class="whole"')).join('')}${values[i] % each ? half(left + 22 + full * S, mid) : ''}${tell.includes(c) ? label(W - 26, mid, values[i], 23, `fill="${AGAIN}"`) : ''}</g>`; }).join('');
    const y = 34 + cats.length * row + 28, one = { children: 'child', apples: 'apple', shells: 'shell', fish: 'fish' }[theme.unit];
    return pic(W, y + 24, label(W / 2, 14, theme.title, 23) + rows + line(left - 4, 34, left - 4, 34 + cats.length * row, '#cfd9de', 2) + at(W / 2 - 74, y, icon) + label(W / 2 + 22, y, `= ${each} ${each === 1 ? one : theme.unit}`, 21, 'class="key"'));
  }

  function graph(rng, level) {
    const theme = oneOf(rng, THEMES), n = level === 1 ? 3 : 4, picto = rng() < .5, cats = theme.noun === 'day' ? theme.cats.slice(0, n) : some(rng, theme.cats, n);
    const scale = level === 1 ? 1 : level === 2 ? 2 : picto ? oneOf(rng, [4, 10]) : 10, unit = level === 3 ? (scale === 4 ? 2 : 5) : 1;
    const values = some(rng, level === 1 ? range(8, i => i + 1) : level === 2 ? range(11, i => i + 2) : range(9, i => (i + 2) * unit), n), of = c => values[cats.indexOf(c)];
    const draw = tell => svg((picto ? pictograph : columns)(theme, cats, values, scale, tell), `${picto ? 'A picture graph' : 'A column graph'}: ${theme.title}`);
    const order = [...cats].sort((a, b) => of(b) - of(a)), kind = int(rng, 1, 3), halves = values.some(v => v % scale), key = picto && scale > 1 ? [`Look at the key. Each picture is ${scale} ${theme.unit}${halves ? `, so half a picture is ${scale / 2}` : ''}.`] : !picto && halves ? ['Some columns stop halfway between two lines.'] : [];
    const base = { topic: level === 3 ? 'mt_r8XnXwRA6g' : picto ? 'mt_c29FaCTNsx' : 'mt_VhBH8wrFC6', picture: draw([]) }, total = sum(values);
    const say = c => `${cap(c)}: ${of(c)}.`;
    if (kind === 1 && level === 1) return { ...base, text: `Put the ${{ fruit: 'fruits', pet: 'pets', sport: 'sports', day: 'days' }[theme.noun]} in order from most to fewest. Which one comes second?`, ...texts(rng, cap(order[1]), cats.filter(c => c !== order[1]).map(cap)), steps: ['Read the number for each one.', `In order: ${order.map(c => `${cap(c)} ${of(c)}`).join(', ')}.`], explain: draw(cats) };
    if (kind === 1 || kind === 2 && level === 1) {
      const [a, b] = some(rng, order, 2).sort((x, y) => of(y) - of(x)), ends = level === 1 && rng() < .5, [hi, lo] = ends ? [order[0], order.at(-1)] : [a, b];
      return { ...base, text: ends ? 'Find the most and the fewest. What is the difference?' : level === 1 || rng() < .5 ? theme.more(hi, lo) : theme.fewer(hi, lo), unit: theme.unit, answer: of(hi) - of(lo), steps: [...key, `${say(hi)} ${say(lo)}`, `Find the difference: ${of(hi)} − ${of(lo)} = ${of(hi) - of(lo)}.`], explain: draw([hi, lo]) };
    }
    if (kind === 2) {
      const [a, b] = some(rng, cats, 2).sort((x, y) => cats.indexOf(x) - cats.indexOf(y)), not = level === 3 && rng() < .5, rest = cats.filter(c => c !== a), parts = not ? rest : [a, b];
      return { ...base, text: not ? theme.not(a) : theme.or(a, b), unit: theme.unit, answer: sum(parts.map(of)), steps: [...key, parts.map(say).join(' '), `Add them: ${parts.map(of).join(' + ')} = ${sum(parts.map(of))}.`], explain: draw(parts) };
    }
    return { ...base, text: theme.all, unit: theme.unit, answer: total, steps: [...key, cats.map(say).join(' '), `Add them all: ${values.join(' + ')} = ${total}.`], explain: draw(cats) };
  }

  // Counting strokes, with every fifth one across the other four
  const strokes = n => range(Math.ceil(n / 5), g => { const k = Math.min(5, n - g * 5), x = g * 58; return range(Math.min(4, k), i => line(x + i * 10, -15, x + i * 10 + 1, 15, INK, 3.5, 'stroke-linecap="round" class="stroke"')).join('') + (k === 5 ? line(x - 7, 11, x + 38, -11, AGAIN, 3.5, 'stroke-linecap="round" class="stroke"') : ''); }).join('');
  function tallyTable(theme, cats, values, tell = []) {
    const row = 52, w = 130 + Math.ceil(Math.max(...values) / 5) * 58 + 62;
    return pic(w, 40 + cats.length * row, label(w / 2, 14, theme.title, 23) + cats.map((c, i) => { const y = 34 + i * row; return `<g class="row">${rect(2, y, w - 4, row, [i % 2 ? PAPER : '#eef6fa', '#b9c6cd'], 'stroke-width="2"')}${label(60, y + row / 2, cap(c), 20, 'class="cat"')}${at(138, y + row / 2, strokes(values[i]))}${tell.includes(c) ? label(w - 28, y + row / 2, values[i], 23, `fill="${AGAIN}"`) : ''}</g>`; }).join('') + line(118, 34, 118, 34 + cats.length * row, '#b9c6cd', 2));
  }
  // One table and four questions about it: the first one carries the others in `then`.
  function tally(rng, level) {
    const theme = oneOf(rng, THEMES), n = level === 1 ? 3 : 4, cats = theme.noun === 'day' ? theme.cats.slice(0, n) : some(rng, theme.cats, n), values = some(rng, range([9, 12, 16][level - 1], i => i + [3, 5, 8][level - 1]), n), of = c => values[cats.indexOf(c)];
    const draw = tell => svg(tallyTable(theme, cats, values, tell), `A tally table: ${theme.title}`), base = { topic: 'mt_c29FaCTNsx', picture: draw([]) }, order = [...cats].sort((a, b) => of(b) - of(a)), a = oneOf(rng, cats), [hi, lo] = some(rng, order, 2).sort((x, y) => of(y) - of(x));
    const say = c => `${cap(c)}: ${of(c)}.`, fives = Math.floor(of(a) / 5), rest = of(a) % 5;
    const [first, ...then] = [
      { ...base, text: theme.one(a), unit: theme.unit, answer: of(a), steps: ['Each full bundle is 5. Count in 5s, then count the ones left over.', `${fives} × 5 = ${fives * 5}. ${fives * 5} + ${rest} = ${of(a)}.`], explain: draw([a]) },
      { ...base, text: theme.most, ...texts(rng, cap(order[0]), order.slice(1).map(cap)), steps: ['Read every row.', `${cap(order[0])} has the most: ${of(order[0])}.`], explain: draw(cats) },
      { ...base, text: theme.more(hi, lo), unit: theme.unit, answer: of(hi) - of(lo), steps: [`${say(hi)} ${say(lo)}`, `Find the difference: ${of(hi)} − ${of(lo)} = ${of(hi) - of(lo)}.`], explain: draw([hi, lo]) },
      { ...base, text: theme.all, unit: theme.unit, answer: sum(values), steps: [cats.map(say).join(' '), `Add them all: ${values.join(' + ')} = ${sum(values)}.`], explain: draw(cats) },
    ];
    return { ...first, then };
  }

  // ---------- Chance ----------
  const HUES = { red: ['#f0705c', '#9e2f1f'], blue: ['#7cc0e8', '#22668f'], green: ['#97cd6b', '#3f7423'], yellow: ['#ffd95e', '#9a6d0d'] };
  const WORDS = ['impossible', 'unlikely', 'likely', 'certain'];
  const chance = (hit, all) => hit === 0 ? 'impossible' : hit === all ? 'certain' : hit * 2 > all ? 'likely' : 'unlikely';
  // Marbles with their first letter, so colour is never the only sign
  const marble = (x, y, c, on) => circle(x, y, 17, HUES[c], 'stroke-width="2.5" class="marble"') + path(`M${x - 10} ${y - 5}Q${x - 7} ${y - 11} ${x - 1} ${y - 12}`, ['none', '#fffb'], 3, 'stroke-linecap="round"') + label(x, y + 1, c[0].toUpperCase(), 17) + (on ? circle(x, y, 20.5, ['none', INK], 'stroke-width="3.5"') : '');
  function jar(list, on = []) {
    const per = 4, rows = Math.max(2, Math.ceil(list.length / per)), h = rows * 38 + 74;
    return pic(196, h, path(`M42 26V38Q14 44 14 66V${h - 26}Q14 ${h - 4} 36 ${h - 4}H160Q182 ${h - 4} 182 ${h - 26}V66Q182 44 154 38V26Z`, ['#e6f4f8', '#6d94a6'], 3.5) + rect(34, 5, 128, 21, WOOD, 'stroke-width="3" rx="6"') + path(`M27 70V${h - 30}`, ['none', '#fff'], 6, 'stroke-linecap="round"')
      + list.map((c, i) => { const row = Math.floor(i / per), left = Math.min(per, list.length - row * per); return marble(98 + (i % per - (left - 1) / 2) * 39, h - 28 - row * 38, c, on.includes(c)); }).join(''));
  }
  function spinner(list) {
    const n = list.length, spot = (deg, r) => [r * Math.sin(deg * Math.PI / 180), -r * Math.cos(deg * Math.PI / 180)];
    return pic(230, 230, at(115, 115, list.map((c, i) => poly([[0, 0], ...arc(106, i * 360 / n, (i + 1) * 360 / n)], HUES[c], 3, 'stroke-linejoin="round" class="sector"') + label(...spot((i + .5) * 360 / n, 76), c[0].toUpperCase(), 23)).join('') + `<g transform="rotate(180)">${poly([[-8, 14], [0, -56], [8, 14]], [INK, PAPER], 2.5, 'stroke-linejoin="round"')}</g>` + circle(0, 0, 9, [PAPER, INK], 'stroke-width="4"')));
  }
  const cards = (nums, on = []) => { const per = Math.ceil(nums.length / 2); return pic(per * 78, 188, nums.map((n, i) => at(i % per * 78 + 5, Math.floor(i / per) * 94 + 4, rect(0, 0, 68, 84, on.includes(n) ? SUN : [PAPER, INK], `stroke-width="${on.includes(n) ? 4 : 3}" rx="10"`) + rect(7, 7, 54, 70, ['none', on.includes(n) ? SUN[1] : '#9bd3ee'], 'stroke-width="2" rx="6"') + label(34, 42, n, 36, 'class="card"'))).join('')); };
  // The four words along a line, with the right one lit
  const words = right => pic(480, 66, line(30, 20, 450, 20, INK, 4) + WORDS.map((w, i) => circle(60 + i * 120, 20, 11, w === right ? SUN : [PAPER, INK], 'stroke-width="3.5"') + label(60 + i * 120, 50, w, 20, w === right ? `fill="${AGAIN}"` : 'fill="#52636f"')).join(''));
  const FOUR = WORDS.map(text => ({ text }));

  function likely(rng, level) {
    const kind = int(rng, 1, 3), [a, b, c] = some(rng, Object.keys(HUES), 3), who = oneOf(rng, NAMES), topic = 'mt_iFFKZd-Vgv';
    const fill = (n, hit, one, others) => shuffle(rng, range(n, i => i < hit ? one : others[(i - hit) % others.length]));
    const why = (hit, all, what, one = what.replace(/^are/, 'is')) => hit === 0 ? `None of the ${all} ${what}. It cannot happen: impossible.` : hit === all ? `All ${all} ${what}. It must happen: certain.` : `${hit} out of ${all} ${hit === 1 ? one : what}. That is ${hit * 2 > all ? 'more than half: likely' : 'less than half: unlikely'}.`;
    const judge = q => ({ topic, choices: FOUR, answer: WORDS.indexOf(q.word), text: q.text, picture: q.picture, steps: q.steps, explain: svg(below([q.shown, words(q.word)], 14), 'The answer, and the four words in order') });
    if (kind === 1) { // a jar and one word
      const n = level === 1 ? int(rng, 6, 8) : int(rng, 9, 12), want = oneOf(rng, WORDS), few = level === 1 ? int(rng, 1, 2) : int(rng, 2, 3);
      if (level === 3) { // some marbles are taken out first
        const start = 10, out = int(rng, 2, 3), hit = { impossible: 0, unlikely: 2, likely: start - out - 2, certain: start - out }[want], [gone, stay] = [want === 'impossible' ? a : b, a], before = want === 'impossible' ? fill(start, out, a, [b, c]) : fill(start, hit, a, want === 'certain' ? [b] : [b, b, b, c]);
        let left = out;
        const after = before.filter(x => !(x === gone && left > 0 && left--)), hits = after.filter(x => x === stay).length, word = chance(hits, after.length);
        return judge({ word, text: `${who} takes out ${out} ${gone} marbles and keeps them. Then ${who} takes one more without looking. How likely is ${stay}?`, picture: svg(jar(before), 'A jar of marbles'), steps: [`There are ${before.length} marbles. Take out ${out} ${gone} ones. Now ${after.length} marbles are left.`, why(hits, after.length, `are ${stay}`)], shown: beside([titled(jar(before), `${before.length} to start with`), titled(jar(after, [stay]), `${after.length} left`)], 40) });
      }
      const either = want === 'certain', hit = { impossible: 0, unlikely: few, likely: n - few, certain: Math.ceil(n / 2) }[want], list = either ? fill(n, hit, a, [b]) : fill(n, hit, a, [b, c]), named = either ? `${a} or ${b}` : a;
      return judge({ word: want, text: `${who} takes one marble without looking. How likely is it to be ${named}?`, picture: svg(jar(list), 'A jar of marbles'), steps: [`Count the marbles: ${n} altogether.`, why(either ? n : hit, n, `are ${named}`)], shown: jar(list, either ? [a, b] : [a]) });
    }
    if (kind === 2 && level === 1 || kind === 3 && level === 2) { // four jars, one for each word
      const n = 6, want = oneOf(rng, WORDS), hits = { impossible: 0, unlikely: 1, likely: 5, certain: 6 }, one = w => jar(fill(n, hits[w], a, level === 1 ? [b] : [b, c])), right = one(want);
      return { topic, text: `${who} takes one marble from a jar without looking. For which jar is ${a} ${want}?`, picture: '', ...pics(rng, right, WORDS.filter(w => w !== want).map(one), 'A jar of marbles'),
        steps: [{ impossible: `Impossible means it cannot happen. Look for a jar with no ${a}.`, unlikely: `Unlikely means it can happen, but not often. Look for a jar with only a few ${a}.`, likely: `Likely means it happens most of the time. Look for a jar with a lot of ${a}, but not all.`, certain: `Certain means it must happen. Look for a jar where every marble is ${a}.` }[want], why(hits[want], n, `are ${a}`)], explain: svg(below([right, words(want)], 14), 'The right jar, and the four words in order') };
    }
    if (kind === 3 && level === 1 || kind === 2 && level === 2) { // which colour on the spinner
      const most = rng() < .5, counts = level === 1 ? [3, 2, 1] : [4, 3, 1], order = [a, b, c], list = shuffle(rng, order.flatMap((x, i) => range(counts[i], () => x))), right = most ? a : c;
      return { topic, text: `${who} spins the arrow. Which colour is ${most ? 'most' : 'least'} likely?`, picture: svg(spinner(list), 'A spinner with coloured parts'), ...texts(rng, cap(right), order.filter(x => x !== right).map(cap)), steps: ['All the parts are the same size. Count them.', `${order.map((x, i) => `${cap(x)}: ${counts[i]}`).join('. ')}.`, `${cap(right)} has the ${most ? 'most' : 'fewest'} parts, so it is ${most ? 'most' : 'least'} likely.`],
        explain: svg(beside([spinner(list), pic(150, 132, order.map((x, i) => marble(24, 24 + i * 44, x, x === right) + label(94, 24 + i * 44, `${counts[i]} part${counts[i] === 1 ? '' : 's'}`, 21)).join(''))], 24), 'The spinner with its parts counted') };
    }
    if (kind === 2) { // the same number of one colour, but more or fewer marbles
      const hit = int(rng, 2, 3), best = rng() < .5, sizes = [hit + 1, hit + 4, hit + 6, hit + 8], right = best ? sizes[0] : sizes[3], one = n => jar(fill(n, hit, a, [b]));
      const shown = one(right), ringed = jar(fill(right, hit, a, [b]), [a]);
      return { topic, text: `${who} wants a ${a} marble and takes one without looking. Which jar gives the ${best ? 'best' : 'worst'} chance?`, picture: '', ...pics(rng, shown, sizes.filter(n => n !== right).map(one), 'A jar of marbles'),
        steps: [`Every jar has ${hit} ${a} marbles. Now count the others.`, `This jar has the ${best ? 'fewest' : 'most'} other marbles: ${right - hit}.`, `So ${a} has the ${best ? 'best' : 'worst'} chance here.`], explain: svg(ringed, 'The right jar') };
    }
    const n = 8, want = oneOf(rng, WORDS), start = int(rng, 1, 6), nums = range(n, i => start + i), more = rng() < .5, k = { impossible: 0, unlikely: int(rng, 1, 2), likely: int(rng, 6, 7), certain: 8 }[want];
    const than = more ? nums[n - 1] - k : nums[0] + k, on = nums.filter(x => more ? x > than : x < than);
    if (than < 0) return likely(rng, level);
    return judge({ word: want, text: `${who} turns these cards over and mixes them up. Then ${who} picks one card. How likely is a number ${more ? 'greater' : 'less'} than ${than}?`, picture: svg(cards(nums), 'Number cards'),
      steps: [on.length ? `Numbers ${more ? 'greater' : 'less'} than ${than}: ${on.join(', ')}.` : `No card is ${more ? 'greater' : 'less'} than ${than}.`, why(on.length, n, 'cards fit', 'cards fits')], shown: cards(nums, on) });
  }

  // ---------- Position ----------
  const PLACED = { ...Object.fromEntries(Object.entries(TOYS).map(([n, body]) => [n, at(-29, -29, body, ' scale(.58)')])), ...Object.fromEntries(['apple', 'star', 'shell', 'fish', 'flower'].map(n => [n, `<g transform="scale(1.35)">${ICONS[n]}</g>`])), cat: path('M-20 -4L-21 -25L-8 -17Q0 -20 8 -17L21 -25L20 -4Q24 22 0 22Q-24 22 -20 -4Z', ['#f2b06a', '#9a5f22'], 3, 'stroke-linejoin="round"') + circle(-8, 0, 2.5, [INK, INK]) + circle(8, 0, 2.5, [INK, INK]) + path('M-3 7H3L0 10ZM0 10Q-5 16 -9 12M0 10Q5 16 9 12', ['#d9708a', INK], 2) };
  // things[row][col] is a name or ''. row, col and way light up a row, a column and a walk through the shelves.
  function shelves(things, { row = -1, col = -1, way = [] } = {}) {
    const S = 80, rows = things.length, cols = things[0].length, X = c => 10 + c * S, Y = r => 10 + r * S;
    return pic(cols * S + 20, rows * S + 20, rect(3, 3, cols * S + 14, rows * S + 14, WOOD, 'stroke-width="4" rx="8"') + things.flatMap((line, r) => line.map((name, c) => at(X(c), Y(r), rect(3, 3, S - 6, S - 6, [r === row && c === col ? '#ffe27a' : r === row || c === col ? '#fdf0c0' : PAPER, WOOD[1]], 'stroke-width="2" rx="5"') + (name ? at(S / 2, S / 2, PLACED[name]) : '')).replace('<g', `<g class="cell" data-thing="${name}"`))).join('')
      + (way.length ? path(`M${way.map(([r, c]) => `${X(c) + S / 2} ${Y(r) + S / 2}`).join('L')}`, ['none', AGAIN], 6, 'stroke-linecap="round" stroke-linejoin="round" opacity=".75"') + way.map(([r, c], i) => i ? badge(X(c) + S - 15, Y(r) + 15, i, 11) : '').join('') : ''));
  }
  const NTH = ['1st', '2nd', '3rd', '4th'];
  function position(rng, level) {
    const topic = 'mt_TdV9YGJEoY', rows = level === 3 ? 4 : 3, cols = level === 1 ? 3 : 4, names = shuffle(rng, Object.keys(PLACED)), spots = shuffle(rng, range(rows * cols)).slice(0, 12);
    const things = range(rows, r => range(cols, c => names[spots.indexOf(r * cols + c)] ?? '')), all = names.slice(0, Math.min(12, rows * cols)), find = n => { const r = things.findIndex(l => l.includes(n)); return [r, things[r].indexOf(n)]; }, get = (r, c) => things[r]?.[c] ?? '';
    const view = more => svg(shelves(things, more), 'Things on shelves'), others = (right, near) => [...near.filter(x => x && x !== right), ...shuffle(rng, all.filter(x => x !== right))];
    const name = oneOf(rng, all), [r, c] = find(name), kind = rng() < .5;
    if (level < 3) {
      const down = level === 1 || rng() < .5, across = level === 1 || rng() < .5;
      const say = (r, c, d = true, a = true) => level === 1 ? `the ${['top', 'middle', 'bottom'][r]} row, ${['on the left', 'in the middle', 'on the right'][c]}` : `the ${NTH[d ? r : rows - 1 - r]} row from the ${d ? 'top' : 'bottom'}, ${NTH[a ? c : cols - 1 - c]} from the ${a ? 'left' : 'right'}`;
      const steps = level === 1 ? [`Find the ${['top', 'middle', 'bottom'][r]} row first.`, `Then look ${['on the left', 'in the middle', 'on the right'][c]}. That is the ${name}.`] : [`Find the row: count from the ${down ? 'top' : 'bottom'}. It is the ${NTH[down ? r : rows - 1 - r]} row.`, `Then count from the ${across ? 'left' : 'right'}. The ${name} is ${NTH[across ? c : cols - 1 - c]}.`];
      if (kind) return { topic, text: `What is in ${say(r, c, down, across)}?`, picture: view(), ...texts(rng, cap(name), others(name, [get(r, cols - 1 - c), get(rows - 1 - r, c), get(c, r)]).map(cap)), steps, explain: view({ row: r, col: c }) };
      const spot = ([y, x]) => cap(say(y, x, down, across)).replace('The ', '').replace(/^\w/, l => l.toUpperCase());
      return { topic, text: `Where is the ${name}?`, picture: view(), ...texts(rng, spot([r, c]), shuffle(rng, [[r, (c + 1) % cols], [(r + 1) % rows, c], [r, (c + 2) % cols], [(r + 2) % rows, c], [(r + 1) % rows, (c + 1) % cols]]).map(spot)), steps, explain: view({ row: r, col: c }) };
    }
    let end, y, x;
    do { end = oneOf(rng, all); [y, x] = find(end); } while (y === r || x === c);
    const go = (dy, dx) => `${Math.abs(dx)} ${dx > 0 ? 'right' : 'left'} and ${Math.abs(dy)} ${dy > 0 ? 'down' : 'up'}`, [dy, dx] = [y - r, x - c], [h, v] = go(dy, dx).split(' and ');
    const way = [...range(Math.abs(dx) + 1, i => [r, c + i * Math.sign(dx)]), ...range(Math.abs(dy), i => [r + (i + 1) * Math.sign(dy), x])], steps = [`Start at the ${name}. Go ${h}.`, `Then go ${v}. You get to the ${end}.`];
    if (kind) return { topic, text: `Start at the ${name}. Go ${h}, then ${v}. What do you find?`, picture: view(), ...texts(rng, cap(end), others(end, [get(r - dy, x), get(y, c - dx), get(r + dx, c + dy)]).filter(n => n !== name).map(cap)), steps, explain: view({ way }) };
    return { topic, text: `How do you get from the ${name} to the ${end}?`, picture: view(), ...texts(rng, cap(go(dy, dx)), shuffle(rng, [[-dy, dx], [dy, -dx], [-dy, -dx], ...(Math.abs(dx) !== Math.abs(dy) ? [[dx, dy]] : [])]).map(d => cap(go(...d)))), steps, explain: view({ way }) };
  }

  // ---------- What a sum means ----------
  // The same question with the number keys, or with choices. wrong: the usual mistakes, the most telling first.
  const asked = (rng, right, wrong, unit = '') => rng() < .5 ? { unit, answer: right } : texts(rng, String(right), wrong.filter(n => n > 0).map(String));
  // A sum on cards. A number is a card, '□' is the empty one, anything else is a sign.
  const sumCards = list => { const p = beside(list.map(t => {
    if (t === '□') return pic(84, 84, rect(3, 3, 78, 78, ['#fdeeb5', AGAIN], `stroke-width="4" rx="12" ${DASH}`) + label(42, 42, '?', 38, 'class="term"'));
    return typeof t === 'number' ? pic(84, 84, rect(3, 3, 78, 78, [PAPER, SKY[1]], 'stroke-width="4" rx="12"') + label(42, 42, t, 38, 'class="term"')) : pic(34, 84, label(17, 42, t, 40, 'class="term"'));
  }), 6); return pic(p.w + 16, p.h + 16, at(8, 8, p.body)); };
  // Bars whose lengths are the numbers. Every row is { name, parts: [[number, colours, words, dashed]] }.
  function bars(rows) {
    const left = rows.some(r => r.name) ? 92 : 4, k = 420 / Math.max(...rows.map(r => sum(r.parts.map(p => p[0]))));
    return pic(left + 424, rows.length * 72, rows.map(({ name, parts }, i) => {
      let x = left;
      return (name ? label(44, i * 72 + 36, name, 21) : '') + parts.map(([n, colours, words = n, dashed]) => { const w = n * k, from = x; x += w; return rect(from, i * 72 + 6, w, 60, colours, `stroke-width="3" rx="7" ${dashed ? DASH : ''}`) + label(from + w / 2, i * 72 + 36, words, Math.min(24, w * 1.6 / String(words).length)); }).join('');
    }).join(''));
  }
  const BARS = 'Bars that show the numbers';

  function missing(rng, level) {
    const q = (topic, list, x, wrong, steps, rows) => ({ topic, text: level === 3 ? 'Both sides of the equals sign are worth the same. What number is missing?' : 'What number is missing?', picture: svg(sumCards(list), 'A sum with one number missing'), ...asked(rng, x, [...wrong, x + 10, x - 10, x + 1, x - 1].filter(n => n !== x)), steps, explain: svg(bars(rows), BARS) });
    if (level === 1) {
      const T = int(rng, 11, 19), a = int(rng, 3, T - 3), x = T - a;
      return q('mt_ezc2m_0dzN', rng() < .7 ? [a, '+', '□', '=', T] : ['□', '+', a, '=', T], x, [T + a, T], [`The two parts make ${T}. One part is ${a}.`, `Take that part away: ${T} − ${a} = ${x}.`, `Check: ${a} + ${x} = ${T}.`], [{ parts: [[T, SKY]] }, { parts: [[a, LEAF], [x, SUN]] }]);
    }
    if (level === 2) {
      const T = int(rng, 30, 99), b = int(rng, Math.ceil(T * .2), Math.floor(T * .8)), c = T - b;
      if (rng() < .5) return q('mt_ehGS_uVSJv', ['□', '−', b, '=', c], T, [Math.abs(c - b), T - 10], [`Some number is there first. ${b} goes away and ${c} is left.`, `Put the ${b} back: ${c} + ${b} = ${T}.`, `Check: ${T} − ${b} = ${c}.`], [{ parts: [[T, SUN]] }, { parts: [[b, LEAF], [c, SKY]] }]);
      return q('mt_3JgrHY221M', [T, '−', '□', '=', c], b, [T + c], [`${T} is there first and ${c} is left.`, `Find what went away: ${T} − ${c} = ${b}.`, `Check: ${T} − ${b} = ${c}.`], [{ parts: [[T, SKY]] }, { parts: [[c, LEAF], [b, SUN]] }]);
    }
    const T = int(rng, 40, 99), part = () => int(rng, Math.ceil(T * .2), Math.floor(T * .8));
    if (rng() < .65) {
      const a = part();
      let c;
      do c = part(); while (c === a || c === T - a);
      const x = T - c, b = T - a;
      return q('mt_oIzycTBeE4', rng() < .5 ? [a, '+', b, '=', c, '+', '□'] : [a, '+', b, '=', '□', '+', c], x, [T, T + c, b], [`Add the side you know: ${a} + ${b} = ${T}.`, `The other side is worth ${T} too. One part is ${c}.`, `Take that part away: ${T} − ${c} = ${x}.`], [{ parts: [[a, SKY], [b, LEAF]] }, { parts: [[c, CORAL], [x, SUN]] }]);
    }
    const a = int(rng, Math.ceil(T * .2), Math.floor(T * .4)), c = int(rng, Math.ceil(T * .2), Math.floor(T * .4)), x = T - a - c;
    return q('mt_XuHmIn2xje', [a, '+', '□', '+', c, '=', T], x, [T - a, T - c, T + a + c], [`Add the parts you know: ${a} + ${c} = ${a + c}.`, `Take them away from ${T}: ${T} − ${a + c} = ${x}.`], [{ parts: [[T, SKY]] }, { parts: [[a, LEAF], [c, CORAL], [x, SUN]] }]);
  }

  const PLATE = 'Plates with the same number of things on each';
  // Equal groups. tell writes the number under each one.
  function plates(groups, each, draw, tell) {
    const per = Math.min(3, each), S = 42, w = Math.max(100, per * S + 34), h = Math.max(82, Math.ceil(each / per) * S + 30), row = groups > 8 ? 4 : groups > 4 ? Math.ceil(groups / 2) : groups;
    const one = () => { const rows = Math.ceil(each / per), p = pic(w, h, `<g class="group">${rect(3, 3, w - 6, h - 6, [PAPER, '#8fa3ae'], 'stroke-width="3" rx="34"')}${range(each, i => { const r = Math.floor(i / per), n = Math.min(per, each - r * per); return at(w / 2 + (i % per - (n - 1) / 2) * S, h / 2 + (r - (rows - 1) / 2) * S, `<g class="thing">${draw}</g>`); }).join('')}</g>`); return tell ? titled(p, String(each)) : p; };
    return below(range(Math.ceil(groups / row), r => beside(range(Math.min(row, groups - r * row), one), 12)), 10);
  }
  const DOT = circle(0, 0, 13, CORAL, 'stroke-width="2.5"');
  // Bags with a tag on each: [name, tag]
  const bags = list => beside(list.map(([name, tag]) => { const w = Math.max(116, name.length * 11); return pic(w, 156, at(w / 2, 0, path('M-22 34Q-54 62 -50 100Q-46 126 0 126Q46 126 50 100Q54 62 22 34Z', WOOD, 3.5, 'stroke-linejoin="round"') + path('M-26 12Q-12 20 0 12Q12 20 26 12L20 32H-20Z', WOOD, 3.5, 'stroke-linejoin="round"') + line(-22, 33, 22, 33, CORAL[1], 6, 'stroke-linecap="round"') + rect(-32, 58, 64, 44, [PAPER, INK], 'stroke-width="2.5" rx="6"') + label(0, 80, tag, 27, 'class="tag"') + label(0, 143, name, 19))); }), 26);
  const again = (n, times) => range(times, () => n).join(' + ');

  function chooseSum(rng, level) {
    const [A, B] = some(rng, NAMES, 2);
    if (level === 1 && rng() < .6) {
      const g = int(rng, 3, 5), icon = oneOf(rng, Object.keys(THINGS)), things = THINGS[icon];
      let n;
      do n = int(rng, 2, 5); while (n === g);
      const right = again(n, g);
      return { topic: 'mt_PZ909yPrEC', text: `Every plate has the same number of ${things}. Which sum finds how many ${things} there are altogether?`, picture: svg(plates(g, n, ICONS[icon]), PLATE), ...texts(rng, right, [`${g} + ${n}`, again(g, g), again(n, g - 1), again(n, g + 1)]),
        steps: [`There are ${g} plates with ${n} on each one.`, `Add ${n} once for each plate: ${right} = ${g * n}.`], explain: svg(plates(g, n, ICONS[icon], true), PLATE) };
    }
    if (level === 1) {
      const a = int(rng, 6, 12), b = int(rng, 3, a - 2), [x, y] = some(rng, Object.keys(THINGS), 2), [xs, ys] = [THINGS[x], THINGS[y]], flip = rng() < .5, S = 42;
      const lined = pic(a * S + 10, 100, rect(b * S + 5, 4, (a - b) * S, 92, ['#fdeeb5', AGAIN], `stroke-width="3" rx="10" ${DASH}`) + range(a, i => at(26 + i * S, 26, ICONS[x])).join('') + range(b, i => at(26 + i * S, 74, ICONS[y])).join('') + label((a + b) * S / 2 + 5, 74, a - b, 26, `fill="${AGAIN}"`));
      const heaps = [`<g class="many" data-name="${xs}">`, `<g class="many" data-name="${ys}">`].map((g, i) => { const p = heap(i ? b : a, i ? y : x); return pic(p.w, p.h, `${g}${p.body}</g>`); });
      return { topic: 'mt_VAWV_l7J0D', text: `Which one finds how many more ${xs} than ${ys} there are?`, picture: svg(beside(flip ? heaps.reverse() : heaps, 20), `Some ${xs} and some ${ys}`), ...texts(rng, `${a} − ${b}`, [`${a} + ${b}`, `${b} − ${a}`, `${a} + ${a}`]),
        steps: [`Count them: ${a} ${xs} and ${b} ${ys}.`, `“How many more” asks for the difference: ${a} − ${b} = ${a - b}.`], explain: svg(lined, `The ${xs} and the ${ys} side by side`) };
    }
    if (level === 2) {
      const T = int(rng, 24, 90), d = int(rng, Math.ceil(T * .25), Math.floor(T * .45)), s = T - d, t = oneOf(rng, ['shells', 'stickers', 'marbles', 'cards', 'pencils', 'stamps']), roll = rng();
      const two = extra => [{ name: A, parts: extra === A ? [[s, SKY], [d, SUN, `${d} more`]] : [[s, SKY]] }, { name: B, parts: extra === B ? [[s, SKY], [d, SUN, `${d} more`]] : [[s, SKY]] }];
      const q = (text, shown, right, steps, rows) => ({ topic: 'mt_yTWxkzzoOZ', text, picture: svg(bags(shown), 'Bags with numbers on them'), ...texts(rng, right, right === `${s} + ${d}` ? [`${s} − ${d}`, `${d} − ${s}`, `${s} × ${d}`] : right === `${T} − ${d}` ? [`${T} + ${d}`, `${d} − ${T}`, `${T} × ${d}`] : [`${T} + ${s}`, `${s} − ${T}`, `${T} × ${s}`]), steps, explain: svg(bars(rows), BARS) });
      if (roll < .4) return q(`${A} has ${T} ${t}. That is ${d} more than ${B} has. Which one finds how many ${t} ${B} has?`, [[A, T], [B, '?']], `${T} − ${d}`, [`Who has more? ${A} does. So ${B} has fewer than ${T}.`, `Take away the ${d} extra: ${T} − ${d} = ${s}.`], two(A));
      if (roll < .6) return q(`${A} has ${s} ${t}. That is ${d} fewer than ${B} has. Which one finds how many ${t} ${B} has?`, [[A, s], [B, '?']], `${s} + ${d}`, [`Who has fewer? ${A} does. So ${B} has more than ${s}.`, `Add the ${d} extra: ${s} + ${d} = ${T}.`], two(B));
      if (roll < .75) return q(`${A} gives away ${d} ${t}. Now ${A} has ${s} left. Which one finds how many ${t} ${A} had at the start?`, [['At the start', '?'], ['Now', s]], `${s} + ${d}`, ['At the start there were more, so put them back together.', `Left and given away: ${s} + ${d} = ${T}.`], [{ parts: [[T, LEAF]] }, { parts: [[s, SKY, `${s} left`], [d, SUN, `${d} gone`]] }]);
      if (roll < .88) return q(`${A} has ${T} ${t}. There are ${d} blue ones and the rest are red. Which one finds how many are red?`, [['All', T], ['Blue', d], ['Red', '?']], `${T} − ${d}`, [`Blue and red together make ${T}.`, `Take away the blue ones: ${T} − ${d} = ${s}.`], [{ parts: [[T, LEAF]] }, { parts: [[d, SKY, `${d} blue`], [s, CORAL, `${s} red`]] }]);
      return q(`${A} has ${s} ${t} and wants ${T} altogether. Which one finds how many more ${t} ${A} needs?`, [['Now', s], ['Wanted', T]], `${T} − ${s}`, [`${A} already has ${s} of the ${T}.`, `Find the rest: ${T} − ${s} = ${d}.`], [{ parts: [[T, LEAF]] }, { parts: [[s, SKY], [d, SUN, `${d} more`]] }]);
    }
    if (rng() < .5) {
      const [a, b] = oneOf(rng, [[6, 2], [6, 3], [8, 2], [8, 4], [9, 3], [10, 2], [10, 5], [12, 2], [12, 3], [12, 4]]), times = rng() < .6, answer = times ? a * b : a / b;
      const right = { '×': [`${a} boats with ${b} people in each`, `${a} tents with ${b} beds in each`, `${a} vases with ${b} flowers in each`], '÷': [`${a} pens shared by ${b} friends`, `${a} grapes shared by ${b} birds`, `${a} cards shared by ${b} players`] };
      const other = [[`${a} frogs, then ${b} more come`, `${a} red cars and ${b} blue cars`], [`${a} pears and ${b} are eaten`, `${a} birds, then ${b} fly away`]], sign = times ? '×' : '÷', story = oneOf(rng, right[sign]);
      return { topic: times ? 'mt_gtTl3R5buH' : 'mt_iNdrM2-oJf', text: `Which story matches ${a} ${sign} ${b}?`, picture: svg(sumCards([a, sign, b]), 'A sum on cards'), ...texts(rng, story, [oneOf(rng, right[times ? '÷' : '×']), ...other.map(o => oneOf(rng, o))]),
        steps: [times ? `${a} × ${b} means ${a} groups with ${b} in each group.` : `${a} ÷ ${b} means ${a} shared into ${b} equal groups.`, `That is ${story}: ${a} ${sign} ${b} = ${answer}.`], explain: svg(times ? plates(a, b, DOT) : plates(b, a / b, DOT, true), 'Equal groups') };
    }
    const g = int(rng, 3, 6), t = oneOf(rng, ['shells', 'marbles', 'cards', 'grapes']), more = rng() < .5;
    let n, k;
    do { n = oneOf(rng, [2, 3, 4, 5, 10]); k = int(rng, 2, 5); } while (n === k || n === g || k === g);
    const [yes, no] = more ? ['+', '−'] : ['−', '+'], end = g * n + (more ? k : -k), right = `${g} × ${n} ${yes} ${k}`;
    return { topic: 'mt_Zdv-b-iW5K', text: `${A} has ${g} bags with ${n} ${t} in each. ${more ? `${A} finds ${k} more ${t}` : `${A} gives ${k} ${t} away`}. Which one finds how many ${t} ${A} has now?`, picture: svg(plates(g, 1, label(0, 0, n, 34, 'class="tag"')), `${g} bags with a number on each`), ...texts(rng, right, [`${g} + ${n} ${yes} ${k}`, `${g} × ${n} ${no} ${k}`, `${g} × ${k} ${yes} ${n}`].filter(w => !/2 × 2/.test(w))),
      steps: [`First find how many are in the bags: ${g} × ${n} = ${g * n}.`, `Then ${more ? 'add the ones that were found' : 'take away the ones that were given away'}: ${g * n} ${yes} ${k} = ${end}.`, `So the whole sum is ${right}.`],
      explain: svg(bars(more ? [{ parts: [...range(g, () => [n, SKY]), [k, SUN, `+${k}`]] }] : [{ parts: range(g, () => [n, SKY]) }, { parts: [[end, LEAF], [k, SUN, `−${k}`, true]] }]), BARS) };
  }

  // ---------- Before, after, between ----------
  // A number line. ticks: how many equal jumps. named: the ticks with a number. arrow: a value to point at. hop: jumps to draw, [from, to, words]. band: a coloured stretch.
  function numberLine(from, to, ticks, named, { arrow = null, hops: jumps = [], band = null, extra = [] } = {}) {
    const W = 480, top = jumps.length ? 62 : 14, y = top + (arrow === null ? 20 : 62), X = v => 40 + (v - from) / (to - from) * W, close = v => named.some(n => Math.abs(X(n) - X(v)) < 62); // too close: one line lower
    return pic(W + 80, y + (extra.some(close) ? 82 : 58), (band ? rect(X(band[0]), y - 13, X(band[1]) - X(band[0]), 26, ['#fdeeb5', 'none'], '') : '') + path(`M12 ${y}H${W + 68}m-9 -7l9 7l-9 7M21 ${y - 7}l-9 7l9 7`, ['none', INK], 3.5)
      + range(ticks + 1, i => { const v = from + (to - from) * i / ticks, on = named.includes(v); return line(X(v), y - (on ? 15 : 10), X(v), y + (on ? 15 : 10), INK, on ? 4 : 3) + (on ? label(X(v), y + 36, v, 24, 'class="tick"') : ''); }).join('')
      + extra.map(v => circle(X(v), y, 9, SUN, 'stroke-width="3.5"') + label(X(v), y + (close(v) ? 64 : 36), v, 26, `fill="${AGAIN}" class="found"`)).join('')
      + jumps.map(([a, b, words]) => path(`M${r1(X(a) + 3)} ${y - 18}Q${r1((X(a) + X(b)) / 2)} ${y - 62} ${r1(X(b) - 3)} ${y - 18}`, ['none', AGAIN], 3) + label((X(a) + X(b)) / 2, y - 56, words, 18, `fill="${AGAIN}"`)).join('')
      + (arrow === null ? '' : `<g class="arrow" transform="translate(${r1(X(arrow))} ${y - 20})">${path('M0 0L-13 -18H-5V-42H5V-18H13Z', CORAL, 3, 'stroke-linejoin="round"')}</g>`));
  }
  const LINE = 'A number line';
  const TREE = rect(-7, 14, 14, 34, WOOD, 'stroke-width="3"') + circle(-16, 4, 17, LEAF, 'stroke-width="3"') + circle(16, 4, 17, LEAF, 'stroke-width="3"') + circle(0, -16, 21, LEAF, 'stroke-width="3"') + rect(-14, -4, 28, 18, [LEAF[0], 'none']);
  const BEADS = path('M-22 -26V-20Q-34 -16 -34 -4V34Q-34 44 -24 44H24Q34 44 34 34V-4Q34 -16 22 -20V-26Z', ['#e6f4f8', '#6d94a6'], 3) + rect(-26, -38, 52, 12, WOOD, 'stroke-width="3" rx="4"') + [[-20, 32], [0, 32], [20, 32], [-10, 15], [10, 15], [0, -2]].map(([x, y], i) => circle(x, y, 8, BRIGHT[i], 'stroke-width="2"')).join('');
  // The same thing over and over, each with its own number, so only the number says which is bigger
  const tagged = (thing, nums, lit) => beside(nums.map(n => pic(108, 158, at(54, 54, thing) + rect(5, 112, 98, 42, n === lit ? SUN : [PAPER, INK], `stroke-width="${n === lit ? 4 : 2.5}" rx="9"`) + label(54, 133, n, 27, 'class="tag"'))), 12);

  function order(rng, level) {
    const kind = int(rng, 1, 4), topic = level === 1 ? 'mt_U0waNfD8PB' : 'mt_AQcVRBddko', A = oneOf(rng, NAMES);
    if (kind === 1 && level < 3) { // the next number, or the one before, over a ten or a hundred
      const step = level === 1 ? 10 : 100, base = step * int(rng, level === 1 ? 3 : 2, level === 1 ? 10 : 9), up = rng() < .5, over = int(rng, 0, 1), end = up ? base + over : base - 1 - over, nums = range(5, i => up ? end - 4 + i : end + 4 - i), gap = nums[3];
      return { topic: level === 1 ? 'mt_M5PPDJStGm' : 'mt_M2v1A9OEuM', text: `The numbers go ${up ? 'up' : 'down'} by one each time. What number goes on the last carriage?`, picture: svg(trail(nums, 4, 'train'), 'Train carriages with numbers'), ...asked(rng, end, up ? [end + step, end + 10, end - 2, end + 1] : [end - step, end - 9, end + 2, end - 1]),
        steps: [`The carriage before it is ${gap}.`, `${up ? 'One more' : 'One less'}: ${gap} ${up ? '+' : '−'} 1 = ${end}.`], explain: svg(trail(nums, 4, 'train', up ? '+1' : '−1'), 'The train with every step drawn') };
    }
    if (kind === 2 && level < 3 || kind === 1) { // reading a number line, or halfway
      if (level === 3 && rng() < .5) {
        const h = oneOf(rng, [15, 20, 25, 30, 40, 45, 50, 60, 100, 150]), lo = int(rng, 1, Math.floor((1000 - 2 * h) / 10)) * 10, x = lo + h, hi = x + h;
        return { topic: 'mt_F_zEAJ8VIo', text: 'The arrow is exactly halfway. What number does it point to?', picture: svg(numberLine(lo, hi, 1, [lo, hi], { arrow: x }), LINE), ...asked(rng, x, [h, x + 10, hi - 10, lo + 10].filter(n => n !== x)),
          steps: [`Find how far it is from end to end: ${hi} − ${lo} = ${2 * h}.`, `Half of ${2 * h} is ${h}.`, `Go halfway: ${lo} + ${h} = ${x}.`], explain: svg(numberLine(lo, hi, 2, [lo, hi], { hops: [[lo, x, `+${h}`], [x, hi, `+${h}`]], extra: [x] }), LINE) };
      }
      const step = oneOf(rng, [[2, 5, 10], [5, 10, 20], [25, 50]][level - 1]), m = step === 25 || step === 20 || level === 1 ? (step === 20 ? 5 : 4) : oneOf(rng, [4, 5]), big = step * m, from = big * int(rng, level === 1 ? 0 : 1, level === 1 ? Math.floor((100 - 2 * big) / big) : Math.min(12, Math.floor((level === 2 ? 500 : 1000 - 2 * big) / big))), low = from + big * int(rng, 0, 1), j = int(rng, 2, m - 1), x = low + step * j;
      return { topic: level === 1 ? 'mt_19j_5AuuQI' : 'mt_F_zEAJ8VIo', text: 'What number does the arrow point to?', picture: svg(numberLine(from, from + 2 * big, 2 * m, [from, from + big, from + 2 * big], { arrow: x }), LINE), ...asked(rng, x, [low + j, x + step, x - step, low + j * 10].filter(n => n !== x)),
        steps: [`From ${low} to ${low + big} there are ${m} equal jumps. Together they make ${big}.`, `So each jump is ${step}: ${m} × ${step} = ${big}.`, `Count on from ${low}: ${range(j, i => low + step * (i + 1)).join(', ')}.`], explain: svg(numberLine(from, from + 2 * big, 2 * m, [from, from + big, from + 2 * big].filter(v => v !== x), { hops: range(j, i => [low + step * i, low + step * (i + 1), `+${step}`]), extra: [x] }), LINE) };
    }
    if (kind === 3 && level < 3) { // more than this, but less than that
      const lo = level === 1 ? int(rng, 12, 80) : int(rng, 11, 93) * 10 + int(rng, 1, 9), wide = level === 1 ? int(rng, 6, 15) : int(rng, 20, 50), hi = lo + wide, x = int(rng, Math.ceil(lo + wide * .25), Math.floor(hi - wide * .25));
      return { topic, text: `${A}’s book has more than ${lo} pages, but fewer than ${hi}. How many pages could it have?`, picture: svg(numberLine(lo, hi, 1, [lo, hi], { band: [lo, hi] }), LINE), ...texts(rng, String(x), [rng() < .5 ? lo : hi, hi + int(rng, 1, level === 1 ? 6 : 40), lo - int(rng, 1, level === 1 ? 6 : 40)].map(String)),
        steps: [`It has to be more than ${lo}. It cannot be ${lo}.`, `It has to be fewer than ${hi} as well. It cannot be ${hi}.`, `Only ${x} is between them.`], explain: svg(numberLine(lo, hi, 1, [lo, hi], { band: [lo, hi], extra: [x] }), LINE) };
    }
    if (kind === 4 && level < 3 && rng() < .6) { // a piece of a number chart
      const cols = 4, rows = 3, first = (level === 1 ? int(rng, 0, 7) : int(rng, 9, 70)) * 10 + int(rng, 1, 7), at2 = (r, c) => first + r * 10 + c, r = int(rng, 0, 2), c = int(rng, 0, 3), down = r === 0 ? 1 : r === 2 ? -1 : oneOf(rng, [1, -1]), side = level === 1 ? 0 : c === 0 ? 1 : c === 3 ? -1 : oneOf(rng, [1, -1]), clue = at2(r, c), x = at2(r + down, c + side), S = 74;
      const chart = tell => pic(cols * S + 8, rows * S + 8, range(rows, y => range(cols, i => { const n = at2(y, i), shown = n === clue || n === x; return rect(4 + i * S, 4 + y * S, S, S, [n === x ? '#fdeeb5' : n === clue ? '#d3edf5' : PAPER, '#8fa3ae'], 'stroke-width="2.5"') + (shown ? label(4 + (i + .5) * S, 4 + (y + .5) * S, n === x && !tell ? '?' : n, 28, 'class="square"') : tell ? label(4 + (i + .5) * S, 4 + (y + .5) * S, n, 22, 'fill="#8795a0"') : ''); }).join('')).join(''));
      return { topic: 'mt_9L3NQqgqRd', text: 'This piece of a number chart has lost most of its numbers. The whole chart has 10 numbers in each row. What number is missing?', picture: svg(chart(), 'A piece of a number chart'), ...asked(rng, x, [clue + down, clue - down * 10 + side, clue + down * 10 - side, x + 1, x - 1].filter(n => n !== x)),
        steps: [`One square ${down > 0 ? 'down is 10 more' : 'up is 10 less'}: ${clue} ${down > 0 ? '+' : '−'} 10 = ${clue + down * 10}.`, side ? `One square ${side > 0 ? 'right is 1 more' : 'left is 1 less'}: ${clue + down * 10} ${side > 0 ? '+' : '−'} 1 = ${x}.` : 'The square is straight above or below, so the ones stay the same.'], explain: svg(chart(true), 'The number chart with its numbers back') };
    }
    if (level === 3 && kind === 2) { // years: the smaller number is the older tree
      const years = some(rng, [1908, 1980, 1989, 1990, 1998, 1999, 2001, 2009, 2010, 2012, 2019, 2021], 4), old = [...years].sort((a, b) => a - b), [i, word] = oneOf(rng, [[0, 'the oldest'], [1, 'the second oldest'], [3, 'the youngest'], [2, 'the second youngest']]), x = old[i];
      return { topic: 'mt_MHaiUd2FLA', text: `Each tree shows the year it was planted. Which tree is ${word}?`, picture: svg(tagged(TREE, years), 'Trees with the years they were planted'), ...texts(rng, String(x), shuffle(rng, years.filter(y => y !== x)).map(String)), steps: ['A smaller year is longer ago, so that tree is older.', `From oldest to youngest: ${old.join(', ')}.`, `So ${x} is ${word}.`], explain: svg(tagged(TREE, old, x), 'The trees from oldest to youngest') };
    }
    // biggest, smallest or second: the same digits in other places
    const digits = some(rng, range(8, i => i + 2), 3), [a, b, c] = digits;
    const nums = shuffle(rng, level === 1 ? [a * 10 + b, b * 10 + a, c * 10 + int(rng, 0, 9), (rng() < .5 ? a : b) * 10 + c] : some(rng, [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]], 4).map(([x, y, z]) => x * 100 + y * 10 + z)), up = [...nums].sort((x, y) => x - y);
    if (new Set(nums).size < 4) return order(rng, level);
    const kite = level === 1 && rng() < .5, second = level === 3, most = rng() < .5, x = up[most ? (second ? 2 : 3) : second ? 1 : 0], word = `the ${second ? 'second ' : ''}${kite ? (most ? 'highest' : 'lowest') : most ? 'most beads' : 'fewest beads'}`, place = level === 1 ? 'tens' : 'hundreds';
    return { topic, text: kite ? `The tags say how many metres up each kite is. Which kite is ${word}?` : `The tags say how many beads are in each jar. Which jar has ${word}?`, picture: svg(tagged(kite ? at(-54, -50, TOYS.kite, ' scale(1.05)') : BEADS, nums), kite ? 'Kites with numbers' : 'Jars with numbers'), ...texts(rng, String(x), nums.filter(n => n !== x).map(String)),
      steps: [`Look at the ${place} first. If they are the same, look at the ${level === 1 ? 'ones' : 'tens'}.`, `From smallest to biggest: ${up.join(', ')}.`, kite ? `So the kite at ${x} metres is ${word}.` : `So the jar with ${x} has ${word}.`], explain: svg(tagged(kite ? at(-54, -50, TOYS.kite, ' scale(1.05)') : BEADS, up, x), 'The numbers from smallest to biggest') };
  }

  // ---------- Grid maps ----------
  const MAPPED = [...Object.keys(TOYS), 'apple', 'star', 'shell', 'fish', 'flower', 'cat'];
  // things: [{ name, c, r }] with r counted from the top. blank hides most names of rows and columns.
  function gridMap(size, things, { blank = false, cell = null, cross = null, way = [], bright = null, compass = false } = {}) {
    const S = 64, L = 40, X = c => L + c * S, Y = r => 6 + r * S, w = L + size * S + 6, h = size * S + 46, no = r => size - r, mid = ([c, r]) => [X(c) + S / 2, Y(r) + S / 2];
    const seg = (a, b, colour, width) => line(...mid(a), ...mid(b), colour, width, 'stroke-linecap="round"');
    const body = range(size, r => range(size, c => rect(X(c), Y(r), S, S, [cell && cell[0] === c && cell[1] === r ? '#ffe27a' : cross && (cross[0] === c || cross[1] === r) ? '#fdf0c0' : '#eef6e4', '#9db38a'], 'stroke-width="2"')).join('')).join('')
      + range(size, i => (blank && i ? '' : label(X(i) + S / 2, h - 18, 'ABCDEF'[i], 25, 'class="col"')) + (blank && no(i) > 1 ? '' : label(20, Y(i) + S / 2, no(i), 25, 'class="side"'))).join('')
      + things.map(t => at(X(t.c) + S / 2, Y(t.r) + S / 2, PLACED[t.name], ' scale(.85)').replace('<g', `<g class="thing" data-name="${t.name}"`)).join('')
      + (way.length ? way.slice(1).map((p, i) => seg(way[i], p, AGAIN, bright && bright[i] ? 9 : 5).replace('/>', `class="step"${bright && !bright[i] ? ' opacity=".35"' : ''}/>`)).join('') + circle(...mid(way[0]), 10, [PAPER, AGAIN], 'stroke-width="5" class="start"') : '');
    const map = pic(w, h, body);
    if (way.length) { const [a, b] = [mid(way.at(-2)), mid(way.at(-1))], turn = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; map.body += `<g transform="translate(${b[0]} ${b[1]}) rotate(${turn})">${path('M-6 -13L14 0L-6 13Z', [AGAIN, AGAIN], 2, 'stroke-linejoin="round"')}</g>`; }
    if (bright) { let n = 0; map.body += way.slice(1).map((p, i) => { if (!bright[i]) return ''; const [a, b] = [mid(way[i]), mid(p)]; return badge((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ++n, 12); }).join(''); }
    if (!compass) return map;
    return beside([map, pic(96, 110, poly([[48, 24], [56, 55], [48, 86], [40, 55]], CORAL, 2.5) + poly([[17, 55], [48, 47], [79, 55], [48, 63]], SKY, 2.5) + label(48, 11, 'N', 21) + label(48, 99, 'S', 21) + label(88, 55, 'E', 21) + label(8, 55, 'W', 21))], 12);
  }
  // The numbers go up from the bottom, next to the letters. NAPLAN maps with the letters along the bottom do the same: Year 3 2008 (question 5) and 2016 (22), Year 5 2010 (10) and 2016 (10),
  // on acara.edu.au under "NAPLAN 2008–2011 test papers" and "2012–2016". Only maps with the letters along the top begin with 1 at the top (Year 7 2010, question 1).
  const MAP = 'A map with squares';
  const WAYS = [['right', 'east', 1, 0], ['left', 'west', -1, 0], ['up', 'north', 0, -1], ['down', 'south', 0, 1]];

  function map(rng, level) {
    rng(); // was the direction of the numbers. The draw stays, so the monthly test keeps its other questions
    const size = level + 3, kind = int(rng, 1, 3), spots = shuffle(rng, range(size * size)), names = shuffle(rng, MAPPED), things = names.map((name, i) => ({ name, c: spots[i] % size, r: Math.floor(spots[i] / size) })), get = (c, r) => things.find(t => t.c === c && t.r === r)?.name;
    const sq = ([c, r]) => c < 0 || r < 0 || c >= size || r >= size ? '' : `${'ABCDEF'[c]}${size - r}`, swap = ([c, r]) => [size - 1 - r, size - 1 - c], wrongEnd = ([c, r]) => [c, size - 1 - r];
    const inside = (c, r) => c >= 0 && r >= 0 && c < size && r < size, squares = (right, near) => texts(rng, sq(right), [...near, swap(right), wrongEnd(right), ...shuffle(rng, [[1, 0], [-1, 0], [0, 1], [0, -1]]).map(([x, y]) => [right[0] + x, right[1] + y])].map(sq).filter(Boolean)), rest = (right, near) => texts(rng, cap(right), [...near.filter(n => n && n !== right), ...shuffle(rng, names.filter(n => n !== right))].map(cap));
    const t = oneOf(rng, things), here = [t.c, t.r], topic = 'mt_61Pa4Eksva', draw = more => svg(gridMap(size, things, more), MAP), find = [`Find ${sq(here)[0]} along the bottom. Then find ${sq(here)[1]} on the side.`];
    if (level === 1) {
      if (kind === 1) return { topic, text: `What is in square ${sq(here)}?`, picture: draw(), ...rest(t.name, [get(...swap(here)), get(...wrongEnd(here))]), steps: [...find, `They meet at the ${t.name}.`], explain: draw({ cross: here, cell: here }) };
      if (kind === 2) return { topic, text: `Which square is the ${t.name} in?`, picture: draw(), ...squares(here, []), steps: [`Go down from the ${t.name} to the letter: ${sq(here)[0]}.`, `Go left from the ${t.name} to the number: ${sq(here)[1]}.`, `The letter comes first: ${sq(here)}.`], explain: draw({ cross: here, cell: here }) };
      const [say, , x, y] = oneOf(rng, WAYS.filter(([, , x, y]) => inside(t.c - x, t.r - y))), from = [t.c - x, t.r - y], words = { right: 'to the right of', left: 'to the left of', up: 'above', down: 'below' }[say];
      return { topic, text: `What is one square ${words} ${sq(from)}?`, picture: draw(), ...rest(t.name, [get(...from), get(from[0] - x, from[1] - y), get(...swap(here))]), steps: [`First find ${sq(from)}: ${sq(from)[0]} along the bottom and ${sq(from)[1]} on the side.`, `One square ${words} it is the ${t.name}.`], explain: draw({ cell: here, way: [from, here] }) };
    }
    const walk = (from, moves) => { const way = [from]; for (const [n, [, , x, y]] of moves) for (let i = 0; i < n; i++) way.push([way.at(-1)[0] + x, way.at(-1)[1] + y]); return way; };
    if (level === 2 && kind === 3) { // the closest along the squares
      const far = o => Math.abs(o.c - t.c) + Math.abs(o.r - t.r), four = some(rng, things.filter(o => o !== t), 4).sort((a, b) => far(a) - far(b)), near = four[0];
      if (far(near) === far(four[1]) || far(near) < 2) return map(rng, level);
      const shown = [t, ...four], way = walk(here, [[Math.abs(near.c - t.c), WAYS[near.c > t.c ? 0 : 1]], [Math.abs(near.r - t.r), WAYS[near.r > t.r ? 3 : 2]]]), show = more => svg(gridMap(size, shown, more), MAP);
      return { topic: 'mt_w4cUnN_SsQ', text: `You can go across, up or down, but never corner to corner. What is the closest to the ${t.name}?`, picture: show(), ...texts(rng, cap(near.name), four.slice(1).map(o => cap(o.name))), steps: ['Count the squares you move to get to each one.', `${shuffle(rng, four).map(o => `${cap(o.name)}: ${far(o)}`).join('. ')}.`, `The ${near.name} is the closest.`], explain: show({ way, bright: way.slice(1).map(() => true) }) };
    }
    if (level === 2 || kind === 1) { // follow two moves
      const across = oneOf(rng, WAYS.slice(0, 2)), along = oneOf(rng, WAYS.slice(2)), [n, m] = [int(rng, 1, level + 1), int(rng, 1, level + 1)], moves = shuffle(rng, [[n, across], [m, along]]), way = walk(here, moves), end = way.at(-1);
      if (!inside(...end) || n === m && level === 2 && rng() < .5) return map(rng, level);
      const w = level === 3 ? 1 : 0, go = moves.map(([k, d]) => `${many(k, 'square')} ${d[w]}`), there = get(...end), miss = [[2 * t.c - end[0], end[1]], [end[0], 2 * t.r - end[1]], [end[0] - Math.sign(end[0] - t.c), end[1]]], what = there && rng() < .5;
      const base = { topic: w ? 'mt_HX8VtJRt0Y' : topic, picture: draw({ compass: !!w }), steps: [`Find ${sq(here)}. Do not count it. Go ${go[0]}.`, `Then go ${go[1]}. You are in ${sq(end)}${what ? `. The ${there} is there` : ''}.`], explain: draw({ way, cell: end, compass: !!w }) };
      const text = `Start in square ${sq(here)}. Go ${go[0]}, then ${go[1]}.`;
      return what ? { ...base, text: `${text} What do you find?`, ...rest(there, miss.map(p => get(...p))) } : { ...base, text: `${text} Which square are you in?`, ...squares(end, miss) };
    }
    if (kind === 2) return { topic, text: `Some letters and numbers have rubbed off this map. Which square is the ${t.name} in?`, picture: draw({ blank: true }), ...squares(here, []), steps: [`Say the letters along the bottom until you are under the ${t.name}: ${sq(here)[0]}.`, `Count the rows from 1 at the bottom: ${sq(here)[1]}.`, `So it is in ${sq(here)}.`], explain: draw({ cross: here, cell: here }) };
    // a walk where only one direction counts
    const [main, turnA, turnB] = rng() < .5 ? [oneOf(rng, WAYS.slice(0, 2)), WAYS[2], WAYS[3]] : [oneOf(rng, WAYS.slice(2)), WAYS[0], WAYS[1]], each = oneOf(rng, [2, 5, 10]), [a, b] = [int(rng, 1, 3), int(rng, 1, 2)], turns = shuffle(rng, [turnA, turnB]), way = walk([int(rng, 0, 5), int(rng, 0, 5)], [[a, main], [int(rng, 1, 3), turns[0]], [b, main], [int(rng, 1, 2), oneOf(rng, turns)]]), who = oneOf(rng, NAMES), on = way.slice(1).map(([c, r], i) => c - way[i][0] === main[2] && r - way[i][1] === main[3]);
    if (!way.every(p => inside(...p)) || new Set(way.map(String)).size < way.length) return map(rng, level);
    const n = a + b, all = way.length - 1, show = more => svg(gridMap(size, [], { way, compass: true, ...more }), 'A map with a path');
    return { topic: 'mt_HX8VtJRt0Y', text: `Each square is ${each} metres long. ${who} walks along the path to the arrow. How many metres does ${who} walk ${main[1]}?`, picture: show(), ...asked(rng, n * each, [all * each, n, (all - n) * each, a * each].filter(x => x !== n * each), 'metres'), steps: [`Only count the steps that go ${main[1]}: ${a} + ${b} = ${n}.`, `Each step is ${each} metres: ${n} × ${each} = ${n * each}.`], explain: show({ bright: on }) };
  }

  // ---------- Calendars ----------
  const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const MONTHS = [['January', 31], ['February', 28], ['March', 31], ['April', 30], ['May', 31], ['June', 30], ['July', 31], ['August', 31], ['September', 30], ['October', 31], ['November', 30], ['December', 31]];
  // February has 28 days in all of these. The place in the list is the day that 1 February and 1 March fall on: 2027 begins both on a Monday.
  const YEARS = [2027, 2022, 2023, 2029, 2030, 2025, 2026];
  // m: { name, days, year (if it matters), first (0 = the 1st is a Monday), before and after (the months next to it) }. ring: a date with a circle. lit: coloured dates, numbered in order.
  // Dates below 1 or past the end belong to the month before or after. They are only drawn when lit.
  function calendar(m, { ring = null, lit = [] } = {}) {
    const W = 66, H = 48, from = Math.min(1, ...lit), to = Math.max(m.days, ...lit), week = d => Math.floor((m.first + d - 1) / 7), top = week(from), rows = week(to) - top + 1;
    return pic(W * 7 + 8, 74 + rows * H + 4, rect(2, 2, W * 7 + 4, 38, TEAL, 'stroke-width="3" rx="8"') + label(W * 3.5 + 4, 21, m.year ? `${m.name} ${m.year}` : m.name, 24, 'class="month"') + WEEK.map((d, i) => label(4 + (i + .5) * W, 56, d.slice(0, 3), 19, 'class="weekday"')).join('')
      + range(rows * 7, i => rect(4 + i % 7 * W, 72 + Math.floor(i / 7) * H, W, H, [i % 7 > 4 ? '#eef6fa' : PAPER, '#b9c6cd'], 'stroke-width="2"')).join('')
      + range(to - from + 1, i => {
        const d = from + i, x = 4 + (m.first + d - 1 + 70) % 7 * W, y = 72 + (week(d) - top) * H, out = d < 1 || d > m.days, k = lit.indexOf(d), shown = d < 1 ? d + m.before[1] : d > m.days ? d - m.days : d;
        return (k >= 0 ? rect(x + 2, y + 2, W - 4, H - 4, [k === lit.length - 1 ? '#ffe27a' : '#fdeeb5', out ? CORAL[1] : 'none'], `stroke-width="2.5" ${out ? DASH : ''}`) : '')
          + (d === ring ? circle(x + 20, y + 24, 18, ['none', AGAIN], 'stroke-width="3.5"') : '') + label(x + 20, y + 24, shown, 23, `class="${out ? 'outside' : 'date'}"`) + (k >= 0 ? badge(x + W - 14, y + H - 14, k + 1, 10.5) : '') + (out ? label(x + 50, y + 11, (d < 1 ? m.before : m.after)[0].slice(0, 3), 12, `fill="${CORAL[1]}"`) : '');
      }).join(''));
  }

  function dates(rng, level) {
    const i = int(rng, 0, 11), [name, days] = MONTHS[i], first = int(rng, 0, 6), m = { name, days, year: i === 1 || i === 2 ? YEARS[first] : 0, first, before: MONTHS[(i + 11) % 12], after: MONTHS[(i + 1) % 12] }, kind = int(rng, 1, level === 3 ? 4 : 3), A = oneOf(rng, NAMES), topic = 'mt_tVvZVWO5d6';
    const day = d => WEEK[(first + d - 1 + 70) % 7], on = d => d < 1 ? `${d + m.before[1]} ${m.before[0]}` : d > days ? `${d - days} ${m.after[0]}` : `${d} ${name}`, draw = more => svg(calendar(m, more), `A calendar for ${name}`);
    const weekdays = (right, near) => texts(rng, day(right), [...near.map(day), ...shuffle(rng, WEEK)]), run = (a, n, s = 1) => range(n, k => a + s * (k + 1));
    if (level === 1) {
      const w = int(rng, 0, 6), column = range(days, d => d + 1).filter(d => day(d) === WEEK[w]);
      if (kind === 1) return { topic, text: `How many ${WEEK[w]}s are there in ${name}?`, picture: draw(), unit: `${WEEK[w]}s`, answer: column.length, steps: [`Look down the ${WEEK[w]} column: ${column.join(', ')}.`, `Count them. There are ${column.length}.`], explain: draw({ lit: column }) };
      if (kind === 2) {
        const d = int(rng, 2, days - 1), s = rng() < .6 ? 1 : -1;
        return { topic: 'mt_bj1YCgNWUx', text: `Today is ${on(d)}. What day of the week ${s > 0 ? 'is it tomorrow' : 'was it yesterday'}?`, picture: draw(), ...weekdays(d + s, [d, d - s, d + 2 * s]), steps: [`Find ${d} and look at the top of its column: ${day(d)}.`, `${s > 0 ? 'Tomorrow is one day later' : 'Yesterday was one day earlier'}: ${day(d + s)}.`], explain: draw({ ring: d, lit: [d + s] }) };
      }
      const k = int(rng, 1, 3), d = column[k];
      return { topic, text: `What is the date of the ${['first', 'second', 'third', 'fourth'][k]} ${WEEK[w]} in ${name}?`, picture: draw(), ...texts(rng, on(d), [d + 7, d - 7, d + 1, d - 1].filter(x => x > 0 && x <= days).map(on)), steps: [`Look down the ${WEEK[w]} column. The first one is ${column[0]}.`, `Count down the column: ${column.slice(0, k + 1).join(', ')}. So it is ${on(d)}.`], explain: draw({ lit: column.slice(0, k + 1) }) };
    }
    if (level === 2) {
      if (kind === 1) {
        const w = int(rng, 2, 3), d = int(rng, 1, days - 7 * w), x = d + 7 * w, [did, then] = oneOf(rng, [['borrows a library book', 'It is due back'], ['plants some seeds', 'The first flower opens'], ['starts a swimming course', 'The last lesson is']]);
        return { topic, text: `${A} ${did} on ${on(d)}. ${then} exactly ${w} weeks later. What date is that?`, picture: draw(), ...texts(rng, on(x), [d + w, d + 7, x - 1, x + 1, d + 5 * w].filter(n => n <= days).map(on)), steps: [`One week is 7 days: ${w} × 7 = ${w * 7} days.`, `Go straight down ${w} rows: ${d} + ${w * 7} = ${x}. So it is ${on(x)}.`], explain: draw({ ring: d, lit: range(w, k => d + 7 * (k + 1)) }) };
      }
      const k = int(rng, kind === 2 ? 3 : 5, 12), d = int(rng, 1, days - k), x = d + k;
      if (kind === 2) return { topic, text: `Today is ${on(d)}. The school concert is in ${k} days. What day of the week is the concert?`, picture: draw(), ...weekdays(x, [x - 1, x + 1, d]), steps: [`Do not count today. The day after ${d} is day 1.`, `Count ${k} days: ${d} + ${k} = ${x}. The ${x === 21 || x === 31 ? `${x}st` : x === 22 ? '22nd' : x === 23 ? '23rd' : x > 3 ? `${x}th` : x} is a ${day(x)}.`], explain: draw({ ring: d, lit: run(d, k) }) };
      return { topic, text: `Today is ${on(d)}. ${A}’s party is on ${on(x)}. How many days is it until the party?`, picture: draw(), ...asked(rng, k, [k + 1, x, k - 1, k + 7], 'days'), steps: [`Do not count today. Start with ${d + 1}.`, `Find the difference: ${x} − ${d} = ${k}.`], explain: draw({ ring: d, lit: run(d, k) }) };
    }
    const k = int(rng, 4, 9);
    if (kind === 1 || kind === 2) { // into the next month
      const d = days - int(rng, 0, Math.min(k - 1, 5)), x = d + k, base = { topic: 'mt_EXlmTURK_o', picture: draw(), explain: draw({ ring: d, lit: run(d, k) }) }, long = `${name} has ${days} days${m.year && i === 1 ? ` in ${m.year}` : ''}.`, over = d === days ? `${i === 1 ? `${long} ` : ''}${d} is the last day of ${name}.` : `${long} From ${d} to ${days} is ${days - d === 1 ? '1 day' : `${days - d} days`}.`;
      if (kind === 1) return { ...base, text: `Today is ${on(d)}. The show is in ${k} days. What day of the week is the show?`, ...weekdays(x, [x - 1, x + 1, d]), steps: [`Do not count today. ${over}`, `Go on into ${m.after[0]} until you have counted ${k} days: ${on(x)}.`, `That is a ${day(x)}.`] };
      return { ...base, text: `Today is ${on(d)}. The show is in ${k} days. What date is the show?`, ...texts(rng, on(x), [on(x - 1), on(x + 1), `${x - days} ${name}`, on(x + 2)]), steps: [`Do not count today. ${over}`, `Go on into ${m.after[0]} until you have counted ${k} days: ${on(x)}.`] };
    }
    if (kind === 3) { // back into the month before
      const d = int(rng, 1, Math.min(k - 1, 5)), x = d - k;
      return { topic: 'mt_EXlmTURK_o', text: `${A}’s party is on ${on(d)}. The cards were sent ${k} days before that. What day of the week were they sent?`, picture: draw(), ...weekdays(x, [x + 1, x - 1, d + k, d]), steps: [`Count back from ${on(d)}. Do not count the day of the party.`, `${i === 2 ? `February has 28 days in ${m.year}. ` : ''}The day before 1 ${name} is ${on(0)}.`, `After ${k} days you are at ${on(x)}. That is a ${day(x)}.`], explain: draw({ ring: d, lit: run(d, k, -1) }) };
    }
    const d = int(rng, 1, days - k - 2), x = d + k; // starting from tomorrow
    return { topic, text: `Today is ${on(d)}. ${A}’s holiday starts tomorrow and lasts ${k} days. What is the date of the last day?`, picture: draw(), ...texts(rng, on(x), [on(x + 1), on(x - 1), on(x + 2)]), steps: [`Tomorrow is ${on(d + 1)}. That is day 1.`, `Count ${k} days. The last one is ${on(x)}.`], explain: draw({ ring: d, lit: run(d, k) }) };
  }

  // ---------- Mass ----------
  const WEIGHED = ['ball', 'book', 'boat', 'drum', 'hat', 'apple', 'shell', 'cat'];
  const CUBE = 22, cubes = n => { const cols = n > 8 ? 4 : Math.min(3, n), rows = Math.ceil(n / cols); return pic(cols * CUBE, rows * CUBE, range(n, i => rect(i % cols * CUBE + 1, (rows - 1 - Math.floor(i / cols)) * CUBE + 1, CUBE - 2, CUBE - 2, SUN, 'stroke-width="2" rx="3" class="cube"')).join('')); };
  const load = name => pic(60, 58, at(30, 29, PLACED[name]).replace('<g', `<g class="load" data-name="${name}"`));
  const grams = n => pic(74, 52, path('M14 12H60L71 50H3Z', SILVER, 3, 'stroke-linejoin="round"') + rect(28, 2, 18, 10, SILVER, 'stroke-width="3" rx="3"') + label(37, 32, `${n} g`, 21, 'class="gram"'));
  // Two pans on a beam. lean: -1 when the left side is heavier, 1 when the right side is, 0 when it is level.
  function balance(left, right, lean = 0) {
    const packs = [left, right].map(list => beside(list, 5)), pan = Math.max(100, ...packs.map(p => p.w + 14)), high = Math.max(58, ...packs.map(p => p.h)), w = pan * 2 + 50, tilt = 17 * lean, y = high + 26, mid = w / 2, X = [pan / 2 + 4, w - pan / 2 - 4];
    return pic(w, y + 92, poly([[mid, y + 24], [mid - 30, y + 88], [mid + 30, y + 88]], WOOD, 3, 'stroke-linejoin="round"') + line(X[0], y + 28 - tilt, X[1], y + 28 + tilt, WOOD[1], 9, 'stroke-linecap="round"') + circle(mid, y + 28, 8, GOLD, 'stroke-width="3"')
      + packs.map((p, i) => { const ty = y + (i ? tilt : -tilt); return `<g class="pan">${line(X[i], ty + 4, X[i], ty + 28, WOOD[1], 6)}${rect(X[i] - pan / 2, ty, pan, 8, TEAL, 'stroke-width="2.5" rx="4" class="tray"')}${at(X[i] - p.w / 2, ty - p.h - 1, p.body)}</g>`; }).join(''));
  }
  const SCALE = 'A balance scale with two sides';
  const kilos = v => v === .5 ? 'half a kilogram' : v === 1 ? '1 kilogram' : v % 1 ? `${Math.floor(v)} and a half kilograms` : `${v} kilograms`;
  // Kitchen scales up to 5 kilograms, with two bags on top. each writes the weight on every bag.
  function dial(v, colour, each = '') {
    const turn = x => -135 + x * 54, spot = (x, r) => { const a = turn(x) * Math.PI / 180; return [r * Math.sin(a), -r * Math.cos(a)]; };
    return pic(260, 306, range(2, i => at(64 + i * 68, 4, path('M4 74V18Q14 4 32 10Q50 4 60 18V74Z', colour, 3, 'stroke-linejoin="round"') + path('M8 24Q32 32 56 24', ['none', colour[1]], 2.5) + (each ? rect(4, 34, 56, 32, [PAPER, colour[1]], 'stroke-width="2"') + label(32, 50, each, 18) : ''))).join('')
      + rect(30, 78, 200, 12, TEAL, 'stroke-width="3" rx="6"') + path('M70 92H190L226 300H34Z', ['#d5e6ec', '#6d94a6'], 3.5, 'stroke-linejoin="round"')
      + at(130, 200, circle(0, 0, 84, [PAPER, INK], 'stroke-width="4"') + range(11, i => line(...spot(i / 2, i % 2 ? 46 : 41), ...spot(i / 2, 54), INK, i % 2 ? 2.5 : 4)).join('') + range(6, i => label(...spot(i, 67), i, 22, 'class="tick"')).join('') + label(0, 62, 'kg', 19) + `<g class="needle" transform="rotate(${turn(v)})">${poly([[-5, 10], [0, -50], [5, 10]], CORAL, 2, 'stroke-linejoin="round"')}</g>` + circle(0, 0, 7, [INK, INK])));
  }

  function mass(rng, level) {
    const [a, b, c, d] = some(rng, WEIGHED, 4), kind = rng(), flip = rng() < .5, scale = (l, r, lean = 0) => flip ? balance(r, l, -lean || 0) : balance(l, r, lean);
    if (level === 1 && kind < .55) {
      const lean = rng() < .2 ? 0 : 1, heavier = rng() < .5, right = !lean ? 'They are the same' : heavier ? `The ${b}` : `The ${a}`; // b is the heavy one
      return { topic: 'mt_-P1kdZhHbL', text: `Look at the scale. Which is ${heavier ? 'heavier' : 'lighter'}, the ${flip ? b : a} or the ${flip ? a : b}?`, picture: svg(scale([load(a)], [load(b)], lean), SCALE), ...texts(rng, right, [`The ${a}`, `The ${b}`, 'They are the same'], 3),
        steps: lean ? ['The heavier side goes down. The lighter side goes up.', `The ${b} is down and the ${a} is up. So ${right.toLowerCase()} is ${heavier ? 'heavier' : 'lighter'}.`] : ['The scale is level. No side goes down.', 'They are the same.'],
        explain: svg(below([scale([load(a)], [load(b)], lean), pic(250, 26, label(flip ? 194 : 56, 13, lean ? 'lighter' : 'the same', 21, `fill="${AGAIN}"`) + label(flip ? 56 : 194, 13, lean ? 'heavier' : 'the same', 21, `fill="${AGAIN}"`))], 6), SCALE) };
    }
    if (level === 1) {
      const n = int(rng, 4, 12), k = int(rng, 2, n - 2), both = tell => svg(beside([[a, n], [b, k]].map(([x, y]) => { const p = balance([load(x)], [cubes(y)]); return tell ? titled(p, `${y} cubes`) : p; }), 24), 'Two level balance scales');
      return { topic: 'mt_zd0YkB3xNj', text: `Both scales are level. How many cubes heavier is the ${a} than the ${b}?`, picture: both(), ...asked(rng, n - k, [n + k, n, k, n - k + 1, n - k + 2].filter(x => x !== n - k), 'cubes'), steps: [`The ${a} weighs the same as ${n} cubes.`, `The ${b} weighs the same as ${k} cubes.`, `Find the difference: ${n} − ${k} = ${n - k}.`], explain: both(true) };
    }
    if (level === 2) { // level scales: take the same from both sides
      if (kind < .5) {
        const n = int(rng, 6, 12), k = int(rng, 2, n - 2), x = n - k;
        return { topic: 'mt_zd0YkB3xNj', text: `The scale is level. How many cubes weigh the same as the ${a} alone?`, picture: svg(scale([load(a), cubes(k)], [cubes(n)]), SCALE), ...asked(rng, x, [n + k, n, k, x + 1, x - 1].filter(y => y !== x), 'cubes'), steps: [`Take ${k} cubes from each side. The scale stays level.`, `Now the ${a} is alone with ${n} − ${k} = ${x}.`], explain: svg(below([titled(scale([load(a), cubes(k)], [cubes(n)]), `Take ${k} from each side`), titled(scale([load(a)], [cubes(x)]), `${n} − ${k} = ${x}`)], 14), 'The scale before and after. It stays level') };
      }
      const n = int(rng, 20, 60), k = int(rng, 5, n - 5), x = n - k;
      return { topic: 'mt_6oxQPNLHNv', text: `The scale is level. How many grams does the ${a} weigh?`, picture: svg(scale([load(a), grams(k)], [grams(n)]), SCALE), ...asked(rng, x, [n + k, n, k, x + 10, x - 10].filter(y => y !== x), 'grams'), steps: [`Both sides weigh ${n} grams.`, `The ${a} and ${k} grams make ${n} grams.`, `Take away the part you know: ${n} − ${k} = ${x}.`], explain: svg(below([titled(scale([load(a), grams(k)], [grams(n)]), `Take ${k} g from each side`), titled(scale([load(a)], [grams(x)]), `${n} − ${k} = ${x}`)], 14), 'The scale before and after. It stays level') };
    }
    if (kind < .4) { // three scales in a chain, a lightest and d heaviest
      const heaviest = rng() < .5, right = heaviest ? d : a, scales = shuffle(rng, [[a, b], [b, c], [c, d]]).map(([x, y]) => rng() < .5 ? balance([load(x)], [load(y)], 1) : balance([load(y)], [load(x)], -1));
      return { topic: 'mt_bnwHo5wfCD', text: `Look at all three scales. Which is the ${heaviest ? 'heaviest' : 'lightest'} of the four?`, picture: svg(below([beside(scales.slice(0, 2), 40), scales[2]], 12), 'Three balance scales'), ...texts(rng, `The ${right}`, [a, b, c, d].filter(x => x !== right).map(x => `The ${x}`)),
        steps: ['The heavier side goes down.', `The ${d} is heavier than the ${c}. The ${c} is heavier than the ${b}. The ${b} is heavier than the ${a}.`, `So the ${right} is the ${heaviest ? 'heaviest' : 'lightest'}.`],
        explain: svg(pic(420, 118, [a, b, c, d].map((x, i) => at(i * 105 + 4, 4, (x === right ? rect(0, 0, 97, 76, ['#fdeeb5', AGAIN], 'stroke-width="3.5" rx="12"') : '') + at(48, 38, PLACED[x]))).join('') + label(52, 100, 'lightest', 20) + label(367, 100, 'heaviest', 20) + line(110, 100, 300, 100, INK, 3.5) + path('M290 92L301 100L290 108', ['none', INK], 3.5)), 'The four things from lightest to heaviest') };
    }
    if (kind < .75) { // the side with more cubes is not always the heavier thing
      const [p, u, q, v] = oneOf(rng, [[3, 2, 1, 3], [3, 2, 1, 4], [3, 2, 1, 5], [3, 3, 2, 4], [3, 3, 1, 4], [3, 3, 1, 5], [3, 4, 2, 5], [3, 4, 1, 6], [2, 3, 1, 4], [2, 3, 1, 5], [2, 4, 1, 5], [2, 4, 1, 6], [2, 5, 1, 6], [2, 5, 1, 7]]), heavier = rng() < .5, right = heavier ? b : a, sides = [[a, p, u], [b, q, v]], one = (x, k) => k === 1 ? `1 ${x}` : `${k} ${x}s`; // one b is heavier
      const say = ([x, k, w]) => k === 1 ? `The ${x} weighs the same as ${w} cubes.` : `${one(x, k)} weigh the same as ${k * w} cubes. One ${x}: ${k * w} ÷ ${k} = ${w}.`;
      return { topic: 'mt_bnwHo5wfCD', text: `Both scales are level. Which is ${heavier ? 'heavier' : 'lighter'}, one ${flip ? b : a} or one ${flip ? a : b}?`, picture: svg(below((flip ? [...sides].reverse() : sides).map(([x, k, w]) => balance(range(k, () => load(x)), [cubes(k * w)])), 10), 'Two level balance scales'), ...texts(rng, `One ${right}`, [`One ${a}`, `One ${b}`, 'They are the same'], 3),
        steps: [...sides.map(say), `So one ${right} is ${heavier ? 'heavier' : 'lighter'}.`], explain: svg(beside(sides.map(([x, , w]) => titled(balance([load(x)], [cubes(w)]), `${w} cubes`)), 20), 'One of each on its own scale') };
    }
    const v = int(rng, 1, 5), half = v / 2, colour = oneOf(rng, BRIGHT);
    return { topic: 'mt_6oxQPNLHNv', text: `These two bags of ${oneOf(rng, ['rice', 'flour', 'sand', 'sugar'])} weigh the same. How much does one bag weigh?`, picture: svg(dial(v, colour), 'Two bags on kitchen scales'), ...texts(rng, kilos(half), [v, half + 1, half + .5, half - .5, v * 2].filter(x => x > 0).map(kilos)),
      steps: [`The needle points to ${v}. Both bags together weigh ${kilos(v)}.`, `Half of that is ${kilos(half)}.`], explain: svg(dial(v, colour, `${half < 1 ? '' : Math.floor(half)}${half % 1 ? '½' : ''} kg`), 'The weight of each bag') };
  }

  // ---------- Symmetry ----------
  const flipped = body => `<g transform="scale(-1 1)">${body}</g>`, both = body => body + flipped(body);
  // Each has two halves that match, and places for marks on the right half.
  const CREATURES = {
    butterfly: { spots: [[34, -44], [62, -48], [46, -20], [32, 26], [52, 34]], body: c => both(path('M4 -14Q24 -78 72 -70Q94 -40 66 -8Q40 4 4 0Z', c, 3.5, 'stroke-linejoin="round"') + path('M4 4Q46 2 72 24Q72 60 40 60Q14 48 4 16Z', c, 3.5, 'stroke-linejoin="round"') + path('M2 -40Q8 -62 20 -72', ['none', INK], 3)) + `<ellipse cx="0" cy="-6" rx="7" ry="38" fill="${INK}"/>` },
    ladybird: { spots: [[22, -28], [46, -16], [22, 6], [50, 14], [26, 38]], body: c => both(path('M56 -30L78 -44M68 4H88M58 36L78 50', ['none', INK], 4)) + circle(0, -52, 24, [INK, INK]) + both(circle(9, -60, 4, [PAPER, PAPER]) + path('M8 -74Q14 -82 22 -84', ['none', INK], 3)) + `<ellipse cx="0" cy="8" rx="70" ry="56" fill="${c[0]}" stroke="${c[1]}" stroke-width="4"/>` + line(0, -47, 0, 63, c[1], 4) },
    mask: { spots: [[24, -46], [52, -38], [60, 0], [44, 24], [22, 50]], body: c => path('M-78 -50Q-40 -76 0 -66Q40 -76 78 -50Q86 34 0 78Q-86 34 -78 -50Z', c, 4, 'stroke-linejoin="round"') + both(`<ellipse cx="32" cy="-14" rx="16" ry="10" fill="${PAPER}" stroke="${INK}" stroke-width="3"/>` + circle(32, -14, 5, [INK, INK])) + path('M0 -8L-9 16H9Z', [PAPER, INK], 3, 'stroke-linejoin="round"') + path('M-20 36Q0 48 20 36', ['none', INK], 4) },
  };
  const LOOK = { dot: circle(0, 0, 8, [PAPER, INK], 'stroke-width="3"'), square: rect(-7, -7, 14, 14, [INK, INK]), triangle: poly([[0, -10], [9, 7], [-9, 7]], [PAPER, INK], 3, 'stroke-linejoin="round"') };
  // left and right list a mark, or '', for every place
  const creature = (kind, colour, left, right, { fold = false, odd = -1 } = {}) => pic(190, 176, at(95, 90, CREATURES[kind].body(colour) + [left, right].map((marks, side) => marks.map((m, i) => { const [x, y] = CREATURES[kind].spots[i]; return m ? at(side ? x : -x, y, LOOK[m]).replace('<g', `<g class="spot" data-look="${m}"`) : ''; }).join('')).join('')
    + (odd >= 0 ? [-1, 1].map(s => circle(s * CREATURES[kind].spots[odd][0], CREATURES[kind].spots[odd][1], 15, ['none', AGAIN], 'stroke-width="3.5"')).join('') : '') + (fold ? line(0, -86, 0, 84, AGAIN, 3.5, DASH) : '')));

  // Half a shape on squares, folded along one side. runs[i] squares are coloured in line i, counting out from the fold, without the ones in holes ("i,k").
  // side: which side of the fold it is on.
  const SQ = 26, SIDE = { left: (i, k) => [-1 - k, i], right: (i, k) => [k, i], top: (i, k) => [i, -1 - k], bottom: (i, k) => [i, k] };
  function halves(runs, reach, holes, colour, sides, away = false) {
    const n = runs.length, tall = sides.some(s => s === 'left' || s === 'right'), all = sides.flatMap(s => range(n, i => range(reach, k => ({ on: (away ? k >= reach - runs[i] : k < runs[i]) && !holes.includes(`${i},${k}`), p: SIDE[s](i, k) }))).flat());
    const x0 = Math.min(0, ...all.map(a => a.p[0])), y0 = Math.min(0, ...all.map(a => a.p[1])), w = Math.max(0, ...all.map(a => a.p[0] + 1)) - x0, h = Math.max(0, ...all.map(a => a.p[1] + 1)) - y0;
    return pic(w * SQ + 20, h * SQ + 20, at(10 - x0 * SQ, 10 - y0 * SQ, all.map(({ on, p: [x, y] }) => rect(x * SQ, y * SQ, SQ, SQ, on ? colour : [PAPER, '#cfd9de'], `stroke-width="${on ? 2.5 : 1.5}" ${on ? 'class="on"' : ''}`)).sort((a, b) => a.includes('class') - b.includes('class')).join('') + (tall ? line(0, -8, 0, n * SQ + 8, AGAIN, 4, `${DASH} class="fold"`) : line(-8, 0, n * SQ + 8, 0, AGAIN, 4, `${DASH} class="fold"`))));
  }
  function otherHalf(rng, level) {
    const n = [4, 5, 5][level - 1], reach = [3, 3, 4][level - 1], runs = range(n, () => int(rng, 1, reach)), colour = oneOf(rng, BRIGHT), down = level === 3 && rng() < .6, [here, there] = down ? ['top', 'bottom'] : ['left', 'right'], holes = level > 1 && Math.max(...runs) > 1 ? [oneOf(rng, runs.flatMap((r, i) => range(r - 1, k => `${i},${k}`)))] : [];
    const one = (r, h = holes, away = false) => { const p = halves(r, reach, h, colour, [there], away); return pic(p.w + 26, p.h, at(26, 0, p.body)); }, right = one(runs), turn = holes.map(h => { const [i, k] = h.split(','); return `${n - 1 - i},${k}`; });
    const off = shuffle(rng, range(n)).map(i => runs.map((r, j) => j === i ? (r === reach ? r - 1 : r + 1) : r)), seen = [right.body], wrong = [one([...runs].reverse(), turn), one(runs, holes.map(h => { const [i, k] = h.split(','); return `${i},${reach - 1 - k}`; }), true), ...off.map(r => one(r))].filter(p => !seen.includes(p.body) && seen.push(p.body));
    return { topic: 'mt_hR2Y7NhMSY', text: `The dashed line is a fold line. Which piece makes the ${down ? 'bottom half' : 'other half'} match?`, picture: svg(halves(runs, reach, holes, colour, [here]), 'Half of a shape next to a fold line'), strip: true, ...pics(rng, right, wrong, 'The other half of a shape'),
      steps: ['Think of folding the paper on the dashed line. Every square lands on its partner.', `Count out from the fold in each ${down ? 'column' : 'row'}: ${runs.join(', ')}. The other half is the same.`, ...(holes.length ? ['The empty square has a partner too.'] : [])], explain: svg(halves(runs, reach, holes, colour, [here, there]), 'The whole shape with its fold line') };
  }

  // Flat shapes and how many fold lines they have
  const FOLDS = {
    1: { arrow: [[50, 0], [100, 50], [70, 50], [70, 110], [30, 110], [30, 50], [0, 50]], house: [[0, 48], [50, 0], [100, 48], [100, 110], [0, 110]], kite: [[42, 0], [84, 34], [42, 124], [0, 34]], triangle: [[30, 0], [60, 110], [0, 110]], trapezium: [[34, 0], [86, 0], [120, 70], [0, 70]], T: [[0, 0], [96, 0], [96, 30], [63, 30], [63, 110], [33, 110], [33, 30], [0, 30]] },
    2: { rectangle: [[0, 0], [120, 0], [120, 58], [0, 58]], rhombus: [[36, 0], [72, 60], [36, 120], [0, 60]], H: [[0, 0], [28, 0], [28, 46], [66, 46], [66, 0], [94, 0], [94, 120], [66, 120], [66, 74], [28, 74], [28, 120], [0, 120]] },
    3: { triangle: ngon(3) }, 4: { square: [[0, 0], [90, 0], [90, 90], [0, 90]], plus: [[34, 0], [66, 0], [66, 34], [100, 34], [100, 66], [66, 66], [66, 100], [34, 100], [34, 66], [0, 66], [0, 34], [34, 34]] }, 5: { pentagon: ngon(5) }, 6: { hexagon: ngon(6) },
    0: { parallelogram: [[38, 0], [130, 0], [92, 66], [0, 66]], Z: [[0, 0], [96, 0], [96, 28], [44, 84], [96, 84], [96, 112], [0, 112], [0, 84], [52, 28], [0, 28]], triangle: [[0, 0], [0, 70], [120, 70]] },
  };
  // The angles of the fold lines before the shape is turned, in degrees from straight up
  const foldAngles = n => n === 1 ? [0] : range(n, i => i * 180 / n);
  const middle = pts => { let a = 0, x = 0, y = 0; pts.forEach(([x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length], k = x1 * y2 - x2 * y1; a += k; x += (x1 + x2) * k; y += (y1 + y2) * k; }); return [x / 3 / a, y / 3 / a]; };
  // Lines through the middle of the shape, each with a name at its end
  const foldLines = (pts, colour, angles, names, long = 98) => { const [cx, cy] = middle(pts); return pic(236, 236, at(118 - cx, 118 - cy, flat(pts, colour) + angles.map((a, i) => { const t = a * Math.PI / 180, [x, y] = [Math.sin(t), -Math.cos(t)]; return line(cx - x * long, cy - y * long, cx + x * long, cy + y * long, AGAIN, 3.5, `${DASH} class="axis"`) + badge(cx + x * (long + 4), cy + y * (long + 4), names[i], 13); }).join(''))); };

  function symmetry(rng, level) {
    const kind = int(rng, 1, 3), colours = shuffle(rng, BRIGHT), colour = colours[0];
    if (kind === 1) return otherHalf(rng, level);
    if (level === 1 || level === 2 && kind === 2) { // one that matches, or one that does not
      const who = oneOf(rng, Object.keys(CREATURES)), n = 5, looks = Object.keys(LOOK), marks = () => { const on = some(rng, range(n), level === 1 ? 3 : 4); return range(n, i => on.includes(i) ? oneOf(rng, looks) : ''); };
      const spoil = m => { const out = [...m], full = shuffle(rng, range(n).filter(i => m[i])), empty = oneOf(rng, range(n).filter(i => !m[i])), how = int(rng, 1, 3); if (level === 1) { out[full[0]] = ''; if (how > 1) out[empty] = m[full[0]]; if (how > 2) out[full[1]] = ''; } else if (how === 1) out[full[0]] = ''; else out[full[0]] = oneOf(rng, looks.filter(l => l !== m[full[0]])); return [out, how === 1 || level === 2 ? full[0] : empty]; };
      const sides = range(4, marks);
      if (new Set(sides.map(String)).size < 4) return symmetry(rng, level);
      const make = (m, i, bad) => creature(who, colours[i], m, bad ? spoil(m)[0] : m);
      if (level === 1) return { topic: 'mt_sBcRdUfAzV', text: `Fold each ${who} down the middle. Which one is the same on both sides?`, picture: '', ...pics(rng, make(sides[0], 0), sides.slice(1).map((m, i) => make(m, i + 1, true)), `A ${who} with marks`), steps: ['Look at one mark. Find its partner on the other side.', 'Here every mark has a partner in the matching place.'], explain: svg(creature(who, colour, sides[0], sides[0], { fold: true }), `The ${who} with a fold line`) };
      const [right, odd] = spoil(sides[0]);
      return { topic: 'mt_sBcRdUfAzV', text: `Fold each ${who} down the middle. Which one is NOT the same on both sides?`, picture: '', ...pics(rng, creature(who, colour, sides[0], right), sides.slice(1).map((m, i) => make(m, i + 1)), `A ${who} with marks`), steps: ['Check every mark. It needs a partner that looks the same.', 'Look at the two rings. These marks do not match.'], explain: svg(creature(who, colour, sides[0], right, { fold: true, odd }), `The ${who} with the marks that do not match`) };
    }
    if (level === 2) { // one fold line out of four
      const shape = oneOf(rng, Object.keys(FOLDS[1])), deg = int(rng, 0, 7) * 45, pts = turned(FOLDS[1][shape], deg, 150), angles = [0, 45, 90, 135], names = ['A', 'B', 'C', 'D'], i = deg % 180 / 45;
      return { topic: 'mt_hRZyKvz1KN', text: 'Fold the shape on one of these lines. Which line makes the two halves match?', picture: svg(foldLines(pts, colour, angles, names), 'A shape with four lines on it'), choices: names.map(x => ({ text: `Line ${x}` })), answer: i, steps: ['The two halves must be the same size and the same shape.', `Only line ${names[i]} makes every edge land on another edge.`], explain: svg(foldLines(pts, colour, [angles[i]], [names[i]]), 'The shape with its fold line') };
    }
    const pick = n => { const name = oneOf(rng, Object.keys(FOLDS[n])), deg = int(rng, 0, 23) * 15; return { name, deg, pts: turned(FOLDS[n][name], deg, 150) }; }, tell = (n, s) => svg(foldLines(s.pts, colour, foldAngles(n).map(a => a + s.deg), range(n, i => i + 1)), 'The shape with every fold line');
    if (kind === 2) {
      const n = oneOf(rng, [1, 1, 2, 2, 2, 3, 4, 4, 5, 6]), s = pick(n);
      return { topic: 'mt_hRZyKvz1KN', text: 'A fold line makes two halves that match. How many fold lines does this shape have?', picture: svg(pic(150, 150, flat(s.pts, colour)), 'A flat shape'), ...asked(rng, n, [...(n === 2 ? [4, 1] : n === 4 ? [2, 1] : [n * 2]), n + 1, n - 1, n + 2]), steps: [n === 2 ? 'Try up and down, across, and corner to corner. Not all of them work.' : 'Think of a fold through the middle. It counts only when both sides match exactly.', `${n === 1 ? '1 line works' : `${n} lines work`}.`], explain: tell(n, s) };
    }
    const n = int(rng, 1, 2), s = pick(n), others = some(rng, [0, 1, 2, 3, 4].filter(k => k !== n), 3).map((k, i) => pic(150, 150, flat(pick(k).pts, colours[i + 1])));
    return { topic: 'mt_hRZyKvz1KN', text: `A fold line makes two halves that match. Which shape has exactly ${n === 1 ? '1 fold line' : '2 fold lines'}?`, picture: '', ...pics(rng, pic(150, 150, flat(s.pts, colour)), others, 'A flat shape'), steps: ['Try to fold each shape up and down, across, and corner to corner.', `On this shape ${n === 1 ? 'only 1 line works' : 'exactly 2 lines work'}.`], explain: tell(n, s) };
  }

  // Some questions of a kind come from a second function.
  const mix = (make, more, share) => (rng, level) => (rng() < share ? more : make)(rng, level);

  // codes: the Australian Curriculum (version 9). topics: every knowledge point this kind can ask about.
  const KINDS = [
    { id: 'place', name: '位值', codes: ['AC9M2N01', 'AC9M2N02'], topics: ['mt_THl9GLxwoL', 'mt_aPBzD28_mT', 'mt_8gy7uxRlF6', 'mt_ewmuMMPAzP', 'mt_VFsuftfvYM'], make: mix(place, threeDigits, .35) },
    { id: 'pattern', name: '数列和图案', codes: ['AC9M2A01'], topics: ['mt_W3VOAuFwVw', 'mt_OkSJfrmFb_'], make: pattern },
    { id: 'fraction', name: '分数', codes: ['AC9M2M02', 'AC9M2N03'], topics: ['mt_g3W0mdADVu', 'mt_gC-6JXAG5S', 'mt_hyvHv2BCwb', 'mt_cFltwUQi-d', 'mt_-hTTat0mBR'], make: mix(fraction, cutWholes, .25) },
    { id: 'money', name: '认钱', codes: ['AC9M2N06', 'AC9M3M06'], topics: ['mt_AF2BeFQwfX', 'mt_pbuhUQJjtt', 'mt_iQYPw8bMfN'], make: mix(money, coins, .45) },
    { id: 'time', name: '看钟', codes: ['AC9M2M04', 'AC9M3M04'], topics: ['mt_0XxyaQLRhn', 'mt_HNOPGJYiRK', 'mt_4emC463IyW', 'mt_IL86kadLSS'], make: time },
    { id: 'shape', name: '图形', codes: ['AC9M2SP01', 'AC9M3M05'], topics: ['mt_sBcRdUfAzV', 'mt_zuOGOGFAKb', 'mt_fEuoBYw6bU', 'mt_Mnodea7mG_', 'mt_UooUHC_V7U', 'mt_Xt1cRqaBOW', 'mt_MFfYcnv6Tv'], make: mix(shape, rightAngle, .25) },
    { id: 'measure', name: '看刻度', codes: ['AC9M2M01', 'AC9M3M02'], topics: ['mt_KaF0SQvaiu', 'mt_6oxQPNLHNv', 'mt_4lp_b5Pzik'], make: mix(measure, water, .4) },
    { id: 'graph', name: '读图表', codes: ['AC9M2ST02', 'AC9M3ST02'], topics: ['mt_c29FaCTNsx', 'mt_VhBH8wrFC6', 'mt_r8XnXwRA6g'], make: mix(graph, tally, .35) },
    { id: 'chance', name: '可能性', codes: ['AC9M3P01'], topics: ['mt_iFFKZd-Vgv'], make: likely },
    { id: 'position', name: '位置', codes: ['AC9M2SP02'], topics: ['mt_TdV9YGJEoY'], make: position },
    { id: 'sums', name: '算式的意思', codes: ['AC9M2N04', 'AC9M2N05', 'AC9M2N06', 'AC9M3A01'], topics: ['mt_ezc2m_0dzN', 'mt_ehGS_uVSJv', 'mt_3JgrHY221M', 'mt_oIzycTBeE4', 'mt_XuHmIn2xje', 'mt_PZ909yPrEC', 'mt_VAWV_l7J0D', 'mt_yTWxkzzoOZ', 'mt_gtTl3R5buH', 'mt_iNdrM2-oJf', 'mt_Zdv-b-iW5K'], make: mix(missing, chooseSum, .55) },
    { id: 'order', name: '先后和大小', codes: ['AC9M2N01', 'AC9M3N01'], topics: ['mt_M5PPDJStGm', 'mt_M2v1A9OEuM', 'mt_U0waNfD8PB', 'mt_AQcVRBddko', 'mt_19j_5AuuQI', 'mt_F_zEAJ8VIo', 'mt_9L3NQqgqRd', 'mt_MHaiUd2FLA'], make: order },
    { id: 'map', name: '格子地图', codes: ['AC9M2SP02', 'AC9M3SP02', 'AC9M4SP02'], topics: ['mt_61Pa4Eksva', 'mt_w4cUnN_SsQ', 'mt_HX8VtJRt0Y'], make: map },
    { id: 'calendar', name: '日历', codes: ['AC9M2M03'], topics: ['mt_tVvZVWO5d6', 'mt_bj1YCgNWUx', 'mt_EXlmTURK_o'], make: dates },
    { id: 'mass', name: '轻重和天平', codes: ['AC9M2M01', 'AC9M3M01', 'AC9M3M02'], topics: ['mt_-P1kdZhHbL', 'mt_zd0YkB3xNj', 'mt_bnwHo5wfCD', 'mt_6oxQPNLHNv'], make: mass },
    { id: 'symmetry', name: '对称', codes: ['AC9M2SP01', 'AC9M4SP03'], topics: ['mt_sBcRdUfAzV', 'mt_hR2Y7NhMSY', 'mt_hRZyKvz1KN'], make: symmetry },
  ];

  // ---------- After the answer ----------
  const letter = i => 'ABCD'[i];
  // "The apple" inside a sentence: the apple. Names, days, months, Line A and squares like B3 keep their capital letter. A whole sentence goes into quote marks.
  const CAPITALS = new RegExp(`^(${[...NAMES, ...WEEK, ...MONTHS.map(m => m[0]), 'Line [A-D]'].join('|')})\\b`);
  const inside = text => text.endsWith('.') ? `“${text.slice(0, -1)}”` : /^[A-Z][a-z]/.test(text) && !CAPITALS.test(text) ? text[0].toLowerCase() + text.slice(1) : text;
  const isRight = (q, given) => given === q.answer; // given: the number, or the place of the choice
  const say = (q, x) => q.choices ? q.choices[x].pic ? letter(x) : inside(q.choices[x].text) : q.dial !== undefined ? digital(x) : q.unit === '$' ? `$${x}` : x;
  const answerIs = q => `The answer is ${String(say(q, q.answer)).replace(/\.$/, '')}.`;
  // What stands after the number: 1 egg, 2 eggs. It goes with the number in the box, also while the child types.
  const SINGLE = { children: 'child', people: 'person', halves: 'half', shelves: 'shelf', boxes: 'box' };
  const unitOf = (unit, n) => n !== 1 || !/[a-z]{3}/.test(unit) ? unit : unit.replace(/[a-z]+(?= of |$)/, w => SINGLE[w] ?? w.replace(/ies$/, 'y').replace(/s$/, ''));
  const verdict = (q, given) => isRight(q, given) ? 'Yes, that is right.' : `You ${q.choices ? 'chose' : q.dial !== undefined ? 'made' : 'wrote'} ${say(q, given)}. ${answerIs(q)}`;
  // For the other files with maths questions, which draw with the same tools.
  const TOOLS = { cash, toy, numberLine, texts, pics, bars, clock, digital, hops, columns, pictograph, tallyTable, THEMES, plates, ICONS, heap, titled, int, oneOf, range, sum, shuffle, some, NAMES, many, INK, PAPER, AGAIN, SKY, LEAF, SUN, CORAL, PLUM, TEAL, PINK, WOOD, BRIGHT, pic, svg, at, beside, below, rect, circle, line, path, poly, label, badge, TICK,
    blocks, cut, even, purse, trail, turned, flat, counted, FLATS, SIDES, solid, beforeAfter, laidOut, facesOf, sumCards, gridMap, MAPPED, WAYS, calendar, MONTHS, YEARS, balance, load, cubes, halves, ruler, spoken, screen, jug, litres, WEEK }; // the last ones: maths-bridge.js, maths-typed.js and the small lessons
  return { KINDS, TOOLS, letter, isRight, verdict, answerIs, unitOf, blockKey };
})();

if (typeof module !== 'undefined') module.exports = PICTURES;
