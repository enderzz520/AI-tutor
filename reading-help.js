// Help with the short texts in the daily practice (readView in english.js): reading aloud, hard words to tap, and one page that shows how to answer a kind of question.
// Where to start has none of it, and the monthly test (exam-page.js) does not load this file.

// ---------- Reading aloud ----------
// Only the voice of the iPad, there are no recordings. Without a voice there are no buttons.
// Hear it: one part of the text at a time. Read with me: one sentence, then the child reads it, and taps to go on.
let heard = null; // { id, n, mode: hear or with, at: the part or the sentence that comes next, now: the sentence that is lit, talking }
const aloud = s => s.replace(/[“”]/g, '').replace(/’/g, "'").replace(/ [–—] /g, ', ');
const passageNow = () => readQuestion(current()).passage;
function speakSentences(list, then) {
  const turn = heard.turn = {}, all = READING.sentences(passageNow()), own = READING.parts(passageNow()), partOf = n => own.findIndex(p => p.includes(n)), mine = () => heard?.turn === turn;
  Object.assign(heard, { talking: true, now: list[0] });
  if (navigator.webdriver) return;
  const items = list.map((n, i) => ({ text: aloud(all[n]), para: i > 0 && partOf(n) !== partOf(list[i - 1]) }));
  say(items, heard.mode === 'with' ? .75 : .85, {
    sentence: 350, paragraph: 700,
    start: i => { if (mine()) { heard.now = list[i]; showHeard(true); } },
    done: () => { if (mine()) { heard.talking = false; then(); showHeard(); } },
    error: () => { if (mine()) { heard = null; showHeard(); } },
  });
}
const HEARING = {
  hear() {
    const parts = READING.parts(passageNow());
    heard = { ...heard, mode: 'hear', at: heard?.mode === 'hear' ? heard.at : 0 };
    speakSentences(parts[heard.at], () => { heard.now = null; if (++heard.at === parts.length) heard = null; });
  },
  with() { heard = { mode: 'with', at: 0 }; HEARING.say(); },
  say() { speakSentences([heard.at], () => {}); },
  on() { if (++heard.at === READING.sentences(passageNow()).length) heard = null; else HEARING.say(); },
  top() { heard = null; HEARING.hear(); },
  // Hear it goes on later from the part where it was stopped.
  stop() { hush(); if (heard.mode === 'hear') Object.assign(heard, { talking: false, turn: null, now: null }); else heard = null; },
};
function showHeard(scroll) {
  const bar = app.querySelector('.read .listen'), pane = app.querySelector('.pane');
  if (!bar) return;
  const button = (what, says) => `<button data-hear="${what}">${says}</button>`, stop = button('stop', 'Stop'), { mode, talking, at } = heard ?? {};
  bar.innerHTML = checking() || !voice() ? ''
    : mode === 'with' ? talking ? `<p>Listen first.</p>${stop}` : `<p>Your turn. Read it out loud.</p>${button('on', 'Next')}${button('say', 'Again')}${stop}`
    : talking ? `<p>Read along with your eyes.</p>${stop}`
    : `${button('hear', at ? 'Hear the next part' : 'Hear it')}${at ? button('top', 'From the top') : ''}${button('with', 'Read with me')}`;
  let lit = null;
  for (const s of pane.querySelectorAll('.s')) { const on = heard?.now === Number(s.dataset.s); s.classList.toggle('now', on); if (on) lit = s; }
  if (!scroll || !lit) return;
  const r = lit.getBoundingClientRect(), frame = pane.getBoundingClientRect();
  if (r.top < frame.top + 8 || r.bottom > frame.bottom - 8) pane.scrollTop = READING.lineAt(pane, pane.scrollTop + r.top - frame.top - 40);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && heard) { HEARING.stop(); showHeard(); } });
if (window.speechSynthesis?.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => showHeard()); // voices can arrive late

