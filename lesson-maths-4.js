// NOT IN THE APP YET: not tested, not looked at, not reviewed. To go on: put it in index.html, tools/lesson-lines.js and test/lesson-maths.test.js.
// Four more small lessons: which unit fits, divide with some left over, when did it start, and the equals sign. How they are written: lesson-kit.js. Each brings its own smaller question (small).
if (typeof module !== 'undefined') globalThis.KIT = require('./lesson-kit.js');

// A smaller question, as in lesson-small.js: the words, the answer, and how it is done, the hint first
const smallAsk = (text, want, how, more) => ({ text, want, how, ...more });

const UNITS = (() => {
  const { P, pick, int, write, choose, place, alone, draw, eq, lesson } = KIT;
  // big, small: the two units, and how many small ones make a big one. Things to measure with each
  const KIND = {
    long: { big: ['m', 'metres'], small: ['cm', 'centimetres'], n: 100, title: 'How long is it?', bigs: ['a classroom', 'a street', 'a swimming pool', 'a football field', 'a train'], smalls: ['a pencil', 'a shoe', 'a spoon', 'a leaf', 'a finger'] },
    heavy: { big: ['kg', 'kilograms'], small: ['g', 'grams'], n: 1000, title: 'How heavy is it?', bigs: ['a bike', 'a big dog', 'a chair', 'a sack of potatoes', 'a table'], smalls: ['a letter', 'an egg', 'a pencil', 'a strawberry', 'a sock'] },
    wet: { big: ['L', 'litres'], small: ['mL', 'millilitres'], n: 1000, title: 'How much water is in it?', bigs: ['a full bath', 'a big bucket', 'a fish tank', 'a garden pond', 'a washing machine'], smalls: ['a teaspoon', 'an egg cup', 'a bottle cap', 'a small cup', 'a doll’s teapot'] },
  };
  const show = rows => `<div class="kit-units">${rows.map(([a, b]) => `<p><b>${a}</b><span>${b}</span></p>`).join('')}</div>`;
  const sort = p => { const k = KIND[p.kind]; return place('units-step-sort', { chips: p.chips, slots: [['big', k.big[1]], ['small', k.small[1]]], want: { big: p.chips.filter(c => k.bigs.includes(c)), small: p.chips.filter(c => k.smalls.includes(c)) }, one: false, need: 4 }, chip => k.bigs.includes(chip) ? 'units-err-too-small' : 'units-err-too-big', 'units-err-too-big', { help: 'units-help-sort', told: 'units-told-sort' }); };
  const rule = k => `<p class="kit-line-sum">${eq(`1 ${k.big[0]} = ${k.n} ${k.small[0]}`)}</p>`;
  const change = p => { const k = KIND[p.kind], want = p.a * k.n; return write('units-step-change', want, [[p.a, 'units-err-same'], [want / 10, 'units-err-zeros'], [p.a * 1000, 'units-err-zeros'], [p.a + k.n, 'units-err-plus']], 'units-err-change', { sum: `${p.a} ${k.big[0]} = `, unit: ` ${k.small[0]}`, help: 'units-help-change', told: 'units-told-change', look: () => rule(k) }); };
  const mixSlips = (p, k) => [[p.a * k.n, 'units-err-forgot'], [p.a + p.b, 'units-err-just-added'], [p.a * k.n / 10 + p.b, 'units-err-zeros'], [p.b, 'units-err-big-part']];
  const mix = p => { const k = KIND[p.kind]; return write('units-step-mix', p.a * k.n + p.b, mixSlips(p, k), 'units-err-mix', { sum: `${p.a} ${k.big[0]} and ${p.b} ${k.small[0]} = `, unit: ` ${k.small[0]}`, help: 'units-help-mix', told: 'units-told-mix', look: help => help ? `<p class="kit-line-sum">${eq(`${p.a} ${k.big[0]} = ${p.a * k.n} ${k.small[0]}`)}</p>` : rule(k) }); };
  const more = p => { const k = KIND[p.kind], a = `1 ${k.big[0]}`, b = `${p.c} ${k.small[0]}`; return choose('units-step-more', p.swap ? [['b', b], ['a', a]] : [['a', a], ['b', b]], p.c > k.n ? 'b' : 'a', [], p.c > k.n ? 'units-err-over' : 'units-err-number', { help: 'units-help-more', told: 'units-told-more', look: help => help ? rule(k) : '' }); };
  const asked = (say, p) => ({ ...p, step: () => {
    const k = KIND[p.kind], [big, small] = [k.big[0], k.small[0]];
    if (p.ask === 'mix') return alone(say, `${p.what} is ${p.a} ${big} and ${p.b} ${small} long. How many centimetres is that?`, p.a * k.n + p.b, mixSlips(p, k), 'units-err-mix', { unit: ` ${small}`, help: 'units-help-mix', told: 'units-told-mix', look: help => help ? rule(k) : '', explain: [eq(`${p.a} ${big} = ${p.a * k.n} ${small}`), eq(`${p.a * k.n} + ${p.b} = ${p.a * k.n + p.b}`)] });
    if (p.ask === 'left') return alone(say, `${p.what} weighs 1 kg. You take out ${p.b} g. How many grams are left?`, 1000 - p.b, [[p.b, 'units-err-taken'], [1000 + p.b, 'units-err-came'], [p.b - 1, 'units-err-one'], [100 - p.b, 'units-err-zeros'], [900 - p.b, 'units-err-hundred'], [1100 - p.b, 'units-err-hundred']], 'units-err-left', { unit: ' g', help: 'units-help-left', told: 'units-told-left', look: help => help ? rule(k) : '', explain: [eq('1 kg = 1000 g'), eq(`1000 − ${p.b} = ${1000 - p.b}`)] });
    return alone(say, `A jug holds 1 L. One cup holds ${p.b} mL. How many cups of water fill the jug?`, 1000 / p.b, [[1000 - p.b, 'units-err-once'], [p.b, 'units-err-cup'], [1000 / p.b + 1, 'units-err-close'], [1000 / p.b - 1, 'units-err-close']], 'units-err-cups', { unit: ' cups', help: 'units-help-cups', told: 'units-told-cups', look: help => help ? rule(k) : '', explain: [eq('1 L = 1000 mL'), `Count in ${p.b}s: ${P.range(1000 / p.b, i => (i + 1) * p.b).join(', ')}.`, `That is ${1000 / p.b} cups.`] });
  } });
  return lesson({
    id: 'units', name: 'Which unit fits?', zh: '单位：选对单位，再换算', minutes: 8, helps: ['mt_DOe893F6gN', 'mt_6oxQPNLHNv', 'mt_KaF0SQvaiu'],
    card: ['#d3ecf7', `<rect x="14" y="40" width="132" height="34" rx="4" fill="#f7c948" stroke="#1d2f3f" stroke-width="4"/><path d="M34 40V56M54 40V50M74 40V56M94 40V50M114 40V56M134 40V50" stroke="#1d2f3f" stroke-width="4"/>${KIT.text(80, 98, 'cm? m?', 24)}`],
    lines: {
      'watch-0': 'How long is it? A pencil is short, so we use centimetres. A street is long, so we use metres.',
      'watch-1': 'How heavy is it? An egg is light, so we use grams. A bike is heavy, so we use kilograms.',
      'watch-2': 'How much water is in it? A teaspoon holds a few millilitres. A bath holds many litres.',
      'watch-3': 'Now we change one unit into the other. One metre is a hundred centimetres.',
      'watch-4': 'One kilogram is a thousand grams. One litre is a thousand millilitres.',
      'watch-5': 'This is two metres and thirty centimetres. First change the metres, and then add the rest. Next, we will do some together.',
      'step-sort': 'Which unit fits? *Put each thing in its place.',
      'err-too-big': 'That is a small thing. The big unit is too big for it.',
      'err-too-small': 'That is a big thing. With the small unit, the number would be very, very big.',
      'help-sort': 'Think of each thing. Is it small enough to hold in one hand?',
      'told-sort': 'Big things have the big unit, and small things have the small unit.',
      'step-change': 'Here is what one of them makes. *Change the big unit into the small one.',
      'err-same': 'The small unit is much smaller, so we need many more of them.',
      'err-zeros': 'Count the zeros again. How many small ones are in one big one?',
      'err-plus': 'Do not add the two numbers. Every one of them makes that many.',
      'err-change': 'Look at what one of them makes. Now we have a few of them.',
      'help-change': 'Count up one after the other. One of them makes this many, two of them make twice as many.',
      'told-change': 'It is the same size, written in the small unit.',
      'step-mix': '*Now change it all into the small unit.',
      'err-forgot': 'The big part is right. Now add the small part, too.',
      'err-just-added': 'These are two different units. First change the big one, and then add.',
      'err-big-part': 'That is only the small part. Change the big part, and add it.',
      'err-mix': 'First change the big unit. Then add the small part.',
      'help-mix': 'First, how many small ones does the big part make? Then add the rest.',
      'told-mix': 'First the big part, then the rest. Now it is all in one unit.',
      'step-more': 'Look at the units as well as the numbers. *Which one is more?',
      'err-number': 'The number is bigger, but the unit is much smaller. Change the big unit first.',
      'err-over': 'Change the big unit first. Then look at the two numbers again.',
      'help-more': 'Change the big unit into the small one. Now which number is bigger?',
      'told-more': 'In the same unit you can see it. This one is more.',
      'alone': 'Now try one by yourself. First change the big unit.',
      'alone-next': 'Here is another one. *First change the kilogram into grams.',
      'alone-last': 'Here is the last one. How many millilitres are in one litre?',
      'err-taken': 'That is what you took out. How much is still there?',
      'err-came': 'You take some out, so there is less than before.',
      'err-one': 'A kilogram is not one gram. How many grams are in it?',
      'err-hundred': 'You are out by one hundred. Count up in hundreds once more.',
      'err-left': 'Change the kilogram into grams. Then take away what you took out.',
      'help-left': 'One kilogram is a thousand grams. *Take away in hundreds.',
      'told-left': 'This is what is left of the thousand grams.',
      'err-once': 'You took one cup away. Go on until the jug is full.',
      'err-cup': 'That is how much is in one cup. How many cups do we need?',
      'err-close': 'You are very close. *Count the cups once more.',
      'err-cups': 'One litre is a thousand millilitres. Count up cup by cup until you get there.',
      'help-cups': '*Count up, one cup after the other, until you get to a thousand. *Count your cups.',
      'told-cups': 'With this many cups, we have one litre.',
      'end': 'All done for today. Tell a grown-up how many centimetres are in one metre.',
      'end-soon': 'Good try today. Find one thing for metres and one for centimetres with a grown-up.',
    },
    watch: [[() => show([['cm', 'a pencil'], ['m', 'a street']]), 'Short: centimetres. Long: metres.'], [() => show([['g', 'an egg'], ['kg', 'a bike']]), 'Light: grams. Heavy: kilograms.'], [() => show([['mL', 'a teaspoon'], ['L', 'a bath']]), 'A little: millilitres. A lot: litres.'], [() => `<p class="kit-big">${eq('1 m = 100 cm')}</p>`, '1 metre is 100 centimetres'], [() => show([['1 kg', '= 1000 g'], ['1 L', '= 1000 mL']]), '1000 small ones in a big one'], [() => show([['2 m', '= 200 cm'], ['2 m and 30 cm', '= 230 cm']]), '200 + 30 = 230 cm']],
    questions: rng => {
      const kind = pick(rng, ['heavy', 'wet']), k = KIND[kind], first = pick(rng, Object.keys(KIND)), f = KIND[first], a = int(rng, 2, 9), b = pick(rng, [15, 20, 25, 35, 40, 45, 60, 75]);
      const own = shuffleWith([15, 25, 30, 45, 50, 65, 80].filter(x => x !== b), rng), over = rng() < .4;
      return {
        together: [{ kind: first, title: f.title, chips: shuffleWith([...shuffleWith(f.bigs, rng).slice(0, 2), ...shuffleWith(f.smalls, rng).slice(0, 2)], rng), steps: p => [sort(p)] }, { kind: 'long', a, b, title: 'Metres and centimetres', steps: p => [change(p), mix(p)] },
          { kind, a: 1, b: pick(rng, [100, 150, 200, 250]), c: over ? pick(rng, [1100, 1200, 1250]) : pick(rng, [600, 750, 800, 900]), swap: rng() < .5, title: kind === 'wet' ? 'Litres and millilitres' : 'Kilograms and grams', steps: p => [mix(p), more(p)] }],
        alone: [asked('units-alone', { kind: 'long', ask: 'mix', a: int(rng, 1, 6), b: own[0], what: pick(rng, ['A rope', 'A snake', 'A table', 'A surfboard', 'A rug']) }), asked('units-alone-next', { kind: 'heavy', ask: 'left', b: int(rng, 1, 9) * 100, what: pick(rng, ['A bag of rice', 'A box of nails', 'A bag of sugar', 'A tub of clay']) }), asked('units-alone-last', { kind: 'wet', ask: 'cups', b: pick(rng, [100, 200, 250, 500]) })],
      };
    },
    small: (p, i, n) => p.ask === 'mix' ? (a => smallAsk(`${a} metres. How many centimetres is that?`, a * 100, [`One metre is 100 centimetres. ${a === 1 ? 'There is just one.' : `Count in hundreds, ${a} times.`}`], { sum: `${a} m = `, unit: ' cm' }))(n === 1 ? p.a : p.a + 1)
      : p.ask === 'left' ? (b => smallAsk(`10 − ${b}`, 10 - b, ['How many are missing up to 10?', eq(`10 − ${b} = ${10 - b}`)], { sum: `10 − ${b} = ` }))(n === 1 ? p.b / 100 : p.b % 900 / 100 + 1)
        : (b => smallAsk(`A pot holds 100 mL. A spoon holds ${b} mL. How many spoons fill the pot?`, 100 / b, [`Count up to 100: ${P.range(Math.min(5, 100 / b), j => (j + 1) * b).join(', ')}${100 / b > 5 ? ' …' : ''}.`]))(n === 1 ? p.b / 10 : p.b === 500 ? 25 : 50),
    tell: 'Tell a grown-up how many centimetres are in one metre.', tellSoon: 'Find one thing for metres and one for centimetres with a grown-up.',
    parent: ['大的东西用大单位（米、千克、升），小的东西用小单位（厘米、克、毫升）。1 米是 100 厘米，1 千克是 1000 克，1 升是 1000 毫升。', '2 米 30 厘米一共是多少厘米？你是怎么算的？', '先把 2 米换成 200 厘米，再加 30，是 230 厘米。'],
  });
})();

