// The sample page for language.js, language-2.js, language-3.js, language-4.js and language-5.js. Nothing is saved, and no other page links here.
const app = document.getElementById('app');
const KINDS = [...LANGUAGE.KINDS, ...LANGUAGE_2.KINDS, ...LANGUAGE_3.KINDS, ...LANGUAGE_4.KINDS, ...LANGUAGE_5.KINDS];
const LEVELS = ['Year 2 开头', 'Year 2 末', 'Year 3', '比 Year 3 难'];
const HERO = '<img class="hero" src="art/hero-smarthog.webp" alt="" draggable="false">';
// The small sample on each card
const CARDS = {
  spfind: 'my <u>bloo</u> hat', spfix: '<s>frend</s> friend', verb: 'he <b>runs</b><br>he <b>ran</b>', end: '<b>. ? !</b>', cap: '<s>t</s> <b>T</b>om',
  class: 'a <b>tiny</b> frog', pron: '<b>she</b> or <b>her</b>', prep: 'wait <b>for</b> me',
  apos: 'Tom<b>’</b>s hat', sent: 'I ran<b>.</b> <b>H</b>e hid<b>.</b>', list: 'a<b>,</b> b and c', speech: '<b>“</b>Hello<b>,”</b>', conj: '<b>but</b> or <b>so</b>',
  art: '<b>an</b> egg', homo: '<b>hear</b><br><b>here</b>', comp: 'big<br>big<b>ger</b>', plural: 'one foot<br>two <b>feet</b>',
  same: 'big<br><b>large</b>', opposite: 'hot<br><b>cold</b>', parts: '<b>un</b>zip', compound: 'rain<b>+</b>coat', meanings: '<b>bat</b><br>and <b>bat</b>', context: 'What is a <b>vessel</b>?', shades: 'warm<br>hot<br><b>boiling</b>', abc: '<b>a</b>nt <b>b</b>ee <b>c</b>at',
  owner: 'two cats<b>’</b> bowls', tense: 'He sat and <b>ate</b>', complex: '<b>until</b> or <b>unless</b>', refer: 'Who is <b>it</b>?', fix: '<s>becos</s> <s>tom</s> <s>runned</s>',
  spot: '<u>he</u> <u>runned</u> <u>home</u>', where: 'It rained<b>.</b> We ran', both: '<b>ring</b> the bell<br>a gold <b>ring</b>', exact: 'walked<br><b>crept</b>',
};
// stage: ask, then write and compare for spelling, then done
let kind = null, level = 1, q = null, picked = null, stage = 'ask';

// ---------- Writing on the screen ----------
// A short copy of the writing box in app.js, with the same lines. The daily practice will use the one in app.js.
const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
let strokes = [], stroke = null, penAt = -Infinity, size = null;
canvas.setAttribute('role', 'img');
function drawPad() {
  if (!canvas.isConnected) return;
  const { clientWidth: w, clientHeight: h } = canvas.parentNode;
  if (!strokes.length) size = { w, h };
  const k = Math.min(w / size.w, h / size.h);
  canvas.style.width = size.w * k + 'px'; canvas.style.height = size.h * k + 'px';
  canvas.width = size.w * k * devicePixelRatio; canvas.height = size.h * k * devicePixelRatio;
  ctx.scale(k * devicePixelRatio, k * devicePixelRatio);
  ctx.lineWidth = 5; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#1d2f3f';
  for (const pts of strokes) { ctx.beginPath(); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(...pts.at(-1)); ctx.stroke(); }
  for (const b of app.querySelectorAll('[data-pad]')) b.disabled = !strokes.length;
}
const point = e => { const r = canvas.getBoundingClientRect(), k = size.w / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
canvas.addEventListener('pointerdown', e => {
  if (e.pointerType === 'pen') penAt = e.timeStamp;
  if (stage !== 'write' || stroke || e.button || e.pointerType === 'touch' && e.timeStamp - penAt < 2000) return; // that is a palm
  stroke = { id: e.pointerId, pts: [point(e)] };
  strokes.push(stroke.pts);
  canvas.setPointerCapture(e.pointerId);
  drawPad();
});
canvas.addEventListener('pointermove', e => { if (e.pointerId === stroke?.id) { stroke.pts.push(point(e)); drawPad(); } });
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, e => { if (e.pointerId === stroke?.id) stroke = null; });
new ResizeObserver(drawPad).observe(app);

