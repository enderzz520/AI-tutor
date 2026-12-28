// Question generators. Every number and answer comes from code.
// text always holds one "?" where the answer goes.
const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

const digit = (n, size) => Math.floor(n / size) % 10;
const times = (rng, a, n) => ({ text: rng() < 0.5 ? `${a} × ${n} = ?` : `${n} × ${a} = ?`, answer: a * n });

const addTensOnes = (a, b) => {
  const [ta, oa, tb, ob] = [a - a % 10, a % 10, b - b % 10, b % 10];
  return { text: `${a} + ${b} = ?`, answer: a + b,
    hint: `Tens: ${ta} + ${tb} = ${ta + tb}. Ones: ${oa} + ${ob} = ${oa + ob}. Then ${ta + tb} + ${oa + ob} = ${a + b}.` };
};

// Three digits, from the ones to the hundreds: what is written and what goes to the next place
const COLUMNS = [[1, 'Ones', 'ten'], [10, 'Tens', 'hundred'], [100, 'Hundreds']];
function carrying(a, b) {
  let carry = 0;
  const steps = COLUMNS.map(([size, name, next]) => {
    const [x, y] = [digit(a, size), digit(b, size)], n = x + y + carry, sum = `${name}: ${x} + ${y}${carry ? ' + 1' : ''} = ${n}.`;
    carry = n > 9 ? 1 : 0;
    return next && carry ? `${sum} Write ${n - 10} and carry 1 ${next}.` : sum;
  });
  return `${steps.join(' ')} So ${a} + ${b} = ${a + b}.`;
}
function swapping(a, b) {
  const have = COLUMNS.map(([size]) => digit(a, size)), steps = COLUMNS.map(([size, name, next], i) => {
    const y = digit(b, size), x = have[i];
    if (x >= y) return `${name}: ${x} − ${y} = ${x - y}.`;
    const far = have[i + 1] === 0; // no tens to swap: a hundred is opened first
    if (far) { have[i + 1] = 9; have[i + 2]--; } else have[i + 1]--;
    return `${name}: ${x} is less than ${y}. ${far ? 'There are no tens, so swap 1 hundred for 10 tens first. Then swap 1 ten' : `Swap 1 ${next}`} for 10 ${name.toLowerCase()}: ${x + 10} − ${y} = ${x + 10 - y}.`;
  });
  return `${steps.join(' ')} So ${a} − ${b} = ${a - b}.`;
}

