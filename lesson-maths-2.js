// Six more small lessons: sides and corners, all the way around, tables from easy ones, story sums, graphs, and how long it takes. How they are written: lesson-kit.js.
if (typeof module !== 'undefined') globalThis.KIT = require('./lesson-kit.js');

const CORNERS = (() => {
  const { P, pick, int, write, choose, alone, draw, lesson } = KIT;
  const LEAF = '#9ccf74', INK = '#1d2f3f', turn = (pts, deg) => { const a = deg * Math.PI / 180; return pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]); };
  // Points around the middle. square: which corners are square ones
  const SHAPES = {
    triangle: { pts: [[-80, 50], [70, 60], [10, -70]], square: [] }, thin: { pts: [[-95, 20], [90, 45], [70, -25]], square: [] }, right: { pts: [[-60, 60], [75, 60], [-60, -60]], square: [0] },
    rectangle: { pts: [[-85, 45], [85, 45], [85, -45], [-85, -45]], square: [0, 1, 2, 3] }, square: { pts: [[-58, 58], [58, 58], [58, -58], [-58, -58]], square: [0, 1, 2, 3] }, kite: { pts: [[0, 85], [55, -20], [0, -65], [-55, -20]], square: [] }, slope: { pts: [[-70, 55], [80, 55], [35, -55], [-70, -55]], square: [0, 3] }, odd: { pts: [[-80, 40], [60, 65], [85, -30], [-30, -65]], square: [] },
    five: { pts: [[0, -78], [75, -23], [46, 64], [-46, 64], [-75, -23]], square: [] }, six: { pts: [[-42, -70], [42, -70], [84, 0], [42, 70], [-42, 70], [-84, 0]], square: [] },
  };
  // numbers: a number on every side. marks: a small square in every square corner
  const shape = (name, deg = 0, { numbers = false, marks = false, r = 100 } = {}) => {
    const { pts, square } = SHAPES[name], at = turn(pts, deg).map(([x, y]) => [x + 100, y + 100]), k = at.length;
    const line = at.map((p, i) => { const q = at[(i + 1) % k], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = Math.hypot(m[0] - 100, m[1] - 100) || 1; return numbers ? `<circle cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="15" fill="#fdeeb5" stroke="#b36a14" stroke-width="3"/><text x="${m[0].toFixed(1)}" y="${(m[1] + 7).toFixed(1)}" font-size="20" font-weight="700" text-anchor="middle" fill="${INK}">${i + 1}</text>` : ''; }).join('');
    const boxes = marks ? square.map(i => { const to = j => { const [a, b] = [at[i], at[(j + k) % k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l * 20, (b[1] - a[1]) / l * 20]; }, [u, v] = [to(i + 1), to(i - 1)], [x, y] = at[i]; return `<path d="M${x + u[0]} ${y + u[1]}L${x + u[0] + v[0]} ${y + u[1] + v[1]}L${x + v[0]} ${y + v[1]}" fill="none" stroke="#b4501a" stroke-width="5"/>`; }).join('') : '';
    return P.pic(200, 200, `<path class="shape" d="M${at.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="${LEAF}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${boxes}${line}`);
  };
  // Not a triangle: one side is round, or it is open
  const round = P.pic(200, 200, `<path class="fake" d="M30 160H170Q165 60 100 35Z" fill="${LEAF}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`), open = P.pic(200, 200, `<path class="fake" d="M165 150H30L105 35L150 105" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`);
  const angle = (deg, from, name) => { const at = a => [100 + 82 * Math.cos(a * Math.PI / 180), 100 - 82 * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(1)).join(' '); return P.svg(P.pic(200, 200, `<path d="M${at(from)}L100 100L${at(from + deg)}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`), name); };
  const show = (p, more) => draw(shape(p.name, p.deg, more), 'A shape'), n = p => SHAPES[p.name].pts.length;
  const COUNT = { help: 'corners-help-sides', told: 'corners-told-sides' };
  const sides = p => write('corners-step-sides', n(p), [[n(p) + 1, 'corners-err-twice'], [n(p) - 1, 'corners-err-missed']], 'corners-err-sides', { ...COUNT, unit: ' sides', look: help => show(p, { numbers: help }) });
  const name = p => choose('corners-step-name', [['3', 'triangle'], ['4', 'quadrilateral'], ['0', 'neither of them']], n(p) < 5 ? String(n(p)) : '0', [], 'corners-err-name', { help: 'corners-help-name', told: 'corners-told-name', look: help => show(p, { numbers: help }) });
  const square = p => choose('corners-step-square', p.options.map(([v, deg], i) => [v, angle(deg, p.from[i], `Corner ${v}`)]), p.options.find(o => o[1] === 90)[0], p.options.filter(o => o[1] !== 90).map(([v, deg]) => [v, deg < 90 ? 'corners-err-narrow' : 'corners-err-wide']), 'corners-err-narrow', { help: 'corners-help-square', told: 'corners-told-square', look: help => help ? draw(P.pic(200, 150, `<rect x="40" y="10" width="120" height="130" fill="#fffdf8" stroke="${INK}" stroke-width="5"/><path d="M40 116H64V140" fill="none" stroke="#b4501a" stroke-width="5"/>`), 'A page has square corners') : '' });
  const mineSides = (say, p) => ({ ...p, step: () => alone(say, 'How many sides does this shape have?', n(p), [[n(p) + 1, 'corners-err-twice'], [n(p) - 1, 'corners-err-missed']], 'corners-err-sides', { ...COUNT, noPad: true, unit: ' sides', look: help => show(p, { numbers: help }), explain: [`Count the straight sides: ${n(p)}.`, n(p) === 4 ? 'It is a quadrilateral.' : 'It is not a triangle, and not a quadrilateral.'] }) });
  const mineSquare = (say, p) => { const k = SHAPES[p.name].square.length; return { ...p, step: () => alone(say, 'How many square corners does this shape have?', k, [[n(p), 'corners-err-all-corners'], [0, 'corners-err-none']], 'corners-err-square', { help: 'corners-help-marks', told: 'corners-told-marks', noPad: true, look: help => show(p, { marks: help }), explain: [`It has ${n(p)} corners.`, `${k} of them ${k === 1 ? 'is' : 'are'} square, like the corner of a page.`] }) }; };
  const mineAll = (say, p) => { const k = p.list.filter(x => x[0] !== '-' && SHAPES[x[0]].pts.length === 3).length; return { ...p, step: () => alone(say, 'How many of these are triangles?', k, [[k + 1, 'corners-err-fake'], [k + 2, 'corners-err-fake'], [k - 1, 'corners-err-turned']], 'corners-err-triangles', { help: 'corners-help-triangles', told: 'corners-told-triangles', noPad: true, look: (help, done) => `<div class="kit-row">${p.list.map(([s, deg]) => { const tri = s !== '-' && SHAPES[s].pts.length === 3; return `<span class="${help && tri ? 'yes' : ''}">${P.svg(s === '-' ? (deg ? open : round) : shape(s, deg, { numbers: false }), 'A shape')}</span>`; }).join('')}</div>`, explain: ['A triangle has three straight sides, and it is closed.', `There ${k === 1 ? 'is' : 'are'} ${k}.`] }) }; };
  return lesson({
    id: 'corners', name: 'Sides and corners', zh: '三角形、四边形和直角', helps: ['mt_sBcRdUfAzV', 'mt_zuOGOGFAKb', 'mt_fEuoBYw6bU', 'mt_MFfYcnv6Tv', 'mt_8OAGVdeTJ_', 'mt_h0CVtqI2xo'],
    card: ['#e2f1ea', `<path d="M20 90L64 90L36 30Z" fill="#9ccf74" stroke="#1d2f3f" stroke-width="4" stroke-linejoin="round"/><path d="M82 84L140 90L146 44L96 28Z" fill="#cfb0e6" stroke="#1d2f3f" stroke-width="4" stroke-linejoin="round"/>`],
    lines: {
      'watch-0': 'This is a triangle. It has three straight sides and three corners.',
      'watch-1': 'Now it is turned, and it is long and thin. It still has three straight sides. So it is still a triangle.',
      'watch-2': 'These two are not triangles. One has a round side. The other one is open.',
      'watch-3': 'A shape with four straight sides is a quadrilateral. A square is one, and this one is too.',
      'watch-4': 'A square corner is like the corner of a page. We call it a right angle.',
      'watch-5': 'This corner is narrower than a right angle. The next one is wider. Next, we will do some together.',
      'step-sides': 'How many straight sides does this shape have?',
      'err-twice': 'You counted one side twice. Start at one corner, and stop when you are back.',
      'err-missed': 'You missed one side. Go all the way around.',
      'err-sides': 'Put your finger on one side. Then go around, and count every side once.',
      'help-sides': 'Every side has a number now. What is the last number?',
      'told-sides': 'Here is a number for every side.',
      'step-name': 'What do we call this shape?',
      'err-name': '*Think of how many sides it has. A triangle has three. A quadrilateral has four.',
      'help-name': 'Look at the numbers on the sides. Then pick the name.',
      'told-name': 'The number of sides gives the name. It does not matter how the shape is turned.',
      'step-square': '*Which one is a square corner? We call it a right angle.',
      'err-narrow': 'That one is too narrow. A right angle is open a little more.',
      'err-wide': 'That one is too wide. A right angle is not open that far.',
      'help-square': 'Think of the corner of a page. Which one would the page fit into?',
      'told-square': 'This is the right angle. The corner of a page fits into it.',
      'alone': 'Now try one by yourself. Count the straight sides.',
      'alone-next': 'Here is another one. Look for the corners that are like the corner of a page.',
      'alone-last': 'Here is the last one. *Look at every shape. *Which ones are real triangles?',
      'err-all-corners': 'That is all the corners. How many of them are square ones?',
      'err-none': 'There is one, or more than one. Think of the corner of a page.',
      'err-square': 'Look at one corner after the other. Would the corner of a page fit?',
      'help-marks': 'The square corners have a small mark now. Count the marks.',
      'told-marks': 'These corners are right angles.',
      'err-fake': 'One of those is not a triangle. Are all the sides straight, and is it closed?',
      'err-turned': 'You missed one. A triangle can be turned, and it can be long and thin.',
      'err-triangles': 'Look for three straight sides, and no opening.',
      'help-triangles': 'The triangles have a yellow box now. Count them.',
      'told-triangles': 'These are the real triangles.',
      'end': 'All done for today. Tell a grown-up how you know that a shape is a triangle.',
      'end-soon': 'Good try today. Tell a grown-up how many sides a triangle has.',
    },
    watch: [[() => draw(shape('triangle', 0, { numbers: true }), 'A triangle'), '3 sides, 3 corners: triangle'], [() => draw(shape('thin', 60, { numbers: true }), 'A thin triangle'), 'Still 3 sides: triangle'], [() => draw(P.beside([round, open], 40), 'Two shapes that are not triangles'), 'Not triangles'], [() => draw(P.beside([shape('square', 0, { numbers: true }), shape('odd', 0, { numbers: true })], 40), 'Two quadrilaterals'), '4 sides: quadrilateral'], [() => draw(shape('right', 0, { marks: true }), 'A triangle with a right angle'), 'Right angle = square corner'], [() => `<div class="kit-row">${angle(45, 10, 'A narrow corner')}${angle(90, 0, 'A right angle')}${angle(130, 10, 'A wide corner')}</div>`, 'narrow, right angle, wide']],
    questions: rng => {
      const deg = () => pick(rng, [20, 40, 65, 110, 155, 200, 250, 290]), tri = shuffleWith(['triangle', 'thin', 'right'], rng), four = shuffleWith(['kite', 'slope', 'odd', 'rectangle'], rng), from = shuffleWith([0, 15, 30, 50, 70, 100], rng).slice(0, 3);
      const list = shuffleWith([[tri[1], deg()], [tri[2], deg()], ...(rng() < .5 ? [[tri[0], deg()]] : [['kite', deg()]]), ['-', 0], rng() < .5 ? ['-', 1] : ['square', 45]], rng);
      return {
        together: [{ name: tri[0], deg: deg(), title: 'Look at the sides', steps: p => [sides(p), name(p)] }, { name: four[0], deg: deg(), title: 'Look at the sides', steps: p => [sides(p), name(p)] }, { options: shuffleWith([['one', 90], ['two', pick(rng, [40, 50, 60])], ['three', pick(rng, [120, 130, 140])]], rng), from, title: 'Look at the corners', steps: p => [square(p)] }],
        alone: [mineSides('corners-alone', { name: pick(rng, ['five', 'six', four[1]]), deg: deg() }), mineSquare('corners-alone-next', { name: pick(rng, ['right', 'rectangle', 'slope']), deg: deg() }), mineAll('corners-alone-last', { list })],
      };
    },
    tell: 'Tell a grown-up how you know that a shape is a triangle.', tellSoon: 'Tell a grown-up how many sides a triangle has.',
    parent: ['三条直边、合起来的就是三角形，转个方向、又细又长也是；四条直边是四边形；直角就是纸角那样的角。', '一个三角形转过来、尖朝下，还是三角形吗？', '还是，因为它还是三条直边，合起来的。'],
  });
})();

