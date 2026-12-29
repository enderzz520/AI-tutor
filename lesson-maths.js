// Six small lessons: telling the time, number patterns, big adding, big taking away, which is bigger, and equal parts. How they are written: lesson-kit.js.
// The numbers of a question are only on the screen, never in the lines.
if (typeof module !== 'undefined') globalThis.KIT = require('./lesson-kit.js');

const READ_CLOCK = (() => {
  const { P, pick, int, write, choose, alone, draw, lesson, text } = KIT;
  const face = (t, tell) => draw(P.clock(t, tell, true), 'A clock'), next = h => h % 12 + 1, words = PICTURES.TOOLS.digital;
  // 735 is written 7:35
  const time = n => { const s = String(n); return s.length > 2 ? `${s.slice(0, -2)}:${s.slice(-2)}` : s; };
  const HOUR = { help: 'clock-help-hour', told: 'clock-told-hour' }, MINUTES = { help: 'clock-help-minutes', told: 'clock-told-minutes' };
  const at = p => p.h * 60 + p.m, number = m => m / 5 || 12;
  const hour = p => write('clock-step-hour', p.h, [[next(p.h), 'clock-err-next-hour'], [Math.round(number(p.m)), 'clock-err-long-hand']], 'clock-err-hour', { ...HOUR, sum: 'Hour: ', look: () => face(at(p)) });
  const fives = p => Math.floor(p.m / 5) * 5;
  const minutes = (p, say = 'clock-step-minutes', want = p.m) => write(say, want, [[Math.floor(p.m / 5), 'clock-err-number'], [want + 5, 'clock-err-fives'], [want - 5, 'clock-err-fives'], ...(p.m % 5 ? [[fives(p), 'clock-err-marks']] : [])], 'clock-err-minutes', { ...MINUTES, sum: 'Minutes: ', look: help => face(at(p), help) });
  const say = (h, m) => m === 15 ? `quarter past ${h}` : m === 30 ? `half past ${h}` : `quarter to ${next(h)}`;
  const inWords = p => choose('clock-step-words', [['a', say(p.h, 15)], ['b', say(p.h, 30)], ['c', say(p.h, 45)], ['d', `quarter to ${p.h}`]], { 15: 'a', 30: 'b', 45: 'c' }[p.m], [['d', 'clock-err-to']], 'clock-err-words', { help: 'clock-help-words', told: 'clock-told-words', look: help => face(at(p), help) });
  const TITLE = 'What time is it?';
  const byYourself = (line, p) => { const n = Math.floor(p.m / 5); return { ...p, step: () => alone(line, TITLE, p.h * 100 + p.m, [[next(p.h) * 100 + p.m, 'clock-err-next-hour'], [n < 10 ? p.h * 10 + n : p.h * 100 + n, 'clock-err-number'], [p.h * 100 + fives(p), 'clock-err-marks'], [p.m, 'clock-err-only-minutes'], [p.h, 'clock-err-only-hour']], 'clock-err-alone',
    { help: 'clock-help-alone', told: 'clock-told-alone', noPad: true, look: help => face(at(p), help), explain: [`The short hand has passed ${p.h}.`, `The long hand shows ${p.m} minutes.`, `The time is ${words(at(p))}.`] }) }; };
  return lesson({
    id: 'clock', name: 'What time is it?', zh: '看钟：半点、一刻、几分', write: time,
    helps: ['time', 'mt_0XxyaQLRhn', 'mt_HNOPGJYiRK', 'mt_UNzojLkNdm'],
    card: ['#cfe9f5', `<circle cx="80" cy="55" r="42" fill="#fffdf8" stroke="#1d2f3f" stroke-width="5"/><path d="M80 55V24" stroke="#2a78a0" stroke-width="6" stroke-linecap="round"/><path d="M80 55L99 66" stroke="#b4501a" stroke-width="7" stroke-linecap="round"/>`],
    lines: {
      'watch-0': 'A clock has two hands. The short red hand tells the hour. The long blue hand tells the minutes.',
      'watch-1': 'The long hand points to twelve. The short hand points to three. It is three o\'clock.',
      'watch-2': 'Now the long hand is halfway around. The short hand is halfway to four. It is half past three.',
      'watch-3': 'A quarter of the way around is fifteen minutes. It is quarter past three.',
      'watch-4': 'Now there is only one quarter left to go. It is quarter to four.',
      'watch-5': 'Count in fives from twelve, and stop at ten. That is fifty minutes. Then count two small marks. It is three fifty-two. Next, we will do some together.',
      'step-hour': 'Look at the short red hand. *Which hour did it pass last?',
      'err-next-hour': 'The short hand has not come to that number yet. Take the one it has passed.',
      'err-long-hand': 'That is where the long hand points. Look at the short red hand.',
      'err-hour': 'Find the short red hand. Which two numbers is it between?',
      'help-hour': 'It is between two numbers. The smaller one is the hour, but after twelve comes one.',
      'told-hour': 'Here is the hour. The short hand has passed it.',
      'step-minutes': 'Now the long blue hand. *How many minutes is it after the hour?',
      'step-fives': 'The long hand is between two numbers. *Count in fives, up to the last number it passed.',
      'step-marks': 'Now add the small marks after that number. *How many minutes is it altogether?',
      'err-number': 'That is the number on the clock. Every number is five minutes, so count in fives.',
      'err-fives': 'You are five minutes out. Start at twelve and count in fives again.',
      'err-marks': 'Do not forget the small marks. Every small mark is one more minute.',
      'err-minutes': 'Start at twelve. Say five for one, ten for two, and go on to the long hand.',
      'help-minutes': 'Look at the numbers around the outside. They count in fives for you.',
      'told-minutes': 'Here are the minutes, counted from twelve.',
      'step-words': 'How do we say this time?',
      'err-to': 'Quarter to means that the next hour comes soon. Which hour comes next?',
      'err-words': 'Look how far around the long hand is. Is it a quarter, a half, or three quarters?',
      'help-words': 'The blue part shows how far the long hand has gone.',
      'told-words': 'Here is how we say it.',
      'alone': 'Now try one by yourself. Write the hour first, and then the minutes.',
      'alone-next': 'Here is another one. What time does the clock show?',
      'alone-last': 'Here is the last one. Look at the small marks too.',
      'err-only-minutes': 'Those are the minutes. Write the hour in front of them.',
      'err-only-hour': 'That is the hour. Now write the minutes after it.',
      'err-alone': 'Look at the short hand for the hour. Then count in fives for the minutes.',
      'help-alone': 'The numbers around the outside count the minutes for you.',
      'told-alone': 'First the short hand, then the long hand. This is the time.',
      'end': 'All done for today. Tell a grown-up what the two hands of a clock tell us.',
      'end-soon': 'Good try today. Tell a grown-up which hand shows the hour.',
    },
    watch: [[() => face(180), 'Short hand: hour. Long hand: minutes.'], [() => face(180), '3:00'], [() => face(210, true), 'half past 3 = 3:30'], [() => face(195, true), 'quarter past 3 = 3:15'], [() => face(225, true), 'quarter to 4 = 3:45'], [() => face(232, true), '50 + 2 = 52, so it is 3:52']],
    questions: rng => {
      const hours = shuffleWith([1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12], rng), q = [15, 30, 45], f = [5, 10, 20, 25, 35, 40, 50, 55], [m1, m2] = shuffleWith(q, rng), [m3, m4] = shuffleWith(f, rng), odd = shuffleWith([...Array(47).keys()].map(i => i + 11).filter(m => m % 5), rng);
      return {
        together: [{ title: TITLE, h: hours[0], m: m1, steps: p => [hour(p), minutes(p), inWords(p)] }, { title: TITLE, h: hours[1], m: m3, steps: p => [hour(p), minutes(p)] }, { title: TITLE, h: hours[2], m: odd[0], steps: p => [hour(p), minutes(p, 'clock-step-fives', fives(p)), minutes(p, 'clock-step-marks')] }],
        alone: [byYourself('clock-alone', { h: hours[3], m: m2 }), byYourself('clock-alone-next', { h: hours[4], m: m4 < 10 ? 20 : m4 }), byYourself('clock-alone-last', { h: hours[5], m: odd[1] })],
      };
    },
    tell: 'Tell a grown-up what the two hands of a clock tell us.', tellSoon: 'Tell a grown-up which hand shows the hour.',
    parent: ['短针看几点，长针看几分；长针从 12 开始，每个数字是 5 分钟，小格是 1 分钟。', '短针在 3 和 4 中间，长针指着 9，是几点？', '还没到 4 点，所以是 3 点 45 分，也叫 quarter to 4。'],
  });
})();