// Learning order, easiest first.
const SKILLS = [
  { id: 'within10', name: '10 以内加减', make(rng) {
    if (rng() < 0.5) {
      const a = int(rng, 1, 9), b = int(rng, 1, 10 - a), big = Math.max(a, b), small = Math.min(a, b);
      const steps = Array.from({ length: small }, (_, i) => big + i + 1).join(', ');
      return { text: `${a} + ${b} = ?`, answer: a + b, hint: `Start at ${big}. Count on ${small}: ${steps}.` };
    }
    const a = int(rng, 2, 10), b = int(rng, 1, a - 1);
    const steps = Array.from({ length: b }, (_, i) => a - i - 1).join(', ');
    return { text: `${a} − ${b} = ?`, answer: a - b, hint: `Start at ${a}. Count back ${b}: ${steps}.` };
  } },
  { id: 'add20', name: '20 以内加法（凑十）', make(rng) {
    const a = int(rng, 2, 9), b = int(rng, 11 - a, 9), big = Math.max(a, b), small = Math.min(a, b), up = 10 - big;
    return { text: `${a} + ${b} = ?`, answer: a + b,
      hint: `First make 10: ${big} + ${up} = 10. Then add ${small - up}: 10 + ${small - up} = ${a + b}.` };
  } },
  { id: 'sub20', name: '20 以内减法', make(rng) {
    const a = int(rng, 11, 20), b = int(rng, 2, 9), ones = a - 10;
    let hint;
    if (a === 20) hint = `20 is 2 tens. Take ${b} from one ten: 10 − ${b} = ${10 - b}. Put the other ten back: 10 + ${10 - b} = ${a - b}.`;
    else if (b > ones) hint = `First go down to 10: ${a} − ${ones} = 10. Then take away ${b - ones}: 10 − ${b - ones} = ${a - b}.`;
    else hint = `There are enough ones, so the ten stays. Ones: ${ones} − ${b} = ${ones - b}. Then 10 + ${ones - b} = ${a - b}.`;
    return { text: `${a} − ${b} = ?`, answer: a - b, hint };
  } },
  { id: 'add2d1d', name: '两位数加一位数', make(rng) {
    const b = int(rng, 2, 9), a = int(rng, 11, 99 - b), ones = a % 10, up = 10 - ones;
    const hint = ones + b <= 10
      ? `Add the ones first: ${ones} + ${b} = ${ones + b}. Then put the ${a - ones} back: ${a - ones} + ${ones + b} = ${a + b}.`
      : `First go up to the next ten: ${a} + ${up} = ${a + up}. Then add ${b - up}: ${a + up} + ${b - up} = ${a + b}.`;
    return { text: `${a} + ${b} = ?`, answer: a + b, hint };
  } },
  { id: 'add2d2d', name: '两位数加两位数，不进位', make(rng) {
    const ta = int(rng, 1, 8), tb = int(rng, 1, 9 - ta), oa = int(rng, 1, 8), ob = int(rng, 1, 9 - oa);
    return addTensOnes(ta * 10 + oa, tb * 10 + ob);
  } },
  { id: 'add2d2dCarry', name: '两位数加两位数，进位', make(rng) {
    const ta = int(rng, 1, 7), tb = int(rng, 1, 8 - ta), oa = int(rng, 1, 9), ob = int(rng, 10 - oa, 9);
    return addTensOnes(ta * 10 + oa, tb * 10 + ob);
  } },
  { id: 'sub2d2d', name: '两位数减两位数，不退位', make(rng) {
    const ta = int(rng, 2, 9), tb = int(rng, 1, ta - 1), oa = int(rng, 1, 9), ob = int(rng, 1, oa);
    const a = ta * 10 + oa, b = tb * 10 + ob, tens = (ta - tb) * 10;
    return { text: `${a} − ${b} = ?`, answer: a - b,
      hint: `Tens: ${ta * 10} − ${tb * 10} = ${tens}. Ones: ${oa} − ${ob} = ${oa - ob}. Then ${tens} + ${oa - ob} = ${a - b}.` };
  } },
  { id: 'sub2d2dBorrow', name: '两位数减两位数，退位', make(rng) {
    const ta = int(rng, 2, 9), tb = int(rng, 1, ta - 1), oa = int(rng, 0, 8), ob = int(rng, oa + 1, 9);
    const a = ta * 10 + oa, b = tb * 10 + ob, mid = a - tb * 10;
    return { text: `${a} − ${b} = ?`, answer: a - b,
      hint: `Take away the tens: ${a} − ${tb * 10} = ${mid}. Then take away the ones: ${mid} − ${ob} = ${a - b}.` };
  } },
  { id: 'twos', name: '2 的乘法和对半分', make(rng) {
    const n = int(rng, 2, 10), kind = int(rng, 0, 2);
    if (kind === 0) return { text: `half of ${2 * n} = ?`, answer: n, hint: `Share ${2 * n} into two equal groups: ${n} + ${n} = ${2 * n}. Half is one of the groups, so half of ${2 * n} is ${n}.` };
    return { text: kind === 1 ? `2 × ${n} = ?` : `${n} × 2 = ?`, answer: 2 * n, hint: `Two groups of ${n} is double ${n}: ${n} + ${n} = ${2 * n}.` };
  } },
  { id: 'place3', name: '三位数的位值', make(rng) {
    const n = int(rng, 1, 9) * 100 + int(rng, 1, 99);
    const parts = [[100, 'hundreds'], [10, 'tens'], [1, 'ones']]
      .map(([size, place]) => ({ place, digit: Math.floor(n / size) % 10, value: Math.floor(n / size) % 10 * size }))
      .filter(p => p.value);
    const gap = parts[int(rng, 0, parts.length - 1)];
    return { text: `${n} = ${parts.map(p => p === gap ? '?' : p.value).join(' + ')}`, answer: gap.value,
      hint: `The ${gap.digit} is in the ${gap.place} place. It means ${gap.value}.` };
  } },
  { id: 'add3', name: '三位数加法', make(rng) {
    let a, b;
    do { a = int(rng, 101, 898); b = int(rng, 101, 999 - a); } while (a % 10 + b % 10 < 10 && a % 100 + b % 100 < 100); // at least one carry
    return { text: `${a} + ${b} = ?`, answer: a + b, hint: carrying(a, b) };
  } },
  { id: 'sub3', name: '三位数减法', make(rng) {
    let a, b;
    do { a = int(rng, 201, 999); b = int(rng, 101, a - 11); } while (a % 10 >= b % 10 && a % 100 >= b % 100); // at least one borrow
    return { text: `${a} − ${b} = ?`, answer: a - b, hint: swapping(a, b) };
  } },
  { id: 'times5and10', name: '5 和 10 的乘法', make(rng) {
    const a = rng() < 0.5 ? 5 : 10, n = int(rng, 2, 10);
    return { ...times(rng, a, n), hint: `${n} groups of ${a}. Count in ${a}s, ${n} times: ${Array.from({ length: n }, (_, i) => a * (i + 1)).join(', ')}.` };
  } },
  { id: 'times3and4', name: '3 和 4 的乘法', make(rng) {
    const a = int(rng, 3, 4), n = int(rng, 2, 10), two = 2 * n;
    return { ...times(rng, a, n), hint: a === 3 ? `Double ${n}: 2 × ${n} = ${two}. Then one more ${n}: ${two} + ${n} = ${3 * n}.`
      : `Double ${n}: 2 × ${n} = ${two}. Then double again: ${two} + ${two} = ${4 * n}.` };
  } },
  { id: 'divide', name: '除法（除以 2、3、4、5、10）', make(rng) {
    const a = [2, 3, 4, 5, 10][int(rng, 0, 4)], n = int(rng, 2, 10);
    return { text: `${a * n} ÷ ${a} = ?`, answer: n, hint: `How many ${a}s make ${a * n}? ${n} × ${a} = ${a * n}, so ${a * n} ÷ ${a} = ${n}.` };
  } },
  { id: 'times6to9', name: '6 到 9 的乘法', make(rng) {
    const a = int(rng, 6, 9), n = int(rng, 3, 9), extra = a - 5;
    return { ...times(rng, a, n), hint: `Split the ${a} into 5 and ${extra}: 5 × ${n} = ${5 * n} and ${extra} × ${n} = ${extra * n}. Then ${5 * n} + ${extra * n} = ${a * n}.` };
  } },
  { id: 'times2d1d', name: '两位数乘一位数', make(rng) {
    const ones = int(rng, 2, 9), tens = int(rng, 1, 9) * 10, b = int(rng, 3, 9), a = tens + ones;
    return { text: `${a} × ${b} = ?`, answer: a * b, hint: `Tens: ${tens} × ${b} = ${tens * b}. Ones: ${ones} × ${b} = ${ones * b}. Then ${tens * b} + ${ones * b} = ${a * b}.` };
  } },
  { id: 'fractions', name: '二分之一、三分之一、四分之一', make(rng) {
    const [name, by] = [['half', 2], ['one third', 3], ['one quarter', 4]][int(rng, 0, 2)];
    const n = by === 2 ? int(rng, 11, 50) : int(rng, 3, 12), whole = by * n;
    return { text: `${name} of ${whole} = ?`, answer: n, hint: `Share ${whole} into ${by} equal groups: ${whole} ÷ ${by} = ${n}.` };
  } },
];

// ---------- Thinking questions ----------
// At least two steps each, easiest first. "steps" is shown one line at a time after a wrong answer.
const NAMES = ['Ben', 'Tom', 'Sam', 'Max', 'Emma', 'Jack', 'Grace', 'Ruby'];
const oneOf = (rng, list) => list[int(rng, 0, list.length - 1)];
const twoNames = rng => { const a = int(rng, 0, 7); return [NAMES[a], NAMES[(a + int(rng, 1, 7)) % 8]]; };

