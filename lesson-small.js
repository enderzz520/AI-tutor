// The smaller question of every lesson, for the child who was wrong twice at a question done alone. lessons.js asks it and then goes back to the big one.
// SMALL[lesson](p, i, n, rng): p is the big question, i which of the three it is. n is 2 when the first small one had to be shown: then p is another question of the same kind.
// { text, want, how }   a number to write. how: how it is done, in short lines; the first one is the hint. sum and unit stand before and after the number, pic is a picture
// { text, choices, want, how }   one of two to tap. want: where the right one is
// A lesson that brings its own (small: …) is not in this list.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./lesson-common.js'), { KIT: require('./lesson-kit.js') });

const SMALL = (() => {
  const { P, int, eq, until } = KIT;
  const q = (text, want, how, more) => ({ text, want, how: [how].flat(), ...more });
  const sum = (a, sign, b, want, how, more) => q(`${a} ${sign} ${b}`, want, [how, eq(`${a} ${sign} ${b} = ${want}`)].flat(), { sum: `${a} ${sign} ${b} = `, ...more });
  const shape = pts => `<div class="kit-pic"><svg viewBox="0 0 120 100" role="img" aria-label="A shape"><polygon points="${pts}" fill="#ffd65c" stroke="#1d2f3f" stroke-width="4" stroke-linejoin="round"/></svg></div>`;
  const plus = (a, b) => sum(a, '+', b, a + b, b % 10 ? `Tens first: ${eq(`${a} + ${b - b % 10} = ${a + b - b % 10}`)}. Then add ${b % 10}.` : `Count on in tens from ${a}.`);
  // First the tens, then the ones. It always works, with a trade or without
  const minus = (a, b) => { const tens = b - b % 10; return sum(a, '−', b, a - b, b % 10 && tens ? [`Take away the tens first: ${eq(`${a} − ${tens} = ${a - tens}`)}.`, `Then take away ${b % 10} more.`] : `Count back from ${a}.`); };
  const times = (a, b) => sum(a, '×', b, a * b, `Count in ${b}s, ${a} times: ${P.range(Math.min(a, 5), k => (k + 1) * b).join(', ')}${a > 5 ? ' …' : ''}.`);
  const two = (rng, a, b) => int(rng, a, b), OF = { 2: 'half', 3: 'a third', 4: 'a quarter' };
  const clock = (m, name) => `<div class="kit-pic">${P.svg(P.clock(m, false, true), name)}</div>`;

  return {
    sub2d: ({ a, b }) => minus(a, b - b % 10),
    bar: ({ who1, who2, a, d, rel, b, thing }) => q(`${who1} has ${a} ${thing}. ${who2} has ${d} ${rel} than ${who1}. How many does ${who2} have?`, b, [rel === 'fewer' ? 'Fewer is less, so take away.' : 'More, so add.', eq(`${a} ${rel === 'fewer' ? '−' : '+'} ${d} = ${b}`)]),
    share: ({ dir, item }, i, n, rng) => { const plates = two(rng, 2, 3), each = two(rng, 2, 4); return dir === 'forward'
      ? q(`Put ${plates * each} ${item} on ${plates} plates. Every plate gets the same. How many are on one plate?`, each, [`Put one on each plate, then one more on each, until nothing is left.`, eq(`${plates * each} ÷ ${plates} = ${each}`)])
      : q(`There are ${plates} plates. Every plate has ${each} ${item}. How many ${item} are there altogether?`, plates * each, [`Count the ${item} on every plate, one plate after the other.`, eq(`${plates} × ${each} = ${plates * each}`)]); },
    place: ({ kind, h, t, o }, i, n, rng) => kind === 'read' ? q(`${t || 4} tens and ${o || 6} ones. What number is it?`, (t || 4) * 10 + (o || 6), [`${t || 4} tens are ${(t || 4) * 10}. Then add the ones.`])
      : kind === 'zero' ? sum(h * 100, '+', o || t * 10, h * 100 + (o || t * 10), `The ${o ? 'ones' : 'tens'} go into their own place. The other place stays zero.`)
        : q(`${o} ones make 1 ten and how many ones?`, o - 10, ['Take ten ones away. They are the new ten.', eq(`${o} − 10 = ${o - 10}`)]),
    times: ({ kind, r, c }) => kind === 'rows' ? q(`There are 2 rows. Each row has ${c}. How many are there?`, 2 * c, [`One row has ${c}. Add ${c} more.`, eq(`2 × ${c} = ${2 * c}`)], { pic: dots(2, c) })
      : kind === 'turned' ? q(`${eq(`2 × ${r} = ${2 * r}.`)} So what is ${r} × 2?`, 2 * r, ['The two numbers only change places. No dots go away.', eq(`${r} × 2 = ${2 * r}`)], { sum: `${r} × 2 = ` })
        : q(`${eq(`2 × ${c} = ${2 * c}.`)} So what is 3 × ${c}?`, 3 * c, [`Add one more row of ${c}.`, eq(`${2 * c} + ${c} = ${3 * c}`)], { sum: `3 × ${c} = ` }),
    pay: ({ price, paid }) => { const p = Math.floor(price / 100), whole = paid / 100; return q(`It costs $${p}. You pay with $${whole}. How many dollars do you get back?`, whole - p, [`Count up from ${p} to ${whole}.`, eq(`${whole} − ${p} = ${whole - p}`)], { sum: '$' }); },
    clock: ({ h }, i, n, rng) => { const five = two(rng, 2, 5); return i ? q(`The long hand points to the ${five}. How many minutes is that?`, five * 5, [`Count in fives from the 12: ${P.range(five, k => (k + 1) * 5).join(', ')}.`], { unit: ' minutes', pic: clock((h % 12) * 60 + five * 5, 'A clock') })
      : q('Look at the short hand only. Which hour does it point to?', h, ['The short hand is the hour hand. Read the number next to it.'], { pic: clock((h % 12) * 60, 'A clock') }); },
    numbers: ({ a, by }) => sum(a, by > 0 ? '+' : '−', Math.abs(by), a + by, by > 0 ? `Start at ${a}, and count on ${by}.` : `Start at ${a}, and count back ${-by}.`),
    bigadd: ({ a, b }, i) => i === 1 ? plus(Math.floor(a / 10) % 10 * 10, Math.floor(b / 10) % 10 * 10) : plus(a % 100, b % 100),
    // 656 − 465: 65 − 46. The first one needs a ten opened in the ones, the others in the tens
    bigtake: ({ a, b }, i) => i ? minus(Math.floor(a / 10), Math.floor(b / 10)) : minus(a % 100, b % 100),
    compare: (p, i, n, rng) => { if (i === 2) return q(`Only one digit is ${p.up ? 'bigger than 8' : 'smaller than 1'}. Which one?`, p.up ? 9 : 0, ['The digits are 0, 1, 2, 3, 4, 5, 6, 7, 8 and 9.']);
      const x = two(rng, 3, 9), y = two(rng, 1, x - 1), pair = [x * 10 + y, y * 10 + x], want = Math[i ? 'min' : 'max'](...pair); return q(`Write the ${i ? 'smaller' : 'bigger'} number: ${n === 1 ? pair.join(' or ') : pair.reverse().join(' or ')}.`, want, [`Look at the tens first. ${x} tens are more than ${y} ${y > 1 ? 'tens' : 'ten'}.`]); },
    parts: (p, i, n) => { const [all, red, name] = n === 1 ? [4, 3, 'quarters'] : [3, 1, 'thirds']; return i === 0 ? q(`A cake is cut into ${all} equal parts. ${red} of them ${red > 1 ? 'are' : 'is'} red. How many parts are there in all?`, all, ['Count every part, the red ones and the others.'])
      : i === 1 ? q(`A cake is cut into ${name}. ${red} ${red > 1 ? 'parts are' : 'part is'} red. How many ${name} are red?`, red, ['Every part is one of them. Count the red parts only.'])
        : q(`A cake is cut into ${all} equal parts. You eat ${red}. How many ${name} are left?`, all - red, ['Take the parts that you ate away from all the parts.', eq(`${all} − ${red} = ${all - red}`)]); },
    corners: (p, i, n) => i === 1 ? q(n === 1 ? 'How many square corners does this square have?' : 'This shape has 2 long sides and 2 short sides. How many square corners does it have?', 4, ['A square corner is like the corner of a page. Go around, and count.'], { pic: shape(n === 1 ? '25,15 95,15 95,85 25,85' : '10,25 110,25 110,75 10,75') })
      : n === 1 ? q('How many sides does this triangle have?', 3, ['Put your finger on one side. Go around, and count.'], { pic: shape('60,10 110,88 10,88') }) : q('How many sides does this square have?', 4, ['Put your finger on one side. Go around, and count.'], { pic: shape('25,15 95,15 95,85 25,85') }),
    around: ({ kind }, i, n, rng) => { const a = two(rng, 2, 5), b = a + two(rng, 1, 3); return kind === 'square' ? q(`Every side of a square is ${a} cm. How long are all 4 sides together?`, 4 * a, [`Add ${a} four times.`, eq(`${a} + ${a} + ${a} + ${a} = ${4 * a}`)], { unit: ' cm' })
      : kind === 'rectangle' ? q(`The two long sides of a rectangle are ${b} cm each. How long are they together?`, 2 * b, ['There are two of them, so add the number twice.', eq(`${b} + ${b} = ${2 * b}`)], { unit: ' cm' })
        : q(`A triangle has sides of ${a} cm, ${b} cm and ${b} cm. How far is it all the way around?`, a + 2 * b, ['Add all three sides.', eq(`${a} + ${b} + ${b} = ${a + 2 * b}`)], { unit: ' cm' }); },
    facts: ({ k, n }) => times({ 3: 2, 4: 2, 6: 5, 7: 5, 8: 4, 9: 10 }[k] ?? 2, n),
    stories: ({ kind, x, y, thing }, i, n, rng) => { const a = two(rng, 5, 9), b = two(rng, 2, 4); return kind === 'share' ? q(`${2 * b} ${thing} are shared by 2 children. Each child gets the same. How many does one child get?`, b, ['Give one to each child, until nothing is left.', eq(`${2 * b} ÷ 2 = ${b}`)])
      : kind === 'gap' ? q(`${x} has ${a} ${thing}. ${y} has ${b}. How many more does ${x} have?`, a - b, [`Start at ${b}, and count up to ${a}.`, eq(`${a} − ${b} = ${a - b}`)])
        : kind === 'fewer' ? q(`${x} has ${a} ${thing}. ${y} has ${b} fewer than ${x}. How many does ${y} have?`, a - b, ['Fewer is less, so take away.', eq(`${a} − ${b} = ${a - b}`)])
          : q(`${x} has ${a} ${thing}. ${y} has ${b} more than ${x}. How many does ${y} have?`, a + b, [`Start at ${a}, and count on ${b}.`, eq(`${a} + ${b} = ${a + b}`)]); },
    graphs: (p, i, n, rng) => { const k = two(rng, 2, 4), each = i ? 10 : 2; return i === 2 ? plus(two(rng, 2, 5) * 10, k) : q(i ? `One step on a graph is 10. A bar is ${k} steps high. How many does it show?` : `One picture on a graph stands for 2 things. There are ${k} pictures. How many things is that?`, k * each, [`Count in ${each}s: ${P.range(k, j => (j + 1) * each).join(', ')}.`]); },
    howlong: ({ from, kind }) => { const h = m => Math.floor(m / 60) % 12 || 12, at = m => `${h(m)}:${String(m % 60).padStart(2, '0')}`; return kind === 'noon' ? q(`How many hours is it from ${h(from)} o’clock in the morning to 12 noon?`, 12 - from / 60, [`Count the hours from ${h(from)} to 12.`], { unit: ' hours' })
      : q(`It is ${at(from)}. How many minutes is it to ${at(from - from % 60 + 60)}?`, 60 - from % 60, ['Count in fives from the long hand up to the 12. An hour has 60 minutes.', eq(`60 − ${from % 60} = ${60 - from % 60}`)], { unit: ' minutes', pic: clock(from % 720, 'A clock') }); },
    needed: ({ kind, who, thing, a, b }) => kind === 'packs' ? q(`${who} buys ${a} packs. There are ${b} ${thing} in every pack. How many ${thing} is that?`, a * b, [`Count in ${b}s, once for each pack.`, eq(`${a} × ${b} = ${a * b}`)])
      : kind === 'come' ? q(`${who} has ${a} ${thing} and finds ${b} more. How many does ${who} have now?`, a + b, [`Start at ${a}, and count on ${b}.`, eq(`${a} + ${b} = ${a + b}`)])
        : q(`${who} buys ${a} books. Each book costs $${b}. How many dollars is that?`, a * b, [`Count in ${b}s, once for each book.`, eq(`${a} × ${b} = ${a * b}`)], { sum: '$' }),
    divide: ({ bags, n: all }, i, n, rng) => { const by = n === 1 ? 2 : 3, k = until(() => { const k = two(rng, 2, 4); return k * by === all ? null : k; }); return i === 2 ? q(`Count in ${by}s to ${k * by}: ${P.range(k, j => (j + 1) * by).join(', ')}. How many numbers did you say?`, k, [`Count the numbers in the list. Every one is one group of ${by}.`, eq(`${k * by} ÷ ${by} = ${k}`)])
      : bags ? q(`There are ${k * by} apples. Put ${by} in every bag. How many bags do you fill?`, k, [`Take ${by} away for the first bag. Go on until nothing is left.`, eq(`${k * by} ÷ ${by} = ${k}`)])
        : q(`${k * by} apples are shared by ${by} children. How many does each child get?`, k, ['Give one to each child, until nothing is left.', eq(`${k * by} ÷ ${by} = ${k}`)]); },
    undo: (p, i, n, rng) => { const a = two(rng, 1, 3), b = two(rng, 4, 6); return i === 0 ? q(`${eq(`${b} + ${a} = ${a + b}.`)} So what is ${a + b} − ${a}?`, b, [`The ${a} came, and now it goes away again.`, eq(`${a + b} − ${a} = ${b}`)], { sum: `${a + b} − ${a} = ` })
      : i === 1 ? q(`I think of a number. I take away ${a}. Now I have ${b}. What was my number?`, a + b, [`Put the ${a} back.`, eq(`${b} + ${a} = ${a + b}`)]) : q(`I think of a number. I add ${a}. Now I have ${a + b}. What was my number?`, b, [`Take the ${a} off again.`, eq(`${a + b} − ${a} = ${b}`)]); },
    weigh: (p, i, n, rng) => { const a = two(rng, 4, 6), b = two(rng, 1, 3); return i === 0 ? q(`A cup weighs ${a} cubes. A pen weighs ${b} ${b > 1 ? 'cubes' : 'cube'}. How many cubes heavier is the cup?`, a - b, [`Start at ${b}, and count up to ${a}.`, eq(`${a} − ${b} = ${a - b}`)])
      : i === 1 ? q(`A cup and ${b} ${b > 1 ? 'cubes' : 'cube'} weigh as much as ${a} cubes. How many cubes does the cup weigh alone?`, a - b, [`Take ${b} ${b > 1 ? 'cubes' : 'cube'} off both sides.`, eq(`${a} − ${b} = ${a - b}`)]) : q(`Two cups weigh ${2 * b} cubes. Both cups are the same. How many cubes does one cup weigh?`, b, ['Share the cubes between the two cups.', eq(`${2 * b} ÷ 2 = ${b}`)]); },
    jugs: (p, i, n, rng) => { const a = two(rng, 1, 2), b = two(rng, 3, 5); return i === 0 ? q(`The lines on a jug say 1, 2, 3, 4 and 5 litres. The water is one line under the ${b}. How many litres is that?`, b - 1, [`Go one line down from ${b}.`], { unit: b === 2 ? ' litre' : ' litres' })
      : i === 1 ? q(`There ${a > 1 ? 'are' : 'is'} ${a} ${a > 1 ? 'litres' : 'litre'} in a jug. How many more litres make ${b}?`, b - a, [`Count up from ${a} to ${b}.`, eq(`${b} − ${a} = ${b - a}`)]) : q(`One cup holds half a litre. How many cups make ${a === 1 ? '1 litre' : '2 litres'}?`, 2 * a, ['Two halves make one litre.']); },
    about: ({ a, n: big }) => { const x = a ?? Math.floor(big / 10) + (Math.floor(big / 10) % 5 ? 0 : 1), lo = x - x % 10; return q(`${x} is between ${lo} and ${lo + 10}. Which one is closer?`, x % 10 < 5 ? lo : lo + 10, [`From ${lo} to ${x} is ${x % 10}. From ${x} to ${lo + 10} is ${10 - x % 10}.`]); },
    dates: ({ d, w, first }, i) => { const start = i ? d : (w - first + 7) % 7 + 1; return i === 1 ? q(`Today is number ${start} on the calendar. What number is it tomorrow?`, start + 1, ['Tomorrow is the next number.'])
      : i ? q(`Today is number ${start} on the calendar. What number was it one week ago?`, start - 7, ['One week is seven days, so take away seven.', eq(`${start} − 7 = ${start - 7}`)]) : q(`Today is number ${start} on the calendar. What number is it one week later?`, start + 7, ['One week is seven days, so add seven.', eq(`${start} + 7 = ${start + 7}`)]); },
  };
})();

