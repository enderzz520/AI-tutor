// The screens for spelling and listening. The rules are in spelling.js. First the child writes with the pen, then types the word with the letters on the screen,
// and the page says what is right. Nobody can go on without writing, and nobody marks their own word.
// In a practice a question is done with one hand only (q.by): words with the letters, on every 5th day with the pen, and a whole sentence always with the pen. With the pen the child looks and compares;
// for a word that alone lights no star (recordReview in core.js), the letters on another day do. Without q.by it is both: a practice that began before this was so.
const byKeys = q => q.by === 'keys', byPen = q => q.by === 'pen';
function chooseHand(q) {
  const { hand } = state.session;
  if (!hand || q.by || q.ok !== undefined || q.wrote || q.shown || q.step || !(q.kind === 'word' || q.kind === 'dict' || q.kind === 'language' && q.write)) return;
  q.by = { language: 'keys', dict: 'pen' }[q.kind] ?? hand;
}
const nice = text => text.replaceAll("'", '’');
const inBold = marked => nice(marked).replace(/\[(.*?)\]/g, '<b>$1</b>');
const hearButton = '<button class="hear" data-do="again" aria-label="Hear it">Hear it</button>';
const lettersOf = (list, off) => list.map(([l, fits]) => fits ? nice(l) : `<i class="${off}">${nice(l)}</i>`).join('');
const onward = (action, text) => `<button class="go" data-do="${action}">${text}</button>`;
// No voice on this iPad: a grown-up reads. hidden: what to read
const voiceNote = (q, hidden) => !noVoice ? '' : `<p class="warn">This iPad cannot read aloud. Ask a grown-up to read it to you.</p>${q.peek ? `<p class="sentence">${nice(hidden)}</p>` : '<button data-do="peek">Grown-up: see what to read</button>'}`;

// The page cannot know that the iPad is muted. So it always says what to do
const noSound = () => noVoice ? '' : '<p class="nosound">No sound? Ask a grown-up to turn the sound on.</p>';

// ---------- Writing first, then typing ----------
// How much ink is enough: about the length of the letters. A dot or a dash is not writing.
const inkLength = () => strokes.reduce((n, { pts }) => n + pts.slice(1).reduce((m, p, i) => m + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0), 0);
const toWrite = q => q.kind === 'dict' ? SPELLING.textOf(q.id) : q.write ?? q.id;
const wroteEnough = q => inkLength() >= toWrite(q).replace(/[^a-z]/gi, '').length * (q.kind === 'dict' ? 14 : 25);
// The writing of a question that is being checked, for when the child comes back to it from the home page. Not stored: after a refresh it is gone, and then no page says to look at it.
const inkOf = new WeakMap();
const typeButton = q => `<button class="go" data-do="penDone" ${wroteEnough(q) ? '' : 'disabled'}>${q.kind === 'dict' ? 'I wrote it' : byPen(q) ? 'Check' : 'Now type it'}</button>`;
const spellWork = (kind, show, act) => `<div class="work spell ${kind}">${roadView()}<section class="show">${show}</section>${act === undefined ? '' : `<section class="do">${act}</section>`}</div>`;
// type: letters to tap. fix: what was wrong. ok: it is right now. tries: what was typed so far, retry: the word is covered and comes again
const spellStage = q => { const { tries = [] } = q; return !tries.length || q.retry === tries.length ? 'type' : SPELLING.same(tries.at(-1), wanted(q)) ? 'ok' : 'fix'; };
const hardOf = q => q.hard ?? SPELLING.hardWords(q.id); // a sentence begun before there were two words by chance has none of its own
const wanted = q => q.kind === 'dict' ? hardOf(q)[q.step ?? 0] : q.write ?? q.id;

