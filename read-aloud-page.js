// The screens for reading aloud and for reading words, and the choice behind the Listen door. The rules are in read-aloud.js.
// Reading aloud: read it all once, listen to it, tap up to three hard lines, hear only these next to the example, tap the hard words, practise them, read it again, listen to both.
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
      take.cuts = READ_OUT.cut(loud, .05, lines); take.voiced = READ_OUT.voicedIn(loud, .05);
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
    const s = playing = wake().createBufferSource(), long = take.sound.duration;
    const from = line === undefined ? 0 : Math.min(Math.max(take.cuts[line] - .1, 0), long - .2), to = line === undefined ? long : Math.min(take.cuts[line + 1] + .1, long);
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
  document.addEventListener('click', e => { if (playing) hushTake(); if (mic && e.target.closest('[data-do=home], [data-do=pickAnother]')) off(); }, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) return; hushTake(); if (mic) { off(); if (screen === 'work') render(); } });
  document.addEventListener('DOMContentLoaded', () => { if (voiceOk()) look(); }); // nothing is opened on this iPad before the child said yes
  return { can, record, finish, off, keep, get, wake, ready, play, wipe, look, state: () => mic?.on, here: key => here.get(key), kept: () => kept };
})();

// A stored recording on the parent page. Is false when it cannot be played
async function playKept(key) {
  VOICES.wake(); // still inside the tap, or Safari stays silent
  const take = await VOICES.get(key);
  if (!take || !await VOICES.ready(take, READ_OUT.PIECES[key.split('/')[0]].lines)) return false;
  if (screen === 'parent') VOICES.play(take);
  return true;
}

// ---------- Behind the Listen door: which of the four ----------
const PARTS_HERE = { write: ['Write words', 'Listen, then write.'], hear: ['Listen to a story', 'Then answer the questions.'], aloud: ['Read aloud', 'Hear yourself read.'], decode: ['Read words', 'Real ones and silly ones.'] };
const partView = () => {
  const due = READ_OUT.forToday(state, today())?.part, waits = READ_OUT.waiting(state.session);
  return spellWork('pick', `<h1>Listen and write</h1><div class="parts">${Object.entries(PARTS_HERE).map(([id, [name, more]]) => `<button data-do="pickPart" data-part="${id}"><b>${name}</b><span>${more}</span>${waits.includes(id) ? '<small>Keep going</small>' : id === due ? '<small>For today</small>' : ''}</button>`).join('')}</div>`);
};

// On every page behind the Listen door, next to Home. Not on the choice itself
const pickButton = () => state.session.door === 'listen' && current().kind !== 'pick' ? '<button class="leave another" data-do="pickAnother">Pick another</button>' : '';

