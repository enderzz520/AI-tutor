// More screens for reading aloud and reading words (read-aloud-page.js): the page listens in the only way it can, by asking what the child read.
// Three words that can only be heard, a word that is built from its sounds, the light on the words of a hard line, and three lines of a short text.

// ---------- Which one did you read? ----------
// ears: { how, words, order, heard, pick, over, turn }. turn: 0, and 1 for the second time with a silly word.
// words: the right one first. pick: its place in order, or -1 for "I'm not sure"
const newEars = ({ how, words }) => ({ how, words, order: [0, 1, 2].map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), heard: [], pick: null });
const EARS_ASK = { ends: 'Which one rhymes with your word?', starts: 'Which one starts like your word?', two: 'Which one starts with the same two sounds?', same: 'Which one is your word?' };
const EARS_SAY = { ends: 'rhymes with', starts: 'starts like', two: 'starts with the same two sounds as' };
const earButtons = ({ words, order, pick, over }) => `<div class="ears">${order.map((w, i) => `<button data-ear="${i}" aria-pressed="${pick === i}" aria-label="${over ? words[w] : `Word ${i + 1}`}" ${over ? 'disabled' : ''} class="${!over ? '' : w === 0 ? 'right' : pick === i ? 'wrong' : ''}">${over ? words[w] : `${CHILD_HELP.EAR}<b>${i + 1}</b>`}</button>`).join('')}</div>`;
const earDo = ({ heard, pick }) => `<p class="tip">Tap each one and listen. Then choose.</p><button class="go" data-do="earCheck" ${heard.length === 3 && pick !== null ? '' : 'disabled'}>Check</button><button data-do="earUnsure">I’m not sure</button>`;
const earRight = ({ order, pick }) => order[pick] === 0;
const bitRow = parts => parts.length > 1 ? `<p class="bits">${parts.map(p => `<b>${p}</b>`).join('')}</p>` : '';
function earView(q) {
  const [word, , teach] = q.words[q.got.length], { ears } = q, { how, words, over } = ears, ok = over && earRight(ears), count = teach ? '<p class="count">One more with this sound</p>' : '';
  if (!over) return spellWork('decode ear', `${count || (ears.turn ? '<p class="count">Now three other words</p>' : '')}<p class="word">${word}</p><p class="ask">${EARS_ASK[how]}</p>${earButtons(ears)}`, earDo(ears));
  return spellWork('decode ear', `${count}<p class="word">${word}</p>${ok ? '' : bitRow(READ_OUT.apart(word).parts)}${earButtons(ears)}`,
    `<div role="status"><p class="verdict ${ok ? '' : 'again'}">${ok ? 'Yes, that is right.' : 'Not yet.'}</p><p class="tip">${word} ${EARS_SAY[how]} ${words[0]}.</p>${ok ? '' : '<p class="tip">Point to each part and say it. Then say them all together, fast.</p>'}</div>${onward('earNext', ok ? 'Next' : 'I said it again')}`);
}

// ---------- After a piece was read aloud: three of its words ----------
// q.quiz: { words, got, said, ears }. As with a silly word: the child reads it first, then hears three and chooses. It comes whatever the child said about hard words
function startQuiz(q) {
  if (noVoice || !voice()) { q.step = 'look'; q.round = 1; return; } // nothing can be heard here
  q.step = 'quiz'; q.quiz = { words: READ_OUT.quizWords(q.id, state), got: [] };
}
function quizView(q) {
  const { words, got, ears } = q.quiz, word = words[got.length], count = `<p class="count">${PIECE_ASKS[q.id]?.some(([w]) => w === word) ? '' : 'From last time: '}Word ${got.length + 1} of ${words.length}</p>`, big = `<p class="word">${word}</p>`;
  if (!ears) return spellWork('decode', `${count}${big}<p class="ask">Read this word aloud.</p>`, `<p class="tip">Say it first. Then listen for it.</p>${onward('quizSaid', 'I said it')}`);
  if (!ears.over) return spellWork('decode ear', `${count}${big}<p class="ask">${EARS_ASK.same}</p>${earButtons(ears)}`, earDo(ears));
  const ok = earRight(ears), { parts } = READ_OUT.apart(word);
  return spellWork('decode ear', `${count}${big}${ok ? '' : bitRow(parts)}${earButtons(ears)}`, `<div role="status"><p class="verdict ${ok ? '' : 'again'}">${ok ? 'Yes, that is right.' : 'Not yet.'}</p>${ok ? '' : `<p class="tip">${parts.length > 1 ? 'Point to each part and say it. Then say them all together, fast.' : 'Look at the whole word. Hear it, then say it.'}</p>`}</div>${onward('earNext', ok ? 'Next' : 'I said it again')}`);
}
// Where the three words to hear are kept: in the word that grows, in the check of a piece, or in the question itself
const earHome = q => q.step === 'quiz' ? q.quiz : READ_OUT.onLadder(q) ? q.ladder : q;

