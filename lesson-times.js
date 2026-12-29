// The small lesson "Rows and times": what 4 × 6 means, why 6 × 4 is the same, and how to cut a hard one into two easy ones.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./lesson-common.js'), require('./lesson-steps.js'));

// Everything the teacher says. The numbers of a question are only on the screen, never in here.
const TIMES_LINES = {
  'times-watch-0': 'Look at the rows. A row goes across. There are four rows, with six in each row.',
  'times-watch-1': 'Count in sixes. Six, twelve, eighteen, twenty-four.',
  'times-watch-2': 'There is a short way to write it. Four times six is twenty-four.',
  'times-watch-3': 'Now we turn the picture. Six rows of four. It is still twenty-four.',
  'times-watch-4': 'Six times seven is hard. So we cut it into two easy parts.',
  'times-watch-5': 'Five rows of seven make thirty-five. One more row is seven. Altogether, that is forty-two. Next, we will do some together.',

  'times-step-build': 'Make these rows. *Slide from the first dot to the last dot of the last row.',
  'times-err-swapped': 'That is the wrong way around. *Count the rows first. *Then count how many are in each row.',
  'times-err-rows': 'Check how many rows you have. A row goes across.',
  'times-err-each': 'The rows are right. Now check how many are in each row.',
  'times-help-build': 'Look at the numbers. *Find the last row. *Then find the last dot in that row.',
  'times-told-build': 'Here are the rows. Every row has the same number.',

  'times-step-count': '*How many dots are there altogether? Count row by row.',
  'times-err-added': 'You added the two numbers. Count all the dots, row by row.',
  'times-err-row-more': 'That is one row too many. Count the rows again.',
  'times-err-row-less': 'That is one row too few. Count the rows again.',
  'times-err-close': 'You are very close. Count carefully and try again.',
  'times-err-count': 'Every row has the same number. Count on by that number for each row.',
  'times-help-count': 'Look at the numbers next to the rows. What comes next?',
  'times-told-count': 'Here is how many there are, row by row.',

  'times-step-turn': '*Tap the picture to turn it. *How many rows are there now?',
  'times-err-turn': 'Turn the picture first. Then count the rows.',
  'times-err-not-rows': 'That is how many are in each row. Count the rows, from top to bottom.',
  'times-help-turn': 'Put your finger on each row, and count them.',
  'times-told-turn': 'Here are the rows, with a number for each one.',

  'times-step-same': 'Did any dots go away? *How many are there now?',
  'times-err-same': 'No dots came, and no dots went away. Look at the sum at the top.',
  'times-help-same': 'We only turned the picture. So the answer is the same as before.',
  'times-told-same': 'It is the same number both ways.',

  'times-step-cut': 'This one is hard, so we cut it. *Tap row five, to cut under it.',
  'times-err-cut': 'We want five rows in the top part. Count the rows from the top.',
  'times-help-cut': 'Look at the number next to each row. Tap row five.',
  'times-told-cut': 'Here is the cut. There are five rows in the top part.',
  'times-step-top': 'First, the top part. *How many dots are in the five rows?',
  'times-step-rest': 'Now the bottom part. *How many dots are there?',
  'times-err-rows-only': 'That is how many rows. Count the dots in them.',
  'times-help-one-row': 'There is only one row. Count the dots in it.',
  'times-step-join': 'Now put the two parts together. *How many dots are there altogether?',
  'times-err-top-only': 'That is only the top part. The bottom part has dots too.',
  'times-err-add-rows': 'You added the rows. Add the dots in those rows.',
  'times-err-join': 'Add the top part and the bottom part.',
  'times-err-join-close': 'You are very close. *Add the tens first. *Then add the ones.',
  'times-help-join': 'Look at the two sums next to the picture. Add the two answers.',
  'times-told-join': 'Here are both parts, added together.',

  'times-alone': 'Now try one by yourself. How many rows are there? How many are in each row? *Find how many altogether.',
  'times-alone-next': 'Here is another one. *Look at the sum at the top. It can help you.',
  'times-alone-last': 'Here is the last one. It has one more row than the sum at the top. *How many dots are there now?',
  'times-alone-hint': 'Draw the rows. Then count on, one row at a time.',
  'times-alone-more': 'Start with the sum at the top. Then add the dots in one more row.',
  'times-err-five-rows': 'That is only five rows. Now add one more row.',
  'times-err-turned': 'The two numbers only changed places. The answer stays the same.',
  'times-help-turned': 'It is the same picture, turned. So it is the same number.',
  'times-alone-help': 'Look at the picture. It shows all the rows.',

  'times-right': 'Yes, that is right.',
  'times-end': 'All done for today. Tell a grown-up how you cut a hard one into two easy parts.',
  'times-end-soon': 'Good try today. Tell a grown-up what a row is.',
};