const LEFT = (() => {
  const { P, pick, int, until, write, place, alone, draw, eq, lesson } = KIT;
  const NAME = { apple: 'apples', star: 'stars', shell: 'shells', flower: 'flowers' };
  const q = p => Math.floor(p.n / p.by), r = p => p.n % p.by;
  const pile = p => draw(P.heap(p.n, p.icon), 'Things in one pile');
  const bags = p => draw(P.below([P.plates(q(p), p.by, P.ICONS[p.icon]), P.heap(r(p), p.icon)], 8), 'Full bags, and the ones that are left over');
  const look = p => (help, done) => help || done ? bags(p) : pile(p);
  const fullSlips = p => [[q(p) + 1, 'left-err-one-more'], [q(p) - 1, 'left-err-one-fewer'], [p.n - p.by, 'left-err-once'], [r(p), 'left-err-is-rest'], [p.n * p.by, 'left-err-times']];
  const restSlips = p => [[q(p), 'left-err-is-bags'], [p.by - r(p), 'left-err-missing'], [r(p) + p.by, 'left-err-one-fewer'], [0, 'left-err-none'], [p.n - p.by, 'left-err-once']];
  const FULL = { help: 'left-help-full', told: 'left-told-full' }, REST = { help: 'left-help-rest', told: 'left-told-rest' }, ALL = { help: 'left-help-all', told: 'left-told-all' };
  const full = p => write('left-step-full', q(p), fullSlips(p), 'left-err-full', { ...FULL, sum: 'Full bags: ', look: look(p) });
  const rest = p => write('left-step-rest', r(p), restSlips(p), 'left-err-rest', { ...REST, sum: `${p.n} − ${q(p) * p.by} = `, look: (help, done) => help || done ? bags(p) : '' });
  const name = p => { const chips = p.order.map(x => String({ q: q(p), r: r(p), by: p.by }[x])); return place('left-step-name', { chips, slots: [['q', 'full bags'], ['r', 'left over']], want: { q: [String(q(p))], r: [String(r(p))] } }, (chip, slot) => chip === String(p.by) ? 'left-err-in-one' : slot === 'q' ? 'left-err-is-rest' : 'left-err-is-bags', 'left-err-name', { help: 'left-help-name', told: 'left-told-name', look: look(p) }); };
  const check = p => write('left-step-check', p.n, [[q(p) * p.by, 'left-err-no-rest'], [q(p) + p.by + r(p), 'left-err-added']], 'left-err-check', { help: 'left-help-check', told: 'left-told-check', sum: `${q(p)} × ${p.by} + ${r(p)} = `, look: () => bags(p) });
  const seats = p => write('left-step-full-boats', q(p), fullSlips(p), 'left-err-full', { help: 'left-help-boats', told: 'left-told-full-boats', sum: 'Full boats: ', look: (help, done) => help || done ? boats(p) : '' });
  const need = p => write('left-step-all', q(p) + 1, [[q(p), 'left-err-behind'], [r(p), 'left-err-is-rest-boats'], [q(p) + r(p), 'left-err-one-each']], 'left-err-all', { ...ALL, sum: 'Boats: ', look: (help, done) => boats(p, done) });
  // The children are dots. last: the boat for the ones that are left over
  const dot = P.circle(0, 0, 13, ['#ff9f82', '#bd4326'], 'stroke-width="2.5"');
  const boats = (p, last) => draw(P.below([P.plates(q(p), p.by, dot), last ? P.plates(1, r(p), dot) : P.pic(r(p) * 40 + 20, 40, P.range(r(p), i => P.at(30 + i * 40, 20, dot)).join(''))], 8), 'Children in boats');
  const story = { bags: p => `${p.n} ${NAME[p.icon]} go into bags. There are ${p.by} in every bag.`, boats: p => `${p.n} children go in boats. ${p.by} children fit in each boat.` };
  const mine = (say, p) => ({ ...p, step: () => ({
    rest: () => alone(say, `${story.bags(p)} How many ${NAME[p.icon]} are left over?`, r(p), restSlips(p), 'left-err-rest', { ...REST, look: help => help ? bags(p) : '', explain: [`${q(p)} full bags: ${eq(`${q(p)} × ${p.by} = ${q(p) * p.by}`)}`, `Left over: ${eq(`${p.n} − ${q(p) * p.by} = ${r(p)}`)}`] }),
    full: () => alone(say, `${story.bags(p)} How many bags are full?`, q(p), fullSlips(p), 'left-err-full', { ...FULL, look: help => help ? bags(p) : '', explain: [eq(`${q(p)} × ${p.by} = ${q(p) * p.by}`), `One more bag would need ${(q(p) + 1) * p.by}. So ${q(p)} are full.`] }),
    boats: () => alone(say, `${story.boats(p)} Everybody wants to go. How many boats do they need?`, q(p) + 1, [[q(p), 'left-err-behind'], [r(p), 'left-err-is-rest-boats'], [p.n - p.by, 'left-err-once']], 'left-err-all', { ...ALL, look: help => help ? boats(p) : '', explain: [`${q(p)} full boats: ${eq(`${q(p)} × ${p.by} = ${q(p) * p.by}`)}`, `${r(p)} ${r(p) === 1 ? 'child is' : 'children are'} left over. They need a boat too.`, eq(`${q(p)} + 1 = ${q(p) + 1}`)] }),
  })[p.ask]() });
  const W = { n: 11, by: 3, icon: 'shell' };
  return lesson({
    id: 'left', name: 'Some are left over', zh: '有余数的除法：装满几袋，还剩几个', minutes: 8, helps: ['mt_MCu_SNg_OW', 'enoughSeats'],
    card: ['#d9efd0', `<g fill="#fff" stroke="#1d2f3f" stroke-width="4"><circle cx="36" cy="54" r="22"/><circle cx="88" cy="54" r="22"/></g><g fill="#f2705a" stroke="#a52f20" stroke-width="2.5"><circle cx="28" cy="54" r="6"/><circle cx="44" cy="54" r="6"/><circle cx="80" cy="54" r="6"/><circle cx="96" cy="54" r="6"/><circle cx="134" cy="54" r="6"/></g>`],
    lines: {
      'watch-0': 'Here are eleven shells. Three go into every bag. How many bags can we fill?',
      'watch-1': 'We fill one bag, two bags, three bags. That is nine shells.',
      'watch-2': 'Two shells are left over. They are not enough for one more full bag.',
      'watch-3': 'We write it like this. Eleven divided by three is three, and two are left over.',
      'watch-4': 'What is left over is always less than one full bag. If there is more, go on and fill one more.',
      'watch-5': 'Now look out. Eleven children need boats, and three fit in each. The last two need a boat as well, so that makes four boats. Next, we will do some together.',
      'step-full': '*Fill the bags. *How many full bags do you get?',
      'err-one-more': 'There are not enough for that many. The last bag would not be full.',
      'err-one-fewer': 'There are still enough for one more. Go on.',
      'err-once': 'You took away just one group. Go on until there are not enough for one more.',
      'err-is-rest': 'That is how many are left over. How many full ones are there?',
      'err-times': 'That is more than we have. We put them into groups.',
      'err-full': 'Count up bag by bag. Stop before you have more than there are.',
      'help-full': 'Look at the picture. *Every big circle is a full bag. *Count them.',
      'told-full': 'This is how many full bags there are.',
      'step-rest': 'Those are in the bags now. *How many are left over?',
      'err-is-bags': 'That is how many bags are full. How many are not in a bag?',
      'err-missing': 'That many are missing for one more full bag. How many do we have?',
      'err-none': 'Count again how many are in the full bags. Is that all of them?',
      'err-rest': 'How many are in the full bags altogether? Take that away from all of them.',
      'help-rest': 'Look at the picture. *Count the ones that are not in a full bag.',
      'told-rest': 'These are left over. They are too few for one more bag.',
      'step-name': 'What are the two answers? *Put the right number under each name.',
      'err-in-one': 'That is how many go into one bag. We know that already.',
      'err-name': 'Look at the bags first. Then look at what is left.',
      'help-name': 'Look at the picture. *Count the full bags first. *Then count the ones outside.',
      'told-name': 'So many bags are full, and so many are left over.',
      'step-check': 'Now check it. *Put them all together again.',
      'err-no-rest': 'Those are only the ones in the bags. Add the ones that are left over.',
      'err-added': 'All the bags are the same, so first we need times. Then we add.',
      'err-check': 'Nothing was lost. How many did we start with?',
      'help-check': '*First count all that are in the full bags. *Then add the ones that are left over.',
      'told-check': 'We are back at the number we started with. So it is right.',
      'step-full-boats': 'Here, children sit in boats. *How many boats are full?',
      'help-boats': 'Look at the picture. *Every big circle is a full boat. *Count them.',
      'told-full-boats': 'This is how many boats are full. But some children are still waiting.',
      'step-all': 'Some children are still waiting. *How many boats do we need for all of them?',
      'err-behind': 'Then somebody has to stay behind. The ones left over need a boat, too.',
      'err-is-rest-boats': 'That is how many children are left over. How many boats is that in all?',
      'err-one-each': 'The children who are left over can share one boat.',
      'err-all': 'Count the full boats. Then add one boat for the ones left over.',
      'help-all': '*Count the full boats. Then think of the children who are left over.',
      'told-all': 'The full boats, and one more for the ones left over.',
      'alone': 'Now try one by yourself. Draw the bags in the box if you like.',
      'alone-next': 'Here is another one. Read what it asks for.',
      'alone-last': 'Here is the last one. Nobody should stay behind.',
      'end': 'All done for today. Tell a grown-up what to do with the ones left over, when children need boats.',
      'end-soon': 'Good try today. Put some small things into groups of three. Tell a grown-up what is left over.',
    },
    watch: [[() => pile(W), '11 shells, 3 in every bag'], [() => draw(P.plates(3, 3, P.ICONS.shell), 'Three full bags'), '3 full bags: 9 shells'], [() => bags(W), '2 are left over'], [() => bags(W) + `<p class="kit-line-sum">${eq('11 ÷ 3 = 3, 2 left over')}</p>`, '3 bags, 2 left over'], [() => draw(P.beside([P.titled(P.heap(2, 'shell'), 'left over', 110), P.titled(P.plates(1, 3, P.ICONS.shell), 'one full bag', 150)]), 'Two shells are less than one full bag'), '2 is less than 3'], [() => boats({ n: 11, by: 3 }, true), '3 full boats and 1 more: 4 boats']],
    questions: rng => {
      const icons = shuffleWith(Object.keys(NAME), rng);
      const some = (i, lo, hi, most, extra = () => true) => until(() => { const by = int(rng, 3, 6), k = int(rng, lo, hi), rest = int(rng, 1, by - 1), n = by * k + rest; return n <= most && k !== rest && k !== by && k + 1 !== rest && !(n === 11 && by === 3) && extra(by, k, rest) ? { n, by, icon: icons[i] } : null; });
      const first = some(0, 2, 4, 23), second = some(1, 2, 4, 23), third = some(2, 2, 4, 23);
      return {
        together: [{ ...first, steps: p => [full(p), rest(p)] }, { ...second, order: shuffleWith(['q', 'r', 'by'], rng), steps: p => [name(p), check(p)] }, { ...third, boats: true, steps: p => [seats(p), need(p)] }].map(p => ({ ...p, title: p.boats ? `${story.boats(p)} Everybody wants to go.` : story.bags(p) })),
        alone: [mine('left-alone', { ...some(3, 3, 5, 32), ask: 'rest' }), mine('left-alone-next', { ...some(0, 3, 6, 38), ask: 'full' }), mine('left-alone-last', { ...some(1, 3, 6, 38), ask: 'boats' })],
      };
    },
    small: (p, i, n) => { const by = n === 1 ? 2 : 5, k = n === 1 ? 3 : 2, all = by * k + 1; return i === 0 ? smallAsk(`${all} apples. Put ${by} in every bag. How many are left over?`, 1, [`${k} bags are full. That is ${by * k} apples.`, eq(`${all} − ${by * k} = 1`)], { pic: draw(P.heap(all, 'apple'), 'Apples in one pile') })
      : i === 1 ? smallAsk(`${all} apples. Put ${by} in every bag. How many bags are full?`, k, [`Count in ${by}s, and stop before ${all}: ${P.range(k, j => (j + 1) * by).join(', ')}.`], { pic: draw(P.heap(all, 'apple'), 'Apples in one pile') })
        : smallAsk(`${k} boats are full. 1 child is still waiting. How many boats do they need altogether?`, k + 1, ['The last child needs a boat, too.', eq(`${k} + 1 = ${k + 1}`)]); },
    tell: 'Tell a grown-up what to do with the ones left over, when children need boats.', tellSoon: 'Put some small things into groups of three. Tell a grown-up what is left over.',
    parent: ['分不完时，先看装满几袋，再看剩几个；剩下的一定比一袋少。坐船、坐车时剩下的人也要坐，所以要多算一条船。', '11 个人坐船，一条坐 3 个，要几条？为什么不是 3 条？', '要 4 条：3 条坐满是 9 个人，剩下 2 个人也要一条船。'],
  });
})();

