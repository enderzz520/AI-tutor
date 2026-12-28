// The screens for reading aloud and for reading words, and the choice behind the Listen door. The rules are in read-aloud.js.
// Reading aloud: read it once, listen line by line to the example and to yourself, tap the hard words, practise them, read it again, listen to both.
// Nothing here knows whether the child read well, and nothing says so. The recordings stay on this iPad: they are never sent, and they are not in the backup.
const VOICES = (() => {
  // ---------- Where the recordings are kept: the first and the newest one of each piece ----------
  const MOST = 12, BYTES = 40e6; // pieces with recordings, and their size. The oldest go first
  const here = new Map(); // 'piece/first' or 'piece/last': { bytes, type, seconds, date }, also when they could not be stored
  let base = null, kept = []; // kept: what is stored, for the parent page: { key, date, size }
  const open = () => base ??= new Promise((yes, no) => {
    setTimeout(() => no(new Error('no answer')), 6000);
    const r = indexedDB.open(KEY + '-voice', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('takes'); r.result.createObjectStore('list', { keyPath: 'key' }); };
    r.onsuccess = () => { r.result.onclose = () => { base = null; }; yes(r.result); };
    r.onerror = () => no(r.error);
  });
  // Safari can lose the connection in the background, so everything gets a second try
  async function store(mode, ask, again = true) {
    try {
      const b = await open();
      return await new Promise((yes, no) => { const t = b.transaction(['takes', 'list'], mode), r = ask(t.objectStore('takes'), t.objectStore('list')); t.oncomplete = () => yes(r?.result); t.onabort = t.onerror = () => no(t.error); });
    } catch (e) { base = null; if (again) return store(mode, ask, false); throw e; }
  }
  const pieceOf = key => key.split('/')[0];
  async function look() { try { kept = await store('readonly', (_, list) => list.getAll()); } catch { kept = []; } }
  // The very first reading of a piece stays. Every later one takes the place of the one before it. Gives its key
  async function keep(id, take) {
    await look();
    const key = `${id}/${here.has(id + '/first') || kept.some(k => k.key === id + '/first') ? 'last' : 'first'}`;
    here.set(key, take);
    try {
      await store('readwrite', (takes, list) => { takes.put({ bytes: take.bytes, type: take.type, seconds: take.seconds, date: take.date }, key); list.put({ key, date: take.date, size: take.bytes.byteLength }); });
      await look();
      const ages = {}, size = () => kept.reduce((n, k) => n + k.size, 0);
      for (const k of kept) if (!(ages[pieceOf(k.key)] > k.date)) ages[pieceOf(k.key)] = k.date;
      const old = Object.keys(ages).filter(x => x !== id).sort((a, b) => ages[a] < ages[b] ? -1 : 1);
      while (old.length && (old.length + 1 > MOST || size() > BYTES)) await drop(k => pieceOf(k.key) === old[0]).then(() => old.shift());
    } catch {} // it can still be heard now
    return key;
  }
  async function drop(which) {
    const gone = kept.filter(which).map(k => k.key);
    await store('readwrite', (takes, list) => { for (const k of gone) { takes.delete(k); list.delete(k); } });
    for (const k of gone) here.delete(k);
    await look();
  }
  async function get(key) {
    if (!here.has(key)) try { const t = await store('readonly', takes => takes.get(key)); if (t) here.set(key, t); } catch {}
    return here.get(key);
  }
  async function wipe() { await store('readwrite', (takes, list) => { takes.clear(); list.clear(); }); here.clear(); kept = []; }

  // ---------- Playing a recording ----------
  let ear = null, playing = null;
  // Safari: 'playback' is loud and cannot record, 'play-and-record' can
  const mode = type => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} };
  const wake = () => { ear ??= new (window.AudioContext ?? window.webkitAudioContext)(); if (ear.state !== 'running') ear.resume().catch(() => {}); return ear; };
  function hushTake() { const s = playing; playing = null; if (s?.stop) try { s.stop(); } catch {} else s?.pause(); }
  // Makes a take ready to play. Is false when this iPad cannot play it. take.cuts: where its lines begin, null: nothing was heard
  async function ready(take, lines) {
    if (take.sound || take.whole) return true;
    try {
      take.sound = await wake().decodeAudioData(take.bytes.slice(0));
      const all = take.sound.getChannelData(0), size = Math.round(take.sound.sampleRate / 20), loud = [];
      for (let i = 0; i < all.length; i += size) { let sum = 0; const end = Math.min(i + size, all.length); for (let j = i; j < end; j++) sum += all[j] * all[j]; loud.push(Math.sqrt(sum / (end - i))); }
      take.cuts = READ_OUT.cut(loud, .05, lines);
      return true;
    } catch { delete take.sound; }
    // It cannot be taken apart. Perhaps it can be played as a whole
    const p = new Audio(URL.createObjectURL(new Blob([take.bytes], { type: take.type })));
    const plays = await new Promise(yes => { p.onloadedmetadata = () => yes(true); p.onerror = () => yes(false); setTimeout(() => yes(false), 3000); p.load?.(); });
    if (plays) take.whole = p;
    return plays;
  }
  // line: only this one
  function play(take, line) {
    hush(); hushTake();
    if (navigator.webdriver) return;
    if (take.whole) { playing = take.whole; take.whole.currentTime = 0; take.whole.play().catch(() => {}); return; }
    if (!take.sound) return;
    mode('playback');
    const s = playing = wake().createBufferSource(), long = take.sound.duration, moved = take.moved?.[line] ?? 0;
    const from = line === undefined ? 0 : Math.min(Math.max(take.cuts[line] - .1 + moved, 0), long - .2), to = line === undefined ? long : Math.min(take.cuts[line + 1] + .1 + moved, long);
    s.buffer = take.sound; s.connect(ear.destination);
    s.start(0, from, Math.max(to - from, .2));
  }

  // ---------- The microphone ----------
  const TYPES = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'], LONGEST = 180; // the first is what Safari on an iPad makes
  const type = () => window.MediaRecorder ? TYPES.find(t => MediaRecorder.isTypeSupported(t)) : undefined;
  const can = () => !!(type() && navigator.mediaDevices?.getUserMedia && (window.AudioContext ?? window.webkitAudioContext));
  let mic = null; // { on: 'ask' | 'on' | 'wait', stream, recorder, parts, began, limit }
  // Everything off. The orange light of the iPad goes out
  function off() {
    const m = mic; mic = null;
    if (!m) return;
    clearTimeout(m.limit);
    if (m.recorder && m.recorder.state !== 'inactive') try { m.recorder.stop(); } catch {}
    m.stream?.getTracks().forEach(t => t.stop());
    mode('playback');
  }
  // changed: the page is drawn again. failed: no microphone, or not allowed. full: the longest time is over
  async function record(changed, failed, full) {
    hush(); hushTake(); off();
    const m = mic = { on: 'ask', parts: [] };
    const fail = () => { if (mic === m) { off(); failed(); } };
    try {
      mode('play-and-record'); wake();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (mic !== m) { stream.getTracks().forEach(t => t.stop()); return; } // the child has left meanwhile
      m.stream = stream;
      m.recorder = new MediaRecorder(stream, { mimeType: type(), audioBitsPerSecond: 48000 });
      m.recorder.ondataavailable = e => { if (e.data.size) m.parts.push(e.data); };
      m.recorder.onerror = fail;
      stream.getTracks()[0].onended = () => { if (m.on === 'on') fail(); };
      m.recorder.start();
      m.on = 'on'; m.began = performance.now();
      m.limit = setTimeout(full, LONGEST * 1000);
      changed();
    } catch { fail(); }
  }
  // The recording, or null
  async function finish() {
    const m = mic;
    if (m?.on !== 'on') return null;
    m.on = 'wait';
    const seconds = (performance.now() - m.began) / 1000;
    await new Promise(yes => { m.recorder.onstop = yes; m.recorder.onerror = yes; setTimeout(yes, 6000); try { m.recorder.stop(); } catch { yes(); } });
    if (mic !== m) return null;
    const blob = new Blob(m.parts, { type: m.recorder.mimeType || type() });
    off();
    return blob.size ? { bytes: await blob.arrayBuffer(), type: blob.type, seconds, date: today() } : null;
  }
  // Any tap ends what is playing, and leaving the page ends the recording
  document.addEventListener('click', e => { if (playing) hushTake(); if (mic && e.target.closest('[data-do=home]')) off(); }, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) return; hushTake(); if (mic) { off(); if (screen === 'work') render(); } });
  document.addEventListener('DOMContentLoaded', () => { if (voiceOk()) look(); }); // nothing is opened on this iPad before the child said yes
  return { can, record, finish, off, keep, get, ready, play, wipe, look, state: () => mic?.on, here: key => here.get(key), kept: () => kept };
})();