const NUMBERS = (() => {
  const { P, pick, int, until, write, alone, draw, eq, lesson, text } = KIT;
  const boxes = (list, gap = -1) => `<div class="kit-boxes">${list.map((n, i) => `<span class="${i === gap ? 'gap' : ''}">${i === gap ? '?' : n}</span>`).join('')}</div>`;
  const jumps = (list, by, gap = -1) => draw(P.hops(list.map((n, i) => i === gap ? '?' : n), list.slice(1).map(() => (by > 0 ? '+' : '−') + Math.abs(by))), 'The jumps between the numbers');
  const list = p => [0, 1, 2, 3, 4].map(i => p.a + i * p.by), TELL = { help: 'numbers-help-jump', told: 'numbers-told-jump' }, NEXT = { help: 'numbers-help-next', told: 'numbers-told-next' };
  const seen = p => p.gap === 4 ? list(p).slice(0, 4) : list(p);
  const row = (p, done) => done ? jumps(list(p), p.by) : boxes(list(p), p.gap);
  const jump = p => write('numbers-step-jump', Math.abs(p.by), [[Math.abs(p.by) + 1, 'numbers-err-jump-close'], [Math.abs(p.by) - 1, 'numbers-err-jump-close'], [p.a, 'numbers-err-first']], 'numbers-err-jump', { ...TELL, sum: 'The jump: ', look: help => help ? boxes(list(p), p.gap) + draw(P.hops(list(p).slice(0, 2), [p.by > 0 ? `+${p.by}` : `−${-p.by}`]), 'The first jump') : boxes(list(p), p.gap) });
  const slips = p => { const l = list(p), before = l[p.gap - 1]; return [[before + Math.sign(p.by), 'numbers-err-one'], [before - p.by, 'numbers-err-way'], [l[p.gap] + p.by, 'numbers-err-far'], [Math.abs(p.by), 'numbers-err-only-jump'], [before, 'numbers-err-same']]; };
  const fill = (p, say) => write(say, list(p)[p.gap], slips(p), 'numbers-err-next', { ...NEXT, look: (help, done) => done ? row(p, true) : help ? jumps(list(p), p.by, p.gap) : boxes(list(p), p.gap) });
  const TITLE = 'What number is missing?';
  const mine = (say, p) => ({ ...p, step: () => alone(say, TITLE, list(p)[p.gap], slips(p), 'numbers-err-next', { ...NEXT, look: (help, done) => done ? row(p, true) : help ? jumps(list(p), p.by, p.gap) : boxes(list(p), p.gap), explain: [`Every jump is ${eq(`${p.by > 0 ? '+' : '−'} ${Math.abs(p.by)}`)}.`, eq(`${list(p)[p.gap - 1]} ${p.by > 0 ? '+' : '−'} ${Math.abs(p.by)} = ${list(p)[p.gap]}`)] }) });
  return lesson({
    id: 'numbers', name: 'Number patterns', zh: '数列：找出每次变多少', helps: ['pattern', 'mt_W3VOAuFwVw', 'mt_OkSJfrmFb_', 'mt_aHAM29nidj'],
    card: ['#fdeeb5', `<path d="M20 62Q40 26 60 58M60 62Q80 26 100 58M100 62Q120 26 140 58" fill="none" stroke="#b4501a" stroke-width="5"/>${text(20, 88, '4')}${text(60, 88, '7')}${text(100, 88, '10')}${text(140, 88, '?')}`],
    lines: {
      'watch-0': 'Here are some numbers. They follow a rule. Let us find it.',
      'watch-1': 'From four to seven is three more. From seven to ten is three more again.',
      'watch-2': 'So the rule is, add three. After thirteen comes sixteen.',
      'watch-3': 'These numbers go down. From thirty to twenty-six is four less.',
      'watch-4': 'The rule is, take away four. After eighteen comes fourteen.',
      'watch-5': 'One number is missing here. The jump is five, so fifteen goes in the gap. Next, we will do some together.',
      'step-jump': 'Look at the first two numbers. *How big is the jump between them?',
      'err-jump-close': 'You are very close. Count on from one number to the next.',
      'err-first': 'That is the first number. How far is it from there to the second one?',
      'err-jump': 'Start at the first number. Count how many steps it is to the second one.',
      'help-jump': 'Look at the jump in the picture. It shows how far it is.',
      'told-jump': 'This is the jump. It is the same every time.',
      'step-next': 'Use the same jump again. *What number comes next?',
      'step-down': 'The numbers go down. Use the same jump. *What number comes next?',
      'step-gap': 'Now use the jump to fill the gap. *What number is missing?',
      'err-one': 'You counted only one step. The jump is bigger than that.',
      'err-way': 'That goes the wrong way. Are the numbers going up or down?',
      'err-far': 'That is one jump too far.',
      'err-only-jump': 'That is the jump. Add it to a number, or take it away.',
      'err-same': 'That number is there already. Jump once more.',
      'err-next': 'Start at the number before the gap, and make one jump.',
      'help-next': 'Look at the jumps in the picture. The last number before the gap can help you.',
      'told-next': 'Here it is. Every jump is the same.',
      'alone': 'Now try one by yourself. Find the jump first.',
      'alone-next': 'Here is another one. Look which way the numbers go.',
      'alone-last': 'Here is the last one. The gap is in the middle.',
      'end': 'All done for today. Tell a grown-up how you find the rule of a number pattern.',
      'end-soon': 'Good try today. Tell a grown-up how to count on in threes from four.',
    },
    watch: [[() => boxes([4, 7, 10, 13, '?'], 4), '4, 7, 10, 13 …'], [() => jumps([4, 7, 10], 3), '4 + 3 = 7 and 7 + 3 = 10'], [() => jumps([4, 7, 10, 13, 16], 3), '13 + 3 = 16'], [() => jumps([30, 26, 22, 18], -4), '30 − 4 = 26'], [() => jumps([30, 26, 22, 18, 14], -4), '18 − 4 = 14'], [() => jumps([5, 10, 15, 20, 25], 5), '10 + 5 = 15']],
    questions: rng => {
      const up = shuffleWith([4, 6, 7, 8], rng), down = shuffleWith([2, 3, 5, 6], rng), start = () => int(rng, 5, 40), a = by => ({ a: start(), by, gap: 4 });
      return {
        together: [{ ...a(up[0]), title: TITLE, steps: p => [jump(p), fill(p, 'numbers-step-next')] }, { a: int(rng, 50, 90), by: -down[0], gap: 4, title: TITLE, steps: p => [jump(p), fill(p, 'numbers-step-down')] }, { ...a(up[1]), gap: pick(rng, [2, 3]), title: TITLE, steps: p => [jump(p), fill(p, 'numbers-step-gap')] }],
        alone: [mine('numbers-alone', a(up[2])), mine('numbers-alone-next', { a: int(rng, 50, 90), by: -down[1], gap: 4 }), mine('numbers-alone-last', { ...a(pick(rng, [9, 11, 20])), gap: pick(rng, [2, 3]) })],
      };
    },
    tell: 'Tell a grown-up how you find the rule of a number pattern.', tellSoon: 'Tell a grown-up how to count on in threes from four.',
    parent: ['先看相邻两个数差多少，再用同样的一跳去找缺的数；数也可以越来越小。', '4、7、10、13，下一个是几？你怎么知道的？', '每次多 3，13 加 3 是 16。'],
  });
})();

