// The Lessons door: a page of cards, what all small lessons share, and when a card says that it can help.
// Each lesson calls registerLesson. To add one: write it in a file that index.html loads after this one, and register it. It then gets a card, resumes where it was left, and shows on the parent page.
// The easiest way is registerSteps in lesson-steps.js. English lessons go into lesson-english.js and say subject: 'english'.
if (typeof module !== 'undefined') Object.assign(globalThis, { addDays: require('./core.js').addDays, canHelp: require('./core.js').canHelp }); // canHelp: when a card says that it can help

// id        goes into the records, so it never changes
// subject   'maths' (when left out), 'english', 'reading' or 'writing': which tab of the page it is on
// name, zh  for the child and for the parent page
// picture   a drawing, viewBox 0 0 160 110
// minutes   about how long it all takes. A lesson of more than 5 minutes is done in two parts, each partMinutes long (partMinutes: 2). core.js plans the whole lesson time
// small(p, i, n, rng)   a smaller question for the child who was wrong twice at question i done alone, p is that question: { text, want, sum, unit, how } or { text, choices, want, how }. n: 1, or 2 when the first small one went wrong too
// asks, once   instead of helps: on which days it was needed (canHelp in core.js)
// helps     the questions it is for: the id of a sum or a thinking question (questions.js), or an mt_ id for picture and English questions
// lines     everything the teacher says, by name of the recording. A star stands before a sentence that says what to do: 'Read it aloud' in '*Read it aloud. Where does your voice stop? …'.
//           The page shows one sentence of what to do now and two of a hint (feedback.js), and never hides that one. A line without a star says it at its end
// parent()  what to talk about afterwards, as list items
// start(kept), view(), sayId(), check(), next()   one lesson, from the beginning, or from what keep() gave. sayId: the line to read out now
// keep()    where the child is now, as plain JSON. Without it the lesson always starts at the beginning
// result()  null until the end, then { right, of, passed }: only what was done alone. passed: the last two were right at once. Without it, all of them had to be
// onEvent(e)   if it has things to drag or tap: every click and pointer event while it is on the screen
const LESSONS = [];
const SAYS_TO_DO = {}; // { [name of the line]: which sentences had a star, counted from the end }
const registerLesson = lesson => {
  for (const [id, line] of Object.entries(lesson.lines)) {
    if (!line.includes('*')) continue;
    const parts = line.split(/(?<=[.?!]) /);
    SAYS_TO_DO[id] = parts.flatMap((s, i) => s.startsWith('*') ? [parts.length - i] : []);
    lesson.lines[id] = line.replaceAll('*', '');
  }
  lesson.parts = lesson.minutes > 5 ? 2 : 1;
  lesson.partMinutes = Math.ceil(lesson.minutes / lesson.parts); // core.js still plans with the whole lesson: only part one is done today, so the day stays short
  LESSONS.push(lesson);
};

