// Seven more small lessons: stories with a number too many, what a divide sum means, add and take away as a team, a scale with two sides, a jug, about how many, and the calendar. How they are written: lesson-kit.js.
if (typeof module !== 'undefined') globalThis.KIT = require('./lesson-kit.js');

const NEEDED = (() => {
  const { P, pick, int, until, write, choose, alone, eq, lesson } = KIT;
  const DO = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b }, OTHER = { '+': '−', '−': '+' };
  // p: { kind, who, thing, a, b, c, x }. First a and b, then what comes out and c. x is true, but nobody needs it
  const KIND = {
    packs: { first: '×', then: '+', text: p => `${p.who} buys ${p.a} packs of ${p.thing}. There are ${p.b} in every pack. One pack costs $${p.x}. ${p.who} has ${p.c} ${p.thing} at home already. How many ${p.thing} does ${p.who} have now?`, facts: p => ({ a: `${p.a} packs`, b: `${p.b} in a pack`, x: `$${p.x} a pack`, c: `${p.c} at home` }) },
    come: { first: '+', then: '−', text: p => `${p.who} is ${p.x} years old and has ${p.a} ${p.thing}. ${p.who} finds ${p.b} more and gives ${p.c} away. How many ${p.thing} does ${p.who} have now?`, facts: p => ({ x: `${p.x} years old`, a: `has ${p.a}`, b: `finds ${p.b}`, c: `gives ${p.c}` }) },
    pay: { first: '×', then: '−', text: p => `${p.who} buys ${p.a} books. Each book costs $${p.b} and has ${p.x} pages. ${p.who} pays with $${p.c}. How many dollars does ${p.who} get back?`, facts: p => ({ a: `${p.a} books`, b: `$${p.b} each`, x: `${p.x} pages`, c: `pays $${p.c}` }) },
  };
  const k = p => KIND[p.kind], one = p => DO[k(p).first](p.a, p.b), two = p => p.kind === 'pay' ? p.c - one(p) : DO[k(p).then](one(p), p.c);
  const firstSum = p => `${p.a} ${k(p).first} ${p.b}`, thenSum = p => p.kind === 'pay' ? `${p.c} − ${one(p)}` : `${one(p)} ${k(p).then} ${p.c}`;
  const boxes = (p, gone) => `<div class="kit-boxes">${Object.entries(k(p).facts(p)).map(([key, words]) => `<span class="${gone && key === 'x' ? 'out' : ''}">${words}</span>`).join('')}</div>`;
  const near = want => [[want + 1, 'needed-err-close'], [want - 1, 'needed-err-close'], [want + 10, 'needed-err-close'], [want - 10, 'needed-err-close']];
  const spare = p => choose('needed-step-spare', Object.entries(k(p).facts(p)), 'x', [], 'needed-err-need', { help: 'needed-help-spare', told: 'needed-told-spare', look: () => '' });
  const first = p => write(`needed-step-${p.kind}`, one(p), [k(p).first === '×' ? [p.a + p.b, 'needed-err-groups'] : [p.a - p.b, 'needed-err-way'], [p.a, 'needed-err-given'], [p.b, 'needed-err-given'], ...near(one(p))], 'needed-err-first', { sum: `${firstSum(p)} = `, help: k(p).first === '×' ? 'needed-help-groups' : 'needed-help-parts', told: 'needed-told-first', look: () => boxes(p, true) });
  const slips = p => [[one(p), 'needed-err-stop'], [p.kind === 'pay' ? p.c + one(p) : DO[OTHER[k(p).then]](one(p), p.c), 'needed-err-way'], [p.a + p.b + p.c + p.x, 'needed-err-everything'], ...near(two(p))];
  const then = p => write(`needed-then-${p.kind}`, two(p), slips(p), 'needed-err-then', { sum: `${thenSum(p)} = `, help: 'needed-help-parts', told: 'needed-told-then', look: () => `<p class="kit-line-sum">${eq(`${firstSum(p)} = ${one(p)}`)}</p>` });
  const whole = p => ({ ...p, title: k(p).text(p), steps: p => [spare(p), first(p), then(p)] });
  const mine = (say, p) => ({ ...p, step: () => alone(say, k(p).text(p), two(p), slips(p), 'needed-err-steps', { help: 'needed-help-steps', told: 'needed-told-then', look: help => help ? `${boxes(p, true)}<p class="kit-line-sum">${eq(`${firstSum(p)} = ?`)}</p>` : '', explain: [`We do not need “${k(p).facts(p).x}”.`, `First: ${eq(`${firstSum(p)} = ${one(p)}`)}`, `Then: ${eq(`${thenSum(p)} = ${two(p)}`)}`] }) });
  const W = { kind: 'packs', who: 'Ruby', thing: 'stickers', a: 3, b: 5, c: 4, x: 2 };
  return lesson({
    id: 'needed', name: 'A number too many', zh: '两步应用题：找出用不到的数', minutes: 9, helps: ['busStop', 'mt_AR-K72OIIO', 'mt_CDa5AVakLE', 'mt_p-nbe0w_lf', 'mt_Zdv-b-iW5K'],
    card: ['#dfe9c8', `<g fill="#fff" stroke="#1d2f3f" stroke-width="4"><rect x="20" y="36" width="34" height="36" rx="7"/><rect x="63" y="36" width="34" height="36" rx="7"/><rect x="106" y="36" width="34" height="36" rx="7"/></g>${KIT.text(37, 63, '3', 26)}${KIT.text(80, 63, '5', 26)}${KIT.text(123, 63, '2', 26)}<path d="M104 78L142 30" stroke="#b4501a" stroke-width="5" stroke-linecap="round"/>`],
    lines: {
      'watch-0': 'Ruby buys three packs of stickers. There are five in every pack. One pack costs two dollars. Ruby has four stickers at home already. How many stickers does Ruby have now?',
      'watch-1': 'There are four numbers in this story. Do we need them all? Read the question at the end. It asks for stickers.',
      'watch-2': 'Two dollars is about money. It is true, but it does not help us. So we cross it out.',
      'watch-3': 'We cannot find the answer in just one step. First, how many stickers are in the packs? Three times five is fifteen.',
      'watch-4': 'Then we add the four from home. Fifteen and four make nineteen.',
      'watch-5': 'So read the question, cross out what you do not need, and go step by step. Next, we will do some together.',
      'step-spare': 'Read the question at the end. *Which number do we not need?',
      'err-need': 'We need that one for the answer. Which number is about something else?',
      'help-spare': 'Read only the last sentence. Which number has nothing to do with it?',
      'told-spare': 'This number is true, but it does not help us.',
      'step-packs': '*First, how many are in all the packs?',
      'step-come': '*First, some more come. *How many is that?',
      'step-pay': '*First, how much do all the books cost?',
      'then-packs': '*Now add the ones from home.',
      'then-come': 'Now some go away. *How many are left?',
      'then-pay': 'Now we pay. *How much money comes back?',
      'err-groups': 'You added. But there are equal groups, so we need times.',
      'err-way': 'Read the story again. Does it get more or less?',
      'err-given': 'That number is in the story already. Work out the sum.',
      'err-close': 'You are very close. Work it out once more.',
      'err-first': 'Look at the two numbers in the sum. Work it out in easy parts.',
      'help-groups': 'Count the groups one by one. Add the same number every time.',
      'help-parts': 'Work out the tens first. Then the ones.',
      'told-first': 'That is the first step. We are not done yet.',
      'err-stop': 'That is only the first step. What happens after that in the story?',
      'err-everything': 'You put all the numbers together. Which one do we not need?',
      'err-then': 'Take the answer from the first step. What do we do with it now?',
      'told-then': 'Here is the answer, after two steps.',
      'alone': 'Now try one by yourself. Find the number that we do not need.',
      'alone-next': 'Here is another one. What do we have to know first?',
      'alone-last': 'Here is the last one. Go step by step.',
      'err-steps': 'Go step by step. What do we have to know first?',
      'help-steps': 'Here is the first step. *Work it out. *Then do the second one.',
      'end': 'All done for today. Tell a grown-up how you find a number that you do not need.',
      'end-soon': 'Good try today. Tell a grown-up a story with two steps.',
    },
    watch: [[() => `<p class="share-title small">${KIND.packs.text(W)}</p>`, 'Read all of it.'], [() => boxes(W), 'The question asks for stickers.'], [() => boxes(W, true), 'We do not need the $2.'], [() => `${boxes(W, true)}<p class="kit-big">${eq('3 × 5 = 15')}</p>`, 'First step'], [() => `${boxes(W, true)}<p class="kit-big">${eq('15 + 4 = 19')}</p>`, 'Second step'], [() => `<p class="kit-big">${eq('3 × 5 = 15')}</p><p class="kit-big">${eq('15 + 4 = 19')}</p>`, 'Two steps']],
    questions: rng => {
      const names = shuffleWith(LESSON_NAMES, rng), things = shuffleWith(['stickers', 'cards', 'marbles', 'beads', 'shells', 'stamps'], rng), all = p => new Set([p.a, p.b, p.c, p.x]).size === 4;
      const packs = i => until(() => { const p = { kind: 'packs', who: names[i], thing: things[i], a: int(rng, 3, 6), b: int(rng, 4, 9), c: int(rng, 6, 19), x: int(rng, 2, 9) }; return all(p) ? p : null; });
      const come = i => until(() => { const p = { kind: 'come', who: names[i], thing: things[i], a: int(rng, 24, 58), b: int(rng, 12, 27), c: int(rng, 11, 24), x: int(rng, 7, 9) }; return all(p) ? p : null; });
      const pay = i => until(() => { const p = { kind: 'pay', who: names[i + 2], thing: '', a: int(rng, 3, 5), b: int(rng, 6, 9), c: pick(rng, [50, 100]), x: int(rng, 3, 9) * 10 + 4 }; return all(p) && one(p) < p.c ? p : null; });
      return { together: [whole(packs(0)), whole(come(1)), whole(pay(2))], alone: [mine('needed-alone', packs(3)), mine('needed-alone-next', come(4)), mine('needed-alone-last', pay(5))] };
    },
    tell: 'Tell a grown-up how you find a number that you do not need.', tellSoon: 'Tell a grown-up a story with two steps.',
    parent: ['应用题先读最后问什么，把用不到的数划掉，再一步一步算。第一步的得数还不是答案。', '随便讲一个有多余数字的故事，问：「哪个数用不到？先算什么？」', '能说出哪个数跟问题没关系，也能说出先算什么、再算什么。'],
  });
})();