const letterKeys = () => KEYBOARD.letters('letter', { apostrophe: "'" });
function lettersView(q, ask, more = '', hear = true) {
  const copy = (q.tries?.length ?? 0) > 1; // the third time the word may be copied
  return spellWork('typing', `<div class="tools"><p>${copy ? 'Copy the word.' : q.retry ? 'Now type it again.' : ask}</p>${hear ? hearButton : ''}</div>${hear ? voiceNote(q, q.kind === 'word' ? `${q.id}. ${WORDS[q.id]}` : wanted(q)) : ''}${more}${copy ? `<p class="copyword">${nice(wanted(q))}</p>` : pad(1, true)}
    <div class="typerow"><p class="typed${typed ? '' : ' blank'}" aria-live="polite"${typed ? '' : ' aria-label="Your answer"'}>${nice(typed)}</p><button class="go" data-do="spellCheck" ${typed ? '' : 'disabled'}>Check</button></div>${letterKeys()}${dontKnow()}`);
}
function fixView(q) {
  const want = wanted(q), wrote = q.tries.at(-1), { wrote: mine, word } = SPELLING.compare(wrote, want);
  return spellWork('fix', `<div class="pair"><p><small>You typed</small><span class="word">${lettersOf(mine, 'off')}</span></p><p><small>The word is</small><span class="word">${lettersOf(word, 'here')}</span></p></div>${q.kind === 'word' ? `<p class="sentence">${nice(WORDS[q.id])}</p>` : ''}`,
    `<div role="status"><p class="verdict again">Not yet.</p>${SPELLING.advice(wrote, want).map(s => `<p class="tip">${nice(s)}</p>`).join('')}</div>${onward('cover', 'Cover it. Try again.')}`);
}
// The first try counts. What comes after it is for learning.
function spellCheck(q) {
  const first = !q.tries?.length, right = SPELLING.same(typed, wanted(q)), check = checking();
  q.tries = [...q.tries ?? [], typed.slice(0, 20)];
  typed = '';
  if (q.kind === 'dict') { if (first) { q.marks[0] = (q.marks[0] ?? true) && right; if (!right) (q.slips ??= []).push(wanted(q)); } }
  else if (q.ok === undefined) {
    finish(right); // in the check-up this goes on by itself
    if (right && !check) advance(); // right the first time: straight to the next one
  }
  if (q.kind === 'language' && !check) tryWord(q, right); // english.js: a hint first
}

// ---------- One word ----------
function wordView(q) {
  if (q.look) return spellWork('again-look', `<p class="ask">This word was tricky. Look at it well.</p><p class="word">${inBold(MARKED[q.id])}</p><p class="sentence">${nice(WORDS[q.id])}</p>`, `<p class="tip">${nice(SPELLING.tipFor(q.id))}</p>${hearButton}${onward('cover', 'Cover it')}`);
  if (!q.shown && !byKeys(q) && (!q.wrote || byPen(q) && q.ok === undefined && !strokes.length)) return work(`${tools(q.retry ? 'Listen. Write it again.' : 'Listen. Write the word.')}${voiceNote(q, `${q.id}. ${WORDS[q.id]}`)}${pad(1)}`, `${hearButton}${noSound()}${typeButton(q)}${dontKnow()}`, 'listen');
  const now = spellStage(q);
  if (byPen(q) && !q.shown) return compareView(q);
  if (now === 'type') return lettersView(q, byKeys(q) ? 'Listen. Type the word.' : 'Now type your word.');
  if (now === 'fix') return fixView(q);
  return spellWork('fix', `<p class="word">${inBold(MARKED[q.id])}</p><p class="sentence">${nice(WORDS[q.id])}</p>${pad(1, true)}`,
    `<div role="status"><p class="verdict">${q.ok ? 'Yes, that is right.' : 'Now you have it.'}</p>${strokes.length ? '<p class="tip">Does your writing say the same?</p>' : ''}</div>${onward('next', 'Next')}`);
}

// With the pen: the word, and the child's own writing under it. The first look counts
function compareView(q) {
  const first = q.ok === undefined, act = first ? `<p class="ask">Look at each letter. Is yours the same?</p><button class="go" data-do="penSame">Yes, the same</button><button data-do="penNot">Not yet</button>`
    : q.retry ? `<p class="verdict" role="status">Look at each letter again.</p>${onward('next', 'Next')}` : `<p class="tip" role="status">${nice(SPELLING.tipFor(q.id))}</p>${onward('cover', 'Cover it. Try again.')}`;
  return spellWork('fix compare', `<p class="word">${inBold(MARKED[q.id])}</p>${pad(1, true)}`, act);
}