// ---------- Behind the Listen door: which of the four ----------
const PARTS_HERE = { write: ['Write words', 'Listen, then write.'], hear: ['Listen to a story', 'Then answer three questions.'], aloud: ['Read aloud', 'Hear yourself read.'], decode: ['Read words', 'Real ones and silly ones.'] };
const partView = () => {
  const due = READ_OUT.forToday(state, today())?.part;
  return spellWork('pick', `<h1>Listen and write</h1><div class="parts">${Object.entries(PARTS_HERE).map(([id, [name, more]]) => `<button data-do="pickPart" data-part="${id}"><b>${name}</b><span>${more}</span>${id === due ? '<small>For today</small>' : ''}</button>`).join('')}</div>`);
};

// ---------- Reading aloud ----------
// What is stored in the question: step, round (0: first reading, 1: again), took: seconds of each, key: the recording of this first reading, line, hard: words, n: the word being practised,
// live: there is no recording, and why ('mic', 'play' or 'own')
const VOICE_OK = 'ai-tutor-voice-ok'; // the child was told about the microphone, and said yes
const voiceOk = () => { try { return !!localStorage.getItem(VOICE_OK); } catch { return false; } };
const pieceText = (id, word) => `<div class="piece ${READ_OUT.PIECES[id].level === 1 ? 'big' : ''}">${READ_OUT.PIECES[id].lines.map(l => `<p>${word ? l.replace(/[\p{L}’-]*\p{L}/gu, word) : l}</p>`).join('')}</div>`;
const WHY_LIVE = { mic: 'The microphone is not on. That is OK.', play: 'This iPad cannot play it back. That is OK.', own: '' };
// What Hear it says (hearLine in use.js, the one button of the whole site). Nothing while the microphone is on, before the child has read a word, and next to a recording: there the example has its own button
function aloudSay(q) {
  if (q.kind === 'pick') return Object.values(PARTS_HERE).map(([name, more]) => `${name}. ${more}`).join(' ');
  if (q.kind === 'decode') { if (!q.said) return ''; const [word] = q.words[q.got.length], rhyme = READ_OUT.rhymeOf(word); return `${word}. ${rhyme ? `It sounds like ${rhyme}.` : tidy(WORDS[word])}`; }
  if (VOICES.state()) return '';
  if (q.step === 'ask') return ASK_FIRST.join(' ');
  if (q.step === 'look') return tidy(READ_OUT.PIECES[q.id].lines.join(' '));
  if (q.step === 'tap') return 'Which words were hard? Tap them.';
  return q.step === 'word' ? `${tidy(q.hard[q.n])}. ${tidy(lineWith(q.id, q.hard[q.n]))}` : '';
}
const ASK_FIRST = ['This iPad can record you. Then you can hear yourself read.', 'The recording stays on this iPad. It is not sent to anybody.'];
const lineWith = (id, word) => READ_OUT.PIECES[id].lines.find(l => READ_OUT.wordsIn(l).some(w => READ_OUT.lower(w) === word));
const noVoiceHere = () => noVoice ? '<p class="warn">This iPad cannot read aloud. Ask a grown-up to read it to you.</p>' : '';
// The takes that this step needs, brought back after the page was closed
function takesFor(q) {
  const keys = q.step === 'hear' ? [q.key] : q.step === 'both' ? [`${q.id}/first`, `${q.id}/last`] : [], { lines } = READ_OUT.PIECES[q.id];
  if (q.live || !keys.length) return true;
  if (seenTakes.get(q) === q.step) return true;
  Promise.all(keys.map(async k => { const t = await VOICES.get(k); if (t) await VOICES.ready(t, lines); })).then(() => {
    seenTakes.set(q, q.step);
    if (screen === 'work' && state.session && current() === q) render();
  });
  return false;
}
const seenTakes = new WeakMap(); // question: the step whose takes were brought. Not stored

