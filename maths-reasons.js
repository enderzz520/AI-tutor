// Once a week in Today: one maths question about why, not how many. The first sentence is true. Which of four sentences is the reason?
// The wrong ones are of three sorts: true, but no reason; only says it again; not true. Every one of them says so in its why. All numbers are new each time.
// Only about a point the child has begun, and first about those that were right the last time. It is for thinking: it changes no record of the point (extra, see record in core.js).
// state.reason: { date, ids }: when the last one was answered, and which kinds came lately. Older records do not have it.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js') });
const MATHS_REASONS = (() => {
  const { int, oneOf, shuffle, many, NAMES } = PICTURES.TOOLS, WEEK = 7, FACT = 'That is true, but it is not the reason. ', AGAIN = 'That only says the same thing again. ', FALSE = 'That is not true. ';
  const tens = n => Math.floor(n / 10);
  // [id, topic, rng → { says: the true sentence, why: the reason, wrong: three [sentence, why], steps }]
  const KINDS = [
    ['compare', 'mt_U0waNfD8PB', rng => {
      const a = int(rng, 3, 9), b = int(rng, 1, a - 2), o = int(rng, 2, 4), p = int(rng, 6, 9), big = a * 10 + o, small = b * 10 + p;
      return { says: `${big} is more than ${small}.`, why: `${a} tens are more than ${many(b, 'ten')}.`,
        wrong: [[`${big} ends in ${o}, and ${small} ends in ${p}.`, `${FACT}By the ones alone, ${small} would be more.`], [`${big} is the bigger number of the two.`, `${AGAIN}Say how you can see it.`], [`${o} ones are more than ${p} ones.`, `${FALSE}${p} is more than ${o}.`]],
        steps: ['Look at the tens first. They are worth more than the ones.', `${a} tens are more than ${many(b, 'ten')}, so ${big} is more.`] };
    }],
    ['hundreds', 'mt_AQcVRBddko', rng => {
      const a = int(rng, 3, 9), b = a - 1, t = int(rng, 1, 4), u = int(rng, 6, 9), big = a * 100 + t * 10 + int(rng, 1, 9), small = b * 100 + u * 10 + int(rng, 1, 9);
      return { says: `${big} is more than ${small}.`, why: `${a} hundreds are more than ${many(b, 'hundred')}.`,
        wrong: [[`${big} has ${many(t, 'ten')}, and ${small} has ${u}.`, `${FACT}By the tens alone, ${small} would be more.`], [`${small} is the smaller number of the two.`, `${AGAIN}Say how you can see it.`], [`${big} has more digits than ${small}.`, `${FALSE}Both have 3 digits.`]],
        steps: ['Look at the hundreds first. They are worth the most.', `${a} hundreds are more than ${b} hundreds. The other digits cannot change that.`] };
    }],
    ['digits', 'mt_THl9GLxwoL', rng => {
      const t = int(rng, 2, 5), o = int(rng, t + 2, 9), n = t * 10 + o;
      return { says: `In ${n}, the ${t} is worth more than the ${o}.`, why: `It stands for ${t * 10}, not for ${t}.`,
        wrong: [[`The number ${t} is less than the number ${o}.`, `${FACT}It is about how much the digits are worth in ${n}.`], [`The ${t} is worth the most in this number.`, `${AGAIN}How much is it worth?`], [`The ${o} stands for ${o} tens, and that is ${o * 10}.`, `${FALSE}The ${o} is in the ones place.`]],
        steps: ['The place of a digit says how much it is worth.', `The ${t} is in the tens place: ${t * 10}. The ${o} is in the ones place: ${o}.`] };
    }],
    ['nearest', 'mt_own_nearest', rng => {
      const t = int(rng, 2, 8), o = int(rng, 6, 9), n = t * 10 + o, up = t * 10 + 10;
      return { says: `${n} is closer to ${up} than to ${t * 10}.`, why: `It is ${10 - o} from ${n} to ${up}, and ${o} from ${n} to ${t * 10}.`,
        wrong: [[`${n} is between the numbers ${t * 10} and ${up}.`, `${FACT}So are the numbers that are closer to ${t * 10}.`], [`${up} is the ten that is the closest to ${n}.`, `${AGAIN}How far away is it?`], [`Every number is closer to the ten that comes after it.`, `${FALSE}${t * 10 + 2} is closer to ${t * 10}.`]],
        steps: ['“Closer” is about how far it is. Find both ways on a number line.', `${10 - o} is less than ${o}, so ${up} is closer.`] };
    }],
    ['equals', 'mt_oIzycTBeE4', rng => {
      const sum = int(rng, 11, 18), a = int(rng, 7, 9), c = a - int(rng, 1, 2), b = sum - a, d = sum - c;
      return { says: `${a} + ${b} = ${c} + ${d} is true.`, why: `Both sides of the equals sign make ${sum}.`,
        wrong: [['There is a plus sign on both sides.', `${FACT}1 + 1 = 5 + 5 has two plus signs too, and it is not true.`], ['It is right to put an equals sign there.', `${AGAIN}When may you put one there?`], [`${a} + ${b} makes ${c}.`, `${FALSE}${a} + ${b} makes ${sum}. The answer does not always come next.`]],
        steps: ['The equals sign says: both sides are worth the same.', `${a} + ${b} = ${sum} and ${c} + ${d} = ${sum}.`] };
    }],
    ['undo', 'mt_ehGS_uVSJv', rng => {
      const a = int(rng, 12, 48), b = int(rng, 3, 9), c = a + b;
      return { says: `${a} + ${b} = ${c}, so ${c} − ${b} = ${a}.`, why: `Taking ${b} away again undoes adding ${b}.`,
        wrong: [[`${c} is more than ${a} and more than ${b}.`, `${FACT}${c + 1} is more than both as well.`], [`${c} take away ${b} makes ${a}.`, `${AGAIN}Why can you know it from the first sum?`], ['Adding and taking away always make the same number.', `${FALSE}${a} + ${b} is ${c}, but ${a} − ${b} is ${a - b}.`]],
        steps: [`Start with ${a} and add ${b}. Now there are ${c}.`, `Take the same ${b} away, and you are back at ${a}.`] };
    }],
    ['turned', 'mt_GRWwTDZ3wD', rng => {
      const a = int(rng, 3, 5), b = int(rng, a + 1, 9);
      return { says: `${a} × ${b} is the same as ${b} × ${a}.`, why: `${a} rows of ${b} can be turned into ${b} rows of ${a}.`,
        wrong: [[`${a} + ${b} is the same as ${b} + ${a}.`, `${FACT}That is about adding, not about rows.`], ['The two sums have the same answer.', `${AGAIN}Why do they have the same answer?`], ['You can swap the two numbers in every kind of sum.', `${FALSE}${b} − ${a} is not the same as ${a} − ${b}.`]],
        steps: [`Think of counters in ${a} rows with ${b} in each row.`, 'When you turn them, no counter comes or goes. There are still as many.'] };
    }],
    ['shares', 'mt_iNdrM2-oJf', rng => {
      const k = oneOf(rng, [2, 5]), n = k === 2 ? 2 * int(rng, 5, 12) + 1 : 5 * int(rng, 3, 8) + int(rng, 1, 4), left = n % k, who = k === 2 ? 'Two' : 'Five';
      return { says: `${who} friends cannot share ${n} marbles equally.`, why: `After sharing, ${left === 1 ? '1 marble is' : `${left} marbles are`} left over.`,
        wrong: [[`${n} is more than ${k}.`, `${FACT}${k * 4} is more than ${k} too, and ${k} friends can share ${k * 4}.`], ['They do not all get the same number.', `${AGAIN}What goes wrong when they try?`], [`There are not enough marbles for ${k} friends.`, `${FALSE}Each friend can have ${Math.floor(n / k)}.`]],
        steps: [`Give each friend ${Math.floor(n / k)}. That is ${k} × ${Math.floor(n / k)} = ${n - left}.`, `${n} − ${n - left} = ${left}. ${left === 1 ? 'It is' : 'They are'} not enough for one more each.`] };
    }],
    ['parts', 'mt_g3W0mdADVu', rng => {
      const thing = oneOf(rng, ['pizza', 'cake', 'pie']);
      return { says: `One quarter of a ${thing} is less than one half of the same ${thing}.`, why: `Cut the ${thing} into more equal parts, and each part is smaller.`,
        wrong: [[`You can eat both a half and a quarter of the ${thing}.`, `${FACT}It does not say which one is less.`], ['One half is more than one quarter.', `${AGAIN}What happens when you cut?`], ['A quarter has 4 in it and a half has 2, and 4 is less than 2.', `${FALSE}4 is more than 2. It says how many parts there are.`]],
        steps: ['A half: 2 equal parts. A quarter: 4 equal parts.', `The same ${thing} has to be enough for more parts, so each one is smaller.`] };
    }],
    ['hand', 'mt_0XxyaQLRhn', rng => {
      const h = int(rng, 1, 11), next = h + 1;
      return { says: `At half past ${h} the short hand is between ${h} and ${next}.`, why: `Half of the hour is gone, so it is half way to the ${next}.`,
        wrong: [['The long hand points to the 6 at that time.', `${FACT}It does not say what the short hand does.`], [`The short hand has gone past the ${h} but is not at the ${next}.`, `${AGAIN}Why is it there?`], ['The short hand shows the minutes.', `${FALSE}The long hand shows the minutes.`]],
        steps: [`At ${h} o’clock the short hand is on the ${h}. At ${next} o’clock it is on the ${next}.`, 'It moves slowly all the time. After half an hour it is half way.'] };
    }],
    ['spin', 'mt_iFFKZd-Vgv', rng => {
      const [a, b] = shuffle(rng, ['red', 'blue', 'green', 'yellow']), n = int(rng, 6, 9), k = int(rng, 1, 3), who = oneOf(rng, NAMES);
      return { says: `A bag has ${n} ${a} and ${k} ${b} marbles. ${who} takes one without looking. It is more likely to be ${a}.`, why: `There are more ${a} ones in the bag.`,
        wrong: [[`There are ${n + k} marbles in the bag.`, `${FACT}It does not say how many there are of each colour.`], [`It will probably not be ${b}.`, `${AGAIN}How do you know?`], [`It is not possible to take a ${b} marble.`, `${FALSE}There ${k === 1 ? 'is' : 'are'} ${k} of them in the bag. It can happen.`]],
        steps: [`Compare how many there are: ${n} ${a} and ${k} ${b}.`, `Every marble can be the one, and there are more ${a} ones.`] };
    }],
    ['coins', 'mt_AF2BeFQwfX', rng => {
      const n = int(rng, 2, 4), [big, value] = n === 4 ? ['One $1 coin', 100] : ['One $2 coin', 200], has = n * 20;
      return { says: `${big} is worth more than ${n} coins of 20c.`, why: `${n} × 20c is only ${has}c.`,
        wrong: [[`${n} coins are more coins than 1 coin.`, `${FACT}But then the 20c coins would win. It is about what they are worth.`], ['You can buy more with it.', `${AGAIN}How much is each one worth?`], [`${value === 100 ? 1 : 2} is more than 20.`, `${FALSE}Change both into cents, then compare.`]],
        steps: [`Change everything into cents: ${n} × 20c = ${has}c.`, `${value}c is more than ${has}c.`] };
    }],
  ].map(([id, topic, make]) => ({ id, topic, make }));

  function make(id, rng) {
    const { topic, make } = KINDS.find(k => k.id === id), { says, why, wrong, steps } = make(rng), list = shuffle(rng, [{ text: why }, ...wrong.map(([text, why]) => ({ text, why }))]);
    return { topic, text: `${says} Which sentence says why?`, picture: '', explain: '', choices: list, answer: list.findIndex(c => !c.why), steps: [...steps, `Read the first sentence, then say “because”: ${why}`] };
  }
  const isDay = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d));
  // A question for today, or null: there was one in the last 7 days, or nothing fits yet
  function item(state, today, rng) {
    const old = state.reason;
    if (old && (Date.parse(today) - Date.parse(old.date)) / 864e5 < WEEK) return null;
    const ids = old?.ids ?? [], begun = KINDS.filter(k => state.topics[k.topic]), fresh = begun.filter(k => !ids.includes(k.id)), right = fresh.filter(k => state.topics[k.topic].stage > 0);
    if (!begun.length) return null;
    // A new kind the child got right the last time, or else a new one the child has begun, or else the one from longest ago
    const { id, topic } = right.length ? oneOf(rng, right) : fresh.length ? oneOf(rng, fresh) : begun.sort((a, b) => ids.lastIndexOf(a.id) - ids.lastIndexOf(b.id))[0];
    return { kind: 'made', id: topic, level: state.topics[topic].level, extra: true, reason: id, ...make(id, rng) };
  }
  const note = (state, id, today) => { state.reason = { date: today, ids: [...(state.reason?.ids ?? []).filter(x => x !== id), id] }; };
  // From a backup: what is not right is left out
  const clean = r => r && isDay(r.date) && Array.isArray(r.ids) ? { reason: { date: r.date, ids: [...new Set(r.ids)].filter(id => KINDS.some(k => k.id === id)) } } : {};
  return { KINDS, WEEK, make, item, note, clean };
})();

if (typeof module !== 'undefined') module.exports = MATHS_REASONS;