const DIVIDE = (() => {
  const { P, pick, int, until, write, choose, alone, draw, eq, lesson } = KIT;
  const NAME = { apple: 'apples', star: 'stars', shell: 'shells', flower: 'flowers', fish: 'fish' };
  // p: { n things, by, icon, bags }. bags: by is how many go into each group. Else it is how many groups there are
  const each = p => p.bags ? p.by : p.n / p.by, groups = p => p.n / each(p), want = p => p.n / p.by, sum = p => `${p.n} ÷ ${p.by}`;
  const pile = (n, icon) => draw(P.heap(n, icon), 'Things in one pile'), grouped = p => draw(P.plates(groups(p), each(p), P.ICONS[p.icon]), 'The things in equal groups');
  const story = p => p.bags ? `${p.n} ${NAME[p.icon]} go into bags. There are ${p.by} in every bag. How many bags are there?` : `${p.n} ${NAME[p.icon]} are shared by ${p.by} children. How many does each child get?`;
  const slips = p => [[p.n - p.by, 'divide-err-minus'], [p.n * p.by, 'divide-err-times'], [p.n + p.by, 'divide-err-times'], [want(p) + 1, 'divide-err-close'], [want(p) - 1, 'divide-err-close'], [p.by, 'divide-err-same']];
  const ask = p => choose('divide-step-ask', [['each', 'how many in each group'], ['groups', 'how many groups']], p.bags ? 'groups' : 'each', [], p.bags ? 'divide-err-each' : 'divide-err-groups', { help: 'divide-help-ask', told: 'divide-told-ask', look: () => pile(p.n, p.icon) });
  const help = p => ({ help: p.bags ? 'divide-help-bags' : 'divide-help-share', told: p.bags ? 'divide-told-bags' : 'divide-told-share', look: (help, done) => help || done ? grouped(p) : pile(p.n, p.icon) });
  const work = p => write(p.bags ? 'divide-step-bags' : 'divide-step-share', want(p), slips(p), 'divide-err-work', { ...help(p), sum: `${sum(p)} = ` });
  const check = p => write('divide-step-check', p.n, [[groups(p) + each(p), 'divide-err-added'], [p.n + 1, 'divide-err-close-all'], [p.n - 1, 'divide-err-close-all']], 'divide-err-check', { sum: `${groups(p)} × ${each(p)} = `, help: 'divide-help-check', told: 'divide-told-check', look: () => grouped(p) });
  const match = p => { const t = NAME[p.icon], all = { right: p.bags ? `${p.n} ${t}, with ${p.by} in every bag` : `${p.n} ${t}, shared by ${p.by} children`, more: `${p.n} ${t}, and then ${p.by} more`, lots: `${p.n} bags, with ${p.by} ${t} in each`, gone: `${p.n} ${t}, and ${p.by} get lost` };
    return choose('divide-step-match', p.order.map(k => [k, all[k]]), 'right', [['more', 'divide-err-more'], ['lots', 'divide-err-lots'], ['gone', 'divide-err-gone']], 'divide-err-more', { help: 'divide-help-match', told: 'divide-told-match', wide: true, look: () => '' }); };
  const table = p => write('divide-step-sum', want(p), slips(p), 'divide-err-work', { sum: `${sum(p)} = `, help: 'divide-help-jumps', told: 'divide-told-jumps', look: (help, done) => help || done ? grouped(p) : '' });
  const mine = (say, p, text, more) => ({ ...p, step: () => alone(say, text, want(p), slips(p), 'divide-err-work', { ...help(p), look: help => help ? grouped(p) : '', ...more, explain: [p.bags ? `Every group has ${p.by}. How many groups? ${want(p)}.` : `There are ${p.by} equal groups. Each one has ${want(p)}.`, eq(`${sum(p)} = ${want(p)}`), `Check: ${eq(`${groups(p)} × ${each(p)} = ${p.n}`)}`] }) });
  const W = { n: 12, by: 3, icon: 'shell' }, WB = { ...W, bags: true };
  return lesson({
    id: 'divide', name: 'What does divide mean?', zh: '除法的意思：平均分，和分成几组', minutes: 8, helps: ['divide', 'mt_iNdrM2-oJf'],
    card: ['#fde0d6', `<circle cx="42" cy="56" r="25" fill="#fff" stroke="#1d2f3f" stroke-width="4"/><circle cx="118" cy="56" r="25" fill="#fff" stroke="#1d2f3f" stroke-width="4"/><g fill="#f2705a" stroke="#a52f20" stroke-width="2.5"><circle cx="33" cy="56" r="7"/><circle cx="51" cy="56" r="7"/><circle cx="109" cy="56" r="7"/><circle cx="127" cy="56" r="7"/></g>${KIT.text(80, 65, '÷', 34)}`],
    lines: {
      'watch-0': 'Here are twelve shells. We want to make equal groups. There are two ways to ask.',
      'watch-1': 'The first way is to share. Three children share the shells. One for you, one for you, one for you, until nothing is left.',
      'watch-2': 'Each child gets four. Twelve divided by three is four. Here, three is the number of groups.',
      'watch-3': 'Now the second way. We have twelve shells again. This time, we put three shells into every bag.',
      'watch-4': 'We fill one bag after the other. We can fill four bags. Here, three is the number in each group.',
      'watch-5': 'It is the same sum both times. So always ask, do I know how many groups, or how many in each group? Next, we will do some together.',
      'step-ask': 'Read the story. *What do we want to find out?',
      'err-each': 'The story tells us how many go into each group. So what do we not know yet?',
      'err-groups': 'The story tells us how many groups there are. So what do we not know yet?',
      'help-ask': 'Find the second number in the story. What does it count?',
      'told-ask': 'This is what the story asks for.',
      'step-share': 'Now share them all. *How many does each child get?',
      'step-bags': 'Now fill the bags. *How many bags do we need?',
      'err-minus': 'You took some away just once. Go on until nothing is left.',
      'err-times': 'That is more than we have. We only put things into groups.',
      'err-close': 'You are very close. Every group must have the same number, and nothing is left over.',
      'err-same': 'That number is in the story already. What do we want to find out?',
      'err-work': 'Make equal groups until nothing is left over.',
      'help-share': 'Look at the picture. *Every child has the same. *Count what one child has.',
      'help-bags': 'Look at the picture. *Every circle is one bag. *Count the bags.',
      'told-share': 'Here is what each child gets.',
      'told-bags': 'Here is how many bags there are.',
      'step-check': 'Now check it. *Put all the groups together again. *How many are there?',
      'err-added': 'You added the two numbers. There are equal groups, so we need times.',
      'err-close-all': 'You are very close. Count group by group.',
      'err-check': 'Nothing was lost and nothing was added. How many did we start with?',
      'help-check': 'Look at the story. It has to be the number that we started with.',
      'told-check': 'We are back at the number we started with. So our answer is right.',
      'step-match': 'Look at the divide sum. *Which story goes with it?',
      'err-more': 'Some more come in that story. Divide means that we make equal groups.',
      'err-lots': 'There are many bags already in that story. It is a times story.',
      'err-gone': 'Some go away in that story. But nobody makes equal groups.',
      'help-match': 'The first number is everything we have. Which story makes equal groups out of it?',
      'told-match': 'This story makes equal groups, so it is a divide story.',
      'step-sum': 'Good. *Now work it out.',
      'help-jumps': 'Start at zero. *Jump by the second number until you get to the first one. *Count the jumps.',
      'told-jumps': 'Here is the answer, and the picture for it.',
      'alone': 'Now try one by yourself. Draw the groups in the box if you like.',
      'alone-next': 'Here is another one. Read what we want to find out.',
      'alone-last': 'Here is the last one. A times table can help you.',
      'end': 'All done for today. Tell a grown-up the two things that a divide sum can ask.',
      'end-soon': 'Good try today. Share some small things with a grown-up, so that each of you gets the same.',
    },
    watch: [[() => pile(12, 'shell'), '12 shells'], [() => grouped(W), 'Shared by 3 children'], [() => grouped(W) + `<p class="kit-line-sum">${eq('12 ÷ 3 = 4')}</p>`, '3 groups, 4 in each'], [() => pile(12, 'shell'), '3 in every bag'], [() => grouped(WB) + `<p class="kit-line-sum">${eq('12 ÷ 3 = 4')}</p>`, '3 in each, 4 bags'], [() => `<p class="kit-big">${eq('12 ÷ 3 = 4')}</p>`, 'How many groups? How many in each group?']],
    questions: rng => {
      const icons = shuffleWith(Object.keys(NAME), rng), draws = (i, bags, lo, hi, most) => until(() => { const by = int(rng, 2, 6), q = int(rng, lo, hi); return by !== q && by * q <= most && (bags ? q : by) <= 8 ? { n: by * q, by, icon: icons[i], bags } : null; });
      const told = p => ({ ...p, title: story(p), steps: p => [ask(p), work(p), check(p)] }), m = draws(2, rng() < .5, 3, 6, 24), last = until(() => { const p = draws(4, true, 4, 8, 40); return p.by > 2 ? p : null; });
      const wrong = shuffleWith(['more', 'lots', 'gone'], rng).slice(0, 2);
      return { together: [told(draws(0, false, 3, 6, 24)), told(draws(1, true, 3, 6, 24)), { ...m, order: shuffleWith(['right', ...wrong], rng), title: `Which story is ${sum(m)}?`, steps: p => [match(p), table(p)] }],
        alone: [(p => mine('divide-alone', p, story(p)))(draws(3, false, 4, 8, 40)), (p => mine('divide-alone-next', p, story(p)))(draws(0, true, 4, 8, 40)), mine('divide-alone-last', last, `How many ${last.by}s are in ${last.n}?`, { help: 'divide-help-jumps', told: 'divide-told-jumps' })] };
    },
    tell: 'Tell a grown-up the two things that a divide sum can ask.', tellSoon: 'Share some small things with a grown-up, so that each of you gets the same.',
    parent: ['12 ÷ 3 有两种意思：平均分给 3 个人，每人几个；或者每 3 个装一袋，能装几袋。算完用乘法检查。', '12 ÷ 3，这个 3 可以是什么？给我讲两个故事。', '一个是分给 3 个人，每人 4 个；一个是每袋 3 个，装 4 袋。'],
  });
})();

