// The Writing door asks for much reading. On a child's page a line of help shows two sentences at most. The rest is behind "Show me more", and Hear it still says everything.
// It works on the finished page, like feedback.js, which also opens it again.
const SHORT = (() => {
  // The sentences that stay, and the rest. tail: a count that is kept up to date by its id, so it always stays
  function cut(html, most) {
    const [, text, tail] = /^([\s\S]*?)(\s*<b id=[\s\S]*)?$/.exec(html), parts = text.split(/(?<=[.?!])\s+(?=[A-Z“])|\s*<br>\s*/), rest = parts.slice(most).join('<br>'), whole = s => (s.match(/<\w+/g) ?? []).filter(t => t !== '<br').length === (s.match(/<\//g) ?? []).length;
    return rest && whole(rest) ? [parts.slice(0, most).join(' '), rest, tail ?? ''] : null;
  }
  function tidyUp() {
    const page = app.querySelector('.writer:not(.desk)');
    if (!page) return;
    let last = null;
    for (const p of page.querySelectorAll('.how:not(.look-panel *), .tip')) { // what to mend (look-panel) stays whole: half of it would lead the wrong way
      const now = cut(p.innerHTML, 2);
      if (now) { p.innerHTML = `${now[0]}<span class="later"> ${now[1]}</span>${now[2]}`; last = p; }
    }
    if (!last) return;
    page.classList.add('folded');
    last.insertAdjacentHTML('beforeend', '<br class="less"><button type="button" class="show-me" data-show-me>Show me more</button>');
  }
  return { cut, tidyUp };
})();
if (typeof module !== 'undefined') module.exports = SHORT;