// ---------- Sums with three digits, one under the other ----------
// top: small numbers over the columns. out: what is crossed out. result: the digits that are there already, null for an empty place
const { sumTable, digitsOf } = (() => {
  const digitsOf = n => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
  const cells = (list, look = () => '') => list.map((d, i) => `<td class="${look(i)}">${d ?? ''}</td>`).join('');
  return { digitsOf, sumTable: (a, b, sign, { top = [], out = [], result = [], glow = -1 } = {}) => `<table class="kit-sum"><tr class="kit-top"><td></td>${cells([0, 1, 2].map(i => top[i]))}</tr>
    <tr><td></td>${cells(digitsOf(a), i => `${out.includes(i) ? 'out' : ''} ${i === glow ? 'glow' : ''}`)}</tr><tr><td>${sign}</td>${cells(digitsOf(b), i => i === glow ? 'glow' : '')}</tr><tr class="kit-line"><td></td>${cells([0, 1, 2].map(i => result[i]), i => i === glow ? 'glow' : '')}</tr></table>` };
})();

const BIGADD = (() => {
  const { int, until, write, alone, eq, lesson, text } = KIT;
  const parts = p => { const [x, y] = [digitsOf(p.a), digitsOf(p.b)], ones = x[2] + y[2], ten = Math.floor(ones / 10), tens = x[1] + y[1] + ten, hundred = Math.floor(tens / 10); return { x, y, ones, ten, tens, hundred, all: p.a + p.b }; };
  const table = (p, upTo, glow) => { const s = parts(p); return sumTable(p.a, p.b, '+', { top: [upTo > 1 && s.hundred ? 1 : null, upTo > 0 && s.ten ? 1 : null], result: [upTo > 2 ? digitsOf(s.all)[0] : null, upTo > 1 ? s.tens % 10 : null, upTo > 0 ? s.ones % 10 : null], glow }); };
  const whole = (p, s) => [[s.all - 10 * s.ten - 100 * s.hundred, 'bigadd-err-all-new'], [s.all - 100 * s.hundred, 'bigadd-err-new-hundred'], [s.all - 10 * s.ten, 'bigadd-err-new-ten'], [s.all + 10, 'bigadd-err-close'], [s.all + 1, 'bigadd-err-close'], [s.all - 1, 'bigadd-err-close']];
  const ALL = { help: 'bigadd-help-all', told: 'bigadd-told-all' };
  const steps = p => { const s = parts(p); return [
    write('bigadd-step-ones', s.ones, [[s.ones % 10, 'bigadd-err-ones-only'], [Math.abs(s.x[2] - s.y[2]), 'bigadd-err-minus']], 'bigadd-err-count', { sum: `${s.x[2]} + ${s.y[2]} = `, help: 'bigadd-help-count', told: s.ten ? 'bigadd-told-ones' : 'bigadd-told-few', look: (help, done) => table(p, done ? 1 : 0, 2) }),
    write(s.ten ? 'bigadd-step-tens-new' : 'bigadd-step-tens', s.tens, [[s.tens - s.ten, 'bigadd-err-new-ten'], [s.tens % 10, 'bigadd-err-tens-only']], 'bigadd-err-count', { sum: 'Tens: ', help: s.ten ? 'bigadd-help-new-ten' : 'bigadd-help-count', told: s.hundred ? 'bigadd-told-tens' : 'bigadd-told-few', look: (help, done) => table(p, done ? 2 : 1, 1) }),
    write(s.hundred ? 'bigadd-step-all-new' : 'bigadd-step-all', s.all, whole(p, s), 'bigadd-err-all', { ...ALL, look: (help, done) => table(p, done ? 3 : 2, 0) }),
  ]; };
  const mine = (say, p) => ({ ...p, step: () => { const s = parts(p); return alone(say, `${p.a} + ${p.b}`, s.all, whole(p, s), 'bigadd-err-all', { ...ALL, sum: `${p.a} + ${p.b} = `, look: (help, done) => help ? table(p, done ? 3 : 2) : '',
    explain: [`Ones: ${eq(`${s.x[2]} + ${s.y[2]} = ${s.ones}`)}`, `Tens: ${eq(`${s.x[1]} + ${s.y[1]}${s.ten ? ' + 1' : ''} = ${s.tens}`)}`, `Hundreds: ${eq(`${s.x[0]} + ${s.y[0]}${s.hundred ? ' + 1' : ''} = ${digitsOf(s.all)[0]}`)}`, `${eq(`${p.a} + ${p.b} = ${s.all}`)}`] }); } });
  // Which columns make a new ten or a new hundred
  const two = (rng, ten, hundred) => until(() => { const a = int(rng, 112, 689), b = int(rng, 112, 489), p = { a, b }, s = parts(p); return s.all < 1000 && s.ones >= 10 === ten && s.tens >= 10 === hundred && s.ones % 10 && s.tens % 10 && s.x[1] && s.y[1] && a !== b && ![a, b].includes(247) ? { ...p, title: `${a} + ${b}` } : null; });
  return lesson({
    id: 'bigadd', name: 'Add big numbers', zh: '三位数加法（进位）', minutes: 8, helps: ['add3', 'mt_ewmuMMPAzP', 'mt_oDU_8zMZjp'],
    card: ['#e2f1ea', `${text(88, 42, '2 4 7', 27)}${text(84, 72, '+ 1 8 5', 27)}<path d="M44 80H122" stroke="#1d2f3f" stroke-width="4"/>${text(94, 102, '?', 24)}`],
    lines: {
      'watch-0': 'Write big numbers one under the other. Ones under ones, tens under tens, hundreds under hundreds.',
      'watch-1': 'Start with the ones. Seven and five make twelve.',
      'watch-2': 'Twelve is one ten and two ones. The two stays with the ones. The new ten goes over the tens.',
      'watch-3': 'Now the tens. Four and eight and the new one make thirteen tens.',
      'watch-4': 'Ten tens make a hundred. So three stays with the tens, and a new hundred goes over the hundreds.',
      'watch-5': 'Two hundreds and one hundred and the new one make four hundreds. The answer is four hundred and thirty-two. Next, we will do some together.',
      'step-ones': 'Start with the ones. *How many ones are there altogether?',
      'err-ones-only': 'That is what we write under the ones. How many ones were there altogether?',
      'err-minus': 'You took away. The sign says add.',
      'err-count': 'Add the numbers in the yellow boxes again. Count on from the bigger one.',
      'help-count': 'Say the bigger number. Then count on with your fingers.',
      'told-ones': 'Here are the ones. Ten ones make a new ten.',
      'step-tens': 'Now add the tens. *How many tens are there?',
      'step-tens-new': '*Now add the tens. Do not forget the new ten at the top. How many tens are there?',
      'err-new-ten': 'You left out the new ten. It is the small one at the top.',
      'err-tens-only': 'That is what we write under the tens. How many tens were there altogether?',
      'help-new-ten': 'Add the two yellow numbers first. Then add one more for the new ten.',
      'told-tens': 'Here are the tens. Ten tens make a new hundred.',
      'step-all': '*Now add the hundreds. *Then write the whole answer.',
      'step-all-new': '*Now add the hundreds, and the new hundred too. *Then write the whole answer.',
      'err-new-hundred': 'You left out the new hundred.',
      'told-few': 'There are fewer than ten here. So nothing new goes to the next place.',
      'err-all-new': 'You left out something new. Add the small ones at the top too.',
      'err-close': 'You are very close. Check the ones and the tens again.',
      'err-all': 'Go one place at a time. First the ones, then the tens, then the hundreds.',
      'help-all': 'The ones and the tens are there already. Add the hundreds, and look at the top.',
      'told-all': 'Here is the whole answer. We added one place at a time.',
      'alone': 'Now try one by yourself. Write the numbers under each other in the box.',
      'alone-next': 'Here is another one. Start with the ones.',
      'alone-last': 'Here is the last one. Look out for something new at the top.',
      'end': 'All done for today. Tell a grown-up what you do when the ones make more than nine.',
      'end-soon': 'Good try today. Tell a grown-up which place you add first.',
    },
    watch: [[() => sumTable(247, 185, '+'), '247 + 185'], [() => sumTable(247, 185, '+', { glow: 2 }), '7 + 5 = 12'], [() => sumTable(247, 185, '+', { top: [null, 1], result: [null, null, 2], glow: 2 }), '12 = 1 ten and 2 ones'], [() => sumTable(247, 185, '+', { top: [null, 1], result: [null, null, 2], glow: 1 }), '4 + 8 + 1 = 13'], [() => sumTable(247, 185, '+', { top: [1, 1], result: [null, 3, 2], glow: 1 }), '13 tens = 1 hundred and 3 tens'], [() => sumTable(247, 185, '+', { top: [1, 1], result: [4, 3, 2], glow: 0 }), '247 + 185 = 432']],
    questions: rng => ({ together: [two(rng, true, false), two(rng, false, true), two(rng, true, true)].map(p => ({ ...p, steps })), alone: [mine('bigadd-alone', two(rng, true, false)), mine('bigadd-alone-next', two(rng, false, true)), mine('bigadd-alone-last', two(rng, true, true))] }),
    tell: 'Tell a grown-up what you do when the ones make more than nine.', tellSoon: 'Tell a grown-up which place you add first.',
    parent: ['竖着对齐，从个位开始加；满 10 个就换成左边一位的 1 个，写在上面，下一位别忘了加上。', '247 加 185，个位 7 加 5 是 12，12 怎么写？', '个位写 2，10 个一变成 1 个十，放到十位上面，等一下一起加。'],
  });
})();

