// The Writing door. One text takes four short sittings: look at a model, plan, write, check. The words are in writing-data.js.
// The rules come first and need no page, so Node can test them. Then the store for the handwriting, the screens, and the part of the parent page.
// Putting the parts in order and picking what fits are marked. What the child writes never is.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./writing-data.js'), { repeatable: require('./core.js').repeatable, recordPlanning: require('./core.js').recordPlanning, writingEntry: require('./core.js').writingEntry });

// ---------- Rules ----------
const WRITE_STEPS = ['Look', 'Plan', 'Write', 'Check'], MOST_PAGES = 8;
const unitOf = p => WRITING_UNITS.find(u => u.id === p.unit);
// step: 1 to 4. at: how far in this step. seen: sentences of the model that were tapped. placed, slips: parts in order so far, wrong tries for the next one.
// topic and side, or who and where: places in the lists of the unit. picks, crossed: reasons (or the problem) that are picked, or were wrong. missed: a slip in this step.
// pages: how many. ink: names of the pages that were saved in IndexedDB. date: the day it was finished
const newPiece = (unit, now, rng = Math.random) => ({ id: `${unit}-${now.toString(36)}`, unit, seed: Math.floor(rng() * 1e9), step: 1, at: 0, seen: [], placed: 0, slips: 0, missed: false,
  topic: null, side: null, who: null, where: null, picks: [], crossed: [], pages: 1, ink: [], date: null });
