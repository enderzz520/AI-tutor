// English questions and short texts in the daily practice. The questions come from language.js and reading.js, the rules are in core.js.
// Nothing here is read aloud: the child has to read it.

// ---------- Questions about English ----------
// ask, then for spelling: write, type and fix (see spelling-page.js), then done
const languageStage = q => q.example || !q.write && q.ok !== undefined ? 'done' : !q.write || q.tap && q.given === undefined ? 'ask' : q.wrote || q.shown ? { type: 'type', fix: 'fix', ok: 'done' }[spellStage(q)] : 'write';
const exampleSays = '<p class="verdict">Look how this one is done.</p>';
const nextButton = q => `<button class="go" data-do="next">${q.example ? 'My turn' : 'Next'}</button>`;
const checkButton = ready => `<button class="go" data-do="check" ${ready ? '' : 'disabled'}>${checking() ? 'Next question' : 'Check'}</button>`;

function languageView(q) {
  const stage = languageStage(q), asking = stage === 'ask', given = asking ? typed === '' ? null : Number(typed) : q.given, right = given === q.answer, lines = !q.sentence;
  const pick = (c, i) => `<button data-pick="${i}" aria-pressed="${given === i}" ${asking ? '' : 'disabled'} class="${asking ? '' : i === q.answer ? 'right' : i === given ? 'wrong' : ''}">${c.text}${c.name ? `<small>${c.name}</small>` : ''}</button>`;
  const why = `<ul class="why">${q.steps.map(s => `<li>${s}</li>`).join('')}</ul>`, says = (good, text) => `<p class="verdict ${good ? '' : 'again'}">${text}</p>`;
  const named = c => c.name ? `the ${c.name}` : `“${c.text}”`;
  if (stage === 'type') return lettersView(q, 'Now type the right word.', languageSentence(q, 'write', given), false);
  if (stage === 'fix') return fixView(q);
  let ask = q.text, act, more = '';
  if (asking) act = `${q.tap || lines ? `<div class="tip">${art('hero-' + hero, 'class="hero"')}<p>${q.tap ? 'Tap a word.' : 'Tap a sentence.'}</p></div>` : `<div class="options">${q.choices.map(pick).join('')}</div>`}${checkButton(typed)}${dontKnow()}`;
  else if (stage === 'done' && q.write && !q.example) {
    if (strokes.length) ask = 'Look at your word. Is it the same?';
    more = `<p class="word">${q.write}</p>${pad(1, true)}`;
    act = `<div role="status">${says(q.ok, q.ok ? 'Yes, that is right.' : 'Now you have it.')}${why}</div>${nextButton(q)}`;
  }
  else if (stage === 'done') act = `<div role="status">${q.example ? exampleSays : right ? says(true, 'Yes, that is right.') : lines ? says(false, 'Not that one.') + `<p class="slip">${q.choices[given].slip}</p>`
    : says(false, `You chose ${named(q.choices[given])}. The answer is ${named(q.choices[q.answer])}.`) + (q.choices[given].slip ? `<p class="slip">${q.choices[given].slip}</p>` : '')}${why}</div>${nextButton(q)}`;
  else {
    const found = !q.tap || checking() ? '' : right ? says(true, 'Yes, you found it.') : says(false, `“${q.choices[given].text}” is right. The wrong word is “${q.choices[q.answer].text}”.`);
    if (q.tap) ask = 'Now write the right word.';
    more = tools('') + pad(1);
    act = `<div role="status">${found}</div>${typeButton(q)}${dontKnow()}`;
  }
  return `<div class="work lang kind-${q.name} ${stage}">${roadView()}
    <section class="show">${tryLike(q)}<p class="ask">${ask}</p>${q.picture ? `<div class="picture">${q.picture}</div>` : ''}${lines ? `<div class="lines">${q.choices.map(pick).join('')}</div>` : languageSentence(q, stage, given, pick)}${more}</section>
    <section class="do">${act}</section></div>`;
}
// The sentence: words to tap, a gap, or one word underlined. After the answer the right word is in it.
function languageSentence(q, stage, given, pick) {
  const asking = stage === 'ask', answer = q.choices[q.answer].text;
  if (q.tap || q.write) return `<p class="paper ${asking ? 'words' : ''}">${q.sentence.split(' ').map((w, i) => {
    const { text } = q.choices[i], tail = w.slice(text.length);
    if (asking) return pick({ text }, i) + tail;
    const shown = i !== q.answer ? text : !q.write ? `<b>${q.name === 'cap' ? text[0].toUpperCase() + text.slice(1) : text}</b>` : stage === 'write' ? `<u>${text}</u>` : `<b>${q.write}</b>`;
    return `<span>${shown}${tail}</span>`;
  }).join(' ')}</p>`;
  const word = asking ? given === null ? '' : q.choices[given].text : `<b>${answer}</b>`;
  return `<p class="paper">${q.sentence.replace(/(\S*)___(\S*)/, `<span>$1<span class="slot">${word}</span>$2</span>`).replace(/\*(\w+)/, asking ? '<u>$1</u>' : `<u>$1</u> <b>(${answer})</b>`)}</p>`;
}
function checkLanguage(q) {
  q.given = Number(typed);
  const right = q.given === q.answer;
  if (!right || !q.write) finish(right); // finding the wrong word comes first, writing it counts
}

