// One small lesson: two-digit take away with regrouping. One of the cards behind the Lessons door, see lessons.js.
// The rules come first and need no page, so Node can test them. The screens are below.
if (typeof module !== 'undefined') globalThis.registerLesson = require('./lessons.js').registerLesson;

// Everything the teacher says. Each line has its own recording: python3 tools/make-edge-audio.py
// Only the fixed example may say numbers. The other sums are random.
const LESSON_LINES = {
  'lesson-watch-0': 'Let us work out fifty-four take away twenty-eight. Watch the number line.',
  'lesson-watch-1': 'First, take away the tens. Fifty-four take away twenty is thirty-four.',
  'lesson-watch-2': 'We still need to take away eight. Take away four first, to get to thirty.',
  'lesson-watch-3': 'Now take away the other four. Thirty take away four is twenty-six.',
  'lesson-watch-4': 'So fifty-four take away twenty-eight is twenty-six. Next, we will do some together.',
  'lesson-step-0': 'First, take away the tens.',
  'lesson-step-1': 'Next, take away some ones to get to a tens number.',
  'lesson-step-2': 'Now take away the ones that are left.',
  'lesson-again': 'Let us do one more together. *First, take away the tens.',
  'lesson-up': 'That number went up. Take away goes down. *Try again.',
  'lesson-close': 'You are very close. *Check your counting and try again.',
  'lesson-other': 'Find the first number on the line. *Count back from there.',
  'lesson-line-tens': 'Look at the line. *Count back in tens.',
  'lesson-line-ones': 'Look at the line. *Count back in ones.',
  'lesson-told': 'Here is this step. Look where we land.',
  'lesson-right': 'Yes, that is right.',
  'lesson-alone': 'Now try one by yourself. Use the box if you like.',
  'lesson-alone-next': 'Here is another one. Use the box if you like.',
  'lesson-alone-wrong': 'Not quite. Have a look at the answer.',
  'lesson-end': 'All done for today. Tell a grown-up how you did it.',
  'lesson-end-soon': 'That is enough for today. We can do this again another day. Tell a grown-up how you did it.',
};

// Take away the tens, then get to a tens number, then take away what is left.
function lessonSteps(a, b) {
  const tens = b - b % 10, ones = a % 10;
  let from = a;
  return [tens, ones, b % 10 - ones].map(take => ({ from, take, to: from -= take }));
}
const lessonSum = (a, b) => ({ a, b, answer: a - b, steps: lessonSteps(a, b) });
const LESSON_EXAMPLE = lessonSum(54, 28);

// The top number has some ones, but fewer than the other. More than 20 is left after the tens are gone.
const LESSON_SUMS = [];
for (let a = 11; a < 100; a++) for (let b = 11; b < a; b++)
  if (a % 10 && a % 10 < b % 10 && a - (b - b % 10) > 20) LESSON_SUMS.push([a, b]);

// What went wrong the first time, so the hint fits.
const lessonMistake = ({ from, to }, given) => given > from ? 'lesson-up' : Math.abs(given - to) === 1 ? 'lesson-close' : 'lesson-other';

// right, of: the sums done alone. say: the line to read out now. moves: steps forward so far, for the hero on the road.
const newLesson = () => ({ part: 'watch', frame: 0, round: 1, moves: 0, used: [], right: 0, of: 0, say: 'lesson-watch-0' });

function lessonNewSum(l, say, rng) {
  const free = LESSON_SUMS.filter(([a, b]) => !(a === LESSON_EXAMPLE.a && b === LESSON_EXAMPLE.b) && !l.used.includes(`${a} ${b}`));
  const [a, b] = free[Math.floor(rng() * free.length)];
  l.used.push(`${a} ${b}`);
  Object.assign(l, { sum: lessonSum(a, b), step: 0, misses: 0, given: null, say });
}

function lessonCheck(l, given) {
  l.given = given;
  if (l.part === 'alone') {
    const first = !l.misses; // only the first try goes into the result
    l.ok = given === l.sum.answer;
    if (first) { l.of++; if (l.ok) l.right++; else l.wrong++; }
    if (first && !l.ok) globalThis.noteSlip?.(`${l.sum.a} − ${l.sum.b} = ?`, given, l.sum.answer);
    if (!l.ok) l.misses++;
    l.say = l.ok ? 'lesson-right' : first ? lessonMistake({ from: l.sum.a, to: l.sum.answer }, given) : l.misses === 2 ? 'lesson-line-ones' : 'lesson-alone-wrong';
    return;
  }
  const step = l.sum.steps[l.step];
  if (given === step.to) {
    Object.assign(l, { step: l.step + 1, misses: 0, given: null, moves: l.moves + 1 });
    l.say = l.step < 3 ? 'lesson-step-' + l.step : 'lesson-right';
  } else l.say = [lessonMistake(step, given), l.step ? 'lesson-line-ones' : 'lesson-line-tens', 'lesson-told'][l.misses++];
}