// ---------- Screens ----------
const levels = long => `<div class="levels" role="group" aria-label="难度">${LEVELS.map((name, i) => `<button data-level="${i + 1}" aria-pressed="${level === i + 1}" aria-label="第 ${i + 1} 档，${name}" ${q && !(kind.levels ?? [1, 2, 3]).includes(i + 1) ? 'disabled' : ''}>${long ? `第 ${i + 1} 档<small>${name}</small>` : i + 1}</button>`).join('')}</div>`;
const menu = () => `<div class="menu">
  <header>${HERO}<div><h1>语言题</h1><p>先选难度，再点一类。</p></div></header>
  ${levels(true)}
  <div class="kinds">${KINDS.map((k, i) => `<button data-kind="${i}"><span class="mini" lang="en-AU" aria-hidden="true">${CARDS[k.id]}</span>${k.name}</button>`).join('')}</div></div>`;

const right = () => q.type ? LANGUAGE_TYPE.good(q, q.given) : picked === q.answer;
const state = i => stage === 'ask' ? '' : i === q.answer ? 'right' : i === picked ? 'wrong' : '';
const button = (c, i) => `<button data-pick="${i}" aria-pressed="${picked === i}" ${stage === 'ask' ? '' : 'disabled'} class="${state(i)}">${c.text}${c.name ? `<small>${c.name}</small>` : ''}</button>`;
function sentence() {
  if (q.tap || q.write) {
    const words = q.sentence.split(' ').map((w, i) => {
      const { text } = q.choices[i], tail = w.slice(text.length);
      if (q.tap && stage === 'ask') return button({ text }, i) + tail;
      const shown = q.write && stage === 'compare' && i === q.answer ? `<b>${q.write}</b>` : i === q.answer ? (q.write ? `<u>${text}</u>` : `<b>${q.id === 'cap' ? text[0].toUpperCase() + text.slice(1) : text}</b>`) : text;
      return `<span>${shown}${tail}</span>`;
    });
    return `<p class="paper ${q.tap && stage === 'ask' ? 'words' : ''}">${words.join(' ')}</p>`;
  }
  if (q.inside || q.two) return LANGUAGE_5.sentence(q, button, picked, stage !== 'ask');
  const word = stage === 'ask' ? picked === null ? '' : q.choices[picked].text : `<b>${q.choices[q.answer].text}</b>`;
  return `<p class="paper">${q.sentence.replace(/(\S*)___(\S*)/, `<span>$1<span class="slot">${word}</span>$2</span>`).replace(/\*(\w+)/, stage === 'ask' ? '<u>$1</u>' : `<u>$1</u> <b>(${q.choices[q.answer].text})</b>`)}</p>`;
}
const say = (good, text) => `<p class="verdict ${good ? '' : 'again'}">${text}</p>`;
function verdict() {
  const mine = q.choices[picked], answer = q.choices[q.answer], name = c => c.name ? `the ${c.name}` : `“${c.text}”`;
  if (right()) return say(true, 'Yes, that is right.');
  if (!q.sentence) return say(false, 'Not that one.') + `<p class="slip">${mine.slip}</p>`;
  return say(false, q.inside?.told ?? `You chose ${name(mine)}. The answer is ${name(answer)}.`) + (mine.slip ? `<p class="slip">${mine.slip}</p>` : '');
}
const why = () => `<ul class="why">${q.steps.map(s => `<li>${s}</li>`).join('')}</ul>`;
function question() {
  if (q.type) return `<div class="work lang kind-${q.id} typing ${stage}"><nav><button data-do="menu">返回</button>${levels()}<button data-do="another">换一题</button></nav>
    <section class="show" lang="en-AU"><p class="ask">${q.text}</p>${LANGUAGE_TYPE.sentence(q, stage === 'ask' ? q.given : `<b>${LANGUAGE_TYPE.shown(q)}</b>`)}${stage === 'ask' ? LANGUAGE_TYPE.keys() : ''}</section>
    <section class="do" lang="en-AU">${stage === 'ask' ? `${LANGUAGE_TYPE.note(q)}<button class="go" data-do="check" ${q.given.trim() ? '' : 'disabled'}>Check</button>` : `<div role="status">${right() ? say(true, 'Yes, that is right.') : LANGUAGE_TYPE.result(q)}${why()}</div><button class="go" data-do="next">Next</button>`}</section></div>`;
  if (q.fix) return `<div class="work lang kind-fix ${q.ok === undefined ? 'ask' : 'done'}"><nav><button data-do="menu">返回</button>${levels()}<button data-do="another">换一题</button></nav>
    <section class="show" lang="en-AU"><p class="ask">${q.text}</p>${LANGUAGE_FIX.text(q)}</section>
    <section class="do" lang="en-AU">${LANGUAGE_FIX.side(q, LANGUAGE_FIX.result(q))}${q.ok === undefined ? '' : '<button class="go" data-do="next">Next</button>'}</section></div>`;
  const lines = !q.sentence, check = `<button class="go" data-do="check" ${picked === null ? 'disabled' : ''}>Check</button>`;
  const next = '<button class="go" data-do="next">Next</button>';
  let ask = q.text, act, pad = '';
  if (stage === 'ask') act = q.tap || q.inside || lines ? `<div class="tip">${HERO}<p>${q.inside?.tip ?? (q.tap ? 'Tap a word.' : 'Tap a sentence.')}</p></div>${check}` : `<div class="options">${q.choices.map(button).join('')}</div>${check}`;
  else if (stage === 'done') act = `<div role="status">${verdict()}${why()}</div>${next}`;
  else {
    const found = !q.tap ? '' : right() ? say(true, 'Yes, you found it.') : say(false, `“${q.choices[picked].text}” is right. The wrong word is “${q.choices[q.answer].text}”.`);
    ask = stage === 'write' ? (q.tap ? 'Now write the right word.' : q.text) : 'Look at your word. Is it the same?';
    pad = `${stage === 'write' ? '<div class="tools"><p></p><button data-pad="undo" disabled>Undo</button><button data-pad="clear" disabled>Rub out all</button></div>' : `<p class="word">${q.write}</p>`}
      ${stage === 'write' || strokes.length ? `<div class="pad ruled one" style="--rows:1"></div>` : ''}`;
    act = stage === 'write' ? `<div role="status">${found}</div><button class="go" data-do="show">Show the answer</button>`
      : `${why()}<button class="go" data-do="next">Right</button><button data-do="next">Not yet</button>`;
  }
  return `<div class="work lang kind-${q.id} ${stage}${lines && q.choices.some(c => c.text.length > 64) ? ' long' : ''}"><nav><button data-do="menu">返回</button>${levels()}<button data-do="another">换一题</button></nav>
    <section class="show" lang="en-AU"><p class="ask">${ask}</p>${q.picture ? `<div class="picture">${q.picture}</div>` : ''}${lines ? `<div class="lines">${q.choices.map(button).join('')}</div>` : sentence()}${pad}</section>
    <section class="do" lang="en-AU">${act}</section></div>`;
}
function render() {
  app.innerHTML = q ? question() : menu();
  const box = app.querySelector('.pad');
  if (box) { box.append(canvas); canvas.className = stage === 'write' ? '' : 'fixed'; canvas.setAttribute('aria-label', stage === 'write' ? 'Write here' : 'Your writing'); drawPad(); }
}
function another() { q = { ...kind.make(Math.random, level), id: kind.id }; if (q.type) q.given = ''; picked = null; strokes = []; stroke = null; stage = q.write && !q.tap ? 'write' : 'ask'; }

