// The screen for a few sentences with mistakes: tap a wrong word, then type it right. Used by the daily practice and by language.html.
if (typeof module !== 'undefined' && typeof KEYBOARD === 'undefined') globalThis.KEYBOARD = require('./keyboard.js');
// The question comes from language-4.js. What the child did is kept on the question itself, so a half-done one goes on after a break:
//   found   how many of its mistakes are right now: a list of places in fix
//   open    the mistake that is being put right, or null
//   slips   wrong taps and wrong choices. One is allowed
//   wrongs  what they were, for the parent page
//   missed  wrong tries since the last mistake was found or put right
//   note    [good, text]: what to say about the last tap
// uncounted: the child is not told how many mistakes there are, and says when all are found (the button “That is all”)
const LANGUAGE_FIX = (() => {
  // By code of the mistake: where to look, and how to choose
  const LOOK = { s: 'Look for a word that is spelt wrong.', p: 'Look for a mark that is missing or wrong.', c: 'Look for a name without its capital letter.', v: 'Look for a word that does not fit its sentence.' };
  const HOW = { s: 'Say the word slowly. Which letters make each sound?', p: 'Read on to the next word. Does the sentence stop, go on, or ask something?', c: 'Every word in a name starts with a capital letter. The other letters are small.', v: 'Who does it, and when? Read the sentences around it.' };
  const bare = w => w.replace(/^“|[.,?!”]+$/g, ''), rightOf = f => f.choices[f.answer].text;
  const tidy = s => String(s ?? '').trim().replace(/\s+/g, ' ').replaceAll("'", '’').toLowerCase();
  const start = q => { q.found ??= []; q.open ??= null; q.slips ??= 0; q.missed ??= 0; return q; };
  const done = q => Boolean(q.example) || q.ok !== undefined;

  // typed: "w5" is word 5 of the text, "key:x" adds a letter, "back" rubs one out, "check" checks what was typed, "all" is “That is all”.
  // True when the last mistake is right now: then slips says how it went.
  function tap(q, typed) {
    start(q);
    const n = Number(typed.slice(1)), left = q.fix.findIndex((_, i) => !q.found.includes(i)); // left: the next one to find
    if (typed === 'all') {
      if (q.open !== null || left < 0) return q.open === null;
      q.slips++; q.missed++; (q.wrongs ??= []).push('That is all');
      if (q.missed < 3) q.note = [false, `Not yet. Something is still wrong. ${LOOK[q.fix[left].code]}`];
      else { q.open = left; q.missed = 0; q.note = [false, 'Not yet. Here is one that is wrong. How do we put it right?']; }
      return false;
    }
    if (typed === 'back') { q.input = (q.input ?? '').slice(0, -1); return false; }
    if (typed.startsWith('key:')) { q.input = (q.input ?? '') + typed.slice(4); return false; }
    if (typed !== 'check' && [...typed].length === 1) { q.input = (q.input ?? '') + typed; return false; }
    if (typed[0] === 'w' && /\d/.test(typed[1])) {
      const at = q.fix.findIndex(f => n >= f.at && n < f.at + f.words);
      if (q.open !== null || q.found.includes(at)) return false;
      if (at >= 0) { q.open = at; q.input = ''; q.missed = 0; q.note = [true, 'Yes, that is wrong. How do we put it right?']; return false; }
      q.slips++; q.missed++; (q.wrongs ??= []).push(bare(q.sentence.split(' ')[n]));
      const word = `“${bare(q.sentence.split(' ')[n])}” is right.`;
      if (left < 0) q.note = [false, word];
      else if (q.missed < 3) q.note = [false, `${word} ${q.missed === 1 ? 'Look again.' : LOOK[q.fix[left].code]}`];
      else { q.open = left; q.missed = 0; q.note = [false, `${word} Here is one that is wrong. How do we put it right?`]; }
      return false;
    }
    const f = q.fix[q.open];
    if (!f) return false;
    const ok = typed === 'check' ? tidy(q.input ?? '') === tidy(rightOf(f)) : n === f.answer;
    if (!ok) {
      q.slips++; q.missed++; (q.wrongs ??= []).push(`${f.shown} → ${typed === 'check' ? (q.input ?? '') || '（空）' : f.choices[n].text}`);
      if (q.missed < 2) { q.note = [false, `Not that one. ${HOW[f.code]}`]; q.input = ''; return false; }
    }
    q.note = ok ? [true, `Yes. ${f.why}`] : [false, `It is “${rightOf(f)}”. ${f.why}`];
    q.found.push(q.open); q.open = null; q.missed = 0; q.input = '';
    return !q.uncounted && q.found.length === q.fix.length;
  }

  // The text. A mistake of two words is two buttons, so it looks like the rest.
  function text(q) {
    start(q);
    const over = done(q), out = [];
    q.sentence.split(' ').forEach((w, i) => {
      const n = q.fix.findIndex(f => i >= f.at && i < f.at + f.words), f = q.fix[n];
      if (f && (over || q.found.includes(n))) { if (i === f.at) out.push(`<b>${rightOf(f)}</b>`); }
      else out.push(over ? w : `<button data-fix="w${i}" class="${f && q.open === n ? 'open' : ''}" ${q.open === null ? '' : 'disabled'}>${w}</button>`);
    });
    return `<p class="paper fixing">${out.join(' ')}</p>`;
  }
  const say = ([good, words]) => `<p class="verdict ${good ? '' : 'again'}">${words}</p>`;
  // What goes beside the text. says: the line at the top when all is done
  function side(q, says) {
    start(q);
    if (done(q)) return `<div role="status">${says}<ul class="why">${q.fix.map(f => `<li><s>${f.shown}</s> <b>${rightOf(f)}</b> ${f.why}</li>`).join('')}</ul></div>`;
    const f = q.fix[q.open], input = (q.input ?? '').replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]);
    const keys = f => `${KEYBOARD.letters('fix', { apostrophe: '’', below: `${['.', ',', '?', '!'].map(k => `<button data-fix="${k}" aria-label="${{ '.': 'full stop', ',': 'comma', '?': 'question mark', '!': 'exclamation mark' }[k]}">${k}</button>`).join('')}<button class="space" data-fix=" ">Space</button>` })}`;
    return `<p class="count">${q.found.length} ${q.uncounted ? '' : `of ${q.fix.length} `}put right</p><div role="status">${q.note ? say(q.note) : ''}</div>
      ${f ? `<p class="typed">${f.code === 'c' || f.code === 'p' ? 'Type the right mark.' : 'Type the word the right way.'} <span class="slot">${input}</span></p>${keys()}${'<button class="go" data-fix="check"' + (input.trim() ? '' : ' disabled') + '>Check</button>'}` : q.uncounted ? '<button class="go" data-fix="all">That is all</button>' : ''}`;
  }
  const good = q => q.slips <= 1;
  const result = q => good(q) ? say([true, 'Yes, the text is right now.']) : say([false, 'The text is right now. Here is why.']);
  return { tap, text, side, good, result };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_FIX;