// Reading aloud needs a quiet place. In Today it can be a story to listen to instead; the reading comes again another day
const notHere = q => q.calm && !q.round ? '<button data-do="aloudSwap">It is noisy here. A story, please.</button>' : '';
function aloudView(q) {
  const { title, lines } = READ_OUT.PIECES[q.id], mic = VOICES.state(), head = `<h1>${title}</h1>`, round = q.round ?? 0;
  if (q.step === 'ask') return spellWork('aloud ask-first', `${head}${ASK_FIRST.map(s => `<p class="ask">${s}</p>`).join('')}`, `<p class="tip">The iPad will ask you, too. Tap Allow.</p>${onward('aloudYes', 'Yes, record me')}<button data-do="aloudNo">No. I read to a grown-up.</button>${notHere(q)}`);
  if (mic === 'ask') return spellWork('aloud', head + pieceText(q.id), `<p class="tip" role="status">One moment. The iPad asks for the microphone.</p><button data-do="aloudNo">Read without it</button>`);
  if (mic === 'on') return spellWork('aloud', head + pieceText(q.id), `<p class="rec" role="status">Recording. Read now!</p>${onward('aloudStop', 'I have finished')}`);
  if (mic === 'wait') return spellWork('aloud', head + pieceText(q.id), '<p class="tip" role="status">One moment …</p>');
  if (q.step === 'live') return spellWork('aloud', head + pieceText(q.id), `<p class="tip">Read it aloud to a grown-up. Take your time.</p>${onward('aloudStop', 'I have finished')}`);
  if (q.step === 'look') return spellWork('aloud', head + pieceText(q.id), `${noVoiceHere()}<p class="tip" role="status">${q.quiet ? 'I could not hear you. Sit close to the iPad and read it again.' : q.live && !round ? `${WHY_LIVE[q.live]} Read it to a grown-up.` : round ? 'Now read it all once more.' : voice() ? 'Look at it first, or tap Hear it.' : 'Look at it first.'}</p>${onward('aloudGo', 'Start reading')}${q.quiet ? '<button data-do="aloudNo">Read without recording</button>' : ''}${notHere(q)}`);
  if (q.step === 'hear') {
    const ready = takesFor(q), take = VOICES.here(q.key), whole = take?.whole, n = q.line ?? 0;
    if (!take || !take.sound && !whole) return ready ? spellWork('aloud', head + pieceText(q.id), `<p class="tip">The recording is not here any more.</p>${onward('aloudTap', 'Go on')}`) : spellWork('aloud', head, '<p class="tip" role="status">One moment …</p>');
    return spellWork('aloud by-line', `<p class="count">${whole ? 'All of it' : `Line ${n + 1} of ${lines.length}`}</p>${whole ? pieceText(q.id) : `<p class="oneline">${lines[n]}</p>`}<div class="two"><button data-do="aloudModel">The example</button><button data-do="aloudMine">Me</button></div>
      ${whole ? '' : '<div class="nudge"><p>Not the right words? Move it.</p><button data-do="aloudMove" data-by="-1">Start sooner</button><button data-do="aloudMove" data-by="1">Start later</button></div>'}`, `${noVoiceHere()}<p class="tip">Hear the example. Then hear yourself. Is it the same?</p>${n && !whole ? '<button data-do="aloudBack">Line before</button>' : ''}${onward('aloudNext', whole || n === lines.length - 1 ? 'Go on' : 'Next line')}`);
  }
  if (q.step === 'tap') {
    const hard = q.hard ?? [];
    return spellWork('aloud', head + pieceText(q.id, w => `<button data-hard="${READ_OUT.lower(w)}" aria-pressed="${hard.includes(READ_OUT.lower(w))}">${w}</button>`), `<p class="tip">Which words were hard? Tap them.</p><p class="tip">Only you know. It is good to find some.</p>${onward('aloudWords', hard.length ? 'Practise them' : 'No hard words')}`);
  }
  if (q.step === 'word') {
    const word = q.hard[q.n], { parts, how } = READ_OUT.apart(word); // the sentence it is in: lineWith
    return spellWork('aloud oneword', `<p class="count">Word ${q.n + 1} of ${Math.min(q.hard.length, MOST_HARD)}</p><p class="word">${word}</p>${parts.length > 1 ? `<p class="bits">${parts.map(p => `<b>${p}</b>`).join('')}</p>` : ''}<p class="sentence">${lineWith(q.id, word)}</p>`,
      `${noVoiceHere()}<p class="tip">${{ odd: 'Learn this one by heart. Look at it, hear it, say it.', beats: 'Say each beat. Then say them fast.', sounds: 'Say each part. Then say it fast.', ed: 'The ed at the end is not a beat of its own. Hear it.' }[parts.length > 1 ? how : 'odd']}</p>${onward('aloudSaid', 'I said it')}`);
  }
  // Both readings, next to each other
  const ready = takesFor(q), first = VOICES.here(`${q.id}/first`), last = VOICES.here(`${q.id}/last`), day = first && first.date !== today() ? `, ${Number(first.date.slice(8))} ${MONTHS_SHORT[first.date.slice(5, 7) - 1]}` : '';
  const buttons = q.live ? '' : !ready && !(first?.sound || last?.sound) ? '<p class="tip" role="status">One moment …</p>' : `<div class="two">${[[first, 'first', `First time${day}`], [last, 'last', 'This time']].map(([t, k, name]) => t ? `<button data-do="aloudPlay" data-take="${k}">${name}</button>` : '').join('')}</div>`;
  return spellWork('aloud', head + pieceText(q.id), `${buttons}<p class="tip">${q.live ? 'You read it twice. Well done!' : 'Hear them both. What is different?'}</p>${onward('aloudDone', 'Finish')}`);
}
const MOST_HARD = 6, MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const stillAt = q => screen === 'work' && state.session && current() === q;
const again = q => { if (stillAt(q)) { save(); render(); } };
// After a reading, with a recording or without one
function wasRead(q, seconds) {
  const round = q.round ?? 0;
  (q.took ??= [])[round] = seconds;
  delete q.quiet;
  q.step = round ? 'both' : q.live ? 'tap' : 'hear';
  if (!round) q.line = 0;
}
function readLive(q, why) { VOICES.off(); q.live = why ?? q.live; delete q.quiet; q.step = 'look'; }
function startRecording(q) {
  q.step = 'look'; delete q.quiet;
  VOICES.record(() => again(q), () => { readLive(q, 'mic'); again(q); }, () => stopRecording(q));
}
async function stopRecording(q) {
  const wait = VOICES.finish();
  again(q);
  const take = await wait;
  if (!stillAt(q)) return;
  if (!take || !await VOICES.ready(take, READ_OUT.PIECES[q.id].lines)) { q.live = 'play'; wasRead(q, take?.seconds ?? null); again(q); return; }
  if (!stillAt(q)) return;
  if (!take.whole && !take.cuts) { q.quiet = true; q.step = 'look'; again(q); return; }
  const key = await VOICES.keep(q.id, take);
  if (!q.round) q.key = key;
  wasRead(q, take.whole ? take.seconds : take.cuts.at(-1) - take.cuts[0]);
  seenTakes.delete(q);
  again(q);
}

