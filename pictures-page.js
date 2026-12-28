// The sample page for pictures.js and estimate.js, and for maths-2.js or maths-4.js when one of them is loaded. Nothing is saved, and no other page links here.
// With maths-3.js alone it is Clock (clock.html, from the home page): one clock after the other, as many as you like. Only the level is kept, nothing goes into the practice.
const app = document.getElementById('app');
const GAPS = typeof MATHS_2 !== 'undefined', CLOCK = !GAPS && typeof MATHS_3 !== 'undefined', NEXT = typeof MATHS_4 !== 'undefined', KINDS = GAPS ? MATHS_2.KINDS : CLOCK ? MATHS_3.KINDS : NEXT ? MATHS_4.KINDS : [...PICTURES.KINDS, ...ESTIMATE.KINDS];
const LEVELS = GAPS || NEXT ? ['开始', '再难一点', '最难'] : ['Year 2 开头', 'Year 2 末', 'Year 3'];
const HERO = '<img class="hero" src="art/hero-smarthog.webp" alt="" draggable="false">';
let kind = null, level = 1, q = null, typed = '', picked = null, done = false, queue = [];

const levels = long => `<div class="levels" role="group" aria-label="${CLOCK ? 'Level' : '难度'}">${LEVELS.map((name, i) => `<button data-level="${i + 1}" aria-pressed="${level === i + 1}" aria-label="${CLOCK ? `Level ${i + 1}` : `第 ${i + 1} 档，${name}`}">${long ? `第 ${i + 1} 档<small>${name}</small>` : i + 1}</button>`).join('')}</div>`;

// The little drawing on each card: always the same question, so the menu does not change.
function sample(k) {
  let n = 0.37;
  const rng = () => (n = (n * 9301 + 0.2113) % 1);
  for (let i = 0; ; i++) { const x = k.make(rng, 1); if (x.picture) return x.picture; if (i > 99) return x.explain; } // some kinds only have pictures to choose from
}
const samples = CLOCK ? [] : KINDS.map(sample);
const menu = () => `<div class="menu">
  <header>${HERO}<div><h1>${GAPS ? '补缺口的数学题' : NEXT ? '接着往上的数学题' : '带图的数学题'}</h1><p>先选难度，再点一类。</p></div></header>
  ${levels(true)}
  <div class="kinds">${KINDS.map((k, i) => `<button data-kind="${i}"><span class="mini" aria-hidden="true">${samples[i]}</span>${k.name}</button>`).join('')}</div></div>`;