// ---------- A word that grows: s-t-o-p, stop, stopping ----------
// ladder: { group, step: 0 sounds, 1 the word, 2 the long word, 3 which one was it, touched, ears, right, done }
function ladderView(q) {
  const l = q.ladder, { parts, word, long } = LADDERS[l.group], count = `<p class="count">${['Say each part', 'Say them fast', 'Now the word grows', 'Now the word grows'][l.step]}</p>`, touched = l.touched ?? [],
    grown = word.endsWith('e') && !long[0].endsWith('e') ? [`${word.slice(0, -1)}<i>e</i>`, long[1]] : long; // cute, er: the silent e is faint, so that nobody reads cut-er
  if (l.step === 0) return spellWork('decode ladder', `${count}<div class="bits">${parts.map((p, i) => `<button data-rung="${i}" aria-pressed="${touched.includes(i)}">${p}</button>`).join('')}</div>`, `<p class="tip">Tap each part and say it.</p><button class="go" data-do="ladderUp" ${touched.length === parts.length ? '' : 'disabled'}>I said them all</button>`);
  if (l.step === 1) return spellWork('decode ladder', `${count}${bitRow(parts)}<p class="word">${word}</p>`, `<p class="tip">Slide the sounds together. Do not stop in between.</p>${onward('ladderUp', 'I said it')}`);
  if (l.step === 2) return spellWork('decode ladder', `${count}<p class="ask">You read <b>${word}</b>.</p><p class="word">${long.join('')}</p>${bitRow(grown)}`, `<p class="tip">Read the long word out loud.</p>${onward('ladderUp', 'I said it')}`);
  const { ears } = l, ok = ears.over && earRight(ears);
  if (!ears.over) return spellWork('decode ladder ear', `${count}<p class="word">${long.join('')}</p><p class="ask">${EARS_ASK.same}</p>${earButtons(ears)}`, earDo(ears));
  return spellWork('decode ladder ear', `${count}<p class="word">${long.join('')}</p>${bitRow(grown)}${earButtons(ears)}`, `<div role="status"><p class="verdict ${ok ? '' : 'again'}">${ok ? 'Yes, that is right.' : 'Not yet.'}</p><p class="tip">${ok ? `${word}, ${long.join('')}. You read both.` : `First ${word}, then ${long[1]}. Now say it all together.`}</p></div>${onward('earNext', ok ? 'Next' : 'I said it again')}`);
}