// ---------- Reading words from their sounds ----------
function decodeView(q) {
  const n = q.got.length, [word, group, teach] = q.words[n], silly = READ_OUT.isSilly(word), rhyme = READ_OUT.rhymeOf(word), tip = silly || teach ? SOUNDS[group].tip : SPELLING.tipFor(word);
  if (teach && !q.shown2) { const { title, looks } = SOUNDS[group]; return spellWork('sound', `<h1>${nice(title)}</h1><div class="looks">${looks.map(([when, example]) => `<div><p>${nice(when)}</p><p class="word">${inBold(example)}</p><button data-do="hearWord" data-word="${bareWord(example)}">Hear</button></div>`).join('')}</div>`, `<p class="tip">Look at this sound again. ${nice(tip)}</p>${onward('decodeReady', 'I am ready')}`); }
  const count = teach ? '<p class="count">One more with this sound</p>' : '', big = `<p class="word">${word}</p>`, { parts } = READ_OUT.apart(word);
  const bits = parts.length > 1 ? `<p class="bits">${parts.map(p => `<b>${p}</b>`).join('')}</p>` : '', says = silly ? `<p class="ask">It sounds like <b>${rhyme}</b>.</p>` : '';
  if (!q.said) return spellWork('decode', `${count}${big}<p class="ask">${silly ? 'This is a silly word. It means nothing. Read what you see.' : 'Read this word aloud.'}</p>`, `<p class="tip">Say it first. Then hear it.</p>${onward('decodeHear', 'I said it')}`);
  if (q.wrong) return spellWork('decode', `${count}${big}${bits}${says}`, `${noVoiceHere()}<p class="tip">Say each part. Then say it fast.</p>${onward('decodeNext', 'I said it again')}`);
  return spellWork('decode', `${count}${big}${says}${noVoice ? '<p class="warn">This iPad cannot read aloud. Ask a grown-up.</p>' : ''}`, `<p class="tip">Did you say the same?</p>${onward('decodeRight', 'Yes, the same')}<button data-do="decodeWrong">Not the same</button>`);
}
const sayDecode = q => say([aloudSay(q)], .75);
function decodeStep(ok) {
  const q = current();
  q.got.push(ok);
  delete q.said; delete q.wrong; delete q.shown2;
  if (q.got.length === q.words.length) READ_OUT.teachAgain(q, Math.random);
  if (q.got.length < q.words.length) return;
  answer(q.got.every(Boolean));
  advance();
}