// Alone: right, or wrong for the third time. After the second one comes a smaller sum (lessons.js). (A lesson kept from before has an answer and no misses: it is done too.)
const aloneOver = l => l.given !== null && (l.ok || !l.misses || l.misses > 2);

function lessonNext(l, rng = Math.random) {
  l.moves++;
  if (l.part === 'watch') {
    if (l.frame < 4) { l.say = 'lesson-watch-' + ++l.frame; return; }
    Object.assign(l, { part: 'together', left: 2 });
    lessonNewSum(l, 'lesson-step-0', rng);
  } else if (l.part === 'together') {
    if (l.misses === 3 && l.step < 2) { Object.assign(l, { step: l.step + 1, misses: 0, given: null }); l.say = 'lesson-step-' + l.step; return; }
    if (--l.left) { lessonNewSum(l, 'lesson-step-0', rng); return; }
    Object.assign(l, { part: 'alone', left: 2, wrong: 0 });
    lessonNewSum(l, 'lesson-alone', rng);
  } else if (--l.left) lessonNewSum(l, 'lesson-alone-next', rng);
  else if (l.wrong && l.round === 1) {
    Object.assign(l, { part: 'together', left: 1, round: 2 });
    lessonNewSum(l, 'lesson-again', rng);
  } else Object.assign(l, { part: 'end', say: l.wrong ? 'lesson-end-soon' : 'lesson-end' });
}

if (typeof module !== 'undefined') module.exports = { LESSON_LINES, LESSON_EXAMPLE, LESSON_SUMS, lessonSteps, lessonMistake, newLesson, lessonCheck, lessonNext, aloneOver };

// ---------- Screens ----------
let lesson = null, jumpsShown = 0; // jumps already on the line at the last screen: only a new one moves

// An empty number line, not to scale: every number needs room to be read. done: jumps to draw. help: also show the next jump as little ones to count.
function numberLine({ a, steps }, done, help) {
  const base = 128, small = 108 / (steps[1].take + steps[2].take); // the ones share what the tens leave, with room to count the little jumps
  const x = [500];
  steps.forEach(({ take }, i) => x.push(x[i] - (i ? 76 + take * small : 200)));
  const arc = (from, to, high) => `M${from} ${base} Q${(from + to) / 2} ${base - 2 * high} ${to} ${base}`;
  const mark = (at, text, more = '') => `<g class="${more}"><path d="M${at} ${base - 8}v16"/><text x="${at}" y="${base + 40}">${text}</text></g>`;
  const jump = ({ take, to }, i) => {
    const high = i ? 48 : 84, fresh = i >= jumpsShown ? 'fresh' : '', label = `<text x="${(x[i] + x[i + 1]) / 2}" y="${base - high - 9}">− ${take}</text>`;
    if (i < done) return `<g class="jump ${i ? 'ones' : 'tens'} ${fresh}"><path pathLength="1" d="${arc(x[i], x[i + 1], high)}"/>${label}</g>${mark(x[i + 1], to, fresh)}`;
    const n = i ? take : take / 10, wide = (x[i] - x[i + 1]) / n;
    return `<g class="jump ${i ? 'ones' : 'tens'}">${Array.from({ length: n }, (_, k) => `<path d="${arc(x[i] - k * wide, x[i] - (k + 1) * wide, 26)}"/>`).join('')}${label}</g>${mark(x[i + 1], '?')}`;
  };
  const shown = steps.slice(0, done + (help ? 1 : 0));
  const told = [`Number line: ${a}`, ...shown.map(({ take, to }, i) => `back ${take} to ${i < done ? to : 'the next number'}`)].join(', ');
  const html = `<svg class="line" viewBox="0 0 540 176" role="img" aria-label="${told}"><path d="M8 ${base}H532"/>${mark(x[0], a)}${shown.map(jump).join('')}</svg>`;
  jumpsShown = done;
  return html;
}

