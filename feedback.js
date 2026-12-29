// The same look for every answer: a green strip when it is right, then one sentence. After a mistake two sentences. The rest waits behind "Show me more".
// It works on the finished page, so a new kind of question gets it without doing anything.
const FEEDBACK = (() => {
  const LINES = '.slip, .steps li, .why li, .tip, .hint, .note p:not(.verdict)', CUT = /(?<=[.?!])\s+(?=[A-Z0-9“$]|<span class="eq">)/;
  // Where a sentence ends. A piece that would cut a tag in two stays whole.
  function sentences(html) {
    const parts = html.trim().split(CUT), whole = s => (s.match(/<\w/g) ?? []).length === (s.match(/<\//g) ?? []).length;
    return parts.every(whole) ? parts : [html.trim()];
  }
  // How many of each line stay: the first `most` sentences together
  function keep(counts, most) {
    let left = most;
    return counts.map(n => { const stay = Math.min(n, left); left -= stay; return stay; });
  }
  // Which sentences of a hint in a lesson stay. toDo: the ones that say what to do, counted from the end (SAYS_TO_DO in lessons.js). They all stay, then the ones after them, then the ones before
  function keepToDo(count, most, toDo = [1]) {
    const stay = toDo.map(n => count - n).filter(i => i >= 0);
    for (let i = stay.at(-1) + 1; stay.length < most && i < count; i++) stay.push(i);
    for (let i = count - 1; stay.length < most && i >= 0; i--) if (!stay.includes(i)) stay.push(i);
    return stay.sort((a, b) => a - b);
  }
  const inColour = html => html.replace(/“[^”<]{1,40}”/g, '<b class="eg">$&</b>');
  function fold(box) {
    const lines = box.matches('.hint') ? [box] : [...box.querySelectorAll(LINES)].filter(e => !e.querySelector('svg, img, button')), lesson = screen === 'lesson';
    const good = !!box.querySelector('.verdict.yes'), parts = lines.map(e => sentences(e.innerHTML)), counts = parts.map(p => p.length), task = lesson && box.matches('.hint:not(.again)'), most = good && !box.querySelector('.hint') || task ? 1 : 2; // task: a lesson says what to do now. One sentence, the voice says the rest
    const room = box.closest('.do, .ask') ?? app, size = () => [room.offsetHeight, room.scrollHeight, document.scrollingElement.scrollHeight], high = size(), fits = () => size().every((n, i) => n <= high[i]), old = lines.map(e => e.innerHTML), stay = keep(counts, most), mine = lesson && box.matches('.hint') ? keepToDo(counts[0], most, SAYS_TO_DO[taught.sayId()]) : null;
    if (task && noVoice) return; // nobody reads it out
    lines.forEach((e, i) => { e.innerHTML = inColour(e.innerHTML); });
    if (!fits()) lines.forEach((e, i) => { e.innerHTML = old[i]; }); // bold words are wider
    if ((mine ?? { length: most }).length >= counts.reduce((a, b) => a + b, 0)) return;
    lines.forEach((e, i) => {
      if (!stay[i]) { e.classList.add('later'); return; }
      if (stay[i] === counts[i]) return;
      if (mine) { e.innerHTML = parts[i].map((s, n) => mine.includes(n) ? inColour(s) : `<span class="later">${inColour(s)} </span>`).join(' '); return; }
      const [a, b] = [parts[i].slice(0, stay[i]), parts[i].slice(stay[i])].map(p => inColour(p.join(' ')));
      e.innerHTML = `${a}<span class="later"> ${b}</span>`;
    });
    box.classList.add('folded');
    if (task) return; // “Hear it again” is there for the rest
    // Under the text if there is room, else beside the first line. If that makes the page fuller than before, everything stays
    for (const [place, css] of [['beforeend', ''], ['afterbegin', 'beside']]) {
      if (css && !box.querySelector('.verdict')) continue;
      const tall = box.querySelector('.verdict')?.offsetHeight;
      box.insertAdjacentHTML(place, `<button type="button" class="show-me ${css}" data-show-me>Show me more</button>`);
      if (fits() && (!css || box.querySelector('.verdict').offsetHeight <= tall)) return;
      box.querySelector('.show-me').remove();
    }
    box.classList.remove('folded');
    lines.forEach((e, i) => { e.classList.remove('later'); e.innerHTML = old[i]; });
  }
  function tidyUp() {
    if (!['work', 'lesson'].includes(screen)) return;
    for (const v of app.querySelectorAll('.verdict:not(.again)')) if (/^Yes\b/.test(v.textContent)) v.classList.add('yes');
    if (screen === 'work' && (current().example || current().told > 2)) return; // an example is there to be read, and "Show me how" was asked for
    for (const box of app.querySelectorAll('.do [role=status], .note[role=status], .hint[role=status]')) fold(box);
  }
  return { sentences, keep, keepToDo, tidyUp };
})();

if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-show-me]');
  if (!b) return;
  b.closest('.folded').classList.remove('folded');
  b.remove();
  if (app.querySelector('.work.read')) moreText();
});
if (typeof module !== 'undefined') module.exports = { FEEDBACK };