// After every new screen. item: the question about a text that is on it, if there is one
function helpWith(item) {
  if (heard && (!item || heard.of !== item.id + item.n)) heard = null; // advance() and home() have stopped the voice
  if (item) showHeard();
}

// ---------- Hard words ----------
function showMeaning(word) {
  const box = app.querySelector('.meaning'), open = word && box.dataset.word !== word;
  for (const w of app.querySelectorAll('dfn')) w.setAttribute('aria-pressed', open && w.dataset.w === word);
  box.hidden = !open;
  box.dataset.word = open ? word : '';
  if (open) box.innerHTML = `<p><b>${word.replaceAll('·', '-')}</b>: ${READING.meaning(current().id, word)}</p>${voice() ? '<button data-hear="word">Say it</button>' : ''}<button data-w="${word}">Close</button>`;
  moreText();
  if (open) app.querySelector('dfn[aria-pressed=true]').scrollIntoView({ block: 'nearest' });
}

// ---------- How to answer a kind of question ----------
// Before a new text, when the same kind of question went wrong in 2 of the last 5 (READING.toTeach). First it is shown, then there is one to try. The try does not count.
let method = null; // { kind, demo, step, trying, picked, missed, done }
function methodNow(item) {
  const { reading } = state, fresh = !checking() && (item.at ?? item.n) === 0 && item.ok === undefined && reading.now?.id === item.id, kind = fresh && READING.toTeach(reading, today());
  if (!kind) return method = null;
  if (method?.kind !== kind) { const all = READING.METHODS[kind]; method = { kind, demo: all[(reading.taught?.[kind]?.times ?? 0) % all.length], step: 0, trying: false, picked: null, done: false }; }
  return method;
}
function methodView({ demo, step, trying, picked, missed, done }) {
  const { title, text, ask, steps } = demo, t = demo.try, shown = trying ? t : { text, ask };
  const paper = `<article class="text" lang="en-AU"><p>${shown.text.map((s, i) => `<span class="s" data-s="${i}">${s}</span>`).join(' ')}</p></article>`;
  const button = (c, i) => done && ![0, picked, missed].includes(c.i) ? '' : `<button data-try="${c.i}" aria-pressed="${picked === c.i}" ${done || missed === c.i ? 'disabled' : ''} class="${done && c.i === 0 ? 'right' : done && c.i === picked || missed === c.i ? 'wrong' : ''}">${c.text}</button>`;
  const choices = trying ? [{ text: t.right }, ...t.wrong.map(([text, why]) => ({ text, why }))].map((c, i) => ({ ...c, i })).sort((a, b) => a.text < b.text ? -1 : 1) : [];
  const why = i => choices.find(c => c.i === i).why;
  const note = done ? `<div role="status" class="note"><p class="verdict ${picked ? 'again' : ''}">${picked ? 'Look at the yellow part again.' : 'Yes, that is right.'}</p><p>${picked ? why(picked) + ' ' : ''}${t.why}</p></div>` : missed ? `<div role="status" class="note"><p class="verdict again">Not yet.</p><p>${why(missed)}</p></div>` : '';
  const body = trying ? `<p class="part">Now you try</p><p class="question">${t.ask}</p>${done ? '' : note}<div class="options">${choices.map(button).join('')}</div>${done ? note : ''}`
    : `<p class="part">${title}</p><p class="question">${ask}</p><ol class="how-to" role="status">${steps.slice(0, step + 1).map(([says]) => `<li>${says}</li>`).join('')}</ol>`;
  const go = trying ? done ? ['read', 'Now read the text'] : ['check', 'Check'] : step < steps.length - 1 ? ['step', 'Next'] : ['try', 'My turn'];
  return `<div class="work read method">${roadView()}
    <div class="paper"><div class="pane" tabindex="0" role="region" aria-label="A short text">${paper}</div><button class="more" data-more>More ↓</button></div>
    <div class="side"><section class="ask">${body}</section><button class="more" data-more="ask" hidden></button><div class="foot"><button class="go" data-method="${go[0]}" ${go[0] === 'check' && picked === null ? 'disabled' : ''}>${go[1]}</button></div></div></div>`;
}
function markMethod() {
  const { demo, step, trying, missed, done } = method, lit = trying ? done || missed ? demo.try.proof : [] : demo.steps[step][1];
  for (const s of app.querySelectorAll('.pane .s')) s.classList.toggle('lit', lit.includes(Number(s.dataset.s)));
}
const METHOD = {
  step() { method.step++; },
  try() { method.trying = true; },
  check() { if (method.picked && !method.missed) Object.assign(method, { missed: method.picked, picked: null }); else method.done = true; },
  read() {
    const taught = state.reading.taught ??= {};
    taught[method.kind] = { date: today(), times: (taught[method.kind]?.times ?? 0) + 1 };
    save();
  },
};