const UNDO = (() => {
  const { P, pick, int, until, write, choose, alone, draw, eq, lesson } = KIT;
  // The whole on top, its two parts under it. x: which of the three is not known yet
  const team = (a, b, x = '', more = {}) => { const say = (k, n) => x === k ? '?' : n; return draw(P.bars([{ parts: [[a + b, P.SKY, say('w', a + b)]] }, { parts: [[a, P.LEAF, say('a', a)], [b, P.SUN, say('b', b), more.gone]] }]), 'One whole and its two parts'); };
  const line = (a, w) => draw(P.numberLine(0, 20, 20, [0, 10, 20], { hops: [[a, 10, ''], [10, w, '']] }), 'A number line with two jumps');
  const close = want => [[want + 1, 'undo-err-close'], [want - 1, 'undo-err-close']];
  const left = (w, gone) => [...close(w - gone), [w + gone, 'undo-err-plus'], [gone, 'undo-err-gone'], [w, 'undo-err-whole-again']];
  const whole = p => write('undo-step-whole', p.a + p.b, [...close(p.a + p.b), [Math.abs(p.a - p.b), 'undo-err-minus']], 'undo-err-whole', { sum: `${p.a} + ${p.b} = `, help: 'undo-help-whole', told: 'undo-told-whole', look: (help, done) => team(p.a, p.b, done ? '' : 'w') });
  const back = (p, gone, say) => { const w = p.a + p.b; return write(say, w - gone, left(w, gone), 'undo-err-back', { sum: `${w} − ${gone} = `, help: 'undo-help-back', told: 'undo-told-back', look: (help, done) => team(p.a, p.b, done ? '' : gone === p.b ? 'a' : 'b') + (help && !done ? `<p class="kit-line-sum">${eq(`${p.a} + ${p.b} = ${w}`)}</p>` : '') }); };
  const think = p => write('undo-step-think', p.b, [...close(p.b), [p.a + p.b, 'undo-err-to'], [2 * p.a + p.b, 'undo-err-to']], 'undo-err-think', { sum: `${p.a} + `, unit: ` = ${p.a + p.b}`, help: 'undo-help-think', told: 'undo-told-think', look: (help, done) => help && !done ? line(p.a, p.a + p.b) : team(p.a, p.b, done ? '' : 'b') });
  const now = p => write('undo-step-now', p.b, left(p.a + p.b, p.a), 'undo-err-now', { sum: `${p.a + p.b} − ${p.a} = `, help: 'undo-help-now', told: 'undo-told-back', look: () => `<p class="kit-line-sum">${eq(`${p.a} + ${p.b} = ${p.a + p.b}`)}</p>` });
  const check = p => write('undo-step-check', p.says + p.a, [...close(p.says + p.a), [Math.abs(p.says - p.a), 'undo-err-minus']], 'undo-err-check', { sum: `${p.says} + ${p.a} = `, help: 'undo-help-whole', told: 'undo-told-check', look: () => '' });
  const fair = p => choose('undo-step-fair', [['yes', 'Yes, it is right'], ['no', 'No, it is wrong']], p.says === p.b ? 'yes' : 'no', [], 'undo-err-fair', { help: 'undo-help-fair', told: p.says === p.b ? 'undo-told-yes' : 'undo-told-no', look: () => `<p class="kit-line-sum">${eq(`${p.says} + ${p.a} = ${p.says + p.a}`)}</p>` });
  const mend = p => write('undo-step-mend', p.b, [...left(p.a + p.b, p.a).filter(([v]) => v !== p.says), [p.says, 'undo-err-says']], 'undo-err-back', { sum: `${p.a + p.b} − ${p.a} = `, help: 'undo-help-think', told: 'undo-told-back', look: help => help ? line(p.a, p.a + p.b) : '' });
  const W = [8, 5];
  return lesson({
    id: 'undo', name: 'Add and take away are a team', zh: '加和减是相反的（20 以内）', minutes: 8, helps: ['add20', 'sub20', 'mt_s2mfRBoTal', 'mt__t4afSyZRm'],
    card: ['#e4dcf5', `<rect x="22" y="24" width="116" height="26" rx="5" fill="#9bd3ee" stroke="#1d2f3f" stroke-width="4"/><rect x="22" y="58" width="72" height="26" rx="5" fill="#a9d67c" stroke="#1d2f3f" stroke-width="4"/><rect x="94" y="58" width="44" height="26" rx="5" fill="#ffd65c" stroke="#1d2f3f" stroke-width="4"/>${KIT.text(58, 80, '+', 26)}${KIT.text(80, 45, '−', 26)}`],
    lines: {
      'watch-0': 'Look at the two parts. One is eight and one is five. Together they make thirteen.',
      'watch-1': 'We can turn the parts around. Five and eight make thirteen as well.',
      'watch-2': 'Now go back. Thirteen is the whole. Take the five away. The eight stays.',
      'watch-3': 'Or take the eight away. Then the five stays. So one picture gives us four sums.',
      'watch-4': 'This helps you with hard sums. What is thirteen take away eight? Think, eight and how many make thirteen?',
      'watch-5': 'Eight and five make thirteen. So thirteen take away eight is five. Adding can undo taking away. Next, we will do some together.',
      'step-whole': '*Put the two parts together. How big is the whole?',
      'err-close': 'You are very close. Count again, step by step.',
      'err-minus': 'You took away. Here we put two parts together.',
      'err-whole': 'Start with the bigger part, and count on.',
      'help-whole': 'Start with the bigger part. *Go up to ten first. *Then add what is left.',
      'told-whole': 'Here is the whole.',
      'step-back': 'Now go back. We take one part away. *Which part stays?',
      'step-other': 'Now we take the other part away. *What stays this time?',
      'err-plus': 'That is more than the whole. When we take away, it gets smaller.',
      'err-gone': 'That is the part that goes away. Which part stays?',
      'err-whole-again': 'That is still the whole. Take one part away from it.',
      'err-back': '*Look at the whole and its two parts. One part goes. *What stays?',
      'help-back': 'Look at the adding sum under the picture. Which part is not in our new sum?',
      'told-back': 'This is the part that stays.',
      'step-think': 'Do not take away yet. *Think of adding. *How many more do we need to get to the whole?',
      'err-to': 'That is too much. We only want the part that is missing.',
      'err-think': 'Start at the first number, and count up to the last one. How many steps is it?',
      'help-think': '*Look at the two jumps. The first one goes to ten. *Put both jumps together.',
      'told-think': 'This is the missing part.',
      'step-now': 'Good. *So what is the take away sum?',
      'err-now': 'Look at the adding sum. It has the same three numbers.',
      'help-now': 'You know both parts. One goes away, so the other one stays.',
      'step-check': 'Is this right? *Check it with adding. Put the two small numbers together.',
      'err-check': 'Add the answer and the number that was taken away.',
      'told-check': 'This is what the two parts make.',
      'step-fair': 'Now look at the first number in the sum above. *Is the answer right?',
      'err-fair': 'Did we get back to the number at the start? Compare the two numbers.',
      'help-fair': 'If the two parts make the whole again, it is right. If not, it is wrong.',
      'told-yes': 'We are back at the start. So the answer is right.',
      'told-no': 'We did not get back to the start. So the answer is wrong.',
      'step-mend': 'Then what is the right answer?',
      'err-says': 'That is the wrong answer again. We have just checked it.',
      'alone': 'Now try one by yourself. Think of adding.',
      'alone-next': 'Here is another one. Read it from the end, and go back.',
      'alone-last': 'Here is the last one. What can undo adding?',
      'err-smaller': 'You took away once more. The number was bigger before, so go back up.',
      'err-bigger': 'You added once more. The number was smaller before, so go back down.',
      'err-start': 'Start at the end, and undo what was done.',
      'help-undo-minus': 'Something was taken away. Put it back.',
      'help-undo-plus': 'Something was added. Take it off again.',
      'told-start': 'Here is the number from the start.',
      'end': 'All done for today. Tell a grown-up how adding helps you to take away.',
      'end-soon': 'Good try today. Tell a grown-up two numbers that make thirteen.',
    },
    watch: [[() => team(...W) + `<p class="kit-line-sum">${eq('8 + 5 = 13')}</p>`, 'Two parts, one whole'], [() => team(5, 8) + `<p class="kit-line-sum">${eq('5 + 8 = 13')}</p>`, 'Turned around'], [() => team(...W, '', { gone: true }) + `<p class="kit-line-sum">${eq('13 − 5 = 8')}</p>`, 'The 8 stays.'], [() => `<p class="kit-line-sum">${eq('8 + 5 = 13')}, ${eq('5 + 8 = 13')}</p>${team(...W)}<p class="kit-line-sum">${eq('13 − 5 = 8')}, ${eq('13 − 8 = 5')}</p>`, 'Four sums'], [() => team(...W, 'b') + `<p class="kit-line-sum">${eq('8 + ? = 13')}</p>`, '13 − 8: think of adding'], [() => team(...W) + `<p class="kit-line-sum">${eq('13 − 8 = 5')}</p>`, 'Add and take away undo each other.']],
    questions: rng => {
      const used = new Set(), pair = () => until(() => { const a = int(rng, 3, 9), b = int(rng, 3, 9), k = [a, b].sort().join(); if (a === b || a + b < 11 || used.has(k)) return null; used.add(k); return { a, b }; });
      const one = pair(), two = pair(), three = pair(), four = pair(), five = pair(), six = pair(), who = pick(rng, LESSON_NAMES), says = rng() < .35 ? three.b : three.b + (rng() < .5 ? 1 : -1);
      return { together: [{ ...one, title: 'One picture, many sums', steps: p => [whole(p), back(p, p.b, 'undo-step-back'), back(p, p.a, 'undo-step-other')] }, { ...two, title: `What is ${two.a + two.b} − ${two.a}?`, steps: p => [think(p), now(p)] }, { ...three, says, title: `${who} says: ${eq(`${three.a + three.b} − ${three.a} = ${says}`)}`, steps: p => [check(p), fair(p), ...p.says === p.b ? [] : [mend(p)]] }],
        alone: [{ ...four, step: () => { const { a, b } = four, w = a + b; return alone('undo-alone', `What is ${w} − ${a}?`, b, left(w, a), 'undo-err-back', { help: 'undo-help-think', told: 'undo-told-back', look: help => help ? line(a, w) : '', explain: [`Think: ${a} and how many make ${w}?`, eq(`${a} + ${b} = ${w}`), eq(`${w} − ${a} = ${b}`)] }); } },
          { ...five, step: () => { const { a, b } = five; return alone('undo-alone-next', `I think of a number. I take away ${a}. Now I have ${b}. What was my number?`, a + b, [...close(a + b), [Math.abs(a - b), 'undo-err-smaller']], 'undo-err-start', { help: 'undo-help-undo-minus', told: 'undo-told-start', look: help => help ? team(a, b, 'w') : '', explain: [`Undo it: put the ${a} back.`, eq(`${b} + ${a} = ${a + b}`)] }); } },
          { ...six, step: () => { const { a, b } = six; return alone('undo-alone-last', `I think of a number. I add ${a}. Now I have ${a + b}. What was my number?`, b, [...close(b), [2 * a + b, 'undo-err-bigger']], 'undo-err-start', { help: 'undo-help-undo-plus', told: 'undo-told-start', look: help => help ? team(a, b, 'b') : '', explain: [`Undo it: take the ${a} off again.`, eq(`${a + b} − ${a} = ${b}`)] }); } }] };
    },
    tell: 'Tell a grown-up how adding helps you to take away.', tellSoon: 'Tell a grown-up two numbers that make 13.',
    parent: ['加和减是相反的：两部分合起来是总数，总数拿走一部分，剩下另一部分。减法不会算，就想加法。', '13 减 8，不会减的时候，可以怎么想？', '想 8 加几是 13。8 加 5 是 13，所以 13 减 8 是 5。'],
  });
})();