// The text that is not finished yet
const openPiece = pieces => { const p = pieces.at(-1); return p && !p.date && unitOf(p) ? p : null; };
// The first unit that is not done. After all of them, the one that was done longest ago.
function nextUnit(pieces) {
  const last = u => pieces.findLastIndex(p => p.date && p.unit === u.id);
  return [...WRITING_UNITS].sort((a, b) => last(a) - last(b))[0].id;
}
function mixed(n, seed) {
  const rng = repeatable(seed), list = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
// The parts of the model, never in the right order already
function cardsOf(p) {
  const n = unitOf(p).model.length;
  for (let s = p.seed; ; s++) { const cards = mixed(n, s); if (cards.some((c, i) => c !== i)) return cards; }
}
const story = p => unitOf(p).kind === 'story', topicOfPiece = p => unitOf(p).topics[p.topic ?? 0];
// The two questions before the reasons or the problem
const asksOf = p => {
  const t = topicOfPiece(p);
  return story(p) ? [{ key: 'who', ask: 'Who is in your story?', of: t.who }, { key: 'where', ask: 'Where are they?', of: t.where }]
    : [{ key: 'topic', ask: 'What will you write about?', of: unitOf(p).topics.map(t => t.ask) }, { key: 'side', ask: t.ask, of: t.sides.map(s => s.say) }];
};
// why: empty when it fits, else what is wrong with it
const choicesOf = p => {
  const t = topicOfPiece(p), all = (list, why) => list.map(text => ({ text, why }));
  return story(p) ? [...all(t.problems, ''), ...all(t.flat, 'Nothing goes wrong here.')]
    : [...t.sides.flatMap((s, i) => all(s.reasons, i === p.side ? '' : 'This helps the other side.')), ...all(t.off, 'True, but it does not help.')];
};
const picksNeeded = p => story(p) ? 1 : 2;
function placeCard(p, part, state, today) {
  if (part < p.placed) return;
  if (part !== p.placed) { p.slips = Math.min(p.slips + 1, 2); p.missed = true; return; }
  p.placed++; p.slips = 0;
  if (p.placed === unitOf(p).model.length) recordPlanning(state, !p.missed, today);
}
function togglePick(p, i) {
  if (p.crossed.includes(i)) return;
  p.picks = p.picks.includes(i) ? p.picks.filter(x => x !== i) : [...p.picks, i].slice(-picksNeeded(p));
}
function checkPicks(p, state, today) {
  if (p.picks.length < picksNeeded(p)) return;
  const all = choicesOf(p), wrong = p.picks.filter(i => all[i].why);
  if (wrong.length) { p.crossed.push(...wrong); p.picks = p.picks.filter(i => !wrong.includes(i)); p.missed = true; return; }
  p.at = 3;
  recordPlanning(state, !p.missed, today);
}
function finishStep(p, state, today) {
  writingEntry(state, today).done = true;
  if (p.step === 4) p.date = today; else Object.assign(p, { step: p.step + 1, at: 0, slips: 0, missed: false });
}
const PLAN_BOXES = {
  opinion: [['My idea', 'I think …'], ['Reason 1', 'First, …'], ['Reason 2', 'Also, …'], ['The end', 'So please …']],
  story: [['Who and where', 'One day, …'], ['The problem', 'But then …'], ['What they try', 'First, …'], ['The end', 'At last, …']],
};
// What the child has picked, next to each box of the plan
function planHelp(p) {
  const t = topicOfPiece(p), [one, two] = p.picks.map(i => choicesOf(p)[i].text), who = t.who?.[p.who];
  return story(p) ? [`${who[0].toUpperCase()}${who.slice(1)}, ${t.where[p.where]}.`, one, 'What do they do about it?', 'How does it end?'] : [t.sides[p.side].idea, one, two, 'What do you ask people to do?'];
}
const CHECKS = p => [
  ['Does every sentence begin with a capital letter?', 'Point to the first letter of each one.'],
  ['Does every sentence end with a mark?', 'Look for . or ? or !'],
  story(p) ? ['Can you find the problem? Can you find the ending?', 'If one is missing, write it now.'] : ['Can you find two reasons?', 'If one is missing, write it now.'],
  ['Read it to yourself in a quiet voice. Can you make one sentence clearer?', 'Rub out some words and write better ones.'],
];

if (typeof module !== 'undefined') module.exports = { WRITE_STEPS, newPiece, openPiece, nextUnit, cardsOf, asksOf, choicesOf, picksNeeded, placeCard, togglePick, checkPicks, finishStep, planHelp, CHECKS, PLAN_BOXES, unitOf };

// ---------- The handwriting on this iPad ----------
// IndexedDB, because localStorage is too small for it. One record for every page: 'piece/page-0' or 'piece/plan-0'. Nothing is ever deleted or sent.
let inkBase = null, saving = false, inkFailed = false;
const unsaved = new Map(); // pages that are newer here than in the store. A page stays in this list until it is really stored
const openInk = () => inkBase ??= new Promise((yes, no) => {
  setTimeout(() => no(new Error('no answer')), 6000);
  const r = indexedDB.open(KEY + '-writing', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('pages');
  r.onsuccess = () => { r.result.onclose = () => { inkBase = null; }; yes(r.result); };
  r.onerror = () => no(r.error);
});
// Safari can lose the connection in the background. So everything gets a second try with a new one.
async function inkStore(mode, ask, again = true) {
  try {
    const base = await openInk();
    return await new Promise((yes, no) => {
      const t = base.transaction('pages', mode), r = ask(t.objectStore('pages'));
      t.oncomplete = () => yes(r.result);
      t.onabort = t.onerror = () => no(t.error ?? r.error);
    });
  } catch (e) {
    inkBase = null;
    if (again) return inkStore(mode, ask, false);
    throw e;
  }
}
const packed = s => s.flat ??= Float32Array.from(s.pts.flat());
const unpacked = ({ p, fix }) => ({ pts: Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]]), flat: p, fix });
async function saveInk() {
  if (saving) return; // the one that is running takes the newest page along
  saving = true;
  while (unsaved.size) {
    const [key, page] = unsaved.entries().next().value, { piece: { id, unit, topic }, name } = page;
    try {
      await inkStore('readwrite', store => store.put({ piece: id, name, unit, topic, lines: page.strokes.map(s => ({ p: packed(s), fix: !!s.fix })) }, key));
    } catch { inkFailed = true; showInkWarning(); break; }
    if (unsaved.get(key) === page) unsaved.delete(key);
    if (inkFailed) { inkFailed = false; showInkWarning(); }
    const p = state.writing.find(p => p.id === id);
    if (p && !p.ink.includes(name)) { p.ink.push(name); save(); navigator.storage?.persist?.().catch(() => {}); } // asks Safari not to clear it away
  }
  saving = false;
}
// All pages of one text, { name: strokes }, with the newest ones even when they could not be stored
async function readInk(id) {
  const rows = await inkStore('readonly', store => store.getAll(IDBKeyRange.bound(id + '/', id + '/~')));
  return Object.fromEntries([...rows.map(r => [r.name, r.lines.map(unpacked)]), ...[...unsaved.values()].filter(u => u.piece.id === id).map(u => [u.name, u.strokes])]);
}

