// The sample page for challenge.js and challenge-2.js. Nothing is saved, and no other page links here.
const app = document.getElementById('app');
const HERO = '<img class="hero" src="art/hero-smarthog.webp" alt="" draggable="false">';
const { KINDS } = CHALLENGE, stars = k => '★'.repeat(k.hard) + '☆'.repeat(3 - k.hard);
// told: how many hints the child has seen. The third one is the whole explanation, and then the question is over
let kind = null, q = null, typed = '', picked = null, done = false, told = 0;

function sample(k) { // the same small drawing on the card every time
  let n = 0.37;
  const x = k.make(() => (n = (n * 9301 + 0.2113) % 1));
  return x.picture || (x.choices?.[0].pic ? x.choices[0].pic : x.explain);
}
const samples = KINDS.map(sample);
const menu = () => `<div class="menu"><header>${HERO}<div><h1>挑战题</h1><p>${KINDS.length} 种，每一种的想法都不同。★ 越多越难。</p></div></header>
  ${[...new Set(KINDS.map(k => k.group))].map(g => `<h2>${g}</h2><div class="kinds">${KINDS.map((k, i) => k.group !== g ? '' : `<button data-kind="${i}"><span class="mini" aria-hidden="true">${samples[i]}</span>${k.name}<small aria-label="难度 ${k.hard}">${stars(k)}</small></button>`).join('')}</div>`).join('')}</div>`;

const keepSums = text => text.replace(/(?:\d+ [+−×÷] )+\d+(?: = \d+)?/g, '<span class="eq">$&</span>'); // each sum stays on one line
const { letter } = PICTURES, given = () => q.choices ? picked : Number(typed), answered = () => q.choices ? picked !== null : typed !== '';
function verdict() {
  if (told > 2) return `<p class="verdict">${PICTURES.answerIs(q)}</p>`;
  const right = PICTURES.isRight(q, given()), why = right ? '' : CHALLENGE.why(q, given());
  return `<p class="verdict ${right ? '' : 'again'}">${PICTURES.verdict(q, given())}</p>${why ? `<p class="slip">${why}</p>` : ''}`;
}
function question() {
  const pics = q.choices && q.choices[0].pic;
  const button = (c, i) => `<button data-pick="${i}" aria-pressed="${picked === i}" ${done ? 'disabled' : ''} class="${done && i === q.answer ? 'right' : done && i === picked ? 'wrong' : ''}">${c.pic ? `<b>${letter(i)}</b>${c.pic}` : c.text}</button>`;
  const slot = `<p class="sum small">${q.unit === '$' ? '$ ' : ''}<span class="slot">${done ? q.answer : typed}</span>${q.unit && q.unit !== '$' ? ` <span class="unit">${done ? PICTURES.unitOf(q.unit, q.answer) : q.unit}</span>` : ''}</p>`;
  const hints = !done && told ? `<ol class="hints" role="status">${q.hints.slice(0, told).map(h => `<li>${keepSums(h)}</li>`).join('')}</ol>` : '';
  const show = `<p class="story">${q.text}</p>
    ${q.picture && !done ? `<div class="picture ${pics && !q.strip ? 'above' : ''}">${q.picture}</div>` : ''}${pics ? `<div class="tiles ${q.strip || q.picture ? 'strip' : ''}">${q.choices.map(button).join('')}</div>` : ''}
    ${done ? `<div class="picture">${q.explain}</div>` : ''}${q.choices ? '' : slot}${hints}`;
  const check = `<button class="go" data-do="check" ${answered() ? '' : 'disabled'}>Check</button>`, hint = `<button class="tip" data-do="hint">${['Hint', 'One more hint', 'Show me how'][told]}</button>`;
  const act = done ? `<div role="status">${verdict()}<ol class="steps">${q.steps.map(s => `<li>${keepSums(s)}</li>`).join('')}</ol></div><button class="go" data-do="another">Next</button>`
    : pics ? `<div class="tap">${HERO}<p>Tap a picture.</p></div>${hint}${check}`
    : q.choices ? `<div class="options">${q.choices.map(button).join('')}</div>${hint}${check}`
    : `${hint}<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-key="${n}">${n}</button>`).join('')}<button class="small" data-key="clear">Clear</button><button data-key="0">0</button><button class="small" data-key="back">Delete</button>${check}</div>`;
  return `<div class="work sheet puzzle ${pics ? 'choose' : ''} ${done ? 'done' : ''}"><nav><button data-do="menu">返回</button><p>${kind.name} ${stars(kind)}</p><button data-do="another">换一题</button></nav>
    <section class="show" lang="en-AU">${show}</section><section class="do" lang="en-AU">${act}</section></div>`;
}
function render() { app.innerHTML = q ? question() : menu(); }
function another() { q = kind.make(Math.random); typed = ''; picked = null; done = false; told = 0; }

app.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const { kind: k, pick, key, do: action } = b.dataset;
  if (k) { kind = KINDS[k]; another(); }
  else if (pick) picked = Number(pick);
  else if (key) typed = key === 'clear' ? '' : key === 'back' ? typed.slice(0, -1) : (typed + key).slice(0, 3);
  else if (action === 'check') done = true;
  else if (action === 'hint') done = ++told > 2;
  else if (action === 'another') another();
  else if (action === 'menu') q = null;
  render();
  if (k || action && action !== 'hint') scrollTo(0, 0);
  // Drawing the page again drops the focus. Give it back to the same button for keyboards.
  const [name, value] = Object.entries(b.dataset)[0];
  app.querySelector(`[data-${name}="${value}"]`)?.focus({ preventScroll: true });
});
render();