const WEIGH = (() => {
  const { P, pick, int, until, write, choose, alone, draw, eq, lesson } = KIT;
  const THINGS = ['ball', 'book', 'boat', 'drum', 'hat', 'apple', 'shell', 'cat'], SCALE = 'A scale with two sides';
  const pair = (l, r, lean) => P.balance([P.load(l)], [P.load(r)], lean), show = (...list) => draw(P.beside(list, 24), SCALE);
  // The heavier one of a pair stands on the left, or on the right when flip is set
  const heavy = (a, b, flip) => flip ? pair(b, a, 1) : pair(a, b, -1), level = (x, n, more = 0) => P.balance([P.load(x), ...(more ? [P.cubes(more)] : [])], [P.cubes(n)]);
  const names = list => list.map(x => [x, `the ${x}`]);
  const heavier = p => choose('weigh-step-heavier', names(p.flip ? [p.b, p.a] : [p.a, p.b]), p.a, [], 'weigh-err-heavier', { help: 'weigh-help-heavier', told: 'weigh-told-heavier', look: () => show(heavy(p.a, p.b, p.flip)) });
  const lighter = p => choose('weigh-step-lighter', names(p.flip ? [p.b, p.c] : [p.c, p.b]), p.c, [], 'weigh-err-lighter', { help: 'weigh-help-lighter', told: 'weigh-told-lighter', look: () => show(heavy(p.b, p.c, !p.flip)) });
  const heaviest = p => choose('weigh-step-heaviest', names(p.order), p.a, [[p.b, 'weigh-err-between'], [p.c, 'weigh-err-light-one']], 'weigh-err-between', { help: 'weigh-help-heaviest', told: 'weigh-told-heaviest', wide: false, look: () => show(heavy(p.a, p.b, p.flip), heavy(p.b, p.c, !p.flip)) });
  const near = want => [[want + 1, 'weigh-err-close'], [want - 1, 'weigh-err-close']];
  const cubes = (p, second) => { const [x, n] = second ? [p.b, p.k] : [p.a, p.n]; return write(second ? 'weigh-step-cubes-two' : 'weigh-step-cubes', n, near(n), 'weigh-err-cubes', { sum: `the ${x} = `, unit: ' cubes', help: 'weigh-help-cubes', told: 'weigh-told-cubes', look: () => show(level(x, n)) }); };
  const both = p => show(level(p.a, p.n), level(p.b, p.k)), moreSlips = p => [[p.n + p.k, 'weigh-err-added'], [p.n, 'weigh-err-only-one'], [p.k, 'weigh-err-only-one'], ...near(p.n - p.k)];
  const more = p => write('weigh-step-more', p.n - p.k, moreSlips(p), 'weigh-err-more', { sum: `${p.n} − ${p.k} = `, unit: ' cubes', help: 'weigh-help-more', told: 'weigh-told-more', look: () => both(p) });
  const off = p => write('weigh-step-off', p.k, [[p.n, 'weigh-err-all-off'], [p.n - p.k, 'weigh-err-not-beside'], ...near(p.k)], 'weigh-err-off', { sum: 'Take off ', unit: ' from each side', help: 'weigh-help-off', told: 'weigh-told-off', look: () => show(level(p.a, p.n, p.k)) });
  const offSlips = p => [[p.n + p.k, 'weigh-err-added-side'], [p.n, 'weigh-err-with-cubes'], [p.k, 'weigh-err-beside'], ...near(p.n - p.k)];
  const now = p => write('weigh-step-now', p.n - p.k, offSlips(p), 'weigh-err-now', { sum: `${p.n} − ${p.k} = `, unit: ' cubes', help: 'weigh-help-now', told: 'weigh-told-now', look: (help, done) => show(help || done ? level(p.a, p.n - p.k) : level(p.a, p.n, p.k)) });
  const two = p => show(P.balance([P.load(p.a), P.load(p.a)], [P.cubes(2 * p.x)]));
  return lesson({
    id: 'weigh', name: 'Which is heavier?', zh: '天平：谁重谁轻，重多少', minutes: 8, helps: ['mt_-P1kdZhHbL', 'mt_zd0YkB3xNj', 'mt_bnwHo5wfCD'],
    card: ['#dff0d2', '<path d="M80 40L60 90H100Z" fill="#c98f4e" stroke="#1d2f3f" stroke-width="4" stroke-linejoin="round"/><path d="M28 54L132 30" stroke="#1d2f3f" stroke-width="7" stroke-linecap="round"/><circle cx="34" cy="38" r="13" fill="#f2705a" stroke="#1d2f3f" stroke-width="4"/><rect x="118" y="11" width="16" height="16" rx="3" fill="#ffd65c" stroke="#1d2f3f" stroke-width="4"/>'],
    lines: {
      'watch-0': 'This is a balance scale. It has two sides. The drum side goes down. So the drum is heavier.',
      'watch-1': 'The hat side goes up. So the hat is lighter. Big things are not always heavy, so we look at the scale.',
      'watch-2': 'Now the scale is level. Both sides weigh the same. The ball weighs as much as six cubes.',
      'watch-3': 'Here are two cubes next to the ball. They help to push that side down. So the ball alone does not weigh eight cubes.',
      'watch-4': 'We take two cubes off each side. That is fair, so the scale stays level.',
      'watch-5': 'Now the ball is alone. It weighs six cubes. When you do the same to both sides, a level scale stays level. Next, we will do some together.',
      'step-heavier': 'Look at the scale. *Which one is heavier?',
      'err-heavier': 'That side is up in the air. Does something heavy go up or down?',
      'help-heavier': 'Find the side that is lower. The heavy thing pushes it down.',
      'told-heavier': 'This one is heavier. Its side is down.',
      'step-lighter': 'Now a new scale. *Which one is lighter this time?',
      'err-lighter': 'That side is down. Does something light go up or down?',
      'help-lighter': 'Find the side that is up. The light thing is there.',
      'told-lighter': 'This one is lighter. Its side is up.',
      'step-heaviest': 'Now look at both scales. *Which is the heaviest of all three?',
      'err-between': 'That one is heavier than one thing, but lighter than another. Look at both scales.',
      'err-light-one': 'That one is up in the air. Look for one that goes down.',
      'help-heaviest': 'One thing is on both scales. Which thing is heavier than that one?',
      'told-heaviest': 'This one is heavier than the thing on both scales. So it is the heaviest.',
      'step-cubes': 'The scale is level. *How many cubes weigh the same?',
      'step-cubes-two': 'Here is the other scale. It is level too. *How many cubes is it this time?',
      'err-close': 'You are very close. Count once more.',
      'err-cubes': 'Both sides weigh the same. So count the cubes on the other side.',
      'help-cubes': 'Touch every cube once, row by row.',
      'told-cubes': 'This is how much it weighs.',
      'step-more': 'How many cubes heavier is the heavy one?',
      'err-added': 'You put both together. We want to know how much heavier one of them is.',
      'err-only-one': 'That is how much one of them weighs. Now compare it with the other one.',
      'err-more': 'Find how many more cubes the heavy one weighs.',
      'help-more': 'Start at the small number of cubes, and count up to the big one.',
      'told-more': 'This is how much heavier it is.',
      'step-off': 'We want the big thing all alone. *How many cubes do we take off each side?',
      'err-all-off': 'That is every cube on the other side. We only take off what is next to the big thing.',
      'err-not-beside': 'Count the cubes on the same side as the big thing.',
      'err-off': 'Look at the side with the big thing. How many cubes are with it?',
      'help-off': 'Only the cubes next to the big thing are in the way. Count those.',
      'told-off': 'We take off this many on each side. The scale stays level.',
      'step-now': 'The scale stays level. *How many cubes are left for the big thing?',
      'err-added-side': 'You added. But we take cubes off, so it gets less.',
      'err-with-cubes': 'That is the big thing and its cubes together. How much does it weigh alone?',
      'err-beside': 'Those are the cubes next to the big thing. How much does the big thing weigh?',
      'err-now': 'Take the same number of cubes off each side. Then count what is left.',
      'help-now': 'Here is the scale without those cubes. Count again.',
      'told-now': 'This is what the big thing weighs alone.',
      'alone': 'Now try one by yourself. Count the cubes on each scale.',
      'alone-next': 'Here is another one. Not all the cubes are on one side.',
      'alone-last': 'Here is the last one. There are two things that weigh the same.',
      'err-both': 'That is what both of them weigh together. How much is just one?',
      'err-take-two': 'You took away. But the cubes have to be shared fairly.',
      'err-half': 'Share the cubes. Each of the two things gets the same number.',
      'help-half': 'Give one cube to the first thing, and one to the second. Go on until no cube is left.',
      'told-half': 'Half of the cubes is what one of them weighs.',
      'end': 'All done for today. Tell a grown-up what a level scale tells you.',
      'end-soon': 'Good try today. Tell a grown-up which side of a scale goes down.',
    },
    watch: [[() => show(pair('drum', 'hat', -1)), 'The drum is heavier.'], [() => show(pair('drum', 'hat', -1)), 'The hat is lighter.'], [() => show(level('ball', 6)), 'Level: both sides are the same.'], [() => show(level('ball', 8, 2)), 'The ball and 2 cubes = 8 cubes'], [() => show(level('ball', 6)), 'Take 2 off each side.'], [() => show(level('ball', 6)) + `<p class="kit-line-sum">${eq('8 − 2 = 6')}</p>`, 'The ball = 6 cubes']],
    questions: rng => {
      const t = shuffleWith(THINGS, rng), [a, b, c] = t, k = (lo, hi, gap) => until(() => { const n = int(rng, lo, hi), k = int(rng, 2, 6); return n - k >= gap && n !== 2 * k ? { n, k } : null; });
      const flip = rng() < .5, three = { a, b, c, flip, order: shuffleWith([a, b, c], rng) }, diff = { a: t[3], b: t[4], ...k(6, 12, 2) }, extra = { a: t[5], ...k(6, 12, 2) }, mine = { a: t[6], b: t[7], ...k(6, 12, 2) }, next = { a: t[0], ...k(7, 12, 2) }, last = { a: t[1], x: int(rng, 3, 6) };
      return { together: [{ ...three, title: 'Which of the three is the heaviest?', steps: p => [heavier(p), lighter(p), heaviest(p)] }, { ...diff, title: `How much heavier is the ${diff.a} than the ${diff.b}?`, steps: p => [cubes(p), cubes(p, true), more(p)] }, { ...extra, title: `How many cubes does the ${extra.a} weigh?`, steps: p => [off(p), now(p)] }],
        alone: [{ ...mine, step: () => { const p = mine; return alone('weigh-alone', `Both scales are level. How many cubes heavier is the ${p.a} than the ${p.b}?`, p.n - p.k, moreSlips(p), 'weigh-err-more', { noPad: true, help: 'weigh-help-more', told: 'weigh-told-more', look: () => both(p), explain: [`The ${p.a} weighs ${p.n} cubes. The ${p.b} weighs ${p.k} cubes.`, eq(`${p.n} − ${p.k} = ${p.n - p.k}`)] }); } },
          { ...next, step: () => { const p = next; return alone('weigh-alone-next', `The scale is level. How many cubes does the ${p.a} weigh alone?`, p.n - p.k, offSlips(p), 'weigh-err-now', { noPad: true, help: 'weigh-help-now', told: 'weigh-told-now', look: (help, done) => show(help || done ? level(p.a, p.n - p.k) : level(p.a, p.n, p.k)), explain: [`Take ${p.k} cubes off each side.`, eq(`${p.n} − ${p.k} = ${p.n - p.k}`)] }); } },
          { ...last, step: () => { const { a, x } = last; return alone('weigh-alone-last', `The scale is level. Both things weigh the same. How many cubes does one ${a} weigh?`, x, [[2 * x, 'weigh-err-both'], [2 * x - 2, 'weigh-err-take-two'], ...near(x)], 'weigh-err-half', { noPad: true, help: 'weigh-help-half', told: 'weigh-told-half', look: () => two(last), explain: [`Two of them weigh ${2 * x} cubes. Share the cubes.`, eq(`${2 * x} ÷ 2 = ${x}`)] }); } }] };
    },
    tell: 'Tell a grown-up what a level scale tells you.', tellSoon: 'Tell a grown-up which side of a scale goes down.',
    parent: ['天平低的那边重，一样高就是一样重。两边同时拿走一样多，天平还是平的。', '天平平了，左边是球和 2 个方块，右边是 8 个方块。球有多重？为什么？', '两边都拿走 2 个，还是平的，所以球和 6 个方块一样重。'],
  });
})();