// ---------- What is on the screen ----------
let piece = null, kept = null, pageAt = '', rubbing = false, tipAt = null; // kept: { state, pages: { name: strokes }, lost: [names] }
const needsInk = p => p.step > 2 || p.step === 2 && p.at === 3;
const hasInk = name => kept?.pages[name]?.length > 0;
const PLANS = [0, 1, 2, 3].map(i => `plan-${i}`);
const inkReady = () => piece.step === 2 ? PLANS.every(hasInk) : Object.keys(kept.pages).some(n => n.startsWith('page') && hasInk(n));

function openWriting() {
  piece = openPiece(state.writing);
  if (!piece) state.writing.push(piece = newPiece(nextUnit(state.writing), Date.now()));
  screen = 'writing'; tipAt = null; cheer = null;
  saveInk();
  if (needsInk(piece)) loadInk();
}
function loadInk() {
  const p = piece, mine = kept = { state: 'loading', pages: {}, lost: [] };
  readInk(p.id).then(pages => {
    Object.assign(mine, { state: 'ready', pages, lost: p.ink.filter(n => !pages[n]) });
    p.pages = Math.max(p.pages, ...Object.keys(pages).filter(n => n.startsWith('page')).map(n => Number(n.slice(5)) + 1));
  }, () => { mine.state = 'failed'; }).then(() => {
    if (kept !== mine || screen !== 'writing') return;
    if (mine.state === 'ready') showPage(p.step === 2 ? PLANS.find(n => !hasInk(n)) ?? PLANS[0] : `page-${p.step === 3 ? p.pages - 1 : 0}`);
    render();
  });
}
function showPage(name) { pageAt = name; strokes = kept.pages[name] ?? []; past = []; rubbing = false; }
// Called by the writing area in app.js after every line, Undo or rubbing out
function inkChanged() {
  kept.pages[pageAt] = strokes;
  unsaved.set(`${piece.id}/${pageAt}`, { piece, name: pageAt, strokes });
  saveInk();
  const ready = app.querySelector('[data-ready]');
  if (ready) ready.disabled = !inkReady();
}
const strokeKind = () => screen !== 'writing' ? {} : rubbing ? { rub: true } : piece.step === 4 ? { fix: true } : {};
// The rubber takes away every line it touches. from, to: where it was and where it is now
const RUBBER = 12;
function rub(from, to) {
  const far = (p, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - ax - k * dx, p[1] - ay - k * dy); };
  const left = strokes.filter(({ pts }) => !pts.some((p, i) => far(p, from, to) < RUBBER || i && far(to, pts[i - 1], p) < RUBBER));
  if (left.length < strokes.length) { strokes = left; drawPad(); }
}
// Writing in another box of the plan needs no extra tap: the writing area moves there with the first touch.
function toBox(target) {
  const box = target.closest('[data-box]'), old = app.querySelector('.box.pad');
  if (!box || !old || box === old) return false;
  old.querySelector('svg').outerHTML = inkSvg(strokes, BOX);
  old.classList.remove('pad'); box.classList.add('pad');
  showPage(box.dataset.box);
  setUpPad();
  app.querySelector('[data-pad=rub]').setAttribute('aria-pressed', false);
  return true;
}