// ---------- What every lesson does the same way ----------
// These are read by the iPad: the lines of a lesson have its own voice, and no lesson has these.
const LESSON_SAYS = {
  back: 'Welcome back. Last time, you stopped in the middle. We go on from there.',
  'back-2': 'Welcome back. Last time, you did part one. Now comes part two.',
  half: 'Part one is done. You can stop here, and do part two next time.',
  small: 'That one is hard. Let us do a smaller one first.',
  'small-more': 'Here is one more small one.',
  'small-no': 'Not yet. Read this, and try again.',
  'small-yes': 'Yes. Now go back to the big one. Do it the same way.',
  'small-told': 'Not yet. This is how it goes.',
};
// at: what keep() gives. All lessons call it part, index and misses there.
// Part two begins at the third question done together, or at the first one done alone when there are only two.
const halfway = (lesson, at) => lesson.parts > 1 && !at.rested && (at.part === 'together' && at.index === 2 || at.part === 'alone' && at.index === 0);
// Wrong twice at a question done alone: first a smaller one, then the big one again. Once for each question. at.small stays with the lesson, so it is still there after a stop
const aloneAt = at => at.index ?? at.of; // which one it is
const needsSmall = (lesson, at) => !!lesson.small && at.part === 'alone' && at.misses === 2 && at.small?.for !== aloneAt(at);
const inSmall = at => !!at?.small && at.part === 'alone' && at.small.for === aloneAt(at) && !at.small.left;
const smallOne = (lesson, at, n, rng = Math.random) => ({ for: aloneAt(at), n, q: lesson.small(at.alone?.[at.index] ?? at.prob ?? at.sum, at.index ?? 0, n, rng), misses: 0, done: false, say: n > 1 ? 'small-more' : 'small' });
function smallCheck(small, value) {
  if (small.done) return;
  small.given = value;
  if (value === small.q.want) Object.assign(small, { done: true, say: 'small-yes' });
  else if (++small.misses === 1) small.say = 'small-no';
  else Object.assign(small, { done: true, told: true, say: 'small-told' });
}
// After a small one that had to be shown comes one more. Then the big one waits, whatever happened
function smallNext(lesson, at, rng) {
  if (at.small.told && at.small.n === 1) at.small = smallOne(lesson, at, 2, rng); else at.small.left = true;
}
// How a sum is said: 65 − 46 = 19 is "65 take away 46 equals 19"
const saidAloud = text => text.replace(/<[^>]*>/g, ' ').replace(/−/g, ' take away ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/_{2,}/g, ' what ').replace(/[“”]/g, '').replace(/\s+/g, ' ').trim();

if (typeof module !== 'undefined') module.exports = { LESSONS, SAYS_TO_DO, registerLesson, canHelp, LESSON_SAYS, halfway, needsSmall, inSmall, smallOne, smallCheck, smallNext, saidAloud };

// ---------- Left half way ----------
// Its own key, not in the records: a backup does not need it. { [lesson id]: { date, at } }
const LESSON_KEY = 'ai-tutor-lessons-open', LESSON_WAITS = 14; // days. After that it starts again
function openLessons(today) {
  try {
    const all = JSON.parse(localStorage.getItem(LESSON_KEY)) ?? {};
    return Object.fromEntries(Object.entries(all).filter(([, x]) => x?.at && x.date > addDays(today, -LESSON_WAITS)));
  } catch { return {}; }
}
function keepLesson(id, at, today) {
  const { [id]: old, ...all } = openLessons(today);
  try { localStorage.setItem(LESSON_KEY, JSON.stringify(at ? { ...all, [id]: { date: today, at } } : all)); } catch {} // full: the lesson only starts again
}

// ---------- The page of cards ----------
// One tab for each subject that has lessons, and eight cards on a page. What was left half way and what can help now come first.
const SUBJECTS = { maths: 'Maths', english: 'English', reading: 'Reading', writing: 'Writing' }, CARDS = 8;
const subjectOfLesson = l => l.subject ?? 'maths';
let lessonTab = 'maths', lessonSheet = 0; // the tab and the page
const helpful = () => LESSONS.filter(l => canHelp(l, state, today()));
function lessonsView() {
  const open = openLessons(today()), help = helpful(), tabs = Object.keys(SUBJECTS).filter(s => LESSONS.some(l => subjectOfLesson(l) === s));
  if (!tabs.includes(lessonTab)) lessonTab = tabs[0];
  const own = LESSONS.filter(l => subjectOfLesson(l) === lessonTab), rank = l => help.includes(l) ? 0 : open[l.id] ? 1 : 2;
  const cards = [0, 1, 2].flatMap(r => own.filter(l => rank(l) === r)), pages = Math.ceil(cards.length / CARDS);
  lessonSheet = Math.min(lessonSheet, pages - 1);
  const left = cards.length - (lessonSheet + 1) * CARDS; // not seen yet
  const card = l => `<button data-do="lesson" data-lesson="${l.id}">${l.picture}<b>${l.name}</b>${help.includes(l) ? '<em>This one can help you.</em>' : open[l.id] ? `<em class="open">${open[l.id].at.rested ? 'Part 2 is next' : 'Keep going'}</em>` : `<span>${l.parts > 1 ? `2 parts, ${l.partMinutes} min each` : `About ${l.minutes} minutes`}</span>`}${state.lessons.some(x => x.id === l.id) ? '<i role="img" aria-label="done">✓</i>' : ''}</button>`;
  const tab = s => `<button data-do="lessonTab" data-tab="${s}" aria-pressed="${s === lessonTab}">${SUBJECTS[s]} <i>${LESSONS.filter(l => subjectOfLesson(l) === s).length}</i>${help.some(l => subjectOfLesson(l) === s) ? ' <small>For you</small>' : ''}</button>`;
  return `<div class="plain island lessons" ${scene()}>
    <header class="card"><button data-do="home">Home</button><div><h1>Lessons</h1><p>First you watch, then you try.</p></div>${tabs.length > 1 ? `<div class="lesson-tabs" role="group" aria-label="Pick a subject">${tabs.map(tab).join('')}</div>` : ''}</header>
    <div class="lesson-cards">${cards.slice(lessonSheet * CARDS, (lessonSheet + 1) * CARDS).map(card).join('')}</div>
    ${pages > 1 ? `<nav class="lesson-pages"><button data-do="lessonBack" ${lessonSheet ? '' : 'disabled'}>Back</button><p>Page ${lessonSheet + 1} of ${pages}</p><button class="more" data-do="lessonMore" ${left > 0 ? '' : 'disabled'}>${left > 0 ? `${left} more lesson${left > 1 ? 's' : ''} ➜` : 'No more'}</button></nav>` : ''}</div>`;
}

// ---------- What the lessons share ----------
let taught = null; // the lesson on the screen
// The first wrong try at a question done alone: the parent page shows it (backup.js)
function noteSlip(ask, said, right, pic) { if (taught) BACKUP.noteOwn('lesson', { ask: `小课「${taught.zh}」：${ask}`.replace(/<br>/g, ' ').replace(/<[^>]*>/g, ''), said: String(said), right: String(right), ...(pic && { pic }) }); }
let cover = null; // a page in between: 'back' when a lesson goes on, 'half' after part one
const lessonAt = () => taught?.keep?.() ?? {};
const lessonView = () => cover ? coverPage(lessonAt()) : inSmall(lessonAt()) ? smallPage(lessonAt()) : taught.view();
const coverWarn = id => noVoice ? `<p class="warn">This iPad cannot read aloud. Ask a grown-up to read it to you.</p><p>${LESSON_SAYS[id]}</p>` : '';
function coverPage(at) {
  const half = cover === 'half', two = !half && at.rested && at.part !== 'end', stop = '<button data-do="home">Stop here</button>', on = `<button class="go" data-do="next">${half ? 'Go on with part 2' : 'Go on'}</button>`;
  const where = { watch: 'You were watching.', together: `We were doing number ${at.index + 1} together.`, alone: 'You were doing them by yourself.' }[at.part];
  return `<div class="plain island end lesson-cover ${island()}" ${scene()}><div class="card"><h1>${half ? 'Part 1 is done!' : 'Welcome back!'}</h1>
    <p class="lesson-halves" role="img" aria-label="${half || two ? 'Part 1 of 2 is done' : 'You are in the middle'}">${taught.parts > 1 ? `<i class="${half || at.rested ? 'half-done' : 'half-now'}">1</i><i class="${half ? '' : at.rested ? 'half-now' : ''}">2</i>` : ''}</p>
    <p class="big">${half ? 'You can stop here. Part 2 is for next time.' : two ? 'Last time you did part 1. Now comes part 2.' : `Last time you stopped here. ${where}`}</p>${coverWarn(half ? 'half' : two ? 'back-2' : 'back')}
    ${half && inToday ? '<button class="go" data-do="home">Done for today</button><button data-do="next">Go on with part 2</button>' : on + (half ? stop : '')}</div>
    <div class="meet">${art('hero-' + hero, `class="${hero}"`)}${art('buddy-pebble')}</div></div>`;
}
function smallPage(at) {
  const { q, misses, done, told, given, say } = at.small, wrote = q.choices ? '' : `You wrote ${given}. `, how = `<ol class="steps">${q.how.map(x => `<li>${x}</li>`).join('')}</ol>`;
  const show = `<p class="lesson-tag">A smaller one first</p><p class="share-title small">${q.text}</p>${q.pic ?? ''}
    ${q.choices ? done ? `<p class="row now teach-eq kit-picked">${q.choices[q.want]}</p>` : '' : `<p class="row now teach-eq">${q.sum ?? ''}<span class="slot">${taught.write ? taught.write(done ? q.want : typed) : done ? q.want : typed}</span>${q.unit ?? ''}</p>`}
    ${misses && !done ? `<p class="hint again" role="status">${wrote}${q.tip ?? q.how[0]}</p>` : ''}${!misses && !done ? coverWarn(say) : ''}`;
  const act = done ? `<p class="verdict ${told ? 'again' : ''}" role="status">${told ? 'This is how it goes.' : 'Yes, that is right.'}</p>${how}<button class="go" data-do="next">${told && at.small.n === 1 ? 'One more small one' : 'Back to the big one'}</button>`
    : q.choices ? `<div class="kit-choices kit-one">${q.choices.map((c, i) => `<button data-do="smallPick" data-pick="${i}" aria-pressed="${typed === String(i)}">${c}</button>`).join('')}</div><button class="go" data-do="check" ${typed ? '' : 'disabled'}>Check</button>` : keypad();
  return lessonPage(at.moves, show, act, `lesson-teach lesson-small lesson-${taught.id} phase-together${/<svg/.test(q.pic ?? '') ? ' has-pic' : ''}`);
}
const lessonRoad = moves => `<div class="road" aria-hidden="true" ${scene()}>${art('buddy-pebble', 'class="pebble"')}${art('hero-' + hero, `class="hero" style="--at:${1 - .93 ** moves}"`)}</div>`;
const lessonPage = (moves, show, act, kind = '') => `<div class="work lesson ${kind}">${lessonRoad(moves)}<section class="show">${show}</section><section class="do">${act}
  <div class="pair"><button data-do="again">Hear it again</button><button data-do="home">Stop</button></div></section></div>`;
const lessonGo = '<button class="go" data-do="next">Next</button>';
const lessonNoVoice = text => `<p class="warn">This iPad cannot read aloud. Ask a grown-up to read it to you.</p><p class="read-line">${text}</p>`;
// Draws again after something was moved. The buttons stay awake.
const renderLessonStage = () => { const at = renderedAt; render(); renderedAt = at; };
// enough: it was hard today
const lessonEnd = (enough, text) => `<div class="plain island end ${island()}" ${scene()}><div class="card">
  <h1>${enough ? 'That is enough for today.' : 'All done for today.'}</h1>
  <p class="big">${text}</p><button class="go" data-do="home">Done</button></div>
  <div class="meet">${art('hero-' + hero, `class="${hero}"`)}${art('buddy-pebble')}</div>
  ${grownups}</div>`;

// Called straight from the tap, so Safari lets the recording start.
function lessonSay() {
  const at = lessonAt();
  if (!cover && !inSmall(at)) return readAloud({ kind: 'lesson', id: taught.sayId() });
  hush(); noVoice = false;
  if (cover) return say([LESSON_SAYS[cover === 'half' ? 'half' : at.rested ? 'back-2' : 'back']], .6);
  const { say: line, q, misses, done, told } = at.small;
  say([LESSON_SAYS[line], ...(done ? told ? q.how : [] : misses ? [q.tip ?? q.how[0]] : [q.text]).map(saidAloud)], .6);
}
// “Hear it again” after a question that is over also reads how it is done
function lessonAgain() {
  const how = cover || inSmall(lessonAt()) ? [] : [...document.querySelectorAll('.lesson ol.steps li, .lesson .rows.told .row')].map(x => saidAloud(x.innerHTML)).filter(Boolean);
  if (!how.length) return lessonSay();
  noVoice = false;
  say([saidAloud(document.querySelector('.lesson .verdict, .lesson .hint')?.innerHTML ?? ''), ...how].filter(Boolean), .6);
}
const noteLesson = () => { const at = taught.keep?.(); keepLesson(taught.id, taught.result() || !at?.moves ? null : at, today()); };
// Today begins with a small lesson when something was wrong on two days (lessonToday in core.js). It can only be put off once it was begun.
const lessonOver = q => q.kind === 'lesson' && (state.lessons.some(l => l.id === q.id && l.date === today()) || openLessons(today())[q.id]?.at.rested === today()); // part one is enough for a day
const lessonFirst = q => {
  const l = LESSONS.find(l => l.id === q.id);
  return work(`<div class="lesson-first">${l.picture}<b>${l.name}</b></div>`, `<p class="big">This one was tricky. Let us look at it first.</p><button class="go" data-do="lesson" data-lesson="${l.id}">Start</button>${q.tried ? '<button data-do="next">Not today</button>' : ''}`, 'before-lesson');
};
let inToday = false; // the lesson on the screen belongs to Today
const lessonActions = {
  lessons() { cheer = null; lessonSheet = 0; const help = helpful(); if (help.length) lessonTab = subjectOfLesson(help[0]); screen = 'lessons'; },
  lessonTab({ tab }) { lessonTab = tab; lessonSheet = 0; },
  lessonBack() { lessonSheet--; },
  lessonMore() { lessonSheet++; },
  lesson(data) {
    inToday = screen === 'work';
    if (inToday) { current().tried = true; save(); }
    taught = LESSONS.find(l => l.id === data.lesson);
    typed = ''; strokes = [];
    const kept = taught.keep && openLessons(today())[taught.id]?.at;
    try { taught.start(kept); if (kept && !(taught.sayId() in taught.lines)) throw new Error('an old one'); if (kept) taught.view(); }
    catch { taught.start(); } // the lesson was changed since
    cover = kept && taught.keep() === kept ? 'back' : null;
    screen = 'lesson';
    lessonSay();
    for (const id in taught.lines) fetchClip(id);
  },
  check() {
    const at = lessonAt();
    if (inSmall(at)) {
      if (!typed) return;
      smallCheck(at.small, Number(typed)); typed = ''; lessonSay(); noteLesson(); return;
    }
    taught.check();
    if (needsSmall(taught, lessonAt())) { lessonAt().small = smallOne(taught, lessonAt(), 1); lessonSay(); }
    noteLesson();
  },
  smallPick({ pick }) { typed = pick; },
  // Only the end goes into the records.
  next() {
    if (cover) { cover = null; lessonSay(); return; }
    if (inSmall(lessonAt())) { smallNext(taught, lessonAt()); typed = ''; lessonSay(); noteLesson(); return; }
    taught.next();
    if (halfway(taught, lessonAt())) { lessonAt().rested = today(); cover = 'half'; lessonSay(); }
    const result = taught.result();
    if (result) { const { right, of, passed = right === of } = result; state.lessons.push({ id: taught.id, date: today(), right, of, ...(passed && { passed }) }); save(); }
    noteLesson();
  },
  again: lessonAgain,
  home() {
    hush();
    const ended = taught?.result() || inToday && screen === 'lesson' && lessonAt().rested === today(), goOn = inToday && screen === 'lesson'; // Today goes on after its lesson, and after part one of it
    if (screen === 'lesson') noteLesson();
    if (ended && goOn && state.session) { enterQuestion(); fetchClips(); save(); return; }
    if (ended) cheer = 'door';
    screen = 'start';
  },
};

if (typeof document !== 'undefined') {
  const pass = e => { if (!stroke && (screen === 'lesson' || e.type.startsWith('pointer') && e.type !== 'pointerdown')) taught?.onEvent?.(e); }; // a drag always gets its end, even after Stop
  for (const type of ['click', 'pointerdown']) document.getElementById('app').addEventListener(type, pass);
  for (const type of ['pointermove', 'pointerup', 'pointercancel']) document.addEventListener(type, pass);
}

// ---------- For the grown-ups ----------
// The lessons of the last two weeks are open, the ones before them wait behind one line. A lesson that was not done yet has nothing to ask about.
const lessonsParent = table => {
  const about = l => `<h3>${l.zh} <span lang="en">${l.name}</span></h3><ul>${l.parent()}</ul>`, recent = LESSONS.filter(l => state.lessons.some(x => x.id === l.id && x.date > addDays(today(), -14))), rest = LESSONS.filter(l => !recent.includes(l) && state.lessons.some(x => x.id === l.id));
  return `${state.lessons.length ? table(['日期', '小课', '自己做对'], state.lessons.slice(-12).reverse().map(({ id, date, right, of }) => [date, LESSONS.find(l => l.id === id)?.zh ?? '以前的小课', `${right} / ${of} 题`])) : ''}
  <p>孩子从首页的 Lessons 进去上课。${recent.length ? '最近两周上过的，花一分钟聊一聊：' : ''}</p>${recent.map(about).join('')}
  ${rest.length ? `<details class="lesson-rest"><summary>以前上过的小课教什么、可以怎么问（${rest.length} 节）</summary>${rest.map(about).join('')}</details>` : ''}`;
};
