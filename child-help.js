// Small helps for a child who works alone: every page can be heard, "where to start" has two places to rest,
// a row of dots for how far it is, a friend who says who it is, and the answer box that calls when the working is on the scratch paper.
const CHILD_HELP = (() => {
  const EAR = '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M4 14H14L26 4V36L14 26H4Z" fill="currentColor"/><path d="M32 13Q37 20 32 27M38 8Q46 20 38 32" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
  const SIGNS = { '+': 'plus', '−': 'take away', '×': 'times', '÷': 'shared between' };
  // "4 + 6 = ?" is "What is 4 plus 6?"
  function saySum(text) {
    const words = tidy(text).replace(/[+−×÷]/g, s => ` ${SIGNS[s]} `), ask = /=\s*\?$/.test(words) ? `What is ${words.replace(/=\s*\?$/, '')}?` : words.replace(/\?/g, ' what number ').replace(/=/g, ' equals ') + '?';
    return ask.replace(/\s+/g, ' ').replace(/ \?/g, '?').trim();
  }
  // Only while we look for the starting place: a sum, and the question about a text. The text itself stays silent: reading it is what is asked.
  const startLine = (q, text) => q.kind === 'math' ? saySum(q.text) : q.kind === 'read' ? tidy([text.text, ...(text.choices ?? text.order ?? []).map(c => c.text ?? c)].map(s => /[.?!]$/.test(s) ? s : s + '.').join(' ')) : '';

  // ---------- Two rests in "where to start" ----------
  const PART = 6, PARTS = ['One part', 'Two parts'];
  // Which rest is due: 0 none, 1 or 2. seen: the last one that was taken
  const restDue = (done, seen, midText) => { const n = Math.min(Math.floor(done / PART), PARTS.length); return !midText && n > seen ? n : 0; };

  // ---------- Dots ----------
  const dots = (done, all) => `<span class="road-dots">${Array.from({ length: all }, (_, i) => `<i class="${i < done ? 'did' : i === done ? 'here' : ''}"></i>`).join('')}</span>`;
  return { EAR, saySum, startLine, restDue, dots, PART, PARTS };
})();
if (typeof module !== 'undefined') module.exports = { CHILD_HELP };

const roadDots = (done, left) => CHILD_HELP.dots(done, done + Math.max(left, 0));

const restNow = q => checking() && !q.teach && q.ok === undefined ? CHILD_HELP.restDue(state.session.pos, state.session.rested ?? 0, q.kind === 'read' && state.session.items[state.session.pos - 1]?.id === q.id) : 0;
const restView = n => work(`<div class="rest">${art('hero-' + hero)}${art('buddy-pebble')}</div>`, `<h1>${CHILD_HELP.PARTS[n - 1]} done!</h1>${didWell()}<p class="big">${moreToGo()}</p>
  <button class="go" data-do="restOver">Next part</button><button data-do="home">Have a rest</button><p class="tip">We will keep your place today.</p>`, 'resting');
// One thing from this part that was really right. Nothing when there was none. While finding the start: only how many were done, never right or wrong
const didWell = () => {
  const items = state.session.items.slice(0, state.session.pos).slice(-CHILD_HELP.PART);
  if (checking()) {
    const n = items.filter(q => q && !q.example && !q.teach && q.ok !== undefined).length;
    return n ? `<p class="well">${n} question${n === 1 ? '' : 's'} done.</p>` : '';
  }
  const said = GROWTH.did(items)[0];
  return said ? `<p class="well">${GROWTH.STAR(true)}${said}</p>` : '';
};
const moreToGo = () => { const n = checkLeft(state); return n > 2 ? `About ${n} more today.` : 'Nearly done for today.'; };
// Three times "I don't know yet" in a row: easier questions come now (recordPlacement in core.js), and the child hears that, once
const easierNow = q => checking() && state.session.low && !state.session.lowSaid && q.ok === undefined;
const easierView = () => work(`<div class="rest">${art('hero-' + hero)}${art('buddy-pebble')}</div>`, `<h1>Those were hard.</h1><p class="big">Now some easier ones. ${moreToGo()}</p>
  <button class="go" data-do="restOver">Go on</button><button data-do="home">Have a rest</button>`, 'resting');
const helpActions = {
  restOver() { state.session.lowSaid ||= state.session.low; state.session.rested = CHILD_HELP.restDue(state.session.pos, 0); },
  hearPage() { say([hearPage()], 0.85); },
};
const hearNow = q => hearLine(q) || (checking() ? CHILD_HELP.startLine(q, q.kind === 'read' && readQuestion(q)) : '');
// What a page says, from what is on it
const HEARD = '.home .card h1, .home .card p, .grown h2, .grown li, .weekly h1, .weekly .big, .lessons h1, .lessons header p, .lesson-cards b, .resting h1, .resting .well, .resting .big, .resting .tip';
const hearPage = () => [...app.querySelectorAll(HEARD)].map(e => tidy(e.textContent)).map(s => /[.?!]$/.test(s) ? s : s + '.').join(' ');

// After every new screen
function helpOnPage() {
  const ear = cls => `<button type="button" class="hear ${cls}" data-do="hearPage" aria-label="Hear it">${CHILD_HELP.EAR}</button>`;
  if (voice()) {
    app.querySelector('.home header.card, .lessons header.card')?.insertAdjacentHTML('afterbegin', ear('page-ear'));
    app.querySelector(':is(.resting, .weekly) .do')?.insertAdjacentHTML('afterbegin', ear('page-ear'));
    if (checking() && current().kind === 'read') app.querySelector('.ask .question')?.insertAdjacentHTML('beforebegin', '<button type="button" class="hear ask-ear" data-do="hear" aria-label="Hear it">Hear the question</button>');
  }
}

if (typeof document !== 'undefined') {
  if (window.speechSynthesis?.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => { if (['start', 'lessons'].includes(screen) && !app.querySelector('.page-ear')) helpOnPage(); }); // voices can arrive late
  // A friend says who it is, in the place of the first line, for a few seconds
  let quiet;
  document.addEventListener('click', e => {
    const id = e.target.closest?.('[data-hero]')?.dataset.hero, line = id && app.querySelector('.home .card p');
    if (!line) return;
    const was = line.dataset.was ??= line.textContent, words = `I am ${HEROES[id]}. I walk with you while you work.`;
    line.textContent = words;
    say([words], 0.85);
    clearTimeout(quiet);
    quiet = setTimeout(() => { line.textContent = was; }, 5000);
  });
  // The working is on the scratch paper, and the answer box is still empty: the box calls
  const call = () => setTimeout(() => {
    if (screen !== 'work' || !['math', 'think', 'made', 'challenge'].includes(current().kind) || current().ok !== undefined) return;
    const boxes = app.querySelectorAll('.show .slot.blank').length ? app.querySelectorAll('.show .slot.blank') : app.querySelectorAll('.do .options, .tiles');
    for (const box of boxes) box.classList.toggle('calls', strokes.length > 0 && !typed);
  });
  for (const type of ['pointerup', 'click']) document.addEventListener(type, call);
}
