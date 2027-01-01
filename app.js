const KEY = 'ai-tutor';
const app = document.getElementById('app');
const today = () => dateStr(new Date());
let state, broken = false, saveFailed = false;
let screen = 'start', typed = '', renderedAt = 0, noVoice = false, won = '';

// ---------- Saving ----------
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (!raw) { state = newState(); return; }
    const { v, session, parked } = JSON.parse(raw);
    // Records from the first sample had no check-up. Keep them aside and start with one.
    if (v === 1) { localStorage.setItem(KEY + '-v1', raw); state = newState(); save(); return; }
    const lost = [];
    state = importBackup(raw, lost); // one bad record costs only itself
    // Only what was begun today goes on. The practice of a version without doors does not: its answers are kept, and a new one is made.
    const good = s => s?.date === today() && s.door && BACKUP.moved(s, lost) && state.log[s.at] && Array.isArray(s.items) && s.items[s.pos];
    if (good(session)) state.session = session;
    state.parked = Object.fromEntries(Object.entries(parked ?? {}).filter(([, s]) => good(s)));
    if (lost.length && !BACKUP.setBroken(raw, lost)) saveFailed = true;
    if (EXAM_BOOK.note(state) || lost.length && !saveFailed) save();
  } catch {
    state = newState();
    // Unreadable records are set aside, never thrown away.
    if (raw) { broken = true; if (!BACKUP.setBroken(raw)) saveFailed = true; }
    else saveFailed = true;
  }
}
// Keeps a dated copy next to the current records. Only ever touches keys that start with KEY.
const SAVED = KEY + '-saved-';
function setAside(raw) {
  try { localStorage.setItem(`${SAVED}${today()} ${new Date().toTimeString().slice(0, 8)}`, raw); return true; }
  catch { return false; }
}
function savedCopies() {
  try { return Object.keys(localStorage).filter(k => k.startsWith(SAVED)).sort().reverse(); }
  catch { return []; }
}
let askedKeep = false;
// Once there is a practice saved: ask the browser to keep it, once each time the page is opened. A "no" can become a "yes" later. For the child nothing changes
function askKeep() {
  if (askedKeep || !state.log?.length) return;
  const s = navigator.storage;
  if (!s || typeof s.persist !== 'function') return;
  askedKeep = true;
  const tell = ok => { try { localStorage.setItem(KEY + '-kept', ok ? 'yes' : 'no'); } catch {} };
  try { s.persist().then(ok => tell(ok === true), () => tell(false)); } catch { tell(false); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false; }
  catch { saveFailed = true; }
  if (!saveFailed) askKeep();
  BACKUP.saveSign();
}

// ---------- Reading aloud ----------
// In a browser that a test drives (navigator.webdriver, never true on the iPad) nothing is spoken or played.
const voice = () => chooseVoice(window.speechSynthesis ? speechSynthesis.getVoices() : []);
let speaking = []; // keeps the utterances alive while Safari reads them
let sayTurn = null, nextSay, sayGuard;
function hush() {
  clearTimeout(waiting); clearTimeout(waitingNext);
  clearTimeout(nextSay); clearInterval(sayGuard); sayTurn = null;
  playing = null;
  player.pause();
  if (window.speechSynthesis) speechSynthesis.cancel();
}
const showNoVoice = () => { if (screen === 'work' || screen === 'lesson') render(); };
// gaps: { sentence: ms, paragraph: ms, start(i), done(), error(e) }. Without it, all at once as before
function say(texts, rate, gaps) {
  if (navigator.webdriver) return;
  const emit = u => speechSynthesis.speak(u);
  const v = voice();
  noVoice = !v;
  if (!v) return;
  hush();
  const parts = texts.map(t => typeof t === 'string' ? { text: t, para: false } : t);
  speaking = parts.map(part => {
    const u = new SpeechSynthesisUtterance(part.text);
    u.voice = v; u.lang = v.lang; u.rate = rate;
    u.onerror = e => {
      if (gaps?.error) gaps.error(e);
      if (e.error === 'canceled' || e.error === 'interrupted' || !speaking.includes(u)) return;
      noVoice = true;
      showNoVoice();
    };
    return u;
  });
  if (!gaps) { speaking.forEach(emit); return; }
  const turn = sayTurn = {};
  let at = 0;
  const next = () => {
    if (sayTurn !== turn) return;
    if (at >= speaking.length) { gaps.done?.(); return; }
    const i = at++, u = speaking[i];
    u.onstart = () => { if (sayTurn === turn) gaps.start?.(i); };
    let over = false, quiet = 0;
    const end = u.onend = () => {
      if (sayTurn !== turn || over) return;
      over = true; clearInterval(sayGuard);
      if (at < speaking.length) nextSay = setTimeout(next, parts[at].para ? gaps.paragraph : gaps.sentence);
      else gaps.done?.();
    };
    emit(u);
    sayGuard = setInterval(() => { if (speechSynthesis.speaking || speechSynthesis.pending) quiet = 0; else if (++quiet > 3) end(); }, 400); // Safari does not always say that a sentence is over: the story must not stop there
  };
  next();
}
function readBySystem(q, from = 0) {
  if (q.kind === 'word') say([q.id, WORDS[q.id], q.id], 0.8);
  else if (q.kind === 'hear') say(storyParts(q.id).slice(from), 0.85, { sentence: 350 }); // the same split as the recordings, so a failed clip falls back in step
  else if (q.kind === 'lesson') say([taught.lines[q.id]], 0.6);
  else { const text = SPELLING.textOf(q.id).replace(/[“”]/g, '').replace(/’/g, "'"); say([text, text], 0.6); } // speech marks are not read out
}