// ---------- Short texts ----------
// The text stays, only the question beside it changes. picked: a choice, a sentence, or the places tapped so far.
let picked = null;
const readDone = q => q.ok === true || !!q.done;
const freshPick = q => { picked = readQuestion(q).order ? [] : null; };
const cap = s => s[0].toUpperCase() + s.slice(1), stop = s => /[.!?]$/.test(s) ? s : s + '.';

function readView(q) {
  return `<div class="work read">${roadView()}
    <div class="paper"><div class="pane" tabindex="0" role="region" aria-label="The text" data-text="${q.id}">${READING.page(readQuestion(q).passage)}</div><button class="more" data-more>More ↓</button></div>
    <section class="ask">${askView(q)}</section></div>`;
}
function askView(item) {
  const q = readQuestion(item), done = readDone(item), { missed } = item, given = done ? item.given : picked, again = item.ok === false && !done, right = done && READING.right(q, given);
  const ready = q.order ? picked?.length === q.order.length : picked !== null;
  let give = '';
  if (q.choices) give = `<div class="options">${q.choices.map((c, i) => done && ![q.answer, given, missed].includes(i) ? '' : `<button data-choice="${i}" aria-pressed="${given === i}" ${done || missed === i ? 'disabled' : ''} class="${done && i === q.answer ? 'right' : done && i === given || missed === i ? 'wrong' : ''}">${cap(c.text)}</button>`).join('')}</div>`;
  else if (q.order) give = done ? `<ol class="options told">${q.answer.map(i => `<li>${q.order[i]}</li>`).join('')}</ol>`
    : `<p class="how">Tap them in order. Tap again to undo.</p><div class="options turns">${q.order.map((s, i) => `<button data-turn="${i}" aria-pressed="${picked.includes(i)}"><span class="turn">${picked.includes(i) ? picked.indexOf(i) + 1 : ''}</span>${s}</button>`).join('')}</div>`;
  else if (!done) { const s = picked === null ? '' : READING.sentences(q.passage)[picked]; give = `<p class="tapped ${s ? '' : 'empty'}">${!s ? 'Tap a sentence in the text.' : /[“”]/.test(s) ? s : `“${s}”`}</p>`; }
  const says = right ? '<p class="verdict">Yes, that is right.</p>'
    : again ? `<p class="verdict again">Not yet.</p><p class="look">${q.tap ? 'The answer is in the yellow part. Read it, then tap one sentence.' : 'Read the yellow part again. Then have another go.'}</p>`
    : !done ? '' : q.choices ? `<p class="verdict again">The answer is: ${stop(cap(q.choices[q.answer].text))}</p><p>You chose “${stop(cap(q.choices[given].text))}” ${q.choices[given].why}</p>`
    : `<p class="verdict again">${q.tap ? 'The answer is the yellow sentence.' : 'Here is the right order.'}</p>`;
  return `${checking() ? '' : `<p class="part">Question ${item.n + 1} of ${TEXTS[item.id][1]}</p>`}<p class="question">${q.text}</p>
    ${again ? `<div role="status" class="note">${says}</div>` : ''}${give}
    ${done ? `<div role="status" class="note">${says}<p>${q.steps.join(' ')}</p></div><button class="go" data-do="next">Next</button>` : checkButton(ready) + dontKnow()}`;
}
// Lights up sentences, and lets them be tapped when that is the question. scroll: bring the lit ones into view.
function markText(item, scroll) {
  const q = readQuestion(item), done = readDone(item), pane = app.querySelector('.pane'), on = Boolean(q.tap && !done);
  const lit = checking() || item.ok === undefined ? [] : done ? q.evidence : READING.hint(q);
  pane.classList.toggle('tapping', on);
  for (const s of pane.querySelectorAll('.s')) {
    const n = Number(s.dataset.s), mine = Boolean(q.tap) && (done ? item.given : picked) === n;
    s.classList.toggle('lit', lit.includes(n));
    s.classList.toggle('mine', mine);
    for (const [name, value] of [['role', 'button'], ['tabindex', 0], ['aria-pressed', mine]]) if (on) s.setAttribute(name, value); else s.removeAttribute(name);
  }
  if (!scroll || !lit.length) return;
  const spots = [...pane.querySelectorAll('.lit')].map(s => s.getBoundingClientRect()), frame = pane.getBoundingClientRect();
  const top = Math.min(...spots.map(r => r.top)), bottom = Math.max(...spots.map(r => r.bottom));
  if (top >= frame.top && bottom <= frame.bottom) return;
  pane.scrollTop += top - frame.top - Math.max(16, (frame.height - (bottom - top)) / 2);
}
// The bar under the text goes down one page at a time, and back to the top from the end.
const atEnd = pane => pane.scrollTop + pane.clientHeight > pane.scrollHeight - 24;
function moreText() {
  const pane = app.querySelector('.pane'), bar = app.querySelector('.more');
  if (!pane) return;
  bar.hidden = pane.scrollHeight <= pane.clientHeight + bar.offsetHeight;
  bar.textContent = atEnd(pane) ? 'Back to the top ↑' : 'More ↓';
}
// After every new screen. before: { text, top }, where the text was on the last one.
function setUpText(before) {
  const pane = app.querySelector('.pane');
  if (!pane) return;
  if (before && before.text === pane.dataset.text) pane.scrollTop = before.top;
  pane.addEventListener('scroll', moreText, { passive: true });
  markText(current(), true);
  moreText();
}
function checkRead(item) {
  const q = readQuestion(item), right = READING.right(q, picked);
  if (checking()) { finish(right); return; }
  if (item.ok === undefined) { item[right ? 'given' : 'missed'] = picked; answer(right); if (!right) freshPick(item); }
  else { item.given = picked; readAgain(state, item); }
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-choice], [data-turn], .tapping .s, [data-more]');
  if (!b || stroke) return;
  const { choice, turn, s } = b.dataset;
  if ('more' in b.dataset) {
    const pane = app.querySelector('.pane');
    pane.scrollTo({ top: atEnd(pane) ? 0 : pane.scrollTop + pane.clientHeight * .8, behavior: 'smooth' });
    return;
  }
  if (choice) picked = Number(choice);
  else if (s) picked = Number(s);
  else { const n = Number(turn); picked = picked.includes(n) ? picked.slice(0, picked.indexOf(n)) : [...picked, n]; }
  const box = app.querySelector('.ask'), top = box.scrollTop;
  box.innerHTML = askView(current());
  box.scrollTop = top;
  markText(current());
  const [name, value] = Object.entries(b.dataset)[0]; // drawing the question again drops the focus
  app.querySelector(`[data-${name}="${value}"]`)?.focus({ preventScroll: true });
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.tapping .s')) { e.preventDefault(); e.target.click(); } });
addEventListener('resize', moreText);