const STARTS = (() => {
  const { P, pick, int, until, write, place, alone, draw, lesson, eq } = KIT;
  const time = n => { const s = String(n); return s.length > 2 ? `${s.slice(0, -2)}:${s.slice(-2)}` : s; }, at = t => P.digital(t), typed = t => (Math.floor(t / 60) % 12 || 12) * 100 + t % 60;
  const line = (points, jumps) => draw(P.hops(points, jumps), 'Going back from the end'), min = n => `${n} min`;
  // p: it ends at p.to and takes p.all minutes. over: the minutes after the full hour. rest: what is left to go back
  const parts = p => ({ hour: p.to - p.to % 60, over: p.to % 60, rest: p.all - p.to % 60, from: p.to - p.all });
  const back = (p, known) => { const { hour, over, rest, from } = parts(p); return line([known > 2 ? at(from) : '?', at(hour), at(p.to)], [known > 1 ? min(rest) : '?', known ? min(over) : '?']); };
  const toHour = p => { const { over } = parts(p); return write('starts-step-back', over, [[60 - over, 'starts-err-forward'], [p.all, 'starts-err-too-far'], [over + 5, 'starts-err-five'], [over - 5, 'starts-err-five']], 'starts-err-back', { sum: 'Minutes: ', help: 'starts-help-back', told: 'starts-told-back', look: (help, done) => back(p, done ? 1 : 0) + (help ? draw(P.clock(p.to, false, true), 'The clock at the end') : '') }); };
  const left = p => { const { over, rest } = parts(p); return write('starts-step-left', rest, [[p.all, 'starts-err-used'], [over, 'starts-err-first'], [p.all + over, 'starts-err-added']], 'starts-err-left', { sum: `${p.all} − ${over} = `, help: 'starts-help-left', told: 'starts-told-left', look: (help, done) => back(p, done ? 2 : 1) }); };
  const startSlips = p => { const { hour, rest, from } = parts(p), h = Math.floor(p.to / 60); return [[typed(p.to + p.all), 'starts-err-later'], [typed(hour), 'starts-err-stop'], [(h % 12 || 12) * 100 + from % 60, 'starts-err-same-hour'], [typed(from - from % 60) + rest, 'starts-err-from-hour'], [(h % 12 || 12) * 100 + rest, 'starts-err-from-hour']]; };
  const start = p => write('starts-step-start', typed(parts(p).from), startSlips(p), 'starts-err-start', { help: 'starts-help-start', told: 'starts-told-start', look: (help, done) => back(p, done ? 3 : 2) });
  // Lengths of time to put in order. [what it says, how many minutes]
  const LONG = [['half an hour', 30], ['45 minutes', 45], ['1 hour', 60], ['75 minutes', 75], ['an hour and a half', 90], ['100 minutes', 100], ['2 hours', 120]];
  const order = p => { const by = p.pick.map(i => LONG[i]).sort((a, b) => a[1] - b[1]); return place('starts-step-order', { chips: p.pick.map(i => LONG[i][0]), slots: [['a', 'shortest'], ['b', 'in the middle'], ['c', 'longest']], want: { a: [by[0][0]], b: [by[1][0]], c: [by[2][0]] } }, chip => /hour/.test(chip) ? 'starts-err-hours' : 'starts-err-minutes', 'starts-err-hours', { help: 'starts-help-order', told: 'starts-told-order', look: (help, done) => help || done ? `<p class="kit-line-sum">${by.map(([t, m]) => /hour/.test(t) ? `${t}: ${m} minutes` : '').filter(Boolean).join('<br>')}</p>` : '' }); };
  const mine = (say, p) => ({ ...p, step: () => {
    if (p.kind === 'change') { const all = 60 + p.more; return alone(say, `${p.what} takes 1 hour and ${p.more} minutes. How many minutes is that altogether?`, all, [[100 + p.more, 'starts-err-hundred'], [1 + p.more, 'starts-err-one'], [60, 'starts-err-forgot'], [p.more, 'starts-err-hour-gone']], 'starts-err-change', { unit: ' minutes', help: 'starts-help-change', told: 'starts-told-change', noPad: true, explain: ['1 hour is 60 minutes.', eq(`60 + ${p.more} = ${all}`)] }); }
    const { hour, over, rest, from } = parts(p);
    return alone(say, `${p.what} ${p.all} minutes. ${p.kind === 'leave' ? `It has to be over at ${at(p.to)}.` : `It ends at ${at(p.to)}.`} When does it start?`, typed(from), startSlips(p), 'starts-err-start', { help: 'starts-help-start', told: 'starts-told-start', look: (help, done) => help ? back(p, done ? 3 : 2) : '', explain: [`Back from ${at(p.to)} to ${at(hour)}: ${over} minutes.`, `${eq(`${p.all} − ${over} = ${rest}`)}, so go back ${rest} more.`, `It starts at ${at(from)}.`] });
  } });
  return lesson({
    id: 'starts', name: 'When did it start?', zh: '倒着算时间：什么时候开始的', write: time, minutes: 8, helps: ['time', 'mt_4emC463IyW', 'mt_4m8BimI4G5', 'mt_iQYPw8bMfN'],
    card: ['#e6dcf0', `<circle cx="120" cy="44" r="25" fill="#fffdf8" stroke="#1d2f3f" stroke-width="4"/><path d="M120 44V28M120 44L131 50" stroke="#1d2f3f" stroke-width="4" stroke-linecap="round"/>${KIT.text(38, 56, '?', 40)}<path d="M118 80Q80 108 40 80m1 14l-1 -14l14 -1" fill="none" stroke="#b4501a" stroke-width="5"/>`],
    lines: {
      'watch-0': 'A film ends at four twenty. It is forty-five minutes long. When did it start?',
      'watch-1': 'We go back. First back to the full hour. From four twenty to four o\'clock is twenty minutes.',
      'watch-2': 'The film is forty-five minutes long, and we went back twenty. So there are twenty-five left.',
      'watch-3': 'Twenty-five minutes before four o\'clock, it is three thirty-five. That is when the film started.',
      'watch-4': 'Now check it. Start at three thirty-five and go on. Twenty-five minutes, and then twenty. We are back at the end.',
      'watch-5': 'An hour is sixty minutes. So half an hour is thirty minutes, and one hour and a half is ninety. Next, we will do some together.',
      'step-back': '*Go back to the full hour first. *How many minutes is that?',
      'err-forward': 'That is how long it is to the next hour. But we want to go back.',
      'err-too-far': 'That is how long it takes altogether. First go back only to the full hour.',
      'err-five': 'You are five minutes out. Count in fives once more.',
      'err-back': 'At the full hour there are zero minutes. How many are there at the end?',
      'help-back': 'Look at the clock. *Count in fives from the twelve to the long hand.',
      'told-back': 'This is the first jump back, to the full hour.',
      'step-left': 'Those minutes are done. *How many minutes do we still have to go back?',
      'err-used': 'That is how long it takes altogether. We went back some of it already.',
      'err-first': 'That is the jump we have done. How much is still left?',
      'err-added': 'We are using the minutes up, so take away.',
      'err-left': 'Start with all the minutes. Take away the first jump.',
      'help-left': '*Take the first jump away from all the minutes.',
      'told-left': 'These minutes come before the full hour.',
      'step-start': '*So when did it start? Write the hour, and then the minutes.',
      'err-later': 'You went on, and not back. It started before it ended.',
      'err-stop': 'That is the full hour. *Some minutes are left. *Go back once more.',
      'err-same-hour': 'The minutes are right. But before the full hour, it is still the hour before.',
      'err-from-hour': 'Do not go on from the full hour. Go back from it.',
      'err-start': 'Start at the full hour. Then go back the minutes that are left.',
      'help-start': 'Look at the two jumps. *Go back from the full hour, in fives.',
      'told-start': 'This is when it started.',
      'step-order': 'Which one takes the longest? *Put them in order.',
      'err-hours': 'One of them is written in hours. How many minutes is that?',
      'err-minutes': 'Change the hours into minutes first. Then look at the numbers again.',
      'help-order': 'Now they are all in minutes. *Start with the smallest number.',
      'told-order': 'In minutes, you can see which one is longer.',
      'alone': 'Now try one by yourself. *Draw the jumps in the box. *Go back to the full hour first.',
      'alone-next': 'Here is another one. It has to be over in time.',
      'alone-last': 'Here is the last one. How many minutes are in one hour?',
      'err-hundred': 'An hour has only sixty minutes, not a hundred.',
      'err-one': 'One hour is not one minute. How many minutes are in it?',
      'err-forgot': 'That is just the hour. Add the minutes, too.',
      'err-hour-gone': 'Those are just the minutes. The hour has to go in, too.',
      'err-change': 'Change the hour into minutes. Then add the rest.',
      'help-change': 'One hour is sixty minutes. *Add the other minutes to it.',
      'told-change': 'Sixty minutes for the hour, and then the rest.',
      'end': 'All done for today. Tell a grown-up how you go back from the end to the start.',
      'end-soon': 'Good try today. Tell a grown-up how many minutes are in half an hour.',
    },
    watch: [[() => line(['?', '4:20'], ['45 min']), 'It ends at 4:20'], [() => line(['?', '4:00', '4:20'], ['?', '20 min']), 'Back to 4:00: 20 minutes'], [() => line(['?', '4:00', '4:20'], ['25 min', '20 min']), '45 − 20 = 25'], [() => line(['3:35', '4:00', '4:20'], ['25 min', '20 min']), 'It started at 3:35'], [() => line(['3:35', '4:00', '4:20'], ['25 min', '20 min']), '25 + 20 = 45'], [() => `<p class="kit-big">${eq('1 hour = 60 minutes')}</p>`, 'Half an hour is 30 minutes']],
    questions: rng => {
      const h = shuffleWith([2, 3, 4, 5, 6, 7, 8, 9, 10], rng), tos = [], some = i => until(() => { const over = pick(rng, [5, 10, 15, 20, 25]), rest = pick(rng, [10, 15, 20, 25, 30, 35]), all = over + rest; return over !== rest && all >= 25 && all < 60 && all !== 60 - over && !(h[i] === 4 && over === 20) ? { to: h[i] * 60 + over, all } : null; });
      const one = some(0), two = some(1), THING = [['A film', 'takes'], ['A swim lesson', 'takes'], ['A ball game', 'takes'], ['A puppet show', 'takes']], what = shuffleWith(THING, rng).map(x => x.join(' ')), jobs = shuffleWith(['A bus trip takes', 'The cake has to bake for', 'A walk to the beach takes', 'Cleaning the hen house takes'], rng);
      const picks = until(() => { const s = shuffleWith([0, 1, 2, 3, 4, 5, 6], rng).slice(0, 3), t = s.map(i => LONG[i][0]); return t.some(x => /hour/.test(x)) && t.some(x => /minutes/.test(x)) ? s : null; });
      return {
        together: [{ ...one, title: `It ends at ${at(one.to)} and takes ${one.all} minutes.`, steps: p => [toHour(p), left(p), start(p)] }, { pick: picks, title: 'How long is it?', steps: p => [order(p)] }, { ...two, title: `It ends at ${at(two.to)} and takes ${two.all} minutes.`, steps: p => [left(p), start(p)] }],
        alone: [mine('starts-alone', { ...some(2), kind: 'ends', what: what[0] }), mine('starts-alone-next', { ...some(3), kind: 'leave', what: jobs[0] }), mine('starts-alone-last', { kind: 'change', more: pick(rng, [5, 10, 15, 20, 25, 35]), what: pick(rng, ['A train trip', 'A football game', 'The big film', 'Baking bread', 'A hike', 'The school play', 'Painting the shed']) })],
      };
    },
    small: (p, i, n) => { if (p.kind === 'change') return n === 1 ? smallAsk('How many minutes are in 1 hour?', 60, ['The long hand goes all the way around. Count in fives: 12 times.'], { unit: ' minutes' }) : smallAsk('How many minutes are in half an hour?', 30, ['Half of 60.', eq('60 − 30 = 30')], { unit: ' minutes' });
      const { hour, over, rest } = parts(p); return n === 1 ? smallAsk(`It is ${at(p.to)}. How many minutes ago was it ${at(hour)}?`, over, ['Count in fives from the 12 to the long hand.'], { unit: ' minutes', pic: draw(P.clock(p.to % 720, false, true), 'A clock') }) : smallAsk(`What time is it ${rest} minutes before ${at(hour)}?`, typed(hour - rest), [`It is the hour before. Go back from 60: ${eq(`60 − ${rest} = ${60 - rest}`)}.`, `So the time is ${at(hour - rest)}.`]); },
    tell: 'Tell a grown-up how you go back from the end to the start.', tellSoon: 'Tell a grown-up how many minutes are in half an hour.',
    parent: ['知道什么时候结束、用了多久，倒着算开始：先退到整点，再退剩下的分钟。1 小时是 60 分钟，不是 100。', '电影 4 点 20 结束，放了 45 分钟，几点开始的？', '先退 20 分钟到 4 点，还剩 25 分钟，再退到 3 点 35。'],
  });
})();