const AROUND = (() => {
  const { P, pick, int, until, write, paint, alone, draw, eq, lesson } = KIT;
  const INK = '#1d2f3f', FILL = '#9bd3ee';
  // pts: the corners. names: what stands at every side, '' for nothing. lit: a side that is coloured
  const shape = (pts, names, lit = []) => { const w = Math.max(...pts.map(p => p[0])), h = Math.max(...pts.map(p => p[1])), mid = [w / 2, h / 2], X = 74, Y = 34; return P.pic(w + 2 * X, h + 2 * Y, `<path d="M${pts.map(([x, y]) => `${x + X} ${y + Y}`).join('L')}Z" fill="${FILL}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + pts.map((p, i) => { const q = pts[(i + 1) % pts.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], n = [q[1] - p[1], p[0] - q[0]], l = Math.hypot(...n), side = Math.sign((m[0] - mid[0]) * n[0] + (m[1] - mid[1]) * n[1]) || 1, off = Math.abs(n[0]) > Math.abs(n[1]) ? 38 : 20; return (lit.includes(i) ? `<path d="M${p[0] + X} ${p[1] + Y}L${q[0] + X} ${q[1] + Y}" stroke="#b4501a" stroke-width="8" stroke-linecap="round"/>` : '') + `<text class="side" x="${(m[0] + X + side * n[0] / l * off).toFixed(1)}" y="${(m[1] + Y + side * n[1] / l * off + 8).toFixed(1)}" font-size="23" font-weight="700" text-anchor="middle" fill="${INK}">${names[i]}</text>`; }).join('')); };
  const cm = n => typeof n === 'number' ? `${n} cm` : n, BOX = (w, h) => [[0, 0], [w, 0], [w, h], [0, h]];
  const box = (a, b) => { const k = 190 / Math.max(a, b * 1.5); return BOX(Math.round(a * k), Math.round(b * k)); }, TRI = [[20, 130], [190, 130], [130, 0]];
  const total = p => p.sides.reduce((x, y) => x + y), adding = p => `${p.sides.join(' + ')} = ${total(p)}`;
  const pts = p => p.kind === 'triangle' ? TRI : p.kind === 'four' ? [[0, 20], [170, 0], [205, 125], [35, 140]] : box(p.sides[0], p.sides[1]);
  // What is written at the sides of the question: only two of a rectangle, only one of a square
  const given = p => p.sides.map((s, i) => p.kind === 'rectangle' && i > 1 || p.kind === 'square' && i > 0 ? '' : cm(s));
  const picture = (p, full, lit) => draw(shape(pts(p), full ? p.sides.map(cm) : given(p), lit), 'A shape with the length of its sides');
  const slips = p => { const [a, b] = p.sides; return [...(p.kind === 'rectangle' ? [[a + b, 'around-err-two'], [a * b, 'around-err-times'], [2 * a + b, 'around-err-one-missing'], [a + 2 * b, 'around-err-one-missing']] : p.kind === 'square' ? [[a, 'around-err-one-side'], [2 * a, 'around-err-two'], [a * a, 'around-err-times'], [3 * a, 'around-err-one-missing']] : p.sides.map(s => [total(p) - s, 'around-err-one-missing'])), [total(p) + 1, 'around-err-close'], [total(p) - 1, 'around-err-close']]; };
  const ALL = { help: 'around-help-all', told: 'around-told-all', unit: ' cm' };
  const all = p => write('around-step-all', total(p), slips(p), 'around-err-all', { ...ALL, look: (help, done) => picture(p, help, done ? [0, 1, 2, 3].slice(0, p.sides.length) : []) + (help ? `<p class="kit-line-sum">${eq(done ? adding(p) : `${p.sides.join(' + ')} = ?`)}</p>` : '') });
  const opposite = p => write('around-step-opposite', p.sides[0], [[p.sides[1], 'around-err-other-side']], 'around-err-opposite', { help: 'around-help-opposite', told: 'around-told-opposite', unit: ' cm', look: (help, done) => draw(shape(pts(p), [cm(p.sides[0]), cm(p.sides[1]), done ? cm(p.sides[2]) : '?', ''], help ? [0, 2] : [2]), 'A rectangle with one side to find') });
  const make = p => paint('around-step-square', { rows: 7, cols: 10, want: [p.sides[0], p.sides[0]], field: 'square' }, (r, c) => r === c ? 'around-err-size' : 'around-err-square', { help: 'around-help-square', told: 'around-told-square' });
  const NAME = { rectangle: 'This is a rectangle.', square: 'This is a square.', triangle: '', four: '' };
  const mine = (say, p) => ({ ...p, step: () => alone(say, `${NAME[p.kind]} How far is it all the way around?`.trim(), total(p), slips(p), 'around-err-all', { ...ALL, noPad: true, look: help => picture(p, help), explain: [`It has ${p.sides.length} sides.`, `${eq(adding(p))}, so it is ${total(p)}\u00a0cm.`] }) });
  const TITLE = 'How far is it all the way around?';
  return lesson({
    id: 'around', name: 'All the way around', zh: '周长：一圈有多长', helps: ['mt_wE7-Gs9ENL', 'mt_iQYPw8bMfN'],
    card: ['#fde3c8', `<rect x="36" y="30" width="88" height="50" fill="#9bd3ee" stroke="#1d2f3f" stroke-width="4"/><path d="M26 92V20H134V92H44" fill="none" stroke="#b4501a" stroke-width="5" stroke-dasharray="9 7"/><path d="M54 83L42 92L54 101" fill="none" stroke="#b4501a" stroke-width="5"/>`],
    lines: {
      'watch-0': 'An ant walks all the way around this shape. How far does it go? We add all the sides.',
      'watch-1': 'Four and six and five make fifteen. So it is fifteen centimetres all the way around.',
      'watch-2': 'This is a rectangle. Only two sides have a number.',
      'watch-3': 'In a rectangle, sides across from each other are the same length. Now every side has a number.',
      'watch-4': 'Eight and five and eight and five make twenty-six. The ant walks along four sides, not two.',
      'watch-5': 'A square has four sides that are all the same. So this is six and six and six and six. That is twenty-four. Next, we will do some together.',
      'step-all': '*How far is it all the way around? Add every side.',
      'err-two': 'That is only two sides. The ant has to come back to where it started.',
      'err-times': 'You multiplied. To go around, add the sides.',
      'err-one-missing': 'One side is missing. Go around with your finger, and add every side.',
      'err-one-side': 'That is only one side. How many sides are there?',
      'err-close': 'You are very close. Add the sides again.',
      'err-all': 'Start at one corner. Add each side until you are back.',
      'help-all': 'Every side has its number now. Add them all.',
      'told-all': 'Here are all the sides, added together.',
      'step-opposite': '*Look at the orange side. It has no number. *How long is it?',
      'err-other-side': 'That is the side next to it. Look at the side across from it.',
      'err-opposite': 'Which side has the same length as this one?',
      'help-opposite': 'The two orange sides are across from each other. They are the same length.',
      'told-opposite': 'It is as long as the side across from it.',
      'step-square': '*Draw this square. Every box is one centimetre.',
      'err-square': 'A square has four sides that are all the same. Are yours all the same?',
      'err-size': 'You drew a square, but it is not the right size. Count the boxes along one side.',
      'help-square': 'Start in the top corner. Go just as many boxes down as you go across.',
      'told-square': 'This is the square. All four sides are the same.',
      'alone': 'Now try one by yourself. Add all the sides.',
      'alone-next': 'Here is another one. Not every side has a number. *Think of how long the others are.',
      'alone-last': 'Here is the last one. Only one side has a number.',
      'end': 'All done for today. Tell a grown-up how you find out how far it is around a rectangle.',
      'end-soon': 'Good try today. Tell a grown-up what the ant did.',
    },
    watch: [[() => draw(shape(TRI, [6, 5, 4].map(cm), [0, 1, 2]), 'A triangle'), '4 cm, 6 cm, 5 cm'], [() => draw(shape(TRI, [6, 5, 4].map(cm), [0, 1, 2]), 'A triangle'), '4 + 6 + 5 = 15 cm'], [() => draw(shape(box(8, 5), ['8 cm', '5 cm', '', '']), 'A rectangle'), 'Two sides have a number'], [() => draw(shape(box(8, 5), ['8 cm', '5 cm', '8 cm', '5 cm'], [0, 2]), 'A rectangle'), 'Across from each other: the same'], [() => draw(shape(box(8, 5), ['8 cm', '5 cm', '8 cm', '5 cm'], [0, 1, 2, 3]), 'A rectangle'), '8 + 5 + 8 + 5 = 26 cm'], [() => draw(shape(box(6, 6), Array(4).fill('6 cm'), [0, 1, 2, 3]), 'A square'), '6 + 6 + 6 + 6 = 24 cm']],
    questions: rng => {
      const rect = (ban = []) => until(() => { const a = int(rng, 6, 14), b = int(rng, 3, 9); return a > b + 1 && !ban.includes(a) && !(a === 8 && b === 5) ? { kind: 'rectangle', sides: [a, b, a, b] } : null; }), first = rect(), s1 = pick(rng, [3, 4, 5, 6]), s2 = pick(rng, [7, 8, 9, 10]), sq = s => ({ kind: 'square', sides: [s, s, s, s] });
      const tri = until(() => { const s = [int(rng, 7, 12), int(rng, 6, 9), int(rng, 4, 8)]; return new Set(s).size === 3 && s[0] < s[1] + s[2] && s[0] > s[1] ? s : null; });
      return {
        together: [{ kind: 'triangle', sides: tri, title: TITLE, steps: p => [all(p)] }, { ...first, title: 'A rectangle', steps: p => [opposite(p), all(p)] }, { ...sq(s1), title: `A square with sides of ${s1} cm`, steps: p => [make(p), all(p)] }],
        alone: [mine('around-alone', { kind: 'four', sides: [int(rng, 7, 10), int(rng, 5, 6), int(rng, 7, 10), int(rng, 5, 8)] }), mine('around-alone-next', rect([first.sides[0]])), mine('around-alone-last', sq(s2))],
      };
    },
    tell: 'Tell a grown-up how you find out how far it is around a rectangle.', tellSoon: 'Tell a grown-up what the ant did.',
    parent: ['周长就是绕一圈有多长，把每条边都加起来；长方形只标两条边，对面的边一样长。', '长 8 厘米、宽 5 厘米的长方形，一圈多长？', '四条边都要加：8 加 5 加 8 加 5，是 26 厘米；只加 8 和 5 就少了两条边。'],
  });
})();

const FACTS = (() => {
  const { P, pick, int, write, alone, draw, eq, lesson, text } = KIT;
  // rows of dots. first: so many are blue, the others yellow. gone: so many of the last rows are crossed out
  const grid = (rows, each, first = rows, gone = 0) => { const S = rows > 8 ? 21 : 25, all = [...Array(rows).keys()]; return P.pic(each * S + 8, rows * S + 8, all.map(y => [...Array(each).keys()].map(x => `<circle class="dot" cx="${4 + (x + .5) * S}" cy="${4 + (y + .5) * S}" r="${S * .36}" fill="${y < first ? '#9bd3ee' : '#f7c948'}" stroke="#1d2f3f" stroke-width="2"/>`).join('') + (y >= rows - gone ? `<path d="M2 ${4 + (y + .5) * S}H${each * S + 6}" stroke="#b4501a" stroke-width="5"/>` : '')).join('')); };
  const show = (...a) => draw(grid(...a), 'Rows of dots');
  const X = (a, b, c) => eq(`${a} × ${b}${c === undefined ? '' : ` = ${c}`}`);
  const base = p => ({ 4: 2, 8: 4, 9: 10 })[p.k];
  const near = (want, slips) => [...slips, [want + 1, 'facts-err-close'], [want - 1, 'facts-err-close'], [want + 2, 'facts-err-close'], [want - 2, 'facts-err-close']];
  const easy = p => { const b = base(p); return write({ 4: 'facts-step-two', 8: 'facts-step-four', 9: 'facts-step-ten' }[p.k], b * p.n, near(b * p.n, [[b + p.n, 'facts-err-added'], [(b - 1) * p.n, 'facts-err-row'], [(b + 1) * p.n, 'facts-err-row']]), 'facts-err-count', { sum: `${b} × ${p.n} = `, help: 'facts-help-count', told: 'facts-told-easy', look: () => show(b, p.n) }); };
  const slips = p => { const b = base(p) * p.n, want = p.k * p.n; return near(want, p.k === 9 ? [[b, 'facts-err-still-ten'], [b - 1, 'facts-err-one-dot'], [b + p.n, 'facts-err-plus'], [9 + p.n, 'facts-err-added']] : [[b, 'facts-err-half'], [b + p.n, 'facts-err-one-row'], [b + 2, 'facts-err-plus-two'], [p.k + p.n, 'facts-err-added']]); };
  const picture = (p, done) => p.k === 9 ? show(10, p.n, 10, 1) : show(p.k, p.n, p.k / 2);
  const hard = p => write(p.k === 9 ? 'facts-step-less' : 'facts-step-double', p.k * p.n, slips(p), p.k === 9 ? 'facts-err-less' : 'facts-err-double', { sum: `${p.k} × ${p.n} = `, help: p.k === 9 ? 'facts-help-less' : 'facts-help-double', told: p.k === 9 ? 'facts-told-less' : 'facts-told-double', look: (help, done) => picture(p) + `<p class="kit-line-sum">${X(base(p), p.n, base(p) * p.n)}${help ? `, ${eq(p.k === 9 ? `${10 * p.n} − ${p.n}${done ? ` = ${9 * p.n}` : ' = ?'}` : `${base(p) * p.n} + ${base(p) * p.n}${done ? ` = ${p.k * p.n}` : ' = ?'}`)}` : ''}</p>` });
  const mine = (say, p) => ({ ...p, step: () => alone(say, `What is ${eq(`${p.k} × ${p.n}`)}?`, p.k * p.n, slips(p), p.k === 9 ? 'facts-err-less' : 'facts-err-double', { sum: `${p.k} × ${p.n} = `, help: p.k === 9 ? 'facts-help-less' : 'facts-help-double', told: p.k === 9 ? 'facts-told-less' : 'facts-told-double', look: help => help ? picture(p) : '', explain: [X(base(p), p.n, base(p) * p.n), p.k === 9 ? `Take one ${p.n} away: ${eq(`${10 * p.n} − ${p.n} = ${9 * p.n}`)}` : `Double it: ${eq(`${base(p) * p.n} + ${base(p) * p.n} = ${p.k * p.n}`)}`] }) });
  return lesson({
    id: 'facts', name: 'Tables from easy ones', zh: '乘法口诀：从会的推出不会的', helps: ['times3and4', 'times6to9', 'mt_K5jM7vlVhA', 'mt_Lb2ZnMdkYR', 'mt_w6MxaaoMXZ'],
    card: ['#fdeeb5', `${text(80, 48, '2 × 7 = 14', 25)}${text(80, 86, '4 × 7 = ?', 25)}`],
    lines: {
      'watch-0': 'You do not have to know every times table. You can make a hard one from an easy one.',
      'watch-1': 'Two rows of seven make fourteen. That is easy.',
      'watch-2': 'Four rows are two rows and two rows. So we double it. Fourteen and fourteen make twenty-eight.',
      'watch-3': 'Now nine rows of six. Ten rows are easy. Ten times six is sixty.',
      'watch-4': 'Nine rows are one row less. So we take one six away. Sixty take away six is fifty-four.',
      'watch-5': 'For eight rows, double two times. Two rows, four rows, eight rows. Next, we will do some together.',
      'step-two': 'We want four rows. Start with two rows. *How many dots are there?',
      'step-four': 'We want eight rows. Start with four rows. *How many dots are there?',
      'step-ten': 'We want nine rows. Start with ten rows. *How many dots are there?',
      'err-added': 'You added the two numbers. These are rows, so count on row by row.',
      'err-row': 'You are one row out. Count the rows again.',
      'err-close': 'You are very close. Work it out once more.',
      'err-count': 'Every row has the same number of dots. Count on by that number.',
      'help-count': 'Put your finger on the first row and say how many. Then go on, one row at a time.',
      'told-easy': 'Here is the easy one. We will use it now.',
      'step-double': 'Now there are two times as many rows. *How many dots are there altogether?',
      'err-half': 'That is only the blue part. The yellow part has just as many.',
      'err-one-row': 'That is only one more row. We want the same number of rows again.',
      'err-plus-two': 'Double does not mean two more. It means the same number again.',
      'err-double': 'Take the easy one, and add the same number again.',
      'help-double': 'The blue part and the yellow part are the same. Add them.',
      'told-double': 'The easy one two times. That is the answer.',
      'step-less': 'Now we want one row less. *How many dots are in nine rows?',
      'err-still-ten': 'Those are ten rows. We want one row less.',
      'err-one-dot': 'You took away one dot. Take away one row.',
      'err-plus': 'That is one row more. Nine rows are one row less than ten.',
      'err-less': 'Start with ten rows. Then take one row away.',
      'help-less': 'One row is crossed out. Take that many dots away.',
      'told-less': 'Ten rows, and then one row less. That is the answer.',
      'alone': 'Now try one by yourself. Four rows are two rows and two rows.',
      'alone-next': 'Here is another one. Nine rows are one row less than ten rows.',
      'alone-last': 'Here is the last one. Eight rows are four rows and four rows.',
      'end': 'All done for today. Tell a grown-up how you find nine times a number.',
      'end-soon': 'Good try today. Tell a grown-up what double means.',
    },
    watch: [[() => show(4, 7), '4 × 7 = ?'], [() => show(2, 7), '2 × 7 = 14'], [() => show(4, 7, 2), '14 + 14 = 28, so 4 × 7 = 28'], [() => show(10, 6), '10 × 6 = 60'], [() => show(10, 6, 10, 1), '60 − 6 = 54, so 9 × 6 = 54'], [() => show(8, 3, 4), '2 × 3 = 6, 4 × 3 = 12, 8 × 3 = 24']],
    questions: rng => {
      const f = shuffleWith([3, 5, 6, 8, 9], rng), t = shuffleWith([3, 4, 5, 7, 8], rng), e = shuffleWith([4, 5, 6, 7, 9], rng), q = (k, n) => ({ k, n, title: `${k} × ${n}`, steps: p => [easy(p), hard(p)] });
      return { together: [q(4, f[0]), q(9, t[0]), q(8, e[0])], alone: [mine('facts-alone', { k: 4, n: f[1] }), mine('facts-alone-next', { k: 9, n: t[1] }), mine('facts-alone-last', { k: 8, n: e[1] })] };
    },
    tell: 'Tell a grown-up how you find nine times a number.', tellSoon: 'Tell a grown-up what double means.',
    parent: ['不会背也能推：4 倍是 2 倍再翻倍，8 倍是 4 倍再翻倍，9 倍是 10 倍少一份。', '9 乘 6 忘了，怎么算出来？', '先算 10 乘 6 是 60，再减一个 6，是 54。'],
  });
})();

const STORIES = (() => {
  const { P, pick, int, until, choose, write, alone, draw, eq, lesson } = KIT;
  const BLUE = P.SKY, YELLOW = P.SUN, DO = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
  // long: the one with more. small, more: the two parts of the long bar. '?' for what is not known
  const two = (long, short, small, more, whole) => P.bars([{ name: long, parts: whole === undefined ? [[3, BLUE, small], [1.4, YELLOW, more]] : [[4.4, BLUE, whole]] }, { name: short, parts: [[3, BLUE, small], ...(whole === undefined ? [] : [[1.4, YELLOW, more, true]])] }]);
  const groups = (n, each) => P.bars([{ parts: Array(n).fill([1, BLUE, each]) }]), sum = (a, b) => P.bars([{ parts: [[1, BLUE, a], [1, YELLOW, b]] }]);
  const KIND = {
    more: p => ({ text: `${p.x} has ${p.a} ${p.thing}. ${p.y} has ${p.b} more than ${p.x}. How many ${p.thing} does ${p.y} have?`, op: '+', right: two(p.y, p.x, p.a, p.b), wrong: two(p.x, p.y, '?', p.b, p.a) }),
    less: p => ({ text: `${p.x} has ${p.a} ${p.thing}. That is ${p.b} more than ${p.y} has. How many ${p.thing} does ${p.y} have?`, op: '−', right: two(p.x, p.y, '?', p.b, p.a), wrong: two(p.y, p.x, p.a, p.b) }),
    many: p => ({ text: `There are ${p.a} ${p.box}. Every ${p.one} has ${p.b} ${p.thing}. How many ${p.thing} are there altogether?`, op: '×', right: groups(p.a, p.b), wrong: sum(p.a, p.b) }),
    gap: p => ({ text: `${p.x} has ${p.a} ${p.thing}. ${p.y} has ${p.b}. How many more does ${p.x} have than ${p.y}?`, op: '−', right: two(p.x, p.y, p.b, '?', p.a) }),
    share: p => ({ text: `${p.a} ${p.thing} are shared by ${p.b} children. Each child gets the same number. How many does one child get?`, op: '÷', right: groups(p.b, '?') }),
  };
  const slipOf = { more: 'stories-err-more', less: 'stories-err-less', many: 'stories-err-many', gap: 'stories-err-gap', share: 'stories-err-share' };
  const story = p => KIND[p.kind](p), worth = p => DO[story(p).op](p.a, p.b), said = p => `${p.a} ${story(p).op} ${p.b}`;
  const small = (pic, name) => P.svg(pic, name);
  const paint = p => { const s = story(p), at = p.first ? ['a', 'b'] : ['b', 'a'], options = [[at[0], small(s.right, 'A drawing')], [at[1], small(s.wrong, 'A drawing')]].sort((x, y) => x[0] < y[0] ? -1 : 1); return choose('stories-step-draw', options, at[0], [], slipOf[p.kind], { help: 'stories-help-draw', told: 'stories-told-draw', wide: true, look: () => '' }); };
  const others = p => Object.keys(DO).filter(o => o !== story(p).op && (o !== '÷' || p.a % p.b === 0));
  const sumStep = p => choose('stories-step-sum', ['+', '−', '×'].map(o => [o, `${p.a} ${o} ${p.b}`]), story(p).op, [], 'stories-err-sum', { help: { '+': 'stories-help-plus', '−': 'stories-help-minus', '×': 'stories-help-times' }[story(p).op], told: 'stories-told-sum', look: () => draw(story(p).right, 'The story as a drawing') });
  const slips = (p, want) => [...others(p).map(o => [DO[o](p.a, p.b), slipOf[p.kind]]), [want + 1, 'stories-err-close'], [want - 1, 'stories-err-close'], [want + 10, 'stories-err-close'], [want - 10, 'stories-err-close']];
  const work = p => write('stories-step-work', worth(p), slips(p, worth(p)), 'stories-err-work', { sum: `${said(p)} = `, help: 'stories-help-work', told: 'stories-told-work', look: () => draw(story(p).right, 'The story as a drawing') });
  const mine = (say, p) => ({ ...p, step: () => alone(say, story(p).text, worth(p), slips(p, worth(p)), slipOf[p.kind], { help: 'stories-help-picture', told: 'stories-told-work', look: help => help ? draw(story(p).right, 'The story as a drawing') : '', explain: [{ more: `${p.y} has more, so add.`, less: `${p.y} has fewer, so take away.`, gap: 'Find the difference, so take away.', share: 'Share into equal groups, so divide.', many: 'Equal groups, so multiply.' }[p.kind], eq(`${said(p)} = ${worth(p)}`)] }) });
  return lesson({
    id: 'stories', name: 'Draw the story', zh: '应用题：先画图再列式', minutes: 9, helps: ['moreThan', 'gainLose', 'sumAndGap', 'mt_VAWV_l7J0D', 'mt_3JgrHY221M', 'mt_XuHmIn2xje'],
    card: ['#cfe9f5', `<rect x="22" y="26" width="76" height="24" rx="5" fill="#9bd3ee" stroke="#1d2f3f" stroke-width="4"/><rect x="98" y="26" width="38" height="24" rx="5" fill="#f7c948" stroke="#1d2f3f" stroke-width="4"/><rect x="22" y="60" width="76" height="24" rx="5" fill="#9bd3ee" stroke="#1d2f3f" stroke-width="4"/>`],
    lines: {
      'watch-0': 'Ruby has twenty shells. Max has six more than Ruby. How many does Max have? First, we draw it.',
      'watch-1': 'This is the bar for Ruby. The bar for Max is longer, because Max has more.',
      'watch-2': 'Max has the same as Ruby, and six more. So we add. Twenty and six make twenty-six.',
      'watch-3': 'Now read with care. Ben has twenty shells. That is six more than Grace has.',
      'watch-4': 'The story says more, but who has more? Ben does. So the bar for Grace is shorter.',
      'watch-5': 'So we take away. Twenty take away six is fourteen. The drawing tells us what to do. Next, we will do some together.',
      'step-draw': 'Read the story. *Which drawing fits?',
      'err-more': 'Read it again. *Who has more? *That one gets the longer bar.',
      'err-less': 'The story says more, but who has more? Read who the story is asking about.',
      'err-many': 'There are many groups, and each group has the same number. It is not just two numbers put together.',
      'help-draw': 'Say the story with your finger on the bars. Which one is right?',
      'told-draw': 'This drawing fits the story.',
      'step-sum': 'Now look at the drawing. *Which sum do we need?',
      'err-sum': 'Look at the drawing. What do we know, and what do we want to find out?',
      'help-plus': 'We know both parts, and we want the whole long bar. So we put them together.',
      'help-minus': 'We know the whole long bar, and we want a part of it. So something goes away.',
      'help-times': 'There are equal groups. So we count one group again and again.',
      'told-sum': 'This is the sum that fits the drawing.',
      'step-work': 'Good. *Now work it out.',
      'err-close': 'You are very close. Work it out once more.',
      'err-work': 'Look at the sum again, and work it out step by step.',
      'help-work': 'Break it into easy parts, or count on.',
      'told-work': 'Here is the answer. The drawing and the sum go together.',
      'alone': 'Now try one by yourself. Read the story, and draw it in the box.',
      'alone-next': 'Here is another one. Think of who has more.',
      'alone-last': 'Here is the last one. Draw the groups first.',
      'err-gap': 'We want to know how many more. Find the part that only the longer bar has.',
      'err-share': 'Everything is shared into equal groups. How many go into each one?',
      'help-picture': 'Here is a drawing of the story. Which part do we want to find out?',
      'end': 'All done for today. Tell a grown-up why you draw the story first.',
      'end-soon': 'Good try today. Tell a grown-up a story about who has more.',
    },
    watch: [[() => draw(P.bars([{ name: 'Ruby', parts: [[3, BLUE, 20], [1.4, ['none', 'none'], ' ']] }]), 'One bar'), 'Max has 6 more than Ruby.'], [() => draw(two('Max', 'Ruby', 20, 6), 'Two bars'), 'Max: the longer bar'], [() => draw(two('Max', 'Ruby', 20, 6), 'Two bars'), '20 + 6 = 26'], [() => draw(P.bars([{ name: 'Ben', parts: [[4.4, BLUE, 20]] }]), 'One bar'), 'Ben has 6 more than Grace.'], [() => draw(two('Ben', 'Grace', '?', 6, 20), 'Two bars'), 'Grace: the shorter bar'], [() => draw(two('Ben', 'Grace', 14, 6, 20), 'Two bars'), '20 − 6 = 14']],
    questions: rng => {
      const names = shuffleWith(LESSON_NAMES, rng), things = shuffleWith(['stickers', 'marbles', 'shells', 'cards', 'stamps'], rng), who = i => ({ x: names[i * 2], y: names[i * 2 + 1], thing: things[i] }), first = rng() < .5, packs = pick(rng, [['bags', 'bag'], ['boxes', 'box'], ['jars', 'jar']]), pack = { box: packs[0], one: packs[1], thing: pick(rng, ['pencils', 'apples', 'buttons']) };
      const [m, k] = until(() => { const [m, k] = [int(rng, 3, 5), int(rng, 6, 9)]; return m !== k ? [m, k] : null; }), title = p => story(p).text, whole = p => ({ ...p, title: title(p), steps: p => [paint(p), sumStep(p), work(p)] });
      const gap = rng() < .5 ? { kind: 'gap', ...who(3), a: int(rng, 31, 59), b: int(rng, 12, 27) } : { kind: 'less', ...who(3), a: int(rng, 41, 69), b: int(rng, 12, 27) }, child = int(rng, 3, 5);
      return { together: [whole({ kind: 'more', ...who(0), a: int(rng, 24, 48), b: int(rng, 7, 15), first }), whole({ kind: 'less', ...who(1), a: int(rng, 31, 58), b: int(rng, 7, 15), first: !first }), whole({ kind: 'many', ...pack, a: m, b: k, first: rng() < .5 })],
        alone: [mine('stories-alone', { kind: 'more', ...who(2), a: int(rng, 25, 58), b: int(rng, 13, 28) }), mine('stories-alone-next', gap), mine('stories-alone-last', { kind: 'share', thing: things[4], a: child * int(rng, 6, 9), b: child })] };
    },
    tell: 'Tell a grown-up why you draw the story first.', tellSoon: 'Tell a grown-up a story about who has more.',
    parent: ['应用题先画两根条：谁多谁长；看图再决定加、减还是乘，不是看见 more 就加。', '「Ben 有 20 个，比 Grace 多 6 个」，谁的条长？算 Grace 用加还是减？', 'Ben 的长，Grace 少，所以用减：20 减 6。'],
  });
})();

const GRAPHS = (() => {
  const { P, pick, int, until, write, paint, alone, draw, eq, lesson } = KIT;
  const show = (p, tell) => draw(p.icons ? P.pictograph(p.theme, p.cats, p.values, p.each, tell ? p.cats.slice(0, p.many) : []) : P.columns(p.theme, p.cats, p.values, p.each, tell ? p.cats.slice(0, p.many) : []), 'A graph');
  // The second help: how to read it, not the number. A line from the top of the bar to the side, or how to count on
  const guide = (p, i) => {
    if (p.icons) return `${show(p)}<p class="kit-line-sum">${p.each}, ${2 * p.each}, ${3 * p.each} …</p>`;
    const graph = P.columns(p.theme, p.cats, p.values, p.each), top = Math.ceil((Math.max(...p.values) + 1) / p.each) * p.each, y = 266 - p.values[i] / top * 220;
    return draw({ ...graph, body: `${graph.body}<path class="guide" d="M52 ${y}H${84 + i * 104 + 32}" stroke="#b4501a" stroke-width="5" stroke-dasharray="9 7"/>` }, 'A graph');
  };
  const cap = s => s[0].toUpperCase() + s.slice(1), unit = p => ` ${p.theme.unit}`, v = p => p.values;
  const near = (p, want, more = []) => [...more, [want + p.each, 'graphs-err-line'], [want - p.each, 'graphs-err-line']];
  const scale = p => write('graphs-step-scale', p.each, [[1, 'graphs-err-ones']], 'graphs-err-scale', { sum: 'Every line: + ', help: 'graphs-help-scale', told: 'graphs-told-scale', look: () => show(p) });
  const key = p => write('graphs-step-key', p.each, [[1, 'graphs-err-one-picture']], 'graphs-err-key', { sum: 'One picture = ', help: 'graphs-help-key', told: 'graphs-told-key', look: () => show(p) });
  const READ = p => p.icons ? { help: 'graphs-help-pictures', told: 'graphs-told-pictures' } : { help: 'graphs-help-read', told: 'graphs-told-read' };
  const readSlips = (p, i) => near(p, v(p)[i], [[v(p)[i] / p.each, p.icons ? 'graphs-err-pictures' : 'graphs-err-count-lines'], ...v(p).flatMap((x, k) => k === i ? [] : [[x, 'graphs-err-other']])]);
  const read = (p, i = 0, say = p.icons ? 'graphs-step-pictures' : 'graphs-step-read') => write(say, v(p)[i], readSlips(p, i), 'graphs-err-read', { ...READ(p), sum: `${cap(p.cats[i])}: `, look: (help, done) => help && !done ? guide(p, i) : show(p, done) });
  const diffSlips = p => { const [a, b] = v(p); return [[a + b, 'graphs-err-added'], [a, 'graphs-err-one-column'], [b, 'graphs-err-one-column'], [Math.abs(a - b) / p.each, 'graphs-err-count-lines']]; };
  const differ = p => write('graphs-step-more', Math.abs(v(p)[0] - v(p)[1]), diffSlips(p), 'graphs-err-more', { help: 'graphs-help-more', told: 'graphs-told-more', sum: `${Math.max(...v(p).slice(0, 2))} − ${Math.min(...v(p).slice(0, 2))} = `, look: () => show(p, true) });
  // The bar of one more day, to draw. p.more: the day and how many boxes high
  const bar = p => paint('graphs-step-bar', { rows: 6, cols: 1, want: [p.more.high, 1], up: true, field: 'tower', side: [6, 5, 4, 3, 2, 1].map(n => n * p.each) }, r => r === p.more.high * p.each ? 'graphs-err-bar-ones' : 'graphs-err-bar', { help: 'graphs-help-bar', told: 'graphs-told-bar', note: 'Slide up from the bottom, or tap the top box.', look: () => `<p class="kit-line-sum">${eq(`${p.more.day}: ${p.more.high * p.each}${unit(p)}`)}</p>` });
  const mine = (say, p, ask) => ({ ...p, step: () => ask === 'read'
    ? alone(say, `How many${unit(p)} does the graph show for ${cap(p.cats[0])}?`, v(p)[0], readSlips(p, 0), 'graphs-err-read', { ...READ(p), noPad: true, look: (help, done) => help && !done ? guide(p, 0) : show(p, done), explain: p.icons ? [`One picture is ${p.each}${unit(p)}.`, eq(`${v(p)[0] / p.each} × ${p.each} = ${v(p)[0]}`)] : [`The lines go up in ${p.each}s.`, `${cap(p.cats[0])} goes up to ${v(p)[0]}.`] })
    : alone(say, `How many${unit(p)} are there for ${cap(p.cats[0])} and ${cap(p.cats[1])} together?`, v(p)[0] + v(p)[1], [[v(p)[0], 'graphs-err-one-only'], [v(p)[1], 'graphs-err-one-only'], [Math.abs(v(p)[0] - v(p)[1]), 'graphs-err-minus'], [v(p).reduce((a, b) => a + b), 'graphs-err-all-of-them']], 'graphs-err-together', { help: 'graphs-help-together', told: 'graphs-told-together', noPad: true, look: help => show(p, help), explain: [`${cap(p.cats[0])}: ${v(p)[0]}. ${cap(p.cats[1])}: ${v(p)[1]}.`, eq(`${v(p)[0]} + ${v(p)[1]} = ${v(p)[0] + v(p)[1]}`)] }) });
  const THEMES = [{ title: 'Shells found', unit: 'shells', icon: 'shell', cats: ['Monday', 'Tuesday', 'Friday', 'Sunday'] }, { title: 'Apples picked', unit: 'apples', icon: 'apple', cats: ['Monday', 'Thursday', 'Friday', 'Saturday'] }, { title: 'Fish seen', unit: 'fish', icon: 'fish', cats: ['Tuesday', 'Wednesday', 'Saturday', 'Sunday'] }];
  const W = { theme: THEMES[0], cats: ['Monday', 'Tuesday', 'Friday'], values: [6, 10, 4], each: 2, many: 1 };
  return lesson({
    id: 'graphs', name: 'Read a graph', zh: '读图表：先看一格是几', helps: ['mt_c29FaCTNsx', 'mt_VhBH8wrFC6', 'mt_r8XnXwRA6g', 'mt_QpJydot2Kh'],
    card: ['#e6dcf0', `<path d="M34 18V92H140" fill="none" stroke="#1d2f3f" stroke-width="4"/><rect x="46" y="56" width="22" height="34" fill="#9bd3ee" stroke="#1d2f3f" stroke-width="3"/><rect x="78" y="30" width="22" height="60" fill="#f7c948" stroke="#1d2f3f" stroke-width="3"/><rect x="110" y="68" width="22" height="22" fill="#9ccf74" stroke="#1d2f3f" stroke-width="3"/>`],
    lines: {
      'watch-0': 'This is a graph. First read the title. It tells us what was counted.',
      'watch-1': 'Now look at the numbers at the side. They go up in twos, not in ones.',
      'watch-2': 'How many shells on Monday? Go to the top of the bar, and then across to the number. It is six.',
      'watch-3': 'This graph has pictures. The key at the bottom says that one picture means two shells.',
      'watch-4': 'Monday has three pictures. Count in twos. Two, four, six. So it is six shells.',
      'watch-5': 'How many more on Tuesday than on Monday? Ten take away six is four. Next, we will do some together.',
      'step-bar': 'Here is one more day. *Draw the bar for it.',
      'err-bar': 'Read the numbers at the side. The top of the bar must be at the right number.',
      'err-bar-ones': 'One box is more than one here. Read the numbers at the side.',
      'help-bar': 'Find the number at the side. Go up until the top of the bar is there.',
      'told-bar': 'The top of the bar is at the right number now.',
      'step-scale': 'Look at the numbers at the side. *How much do they go up from one line to the next?',
      'err-ones': 'They do not go up in ones. Read the first two numbers at the side.',
      'err-scale': 'Read two numbers next to each other. How far is it from one to the other?',
      'help-scale': 'Start at zero. What is the next number up?',
      'told-scale': 'The numbers at the side go up by this much every time.',
      'step-read': 'Now find the bar. *How many does it show?',
      'step-other': 'Now the next bar. *How many does it show?',
      'err-count-lines': 'You counted the lines. Every line is worth more than one.',
      'err-other': 'That is another bar. Look at the name under it.',
      'err-line': 'You are one line out. Go across from the top of the bar with your finger.',
      'err-read': 'Put your finger on the top of the bar. Then go across to the numbers.',
      'help-read': 'Follow the orange line from the top of the bar to the side. Which number is there?',
      'told-read': 'This is how many the bar shows.',
      'step-key': 'Look at the key at the bottom. *How many does one picture mean?',
      'err-one-picture': 'One picture means more than one here. Read the key.',
      'err-key': 'The key is at the bottom, next to a single picture.',
      'help-key': 'Read the number after the small picture at the bottom.',
      'told-key': 'The key tells us what one picture means.',
      'step-pictures': 'Now count the pictures in that row. *How many does the row show?',
      'err-pictures': 'You counted the pictures. Every picture means more than one.',
      'help-pictures': 'Go along the row, and count on for every picture. The first numbers are there for you.',
      'told-pictures': 'Count on for every picture. This is how many there are.',
      'step-more': 'Look at these two bars. *What is the difference between them?',
      'err-added': 'You added them. The difference tells us how many more there are.',
      'err-one-column': 'That is one of the bars. How far is it from one to the other?',
      'err-more': 'Take the smaller number away from the bigger one.',
      'help-more': 'Start at the smaller number, and count up to the bigger one.',
      'told-more': 'This is how many more there are.',
      'alone': 'Now try one by yourself. Look at the numbers at the side first.',
      'alone-next': 'Here is another one. Look at the key first.',
      'alone-last': 'Here is the last one. Read two bars, and put them together.',
      'err-one-only': 'That is only one of them. Read the other one too.',
      'err-minus': 'You found the difference. Together means that we add.',
      'err-all-of-them': 'You added every bar. We want only two of them.',
      'err-together': 'Read the two bars first. Then add the two numbers.',
      'help-together': 'The numbers stand over the two bars now. Add them.',
      'told-together': 'Here are both bars together.',
      'end': 'All done for today. Tell a grown-up what you look at first on a graph.',
      'end-soon': 'Good try today. Tell a grown-up what the title of a graph is for.',
    },
    watch: [[() => show(W), 'Shells found'], [() => show(W), '0, 2, 4, 6, 8 …'], [() => show(W, true), 'Monday: 6 shells'], [() => show({ ...W, icons: true }), '1 picture = 2 shells'], [() => show({ ...W, icons: true }), '2, 4, 6'], [() => show({ ...W, many: 2 }, true), '10 − 6 = 4']],
    questions: rng => {
      const themes = shuffleWith(THEMES, rng), each = shuffleWith([2, 5, 10], rng);
      const graph = (i, each, icons, many = 1) => until(() => { const theme = themes[i % 3], values = shuffleWith([1, 2, 3, 4, 5, 6], rng).slice(0, 3).map(n => n * each); return values[0] > each && values[0] / each !== each && Math.abs(values[0] - values[1]) !== values[1] ? { theme, cats: shuffleWith(theme.cats, rng).slice(0, 3).sort((a, b) => theme.cats.indexOf(a) - theme.cats.indexOf(b)), values, each, icons, many, title: theme.title } : null; });
      const another = p => ({ ...p, more: { day: p.theme.cats.find(c => !p.cats.includes(c)), high: until(() => { const n = int(rng, 2, 6); return n !== p.each && n * p.each !== p.values[0] ? n : null; }) } });
      return {
        together: [another({ ...graph(0, each[0], false), title: 'Read the graph', steps: p => [scale(p), read(p), bar(p)] }), { ...graph(1, each[1], true), title: 'Read the picture graph', steps: p => [key(p), read(p)] }, { ...graph(2, each[2], false, 2), title: 'Compare two bars', steps: p => [read(p), read(p, 1, 'graphs-step-other'), differ(p)] }],
        alone: [mine('graphs-alone', graph(1, each[2], false), 'read'), mine('graphs-alone-next', graph(2, each[0], true), 'read'), mine('graphs-alone-last', graph(0, each[1], false, 2), 'both')],
      };
    },
    tell: 'Tell a grown-up what you look at first on a graph.', tellSoon: 'Tell a grown-up what the title of a graph is for.',
    parent: ['先看标题，再看旁边的数一格是几；用图案的图，先看下面一个图案代表几个。', '一个图案代表 2 个贝壳，3 个图案是几个？', '2、4、6，是 6 个，不是 3 个。'],
  });
})();

const HOWLONG = (() => {
  const { P, pick, int, until, write, alone, draw, lesson } = KIT;
  const time = n => { const s = String(n); return s.length > 2 ? `${s.slice(0, -2)}:${s.slice(-2)}` : s; }; // 320 is written 3:20
  const at = t => P.digital(t), on = t => Math.ceil(t / 60) * 60, down = t => Math.floor(t / 60) * 60;
  const min = n => `${n} min`, hours = n => `${n} ${n === 1 ? 'hour' : 'hours'}`, typed = t => (Math.floor(t / 60) % 12 || 12) * 100 + t % 60;
  const line = (points, jumps) => draw(P.hops(points, jumps), 'Jumps from one time to the next');
  const TO = { sum: 'Minutes: ', help: 'howlong-help-to', told: 'howlong-told-to' };
  const parts = p => ({ first: on(p.from) - p.from, rest: p.to - down(p.to), whole: (down(p.to) - on(p.from)) / 60, all: p.to - p.from });
  // The line with what is known so far. known: how many jumps have their number
  const jumps = (p, known) => { const { first, rest, whole } = parts(p), mid = whole ? [on(p.from), down(p.to)] : [on(p.from)]; return line([p.from, ...mid, p.to].map((t, i, all) => p.end && i === all.length - 1 && known < 3 ? '?' : at(t)), [min(first), ...(whole ? [hours(whole)] : []), min(rest)].map((x, i) => i < known ? x : '?')); };
  const toHour = p => { const { first } = parts(p); return write('howlong-step-to', first, [[p.from % 60, 'howlong-err-past'], [first + 5, 'howlong-err-five'], [first - 5, 'howlong-err-five']], 'howlong-err-to', { ...TO, look: (help, done) => jumps(p, done ? 1 : 0) + (help ? draw(P.clock(p.from, false, true), 'The clock at the start') : '') }); };
  const after = p => { const { rest, first } = parts(p); return write('howlong-step-after', rest, [[first, 'howlong-err-first'], [rest + 5, 'howlong-err-five'], [rest - 5, 'howlong-err-five']], 'howlong-err-after', { sum: 'Minutes: ', help: 'howlong-help-after', told: 'howlong-told-after', look: (help, done) => jumps(p, done ? 2 + (p.kind === 'hours') : 1 + (p.kind === 'hours')) }); };
  const allSlips = p => { const { first, rest, all } = parts(p); return [[first, 'howlong-err-one-part'], [rest, 'howlong-err-one-part'], [Math.abs(p.to % 60 - p.from % 60), 'howlong-err-minus'], [all + 5, 'howlong-err-five'], [all - 5, 'howlong-err-five']]; };
  const together = p => write('howlong-step-all', parts(p).first + parts(p).rest, allSlips(p).filter(([v]) => v !== parts(p).all + 5 && v !== parts(p).all - 5 || p.kind !== 'hours'), 'howlong-err-all', { sum: p.kind === 'hours' ? `${hours(parts(p).whole)} and ` : '', unit: ' minutes', help: 'howlong-help-all', told: 'howlong-told-all', look: () => jumps(p, 3) });
  const whole = p => { const w = parts(p).whole; return write('howlong-step-hours', w, [[w + 1, 'howlong-err-hours'], [Math.floor(p.to / 60) % 12 || 12, 'howlong-err-clock']], 'howlong-err-hours', { sum: 'Hours: ', help: 'howlong-help-hours', told: 'howlong-told-hours', look: (help, done) => jumps(p, done ? 2 : 1) }); };
  const left = p => { const { first, rest, all } = parts(p); return write('howlong-step-left', rest, [[all, 'howlong-err-used'], [first, 'howlong-err-first']], 'howlong-err-left', { sum: `${all} − ${first} = `, help: 'howlong-help-left', told: 'howlong-told-left', look: (help, done) => jumps(p, done ? 2 : 1) }); };
  const endSlips = p => { const h = Math.floor(p.from / 60) % 12 || 12, { all } = parts(p); return [[h * 100 + p.from % 60 + all, 'howlong-err-sixty'], [h * 100 + p.to % 60, 'howlong-err-old-hour'], [typed(on(p.from)), 'howlong-err-stop']]; };
  const end = p => write('howlong-step-end', typed(p.to), endSlips(p), 'howlong-err-end', { help: 'howlong-help-end', told: 'howlong-told-end', look: (help, done) => jumps(p, done ? 3 : 2) });
  const mine = (say, p) => ({ ...p, step: () => {
    const { first, rest, whole, all } = parts(p), from = at(p.from), to = at(p.to);
    if (p.kind === 'minutes') return alone(say, `${p.what} starts at ${from} and ends at ${to}. How many minutes is that?`, all, allSlips(p), 'howlong-err-all', { unit: ' minutes', help: 'howlong-help-all', told: 'howlong-told-all', look: help => help ? jumps(p, 2) : '', explain: [`${from} to ${at(on(p.from))}: ${first} minutes.`, `${at(on(p.from))} to ${to}: ${rest} minutes.`, `<span class="eq">${first} + ${rest} = ${all}</span>`] });
    if (p.kind === 'noon') return alone(say, `${p.what} starts at ${from} am and ends at ${to} pm. How many hours is that?`, all / 60, [[Math.abs(p.from / 60 - (p.to / 60 - 12)), 'howlong-err-noon'], [all / 60 + 1, 'howlong-err-start'], [all / 60 - 1, 'howlong-err-hour-less'], [12 - p.from / 60, 'howlong-err-one-part'], [p.to / 60 - 12, 'howlong-err-one-part']], 'howlong-err-count-hours', { unit: ' hours', help: 'howlong-help-noon', told: 'howlong-told-noon', look: (help, done) => help ? line([`${from} am`, '12 noon', `${to} pm`], done ? [hours(12 - p.from / 60), hours(p.to / 60 - 12)] : ['?', '?']) : '', explain: [`From ${from} am to 12 noon: ${hours(12 - p.from / 60)}.`, `From 12 noon to ${to} pm: ${hours(p.to / 60 - 12)}.`, `<span class="eq">${12 - p.from / 60} + ${p.to / 60 - 12} = ${all / 60}</span>`] });
    return alone(say, `${p.what} starts at ${from} and takes ${all} minutes. When does it end?`, typed(p.to), endSlips(p), 'howlong-err-end', { help: 'howlong-help-end', told: 'howlong-told-end', look: (help, done) => help ? jumps(p, done ? 3 : 2) : '', explain: [`${from} to ${at(on(p.from))}: ${first} minutes.`, `<span class="eq">${all} − ${first} = ${rest}</span> minutes are left.`, `It ends at ${to}.`] });
  } });
  return lesson({
    id: 'howlong', name: 'How long does it take?', zh: '过了多久：先跳到整点', write: time, minutes: 8, helps: ['time', 'mt_4emC463IyW', 'mt_4m8BimI4G5', 'mt_iQYPw8bMfN'],
    card: ['#fde3c8', `<circle cx="40" cy="44" r="25" fill="#fffdf8" stroke="#1d2f3f" stroke-width="4"/><path d="M40 44V28M40 44L51 50" stroke="#1d2f3f" stroke-width="4" stroke-linecap="round"/><circle cx="120" cy="44" r="25" fill="#fffdf8" stroke="#1d2f3f" stroke-width="4"/><path d="M120 44V28M120 44V56" stroke="#1d2f3f" stroke-width="4" stroke-linecap="round"/><path d="M40 78Q80 108 118 80m-13 0l13 0l-1 13" fill="none" stroke="#b4501a" stroke-width="5"/>`],
    lines: {
      'watch-0': 'A film starts at three forty and ends at four twenty-five. How long is it?',
      'watch-1': 'First jump to the next full hour. From three forty to four o\'clock is twenty minutes.',
      'watch-2': 'Then jump from four o\'clock to the end. That is twenty-five minutes more.',
      'watch-3': 'Now put the two jumps together. Twenty and twenty-five make forty-five minutes.',
      'watch-4': 'When it is longer, there is a jump of full hours in the middle.',
      'watch-5': 'An hour has sixty minutes, not a hundred. So we always stop at the full hour. Next, we will do some together.',
      'step-to': '*First jump to the next full hour. *How many minutes is that?',
      'err-past': 'Those are the minutes that have gone by. How many are left until the full hour?',
      'err-five': 'You are five minutes out. Count in fives once more.',
      'err-to': 'Count in fives, from the start to the full hour.',
      'help-to': 'Look at the clock. Count in fives from the long hand up to twelve.',
      'told-to': 'This is the first jump, up to the full hour.',
      'step-after': '*Now jump from the full hour to the end. *How many minutes is that?',
      'err-first': 'That is the first jump. Now we want the last one.',
      'err-after': 'Start at the full hour. The minutes of the end time tell you how far it is.',
      'help-after': 'At the full hour there are zero minutes. How many are there at the end?',
      'told-after': 'This is the jump after the full hour.',
      'step-all': '*Put the minutes of the jumps together. *How many minutes is that?',
      'err-one-part': 'That is only one of the jumps. Add the other one.',
      'err-minus': 'Do not take the minutes away from each other. Jump over the full hour, and add.',
      'err-all': 'Add the minutes before the full hour and the minutes after it.',
      'help-all': 'Look at the numbers over the jumps. Add the minutes.',
      'told-all': 'Here are the minutes of the jumps, put together.',
      'step-hours': '*Now the big jump in the middle. *How many full hours is it?',
      'err-hours': 'Count the hours from one full hour to the other. Do not count the first one.',
      'err-clock': 'That is what the clock shows. How many hours went by?',
      'help-hours': 'Put up one finger for each hour, until you come to the last full hour.',
      'told-hours': 'This is how many full hours there are.',
      'step-left': 'Some of the minutes are used up. *How many minutes are left?',
      'err-used': 'That is how long it takes altogether. The first jump is used up already.',
      'err-left': 'Take the minutes of the first jump away.',
      'help-left': 'Start with all the minutes. Take away the ones up to the full hour.',
      'told-left': 'These minutes come after the full hour.',
      'step-end': '*So when does it end? Write the hour, and then the minutes.',
      'err-sixty': 'An hour has only sixty minutes. Stop at the full hour, and go on from there.',
      'err-old-hour': 'The minutes are right. But a new hour has started.',
      'err-stop': 'That is the full hour. *Some minutes are left. *Go on.',
      'err-end': 'Start at the full hour. Then add the minutes that are left.',
      'help-end': 'Look at the two jumps. Where do you land after the second one?',
      'told-end': 'This is when it ends.',
      'alone': 'Now try one by yourself. *Draw the jumps in the box. *Stop at the full hour.',
      'alone-next': 'Here is another one. It starts in the morning and ends in the afternoon.',
      'alone-last': 'Here is the last one. When does it end?',
      'err-noon': 'The clock starts again after twelve. First jump to noon, and then go on.',
      'err-start': 'Do not count the hour when it starts. Count the jumps.',
      'err-hour-less': 'That is one hour too few. Count the jumps again.',
      'err-count-hours': 'First count the hours up to noon. Then count the hours after noon.',
      'help-noon': 'Look at the two jumps. *How many hours is each one? *Add them.',
      'told-noon': 'First up to noon, and then on. This is how many hours it takes.',
      'end': 'All done for today. Tell a grown-up why you stop at the full hour.',
      'end-soon': 'Good try today. Tell a grown-up how many minutes an hour has.',
    },
    watch: [[() => line(['3:40', '4:25'], ['?']), '3:40 to 4:25'], [() => line(['3:40', '4:00', '4:25'], ['20 min', '?']), '3:40 to 4:00 is 20 minutes'], [() => line(['3:40', '4:00', '4:25'], ['20 min', '25 min']), '4:00 to 4:25 is 25 minutes'], [() => line(['3:40', '4:00', '4:25'], ['20 min', '25 min']), '20 + 25 = 45 minutes'], [() => line(['1:45', '2:00', '4:00', '4:10'], ['15 min', '2 hours', '10 min']), '2 hours and 25 minutes'], [() => line(['5:30', '6:00', '6:10'], ['30 min', '10 min']), '1 hour = 60 minutes']],
    questions: rng => {
      const h = shuffleWith([1, 2, 3, 4, 5, 6, 7, 8, 9], rng), what = shuffleWith(['A film', 'A game', 'A bus trip', 'A swim lesson', 'A party'], rng);
      const short = i => until(() => { const m = pick(rng, [35, 40, 45, 50]), n = pick(rng, [5, 10, 15, 20, 25]), all = 60 - m + n; return 60 - m !== n && all < 60 && m !== n && !(h[i] === 3 && m === 40) ? { from: h[i] * 60 + m, to: h[i] * 60 + 60 + n } : null; });
      const long = until(() => { const a = short(1), w = pick(rng, [1, 2, 3]); return { from: a.from, to: a.to + w * 60 }; }), am = pick(rng, [8, 9, 10, 11]), pm = pick(rng, [1, 2, 3]);
      return {
        together: [{ ...short(0), kind: 'minutes' }, { ...long, kind: 'hours' }, { ...short(2), kind: 'end', end: true }].map((p, i) => ({ ...p, title: i < 2 ? `From ${at(p.from)} to ${at(p.to)}` : `It starts at ${at(p.from)} and takes ${p.to - p.from} minutes.`, steps: [p => [toHour(p), after(p), together(p)], p => [toHour(p), whole(p), after(p), together(p)], p => [toHour(p), left(p), end(p)]][i] })),
        alone: [mine('howlong-alone', { ...short(3), kind: 'minutes', what: what[0] }), mine('howlong-alone-next', { from: am * 60, to: (12 + pm) * 60, kind: 'noon', what: what[1] }), mine('howlong-alone-last', { ...short(4), kind: 'end', end: true, what: what[2] })],
      };
    },
    tell: 'Tell a grown-up why you stop at the full hour.', tellSoon: 'Tell a grown-up how many minutes an hour has.',
    parent: ['算过了多久，先跳到整点，再从整点往后跳，两段加起来；一小时是 60 分钟，不能直接当 100 来减。', '3 点 40 开始，4 点 25 结束，是多久？', '到 4 点是 20 分钟，再过 25 分钟，一共 45 分钟。'],
  });
})();
if (typeof module !== 'undefined') module.exports = { CORNERS, AROUND, FACTS, STORIES, GRAPHS, HOWLONG };