// ---------- A hard line, slowly, with a light on each word ----------
const lightWords = line => { let n = 0; return line.replace(/[\p{L}’-]*\p{L}/gu, w => `<span data-lit="${n++}">${w}</span>`); };
const SLOWLY = .55;
let lights = [];
function light(n) { for (const w of app.querySelectorAll('[data-lit]')) w.classList.toggle('lit', Number(w.dataset.lit) === n); }
function noLight() { lights.forEach(clearTimeout); lights = []; light(-1); }
// Guessed from the length of the words. The voice says where it is on most iPads, and then the guess stops
function showLight(line, from = 0, rate = SLOWLY) {
  noLight();
  if (noVoice) return;
  let at = 0;
  READ_OUT.wordTimes(line, rate).forEach((s, i) => { if (i >= from) { lights.push(setTimeout(() => light(i), at * 1000)); at += s; } });
  lights.push(setTimeout(noLight, at * 1000 + 300));
}
function sayLit(line) {
  const text = line.replace(/[“”]/g, '').replaceAll('’', "'");
  say([text], SLOWLY);
  const [u] = speaking;
  if (!u || u.text !== text) return; // nothing is spoken here
  u.onstart = () => showLight(line);
  u.onboundary = e => { if (e.name && e.name !== 'word') return; lights.forEach(clearTimeout); lights = []; light(READ_OUT.wordsIn(text.slice(0, e.charIndex).replaceAll("'", '’')).length); };
  u.onend = noLight;
}
// One line of a piece to read aloud (read-aloud-page.js: aloudModel): its recording first, the system voice when there is none.
function sayLine(piece, index, line) {
  const id = `listen-read-${piece}-${index + 1}`;
  if (!navigator.webdriver && clips[id] !== null) {
    playClips([id], { start: () => showLight(line, 0, 1), fail: () => sayLit(line) }); // the recording is read at the normal speed
    return;
  }
  sayLit(line);
}
document.addEventListener('click', e => { if (lights.length && e.target.closest('button')) { lights.forEach(clearTimeout); lights = []; } }, true);

// ---------- Three lines of a text that was just read ----------
// q: { kind: 'lines', id, lines, step: look, ask, live or heard }. The recording is only for now, like the one of a story that is told
function linesView(q) {
  const mic = VOICES.state(), head = `<h1>${TEXTS[q.id][2]}</h1><div class="piece big three">${READ_OUT.textLines(q).map(l => `<p>${l}</p>`).join('')}</div>`, page = act => spellWork('aloud lines', head, act);
  if (q.step === 'ask') return spellWork('aloud ask-first', `<h1>${TEXTS[q.id][2]}</h1>${ASK_FIRST.map(s => `<p class="ask">${s}</p>`).join('')}`, `<p class="tip">When the iPad asks, tap Allow.</p>${onward('threeYes', 'Yes, record me')}<button data-do="threeNo">No. I read to a grown-up.</button>`);
  if (mic === 'on') return page(`<p class="rec" role="status">Recording. Read now!</p>${onward('threeStop', 'I have finished')}`);
  if (mic) return page(`<p class="tip" role="status">${mic === 'ask' ? 'One moment. The iPad asks for the microphone.' : 'One moment …'}</p>${mic === 'ask' ? '<button data-do="threeNo">Read without it</button>' : ''}`);
  if (q.step === 'heard') return page(`${tellings.get(q) ? '<button data-do="tellHear">Hear yourself</button>' : ''}<p class="tip">Did it sound like people talking?</p>${onward('threeDone', 'Finish')}`);
  if (q.step === 'live') return page(`<p class="tip" role="status">${q.live ? `${WHY_LIVE[q.live]} ` : ''}Read the lines to a grown-up, the way people talk.</p>${onward('threeDone', 'I have finished')}`);
  return page(`<p class="tip" role="status">${q.quiet ? TAKE_ASKS[q.quiet] : 'Read these lines out loud, the way people talk.'}</p>${onward('threeGo', 'Start reading')}${q.quiet ? '<button data-do="threeNo">Read without recording</button>' : ''}`);
}
function threeRecord(q) {
  q.step = 'look'; delete q.quiet;
  VOICES.record(() => again(q), () => { q.live = 'mic'; q.step = 'live'; again(q); }, () => threeStop(q));
}
async function threeStop(q) {
  const wait = VOICES.finish();
  again(q);
  const take = await wait, texts = READ_OUT.textLines(q);
  if (!stillAt(q)) return;
  if (!take || !await VOICES.ready(take, texts)) { q.live = 'play'; q.step = 'live'; again(q); return; }
  if (!stillAt(q)) return;
  if (!askAgain(q, take, texts.flatMap(READ_OUT.wordsIn).length, take.whole || !take.cuts ? take.seconds : take.cuts.at(-1) - take.cuts[0])) { tellings.set(q, take); q.step = 'heard'; delete q.quiet; }
  again(q);
}