// ---------- A whole sentence: its hard words, then its capital letters, then its other marks ----------
// The first wrong answer: a hint, and one more try. The words of it are in spelling-try.js
const notYet = lines => lines ? `<div class="hinted" role="status"><p class="verdict again">Not yet.</p>${lines.map(s => `<p class="tip">${nice(s)}</p>`).join('')}</div>` : '';
const overSays = (first, now, no) => `<p class="verdict ${now || first ? '' : 'again'}">${now || first ? 'Yes, that is right.' : no}</p>`;
const DICT_AFTER = ['caps', 'marks', 'end'];
const dictStep = q => DICT_AFTER[(q.step ?? 0) - hardOf(q).length] ?? 'word';
function dictView(q) {
  if (!q.shown && (!q.wrote || byPen(q) && q.ok === undefined && dictStep(q) === 'end' && !strokes.length)) return work(`${tools('Listen. Write the whole sentence.')}${voiceNote(q, SPELLING.textOf(q.id))}${pad(3)}`, `${hearButton}${noSound()}${typeButton(q)}`, 'listen');
  const step = dictStep(q), words = SPELLING.wordsOf(q.id), hard = hardOf(q), bare = i => words[i].toLowerCase();
  if (step === 'word') {
    const now = spellStage(q), want = wanted(q), ahead = hard.slice(q.step ?? 0);
    const line = `<p class="gap">${words.map((w, i) => SPELLING.same(w, want) ? '<span class="slot blank" aria-label="Your answer"></span>' : ahead.some(h => SPELLING.same(h, w)) ? '…' : bare(i)).join(' ')}</p>`;
    if (now === 'type') return lettersView(q, `${strokes.length ? 'Look at your writing. ' : ''}Type the missing word.`, line);
    if (now === 'fix') return fixView(q);
    return spellWork('fix', `<p class="word">${nice(want)}</p>${pad(3, true)}`, `<p class="verdict" role="status">${q.tries.length > 1 ? 'Now you have it.' : 'Yes, that is right.'}</p>${onward('dictNext', 'Go on')}`);
  }
  if (step === 'caps') {
    const mine = q.caps ?? [], want = SPELLING.capitals(q.id), over = q.marks[1] !== null && !q.trying, out = i => q.trying && q.capsTried.includes(i) && !want.includes(i); // tapped, and it does not need one
    return spellWork('fix caps', `<p class="ask">${over ? 'These words need a capital letter.' : 'Which words need a capital letter? Tap them all.'}</p><p class="paper words">${words.map((w, i) => `<button data-cap="${i}" aria-pressed="${mine.includes(i)}" ${over || out(i) ? 'disabled' : ''} class="${!over ? out(i) ? 'wrong' : '' : want.includes(i) ? 'right' : mine.includes(i) ? 'wrong' : ''}">${over ? w : bare(i)}</button>`).join(' ')}</p>${pad(3, true)}`,
      over ? `<div role="status">${overSays(q.marks[1], want.length === mine.length && want.every(i => mine.includes(i)), 'Not quite.')}<p class="tip">Use a capital for the first word, names, days, months and I.</p></div>${onward('dictNext', 'Go on')}` : `${notYet(q.trying && SPELL_TRY.caps(q.capsTried, want, words))}<button class="go" data-do="capsCheck" ${mine.length ? '' : 'disabled'}>Check</button>`);
  }
  if (step === 'marks') {
    const ways = SPELLING.markings(q.id), over = q.marks[2] !== null && !q.trying, missed = i => q.trying && i === q.given, given = over ? q.given : typed === '' ? null : Number(typed);
    return spellWork('fix marks', `<p class="ask">Which one has the right marks?</p><div class="lines">${q.order.map((w, i) => `<button data-pick="${i}" aria-pressed="${given === i}" ${over || missed(i) ? 'disabled' : ''} class="${!over ? missed(i) ? 'wrong' : '' : w === 0 ? 'right' : given === i ? 'wrong' : ''}">${ways[w]}</button>`).join('')}</div>`,
      over ? `<div role="status">${overSays(q.marks[2], q.order[given] === 0, 'Not that one.')}<p class="tip">${SPELLING.markWhy(q.id)}</p></div>${onward('dictNext', 'Go on')}` : `${notYet(q.trying && [SPELL_TRY.marks(SPELLING.textOf(q.id))])}<button class="go" data-do="check" ${typed ? '' : 'disabled'}>Check</button>`);
  }
  // The writing is still there: the child looks at every word of it. Nobody else can
  const later = SPELL_TRY.nextTime({ ...q, hard }), own = strokes.length > 0, said = SPELLING.textOf(q.id).split(' ');
  return spellWork('fix look', own ? `<p class="ask">Look at your writing. Tap each word that you wrote right.</p><p class="paper words">${said.map((w, i) => `<button data-tick="${i}" aria-pressed="${(q.ticks ?? []).includes(i)}">${w}</button>`).join(' ')}</p>${pad(3, true)}` : `<p class="whole">${SPELLING.textOf(q.id)}</p>`, `<div class="later-list" role="status">${later.length ? `<p class="ask">Try these next time</p><ul>${later.map(({ word, why }) => `<li>${word ? `<b>${nice(word)}</b>` : ''}${word && why ? ' ' : ''}${why ?? ''}</li>`).join('')}</ul>` : q.marks[0] === null ? '' : '<p class="verdict">You got it right the first time.</p>'}</div><p class="tip">${own ? q.noTick && !q.ticks?.length ? 'Tap the words you got right. If none, tap Next.' : 'No tick? That is OK.' : 'Read the sentence.'}</p>${onward('dictDone', 'Next')}`);
}

