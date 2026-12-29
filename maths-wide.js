// More questions for the points and levels that had only a few, so that nobody learns them by heart: other pictures, the other way round, the reason instead of the answer.
// TABLE[point][level]: [share, makers]. share: how often makeQuestion (topics.js) takes one of these; the rest comes from the makers that were there before. 1: always, because the old ones ask no more than the level below.
// The other makers stay as they are, because exam.js needs the same papers every time. How hard every level is: maths-grades.js. How many different questions there are: node tools/count-maths.js
// A question looks the same as in pictures.js. A wrong choice has its own why, a typed answer has traps: [wrong, why].
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js'), MATHS_STORIES: require('./maths-stories.js') });
const MATHS_WIDE = (() => {
  const T = PICTURES.TOOLS, { int, oneOf, range, sum, shuffle, some, NAMES, many, INK, PAPER, AGAIN, SKY, LEAF, SUN, CORAL, PLUM, TEAL, BRIGHT, svg, pic, at, line, rect, path, label, beside, below, titled, clock, heap, cut, even, numberLine, hops } = T;
  const cap = s => s[0].toUpperCase() + s.slice(1), an = n => /^[aeo]/.test(n) ? 'an' : 'a', uniq = list => [...new Set(list)];
  const typed = (text, picture, answer, unit, traps, steps, explain = '') => ({ text, picture, unit, answer, traps: traps.filter(([n], i) => n !== answer && Number.isInteger(n) && n >= 0 && traps.findIndex(t => t[0] === n) === i), steps, explain });
  // wrong: [what stands there, why]. draw makes a picture of it. Three of them are used, no two the same
  function choice(rng, text, picture, right, wrong, steps, explain = '', draw = null) {
    const list = wrong.filter(([w], i) => w !== right && wrong.findIndex(x => x[0] === w) === i).slice(0, 3), all = shuffle(rng, [[right], ...list]);
    if (list.length < 3) throw new Error('not enough choices: ' + text);
    return { text, picture, choices: all.map(([w, why]) => ({ ...(draw ? { pic: draw(w) } : { text: String(w) }), ...(why && { why }) })), answer: all.findIndex(([w]) => w === right), steps, explain };
  }
  const THINGS = { apple: 'apples', star: 'stars', shell: 'shells', flower: 'flowers', fish: 'fish' }, thing = rng => { const icon = oneOf(rng, Object.keys(THINGS)); return [icon, THINGS[icon]]; };
  const group = (n, icon, parts, lit) => svg(heap(n, icon, parts, lit), `A group of ${THINGS[icon]}`), kid = rng => oneOf(rng, NAMES);

  // ---------- Halves and quarters ----------
  const SHAPE = 'A shape cut into parts, with some parts coloured', FOOD = ['pizza', 'pie', 'cake', 'sandwich', 'loaf of bread', 'pancake', 'melon'];
  const PARTS = { 2: ['half', 'halves'], 4: ['quarter', 'quarters'] };
  const partOf = by => rng => { // a group: how many are one half, or one quarter
    const [icon, things] = thing(rng), each = by === 2 ? int(rng, 2, 8) : int(rng, 2, 5), n = by * each, name = PARTS[by][0];
    return typed(`Look at the ${things}. How many ${things} make one ${name} of the group?`, group(n, icon), each, things, [[n, `That is all of them. One ${name} is less.`], [n - each, `That is what is left when one ${name} is gone.`], [n - by, `You took away ${by}. One ${name} means ${by} equal groups, and then one of them.`]],
      [`Make ${by} equal groups of the ${n} ${things}.`, `Each group has ${each}. So one ${name} of ${n} is ${each}.`], group(n, icon, by, 1));
  };
  const halfDrawn = rng => { // which picture shows one half
    const colour = oneOf(rng, BRIGHT), how = oneOf(rng, ['pie', 'bar']), side = int(rng, 0, 1), one = (cuts, on, h = how) => cut(h, cuts, on, colour), parts = oneOf(rng, [[2, [side]], [4, [0, 1]], [4, [0, 2]]]);
    return choice(rng, 'Where is exactly one half coloured?', '', one(even(parts[0]), parts[1]), [[one([.3, .7], [side]), 'These two parts are not the same size, so neither of them is one half.'], [one(even(4), [int(rng, 0, 3)]), 'Only 1 of 4 equal parts is coloured. That is one quarter.'], [one(even(4), [0, 1, 3]), 'This is 3 of 4 equal parts. That is more than one half.']],
      ['One half means: as much is coloured as is left white.', parts[0] === 2 ? 'There are 2 equal parts, and 1 of them is coloured.' : 'There are 4 equal parts, and 2 of them are coloured. That is one half.'], '', p => svg(p, SHAPE));
  };
  const wholesFrom = by => rng => { // so many halves: how many whole ones
    const food = oneOf(rng, FOOD), n = by === 2 ? int(rng, 2, 9) : int(rng, 2, 5), [one, all] = PARTS[by], foods = food === 'loaf of bread' ? 'loaves of bread' : food === 'sandwich' ? 'sandwiches' : `${food}s`, k = n * by;
    return typed(`Some ${foods} are cut into ${all}. There are ${k} ${all} on the table. How many whole ${foods} do they make?`, '', n, foods, [[n + 1, 'That is one whole too many. Count the groups of ' + by + ' again.'], [k, `That is how many ${all} there are.`], [k - by, `You took away ${by}. Put the ${all} together in groups of ${by}.`]],
      [`${by} ${all} make 1 whole.`, `Put the ${k} ${all} together in groups of ${by}: ${k} ÷ ${by} = ${n}.`], svg(hops(range(Math.min(n, 5) + 1, i => String(i * by)), range(Math.min(n, 5), () => '1 whole')), `Every ${by} ${all} make a whole`));
  };
  const moreThanHalf = rng => {
    const by = oneOf(rng, [4, 8]), colour = oneOf(rng, BRIGHT), more = rng() < .5, how = by === 8 ? 'pie' : oneOf(rng, ['pie', 'bar']), h = by / 2, one = k => cut(how, even(by), range(k), colour), right = more ? int(rng, h + 1, by - 1) : int(rng, 1, h - 1), low = k => k < h;
    return choice(rng, `Which picture has ${more ? 'more' : 'less'} than one half coloured?`, '', one(right), [[one(h), 'This is exactly one half.'], ...shuffle(rng, range(by + 1).filter(k => k !== h && low(k) === more)).map(k => [one(k), `${k > 1 ? `${k} of ${by} parts are` : k ? `1 of ${by} parts is` : 'Nothing is'} coloured. That is ${more ? 'less' : 'more'} than one half.`])],
      [`There are ${by} equal parts, so one half is ${h} of them.`, `Here ${right} ${right === 1 ? 'is' : 'are'} coloured. ${right} is ${more ? 'more' : 'less'} than ${h}.`], '', p => svg(p, SHAPE));
  };
  const backTo = by => rng => { // one half is so many: how many altogether
    const each = by === 2 ? int(rng, 3, 15) : int(rng, 2, 9), n = by * each, name = PARTS[by][0], who = kid(rng), [say, unit] = oneOf(rng, [[`One ${name} of a number is ${each}. What is the number?`, ''], [`${who} has read ${each} pages. That is one ${name} of the book. How many pages does the book have?`, 'pages'], [`${who} has walked ${each} blocks. That is one ${name} of the way to the pool. How many blocks is the whole way?`, 'blocks'], [`${each} children have a hat on. That is one ${name} of the class. How many children are in the class?`, 'children']]);
    return typed(say, '', n, unit, [[each / by, `You found one ${name} of ${each}. But ${each} is the ${name}, and the whole is more.`], [each, 'That is only the part. The question asks for the whole.'], [each + by, `You added ${by}. There are ${by} equal parts, and each one is ${each}.`], ...(by === 4 ? [[2 * each, 'That is two quarters. A whole has four.']] : [])],
      [`The whole has ${by} equal parts, and one part is ${each}.`, `So the whole is ${by} × ${each} = ${n}.`], svg(T.bars([{ parts: range(by, i => [each, i ? SKY : SUN]) }]), 'A bar cut into equal parts'));
  };
  const halfWhy = rng => {
    const food = oneOf(rng, FOOD), who = kid(rng), kind = int(rng, 1, 3), [a, b] = shuffle(rng, ['small', 'big']);
    if (kind === 1) return choice(rng, `${who} cuts a ${food} into 2 pieces. One piece is much bigger. Is the small piece one half?`, '', 'No, because halves must be the same size.', [['Yes, because there are 2 pieces.', 'Two pieces are not enough. They must be equal.'], ['Yes, because it is a piece of the whole.', 'Every piece is a part of the whole, but not every part is one half.'], ['No, because a half is always the bigger piece.', 'Neither half is bigger. They are the same.']], [`One half means 1 of 2 equal parts.`, 'These two pieces are not equal, so neither is one half.']);
    if (kind === 2) return choice(rng, `One child eats half of a ${a} ${food}. ${who} eats half of a ${b} ${food}. Do they eat the same amount?`, '', `No, because half of the big ${food} is more.`, [['Yes, because one half is always the same amount.', 'It is the same share, but of another whole. A bigger whole has bigger halves.'], [`No, because the small ${food} has more halves.`, 'Every whole has 2 halves, big or small.'], ['Yes, because both have 2 halves.', 'Both have 2 halves, but the halves are not the same size.']], ['One half of something depends on how big the whole is.', `Half of the big ${food} is more than half of the small one.`]);
    const n = 2 * int(rng, 3, 9) + 1;
    return choice(rng, `${n} marbles cannot be put into two halves without breaking one. Why not?`, '', `${n} is odd, so one marble is left over.`, [[`${n} is too many to share.`, `It is not about too many. ${n + 1} is more, and it can be shared.`], [`One half of ${n} is ${n - 2}.`, `${n - 2} is ${n} take away 2. One half means 2 equal groups.`], [`${n} is even, so there is no half.`, `${n} is odd. Even numbers are the ones with two equal halves.`]], [`Two groups of ${(n - 1) / 2} make ${n - 1}.`, `${n} is odd, so 1 is left over.`]);
  };
  const quarterCount = rng => { // whole ones and a half: how many quarters
    const n = int(rng, 1, 5), food = oneOf(rng, ['pizza', 'pie', 'cake', 'pancake', 'melon']), k = 4 * n + 2;
    return typed(`How many quarters are there in ${n} and a half ${food}s?`, svg(beside([...range(n, () => cut('pie', even(1), [0], SUN)), cut('pie', even(2), [0], SUN)], 6), `Some whole ${food}s and half a ${food}`), k, 'quarters', [[4 * n, 'Do not forget the half. It has quarters too.'], [4 * n + 1, 'One half is 2 quarters, not 1.'], [2 * n + 1, 'You counted halves. The question asks for quarters.']], [`Each whole has 4 quarters: ${n} × 4 = ${4 * n}.`, `The half has 2 quarters: ${4 * n} + 2 = ${k}.`], svg(beside([...range(n, () => cut('pie', even(4), range(4), SUN)), cut('pie', even(4), [0, 1], SUN)], 6), 'Every whole in 4 quarters, and the half in 2'));
  };
  const quartersLeft = rng => {
    const n = int(rng, 1, 4), left = int(rng, 1, 3), k = 4 * n + left, say = (w, q) => `${w} whole and ${q} ${q === 1 ? 'quarter' : 'quarters'}`;
    return choice(rng, `${kid(rng)} puts ${k} quarters of an orange together. How many oranges is that?`, '', say(n, left), [[say(n, 4 - left === left ? left + 1 : 4 - left), `${n} whole ${n === 1 ? 'orange uses' : 'oranges use'} ${4 * n} quarters. Count what is left of ${k}.`], [say(n + 1, left), `${n + 1} whole oranges need ${4 * n + 4} quarters. There are only ${k}.`], [say(left, n), 'You swapped the two numbers.'], [say(n + 2, left), 'That is too many whole ones. Each needs 4 quarters.']], ['4 quarters make 1 whole.', `${n} × 4 = ${4 * n}, and ${k} − ${4 * n} = ${left}. So it is ${say(n, left)}.`]);
  };
  const threeQuarters = rng => {
    const [icon, things] = thing(rng), each = int(rng, 2, 5), n = 4 * each;
    return typed(`${kid(rng)} uses up three quarters of these ${things}. How many ${things} are left?`, group(n, icon), each, things, [[3 * each, 'That is how many are gone. The question asks what is left.'], [n - 3, 'You took away 3. Three quarters means 3 of 4 equal groups.'], [2 * each, 'That is one half.']], [`Make 4 equal groups of the ${n} ${things}. Each has ${each}.`, `3 groups are gone, so 1 group is left: ${each}.`], group(n, icon, 4, 3));
  };

  // ---------- More parts, smaller parts ----------
  const NAMED = { 2: 'one half', 3: 'one third', 4: 'one quarter', 5: 'one fifth', 6: 'one sixth', 8: 'one eighth', 10: 'one tenth' }, WAYS = Object.keys(NAMED).map(Number);
  const slices = rng => {
    const four = some(rng, [2, 3, 4, 5, 6, 8, 9, 10, 12], 4), big = rng() < .5, right = big ? Math.min(...four) : Math.max(...four), food = oneOf(rng, FOOD.filter(f => !/loaf/.test(f)));
    return choice(rng, `Four ${food === 'sandwich' ? 'sandwiches' : `${food}s`} are the same size. Each is cut into equal pieces. Which one has the ${big ? 'biggest' : 'smallest'} pieces?`, '', `the one with ${right} pieces`, shuffle(rng, four.filter(n => n !== right)).map(n => [`the one with ${n} pieces`, `${n} is ${big ? 'more' : 'fewer'} than ${right}, so these pieces are ${big ? 'smaller' : 'bigger'}.`]), ['More pieces from the same whole means smaller pieces.', `${right} is the ${big ? 'smallest' : 'biggest'} number, so its pieces are the ${big ? 'biggest' : 'smallest'}.`]);
  };
  const unitParts = rng => {
    const four = some(rng, WAYS, 4), big = rng() < .5, right = big ? Math.min(...four) : Math.max(...four);
    return choice(rng, `Which part of the same cake is the ${big ? 'biggest' : 'smallest'}?`, '', NAMED[right], shuffle(rng, four.filter(n => n !== right)).map(n => [NAMED[n], `${cap(NAMED[n])} means 1 of ${n} equal parts. ${n} is ${big ? 'more' : 'fewer'} than ${right}.`]), ['Cut the cake into more parts, and each part is smaller.', `${cap(NAMED[right])} is 1 of ${right} equal parts, and ${right} is the ${big ? 'smallest' : 'biggest'} of the four numbers.`], svg(beside([...four].sort((a, b) => a - b).map(n => titled(cut('pie', even(n), [0], SUN), NAMED[n])), 12), 'The same cake cut in four ways'));
  };
  const between = rng => {
    const at = int(rng, 1, WAYS.length - 2), [a, x, b] = [WAYS[at - 1], WAYS[at], WAYS[at + 1]];
    return choice(rng, `I am smaller than ${NAMED[a]} but bigger than ${NAMED[b]} of the same thing. What could I be?`, '', NAMED[x], shuffle(rng, WAYS.filter(n => n !== x)).map(n => [NAMED[n], n === a || n === b ? `It has to be ${n === a ? 'smaller' : 'bigger'} than that one.` : n < x ? `${cap(NAMED[n])} is bigger than ${NAMED[a]}.` : `${cap(NAMED[n])} is smaller than ${NAMED[b]}.`]), ['More equal parts means each one is smaller.', `${x} is between ${a} and ${b}, so ${NAMED[x]} is between the two.`]);
  };
  const whoMore = rng => {
    const [p, q] = some(rng, WAYS, 2).sort((a, b) => a - b), [A, B] = some(rng, NAMES, 2), food = oneOf(rng, FOOD), turn = rng() < .5;
    return choice(rng, `${turn ? B : A} eats ${NAMED[turn ? q : p]} of a ${food}. ${turn ? A : B} eats ${NAMED[turn ? p : q]} of the same ${food}. Who eats more, and why?`, '', `${A}, because ${p} parts are bigger than ${q} parts.`, [[`${B}, because ${q} is more than ${p}.`, `The bottom number says how many parts there are. More parts are smaller.`], [`${B}, because ${q} parts are bigger than ${p} parts.`, `It is the other way round. ${q} parts are smaller.`], ['Both the same, because each eats one part.', 'Each eats one part, but the parts are not the same size.']], [`${A} gets 1 of ${p} equal parts. ${B} gets 1 of ${q} equal parts.`, `Fewer parts means bigger parts, so ${A} eats more.`]);
  };

  // ---------- Solid shapes ----------
  const SOLID = 'A solid object', SOLIDS = { // what is true about each. flat: its flat faces by shape
    cube: { say: 'cube', flat: { square: 6 }, edges: 12, corners: 8 }, box: { say: 'rectangular prism', flat: { rectangle: 6 }, edges: 12, corners: 8 }, prism: { say: 'triangular prism', flat: { triangle: 2, rectangle: 3 }, edges: 9, corners: 6 },
    pyramid: { say: 'square pyramid', flat: { square: 1, triangle: 4 }, edges: 8, corners: 5 }, cylinder: { say: 'cylinder', flat: { circle: 2 }, round: true }, cone: { say: 'cone', flat: { circle: 1 }, round: true }, sphere: { say: 'sphere', flat: {}, round: true } };
  const ALL = Object.keys(SOLIDS), FLAT = ALL.filter(s => !SOLIDS[s].round), faces = s => sum(Object.values(SOLIDS[s].flat)), show = (name, colour) => svg(T.solid(name, colour), SOLID);
  const small = (name, colour) => { const p = T.solid(name, colour), k = Math.min(104 / p.w, 104 / p.h); return pic(116, 116, at((116 - p.w * k) / 2, (116 - p.h * k) / 2, p.body, ` scale(${k.toFixed(3)})`)); };
  const RULES = [ // [asked, the test, what to look for, only at the third level]
    ['can roll', s => !!SOLIDS[s].round, 'A curved side can roll.'], ['have only flat faces', s => !SOLIDS[s].round, 'Look for the ones with no curved side.'], ['have a face that is a circle', s => !!SOLIDS[s].flat.circle, 'A cylinder has 2 circles and a cone has 1.'],
    ['have a face that is a triangle', s => !!SOLIDS[s].flat.triangle, 'A pyramid and a triangular prism have triangles.'], ['have a point at the top', s => s === 'cone' || s === 'pyramid', 'A cone and a pyramid come to a point.'],
    ['can roll and also have a flat face', s => s === 'cone' || s === 'cylinder', 'They need a curved side and a flat face. A ball has no flat face.', 1], ['have more than 5 flat faces', s => faces(s) > 5, 'A cube and a box have 6 faces.', 1], ['have both triangles and other flat faces', s => s === 'prism' || s === 'pyramid', 'Triangles alone are not enough. Look at every face.', 1], ['have flat faces but no triangle', s => faces(s) > 0 && !SOLIDS[s].flat.triangle, 'Leave out the ball, and all the ones with triangles.', 1],
  ];
  const countSolids = (rng, level) => {
    const [ask, yes, tip] = oneOf(rng, RULES.filter(r => level === 3 ? r[3] : !r[3])), n = int(rng, 1, 5), good = ALL.filter(yes), bad = ALL.filter(s => !yes(s)), col = shuffle(rng, BRIGHT), list = shuffle(rng, [...range(n, () => oneOf(rng, good)), ...range(6 - n, () => oneOf(rng, bad))]);
    const scene = tell => svg(below([0, 3].map(r => beside(list.slice(r, r + 3).map((s, i) => { const p = small(s, col[r + i]); return tell && yes(s) ? pic(116, 116, p.body + T.TICK(100, 16)) : p; }), 14)), 8), 'Six solid objects');
    return typed(`How many of these objects ${ask}?`, scene(), n, 'objects', [[6 - n, 'Those are the ones that do not fit. Read the question again.'], [6, 'Not all of them fit. Look at each one.']], [tip, `${n} of the 6 objects ${n === 1 ? ask.replace(/^have/, 'has') : ask}.`], scene(true));
  };
  const KINDSHIP = [['They all have a curved side.', s => !!SOLIDS[s].round], ['They all have only flat faces.', s => !SOLIDS[s].round], ['They all have a face that is a circle.', s => !!SOLIDS[s].flat.circle], ['They all have a face that is a triangle.', s => !!SOLIDS[s].flat.triangle], ['They all have a face that is a square.', s => !!SOLIDS[s].flat.square], ['They all come to a point at the top.', s => s === 'cone' || s === 'pyramid'], ['They all have 6 faces.', s => faces(s) === 6]];
  const together = rng => { // what do they have in common
    for (;;) {
      const [say, yes] = oneOf(rng, KINDSHIP), good = ALL.filter(yes), list = shuffle(rng, good.length > 2 ? some(rng, good, 3) : [...good, oneOf(rng, good)]), wrong = shuffle(rng, KINDSHIP.filter(k => !list.every(k[1]))), col = shuffle(rng, BRIGHT);
      if (wrong.length < 3) continue;
      return choice(rng, 'These objects are in one group. What is true about all three?', svg(beside(list.map((s, i) => small(s, col[i])), 20), 'Three solid objects'), say, wrong.map(([w, f]) => { const no = list.find(s => !f(s)); return [w, `Look at the ${SOLIDS[no].say}. It does not fit.`]; }), ['Try each sentence with all three objects.', `Only one sentence fits all of them: ${say}`]);
    }
  };
  const oddOne = rng => {
    for (;;) {
      const [say, yes] = oneOf(rng, KINDSHIP.slice(0, 5)), good = ALL.filter(yes), bad = ALL.filter(s => !yes(s)), odd = oneOf(rng, bad), three = some(rng, good, 3), col = shuffle(rng, BRIGHT);
      if (three.length < 3 || KINDSHIP.some(([, f]) => three.concat(odd).filter(f).length === 3 && !(three.every(f) && !f(odd)))) continue; // another one could be the odd one for another reason
      return choice(rng, 'Three of these objects belong together. Which one does not belong?', '', odd, three.map(s => [s, `The ${SOLIDS[s].say} has something that two others have as well.`]), [`Three of them have the same thing: ${say.replace('They all', 'they all')}`, `The ${SOLIDS[odd].say} does not.`], '', s => show(s, col[ALL.indexOf(s) % 7]));
    }
  };
  const faceKind = rng => { // how many of its faces are triangles
    const name = oneOf(rng, FLAT), s = SOLIDS[name], kind = oneOf(rng, ['square', 'rectangle', 'triangle'].filter(k => s.flat[k])), n = s.flat[kind], colour = oneOf(rng, BRIGHT);
    return typed(`This is a ${s.say}. How many of its faces are ${kind}s?`, show(name, colour), n, 'faces', [[faces(name), `That is all its faces. Count only the ${kind}s.`], [3, 'You counted what you can see. Some faces are at the back or at the bottom.'], [s.corners, 'Those are the corners. A face is a flat side.']], ['Count the ones at the back and at the bottom too. The dashed lines show them.', `A ${s.say} has ${Object.entries(s.flat).map(([k, v]) => many(v, k)).join(' and ')}.`], svg(T.laidOut(name, colour), SOLID));
  };
  const facesOnly = rng => {
    const name = oneOf(rng, FLAT), thing = { cube: 'dice', box: 'cereal box', prism: 'tent', pyramid: 'pyramid in the desert' }[name], colour = oneOf(rng, BRIGHT), n = faces(name), what = oneOf(rng, [`How many flat faces does this ${thing} have, counting the one it stands on?`, `${kid(rng)} paints every face of this wooden ${SOLIDS[name].say} in a different colour. How many colours are needed?`]);
    return typed(what, show(name, colour), n, /colours/.test(what) ? 'colours' : 'faces', [[3, 'You counted what you can see. Some faces are at the back or at the bottom.'], [n - 1, 'One is missing. Did you count the one at the bottom?'], [SOLIDS[name].corners, 'Those are the corners. A face is a flat side.']], ['Count the front, the back, the sides, the top and the bottom.', `A ${SOLIDS[name].say} has ${n} faces.`], svg(T.laidOut(name, colour), SOLID));
  };
  const PART = { faces: [faces, 'A face is a flat side.'], edges: [s => SOLIDS[s].edges, 'An edge is a line where two faces meet.'], corners: [s => SOLIDS[s].corners, 'A corner is a point where edges meet.'] };
  const parts = (rng, level) => {
    const name = oneOf(rng, FLAT), what = oneOf(rng, ['edges', 'corners']), [count, is] = PART[what], n = count(name), colour = oneOf(rng, BRIGHT);
    return typed(`${kid(rng)} builds this ${SOLIDS[name].say} with sticks and balls of clay. ${what === 'edges' ? 'Every edge is a stick' : 'Every corner is a ball of clay'}. How many ${what === 'edges' ? 'sticks' : 'balls'} are needed?`, show(name, colour), n, what === 'edges' ? 'sticks' : 'balls', [[PART[what === 'edges' ? 'corners' : 'edges'][0](name), `Those are the ${what === 'edges' ? 'corners' : 'edges'}. ${is}`], [faces(name), `Those are the faces. ${is}`], [n - 1, 'One is missing. Look at the dashed lines at the back.'], [n - 3, 'Some are at the back. The dashed lines show them.']], [is, `Count the front first, then the back. There are ${n}.`], svg(T.solid(name, colour, { tell: what }), SOLID));
  };
  const twoSolids = rng => {
    const [a, b] = some(rng, FLAT, 2), what = oneOf(rng, Object.keys(PART)), [count, is] = PART[what], x = count(a), y = count(b), more = rng() < .5 && x !== y, n = more ? Math.abs(x - y) : x + y, [hi, lo] = x > y ? [a, b] : [b, a], col = some(rng, BRIGHT, 2);
    return typed(more ? `How many more ${what} does the ${SOLIDS[hi].say} have than the ${SOLIDS[lo].say}?` : `How many ${what} do these two objects have altogether?`, svg(beside([titled(T.solid(a, col[0]), SOLIDS[a].say), titled(T.solid(b, col[1]), SOLIDS[b].say)], 26), 'Two solid objects'), n, what, [[more ? x + y : Math.abs(x - y), more ? 'You added. “How many more” asks for the difference.' : 'You took away. “Altogether” means you add.'], [x, `That is only the ${SOLIDS[a].say}.`], [y, `That is only the ${SOLIDS[b].say}.`]], [is, `The ${SOLIDS[a].say} has ${x}. The ${SOLIDS[b].say} has ${y}.`, more ? `${Math.max(x, y)} − ${Math.min(x, y)} = ${n}.` : `${x} + ${y} = ${n}.`], svg(beside([titled(T.solid(a, col[0]), SOLIDS[a].say), titled(T.solid(b, col[1]), SOLIDS[b].say)], 26), 'The two objects'));
  };
  // What each object can say about itself: [level, the clue, what is true]. The wrong choices are the ones for which it is not true
  const CLUES = [
    [1, 'I look like a ball.', s => s === 'sphere'], [1, 'I look like a dice.', s => s === 'cube'], [1, 'I look like a can of soup.', s => s === 'cylinder'], [1, 'I look like an ice cream cone.', s => s === 'cone'], [1, 'I look like a cereal box.', s => s === 'box'], [1, 'I look like a tent.', s => s === 'prism'],
    [1, 'I can roll any way you push me.', s => s === 'sphere'], [1, 'I have 6 square faces.', s => s === 'cube'], [1, 'I have a circle at the top and a circle at the bottom.', s => s === 'cylinder'], [1, 'I have one circle at the bottom and a point at the top.', s => s === 'cone'], [1, 'I have a square at the bottom and a point at the top.', s => s === 'pyramid'], [1, 'I have 2 triangles, one at each end.', s => s === 'prism'], [1, 'I have no corners and no flat face.', s => s === 'sphere'],
    [2, 'I have 4 triangles and 1 square.', s => s === 'pyramid'], [2, 'I have 2 triangles and 3 rectangles.', s => s === 'prism'], [2, 'I have 6 faces, and all my edges are the same length.', s => s === 'cube'], [2, 'I have 6 faces, but some of my edges are longer than others.', s => s === 'box'], [2, 'I can roll and I can stand on two of my faces.', s => s === 'cylinder'], [2, 'I can roll, but only in a circle, because I have a point.', s => s === 'cone'],
    [2, 'I have 5 corners.', s => s === 'pyramid'], [2, 'I have 6 corners.', s => s === 'prism'], [2, 'I have 9 edges.', s => s === 'prism'], [2, 'I have 8 edges.', s => s === 'pyramid'], [2, 'I have 2 flat faces and no corners.', s => s === 'cylinder'], [2, 'I have 1 flat face, and it is a circle.', s => s === 'cone'], [2, 'I roll, and I never stand still on a flat face.', s => s === 'sphere'],
    [3, 'I have the same number of faces and corners.', s => s === 'pyramid'], [3, 'I have 5 faces, but no square.', s => s === 'prism'], [3, 'I have 3 more edges than corners, and 5 faces. I have 2 triangles.', s => s === 'prism'], [3, 'I have 4 more edges than corners. All my faces are the same.', s => s === 'cube'], [3, 'I have twice as many edges as faces. My faces are not squares.', s => s === 'box'], [3, 'I have fewer than 6 corners, but more than 1.', s => s === 'pyramid'],
    [3, 'I have 8 corners, and I am as wide as I am high and deep.', s => s === 'cube'], [3, 'I have 8 corners, and I am longer than I am high.', s => s === 'box'], [3, 'Four of my faces meet in one corner.', s => s === 'pyramid'], [3, 'Cut me across the middle, and you see a circle. I have 2 flat faces.', s => s === 'cylinder'], [3, 'However you cut me, you see a circle.', s => s === 'sphere'], [3, 'I have no curved side, and an odd number of edges.', s => s === 'prism'],
  ];
  const solidClue = (rng, level) => {
    const [, clue, yes] = oneOf(rng, CLUES.filter(c => c[0] === level)), right = ALL.find(yes), col = shuffle(rng, BRIGHT), near = SOLIDS[right].round ? s => SOLIDS[s].round : s => !SOLIDS[s].round, others = shuffle(rng, ALL.filter(s => s !== right)).sort((a, b) => near(b) - near(a)), pick = level === 1 ? shuffle(rng, others) : others, s = SOLIDS[right];
    const tell = n => SOLIDS[n].round ? { sphere: 'A sphere is round all over.', cylinder: 'A cylinder has 2 circles and a curved side.', cone: 'A cone has 1 circle and a point.' }[n] : `This one has ${Object.entries(SOLIDS[n].flat).map(([k, v]) => many(v, k)).join(' and ')}, ${SOLIDS[n].edges} edges and ${SOLIDS[n].corners} corners.`;
    return choice(rng, `${clue} Which object am I?`, '', right, pick.map(n => [n, tell(n)]), ['Try the clue with each object.', `It is the ${s.say}. ${tell(right)}`], svg(titled(T.solid(right, col[0]), s.say), SOLID), n => show(n, col[ALL.indexOf(n) % 7]));
  };

  // ---------- Flat shapes ----------
  const FLATS = { triangle: { sides: 3, square: 0, equal: true, pairs: 0 }, square: { sides: 4, square: 4, equal: true, pairs: 2 }, rectangle: { sides: 4, square: 4, equal: false, pairs: 2 }, rhombus: { sides: 4, square: 0, equal: true, pairs: 2 }, parallelogram: { sides: 4, square: 0, equal: false, pairs: 2 }, trapezium: { sides: 4, square: 0, equal: false, pairs: 1 }, kite: { sides: 4, square: 0, equal: false, pairs: 0 }, pentagon: { sides: 5, square: 0, equal: true, pairs: 0 }, hexagon: { sides: 6, square: 0, equal: true, pairs: 3 }, octagon: { sides: 8, square: 0, equal: true, pairs: 4 } };
  const flatPic = (name, colour, deg) => { const pts = T.turned(T.FLATS[name][0], deg, 150); return svg(pic(150, 150, T.flat(pts, colour)), 'A flat shape'); };
  // [the words, the test]. A clue is one or two of these, and only one of the four shapes fits
  const about = (f, name) => ({
    sides: [[`I have ${f.sides} sides.`, x => x.sides === f.sides], [`I have ${f.sides} corners.`, x => x.sides === f.sides], ...(PREV[f.sides] ? [[`I have 1 side more than ${an(PREV[f.sides])} ${PREV[f.sides]}.`, x => x.sides === f.sides]] : []), ...(NEXT[f.sides] ? [[`I have 1 corner fewer than ${an(NEXT[f.sides])} ${NEXT[f.sides]}.`, x => x.sides === f.sides]] : [])],
    square: [f.square ? 'All my corners are square corners.' : 'None of my corners is a square corner.', x => x.square === f.square], equal: [f.equal ? 'All my sides are the same length.' : 'My sides are not all the same length.', x => x.equal === f.equal],
    pairs: [[ 'None of my sides are parallel.', 'Only 2 of my sides are parallel.', 'I have 2 pairs of parallel sides.', 'I have 3 pairs of parallel sides.', 'I have 4 pairs of parallel sides.'][f.pairs], x => x.pairs === f.pairs], sides2: [`I have ${2 * f.sides} sides and corners when you count them together.`, x => x.sides === f.sides],
  });
  const PREV = { 4: 'triangle', 5: 'square', 6: 'pentagon' }, NEXT = { 3: 'square', 4: 'pentagon', 5: 'hexagon' };
  const flatClue = (rng, level) => {
    for (;;) {
      const name = oneOf(rng, Object.keys(FLATS)), f = FLATS[name], all = about(f, name), sides = oneOf(rng, all.sides);
      const clue = level === 1 ? [sides] : level === 2 ? some(rng, [sides, all.square, all.equal], 2) : shuffle(rng, [all.pairs, oneOf(rng, [all.square, all.equal]), oneOf(rng, [all.sides2, all.equal, all.square])]).filter((c, i, l) => l.indexOf(c) === i);
      const others = shuffle(rng, Object.keys(FLATS).filter(n => n !== name && !clue.every(([, ok]) => ok(FLATS[n])))).sort((a, b) => level === 1 ? 0 : clue.filter(([, ok]) => ok(FLATS[b])).length - clue.filter(([, ok]) => ok(FLATS[a])).length), col = shuffle(rng, BRIGHT);
      if (level > 1 && clue.length < 2 || others.length < 3) continue;
      const colours = [name, ...others.slice(0, 3)], one = n => flatPic(n, col[colours.indexOf(n)], int(rng, 0, 3) * 90 + (level === 1 ? 0 : int(rng, 0, 1) * 15));
      return choice(rng, `${clue.map(c => c[0]).join(' ')} Which shape am I?`, '', name, others.map(n => { const no = clue.find(([, ok]) => !ok(FLATS[n])); return [n, `This one does not fit: “${no[0]}”`]; }), ['Try every clue with each shape.', `Only the ${name} fits. It has ${f.sides} sides.`], svg(titled(pic(194, 194, T.counted(T.turned(T.FLATS[name][0], 0, 150), col[0])), name), 'The shape with its sides counted'), one);
    }
  };

  // ---------- Corners and turns ----------
  const rad = d => d * Math.PI / 180, ANGLE = 'Two lines that meet at a corner';
  // An angle of deg, the first line turned by from (0: to the right). big: the length of the lines
  const angle = (deg, from, colour = SKY, long = 62, name = '') => { const p = d => [80 + long * Math.cos(rad(-d)), 80 + long * Math.sin(rad(-d))], [x1, y1] = p(from), [x2, y2] = p(from + deg), [x3, y3] = [80 + 24 * Math.cos(rad(-(from + deg / 2))), 80 + 24 * Math.sin(rad(-(from + deg / 2)))]; return pic(160, 160, path(`M80 80L${x1.toFixed(1)} ${y1.toFixed(1)}`, ['none', colour[1]], 6, 'stroke-linecap="round"') + path(`M80 80L${x2.toFixed(1)} ${y2.toFixed(1)}`, ['none', colour[1]], 6, 'stroke-linecap="round"') + T.circle(80, 80, 5, [INK, INK]) + (name ? label(80 - (x3 - 80) * 1.1, 80 - (y3 - 80) * 1.1, name, 24) : '')); };
  const LEVEL = [0, 90, 180, 270]; // one line lies flat or stands straight up, so the corner of a page can be held against it
  const squareCorner = rng => {
    const from = oneOf(rng, LEVEL), colour = oneOf(rng, BRIGHT), wrong = [[int(rng, 35, 60), 'This one is narrower than the corner of a page.'], [int(rng, 120, 145), 'This one is wider than the corner of a page.'], [oneOf(rng, [int(rng, 62, 68), int(rng, 112, 118)]), 'Look closely. It is not the same as the corner of a page.']];
    return choice(rng, oneOf(rng, ['A right angle is a square corner. Which one is a right angle?', 'Which corner is like the corner of a page?', 'A door is square at every corner. Which one could be a corner of the door?']), '', 90, wrong, ['Hold the corner of a page against each one.', 'Only one fits exactly. That is the right angle.'], '', d => svg(angle(d, oneOf(rng, LEVEL), colour, int(rng, 48, 66)), ANGLE));
  };
  const quarterTurn = (rng, level) => { // a hand turns one, two or three right angles
    const n = level === 1 ? 1 : int(rng, 2, 3), from = int(rng, 1, 12), back = level > 1 && rng() < .4, to = ((from + (back ? -3 : 3) * n - 1) % 12 + 12) % 12 + 1, right = n === 1 ? 'one right angle' : `${n} right angles`;
    return typed(`A right angle is a quarter turn. The hand of a clock points to ${from}. It turns ${right} ${back ? 'backwards' : 'forwards'}. What number does it point to now?`, svg(clockWith(from), 'A clock face with one hand'), to, '', [[((from + (back ? 3 : -3) * n - 1) % 12 + 12) % 12 + 1, 'You turned the other way.'], [((from + (back ? -1 : 1) * n - 1) % 12 + 12) % 12 + 1, 'That is one number for each turn. A quarter turn goes past 3 numbers.'], [from, 'That is where the hand starts.'], [((from + 5) % 12) + 1, 'That is half way round. It is 2 right angles.']], [`A whole turn is 12 numbers. A quarter turn is 3 numbers.`, `${n} × 3 = ${n * 3}. Go ${n * 3} numbers ${back ? 'back' : 'on'} from ${from}: ${to}.`], svg(clockWith(from, to), 'A clock face with the hand before and after'));
  };
  function clockWith(from, to) {
    const spot = (h, r) => [r * Math.sin(h * Math.PI / 6), -r * Math.cos(h * Math.PI / 6)], arm = (h, colour, more) => line(0, 0, ...spot(h, 66), colour, 7, `stroke-linecap="round" ${more}`);
    return pic(240, 240, at(120, 120, T.circle(0, 0, 112, [PAPER, SUN[1]], 'stroke-width="5"') + range(12, i => label(...spot(i + 1, 90), i + 1, 22)).join('') + (to ? arm(from, SKY[1], 'stroke-dasharray="5 9"') + arm(to, CORAL[1], '') : arm(from, CORAL[1], '')) + T.circle(0, 0, 7, [INK, INK])));
  }
  const between12 = h => { const a = h % 12 * 30; return Math.min(a, 360 - a); };
  const clockAngle = (rng, level) => { // at which full hour is the angle between the hands the biggest or the smallest
    for (;;) {
      const four = some(rng, level === 1 ? [1, 2, 3, 4, 5] : range(11, i => i + 1), 4), wide = four.map(between12), big = rng() < .5, x = (big ? Math.max : Math.min)(...wide), right = four[wide.indexOf(x)];
      if (new Set(wide).size < 4) continue;
      return choice(rng, `At which time is the angle between the two hands the ${big ? 'biggest' : 'smallest'}?`, '', right, shuffle(rng, four.filter(h => h !== right)).map(h => [h, `At ${h} o’clock the hands are ${many(between12(h) / 30, 'number')} apart. That is ${big ? 'less' : 'more'} than at ${right} o’clock.`]), ['The long hand points to 12. Count from 12 to the short hand, the short way round.', `At ${right} o’clock it is ${many(x / 30, 'number')}, the ${big ? 'most' : 'fewest'} of the four.`], svg(clock(right * 60), 'A clock face'), level === 1 ? h => svg(clock(h * 60), 'A clock face') : undefined);
    }
  };
  const hoursText = q => q.choices.some(c => c.pic) ? q : { ...q, choices: q.choices.map(c => ({ ...c, text: `${c.text} o’clock` })) };
  const sameAngle = rng => {
    const h = int(rng, 1, 5), bad = [6, 12 - (h % 5 + 1), 12 - ((h + 1) % 5 + 1), 12 - ((h + 2) % 5 + 1)].filter(x => between12(x) !== between12(h)), flip = rng() < .5, from = flip ? 12 - h : h, right = 12 - from;
    return hoursText(choice(rng, `At ${from} o’clock the two hands make an angle. At which other time is the angle just as big?`, svg(clock(from * 60), 'A clock face'), right, shuffle(rng, bad.map(x => flip ? 12 - x || 12 : x)).filter(x => between12(x) !== between12(h)).map(x => [x, `At ${x} o’clock the angle is ${between12(x) > between12(h) ? 'bigger' : 'smaller'}.`]), ['Count from 12 to the short hand, the short way round.', `At ${from} o’clock and at ${right} o’clock it is ${many(between12(h) / 30, 'number')}.`], svg(beside([clock(from * 60), clock(right * 60)], 16), 'Two clock faces')));
  };
  const fourAngles = (rng, level) => { // A, B, C, D in one picture
    const gap = [30, 20, 14][level - 1], start = int(rng, 24, 34), size = shuffle(rng, range(4, i => start + i * gap + int(rng, 0, 4) + (level === 1 ? i * 4 : 0))), long = shuffle(rng, [66, 58, 50, 44]), names = ['A', 'B', 'C', 'D'], sorted = [...size].sort((a, b) => a - b), ask = oneOf(rng, level === 1 ? ['biggest', 'smallest'] : ['biggest', 'smallest', 'second biggest', 'second smallest']), x = sorted[{ biggest: 3, smallest: 0, 'second biggest': 2, 'second smallest': 1 }[ask]], i = size.indexOf(x), from = size.map(() => level === 1 ? 0 : int(rng, 0, 23) * 15);
    const right = `Angle ${names[i]}`, longest = long.indexOf(Math.max(...long));
    return choice(rng, `Which angle is the ${ask}?`, svg(beside(size.map((d, k) => angle(d, from[k], BRIGHT[k], long[k], names[k])), 2), 'Four angles, A to D'), right, shuffle(rng, range(4).filter(k => k !== i)).map(k => [`Angle ${names[k]}`, k === longest && size[k] < x ? 'Its lines are the longest. But how long the lines are does not matter, only how far they are open.' : `It is open ${size[k] > x ? 'wider' : 'less wide'} than angle ${names[i]}.`]), ['Look how far the two lines are open. How long they are does not matter.', `From smallest to biggest: ${sorted.map(s => names[size.indexOf(s)]).join(', ')}.`]);
  };
  const NAMES_OF = [[a => a < 90, 'smaller than a right angle', 'an acute angle'], [a => a === 90, 'exactly a right angle', 'a right angle'], [a => a > 90 && a < 180, 'bigger than a right angle', 'an obtuse angle'], [a => a === 180, 'a straight line', 'a straight line']];
  const hourAngle = (rng, level) => {
    const h = int(rng, 1, 11), a = between12(h), word = level === 1 ? 1 : 2, right = NAMES_OF.find(n => n[0](a))[word], straight = 'Only at 6 o’clock do the hands make a straight line.';
    return choice(rng, level === 1 ? `Look at the hands at ${h} o’clock. How big is the angle between them?` : `At ${h} o’clock, what kind of angle do the two hands make?`, level === 1 ? svg(clock(h * 60), 'A clock face') : '', right, NAMES_OF.filter(n => n[word] !== right).map(n => [n[word], n[word] === NAMES_OF[3][word] ? straight : a === 90 ? `At ${h} o’clock the hands make a square corner.` : `At 3 o’clock it is a right angle. At ${h} o’clock the hands are ${a > 90 ? 'wider open' : 'closer together'}.`]), [level === 1 ? 'At 3 o’clock the hands make a right angle.' : 'An acute angle is smaller than a right angle. An obtuse angle is bigger.', `At ${h} o’clock they are ${many(a / 30, 'number')} apart, and a right angle is 3 numbers. So it is ${right}.`], svg(clock(h * 60), 'A clock face'));
  };
  const countAngles = rng => {
    const ask = oneOf(rng, [['acute', a => a < 90, 'smaller than'], ['obtuse', a => a > 90, 'bigger than']]), size = shuffle(rng, [90, ...range(4, () => rng() < .5 ? int(rng, 25, 65) : int(rng, 115, 155))]), n = size.filter(ask[1]).length, col = some(rng, BRIGHT, 5), draw = tell => svg(beside(size.map((d, i) => { const p = angle(d, oneOf(() => .1 + i * .2, LEVEL), col[i], 56); return tell && ask[1](d) ? pic(160, 160, p.body + T.TICK(140, 20)) : p; }), 0), 'Five angles');
    return typed(`How many of these five angles are ${ask[0]}?`, draw(), n, 'angles', [[4 - n, `Those are the ${ask[0] === 'acute' ? 'obtuse' : 'acute'} ones.`], [n + 1, 'One of them is a right angle. It is neither acute nor obtuse.'], [5, 'Not all of them. Compare each one with the corner of a page.']], [`${cap(ask[0])} means ${ask[2]} a right angle.`, `${n === 1 ? '1 angle is' : `${n} angles are`} ${ask[2]} the corner of a page.`], draw(true));
  };

  // ---------- Lines ----------
  const FLATLINES = { E: 3, F: 2, H: 1, Z: 2, T: 1, L: 1 }, UPRIGHT = { E: 1, F: 1, H: 2, N: 2, M: 2, T: 1, L: 1 }, WIDE_IN = { E: 1, F: 1, H: 1, N: 1, M: 1, Z: 1 };
  const LETTER = { E: 'M20 10H4V80H20M4 45H18', F: 'M20 10H4V80M4 45H18', H: 'M4 10V80M48 10V80M4 45H48', Z: 'M4 10H48L4 80H48', T: 'M2 10H50M26 10V80', L: 'M4 10V80H44', N: 'M4 80V10L48 80V10', M: 'M4 80V10L30 60L56 10V80', V: 'M4 10L28 80L52 10', X: 'M4 10L50 80M50 10L4 80' };
  for (const k of ['E', 'F']) LETTER[k] = LETTER[k].replaceAll('H20', 'H46').replace('M20 ', 'M46 ').replace('H18', 'H40');
  const letterPic = (k, colour) => pic(120, 116, at(32, 14, path(LETTER[k], ['none', colour[1]], 8, 'stroke-linecap="square" stroke-linejoin="miter"')));
  const letterLines = rng => {
    const flat = rng() < .5, from = flat ? FLATLINES : UPRIGHT, k = oneOf(rng, Object.keys(from)), n = from[k], colour = oneOf(rng, BRIGHT), word = flat ? 'horizontal' : 'vertical';
    return typed(`How many ${word} lines does this letter have?`, svg(letterPic(k, colour), `The letter ${k}`), n, 'lines', [[(flat ? UPRIGHT : FLATLINES)[k], flat ? 'You counted the vertical ones. Horizontal lines go straight across.' : 'You counted the horizontal ones. Vertical lines go straight up and down.'], [0, `Look again. ${flat ? 'Horizontal lines go straight across.' : 'Vertical lines go straight up and down.'}`], [n + 1, 'One of your lines goes another way.']], [flat ? 'Horizontal means flat, like the floor.' : 'Vertical means straight up and down, like a flagpole.', `The letter ${k} has ${many(n, `${word} line`)}.`]);
  };
  const letterPairs = (rng, level) => {
    const across = level > 1 && rng() < .5, good = across ? ['L', 'T', 'E', 'F', 'H'] : Object.keys(WIDE_IN), bad = across ? ['V', 'X', 'Z', 'N', 'M'] : ['L', 'T', 'V', 'X'], right = oneOf(rng, good), colour = oneOf(rng, BRIGHT);
    return choice(rng, across ? 'Which letter has two lines that make a square corner?' : 'Which letter has two lines that are parallel?', '', right, some(rng, bad, 3).map(k => [k, across ? 'No two lines here make a square corner.' : 'No two lines here go the same way. Make them longer, and they meet.']), [across ? 'A square corner is like the corner of a page.' : 'Parallel lines go the same way and never meet.', `Look at the letter ${right}.`], '', k => svg(letterPic(k, colour), `The letter ${k}`));
  };

  // ---------- The other half ----------
  const missing = (rng, level) => { // a few squares of the other half are there already
    const n = [4, 5, 5][level - 1], reach = [3, 3, 4][level - 1], runs = range(n, () => int(rng, 1, reach)), down = level === 3, colour = oneOf(rng, BRIGHT), half = sum(runs), there = level === 1 ? 0 : int(rng, 1, Math.min(level + 1, half - 2)), sides = down ? ['top', 'bottom'] : ['left', 'right'];
    let left = there; const part = runs.map(r => { const k = Math.min(r, left); left -= k; return k; }), whole = T.halves(runs, reach, [], colour, sides), holes = [];
    const first = T.halves(runs, reach, [], colour, [sides[0]]), other = T.halves(part, reach, [], colour, [sides[1]]), draw = svg(down ? below([first, other], -20) : beside([first, other], -20), 'One half of a shape, and a piece of the other half');
    return typed(there ? `The two halves must match at the fold line. How many more squares do you colour on the ${down ? 'bottom' : 'right'}?` : 'The two halves must match at the fold line. How many squares do you colour on the right?', draw, half - there, 'squares', [[half, there ? 'That is the whole half. Some of it is coloured already.' : 0], [2 * half - there, 'That is the whole shape. How many are missing?'], [there, 'Those are coloured already.']].filter(t => t[1]), [`The ${down ? 'top' : 'left'} half has ${half} squares, so the other half needs ${half}.`, there ? `${many(there, 'square')} ${there === 1 ? 'is' : 'are'} there already: ${half} − ${there} = ${half - there}.` : `Every square needs a partner: ${half}.`], svg(whole, 'The whole shape with its fold line'));
  };

  // ---------- Tenths ----------
  const strip = (on, colour, by = 10) => pic(by * 44 + 8, 72, range(by, i => rect(4 + i * 44, 4, 44, 60, i < on ? colour : [PAPER, INK], 'stroke-width="3"')).join(''));
  const STRIP = 'A strip with 10 equal parts', tenthsOf = n => many(n, 'tenth');
  const tenthsLeft = rng => {
    const n = int(rng, 1, 9), colour = oneOf(rng, BRIGHT), not = rng() < .6;
    return typed(not ? 'How many tenths of the strip are not coloured?' : 'How many tenths of the strip are coloured?', svg(strip(n, colour), STRIP), not ? 10 - n : n, 'tenths', [[not ? n : 10 - n, not ? 'Those are coloured. Count the white ones.' : 'Those are white. Count the coloured ones.'], [10, 'That is the whole strip.']], ['The strip has 10 equal parts. Each one is one tenth.', not ? `10 − ${n} = ${10 - n}.` : `${n} of the 10 parts ${n === 1 ? 'is' : 'are'} coloured.`]);
  };
  const JOBS = [['paints', 'of the fence'], ['walks', 'of the track'], ['reads', 'of the book'], ['fills', 'of the tank'], ['digs', 'of the garden']];
  const tenthsStory = rng => {
    const [does, what] = oneOf(rng, JOBS), who = kid(rng), a = int(rng, 1, 5), b = int(rng, 1, 9 - a), left = rng() < .5, n = left ? 10 - a - b : a + b;
    return typed(`${who} ${does} ${tenthsOf(a)} ${what} in the morning and ${tenthsOf(b)} after lunch. How many tenths are ${left ? 'still to do' : 'done'}?`, '', n, 'tenths', [[left ? a + b : 10 - a - b, left ? 'That is what is done. A whole is 10 tenths.' : 'That is what is still to do.'], [Math.abs(a - b), 'You took away. Both parts are done, so add them.'], [10 - a, 'You forgot what happens after lunch.']], [`Done: ${a} + ${b} = ${a + b} tenths.`, left ? `The whole is 10 tenths: 10 − ${a + b} = ${n}.` : `So ${tenthsOf(n)} ${n === 1 ? 'is' : 'are'} done.`], svg(strip(a + b, TEAL), STRIP));
  };
  const wholeTenths = rng => {
    const w = int(rng, 1, 5), t = int(rng, 1, 9), back = rng() < .4;
    return back ? choice(rng, `How much is ${w * 10 + t} tenths?`, '', `${w} whole and ${tenthsOf(t)}`, [[`${t} whole and ${tenthsOf(w)}`, 'You swapped the two parts.'], [`${w * 10} whole and ${tenthsOf(t)}`, `${w * 10} tenths make only ${w} whole.`], [`${w + 1} whole and ${tenthsOf(t)}`, `${w + 1} whole would need ${w * 10 + 10} tenths.`]].filter(c => c[0] !== `${w} whole and ${tenthsOf(t)}`).concat([[`${w} whole and ${tenthsOf(t === 9 ? 8 : t + 1)}`, `${w * 10 + t} − ${w * 10} = ${t}.`]]), ['10 tenths make 1 whole.', `${w * 10} tenths make ${w}, and ${t} more ${t === 1 ? 'is' : 'are'} left.`])
      : typed(`How many tenths are there in ${w} whole and ${tenthsOf(t)}?`, svg(below([...range(w, () => strip(10, SUN)), strip(t, SUN)].slice(-3), 4), STRIP), w * 10 + t, 'tenths', [[w + t, `You added ${w} and ${t}. Each whole has 10 tenths.`], [w * 10, 'Those are the whole ones. Some more tenths are left.'], [t * 10 + w, 'You swapped the two parts.']], [`Each whole has 10 tenths: ${w} × 10 = ${w * 10}.`, `${w * 10} + ${t} = ${w * 10 + t}.`]);
  };
  const nearHalf = rng => {
    const more = rng() < .5, right = more ? int(rng, 6, 9) : int(rng, 1, 4), wrong = shuffle(rng, range(9, i => i + 1).filter(k => more ? k < 5 : k > 5)).slice(0, 2);
    return choice(rng, `Which is ${more ? 'more' : 'less'} than one half?`, '', tenthsOf(right), [['5 tenths', '5 tenths is exactly one half.'], ...wrong.map(k => [tenthsOf(k), `One half is 5 tenths. ${k} is ${more ? 'less' : 'more'} than 5.`])], ['A whole is 10 tenths, so one half is 5 tenths.', `${right} is ${more ? 'more' : 'less'} than 5.`], svg(strip(right, LEAF), STRIP));
  };

  // ---------- Tens, counting, small sums ----------
  const tensMissing = rng => {
    const t = int(rng, 2, 9), who = kid(rng), money = rng() < .5;
    return typed(money ? `${who} has ${many(t, 'note')} of $10. How many more notes of $10 make $100?` : `${who} has ${t} full boxes with 10 pencils in each. How many more full boxes make 100 pencils?`, '', 10 - t, money ? 'notes' : 'boxes', [[10 - t + 1, 'That is one too many. Count up to 10 from what is there.'], [10 - t - 1, 'That is one too few. One more is still needed.'], [10, 'You need 10 altogether. Some are there already.']], ['10 tens make 100.', `${t} are there already: 10 − ${t} = ${10 - t}.`]);
  };
  const countBack = (rng, level) => {
    const up = rng() < .4, k = level === 2 ? int(rng, 3, 5) : int(rng, 6, 9), ten = int(rng, 2, 9) * 10, from = up ? ten - int(rng, 1, 3) : ten + int(rng, 1, 3), end = up ? from + k : from - k, list = range(k + 1, i => up ? from + i : from - i);
    if (level === 2) return typed(`Start at ${from}. Count ${up ? 'on' : 'back'} ${k} by ones. What number do you stop at?`, '', end, '', [[up ? end - 1 : end + 1, `You counted ${from} as the first step. The first step goes to ${list[1]}.`], [up ? from - k : from + k, `You counted the other way.`]], [`Say the next numbers: ${list.slice(1).join(', ')}.`, `You stop at ${end}.`]);
    const gap = int(rng, 2, k - 2), said = list.filter((_, i) => i !== gap);
    return oneOf(rng, [
      () => typed(`${kid(rng)} counts by ones: ${said.join(', ')}. One number is left out. Which one?`, '', list[gap], '', [[list[gap - 1], 'That one is there. Look at the gap after it.'], [list[gap + 1], 'That one is there. Look at the gap before it.']], ['Say the numbers one by one and listen for the jump.', `After ${list[gap - 1]} comes ${list[gap]}, not ${list[gap + 1]}.`]),
      () => typed(`${kid(rng)} counts ${up ? 'on' : 'back'} by ones and says ${from} first. What is the number that comes ${k + 1}th?`, '', end, '', [[up ? end + 1 : end - 1, `${from} is the first number, so there are only ${k} steps.`], [up ? from - k : from + k, 'You counted the other way.']], [`Say them: ${list.join(', ')}.`, `The last one is ${end}.`]),
      () => typed(`Count all the whole numbers from ${Math.min(from, end)} to ${Math.max(from, end)}. How many numbers do you say?`, '', k + 1, 'numbers', [[k, 'That is how many steps there are. The first number counts too.'], [k + 2, 'That is one too many.']], [`Say them: ${[...list].sort((a, b) => a - b).join(', ')}.`, `That makes ${k + 1} numbers, with the first and the last.`]),
    ])();
  };
  const digitCards = rng => {
    const [a, b, c] = some(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9], 3).sort((x, y) => x - y), all = [a, b, c].flatMap(x => [a, b, c].filter(y => y !== x).map(y => x * 10 + y)).sort((x, y) => x - y), most = rng() < .5, fits = all.filter(n => most ? n < c * 10 : n > a * 10 + 9), n = most ? Math.max(...fits) : Math.min(...fits), lim = most ? c * 10 : a * 10 + 9;
    return typed(`Use two of the cards ${a}, ${b} and ${c} to make a number ${most ? 'less' : 'more'} than ${lim}. What is the ${most ? 'biggest' : 'smallest'} one you can make?`, '', n, '', [[most ? all.at(-1) : all[0], `That one is ${most ? 'not less' : 'not more'} than ${lim}.`], [Number([...String(n)].reverse().join('')), 'You swapped the tens and the ones.'], ...fits.filter(x => x !== n).map(x => [x, `It fits, but you can make a ${most ? 'bigger' : 'smaller'} one.`])], [`The tens digit cannot be ${most ? c : a}. So take ${b} tens.`, `Then the ${most ? 'biggest' : 'smallest'} card that is left goes to the ones: ${n}.`]);
  };
  const middle = rng => {
    const gap = int(rng, 2, 9), a = int(rng, 1, 10) * 5 + int(rng, 0, 4), b = a + 2 * gap;
    return typed('The arrow is exactly in the middle. What number does it point to?', svg(numberLine(a, b, 1, [a, b], { arrow: a + gap }), 'A number line'), a + gap, '', [[gap, `That is how far it is from ${a}. Add it to ${a}.`], [2 * gap, 'That is how long the whole line is.'], [a + 10, 'You went on by 10. Find out how long the line is first.']], [`From ${a} to ${b} is ${2 * gap}. Half of that is ${gap}.`, `${a} + ${gap} = ${a + gap}.`], svg(numberLine(a, b, 2, [a, b], { hops: [[a, a + gap, `+${gap}`], [a + gap, b, `+${gap}`]], extra: [a + gap] }), 'A number line'));
  };
  const overTen = rng => {
    const ten = int(rng, 3, 9) * 10, x = int(rng, 2, 8), y = int(rng, 2, 9), a = ten - x, b = ten + y, who = kid(rng), [say, unit] = oneOf(rng, [[`${who} is on page ${a}. The story ends on page ${b}. How many more pages is that?`, 'pages'], [`${who} has $${a} and wants something for $${b}. How many more dollars does ${who} need?`, 'dollars'], [`The plant was ${a} cm high last month. Now it is ${b} cm high. How many centimetres did it grow?`, 'cm'], [`${who} scored ${a} points before lunch and has ${b} points now. How many points came after lunch?`, 'points']]);
    return typed(say, '', x + y, unit, [[a + b, 'You added. Find how far it is from one number to the other.'], [x + y + 10, 'That is one ten too many.'], [Math.abs(y - x), `Go to ${ten} first, then on to ${b}. Add the two jumps.`]], [`Go to the next ten: ${a} + ${x} = ${ten}.`, `Then on to ${b}: ${x} + ${y} = ${x + y}.`], svg(hops([String(a), String(ten), String(b)], [`+${x}`, `+${y}`]), 'Two jumps on a number line'));
  };
  const hiddenGroup = rng => { // 4 + 4 + 8 is 4 groups of 4
    const k = oneOf(rng, [2, 3, 4, 5, 10]), a = int(rng, 2, 4), b = int(rng, 2, 3), n = a + b;
    return typed(`${[...range(a, () => k), k * b].join(' + ')} is the same as ? × ${k}. What number is missing?`, '', n, '', [[a + 1, `Look at the ${k * b}. It is more than one group of ${k}.`], [a, `Those are the groups of ${k} you can see. The ${k * b} has groups of ${k} in it too.`], [n * k, 'That is the answer of the whole sum. How many groups is it?']], [`${k * b} is ${b} groups of ${k}.`, `${a} + ${b} = ${n} groups of ${k}.`], svg(hops(range(n + 1, i => String(i * k)), range(n, () => `+${k}`)), 'Equal jumps on a number line'));
  };
  const handOnly = rng => { // only the short hand is there
    const h = int(rng, 1, 12), half = rng() < .65, next = h % 12 + 1, right = half ? `half past ${h}` : `${h} o’clock`, spot = (x, r) => [r * Math.sin(x * Math.PI / 6), -r * Math.cos(x * Math.PI / 6)];
    const face = svg(pic(240, 240, at(120, 120, T.circle(0, 0, 112, [PAPER, SUN[1]], 'stroke-width="5"') + range(12, i => label(...spot(i + 1, 90), i + 1, 22)).join('') + line(0, 0, ...spot(h + (half ? .5 : 0), 46), CORAL[1], 9, 'stroke-linecap="round"') + T.circle(0, 0, 7, [INK, INK]))), 'A clock with only the short hand');
    const words = half ? 'half past' : 'o’clock', extra = uniq([half ? 'o’clock' : 'half past', 'quarter past', 'quarter to', String(half ? next : h % 12 + 1)]).filter(t => t !== words && t !== String(h));
    return MATHS_FORMS.put(rng, { form: 'table', topic: 'mt_0XxyaQLRhn', text: 'The long hand of this clock has come off. The short hand still works. What time is it? Put a card in each box.', picture: face,
      head: ['in words', 'hour'], rows: [[0, 1]],
      slots: [{ name: 'in words', right: words, why: half ? 'The short hand is half way between two numbers, so it is half past.' : 'The short hand points straight at a number, so it is o’clock.' }, { name: 'hour', right: h, why: half ? `The short hand has passed ${h} but not reached ${next}.` : `The short hand points straight at ${h}.` }], extra,
      steps: [half ? `The short hand is half way between ${h} and ${next}.` : `The short hand points straight at the ${h}.`, `So it is ${right}.`], explain: svg(clock(h * 60 % 720 + (half ? 30 : 0)), 'A clock face') });
  };
  const LOAD = ['ball', 'book', 'hat', 'cup', 'shoe', 'brick', 'apple', 'phone', 'key', 'spoon'];
  const lightChain = rng => {
    const [a, b, c, d] = some(rng, LOAD, 4), light = rng() < .5, say = shuffle(rng, [rng() < .5 ? `The ${a} is lighter than the ${b}.` : `The ${b} is heavier than the ${a}.`, rng() < .5 ? `The ${b} is lighter than the ${c}.` : `The ${c} is heavier than the ${b}.`]), right = light ? a : c;
    return choice(rng, `${say.join(' ')} Which one is the ${light ? 'lightest' : 'heaviest'}?`, '', `the ${right}`, [[`the ${b}`, `The ${b} is in the middle.`], [`the ${light ? c : a}`, `That is the ${light ? 'heaviest' : 'lightest'} one.`], ['You cannot know.', `You can. Both sentences are about the ${b}, so put the other two on its two sides.`]], ['Write the three things in a row, from light to heavy.', `${cap(a)}, ${b}, ${c}. So the ${right} is the ${light ? 'lightest' : 'heaviest'}.`]);
  };
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const dayMove = rng => {
    const d = int(rng, 0, 6), n = int(rng, 2, 5), ago = rng() < .5, day = k => DAYS[((d + k) % 7 + 7) % 7], right = day(ago ? -n : n);
    return choice(rng, ago ? `Today is ${DAYS[d]}. What day was it ${n} days ago?` : `Today is ${DAYS[d]}. What day will it be in ${n} days?`, '', right, [[day(ago ? n : -n), `You went the wrong way. ${ago ? '“Ago” goes back.' : '“In” goes on to later days.'}`], [day(ago ? 1 - n : n - 1), `You counted ${DAYS[d]} too. The first step goes to ${day(ago ? -1 : 1)}.`], [day(ago ? -n - 1 : n + 1), 'That is one day too far.'], [DAYS[d], 'That is today.']], [`Start with the day ${ago ? 'before' : 'after'}: ${range(n, i => day(ago ? -i - 1 : i + 1)).join(', ')}.`, `So it ${ago ? 'was' : 'will be'} ${right}.`]);
  };

  // [share, makers] for level 1, 2 and 3
  const TABLE = {
    'mt_-hTTat0mBR': { 1: [.8, [partOf(2), partOf(2), halfDrawn]], 2: [1, [wholesFrom(2), moreThanHalf]], 3: [1, [backTo(2), halfWhy]] },
    'mt_g3W0mdADVu': { 2: [.7, [partOf(4), quarterCount, wholesFrom(4)]], 3: [.8, [backTo(4), quartersLeft, threeQuarters]] },
    'mt_hyvHv2BCwb': { 1: [.7, [slices]], 2: [.8, [unitParts]], 3: [1, [between, whoMore, whoMore]] },
    'mt_fEuoBYw6bU': { 1: [.4, [countSolids]], 2: [.8, [countSolids, countSolids, oddOne]], 3: [1, [countSolids, together]] },
    'mt_Mnodea7mG_': { 1: [.8, [faceKind, facesOnly]], 2: [.8, [parts, faceKind]], 3: [.8, [twoSolids]] },
    'mt_UooUHC_V7U': { 1: [.8, [solidClue]], 2: [.8, [solidClue]], 3: [.8, [solidClue]] }, 'mt_Xt1cRqaBOW': { 1: [.8, [flatClue]], 2: [.8, [flatClue]], 3: [.8, [flatClue]] },
    'mt_MFfYcnv6Tv': { 1: [.8, [squareCorner, quarterTurn, quarterTurn]], 2: [.4, [quarterTurn]] }, 'mt_8OAGVdeTJ_': { 1: [.8, [fourAngles, clockAngle]], 2: [.8, [fourAngles, (rng, level) => hoursText(clockAngle(rng, level))]], 3: [.8, [fourAngles, sameAngle]] },
    'mt_h0CVtqI2xo': { 1: [.7, [hourAngle]], 2: [.7, [hourAngle, countAngles]] }, 'mt_u23IGDxOpk': { 1: [.6, [letterLines, letterPairs]], 2: [.5, [letterPairs]] }, 'mt_hR2Y7NhMSY': { 1: [.4, [missing]], 2: [.4, [missing]], 3: [.4, [missing]] },
    'mt_YzM5goBctT': { 1: [.6, [tenthsLeft]], 2: [.8, [tenthsStory, wholeTenths, nearHalf]] }, 'mt_8gy7uxRlF6': { 1: [.6, [tensMissing]] }, 'mt_EXlmTURK_o': { 1: [.6, [dayMove]] },
    // The third level asked the same as the first
    'mt_M5PPDJStGm': { 2: [1, [countBack]], 3: [1, [countBack]] }, 'mt_U0waNfD8PB': { 3: [.7, [digitCards]] }, 'mt_19j_5AuuQI': { 3: [.7, [middle]] }, 'mt_ezc2m_0dzN': { 3: [.7, [overTen]] }, 'mt_PZ909yPrEC': { 3: [.7, [hiddenGroup]] }, 'mt_0XxyaQLRhn': { 3: [.7, [handOnly]] }, 'mt_-P1kdZhHbL': { 3: [.7, [lightChain]] },
  };
  Object.assign(TABLE, MATHS_STORIES.POINTS);
  const share = (topic, level) => TABLE[topic]?.[level]?.[0] ?? 0;
  function make(rng, level, topic) {
    const ids = Object.keys(TABLE).filter(id => TABLE[id][level]), id = TABLE[topic] ? topic : oneOf(rng, ids), own = TABLE[id][level];
    return own ? { ...oneOf(rng, own[1])(rng, level), topic: id } : { topic: null };
  }
  const KINDS = [{ id: 'wide', name: '补大的题库', codes: [], topics: Object.keys(TABLE), make }];
  return { KINDS, TABLE, share };
})();

if (typeof module !== 'undefined') module.exports = MATHS_WIDE;