// The recordings in audio/ are read first. The system voice steps in when one cannot be loaded or played.
const player = new Audio(), clips = {}; // id: address of the downloaded file, '' while it downloads, null when that failed
let playing = null, waiting, waitingNext;
const clipFile = id => `audio/${id}.mp3`;
// A story to listen to has one recording for each sentence: the same split the system voice falls back to (spelling.js: spoken)
const storyParts = id => SPELLING.spoken(LISTENING.find(t => t.id === id).text);
const storyClips = id => storyParts(id).map((_, i) => `listen-story-${id}-${i + 1}`);
async function fetchClip(id) {
  if ((clips[id] ?? null) !== null || location.protocol === 'file:') return; // a page opened by double click cannot fetch, but it can play
  clips[id] = '';
  try {
    const r = await fetch(clipFile(id));
    if (!r.ok) throw new Error(r.status);
    clips[id] = URL.createObjectURL(await r.blob());
  } catch { clips[id] = null; }
}
function fetchClips() {
  if (state.session) for (const q of state.session.items.slice(state.session.pos)) {
    if ((q.kind === 'word' || q.kind === 'dict') && SPELLING.recorded(q.id)) fetchClip(q.id);
    else if (q.kind === 'hear') for (const id of storyClips(q.id)) fetchClip(id);
    else if (q.kind === 'language' && q.text) fetchClip(ASK_CLIPS.idOf(q.text));
    else if (isRead(q)) fetchClip(ASK_CLIPS.idOf(readQuestion(q).text));
  }
}
// One recording, or several one after another with a quiet gap: a story, sentence by sentence.
// A file that cannot be played, or makes no sound in five seconds, gives up: fail(from) brings the system voice in for what is left.
function playClips(ids, { gap = 0, start, fail } = {}) {
  if (navigator.webdriver) return; // a browser that a test drives stays silent
  const turn = playing = {};
  let at = 0;
  const giveUp = () => {
    if (playing !== turn) return;
    clearTimeout(waiting); clearTimeout(waitingNext);
    const [bad] = ids.slice(Math.max(0, at - 1), at);
    if (bad) clips[bad] = null;
    hush();
    fail?.(Math.max(0, at - 1));
  };
  const next = () => {
    if (playing !== turn) return;
    if (at >= ids.length) { playing = null; clearTimeout(waiting); return; }
    const id = ids[at++];
    if (clips[id] === null) return giveUp();
    player.onerror = giveUp;
    player.onplaying = () => { clearTimeout(waiting); start?.(at - 1); };
    player.onended = () => {
      if (playing !== turn) return;
      clearTimeout(waiting);
      if (at < ids.length) waitingNext = setTimeout(next, gap);
      else { playing = null; }
    };
    player.src = clips[id] || clipFile(id);
    waiting = setTimeout(giveUp, 5000);
    player.play().catch(giveUp);
  };
  next();
}
// Safari only lets sound start straight from a tap, so nothing may be awaited before play().
function readAloud(q) {
  hush();
  noVoice = false;
  if (navigator.webdriver) return;
  const ids = q.kind === 'hear' ? storyClips(q.id) : [q.id];
  if (ids[0] && clips[ids[0]] === null) { fetchClip(ids[0]); readBySystem(q); return; } // the next tap may have the recording
  if (q.kind === 'word' && !SPELLING.recorded(q.id)) { readBySystem(q); return; }
  playClips(ids, {
    gap: 350, // the same short stop between sentences as the system voice gives a story
    fail: from => { readBySystem(q, from); if (noVoice) showNoVoice(); },
  });
}
// A question about a text, or about English, has its words recorded: ask-clips.js names the file from the words alone.
// A file that cannot be played: the iPad's voice reads the words.
const askSaid = q => q.kind === 'language' ? q.text : isRead(q) ? readQuestion(q).text : '';
function readAsk(q) {
  const text = askSaid(q), id = text && ASK_CLIPS.idOf(text);
  if (!id) return false;
  hush();
  if (clips[id] === null) { fetchClip(id); if (voice()) say([ASK_CLIPS.clean(text)], 0.8); return true; } // the next tap may have the recording
  playClips([id], { fail: () => { if (voice()) say([ASK_CLIPS.clean(text)], 0.8); } });
  return true;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); }); // coming back stays quiet
// Voices can arrive late. Clear the "no voice" note once they do, and show Hear it if a question can now be read.
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => {
  if (noVoice && voice()) { noVoice = false; showNoVoice(); return; }
  if (screen === 'work' && state.session && voice() && hearLine(current()) && !app.querySelector('[data-do=hear]')) render();
};

// ---------- Writing on the screen ----------
// In the practice the writing stays in memory only. The Writing door keeps it on this iPad (writing.js). It is never sent or marked.
const INK = 5;
const PEN_NEAR = 2000; // a finger is taken for a palm until this long after the pen was last on the screen
const LOST = 5000; // a line that has not moved for this long has lost its end
let strokes = [], past = [], stroke = null, sheet = null, penAt = -Infinity; // past: the writing before each step, for Undo
// One canvas for the whole visit, moved from question to question. The iPad only has memory for so many.
const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
canvas.setAttribute('role', 'img');
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