const ROWS = 6, EACH = 7; // the field of dots to slide over
function makeTimes(rng = Math.random) {
  const one = (rows, eaches, ok = () => true) => { const all = rows.flatMap(r => eaches.map(c => ({ r, c }))).filter(({ r, c }) => r !== c && ok(r, c)); return all[Math.floor(rng() * all.length)]; };
  const cut = one([6, 7], [4, 8], (r, c) => r * c !== 24), turn = one([3, 4], [5, 6, 7], (r, c) => r * c !== 24), build = one([3, 4, 5], [2, 3, 4, 5, 6], (r, c) => r * c !== 24 && r * c !== turn.r * turn.c);
  const thing = ['chairs', 'plants', 'stickers', 'eggs'][Math.floor(rng() * 4)];
  return {
    together: [{ kind: 'build', ...build }, { kind: 'turn', ...turn }, { kind: 'cut', ...cut }],
    alone: [
      { kind: 'rows', thing, ...one([3, 4, 5], [4, 5, 6, 8], (r, c) => r * c !== build.r * build.c && r * c !== 24) },
      { kind: 'turned', ...one([3, 4], [7, 8, 9], (r, c) => r * c !== turn.r * turn.c) },
      { kind: 'more', r: 6, c: cut.c === 8 ? 9 : 8 },
    ],
  };
}

const buildMistake = ({ r, c }, work) => work.r === c && work.c === r ? 'times-err-swapped' : work.r !== r ? 'times-err-rows' : 'times-err-each';
const countMistake = (r, c, n, other = 'times-err-count') => n === r + c ? 'times-err-added' : r > 1 && n === r * c + c ? 'times-err-row-more' : r > 1 && n === r * c - c ? 'times-err-row-less' : Math.abs(n - r * c) <= 2 ? 'times-err-close' : other;
const joinMistake = ({ r, c }, n, [top, close, other]) => n === 5 * c ? top : n === 5 * c + r - 5 ? 'times-err-add-rows' : Math.abs(n - r * c) <= 2 ? close : countMistake(r, c, n, other);

function timesSteps(p) {
  const { r, c } = p, want = r * c, count = { help: 'times-help-count', told: 'times-told-count' };
  if (p.kind === 'build') return [
    { hand: true, say: 'times-step-build', wrong: work => buildMistake(p, work), help: 'times-help-build', told: 'times-told-build',
      ok: work => work.r === r && work.c === c, solve: work => Object.assign(work, { r, c }), empty: work => !work.r, note: () => 'You can tap the last dot too.',
      
      // A touch outside the rows makes them bigger, so they can be made one row at a time. A touch inside starts again
      cell(work, name, first) {
        const [r, c] = name.split(',').map(n => Number(n) + 1);
        if (first) work.from = r <= work.r && c <= work.c ? [0, 0] : [work.r, work.c];
        work.r = Math.max(r, work.from[0]); work.c = Math.max(c, work.from[1]);
      },
      isOn: (work, name) => { const [y, x] = name.split(','); return y < work.r && x < work.c; } },
    { say: 'times-step-count', want, ...count, sum: `${r} × ${c} = `, wrong: n => countMistake(r, c, n), sums: true },
  ];
  if (p.kind === 'turn') return [
    { say: 'times-step-turn', want: c, help: 'times-help-turn', told: 'times-told-turn', unit: ' rows', turn: true, tap: work => { work.turned = !work.turned; }, wrong: (n, work) => !work.turned ? 'times-err-turn' : n === r ? 'times-err-not-rows' : 'times-err-rows' },
    { say: 'times-step-same', want, help: 'times-help-same', told: 'times-told-same', sum: `${c} × ${r} = `, wrong: n => n === r + c ? 'times-err-added' : 'times-err-same' },
  ];
  const rest = r - 5;
  return [
    { hand: true, say: 'times-step-cut', wrong: () => 'times-err-cut', help: 'times-help-cut', told: 'times-told-cut', ok: work => work.cut === 5, solve: work => { work.cut = 5; }, empty: work => !work.cut, note: () => 'Tap a row, or slide up and down.',
      cell(work, name) { work.cut = Number(name); }, isOn: (work, name) => name <= work.cut },
    { say: 'times-step-top', want: 5 * c, ...count, sum: `5 × ${c} = `, wrong: n => countMistake(5, c, n), part: 'top' },
    { say: 'times-step-rest', want: rest * c, ...count, ...(rest === 1 ? { help: 'times-help-one-row' } : {}), sum: `${rest} × ${c} = `, wrong: n => n === rest ? 'times-err-rows-only' : countMistake(rest, c, n), part: 'rest' },
    { say: 'times-step-join', want, help: 'times-help-join', told: 'times-told-join', sum: `${5 * c} + ${rest * c} = `, wrong: n => joinMistake(p, n, ['times-err-top-only', 'times-err-join-close', 'times-err-join']), part: 'all' },
  ];
}