// ---------- Reading aloud ----------
// What is stored in the question: step, round (0: first reading, 1: again), took: seconds of each, key: the recording of this first reading, whole: it only plays as a whole, lines: the hard ones (none: all of them, from before there was a choice), line: which of these, warm: words of an earlier piece (from) that come first, hard: words, n: the word being practised,
// live: there is no recording, and why ('mic', 'play' or 'own')
const VOICE_OK = 'ai-tutor-voice-ok'; // the child was told about the microphone, and said yes
const voiceOk = () => { try { return !!localStorage.getItem(VOICE_OK); } catch { return false; } };
const pieceText = (id, word) => `<div class="piece ${READ_OUT.PIECES[id].level === 1 ? 'big' : ''}">${READ_OUT.PIECES[id].lines.map(l => `<p>${word ? l.replace(/([“‘]?)([\p{L}’-]*\p{L})([^\s\p{L}]*)/gu, (_, open, w, end) => `<span class="whole-word">${open}${word(w)}${end}</span>`) : l}</p>`).join('')}</div>`;
const WHY_LIVE = { mic: 'The microphone is not on. That is OK.', play: 'This iPad cannot play it back. That is OK.', own: '' };
// What Hear it says (hearLine in use.js, the one button of the whole site). Nothing while the microphone is on, before the child has read a word, and next to a recording: there the example has its own button
function aloudSay(q) {
  if (q.kind === 'pick') return Object.values(PARTS_HERE).map(([name, more]) => `${name}. ${more}`).join(' ');
  if (q.kind === 'lines' || q.kind === 'decode' && (q.step === 'quiz' || READ_OUT.onLadder(q) || q.ears)) return VOICES.state() ? '' : moreSay(q); // read-aloud-more.js
  if (q.kind === 'decode') { if (!q.said) return ''; const [word] = q.words[q.got.length], rhyme = READ_OUT.rhymeOf(word); return rhyme ? `It sounds like ${rhyme}.` : WORDS[word] ? `${word}. ${tidy(WORDS[word])}` : ''; }
  if (VOICES.state()) return '';
  if (q.step === 'quiz') return moreSay(q);
  if (q.tell) return q.tell === 'ask' ? ASK_FIRST.join(' ') : `Now you tell it. ${CUE_WORDS.map((w, i) => `${w}: ${LISTEN_CUES[q.id][i]}.`).join(' ')}`;
  if (q.step === 'ask') return ASK_FIRST.join(' ');
  if (q.step === 'look') return tidy(READ_OUT.PIECES[q.id].lines.join(' '));
  if (q.step === 'tap') return 'Which words were hard? Tap them.';
  const [id, list] = q.step === 'warm' ? [q.from, q.warm] : [q.id, q.hard];
  return ['word', 'warm'].includes(q.step) ? `${tidy(list[q.n])}. ${tidy(lineWith(id, list[q.n]))}` : '';
}
const ASK_FIRST = ['This iPad can record you. Then you can hear yourself read.', 'The recording stays on this iPad. It is not sent to anybody.'];
const lineWith = (id, word) => READ_OUT.PIECES[id].lines.find(l => READ_OUT.wordsIn(l).some(w => READ_OUT.lower(w) === word));
const noVoiceHere = () => noVoice ? '<p class="warn">This iPad cannot read aloud. Ask a grown-up to read it to you.</p>' : '';
// A recording that cannot be a reading of all of it (takeWrong in read-aloud.js): asked for once more, kindly. After the second one it goes on, and the parent page says so
const TAKE_ASKS = { quiet: 'I could not hear you. Sit close to the iPad and read it again.', short: 'That was very short. Please read all the way to the last line.', fast: 'That was very fast. Please read it again, slowly, like a story.' };
function askAgain(q, take, words, seconds) {
  const round = q.round ?? 0, before = q.redo?.[round], why = !take.whole && !take.cuts ? 'quiet' : READ_OUT.takeWrong(words, seconds, take.voiced);
  if (before) before.fixed = !why; else if (why) (q.redo ??= [])[round] = { why };
  if (!why || before && (take.whole || take.cuts)) return false;
  q.quiet = why; q.step = 'look';
  return true;
}
// The takes that this step needs, brought back after the page was closed
function takesFor(q) {
  const keys = ['whole', 'hear'].includes(q.step) ? [q.key] : q.step === 'both' ? [`${q.id}/first`, `${q.id}/last`] : [], { lines } = READ_OUT.PIECES[q.id];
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
  if (q.step === 'look') return spellWork('aloud', head + pieceText(q.id), `${noVoiceHere()}<p class="tip" role="status">${q.quiet ? TAKE_ASKS[q.quiet] ?? TAKE_ASKS.quiet : q.live && !round ? `${WHY_LIVE[q.live]} Read it to a grown-up.` : round ? 'Now read it all once more.' : voice() ? 'Look at it first, or tap Hear it.' : 'Look at it first.'}</p>${onward('aloudGo', 'Start reading')}${q.quiet ? '<button data-do="aloudNo">Read without recording</button>' : ''}${notHere(q)}`);
  if (q.step === 'whole' || q.step === 'hear') {
    const ready = takesFor(q), take = VOICES.here(q.key);
    if (!take || !take.sound && !take.whole) return ready ? spellWork('aloud', head + pieceText(q.id), `<p class="tip">The recording is not here any more.</p>${onward('aloudTap', 'Go on')}`) : spellWork('aloud', head, '<p class="tip" role="status">One moment …</p>');
    if (q.step === 'whole') {
      const mine = q.lines ?? [], text = take.whole ? pieceText(q.id) : `<div class="piece ${READ_OUT.PIECES[q.id].level === 1 ? 'big' : ''}">${lines.map((l, i) => `<p><button data-hard-line="${i}" aria-pressed="${mine.includes(i)}">${l}</button></p>`).join('')}</div>`;
      return spellWork('aloud', head + text, `<button data-do="aloudAll">Hear yourself</button>${take.whole ? '<p class="tip">That is you! Listen to all of it.</p>' : `<p class="tip">Which lines were hard? Tap up to ${READ_OUT.HARD_LINES} lines.</p>`}${onward('aloudLines', linesGo(q))}`);
    }
    const mine = q.lines ?? lines.map((_, i) => i), n = q.line ?? 0;
    // First the example, slowly, with a light on each word. Then the child reads the line
    const turn = q.echo || noVoice || !voice();
    return spellWork('aloud by-line', `<p class="count">${q.lines ? 'Hard line' : 'Line'} ${n + 1} of ${mine.length}</p><p class="oneline">${lightWords(lines[mine[n]])}</p>${turn ? `<div class="two"><button data-do="aloudModel">Hear it slowly again</button><button data-do="aloudMine">Hear how I read it</button></div>` : ''}`, `${noVoiceHere()}<p class="tip" role="status">${turn ? 'Your turn. Read this line out loud.' : 'Listen first. Look at each word as it lights up.'}</p>${n ? '<button data-do="aloudBack">Line before</button>' : ''}${turn ? onward('aloudNext', 'I read it') : onward('aloudModel', 'Hear it slowly')}`);
  }
  if (q.step === 'tap') {
    const hard = q.hard ?? [];
    return spellWork('aloud', head + pieceText(q.id, w => `<button data-hard="${READ_OUT.lower(w)}" aria-pressed="${hard.includes(READ_OUT.lower(w))}">${w}</button>`), `<p class="tip">Which words were hard? Tap them.</p><p class="tip">Only you know. It is good to find some.</p>${onward('aloudWords', hard.length ? 'Practise them' : 'No hard words')}`);
  }
  if (q.step === 'word' || q.step === 'warm') {
    const warm = q.step === 'warm', list = warm ? q.warm : q.hard, word = list[q.n], { parts, how } = READ_OUT.apart(word); // the sentence it is in: lineWith
    return spellWork('aloud oneword', `<p class="count">${warm ? 'From last time: word' : 'Word'} ${q.n + 1} of ${warm ? list.length : Math.min(list.length, READ_OUT.mostHard(q.id, state))}</p><p class="word">${word}</p>${parts.length > 1 ? `<p class="bits">${parts.map(p => `<b>${p}</b>`).join('')}</p>` : ''}<p class="sentence">${lineWith(warm ? q.from : q.id, word)}</p>`,
      `${noVoiceHere()}<p class="tip">${{ odd: 'Learn this one by heart. Look at it, hear it, say it.', beats: 'Say each beat. Then say them fast.', sounds: 'Say each part. Then say it fast.', ed: 'The ed at the end is not a beat of its own. Hear it.' }[parts.length > 1 ? how : 'odd']}</p>${onward('aloudSaid', 'I said it')}`);
  }
  if (q.step === 'quiz') return quizView(q); // read-aloud-more.js
  // Both readings, next to each other
  const ready = takesFor(q), first = VOICES.here(`${q.id}/first`), last = VOICES.here(`${q.id}/last`), day = first && first.date !== today() ? `, ${Number(first.date.slice(8))} ${MONTHS_SHORT[first.date.slice(5, 7) - 1]}` : '';
  const buttons = q.live ? '' : !ready && !(first?.sound || last?.sound) ? '<p class="tip" role="status">One moment …</p>' : `<div class="two">${[[first, 'first', `First time${day}`], [last, 'last', 'This time']].map(([t, k, name]) => t ? `<button data-do="aloudPlay" data-take="${k}">${name}</button>` : '').join('')}</div>`;
  return spellWork('aloud', head + pieceText(q.id), `${buttons}<p class="tip">${q.live ? 'You read it twice. Well done!' : 'Hear them both. What is different?'}</p>${onward('aloudDone', 'Finish')}`);
}
const linesGo = q => q.lines?.length ? 'Hear these lines' : VOICES.here(q.key)?.whole ? 'Go on' : 'No hard lines';
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const stillAt = q => screen === 'work' && state.session && current() === q;
const again = q => { if (stillAt(q)) { save(); render(); } };
// After a reading, with a recording or without one
function wasRead(q, seconds) {
  const round = q.round ?? 0;
  (q.took ??= [])[round] = seconds;
  delete q.quiet;
  q.step = round ? 'both' : q.live ? 'tap' : 'whole';
  if (!round) { q.line = 0; q.lines = []; }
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
  const seconds = take.whole || !take.cuts ? take.seconds : take.cuts.at(-1) - take.cuts[0];
  if (askAgain(q, take, READ_OUT.countWords(q.id), seconds)) { again(q); return; }
  const key = await VOICES.keep(q.id, take);
  if (!q.round) { q.key = key; if (take.whole) q.whole = true; }
  wasRead(q, seconds);
  seenTakes.delete(q);
  again(q);
}