// One smooth piece of line up to point i. Curves run between the middles of neighbouring points.
function inkTo(pts, i) {
  ctx.beginPath();
  if (!i) { ctx.arc(...pts[0], INK / 2, 0, 7); ctx.fill(); return; }
  ctx.moveTo(...(i > 1 ? mid(pts[i - 2], pts[i - 1]) : pts[0]));
  ctx.quadraticCurveTo(...pts[i - 1], ...mid(pts[i - 1], pts[i]));
  ctx.stroke();
}
function inkEnd(pts) {
  if (pts.length < 2) return;
  ctx.beginPath(); ctx.moveTo(...mid(pts.at(-2), pts.at(-1))); ctx.lineTo(...pts.at(-1)); ctx.stroke();
}
// The sheet takes its size when it is empty. After that it is only scaled as a whole, so writing keeps its shape and its lines.
function drawPad() {
  const c = canvas;
  if (!c.isConnected) return;
  const { clientWidth: w, clientHeight: h } = c.parentNode;
  const [ownW, ownH] = c.parentNode.dataset.sheet?.split(',') ?? []; // paper of the Writing door: always the same size
  if (ownW) sheet = { w: +ownW, h: +ownH }; else if (!strokes.length) sheet = { w, h };
  const scale = Math.min(w / sheet.w, h / sheet.h);
  c.style.width = sheet.w * scale + 'px'; c.style.height = sheet.h * scale + 'px';
  c.width = Math.round(sheet.w * scale * devicePixelRatio); c.height = Math.round(sheet.h * scale * devicePixelRatio);
  ctx.scale(c.width / sheet.w, c.height / sheet.h);
  ctx.lineWidth = INK; ctx.lineCap = ctx.lineJoin = 'round';
  useInk({});
  for (const s of strokes) { const { pts } = s; useInk(s); pts.forEach((_, i) => inkTo(pts, i)); inkEnd(pts); }
  padButtons();
}
const useInk = ({ fix, mark }) => { ctx.strokeStyle = ctx.fillStyle = mark ? MARK : fix ? FIX : '#1d2f3f'; };
const padButtons = () => { for (const b of app.querySelectorAll('[data-pad]')) b.disabled = !strokes.length && !past.length; };
const padSize = new ResizeObserver(drawPad);
function setUpPad() {
  stroke = null;
  padSize.disconnect();
  const box = app.querySelector('.pad');
  if (!box) return;
  const fixed = 'fixed' in box.dataset;
  canvas.className = fixed ? 'fixed' : '';
  if (!strokes.length) past = [];
  canvas.setAttribute('aria-label', fixed ? 'Your writing' : 'Write here');
  box.append(canvas);
  drawPad();
  padSize.observe(box);
}
function addPoint(e) {
  const box = canvas.getBoundingClientRect(), k = sheet.w / box.width;
  stroke.pts.push([(e.clientX - box.left) * k, (e.clientY - box.top) * k]);
  stroke.at = performance.now();
  if (stroke.rub) rub(stroke.pts.at(-2) ?? stroke.pts[0], stroke.pts.at(-1)); else inkTo(stroke.pts, stroke.pts.length - 1);
}
function endStroke() {
  if (!stroke) return;
  const { pts, rub, before } = stroke;
  delete stroke.before;
  stroke = null; // first of all: while a stroke is open, nothing else works
  if (!rub) inkEnd(pts);
  if (strokes.length === before.length) return; // the rubber touched nothing
  past.push(before);
  padButtons();
  if (screen === 'writing') inkChanged();
}
function dropStroke() { strokes = stroke.before; stroke = null; drawPad(); }
document.addEventListener('pointerdown', e => {
  const type = e.pointerType, pen = type === 'pen', now = performance.now();
  // The end of a line can get lost. The same pen or finger coming back, or a long silence, shows that it is over.
  if (stroke && (stroke.type === type && e.isPrimary || now - stroke.at > LOST)) endStroke();
  const palm = !pen && now - penAt < PEN_NEAR;
  if (pen) penAt = now;
  if (pen && stroke && stroke.type !== 'pen') dropStroke(); // that was the palm
  if (stroke || e.button || palm || !e.target.matches('.pad canvas:not(.fixed)') && !toBox(e.target)) return;
  stroke = { id: e.pointerId, type, pts: [], before: strokes, ...strokeKind() };
  if (!stroke.rub) strokes = [...strokes, stroke];
  useInk(stroke);
  addPoint(e);
  for (const b of app.querySelectorAll('[data-pad]')) b.disabled = false;
});
document.addEventListener('pointermove', e => {
  if (e.pointerId !== stroke?.id) return;
  const all = e.getCoalescedEvents?.() ?? [];
  for (const x of all.length ? all : [e]) addPoint(x);
});
document.addEventListener('pointerup', e => {
  if (e.pointerType === 'pen') penAt = performance.now();
  if (e.pointerId === stroke?.id) endStroke();
});
document.addEventListener('pointercancel', e => {
  if (e.pointerType === 'pen') penAt = performance.now();
  if (e.pointerId !== stroke?.id) return;
  if (stroke.type !== 'pen') dropStroke(); // iPad cancels a touch when it turns out to be a palm
  else { endStroke(); drawPad(); }
});
// Leaving the page ends the line. The iPad may drop the picture meanwhile, so it is drawn again on the way back.
document.addEventListener('visibilitychange', () => { endStroke(); drawPad(); });
// Safari: no scrolling, zooming, magnifier or menu from the writing area, or from a palm next to it while writing.
for (const type of ['touchstart', 'touchmove']) document.addEventListener(type, e => { if (stroke || e.target.closest?.('.pad')) e.preventDefault(); }, { passive: false });
app.addEventListener('contextmenu', e => { if (e.target.closest('.pad')) e.preventDefault(); });

// rows: 0 is a blank box for working out, more is that many ruled lines. After the answer the writing can only be looked at.
const pad = (rows, fixed) => fixed && !strokes.length ? '' :
  `<div class="pad ${['', 'ruled one', 'ruled'][Math.min(rows, 2)]}" ${fixed ? 'data-fixed' : ''} style="--rows:${rows || 1}"></div>`;
