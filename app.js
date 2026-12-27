const KEY = 'ai-tutor';
const app = document.getElementById('app');
const today = () => dateStr(new Date());
let state, broken = false, saveFailed = false;
let screen = 'start', typed = '', renderedAt = 0, noVoice = false;

// ---------- Saving ----------
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (!raw) { state = newState(); return; }
    const { v, session } = JSON.parse(raw);
    // Records from the first sample had no check-up. Keep them aside and start with one.
    if (v === 1) { localStorage.setItem(KEY + '-v1', raw); state = newState(); save(); return; }
    state = importBackup(raw);
    if (session && session.date === today()) state.session = session;
  } catch {
    state = newState();
    // Unreadable records are set aside, never thrown away.
    if (raw) { broken = true; try { localStorage.setItem(KEY + '-broken', raw); } catch { saveFailed = true; } }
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
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false; }
  catch { saveFailed = true; }
}

// ---------- Reading aloud ----------
const voice = () => {
  const all = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  const find = lang => all.find(v => v.lang.replace('_', '-').startsWith(lang));
  return find('en-AU') || find('en-GB') || find('en');
};
let speaking = []; // keeps the utterances alive while Safari reads them
function hush() {
  clearTimeout(waiting);
  playing = null;
  player.pause();
  if (window.speechSynthesis) speechSynthesis.cancel();
}
const showNoVoice = () => { if (screen === 'work' || screen === 'lesson') render(); };
function say(texts, rate) {
  const v = voice();
  noVoice = !v;
  if (!v) return;
  hush();
  speaking = texts.map(text => {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = rate;
    u.onerror = e => {
      if (e.error === 'canceled' || e.error === 'interrupted' || !speaking.includes(u)) return;
      noVoice = true;
      showNoVoice();
    };
    return u;
  });
  speaking.forEach(u => speechSynthesis.speak(u));
}
const sentence = q => SENTENCES.find(s => s.id === q.id).text;
function readBySystem(q) {
  if (q.kind === 'word') say([q.id, WORDS[q.id], q.id], 0.8);
  else if (q.kind === 'lesson') say([LESSON_LINES[q.id]], 0.6);
  else { const text = sentence(q).replace(/[“”]/g, '').replace(/’/g, "'"); say([text, text], 0.6); } // speech marks are not read out
}

// The recordings in audio/ are read first. The system voice steps in when one cannot be loaded or played.
const player = new Audio(), clips = {}; // id: address of the downloaded file, '' while it downloads, null when that failed
let playing = null, waiting;
const clipFile = id => `audio/${id}.m4a`;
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
  if (state.session) for (const q of state.session.items.slice(state.session.pos)) if (q.kind === 'word' || q.kind === 'dict') fetchClip(q.id);
}
// Safari only lets sound start straight from a tap, so nothing may be awaited before play().
function readAloud(q) {
  hush();
  noVoice = false;
  if (clips[q.id] === null) { fetchClip(q.id); readBySystem(q); return; } // the next tap may have the recording
  const turn = playing = {};
  const giveUp = () => {
    if (playing !== turn) return; // stopped, or already reading something else
    clips[q.id] = null;
    hush();
    readBySystem(q);
    if (noVoice) showNoVoice();
  };
  player.onerror = giveUp;
  player.onplaying = () => clearTimeout(waiting);
  player.src = clips[q.id] || clipFile(q.id);
  waiting = setTimeout(giveUp, 5000);
  player.play().catch(giveUp);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); }); // coming back stays quiet
// Voices can arrive late. Clear the "no voice" note once they do.
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => {
  if (noVoice && voice()) { noVoice = false; showNoVoice(); }
};