// ---------- The page that teaches a sound, and which spelling is it ----------
function soundView(q) {
  const { title, looks, tip } = SOUNDS[q.id];
  return spellWork('sound', `<h1>${nice(title)}</h1><div class="looks">${looks.map(([when, example]) => `<div><p>${nice(when)}</p><p class="word">${inBold(example)}</p><button data-do="hearWord" data-word="${bareWord(example)}">Hear</button></div>`).join('')}</div>`, `<p class="tip">${nice(tip)}</p>${onward('seen', 'I am ready')}`);
}
function whichView(q) {
  const { word, marked, wrong } = SOUNDS[q.id].asks[q.n], ways = [marked.match(/\[(.*)\]/)[1], ...wrong], done = q.ok !== undefined && !q.trying, missed = i => q.trying && i === q.given, right = q.ok || q.order[q.given] === 0, given = done ? q.given : typed === '' ? null : Number(typed);
  const [before, after] = marked.split(/\[.*\]/), over = done ? `<b>${nice(ways[0])}</b>` : given === null ? '' : nice(ways[q.order[given]]);
  return spellWork('which', `<div class="tools"><p>Listen. Which spelling is in this word?</p>${hearButton}</div>${voiceNote(q, `${word}. ${WORDS[word]}`)}<p class="word">${nice(before)}<span class="slot${over ? '' : ' blank'}"${over ? '' : ' aria-label="Your answer"'}>${over}</span>${nice(after)}</p>${done ? `<p class="sentence">${nice(WORDS[word])}</p>` : ''}`,
    `<div class="options">${q.order.map((w, i) => `<button data-pick="${i}" aria-pressed="${given === i}" ${done || missed(i) ? 'disabled' : ''} class="${done && w === 0 ? 'right' : done && given === i || missed(i) ? 'wrong' : ''}">${nice(ways[w])}</button>`).join('')}</div>`
    + (done ? `<div role="status"><p class="verdict ${right ? '' : 'again'}">${right ? 'Yes, that is right.' : `It is ${nice(ways[0])}.`}</p><p class="tip">${nice(SPELLING.tipFor(word))}</p></div>${onward('next', 'Next')}` : notYet(q.trying && SPELL_TRY.which(q)) + checkButton(typed)));
}

// ---------- Sounds in boxes ----------
// put: the tile in each box. After the first wrong try a box can be empty (null) while a later one is full
const boxesFull = q => q.put.filter(t => t !== null).length === partsOf(q).length;
const fits = q => partsOf(q).every((p, i) => p === q.tiles[q.put[i]]);
const partsOf = q => SOUND_WORDS.find(w => w.word === q.id).parts;
function buildView(q) {
  const parts = partsOf(q), done = q.ok !== undefined && !q.trying, right = q.ok || done && fits(q), stays = i => q.trying && q.tiles[q.put[i]] === parts[i];
  const boxes = parts.map((p, i) => { const mine = q.tiles[q.put[i]]; return `<button data-box-n="${i}" ${done || mine === undefined || stays(i) ? 'disabled' : ''} class="${done ? mine === p ? 'right' : 'wrong' : stays(i) ? 'right' : ''}">${mine ?? ''}</button>`; }).join('');
  return spellWork('build', `<div class="tools"><p>Listen. Put one sound in each box.</p>${hearButton}</div>${voiceNote(q, `${q.id}. ${WORDS[q.id]}`)}<div class="boxes">${boxes}</div>
    ${done ? `<p class="told">${parts.map(p => `<b>${p}</b>`).join(' + ')} = ${q.id}</p><p class="sentence">${nice(WORDS[q.id])}</p>` : `<div class="soundtiles">${q.tiles.map((t, i) => `<button data-tile="${i}" ${q.put.includes(i) ? 'disabled' : ''}>${t}</button>`).join('')}</div>`}`,
    done ? `<div role="status"><p class="verdict ${right ? '' : 'again'}">${right ? 'Yes, that is right.' : 'Not yet. Look at the word.'}</p><p class="tip">Say each sound. Then say them fast.</p></div>${onward('next', 'Next')}`
      : `${q.trying ? notYet(SPELL_TRY.boxesSay(q, parts)) : ''}<p class="tip" ${q.trying ? 'hidden' : ''}>Say the word slowly. You hear ${parts.length} sounds. Tap a box to take a letter out.</p><button class="go" data-do="buildCheck" ${boxesFull(q) ? '' : 'disabled'}>Check</button>`);
}