const JUGS = (() => {
  const { P, pick, int, until, write, choose, alone, draw, eq, lesson } = KIT;
  const show = (v, more) => draw(P.jug(v, more), 'A jug of water with lines for litres'), say = P.litres, near = want => [[want + 1, 'jugs-err-close'], [want - 1, 'jugs-err-close']];
  const small = p => choose('jugs-step-small', [['half', 'half a litre'], ['one', '1 litre'], ['two', '2 litres']], 'half', [['one', 'jugs-err-long'], ['two', 'jugs-err-two']], 'jugs-err-long', { help: 'jugs-help-small', told: 'jugs-told-small', look: () => show(p.v) });
  // v is always halfway between two numbers
  const read = (v, step) => choose(step, [v - .5, v, v + .5].map(x => [String(x), say(x)]), String(v), [[String(v - .5), 'jugs-err-under'], [String(v + .5), 'jugs-err-over']], 'jugs-err-under', { help: 'jugs-help-read', told: 'jugs-told-read', wide: true, look: (help, done) => show(v, { tell: help || done }) });
  const level = p => write('jugs-step-now', p.v, [[2 * p.v, 'jugs-err-every'], ...near(p.v)], 'jugs-err-now', { unit: ' litres', help: 'jugs-help-now', told: 'jugs-told-now', look: (help, done) => show(p.v, { tell: help || done }) });
  const fillSlips = p => [[p.to, 'jugs-err-to'], [p.v, 'jugs-err-have'], [p.to + p.v, 'jugs-err-added'], [2 * (p.to - p.v), 'jugs-err-every'], ...near(p.to - p.v)];
  const fill = p => write('jugs-step-more', p.to - p.v, fillSlips(p), 'jugs-err-more', { sum: `${p.v} + `, unit: ` = ${p.to} litres`, help: 'jugs-help-more', told: 'jugs-told-more', look: (help, done) => show(p.v, help || done ? { to: p.to } : {}) });
  const pour = p => write('jugs-step-both', p.v + p.w, [[p.v + p.w - 1, 'jugs-err-halves'], [p.v + p.w + 1, 'jugs-err-close']], 'jugs-err-both', { unit: ' litres', help: 'jugs-help-both', told: 'jugs-told-both', look: () => draw(P.beside([P.jug(p.v), P.jug(p.w)], 30), 'Two jugs of water') });
  return lesson({
    id: 'jugs', name: 'How much is in the jug?', zh: '看量杯：几升，半升', minutes: 7, helps: ['mt_4lp_b5Pzik'],
    card: ['#d3ecf7', '<path d="M48 22H108V84Q108 94 98 94H58Q48 94 48 84Z" fill="#fff" stroke="#1d2f3f" stroke-width="4" stroke-linejoin="round"/><path d="M50 56H106V84Q106 92 98 92H58Q50 92 50 84Z" fill="#a8dcf2"/><path d="M108 38Q128 38 128 56Q128 74 108 74" fill="none" stroke="#1d2f3f" stroke-width="5"/><path d="M50 40H66M50 56H74M50 72H66" stroke="#1d2f3f" stroke-width="4"/>'],
    lines: {
      'watch-0': 'This jug tells us how much water is in it. The numbers count litres.',
      'watch-1': 'Look at the top of the water. Go straight across to the lines. The water is at three. So there are three litres.',
      'watch-2': 'There are short lines too. A short line is halfway between two numbers.',
      'watch-3': 'So from one line to the next is half a litre. Two halves make one whole litre.',
      'watch-4': 'Now the water is at the short line after two. That is two and a half litres.',
      'watch-5': 'We want to fill it up to four. Count up from the water. Half a litre takes us to three, and one more litre takes us to four. Next, we will do some together.',
      'step-small': 'Look at the short lines. *How much is it from one line to the next?',
      'err-long': 'That is from one number to the next. There is a short line in between.',
      'err-two': 'That is much too big. Look at the lines between two numbers.',
      'help-small': 'Two small steps make one litre. How big is one of them?',
      'told-small': 'One small step is half a litre.',
      'step-read': 'Now look at the top of the water. *How much is in the jug?',
      'step-read-next': 'Look at the first jug. *How much is in it?',
      'step-read-last': 'Look at the other jug. *How much is in this one?',
      'err-under': 'The water goes a little higher than that line.',
      'err-over': 'The water does not come up to that line yet.',
      'help-read': 'Follow the orange line across. Which two numbers is it between?',
      'told-read': 'The water is halfway between two numbers.',
      'step-now': 'How much water is in the jug now?',
      'err-every': 'You counted all the lines. Only the long lines are whole litres.',
      'err-close': 'You are very close. Look at the lines once more.',
      'err-now': 'Go straight across from the top of the water. Which number is there?',
      'help-now': 'Follow the orange line to the side. Read the number there.',
      'told-now': 'This is how much water there is.',
      'step-more': 'How many more litres do we have to pour in?',
      'err-to': 'That is where we want to stop. But there is some water in the jug already.',
      'err-have': 'That is the water we have already. How much is missing?',
      'err-added': 'You added the two numbers. We only want the part that is missing.',
      'err-more': 'Start at the water, and count the litres up to the new line.',
      'help-more': '*Look at the yellow part. It is still empty. *How many litres fit in there?',
      'told-more': 'This is how much we pour in.',
      'step-both': '*Now pour both jugs together. *How many litres is that?',
      'err-halves': 'Do not forget the two halves. Together they make one more litre.',
      'err-both': 'Add the whole litres first. Then add the two halves.',
      'help-both': 'First add the whole litres. Half a litre and half a litre make one litre.',
      'told-both': 'Here is all the water. The two halves made one whole litre.',
      'alone': 'Now try one by yourself. Look at how full the jug is.',
      'alone-next': 'Here is another one. There is some water in the jug already.',
      'alone-last': 'Here is the last one. This time we count cups.',
      'err-litres': 'Those are the litres. But every litre fills more than one cup.',
      'err-cups': 'One cup is one small step on the jug. Count the small steps.',
      'help-cups': 'Start at the bottom. Count each small step up to the water.',
      'told-cups': 'Here are the cups. One litre fills two cups.',
      'end': 'All done for today. Tell a grown-up how you read a jug.',
      'end-soon': 'Good try today. Find a jug at home, and look for its lines with a grown-up.',
    },
    watch: [[() => show(3), 'How much water?'], [() => show(3, { tell: true }), '3 litres'], [() => show(3), 'Long lines and short lines'], [() => show(3), 'One small step: half a litre'], [() => show(2.5, { tell: true }), '2 and a half litres'], [() => show(2.5, { to: 4 }), 'Up to 4: one and a half more']],
    questions: rng => {
      const half = (lo, hi) => int(rng, lo, hi) + .5, up = () => { const v = int(rng, 1, 3); return { v, to: int(rng, v + 1, 5) }; }, [x, y] = shuffleWith(LESSON_NAMES, rng), a = half(1, 4), v = half(1, 3), w = until(() => { const w = half(1, 3); return w !== v ? w : null; }), one = up(), two = until(() => { const t = up(); return t.v !== one.v || t.to !== one.to ? t : null; }), whole = int(rng, 1, 5), cups = half(1, 4);
      return { together: [{ v: a, title: 'How much water is in this jug?', steps: p => [small(p), read(p.v, 'jugs-step-read')] }, { ...one, title: `Fill the jug up to the ${one.to} litre line.`, steps: p => [level(p), fill(p)] }, { v, w, title: 'Pour two jugs of water together.', steps: p => [read(p.v, 'jugs-step-read-next'), read(p.w, 'jugs-step-read-last'), pour(p)] }],
        alone: [{ v: whole, who: x, step: () => alone('jugs-alone', `This is a jug of ${x}’s soup. How many litres are in it?`, whole, [[2 * whole, 'jugs-err-every'], ...near(whole)], 'jugs-err-now', { noPad: true, unit: whole === 1 ? ' litre' : ' litres', help: 'jugs-help-now', told: 'jugs-told-now', look: (help, done) => show(whole, { tell: help || done }), explain: ['Go straight across from the top.', `It is at the ${whole} line. That is ${say(whole)}.`] }) },
          { ...two, who: y, step: () => { const p = two; return alone('jugs-alone-next', `${y} fills this jug up to the ${p.to} litre line. How many more litres go in?`, p.to - p.v, fillSlips(p), 'jugs-err-more', { noPad: true, help: 'jugs-help-more', told: 'jugs-told-more', look: (help, done) => show(p.v, help || done ? { to: p.to } : {}), explain: [`There ${p.v === 1 ? 'is 1 litre' : `are ${p.v} litres`} in it now.`, eq(`${p.to} − ${p.v} = ${p.to - p.v}`)] }); } },
          { cups, step: () => alone('jugs-alone-last', 'One cup holds half a litre. How many cups can we fill from this jug?', 2 * cups, [[cups - .5, 'jugs-err-litres'], [cups + .5, 'jugs-err-litres'], ...near(2 * cups)], 'jugs-err-cups', { noPad: true, help: 'jugs-help-cups', told: 'jugs-told-cups', look: (help, done) => show(cups, { tell: help || done }), explain: [`There ${cups - .5 === 1 ? 'is' : 'are'} ${say(cups)} in the jug.`, `Two cups for every litre, and one more for the half: ${eq(`${2 * cups - 1} + 1 = ${2 * cups}`)}`] }) }] };
    },
    tell: 'Tell a grown-up how you read a jug.', tellSoon: 'Find a jug at home, and look for its lines with a grown-up.',
    parent: ['看量杯先看一小格是多少（这里是半升），再从水面平着看过去，读那条线。', '拿家里有刻度的量杯装点水：「一小格是多少？水到哪一条线？」', '先说出一小格是多少，再读水面那条线，不是把线一条条数成 1、2、3。'],
  });
})();