function timesAlone(p) {
  const { r, c } = p, want = r * c, base = { want, help: 'times-alone-help', told: 'times-told-count' }, shown = html => l => l.misses === 2 || l.done ? html(l) : '';
  if (p.kind === 'rows') return { ...base, say: 'times-alone', text: `There are ${r} rows of ${p.thing}. Each row has ${c}. How many ${p.thing} are there?`, wrong: n => countMistake(r, c, n, 'times-alone-hint'),
    picture: shown(l => dots(r, c, { sums: l.done ? r : r - 1 })), explain: [`<span class="eq">${r} × ${c} = ${want}</span>`] };
  if (p.kind === 'turned') return { ...base, say: 'times-alone-next', help: 'times-help-turned', told: 'times-told-same', sum: `${c} × ${r} = `, text: `${eq(r, c)} So what is ${c} × ${r}?`, wrong: n => n === r + c ? 'times-err-added' : 'times-err-turned',
    picture: shown(() => `<div class="versus">${dots(r, c)}${dots(c, r)}</div>`), explain: ['The picture is only turned.', `<span class="eq">${r} × ${c} = ${c} × ${r} = ${want}</span>`] };
  return { ...base, say: 'times-alone-last', told: 'times-told-join', sum: `${r} × ${c} = `, text: `${eq(5, c)} So what is ${r} × ${c}?`, wrong: n => joinMistake(p, n, ['times-err-five-rows', 'times-err-join-close', 'times-alone-more']),
    picture: shown(l => cutDots(r, c, l.done ? 2 : 1)), explain: [`One more row is ${c}.`, `<span class="eq">${5 * c} + ${c} = ${want}</span>`] };
}
const eq = (a, b) => `<span class="eq">${a} × ${b} = ${a * b}.</span>`;

// ---------- Drawings ----------
// rows of dots. sums: count on next to so many rows, then a question mark. names: the number of each row. pick: 'dot' or 'row' can be touched
function dots(rows, each, { sums = 0, names = 0, pick = '', isOn = () => false, from = 0 } = {}) {
  return `<div class="dots ${pick ? `pick-${pick}` : ''}" style="--rows:${rows}">${names && pick === 'dot' ? `<div class="dot-row"><b></b>${[...Array(each).keys()].map(x => `<b class="over">${x + 1}</b>`).join('')}</div>` : ''}${[...Array(rows).keys()].map(y => `<div class="dot-row ${pick === 'row' && isOn(y + 1) ? 'on' : ''}" ${pick === 'row' ? `data-cell="${y + 1}" role="button" tabindex="0" aria-label="row ${y + 1}"` : ''}>
    ${names ? `<b>${y < names ? y + 1 : '?'}</b>` : ''}${[...Array(each).keys()].map(x => pick === 'dot' ? `<button class="dot ${isOn(`${y},${x}`) ? 'on' : ''}" data-cell="${y},${x}" aria-label="${y + 1} rows of ${x + 1}"><i></i></button>` : '<i></i>').join('')}
    ${sums ? `<b>${y < sums ? from + (y + 1) * each : y === sums ? '?' : ''}</b>` : ''}</div>`).join('')}</div>`;
}
// Cut under the fifth row. known: how many of the two answers are shown
const cutDots = (r, c, known, sums = '', on = 0) => {
  const part = (rows, i) => { const count = sums === i && (on < 0 || rows > 1); return `<div class="cut-part ${on === i + 1 ? 'glow' : ''}">${dots(rows, c, { sums: count ? (on < 0 ? rows : rows - 1) : 0 })}${count ? '' : `<p><span class="eq">${rows} × ${c} = ${known > i ? rows * c : '?'}</span></p>`}</div>`; };
  return `<div class="cut">${part(5, 0)}${part(r - 5, 1)}</div>`;
};

