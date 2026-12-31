// The steps between the levels. 45 times a level had no question of its own, and then topics.js took a harder one: a child on level 1 of "the equals sign" got 73 + 25 = 54 + ?.
// Here is one easier question for every one of those places: TABLE[point][level]. The other makers stay as they are. How hard every level of every point is: maths-grades.js.
// A question looks the same as in pictures.js. Most of them want a number or an order, because a choice can be guessed. A typed answer has traps: [wrong, why].
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js'), MATHS_FORMS: require('./maths-forms.js') });
const MATHS_BRIDGE = (() => {
  const T = PICTURES.TOOLS, { int, oneOf, range, sum, shuffle, some, NAMES, many, SKY, LEAF, SUN, CORAL, BRIGHT, svg, pic, at, label, beside, below, titled, digital, clock, hops, bars, numberLine, pics } = T;
  const norm = t => (t % 720 + 720) % 720, cap = s => s[0].toUpperCase() + s.slice(1);
  const typed = (text, picture, answer, unit, traps, steps, explain = '') => ({ text, picture, unit, answer, traps: traps.filter(([n], i) => n !== answer && Number.isInteger(n) && n >= 0 && traps.findIndex(t => t[0] === n) === i), steps, explain });
  const BLOCKS = 'Number blocks: squares of a hundred, sticks of ten and single ones', LINE = 'A number line', TIMES = 'A time line', BARS = 'Bars that show the numbers', MAP = 'A map with squares', SCALES = 'Balance scales', SOLID = 'A solid object';
  const blocks = (h, t, o, more) => svg(T.blocks(h, t, o, more), BLOCKS), face = t => svg(clock(t), 'A clock face'), cards = list => svg(T.sumCards(list), 'A sum with one number missing');
  const jump = (points, how, name = LINE) => svg(hops(points.map(String), how), name);
  const minutes = (from, to) => jump([digital(from), digital(to)], [`${to - from} minutes`], TIMES);

  // ---------- Numbers ----------
  function tenTens(rng) { // ten tens and a few more
    const t = int(rng, 10, 13), more = t - 10;
    return typed('Each stick is 1 ten. What number do all the sticks make?', blocks(0, t, 0), t * 10, '', [[t, 'That is how many sticks there are. Each stick is worth 10.'], [100 + more, 'The sticks after the first ten are tens too, not ones.']],
      [`Count the sticks: ${t} tens.`, '10 tens make 100.', more ? `${many(more, 'ten')} more ${more === 1 ? 'makes' : 'make'} ${more * 10}: 100 + ${more * 10} = ${t * 10}.` : 'So the number is 100.'], blocks(0, t, 0, { tell: true, ring: 'tens' }));
  }
  function takeBlocks(rng, level) { // hundreds only, then tens, and nothing has to be swapped
    const h = int(rng, 3, 5), t = int(rng, level === 1 ? 1 : 4, 8), o = int(rng, 1, 9), n = h * 100 + t * 10 + o, k = level === 1 ? int(rng, 1, h - 1) : int(rng, 2, t - 1), by = level === 1 ? 100 : 10, one = level === 1 ? 'hundred' : 'ten', left = n - k * by;
    return typed(`Take away ${many(k, one)} from these blocks. What number is left?`, blocks(h, t, o), left, '', [[n - k, `You took away ${k}. ${many(k, one)} ${k === 1 ? 'is' : 'are'} worth ${k * by}.`], [n, 'That is the number before you take anything away.'], [k * by, 'That is what you take away. How much is left?'], [n + k * by, 'You added. Take them away.']],
      [`The blocks show ${n}.`, `${many(k, one)} ${k === 1 ? 'is' : 'are'} ${k * by}. Only the ${one}s change.`, `${n} − ${k * by} = ${left}.`], T.beforeAfter([h, t, o], level === 1 ? [h - k, t, o] : [h, t - k, o], `${n} − ${k * by} = ${left}`, level === 1 ? 0 : k));
  }
  function nextNumber(rng) { // in the hundreds, and only over a ten
    const ten = int(rng, 11, 39) * 10 + (rng() < .5 ? 10 : 0), base = ten % 100 ? ten : ten + 20, up = rng() < .5, end = up ? base : base - 1, nums = range(5, i => up ? end - 4 + i : end + 4 - i), gap = nums[3];
    return typed(`The numbers go ${up ? 'up' : 'down'} by one each time. What number goes on the last carriage?`, svg(T.trail(nums, 4, 'train'), 'Train carriages with numbers'), end, '', [[up ? gap - 1 : gap + 1, 'You went the other way.'], [up ? gap + 10 : gap - 10, `That is a jump of 10. The numbers go ${up ? 'up' : 'down'} by one.`], [up ? end + 1 : end - 1, 'You jumped over one number.']],
      [`The carriage before it is ${gap}.`, `${up ? 'One more' : 'One less'}: ${gap} ${up ? '+' : '−'} 1 = ${end}.`], svg(T.trail(nums, 4, 'train', up ? '+1' : '−1'), 'The train with every step drawn'));
  }
  // hundreds or thousands that are all different: the first digit is enough
  function inOrder(topic, top, tail) {
    return rng => {
      const list = some(rng, range(8, i => i + 1), 4).map(d => d * top + int(rng, 0, tail)), big = rng() < .5, sorted = [...list].sort((a, b) => big ? b - a : a - b), place = top === 100 ? 'hundreds' : 'thousands';
      return { ...MATHS_FORMS.order(rng, { topic, text: `Put the numbers in order. Start with the ${big ? 'biggest' : 'smallest'}.`, list: sorted.map(String), ends: big ? ['biggest', 'smallest'] : ['smallest', 'biggest'], steps: [`Look at the ${place} first: ${sorted.map(n => Math.floor(n / top)).join(', ')}.`, `They are all different, so that is enough: ${sorted.join(', ')}.`] }) };
    };
  }
  function onTheLine(rng) { // ten jumps of 10 inside one hundred
    const h = int(rng, 1, 8) * 100, k = oneOf(rng, [1, 2, 3, 4, 6, 7, 8, 9]), x = h + k * 10, from = k < 5 ? h : h + 50, j = k % 5;
    return typed('What number does the arrow point to?', svg(numberLine(h, h + 100, 10, [h, h + 50, h + 100], { arrow: x }), LINE), x, '', [[h + k, 'Each jump is 10, not 1.'], [x + 10, 'You counted one jump too many. The first mark is the start.'], [x - 10, 'Count the last jump too.'], [k * 10, `The line does not start at 0. It starts at ${h}.`]],
      [`From ${h} to ${h + 100} there are 10 jumps, so each jump is 10.`, `Count on from ${from}: ${range(j, i => from + (i + 1) * 10).join(', ')}.`], svg(numberLine(h, h + 100, 10, [h, h + 50, h + 100], { hops: range(j, i => [from + i * 10, from + i * 10 + 10, '+10']), extra: [x] }), LINE));
  }

  // ---------- Sums with a gap ----------
  function backwards(rng) { // ? − b = c, below 20
    const T = int(rng, 8, 18), b = int(rng, 2, T - 3), c = T - b;
    return typed('What number is missing?', cards(['□', '−', b, '=', c]), T, '', [[Math.abs(c - b), `The missing number is there before ${b} goes away. It is more than ${c}.`], [c, `${c} is what is left. Put the ${b} back.`]], [`Some number is there first. ${b} goes away and ${c} is left.`, `Put the ${b} back: ${c} + ${b} = ${T}.`], svg(bars([{ parts: [[T, SUN]] }, { parts: [[b, LEAF], [c, SKY]] }]), BARS));
  }
  function wentAway(rng) { // T − ? = c, below 20
    const T = int(rng, 9, 18), b = int(rng, 2, T - 3), c = T - b;
    return typed('What number is missing?', cards([T, '−', '□', '=', c]), b, '', [[T + c, `The number that goes away is less than ${T}.`], [T, `${T} is there first. How many go away?`]], [`${T} is there first and ${c} is left.`, `Count up from ${c} to ${T}, or take away: ${T} − ${c} = ${b}.`], svg(bars([{ parts: [[T, SKY]] }, { parts: [[c, LEAF], [b, SUN]] }]), BARS));
  }
  function bothSides(rng, level) { // 6 + 4 = 7 + ?
    const T = level === 1 ? int(rng, 6, 10) : int(rng, 12, 20), a = int(rng, 2, T - 2);
    let c;
    do c = int(rng, 1, T - 1); while (c === a || c === T - a && level === 2);
    const b = T - a, x = T - c, side = [c, '+', '□'];
    return typed('Both sides of the equals sign are worth the same. What number is missing?', cards(rng() < .5 ? [a, '+', b, '=', ...side] : [a, '+', b, '=', '□', '+', c]), x, '', [[T, `${a} + ${b} is ${T}. But the other side has ${c} already.`], [T + c, 'You added all the numbers. Both sides have to be worth the same.'], ...(b === x ? [] : [[b, `${b} is on the left. Then the right side is ${c} + ${b}. Is that the same?`]])],
      [`Add the side you know: ${a} + ${b} = ${T}.`, `The other side is worth ${T} too. One part is ${c}.`, `${T} − ${c} = ${x}.`], svg(bars([{ parts: [[a, SKY], [b, LEAF]] }, { parts: [[c, CORAL], [x, SUN]] }]), BARS));
  }
  function threeParts(rng, level) { // 3 + ? + 5 = 12, then with tens
    const [a, c, x] = level === 1 ? range(3, () => int(rng, 2, 5)) : [int(rng, 1, 3) * 10, int(rng, 1, 2) * 10, int(rng, 2, 9)], T = a + c + x;
    return typed('What number is missing?', cards([a, '+', '□', '+', c, '=', T]), x, '', [[T - a, `You took away ${a}. Take away ${c} too.`], [T - c, `You took away ${c}. Take away ${a} too.`], [T, `${T} is what all three make together.`]],
      [`Add the parts you know: ${a} + ${c} = ${a + c}.`, `${T} − ${a + c} = ${x}.`], svg(bars([{ parts: [[T, SKY]] }, { parts: [[a, LEAF], [c, CORAL], [x, SUN]] }]), BARS));
  }

  // ---------- Stories and groups ----------
  const THINGS = { apple: 'apples', star: 'stars', shell: 'shells', flower: 'flowers', fish: 'fish' };
  function oneStep(rng) {
    const A = oneOf(rng, NAMES), t = oneOf(rng, ['shells', 'stickers', 'marbles', 'cards', 'stamps']), T = int(rng, 11, 20), b = int(rng, 3, 8), a = T - b, plus = rng() < .5;
    return plus ? typed(`${A} has ${a} ${t} and finds ${b} more. How many ${t} does ${A} have now?`, '', T, t, [[a - b, 'Finding more makes it bigger, so add.'], [a, 'That is how many there were at the start.']], ['Finding more means adding.', `${a} + ${b} = ${T}.`], jump([a, T], [`+${b}`]))
      : typed(`${A} has ${T} ${t} and gives ${b} away. How many ${t} does ${A} have now?`, '', a, t, [[T + b, 'Giving away makes it smaller, so take away.'], [b, 'That is how many went away. How many are left?']], ['Giving away means taking away.', `${T} − ${b} = ${a}.`], jump([T, a], [`−${b}`]));
  }
  const PLATE = 'Plates with the same number of things on each';
  function groups(rng, level) { // count them, then write what the picture says
    const g = int(rng, 2, 4), icon = oneOf(rng, Object.keys(THINGS)), things = THINGS[icon];
    let n;
    do n = int(rng, 2, 5); while (n === g);
    const N = g * n, draw = tell => svg(T.plates(g, n, T.ICONS[icon], tell), PLATE);
    if (level === 1) return typed(`There are ${g} plates with ${n} ${things} on each plate. How many ${things} are there altogether?`, draw(), N, things, [[g + n, `That is ${g} plus ${n}. Add ${n} once for every plate.`], [n, 'That is only one plate.'], [N - n, 'One plate is missing.']], [`Every plate has ${n}.`, `Add ${n} for each plate: ${range(g, () => n).join(' + ')} = ${N}.`], draw(true));
    const long = range(g, () => n).join(' + ');
    return typed(`${long} is the same as ? × ${n}. What number goes in the place of the question mark?`, draw(), g, '', [[N, `${N} is how many there are altogether. How many groups of ${n} are there?`], [n, `${n} is how many there are in one group. Count the groups.`]], [`Count how often ${n} is there: ${g} times.`, `So ${long} = ${g} × ${n}.`], draw(true));
  }
  function share(rng, level) {
    const g = int(rng, 2, level === 1 ? 4 : 5), icon = oneOf(rng, Object.keys(THINGS)), things = THINGS[icon];
    let n;
    do n = int(rng, 2, level === 1 ? 4 : 5); while (n === g);
    const N = g * n, all = svg(T.heap(N, icon), `A group of ${things}`), boxes = svg(T.heap(N, icon, g, 1), `${g} equal groups of ${things}`);
    if (level === 1) return typed(`${g} children share these ${N} ${things} so that everyone gets the same. How many ${things} does each child get?`, all, n, things, [[N, 'That is all of them. Share them out.'], [g, 'That is how many children there are.'], [N - g, `You took ${g} away. Give one to each child again and again, until none are left.`]], [`Give one to each child, again and again, until none are left.`, `${N} shared by ${g} is ${n} each: ${N} ÷ ${g} = ${n}.`], boxes);
    return typed(`Put these ${N} ${things} into bags of ${n}. How many bags do you need?`, all, g, 'bags', [[N, `That is all the ${things}. Every bag holds ${n}.`], [n, 'That is how many go into one bag.'], [N - n, `You took ${n} away once. Do it again and again, and count how often.`]], [`Make groups of ${n} until none are left.`, `There are ${g} groups: ${N} ÷ ${n} = ${g}.`], boxes);
  }
  function groupStory(rng, level) {
    const A = oneOf(rng, NAMES), g = int(rng, 2, 5), t = oneOf(rng, ['shells', 'marbles', 'cards', 'stickers']);
    let n;
    do n = oneOf(rng, [2, 3, 4, 5, 10]); while (n === g || g * n > 40);
    const N = g * n, rows = svg(bars([{ parts: range(g, () => [n, SKY]) }]), BARS);
    if (level === 1 || rng() < .5) return typed(`${A} has ${g} bags with ${n} ${t} in each. How many ${t} does ${A} have altogether?`, '', N, t, [[g + n, `There are ${g} bags and each one has ${n}. Add ${n} for every bag.`], [n, 'That is only one bag.']], [`Add ${n} once for each of the ${g} bags: ${range(g, () => n).join(' + ')} = ${N}.`, `That is ${g} × ${n} = ${N}.`], rows);
    return typed(`${A} puts ${N} ${t} into ${g} bags. Every bag gets the same number. How many ${t} are in each bag?`, '', n, t, [[N - g, `Sharing into ${g} bags is not the same as taking ${g} away.`], [g, 'That is how many bags there are.'], [N + g, 'You added. Share them out.']], [`Share ${N} into ${g} equal groups.`, `${g} × ${n} = ${N}, so ${N} ÷ ${g} = ${n}.`], rows);
  }

  // ---------- Fractions and money ----------
  function partsOn(rng) {
    const by = oneOf(rng, [4, 8]), on = int(rng, by === 4 ? 2 : 3, by - 1), name = { 4: 'quarters', 8: 'eighths' }[by], how = oneOf(rng, by === 4 ? ['pie', 'bar', 'tiles'] : ['pie', 'tiles']), colour = oneOf(rng, [SKY, LEAF, SUN, CORAL]), lit = some(rng, range(by), on), draw = (list, tell) => svg(T.cut(how, T.even(by), list, colour, tell), 'A shape cut into equal parts, with some parts coloured');
    return typed(`This shape is cut into ${by} equal parts. Each part is one ${by === 4 ? 'quarter' : 'eighth'}. How many ${name} are coloured?`, draw(lit), on, name, [[by, 'That is how many parts there are altogether. Count only the coloured ones.'], [by - on, 'Those are the white parts. Count the coloured ones.']], [`${by} equal parts are ${name}.`, `${on} of them are coloured: ${on} ${name}.`], draw(range(on), true));
  }
  function pizzaOrder(rng) {
    const list = [2, 4, 8], big = rng() < .5, right = big ? list : [...list].reverse(), shown = shuffle(rng, list), one = n => titled(T.cut('pie', T.even(n), [0], SUN), `${n} slices`);
    return MATHS_FORMS.order(rng, { topic: '', text: `These pizzas are the same size, and each one is cut into equal slices. Put them in order. Start with the ${big ? 'biggest' : 'smallest'} slices.`, picture: svg(beside(shown.map(one), 24), 'Three pizzas cut into equal slices'), list: right.map(n => `${n} slices`), ends: big ? ['biggest slices', 'smallest slices'] : ['smallest slices', 'biggest slices'],
      steps: ['Look at one yellow slice of each pizza.', 'More slices means that each slice is smaller.', `So the order is ${right.join(', ')}.`] });
  }
  function dollars(rng) {
    const list = [...(rng() < .5 ? [oneOf(rng, [500, 1000])] : []), ...range(int(rng, 3, 4), () => oneOf(rng, [100, 200]))], down = [...list].sort((a, b) => b - a), n = sum(list) / 100;
    let t = down[0] / 100;
    return typed('How many dollars are there altogether?', svg(T.purse(shuffle(rng, list)), 'Coins and notes'), n, '$', [[list.length, 'That is how many coins and notes there are. Look at the number on each one.'], [n - 1, 'Count again. A $2 coin is worth 2.'], [n + 1, 'Count again. A $1 coin is worth 1.']], [`Start with the biggest: $${t}.`, `Keep adding: ${down.slice(1).map(c => `$${t += c / 100}`).join(', ')}.`], svg(T.purse(down, 400, true), 'The money added up one at a time'));
  }

  // ---------- Time ----------
  const THINGS_ON = ['swimming lesson', 'film', 'soccer game', 'bus trip'];
  function howLong(rng, level) {
    const what = oneOf(rng, THINGS_ON), h = int(rng, 1, 8) * 60, t = level === 1 ? h + oneOf(rng, [0, 30]) : h + int(rng, 0, 6) * 5, n = level === 1 ? int(rng, 1, 3) : int(rng, 2, (55 - t % 60) / 5) * 5, end = level === 1 ? t + n * 60 : t + n;
    const both = svg(beside([titled(clock(t), 'Start'), titled(clock(end), 'End')], 20), 'Two clocks, one for the start and one for the end');
    if (level === 1) return typed(`The clocks show when a ${what} starts and ends. How many hours long is it?`, both, n, 'hours', [[Math.floor(end / 60), 'That is when it ends. How many hours after the start is that?'], [n + 1, 'Do not count the hour when it starts.']], [`It starts at ${digital(t)} and ends at ${digital(end)}.`, `Count the hours: ${range(n, i => digital(t + (i + 1) * 60)).join(', ')}. That is ${many(n, 'hour')}.`], jump(range(n + 1, i => digital(t + i * 60)), range(n, () => '1 hour'), TIMES));
    return typed(`The clocks show when a ${what} starts and ends. How many minutes long is it?`, both, n, 'minutes', [[n / 5, 'Each number on the clock is 5 minutes. Count in 5s.'], [end % 60, `That is ${end % 60} minutes past the hour. It started at ${t % 60} minutes past.`]], [`It starts at ${digital(t)} and ends at ${digital(end)}. That is the same hour.`, `From ${t % 60} to ${end % 60} is ${n}: ${end % 60} − ${t % 60} = ${n} minutes.`], minutes(t, end));
  }
  // The hands start at the time now
  function later(rng, level) {
    const h = int(rng, 1, 9) * 60, t = level === 1 ? h + oneOf(rng, [0, 30]) : h + int(rng, 0, 6) * 5, n = level === 1 ? int(rng, 1, 3) : int(rng, 1, (55 - t % 60) / 5) * 5, end = level === 1 ? norm(t + n * 60) : t + n, say = level === 1 ? T.spoken : digital;
    return { dial: norm(t), times: [norm(t), end], text: `It is ${say(t)} now. Move the hands to the time ${level === 1 ? many(n, 'hour') : `${n} minutes`} later.`, picture: face(t), unit: '', answer: end, explain: svg(clock(end, true), 'A clock face'),
      steps: level === 1 ? [`Count on ${many(n, 'hour')}: ${range(n, i => say(t + (i + 1) * 60)).join(', ')}.`, `The long hand is in the same place again. The time is ${digital(end)}.`] : [`The long hand moves on ${n} minutes. That is ${many(n / 5, 'number')} on the clock.`, `${t % 60} + ${n} = ${end % 60}, so it is ${digital(end)}.`] };
  }
  function calendarFacts(rng, level) {
    if (level === 1) {
      const [text, n, unit, trap, step] = oneOf(rng, [...[2, 3, 4].map(w => [`How many days are there in ${w} weeks?`, w * 7, 'days', [w * 5, 'A week has 7 days. Saturday and Sunday count too.'], [`1 week is 7 days.`, `${range(w, () => 7).join(' + ')} = ${w * 7}.`]]),
        ...[2, 3].map(d => [`How many hours are there in ${d} days?`, d * 24, 'hours', [d * 12, 'A day has 24 hours: 12 hours, and 12 more.'], ['1 day is 24 hours.', `${range(d, () => 24).join(' + ')} = ${d * 24}.`]]),
        ['How many months are there in 1 year?', 12, 'months', [10, 'Say them from January to December and count.'], ['Say them from January to December.', 'There are 12 months.']], ['How many minutes are there in half an hour?', 30, 'minutes', [50, 'One hour is 60 minutes, not 100.'], ['1 hour is 60 minutes.', 'Half of 60 is 30.']]]);
      return typed(text, '', n, unit, [trap], step);
    }
    const i = int(rng, 0, 11), [name, days] = T.MONTHS[i], first = int(rng, 0, 6), m = { name, days, year: i === 1 || i === 2 ? T.YEARS[first] : 0, first, before: T.MONTHS[(i + 11) % 12], after: T.MONTHS[(i + 1) % 12] }, d = days - int(rng, 1, 3), into = int(rng, 1, 3), k = days - d + into, A = oneOf(rng, NAMES), draw = more => svg(T.calendar(m, more), `A calendar for ${name}`);
    return typed(`Today is ${d} ${name}. ${A}’s birthday is on ${into} ${m.after[0]}. How many days is it until then?`, draw(), k, 'days', [[k + 1, 'Do not count today.'], [days - d, `That is only until the end of ${name}. Go on to ${into} ${m.after[0]}.`], [Math.abs(d - into), `The dates begin again at 1 in ${m.after[0]}. Count day by day.`]],
      [`Do not count today. ${name} has ${days} days, so ${many(days - d, 'day')} of ${name} ${days - d === 1 ? 'is' : 'are'} left.`, `Then ${many(into, 'day')} in ${m.after[0]}: ${days - d} + ${into} = ${k}.`], draw({ ring: d, lit: range(k, j => d + 1 + j) }));
  }

  // ---------- Shapes ----------
  const ROUND = ['cylinder', 'cone', 'sphere'], EDGY = ['cube', 'box', 'prism', 'pyramid'], NAMED = { cube: 'cube', box: 'box', prism: 'prism', pyramid: 'pyramid', cylinder: 'cylinder', cone: 'cone', sphere: 'ball' };
  const small = (name, colour) => { const p = T.solid(name, colour, { hidden: false }), k = 104 / Math.max(p.w, p.h); return pic(112, 112, at((112 - p.w * k) / 2, (112 - p.h * k) / 2, p.body, ` scale(${k})`)); };
  function roll(rng) {
    const n = int(rng, 2, 4), list = shuffle(rng, [...range(n, () => oneOf(rng, ROUND)), ...some(rng, EDGY, 6 - n)]), col = shuffle(rng, BRIGHT), scene = tell => svg(below([list.slice(0, 3), list.slice(3)].map((row, r) => beside(row.map((name, i) => { const p = small(name, col[r * 3 + i]); return tell && ROUND.includes(name) ? pic(112, 112, p.body + T.TICK(97, 15)) : p; }), 14)), 10), 'Some solid objects');
    return typed('Some of these objects have a curved side, so they can roll. How many objects can roll?', scene(), n, 'objects', [[6 - n, 'Those are the ones that cannot roll. They have only flat faces.'], [6, 'Not all of them can roll. Look for a curved side.']], ['A curved side can roll. A cube has only flat faces, so it cannot.', `${n} objects have a curved side.`], scene(true));
  }
  function facesOut(rng) { // the faces lie next to the object, so none of them hides
    const name = oneOf(rng, EDGY), colour = oneOf(rng, BRIGHT), p = T.laidOut(name, colour), n = T.facesOf(name), plain = { ...p, body: p.body.replace(/<text.*?<\/text>/g, '') };
    return typed('Every flat side of this object is called a face. The faces are drawn below the object. How many faces does it have?', svg(plain, SOLID), n, 'faces', [[3, 'You can see 3 faces on the object. Some are at the back and at the bottom, so count the ones drawn below.'], [n + 1, 'Count only the flat pieces below, not the object.'], [8, 'Those may be corners. A face is a flat side.']], ['Count the flat pieces below the object one by one.', `There are ${n}.`], svg(p, SOLID));
  }
  function whichSolid(rng, level) {
    const LIST = level === 1 ? [['sphere', 'I am round all over. I have no flat face.', 'Only the ball has no flat face.', ['cube', 'cylinder', 'pyramid']], ['cube', 'All my faces are squares.', 'A cube has 6 faces, and all of them are squares.', ['cylinder', 'cone', 'sphere']], ['cone', 'I am round at the bottom and I have a point at the top.', 'A cone has a round bottom and a point.', ['cube', 'cylinder', 'sphere']]]
      : [['cylinder', 'I can roll. I have 2 flat faces, and both are circles.', 'A cylinder has a circle at each end.', ['cone', 'sphere', 'cube']], ['cone', 'I can roll. I have only 1 flat face.', 'A cone has one circle at the bottom.', ['cylinder', 'sphere', 'pyramid']], ['pyramid', 'I cannot roll. I have a point at the top.', 'A pyramid has flat faces that meet in a point.', ['cone', 'cube', 'cylinder']], ['cube', 'I cannot roll. All my faces are the same.', 'A cube has 6 faces of the same size.', ['pyramid', 'cylinder', 'sphere']]];
    const [name, clue, say, wrong] = oneOf(rng, LIST), col = shuffle(rng, BRIGHT);
    return { text: `${clue} Which object am I?`, picture: '', ...pics(rng, T.solid(name, col[0]), wrong.map((s, i) => T.solid(s, col[i + 1])), SOLID), steps: ['Check the clue for each object.', say], explain: svg(titled(T.solid(name, col[0]), NAMED[name]), SOLID) };
  }
  function whichFlat(rng, level) {
    const LIST = level === 1 ? [['triangle', 'I have 3 sides.', ['square', 'pentagon', 'hexagon']], ['pentagon', 'I have 5 sides.', ['triangle', 'square', 'hexagon']], ['hexagon', 'I have 6 sides.', ['triangle', 'square', 'pentagon']], ['square', 'I have 4 sides.', ['triangle', 'pentagon', 'hexagon']]]
      : [['square', 'I have 4 sides, and they are all the same length.', ['triangle', 'rectangle', 'pentagon']], ['rectangle', 'I have 4 sides: 2 long ones and 2 short ones.', ['triangle', 'square', 'pentagon']], ['rectangle', 'I have 4 square corners.', ['triangle', 'trapezium', 'hexagon']]];
    const [name, clue, wrong] = oneOf(rng, LIST), col = shuffle(rng, BRIGHT), draw = (s, i, mark) => { const pts = T.turned(T.FLATS[s][0], int(rng, 0, 3) * 90, 150); return mark ? pic(194, 194, T.counted(pts, col[i])) : pic(150, 150, T.flat(pts, col[i])); };
    const say = { square: 'Every side is as long as the others.', rectangle: /corners/.test(clue) ? 'Every corner is like the corner of a page.' : 'Two sides are longer than the other two.' }[level === 2 ? name : ''] ?? `This shape has ${T.SIDES[name]}.`;
    return { text: `${clue} Which shape am I?`, picture: '', ...pics(rng, draw(name, 0), wrong.map((s, i) => draw(s, i + 1)), 'A flat shape'), steps: ['Count the sides of each shape.', say], explain: svg(titled(draw(name, 0, true), name), 'The shape with its sides counted') };
  }
  function mirror(rng) { // both halves match, so there are twice as many squares
    const runs = range(int(rng, 3, 4), () => int(rng, 1, 3)), half = sum(runs), colour = oneOf(rng, BRIGHT);
    return typed('The dashed line is a fold line, and only one half is drawn. The other half is the same. How many coloured squares does the whole shape have?', svg(T.halves(runs, 3, [], colour, ['left']), 'Half of a shape next to a fold line'), half * 2, 'squares', [[half, 'That is only the half you can see. The other half has just as many.'], [half * 2 + 1, 'Count the coloured squares again, then double.']],
      [`Count the half you can see: ${half}.`, `The other half has ${half} too: ${half} + ${half} = ${half * 2}.`], svg(T.halves(runs, 3, [], colour, ['left', 'right']), 'The whole shape with its fold line'));
  }

  // ---------- Measuring, graphs, maps, scales ----------
  function endToEnd(rng) {
    const [a, b] = some(rng, range(8, i => i + 3), 2), [x, y] = some(rng, ['pencil', 'ribbon', 'crayon'], 2), [c1, c2] = some(rng, [SKY, LEAF, CORAL], 2), draw = tell => svg(T.ruler([[x, 0, a, c1], [y, 0, b, c2]], tell), `A ${x} and a ${y} above a ruler`);
    return typed(`The ${x} and the ${y} are put end to end. How many centimetres long are they together?`, draw(), a + b, 'cm', [[Math.abs(a - b), 'That is how much longer one is. End to end they are longer than each one alone.'], [Math.max(a, b), 'That is only the longer one. Add the other one too.']], [`The ${x} is ${a} cm long. The ${y} is ${b} cm long.`, `Add them: ${a} + ${b} = ${a + b} cm.`], draw(true));
  }
  function readScaled(rng, level) { // one bar or one row, then two of them. Every value stands on a line
    const theme = oneOf(rng, T.THEMES), cats = theme.noun === 'day' ? theme.cats.slice(0, 3) : some(rng, theme.cats, 3), scale = level === 1 ? 2 : oneOf(rng, [5, 10]), values = some(rng, range(6, i => (i + 1) * scale), 3), rows = rng() < .5, of = c => values[cats.indexOf(c)];
    const draw = tell => svg((rows ? T.pictograph : T.columns)(theme, cats, values, scale, tell), `${rows ? 'A picture graph' : 'A column graph'}: ${theme.title}`), key = rows ? `Look at the key. Each picture is ${scale} ${theme.unit}.` : `The lines go up in ${scale}s.`;
    if (level === 1) { const a = oneOf(rng, cats); return typed(theme.one(a), draw([]), of(a), theme.unit, [[of(a) / scale, rows ? `That is how many pictures there are. Each one is ${scale} ${theme.unit}.` : `Each line is ${scale} more, not 1 more.`], [sum(values), 'That is all of them together.']], [key, `${cap(a)}: ${rows ? `${many(of(a) / scale, 'picture')}, and ${of(a) / scale} × ${scale} = ${of(a)}` : `the top is at ${of(a)}`}.`], draw([a])); }
    const [hi, lo] = some(rng, cats, 2).sort((a, b) => of(b) - of(a)), gap = of(hi) - of(lo);
    return typed(theme.more(hi, lo), draw([]), gap, theme.unit, [[gap / scale, rows ? `That is how many pictures more. Each one is ${scale} ${theme.unit}.` : `Each line is ${scale} more, not 1 more.`], [of(hi) + of(lo), 'You added. “How many more” asks for the difference.'], [of(hi), `That is only ${hi}.`]], [key, `${cap(hi)}: ${of(hi)}. ${cap(lo)}: ${of(lo)}.`, `Find the difference: ${of(hi)} − ${of(lo)} = ${gap}.`], draw([hi, lo]));
  }
  // Two or more things on a map of 4 or 5 squares. straight: in one row or column. turn: first across, then up or down
  function trip(rng, size, turn, compass) {
    const [a, b, ...rest] = some(rng, T.MAPPED, 5), dc = int(rng, 1, size - 1), dr = turn ? int(rng, 1, size - 1) : 0, down = !turn && rng() < .5, [x, y] = down ? [0, dc] : [dc, dr], [sx, sy] = [rng() < .5, rng() < .5], c0 = int(rng, 0, size - 1 - x), r0 = int(rng, 0, size - 1 - y);
    const from = [sx ? c0 : c0 + x, sy ? r0 : r0 + y], to = [sx ? c0 + x : c0, sy ? r0 + y : r0], way = [from];
    while (way.at(-1)[0] !== to[0]) way.push([way.at(-1)[0] + Math.sign(to[0] - from[0]), from[1]]);
    while (way.at(-1)[1] !== to[1]) way.push([to[0], way.at(-1)[1] + Math.sign(to[1] - from[1])]);
    const free = shuffle(rng, range(size * size)).map(i => [i % size, Math.floor(i / size)]).filter(p => !way.some(w => String(w) === String(p))), things = [[a, from], [b, to], ...rest.slice(0, 2).map((n, i) => [n, free[i]])].map(([name, [c, r]]) => ({ name, c, r })), draw = more => svg(T.gridMap(size, things, { compass, ...more }), MAP);
    return { a, b, x, y, across: sx ? 'east' : 'west', along: sy ? 'south' : 'north', way, draw };
  }
  function countSquares(rng) {
    const { a, b, x, y, way, draw } = trip(rng, 4, true), n = x + y;
    return typed(`Go from the ${a} to the ${b}. You can go across, up or down, but not corner to corner. What is the smallest number of squares you have to move?`, draw(), n, 'squares', [[n + 1, `Do not count the square of the ${a}. The first move counts as 1.`], [Math.max(x, y), 'You went corner to corner. Go across first, then up or down.'], [n - 1, `Count the last move into the square of the ${b} too.`]], [`Do not count the square where the ${a} is.`, `Go ${x} across and ${y} up or down: ${x} + ${y} = ${n}.`], draw({ way }));
  }
  function compassWalk(rng, level) {
    const { a, b, x, y, across, along, way, draw } = trip(rng, level + 3, level === 2, true);
    if (level === 1) { const n = x || y, dir = x ? across : along; return typed(`Start at the ${a}. How many squares ${dir} is the ${b}?`, draw(), n, 'squares', [[n + 1, `Do not count the square of the ${a}. The first move counts as 1.`], [n - 1, `Count the square of the ${b} too.`]], [`Look at the compass: this way is ${dir}.`, `Go from square to square until you get to the ${b}: ${many(n, 'square')}.`], draw({ way })); }
    const second = rng() < .5, n = second ? y : x, other = second ? x : y;
    return typed(`Go from the ${a} to the ${b}. First go ${across}, then go ${along}. How many squares do you go ${second ? along : across}?`, draw(), n, 'squares', [[x + y, 'That is the whole way. The question asks for one direction only.'], [other, `That is how many squares you go ${second ? across : along}.`], [n + 1, 'Do not count the square where you start.']], [`Look at the compass to find ${across} and ${along}.`, `You go ${many(x, 'square')} ${across}, then ${many(y, 'square')} ${along}. So the answer is ${n}.`], draw({ way }));
  }
  const HEAVY = ['ball', 'book', 'boat', 'drum', 'hat', 'apple', 'shell', 'cat'];
  function weigh(rng, level) {
    const [a, b, c] = some(rng, HEAVY, 3);
    if (level === 1) {
      const n = int(rng, 5, 12), k = int(rng, 2, n - 2), flip = rng() < .5, sides = [[a, n], [b, k]], draw = tell => svg(beside((flip ? [...sides].reverse() : sides).map(([x, y]) => { const p = T.balance([T.load(x)], [T.cubes(y)]); return tell ? titled(p, `${y} cubes`) : p; }), 24), SCALES);
      return typed(`Both scales are level. How many more cubes does the ${a} weigh than the ${b}?`, draw(), n - k, 'cubes', [[n + k, 'You added. “How many more” asks for the difference.'], [n, `That is what the ${a} weighs. How many more is that than the ${b}?`], [k, `That is what the ${b} weighs.`]], [`The ${a} weighs ${n} cubes. The ${b} weighs ${k} cubes.`, `${n} − ${k} = ${n - k}.`], draw(true));
    }
    const heavy = rng() < .5, list = heavy ? [c, b, a] : [a, b, c], one = (l, r) => rng() < .5 ? T.balance([T.load(l)], [T.load(r)], 1) : T.balance([T.load(r)], [T.load(l)], -1); // a is lighter than b, and b is lighter than c
    return MATHS_FORMS.order(rng, { topic: '', text: `Look at both scales. Put the three things in order. Start with the ${heavy ? 'heaviest' : 'lightest'}.`, picture: svg(beside(shuffle(rng, [one(a, b), one(b, c)]), 30), SCALES), list, ends: heavy ? ['heaviest', 'lightest'] : ['lightest', 'heaviest'], steps: ['The heavier side goes down.', `The ${c} is heavier than the ${b}. The ${b} is heavier than the ${a}.`, `So the order is ${list.join(', ')}.`] });
  }

  // The point, and what to ask on level 1 and on level 2
  const both = make => ({ 1: make, 2: make }), TABLE = {
    'mt_8gy7uxRlF6': { 1: tenTens }, 'mt_ewmuMMPAzP': both(takeBlocks), 'mt_gC-6JXAG5S': { 1: partsOn }, 'mt_hyvHv2BCwb': { 1: pizzaOrder }, 'mt_pbuhUQJjtt': { 1: dollars }, 'mt_4emC463IyW': both(howLong), 'mt_IL86kadLSS': both(later),
    'mt_fEuoBYw6bU': { 1: roll }, 'mt_Mnodea7mG_': { 1: facesOut }, 'mt_UooUHC_V7U': both(whichSolid), 'mt_Xt1cRqaBOW': both(whichFlat), 'mt_6oxQPNLHNv': { 1: endToEnd }, 'mt_r8XnXwRA6g': both(readScaled),
    'mt_ehGS_uVSJv': { 1: backwards }, 'mt_3JgrHY221M': { 1: wentAway }, 'mt_oIzycTBeE4': both(bothSides), 'mt_XuHmIn2xje': both(threeParts), 'mt_yTWxkzzoOZ': { 1: oneStep }, 'mt_gtTl3R5buH': both(groups), 'mt_iNdrM2-oJf': both(share), 'mt_Zdv-b-iW5K': both(groupStory),
    'mt_M2v1A9OEuM': { 1: nextNumber }, 'mt_AQcVRBddko': { 1: inOrder('', 100, 99) }, 'mt_F_zEAJ8VIo': { 1: onTheLine }, 'mt_MHaiUd2FLA': { 1: inOrder('', 100, 99), 2: inOrder('', 1000, 999) }, 'mt_w4cUnN_SsQ': { 1: countSquares }, 'mt_HX8VtJRt0Y': both(compassWalk),
    'mt_EXlmTURK_o': both(calendarFacts), 'mt_bnwHo5wfCD': both(weigh), 'mt_hRZyKvz1KN': { 1: mirror },
  };
  // topic: the point that is asked for. Without it any point. A level that is not in the table gives nothing for this point, so topics.js looks on
  function make(rng, level, topic) {
    const ids = Object.keys(TABLE).filter(id => TABLE[id][level]), id = TABLE[topic] ? topic : oneOf(rng, ids.length ? ids : Object.keys(TABLE)), q = TABLE[id][level] ?? (topic ? null : TABLE[id][1]);
    return q ? { ...q(rng, level), topic: id } : { topic: null };
  }
  const KINDS = [{ id: 'bridge', name: '过渡题', codes: [], topics: Object.keys(TABLE), make }];
  return { KINDS, TABLE };
})();

if (typeof module !== 'undefined') module.exports = MATHS_BRIDGE;