Object.assign(spellViews, { pick: partView, aloud: aloudView, decode: decodeView });
Object.assign(spellActions, {
  // Straight to one part: 'hear', 'aloud' or 'decode'. For the page that plans the day, see read-aloud.js
  readOut({ part }) {
    actions.start({ door: 'listen' });
    if (screen !== 'work' || state.session?.door !== 'listen') return; // the questions are still loading
    hush();
    READ_OUT.place(state.session, READ_OUT.item(part, state));
    enterQuestion();
  },
  pickPart({ part }) {
    if (part === 'write') state.session.items.shift(); else READ_OUT.place(state.session, READ_OUT.item(part, state));
    enterQuestion();
  },
  aloudModel() { const q = current(), { lines } = READ_OUT.PIECES[q.id]; say((VOICES.here(q.key)?.whole ? lines : [lines[q.line ?? 0]]).flatMap(l => SPELLING.spoken(l)), .8); },
  aloudGo() {
    const q = current();
    hush();
    if (q.live) { q.step = 'live'; q.began = Date.now(); } else if (!VOICES.can()) readLive(q, 'mic'); else if (voiceOk()) startRecording(q); else q.step = 'ask';
  },
  aloudYes() { try { localStorage.setItem(VOICE_OK, '1'); } catch {} startRecording(current()); },
  aloudSwap() { const { items, pos } = state.session; hush(); items[pos] = { ...READ_OUT.item('hear', state), calm: true }; enterQuestion(); },
  aloudNo() { readLive(current(), 'own'); },
  aloudStop() {
    const q = current();
    if (VOICES.state() === 'on') { stopRecording(q); return; }
    const seconds = (Date.now() - q.began) / 1000;
    wasRead(q, seconds > 2 && seconds < 600 ? seconds : null); // longer: the page was closed in between
  },
  aloudMine() { const q = current(), t = VOICES.here(q.key); VOICES.play(t, t.whole ? undefined : q.line ?? 0); },
  aloudMove({ by }) { const q = current(), t = VOICES.here(q.key), n = q.line ?? 0; (t.moved ??= {})[n] = (t.moved[n] ?? 0) + by * .6; VOICES.play(t, n); },
  aloudBack() { const q = current(); hush(); q.line = Math.max(0, q.line - 1); },
  aloudNext() { const q = current(); hush(); if (VOICES.here(q.key)?.whole || q.line >= READ_OUT.PIECES[q.id].lines.length - 1) q.step = 'tap'; else q.line++; },
  aloudTap() { current().step = 'tap'; },
  aloudWords() { const q = current(); q.n = 0; q.step = q.hard?.length ? 'word' : 'look'; if (!q.hard?.length) q.round = 1; },
  aloudSaid() { const q = current(); hush(); if (++q.n >= Math.min(q.hard.length, MOST_HARD)) { q.step = 'look'; q.round = 1; } },
  aloudPlay({ take }) { VOICES.play(VOICES.here(`${current().id}/${take}`)); },
  aloudDone() { hush(); answer(true); advance(); },
  decodeReady() { hush(); current().shown2 = true; },
  decodeHear() { const q = current(); q.said = true; sayDecode(q); },
  decodeRight() { hush(); decodeStep(true); },
  decodeWrong() { const q = current(); q.wrong = true; sayDecode(q); },
  decodeNext() { hush(); decodeStep(false); },
  // On the parent page
  voiceWipe() {
    if (!confirm('会删掉这台设备上孩子的全部朗读录音，删了找不回来。\n朗读的日期、卡住的词和用时会留着。确定吗？')) return;
    VOICES.wipe().then(() => 'done', () => 'failed').then(r => { if (screen !== 'parent') return; render(); document.getElementById('voice-wiped').textContent = r === 'done' ? '已删掉。' : '没能删掉，请关掉网页再试一次。'; });
  },
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-hard]');
  if (!b || screen !== 'work') return;
  const q = current(), { hard } = b.dataset, on = !(q.hard ?? []).includes(hard);
  q.hard = on ? [...q.hard ?? [], hard] : q.hard.filter(w => w !== hard);
  for (const x of app.querySelectorAll('[data-hard]')) if (x.dataset.hard === hard) x.setAttribute('aria-pressed', on);
  app.querySelector('[data-do=aloudWords]').textContent = q.hard.length ? 'Practise them' : 'No hard words';
  save();
});