function watchView({ frame }, text) {
  const { a, b, answer, steps } = LESSON_EXAMPLE, s = steps[frame - 1];
  const words = s ? `${s.from} − ${s.take} = ${s.to}` : frame ? `${a} − ${b} = ${answer}` : 'Watch the line.';
  return lessonPage(lesson.moves, `<p class="sum">${a} − ${b}</p>${numberLine(LESSON_EXAMPLE, Math.min(frame, 3))}
    ${noVoice ? `<p class="warn">This iPad cannot read aloud. Ask a grown-up to read it to you.</p><p>${text}</p>` : `<div class="says">${art('buddy-pebble')}<p>${words}</p></div>`}`, lessonGo, 'listen');
}
function togetherView({ sum, step, misses, given }, text) {
  const told = misses === 3, over = told || step === 3;
  const rows = sum.steps.slice(0, step + 1).map(({ from, take, to }, i) => {
    const now = i === step;
    return `<p class="row ${now ? 'now' : ''}">${from} − ${take} = <span class="slot">${now && !told ? typed : to}</span>${now ? '' : '<span class="tick">✓</span>'}</p>`;
  }).join('');
  return lessonPage(lesson.moves, `<p class="sum small">${sum.a} − ${sum.b}${step === 3 ? ` = ${sum.answer}` : ''}</p>
    <div class="rows">${rows}</div>
    <p class="hint ${misses ? 'again' : ''}" role="status">${misses ? `You wrote ${given}. ` : ''}${text}</p>
    ${numberLine(sum, step + told, misses === 2)}`, over ? lessonGo : keypad(), 'together');
}
// The first mistake gets a hint and the line, the second one every jump on the line.
function aloneView(l, text) {
  const { sum, given, ok } = l, over = aloneOver(l), hint = !over && given !== null, told = over && !ok;
  const head = `<p class="sum ${hint || told ? 'small' : ''}">${sum.a} − ${sum.b} = <span class="slot">${over ? sum.answer : typed}</span></p>`;
  const says = hint || told ? `<p class="hint again" role="status">You wrote ${given}. ${text}</p>` : '';
  if (hint) return lessonPage(lesson.moves, `${head}${says}${numberLine(sum, 0, true)}`, keypad(), 'together');
  if (told) return lessonPage(lesson.moves, `${head}<div class="rows told">${sum.steps.map(({ from, take, to }) => `<p class="row">${from} − ${take} = <span class="slot">${to}</span></p>`).join('')}</div>${says}${numberLine(sum, 3)}`, lessonGo, 'together');
  return lessonPage(lesson.moves, `${over ? '' : tools('Use the box if you like.')}
    ${head}${pad(0, over)}`, over ? `<p class="verdict" role="status">${text}</p>${lessonGo}` : keypad());
}

registerLesson({
  id: 'sub2d', name: 'Take away big numbers', zh: '两位数减法（退位）', minutes: 5, helps: ['sub2d2dBorrow'], lines: LESSON_LINES,
  picture: `<svg viewBox="0 0 160 110" aria-hidden="true"><path d="M8 10Q80 2 152 9Q157 55 151 101Q80 108 9 102Q3 55 8 10Z" fill="#fdeeb5"/><g fill="none" stroke-width="4" stroke-linecap="round"><path d="M14 74H146" stroke="#1d2f3f"/>
    <path d="M136 74Q104 6 72 74" stroke="#1b6b4f"/><path d="M72 74Q61 40 50 74Q38 40 26 74" stroke="#b34d14"/><path d="M136 68v12M72 68v12M50 68v12M26 68v12" stroke="#1d2f3f"/></g>
    <g font-family="Edu SA Beginner" font-size="19" font-weight="700" text-anchor="middle" fill="#1d2f3f"><text x="135" y="97">54</text><text x="72" y="97">34</text><text x="26" y="97">26</text><text x="104" y="32" fill="#1b6b4f">− 20</text></g></svg>`,
  start(kept) { lesson = kept ?? newLesson(); jumpsShown = 0; },
  keep: () => lesson,
  sayId: () => lesson.say,
  view: () => ({ watch: watchView, together: togetherView, alone: aloneView, end: l => lessonEnd(l.wrong, 'Tell a grown-up how you did it.') })[lesson.part](lesson, LESSON_LINES[lesson.say]),
  check() { if (!typed) return; lessonCheck(lesson, Number(typed)); typed = ''; lessonSay(); },
  next() {
    const before = lesson.sum;
    lessonNext(lesson);
    typed = '';
    if (lesson.sum !== before) { jumpsShown = 0; strokes = []; }
    lessonSay();
  },
  result: () => lesson.part === 'end' ? { right: lesson.right, of: lesson.of } : null,
  parent() {
    const { a, b, steps: [tens, ones, rest] } = LESSON_EXAMPLE;
    return `<li><b>今天学了：</b>两位数减两位数，个位不够减。先减整十，再减到整十，最后减剩下的。</li>
      <li><b>问孩子：</b>「${a} 减 ${b}，减了 ${tens.take} 以后，为什么先减 ${ones.take}，再减 ${rest.take}？」</li>
      <li><b>听到这个意思就是懂了：</b>先减 ${ones.take} 正好到 ${ones.to}，${b % 10} 里还剩 ${rest.take}，再减掉就是 ${rest.to}。用中文、英文说都行。</li>`;
  },
});