const BIGTAKE = (() => {
  const { int, until, write, choose, alone, eq, lesson, text } = KIT;
  const parts = p => {
    const x = digitsOf(p.a), y = digitsOf(p.b), ones = x[2] < y[2], zero = ones && !x[1], low = x[1] - (ones ? 1 : 0), hundred = low < y[1]; // low: tens left after one was opened
    return { x, y, ones, zero, hundred, topOnes: x[2] + (ones ? 10 : 0), topTens: low + (hundred ? 10 : 0), topHundreds: x[0] - (hundred ? 1 : 0), all: p.a - p.b };
  };
  const table = (p, upTo, glow, open = true) => { const s = parts(p), d = digitsOf(s.all); return sumTable(p.a, p.b, '−', { top: open ? [s.hundred && (s.zero || upTo > 0) ? s.topHundreds : null, s.zero || s.ones && !s.hundred ? (s.zero ? 9 : s.x[1] - 1) : s.hundred && upTo > 0 ? s.topTens : null, s.ones ? s.topOnes : null] : [], out: open ? [...(s.hundred && (s.zero || upTo > 0) ? [0] : []), ...(s.ones || s.hundred && upTo > 0 ? [1] : []), ...(s.ones ? [2] : [])] : [], result: [upTo > 2 ? d[0] : null, upTo > 1 ? d[1] : null, upTo > 0 ? d[2] : null], glow }); };
  const turned = p => Number(digitsOf(p.a).map((d, i) => Math.abs(d - digitsOf(p.b)[i])).join(''));
  const whole = (p, s) => [[turned(p), 'bigtake-err-turned'], ...(s.ones ? [[s.all + (s.zero ? 100 : 10), s.zero ? 'bigtake-err-old-hundred' : 'bigtake-err-old-ten']] : []), ...(s.hundred ? [[s.all + 100, 'bigtake-err-old-hundred']] : []), [p.a + p.b, 'bigtake-err-added'], [s.all + 1, 'bigtake-err-close'], [s.all - 1, 'bigtake-err-close'], [s.all + 10, 'bigtake-err-close']];
  const ALL = { help: 'bigtake-help-all', told: 'bigtake-told-all' }, YESNO = [['yes', 'Yes'], ['no', 'No']];
  const onesStep = (p, s) => write('bigtake-step-ones', s.topOnes - s.y[2], [[s.y[2] - s.x[2], 'bigtake-err-turned'], [s.topOnes, 'bigtake-err-not-yet']], 'bigtake-err-count', { sum: `${s.topOnes} − ${s.y[2]} = `, help: 'bigtake-help-count', told: 'bigtake-told-ones', look: (help, done) => table(p, done ? 1 : 0, 2) });
  const allStep = (p, s) => write('bigtake-step-all', s.all, whole(p, s), 'bigtake-err-all', { ...ALL, look: (help, done) => table(p, done ? 3 : 2, done ? -1 : 0) });
  const enough = p => choose('bigtake-step-enough', YESNO, 'no', [], 'bigtake-err-enough', { help: 'bigtake-help-enough', told: 'bigtake-told-enough', look: () => table(p, 0, 2, false) });
  const easy = p => { const s = parts(p); return [enough(p), onesStep(p, s), write('bigtake-step-tens', s.topTens - s.y[1], [[s.topTens - s.y[1] + 1, 'bigtake-err-old-ten']], 'bigtake-err-count', { sum: 'Tens: ', help: 'bigtake-help-tens', told: 'bigtake-told-tens', look: (help, done) => table(p, done ? 2 : 1, 1) }), allStep(p, s)]; };
  const zero = p => { const s = parts(p); return [choose('bigtake-step-where', [['tens', 'the tens'], ['hundreds', 'the hundreds']], 'hundreds', [['tens', 'bigtake-err-no-tens']], 'bigtake-err-no-tens', { help: 'bigtake-help-where', told: 'bigtake-told-where', look: () => table(p, 0, 1, false) }), onesStep(p, s), write('bigtake-step-nine', 9 - s.y[1], [[10 - s.y[1], 'bigtake-err-ten-gone'], [s.y[1], 'bigtake-err-turned']], 'bigtake-err-count', { sum: 'Tens: ', help: 'bigtake-help-tens', told: 'bigtake-told-nine', look: (help, done) => table(p, done ? 2 : 1, 1) }), allStep(p, s)]; };
  const mine = (say, p) => ({ ...p, step: () => { const s = parts(p); return alone(say, `${p.a} − ${p.b}`, s.all, whole(p, s), 'bigtake-err-all', { ...ALL, sum: `${p.a} − ${p.b} = `, look: (help, done) => help ? table(p, done ? 3 : 1) : '',
    explain: [`Ones: ${eq(`${s.topOnes} − ${s.y[2]} = ${s.topOnes - s.y[2]}`)}`, `Tens: ${eq(`${s.topTens} − ${s.y[1]} = ${s.topTens - s.y[1]}`)}`, `Hundreds: ${eq(`${s.topHundreds} − ${s.y[0]} = ${s.topHundreds - s.y[0]}`)}`, `${eq(`${p.a} − ${p.b} = ${s.all}`)}`] }); } });
  const two = (rng, ones, zero, hundred) => until(() => { const a = int(rng, 311, 987), b = int(rng, 112, a - 110), p = { a, b }, s = parts(p); return s.ones === ones && s.zero === zero && s.hundred === hundred && s.topHundreds > s.y[0] && s.y[1] && s.x[2] !== s.y[2] && (zero ? s.x[1] === 0 && s.y[1] < 9 : s.x[1] > 1) && ![352, 304].includes(a) ? { ...p, title: `${a} − ${b}` } : null; });
  return lesson({
    id: 'bigtake', name: 'Take away in hundreds', zh: '三位数减法（退位，中间有 0）', minutes: 9, helps: ['sub3', 'mt_ewmuMMPAzP', 'mt_oDU_8zMZjp'],
    card: ['#fbdcd2', `${text(88, 42, '3 0 4', 27)}${text(84, 72, '− 1 2 8', 27)}<path d="M44 80H122" stroke="#1d2f3f" stroke-width="4"/>${text(94, 102, '?', 24)}`],
    lines: {
      'watch-0': 'We take away one place at a time, and start with the ones. Two is not enough to take away eight.',
      'watch-1': 'So we open one of the five tens. Now there are four tens and twelve ones.',
      'watch-2': 'Twelve take away eight is four. Four tens take away two tens is two. Three hundreds take away one is two.',
      'watch-3': 'This one is harder. Four is not enough, and there are no tens to open.',
      'watch-4': 'So we open a hundred. That makes ten tens. Then we open one of those tens. Now there are nine tens and fourteen ones.',
      'watch-5': 'Now it is easy. Fourteen take away eight is six. Nine tens take away two is seven. Two hundreds take away one is one. Next, we will do some together.',
      'step-enough': 'Look at the ones in the yellow boxes. *Is the top number enough to take the other one away?',
      'err-enough': 'We take the bottom number away from the top one. Is the top one big enough?',
      'help-enough': 'Say both numbers in the yellow boxes. The top one is smaller.',
      'told-enough': 'It is not enough. So we open a ten.',
      'step-ones': 'Now there are ten more ones. *How many ones are left?',
      'err-turned': 'You took the top number away from the bottom one. It has to be the other way.',
      'err-not-yet': 'Those are the ones we have now. Take the bottom number away from them.',
      'err-count': 'Take the bottom number away from the small number at the top. Count back.',
      'help-count': 'Start at the bottom number, and count up to the top one. How many steps is it?',
      'told-ones': 'Here are the ones that are left.',
      'step-tens': 'One ten was opened. *How many tens are left when we take away?',
      'step-nine': 'Now there are nine tens at the top. *How many tens are left when we take away?',
      'err-old-ten': 'One ten was opened, so there is one ten less at the top.',
      'err-ten-gone': 'There were ten tens. But one of them was opened for the ones, so there are nine.',
      'help-tens': 'Look at the small number at the top. Take the bottom number away from it.',
      'told-tens': 'Here are the tens that are left.',
      'told-nine': 'Nine tens at the top, and this many are left.',
      'step-where': 'The top ones are not enough. *Where can we get more?',
      'err-no-tens': 'There is a zero in the tens. There are no tens to open.',
      'help-where': 'Go one place more to the left. What is there?',
      'told-where': 'We open a hundred. Then we have ten tens, and we open one of those.',
      'step-all': 'Now finish it. *Write the whole answer.',
      'err-old-hundred': 'One hundred was opened, so there is one hundred less at the top.',
      'err-added': 'You added. The sign says take away.',
      'err-close': 'You are very close. Check every place again.',
      'err-all': 'Go one place at a time. Start with the ones.',
      'help-all': 'Look at the small numbers at the top. They show what is left after we opened something.',
      'told-all': 'Here is the whole answer, one place at a time.',
      'alone': 'Now try one by yourself. *Look at the ones first. *Are there enough?',
      'alone-next': 'Here is another one. This time, look at the tens too.',
      'alone-last': 'Here is the last one. There is a zero in the middle.',
      'end': 'All done for today. Tell a grown-up what you do when there is a zero in the middle.',
      'end-soon': 'Good try today. Tell a grown-up what it means to open a ten.',
    },
    watch: [[() => sumTable(352, 128, '−', { glow: 2 }), '2 is less than 8'], [() => sumTable(352, 128, '−', { top: [null, 4, 12], out: [1, 2], glow: 2 }), '5 tens = 4 tens and 10 ones'], [() => sumTable(352, 128, '−', { top: [null, 4, 12], out: [1, 2], result: [2, 2, 4] }), '352 − 128 = 224'], [() => sumTable(304, 128, '−', { glow: 1 }), 'There are 0 tens'], [() => sumTable(304, 128, '−', { top: [2, 9, 14], out: [0, 1, 2] }), '304 = 2 hundreds, 9 tens and 14 ones'], [() => sumTable(304, 128, '−', { top: [2, 9, 14], out: [0, 1, 2], result: [1, 7, 6] }), '304 − 128 = 176']],
    questions: rng => ({ together: [{ ...two(rng, true, false, false), steps: easy }, { ...two(rng, true, true, true), steps: zero }, { ...two(rng, true, true, true), steps: zero }], alone: [mine('bigtake-alone', two(rng, true, false, false)), mine('bigtake-alone-next', two(rng, false, false, true)), mine('bigtake-alone-last', two(rng, true, true, true))] }),
    tell: 'Tell a grown-up what you do when there is a zero in the middle.', tellSoon: 'Tell a grown-up what it means to open a ten.',
    parent: ['从个位开始减；不够减就拆开左边的 1 个；十位是 0，就先拆 1 个百，变成 9 个十和 10 个一。', '304 减 128，4 减 8 不够，十位又是 0，怎么办？', '拆开 1 个百，剩 2 个百、9 个十、14 个一，再一位一位减，是 176。'],
  });
})();