const ROUGHLY = (() => {
  const { P, pick, int, until, write, alone, draw, eq, lesson } = KIT;
  const ends = (n, to) => { const lo = Math.floor(n / to) * to; return [lo, lo + to]; }, close = (n, to) => Math.round(n / to) * to, far = (n, to) => ends(n, to).find(x => x !== close(n, to));
  const line = (n, to, tell) => { const [lo, hi] = ends(n, to); return P.numberLine(lo, hi, 10, [lo, hi], tell ? { hops: [[lo, n, n - lo], [n, hi, hi - n]], arrow: null, extra: [n] } : { arrow: n }); };
  const show = (n, to, tell) => draw(line(n, to, tell), 'A number line');
  const nearSlips = (n, to) => [[far(n, to), 'about-err-far'], [n, 'about-err-same'], ...(to === 100 ? [[close(n, 10), 'about-err-ten']] : [])];
  const near = (n, to, say) => write(say, close(n, to), nearSlips(n, to), 'about-err-near', { sum: `${n} is close to `, help: 'about-help-near', told: 'about-told-near', look: (help, done) => show(n, to, help || done) });
  const worth = p => p.less ? close(p.a, p.to) - close(p.b, p.to) : close(p.a, p.to) + close(p.b, p.to), exact = p => p.less ? p.a - p.b : p.a + p.b, sign = p => p.less ? '−' : '+';
  const slips = p => { const x = worth(p), t = p.to, other = [[close(p.a, t), far(p.b, t)], [far(p.a, t), close(p.b, t)]].map(([a, b]) => p.less ? a - b : a + b); return [[exact(p), 'about-err-exact'], ...other.map(v => [v, 'about-err-out']), [p.less ? close(p.a, t) + close(p.b, t) : close(p.a, t) - close(p.b, t), 'about-err-sign']].filter(([v]) => v !== x); };
  const easy = p => `${close(p.a, p.to)} ${sign(p)} ${close(p.b, p.to)}`, ask = p => p.less ? 'About how many are left?' : 'About how many are there altogether?';
  const join = p => write(p.less ? 'about-step-minus' : 'about-step-plus', worth(p), slips(p), 'about-err-join', { sum: `${easy(p)} = `, help: p.to === 10 ? 'about-help-tens' : 'about-help-hundreds', told: 'about-told-join', look: () => `<p class="kit-line-sum">${p.a} is close to ${close(p.a, p.to)}. ${p.b} is close to ${close(p.b, p.to)}.</p>` });
  const story = p => p.less ? `${p.x} has ${p.a} ${p.thing} and gives ${p.b} away.` : `${p.x} has ${p.a} ${p.thing}. ${p.y} has ${p.b}.`;
  const whole = p => ({ ...p, title: story(p), steps: p => [near(p.a, p.to, p.to === 10 ? 'about-step-ten' : 'about-step-hundred'), near(p.b, p.to, 'about-step-next'), join(p)] });
  const mine = (say, p) => ({ ...p, step: () => alone(say, `${story(p)} ${ask(p)} Use the closest tens.`, worth(p), slips(p), 'about-err-both', { help: 'about-help-first', told: 'about-told-join', look: help => help ? draw(P.beside([line(p.a, p.to), line(p.b, p.to)], 20), 'Two number lines') : '', explain: [`${p.a} is close to ${close(p.a, p.to)}. ${p.b} is close to ${close(p.b, p.to)}.`, eq(`${easy(p)} = ${worth(p)}`), `The exact answer is ${exact(p)}. That is close.`] }) });
  return lesson({
    id: 'about', name: 'About how many?', zh: '估算：先换成接近的整十、整百', minutes: 8, helps: ['mt_QaYfeVL-0C', 'mt_own_nearest'],
    card: ['#fdeeb5', `<path d="M20 74H140" stroke="#1d2f3f" stroke-width="5" stroke-linecap="round"/><path d="M28 62v24M132 62v24" stroke="#1d2f3f" stroke-width="5"/><path d="M108 66L98 48H105V26H111V48H118Z" fill="#ff9f82" stroke="#1d2f3f" stroke-width="3"/>${KIT.text(28, 52, '20', 20)}${KIT.text(134, 52, '30', 20)}`],
    lines: {
      'watch-0': 'Sometimes we do not need the exact answer. We only want to know about how many.',
      'watch-1': 'Take twenty-eight. It is between twenty and thirty. Which one is closer?',
      'watch-2': 'Back to twenty is eight steps. Up to thirty is only two steps. So twenty-eight is close to thirty.',
      'watch-3': 'Now take forty-three. Back to forty is only three steps. So forty-three is close to forty.',
      'watch-4': 'Now add the easy numbers. Thirty and forty make seventy. So there are about seventy.',
      'watch-5': 'The exact answer is seventy-one. Seventy is close to it. So you can check if an answer makes sense. Next, we will do some together.',
      'step-ten': 'Look at the arrow. *Which ten is closest?',
      'step-hundred': 'This number is bigger. *Which hundred is closest?',
      'step-next': 'Now do the same with the other number.',
      'err-far': 'That end is further away. Which end is closer to the arrow?',
      'err-same': 'That is the number itself. We want an easy number close to it.',
      'err-ten': 'That is the closest ten. This time we want a hundred.',
      'err-near': 'Pick one of the two numbers at the ends of the line.',
      'help-near': 'The numbers over the jumps say how far it is. Which jump is shorter?',
      'told-near': 'This one is closest. The jump is shorter.',
      'step-plus': 'Now add the two easy numbers. *About how many are there?',
      'step-minus': 'Some go away. Take away with the easy numbers. *About how many are left?',
      'err-exact': 'That is the exact answer. Here we only want about how many, so use the easy numbers.',
      'err-out': 'One of the easy numbers is not right. Check which one is closest.',
      'err-sign': 'Read the story again. Do we add, or do we take away?',
      'err-join': 'Use the two easy numbers. Work it out again.',
      'help-tens': '*Hide the zeros. *Work out the small sum. Then it is that many tens.',
      'help-hundreds': '*Hide the zeros. *Work out the small sum. Then it is that many hundreds.',
      'told-join': 'So this is about how many.',
      'alone': 'Now try one by yourself. Find the two easy numbers first.',
      'alone-next': 'Here is another one. Read it to see if some come or some go.',
      'alone-last': 'Here is the last one. This time we want a hundred.',
      'err-both': 'Change both numbers to the closest ten first. Then work it out.',
      'help-first': 'Look at the two arrows. Which ten is each one closest to?',
      'end': 'All done for today. Tell a grown-up how you work out about how many there are.',
      'end-soon': 'Good try today. Tell a grown-up which ten is closest to twenty-eight.',
    },
    watch: [[() => `<p class="kit-big">${eq('28 + 43 = ?')}</p>`, 'About how many?'], [() => show(28, 10), '20 or 30?'], [() => show(28, 10, true), '28 is close to 30.'], [() => show(43, 10, true), '43 is close to 40.'], [() => `<p class="kit-big">${eq('30 + 40 = 70')}</p>`, 'About 70'], [() => `<p class="kit-big">${eq('28 + 43 = 71')}</p>`, '71 is close to 70.']],
    questions: rng => {
      const names = shuffleWith(LESSON_NAMES, rng), things = shuffleWith(['shells', 'stickers', 'marbles', 'cards', 'beads', 'stamps'], rng);
      // Never in the middle, never so that the easy answer and the exact one are the same, and always so that they are close
      const ok = (n, to) => { const r = n % to / to; return r > .09 && r < .91 && Math.abs(r - .5) > .09; };
      const two = (i, to, less) => until(() => { const top = to === 10 ? [21, 69] : [210, 490], a = less ? int(rng, 5 * to + 1, 9 * to) : int(rng, ...top), b = less ? int(rng, to + 1, 4 * to) : int(rng, ...top), p = { a, b, to, less, x: names[i], y: names[(i + 1) % 8], thing: things[i % 6] }; return ok(a, to) && ok(b, to) && exact(p) !== worth(p) && Math.abs(exact(p) - worth(p)) < to / 2 && close(a, to) !== close(b, to) ? p : null; });
      const n = until(() => { const n = int(rng, 210, 880); return ok(n, 100) && n % 10 ? n : null; }), who = names[7];
      return { together: [whole(two(0, 10, false)), whole(two(2, 10, true)), whole(two(4, 100, false))],
        alone: [mine('about-alone', two(1, 10, false)), mine('about-alone-next', two(3, 10, true)), { n, who, step: () => alone('about-alone-last', `${who} reads ${n} pages. Which hundred is ${n} closest to?`, close(n, 100), nearSlips(n, 100), 'about-err-near', { help: 'about-help-near', told: 'about-told-near', look: (help, done, slip) => slip || help ? show(n, 100, help) : '', explain: [`${n} is between ${ends(n, 100).join(' and ')}.`, `It is closest to ${close(n, 100)}.`] }) }] };
    },
    tell: 'Tell a grown-up how you work out about how many there are.', tellSoon: 'Tell a grown-up which ten is closest to 28.',
    parent: ['估算：先把每个数换成最接近的整十（或整百），再加减。估的答案还能用来检查算得对不对。', '28 加 43，不用算准，大约是几十？怎么想的？', '28 接近 30，43 接近 40，所以大约 70。'],
  });
})();