// English, reading and writing: one step from the part done together, with only two answers to choose from. For each of the three questions, which step it is
const SMALL_STEPS = {
  'en-stop': ['next', 'mark', 'mark'], 'en-apos': ['short', 'belongs', 'more'], 'en-past': ['rule', 'odd', 'put-right'], 'en-speech': ['marks', 'marks', 'marks'], 'en-sound': ['which', 'which', 'test'],
  'en-words': ['job', 'job', 'job'], 'en-join': ['more', 'why', 'does'], 'en-they': ['again', 'pair', 'two'], 'en-many': ['beat', 'y', 'odd'], 'en-bigger': ['spell', 'long', 'how-many'],
  'en-parts': ['mean', 'part', 'mean'], 'en-list': ['write', 'write', 'write'], 'en-agree': ['number', 'verb', 'number'], 'en-find': ['answer', 'answer', 'answer'], 'en-clues': ['sum', 'sum', 'sum'],
  'en-guess': ['swap', 'swap', 'swap'], 'en-main': ['all', 'all', 'all'], 'en-why': ['why', 'show', 'mend'], 'en-flow': ['start', 'join', 'join'], 'en-ends': ['open', 'close', 'finish'],
};
function smallStep(lesson, says, i, n, rng) {
  const all = lesson.pool.flat(2).filter(s => s.say === says[i] && !s.hand), s = all[Math.floor(rng() * all.length)], line = lesson.lines[`${lesson.id}-help-${s.say}`] ?? lesson.lines[`${lesson.id}-step-${s.say}`];
  const [right, ...wrong] = s.choices.map(c => c.split('/')[0]), other = wrong[Math.floor(rng() * wrong.length)], want = Math.floor(rng() * 2);
  return { text: s.passage ? s.text.replace(/ ?___$/, '') : s.above ? `${s.above}<br>${s.text}` : s.text, pic: s.passage ? enPassage(s.passage, s.proof) : '', choices: want ? [other, right] : [right, other], want, tip: line.replaceAll('*', ''), how: [s.why || lesson.lines[`${lesson.id}-told-${s.say}`]] };
}

function addSmall(lesson) {
  if (lesson.small) return;
  const says = SMALL_STEPS[lesson.id], make = SMALL[lesson.id];
  // A second one has other numbers: those of another question of the same lesson
  if (make) lesson.small = (p, i, n, rng) => make(n === 1 ? p : lesson.id === 'sub2d' ? { a: 62, b: 37 } : lesson.make ? lesson.make(rng).alone[i] : lesson.id === 'bar' ? makeBarProblem(p.rel, [], rng) : p, i, n, rng);
  else if (says) lesson.small = (p, i, n, rng) => smallStep(lesson, says, i, n, rng);
}
LESSONS.forEach(addSmall);
if (typeof module !== 'undefined') module.exports = { SMALL, SMALL_STEPS, smallStep };