const EQUAL = (() => {
  const { P, pick, int, until, write, place, alone, eq, lesson } = KIT;
  const GAP = '<span class="kit-gap">?</span>', big = text => `<p class="kit-big">${eq(text)}</p>`, bare = p => p.text.replace('□', GAP);
  // One side is all there, so work it out first. p: { text, a, sign, b, c, how, want }: a sign b is the full side; c is the number that stands next to the gap. how: + when the gap is added to c, − when c is taken away from the gap
  const side = p => p.sign === '+' ? p.a + p.b : p.a - p.b, both = p => `${p.a} ${p.sign} ${p.b}`;
  const make = (rng, sign, how, lo, hi, first) => until(() => { const a = int(rng, lo, hi), b = int(rng, 2, sign === '+' ? hi : a - 3), full = sign === '+' ? a + b : a - b, c = int(rng, 2, how === '+' ? full - 1 : hi), want = how === '+' ? full - c : full + c; if (want < 2 || full < 5 || want === full || c === a || c === b || want === a || want === b || want === c || want > 99) return null;
    const other = how === '+' ? pick(rng, [`□ + ${c}`, `${c} + □`]) : `□ − ${c}`, whole = `${a} ${sign} ${b}`; return { a, sign, b, c, how, want, text: first ? `${whole} = ${other}` : `${other} = ${whole}` }; });
  const slips = p => { const s = side(p); return [[s, 'equal-err-answer'], [p.how === '+' ? s + p.c : s - p.c, p.how === '+' ? 'equal-err-all' : 'equal-err-back'], [p.want + 1, 'equal-err-close'], [p.want - 1, 'equal-err-close']]; };
  const GAPS = p => p.how === '+' ? { help: 'equal-help-gap', told: 'equal-told-gap' } : { help: 'equal-help-took', told: 'equal-told-gap' };
  const hint = p => `<p class="kit-line-sum">${eq(p.how === '+' ? `${p.c} + ? = ${side(p)}` : `? − ${p.c} = ${side(p)}`)}</p>`;
  const full = p => write('equal-step-side', side(p), [[p.sign === '+' ? p.a - p.b : p.a + p.b, 'equal-err-sign'], [side(p) + p.c, 'equal-err-too-much'], [side(p) + 1, 'equal-err-close'], [side(p) - 1, 'equal-err-close']], 'equal-err-side', { sum: `${both(p)} = `, help: 'equal-help-side', told: 'equal-told-side', look: () => big(bare(p)) });
  const gap = p => write('equal-step-gap', p.want, slips(p), 'equal-err-gap', { ...GAPS(p), look: (help, done) => big(done ? p.text.replace('□', p.want) : bare(p)) + (help && !done ? hint(p) : '') });
  const sort = p => { const chips = p.sums.map(s => s[0]); return place('equal-step-sort', { chips, slots: [['yes', 'the same'], ['no', 'not the same']], want: { yes: p.sums.filter(s => s[1]).map(s => s[0]), no: p.sums.filter(s => !s[1]).map(s => s[0]) }, one: false, need: 4 }, chip => p.sums.find(s => s[0] === chip)[1] ? 'equal-err-same' : 'equal-err-not', 'equal-err-same', { help: 'equal-help-sort', told: 'equal-told-sort' }); };
  const mine = (say, p) => ({ ...p, step: () => alone(say, 'What number is missing?', p.want, slips(p), 'equal-err-gap', { ...GAPS(p), look: help => big(bare(p)) + (help ? hint(p) : ''), explain: [`One side is all there: ${eq(`${both(p)} = ${side(p)}`)}`, p.how === '+' ? eq(`${p.c} + ${p.want} = ${side(p)}`) : eq(`${p.want} − ${p.c} = ${side(p)}`), eq(p.text.replace('□', p.want))] }) });
  return lesson({
    id: 'equal', name: 'Both sides the same', zh: '等号：两边一样多，补上缺的数', minutes: 7, helps: ['mt_oIzycTBeE4', 'mt_ezc2m_0dzN', 'mt_ehGS_uVSJv'],
    card: ['#fdeeb5', `<path d="M80 34V86M56 90H104" stroke="#1d2f3f" stroke-width="5" stroke-linecap="round"/><path d="M26 40H134" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><g fill="#9bd3ee" stroke="#1d2f3f" stroke-width="3"><path d="M10 58H58L50 72H18ZM102 58H150L142 72H110Z"/></g>${KIT.text(34, 54, '7+5', 20)}${KIT.text(126, 54, '4+?', 20)}`],
    lines: {
      'watch-0': 'This sign does not say, here comes the answer. It says, both sides are the same.',
      'watch-1': 'Seven and five is twelve. So both sides are the same.',
      'watch-2': 'You can turn it around, too. Twelve is the same as seven and five.',
      'watch-3': 'Here a number is missing. This side is all there, so work it out first. It is twelve.',
      'watch-4': 'So the other side has to be twelve as well. Four and what makes twelve? It is eight.',
      'watch-5': 'It is the same with take away. First work out the side that is all there. Next, we will do some together.',
      'step-sort': 'Are both sides the same? *Put each one in its place.',
      'err-same': 'Work out both sides. They are the same, even if the sum stands on the other side.',
      'err-not': 'Work out both sides. One of them is more than the other.',
      'help-sort': '*Cover one side with your hand, and work out the other. Then change over.',
      'told-sort': 'Here is where they belong.',
      'step-side': 'One number is missing. *First work out the side that is all there.',
      'err-sign': 'Look at the sign again. Do we add or take away?',
      'err-too-much': 'Only work out this one side. The other number belongs to the other side.',
      'err-close': 'You are very close. Work it out once more.',
      'err-side': 'Only look at these two numbers. *Work it out step by step.',
      'help-side': 'Tens first, and then ones. *Try it once more.',
      'told-side': 'This is what the full side makes. The other side has to be the same.',
      'step-gap': '*Now the other side has to make the same. *What is missing?',
      'err-answer': 'That is what the whole side makes. But there is a number on that side already.',
      'err-all': 'You added all of them. The two sides have to be the same.',
      'err-back': 'Some was taken away, and that is what is left. So there was more before.',
      'err-gap': '*Put your number in the gap. Work out both sides. Are they the same?',
      'help-gap': 'Start at the number that you know. *Count up to what the other side makes.',
      'help-took': 'Some was taken away. *Put it back, and you have what was there before.',
      'told-gap': 'Now both sides are the same.',
      'alone': 'Now try one by yourself. First work out the side that is all there.',
      'alone-next': 'Here is another one. Here something is taken away.',
      'alone-last': 'Here is the last one, with bigger numbers. Both sides have to be the same.',
      'end': 'All done for today. Tell a grown-up what the equals sign means.',
      'end-soon': 'Good try today. Ask a grown-up to make two groups with you, with the same number in each.',
    },
    watch: [[() => big('='), 'Both sides are the same'], [() => big('7 + 5 = 12'), '12 on this side, 12 on that side'], [() => big('12 = 7 + 5'), 'Turned around, still the same'], [() => big(`7 + 5 = 4 + ${GAP}`), '7 + 5 = 12'], [() => big('7 + 5 = 4 + 8'), '12 on both sides'], [() => big(`15 − 6 = 2 + ${GAP}`), 'First: 15 − 6 = 9']],
    questions: rng => {
      const sums = until(() => { const [a, b, c, d] = P.range(4, () => int(rng, 2, 8)), [e, f, g] = P.range(3, () => int(rng, 2, 8)), list = [[`${a + b} = ${a} + ${b}`, true], [`${c} + ${d} = ${c + d - 1} + 1`, true], [`${e} + ${f} = ${e + f} + 1`, false], [`${g + 3} = ${g} + 4`, false]]; return new Set([a + b, c + d, e + f, g + 3]).size === 4 && c + d > 4 && a !== b ? list : null; });
      const own = [make(rng, '+', '+', 3, 9, true), make(rng, '+', '−', 3, 9, false), make(rng, '+', '+', 11, 40, rng() < .5)];
      return {
        together: [{ sums: shuffleWith(sums, rng), title: 'The same, or not?', steps: p => [sort(p)] }, { ...make(rng, '+', '+', 3, 9, true), title: 'Both sides the same', steps: p => [full(p), gap(p)] }, { ...make(rng, '−', '+', 9, 18, true), title: 'Now with take away', steps: p => [full(p), gap(p)] }],
        alone: own.map((p, i) => mine(['equal-alone', 'equal-alone-next', 'equal-alone-last'][i], p)),
      };
    },
    small: (p, i, n) => { const s = n === 1 ? side(p) : 10, c = n === 1 ? p.c : 4; return p.how === '−' ? smallAsk(`I take away ${c}. Now I have ${s}. How many did I have before?`, s + c, [`Put the ${c} back.`, eq(`${s} + ${c} = ${s + c}`)]) : i === 2 && n === 1 ? smallAsk(both(p), s, ['Tens first, and then ones.', eq(`${both(p)} = ${s}`)], { sum: `${both(p)} = ` }) : smallAsk(`${c} and how many more make ${s}?`, s - c, [`Start at ${c}, and count up to ${s}.`, eq(`${c} + ${s - c} = ${s}`), `So ${s - c} more make ${s}.`]); },
    tell: 'Tell a grown-up what the equals sign means.', tellSoon: 'Ask a grown-up to make two groups with you, with the same number in each.',
    parent: ['等号的意思是「两边一样多」，不是「答案写这里」。缺一个数时，先算齐全的那一边，再看另一边还差多少。', '7 + 5 = 4 + ？，问号是几？为什么不是 12？', '7 加 5 是 12，另一边也要是 12，4 再加 8 才是 12。'],
  });
})();
if (typeof module !== 'undefined') module.exports = { UNITS, LEFT, STARTS, EQUAL };