// ---------- For the grown-ups ----------
function voiceParent() {
  const { read, decode, left } = state.spell, takes = VOICES.kept(), rows = Object.entries(read).sort((a, b) => a[1].date < b[1].date ? 1 : -1).slice(0, 12);
  const speed = (id, s) => s ? `约 ${s < 60 ? `${s} 秒` : `${Math.floor(s / 60)} 分 ${s % 60} 秒`}，每分钟大约 ${READ_OUT.pace(id, s)} 个词` : '没有计时';
  const hard = Object.entries(decode).filter(([, r]) => r.right < r.of).map(([g]) => `<span lang="en">${nice(g)}</span>`), missed = Object.entries(left).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([w]) => `<span lang="en">${nice(w)}</span>`);
  const sounds = Object.keys(SILLY), triedSounds = sounds.filter(g => decode[g]).length;
  return `<h3>朗读：共 ${ALOUD_TEXTS.length} 段，念过 ${Object.keys(read).length} 段</h3>
    <p>孩子念一段短文，录下来，一句一句和示范对着听，自己点出卡住的词，练完再念一次。网页不会判断念得对不对，也不打分。</p>
    ${rows.length ? `<table><thead><tr><th>日期</th><th>短文</th><th>自己点的难词</th><th>第一次</th><th>最近一次</th></tr></thead><tbody>${rows.map(([id, r]) => `<tr><td>${r.date}</td><td lang="en">${READ_OUT.PIECES[id].title}</td><td>${r.stuck} 个${r.words.length ? `：<span lang="en">${r.words.join(', ')}</span>` : ''}</td><td>${speed(id, r.seconds[0])}</td><td>${speed(id, r.seconds[1])}</td></tr>`).join('')}</tbody></table>
    <p><small>每分钟几个词只是大约，停下来想、重念都算在里面。只用来和孩子自己以前比，不和别人比。念得快不等于念得好。</small></p>` : ''}
    ${doneList(ALOUD_TEXTS.map(([id, , title]) => [`<span lang="en">${title}</span>`, read[id] && `${dayOf(read[id].date)}，念过 ${read[id].times} 次`]))}
    <h3>录音和麦克风</h3>
    <p>只有孩子按了「Start reading」才会录，念完就停，最长 3 分钟。录音只存在这台设备的浏览器里，不上传，也不在备份里；换设备或清掉浏览器数据就没有了。每段短文只留第一次和最近一次，最多留 12 段，再多就删最旧的。</p>
    <p>现在存着 ${takes.length} 个录音${takes.length ? `，共 ${(takes.reduce((n, t) => n + t.size, 0) / 1e6).toFixed(1)} MB` : ''}。</p>
    ${takes.length ? '<button data-do="voiceWipe">删掉全部录音</button>' : ''}<p role="status" id="voice-wiped"></p>
    <h3>看词读出来：共 ${sounds.length} 组音，练过 ${triedSounds} 组</h3><p>${triedSounds ? `${hard.length ? `孩子自己说上次没念对的：${hard.join('、')}。` : '上次都说念对了。'}` : '还没有练过。'}<small> 对不对是孩子自己说的。</small></p>
    <h3>听写里漏掉的词</h3><p>${missed.length ? `孩子对着原句检查时没有打勾的：${missed.join('、')}。` : '没有。'}</p>`;
}
const voiceNews = () => { const n = Object.keys(state.spell.read).length; return n ? `念过 ${n} 段` : '还没有念过'; };