// What Hear it says. Nothing that gives the word away before the child has read it
function moreSay(q) {
  if (q.kind === 'lines') return q.step === 'ask' ? ASK_FIRST.join(' ') : tidy(READ_OUT.textLines(q).join(' '));
  const l = READ_OUT.onLadder(q) ? q.ladder : null, { ears } = earHome(q);
  if (ears && !ears.over) return EARS_ASK[ears.how];
  if (q.step === 'quiz') return ears ? `${ears.words[0]}.` : '';
  if (l) return l.step > 2 ? `${LADDERS[l.group].word}. ${ears.words[0]}.` : '';
  return `It ${EARS_SAY[ears.how]} ${ears.words[0]}.`; // never the silly word: the voice could say it wrong
}
Object.assign(spellViews, { lines: linesView });
Object.assign(spellActions, {
  earCheck() { const q = current(), { ears } = earHome(q); ears.over = true; say([moreSay(q)], .75); if (q.step !== 'quiz' && READ_OUT.onLadder(q)) q.ladder.right = earRight(ears); },
  earUnsure() { earHome(current()).ears.pick = -1; spellActions.earCheck(); },
  earNext() {
    const q = current();
    hush();
    if (q.step === 'quiz') {
      q.quiz.got.push(earRight(q.quiz.ears)); delete q.quiz.ears;
      if (q.quiz.got.length < q.quiz.words.length) return;
      if (q.kind === 'decode') delete q.step; else { q.step = 'look'; q.round = 1; }
      return;
    }
    if (READ_OUT.onLadder(q)) { q.ladder.done = true; delete q.ladder.ears; return; }
    const { ears } = q, n = q.got.length;
    if (ears.turn === 0 && earRight(ears)) { q.ears = { ...newEars(READ_OUT.askOf(q.words[n][0], 1)), turn: 1 }; return; } // both have to be right
    (q.chose ??= {})[n] = ears.pick < 0 ? '' : ears.words[ears.order[ears.pick]];
    decodeStep(earRight(ears));
  },
  quizSaid() {
    const q = current(), { quiz } = q;
    if (noVoice || !voice()) { delete q.step; delete q.quiz; return; } // only before reading words: these wait for a day with a voice
    quiz.ears = newEars(READ_OUT.quizAsk(quiz.words[quiz.got.length]));
  },
  ladderUp() {
    const q = current(), l = q.ladder, { word, words } = LADDERS[l.group];
    hush();
    if (++l.step === 2) say([word], .75);
    if (l.step === 3) { if (noVoice || !voice()) l.done = true; else l.ears = newEars({ how: 'same', words }); }
  },
  threeGo() { const q = current(); hush(); if (!VOICES.can()) { q.live = 'mic'; q.step = 'live'; } else if (voiceOk()) threeRecord(q); else q.step = 'ask'; },
  threeYes() { try { localStorage.setItem(VOICE_OK, '1'); } catch {} threeRecord(current()); },
  threeNo() { const q = current(); VOICES.off(); q.live = 'own'; q.step = 'live'; delete q.quiet; },
  threeStop() { threeStop(current()); },
  threeDone() { hush(); VOICES.off(); answer(true); advance(); },
});
// A tapped word is heard and chosen. A tapped sound lights up
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ear], [data-rung]');
  if (!b || b.disabled || screen !== 'work') return;
  const q = current(), l = READ_OUT.onLadder(q) ? q.ladder : null;
  if (b.dataset.rung) {
    const i = Number(b.dataset.rung);
    if (!(l.touched ??= []).includes(i)) l.touched.push(i);
    b.setAttribute('aria-pressed', true);
    app.querySelector('[data-do=ladderUp]').disabled = l.touched.length < LADDERS[l.group].parts.length;
  } else {
    const { ears } = earHome(q), i = Number(b.dataset.ear);
    say([ears.words[ears.order[i]]], .75);
    if (noVoice) { render(); return; }
    ears.pick = i;
    if (!ears.heard.includes(i)) ears.heard.push(i);
    for (const x of app.querySelectorAll('[data-ear]')) x.setAttribute('aria-pressed', x === b);
    app.querySelector('[data-do=earCheck]').disabled = ears.heard.length < 3;
  }
  save();
});