// ---------- After a story: tell it in your own words ----------
// q.tell: 'tell', or 'ask' before the first recording. Nobody marks this. The recording is only for now: it is not stored, and it is gone when the page is closed.
const CUE_WORDS = ['First', 'Then', 'Last'], tellings = new WeakMap(); // question: its recording
function tellView(q) {
  const { title } = LISTENING.find(t => t.id === q.id), mic = VOICES.state(), take = tellings.get(q);
  if (q.tell === 'ask') return spellWork('aloud ask-first', `<h1>${nice(title)}</h1>${ASK_FIRST.map(s => `<p class="ask">${s}</p>`).join('')}`, `<p class="tip">The iPad will ask you, too. Tap Allow.</p>${onward('tellYes', 'Yes, record me')}<button data-do="tellNo">No. I will tell a grown-up.</button>`);
  const show = `<h1>${nice(title)}</h1><p class="ask">Now you tell it. Use your own words.</p><div class="cues">${LISTEN_CUES[q.id].map((c, i) => `<p><small>${CUE_WORDS[i]}</small>${c}</p>`).join('')}</div>`;
  if (mic === 'on') return spellWork('aloud tell', show, `<p class="rec" role="status">Recording. Tell it now!</p>${onward('tellStop', 'I have finished')}`);
  if (mic) return spellWork('aloud tell', show, `<p class="tip" role="status">${mic === 'ask' ? 'One moment. The iPad asks for the microphone.' : 'One moment …'}</p>${mic === 'ask' ? '<button data-do="tellNo">Tell it without it</button>' : ''}`);
  return spellWork('aloud tell', show, `<p class="tip" role="status">${q.failed ? 'I cannot record you now. That is OK. Tell it to a grown-up.' : q.faint ? 'I could not hear you. Sit close to the iPad and tell it again.' : take ? 'Hear yourself. Did you say how it ends?' : 'Tell it to a grown-up. There is no wrong way.'}</p>${take ? '<button data-do="tellHear">Hear yourself</button>' : ''}${q.failed || !VOICES.can() ? '' : `<button data-do="tellRecord">${take ? 'Tell it again' : 'Record me'}</button>`}${onward('tellDone', 'I have told it')}`);
}
function recordTelling(q) {
  q.tell = 'tell';
  VOICES.record(() => again(q), () => { q.failed = true; again(q); }, () => stopTelling(q));
}
async function stopTelling(q) {
  const wait = VOICES.finish();
  again(q);
  const take = await wait;
  if (take && await VOICES.ready(take, ['all'])) { q.faint = !take.whole && !take.cuts; if (!q.faint) tellings.set(q, take); } else if (stillAt(q)) q.failed = true;
  again(q);
}

