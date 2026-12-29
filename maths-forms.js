// Four more ways to answer a maths question: pick all the right ones, put things in order, put numbers into a table, and find the step that went wrong.
// wrap() is used in topics.js. It gives the question makers of the other files these ways too, next to their own questions. The makers themselves stay as they are, because exam.js needs the same papers every time.
//
// A question looks the same as in pictures.js, with form: 'pick' | 'order' | 'table' | 'slip'. The answer is always one number, so app.js checks and keeps it as every other answer:
//   pick    cards [{ t, why }], need: how many. Card 1 counts 1, card 2 counts 2, card 3 counts 4, …: the answer is the sum of the right ones
//   order, table   cards [{ t }], slots [{ name, why }], for a table also head and rows (a cell is a text or the number of a slot). One digit for each slot: which card is in it, 1 to 9
//   slip    lines [text], whys [text], right: what the line should be. Two digits: the line and the reason, from 1
// sentence: everything on the cards. core.js compares it, so that the same question does not come twice in one sitting.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js') });
const MATHS_FORMS = (() => {
  const { int, oneOf, range, sum, shuffle, some, NAMES, THEMES, SKY, svg, pic, circle, columns } = PICTURES.TOOLS;
  const SHARE = .35; // how often a kind that has another way uses it
  const grouped = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, n >= 10000 ? ' ' : ''), cap = s => s[0].toUpperCase() + s.slice(1), uniq = list => [...new Set(list)];

  // ---------- Building the four forms ----------
  const done = q => ({ picture: '', explain: '', unit: '', ...q, sentence: [...(q.cards ?? []).map(c => c.t), ...(q.lines ?? [])].join(' | ') });
  // right: texts. wrong: [text, why]. Six cards
  function pick(rng, { right, wrong, need, text, ...q }) {
    const good = some(rng, uniq(right), need).map(t => ({ t })), bad = shuffle(rng, wrong.filter(([t], i) => !right.includes(t) && wrong.findIndex(w => w[0] === t) === i)).slice(0, 6 - need).map(([t, why]) => ({ t, why }));
    if (good.length < need || bad.length < 6 - need) throw new Error('not enough cards: ' + text);
    const cards = shuffle(rng, [...good, ...bad]);
    return done({ form: 'pick', ...q, text: `${text} Pick\u00a0${need}.`, cards, need, answer: sum(cards.map((c, i) => c.why ? 0 : 2 ** i)) });
  }
  // slots: { name, right, why }. extra: cards that belong nowhere
  function put(rng, { form, slots, extra = [], ...q }) {
    const right = slots.map(s => String(s.right)), cards = shuffle(rng, uniq([...right, ...extra.map(String)]));
    if (uniq(right).length < right.length) throw new Error('the same card twice: ' + right);
    return done({ form, ...q, cards: cards.map(t => ({ t })), slots: slots.map(({ right: r, ...s }) => s), answer: Number(right.map(t => cards.indexOf(t) + 1).join('')) });
  }
  // list: the cards in the right order. ends: what stands over the first and the last place
  const order = (rng, { list, ends, ...q }) => put(rng, { form: 'order', ...q, slots: list.map((t, i) => ({ name: i ? i === list.length - 1 ? ends[1] : '' : ends[0], right: t })) });
  // good: the lines without a mistake. at: the line that goes wrong. lines: how it was written. why: the reason. others: three reasons that do not fit
  function slip(rng, { who, sum: about, good, at, lines, why, others, ...q }) {
    const whys = shuffle(rng, [why, ...others]);
    return done({ form: 'slip', ...q, text: `${about} Tap the first step that is wrong. Then tap the reason.`, lines, whys, right: good[at], answer: (at + 1) * 10 + whys.indexOf(why) + 1 });
  }
  const again = (make, ok) => (rng, level) => { for (let i = 0; i < 300; i++) { const q = make(rng, level); if (q && (!ok || ok(q))) return q; } throw new Error('no question'); };
  const lists = (rng, level, make) => { for (let i = 0; i < 500; i++) { const l = make(); if (l && uniq(l.map(String)).length === l.length) return l; } throw new Error('no list'); };

  // ---------- Pick all the right ones ----------
  const PICK = {
    props(rng, level) {
      let a, b;
      do { a = int(rng, 2, level === 1 ? 4 : 6); b = int(rng, 3, level === 1 ? 6 : 9); } while (a === b || a * b === a + b);
      const n = a * b, plus = range(a, () => b).join(' + ');
      return pick(rng, { topic: 'mt_Lb2ZnMdkYR', text: `Which ones make the same number as ${a} × ${b}?`, need: 3,
        right: [`${b} × ${a}`, ...(a < 5 ? [plus] : []), `${a - 1} × ${b} + ${b}`, `${a} × ${b - 1} + ${a}`, ...(level > 1 && b % 2 === 0 && b > 2 ? [`${a * 2} × ${b / 2}`] : [])],
        wrong: [[`${a} + ${b}`, `This adds the two numbers. ${a} × ${b} means ${a} groups of ${b}.`], [`${a} × ${b} + ${b}`, `This is one group of ${b} too many.`], [`${a + 1} × ${b}`, `This is ${a + 1} groups of ${b}, not ${a} groups.`], [`${b} × ${b}`, `This is ${b} groups of ${b}. There are only ${a} groups.`], [`${a} × ${b + 1}`, `Every group has ${b + 1} here, not ${b}.`]].filter(([t]) => worth(t) !== n),
        steps: [`${a} × ${b} means ${a} groups of ${b}. That makes ${n}.`, `You can swap the two numbers: ${b} × ${a} = ${n}.`, 'Work out each card and look for the same number.'] });
    },
    equal(rng, level) {
      const [a, b] = oneOf(rng, level === 1 ? [[1, 2]] : level === 2 ? [[1, 3], [1, 4], [1, 2]] : [[2, 3], [3, 4], [1, 5], [2, 5]]), f = (x, y) => `${x}/${y}`, near = [[a + 1, b * 2 + 1], [a * 2 + 1, b * 2], [a, b * 2], [a * 2, b], [a + 1, b + 1], [a * 3, b * 3 + 1], [b, a * 4 + 1]];
      return pick(rng, { topic: 'mt_Ep7TDFuYUa', text: `Which fractions are the same size as ${f(a, b)}?`, need: 3, right: [2, 3, 4, 5].filter(k => b * k <= 20).map(k => f(a * k, b * k)),
        wrong: near.filter(([x, y]) => x * b !== y * a && x > 0 && y > 1).map(([x, y]) => [f(x, y), x * b > y * a ? `${f(x, y)} is bigger than ${f(a, b)}.` : `${f(x, y)} is smaller than ${f(a, b)}.`]),
        steps: ['Cut every part into the same number of smaller parts. The size stays the same.', `So times the top and the bottom by the same number: ${a} × 2 = ${a * 2} and ${b} × 2 = ${b * 2}. That is ${f(a * 2, b * 2)}.`, `Do it again with 3: ${f(a * 3, b * 3)}.`] });
    },
    rightunit(rng, level) {
      const SETS = level === 1 ? [
        ['Which ones would you measure in metres?', ['how long a path is', 'how wide a road is', 'how high a tree is', 'how long a pool is'], [['how long a pencil is', 'A pencil is shorter than a ruler. Centimetres fit.'], ['how heavy a dog is', 'That is a weight. Kilograms fit.'], ['how much water a bath holds', 'That is how much fits inside. Litres fit.'], ['how wide a stamp is', 'A stamp is tiny. Centimetres fit.']], 'A metre is about one big step. Look for long things.'],
        ['Which ones would you measure in centimetres?', ['how long a pencil is', 'how wide a book is', 'how long your hand is', 'how high a cup is'], [['how long a road is', 'A road is very long. Metres fit.'], ['how heavy a book is', 'That is a weight. Grams fit.'], ['how much milk a cup holds', 'That is how much fits inside. Millilitres fit.'], ['how high a house is', 'A house is much higher than you. Metres fit.']], 'A centimetre is about as wide as a finger. Look for short things.'],
      ] : [
        ['Which ones would you measure in kilograms?', ['how heavy a dog is', 'how heavy a bike is', 'how heavy a watermelon is', 'how heavy a child is'], [['how heavy a grape is', 'A grape is very light. Grams fit.'], ['how heavy a letter is', 'A letter is very light. Grams fit.'], ['how much juice a jug holds', 'That is how much fits inside. Litres fit.'], ['how tall a child is', 'That is a length. Centimetres fit.']], 'A kilogram is as heavy as a big bag of flour. Look for heavy things.'],
        ['Which ones would you measure in litres?', ['how much water a bath holds', 'how much water a bucket holds', 'how much petrol a car holds', 'how much water a pool holds'], [['how much medicine a spoon holds', 'A spoon holds very little. Millilitres fit.'], ['how heavy a bucket is', 'That is a weight. Kilograms fit.'], ['how deep a pool is', 'That is a length. Metres fit.'], ['how much juice a small glass holds', 'A small glass is much less than a litre. Millilitres fit.']], 'A litre is a whole carton of milk. Look for things that hold a lot.'],
        ['Which ones would you measure in grams?', ['how heavy an apple is', 'how heavy a letter is', 'how heavy an egg is', 'how heavy a pencil is'], [['how heavy a horse is', 'A horse is very heavy. Kilograms fit.'], ['how long a pencil is', 'That is a length. Centimetres fit.'], ['how much milk an egg cup holds', 'That is how much fits inside. Millilitres fit.'], ['how heavy a full school bag is', 'A full school bag is heavy. Kilograms fit.']], 'A gram is as light as a paper clip. Look for light things that you weigh.'],
      ], [text, right, wrong, tip] = oneOf(rng, SETS);
      return pick(rng, { topic: 'mt_DOe893F6gN', text, need: level === 3 ? 4 : 3, right, wrong, steps: ['First ask: is it how long, how heavy or how much it holds?', tip] });
    },
    tablepatterns(rng, level) {
      const n = oneOf(rng, level === 1 ? [2, 5, 10] : level === 2 ? [3, 4] : [6, 7, 8, 9]), all = range(9, i => n * (i + 2)), near = all.flatMap(x => [x - 1, x + 1, ...(n > 4 ? [x + 2] : [])]).filter(x => x % n && x > n);
      return pick(rng, { topic: 'mt_w6MxaaoMXZ', text: `Which numbers are in the ${n} times table?`, need: level === 1 ? 3 : 4, right: all.map(String), wrong: some(rng, uniq(near), 6).map(x => [String(x), `${Math.floor(x / n)} × ${n} = ${Math.floor(x / n) * n} and ${Math.floor(x / n) + 1} × ${n} = ${(Math.floor(x / n) + 1) * n}. ${x} is between them.`]),
        steps: [`Count in ${n}s and stop at each number on the cards.`, `The ${n} times table: ${range(10, i => n * (i + 1)).join(', ')}.`] });
    },
    nearest(rng, level) {
      const by = level === 3 ? 100 : 10, mid = int(rng, 2, level === 1 ? 8 : by === 100 ? 8 : 40) * by, half = by / 2, right = shuffle(rng, range(by - 1, i => mid - half + 1 + i).filter(x => x !== mid)).slice(0, 4), out = shuffle(rng, [...range(half - (by === 100 ? 20 : 1), i => mid - half - 1 - i), ...range(half - (by === 100 ? 20 : 1), i => mid + half + 1 + i)]).slice(0, 4);
      return pick(rng, { topic: 'mt_own_nearest', text: `Which numbers are closer to ${mid} than to any other ${by === 10 ? 'ten' : 'hundred'}?`, need: 3, right: right.map(String), wrong: out.map(x => [String(x), `${x} is closer to ${x < mid ? mid - by : mid + by} than to ${mid}.`]),
        steps: [`Think of the number line around ${mid}.`, `Halfway to ${mid - by} is ${mid - half}. Halfway to ${mid + by} is ${mid + half}.`, `The numbers between ${mid - half} and ${mid + half} are closest to ${mid}.`] });
    },
    wholes(rng, level) {
      const w = level === 1 ? 1 : int(rng, 2, level === 2 ? 3 : 5), ds = shuffle(rng, [2, 3, 4, 5, 6, 8, 10]).slice(0, 4), f = (a, b) => `${a}/${b}`;
      const wrong = uniq([...ds.map(d => f(w * d + 1, d)), ...ds.map(d => f(w * d - 1, d)), f(w, w + 4), f(1, w + 1)]).map(t => { const [a, b] = t.split('/').map(Number); return [t, a % b === 0 ? `${t} is ${a / b}, not ${w}.` : w === 1 ? `It takes ${b} parts of this size to make 1 whole. Here the top number is ${a}.` : `${b} parts make 1 whole, so ${b * w} parts make ${w}. Here there are ${a}.`]; }).filter(([t]) => { const [a, b] = t.split('/').map(Number); return a !== b * w; });
      return pick(rng, { topic: 'mt_AYzE1EAvI0', text: `Which fractions are worth ${w} whole${w > 1 ? 's' : ''}?`, need: 3, right: ds.map(d => f(w * d, d)), wrong,
        steps: ['The bottom number says how many parts make one whole.', w === 1 ? 'So the top number must be the same as the bottom number.' : `${w} wholes need ${w} times as many parts. With quarters: ${w} × 4 = ${w * 4}, so ${f(w * 4, 4)}.`] });
    },
    threes(rng, level) {
      const from = level === 1 ? 0 : level === 2 ? 12 : 0, back = level === 3, start = back ? 30 : from, right = range(6, i => back ? start - 3 * (i + 1) : start + 3 * (i + 1)), wrong = right.flatMap(x => [x - 1, x + 1]).filter(x => x > 0);
      return pick(rng, { topic: 'mt_aHAM29nidj', text: `Start at ${start} and count ${back ? 'back' : 'on'} in 3s. Which numbers do you land on?`, need: 3, right: right.map(String), wrong: some(rng, uniq(wrong), 5).map(x => [String(x), `You jump over ${x}. The closest numbers you land on are ${Math.floor(x / 3) * 3} and ${Math.floor(x / 3) * 3 + 3}.`]),
        steps: [`Every jump is 3, so you do not land on every number.`, `You land on ${right.join(', ')}.`] });
    },
    money(rng, level) {
      const [name, right, wrong] = oneOf(rng, level === 1 ? [['$1', ['50c + 50c', '20c + 20c + 10c + 50c', '50c + 20c + 10c + 10c + 10c', '20c + 20c + 20c + 20c + 20c'], [['50c + 20c + 20c', 90], ['50c + 5c', 55], ['20c + 20c + 20c + 20c', 80], ['50c + 50c + 10c', 110], ['10c + 10c', 20]]]]
        : level === 2 ? [['$2', ['$1 + $1', '$1 + 50c + 50c', '50c + 50c + 50c + 50c', '$1 + 50c + 20c + 20c + 10c'], [['$1 + 50c + 20c', 170], ['$1 + 20c + 20c', 140], ['50c + 50c + 50c', 150], ['$1 + $1 + 10c', 210], ['$1 + 50c + 5c', 155]]], ['$5', ['$2 + $2 + $1', '$2 + $1 + $1 + $1', '$2 + $2 + 50c + 50c', '$1 + $1 + $1 + $1 + $1'], [['$2 + $2 + 50c', 450], ['$2 + $1 + $1', 400], ['$2 + $2 + $2', 600], ['$1 + $1 + $1 + $1', 400], ['$2 + $2 + 10c', 410]]]]
          : [['$10', ['$5 + $2 + $2 + $1', '$5 + $5', '$5 + $2 + $1 + $1 + $1', '$2 + $2 + $2 + $2 + $2'], [['$5 + $2 + $2', 900], ['$5 + $2 + $2 + 50c', 950], ['$2 + $2 + $2 + $2', 800], ['$5 + $5 + $1', 1100], ['$5 + $2 + $1 + $1', 900]]], ['$20', ['$10 + $5 + $5', '$10 + $5 + $2 + $2 + $1', '$10 + $10', '$5 + $5 + $5 + $5'], [['$10 + $5 + $2 + $2', 1900], ['$5 + $5 + $5', 1500], ['$10 + $5 + $1', 1600], ['$10 + $10 + $1', 2100], ['$10 + $5 + $2 + $1', 1800]]]]);
      const show = c => c % 100 ? c < 100 ? `${c}c` : `$${Math.floor(c / 100)} and ${c % 100}c` : `$${c / 100}`;
      return pick(rng, { topic: 'mt_AF2BeFQwfX', text: `Which ones make exactly ${name}?`, need: 3, right, wrong: wrong.map(([t, c]) => [t, `This makes ${show(c)}, not ${name}.`]),
        steps: ['Add the big ones first. Then add the small ones.', name === '$1' ? '100 cents make $1. Two 50c coins make $1, and five 20c coins make $1 too.' : name === '$2' ? 'Two 50c coins make $1.' : `Add up the whole card. It has to be ${name}, not less and not more.`] });
    },
  };

  // ---------- Put them in order ----------
  const up = (rng, list, topic, steps, more = {}) => { const small = rng() < .6, sorted = [...list].sort((a, b) => small ? a - b : b - a); return order(rng, { topic, text: `Put the numbers in order. Start with the ${small ? 'smallest' : 'biggest'}.`, list: sorted.map(grouped), ends: small ? ['smallest', 'biggest'] : ['biggest', 'smallest'], steps: [...steps, `The right order is ${sorted.map(grouped).join(', ')}.`], ...more }); };
  const mixed = (rng, digits, n) => lists(rng, 1, () => range(n, () => Number(shuffle(rng, digits).join('')))); // the same digits in other places
  const ORDER = {
    order(rng, level) {
      const list = level === 1 ? (([a, b]) => [a * 10 + b, b * 10 + a, a * 10 + b - (b > 4 ? 3 : -3), b * 10 + a - (a > 4 ? 2 : -2)])(some(rng, range(8, i => i + 2), 2)) : mixed(rng, level === 2 ? some(rng, range(9, i => i + 1), 3) : [...some(rng, range(9, i => i + 1), 2), 0].sort((a, b) => b - a), 4).filter(n => n > 99);
      if (list.length < 4 || uniq(list).length < 4) return null;
      return up(rng, list, level === 1 ? 'mt_U0waNfD8PB' : 'mt_AQcVRBddko', level === 1 ? ['Look at the tens first. More tens means a bigger number.', 'When the tens are the same, look at the ones.'] : ['Look at the hundreds first. More hundreds means a bigger number.', 'When the hundreds are the same, look at the tens. Then look at the ones.']);
    },
    thousands(rng, level) {
      const list = level === 1 ? lists(rng, 1, () => { const [a, b] = some(rng, range(8, i => i + 1), 2); return [a * 1000 + b * 100 + int(rng, 1, 99), b * 1000 + a * 100 + int(rng, 1, 99), a * 1000 + int(rng, 1, 99), a * 100 + b * 10 + int(rng, 1, 9)]; }) : mixed(rng, some(rng, range(9, i => i + (level === 2 ? 1 : 0)), 4), level === 2 ? 4 : 5).filter(n => n > 999);
      if (list.length < (level === 3 ? 5 : 4)) return null;
      return up(rng, list, 'mt_lC_Q5mSL_I', ['Look at the thousands first. More thousands means a bigger number.', 'When the thousands are the same, look at the hundreds, then at the tens.']);
    },
    big(rng, level) {
      const size = level + 3, head = int(rng, 1, 9), list = lists(rng, 1, () => range(4, i => (i < 2 ? head : int(rng, 1, 9)) * 10 ** (size - 1) + int(rng, 0, 10 ** (size - 1) - 1)));
      if (level === 1) list[3] = Math.floor(list[3] / 10);
      return uniq(list).length < 4 ? null : up(rng, list, 'mt_JwP9QFv6gQ', ['Count the digits first. A whole number with more digits is bigger.', 'With the same number of digits, compare them one by one from the left.']);
    },
    units(rng, level) {
      const m = int(rng, 1, level === 1 ? 2 : 4), list = lists(rng, 1, () => [[`${m} m`, m * 100], [`${m * 100 - int(rng, 1, 5) * 10} cm`], [`${m * 100 + int(rng, 1, 6) * 10} cm`], level === 1 ? [`${int(rng, 2, 9)} cm`] : [`${m} m ${int(rng, 1, 9) * (level === 2 ? 10 : 1)} cm`]].map(([t]) => t));
      const cm = t => { const [, a, , b] = t.match(/^(?:(\d+) m)?( ?)(?:(\d+) cm)?$/); return (a ?? 0) * 100 + Number(b ?? 0); };
      if (uniq(list.map(cm)).length < 4) return null;
      const small = rng() < .5, sorted = [...list].sort((a, b) => small ? cm(a) - cm(b) : cm(b) - cm(a));
      return order(rng, { topic: 'mt_e7tLi9SCIE', text: `Put the lengths in order. Start with the ${small ? 'shortest' : 'longest'}.`, list: sorted, ends: small ? ['shortest', 'longest'] : ['longest', 'shortest'], steps: ['Do not look only at the number. Change every length to centimetres first: 1 m = 100 cm.', `${sorted.map(t => t.endsWith(' cm') && !t.includes(' m ') ? t : `${t} is ${cm(t)} cm`).join(', ')}.`] });
    },
    noon(rng, level) {
      const say = t => `${Math.floor(t / 60) % 12 || 12}:${String(t % 60).padStart(2, '0')} ${t < 720 ? 'am' : 'pm'}`, by = level === 1 ? 60 : level === 2 ? 30 : 5, h = int(rng, 2, 5);
      const list = lists(rng, 1, () => [int(rng, 6 * 60 / by, 660 / by) * by, 720 + int(rng, level === 3 ? 0 : 1, 59 / by) * by, 720 + h * 60 + int(rng, 0, 59 / by) * by, 720 + int(rng, 6, 8) * 60 + int(rng, 0, 59 / by) * by, ...(level > 1 ? [h * 60 + 300 + int(rng, 0, 59 / by) * by] : [])].filter(t => t >= 360)).sort((a, b) => a - b);
      return order(rng, { topic: 'mt_4m8BimI4G5', text: 'Put the times of one day in order. Start with the earliest.', list: list.map(say), ends: ['earliest', 'latest'], steps: ['All the am times come first. They are before 12 noon.', '12 pm is noon, so times that begin with 12 come at the start of the afternoon.', `The right order is ${list.map(say).join(', ')}.`] });
    },
    decimal(rng, level) {
      const show = n => `0.${String(n).padStart(2, '0').replace(/0$/, '')}`, [a, b] = some(rng, range(8, i => i + 1), 2), list = level === 1 ? some(rng, range(9, i => (i + 1) * 10), 4) : [a * 10, b * 10, a, level === 2 ? b : a * 10 + b, ...(level === 3 ? [b * 10 + a] : [])];
      const small = rng() < .5, sorted = [...list].sort((x, y) => small ? x - y : y - x);
      return order(rng, { topic: 'mt_TqDq6jyOmL', text: `Put the numbers in order. Start with the ${small ? 'smallest' : 'biggest'}.`, list: sorted.map(show), ends: small ? ['smallest', 'biggest'] : ['biggest', 'smallest'], steps: ['The first place after the point is tenths. Compare the tenths first.', ...(level > 1 ? [`A number like ${show(a)} has 0 tenths, so it is smaller than ${show(10)}.`] : []), `The right order is ${sorted.map(show).join(', ')}.`] });
    },
    calendar(rng, level) {
      const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const from = int(rng, 0, level === 1 ? 6 : 7), list = level === 1 ? range(4, i => DAYS[(from + i) % 7]) : level === 2 ? range(5, i => MONTHS[from + i]) : some(rng, range(12), 5).sort((a, b) => a - b).map(i => MONTHS[i]);
      return order(rng, { topic: 'mt_bj1YCgNWUx', text: level === 1 ? `Put the days in order. Start with ${list[0]}.` : level === 2 ? `Put the months in order. Start with ${list[0]}.` : 'Put the months in the order of one year. Start with the first one of the year.', list, ends: ['first', 'last'], steps: [level === 1 ? 'Say the days of the week and stop at each card.' : 'Say the months from January and stop at each card.', `The right order is ${list.join(', ')}.`] });
    },
    equal(rng, level) {
      const d = oneOf(rng, [5, 6, 8, 10]), n = int(rng, 2, 3), list = level === 1 ? some(rng, range(d - 1, i => i + 1), 4).map(a => [a, d]) : (level === 2 ? some(rng, [2, 3, 4, 5, 6, 8, 10], 4).map(b => [1, b]) : some(rng, [4, 5, 6, 8, 10, 12], 4).map(b => [n, b]));
      const sorted = [...list].sort((x, y) => x[0] * y[1] - y[0] * x[1]);
      return order(rng, { topic: 'mt_ndGqFPWyen', text: 'Put the fractions in order. Start with the smallest.', list: sorted.map(([a, b]) => `${a}/${b}`), ends: ['smallest', 'biggest'], steps: [level === 1 ? `All the parts are the same size, because the bottom number is always ${d}.` : 'The bottom number says into how many parts the whole is cut. More parts means smaller parts.', level === 1 ? 'So count the parts: the top number tells you.' : 'The top numbers are the same, so the fraction with the smallest parts is the smallest.', `The right order is ${sorted.map(([a, b]) => `${a}/${b}`).join(', ')}.`] });
    },
  };

  // ---------- Put the numbers into a table ----------
  const dots = (r, c) => svg(pic(c * 40 + 8, r * 40 + 8, range(r, y => range(c, x => circle(24 + x * 40, 24 + y * 40, 14, SKY, 'stroke-width="2.5" class="dot"')).join('')).join('')), 'Dots in even rows');
  const TABLE = {
    pattern(rng, level) {
      const by = level === 1 ? oneOf(rng, [2, 5, 10]) : level === 2 ? oneOf(rng, [3, 4]) : oneOf(rng, [6, 7, 8, 9]), down = level > 1 && rng() < .5, first = down ? int(rng, 6 * by, 9 * by) : int(rng, 1, 20), at = i => first + (down ? -by : by) * i, gaps = some(rng, [1, 2, 3, 4, 5], 2).sort();
      return put(rng, { form: 'table', topic: 'mt_W3VOAuFwVw', text: 'The numbers always change by the same amount. Put the right cards into the empty boxes.', rows: [range(6, i => gaps.includes(i) ? gaps.indexOf(i) : String(at(i)))],
        slots: gaps.map(i => ({ right: at(i), why: `Look at the number before the box. It has to ${down ? 'go down' : 'go up'} by ${by}.` })), extra: [at(gaps[0]) + 1, at(gaps[1]) - 1, at(gaps[0]) + (down ? 2 : -2)].filter(x => !gaps.some(i => at(i) === x)),
        steps: [`Find two numbers next to each other. They are ${by} apart.`, `So ${down ? 'take away' : 'add'} ${by} every time: ${range(6, at).join(', ')}.`] });
    },
    tables(rng, level) {
      const rows = some(rng, level === 1 ? [3, 4, 6, 9] : [4, 6, 7, 8, 9], 2).sort(), cols = some(rng, level === 1 ? [2, 5, 10] : level === 2 ? [3, 4, 5, 6] : [6, 7, 8, 9], 3).sort((a, b) => a - b), cells = rows.flatMap((r, y) => cols.map((c, x) => [r, c, y, x])), holes = some(rng, cells, 3).sort((a, b) => a[2] - b[2] || a[3] - b[3]);
      if (uniq(holes.map(([r, c]) => r * c)).length < 3) return null;
      const extra = [holes[0][0] + holes[0][1], holes[1][0] * (holes[1][1] + 1), holes[2][0] * holes[2][1] + 1].filter(x => !holes.some(([r, c]) => r * c === x));
      return put(rng, { form: 'table', topic: 'mt_K5jM7vlVhA', text: 'This is a piece of the times table. Put the right cards into the empty boxes.', head: ['×', ...cols.map(String)], rows: rows.map((r, y) => [String(r), ...cols.map((c, x) => { const i = holes.findIndex(h => h[2] === y && h[3] === x); return i < 0 ? String(r * c) : i; })]),
        slots: holes.map(([r, c]) => ({ right: r * c, why: `This box is ${r} × ${c}. The number at the left times the number on top.` })), extra, steps: ['Go to the left for the first number and to the top for the second number.', `${holes.map(([r, c]) => `${r} × ${c} = ${r * c}`).join(', ')}.`] });
    },
    arrays(rng, level) {
      const r = int(rng, 2, level === 1 ? 4 : 5), c = int(rng, r + 1, level === 1 ? 6 : 8), n = r * c, extra = [r + c, n - c, n + 1].filter(x => ![r, c, n].includes(x));
      return put(rng, { form: 'table', topic: 'mt_GRWwTDZ3wD', text: 'Rows go across. Fill the table for this picture.', picture: dots(r, c), head: ['Rows', 'In each row', 'Altogether'], rows: [[0, 1, 2]], slots: [{ right: r, why: 'Count the rows from top to bottom.' }, { right: c, why: 'Count the dots in one row, from left to right.' }, { right: n, why: `Altogether there are ${r} rows of ${c}. Do not add ${r} and ${c}.` }], extra,
        steps: [`There are ${r} rows and every row has ${c} dots.`, `${r} groups of ${c} make ${r} × ${c} = ${n}.`] });
    },
    left(rng, level) {
      const d = int(rng, 3, level === 1 ? 5 : 9), q = int(rng, 2, level === 3 ? 9 : 6), r = int(rng, 1, d - 1), n = d * q + r, [who] = some(rng, NAMES, 1), [things, bag, one] = oneOf(rng, [['shells', 'jars', 'jar'], ['pencils', 'packs', 'pack'], ['lemons', 'bags', 'bag']]);
      if (q === r || q + 1 === r) return null;
      return put(rng, { form: 'table', topic: 'mt_MCu_SNg_OW', text: `${who} has ${n} ${things}. ${who} puts ${d} in every ${one} until there are not enough for another ${one}. Fill the table.`, head: [`Full ${bag}`, `${cap(things)} in the ${bag}`, 'Left over'], rows: [[0, 1, 2]], slots: [{ right: q, why: `Count in ${d}s and stop before ${n}. How many times did you count?` }, { right: d * q, why: `Only the ${things} in full ${bag} count here: ${q} × ${d}.` }, { right: r, why: `Take the ones in the ${bag} away from ${n}.` }], extra: [q + 1, d * q - d, d].filter(x => ![q, r, d * q].includes(x)),
        steps: [`Count in ${d}s and stop before ${n}: ${q} × ${d} = ${q * d}. That is ${q} full ${bag}.`, `The rest is left over: ${n} − ${q * d} = ${r}.`] });
    },
    tens(rng, level) {
      const n = level === 1 ? int(rng, 21, 79) : level === 2 ? int(rng, 2, 8) * 100 + (rng() < .5 ? 90 + int(rng, 0, 9) : int(rng, 11, 89)) : int(rng, 2, 8) * 100 + (rng() < .5 ? int(rng, 0, 9) : 90 + int(rng, 0, 9)), by = level === 1 ? [['10 less', -10], ['10 more', 10]] : [['10 less', -10], ['10 more', 10], ['100 more', 100]];
      const cards = by.map(([, d]) => n + d);
      return put(rng, { form: 'table', topic: 'mt_izien3ZX51', text: 'Fill the table.', head: ['Number', ...by.map(([t]) => t)], rows: [[String(n), ...by.map((_, i) => i)]], slots: by.map(([t, d]) => ({ right: n + d, why: Math.abs(d) === 100 ? '100 more changes the hundreds. The tens and ones stay the same.' : `${t} changes the tens by 1. ${d > 0 && n % 100 > 89 ? '9 tens and 1 more ten make a new hundred.' : d < 0 && n % 100 < 10 ? 'There are no tens to take, so open a hundred.' : 'The ones stay the same.'}` })), extra: [n + 1, n - 1, n - 100].filter(x => x > 0 && !cards.includes(x)),
        steps: ['10 more or 10 less changes the tens by 1. The ones stay the same.', ...(by.length > 2 && (n % 100 > 89 || n % 100 < 10) ? [n % 100 > 89 ? '9 tens and 1 more ten make 1 new hundred.' : 'There are no tens to take, so swap 1 hundred for 10 tens. Then 9 tens are left.'] : []), `${by.map(([t, d]) => `${t}: ${n} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${n + d}`).join('. ')}.`] });
    },
    places(rng, level) {
      const n = level === 1 ? int(rng, 2, 9) : level === 2 ? int(rng, 11, 98) : int(rng, 2, 9) * 10, by = level === 1 ? [10, 100] : [10, 100, ...(level === 3 ? [1000] : [])];
      if (level === 2 && n % 10 === 0) return null;
      const cards = by.map(b => grouped(n * b));
      return put(rng, { form: 'table', topic: 'mt_QqG6IdmTSE', text: 'Fill the table.', head: ['Number', ...by.map(b => `× ${b}`)], rows: [[String(n), ...by.map((_, i) => i)]], slots: by.map((b, i) => ({ right: grouped(n * b), why: `× ${b} moves every digit ${i + 1 === 1 ? '1 place' : `${i + 1} places`} to the left.` })), extra: [grouped(n * (level === 3 ? 10000 : 1000)), String(n + 10), String(n + 100)].filter(x => !cards.includes(x)),
        steps: ['Every time you do × 10, the digits move 1 place to the left. A zero fills the empty place.', `${by.map(b => `${n} × ${b} = ${grouped(n * b)}`).join(', ')}.`] });
    },
    follow(rng, level) {
      const add = int(rng, 2, 9), times = level === 1 ? 1 : level === 2 ? 2 : int(rng, 3, 5), f = x => x * times + add, xs = lists(rng, 1, () => range(4, () => int(rng, 2, level === 1 ? 30 : 10))).sort((a, b) => a - b), known = f(xs[0]);
      const rule = times === 1 ? `Add ${add}.` : times === 2 ? `Double it, then add ${add}.` : `Times ${times}, then add ${add}.`;
      return put(rng, { form: 'table', topic: 'mt_zQfWqImxva', text: `The rule for the machine: ${rule} Fill the table.`, head: ['In', ...xs.map(String)], rows: [['Out', String(known), 0, 1, 2]], slots: xs.slice(1).map(x => ({ right: f(x), why: `Put ${x} into the machine: ${times === 1 ? `${x} + ${add}` : `${x} × ${times} first, then + ${add}`}.` })), extra: (times === 1 ? [xs[1] - add, f(xs[2]) + 1] : [(xs[1] + add) * times, xs[2] * times]).filter(x => x > 0 && !xs.slice(1).some(y => f(y) === x)),
        steps: [`Do the same steps with every number: ${rule}`, `${xs.slice(1).map(x => times === 1 ? `${x} + ${add} = ${f(x)}` : `${x} × ${times} = ${x * times} and ${x * times} + ${add} = ${f(x)}`).join('. ')}.`] });
    },
    displays(rng, level) {
      const theme = oneOf(rng, THEMES), by = level === 1 ? 1 : level === 2 ? 2 : 10, n = level === 1 ? 3 : 4, cats = theme.noun === 'day' ? theme.cats.slice(0, n) : some(rng, theme.cats, n), values = some(rng, level === 1 ? range(7, i => i + 2) : level === 2 ? range(7, i => (i + 1) * 2) : range(5, i => (i + 1) * 10), n), spare = values[0] + by;
      return put(rng, { form: 'table', topic: 'mt_QpJydot2Kh', text: 'Read the graph. Put the same numbers into the table.', picture: columns(theme, cats, values, by).startsWith?.('<svg') ? columns(theme, cats, values, by) : svg(columns(theme, cats, values, by), 'A column graph'), head: cats.map(cap), rows: [cats.map((_, i) => i)], slots: values.map((v, i) => ({ right: v, why: `Go up the column for ${cap(cats[i])}. Then look across to the number at the side.` })), extra: values.includes(spare) ? [] : [spare],
        steps: ['Go to the top of a column. Then look across to the numbers at the side.', `${cats.map((c, i) => `${cap(c)}: ${values[i]}`).join(', ')}.`] });
    },
  };

  // ---------- Find the step that went wrong ----------
  const CALC = 'The sum in this step is not worked out right.';
  const SLIP = {
    times(rng, level) {
      const who = oneOf(rng, NAMES), t = int(rng, 1, level === 1 ? 3 : 9) * 10, o = int(rng, 2, 9), by = int(rng, 3, level === 1 ? 5 : 9), n = t + o, at = int(rng, 0, 3);
      if (o === t / 10 || o + by === o * by) return null;
      const write = (T, a, b, c) => [`${n} = ${T} + ${o}`, `${T} × ${by} = ${a}`, `${o} × ${by} = ${b}`, `${a} + ${b} = ${c}`], good = write(t, t * by, o * by, n * by);
      const ZERO = 'A zero was left off.', PLUS = 'It adds here. It should multiply.';
      const [lines, why] = at === 0 ? [write(t / 10, t / 10 * by, o * by, t / 10 * by + o * by), ZERO] : at === 1 ? [write(t, t * by / 10, o * by, t * by / 10 + o * by), ZERO] : at === 2 ? [write(t, t * by, o + by, t * by + o + by), PLUS] : [write(t, t * by, o * by, n * by + (rng() < .5 ? 10 : -10)), CALC];
      return slip(rng, { topic: 'mt_18fK9sQdIz', who, sum: `${who} wants to work out ${n} × ${by}.`, good, at, lines, why, others: [ZERO, PLUS, CALC, 'The ones were left out.'].filter(w => w !== why).slice(0, 3), steps: [`${n} is ${t} and ${o}. Both parts are taken ${by} times.`, `${good.slice(1).join('. ')}.`] });
    },
    steps(rng, level) {
      const who = oneOf(rng, NAMES), a = int(rng, 2, level === 1 ? 5 : 20) * 10 + int(rng, 1, 9), b = int(rng, 11, level === 1 ? 29 : 89), c = int(rng, 5, level === 1 ? 19 : 79), s = a + b, e = s - c, thing = oneOf(rng, ['stickers', 'cards', 'marbles']);
      if (a - c < 5 || a <= b || a - b - c < 5) return null;
      const write = (x, y, m = '+', k = '−', from = x) => [`${a} ${m} ${b} = ${x}`, `${from} ${k} ${c} = ${y}`, `${who} has ${y} ${thing} now.`], good = write(s, e), kind = int(rng, 0, 3), first = rng() < .5;
      const ADD = 'It takes away here. It should add.', TAKE = 'It adds here. It should take away.', FROM = 'It starts again from the first number.', [lines, at, why] = kind === 0 ? [write(a - b, a - b - c, '−'), 0, ADD] : kind === 1 ? [write(s, s + c, '+', '+'), 1, TAKE] : kind === 2 ? [write(s, a - c, '+', '−', a), 1, FROM] : first ? [write(s + 10, e + 10), 0, CALC] : [write(s, e - 10), 1, CALC];
      return slip(rng, { topic: 'mt_CDa5AVakLE', who, sum: `${who} has ${a} ${thing}, gets ${b} more and gives ${c} away.`, good, at, lines, why, others: [ADD, TAKE, FROM, CALC].filter(w => w !== why), steps: [`Gets more means add: ${good[0]}.`, `Gives away means take away. Go on with ${s}: ${good[1]}.`] });
    },
    around(rng, level) {
      const who = oneOf(rng, NAMES), w = int(rng, 5, level === 1 ? 9 : 25), h = int(rng, 2, level === 1 ? 4 : w - 2), at = int(rng, 0, 2), calc = rng() < .4, p = 2 * (w + h);
      if (w * 2 * h * 2 === p) return null;
      const write = (x, y, z, l1 = `${w} + ${w} = ${x}`, l2 = `${h} + ${h} = ${y}`, l3 = `${x} + ${y} = ${z}`) => [`The long sides: ${l1}`, `The short sides: ${l2}`, `All the way around: ${l3}`], good = write(2 * w, 2 * h, p);
      const ONE = 'There are two sides like this. One was left out.', MULT = 'It multiplies here. It should add.', [lines, why] = at === 0 ? calc ? [write(2 * w + 10, 2 * h, p + 10), CALC] : [write(w, 2 * h, w + 2 * h, `${w}`), ONE] : at === 1 ? calc ? [write(2 * w, 2 * h + 2, p + 2), CALC] : [write(2 * w, h, 2 * w + h, undefined, `${h}`), ONE] : calc ? [write(2 * w, 2 * h, p + 10), CALC] : [write(2 * w, 2 * h, 0, undefined, undefined, `${2 * w} × ${2 * h} = ${4 * w * h}`), MULT];
      return slip(rng, { topic: 'mt_wE7-Gs9ENL', who, sum: `A garden is ${w} m long and ${h} m wide. ${who} wants to know how far it is around.`, good, at, lines, why, others: [ONE, MULT, CALC, 'A garden has only three sides.'].filter(x => x !== why), steps: ['Walk around in your head: there are two long sides and two short sides.', `Add all four: ${w} + ${w} + ${h} + ${h} = ${p}.`] });
    },
    noon(rng, level) {
      const who = oneOf(rng, NAMES), h = int(rng, 9, 11), m = oneOf(rng, level === 1 ? [30, 45] : [15, 20, 35, 40, 50]), hours = 13 - h - 1 + int(rng, 0, 2), end = h + 1 + hours, e = oneOf(rng, level === 1 ? [5, 10] : [5, 10]), say = (x, y) => `${x % 12 || 12}:${String(y).padStart(2, '0')} ${x < 12 ? 'am' : 'pm'}`, a = 60 - m, at = int(rng, 0, 3);
      if (hours < 1 || a + e >= 60) return null;
      const H = k => k === 1 ? '1 hour' : `${k} hours`, write = (x, k, z, tot) => [`${say(h, m)} to ${say(h + 1, 0)} is ${x} minutes`, `${say(h + 1, 0)} to ${say(end, 0)} is ${H(k)}`, `${say(end, 0)} to ${say(end, e)} is ${z} minutes`, `Together: ${tot}`], total = (k, x) => `${H(k)} ${x} minutes`, good = write(a, hours, e, total(hours, a + e));
      const SIXTY = 'An hour has 60 minutes, not 100.', COUNT = 'The hours were not counted right.', LOST = 'One part was left out.', [lines, why] = at === 0 ? [write(100 - m, hours, e, total(hours, 100 - m + e)), SIXTY] : at === 1 ? [write(a, hours + 1, e, total(hours + 1, a + e)), COUNT] : [write(a, hours, e, rng() < .5 ? total(hours, a) : total(hours, e)), LOST];
      return slip(rng, { topic: 'mt_4m8BimI4G5', who, sum: `${who} wants to know how long it is from ${say(h, m)} to ${say(end, e)}.`, good, at: at > 1 ? 3 : at, lines, why, others: [SIXTY, COUNT, LOST, 'It should start at 12 noon.'].filter(x => x !== why).slice(0, 3), steps: ['Go to the next full hour first. Then count the hours. Then add the last minutes.', `${good[0]}, then ${H(hours)}, then ${e} minutes. Together that is ${total(hours, a + e)}.`] });
    },
    about(rng, level) {
      const who = oneOf(rng, NAMES), by = level === 3 ? 100 : 10, odd = () => { let x; do x = int(rng, 2, level === 1 ? 4 : 8) * by + int(rng, 1, by - 1); while (x % by === by / 2 || Math.abs(x % by - by / 2) < by / 10); return x; }, a = odd(), b = odd(), near = x => Math.round(x / by) * by, off = x => near(x) > x ? near(x) - by : near(x) + by, kind = int(rng, 0, 3), [A, B] = [near(a), near(b)];
      const write = (x, y, z, s = '+') => [`${a} is close to ${x}`, `${b} is close to ${y}`, `${x} ${s} ${y} = ${z}`, `So the answer is about ${z}`], good = write(A, B, A + B), FAR = `There is another ${by === 10 ? 'ten' : 'hundred'} that is closer.`, TAKE = 'It takes away here. It should add.';
      if (A <= B) return null;
      const [lines, at, why] = kind === 0 ? [write(off(a), B, off(a) + B), 0, FAR] : kind === 1 ? [write(A, off(b), A + off(b)), 1, FAR] : kind === 2 ? [write(A, B, A - B, '−'), 2, TAKE] : [write(A, B, A + B + by), 2, CALC];
      return slip(rng, { topic: 'mt_QaYfeVL-0C', who, sum: `${who} wants to know about how much ${a} + ${b} is.`, good, at, lines, why, others: [FAR, TAKE, CALC, 'You must always use the exact numbers.'].filter(x => x !== why), steps: [`Find the closest ${by === 10 ? 'ten' : 'hundred'} for each number: ${A} and ${B}.`, `Now the sum is easy: ${good[2]}.`] });
    },
    mental(rng, level) {
      const who = oneOf(rng, NAMES), a = int(rng, 3, 9), t = int(rng, level === 1 ? 2 : 3, level === 1 ? 5 : 9), b = t * 10, f = a * t, kind = int(rng, 0, 3), near = f + (rng() < .5 ? a : -a);
      const write = (x, y, z) => [`${b} is ${x} tens`, `${a} × ${x} = ${y}`, `${y} tens is ${z}`], good = write(t, f, f * 10), TENS = 'The number of tens is not right.', FACT = 'The times table fact is not right.', ZERO = 'The tens were turned into ones.', MANY = 'There is one zero too many.';
      const [lines, at, why] = kind === 0 ? [write(b, a * b, a * b * 10), 0, TENS] : kind === 1 ? [write(t, near, near * 10), 1, FACT] : kind === 2 ? [write(t, f, f), 2, ZERO] : [write(t, f, f * 100), 2, MANY];
      return slip(rng, { topic: 'mt_pjfmCMMPjO', who, sum: `${who} wants to work out ${a} × ${b}.`, good, at, lines, why, others: [TENS, FACT, ZERO, MANY].filter(x => x !== why), steps: [`${b} is ${t} tens, and ${a} × ${t} = ${f}.`, `${f} tens is ${f * 10}, so ${a} × ${b} = ${f * 10}.`] });
    },
    inhead(rng, level) {
      const who = oneOf(rng, NAMES), h = int(rng, 1, 7), t = int(rng, 4, 9), k = int(rng, 11 - t, 9), o = int(rng, 1, 9), n = h * 100 + t * 10 + o, x = k * 10, all = t + k, kind = int(rng, 0, 3), end = n + x;
      if (kind === 3 && all === 10 || end > 999) return null;
      const write = (u, v, w, z) => [`${x} is ${k} ${u}`, `${t} tens + ${k} tens = ${v} tens`, `${v} tens is ${w}`, `${n} + ${x} = ${z}`], over = v => v % 10 === 0 ? '1 hundred' : `1 hundred and ${v % 10 === 1 ? '1 ten' : `${v % 10} tens`}`, good = write('tens', all, over(all), end);
      const LOST = 'The new hundred was left out.', PLACE = 'The place is not right. These are tens, not ones.', JOIN = 'The new hundred was put with the wrong place.';
      const [lines, at, why] = kind === 0 ? [write('ones', all, over(all), end), 0, PLACE] : kind === 1 ? [write('tens', all, over(all), end - 100), 3, LOST] : kind === 2 && all < 18 ? [write('tens', all + 1, over(all + 1), end + 10), 1, CALC] : [write('tens', all, all % 10 === 1 ? '1 ten' : `${all % 10} tens`, end - 100), 2, LOST];
      return slip(rng, { topic: 'mt_oDU_8zMZjp', who, sum: `${who} wants to work out ${n} + ${x}.`, good, at, lines, why, others: [LOST, PLACE, JOIN, CALC].filter(y => y !== why), steps: [`${t} tens and ${k} tens make ${all} tens. That is ${over(all)}.`, `The hundreds grow by 1: ${n} + ${x} = ${end}.`] });
    },
    sameparts(rng, level) {
      const who = oneOf(rng, NAMES), d = oneOf(rng, level === 1 ? [4, 5, 6] : [6, 8, 10]), a = int(rng, 1, d - 2), b = int(rng, 1, d - 1 - a), kind = int(rng, 0, 2), s = a + b;
      const write = (x, y, m = '+', l3 = `The parts stay the same size, so the bottom number is ${y}`) => [`The top numbers: ${a} ${m} ${b} = ${x}`, l3, `The answer is ${x}/${y}`], good = write(s, d);
      const BOTTOM = 'The bottom numbers were added. The parts do not change.', MULT = 'It multiplies here. It should add.';
      if (a * b === s) return null;
      const [lines, at, why] = kind === 0 ? [write(s, 2 * d, '+', `The bottom numbers: ${d} + ${d} = ${2 * d}`), 1, BOTTOM] : kind === 1 ? [write(a * b, d, '×'), 0, MULT] : [write(s + 1, d), 0, CALC];
      return slip(rng, { topic: 'mt_a1FdAsRKOF', who, sum: `${who} wants to work out ${a}/${d} + ${b}/${d}.`, good, at, lines, why, others: [BOTTOM, MULT, CALC, 'The top number must be bigger than the bottom number.'].filter(x => x !== why), steps: [`All the parts are the same size: 1/${d}. Count them: ${a} + ${b} = ${s}.`, `There are ${s} parts of this size, so it is ${s}/${d}.`] });
    },
  };
  const FORMS = { pick: PICK, order: ORDER, table: TABLE, slip: SLIP };

  // ---------- Next to the makers of the other files ----------
  // What a sum on a card is worth: 3 × 8 + 8
  const worth = text => sum(text.split(' + ').map(p => p.split(' × ').reduce((a, x) => a * Number(x), 1)));
  // A number with four or five digits is written, not picked
  function written(q) {
    if (!q.choices || q.choices[0].pic || !/^(?:What|Which number is (?!the|closest)|How many)/.test(q.text)) return q;
    const n = c => /^\d[\d ]*$/.test(c.text ?? '') ? Number(c.text.replace(/ /g, '')) : NaN, right = n(q.choices[q.answer]);
    if (!(right > 999 && right < 100000)) return q;
    const { choices, ...rest } = q, words = q.text.match(/^Which number is ([a-z, -]+)\?$/);
    return { ...rest, ...(words && !/times/.test(q.text) && { text: `Write this number: ${words[1]}.` }), unit: '', answer: right, traps: choices.filter(c => c.why && n(c) < 100000).map(c => [n(c), c.why]) };
  }
  // Steps with nothing but sums get a sentence in front that says what to look for
  const FIRST = { place: 'Count the big squares, the sticks and the small ones.', graph: 'Read both numbers in the picture first.' };
  const sums = q => !q.steps.some(s => (s.replace(/<[^>]*>/g, '').match(/[A-Za-z]{2,}/g) ?? []).length >= 3);
  function wrap(makers) {
    return makers.map(k => {
      const more = Object.values(FORMS).map(f => f[k.id]).filter(Boolean);
      return { ...k, make(rng, level, topic) {
        if (more.length && rng() < SHARE) return again(oneOf(rng, more))(rng, level);
        const q = written(k.make(rng, level, topic));
        return FIRST[k.id] && sums(q) ? { ...q, steps: [q.picture ? FIRST[k.id] : 'Work out each part. Then put them together.', ...q.steps] } : q;
      } };
    });
  }

  // ---------- On the page ----------
  // typed: what app.js keeps while the child is busy. Always as long as the finished answer, 0 for a place that is still empty
  const size = q => q.form === 'slip' ? 2 : q.slots.length;
  const digits = (q, typed) => String(typed).padStart(size(q), '0').split('').map(Number);
  const on = (typed, i) => Boolean(Number(typed || 0) >> i & 1), picked = (q, typed) => q.cards.filter((_, i) => on(typed, i)).length;
  const ready = (q, typed) => q.form === 'pick' ? picked(q, typed) === q.need : !digits(q, typed || '').includes(0);
  // what: c3 is card 3, s1 is place 1, l2 is line 2, w4 is reason 4
  function tap(q, typed, what) {
    const kind = what[0], i = Number(what.slice(1));
    if (q.form === 'pick') return String(Number(typed || 0) ^ (on(typed, i - 1) || picked(q, typed) < q.need ? 1 << i - 1 : 0));
    const now = digits(q, typed || '');
    if (q.form === 'slip') now[kind === 'l' ? 0 : 1] = i;
    else if (kind === 's') now[i - 1] = 0;
    else if (now.includes(i)) now[now.indexOf(i)] = 0;
    else if (now.includes(0)) now[now.indexOf(0)] = i;
    return now.join('');
  }
  const button = (what, text, { pressed = false, off = false, look = '' } = {}) => `<button data-form="${what}" aria-pressed="${pressed}" class="${look}" ${off ? 'disabled' : ''}>${text}</button>`;
  // given: the answer of the child when it is over, undefined before that. An example shows the right one
  function body(q, typed, over = false, given = null) {
    if (q.form === 'pick') {
      const n = picked(q, typed);
      return `<div class="mf mf-pick">${over ? '' : `<p class="mf-say" aria-live="polite">Tap ${q.need} cards. You have ${n}.</p>`}<div class="mf-cards">${q.cards.map((c, i) => { const right = on(q.answer, i), mine = over ? given !== null && on(given, i) : on(typed, i); return button(`c${i + 1}`, c.t, { pressed: mine, off: over || !mine && n === q.need, look: over ? right ? 'mf-right' : mine ? 'mf-wrong' : '' : '' }); }).join('')}</div></div>`;
    }
    if (q.form === 'slip') {
      const [l, w] = digits(q, typed || ''), [L, W] = digits(q, q.answer), [gl, gw] = given === null ? [L, W] : digits(q, given), look = (i, right, mine) => over ? i === right ? 'mf-right' : i === mine ? 'mf-wrong' : '' : '';
      return `<div class="mf mf-slip"><div class="mf-lines">${q.lines.map((t, i) => button(`l${i + 1}`, `<b>${i + 1}</b><span>${t}</span>`, { pressed: over ? gl === i + 1 : l === i + 1, off: over, look: look(i + 1, L, gl) })).join('')}</div>${over ? '' : `<p class="mf-say">What is wrong in that step?</p>`}<div class="mf-whys">${q.whys.map((t, i) => over && i + 1 !== W && i + 1 !== gw ? '' : button(`w${i + 1}`, t, { pressed: over ? gw === i + 1 : w === i + 1, off: over, look: look(i + 1, W, gw) })).join('')}</div></div>`;
    }
    const now = over ? digits(q, q.answer) : digits(q, typed || ''), mine = over && given !== null ? digits(q, given) : now, next = now.indexOf(0);
    const box = i => { const c = now[i], bad = over && mine[i] !== c; return `<button data-form="s${i + 1}" class="mf-box ${over ? bad ? 'mf-fixed' : 'mf-right' : i === next ? 'mf-next' : ''}" ${over || !c ? 'disabled' : ''} aria-label="${q.slots[i].name || `Box ${i + 1}`}${c ? `: ${q.cards[c - 1].t}` : ', empty'}">${c ? q.cards[c - 1].t : ''}${bad ? `<s>${q.cards[mine[i] - 1].t}</s>` : ''}</button>`; };
    const grid = q.form === 'order' ? `<div class="mf-row">${q.slots.map((s, i) => `<div><small>${s.name || '&nbsp;'}</small>${box(i)}</div>`).join('')}</div>`
      : `<table class="mf-table">${q.head ? `<tr>${q.head.map(h => `<th>${h}</th>`).join('')}</tr>` : ''}${q.rows.map(r => `<tr>${r.map(c => typeof c === 'number' ? `<td>${box(c)}</td>` : `<td class="mf-known">${c}</td>`).join('')}</tr>`).join('')}</table>`;
    return `<div class="mf mf-put">${grid}${over ? '' : `<p class="mf-say">Tap a card. It goes into the ${q.form === 'order' ? 'next' : 'yellow'} box. Tap a box to take it out.</p><div class="mf-cards${q.cards.some(c => /^\w{6,}$/.test(c.t)) ? ' mf-wide' : ''}">${q.cards.map((c, i) => button(`c${i + 1}`, c.t, { off: now.includes(i + 1) })).join('')}</div>`}</div>`;
  }

  // ---------- After the answer ----------
  const list = xs => xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs.join('');
  function answerIs(q) {
    if (q.form === 'pick') { const right = q.cards.filter((_, i) => on(q.answer, i)).map(c => c.t); return right.join('').length > 60 ? 'The right cards are green.' : `The right cards are ${list(right)}.`; }
    const [l] = digits(q, q.answer);
    if (q.form === 'slip') return `Step ${l} is the wrong one. It should say: ${q.right.replace(/\.$/, '')}.`;
    return `The right ${q.form === 'order' ? 'order' : 'cards'}: ${digits(q, q.answer).map(c => q.cards[c - 1].t).join(', ')}.`;
  }
  const verdict = (q, given) => given === q.answer ? 'Yes, that is right.' : given === null || given === undefined ? answerIs(q) : `Not yet. ${answerIs(q)}`;
  // The thinking behind the first mistake
  function why(q, given) {
    if (given === null || given === undefined || given === q.answer) return '';
    if (q.form === 'pick') { const c = q.cards.find((x, i) => x.why && on(given, i)); return c ? `You picked ${c.t}. ${c.why}` : ''; }
    const mine = digits(q, given), right = digits(q, q.answer), i = mine.findIndex((c, j) => c !== right[j]), text = c => q.cards[c - 1].t;
    if (q.form === 'slip') return i ? 'You found the right step. Now look at what happens in it.' : mine[0] > right[0] ? `Something went wrong before step ${mine[0]}. Look for the first mistake.` : `Step ${mine[0]} is right. The mistake comes later.`;
    return q.form === 'order' ? `${cap(text(right[i]))} comes before ${text(mine[i])}.` : `You put ${text(mine[i])} there. ${q.slots[i].why}`;
  }
  return { FORMS, order, put, pick, wrap, worth, digits, on, ready, tap, body, answerIs, verdict, why, again };
})();

if (typeof module !== 'undefined') module.exports = MATHS_FORMS;