const TIMES = registerSteps({
  id: 'times', key: 'times', name: 'Rows and times', zh: '乘法是什么', minutes: 8, frames: 6, lines: TIMES_LINES,
  helps: ['twos', 'times5and10', 'times3and4', 'times6to9', 'mt_gtTl3R5buH', 'mt_GRWwTDZ3wD', 'mt_PZ909yPrEC', 'mt_zOWwLxa77y', 'mt_K5jM7vlVhA', 'mt_Lb2ZnMdkYR'],
  picture: `<svg viewBox="0 0 160 110" aria-hidden="true"><path d="M8 10Q80 2 152 9Q157 55 151 101Q80 108 9 102Q3 55 8 10Z" fill="#e6dcf0"/><g fill="#76489a">${[24, 46, 68].map(y => [32, 56, 80, 104, 128].map(x => `<circle cx="${x}" cy="${y}" r="7.500"/>`).join('')).join('')}</g><text x="80" y="98" font-family="Edu SA Beginner" font-size="22" font-weight="700" text-anchor="middle" fill="#1d2f3f">3 × 5</text></svg>`,
  make: makeTimes, steps: timesSteps, alone: timesAlone,
  begin: () => ({ r: 0, c: 0, cut: 0, turned: false }),
  captions: ['4 rows of 6', '6 + 6 + 6 + 6 = 24', '4 × 6 = 24', '6 × 4 = 24', '6 × 7 = ?', '35 + 7 = 42'],
  watch: frame => [() => dots(4, 6), () => dots(4, 6, { sums: 4 }), () => dots(4, 6), () => dots(6, 4), () => cutDots(6, 7, 0), () => cutDots(6, 7, 2)][frame](),
  stage(l, step) {
    const p = questionOf(l), { r, c } = p, { work } = l, help = l.misses === 2, isOn = name => step.isOn(work, name);
    if (p.kind === 'build') return `<p class="share-title small">${r} rows of ${c}</p>` + (step.hand && !l.done ? dots(ROWS, EACH, { pick: 'dot', isOn, names: help ? ROWS : 0 }) : dots(r, c, { sums: help ? r - 1 : l.done && !step.hand ? r : 0 }));
    if (p.kind === 'turn') {
      const picture = work.turned || !step.turn || help || l.done ? dots(c, r, { names: step.turn && (help || l.done) ? (l.done ? c : c - 1) : 0 }) : dots(r, c);
      return `<p class="share-title small">${eq(r, c)}</p>${step.turn && !l.done ? `<button class="turn" data-drop="turn" aria-label="Turn the picture">${picture}<span aria-hidden="true">↻ Turn</span></button>` : picture}`;
    }
    const title = `<p class="share-title small">${r} × ${c}</p>`;
    if (step.hand) return title + dots(r, c, { pick: 'row', isOn, names: help || l.done ? r : 0 });
    const known = { top: 0, rest: 1, all: 2 }[step.part], at = { top: 0, rest: 1 }[step.part];
    return title + cutDots(r, c, known, help || l.done ? at : '', l.done ? -1 : known + 1);
  },
  tell: 'Tell a grown-up how to work out 6 × 7 in two easy parts.', tellSoon: 'Tell a grown-up what a row is.',
  parent: () => `<li><b>今天学了：</b>4 × 6 就是 4 行，每行 6 个；转过来是 6 × 4，一样多；难的可以切开算。</li>
    <li><b>问孩子：</b>「6 × 7 不会背，怎么算出来？」</li>
    <li><b>听到这个意思就是懂了：</b>先算 5 行 7 个，是 35，再加 1 行 7 个，就是 42。用中文、英文说都行。</li>`,
});
if (typeof module !== 'undefined') module.exports = { TIMES, TIMES_LINES, dots };