// ---------- Tell it to somebody ----------
// After every fourth long text: the child says what the text was about, in their own words, and ticks three things. Nothing is checked, recorded or counted.
let telling = false;
const TELL = { story: ['who is in it', 'what goes wrong, or what happens', 'how it ends'], view: ['what the writer wants', 'one reason that the writer gives', 'what you think about it'], two: ['what the first one says', 'what the other one says', 'what is not the same'], facts: ['what it is about', 'two things that it tells you', 'what surprised you'] };
const tellKind = type => ['story', 'tale', 'diary', 'poem', 'postcard', 'letter', 'news'].includes(type) ? 'story' : type === 'opinion' ? 'view' : ['two', 'signs'].includes(type) ? 'two' : 'facts';
// Next after the last question. true: this page comes first. When every text has been read, the number of texts stands still: then the seed says when
function tellFirst(item) {
  const { texts } = state.reading, was = telling, left = openTexts(state.reading).some(id => !texts[id]);
  telling = !was && item.kind === 'read' && !checking() && item.at === item.of - 1 && (left ? Object.keys(texts).length : item.seed) % 4 === 0;
  return telling;
}
function retellView(item) {
  const { passage } = readQuestion(item);
  return `<div class="work read tell">${roadView()}
    <div class="paper"><div class="pane" tabindex="0" role="region" aria-label="The text" data-text="${item.id}">${READING.page(passage)}</div><button class="more" data-more>More ↓</button></div>
    <div class="side"><section class="ask"><p class="question">Tell a grown-up about this text. Use your own words.</p><p class="how">Tap what you have told.</p>
      <div class="options">${TELL[tellKind(passage.type)].map((t, i) => `<button data-told="${i}" aria-pressed="false"><span class="turn"></span>${cap(t)}</button>`).join('')}</div></section><button class="more" data-more="ask" hidden></button>
      <div class="foot">${readNext(item)}</div></div></div>`;
}

document.addEventListener('click', e => {
  const told = e.target.closest('[data-told]');
  if (told) { const on = told.getAttribute('aria-pressed') !== 'true'; told.setAttribute('aria-pressed', on); told.firstChild.textContent = on ? '✓' : ''; return; }
  const b = e.target.closest('[data-hear], [data-w], [data-method], [data-try]');
  if (!b || stroke || screen !== 'work') return;
  const { hear, w, method: action, try: choice } = b.dataset;
  if (hear === 'word') { const { word } = app.querySelector('.meaning').dataset; if (heard) HEARING.stop(); say([word.replaceAll('·', ''), aloud(READING.meaning(current().id, word))], .75); showHeard(); }
  else if (hear) { HEARING[hear](); if (heard) heard.of = current().id + current().n; showHeard(hear !== 'stop'); }
  else if (w) showMeaning(w);
  else if (choice) { method.picked = Number(choice); render(); }
  else if (Date.now() - renderedAt > 350) { METHOD[action](); render(); }
});
