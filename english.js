// English questions and short texts in the daily practice. The questions come from language.js and reading.js, the rules are in core.js.
// The question's own words have a recording (ask-clips.js): Hear it plays it when the child taps it. The text itself, and the sentences, are not read aloud: the child has to read them.

// ---------- Questions about English ----------
// ask, then for spelling: write, type and fix (see spelling-page.js), then done
const languageStage = q => q.example || !q.write && MATHS_TRY.isDone(q) ? 'done' : !q.write || q.tap && q.given === undefined ? 'ask' : q.wrote || q.shown || q.by === 'keys' ? { type: 'type', fix: 'fix', ok: 'done' }[spellStage(q)] : 'write';
const exampleSays = '<p class="verdict">Look how this one is done.</p>';
const nextButton = q => `<button class="go" data-do="next">${q.example ? 'My turn' : 'Next'}</button>`;
const checkButton = ready => `<button class="go" data-do="check" ${ready ? '' : 'disabled'}>${checking() ? 'Next question' : 'Check'}</button>`;

function textFixView(q) {
  return `<div class="work lang kind-fix ${languageStage(q)}">${roadView()}<section class="show">${languageStage(q) === 'ask' ? HEAR_IT : ''}<p class="ask">${q.text}</p>${LANGUAGE_FIX.text(q)}</section>
    <section class="do">${LANGUAGE_FIX.side(q, q.example ? exampleSays : LANGUAGE_FIX.result(q))}${languageStage(q) === 'done' ? nextButton(q) : dontKnow()}</section></div>`;
}
// The question's words, in a recording of their own (ask-clips.js). A tap plays it; it never starts by itself.
const HEAR_IT = '<button class="hear" data-do="hear" aria-label="Hear it">Hear it</button>';
// The answer is typed with the letters on the screen (language-type.js).
function typedView(q) {
  const done = languageStage(q) === 'done', answer = q.choices[q.answer].text;
  const act = !done ? LANGUAGE_TYPE.note(q) + LANGUAGE_TRY.say(q) + checkButton(typed.trim()) + dontKnow() : `<div role="status">${q.example ? exampleSays : LANGUAGE_TYPE.good(q, q.given) ? '<p class="verdict">Yes, that is right.</p>' : LANGUAGE_TYPE.result(q)}<ul class="why">${q.steps.map(s => `<li>${s}</li>`).join('')}</ul></div>${nextButton(q)}`;
  return `<div class="work lang kind-${q.name} typing ${done ? 'done' : 'ask'}">${roadView()}
    <section class="show">${done ? '' : HEAR_IT}${tryLike(q)}<p class="ask">${q.text}</p>${LANGUAGE_TYPE.sentence(q, done ? `<b>${q.example ? answer : LANGUAGE_TYPE.shown(q)}</b>` : typed)}${done ? '' : LANGUAGE_TYPE.keys()}</section>
    <section class="do">${act}</section></div>`;
}
function languageView(q) {
  if (q.fix) return textFixView(q);
  if (q.type) return typedView(q);
  const stage = languageStage(q), asking = stage === 'ask', given = asking ? typed === '' ? null : Number(typed) : q.given, right = given === q.answer, lines = !q.sentence;
  const out = i => q.trying && i === q.missed; // the choice that was wrong the first time
  const pick = (c, i) => `<button data-pick="${i}" aria-pressed="${given === i}" ${asking && !out(i) ? '' : 'disabled'} class="${asking ? out(i) ? 'wrong' : '' : i === q.answer ? 'right' : i === given ? 'wrong' : ''}">${c.text}${c.name ? `<small>${c.name}</small>` : ''}</button>`;
  const why = `<ul class="why">${q.steps.map(s => `<li>${s}</li>`).join('')}</ul>`, says = (good, text) => `<p class="verdict ${good ? '' : 'again'}">${text}</p>`;
  const named = c => c.name ? `the ${c.name}` : `“${c.text}”`;
  if (stage === 'type') return lettersView(q, q.tap ? 'Now type the right word.' : 'Type the underlined word the right way.', LANGUAGE_TRY.say(q) + languageSentence(q, 'write', given), false);
  if (stage === 'fix') return fixView(q).replace('</div><button class="go"', `${q.steps.map(s => `<p class="tip">${s}</p>`).join('')}</div><button class="go"`); // the rule, too
  let ask = q.text, act, more = '';
  if (asking) act = `${LANGUAGE_TRY.say(q)}${q.tap || q.inside || lines ? q.trying ? '' : `<div class="tip">${art('hero-' + hero, 'class="hero"')}<p>${q.inside?.tip ?? (q.tap ? 'Tap a word.' : 'Tap a sentence.')}</p></div>` : `<div class="options">${q.choices.map(pick).join('')}</div>`}${checkButton(typed)}${dontKnow()}`;
  else if (stage === 'done' && q.write && !q.example) {
    if (strokes.length) ask = 'Look at your word. Is it the same?';
    more = `<p class="word">${q.write}</p>${pad(1, true)}`;
    act = `<div role="status">${says(q.ok, q.ok ? 'Yes, that is right.' : 'Now you have it.')}${why}</div>${nextButton(q)}`;
  }
  else if (stage === 'done') act = `<div role="status">${q.example ? exampleSays : right ? says(true, 'Yes, that is right.') : lines ? says(false, 'Not that one.') + `<p class="slip">${q.choices[given].slip}</p>`
    : says(false, q.inside?.told ?? `You chose ${named(q.choices[given])}. The answer is ${named(q.choices[q.answer])}.`) + (q.choices[given].slip ? `<p class="slip">${q.choices[given].slip}</p>` : '')}${why}</div>${nextButton(q)}`;
  else {
    const found = !q.tap || checking() ? '' : right ? says(true, 'Yes, you found it.') : says(false, `“${q.choices[given].text}” is right. The wrong word is “${q.choices[q.answer].text}”.`);
    if (q.tap) ask = 'Now write the right word.';
    more = tools('') + pad(1);
    act = `<div role="status">${found}</div>${typeButton(q)}${dontKnow()}`;
  }
  return `<div class="work lang kind-${q.name} ${stage}${lines && q.choices.some(c => c.text.length > 64) ? ' long' : ''}">${roadView()}
    <section class="show">${stage === 'ask' ? HEAR_IT : ''}${tryLike(q)}<p class="ask">${ask}</p>${q.picture ? `<div class="picture">${q.picture}</div>` : ''}${lines ? `<div class="lines">${q.choices.map(pick).join('')}</div>` : languageSentence(q, stage, given, pick)}${more}</section>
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
  if (q.inside || q.two) return LANGUAGE_5.sentence(q, pick, given, !asking);
  const word = asking ? given === null ? '' : q.choices[given].text : `<b>${answer}</b>`;
  return `<p class="paper ${q.sentence.length > 110 ? 'story' : ''}">${q.sentence.replace(/(\S*)___(\S*)/, `<span>$1<span class="slot">${word}</span>$2</span>`).replace(/\*(\w+)/, asking ? '<u>$1</u>' : `<u>$1</u> <b>(${answer})</b>`)}</p>`;
}
function checkLanguage(q) {
  if (!typed.trim()) return;
  if (q.type && LANGUAGE_TYPE.unsure(q, typed.trim())) { typed = ''; return; } // a word that we do not know: no mistake, the question shows its choices now
  const given = q.type ? typed.trim() : Number(typed), right = q.type ? LANGUAGE_TYPE.good(q, given) : given === q.answer, finding = Boolean(q.write);
  if (!right && !q.trying && !checking() && LANGUAGE_TRY.canTry(q)) { // a hint, and one more try. Only the first one goes into the records
    Object.assign(q, { trying: true, missed: given });
    typed = '';
    finish(false);
    return;
  }
  const second = q.trying;
  delete q.trying;
  q.given = given;
  if (finding) typed = ''; // the letters come next
  if (!second && !(right && finding)) finish(right); // finding the wrong word comes first, writing it counts
}
// The same for a word that was written and typed, see spellCheck
function tryWord(q, right) {
  if (right || q.tries.length > 1 || !LANGUAGE_TRY.canTry(q)) delete q.trying;
  else Object.assign(q, { trying: true, retry: 1 });
}

// ---------- Short texts ----------
// The text stays, only the question beside it changes. picked: a choice, a sentence, or the places tapped so far.
let picked = null;
const readDone = q => q.ok === true || !!q.done;
const isRead = q => q.kind === 'read' || q.kind === 'short', readOver = q => readDone(q) && (q.kind === 'read' || q.got.length === q.of); // a short read has two questions in one item
const freshPick = q => { const r = readQuestion(q); picked = r.order ? READING.places(r, q.missedAgain ?? q.missed) : null; };
const cap = s => s[0].toUpperCase() + s.slice(1), stop = s => /[.!?]$/.test(s) ? s : s + '.';

function readView(q) {
  const method = methodNow(q);
  if (method) return methodView(method);
  if (telling) return retellView(q);
  const held = state.session.items.filter(i => i.kind === 'read' && i.id === q.id && !readDone(i)).map(i => readQuestion(i).word).filter(Boolean); // no meaning yet for a word that a question still asks about
  return `<div class="work read">${roadView()}
    <div class="paper"><div class="listen" role="group" aria-label="Reading aloud"></div><div class="pane" tabindex="0" role="region" aria-label="The text" data-text="${q.id}">${READING.page(readQuestion(q).passage, !checking(), held)}</div><div class="meaning" role="status" hidden></div><button class="more" data-more>More ↓</button></div>
    <div class="side">${askView(q)}</div></div>`;
}
// Behind the Reading door the next text can come at once, without a way over the home page.
const readNext = item => `<button class="go" data-do="next">Next</button>${item.kind === 'read' && item.missedAgain === undefined && state.session.door === 'reading' && state.session.pos === state.session.items.length - 1 ? '<button data-do="another">Read another</button>' : ''}`;
function askView(item) {
  const q = readQuestion(item), done = readDone(item), { missed, missedAgain } = item, given = done ? item.given : picked, again = item.ok === false && !done, crossed = i => i === missed || i === missedAgain, right = done && READING.right(q, given);
  const ready = q.order ? !picked?.includes(null) : picked !== null;
  let give = '';
  if (q.choices) give = `<div class="options">${q.choices.map((c, i) => done && ![q.answer, given, missed].includes(i) ? '' : `<button data-choice="${i}" aria-pressed="${given === i}" ${done || crossed(i) ? 'disabled' : ''} class="${done && i === q.answer ? 'right' : done && i === given || crossed(i) ? 'wrong' : ''}">${cap(c.text)}</button>`).join('')}</div>`;
  else if (q.order) give = done ? `<ol class="options told">${q.answer.map(i => `<li>${q.order[i]}</li>`).join('')}</ol>`
    : `<p class="how">Tap them in order. Tap again to undo.</p>${READING.turns(q, picked, missedAgain ?? missed)}`;
  else if (!done) { const s = picked === null ? '' : READING.sentences(q.passage)[picked]; give = `<p class="tapped ${s ? '' : 'empty'}">${!s ? 'Tap a sentence in the text.' : /[“”]/.test(s) ? s : `“${s}”`}</p>`; }
  const says = right ? '<p class="verdict">Yes, that is right.</p>'
    : again ? `<p class="verdict again">Not yet.</p><p class="look">${READING.nudge(q, missed, missedAgain)}</p>`
    : !done ? '' : q.choices ? `<p class="verdict again">The answer is: ${stop(cap(q.choices[q.answer].text))}</p><p><span class="yours">You chose “${stop(cap(q.choices[given].text))}”</span> ${READING.told(q, given)}</p>`
    : `<p class="verdict again">${q.tap ? 'The answer is the yellow sentence.' : 'Here is the right order.'}</p>`;
  return `${checking() ? '' : `<div class="head"><p class="part">${item.again ? 'One more like it' : `Question ${(item.at ?? item.n) + 1} of ${item.of ?? textSize(item.id)}`}</p><span><button data-whole hidden><b>See the whole text</b><b>Back to the question</b></button>${done ? '' : '<button data-back hidden>Look back</button>'}</span></div>`}<section class="ask">${HEAR_IT}<p class="question">${q.text}</p>
    ${again ? `<div role="status" class="note">${says}</div>` : ''}${give}
    ${done ? `<div role="status" class="note">${says}<p>${q.steps.join(' ')}</p></div>` : ''}</section><button class="more" data-more="ask" hidden></button><div class="foot">${done ? readNext(item) : checkButton(ready) + dontKnow()}</div>`;
}
// Lights up sentences, and lets them be tapped when that is the question. scroll: bring the lit ones into view.
function markText(item, scroll) {
  const q = readQuestion(item), done = readDone(item), pane = app.querySelector('.pane'), on = Boolean(q.tap && !done);
  const lit = checking() || !done && item.missedAgain === undefined ? [] : done ? q.evidence : READING.hint(q);
  pane.classList.toggle('tapping', on);
  for (const s of pane.querySelectorAll('.s')) {
    const n = Number(s.dataset.s), mine = Boolean(q.tap) && (done ? item.given : picked) === n;
    s.classList.toggle('lit', lit.includes(n));
    s.classList.toggle('mine', mine);
    for (const [name, value] of [['role', 'button'], ['tabindex', 0], ['aria-pressed', mine]]) if (on) s.setAttribute(name, value); else s.removeAttribute(name);
  }
  if (!scroll) return;
  if (lit.length) showSpots([...pane.querySelectorAll('.lit')]); else if (item.missed !== undefined && !done) seekAnswer(item);
}
// Brings the part of the text with the answer into view. It does not say which sentence it is: the child reads that part again.
function seekAnswer(item) {
  const [first] = readQuestion(item).evidence, part = app.querySelector(`.pane [data-s="${first}"]`).closest('p, li, h1, h2');
  showSpots([part]);
}
function showSpots(list) {
  const pane = app.querySelector('.pane'), spots = list.map(s => s.getBoundingClientRect()), frame = pane.getBoundingClientRect();
  const top = Math.min(...spots.map(r => r.top)), bottom = Math.max(...spots.map(r => r.bottom));
  if (top >= frame.top && bottom <= frame.bottom) return;
  pane.scrollTop = READING.lineAt(pane, pane.scrollTop + top - frame.top - Math.max(16, (frame.height - (bottom - top)) / 2));
}
// The bar under the text goes down one page at a time, and back to the top from the end.
function moreText() {
  const pane = app.querySelector('.pane'), bar = app.querySelector('.paper .more');
  if (!pane) return;
  READING.fit(app.querySelector('.side'));
  bar.hidden = pane.scrollHeight <= pane.clientHeight + bar.offsetHeight;
  READING.whole(pane);
  const { now, of, says } = READING.pages(pane), looks = app.querySelectorAll('[data-back], [data-whole]');
  bar.textContent = says;
  bar.style.setProperty('--read', `${100 * now / of}%`);
  for (const b of looks) b.hidden = bar.hidden && !b.closest('.whole');
}
// After every new screen. before: { text, top }, where the text was on the last one.
function setUpText(before) {
  const pane = app.querySelector('.pane');
  helpWith(pane && current());
  if (!pane) return;
  if (before && before.text === pane.dataset.text) pane.scrollTop = before.top;
  pane.addEventListener('scroll', moreText, { passive: true });
  if (app.querySelector('.method')) markMethod(); else if (!telling) markText(current(), true);
  moreText();
}
// The first wrong answer gets a question to think about, the second one lights up where to look, and only the third one gets the answer. The first try is the one that counts.
function checkRead(item) {
  const q = readQuestion(item), right = READING.right(q, picked);
  if (checking()) { item.given = picked; finish(right); return; } // given: the parent page shows it
  if (item.ok === undefined) { item[right ? 'given' : 'missed'] = picked; answer(right); if (!right) freshPick(item); }
  else if (!right && item.missedAgain === undefined) { item.missedAgain = picked; freshPick(item); }
  else { item.given = picked; readAgain(state, item); }
}

document.addEventListener('click', e => {
  const b = e.target.closest('.typing [data-press]');
  if (!b || stroke || screen !== 'work') return;
  typed = LANGUAGE_TYPE.press(typed, b.dataset.press);
  app.querySelector('.typing .slot').textContent = typed;
  app.querySelector('[data-do=check]').disabled = !typed.trim();
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-choice], [data-turn], .tapping .s, [data-more], [data-back], [data-whole]');
  if (!b || stroke) return;
  if ('back' in b.dataset) { seekAnswer(current()); return; }
  if ('whole' in b.dataset) { b.closest('.read').classList.toggle('whole'); moreText(); return; } // held upright, the question can go away for a while: nearly the whole screen is text then
  const { choice, turn, s } = b.dataset;
  if ('more' in b.dataset) {
    READING.turnPage(app.querySelector(b.dataset.more ? '.ask' : '.pane'));
    return;
  }
  if (choice) picked = Number(choice);
  else if (s) picked = Number(s);
  else { const item = current(); picked = READING.turn(picked, Number(turn), READING.places(readQuestion(item), item.missedAgain ?? item.missed)); }
  const box = app.querySelector('.side'), top = box.querySelector('.ask').scrollTop;
  box.innerHTML = askView(current());
  box.querySelector('.ask').scrollTop = top;
  moreText();
  markText(current());
  if (s && app.querySelector('.read.whole')) { app.querySelector('.read').classList.remove('whole'); moreText(); showSpots([...app.querySelectorAll('.pane .mine')]); }
  const [name, value] = Object.entries(b.dataset)[0]; // drawing the question again drops the focus
  app.querySelector(`[data-${name}="${value}"]`)?.focus({ preventScroll: true });
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.tapping .s')) { e.preventDefault(); e.target.click(); } });
addEventListener('resize', moreText);
