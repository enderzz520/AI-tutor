// The monthly test on the screen. The child comes here from the card on the home page (exam-book.js), a grown-up from the parent page to see old questions again.
// exam.html?sample is for looking only: it does the papers with a sheet of its own, shows the score, and shows two made-up tests next to each other.
const app = document.getElementById('app');
const HERO = '<img class="hero" src="art/hero-smarthog.webp" alt="" draggable="false">'.replace('smarthog', ['rosebud', 'lucy', 'marble'].find(h => { try { return localStorage.getItem('ai-tutor-hero') === h; } catch {} }) ?? 'smarthog'); // the friend that was picked on the home page
const NAMED = { maths: ['Day 1', 'Maths', '数学'], language: ['Day 2', 'Language', '语言'], reading: ['Day 3', 'Reading', '阅读'] };
const SAMPLE = location.search === '?sample', SAMPLE_KEY = 'ai-tutor-exam-sample', KEY = 'ai-tutor';
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };

// ---------- Saving ----------
// The test is one part of the child's records (state.exam in core.js). Nothing else in there is touched: the rest is read again before every save.
const stored = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
let saveFailed = false;
const records = SAMPLE ? null : stored(KEY), book = records?.v === 2 ? records.exam : null;
// #<number of the test>-<paper>-<questions>: from the parent page, to look at old questions
const [, seeTest, seePart, seeList] = (!SAMPLE && /^#(\d+)-([a-z]+)-([\d.]+)$/.exec(location.hash)) || [], seeing = Boolean(book?.tests[seeTest]?.parts[seePart]?.done);
function save() {
  if (seeing || !sheet) return;
  try {
    if (SAMPLE) localStorage.setItem(SAMPLE_KEY, JSON.stringify(sheet));
    else { const all = stored(KEY); if (all?.v !== 2) throw new Error('no records'); localStorage.setItem(KEY, JSON.stringify({ ...all, exam: book })); }
    saveFailed = false;
  } catch { saveFailed = true; }
}
// null: there is no test now
let sheet = SAMPLE ? stored(SAMPLE_KEY) ?? EXAM.start(1) : !book ? null : seeing ? book.tests[seeTest] : EXAM.open(book) ?? (book.open ? EXAM.next(book, today()) : null);
let warned = false; // the answers could not be saved: say so once before the page goes, because they go with it
const goHome = () => { save(); if (saveFailed && !seeing && !warned) { warned = true; view = 'menu'; render(); return; } location.href = seeing ? 'index.html#parent' : 'index.html'; };
if (!SAMPLE) {
  // The other page wrote something, or this one comes back as an old copy: begin again with the newest records.
  addEventListener('storage', e => { if (e.key === KEY) { sheet = null; location.reload(); } });
  addEventListener('pageshow', e => { if (e.persisted) { sheet = null; location.reload(); } });
}
// view: menu, test (one question), list (every question of the paper), done, fix (what to talk about), score or compare
let view = 'menu', part = null, n = 0, fixes = [], down = 0; // down: how far the text is scrolled
const paper = () => EXAM.questions(sheet, part), mine = () => sheet.parts[part], item = () => paper()[n], given = () => mine().given[n];
const did = i => EXAM.answered(paper()[i], mine().given[i]);
const cap = s => s[0].toUpperCase() + s.slice(1);
const keepSums = text => text.replace(/(?:\d+ [+−×÷] )+\d+(?: = \d+)?/g, '<span class="eq">$&</span>'); // each sum stays on one line

// ---------- The clock ----------
// It fills up slowly, once a minute. When the time is over nothing stops.
function clock() {
  if (saveFailed) return '<b class="trouble" role="alert">Please get a grown-up. This iPad cannot save your answers.</b>'; // more important than the time
  const minutes = Math.floor(mine().seconds / 60), share = Math.min(1, minutes / EXAM.MINUTES), a = 2 * Math.PI * share, x = 20 + 15 * Math.sin(a), y = 20 - 15 * Math.cos(a);
  const pie = share === 1 ? '<circle cx="20" cy="20" r="15" fill="#9bc7dd"/>' : share ? `<path d="M20 20V5A15 15 0 ${share > .5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}Z" fill="#9bc7dd"/>` : '';
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#fff" stroke="#52636f" stroke-width="2.5"/>${pie}</svg><span>${share === 1 ? `${EXAM.MINUTES} min +` : `${minutes} min`}</span>`;
}
setInterval(() => {
  if (document.hidden || !sheet || !['test', 'list'].includes(view)) return;
  mine().seconds++;
  const box = app.querySelector('.clock'), now = clock();
  if (box.dataset.now !== now) { box.dataset.now = now; box.innerHTML = now; }
  if (mine().seconds % 5 === 0) save();
}, 1000);
addEventListener('pagehide', save);

// ---------- One question ----------
const fixing = () => view === 'fix';
const nav = () => fixing()
  ? `<nav lang="en-AU"><button data-do="${seeing ? 'home' : 'menu'}">Stop here</button><p class="at">${fixes.indexOf(n) + 1} of ${fixes.length}</p></nav>`
  : `<nav lang="en-AU"><button data-do="menu">Stop for now</button><button data-do="list">${view === 'list' ? 'All questions' : `Question ${n + 1} of ${paper().length}`}</button><span class="clock" ${saveFailed ? '' : 'role="img" aria-label="Time so far"'}>${clock()}</span></nav>`;
const move = () => fixing() ? `<button class="go" data-do="nextfix">${n === fixes.at(-1) ? 'Finish' : 'Next'}</button>`
  : `<div class="move"><button data-do="back" ${n ? '' : 'disabled'}>Back</button><button class="go" data-do="next">${did(n) ? 'Next' : 'Skip'}</button></div>`;
const pressed = i => `aria-pressed="${!fixing() && given() === i}" ${fixing() ? 'disabled' : ''}`;
const marked = (i, q) => fixing() ? i === q.answer ? 'right' : i === given() ? 'wrong' : '' : '';
const LEFT_OUT = 'You left this one out. Here is how it works.';
const stepsOf = q => `<ol class="steps">${q.steps.map(s => `<li>${keepSums(s)}</li>`).join('')}</ol>`;

function maths(q) {
  const pics = q.choices?.[0].pic, over = fixing(), g = given();
  const button = (c, i) => `<button data-pick="${i}" ${pressed(i)} class="${marked(i, q)}">${c.pic ? `<b>${PICTURES.letter(i)}</b>${c.pic}` : c.text}</button>`;
  const slot = q.choices ? '' : `<p class="sum small">${q.unit === '$' ? '$ ' : ''}<span class="slot">${over ? q.answer : g ?? ''}</span>${q.unit && q.unit !== '$' ? ` <span class="unit">${PICTURES.unitOf(q.unit, Number(over ? q.answer : g))}</span>` : ''}</p>`;
  const show = `<p class="story">${q.text}</p>${q.picture && !over ? `<div class="picture ${pics && !q.strip ? 'above' : ''}">${q.picture}</div>` : ''}
    ${pics ? `<div class="tiles ${q.strip || q.picture ? 'strip' : ''}">${q.choices.map(button).join('')}</div>` : ''}${over && q.explain ? `<div class="picture">${q.explain}</div>` : ''}${slot}`;
  const slip = over && g !== null && q.key ? CHALLENGE.why(q, g) : '';
  const act = over ? `<div role="status"><p class="verdict again">${g === null ? `${LEFT_OUT} ${PICTURES.answerIs(q)}` : PICTURES.verdict(q, g)}</p>${slip ? `<p class="slip">${slip}</p>` : ''}${stepsOf(q)}</div>`
    : pics ? `<div class="tap">${HERO}<p>Tap a picture.</p></div>`
    : q.choices ? `<div class="options">${q.choices.map(button).join('')}</div>`
    : `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button data-key="${k}">${k}</button>`).join('')}<button class="small" data-key="clear">Clear</button><button data-key="0">0</button><button class="small" data-key="back">Delete</button></div>`;
  return frame(`sheet ${pics ? 'choose' : ''} ${over ? 'done' : ''}`, show, act);
}

const letters = () => KEYBOARD.letters('key');
const spelt = q => q.tap ? given()?.word ?? '' : given() ?? '';
function language(q) {
  const over = fixing(), g = given(), lines = !q.sentence, at = q.tap ? g?.at ?? null : null;
  const button = (c, i) => `<button data-pick="${i}" ${pressed(i)} class="${marked(i, q)}">${c.text}${c.name ? `<small>${c.name}</small>` : ''}</button>`;
  let words = '', act = '', ask = q.text;
  if (lines) words = `<div class="lines">${q.choices.map(button).join('')}</div>`;
  else if (q.tap || q.write) words = `<p class="paper ${q.tap && !over ? 'words' : ''}">${q.sentence.split(' ').map((w, i) => {
    const { text } = q.choices[i], tail = w.slice(text.length), chosen = q.write ? at === i : g === i;
    if (q.tap && !over) return `<button data-pick="${i}" aria-pressed="${chosen}">${text}</button>${tail}`;
    return `<span>${i === q.answer ? over ? `<b>${q.write ?? text}</b>` : `<u>${text}</u>` : text}${tail}</span>`;
  }).join(' ')}</p>`;
  else {
    const word = over ? `<b>${q.choices[q.answer].text}</b>` : g === null ? '' : q.choices[g].text;
    words = `<p class="paper">${q.sentence.replace(/(\S*)___(\S*)/, `<span>$1<span class="slot">${word}</span>$2</span>`).replace(/\*(\w+)/, '<u>$1</u>')}</p>`;
  }
  if (q.write && !over) {
    if (q.tap) ask = 'One word is spelled wrong. Tap it, then write it the right way.';
    if (!q.tap || at !== null) words += `<p class="sum small typed"><span class="slot">${spelt(q)}</span></p>${letters()}`; // wide enough for ten keys in a row
  }
  if (over) act = `<div role="status">${wrote(q)}<ul class="why">${q.steps.map(s => `<li>${s}</li>`).join('')}</ul></div>`;
  else if (q.write) act = `<div class="tip">${HERO}<p>${!q.tap || at !== null ? 'Write the word.' : 'Tap a word.'}</p></div>`;
  else act = lines || q.tap ? `<div class="tip">${HERO}<p>${q.tap ? 'Tap a word.' : 'Tap a sentence.'}</p></div>` : `<div class="options">${q.choices.map(button).join('')}</div>`;
  return frame(`lang kind-${item().id} ${over ? 'done' : ''}`, `<p class="ask">${ask}</p>${words}`, act);
}
// What to say about a wrong answer to a language question
function wrote(q) {
  const say = t => `<p class="verdict again">${t}</p>`, g = given(), name = c => c.name ? `the ${c.name}` : `“${c.text}”`;
  if (!did(n)) return say(LEFT_OUT);
  if (q.write) return say(q.tap && g.at !== q.answer ? `“${q.choices[g.at].text}” is fine. The wrong word was “${q.choices[q.answer].text}”. We write “${q.write}”.` : `You wrote “${spelt(q)}”. We write “${q.write}”.`);
  if (!q.sentence) return say('Not that one.') + `<p class="slip">${q.choices[g].slip}</p>`;
  return say(`You chose ${name(q.choices[g])}. The answer is ${name(q.choices[q.answer])}.`);
}
const frame = (kind, show, act) => `<div class="work exam ${kind}">${nav()}<section class="show" lang="en-AU">${show}</section><section class="do" lang="en-AU">${act}${move()}</section></div>`;

const quote = s => /[“”]/.test(s) ? s : `“${s}”`, stop = s => /[.!?]$/.test(s) ? s : s + '.';
function reading(q) {
  const over = fixing(), g = given(), order = g ?? [];
  let give = '';
  if (q.choices) give = `<div class="options">${q.choices.map((c, i) => over && i !== q.answer && i !== g ? '' : `<button data-pick="${i}" ${pressed(i)} class="${marked(i, q)}">${cap(c.text)}</button>`).join('')}</div>`;
  else if (q.order) give = over ? `<ol class="options told">${q.answer.map(i => `<li>${q.order[i]}</li>`).join('')}</ol>`
    : `<div class="options turns">${q.order.map((s, i) => `<button data-turn="${i}" aria-pressed="${order.includes(i)}"><span class="turn">${order.includes(i) ? order.indexOf(i) + 1 : ''}</span>${s}</button>`).join('')}</div>`;
  else if (!over) give = `<p class="tapped ${g === null ? 'empty' : ''}">${g === null ? 'Tap a sentence in the text.' : quote(READING.sentences(q.passage)[g])}</p>`;
  const verdict = !over ? '' : `<div role="status" class="note"><p class="verdict again">${!did(n) ? LEFT_OUT : q.choices ? `The answer is: ${stop(cap(q.choices[q.answer].text))}` : q.tap ? 'The answer is the yellow sentence.' : 'Here is the right order.'}</p>
    ${did(n) && q.choices ? `<p><span class="yours">You chose “${stop(cap(q.choices[g].text))}”</span> ${q.choices[g].why}</p>` : ''}<p>${q.steps.join(' ')}</p></div>`;
  return `<div class="read exam">${nav()}
    <div class="paper"><div class="pane ${q.tap && !over ? 'tapping' : ''}" tabindex="0" role="region" aria-label="The text" data-text="${q.passage.id}">${READING.page(q.passage)}</div><button class="more" data-do="more" lang="en-AU">More ↓</button></div>
    <div class="side" lang="en-AU"><section class="ask"><p class="question">${q.text}</p>${q.order && !over ? '<p class="how">Tap them in order. Tap again to undo.</p>' : ''}${give}${verdict}</section><button class="more" data-do="moreAsk" hidden></button><div class="foot">${move()}</div></div></div>`;
}
// The bar under the text goes down one page at a time, and back to the top from the end.
const atEnd = pane => pane.scrollTop + pane.clientHeight > pane.scrollHeight - 24;
function more() {
  const pane = app.querySelector('.pane'), bar = app.querySelector('.paper .more');
  if (!pane) return;
  READING.fit(app.querySelector('.side'));
  bar.hidden = pane.scrollHeight <= pane.clientHeight + bar.offsetHeight;
  bar.textContent = atEnd(pane) ? 'Back to the top ↑' : 'More ↓';
}
function lightUp(q) {
  const pane = app.querySelector('.pane');
  pane.addEventListener('scroll', more, { passive: true });
  for (const s of pane.querySelectorAll('.s')) {
    const i = Number(s.dataset.s);
    s.classList.toggle('lit', fixing() && q.evidence.includes(i));
    if (q.tap && !fixing()) { s.classList.toggle('mine', given() === i); s.tabIndex = 0; s.setAttribute('role', 'button'); s.setAttribute('aria-pressed', given() === i); }
  }
  if (fixing()) { const lit = pane.querySelector('.lit').getBoundingClientRect(), box = pane.getBoundingClientRect(); pane.scrollTop = lit.top - box.top - box.height / 3; }
  else pane.scrollTop = down;
  more();
}

// ---------- The other screens ----------
const plain = body => `<div class="exam-page">${body}</div>`;
const TROUBLE = () => saveFailed ? '<p class="trouble" lang="en-AU">Please get a grown-up. This iPad cannot save your answers.</p>' : '';
// The child's own first page: the papers one after the other, one a day
function papers() {
  const enough = EXAM.PARTS.some(p => sheet.parts[p].date === today()), next = EXAM.PARTS.find(p => !sheet.parts[p].done);
  const card = p => {
    const s = sheet.parts[p], [day, name] = NAMED[p], count = s.given.filter(g => g !== null).length, now = p === next && !enough, again = s.done && EXAM.fits(sheet, p);
    return `<button data-part="${p}" ${now || again ? '' : 'disabled'}><small>${day}</small><b>${name}</b><span>${s.done ? 'Done' : s.seconds || count ? `${count} of ${s.given.length} done` : `${s.given.length} questions, about ${EXAM.MINUTES} minutes`}</span>${s.done ? again ? '<i>Look again</i>' : '' : now ? `<i>${s.seconds || count ? 'Keep going' : 'Start'}</i>` : `<em>${p === next ? 'Tomorrow' : 'Later'}</em>`}</button>`;
  };
  return plain(`<header lang="en-AU">${HERO}<div><h1>${!next ? 'All three are done. Well done!' : enough ? 'That is enough for today.' : 'Three short tests'}</h1><p>${!next ? 'Now you can go back to your practice.' : enough ? 'The next one is for tomorrow.' : 'One a day. Take your time. You can stop and go on later.'}</p></div></header>
    ${TROUBLE()}<div class="cards" lang="en-AU">${EXAM.PARTS.map(card).join('')}</div><button data-do="home" lang="en-AU">Home</button>`);
}
const nothing = () => plain(`<section lang="en-AU">${HERO}<h1>There is no test now.</h1><button class="go" data-do="home">Home</button></section>`);
const changed = () => plain(`<section><h1>题目后来改过</h1><p>这份卷的原题看不到了。家长页里还有题目和答案的文字。</p><button class="go" data-do="home">返回家长页</button></section>`);
function menu() {
  const card = p => {
    const s = sheet.parts[p], [day, name] = NAMED[p], items = EXAM.questions(sheet, p), count = items.filter((x, i) => EXAM.answered(x, s.given[i])).length;
    return `<button data-part="${p}"><small>${day}</small><b>${name}</b><span>${s.done ? 'Done' : s.seconds || count ? `${count} of ${items.length} done` : `${items.length} questions, about ${EXAM.MINUTES} minutes`}</span><i>${s.done ? 'Look again' : s.seconds || count ? 'Keep going' : 'Start'}</i></button>`;
  };
  return plain(`<header>${HERO}<div><h1>每月小考</h1><p>三张小卷，分三天做。现在是第 ${sheet.seed} 份。</p></div></header>
    <div class="cards" lang="en-AU">${EXAM.PARTS.map(card).join('')}</div>
    <div class="extra"><button data-do="score" ${EXAM.PARTS.some(p => sheet.parts[p].done) ? '' : 'disabled'}>看结果</button><button data-do="sample">看一份编的结果</button><button data-do="compare">看两次比较（编的）</button><button data-do="new">换下一份卷</button></div>
    <p class="note">这一页只给大人看样子。答案只存在这台设备上，不和练习的记录混在一起。换下一份卷会清掉现在的答案。</p>`);
}
function list() {
  const left = paper().filter((_, i) => !did(i)).length;
  return plain(`${nav()}${TROUBLE()}<section lang="en-AU"><h1>${left === 0 ? 'Every question has an answer.' : left === 1 ? 'One question has no answer yet.' : `${left} questions have no answer yet.`}</h1><p>Tap a number to go back to it.</p>
    <div class="numbers">${paper().map((_, i) => `<button data-go="${i}" ${part === 'maths' && mine().path === '' && i >= EXAM.FIRST ? 'disabled' : ''} class="${did(i) ? 'did' : ''}" aria-label="Question ${i + 1}, ${did(i) ? 'answered' : 'no answer yet'}">${i + 1}</button>`).join('')}</div>
    ${mine().seconds >= EXAM.MINUTES * 60 ? `<p>That is ${EXAM.MINUTES} minutes. You can still finish.</p>` : ''}
    <button class="go" data-do="hand">I am finished</button></section>`);
}
function done() {
  const right = paper().filter((x, i) => EXAM.isRight(x, mine().given[i])).length;
  fixes = paper().map((_, i) => i).filter(i => !EXAM.isRight(paper()[i], mine().given[i]));
  return plain(`<section class="over" lang="en-AU">${HERO}<h1>You got ${right} of ${paper().length}.</h1>
    ${mine().path === 'hard' ? '<p>The last ten were hard on purpose.</p>' : ''}<p>${fixes.length === 0 ? 'Every answer was right.' : fixes.length === 1 ? 'There is one question to look at now.' : `There are ${fixes.length} questions to look at now, one at a time.`}</p>
    ${fixes.length ? '<button class="go" data-do="fix">Look at them</button><button data-do="menu">Later</button>' : '<button class="go" data-do="menu">Finish</button>'}</section>`);
}
const partName = p => NAMED[p][2], tally = x => `${x.right} / ${x.of}`;
const table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const where = list => list.length ? list.map(x => `${partName(x.part)}第 ${x.n + 1} 题${x.right === undefined ? '' : x.right ? '（对）' : '（没对）'}`).join('、') : '没有';
function scorePage(s, note) {
  return plain(`<button data-do="menu">返回</button><h1>第 ${s.seed} 份：${s.of} 题对了 ${s.right} 题</h1><p class="note">${note}</p>
    <div class="tables"><div><h2>每张卷</h2>${table(['卷', '答对', '用时'], s.parts.map(p => [partName(p.part), tally(p), `${p.minutes} 分钟`]))}
    ${s.maths ? `<h2>数学难度分</h2><p>${s.maths.score} 分（满 100）</p>` : ''}
    <h2>每一档</h2>${table(['档', '答对'], s.levels.map(l => [`第 ${l.level} 档`, tally(l)]))}
    <h2>没做的</h2><p>${where(s.skipped)}</p><h2>超过 ${EXAM.MINUTES} 分钟以后做的</h2><p>${where(s.late)}</p></div>
    <div><h2>每一类</h2>${table(['类', '答对'], s.kinds.map(k => [`${partName(k.part)}：${k.name}`, tally(k)]))}</div></div>`);
}
const SAY = { up: '进步', down: '退步', same: '差不多', few: '题太少，只列出来' };
function comparePage(before, now) {
  const c = EXAM.compare(before, now), line = (name, x) => [name, `${x.before} / ${x.of}`, `${x.now} / ${x.of}`, `<span class="say ${x.say}">${SAY[x.say]}</span>`], head = ['', '上次', '这次', ''];
  return plain(`<button data-do="menu">返回</button><h1>两次比较（编的答卷）</h1><p class="note">语言和阅读两次的题型和难度一样，数学后 10 题看前 6 题的情况出，所以比难度分。差一两题多半是碰巧，所以差得够多才说进步或退步。</p>
    <div class="tables"><div><h2>总分和每张卷</h2>${table(head, [...(c.maths ? [['数学难度分', c.maths.before, c.maths.now, `<span class="say ${c.maths.say}">${SAY[c.maths.say]}</span>`]] : []), line(c.maths ? '语言和阅读' : '总分', c.total), ...c.parts.map(p => line(partName(p.part), p))])}
    <h2>几类合起来看</h2>${table(head, c.areas.map(a => line(`${partName(a.part)}：${a.area}`, a)))}</div>
    <div><h2>每一类</h2>${table(head, c.kinds.map(k => line(`${partName(k.part)}：${k.name}`, k)))}</div></div>`);
}
// A made-up child: good(item, n) says which questions this child gets right.
function pretend(seed, good) {
  const s = EXAM.start(seed);
  for (const p of EXAM.PARTS) {
    EXAM.PLAN[p].forEach((_, i) => {
      if (p === 'maths' && i === EXAM.FIRST) EXAM.route(s);
      const x = EXAM.questions(s, p)[i];
      if (i === EXAM.PLAN[p].length - 1) s.parts[p].seconds = EXAM.MINUTES * 60 + 70; // the last one comes after the time
      const { q } = x, ok = good(x, i), other = q.answer ? 0 : 1;
      if (ok === null) return;
      EXAM.answer(s, p, i, q.order ? ok ? q.answer : [...q.answer].reverse() : q.write ? q.tap ? { at: q.answer, word: ok ? q.write : 'x' } : ok ? q.write : 'x' : ok ? q.answer : q.choices || q.tap ? other : q.answer + 1);
    });
    s.parts[p].done = true;
  }
  return EXAM.score(s);
}
const FIRST = () => pretend(1, (x, i) => i === 14 ? null : x.level === 1 || (x.level === 2 && i % 2 === 0)), SECOND = () => pretend(2, (x, i) => x.area === '拼写' || x.level < 3 || i % 3 === 0);

// ---------- Showing and tapping ----------
function render() {
  const old = app.querySelector('.pane');
  if (old && !fixing()) down = old.scrollTop;
  if (['test', 'fix'].includes(view)) {
    const { q } = item();
    if (!old || old.dataset.text !== q.passage?.id) down = 0;
    app.innerHTML = { maths, language, reading }[part](q);
    if (part === 'reading') lightUp(q);
  } else app.innerHTML = view === 'list' ? list() : view === 'done' ? done() : view === 'score' ? scorePage(EXAM.score(sheet), '没做的题算没对。只算交了的卷。')
    : view === 'none' ? nothing() : view === 'changed' ? changed() : view === 'sample' ? scorePage(FIRST(), '这是编的答卷，不是哪个孩子的。') : view === 'compare' ? comparePage(FIRST(), SECOND()) : SAMPLE ? menu() : papers();
}
function type(key) {
  const { q } = item(), g = given();
  if (part === 'maths') return key === 'clear' ? null : key === 'back' ? g === null || g < 10 ? null : Math.floor(g / 10) : Number(`${g ?? ''}${key}`.slice(0, 3));
  const word = key === 'back' ? spelt(q).slice(0, -1) : (spelt(q) + key).slice(0, 14);
  return q.tap ? { at: g.at, word } : word || null;
}
function pick(i) {
  const { q } = item(), g = given();
  return q.write ? g?.at === i ? g : { at: i, word: '' } : i;
}
function open(p) {
  part = p;
  if (mine().done) { view = 'done'; return; }
  if (!EXAM.fits(sheet, p)) EXAM.restart(sheet, p); // the questions are new, so the old answers do not belong to them
  const first = paper().findIndex((_, i) => !did(i));
  if (p === 'maths' && first >= EXAM.FIRST) EXAM.route(sheet);
  n = Math.max(0, first); view = first < 0 ? 'list' : 'test';
}
app.addEventListener('click', e => {
  const b = e.target.closest('button, .tapping .s');
  if (!b) return;
  const { part: p, pick: i, key, turn, s, go, do: action } = b.dataset, write = g => EXAM.answer(sheet, part, n, g), before = `${view} ${n}`;
  if (p) open(p);
  else if (i) write(pick(Number(i)));
  else if (key) write(type(key));
  else if (s) write(Number(s));
  else if (turn) { const t = Number(turn), g = given() ?? [], now = g.includes(t) ? g.slice(0, g.indexOf(t)) : [...g, t]; write(now.length ? now : null); }
  else if (go) { n = Number(go); view = 'test'; }
  else if (action === 'moreAsk') return READING.turnPage(app.querySelector('.ask'));
  else if (action === 'more') { const pane = app.querySelector('.pane'); return atEnd(pane) ? pane.scrollTo({ top: 0, behavior: 'smooth' }) : pane.scrollBy({ top: pane.clientHeight * .8, behavior: 'smooth' }); }
  else if (action === 'back') n--;
  else if (action === 'next') { if (part === 'maths' && n + 1 === EXAM.FIRST) EXAM.route(sheet); if (n + 1 < paper().length) n++; else view = 'list'; }
  else if (action === 'home') { goHome(); return; }
  else if (action === 'hand') { EXAM.handIn(sheet, part, today()); view = 'done'; }
  else if (action === 'fix') { view = 'fix'; n = fixes[0]; }
  else if (action === 'nextfix') { const at = fixes.indexOf(n) + 1; if (at < fixes.length) n = fixes[at]; else if (seeing) { goHome(); return; } else view = 'menu'; }
  else if (action === 'new') sheet = EXAM.start(sheet.seed + 1);
  else view = action; // menu, list, score, sample, compare
  save();
  render();
  if (before !== `${view} ${n}`) scrollTo(0, 0);
  // Drawing the page again drops the focus. Give it back to the same button for keyboards.
  const [name, value] = Object.entries(b.dataset)[0];
  app.querySelector(`[data-${name}="${value}"]`)?.focus({ preventScroll: true });
});
app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.tapping .s')) { e.preventDefault(); e.target.click(); } });
addEventListener('resize', more);
if (seeing) { part = seePart; fixes = seeList.split('.').map(Number).filter(i => i < paper().length); n = fixes[0]; view = EXAM.fits(sheet, part) ? 'fix' : 'changed'; }
else if (!sheet) view = 'none';
save(); // the test has begun
render();