app.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || stroke) return;
  const { level: l, kind: k, pick, fix, pad, press, do: action } = b.dataset;
  if (pad) { if (pad === 'undo') strokes.pop(); else strokes = []; drawPad(); return; }
  if (l) { level = Number(l); if (q) another(); }
  else if (k) { kind = KINDS[k]; const own = kind.levels ?? [1, 2, 3]; level = Math.min(Math.max(level, own[0]), own.at(-1)); another(); }
  else if (press) q.given = LANGUAGE_TYPE.press(q.given, press);
  else if (pick) picked = Number(pick);
  else if (fix) { if (LANGUAGE_FIX.tap(q, fix)) q.ok = LANGUAGE_FIX.good(q); }
  else if (action === 'check' && q.type && LANGUAGE_TYPE.unsure(q, q.given)) q.given = '';
  else if (action === 'check') stage = q.write ? 'write' : 'done';
  else if (action === 'show') stage = 'compare';
  else if (action === 'another' || action === 'next') another();
  else if (action === 'menu') q = null;
  render();
  if (l || k || action) scrollTo(0, 0);
  // Drawing the page again drops the focus. Give it back to the same button for keyboards.
  const [name, value] = Object.entries(b.dataset)[0];
  app.querySelector(`[data-${name}="${value}"]`)?.focus({ preventScroll: true });
});
render();
