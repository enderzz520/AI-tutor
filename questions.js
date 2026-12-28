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
];

if (typeof module !== 'undefined') module.exports = { SKILLS, THINK };
