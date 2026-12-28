// The sample page for reading.js. Nothing is saved, and no other page links here.
// reading.html?exam shows the texts for the monthly check in place of the others.
const app = document.getElementById('app');
const LEVELS = ['60–100 词', '100–180 词', '180–280 词', '280–380 词'];
const KIND = { story: '故事', facts: '小知识', recipe: '做法', notice: '告示', postcard: '明信片', poster: '海报', letter: '信', diary: '日记', news: '新闻', poem: '诗', program: '节目单', signs: '告示牌', opinion: '劝人的短文', cycle: '过程说明', two: '两篇对照', tale: '老故事', interview: '访谈' };
const EXAM = new URLSearchParams(location.search).has('exam'), TEXTS = EXAM ? READING.EXAM : READING.TEXTS;
const GROUPS = EXAM ? [1, 2, 3, 4, 5, 6].map(n => [`第 ${n} 套`, '第 1、2、3 档各一篇', t => t.exam === n]) : LEVELS.map((words, i) => [`第 ${i + 1} 档`, words, t => t.level === i + 1]);
let queue = [], q = null, picked = null, tries = 0, done = false; // picked: a choice, a sentence, or the list of places tapped so far

const ready = () => q.order ? picked.length === q.order.length : picked !== null;
const right = () => READING.right(q, picked);
const cap = s => s[0].toUpperCase() + s.slice(1);
const stop = s => /[.!?]$/.test(s) ? s : s + '.';