const COMPARE = (() => {
  const { pick, int, until, choose, alone, lesson, text } = KIT;
  const table = (list, glow = -1, names = []) => `<table class="kit-sum kit-places"><tr class="kit-heads"><td></td><td>hundreds</td><td>tens</td><td>ones</td></tr>${list.map((n, i) => `<tr><td>${names[i] ?? ''}</td>${digitsOf(n).map((d, k) => `<td class="${k === glow ? 'glow' : ''}">${k === 0 && !d ? '' : d}</td>`).join('')}</tr>`).join('')}</table>`;
  const differ = (a, b) => digitsOf(a).findIndex((d, i) => d !== digitsOf(b)[i]);
  const line = { 0: 'compare-err-hundreds', 1: 'compare-err-tens', 2: 'compare-err-ones' };
  const bigger = p => choose('compare-step-bigger', p.list.map(n => [String(n), n]), String(Math.max(...p.list)), [], line[differ(...p.list)], { help: 'compare-help-places', told: 'compare-told-bigger', look: help => table(p.list, help ? differ(...p.list) : -1) });
  const sign = p => { const [a, b] = p.list; return choose('compare-step-sign', [['more', '&gt;'], ['less', '&lt;'], ['same', '=']], a > b ? 'more' : 'less', [['same', 'compare-err-equal']], 'compare-err-sign', { help: 'compare-help-sign', told: 'compare-told-sign', look: (help, done) => `<p class="kit-big">${a} <span class="kit-hole">${done ? (a > b ? '&gt;' : '&lt;') : '?'}</span> ${b}</p>${help ? table(p.list, differ(a, b)) : ''}` }); };
  const extreme = (p, most) => { const list = p.list, right = Math[most ? 'max' : 'min'](...list), short = Math.min(...list); return choose(most ? 'compare-step-most' : 'compare-step-least', list.map(n => [String(n), n]), String(right), most && short < 100 ? [[String(short), 'compare-err-short']] : [], most ? 'compare-err-most' : 'compare-err-least', { help: 'compare-help-places', told: most ? 'compare-told-most' : 'compare-told-least', look: help => table(list, help ? 0 : -1) }); };
  const END = { help: 'compare-help-alone', told: 'compare-told-alone' };
  const chips = list => `<div class="kit-boxes">${list.map(n => `<span>${n}</span>`).join('')}</div>`;
  const most = (say, list, big) => ({ list, step: () => { const right = Math[big ? 'max' : 'min'](...list); return alone(say, `Write the ${big ? 'biggest' : 'smallest'} number.`, right, list.map(n => [n, n < 100 && big ? 'compare-err-short' : big ? 'compare-err-most' : 'compare-err-least']), 'compare-err-copy', { ...END, noPad: true, look: help => help ? table(list, 0) : chips(list), explain: [`Look at the hundreds first${list.some(n => n < 100) ? `. ${Math.min(...list)} has no hundreds` : ''}.`, 'When they are the same, look at the tens.', `The ${big ? 'biggest' : 'smallest'} number is ${right}.`] }); } });
  const digit = (say, p) => ({ ...p, step: () => { const { h, o, up } = p, t = up ? 8 : 1, want = up ? 9 : 0, box = `${h}<span class="kit-hole">?</span>${o}`; return alone(say, `${box} is ${up ? 'bigger' : 'smaller'} than ${h}${t}${o}. What is the missing digit?`, want, [[t, 'compare-err-same-digit'], [up ? 0 : 9, 'compare-err-way']], 'compare-err-digit', { ...END, help: 'compare-help-digit', look: (help, done) => help ? table([h * 100 + t * 10 + o, ...(done ? [h * 100 + want * 10 + o] : [])], 1) : '', explain: ['The hundreds and the ones are the same, so the tens decide.', `Only ${want} is ${up ? 'bigger' : 'smaller'} than ${t}.`] }); } });
  // The same digits in another order, so that a look at one of them is not enough
  const mixed = rng => { const d = shuffleWith([2, 3, 4, 5, 6, 7, 8, 9], rng).slice(0, 3), n = ([a, b, c]) => a * 100 + b * 10 + c; return [n(d), n([d[0], d[2], d[1]]), n([d[1], d[0], d[2]]), n([d[2], d[1], d[0]])]; };
  return lesson({
    id: 'compare', name: 'Which is bigger?', zh: '比大小：从最左边看起', helps: ['mt_U0waNfD8PB', 'mt_AQcVRBddko', 'mt_19j_5AuuQI', 'mt_MHaiUd2FLA'],
    card: ['#e6dcf0', `${text(38, 66, '352', 30)}${text(80, 66, '&gt;', 34)}${text(122, 66, '325', 30)}`],
    lines: {
      'watch-0': 'Which number is bigger? Look at the place on the left first. That is the hundreds.',
      'watch-1': 'Both have three hundreds. So we go to the next place, the tens.',
      'watch-2': 'Five tens are more than two tens. So the first number is bigger. We do not need the ones.',
      'watch-3': 'This is the sign. The open side looks at the bigger number.',
      'watch-4': 'Now look at this one. Ninety-eight has big digits, but it has no hundreds. So it is smaller.',
      'watch-5': 'To put numbers in order, look at the hundreds first. Then look at the tens, and then at the ones. Next, we will do some together.',
      'step-bigger': 'Which number is bigger?',
      'err-hundreds': 'Look at the hundreds first. Which number has more hundreds?',
      'err-tens': 'The hundreds are the same. Now look at the tens.',
      'err-ones': 'The hundreds and the tens are the same. Now look at the ones.',
      'help-places': 'Start on the left. The yellow boxes show where to look.',
      'told-bigger': 'This one is bigger. The yellow place decides.',
      'step-sign': 'Which sign goes between the two numbers?',
      'err-equal': 'That sign means the same. Are the two numbers the same?',
      'err-sign': 'The open side of the sign looks at the bigger number. Which one is bigger?',
      'help-sign': 'Look at the yellow boxes to find the bigger number. Turn the open side to it.',
      'told-sign': 'Here is the sign. The open side looks at the bigger number.',
      'step-least': 'Now there are three numbers. *Which one is the smallest?',
      'step-most': 'And which one is the biggest?',
      'err-least': 'Another one is smaller. *Look at the hundreds first. A number without hundreds is small.',
      'err-most': 'Another one is bigger. Look at the hundreds first, and then at the tens.',
      'err-short': 'That number has big digits, but it has no hundreds.',
      'told-least': 'This one is the smallest.',
      'told-most': 'This one is the biggest.',
      'alone': 'Now try one by yourself. Look at the hundreds first.',
      'alone-next': 'Here is another one. Read what it asks for.',
      'alone-last': 'Here is the last one. Which digit fits in the box?',
      'err-copy': 'Write one of the numbers in the boxes. Check every digit.',
      'help-alone': 'Look at the yellow boxes. They are the hundreds.',
      'told-alone': 'Look from left to right, one place at a time. Then this is the right one.',
      'err-same-digit': 'Then both numbers are the same. It has to be different.',
      'err-way': 'That goes the wrong way. *Read again. *Is it bigger or smaller?',
      'err-digit': 'The hundreds are the same. So look only at the tens.',
      'help-digit': 'Look at the yellow box. Which digit fits, when you look at that one?',
      'end': 'All done for today. Tell a grown-up how you find the bigger one of two numbers.',
      'end-soon': 'Good try today. Tell a grown-up which place you look at first.',
    },
    watch: [[() => table([352, 325], 0), '352 or 325?'], [() => table([352, 325], 1), '3 hundreds and 3 hundreds'], [() => table([352, 325], 1), '352 is bigger'], [() => '<p class="kit-big">352 <span class="kit-hole">&gt;</span> 325</p>', '352 is bigger than 325'], [() => table([98, 304], 0), '98 is smaller than 304'], [() => table([98, 304, 340], 0), '98, 304, 340']],
    questions: rng => {
      const a = mixed(rng), b = mixed(rng), c = mixed(rng), d = mixed(rng), e = mixed(rng), small = pick(rng, [87, 89, 96, 97, 79]);
      return {
        together: [{ list: shuffleWith([a[0], pick(rng, [a[1], a[2], a[0] - a[0] % 10 + (a[0] % 10 === 9 ? 2 : a[0] % 10 + 1)])], rng), title: 'Which number is bigger?', steps: p => [bigger(p)] }, { list: [b[0], b[2]], title: 'Bigger or smaller?', steps: p => [sign(p)] }, { list: shuffleWith([small, c[0], c[1]], rng), title: 'Three numbers', steps: p => [extreme(p, false), extreme(p, true)] }],
        alone: [most('compare-alone', shuffleWith([small === 87 ? 98 : 87, ...d.slice(0, 3)], rng), true), most('compare-alone-next', shuffleWith(e, rng), false), digit('compare-alone-last', { h: int(rng, 2, 9), o: int(rng, 2, 9), up: rng() < .5 })],
      };
    },
    tell: 'Tell a grown-up how you find the bigger one of two numbers.', tellSoon: 'Tell a grown-up which place you look at first.',
    parent: ['比大小从最左边的一位看起，一样了再看下一位；98 的数字大，但没有百，所以比 304 小。', '352 和 325 哪个大？要不要看个位？', '百位一样，十位 5 比 2 大，所以 352 大，不用看个位。'],
  });
})();