// Keeps each sum on one line.
const keepSums = text => text.replace(/(?:\d+ [+−×÷] )+\d+(?: = \d+)?/g, '<span class="eq">$&</span>');
const { letter } = PICTURES, given = () => q.choices ? picked : Number(typed);
const right = () => PICTURES.isRight(q, given());
function question() {
  const pics = q.choices && q.choices[0].pic, dial = q.dial !== undefined, slip = (CLOCK || GAPS) && done && MATHS_3.why(q, given());
  const button = (c, i) => `<button data-pick="${i}" aria-pressed="${picked === i}" ${done ? 'disabled' : ''} class="${done && i === q.answer ? 'right' : done && i === picked ? 'wrong' : ''}">${c.pic ? `<b>${letter(i)}</b>${c.pic}` : c.text}</button>`;
  const slot = `<p class="sum small">${q.unit === '$' ? '$ ' : ''}<span class="slot">${done ? q.answer : typed}</span>${q.unit && q.unit !== '$' ? ` <span class="unit">${done ? PICTURES.unitOf(q.unit, q.answer) : q.unit}</span>` : ''}</p>`;
  const key = done ? '' : PICTURES.blockKey(q.picture, ...(q.choices || []).map(c => c.pic));
  const show = `<p class="story">${queue.length ? `<span class="part">${queue.indexOf(q) + 1} of ${queue.length}</span> ` : ''}${q.text}</p>${key}
    ${pics ? `${q.picture && !done ? `<div class="picture ${q.strip ? '' : 'side'}">${q.picture}</div>` : ''}<div class="tiles ${q.strip ? 'strip' : ''}">${q.choices.map(button).join('')}</div>` : ''}
    ${done ? `<div class="picture">${q.explain}</div>` : pics ? '' : `<div class="picture">${dial ? MATHS_3.dial(MATHS_3.timeOn(q, typed)) : q.picture}</div>`}${q.choices || dial ? '' : slot}`;
  const check = ready => `<button class="go" data-do="check" ${ready ? '' : 'disabled'}>Check</button>`;
  const act = done ? `<div role="status"><p class="verdict ${right() ? '' : 'again'}">${PICTURES.verdict(q, given())}</p>${slip ? `<p class="slip">${slip}</p>` : ''}<ol class="steps">${q.steps.map(s => `<li>${keepSums(s)}</li>`).join('')}</ol></div>${CLOCK ? '' : '<button class="go" data-do="next">Next</button>'}`
    : pics ? `<div class="tap">${HERO}<p>Tap a picture.</p></div>${check(picked !== null)}`
    : q.choices ? `<div class="options">${q.choices.map(button).join('')}</div>${check(picked !== null)}`
    : dial ? MATHS_3.keys(check(typed))
    : `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-key="${n}">${n}</button>`).join('')}<button class="small" data-key="clear">Clear</button><button data-key="0">0</button><button class="small" data-key="back">Delete</button>${check(typed)}</div>`;
  const fresh = CLOCK ? '<button class="fresh" data-do="another"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M18 2v5h-5"/></svg>New clock</button>' : '';
  return `<div class="work sheet ${CLOCK ? 'clock' : ''} ${pics ? 'choose' : ''} ${done ? 'done' : ''}"><nav>${CLOCK ? `<button data-do="home">Home</button>${levels()}` : `<button data-do="menu">返回</button>${levels()}<button data-do="another">换一题</button>`}</nav>
    <section class="show" lang="en-AU">${show}</section><section class="do" lang="en-AU">${act}${fresh}</section></div>`;
}
function render() { app.innerHTML = q ? question() : menu(); }
function ask(next) { q = next; typed = ''; picked = null; done = false; }
function another() {
  let next;
  do next = kind.make(Math.random, level); while (CLOCK && q?.times.some(t => next.times.includes(t))); // never the same time twice in a row
  ask(next); queue = q.then ? [q, ...q.then] : [];
}

if (CLOCK) MATHS_3.hands(app, () => MATHS_3.timeOn(q, typed), t => { if (!done) { typed = String(t); app.querySelector('[data-do=check]').disabled = false; } });
app.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.dataset.hand) return;
  const { level: l, kind: k, pick, key, do: action } = b.dataset;
  if (l) { level = Number(l); if (CLOCK) try { localStorage.setItem('ai-tutor-clock', l); } catch {} if (q) another(); }
  else if (k) { kind = KINDS[k]; another(); }
  else if (pick) picked = Number(pick);
  else if (key) typed = key === 'clear' ? '' : key === 'back' ? typed.slice(0, -1) : (typed + key).slice(0, 3);
  else if (action === 'check') done = true;
  else if (action === 'next' && queue.indexOf(q) + 1 < queue.length) ask(queue[queue.indexOf(q) + 1]);
  else if (action === 'another' || action === 'next') another();
  else if (action === 'home') { location.href = 'index.html'; return; }
  else if (action === 'menu') q = null;
  render();
  if (l || k || action) scrollTo(0, 0);
  // Drawing the page again drops the focus. Give it back to the same button for keyboards.
  const [name, value] = Object.entries(b.dataset)[0];
  app.querySelector(`[data-${name}="${value}"]`)?.focus({ preventScroll: true });
});
if (CLOCK) {
  try { level = Number(localStorage.getItem('ai-tutor-clock')?.match(/^[123]$/)?.[0] ?? 1); } catch {}
  kind = KINDS[0]; another();
}
render();