// ---------- Pictures of the handwriting ----------
const PAGE = [720, 540, 6], BOX = [480, 180, 2], FIX = '#1b7a4b'; // width, height and lines of the paper. FIX: the pen of step 4
const LINES_ON = [.1, .4, .7]; // as in style.css: top line, middle line, the line to write on
function linePath(all) {
  const pts = all.filter((p, i) => !i || i === all.length - 1 || i % 2 === 0 || all.length < 12), r = p => p.map(n => Math.round(n * 10) / 10).join(' ');
  return pts.length < 2 ? `M${r(pts[0])}h.01` : `M${r(pts[0])}${pts.slice(1).map((p, i) => `Q${r(pts[i])} ${r(mid(pts[i], p))}`).join('')}L${r(pts.at(-1))}`;
}
const inkPaths = strokes => [['#1d2f3f', strokes.filter(s => !s.fix)], [FIX, strokes.filter(s => s.fix)]].filter(([, s]) => s.length).map(([colour, s]) => [colour, s.map(s => linePath(s.pts)).join('')]);
const inkSvg = (strokes = [], [w, h, rows]) => `<svg class="ink" viewBox="0 0 ${w} ${h}" style="--rows:${rows}" role="img" aria-label="handwriting">${inkPaths(strokes).map(([colour, d]) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${INK}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;

// ---------- Screens ----------
const INK_WARNING = 'Your writing is not being saved. Please get a grown-up. Do not close this page.';
function showInkWarning() { const w = document.getElementById('ink-warning'); if (w) { w.hidden = !inkFailed; drawPad(); } }
const writer = (kind, body, right = '') => `<div class="writer ${kind}"><header class="bar"><button data-do="home">Home</button><p><b>Step ${piece.step} of 4</b> ${WRITE_STEPS[piece.step - 1]}</p>${right}</header>
  <div class="notes"><p class="warn" role="alert" id="ink-warning" ${inkFailed ? '' : 'hidden'}>${INK_WARNING}</p>${needsInk(piece) && kept?.lost.length ? '<p class="warn">Some of your writing is not on this iPad any more. Please tell a grown-up.</p>' : ''}</div>${body}</div>`;
function writingView() {
  const p = piece, u = unitOf(p);
  if (needsInk(p) && kept.state !== 'ready') return writer('wait', kept.state === 'loading' ? '<div class="middle"><p class="big">One moment …</p></div>'
    : '<div class="middle"><p class="big">This iPad cannot open your writing. Please get a grown-up.</p><button class="go" data-do="retry">Try again</button></div>');
  return [() => p.at ? orderView(p, u) : lookView(p, u), () => p.at < 2 ? chooseView(p) : p.at === 2 ? pickView(p) : planView(p), () => paperView(p, writePanel(p, u)), () => paperView(p, checkPanel(p))][p.step - 1]();
}
const linesOf = u => u.model.flatMap(part => part.lines.map(([text, tip]) => ({ text, tip, job: part.job })));
function lookView(p, u) {
  const all = linesOf(u), now = all[tipAt], left = all.length - p.seen.length;
  let n = 0;
  const parts = u.model.map(part => (part.para && n ? '</p><p>' : '') + part.lines.map(([text]) => { const i = n++; return `<span role="button" tabindex="0" class="bit ${p.seen.includes(i) ? part.job : ''}" aria-pressed="${i === tipAt}" data-do="tip" data-n="${i}">${text}</span>`; }).join(' ')).join(' ');
  return writer('look', `<section class="model level-${u.level}"><h1>${u.title}</h1><p>${parts}</p></section>
    <section class="side">${now ? `<div role="status"><p class="job ${now.job}">This is ${JOBS[now.job]}.</p><p class="tip">${now.tip}</p></div>` : '<p class="big">Read it first. Then tap a sentence to see what it does.</p>'}
      ${left ? now ? `<p class="left">${left} more to tap.</p>` : '' : '<button class="go" data-do="toOrder">Next</button>'}</section>`);
}
function orderView(p, u) {
  const done = p.placed === u.model.length, next = u.model[p.placed];
  const says = done ? 'Yes! That is the right order.' : !p.slips ? p.placed ? 'Good. What comes next?' : 'The parts are mixed up. Tap the part that comes first.' : p.slips === 1 ? `Not that one yet. Look for ${JOBS[next.job]}.` : 'It is the yellow one. Read it, then tap it.';
  return writer('order', `<p class="says ${p.slips ? 'again' : ''}" role="status">${says}</p>
    <div class="cards">${(done ? u.model.map((_, i) => i) : cardsOf(p)).map(i => { const set = i < p.placed, part = u.model[i];
    return `<button data-do="card" data-n="${i}" ${set ? 'disabled' : ''} class="${set ? part.job : p.slips > 1 && i === p.placed ? 'show-me' : ''}">${set ? `<i>${i + 1}</i>` : ''}${part.lines.map(l => l[0]).join(' ')}</button>`; }).join('')}</div>
    <footer>${done ? '<button class="go" data-do="step">Step 1 is done</button>' : ''}</footer>`);
}
const goBack = '<button data-do="back">Go back</button>';
function chooseView(p) {
  const { ask, of } = asksOf(p)[p.at];
  return writer('choose', `<p class="says">${ask}</p><div class="cards one">${of.map((text, i) => `<button data-do="choose" data-n="${i}">${text}</button>`).join('')}</div><footer>${p.at ? goBack : ''}</footer>`);
}
function pickView(p) {
  const all = choicesOf(p), need = picksNeeded(p), idea = story(p) ? 'A good story has a problem. Pick one.' : `${topicOfPiece(p).sides[p.side].idea} Pick 2 reasons that help.`;
  return writer('pick', `<p class="says ${p.missed ? 'again' : ''}" role="status">${p.missed ? 'Not yet. Look at the notes and pick again.' : idea}</p>${p.missed ? `<p class="idea">${idea}</p>` : ''}
    <div class="cards">${mixed(all.length, p.seed).map(i => { const out = p.crossed.includes(i); return `<button data-do="pick" data-n="${i}" aria-pressed="${p.picks.includes(i)}" ${out ? 'disabled' : ''}>${all[i].text}${out ? `<small>${all[i].why}</small>` : ''}</button>`; }).join('')}</div>
    <footer>${goBack}<button class="go" data-do="checkPicks" ${p.picks.length < need ? 'disabled' : ''}>Check</button></footer>`);
}
const inkTools = text => `<div class="tools">${text}<button data-pad="rub" aria-pressed="${rubbing}">Rubber</button><button data-pad="undo">Undo</button></div>`;
const readyButton = text => `<button class="go" data-do="step" data-ready ${inkReady() ? '' : 'disabled'}>${text}</button>`;
function planView(p) {
  const help = planHelp(p);
  return writer('plan', `${inkTools('<p>Write a few words in each box.</p>')}
    <div class="boxes">${PLAN_BOXES[unitOf(p).kind].map(([name], i) => `<section><p><b>${name}</b> ${help[i]}</p><div class="box ruled ${PLANS[i] === pageAt ? 'pad' : ''}" data-box="${PLANS[i]}" data-sheet="${BOX}" style="--rows:${BOX[2]}">${inkSvg(kept.pages[PLANS[i]], BOX)}</div></section>`).join('')}</div>`, readyButton('My plan is ready'));
}
const writePanel = (p, u) => `<p class="ask">${u.ask}</p><div class="small-plan">${PLAN_BOXES[u.kind].map(([name, begin], i) => `<section><p><b>${name}</b> ${begin}</p>${inkSvg(kept.pages[PLANS[i]], BOX)}</section>`).join('')}</div>`;
function checkPanel(p) {
  const all = CHECKS(p), now = all[p.at];
  return `<p class="ask">${now ? `Check ${p.at + 1} of ${all.length}` : 'You checked it all.'}</p><div role="status"><p class="big">${now ? now[0] : 'Now show it to a grown-up.'}</p>${now ? `<p class="how">${now[1]}</p>` : ''}</div>
    ${now ? '<button class="go" data-do="checked">I checked this</button>' : '<button class="go" data-do="step">I am finished</button>'}`;
}
function paperView(p, panel) {
  const n = Number(pageAt.slice(5)), tabs = Array.from({ length: p.pages }, (_, i) => `<button data-do="page" data-n="${i}" aria-pressed="${i === n}" aria-label="Page ${i + 1}">${i + 1}</button>`).join('');
  return writer(`paper-and-plan step-${p.step}`, `<aside>${panel}</aside><section class="sheet-side">${inkTools(`<div class="pages"><span>Page</span>${tabs}${p.pages < MOST_PAGES ? '<button data-do="addPage" aria-label="Add a page">+</button>' : ''}</div>`)}
    <div class="pad ruled" data-sheet="${PAGE}" style="--rows:${PAGE[2]}"></div></section>`, p.step === 3 ? readyButton('I have finished writing') : '');
}

const writingActions = {
  retry: loadInk,
  tip({ n }) { tipAt = Number(n); if (!piece.seen.includes(tipAt)) piece.seen.push(tipAt); },
  toOrder() { piece.at = 1; },
  card({ n }) { placeCard(piece, Number(n), state, today()); },
  choose({ n }) { piece[asksOf(piece)[piece.at].key] = Number(n); Object.assign(piece, { at: piece.at + 1, picks: [], crossed: [] }); },
  back() { piece.at--; },
  pick({ n }) { togglePick(piece, Number(n)); },
  checkPicks() { checkPicks(piece, state, today()); if (needsInk(piece)) loadInk(); },
  page({ n }) { showPage(`page-${n}`); },
  addPage() { showPage(`page-${piece.pages++}`); },
  checked() { piece.at++; },
  step() { cheer = piece.step === 4 ? 'written' : `step ${piece.step}`; finishStep(piece, state, today()); screen = 'start'; },
};
// The Writing door on the home page
const writingDoor = () => { const p = openPiece(state.writing); return !p && doneToday('write') ? '<i role="img" aria-label="done today">✓</i>' : `<small>Step ${p?.step ?? 1} of 4</small>`; };

// ---------- The parent page (in Chinese) ----------
const pieceTitle = ({ unit, topic }) => { const u = WRITING_UNITS.find(u => u.id === unit); return u ? u.kind === 'story' ? `故事（范文：<span lang="en">${u.title}</span>）` : `劝说文${topic === null ? '' : `：<span lang="en">${u.topics[topic]?.ask ?? ''}</span>`}` : '写作'; };
const pieceRow = (p, note) => `<details class="piece" data-piece="${p.id}"><summary><b>${pieceTitle(p)}</b><span>${note}</span></summary><div>正在打开……</div></details>`;
const writingParent = () => `
  <p>一篇分四次做：看范文、写提纲、写正文、自己检查。网页不打分，也不说写得对不对。绿色的字是检查时改的。</p>
  <h3>一起看的时候</h3>
  <p><b>先说一处写得好的，再一起改一处。不用每个错都圈出来。</b>可以这样开头：</p>
  <ul lang="en"><li>I like the part where …</li><li>Your best sentence is this one, because …</li><li>Can we make this sentence clearer? What could we add?</li></ul>
  <h3>写过的</h3>
  ${state.writing.length ? '' : '<p>还没有写过。</p>'}
  ${[...state.writing].reverse().map(p => pieceRow(p, p.date ? `${p.date} 写完` : p === openPiece(state.writing) ? `做到第 ${p.step} 步，共 4 步` : '没写完')).join('')}
  <div id="other-writing"></div>
  <p>字只存在这台设备的浏览器里，不上传，「备份」里也没有。清除 Safari 的网站数据，或很久没有打开这个网页，字可能会没了。想留下来的，请存成图片。</p>`;
// Handwriting that no record points to, after an old backup was put back
async function otherWriting() {
  const box = document.getElementById('other-writing'), rows = {};
  let keys;
  try { keys = await inkStore('readonly', store => store.getAllKeys()); } catch { box.innerHTML = '<p class="warn">这台设备上的字现在读不出来。没有删除，请关掉网页再打开试试。</p>'; return; }
  for (const id of new Set(keys.map(k => k.split('/')[0]))) if (!state.writing.some(p => p.id === id)) rows[id] = pieceRow({ id, unit: id.split('-')[0], topic: null }, '记录里没有这篇，字还在');
  box.innerHTML = Object.values(rows).join('');
}
const shownPieces = {}; // id: pages, for the button that makes a picture
async function openPieceRow(row) {
  const id = row.dataset.piece, p = state.writing.find(p => p.id === id), box = row.querySelector('div'), kind = WRITING_UNITS.find(u => u.id === id.split('-')[0])?.kind ?? 'story';
  let pages;
  try { pages = await readInk(id); } catch { box.innerHTML = '<p class="warn">这篇的字现在读不出来。没有删除，请关掉网页再打开试试。</p>'; return; }
  shownPieces[id] = pages;
  const lost = (p?.ink ?? []).filter(n => !pages[n]), sheets = Object.keys(pages).filter(n => n.startsWith('page') && pages[n].length).sort(), plans = PLANS.some(n => pages[n]?.length);
  box.innerHTML = `${lost.length ? `<p class="warn">有 ${lost.length} 页在这台设备上找不到了。可能清除过网站数据，或记录是从另一台设备恢复来的。</p>` : ''}
    ${plans ? `<h3>提纲</h3><div class="small-plan">${PLAN_BOXES[kind].map(([name], i) => `<section><p lang="en"><b>${name}</b></p>${inkSvg(pages[PLANS[i]], BOX)}</section>`).join('')}</div>` : ''}
    ${sheets.length ? `<h3>正文</h3><div class="sheets">${sheets.map(n => inkSvg(pages[n], PAGE)).join('')}</div>` : ''}
    ${plans || sheets.length ? `<button data-picture="${id}">存成图片</button><p role="status"></p>` : lost.length ? '' : '<p>还没有写字。</p>'}`;
}
// Plan and pages in one tall picture
function pictureOf(id, pages) {
  const kind = WRITING_UNITS.find(u => u.id === id.split('-')[0])?.kind ?? 'story', p = state.writing.find(p => p.id === id), sheets = Object.keys(pages).filter(n => n.startsWith('page') && pages[n].length).sort();
  const w = 720, half = 350, box = half * BOX[1] / BOX[0], top = 56, h = top + 2 * (box + 36) + 12 + sheets.length * (PAGE[1] + 16), c = document.createElement('canvas'), k = Math.min(2, Math.sqrt(16e6 / (w * h))), x = c.getContext('2d'); // an iPad makes no picture above 16.7 million points
  c.width = Math.floor(w * k); c.height = Math.floor(h * k); x.scale(k, k);
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#1d2f3f'; x.font = '600 22px system-ui, sans-serif';
  x.fillText(kind === 'story' ? 'My story' : p && unitOf(p) && p.topic !== null ? topicOfPiece(p).ask : 'My writing', 8, 34, 560);
  x.textAlign = 'right'; x.fillText(p?.date ?? '', w - 8, 34); x.textAlign = 'left';
  const paper = (strokes, left, up, wide, [sw, sh, rows]) => {
    x.save(); x.translate(left, up); x.scale(wide / sw, wide / sw);
    x.lineWidth = 2; x.strokeStyle = '#c9d5dc'; x.strokeRect(1, 1, sw - 2, sh - 2);
    for (let r = 0; r < rows; r++) LINES_ON.forEach((at, i) => { x.setLineDash(i === 1 ? [10, 8] : []); x.strokeStyle = i === 2 ? '#4f8fb0' : '#9cc3d8'; x.beginPath(); x.moveTo(0, (r + at) * sh / rows); x.lineTo(sw, (r + at) * sh / rows); x.stroke(); });
    x.setLineDash([]); x.lineWidth = INK; x.lineCap = x.lineJoin = 'round';
    for (const [colour, d] of inkPaths(strokes ?? [])) { x.strokeStyle = colour; x.stroke(new Path2D(d)); }
    x.restore();
  };
  x.font = '600 17px system-ui, sans-serif';
  PLAN_BOXES[kind].forEach(([name], i) => { const left = i % 2 * (half + 20), up = top + (i >> 1) * (box + 36); x.fillText(name, left + 4, up + 18); paper(pages[PLANS[i]], left, up + 26, half, BOX); });
  sheets.forEach((n, i) => paper(pages[n], 0, h - (sheets.length - i) * (PAGE[1] + 16), w, PAGE));
  return c;
}
async function savePicture(button) {
  const id = button.dataset.picture, say = text => { button.nextElementSibling.textContent = text; }, c = pictureOf(id, shownPieces[id]);
  const blob = await new Promise(done => c.toBlob(done, 'image/png'));
  c.width = c.height = 0; // gives the memory back
  if (!blob) { say('没能做成图片。请关掉别的网页再试一次。'); return; }
  const file = new File([blob], `writing-${id}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) try { await navigator.share({ files: [file] }); say('好了。'); return; } catch (e) { if (e.name === 'AbortError') { say('已取消。'); return; } }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  say('图片已下载。');
}
