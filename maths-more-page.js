// The sample page for maths-2.js. Nothing is saved, and no other page links here.
const app = document.getElementById('app');
const KINDS = MATHS_MORE.KINDS;
const LEVELS = ['开始', '再难一点', '最难'];
const HERO = '<img class="hero" src="art/hero-smarthog.webp" alt="" draggable="false">';
let kind = null, level = 1, q = null, typed = '', picked = null, done = false;

const levels = long => `<div class="levels" role="group" aria-label="难度">${LEVELS.map((name, i) => `<button data-level="${i + 1}" aria-pressed="${level === i + 1}" aria-label="第 ${i + 1} 档，${name}">${long ? `第 ${i + 1} 档<small>${name}</small>` : i + 1}</button>`).join('')}</div>`;

function sample(k) {
  let n = 0.37;
  const rng = () => (n = (n * 9301 + 0.2113) % 1);
  for (;;) { const x = k.make(rng, 1); if (x.picture) return x.picture; }
}
const menu = () => `<div class="menu">
  <header>${HERO}<div><h1>再补的数学题</h1><p>先选难度，再点一类。</p></div></header>
  ${levels(true)}
  <div class="kinds">${KINDS.map((k, i) => `<button data-kind="${i}"><span class="mini" aria-hidden="true">${sample(k)}</span>${k.name}</button>`).join('')}</div></div>`;

const keepSums = text => text.replace(/(?:\d+ [+−×÷] )+\d+(?: = \d+)?/g, '<span class="eq">$&</span>');
const { letter } = PICTURES, given = () => q.choices ? picked : Number(typed);
const right = () => PICTURES.isRight(q, given());
function question() {
  const slip = done && MATHS_MORE.why(q, given());
  const button = (c, i) => `<button data-pick="${i}" aria-pressed="${picked === i}" ${done ? 'disabled' : ''} class="${done && i === q.answer ? 'right' : done && i === picked ? 'wrong' : ''}">${c.text}</button>`;
  const slot = `<p class="sum small">${q.unit === '$' ? '$ ' : ''}<span class="slot">${done ? q.answer : typed}</span>${q.unit && q.unit !== '$' ? ` <span class="unit">${done ? PICTURES.unitOf(q.unit, q.answer) : q.unit}</span>` : ''}</p>`;
  const show = `<p class="story">${q.text}</p>
    ${done ? `<div class="picture">${q.explain}</div>` : `<div class="picture">${q.picture}</div>`}${q.choices ? '' : slot}`;
  const check = ready => `<button class="go" data-do="check" ${ready ? '' : 'disabled'}>Check</button>`;
  const act = done ? `<div role="status"><p class="verdict ${right() ? '' : 'again'}">${PICTURES.verdict(q, given())}</p>${slip ? `<p class="slip">${slip}</p>` : ''}<ol class="steps">${q.steps.map(s => `<li>${keepSums(s)}</li>`).join('')}</ol></div><button class="go" data-do="next">Next</button>`
    : q.choices ? `<div class="options">${q.choices.map(button).join('')}</div>${check(picked !== null)}`
    : `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-key="${n}">${n}</button>`).join('')}<button class="small" data-key="clear">Clear</button><button data-key="0">0</button><button class="small" data-key="back">Delete</button>${check(typed)}</div>`;
  return `<div class="work sheet"><nav><button data-do="menu">返回</button>${levels()}<button data-do="another">换一题</button></nav>
    <section class="show" lang="en-AU">${show}</section><section class="do" lang="en-AU">${act}</section></div>`;
}
function render() { app.innerHTML = q ? question() : menu(); }
function ask(next) { q = next; typed = ''; picked = null; done = false; }
function another() { ask(kind.make(Math.random, level)); }

app.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const { level: l, kind: k, pick, key, do: action } = b.dataset;
  if (l) { level = Number(l); if (q) another(); }
  else if (k) { kind = KINDS[k]; another(); }
  else if (pick) picked = Number(pick);
  else if (key) typed = key === 'clear' ? '' : key === 'back' ? typed.slice(0, -1) : (typed + key).slice(0, 3);
  else if (action === 'check') done = true;
  else if (action === 'another' || action === 'next') another();
  else if (action === 'menu') q = null;
  render();
  if (l || k || action) scrollTo(0, 0);
  const [name, value] = Object.entries(b.dataset)[0];
  app.querySelector(`[data-${name}="${value}"]`)?.focus({ preventScroll: true });
});
render();
