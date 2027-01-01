// Five minutes in one go, once a week: one sentence, one picture, write for four minutes. No plan and no steps.
// Then the child looks back at one thing only, for a minute: where does every sentence stop? (Before round six it was ten minutes: those have no more.quick, and go on as they were.) The questions are in writing-burst-data.js, the paper, the keyboard and the clock in writing.js.
// It is kept in the list of the texts, always before the one that is still open, so that one stays the last. unit: the id of the question. more.spent: seconds on the clock
if (typeof module !== 'undefined') Object.assign(globalThis, require('./writing-burst-data.js'), { addDays: globalThis.addDays ?? require('./core.js').addDays });

const WRITE_BURST = (() => {
  const LIMIT = 240, LONG = 600, WEEK = 7; // seconds, LONG: one from before that. Days from one to the next
  const limit = p => p?.more?.quick ? LIMIT : LONG;
  const askOf = p => BURSTS.find(b => b.id === p?.unit), is = p => !!askOf(p);
  const openOne = pieces => pieces.find(p => is(p) && !p.date) ?? null;
  // Its turn: the first text is finished, and the last one was a week ago. A text that is still open does not matter, this one is small
  function due(pieces, today) {
    const last = pieces.findLast(p => is(p) && p.date);
    return !!openOne(pieces) || pieces.some(p => p.date && unitOf(p)) && (!last || addDays(last.date, WEEK) <= today);
  }
  // The first one that is not done, else the one from longest ago
  const nextAsk = pieces => { const last = b => pieces.findLastIndex(p => p.unit === b.id); return [...BURSTS].sort((a, b) => last(a) - last(b))[0].id; };
  function begin(pieces, now, rng) {
    const old = openOne(pieces); if (old) return old;
    const p = newPiece(nextAsk(pieces), now, rng), at = openPiece(pieces) ? pieces.length - 1 : pieces.length;
    p.more = { quick: true };
    pieces.splice(at, 0, p);
    return p;
  }
  const minutes = pieces => { const p = openOne(pieces), all = p ? limit(p) : LIMIT, left = p?.step === 4 ? 0 : all - (p?.more?.spent ?? 0); return Math.max(0, Math.ceil(left / 60)) + (all === LONG ? 2 : 1); };
  function finish(p, state, today) { p.step = 4; p.date = today; writingEntry(state, today).done = true; }

  // ---------- Where the sentences stop, in a typed text ----------
  // Every word with what stands around it: { text, gap: the space or line before it, stop: a mark at its end }
  const wordsIn = text => [...text.matchAll(/(\s*)(\S+)/g)].map(([, gap, w]) => ({ gap, text: w, stop: /[.!?…][”"’')\]]*$/.test(w) }));
  // Puts a full stop, or a question mark after a clear question, after the words that were tapped, and a capital letter after it
  const ASKS = /^(?:(?:what|where|why|who|how) (?:is|are|was|were|do|does|did|can|will)|(?:do|does|did|can|is|are|will|would|could) (?:you|we|he|she|they|it|i)) /i;
  function putIn(text, taps) {
    const all = wordsIn(text), asks = i => { let from = i; while (from && !all[from - 1].stop && !taps.has(from - 1)) from--; return ASKS.test(all.slice(from, i + 1).map(w => w.text).join(' ')); };
    return all.map((w, i) => { const before = i && taps.has(i - 1) && !all[i - 1].stop, now = before ? w.text.replace(/^([“"‘(]*)(\p{Ll})/u, (_, a, b) => a + b.toUpperCase()) : w.text; return w.gap + (taps.has(i) && !w.stop ? now.replace(/[,;:]?([”"’)]*)$/, `${asks(i) ? '?' : '.'}$1`) : now); }).join('');
  }
  // One place where a stop is still missing, as a few words, or ''. Only what the rules are sure of
  const missing = text => fixesOf(text, { least: 0 }).find(f => /^(?:run|nostop|long|comma|end)\b/.test(f.key))?.quote ?? '';

  // Words and capital letters that are surely wrong, one after the other, three at most. skip: what the child left
  const MOST = 3, slips = (text, skip = []) => fixesOf(text, { least: 0 }).filter(f => /^(?:typo|name|capital|i)\b/.test(f.key) && !skip.includes(f.key));

  const rules = { slips, LIMIT, limit, WEEK, askOf, is, openOne, due, nextAsk, begin, minutes, finish, wordsIn, putIn, missing };
  if (typeof document === 'undefined') return rules;

  // ---------- On the screen ----------
  let said = [], slip = null; // the words that the page has said, and the one on the screen
  let early = false, sub = '', taps = new Set(), hint = ''; // early: “I have finished” before the time was over. sub, taps, hint: looking back
  const go = (act, text, more = '') => `<button class="go" data-do="${act}" ${more}>${text}</button>`, plain = (act, text) => `<button data-do="${act}">${text}</button>`;
  const typedOne = p => p.more?.mode === 'type', scene = b => `<div class="scene"><svg viewBox="0 0 600 340" role="img" aria-label="${b.alt}">${b.art}</svg></div>`;
  const what = b => b.kind === 'story' ? 'Write the story.' : 'Tell us what you think, and why.', leftOf = p => limit(p) - (p.more?.spent ?? 0);
  const panel = (head, big, how, ...buttons) => { writerHeard = tidy(`${head} ${big} ${how}`.replace(/<[^>]*>/g, ' ')); return `${head ? `<p class="ask">${head}</p>` : ''}<div role="status"><p class="big">${big}</p>${how ? `<p class="how">${how}</p>` : ''}</div>${buttons.join('')}`; };
  const count = n => `${n} ${n === 1 ? 'stop' : 'stops'}`;

  function enter(p) {
    early = false; sub = 'mark'; taps = new Set(); hint = ''; said = []; slip = null;
    if (p.step === 4 && !typedOne(p)) showPage('stop-0'); else showPage(`page-${p.pages - 1}`);
  }
  const todo = (p, b) => leftOf(p) > 0 ? `${what(b)}<br>Keep going. Do not fix anything yet.` : 'Finish your sentence. Then tap “I have finished writing”.';
  function writeSide(p, b) {
    writerHeard = tidy(`${b.say} ${what(b)}`);
    const left = Math.ceil(leftOf(p) / 60), push = b.kind === 'story' ? 'What happens next?' : 'What is another reason?';
    return `<p class="ask topic">${b.say}</p>${early === 'little' ? '<p class="ask nudge" role="alert">Write a bit more first.</p>' : early ? `<p class="ask nudge" role="alert">You still have ${left} ${left === 1 ? 'minute' : 'minutes'}. ${push}</p>` : `<p class="how todo" id="todo">${todo(p, b)}</p>`}${typedOne(p) ? '' : `<p class="how"><b id="lines">${linesSay()}</b></p>`}${scene(b)}`;
  }
  function tapText(p, body) {
    return writer('paper-and-plan step-4 burst-back', `<aside>${body}</aside><section class="sheet-side"><div class="typed stops" lang="en">${wordsIn(p.more.text ?? '').map((w, i) => `${w.gap}<button data-do="stopHere" data-n="${i}" aria-pressed="${taps.has(i)}" ${sub === 'mark' ? '' : 'disabled'} class="${sub !== 'mark' && w.stop && !taps.has(i) ? 'there' : ''}">${w.text}</button>`).join('')}</div></section>`);
  }
  function backView(p) {
    if (sub === 'words') { return typeView(p, panel('Look back', slip.say, slip.quote ? `<q>${slip.quote}</q>` : '', go('burstWords', 'Go on'))); }
    if (typedOne(p)) {
      const words = wordsIn(p.more.text ?? ''), added = [...taps].filter(i => !words[i]?.stop).length, more = words.filter((w, i) => w.stop && !taps.has(i)).length;
      if (sub === 'mark') return tapText(p, panel('Look back', 'Read it out loud. Tap the last word of every sentence.', hint ? `Look at this part: <q>${hint}</q> Where does your voice stop?` : '', go('stopsDone', 'That is all')));
      return tapText(p, panel('Look back', `You found ${count(taps.size)}.`, `${more ? `The yellow ${more === 1 ? 'one is a stop' : 'ones are stops'}, too. ` : ''}${added ? `${added === 1 ? 'One of yours has' : `${added} of yours have`} no mark yet.` : ''}`, ...added ? [go('putStops', added === 1 ? 'Put the stop in' : 'Put the stops in'), plain('burstWords', 'Leave it like this')] : [go('burstWords', 'Go on')]));
    }
    const lines = linesNow(), n = marksIn();
    if (sub === 'mark') return WRITE_BETTER.markPaper(p, panel('Look back', 'Read it out loud. Circle every stop.', `Look for . and ? and ! <b id="tally">${tally()}</b>`, go('stopsDone', 'That is all')));
    if (sub === 'mend') return paperView(p, panel('Your green pen', 'Mend it on your paper.', 'Look for three things: a stop, a capital letter, and one word that looks wrong.', go('burstDone', 'I am finished')));
    const few = n * 3 < lines;
    return WRITE_BETTER.markPaper(p, panel('Look back', `You wrote ${lines} ${lines === 1 ? 'line' : 'lines'}. You found ${count(n)}.`, few ? 'Read it again. Where does your voice stop?' : 'Now look for small letters after a stop, and for words that look wrong.', go('greenPen', 'Look and mend'), plain('burstDone', 'I am finished')));
  }
  const marksIn = () => Object.keys(kept.pages).filter(n => n.startsWith('stop-')).reduce((n, name) => n + WRITE_BETTER.countMarks(kept.pages[name]), 0), tally = () => `You found ${marksIn()}.`;
  function view(p) {
    const b = askOf(p);
    if (p.step < 3) { writerHeard = tidy(`${b.say} ${what(b)}`); return writer('prompt burst', `<div class="middle">${scene(b)}<p class="big"><b>${b.say}</b><br>${what(b)}</p><p class="tip">You have ${limit(p) / 60} minutes. Just start, and keep going.</p>${go('burstStart', 'Start the clock')}</div>`); }
    if (p.step === 4) return backView(p);
    return !p.more?.mode && !pageNames().some(hasInk) ? modeView() : typing(p) ? typeView(p, writeSide(p, b)) : paperView(p, writeSide(p, b));
  }
  // After every line of the pen or every letter
  function changed() {
    const ready = app.querySelector('[data-ready]'), lines = document.getElementById('lines'), box = document.getElementById('tally'), side = document.getElementById('todo');
    if (ready) ready.disabled = !inkReady();
    if (lines) lines.textContent = linesSay();
    if (box) box.textContent = tally();
    if (side) side.innerHTML = todo(piece, askOf(piece));
  }
  // “I have finished writing”. Before the time is over the page asks once for more
  function step() {
    const p = piece;
    if (typing(p) ? fewWords(p.more.text ?? '') : linesNow() < LEAST_LINES) { early = 'little'; return; }
    if (leftOf(p) > 60 && early !== true) { early = true; return; }
    p.step = 4; enter(p);
  }
  const actions = {
    burstStart() { piece.step = 3; moreOf(piece).spent = 0; loadInk(); },
    stopHere({ n }) { const i = Number(n); if (!taps.delete(i)) taps.add(i); },
    stopsDone() {
      const p = piece, was = hint;
      if (typedOne(p) && !was) { hint = missing(putIn(p.more.text ?? '', taps)); if (hint) return; } // said once
      sub = 'found'; (p.more.count ??= {}).stop = typedOne(p) ? taps.size : marksIn();
    },
    putStops() { piece.more.text = keepText(putIn(piece.more.text ?? '', taps)); actions.burstWords(); },
    burstWords() { if (piece.more.quick) { actions.burstDone(); return; } /* one thing is enough */ slip = slips(piece.more.text ?? '', said)[0]; if (!slip || said.length >= MOST) { actions.burstDone(); return; } said.push(slip.key); sub = 'words'; }, // each is said once, mended or not
    greenPen() { sub = 'mend'; showPage(`page-${pageAt.split('-')[1]}`); },
    burstDone() { finish(piece, state, today()); cheer = 'written'; screen = 'start'; writingDone(); },
  };
  return { ...rules, view, enter, changed, step, actions };
})();

if (typeof module !== 'undefined') module.exports = WRITE_BURST;
else Object.assign(writingActions, WRITE_BURST.actions);