const tools = text => `<div class="tools"><p>${text}</p><button data-pad="undo" disabled>Undo</button><button data-pad="clear" disabled>Rub out all</button></div>`;

// ---------- Heroes and islands ----------
const HEROES = { smarthog: 'SmartHog', rosebud: 'Rosebud', lucy: 'Lucy', marble: 'Eggyman' };
const ISLANDS = ['archipelago', 'meadow', 'reef', 'grove', 'market', 'crystal', 'ruins', 'circuit', 'volcano'];
const HERO_KEY = KEY + '-hero', SMARTHOG_KEY = 'marble_island_run_save_v1'; // SmartHog's own record: read only, never written
const isHero = id => Object.keys(HEROES).includes(id);
function firstHero() {
  try { const own = localStorage.getItem(HERO_KEY); if (isHero(own)) return own; } catch {}
  try { const { heroId } = JSON.parse(localStorage.getItem(SMARTHOG_KEY)); if (isHero(heroId)) return heroId; } catch {}
  return null;
}
let hero = firstHero(), needHero = !hero; // nobody has picked one yet: the home page asks (home.js)
hero ??= Object.keys(HEROES)[0];
const art = (name, more = '') => `<img src="art/${name}.webp" alt="" decoding="sync" draggable="false" ${more}>`;
// A new island after every finished practice
const island = () => ISLANDS[state.log.filter(e => e.done).length % ISLANDS.length];
const scene = () => `style="background-image:url(art/bg-${island()}.webp)"`;

let stepShown = null; // where the hero stood on the last screen
// The question that follows a mistake belongs to the one before it: the road gets no longer and the number of questions left stays the same
const ownOnes = items => items.filter(q => !q.again), isSettled = q => isRead(q) ? readOver(q) : !q.example && MATHS_TRY.isDone(q);
const leftIn = s => ownOnes(s.items.slice(s.pos + isSettled(s.items[s.pos]))).length + READ_OUT.extra(s);
function roadView() {
  const { items, pos, kind } = state.session, check = kind === 'check';
  const q = items[pos], settled = isSettled(q), step = ownOnes(items.slice(0, pos + settled)).length, before = stepShown ?? step, moved = step !== before;
  stepShown = step;
  // The check-up has no fixed length. Its road only counts questions, so it cannot give away right or wrong.
  const at = n => check ? 1 - 0.94 ** n : n / Math.max(ownOnes(items).length, 1);
  const hop = moved && !check && items[pos + settled - 1]?.ok;
  const monster = (name, n) => art(name, `class="monster ${step >= n ? 'aside' : ''} ${moved && step >= n && before < n ? 'moving' : ''}" style="--at:${at(n + .5)}"`);
  // How many are left. For the check-up a number that goes the same way for right and wrong, as well as it can be: checkLeft in core.js
  const left = check ? checkLeft(state) : leftIn(state.session), says = READ_OUT.says(state.session) ?? (left > (check ? 2 : 1) ? `${check ? 'About ' : ''}${left} to go` : left > 0 ? check ? 'Nearly done' : 'Last one' : check ? 'Nearly done' : settled ? 'Done' : 'Last one');
  const own = READ_OUT.along(state.session);
  return `<div class="road" aria-hidden="true" ${scene()}><b class="left">${says}</b>${own ? roadDots(own.done, own.left) : roadDots(step, left)}${monster('monster-t1', 3)}${monster('monster-t3', 7)}${art('buddy-pebble', 'class="pebble"')}
    ${art('hero-' + hero, `class="hero ${moved ? 'walk' : ''} ${hop ? 'hop' : ''}" style="--at:${at(step)};--from:${at(before)}"`)}</div>`;
}

// ---------- Screens ----------
const grownups = '<button class="grownups" data-hold>Grown-ups: hold for 3 seconds</button>';
const grownupsBackup = () => BACKUP.isLate() ? grownups.replace('</button>', ' <span class="due">Backup due</span></button>') : grownups; // English only: children read this page
const current = () => state.session.items[state.session.pos];