const PARTS = (() => {
  const { P, pick, int, write, choose, paint, alone, draw, eq, lesson, text } = KIT;
  const ON = '#f5a35c', OFF = '#fffdf8', INK = '#1d2f3f', NAMES = { 2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 8: 'eighths' };
  // A pizza in n parts, k of them coloured. at: other places for the cuts, from 0 to 1
  const pie = (n, k, at = [...Array(n).keys()].map(i => i / n), r = 88) => { const spot = f => [100 + r * Math.sin(f * 2 * Math.PI), 100 - r * Math.cos(f * 2 * Math.PI)].map(v => v.toFixed(1)); return P.pic(200, 200, at.map((f, i) => { const g = at[i + 1] ?? 1; return `<path class="part" d="M100 100L${spot(f)}A${r} ${r} 0 ${g - f > .5 ? 1 : 0} 1 ${spot(g)}Z" fill="${i < k ? ON : OFF}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`; }).join('')); };
  const bar = (n, k, w = 420) => P.pic(w + 8, 74, [...Array(n).keys()].map(i => `<rect class="part" x="${4 + i * w / n}" y="5" width="${w / n}" height="62" fill="${i < k ? ON : OFF}" stroke="${INK}" stroke-width="4"/>`).join(''));
  const frac = (a, b) => `<span class="kit-frac"><b>${a}</b><b>${b}</b></span>`;
  const show = p => draw((p.round ? pie : bar)(p.n, p.k), 'A shape in equal parts'), BOTTOM = { help: 'parts-help-bottom', told: 'parts-told-bottom' }, TOP = { help: 'parts-help-top', told: 'parts-told-top' };
  const bottom = p => write('parts-step-bottom', p.n, [[p.n - p.k, 'parts-err-white'], [p.k, 'parts-err-coloured']], 'parts-err-count', { ...BOTTOM, sum: 'Bottom number: ', look: (help, done) => show(p) + (done ? frac('?', p.n) : frac('?', '?')) });
  const top = p => write('parts-step-top', p.k, [[p.n, 'parts-err-all'], [p.n - p.k, 'parts-err-white-top']], 'parts-err-count-top', { ...TOP, sum: 'Top number: ', look: (help, done) => show(p) + frac(done ? p.k : '?', p.n) });
  const equal = p => choose('parts-step-equal', shuffled(pizza(p.n), pizza(p.n, p.cuts), p.first), p.first ? 'a' : 'b', [], 'parts-err-equal', { help: 'parts-help-equal', told: 'parts-told-equal', look: () => '' });
  const colour = p => paint('parts-step-colour', { rows: 1, cols: p.n, want: [1, p.k], field: 'strip' }, (r, c) => c === p.n ? 'parts-err-colour-all' : 'parts-err-colour', { help: 'parts-help-colour', told: 'parts-told-colour', note: 'Slide along the cake.', look: () => `<p class="kit-big">${frac(p.k, p.n)}</p>` });
  const pizza = (n, cuts) => P.svg(pie(n, 0, cuts), 'A pizza in four parts');
  const shuffled = (even, uneven, first) => [['a', first ? even : uneven], ['b', first ? uneven : even]];
  const biggest = p => choose('parts-step-bigger', [['a', frac(1, p.a)], ['b', frac(1, p.b)]], p.a < p.b ? 'a' : 'b', [], 'parts-err-bigger', { help: 'parts-help-bigger', told: 'parts-told-bigger', look: help => help ? draw(bar(p.a, 1), 'One part of the first bar') + draw(bar(p.b, 1), 'One part of the second bar') : `<p class="kit-big">${frac(1, p.a)} or ${frac(1, p.b)}</p>` });
  const mine = (say, p, ask) => ({ ...p, step: () => ({
    bottom: () => alone(say, 'How much is coloured? Write the bottom number.', p.n, [[p.n - p.k, 'parts-err-white'], [p.k, 'parts-err-coloured']], 'parts-err-count', { ...BOTTOM, sum: `${p.k} out of `, noPad: true, look: () => show(p), explain: [`There are ${p.n} equal parts.`, `${p.k} ${p.k === 1 ? 'is' : 'are'} coloured: ${eq(`${p.k}/${p.n}`)}.`] }),
    top: () => alone(say, `How many ${NAMES[p.n]} are coloured?`, p.k, [[p.n, 'parts-err-all'], [p.n - p.k, 'parts-err-white-top']], 'parts-err-count-top', { ...TOP, noPad: true, look: () => show(p), explain: [`Every part is one of ${p.n} equal parts.`, `${p.k} of them ${p.k === 1 ? 'is' : 'are'} coloured: ${eq(`${p.k}/${p.n}`)}.`] }),
    left: () => alone(say, `${p.k}/${p.n} is coloured. How many more ${NAMES[p.n]} make one whole?`, p.n - p.k, [[p.k, 'parts-err-coloured-left'], [p.n, 'parts-err-whole']], 'parts-err-left', { help: 'parts-help-left', told: 'parts-told-left', noPad: true, look: () => show(p), explain: [`One whole is ${eq(`${p.n}/${p.n}`)}.`, eq(`${p.k} + ${p.n - p.k} = ${p.n}`)] }),
  })[ask]() });
  return lesson({
    id: 'parts', name: 'Equal parts of a whole', zh: '分数：把一个东西平均分', helps: ['mt_g3W0mdADVu', 'mt_gC-6JXAG5S', 'mt_hyvHv2BCwb', 'mt_-hTTat0mBR', 'mt_ndGqFPWyen', 'mt_Xp-rj46S2w'],
    card: ['#fde3c8', `<circle cx="80" cy="55" r="40" fill="#fffdf8" stroke="#1d2f3f" stroke-width="4"/><path d="M80 55V15A40 40 0 1 1 40 55Z" fill="${ON}" stroke="#1d2f3f" stroke-width="4" stroke-linejoin="round"/><path d="M80 95V15M40 55H120" stroke="#1d2f3f" stroke-width="4"/>`],
    lines: {
      'watch-0': 'This pizza is cut into four parts. All the parts are the same size. We say, equal parts.',
      'watch-1': 'This one has four parts too, but they are not the same size. So they are not quarters.',
      'watch-2': 'One part out of four equal parts is one quarter.',
      'watch-3': 'Now three parts are coloured. That is three quarters.',
      'watch-4': 'The bottom number says how many equal parts there are. The top number says how many we have.',
      'watch-5': 'One quarter is bigger than one eighth. More parts means smaller parts. Next, we will do some together.',
      'step-equal': 'Which picture is cut into equal parts?',
      'err-equal': 'Look at the parts. Would you be happy with any one of them?',
      'help-equal': 'Look for the picture where every part is just as big as the next one.',
      'told-equal': 'Here all the parts are the same size.',
      'step-colour': 'This long cake has equal parts. *Colour this much of it.',
      'err-colour': 'Look at the top number again. It says how many parts to colour.',
      'err-colour-all': 'That is the whole cake. Look at the top number again.',
      'help-colour': 'The top number says how many parts to colour. Count them as you go.',
      'told-colour': 'Now it is the same as the top number.',
      'step-bottom': '*How many equal parts are there altogether? That is the bottom number.',
      'err-white': 'Those are the white parts. Count the coloured ones as well.',
      'err-coloured': 'Those are the coloured parts. For the bottom number, count all of them.',
      'err-count': 'Count every part once, the coloured ones and the white ones.',
      'help-bottom': 'Put your finger on each part, and count them all.',
      'told-bottom': 'This is how many equal parts there are.',
      'step-top': '*How many of the parts are coloured? That is the top number.',
      'err-all': 'That is how many parts there are altogether. How many are coloured?',
      'err-white-top': 'Those are the white ones. Count the coloured ones.',
      'err-count-top': 'Count only the coloured parts.',
      'help-top': 'Put your finger on each coloured part, and count.',
      'told-top': 'This is how many parts are coloured.',
      'step-bigger': 'You can have one of these pieces of the same cake. *Which piece is bigger?',
      'err-bigger': 'The bottom number says into how many parts the cake is cut. What happens when there are more?',
      'help-bigger': 'Look at the two bars. Which coloured part is longer?',
      'told-bigger': 'Fewer parts means bigger parts.',
      'alone': 'Now try one by yourself. Count all the equal parts.',
      'alone-next': 'Here is another one. Read what it asks for.',
      'alone-last': 'Here is the last one. How many more parts do we need for a whole one?',
      'err-coloured-left': 'Those are the coloured ones. How many are not coloured yet?',
      'err-whole': 'That is how many make one whole. Some are coloured already.',
      'err-left': 'Count the white parts. They are missing for a whole one.',
      'help-left': 'Put your finger on each white part, and count.',
      'told-left': 'These parts are missing for a whole one.',
      'end': 'All done for today. Tell a grown-up what the two numbers of a fraction mean.',
      'end-soon': 'Good try today. Tell a grown-up what equal parts are.',
    },
    watch: [[() => draw(pie(4, 0), 'Four equal parts'), '4 equal parts'], [() => draw(pie(4, 0, [0, .1, .45, .6]), 'Four parts that are not equal'), 'Not equal'], [() => draw(pie(4, 1), 'One quarter'), '1/4 is one quarter'], [() => draw(pie(4, 3), 'Three quarters'), '3/4 is three quarters'], [() => draw(pie(4, 3), 'Three quarters') + frac(3, 4), '3 coloured, 4 parts'], [() => draw(bar(4, 1), 'One quarter') + draw(bar(8, 1), 'One eighth'), '1/4 is bigger than 1/8']],
    questions: rng => {
      const n = shuffleWith([3, 5, 6, 8], rng), of = (n, round) => ({ n, k: int(rng, n === 3 ? 2 : 2, n - 1), round }), cuts = pick(rng, [[0, .12, .5, .62], [0, .35, .45, .8], [0, .2, .3, .6]]);
      const c = { n: 4, k: pick(rng, [1, 3]), round: true, cuts, first: rng() < .5 }, fit = q => q.k * 2 === q.n ? { ...q, k: q.k + 1 } : q;
      return {
        together: [{ ...c, title: 'Equal parts', steps: p => [equal(p), colour(p)] }, { ...fit(of(n[0], rng() < .5)), title: 'How much is coloured?', steps: p => [bottom(p), top(p)] }, { a: pick(rng, [2, 3, 4]), b: pick(rng, [5, 6, 8]), title: 'One piece of the cake', steps: p => [biggest(p)] }].map((p, i) => i === 2 && rng() < .5 ? { ...p, a: p.b, b: p.a } : p),
        alone: [mine('parts-alone', fit(of(n[1], true)), 'bottom'), mine('parts-alone-next', fit(of(n[2], false)), 'top'), mine('parts-alone-last', fit(of(n[3], false)), 'left')],
      };
    },
    tell: 'Tell a grown-up what the two numbers of a fraction mean.', tellSoon: 'Tell a grown-up what equal parts are.',
    parent: ['分数要平均分；下面的数是一共分成几份，上面的数是有几份；分得越多，每份越小。', '1/4 和 1/8，哪一块大？为什么？', '1/4 大，因为只切成 4 块，每块更大。'],
  });
})();
if (typeof module !== 'undefined') module.exports = { READ_CLOCK, NUMBERS, BIGADD, BIGTAKE, COMPARE, PARTS };