function menu() {
  q = null;
  app.innerHTML = `<div class="menu"><header><img class="hero" src="art/hero-smarthog.webp" alt="" draggable="false"><div><h1>${EXAM ? '阅读：小考用' : '阅读'}</h1><p>${EXAM ? '孩子平时看不到这些短文。' : '点一篇，读完答题。'}</p></div></header>
    ${GROUPS.map(([name, words, own]) => `<h2>${name} <small>${words}</small></h2><div class="texts">${TEXTS.filter(own).map(t => `<button data-text="${t.id}"><span aria-hidden="true">${t.picture}</span><b lang="en-AU">${t.title}</b><small>${KIND[t.type]}</small></button>`).join('')}</div>`).join('')}</div>`;
  scrollTo(0, 0);
}
function open(id) {
  const first = READING.ask(TEXTS.find(t => t.id === id), Math.random);
  queue = [first, ...first.then];
  app.innerHTML = `<div class="read"><nav><button data-do="menu">返回</button><span class="part" lang="en-AU"></span></nav>
    <div class="paper"><div class="pane" tabindex="0" role="region" aria-label="The text">${READING.page(first.passage)}</div><button class="more" data-do="more" lang="en-AU">More ↓</button></div>
    <div class="side" lang="en-AU"></div></div>`;
  app.querySelector('.pane').addEventListener('scroll', more, { passive: true });
  ask(first);
  more();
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
function ask(next) { q = next; picked = q.order ? [] : null; q.missed = []; tries = 0; done = false; draw(); }

const quote = s => /[“”]/.test(s) ? s : `“${s}”`;
function verdict() {
  if (right()) return `<p class="verdict">Yes, that is right.</p>`;
  if (!done) return `<p class="verdict again">Not yet.</p><p class="look">${READING.nudge(q, q.missed[0], tries === 2)}</p>`;
  if (q.choices) return `<p class="verdict again">The answer is: ${stop(cap(q.choices[q.answer].text))}</p><p><span class="yours">You chose “${stop(cap(q.choices[picked].text))}”</span> ${READING.told(q, picked)}</p>`;
  return `<p class="verdict again">${q.tap ? 'The answer is the yellow sentence.' : 'Here is the right order.'}</p>`;
}
function draw() {
  const again = tries && !done && !picked?.length && (q.order || picked === null), box = app.querySelector('.side');
  const show = done || again;
  let give = '';
  if (q.choices) give = `<div class="options">${q.choices.map((c, i) => done && ![q.answer, picked, q.missed[0]].includes(i) ? '' : `<button data-pick="${i}" aria-pressed="${picked === i}" ${done || q.missed.includes(i) ? 'disabled' : ''} class="${done && i === q.answer ? 'right' : (done && i === picked) || q.missed.includes(i) ? 'wrong' : ''}">${cap(c.text)}</button>`).join('')}</div>`;
  else if (q.order) give = done ? `<ol class="options told">${q.answer.map(i => `<li>${q.order[i]}</li>`).join('')}</ol>`
    : `<div class="options turns">${q.order.map((s, i) => `<button data-turn="${i}" aria-pressed="${picked.includes(i)}"><span class="turn">${picked.includes(i) ? picked.indexOf(i) + 1 : ''}</span>${s}</button>`).join('')}</div>`;
  else if (!done) give = `<p class="tapped ${picked === null ? 'empty' : ''}">${picked === null ? 'Tap a sentence in the text.' : quote(READING.sentences(q.passage)[picked])}</p>`;
  const last = queue.indexOf(q) + 1 === queue.length;
  box.innerHTML = `<section class="ask"><p class="question">${q.text}</p>${q.order && !done ? '<p class="how">Tap them in order. Tap again to undo.</p>' : ''}
    ${done ? '' : `<div role="status" class="${again ? 'note' : ''}">${again ? verdict() : ''}</div>`}${give}
    ${done ? `<div role="status" class="note">${verdict()}<p>${q.steps.join(' ')}</p></div>` : ''}</section><button class="more" data-do="moreAsk" hidden></button>
    <div class="foot">${done ? `<button class="go" data-do="next">${last ? 'Finish' : 'Next'}</button>` : `<button class="go" data-do="check" ${ready() ? '' : 'disabled'}>Check</button>`}</div>`;
  READING.fit(box);
  app.querySelector('.part').textContent = `Question ${queue.indexOf(q) + 1} of ${queue.length}`;
  const lit = done ? q.evidence : tries === 2 ? READING.hint(q) : [], pane = app.querySelector('.pane');
  pane.classList.toggle('tapping', Boolean(q.tap && !done));
  for (const s of pane.querySelectorAll('.s')) {
    const n = Number(s.dataset.s), on = Boolean(q.tap && !done);
    s.classList.toggle('lit', lit.includes(n));
    s.classList.toggle('mine', Boolean(q.tap) && picked === n);
    s.tabIndex = on ? 0 : -1;
    if (on) { s.setAttribute('role', 'button'); s.setAttribute('aria-pressed', picked === n); } else { s.removeAttribute('role'); s.removeAttribute('aria-pressed'); s.removeAttribute('tabindex'); }
  }
  if (show) reveal(lit);
}
// Scrolls the text, and only the text, so that the lit sentences can be seen.
function reveal(lit) {
  const pane = app.querySelector('.pane'), spots = [...pane.querySelectorAll('.lit')].map(s => s.getBoundingClientRect()), frame = pane.getBoundingClientRect();
  if (!lit.length) return;
  const top = Math.min(...spots.map(r => r.top)), bottom = Math.max(...spots.map(r => r.bottom));
  if (top >= frame.top && bottom <= frame.bottom) return;
  const middle = (frame.height - (bottom - top)) / 2;
  pane.scrollBy({ top: top - frame.top - Math.max(16, middle), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function check() {
  tries++;
  if (right() || tries === 3) done = true;
  else { q.missed.push(picked); picked = q.order ? [] : null; }
  draw();
}

app.addEventListener('click', e => {
  const b = e.target.closest('button, .tapping .s');
  if (!b) return;
  const { text, pick, turn, s, do: action } = b.dataset;
  if (text) return open(text);
  if (pick) picked = Number(pick);
  else if (s) picked = Number(s);
  else if (turn) { const n = Number(turn); picked = picked.includes(n) ? picked.slice(0, picked.indexOf(n)) : [...picked, n]; }
  else if (action === 'menu') return menu();
  else if (action === 'moreAsk') return READING.turnPage(app.querySelector('.ask'));
  else if (action === 'more') { const pane = app.querySelector('.pane'); return atEnd(pane) ? pane.scrollTo({ top: 0, behavior: 'smooth' }) : pane.scrollBy({ top: pane.clientHeight * .8, behavior: 'smooth' }); }
  else if (action === 'check') return check();
  else if (action === 'next') return queue.indexOf(q) + 1 < queue.length ? ask(queue[queue.indexOf(q) + 1]) : menu();
  draw();
  // Drawing the question again drops the focus. Give it back to the same button for keyboards.
  const [name, value] = Object.entries(b.dataset)[0];
  app.querySelector(`[data-${name}="${value}"]`)?.focus({ preventScroll: true });
});
app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.tapping .s')) { e.preventDefault(); e.target.click(); } });
addEventListener('resize', more);
menu();