// ---------- Listen, then answer ----------
const PLAYS = 3; // the first time and two more
function hearView(q) {
  if (q.tell) return tellView(q); // read-aloud-page.js
  const t = LISTENING.find(t => t.id === q.id), n = q.given === undefined ? q.got.length : q.got.length - 1, hear = q.trying ? '<button class="hear" data-do="hearPart" aria-label="Hear that part">Hear that part</button>' : `<button class="hear" data-do="again" aria-label="Hear it" ${(q.plays ?? 0) >= PLAYS ? 'disabled' : ''}>Hear it (${Math.max(0, PLAYS - (q.plays ?? 0))} left)</button>`, note = voiceNote(q, q.trying ? listenPart(q.id, n) : t.text);
  const ear = `<svg class="ear" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 42a22 22 0 1 1 42 9c-5 9-14 11-16 21c-2 12-18 14-23 4M42 43a10 10 0 1 1 18 6c-4 4-8 5-9 11" fill="none" stroke="#17624f" stroke-width="7" stroke-linecap="round"/></svg>`;
  if (q.told) return spellWork('hear', `<h1>${nice(t.title)}</h1><p class="heard ${t.long || t.step > 1 ? 'long' : ''}">${t.text}</p>`, `<div role="status"><p class="verdict ${q.got.some((ok, i) => ok && !(q.helpedAt ?? []).includes(i)) ? '' : 'again'}">${q.got.filter((ok, i) => ok && !(q.helpedAt ?? []).includes(i)).length} of ${q.got.length} right the first time${q.helpedAt?.length ? `（${q.helpedAt.length} 题听了第 3 次才会）` : ''}</p><p class="tip">This is what you heard.${t.long || t.step > 2 ? ' Swipe up to read the rest.' : ''}</p></div>${onward('hearDone', 'Next')}`);
  if (!q.ready) return spellWork('hear', `<h1>${nice(t.title)}</h1>${ear}<p class="ask">Listen well. Then there are ${q.orders.length} questions.</p>${note}`, `${hear}${onward('ready', 'I am ready')}`);
  const [ask, right, wrong, why, form] = t.ask[n], good = q.got[n] || q.second; // second: right on the second try
  const more = q.trying ? `<div class="hinted" role="status"><p class="verdict again">Not yet.</p><p class="tip">${form ? `You wrote ${nice(q.missed)}. ` : ''}Listen to this part again. Then answer once more.</p></div>` : '';
  if (form) { // written, not chosen
    const done = q.given !== undefined, word = form === 'word', top = `<p class="count">Question ${n + 1} of ${q.orders.length}</p><p class="ask">${ask}</p>${more}${note}`;
    if (done) return spellWork('hear', `${top}<p class="word">${right}</p>`, `<div role="status"><p class="verdict ${good ? '' : 'again'}">${good ? 'Yes, that is right.' : `You wrote ${nice(q.given)}.`}</p><p class="tip">${why}</p></div>${onward('hearNext', 'Next')}`);
    if (word) return spellWork('hear typing', `<div class="tools"><p>Question ${n + 1} of ${q.orders.length}. Write one word.</p>${hear}</div><p class="ask">${ask}</p>${more}${note}<div class="typerow"><p class="typed${typed ? '' : ' blank'}" aria-live="polite"${typed ? '' : ' aria-label="Your answer"'}>${nice(typed)}</p><button class="go" data-do="spellCheck" ${typed ? '' : 'disabled'}>Check</button></div>${letterKeys()}`);
    return spellWork('hear number', `${top}<p class="sum"><span class="slot blank"${typed ? '' : ' aria-label="Your answer"'}>${typed}</span></p>${hear}`, `<p class="tip">Write the number.</p>${keypad()}`);
  }
  const ways = [right, ...wrong], done = q.given !== undefined, given = done ? q.given : typed === '' ? null : Number(typed), missed = i => q.trying && i === q.missed;
  return spellWork('hear', `<p class="count">Question ${n + 1} of ${q.orders.length}</p><p class="ask">${ask}</p>${note}<div class="options">${q.orders[n].map((w, i) => `<button data-pick="${i}" aria-pressed="${given === i}" ${done || missed(i) ? 'disabled' : ''} class="${done && w === 0 ? 'right' : done && given === i || missed(i) ? 'wrong' : ''}">${ways[w]}</button>`).join('')}</div>`,
    done ? `<div role="status"><p class="verdict ${good ? '' : 'again'}">${good ? 'Yes, that is right.' : 'Not that one.'}</p><p class="tip">${why}</p></div>${onward('hearNext', 'Next')}` : `${more}${hear}${checkButton(typed)}`);
}