// ---------- Writing on the screen ----------
// The writing stays in memory only. It is never saved, sent or marked.
const INK = 5;
const PEN_NEAR = 2000; // a finger is taken for a palm until this long after the pen was last on the screen
const LOST = 5000; // a line that has not moved for this long has lost its end
let strokes = [], stroke = null, sheet = null, penAt = -Infinity;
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
  if (!strokes.length) sheet = { w, h };
  const scale = Math.min(w / sheet.w, h / sheet.h);
  c.style.width = sheet.w * scale + 'px'; c.style.height = sheet.h * scale + 'px';
  c.width = Math.round(sheet.w * scale * devicePixelRatio); c.height = Math.round(sheet.h * scale * devicePixelRatio);
  ctx.scale(c.width / sheet.w, c.height / sheet.h);
  ctx.lineWidth = INK; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = ctx.fillStyle = '#1d2f3f';
  for (const { pts } of strokes) { pts.forEach((_, i) => inkTo(pts, i)); inkEnd(pts); }
  for (const b of app.querySelectorAll('[data-pad]')) b.disabled = !strokes.length;
}
const padSize = new ResizeObserver(drawPad);
function setUpPad() {
  stroke = null;
  padSize.disconnect();
  const box = app.querySelector('.pad');
  if (!box) return;
  const fixed = 'fixed' in box.dataset;
  canvas.className = fixed ? 'fixed' : '';
  canvas.setAttribute('aria-label', fixed ? 'Your writing' : 'Write here');
  box.append(canvas);
  drawPad();
  padSize.observe(box);
}
function addPoint(e) {
  const box = canvas.getBoundingClientRect(), k = sheet.w / box.width;
  stroke.pts.push([(e.clientX - box.left) * k, (e.clientY - box.top) * k]);
  stroke.at = performance.now();
  inkTo(stroke.pts, stroke.pts.length - 1);
}
function endStroke() {
  if (!stroke) return;
  const { pts } = stroke;
  stroke = null; // first of all: while a stroke is open, nothing else works
  inkEnd(pts);
}
document.addEventListener('pointerdown', e => {
  const type = e.pointerType, pen = type === 'pen', now = performance.now();
  // The end of a line can get lost. The same pen or finger coming back, or a long silence, shows that it is over.
  if (stroke && (stroke.type === type && e.isPrimary || now - stroke.at > LOST)) endStroke();
  const palm = !pen && now - penAt < PEN_NEAR;
  if (pen) penAt = now;
  if (pen && stroke && stroke.type !== 'pen') { strokes.pop(); stroke = null; drawPad(); } // that was the palm
  if (stroke || e.button || !e.target.matches('.pad canvas:not(.fixed)') || palm) return;
  stroke = { id: e.pointerId, type, pts: [] };
  strokes.push(stroke);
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
  if (stroke.type !== 'pen') strokes.pop(); // iPad cancels a touch when it turns out to be a palm
  stroke = null;
  drawPad();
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
  return Object.keys(HEROES)[0];
}
let hero = firstHero();
const art = (name, more = '') => `<img src="art/${name}.webp" alt="" decoding="sync" draggable="false" ${more}>`;
// A new island after every finished practice. The end screen is still on the island of the practice that just finished.
const island = () => ISLANDS[(state.log.filter(e => e.done).length - (screen === 'end' ? 1 : 0)) % ISLANDS.length];
const scene = () => `style="background-image:url(art/bg-${island()}.webp)"`;

let stepShown = null; // where the hero stood on the last screen
function roadView() {
  const { items, pos, kind } = state.session, check = kind === 'check';
  const step = pos + (items[pos].ok === undefined ? 0 : 1), before = stepShown ?? step, moved = step !== before;
  stepShown = step;
  // The check-up has no fixed length. Its road only counts questions, so it cannot give away right or wrong.
  const at = n => check ? 1 - 0.94 ** n : n / items.length;
  const hop = moved && !check && items[step - 1].ok;
  const monster = (name, n) => art(name, `class="monster ${step >= n ? 'aside' : ''} ${moved && step >= n && before < n ? 'moving' : ''}" style="--at:${at(n + .5)}"`);
  return `<div class="road" aria-hidden="true" ${scene()}>${monster('monster-t1', 3)}${monster('monster-t3', 7)}${art('buddy-pebble', 'class="pebble"')}
    ${art('hero-' + hero, `class="hero ${moved ? 'walk' : ''} ${hop ? 'hop' : ''}" style="--at:${at(step)};--from:${at(before)}"`)}</div>`;
}

// ---------- Screens ----------
const grownups = '<button class="grownups" data-hold>Grown-ups: hold for 3 seconds</button>';
const current = () => state.session.items[state.session.pos];

function render() {
  renderedAt = Date.now();
  app.innerHTML = { start: startView, work: workView, end: endView, parent: parentView, lesson: lessonView }[screen]();
  setUpPad();
  scrollTo(0, 0);
}
const startView = () => `<div class="plain island" ${scene()}><div class="card">
  <h1>Hello!</h1>
  ${state.placement.done ? '' : '<p class="big">First, let us find out what you know. Some questions will be hard. That is OK.</p>'}
  <p>Pick a friend to come with you.</p>
  <div class="heroes" role="group" aria-label="Pick a friend">${Object.entries(HEROES).map(([id, name]) => `<button data-hero="${id}" aria-pressed="${id === hero}">${art('hero-' + id)}${name}</button>`).join('')}</div>
  <button class="go" data-do="start">${state.session || (!state.placement.done && state.placement.skill) ? 'Keep going' : 'Start'}</button>
  ${broken || saveFailed ? '<p class="warn">Please get a grown-up before you start. This iPad has a problem with saved work.</p>' : '<p>Get your pencil.</p>'}</div>
  ${grownups}</div>`;
const endView = () => `<div class="plain island end ${island()}" ${scene()}><div class="card">
  <h1>You made it! All done for today.</h1>
  <p>You can put your pencil away.</p></div>
  <div class="meet">${art('hero-' + hero, `class="${hero}"`)}${art('buddy-pebble')}</div>
  ${grownups}</div>`;

function workView() {
  const q = current();
  return { math: mathView, think: mathView, made: madeView, word: wordView, dict: dictView }[q.kind](q);
}
const work = (show, act, kind = '') => `<div class="work ${kind}">${roadView()}<section class="show">${show}</section><section class="do">${act}</section></div>`;
const checking = () => state.session.kind === 'check';
const dontKnow = () => checking() ? '<button data-do="unsure">I don’t know yet</button>' : '';

// Keeps each sum in an explanation on one line.
const keepSums = text => text.replace(/(?:\d+ [+−×÷] )+\d+(?: = \d+)?/g, '<span class="eq">$&</span>');

const keypad = () => `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-key="${n}">${n}</button>`).join('')}
      <button class="small" data-key="clear">Clear</button><button data-key="0">0</button><button class="small" data-key="back">Delete</button>
      <button class="go" data-do="check" ${typed ? '' : 'disabled'}>Check</button></div>`;

// Number questions: sums and thinking questions
function mathView(q) {
  const answered = q.ok !== undefined, slot = `<span class="slot">${answered ? q.answer : typed}</span>`;
  const box = pad(0, answered), help = answered ? '' : tools(q.kind === 'think' ? 'Work it out in the box.' : '');
  const show = help + (q.kind === 'math'
    ? `<p class="sum ${q.text.length > 12 ? 'long' : ''}">${q.text.replace('?', slot)}</p>`
    : `<p class="story">${q.text}</p><p class="sum small">${q.unit === '$' ? '$ ' : ''}${slot}${q.unit === '$' ? '' : ` <span class="unit">${q.unit}</span>`}</p>`) + box;
  if (answered) return work(show, `<div role="status">
      <p class="verdict ${q.ok ? '' : 'again'}">${q.ok ? 'Yes, that is right.' : `You wrote ${q.given}. The answer is ${q.answer}.`}</p>
      ${q.ok ? '' : q.steps ? `<ol class="steps">${q.steps.map(s => `<li>${keepSums(s)}</li>`).join('')}</ol>` : `<p class="hint">${keepSums(q.hint)}</p>`}</div>
      <button class="go" data-do="next">Next</button>`);
  return work(show, keypad() + dontKnow());
}

// Questions from MAKERS, with a drawing. What is typed is the number, or the place of the choice.
function madeView(q) {
  const done = q.ok !== undefined, pics = q.choices && q.choices[0].pic, given = done ? q.given : typed === '' ? null : Number(typed);
  const button = (c, i) => `<button data-pick="${i}" aria-pressed="${given === i}" ${done ? 'disabled' : ''} class="${done && i === q.answer ? 'right' : done && i === given ? 'wrong' : ''}">${c.pic ? `<b>${PICTURES.letter(i)}</b>${c.pic}` : c.text}</button>`;
  const slot = q.choices ? '' : `<p class="sum small">${q.unit === '$' ? '$ ' : ''}<span class="slot">${done ? q.answer : typed}</span>${q.unit && q.unit !== '$' ? ` <span class="unit">${q.unit}</span>` : ''}</p>`;
  const kind = `sheet made ${pics ? 'choose' : ''} ${done ? 'done' : ''}`, scratch = done ? '' : tools('Work it out here.') + pad(0);
  const drawing = done ? q.explain : q.picture;
  const show = `<p class="story">${q.text}</p>
    ${drawing ? `<div class="picture ${pics && !done && !q.strip ? 'side' : ''}">${drawing}</div>` : ''}
    ${pics ? `<div class="tiles ${q.strip ? 'strip' : ''}">${q.choices.map(button).join('')}</div>` : ''}${slot}${pics ? '' : scratch}`;
  if (done) return work(show, `<div role="status"><p class="verdict ${q.ok ? '' : 'again'}">${PICTURES.verdict(q, given)}</p>
      <ol class="steps">${q.steps.map(s => `<li>${keepSums(s)}</li>`).join('')}</ol></div><button class="go" data-do="next">Next</button>`, kind);
  if (!q.choices) return work(show, keypad(), kind);
  return work(show, `${pics ? `<p class="tap">Tap a picture.</p>${scratch}` : `<div class="options">${q.choices.map(button).join('')}</div>`}
      <button class="go" data-do="check" ${typed ? '' : 'disabled'}>Check</button>`, kind);
}

// Listening questions: words and whole sentences
function listenView(q, ask, hidden, rows) {
  return work(`${tools(ask)}
      ${noVoice ? `<p class="warn">This iPad cannot read aloud. Ask a grown-up to read it to you.</p>
        ${q.peek ? `<p class="sentence">${hidden}</p>` : '<button data-do="peek">Grown-up: see what to read</button>'}` : ''}${pad(rows)}`,
    `<button data-do="again">Hear it again</button><button class="go" data-do="show">Show the answer</button>${dontKnow()}`, 'listen');
}
function wordView(q) {
  if (!q.shown) return listenView(q, 'Listen. Write the word.', `${q.id}. ${WORDS[q.id]}`, 1);
  return work(`<p class="word">${q.id}</p><p class="sentence">${WORDS[q.id]}</p>${pad(1, true)}`,
    `<p class="big">Look at your word. Is it the same?</p>
      <button class="go" data-do="right">Right</button><button data-do="wrong">Not yet</button>`, 'listen');
}
function dictView(q) {
  if (!q.shown) return listenView(q, 'Listen. Write the whole sentence.', sentence(q), 3);
  const asks = ['Is every word right?', 'Are the capital letters right?', 'Is the punctuation right?'];
  return work(`<p class="whole">${sentence(q)}</p>${pad(3, true)}`, asks.map((ask, i) => `<div class="mark" role="group" aria-label="${ask}"><p>${ask}</p>
      ${[[true, 'Right'], [false, 'Not yet']].map(([v, label]) => `<button data-mark="${i}" data-value="${v}" aria-pressed="${q.marks[i] === v}">${label}</button>`).join('')}</div>`).join('')
    + `<button class="go" data-do="marked" ${q.marks.includes(null) ? 'disabled' : ''}>Next</button>`, 'listen');
}

const byId = (list, id) => list.find(x => x.id === id);
function placementText() {
  const p = state.placement;
  if (!p.done) return p.skill || p.missed ? '<p>摸底还没做完，下次从停下的地方接着做。</p>' : '<p>还没有摸底。第一次练习就是摸底。</p>';
  const names = list => list.map(x => `「${x}」`).join('、');
  const skill = p.notYet.length ? byId(SKILLS, p.notYet[0]).name : null, groups = p.groupsNotYet.map(g => WORD_GROUPS[g][0]);
  return `<p>${p.date} 完成。</p><ul>
    <li>算术：会 ${p.skill - p.notYet.length} 项。${skill ? `从「${skill}」开始练。还不会的是${names(p.notYet.map(id => byId(SKILLS, id).name))}。` : '摸底的题全都会。'}</li>
    <li>拼写：会 ${p.group - groups.length} 组。${groups.length ? `从「${groups[0]}」这一组开始练。还不会的是${names(groups)}。` : '摸底的词全都会。'}</li></ul>`;
}
// This week, next and stuck, from the same records as the map
const topicName = id => ON_MAP.has(id) ? `「${INDEX.byId[id].zh.replace(/。$/, '')}」` : `带图题「${makersOf(id)[0].name}」`;
function progressText() {
  if (!state.placement.done) return '<p>先让孩子做一次摸底。做完以后，这里会写会了什么、下一步学什么。</p>';
  const { mastered, next, stuck } = summary(state, today()), progress = progressOf(state);
  const list = (title, ids, line, none) => `<h3>${title}</h3>${ids.length ? `<ul>${ids.slice(0, 3).map(x => `<li>${line(x)}</li>`).join('')}</ul>${ids.length > 3 ? `<p>还有 ${ids.length - 3} 个，见星图。</p>` : ''}` : `<p>${none}</p>`}`;
  const why = x => `${x.because.length ? x.because.slice(0, 2).map((id, n) => `${n ? '' : '因为'}${topicName(id)}${isMastered(progress, id) ? '已经会了' : '应该会了'}`).join('，') : INDEX.before[x.id].some(l => l.strength === 'hard') ? '前面要先会的，网页还没有题，先不等' : '不用先学别的'}${x.leadsTo ? `，后面有 ${x.leadsTo} 个要用到它` : ''}。`;
  return list('这周新会的', mastered, topicName, '这周还没有新掌握的。隔几天复习还答对，才算会了。')
    + list('下一步', next, x => `${topicName(x.id)}<br><small>${why(x)}</small>`, '现在没有新的可以开，先把正在学的学会。')
    + list('卡住的', stuck, id => `${topicName(id)}<br><small>两周里有 3 天以上做错，大人可以一起看看。</small>`, '没有。');
}
function parentView() {
  const last = (key, line) => {
    const items = state.log.filter(e => e[key]).slice(-6).reverse();
    return items.length ? `<ul>${items.map(e => `<li>${e.date}：${line(e[key])}</li>`).join('')}</ul>` : '<p>还没有做过。</p>';
  };
  const rows = state.log.slice(-12).reverse().map(e =>
    `<tr><td>${e.date}</td><td>${e.kind === 'check' ? '摸底' : '练习'}</td><td>${Math.max(1, Math.round(e.seconds / 60))} 分钟</td><td>${e.done ? '做完' : '没做完'}</td></tr>`).join('');
  const status = r => !r ? '还没学' : r.stage === KNOWN ? '会了' : r.stage ? '在练' : '在练，上次做错';
  const madeStatus = k => {
    const own = k.topics.map(id => state.topics[id]).filter(Boolean), good = own.filter(r => r.stage >= MASTERED).length;
    return own.length ? [good && `会了 ${good} 项`, own.length > good && `在练 ${own.length - good} 项`].filter(Boolean).join('，') : '还没做过';
  };
  const allKnown = (ids, records) => ids.every(id => records[id] && records[id].stage === KNOWN);
  const top = '<p class="top">已经到顶，需要加新内容。</p>';
  const wrongWords = WORD_IDS.filter(w => state.words[w] && state.words[w].stage === 0);
  const count = f => WORD_IDS.filter(w => f(state.words[w])).length;
  const saved = savedCopies();
  return `<div class="parent" lang="zh-CN">
    <header><h1>家长页</h1><button data-do="home">返回</button></header>
    ${broken ? '<p class="warn">这台设备上的旧记录读不出来，原文已另存，没有删除。如果有备份，请在下面粘贴恢复。</p>' : ''}
    ${saveFailed ? '<p class="warn">浏览器不让保存记录。请检查是否开了无痕浏览，或存储空间是否已满。</p>' : ''}
    <h2>学到哪了</h2>${progressText()}
    <button data-do="map">打开星图</button>
    ${lessonParent()}
    <h2>摸底结果</h2>${placementText()}
    <h2>最近的练习</h2>
    ${rows ? `<table><thead><tr><th>日期</th><th>内容</th><th>用时</th><th>结果</th></tr></thead><tbody>${rows}</tbody></table>` : '<p>还没有练习记录。</p>'}
    <h2>算术</h2>${allKnown(SKILL_IDS, state.math) ? top : ''}
    <ul class="skills">${SKILLS.map(s => `<li><span>${s.name}</span><span>${status(state.math[s.id])}</span></li>`).join('')}</ul>
    <h2>思考题</h2>
    ${state.think.help.map(id => `<p class="warn">「${byId(THINK, id).name}」这一类需要大人一起看。</p>`).join('')}
    ${last('think', t => `${byId(THINK, t.id).name}，${t.ok ? '做对' : '做错'}`)}
    <h2>带图题</h2>
    <ul class="skills">${MAKERS.map(k => `<li><span>${k.name}</span><span>${madeStatus(k)}</span></li>`).join('')}</ul>
    <h2>拼写</h2>${allKnown(WORD_IDS, state.words) ? top : ''}
    <p>会了 ${count(r => r && r.stage === KNOWN)} 个，在练 ${count(r => r && r.stage < KNOWN)} 个，还没学 ${count(r => !r)} 个。${wrongWords.length ? `上次写错：${wrongWords.join('、')}。` : ''}</p>
    <h2>听写整句</h2>${SENTENCE_IDS.every(id => state.dict.records[id]?.ok) ? top : `<p>现在在第 ${state.dict.level} 级，共 3 级。</p>`}
    ${last('dict', d => d.marks.every(Boolean) ? '全对' : ['单词', '大写', '标点'].filter((_, i) => !d.marks[i]).join('、') + '有错')}
    <h2>备份</h2>
    <p>记录只存在这台设备的浏览器里。建议每周复制一次，存到备忘录。</p>
    <button data-do="copy">复制备份</button>
    <label>备份内容<textarea id="backup" readonly>${exportBackup(state)}</textarea></label>
    <p role="status" id="copied"></p>
    <h2>恢复</h2>
    <label>把备份内容粘贴到这里<textarea id="paste" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea></label>
    ${saved.map(k => `<button data-saved="${k}">放入 ${k.slice(SAVED.length)} 另存的记录</button>`).join('')}
    <button data-do="restore">粘贴恢复</button>
    <p role="status" id="restored"></p>
    <h2>重新摸底</h2>
    <p>从头找一次起点。现在的记录会先自动另存，之后可以在上面「恢复」里放回来。</p>
    <button data-do="restart">重新摸底</button>
    <p role="status" id="restarted"></p></div>`;
}

// ---------- Actions ----------
function enterQuestion() {
  typed = '';
  strokes = [];
  if (!state.session) { screen = 'end'; return; }
  screen = 'work';
  const q = current();
  if (q.kind === 'word' || q.kind === 'dict') { if (!q.shown) readAloud(q); }
}
function answer(ok) { record(state, ok, today()); }
function advance() { hush(); next(state, today()); enterQuestion(); fetchClips(); }

// The check-up gives no feedback and goes straight on.
function finish(ok) { answer(ok); if (checking()) advance(); }

const actions = {
  start() {
    stepShown = null;
    if (state.session && state.session.date !== today()) state.session = null;
    if (!state.session) startSession(state, today());
    enterQuestion();
    fetchClips();
  },
  check() { if (!typed) return; current().given = Number(typed); finish(Number(typed) === current().answer); },
  unsure() { finish(false); },
  next: advance,
  again() { readAloud(current()); },
  peek() { current().peek = true; },
  show() { hush(); current().shown = true; },
  right() { answer(true); advance(); },
  wrong() { answer(false); advance(); },
  marked() { answer(current().marks.every(Boolean)); advance(); },
  home() { hush(); grownup(false); screen = 'start'; },
  map() { grownup(true); location.href = 'map.html'; },
};
// The map only opens from here, and only from there does #parent come back without holding the button.
function grownup(yes) { try { if (yes) sessionStorage.setItem(KEY + '-grownup', '1'); else sessionStorage.removeItem(KEY + '-grownup'); } catch {} }

async function copyBackup() {
  const box = document.getElementById('backup');
  let ok = false;
  try { await navigator.clipboard.writeText(box.value); ok = true; }
  catch { box.focus(); box.select(); ok = document.execCommand('copy'); } // plain http has no clipboard API
  document.getElementById('copied').textContent = ok ? '已复制。' : '没能自动复制。请长按上面的内容，全选后拷贝。';
}
function restore() {
  const say = text => { document.getElementById('restored').textContent = text; };
  let incoming;
  try { incoming = importBackup(document.getElementById('paste').value.trim()); }
  catch { say('备份内容不完整或不正确。现有记录没有改动。'); return; }
  const last = incoming.log.length ? `，最近一次是 ${incoming.log[incoming.log.length - 1].date}` : '';
  if (!confirm(`备份里有 ${incoming.log.length} 次练习${last}。\n这台设备现有 ${state.log.length} 次练习，会被备份替换。继续吗？`)) { say('已取消。现有记录没有改动。'); return; }
  const old = state;
  state = incoming;
  save();
  if (saveFailed) { state = old; say('没能保存。现有记录没有改动。'); return; }
  broken = false;
  render();
  say('已恢复。');
}

function restart() {
  const say = text => { document.getElementById('restarted').textContent = text; };
  if (!confirm('重新摸底会从头找起点，算术、思考题和拼写的进度都重新开始。\n现在的记录会先另存。确定吗？')) { say('已取消。现有记录没有改动。'); return; }
  if (!setAside(exportBackup(state))) { say('没能另存，所以没有重新摸底。现有记录没有改动。'); return; }
  state = restartPlacement(state);
  save();
  render();
  document.getElementById('restarted').textContent = '好了。下次练习就是摸底。';
}

app.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || stroke) return; // a palm must not press a button while the pen is writing
  const { key, pick: choice, mark, value, saved, pad: tool, hero: id, do: action } = b.dataset;
  if (tool) {
    if (tool === 'undo') strokes.pop(); else strokes = [];
    drawPad();
  } else if (id) {
    hero = id;
    try { localStorage.setItem(HERO_KEY, id); } catch {}
    for (const x of app.querySelectorAll('[data-hero]')) x.setAttribute('aria-pressed', x === b);
  } else if (key) {
    typed = key === 'clear' ? '' : key === 'back' ? typed.slice(0, -1) : (typed + key).slice(0, 3);
    app.querySelector('.now .slot, .sum .slot').textContent = typed; // in the lesson, the row being worked on
    app.querySelector('[data-do=check]').disabled = !typed;
  } else if (choice) {
    typed = choice;
    for (const x of app.querySelectorAll('[data-pick]')) x.setAttribute('aria-pressed', x === b);
    app.querySelector('[data-do=check]').disabled = false;
  } else if (mark) {
    const { marks } = current();
    marks[mark] = value === 'true';
    for (const x of app.querySelectorAll(`[data-mark="${mark}"]`)) x.setAttribute('aria-pressed', x === b);
    app.querySelector('[data-do=marked]').disabled = marks.includes(null);
    save();
  } else if (saved) {
    document.getElementById('paste').value = localStorage.getItem(saved);
    document.getElementById('restored').textContent = '已放入。点「粘贴恢复」才会生效。';
  } else if (action === 'copy') copyBackup();
  else if (action === 'restart') restart();
  else if (action === 'restore') restore();
  else if (action && Date.now() - renderedAt > 350) { // a double tap must not press the next screen's button
    const inLesson = screen === 'lesson' || action === 'lesson'; // the lesson never saves anything
    (inLesson ? lessonActions : actions)[action]();
    if (action !== 'home' && !inLesson) save();
    render();
  }
});

// Hold for 3 seconds to open the parent page.
let hold;
const release = () => { clearTimeout(hold); app.querySelector('.holding')?.classList.remove('holding'); };
app.addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-hold]');
  if (!b) return;
  b.classList.add('holding');
  hold = setTimeout(() => { hush(); screen = 'parent'; render(); }, 3000);
});
for (const type of ['pointerup', 'pointercancel', 'pointerout']) app.addEventListener(type, release);
app.addEventListener('contextmenu', e => { if (e.target.closest('[data-hold]')) e.preventDefault(); });

// Practice time only counts while a question is on screen.
let lastTick = Date.now();
setInterval(() => {
  const now = Date.now(), step = Math.min((now - lastTick) / 1000, 2);
  lastTick = now;
  if (screen !== 'work' || document.hidden) return;
  state.log[state.log.length - 1].seconds += step;
  save();
}, 1000);

// Two tabs open: the one that did not write goes back to the start with the newest records.
addEventListener('storage', e => { if (e.key === KEY) { hush(); load(); screen = 'start'; render(); } });

load();
try { if (location.hash === '#parent' && sessionStorage.getItem(KEY + '-grownup')) screen = 'parent'; } catch {}
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
render();