const threeNames = rng => { const a = int(rng, 0, 7), [b, c] = [[1, 3], [2, 5], [4, 1], [6, 3], [5, 7]][int(rng, 0, 4)]; return [NAMES[a], NAMES[(a + b) % 8], NAMES[(a + c) % 8]]; };
// Traps that are the answer by chance, or no number a child can type, are left out. The first reason for a number stays.
const thinkStory = (text, unit, answer, steps, traps) => ({ text, unit, answer, steps, traps: traps.filter(([n], i) => n !== answer && Number.isInteger(n) && n >= 0 && traps.findIndex(t => t[0] === n) === i) });

const THINK = [
  { id: 'gainLose', name: '两步加减', make(rng) {
    const [who] = twoNames(rng), thing = oneOf(rng, ['stickers', 'marbles', 'cards']);
    const a = int(rng, 12, 40), b = int(rng, 5, 20), c = int(rng, 3, 15);
    return { text: `${who} has ${a} ${thing}. ${who} gets ${b} more, then gives ${c} to a friend. How many ${thing} does ${who} have now?`,
      unit: thing, answer: a + b - c, steps: [`${who} gets more: ${a} + ${b} = ${a + b}.`, `Then some go to a friend: ${a + b} − ${c} = ${a + b - c}.`] };
  } },
  { id: 'moreThan', name: '比多少', make(rng) {
    const [who, other] = twoNames(rng), thing = oneOf(rng, ['shells', 'books', 'stamps']), a = int(rng, 8, 30), more = int(rng, 3, 12);
    return { text: `${who} has ${a} ${thing}. ${other} has ${more} more than ${who}. How many ${thing} do they have altogether?`,
      unit: thing, answer: a + a + more, steps: [`Find how many ${other} has: ${a} + ${more} = ${a + more}.`, `Add them together: ${a} + ${a + more} = ${a + a + more}.`] };
  } },
  { id: 'groupsPlus', name: '几组再加几个', make(rng) {
    const [box, thing] = oneOf(rng, [['boxes', 'pencils'], ['bags', 'apples'], ['trays', 'muffins']]), n = int(rng, 3, 6), each = oneOf(rng, [2, 3, 4, 5, 10]), extra = int(rng, 2, 9);
    return { text: `There are ${n} ${box} with ${each} ${thing} in each. There are ${extra} more ${thing} on the table. How many ${thing} are there altogether?`,
      unit: thing, answer: n * each + extra, steps: [`Find how many are in the ${box}: ${n} × ${each} = ${n * each}.`, `Add the ones on the table: ${n * each} + ${extra} = ${n * each + extra}.`] };
  } },
  { id: 'shareRest', name: '先减再平分', make(rng) {
    const [who] = twoNames(rng), thing = oneOf(rng, ['grapes', 'crackers', 'strawberries']), friends = int(rng, 3, 5), each = int(rng, 3, 8), eaten = int(rng, 2, 8), rest = friends * each;
    return { text: `${who} has ${rest + eaten} ${thing}. ${who} eats ${eaten}, then shares the rest equally between ${friends} friends. How many ${thing} does each friend get?`,
      unit: thing, answer: each, steps: [`Find how many are left: ${rest + eaten} − ${eaten} = ${rest}.`, `Share them between ${friends}: ${rest} ÷ ${friends} = ${each}.`] };
  } },
  { id: 'change', name: '买东西找钱', make(rng) {
    const [who] = twoNames(rng), n = int(rng, 2, 5), a = int(rng, 3, 9), b = int(rng, 2, 8), total = n * a + b, note = [10, 20, 50, 100].find(x => x > total);
    return { text: `A notebook costs $${a}. A pen costs $${b}. ${who} buys ${n} notebooks and 1 pen, and pays with a $${note} note. How much change does ${who} get?`,
      unit: '$', answer: note - total, steps: [`Find the cost of the notebooks: ${n} × ${a} = ${n * a}.`, `Add the pen: ${n * a} + ${b} = ${total}.`, `Take it away from $${note}: ${note} − ${total} = ${note - total}.`] };
  } },
  { id: 'time', name: '经过多少时间', make(rng) {
    const h = int(rng, 1, 8), m = int(rng, 7, 11) * 5, full = int(rng, 0, 1), end = int(rng, 1, 6) * 5, what = oneOf(rng, ['film', 'swimming lesson', 'soccer game']);
    const first = 60 - m, answer = first + full * 60 + end, e = h + 1 + full;
    return { text: `A ${what} starts at ${h}:${m} and ends at ${e}:${String(end).padStart(2, '0')}. How many minutes long is it?`, unit: 'minutes', answer, steps: [
      `From ${h}:${m} to ${h + 1}:00 is ${first} minutes.`,
      ...(full ? [`From ${h + 1}:00 to ${e}:00 is 60 minutes.`] : []),
      `From ${e}:00 to ${e}:${String(end).padStart(2, '0')} is ${end} minutes.`,
      `Add them: ${first} + ${full ? '60 + ' : ''}${end} = ${answer}.`] };
  } },
  { id: 'pattern', name: '找规律', make(rng) {
    const start = int(rng, 2, 20), step = int(rng, 3, 9), place = int(rng, 7, 8), at = n => start + step * (n - 1);
    return { text: `Look at the pattern: ${[1, 2, 3, 4].map(at).join(', ')}, … It keeps going the same way. What is the ${place}th number?`,
      unit: '', answer: at(place), steps: [`Find the rule: ${at(2)} − ${at(1)} = ${step}, so it goes up by ${step}.`,
        `Keep going: ${Array.from({ length: place - 4 }, (_, i) => `the ${i + 5}th is ${at(i + 5)}`).join(', ')}.`] };
  } },
  { id: 'enoughSeats', name: '够不够坐（有余数）', make(rng) {
    const cap = int(rng, 3, 8), full = int(rng, 3, 8), left = int(rng, 1, cap - 1), n = cap * full + left;
    return { text: `${n} children want to cross the lake. Each boat holds ${cap} children. How many boats do they need so that everyone gets a seat?`,
      unit: 'boats', answer: full + 1, steps: [`Fill as many boats as you can: ${full} × ${cap} = ${cap * full}.`, `See who is left: ${n} − ${cap * full} = ${left}.`, `They need one more boat: ${full} + 1 = ${full + 1}.`] };
  } },
  { id: 'backwards', name: '反过来求原来的数', make(rng) {
    const x = int(rng, 3, 12), by = int(rng, 2, 5), add = int(rng, 3, 15), end = x * by + add;
    return { text: `I think of a number. I multiply it by ${by}, then I add ${add}. I get ${end}. What is my number?`,
      unit: '', answer: x, steps: [`Go backwards. Take away the ${add}: ${end} − ${add} = ${end - add}.`, `Undo the multiplying: ${end - add} ÷ ${by} = ${x}.`] };
  } },
  { id: 'timesAsMany', name: '几倍和总数', make(rng) {
    const [who, other] = twoNames(rng), thing = oneOf(rng, ['cards', 'beads', 'stickers']), by = int(rng, 2, 4), part = int(rng, 3, 12), total = (by + 1) * part;
    return { text: `${who} has ${by} times as many ${thing} as ${other}. Together they have ${total} ${thing}. How many ${thing} does ${who} have?`,
      unit: thing, answer: by * part, steps: [`${other} has 1 part and ${who} has ${by} parts: 1 + ${by} = ${by + 1} equal parts.`, `Find one part: ${total} ÷ ${by + 1} = ${part}.`, `${who} has ${by} parts: ${by} × ${part} = ${by * part}.`] };
  } },
  { id: 'sumAndGap', name: '知道总数和相差', make(rng) {
    const [who, other] = twoNames(rng), thing = oneOf(rng, ['marbles', 'shells', 'stamps']), low = int(rng, 5, 25), gap = int(rng, 2, 12), total = low + low + gap;
    return { text: `${who} and ${other} have ${total} ${thing} altogether. ${who} has ${gap} more than ${other}. How many ${thing} does ${other} have?`,
      unit: thing, answer: low, steps: [`Take away the extra ${gap}, so they are equal: ${total} − ${gap} = ${2 * low}.`, `Share it between the two: ${2 * low} ÷ 2 = ${low}.`] };
  } },
  { id: 'legs', name: '推理：几只羊', make(rng) {
    const n = int(rng, 6, 15), sheep = int(rng, 2, n - 2), legs = 2 * n + 2 * sheep;
    return { text: `A farmer has some hens and some sheep. There are ${n} animals and ${legs} legs. How many sheep are there?`,
      unit: 'sheep', answer: sheep, steps: [`Pretend they are all hens: ${n} × 2 = ${2 * n} legs.`, `Count the extra legs: ${legs} − ${2 * n} = ${2 * sheep}.`, `Each sheep has 2 extra legs: ${2 * sheep} ÷ 2 = ${sheep}.`] };
  } },

  // ---------- Two steps, a number that is not needed, or working backwards ----------
  // traps: [[a wrong number, what the child did]], as in maths-3.js. They never say the answer.
  { id: 'busStop', name: '有用不到的数：上车下车', make(rng) {
    const [who] = twoNames(rng), wheels = oneOf(rng, [4, 6]), a = int(rng, 14, 38), off = int(rng, 3, 9), on = int(rng, 2, 12);
    return thinkStory(`A bus has ${wheels} wheels. There are ${a} people on it. At ${who}’s school, ${off} people get off and ${on} people get on. How many people are on the bus now?`, 'people', a - off + on,
      [`Wheels are not people, so leave the ${wheels} out.`, `Some people get off: ${a} − ${off} = ${a - off}.`, `Then some get on: ${a - off} + ${on} = ${a - off + on}.`],
      [[a - off, 'You let people off the bus. Now let the new people on.'], [a + on, 'Nobody got off in your sum. Read that part again.'], [a + off - on, 'You swapped on and off. Getting off means fewer people.'], [a - off + on + wheels, 'You counted the wheels too. Wheels do not need a seat!'], [a + off + on, 'You added everyone. Some people got off.'], [a - off - on, 'You took away both numbers. Getting on means more people.']]);
  } },
  { id: 'eggsUsed', name: '先算几组再减', make(rng) {
    const n = int(rng, 3, 6), each = int(rng, 3, 6), used = int(rng, 4, Math.min(9, n * each - 2));
    return thinkStory(`${n} hens lay ${each} eggs each. Dad uses ${used} of the eggs to bake a very big cake. How many eggs are left?`, 'eggs', n * each - used,
      [`Find how many eggs there are: ${n} × ${each} = ${n * each}.`, `Take away the ones in the cake: ${n * each} − ${used} = ${n * each - used}.`],
      [[n * each, 'That is all the eggs. Some of them went into the cake.'], [n * each + used, 'You added the eggs in the cake. Dad used them up.'], [n + each, 'You added the hens and the eggs. Every hen lays its own group of eggs.'], [Math.abs(n + each - used), 'You added the hens and the eggs. Every hen lays its own group, so use ×.']]);
  } },
  { id: 'readBook', name: '每天一样多，还剩多少', make(rng) {
    const [who] = twoNames(rng), days = int(rng, 3, 5), each = oneOf(rng, [5, 6, 8, 10, 12]), left = int(rng, 6, 30), all = days * each + left;
    return thinkStory(`${who}’s book has ${all} pages. ${who} reads ${each} pages every day for ${days} days. How many pages are left to read?`, 'pages', left,
      [`Find how many pages are done: ${days} × ${each} = ${days * each}.`, `Take them away: ${all} − ${days * each} = ${left}.`],
      [[days * each, `That is how many pages ${who} has read. The question asks what is left.`], [all - each, `You took away one day. ${who} reads for ${days} days.`], [all - each - days, `You took away ${each} and ${days}. Every day has ${each} pages, so multiply first.`], [all + days * each, 'You added the pages that are done. The book does not get longer!']]);
  } },
  { id: 'chain', name: '三个人一个比一个', make(rng) {
    const [a, b, c] = threeNames(rng), thing = oneOf(rng, ['cards', 'shells', 'stickers']), n = int(rng, 12, 30), more = int(rng, 4, 12);
    let less;
    do less = int(rng, 3, 10); while (less === more);
    return thinkStory(`${a} has ${n} ${thing}. ${b} has ${more} more than ${a}. ${c} has ${less} fewer than ${b}. How many ${thing} does ${c} have?`, thing, n + more - less,
      [`Start with ${b}: ${n} + ${more} = ${n + more}.`, `${c} has fewer than ${b}: ${n + more} − ${less} = ${n + more - less}.`],
      [[n + more, `That is how many ${b} has. One more step to get to ${c}.`], [n - less, `${c} has fewer than ${b}, not fewer than ${a}. Find ${b} first.`], [n + more + less, '“Fewer” means take away.'], [n - more + less, 'You swapped “more” and “fewer”.'], [n - more - less, `${b} has more than ${a}, so add that part.`]]);
  } },
  { id: 'threeDays', name: '知道总数和两部分', make(rng) {
    const [who] = twoNames(rng), a = int(rng, 6, 20), b = int(rng, 6, 20), c = int(rng, 7, 25), all = a + b + c;
    return thinkStory(`${who} swims ${all} laps in three days. ${who} swims ${a} laps on Monday and ${b} on Tuesday. How many laps does ${who} swim on Wednesday?`, 'laps', c,
      [`Add the days you know: ${a} + ${b} = ${a + b}.`, `Take them away from all the laps: ${all} − ${a + b} = ${c}.`],
      [[a + b, 'That is Monday and Tuesday. The question asks about Wednesday.'], [all - a, 'You took away Monday only. Take away Tuesday as well.'], [all - b, 'You took away Tuesday only. Take away Monday as well.'], [all + a + b, `You added everything. ${all} is already all three days.`]]);
  } },
  { id: 'lineBetween', name: '两个人中间有几个', make(rng) {
    const [a, b] = twoNames(rng), i = int(rng, 3, 9), gap = int(rng, 3, 9), j = i + gap + 1, what = oneOf(rng, ['ice cream', 'face paint', 'the slide']);
    return thinkStory(`Children stand in a line for ${what}. ${a} is number ${i} in the line. ${b} is number ${j}. How many children stand between ${a} and ${b}?`, 'children', gap,
      [`From ${i} to ${j} is ${j} − ${i} = ${gap + 1} places.`, `The last place is ${b}, and ${b} is not in between: ${gap + 1} − 1 = ${gap}.`],
      [[gap + 1, `You counted ${b} too. Only count the children in the middle.`], [gap + 2, `You counted ${a} and ${b} too. Only count the children in the middle.`], [i + j, 'You added the two places. Find how far apart they are.'], [j - 1, `That is everyone in front of ${b}. Start counting after ${a}.`]]);
  } },
  { id: 'emptyChairs', name: '几排座位，空了几个', make(rng) {
    const rows = int(rng, 4, 8), each = oneOf(rng, [4, 5, 6, 10]), empty = int(rng, 3, 14), sat = rows * each - empty, what = oneOf(rng, ['puppet show', 'magic show', 'school play']);
    return thinkStory(`There are ${rows} rows of ${each} chairs at the ${what}. ${sat} people sit down. How many chairs are empty?`, 'chairs', empty,
      [`Find how many chairs there are: ${rows} × ${each} = ${rows * each}.`, `Take away the chairs with people: ${rows * each} − ${sat} = ${empty}.`],
      [[rows * each, 'That is all the chairs. Some of them have people on them.'], [rows * each + sat, 'You added the people. People fill up the chairs.'], [Math.abs(sat - rows - each), `You added ${rows} and ${each}. There are ${rows} rows, and every row has ${each} chairs.`]]);
  } },
  { id: 'halfThen', name: '先一半再减', make(rng) {
    const [a, b] = twoNames(rng), half = int(rng, 8, 20), give = int(rng, 2, 6);
    return thinkStory(`${a} has ${2 * half} grapes. ${a} eats half of them. Then ${a} gives ${give} grapes to ${b}. How many grapes does ${a} have now?`, 'grapes', half - give,
      [`Half of ${2 * half} are left: ${2 * half} ÷ 2 = ${half}.`, `Then some go to ${b}: ${half} − ${give} = ${half - give}.`],
      [[half, `That is after eating. Now ${b} gets some too.`], [2 * half - give, 'You forgot the half that was eaten.'], [half + give, `You added the grapes for ${b}. ${a} gives them away.`], [2 * half - 2 - give, 'You took away 2. Half means two equal parts.']]);
  } },
  { id: 'comparePay', name: '谁付得多，多多少', make(rng) {
    const [a, b] = twoNames(rng);
    let n, p, m, q;
    do { n = int(rng, 2, 5); p = int(rng, 2, 5); m = int(rng, 2, 5); q = int(rng, 6, 9); } while (m * q - n * p < 3 || n === m);
    return thinkStory(`${a} buys ${n} pies for $${p} each. ${b} buys ${m} pizzas for $${q} each. How much more does ${b} pay than ${a}?`, '$', m * q - n * p,
      [`${a} pays ${n} × ${p} = ${n * p} dollars.`, `${b} pays ${m} × ${q} = ${m * q} dollars.`, `Find the difference: ${m * q} − ${n * p} = ${m * q - n * p}.`],
      [[m * q, `That is all ${b} pays. The question asks how much more.`], [n * p, `That is all ${a} pays. Find what ${b} pays too.`], [m * q + n * p, 'You added. “How much more” asks for the difference.'], [q - p, `You compared one pizza with one pie. ${b} buys ${m} and ${a} buys ${n}.`]]);
  } },
  { id: 'lineBoth', name: '从前数和从后数', make(rng) {
    const [who] = twoNames(rng), front = int(rng, 3, 9), back = int(rng, 3, 9);
    return thinkStory(`${who} stands in a line. There are ${front} children in front of ${who} and ${back} children behind ${who}. How many children are in the line altogether?`, 'children', front + back + 1,
      [`Add the children in front and behind: ${front} + ${back} = ${front + back}.`, `Do not forget ${who}: ${front + back} + 1 = ${front + back + 1}.`],
      [[front + back, `Somebody is missing. ${who} is in the line too!`], [front + back - 1, `You took one away. ${who} is not in front or behind, so nobody was counted twice.`], [Math.abs(front - back), 'You took away. The question asks for everyone in the line.']]);
  } },
  { id: 'beforeGift', name: '倒推：开始有几个', make(rng) {
    const [a, b] = twoNames(rng), thing = oneOf(rng, ['marbles', 'stickers', 'badges']), start = int(rng, 15, 40), gave = int(rng, 4, 12);
    let got;
    do got = int(rng, 5, 18); while (got === gave);
    const now = start - gave + got;
    return thinkStory(`${a} gives ${gave} ${thing} to ${b}. Then Nan gives ${a} ${got} more. Now ${a} has ${now} ${thing}. How many ${thing} did ${a} have at the start?`, thing, start,
      [`Go backwards. Before Nan came: ${now} − ${got} = ${now - got}.`, `Before the gift to ${b}: ${now - got} + ${gave} = ${start}.`],
      [[now - got, `You went back to before Nan came. Go back one more step, to before the gift to ${b}.`], [now - gave + got, 'You went forwards. Going backwards, everything turns around: − becomes +.'], [now + got, 'Before Nan came there were fewer, not more.'], [now + gave, 'You put back the gift. Now take away what Nan gave.'], [now + gave + got, `You added both numbers. Nan’s ${thing} were not there at the start.`]]);
  } },
  { id: 'moneyBefore', name: '倒推：开始有多少钱', make(rng) {
    const [who] = twoNames(rng), n = int(rng, 2, 5), cost = int(rng, 3, 9), left = int(rng, 2, 9), what = oneOf(rng, ['movie tickets', 'toy frogs', 'plants']);
    return thinkStory(`${who} buys ${n} ${what} for $${cost} each. After that, ${who} has $${left} left. How much money did ${who} have at the start?`, '$', n * cost + left,
      [`Find what ${who} paid: ${n} × ${cost} = ${n * cost} dollars.`, `Put back the money that is left: ${n * cost} + ${left} = ${n * cost + left}.`],
      [[n * cost, `That is what ${who} paid. There was some money left as well.`], [n * cost - left, `You took away the $${left}. At the start ${who} still had that money, so add it.`], [cost + left, `You paid for only one. ${who} buys ${n}.`], [n + cost + left, `You added all the numbers. ${n} at $${cost} each means ${n} × ${cost}.`]]);
  } },
  { id: 'giveSame', name: '给几个才一样多', make(rng) {
    const [a, b] = twoNames(rng), thing = oneOf(rng, ['cards', 'blocks', 'shells']), give = int(rng, 2, 8), low = int(rng, 5, 20), high = low + 2 * give;
    return thinkStory(`${a} has ${high} ${thing} and ${b} has ${low}. ${a} gives ${b} some, and now they both have the same number. How many ${thing} does ${a} give away?`, thing, give,
      [`Find how many more ${a} has: ${high} − ${low} = ${2 * give}.`, `Share the extra ones between the two: ${2 * give} ÷ 2 = ${give}.`],
      [[2 * give, `If ${a} gives away all the extra ones, ${b} has more. Try it!`], [low + give, 'That is how many each of them has in the end. The question asks how many are given.'], [high + low, 'You added. First find how many more there are on one side.']]);
  } },
  { id: 'saveUp', name: '要存几个星期', make(rng) {
    const [who] = twoNames(rng), each = int(rng, 2, 6), weeks = int(rng, 3, 8), has = int(rng, 4, 15), cost = has + each * weeks, toy = oneOf(rng, ['kite', 'robot', 'drum']);
    return thinkStory(`A ${toy} costs $${cost}. ${who} has $${has} and saves $${each} every week. After how many weeks can ${who} buy the ${toy}?`, 'weeks', weeks,
      [`Find how much is still missing: ${cost} − ${has} = ${cost - has} dollars.`, `Each week adds ${each}: ${cost - has} ÷ ${each} = ${weeks}.`],
      [[cost - has, `That is how many dollars are missing. How many weeks of $${each} is that?`], [weeks + 1, `That is one week too many. Write down how much ${who} has after each week.`], [Math.floor(cost / each), `${who} does not start from nothing. Take away the $${has} first.`], [weeks - 1, 'Nearly! That is still one week too early.'], [cost - has - each, `You took away $${each} once. Count how many times $${each} fits.`]]);
  } },
  { id: 'repack', name: '换一种装法', make(rng) {
    const [n, each, other] = oneOf(rng, [[4, 6, 3], [6, 4, 3], [3, 8, 4], [6, 5, 3], [5, 6, 10], [4, 10, 5], [8, 3, 4], [4, 9, 6], [9, 4, 6], [6, 6, 4], [8, 5, 10], [5, 4, 2], [3, 10, 6], [6, 8, 4]]), thing = oneOf(rng, ['muffins', 'eggs', 'tennis balls']);
    return thinkStory(`There are ${n} big boxes with ${each} ${thing} in each. ${oneOf(rng, NAMES)} puts them all into small bags, ${other} in each bag. How many bags are there?`, 'bags', n * each / other,
      [`Find how many ${thing} there are: ${n} × ${each} = ${n * each}.`, `Put them into bags of ${other}: ${n * each} ÷ ${other} = ${n * each / other}.`],
      [[n * each, `That is how many ${thing} there are. The question asks for the bags.`], [n * each * other, `You multiplied again. Bags of ${other} means share into groups of ${other}.`], [n * each - other, `You filled only one bag. Fill bags until all the ${thing} are gone.`], [n, 'That is the number of boxes. The bags hold a different number.'], [n * other, `You put ${other} for every box. Each box has ${each} inside.`]]);
  } },
  { id: 'packsSpare', name: '要买几包，多几个', make(rng) {
    const [who] = twoNames(rng), size = oneOf(rng, [4, 5, 6, 8, 10]), packs = int(rng, 3, 6), spare = int(rng, 1, size - 1), need = size * packs - spare;
    return thinkStory(`${who} needs ${need} balloons for a party. Balloons only come in packs of ${size}. ${who} buys just enough packs. How many balloons will be spare?`, 'balloons', spare,
      [`Count in ${size}s until there are enough: ${packs} × ${size} = ${packs * size}.`, `Take away the ones for the party: ${packs * size} − ${need} = ${spare}.`],
      [[packs, 'That is how many packs to buy. How many balloons are not used?'], [size - spare, `That is how many more ${who} needs after the last full pack. ${who} opens one more pack. What is left in it?`], [packs * size, 'That is all the balloons in the packs. Most of them are used at the party.'], [need - size, `After one pack, ${who} still needs ${need - size}. Keep adding packs.`]]);
  } },
  { id: 'recipe', name: '按份数放大，有用不到的数', make(rng) {
    const [who] = twoNames(rng), eggs = int(rng, 2, 4), made = oneOf(rng, [6, 10]), times = int(rng, 2, 5), minutes = oneOf(rng, [15, 20, 25]);
    return thinkStory(`${eggs} eggs make ${made} pancakes. Cooking them takes ${minutes} minutes. ${who} wants to make ${made * times} pancakes. How many eggs does ${who} need?`, 'eggs', eggs * times,
      [`The minutes do not matter here. Find how many lots of ${made} there are: ${made * times} ÷ ${made} = ${times}.`, `Each lot needs ${eggs} eggs: ${times} × ${eggs} = ${eggs * times}.`],
      [[times, `That is how many lots of ${made}. Each lot needs ${eggs} eggs.`], [eggs, `That makes only ${made} pancakes. ${who} is hungrier than that!`], [made * times - made + eggs, `You added the extra pancakes to the eggs. Think in lots of ${made} pancakes.`], [made * times * eggs, `One egg does not go into every pancake. ${eggs} eggs make ${made} pancakes.`], [eggs * made, `You multiplied the first two numbers. Find how many lots of ${made} there are.`]]);
  } },
  { id: 'halfBack', name: '倒推：一半再减', make(rng) {
    const [a, b] = twoNames(rng), give = int(rng, 2, 8), left = int(rng, 3, 12);
    return thinkStory(`${a} eats half of the crackers in a box. Then ${a} gives ${give} to ${b}. Now there are ${left} crackers left. How many crackers were in the box at the start?`, 'crackers', 2 * (left + give),
      [`Go backwards. Before the gift to ${b}: ${left} + ${give} = ${left + give}.`, `That is the half that was not eaten. Both halves: 2 × ${left + give} = ${2 * (left + give)}.`],
      [[left + give, `That is what was left after eating. ${a} ate just as many. Go back one more step.`], [2 * left, `You forgot the crackers for ${b}.`], [2 * left + give, `You doubled first. The gift to ${b} came last, so undo it first.`], [Math.abs(left - give) * 2, `The crackers for ${b} have to go back in, so add them.`]]);
  } },
  { id: 'restOfThree', name: '三个人，一个是另一个的两倍', make(rng) {
    const [a, b, c] = threeNames(rng), n = int(rng, 4, 12), rest = int(rng, 5, 20), all = 3 * n + rest;
    return thinkStory(`${a}, ${b} and ${c} pick ${all} lemons altogether. ${a} picks ${n}. ${b} picks double that. How many lemons does ${c} pick?`, 'lemons', rest,
      [`${b} picks 2 × ${n} = ${2 * n}.`, `${a} and ${b} together: ${n} + ${2 * n} = ${3 * n}.`, `The rest are from ${c}: ${all} − ${3 * n} = ${rest}.`],
      [[2 * n, `That is how many ${b} picks. The question asks about ${c}.`], [3 * n, `That is ${a} and ${b} together. The question asks about ${c}.`], [all - 2 * n, `You forgot the lemons that ${a} picks.`], [all - n, `You forgot the lemons that ${b} picks.`], [all - 2 * n - 2, `Double means 2 × ${n}, not ${n} + 2.`]]);
  } },
  { id: 'snail', name: '往上爬又滑下来', make(rng) {
    const up = int(rng, 4, 9), down = int(rng, 1, up - 2), days = int(rng, 3, 6);
    return thinkStory(`A snail climbs a wall. Every day it goes up ${up} cm. Every night it falls asleep and slides down ${down} cm. How many centimetres up is it after ${days} days and ${days} nights?`, 'cm', days * (up - down),
      [`Find how far it gets in one day and one night: ${up} − ${down} = ${up - down}.`, `It does that ${days} times: ${days} × ${up - down} = ${days * (up - down)}.`],
      [[days * up, 'You forgot that the snail slides down at night.'], [up - down, `That is only one day and one night. The snail keeps going for ${days}.`], [days * up - down, `The snail slides down every night, not just once.`], [days * (up + down), 'You added the slide. Sliding down makes it lower.'], [days * down, 'That is only the sliding. The snail also climbs.']]);
  } },
  { id: 'cuts', name: '锯几次', make(rng) {
    const pieces = int(rng, 4, 9), each = int(rng, 2, 5), who = oneOf(rng, ['Pop', 'Aunty Jo', 'Mum']);
    return thinkStory(`${who} saws a long plank into ${pieces} pieces. Every cut takes ${each} minutes. How many minutes does all the sawing take?`, 'minutes', (pieces - 1) * each,
      [`Draw the plank. The last cut makes two pieces, so there are ${pieces} − 1 = ${pieces - 1} cuts.`, `Every cut takes ${each} minutes: ${pieces - 1} × ${each} = ${(pieces - 1) * each}.`],
      [[pieces * each, 'You counted one cut for every piece. How many cuts make 2 pieces? Draw it.'], [pieces - 1, `That is how many cuts there are. Every cut takes ${each} minutes.`], [pieces + each, 'You added the pieces and the minutes. First find how many cuts there are.'], [(pieces + 1) * each, 'That is too many cuts. The two ends of the plank are already cut.']]);
  } },
  { id: 'busesCome', name: '每隔几分钟一班', make(rng) {
    const every = oneOf(rng, [10, 15, 20, 30]), hours = every === 10 ? 1 : int(rng, 1, 2), h = int(rng, 7, 10), n = 60 * hours / every, [bus, buses] = oneOf(rng, [['bus', 'buses'], ['ferry', 'ferries'], ['tram', 'trams']]);
    return thinkStory(`A ${bus} comes every ${every} minutes. The first ${bus} comes at ${h}:00 and the last one at ${h + hours}:00. How many ${buses} come altogether?`, buses, n + 1,
      [`From ${h}:00 to ${h + hours}:00 is ${60 * hours} minutes: ${60 * hours} ÷ ${every} = ${n} waits.`, `There is one at the start and one after every wait: ${n} + 1 = ${n + 1}.`],
      [[n, `You counted the waits. Do not forget the ${bus} at ${h}:00.`], [60 * hours, `That is how many minutes there are. Count the ${buses}.`], [every, `That is how many minutes you wait for the next one. Count the ${buses}.`], [n + 2, `That is one too many. Write down the time of every ${bus} and count.`]]);
  } },
  { id: 'growTotal', name: '每天多几个，一共多少', make(rng) {
    const [who] = twoNames(rng), first = int(rng, 2, 8), more = int(rng, 2, 5), days = int(rng, 3, 4), list = Array.from({ length: days }, (_, i) => first + more * i), all = list.reduce((a, b) => a + b);
    return thinkStory(`On day 1, ${who} does ${first} star jumps. Every day ${who} does ${more} more than the day before. How many star jumps does ${who} do in the first ${days} days altogether?`, 'star jumps', all,
      [`Write down every day: ${list.join(', ')}.`, `Add all the days: ${list.join(' + ')} = ${all}.`],
      [[list.at(-1), `That is only day ${days}. Add all the days.`], [first * days, `You used ${first} for every day. The number grows by ${more} each day.`], [2 * first + more, `Did you add only two days? Write down all ${days} days, then add them.`], [first + more * days, `You went one day too far, and you did not add the days together.`], [all - first, 'You left out day 1.'], [all - list.at(-1), `You left out day ${days}.`], [first + more, 'That is only day 2. Write down every day.']]);
  } },
  { id: 'ageLater', name: '年龄：先倒推再往后', make(rng) {
    const [a, b] = twoNames(rng), now = int(rng, 6, 9), older = int(rng, 2, 6), later = int(rng, 3, 10);
    let pets;
    do pets = int(rng, 2, 5); while (pets === older || pets === later);
    return thinkStory(`${a} is ${now} years old and has ${pets} pet mice. ${b} is ${older} years older than ${a}. How old will ${b} be in ${later} years?`, 'years', now + older + later,
      [`Mice do not change how old you are. Find how old ${b} is now: ${now} + ${older} = ${now + older}.`, `Go ${later} years on: ${now + older} + ${later} = ${now + older + later}.`],
      [[now + older, `That is how old ${b} is now. Go ${later} years on.`], [now + later, `That is how old ${a} will be. The question asks about ${b}.`], [now + older + later + pets, 'You counted the mice too. They are cute, but they do not make anyone older.'], [now - older + later, `${b} is older than ${a}, so add.`]]);
  } },
  { id: 'fencePieces', name: '围一圈要几块', make(rng) {
    const [side, piece] = oneOf(rng, [[6, 2], [6, 3], [8, 2], [8, 4], [9, 3], [10, 5], [12, 3], [12, 6], [10, 2], [12, 4], [14, 2], [15, 3], [15, 5], [16, 4], [20, 5]]), [pen, animals] = oneOf(rng, [['chook pen', 'chooks'], ['goat yard', 'goats'], ['duck pen', 'ducks'], ['sheep yard', 'sheep']]);
    return thinkStory(`A ${pen} is a square. Each side is ${side} metres long. A fence goes all the way around it. The fence comes in pieces that are ${piece} metres long. How many pieces go around it?`, 'pieces', 4 * side / piece,
      [`A square has 4 sides. All the way around is 4 × ${side} = ${4 * side} metres.`, `Each piece is ${piece} metres: ${4 * side} ÷ ${piece} = ${4 * side / piece}.`],
      [[4 * side, `That is how many metres it is all the way around. Each piece is ${piece} metres long.`], [side / piece, `That is only one side. The ${animals} would walk out! Go all the way around.`], [2 * side / piece, 'That is only two sides. A square has 4.'], [side * side, 'That is how much ground is inside. A fence goes around the outside.']]);
  } },
  { id: 'basket', name: '去掉篮子再平分', make(rng) {
    const n = int(rng, 2, 5), each = int(rng, 2, 9), empty = oneOf(rng, [1, 2, 3, 4]), all = n * each + empty, what = oneOf(rng, ['pumpkins', 'melons', 'cabbages']);
    return thinkStory(`A box with ${n} ${what} in it weighs ${all} kg. The empty box weighs ${empty} kg. All the ${what} weigh the same. How many kilograms does one of them weigh?`, 'kg', each,
      [`Take away the box: ${all} − ${empty} = ${n * each}.`, `Share that between the ${n} ${what}: ${n * each} ÷ ${n} = ${each}.`],
      [[n * each, `That is all ${n} ${what} together. The question asks about one.`], [all - n, `You took away ${n}. That is how many ${what} there are, not what they weigh.`], [all - empty - n, `Share the weight between the ${n} ${what}. Do not take ${n} away.`], [(all + empty) / n, 'You added the box. It is already part of the weight.']]);
  } },
];

if (typeof module !== 'undefined') module.exports = { SKILLS, THINK };