function render() {
  renderedAt = Date.now();
  if (screen === 'start' && state && !state.session && ['today', 'door', 'written'].includes(cheer) && TRIP.go(state)) { screen = 'trip'; save(); } // trip.js
  const pane = app.querySelector('.pane'), before = pane && { text: pane.dataset.text, top: pane.scrollTop };
  app.innerHTML = { start: startView, work: workView, parent: parentView, lesson: lessonView, lessons: lessonsView, writing: writingView, desk: deskView, trip: () => TRIP.view(state, hero, HEROES[hero]) }[screen]();
  const note = screen === 'start' && won && (cheer === 'today' || cheer === 'door') ? app.querySelector('.home .card p') : null;
  if (!showGrowth() && note) note.before(Object.assign(document.createElement('p'), { textContent: won })); // above what to do next
  FEEDBACK.tidyUp(); // feedback.js
  SHORT.tidyUp(); // short.js
  helpOnPage(); // child-help.js
  PICTURE_SIZE.fit(); // picture-size.js
  setUpPad();
  setUpText(before);
  BACKUP.saveSign();
  scrollTo(0, 0);
}
function workView() {
  const q = current(), rest = restNow(q);
  if (easierNow(q)) return easierView();
  if (q.week && !q.week.seen) return WEEK.view(q); // week.js
  if (rest) return restView(rest);
  let html = { math: mathView, think: mathView, made: madeView, challenge: madeView, quick: QUICK_SUMS.view, ...spellViews, language: languageView, read: readView, short: readView, lesson: lessonFirst, writing: writingFirst }[q.kind](q).replace('<div class="road"', '<button class="leave" data-do="home">Home</button>' + pickButton() + '<div class="road"');
  if (checking() && state.session.pos === 0) html = html.replace(/<section class="(?:show|ask)">/, '$&<p class="start-note">We are finding your starting place. We do not say right or wrong yet.</p>');
  if (!isRead(q) && q.kind !== 'language') {
    const said = hearNow(q);
    const line = hearRow(voice() && said ? hearHtml(said) : '');
    if (line) html = html.replace('<section class="show">', `<section class="show">${line}`);
  }
  return html;
}
const work = (show, act, kind = '') => `<div class="work ${kind}">${roadView()}<section class="show">${show}</section><section class="do">${act}</section></div>`;
const checking = () => screen === 'work' && state.session.kind === 'check' && !current().teach; // the lesson uses the same keypad
const dontKnow = () => checking() ? '<button data-do="unsure">I don’t know yet</button>' : '';
// After a mistake in maths: the same question with new numbers, now. When that one was wrong too, asked in another way. Next goes on as always.
// The second time that the same kind is wrong, the small lesson about it is offered first. It comes back to this page.
const nextOrRedo = q => {
  if (q.ok !== false || q.example || !MATHS_AGAIN.KINDS.has(q.kind)) return nextButton(q);
  const lesson = howLesson(q);
  if (q.again && !lesson && enoughToday(state, q) && !state.lessons.some(l => l.date === today() && LESSONS.find(x => x.id === l.id)?.helps.includes(q.id))) return nextButton(q); // wrong twice today: enough of it, but for its small lesson and one more after that
  const first = lesson ? `<button data-do="lesson" data-lesson="${lesson.id}">Show me how</button>` : `<button data-do="redo">${q.again ? 'Try one more' : 'Try it with new numbers'}</button>`;
  return `<div class="mf-onward">${first}${nextButton(q)}</div>`;
};
function howLesson(q) {
  if (q.given === q.answer || state.session.items.filter(i => i.kind === q.kind && i.id === q.id && i.ok === false).length < 2) return null;
  const helps = id => LESSONS.find(l => l.helps.includes(id)), lesson = helps(q.id) ?? helps(topicOf(q)) ?? (q.kind === 'think' ? LESSONS.find(l => l.id === 'stories') : null);
  return lesson && !state.lessons.some(l => l.id === lesson.id && l.date === today()) ? lesson : null;
}
const tryLike = q => q.again && !q.trying ? `<p class="try">${q.other === 'way' ? 'This one asks in a different way' : 'Now try one like it'}.</p>` : q.stretch ? '<p class="try">A challenge. You do not need to know this yet.</p>' : ''; // stretch: beyond Year 3, see maths-grades.js
// After the first wrong answer
const tryAgain = q => q.trying ? `<p class="slip again" role="status"><b>Not yet.</b> ${q.choices || q.form || q.dial !== undefined ? '' : `You wrote ${q.given}. `}${keepSums(MATHS_TRY.hint(q))}</p>` : '';

// Keeps each sum in an explanation on one line.
const keepSums = text => text.replace(/(?:\d+ [+−×÷] )+\d+(?: = \d+)?/g, '<span class="eq">$&</span>');

