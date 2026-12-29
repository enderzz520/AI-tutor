// The words in a drawing are never smaller than 14 px on the screen. The drawing takes the height it needs. For that the scratch paper gets smaller,
// then the empty space goes (tight), and then the paper waits behind a button and opens over the keys. tools/picture-text-check.js looks at every kind of question.
const PICTURE_SIZE = (() => {
  const LEAST = 14, SPARE = .2;
  const wordsIn = svg => Math.min(...[...svg.querySelectorAll('text')].map(t => { const m = t.getScreenCTM(); return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b); }), Infinity);
  const small = () => [...app.querySelectorAll('.picture > svg, .tiles svg')].some(s => wordsIn(s) < LEAST);
  const full = () => document.scrollingElement.scrollHeight > innerHeight + 1 || [...app.querySelectorAll('.show, .do')].some(e => e.scrollHeight > e.clientHeight + 1);
  // As high as its smallest word needs
  function grow() {
    const box = app.querySelector('.picture'), svg = box?.querySelector('svg');
    if (!svg) return;
    box.style.minHeight = '';
    const now = wordsIn(svg), { height } = box.getBoundingClientRect();
    if (now < LEAST) box.style.minHeight = `${Math.ceil(height * (LEAST + SPARE) / now)}px`;
  }
  function putAway() {
    const pad = app.querySelector('.work .pad'), side = app.querySelector('.work .do');
    if (!pad || pad.closest('.scratch')) return;
    const row = pad.previousElementSibling, paper = document.createElement('div');
    row.insertAdjacentHTML('beforebegin', '<button type="button" class="get-paper" data-paper>Scratch paper</button>');
    paper.className = 'scratch';
    paper.hidden = true;
    paper.append(row, pad);
    paper.insertAdjacentHTML('beforeend', '<button type="button" data-paper>Put the paper away</button>');
    side.append(paper);
    side.closest('.work').classList.add('paperless');
  }
  // A palm on the paper must not reach a button
  function near() {
    const pad = app.querySelector('.work .pad'), r = pad?.offsetHeight && pad.getBoundingClientRect();
    return !!r && [...app.querySelectorAll('.work button')].some(el => { const b = el.getBoundingClientRect(); return b.height && Math.max(b.left - r.right, r.left - b.right, b.top - r.bottom, r.top - b.bottom) < 23.5; });
  }
  function fit() {
    const work = screen === 'work' && innerWidth > 600 && app.querySelector('.work.made:not(.done)');
    if (!work) return;
    const bad = () => { grow(); return small() || full() || near(); }, beside = () => innerWidth > innerHeight && !!work.querySelector('.do > .pad'); // paper beside the drawing takes nothing from it
    work.classList.remove('tight');
    if (!bad()) return;
    work.classList.add('tight');
    if (bad() && !beside()) { putAway(); grow(); }
  }
  return { LEAST, fit, wordsIn };
})();
addEventListener('resize', PICTURE_SIZE.fit);
document.addEventListener('click', e => {
  if (!e.target.closest?.('[data-paper]') || stroke) return; // a palm must not press it while the pen is writing
  const paper = app.querySelector('.scratch');
  paper.hidden = !paper.hidden;
  if (!paper.hidden) drawPad();
});