const DATES = (() => {
  const { P, pick, int, until, write, choose, alone, draw, eq, lesson } = KIT;
  const month = p => { const [name, days] = P.MONTHS[p.i]; return { name, days, year: 0, first: p.first, before: P.MONTHS[(p.i + 11) % 12], after: P.MONTHS[(p.i + 1) % 12] }; };
  const name = p => P.MONTHS[p.i][0], days = p => P.MONTHS[p.i][1], after = p => P.MONTHS[(p.i + 1) % 12][0], dayOf = (p, d) => P.WEEK[(p.first + d - 1) % 7], firstOf = (p, w) => (w - p.first + 7) % 7 + 1;
  // The numbers of the days that are counted, and the name of the next month, are a little bigger than in the questions
  const bigger = c => ({ ...c, body: c.body.replace(/r="10.5"/g, 'r="13.5"').replace(/font-size="12(\.\d+)?"/g, 'font-size="20"') });
  const show = (p, more) => draw(bigger(P.calendar(month(p), more)), 'A calendar'), run = (from, n) => P.range(n, i => from + 1 + i), NTH = { 2: 'second', 3: 'third', 4: 'fourth' };
  const day = p => { const right = dayOf(p, p.d), at = P.WEEK.indexOf(right), options = [(at + 6) % 7, at, (at + 1) % 7].map(i => P.WEEK[i]); return choose('dates-step-day', options.map(x => [x, x]), right, [], 'dates-err-day', { help: 'dates-help-day', told: 'dates-told-day', wide: false, look: () => show(p, { ring: p.d }) }); };
  const week = p => write('dates-step-week', p.d + 7, [[p.d + 1, 'dates-err-tomorrow'], [p.d + 6, 'dates-err-same-day'], [p.d + 8, 'dates-err-same-day'], [p.d, 'dates-err-today-again'], [p.d + 14, 'dates-err-two-rows']], 'dates-err-week', { unit: ` ${name(p)}`, help: 'dates-help-week', told: 'dates-told-week', look: (help, done) => show(p, { ring: p.d, lit: done ? run(p.d, 7) : [] }) });
  const first = p => write('dates-step-first', firstOf(p, p.w), [[firstOf(p, p.w) + 7, 'dates-err-second'], [firstOf(p, p.w) + 1, 'dates-err-column'], [firstOf(p, p.w) - 1, 'dates-err-column']], 'dates-err-first', { sum: `The first ${P.WEEK[p.w]}: `, unit: ` ${name(p)}`, help: 'dates-help-first', told: 'dates-told-first', look: (help, done) => show(p, done ? { ring: firstOf(p, p.w) } : {}) });
  const nth = p => firstOf(p, p.w) + 7 * (p.nth - 1), nthSlips = p => [[nth(p) - 7, 'dates-err-count'], [nth(p) + 7, 'dates-err-count'], [nth(p) + 1, 'dates-err-column'], [nth(p) - 1, 'dates-err-column']];
  const count = p => write('dates-step-nth', nth(p), nthSlips(p), 'dates-err-nth', { sum: `The ${NTH[p.nth]} ${P.WEEK[p.w]}: `, unit: ` ${name(p)}`, help: 'dates-help-nth', told: 'dates-told-nth', look: (help, done) => show(p, { ring: done ? nth(p) : help ? firstOf(p, p.w) : null }) });
  const rest = p => days(p) - p.d;
  const left = p => write('dates-step-left', rest(p), [[rest(p) + 1, 'dates-err-today'], [days(p), 'dates-err-last'], [rest(p) - 1, 'dates-err-close']], 'dates-err-left', { unit: rest(p) === 1 ? ' day' : ' days', help: 'dates-help-left', told: 'dates-told-left', look: (help, done) => show(p, { ring: p.d, lit: help || done ? run(p.d, rest(p)) : [] }) });
  const over = p => write('dates-step-over', p.k - rest(p), [[p.d + p.k, 'dates-err-too-far'], [p.k, 'dates-err-all-days'], [p.k - rest(p) + 1, 'dates-err-close'], [p.k - rest(p) - 1, 'dates-err-close']], 'dates-err-over', { sum: `${p.k} days later: `, unit: ` ${after(p)}`, help: 'dates-help-over', told: 'dates-told-over', look: (help, done) => show(p, { ring: p.d, lit: run(p.d, done ? p.k : rest(p)) }) });
  const W = { i: 5, first: 1 }; // June, the first on a Tuesday
  return lesson({
    id: 'dates', name: 'Find the day', zh: '看日历：星期几，过几天', minutes: 8, helps: ['mt_tVvZVWO5d6', 'mt_EXlmTURK_o'],
    card: ['#fbd9e6', `<rect x="34" y="20" width="92" height="74" rx="8" fill="#fff" stroke="#1d2f3f" stroke-width="4"/><path d="M34 40H126" stroke="#1d2f3f" stroke-width="4"/><path d="M56 14v12M104 14v12" stroke="#1d2f3f" stroke-width="5" stroke-linecap="round"/><g fill="#d9708a"><circle cx="52" cy="54" r="5"/><circle cx="71" cy="54" r="5"/><circle cx="90" cy="54" r="5"/><circle cx="109" cy="54" r="5"/><circle cx="52" cy="76" r="5"/><circle cx="71" cy="76" r="5"/></g><circle cx="90" cy="76" r="9" fill="none" stroke="#b4501a" stroke-width="4"/>`],
    lines: {
      'watch-0': 'This is one month. The names of the days are at the top. The numbers are the dates.',
      'watch-1': 'There is a ring around the tenth. Go straight up. It is a Thursday.',
      'watch-2': 'One row is one week. A week has seven days. So one week later is right under it, and it is a Thursday again.',
      'watch-3': 'Now we count on. Today is the tenth. The party is in four days. We do not count today. We start with tomorrow.',
      'watch-4': 'One, two, three, four. The party is on the fourteenth.',
      'watch-5': 'At the end of the month, we do not stop. The next month starts with one again. Next, we will do some together.',
      'step-day': 'Find the ring. *What day of the week is it?',
      'err-day': 'That is the day next to it. Put your finger on the ring, and go straight up.',
      'help-day': 'Go straight up from the ring to the top. The name there is short.',
      'told-day': 'This is the day. It stands at the top of the column.',
      'step-week': 'What is the date one week later?',
      'err-tomorrow': 'That is only the next day. A whole week is longer.',
      'err-same-day': 'One week later, it is the same day of the week again. Look right under the ring.',
      'err-today-again': 'That is the day with the ring. Now go on one week.',
      'err-two-rows': 'You went down too far. One week is one row.',
      'err-week': 'One row is one week. Go down one row.',
      'help-week': 'Put your finger on the ring. Go down just one row, and read the number.',
      'told-week': 'Here it is, seven days later.',
      'step-first': 'Find the name of the day at the top. *What is the first date under it?',
      'err-second': 'There is a date over that one. Start at the very top.',
      'err-column': 'That is the day next to it. Stay under the name of the day.',
      'err-first': 'Find the name of the day at the top. Then go down to the first number.',
      'help-first': 'Read the short names at the top. *Then go down. *An empty box does not count.',
      'told-first': 'Here is the first one.',
      'step-nth': '*Now go down from there, and count. What is the date?',
      'err-count': 'Count again. Start counting with the first date under the name.',
      'err-nth': 'Stay under the name of the day. Go down, and count one for every date.',
      'help-nth': 'The ring is around the first one. Go down one row for each next one.',
      'told-nth': 'Here it is, right under the first one.',
      'step-left': 'First, how many days are left in this month after today?',
      'err-today': 'You counted today as well. Start with tomorrow.',
      'err-last': 'That is the last date of the month. How many days is it from today to there?',
      'err-close': 'You are very close. Count the days again, one by one.',
      'err-left': 'Start with tomorrow, and count to the last day of the month.',
      'help-left': 'Every yellow box is one day. Count them.',
      'told-left': 'These days are still in this month.',
      'step-over': 'Now go on in the next month. *What date is it?',
      'err-too-far': 'This month does not have that many days. After the last day, start with one again.',
      'err-all-days': 'Some of these days are still in this month. How many are left for next month?',
      'err-over': 'Take off the days you counted in this month. The others are in the next month.',
      'help-over': 'You have used up the yellow days. How many more days do you need?',
      'told-over': 'Here it is, in the next month.',
      'alone': 'Now try one by yourself. Find the name of the day first.',
      'alone-next': 'Here is another one. Remember where to start counting.',
      'alone-last': 'Here is the last one. Which way do we go this time?',
      'err-back': 'You went back. This day is still to come.',
      'err-later': 'Start with tomorrow, and count on, one day at a time.',
      'help-later': 'Put your finger on the ring. Say one when you get to the next day.',
      'told-later': 'Here is the day, counted from tomorrow.',
      'err-forward': 'You went on. But it was before today, so go back.',
      'err-one-week': 'That is only one week back. Read how many weeks it was.',
      'err-only-days': 'You counted days. But a week is one whole row.',
      'err-ago': 'Go up one row for every week.',
      'help-ago': 'Put your finger on the ring. Go straight up, one row for each week.',
      'told-ago': 'Here it is. It is the same day of the week.',
      'end': 'All done for today. Tell a grown-up why one week later is right under today.',
      'end-soon': 'Good try today. Find today on a calendar with a grown-up.',
    },
    watch: [[() => show(W), 'Days at the top, dates below'], [() => show(W, { ring: 10 }), '10 June is a Thursday.'], [() => show(W, { ring: 10, lit: run(10, 7) }), 'One week later: 17 June'], [() => show(W, { ring: 10 }), 'In 4 days. Do not count today.'], [() => show(W, { ring: 10, lit: run(10, 4) }), '14 June'], [() => show(W, { ring: 28, lit: run(28, 4) }), '4 days after 28 June: 2 July']],
    questions: rng => {
      // February and March would need a year, so they stay away. And the days fit in five rows
      const months = shuffleWith([0, 3, 4, 5, 6, 7, 8, 9, 10], rng), m = i => { const first = until(() => { const f = int(rng, 0, 6); return f + P.MONTHS[months[i]][1] <= 35 ? f + 1 : null; }) - 1; return { i: months[i], first }; }, [x, y] = shuffleWith(LESSON_NAMES, rng);
      const one = { ...m(0), d: int(rng, 3, 20) }, two = { ...m(1), w: int(rng, 0, 6), nth: int(rng, 2, 4) }, end = m(2), three = { ...end, d: P.MONTHS[end.i][1] - int(rng, 1, 3) }; three.k = P.MONTHS[end.i][1] - three.d + int(rng, 2, 4);
      const a = { ...m(3), w: int(rng, 0, 6), nth: int(rng, 2, 4) }, b = { ...m(4), d: int(rng, 4, 20), k: int(rng, 3, 9), x }, c = { ...m(5), d: int(rng, 23, 29), n: int(rng, 2, 3), y };
      return { together: [{ ...one, title: `The month is ${name(one)}.`, steps: p => [day(p), week(p)] }, { ...two, title: `When is the ${NTH[two.nth]} ${P.WEEK[two.w]} in ${name(two)}?`, steps: p => [first(p), count(p)] }, { ...three, title: `Today is ${three.d} ${name(three)}. The show is in ${three.k} days.`, steps: p => [left(p), over(p)] }],
        alone: [{ ...a, step: () => alone('dates-alone', `What is the date of the ${NTH[a.nth]} ${P.WEEK[a.w]} in ${name(a)}?`, nth(a), nthSlips(a), 'dates-err-nth', { noPad: true, unit: ` ${name(a)}`, help: 'dates-help-nth', told: 'dates-told-nth', look: (help, done) => show(a, { ring: done ? nth(a) : help ? firstOf(a, a.w) : null }), explain: [`The first ${P.WEEK[a.w]} is ${firstOf(a, a.w)} ${name(a)}.`, `Go down: the ${NTH[a.nth]} one is ${nth(a)} ${name(a)}.`] }) },
          { ...b, step: () => alone('dates-alone-next', `Today is ${b.d} ${name(b)}. ${b.x}’s party is in ${b.k} days. What date is the party?`, b.d + b.k, [[b.d + b.k - 1, 'dates-err-today'], [b.d - b.k, 'dates-err-back'], [b.d + b.k + 1, 'dates-err-close'], [b.k, 'dates-err-later']], 'dates-err-later', { noPad: true, unit: ` ${name(b)}`, help: 'dates-help-later', told: 'dates-told-later', look: (help, done) => show(b, { ring: b.d, lit: done ? run(b.d, b.k) : [] }), explain: ['Start with tomorrow.', `Count on ${b.k} days: ${eq(`${b.d} + ${b.k} = ${b.d + b.k}`)}`] }) },
          { ...c, step: () => alone('dates-alone-last', `Today is ${c.d} ${name(c)}. ${c.y} was sick exactly ${c.n} weeks ago. What date was that?`, c.d - 7 * c.n, [[c.d + 7 * c.n, 'dates-err-forward'], [c.d - 7, 'dates-err-one-week'], [c.d - c.n, 'dates-err-only-days'], [c.d - 7 * c.n + 1, 'dates-err-close'], [c.d - 7 * c.n - 1, 'dates-err-close']], 'dates-err-ago', { noPad: true, unit: ` ${name(c)}`, help: 'dates-help-ago', told: 'dates-told-ago', look: (help, done) => show(c, { ring: done ? c.d - 7 * c.n : c.d }), explain: [`${c.n} weeks are ${7 * c.n} days, or ${c.n} rows.`, eq(`${c.d} − ${7 * c.n} = ${c.d - 7 * c.n}`)] }) }] };
    },
    tell: 'Tell a grown-up why one week later is right under today.', tellSoon: 'Find today on a calendar with a grown-up.',
    parent: ['日历一行是一个星期，往下一行就是 7 天后，星期几不变。数「过几天」从明天开始数，今天不算。', '拿一张日历：「今天几号？过 4 天是几号？你从哪一天开始数？」', '从明天开始数 1；过一个星期就在正下面，还是同一个星期几。'],
  });
})();
if (typeof module !== 'undefined') module.exports = { NEEDED, DIVIDE, UNDO, WEIGH, JUGS, ROUGHLY, DATES };
