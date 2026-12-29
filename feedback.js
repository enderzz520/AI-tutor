// The same look for every answer: a green strip when it is right, then one sentence. After a mistake two sentences. The rest waits behind "Show me more".
// It works on the finished page, so a new kind of question gets it without doing anything.
const FEEDBACK = (() => {
  const LINES = '.slip, .steps li, .why li, .tip, .hint, .note p:not(.verdict)', CUT = /(?<=[.?!])\s+(?=[A-Z0-9“$]|<span class="eq">)/;
  // Where a sentence ends. A piece that would cut a tag in two stays whole.
  function sentences(html) {
    const parts = html.trim().split(CUT), whole = s => (s.match(/<\w/g) ?? []).length === (s.match(/<\//g) ?? []).length;
    return parts.every(whole) ? parts : [html.trim()];
  }
  // How many of each line stay: the first `most` sentences together, or the last ones
  function keep(counts, most, last) {
    const order = counts.map((n, i) => [n, i]), out = counts.map(() => 0);
    let left = most;
    for (const [n, i] of last ? order.reverse() : order) { out[i] = Math.min(n, left); left -= out[i]; }
    return out;
  }
  const inColour = html => html.replace(/“[^”<]{1,40}”/g, '<b class="eg">$&</b>');
  function fold(box) {
    const lines = box.matches('.hint') ? [box] : [...box.querySelectorAll(LINES)].filter(e => !e.querySelector('svg, img, button')), lesson = screen === 'lesson';
    const good = !!box.querySelector('.verdict.yes'), parts = lines.map(e => sentences(e.innerHTML)), counts = parts.map(p => p.length), most = good && !box.querySelector('.hint') || lesson && box.matches('.hint:not(.again)') && app.querySelector('.do-note') ? 1 : 2; // a lesson that also says how to move the pieces: one sentence next to it
    const room = box.closest('.do, .ask') ?? app, size = () => [room.offsetHeight, room.scrollHeight, document.scrollingElement.scrollHeight], high = size(), fits = () => size().every((n, i) => n <= high[i]), old = lines.map(e => e.innerHTML), stay = keep(counts, most, lesson); // in a lesson the last sentence says what to do
    lines.forEach((e, i) => { e.innerHTML = inColour(e.innerHTML); });
    if (!fits()) lines.forEach((e, i) => { e.innerHTML = old[i]; }); // bold words are wider
    if (counts.reduce((a, b) => a + b, 0) <= most) return;
    lines.forEach((e, i) => {
      if (!stay[i]) { e.classList.add('later'); return; }
      if (stay[i] === counts[i]) return;
      const at = lesson ? counts[i] - stay[i] : stay[i], [a, b] = [parts[i].slice(0, at), parts[i].slice(at)].map(p => inColour(p.join(' ')));
      e.innerHTML = lesson ? `<span class="later">${a} </span>${b}` : `${a}<span class="later"> ${b}</span>`;
    });
    box.classList.add('folded');
    // Beside the first line if there is room, else under the text. If that makes the page fuller than before, everything stays
    for (const [place, css] of [['afterbegin', 'beside'], ['beforeend', '']]) {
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
  return { sentences, keep, tidyUp };
})();

if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-show-me]');
  if (!b) return;
  b.closest('.folded').classList.remove('folded');
  b.remove();
  if (app.querySelector('.work.read')) moreText();
});
if (typeof module !== 'undefined') module.exports = { FEEDBACK };