const keypad = (first = '') => `<div class="keys">${first}${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-key="${n}">${n}</button>`).join('')}
      <button class="small" data-key="clear">Clear</button><button data-key="0">0</button><button class="small" data-key="back">Delete</button>
      ${checkButton(typed)}</div>`;

// Number questions: sums and thinking questions
function mathView(q) {
  const answered = MATHS_TRY.isDone(q), right = q.given === q.answer, slip = answered && !right && MATHS_WHY.slip(q, q.given), shown = answered ? q.given ?? '' : typed, slot = `<span class="slot blank"${answered || typed ? '' : ' aria-label="Your answer"'}>${shown}</span>`;
  const box = pad(0, answered), help = answered ? '' : tools(q.kind === 'think' ? 'Scratch paper. Not the answer.' : '');
  const show = tryLike(q) + (q.kind === 'math'
    ? `<p class="sum ${q.text.length > 12 ? 'long' : ''}">${q.text.replace('?', slot)}</p>`
    : `<p class="story">${q.text}</p><p class="sum small">${q.unit === '$' ? '$ ' : ''}${slot}${q.unit === '$' ? '' : ` <span class="unit">${PICTURES.unitOf(q.unit, Number(shown))}</span>`}</p>`) + tryAgain(q) + help + box;
  if (answered) return work(show, `<div role="status">
      ${q.example ? exampleSays : `<p class="verdict ${right ? '' : 'again'}">${right ? 'Yes, that is right.' : `You wrote ${q.given}. The answer is ${q.answer}.`}</p>`}${slip ? `<p class="slip">${slip}</p>` : ''}
      ${right && !q.example ? '' : q.steps ? `<ol class="steps">${q.steps.map(s => `<li>${keepSums(s)}</li>`).join('')}</ol>` : `<p class="hint">${keepSums(q.hint)}</p>`}</div>
      ${nextOrRedo(q)}`);
  return work(show, keypad() + dontKnow());
}

// The steps under an answer. After a right choice only the one that says why, so it does not hold anyone up.
const stepsOf = (q, right) => (right && !q.example && q.ok && (q.choices || q.form) ? [MATHS_TRY.because(q)] : q.steps).map(s => `<li>${keepSums(s)}</li>`).join('');

// Questions from MAKERS and challenge questions, with a drawing. What is typed is the number, or the place of the choice.
// Challenge questions have hints. q.told: how many are open. The third one is the whole explanation, and then the question is over.
function madeView(q) {
  if (q.form) return formView(q);
  const done = MATHS_TRY.isDone(q), dial = q.dial !== undefined, pics = q.choices && q.choices[0].pic, given = done ? q.given : typed === '' ? null : Number(typed), right = q.ok || given === q.answer;
  const out = i => q.trying && i === q.given; // the choice that was wrong the first time
  const button = (c, i) => `<button data-pick="${i}" aria-pressed="${given === i}" ${done || out(i) ? 'disabled' : ''} class="${done && i === q.answer ? 'right' : done && i === given || out(i) ? 'wrong' : ''}">${c.pic ? `<b>${PICTURES.letter(i)}</b>${c.pic}` : c.text}</button>`;
  const slot = q.choices || dial ? '' : `<p class="sum small">${q.unit === '$' ? '$ ' : ''}<span class="slot blank"${done || typed ? '' : ' aria-label="Your answer"'}>${done ? q.given ?? '' : typed}</span>${q.unit && q.unit !== '$' ? ` <span class="unit">${PICTURES.unitOf(q.unit, Number(done ? q.given : typed))}</span>` : ''}</p>`;
  const puzzle = q.kind === 'challenge', told = q.told ?? 0, slip = done && !right && (puzzle ? told < 3 && CHALLENGE.why(q, given) : MATHS_3.why(q, given));
  const hints = told && !done ? `<ol class="hints" role="status">${q.hints.slice(0, told).map(h => `<li>${keepSums(h)}</li>`).join('')}</ol>` : '', hint = puzzle ? `<button class="tip" data-do="hint">${['Hint', 'One more hint', 'Show me how'][told]}</button>` : '';
  const kind = `sheet made ${puzzle ? 'puzzle' : ''} ${pics ? 'choose' : ''} ${done ? 'done' : ''}`, scratch = done ? '' : tools('Scratch paper. Not the answer.') + pad(0);
  const tucked = !done && !q.hinted && MATHS_TRY.tucked(q), drawing = done ? q.explain : tucked ? '' : dial ? MATHS_3.dial(MATHS_3.timeOn(q, typed)) : q.picture;
  const key = done ? '' : PICTURES.blockKey(q.picture, ...(q.choices || []).map(c => c.pic));
  const show = `${tryLike(q)}<p class="story">${q.text}</p>${key}
    ${tucked ? '<button class="bring" data-do="drawing">Hint: show me a drawing</button>' : ''}${drawing ? `<div class="picture ${pics && !done && !q.strip && !puzzle ? 'side' : ''}">${drawing}</div>` : ''}
    ${pics ? `<div class="tiles ${q.strip || puzzle && q.picture ? 'strip' : ''}">${q.choices.map(button).join('')}</div>` : ''}${slot}${pics || dial ? '' : scratch}`;
  if (done) return work(show, `<div role="status">${q.example ? exampleSays : `<p class="verdict ${right ? '' : 'again'}">${told > 2 ? PICTURES.answerIs(q) : PICTURES.verdict(q, given)}</p>`}${slip ? `<p class="slip">${slip}</p>` : ''}
      <ol class="steps">${stepsOf(q, right)}</ol>${q.example ? `<p class="answer">${keepSums(PICTURES.answerIs(q))}</p>` : ''}</div>${nextOrRedo(q)}`, kind);
  if (dial) return work(show, tryAgain(q) + MATHS_3.keys(checkButton(typed)) + dontKnow(), kind);
  if (!q.choices) return work(show, tryAgain(q) + hints + keypad(hint) + dontKnow(), kind); // the hint after a mistake has room beside the keys
  return work(show, `${hints}${tryAgain(q)}${pics ? `<p class="tap">Tap a picture.</p>${scratch}` : `<div class="options">${q.choices.map(button).join('')}</div>`}
      ${puzzle ? `<div class="both">${hint}${checkButton(typed)}</div>` : checkButton(typed)}${dontKnow()}`, kind);
}

// Pick all the right ones, put in order, fill a table, find the wrong step (maths-forms.js). typed is what is done so far
function formView(q) {
  const done = MATHS_TRY.isDone(q), given = done ? q.given : undefined, right = given === q.answer, slip = done && !right && MATHS_FORMS.why(q, given);
  const show = `${tryLike(q)}<p class="story">${q.text}</p>${q.picture ? `<div class="picture">${q.picture}</div>` : ''}${MATHS_FORMS.body(q, typed, done, given)}`;
  if (done) return work(show, `<div role="status">${q.example ? exampleSays : `<p class="verdict ${right ? '' : 'again'}">${MATHS_FORMS.verdict(q, given)}</p>`}${slip ? `<p class="slip">${keepSums(slip)}</p>` : ''}
      <ol class="steps">${stepsOf(q, right)}</ol>${q.example ? `<p class="answer">${MATHS_FORMS.answerIs(q)}</p>` : ''}</div>${nextOrRedo(q)}`, 'sheet made done');
  return work(show, `${tryAgain(q)}${tools('Work it out here.')}${pad(0)}${checkButton(MATHS_FORMS.ready(q, typed))}${dontKnow()}`, 'sheet made form');
}

// ---------- Actions ----------
function enterQuestion() {
  typed = '';
  strokes = [];
  if (state.session && (lessonOver(current()) || writingOver(current()))) next(state, today());
  if (!state.session) { screen = 'start'; return; }
  screen = 'work';
  const q = current();
  chooseHand(q); // spelling-page.js
  if (q.wrote) strokes = inkOf.get(q) ?? [];
  if (isRead(q)) freshPick(q);
  playFirst(q);
}
// The log keeps the first 3 questions that came after a mistake (importBackup in core.js). The others are only practice, and so are the ones after a challenge question.
function answer(ok) {
  const q = current(), first = !state.words[q.id];
  if (q.again && (q.kind === 'challenge' || (entryOf(state).fresh ?? []).length >= 3)) { q.ok ??= ok; return; }
  if (ok) WEEK.noteRight(q); else BACKUP.noteMiss(q);
  if (SPELLING.KINDS.includes(q.kind)) { SPELLING.record(state, q, ok, today()); return; }
  record(state, ok, today());
  if (q.kind === 'word' && !checking()) SPELLING.note(state, q, first, today());
}
function advance() {
  const { door, day } = entryOf(state);
  const items = state.session?.items, kind = state.session?.kind;
  hush();
  if (READ_OUT.another(state.session)) entryOf(state).done = true; // behind the Listen door: this part is done, another one waits
  const session = state.session, before = current(), wrong = before.ok === false && !before.again && MATHS_AGAIN.KINDS.has(before.kind);
  next(state, today());
  if (!state.session && WEEK.bring(session)) state.session = session;
  // core.js puts in a question of the same kind. The closest one is better: the same words with new numbers
  if (wrong && state.session && current()?.again) { const { items, pos } = state.session; items[pos] = MATHS_AGAIN.next(before, items) ?? items[pos]; }
  if (!state.session) {
    cheer = door ? 'door' : day ? 'today' : 'check';
    won = kind === 'practice' ? wonLine(items) : '';
    if (kind === 'check') wonFrom = items; // growth.js
  }
  enterQuestion();
  fetchClips();
}

// Finding where to start gives no feedback and goes straight on.
function finish(ok) { answer(ok); if (checking()) advance(); }

// The English questions, the challenge questions and the short texts load after the start page. A start before that waits for them.
let starting = null; // the door
document.addEventListener('DOMContentLoaded', () => { if (starting) { const door = starting; starting = null; actions.start({ door }); save(); render(); } });
const actions = {
  start({ door }) {
    if (typeof LANGUAGE_FIX === 'undefined' || typeof CHALLENGE === 'undefined' || typeof READING === 'undefined') {
      if (document.readyState === 'complete') location.reload(); // one of them did not arrive
      else starting = door;
      return;
    }
    stepShown = null;
    cheer = null;
    won = '';
    openDoor(state, today(), door);
    if (!state.session.pos && !state.session.more && (state.session.items[0].example || state.session.items[0].ok === undefined)) state.session.hand ??= SPELLING.hand(state, today()); // the words of today with the pen, or with the letters
    SPELLING.extend(state, today(), Math.random, estimate(state.session.items.filter(i => !i.calm)));
    enterQuestion();
    fetchClips();
  },
  write: openWriting,
  marks: openMarks, // the table for grown-ups about a text (writing.js)
  grow: openGrow,
  models: openModels,
  ...examActions,
  ...spellActions,
  ...parentActions,
  ...helpActions,
  quickGo: QUICK_SUMS.actions.quickGo,
  check() {
    const q = current();
    if (q.kind === 'quick') { if (typed) QUICK_SUMS.actions.check(q); return; }
    if (isRead(q)) { checkRead(q); return; }
    if (!typed || q.form && !MATHS_FORMS.ready(q, typed) || checkSpelling(q)) return;
    if (q.kind === 'language') { checkLanguage(q); return; }
    q.given = Number(typed);
    const right = q.given === q.answer;
    if (q.kind === 'challenge' && !right && !q.trying && MATHS_TRY.canTry(q)) { q.trying = true; q.told ||= 1; typed = ''; return; } // the first hint opens. Nothing is kept yet: right now means right with help
    if (q.trying) { delete q.trying; if (q.kind !== 'challenge') return; } // for the others the second try does not go into the records
    if (!right && q.kind !== 'challenge' && !checking() && MATHS_TRY.canTry(q)) { q.trying = true; typed = ''; }
    finish(right);
  },
  hint() { const q = current(); q.told = (q.told ?? 0) + 1; if (q.told > 2) { delete q.trying; answer(false); } },
  hear() { const q = current(); if (!readAsk(q)) { const line = hearNow(q); if (line) say([line], 0.8); } },
  drawing() { current().hinted = true; },
  unsure() { current().unsure = true; finish(false); },
  next() { if (!tellFirst(current())) advance(); },
  another() { if (!tellFirst(current())) { advance(); actions.start({ door: 'reading' }); } }, // the next text, straight after this one
  tripOn() { screen = 'start'; },
  weekGo() { current().week.seen = true; },
  redo() {
    const { items, pos } = state.session, q = MATHS_AGAIN[items[pos].again && !items[pos].other ? 'other' : 'next'](items[pos], items);
    if (!q) return advance();
    items.splice(pos + 1, 0, q);
    state.session.pos++;
    enterQuestion();
  },
  peek() { current().peek = true; },
  home() { hush(); grownup(false); won = ''; screen = 'start'; },
  map() { grownup(true); location.href = 'map.html'; },
  clock() { location.href = 'clock.html'; }, // one clock after the other. It writes nothing into the records
  stars() { grownup(false); location.href = 'map.html'; }, // the child's own view of the map
};
// The map in Chinese only opens from the parent page, and only from there does #parent come back without holding the button.
function grownup(yes) { try { if (yes) sessionStorage.setItem(KEY + '-grownup', '1'); else sessionStorage.removeItem(KEY + '-grownup'); } catch {} }

async function copyBackup() {
  const box = document.getElementById('backup');
  let ok = false;
  try { await navigator.clipboard.writeText(box.value); ok = true; }
  catch { box.focus(); box.select(); ok = document.execCommand('copy'); } // plain http has no clipboard API
  if (ok) BACKUP.mark();
  document.getElementById('copied').textContent = ok ? '已复制。' : '没能自动复制。请长按上面的内容，全选后拷贝。';
}
const restore = () => BACKUP.restore(document.getElementById('paste').value);

function restart() {
  const say = text => { document.getElementById('restarted').textContent = text; };
  if (!confirm('会从头找一次起点，算术和拼写的进度都重新开始。\n现在的记录会先另存。确定吗？')) { say('已取消。现有记录没有改动。'); return; }
  if (!setAside(BACKUP.text())) { say('没能另存，所以没有重新开始。现有记录没有改动。'); return; }
  state = restartPlacement(state);
  save();
  render();
  document.getElementById('restarted').textContent = '好了。下次练习就从找起点开始。';
}

MATHS_3.hands(app, () => MATHS_3.timeOn(current(), typed), t => { typed = String(t); app.querySelector('[data-do=check]').disabled = false; });
app.addEventListener('click', e => {
  const b = e.target.closest('button, [role=button]');
  if (!b || stroke || b.dataset.hand) return; // a palm must not press a button while the pen is writing
  const { key, pick: choice, fix: fixed, saved, pad: tool, hero: id, picture, form, do: action } = b.dataset;
  if (tool) {
    if (tool === 'rub') { rubbing = !rubbing; b.setAttribute('aria-pressed', rubbing); return; }
    if (tool === 'undo') strokes = past.pop() ?? strokes.slice(0, -1); else { strokes = []; past = []; }
    drawPad();
    if (screen === 'writing') inkChanged();
  } else if (id) {
    hero = id;
    try { localStorage.setItem(HERO_KEY, id); } catch {}
    if (needHero) { needHero = false; render(); }
    for (const x of app.querySelectorAll('[data-hero]')) x.setAttribute('aria-pressed', x.dataset.hero === id);
  } else if (key) {
    typed = key === 'clear' ? '' : key === 'back' ? typed.slice(0, -1) : (typed + key).slice(0, 5);
    app.querySelector('.now .slot, .sum .slot').textContent = typed; // in the lesson, the row being worked on
    app.querySelector('[data-do=check]').disabled = !typed;
  } else if (choice) {
    typed = choice;
    for (const x of app.querySelectorAll('[data-pick]')) x.setAttribute('aria-pressed', x === b);
    app.querySelector('[data-do=check]').disabled = false;
  } else if (form) {
    typed = MATHS_FORMS.tap(current(), typed, form);
    app.querySelector('.mf').outerHTML = MATHS_FORMS.body(current(), typed);
    app.querySelector('[data-do=check]').disabled = !MATHS_FORMS.ready(current(), typed);
    app.querySelector(`[data-form="${form}"]:not(:disabled)`)?.focus();
  } else if (fixed) {
    if (LANGUAGE_FIX.tap(current(), fixed)) finish(LANGUAGE_FIX.good(current()));
    save();
    render();
  } else if (saved) {
    document.getElementById('paste').value = localStorage.getItem(saved);
    document.getElementById('restored').textContent = '已放入。点「粘贴恢复」才会生效。';
  } else if (picture) savePicture(b);
  else if (action === 'copy') copyBackup();
  else if (action === 'restart') restart();
  else if (action === 'restore') restore();
  else if (action && clickCounts(action, Date.now() - renderedAt, checking())) { // only the button that leaves this page waits, so a double tap cannot skip a question
    const inLesson = screen === 'lesson' || action.startsWith('lesson'); // a lesson saves only at its end
    (inLesson ? lessonActions : screen === 'writing' && action !== 'home' ? writingActions : screen === 'desk' ? deskActions : actions)[action](b.dataset);
    if (action !== 'home' && !inLesson) save();
    render();
  }
});

// Which parts of the parent page are open
app.addEventListener('toggle', e => {
  const { block: id, piece: text } = e.target.dataset, { open } = e.target;
  if (id) openBlocks[open ? 'add' : 'delete'](id);
  if (open && id === 'writing') otherWriting();
  if (open && text) openPieceRow(e.target);
}, true);
app.addEventListener('keydown', e => { if (e.target.matches('[role=button]') && ['Enter', ' '].includes(e.key)) { e.preventDefault(); e.target.click(); } });

// Hold for 3 seconds to open the parent page.
let hold;
const release = () => { clearTimeout(hold); app.querySelector('.holding')?.classList.remove('holding'); };
app.addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-hold]');
  if (!b) return;
  b.classList.add('holding');
  hold = setTimeout(() => { hush(); if (b.dataset.hold === 'marks') openMarks(); else screen = 'parent'; render(); }, 3000);
});
for (const type of ['pointerup', 'pointercancel', 'pointerout']) app.addEventListener(type, release);
app.addEventListener('contextmenu', e => { if (e.target.closest('[data-hold]')) e.preventDefault(); });

// Practice time only counts while a question is on screen.
let lastTick = Date.now();
setInterval(() => {
  const now = Date.now(), step = Math.min((now - lastTick) / 1000, 2);
  lastTick = now;
  if (!['work', 'writing'].includes(screen) || document.hidden) return;
  (screen === 'work' ? entryOf(state) : writingEntry(state, today())).seconds += step;
  save();
}, 1000);

// Two tabs open: the one that did not write goes back to the start with the newest records.
addEventListener('storage', e => { if (e.key === KEY) { hush(); load(); screen = 'start'; render(); } });

load();
// No room, or not allowed: a grown-up hears it before anything is done, not after
try { localStorage.setItem(KEY + '-try', 'x'.repeat(20000)); localStorage.removeItem(KEY + '-try'); } catch { saveFailed = true; }
try { if (location.hash === '#parent' && sessionStorage.getItem(KEY + '-grownup')) screen = 'parent'; } catch {}
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
render();
