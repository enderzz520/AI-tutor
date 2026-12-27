// The sample page for pictures.js. Nothing is saved, and no other page links here.
const app = document.getElementById('app');
const LEVELS = ['Year 2 开头', 'Year 2 末', 'Year 3'];
const HERO = '<img class="hero" src="art/hero-smarthog.webp" alt="" draggable="false">';
let kind = null, level = 1, q = null, typed = '', picked = null, done = false, queue = [];

const levels = long => `<div class="levels" role="group" aria-label="难度">${LEVELS.map((name, i) => `<button data-level="${i + 1}" aria-pressed="${level === i + 1}" aria-label="第 ${i + 1} 档，${name}">${long ? `第 ${i + 1} 档<small>${name}</small>` : i + 1}</button>`).join('')}</div>`;

// The little drawing on each card: always the same question, so the menu does not change.
function sample(k) {
  let n = 0.37;
  const rng = () => (n = (n * 9301 + 0.2113) % 1);
  for (;;) { const x = k.make(rng, 1); if (x.picture) return x.picture; }
}
const samples = PICTURES.KINDS.map(sample);
const menu = () => `<div class="menu">
  <header>${HERO}<div><h1>带图的数学题</h1><p>先选难度，再点一类。</p></div></header>
  ${levels(true)}
  <div class="kinds">${PICTURES.KINDS.map((k, i) => `<button data-kind="${i}"><span class="mini" aria-hidden="true">${samples[i]}</span>${k.name}</button>`).join('')}</div></div>`;

// Keeps each sum on one line.
const keepSums = text => text.replace(/(?:\d+ [+−×÷] )+\d+ = \d+/g, '<span class="eq">$&</span>');
const letter = i => 'ABCD'[i];
const right = () => q.choices ? picked === q.answer : Number(typed) === q.answer;
function verdict() {
  if (right()) return 'Yes, that is right.';
  const unit = n => q.unit === '$' ? `$${n}` : n;
  if (!q.choices) return `You wrote ${unit(typed)}. The answer is ${unit(q.answer)}.`;
  return q.choices[0].pic ? `You chose ${letter(picked)}. The answer is ${letter(q.answer)}.` : `You chose ${q.choices[picked].text}. The answer is ${q.choices[q.answer].text}.`;
}
function question() {
  const pics = q.choices && q.choices[0].pic;
  const button = (c, i) => `<button data-pick="${i}" aria-pressed="${picked === i}" ${done ? 'disabled' : ''} class="${done && i === q.answer ? 'right' : done && i === picked ? 'wrong' : ''}">${c.pic ? `<b>${letter(i)}</b>${c.pic}` : c.text}</button>`;
  const slot = `<p class="sum small">${q.unit === '$' ? '$ ' : ''}<span class="slot">${done ? q.answer : typed}</span>${q.unit && q.unit !== '$' ? ` <span class="unit">${q.unit}</span>` : ''}</p>`;
  const show = `<p class="story">${queue.length ? `<span class="part">${queue.indexOf(q) + 1} of ${queue.length}</span> ` : ''}${q.text}</p>
    ${pics ? `${q.picture && !done ? `<div class="picture ${q.strip ? '' : 'side'}">${q.picture}</div>` : ''}<div class="tiles ${q.strip ? 'strip' : ''}">${q.choices.map(button).join('')}</div>` : ''}
    ${done ? `<div class="picture">${q.explain}</div>` : pics ? '' : `<div class="picture">${q.picture}</div>`}${q.choices ? '' : slot}`;
  const check = ready => `<button class="go" data-do="check" ${ready ? '' : 'disabled'}>Check</button>`;
  const act = done ? `<div role="status"><p class="verdict ${right() ? '' : 'again'}">${verdict()}</p><ol class="steps">${q.steps.map(s => `<li>${keepSums(s)}</li>`).join('')}</ol></div><button class="go" data-do="next">Next</button>`
    : pics ? `<div class="tap">${HERO}<p>Tap a picture.</p></div>${check(picked !== null)}`
    : q.choices ? `<div class="options">${q.choices.map(button).join('')}</div>${check(picked !== null)}`
    : `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-key="${n}">${n}</button>`).join('')}<button class="small" data-key="clear">Clear</button><button data-key="0">0</button><button class="small" data-key="back">Delete</button>${check(typed)}</div>`;
  return `<div class="work sheet ${pics ? 'choose' : ''} ${done ? 'done' : ''}"><nav><button data-do="menu">返回</button>${levels()}<button data-do="another">换一题</button></nav>
    <section class="show" lang="en-AU">${show}</section><section class="do" lang="en-AU">${act}</section></div>`;
}
function render() { app.innerHTML = q ? question() : menu(); }
function ask(next) { q = next; typed = ''; picked = null; done = false; }
function another() { ask(kind.make(Math.random, level)); queue = q.then ? [q, ...q.then] : []; }

app.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const { level: l, kind: k, pick, key, do: action } = b.dataset;
  if (l) { level = Number(l); if (q) another(); }
  else if (k) { kind = PICTURES.KINDS[k]; another(); }
  else if (pick) picked = Number(pick);
  else if (key) typed = key === 'clear' ? '' : key === 'back' ? typed.slice(0, -1) : (typed + key).slice(0, 3);
  else if (action === 'check') done = true;
  else if (action === 'next' && queue.indexOf(q) + 1 < queue.length) ask(queue[queue.indexOf(q) + 1]);
  else if (action === 'another' || action === 'next') another();
  else if (action === 'menu') q = null;
  render();
  if (l || k || action) scrollTo(0, 0);
  // Drawing the page again drops the focus. Give it back to the same button for keyboards.
  const [name, value] = Object.entries(b.dataset)[0];
  app.querySelector(`[data-${name}="${value}"]`)?.focus({ preventScroll: true });
});
render();