// ---------- What is read aloud ----------
const SPOKEN = { word: q => q, dict: q => q, build: q => ({ kind: 'word', id: q.id }), which: q => ({ kind: 'word', id: SOUNDS[q.id].asks[q.n].word }), hear: q => q };
function playItem(q) {
  if (q.kind === 'hear') { if ((q.plays ?? 0) >= PLAYS) return; q.plays = (q.plays ?? 0) + 1; }
  if (q.kind === 'dict' && !SPELLING.recorded(q.id)) { hush(); noVoice = false; readBySystem(q); return; }
  readAloud(SPOKEN[q.kind](q));
}
const sayPart = q => say(SPELLING.spoken(listenPart(q.id, q.got.length)), .85); // listening-parts.js
// When a question comes on the screen. A story is not read again just because the child came back to it.
const playFirst = q => { if (SPOKEN[q.kind] && (q.kind === 'hear' ? !q.plays : q.ok === undefined && !q.shown && !q.wrote)) playItem(q); };

const spellViews = { word: wordView, dict: dictView, sound: soundView, which: whichView, build: buildView, hear: hearView };
const spellActions = {
  again() { playItem(current()); },
  hearWord({ word }) { say([word], 0.7); },
  seen() { answer(true); advance(); },
  penDone() { const q = current(); if (!wroteEnough(q)) return; hush(); inkOf.set(q, strokes); q.wrote = true; delete q.ticks; if (q.kind === 'dict') q.hard ??= byPen(q) ? [] : SPELLING.twoWords(q.id, Math.random); delete q.peek; typed = ''; },
  penSame() { current().self = true; answer(true); advance(); },
  penNot() { current().self = true; answer(false); },
  cover() { const q = current(); delete q.peek; if (q.look) { delete q.look; playItem(q); } else {
    q.retry = q.tries?.length ?? 1;
    typed = '';
    if (q.kind !== 'dict' && q.retry === 1) { q.wrote = q.shown = false; strokes = []; if (q.kind === 'word') playItem(q); } // once more with the pen, too
  } },
  spellCheck() { if (!typed) return; if (current().kind === 'hear') actions.check(); else spellCheck(current()); },
  dictNext() {
    const q = current();
    q.step = (q.step ?? 0) + 1;
    delete q.tries; delete q.retry;
    typed = '';
    if (dictStep(q) === 'marks') q.order ??= [0, 1, 2].map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  },
  capsCheck() {
    const q = current(), want = SPELLING.capitals(q.id);
    if (!q.caps?.length) return;
    if (q.trying) { delete q.trying; return; } // the second try does not go into the records
    q.marks[1] = want.length === q.caps.length && want.every(i => q.caps.includes(i));
    if (!q.marks[1]) { q.trying = true; q.capsTried = q.firstCaps = q.caps; q.caps = q.caps.filter(i => want.includes(i)); }
  },
  dictDone() {
    const q = current();
    if (strokes.length && !q.ticks?.length && !q.noTick) { q.noTick = true; return; } // perhaps it was overlooked
    if (byPen(q)) { const words = SPELLING.wordsOf(q.id); q.marks[0] = SPELLING.hardWords(q.id).every(h => words.some((w, i) => SPELLING.same(w, h) && q.ticks?.includes(i))); } // nothing was typed: the hard words are the ticked ones
    if (strokes.length && q.ticks?.length) SPELLING.noteTicks(state, q.id, q.ticks); // no tick at all: nothing was looked at, so no word is written down as missing
    answer(q.marks.every(Boolean)); advance();
  },
  buildCheck() {
    const q = current();
    if (!boxesFull(q)) return;
    if (q.trying) { delete q.trying; return; }
    const right = fits(q);
    answer(right);
    if (!right) { q.trying = true; SPELL_TRY.boxes(q, partsOf(q)); }
  },
  ready() { hush(); current().ready = true; },
  hearPart() { sayPart(current()); },
  hearNext() { const q = current(); delete q.given; delete q.missed; delete q.second; typed = ''; if (q.got.length === q.orders.length) q.told = true; },
  hearDone() { const q = current(); answer(q.got.every(Boolean)); q.tell = 'tell'; }, // the last step: in the child's own words
};
// A tapped choice of these kinds is checked here. Says whether it was one of them.
function checkSpelling(q) {
  if (q.kind === 'dict') { q.given = Number(typed); if (q.trying) delete q.trying; else if (!(q.marks[2] = q.order[q.given] === 0)) { q.trying = true; typed = ''; } }
  else if (q.kind === 'which') { q.given = Number(typed); if (q.trying) delete q.trying; else { const right = q.order[q.given] === 0; answer(right); if (!right) { q.trying = true; typed = ''; } } }
  else if (q.kind === 'hear') { const n = q.got.length, [, right, , , form] = LISTENING.find(t => t.id === q.id).ask[n]; const given = form ? typed : Number(typed), ok = form === 'number' ? Number(typed) === Number(right) : form ? SPELLING.same(typed, right) : q.orders[n][given] === 0;
    hush();
    if (!ok && !q.trying) { q.trying = true; q.missed = given; typed = ''; delete q.peek; sayPart(q); } // only the part that answers it, and one more try
    else { q.given = given; (q.picks ??= []).push(q.trying ? q.missed : given); if (!q.trying && ok && (q.plays ?? 0) >= PLAYS) (q.helpedAt ??= []).push(n); q.got.push(!q.trying); if (q.trying) { q.second = ok; delete q.trying; } } // the records only know the first try
  }
  else return false;
  return true;
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-letter], [data-tile], [data-box-n], [data-cap], [data-tick]');
  if (!b || b.disabled || stroke || screen !== 'work') return;
  const { letter, tile, boxN, cap, tick } = b.dataset, q = current();
  if (letter) {
    typed = letter === 'back' ? typed.slice(0, -1) : (typed + letter).slice(0, 16);
    app.querySelector('.typed').textContent = nice(typed);
    app.querySelector('[data-do=spellCheck]').disabled = !typed;
    return;
  }
  if (tile) { if (!boxesFull(q) && !q.put.includes(+tile)) { const gap = q.put.indexOf(null); if (gap < 0) q.put.push(+tile); else q.put[gap] = +tile; } }
  else if (boxN) { if (q.trying) q.put[+boxN] = null; else q.put.splice(+boxN, 1); }
  else if (tick) { const i = +tick; q.ticks = (q.ticks ?? []).includes(i) ? q.ticks.filter(x => x !== i) : [...q.ticks ?? [], i]; }
  else { const i = +cap; q.caps = (q.caps ?? []).includes(i) ? q.caps.filter(x => x !== i) : [...q.caps ?? [], i]; }
  save();
  const at = renderedAt;
  render();
  renderedAt = at;
  app.querySelector(cap ? `[data-cap="${cap}"]` : tick ? `[data-tick="${tick}"]` : tile ? `[data-tile="${tile}"]` : `[data-box-n="${boxN}"]`)?.focus({ preventScroll: true });
});
// The button to go on opens as soon as there is enough ink, and closes again when it is rubbed out
const inkButton = () => { const b = app.querySelector('[data-do=penDone]'); if (b) b.disabled = !wroteEnough(current()); };
for (const type of ['pointerup', 'pointercancel', 'click']) document.addEventListener(type, () => setTimeout(inkButton));