// ---------- Reading words from their sounds ----------
function decodeView(q) {
  if (q.step === 'quiz') return quizView(q);
  if (READ_OUT.onLadder(q)) return ladderView(q);
  if (q.ears && !noVoice) return earView(q); // the page can tell: read-aloud-more.js
  const n = q.got.length, [word, group, teach] = q.words[n], silly = READ_OUT.isSilly(word), rhyme = READ_OUT.rhymeOf(word), tip = silly || teach ? SOUNDS[group].tip : SPELLING.tipFor(word);
  if (teach && !q.shown2) { const { title, looks } = SOUNDS[group]; return spellWork('sound', `<h1>${nice(title)}</h1><div class="looks">${looks.map(([when, example]) => `<div><p>${nice(when)}</p><p class="word">${inBold(example)}</p><button data-do="hearWord" data-word="${bareWord(example)}">Hear</button></div>`).join('')}</div>`, `<p class="tip">Look at this sound again. ${nice(tip)}</p>${onward('decodeReady', 'I am ready')}`); }
  const count = teach ? '<p class="count">One more with this sound</p>' : '', big = `<p class="word">${word}</p>`, { parts } = READ_OUT.apart(word);
  const bits = parts.length > 1 ? `<p class="bits">${parts.map(p => `<b>${p}</b>`).join('')}</p>` : '', says = rhyme ? `<p class="ask">It sounds like <b>${rhyme}</b>.</p>` : '';
  if (!q.said) return spellWork('decode', `${count}${big}<p class="ask">${silly ? 'This is a silly word. It means nothing. Read what you see.' : 'Read this word aloud.'}</p>`, `<p class="tip">Say it first. Then hear it.</p>${onward('decodeHear', 'I said it')}`);
  if (q.wrong) return spellWork('decode', `${count}${big}${bits}${says}`, `${noVoiceHere()}<p class="tip">Say each part. Then say it fast.</p>${onward('decodeNext', 'I said it again')}`);
  return spellWork('decode', `${count}${big}${says}${noVoice ? '<p class="warn">This iPad cannot read aloud. Ask a grown-up.</p>' : ''}`, `<p class="tip">Did you say the same?</p>${onward('decodeRight', 'Yes, the same')}<button data-do="decodeWrong">Not the same</button>`);
}
const sayDecode = q => say([aloudSay(q)], .75);
function decodeStep(ok) {
  const q = current();
  q.got.push(ok);
  delete q.said; delete q.wrong; delete q.shown2; delete q.ears;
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
    if (!READ_OUT.choose(state.session, part, () => READ_OUT.item(part, state, Math.random, true))) { // the words are done already: new ones. What waits in the other parts comes along
      const { kept } = state.session;
      state.session = null;
      actions.start({ door: 'listen' });
      state.session.kept = kept;
      READ_OUT.choose(state.session, part);
    }
    enterQuestion();
    fetchClips();
  },
  pickAnother() { hush(); READ_OUT.leave(state.session); enterQuestion(); },
  aloudAll() { VOICES.play(VOICES.here(current().key)); },
  aloudLines() { const q = current(); hush(); q.step = q.lines?.length ? 'hear' : 'tap'; q.line = 0; delete q.echo; },
  aloudModel() { const q = current(); q.echo = true; const line = READ_OUT.PIECES[q.id].lines[lineOn(q)]; setTimeout(() => showLight(line)); sayLit(line); }, // the page is drawn again after this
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
  aloudMine() { const q = current(); VOICES.play(VOICES.here(q.key), lineOn(q)); },
  aloudBack() { const q = current(); hush(); delete q.echo; q.line = Math.max(0, q.line - 1); },
  aloudNext() { const q = current(); hush(); delete q.echo; if (q.line >= (q.lines ?? READ_OUT.PIECES[q.id].lines).length - 1) q.step = 'tap'; else q.line++; },
  aloudTap() { current().step = 'tap'; },
  aloudWords() { const q = current(); q.n = 0; if (q.hard?.length) q.step = 'word'; else startQuiz(q); },
  aloudSaid() { const q = current(); hush(); if (q.step === 'warm') { if (++q.n >= q.warm.length) { q.step = 'look'; delete q.n; } } else if (++q.n >= Math.min(q.hard.length, READ_OUT.mostHard(q.id, state))) startQuiz(q); },
  aloudPlay({ take }) { VOICES.play(VOICES.here(`${current().id}/${take}`)); },
  aloudDone() { hush(); answer(true); advance(); },
  tellRecord() { if (voiceOk()) recordTelling(current()); else current().tell = 'ask'; },
  tellYes() { try { localStorage.setItem(VOICE_OK, '1'); } catch {} recordTelling(current()); },
  tellNo() { VOICES.off(); current().tell = 'tell'; },
  tellStop() { stopTelling(current()); },
  tellHear() { VOICES.play(tellings.get(current())); },
  tellDone() { hush(); VOICES.off(); advance(); },
  decodeReady() { hush(); current().shown2 = true; },
  decodeHear() { const q = current(), ask = voice() && READ_OUT.askOf(q.words[q.got.length][0]); q.said = true; if (ask) q.ears = { ...newEars(ask), turn: 0 }; else sayDecode(q); },
  decodeRight() { hush(); decodeStep(true); },
  decodeWrong() { const q = current(); q.wrong = true; sayDecode(q); },
  decodeNext() { hush(); decodeStep(false); },
  // On the parent page
  voiceWipe() {
    if (!confirm('会删掉这台设备上孩子的全部朗读录音，删了找不回来。\n朗读的日期、卡住的词和用时会留着。确定吗？')) return;
    VOICES.wipe().then(() => 'done', () => 'failed').then(r => { if (screen !== 'parent') return; render(); document.getElementById('voice-wiped').textContent = r === 'done' ? '已删掉。' : '没能删掉，请关掉网页再试一次。'; });
  },
});
const lineOn = q => q.lines ? q.lines[q.line ?? 0] : q.line ?? 0; // its place in the piece
document.addEventListener('click', e => {
  const b = e.target.closest('[data-hard-line]');
  if (!b || screen !== 'work') return;
  const q = current(), i = +b.dataset.hardLine, on = !(q.lines ??= []).includes(i);
  if (on && q.lines.length >= READ_OUT.HARD_LINES) return;
  q.lines = on ? [...q.lines, i].sort((x, y) => x - y) : q.lines.filter(x => x !== i);
  b.setAttribute('aria-pressed', on);
  app.querySelector('[data-do=aloudLines]').textContent = linesGo(q);
  save();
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
  const redoText = r => r ? `${{ quiet: '几乎没有声音', short: '太短，不像读完了', fast: '太快，不像在读' }[r[0]]}，请孩子再读一次${r[1] ? '，第二次正常' : '；第二次还是不对，或没有再录。请您听一下'}` : '正常';
  const slips = Object.values(decode).filter(r => r.slip), heard = Object.values(decode).reduce((n, r) => n + (r.seen ?? 0), 0);
  const hard = Object.entries(decode).filter(([, r]) => r.right < r.of).map(([g]) => `<span lang="en">${nice(g)}</span>`), missed = Object.entries(left).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([w]) => `<span lang="en">${nice(w)}</span>`);
  const linesDone = Object.entries(state.spell.lines).filter(([id]) => TEXTS[id]).sort((a, b) => a[1].date < b[1].date ? 1 : -1).slice(0, 8);
  const sounds = Object.keys(SILLY), triedSounds = sounds.filter(g => decode[g]).length;
  return `<h3>朗读：共 ${ALOUD_TEXTS.length} 段，念过 ${Object.keys(read).length} 段</h3>
    <p>孩子念一段短文，录下来，听一遍，自己点出最多 2 行难的，只拿这几行和示范对着听，再点出卡住的词练一练。然后网页从这段里挑 3 个词：孩子先自己念，再听三个词，选出是哪一个。选错的词下次朗读再来。最后整段再念一次。整段念得对不对，网页听不出，也不打分。它只看得出三件事：几乎没有声音、短得不可能读完、快得不可能是在读（一分钟超过 260 个词）。这时会请孩子再读一次，结果写在「录音」一栏。</p>
    ${rows.length ? `<table><thead><tr><th>日期</th><th>短文</th><th>自己点的难词</th><th>网页查的词</th><th>第一次</th><th>最近一次</th><th>录音</th></tr></thead><tbody>${rows.map(([id, r]) => `<tr><td>${r.date}</td><td lang="en">${READ_OUT.PIECES[id].title}</td><td>${r.stuck} 个${r.words.length ? `：<span lang="en">${r.words.join(', ')}</span>` : ''}</td><td>${r.ear ? `${r.ear[1]} 个对 ${r.ear[0]} 个` : '没有查'}</td>${takesOf(id).map((take, i) => `<td>${speed(id, r.seconds[i])}${takeButton(take, '放录音', 'takes-told')}</td>`).join('')}<td>${redoText(r.redo)}</td></tr>`).join('')}</tbody></table><p role="status" id="takes-told"></p>
    <p><small>每分钟几个词只是大约，停下来想、重念都算在里面。只用来和孩子自己以前比，不和别人比。念得快不等于念得好。</small></p>` : ''}
    ${READ_OUT.weak(state).words.length ? `<p>朗读后选错、或您打了叉，还会再问的词：<span lang="en">${READ_OUT.weak(state).words.join(', ')}</span></p>` : ''}
    ${doneList(ALOUD_TEXTS.map(([id, , title]) => [`<span lang="en">${title}</span>`, read[id] && `${dayOf(read[id].date)}，念过 ${read[id].times} 次`]))}
    <h3>录音和麦克风</h3>
    <p>只有孩子按了「Start reading」才会录，念完就停，最长 3 分钟。录音只存在这台设备的浏览器里，不上传，也不在备份里；换设备或清掉浏览器数据就没有了。每段短文只留第一次和最近一次，最多留 12 段，再多就删最旧的。</p>
    <p>现在存着 ${takes.length} 个录音${takes.length ? `，共 ${(takes.reduce((n, t) => n + t.size, 0) / 1e6).toFixed(1)} MB` : ''}。</p>
    ${takes.length ? '<button data-do="voiceWipe">删掉全部录音</button>' : ''}<p role="status" id="voice-wiped"></p>
    <h3>看词读出来：共 ${sounds.length} 组音，练过 ${triedSounds} 组</h3><p>${triedSounds ? `${hard.length ? `上次没念对的：${hard.join('、')}。` : '上次都念对了。'}` : '还没有练过。'}<small> 真词对不对是孩子自己说的。假词由网页查：孩子先自己念，再听三个很像的真词，选出音一样的那个；然后换三个词再选一次，两次都对才算对。</small></p>
    ${heard ? `<p>网页查过的假词，最近一轮共 ${heard} 个，${slips.length ? `选错的：</p><ul>${slips.map(({ slip: [w, chose] }) => { const { how, words } = READ_OUT.slipAsk([w, chose]); return `<li><b lang="en">${w}</b>：${how === 'ends' ? '结尾' : '开头'}应该和 <span lang="en">${words[0]}</span> 一样，孩子${chose ? `选了 <span lang="en">${chose}</span>` : '说还不知道'}</li>`; }).join('')}</ul>` : '全部选对。</p>'}` : ''}
    ${linesDone.length ? `<h3>读完短文，挑 3 行读出声</h3><ul>${linesDone.map(([id, r]) => `<li>${r.date}，<span lang="en">${TEXTS[id][2]}</span>，录音：${redoText(r.redo)}</li>`).join('')}</ul>` : ''}
    <h3>听写里漏掉的词</h3><p>${missed.length ? `孩子对着原句检查时没有打勾的：${missed.join('、')}。` : '没有。'}</p>`;
}
const voiceNews = () => { const n = Object.keys(state.spell.read).length; return n ? `念过 ${n} 段` : '还没有念过'; };
