// The Lessons door: a page of cards, what all small lessons share, and when a card says that it can help.
// Each lesson is a file of its own that calls registerLesson. To add one: write the file and load it in index.html after this one.
if (typeof module !== 'undefined') globalThis.addDays = require('./core.js').addDays;

// id        goes into the records, so it never changes
// name, zh  for the child and for the parent page
// picture   a drawing, viewBox 0 0 160 110
// minutes   about how long
// helps     the questions it is for: the id of a sum or a thinking question (questions.js), or an mt_ id for picture and English questions
// lines     everything the teacher says, by name of the recording
// parent()  what to talk about afterwards, as list items
// start(), view(), sayId(), check(), next()   one lesson, from the beginning. sayId: the line to read out now
// result()  null until the end, then { right, of }: only what was done alone
// onEvent(e)   if it has things to drag or tap: every click and pointer event while it is on the screen
const LESSONS = [];
const registerLesson = lesson => { LESSONS.push(lesson); };

// ---------- When a card says that it can help ----------
const HELP_WITHIN = 14, HELP_FOR = 7; // days: two days with a slip this near to each other, and how long the card says so
const slipsOf = ({ sums = [], wrong = [], think }) => [...sums, ...wrong, ...(think && !think.ok ? [think.id] : [])];
// Works from the log alone. A practice of today counts when it is finished. After a lesson, or after the 7 days, it takes two new days.
function canHelp({ helps, id }, { log, lessons }, today) {
  const last = lessons.findLast(l => l.id === id)?.date ?? '';
  const days = [...new Set(log.filter(e => e.date > last && (e.done || e.date < today) && slipsOf(e).some(x => helps.includes(x))).map(e => e.date))].sort();
  let before = null, until = '';
  for (const day of days) {
    if (day < until) continue;
    if (before && day < addDays(before, HELP_WITHIN)) { until = addDays(day, HELP_FOR); before = null; } else before = day;
  }
  return today < until;
}

if (typeof module !== 'undefined') module.exports = { LESSONS, registerLesson, canHelp };

// ---------- The page of cards ----------
const helpful = () => LESSONS.filter(l => canHelp(l, state, today()));
function lessonsView() {
  const first = helpful(), cards = [...first, ...LESSONS.filter(l => !first.includes(l))];
  return `<div class="plain island lessons" ${scene()}>
    <header class="card"><button data-do="home">Home</button><div><h1>Lessons</h1><p>Pick one. First you watch, then you try.</p></div></header>
    <div class="lesson-cards">${cards.map(l => `<button data-do="lesson" data-lesson="${l.id}">${l.picture}<b>${l.name}</b><span>About ${l.minutes} minutes</span>${first.includes(l) ? '<em>This one can help you.</em>' : ''}${state.lessons.some(x => x.id === l.id) ? '<i role="img" aria-label="done">✓</i>' : ''}</button>`).join('')}</div></div>`;
}

// ---------- What the lessons share ----------
let taught = null; // the lesson on the screen. It lives in memory only: closed half way, it begins again
const lessonView = () => taught.view();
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
const lessonSay = () => readAloud({ kind: 'lesson', id: taught.sayId() });
const lessonActions = {
  lessons() { cheer = null; screen = 'lessons'; },
  lesson(data) {
    taught = LESSONS.find(l => l.id === data.lesson);
    typed = ''; strokes = [];
    taught.start();
    screen = 'lesson';
    lessonSay();
    for (const id in taught.lines) fetchClip(id);
  },
  check() { taught.check(); },
  // The end is the only moment a lesson writes anything down.
  next() {
    taught.next();
    const result = taught.result();
    if (result) { state.lessons.push({ id: taught.id, date: today(), ...result }); save(); }
  },
  again: lessonSay,
  home() { hush(); if (taught.result()) cheer = 'door'; screen = 'start'; },
};

if (typeof document !== 'undefined') {
  const pass = e => { if (!stroke && (screen === 'lesson' || e.type.startsWith('pointer') && e.type !== 'pointerdown')) taught?.onEvent?.(e); }; // a drag always gets its end, even after Stop
  for (const type of ['click', 'pointerdown']) document.getElementById('app').addEventListener(type, pass);
  for (const type of ['pointermove', 'pointerup', 'pointercancel']) document.addEventListener(type, pass);
}

// ---------- For the grown-ups ----------
const lessonsParent = table => `${state.lessons.length ? table(['日期', '小课', '自己做对'], state.lessons.slice(-12).reverse().map(({ id, date, right, of }) => [date, LESSONS.find(l => l.id === id)?.zh ?? '以前的小课', `${right} / ${of} 题`])) : ''}
  <p>孩子从首页的 Lessons 进去上课。上完以后，花一分钟聊一聊：</p>
  ${LESSONS.map(l => `<h3>${l.zh} <span lang="en">${l.name}</span></h3><ul>${l.parent()}</ul>`).join('')}`;
