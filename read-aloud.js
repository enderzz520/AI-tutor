// Listening, reading aloud and reading words: which one is due, which piece comes, how the words come apart, where the lines of a recording begin, and the records.
// No DOM and no sound here, so Node can test it. The screens are in read-aloud-page.js. The records are in state.spell: heard, read, decode.
//
// FOR THE PAGE THAT PLANS THE DAY (Today):
//   const t = READ_OUT.forToday(state, today());
//   → null: not yet (where to start is not finished), or one of the three was done today already. Otherwise
//   → { part: 'hear' | 'aloud' | 'decode', minutes, seconds, item }
//   Either put the item into the practice:   session.items.push(t.item)    It works there like every other question; its kind is t.part.
//     Count t.seconds for it: estimate() of core.js does not know these kinds (or use READ_OUT.secondsOf(item)).
//   Or show a button that goes straight to it:   <button data-do="readOut" data-part="${t.part}">
//   Call it once a day. By the dates in the records it gives a child who is not sure of the sounds yet: each of the three in turn, so every one at least twice in 7 days.
//   Everybody else: 3 stories, 3 times reading aloud, and once reading words. Days without practice do not break it.
//   Today does this: quietPart() in core.js. In there the item also has calm: true.
if (typeof module !== 'undefined') { Object.assign(globalThis, require('./words.js')); Object.assign(globalThis, require('./words-2.js'), require('./listening.js'), require('./read-aloud-data.js'), require('./read-aloud-ask.js')); }
//
// FOR THE PARENT PAGE: what is weak in listening and in reading words.
//   const w = READ_OUT.weak(state);   → { listening, sounds, words }
//   listening: null, or { right, of, stories: [{ id, title, date, right, of }, …] } when the newest three stories together have less than half right (first tries only). Null too when there were fewer than three.
//   sounds: [{ group, times, slip }] the groups of sounds (names as in SOUNDS of words-2.js) that were not all right two times in a row or more, the most often first. times: how many in a row. slip: [silly word, the word that the child took for it ('' for "not sure")] or null.
//   words: the words that were chosen wrong after reading a piece aloud, or that a grown-up crossed out in the weekly check, and that have not been right since, the oldest first.
//
// AFTER A SHORT TEXT (Today): three of its lines, read aloud, about a minute.
//   const l = READ_OUT.linesAfter(textId, state);   → null: not yet, done before, or no three lines are worth it. Otherwise { part: 'lines', minutes, seconds, item }. Put l.item into the practice, as above.
const READ_OUT = (() => {
  const SECONDS = { hear: 110, aloud: 300, decode: 180, lines: 60 }; // decode: the child also listens to three words after each silly one, two times, and builds one word sound by sound
  const LONGER = [0, 40, 80, 120]; // a longer story, by step: 23 seconds more for every 50 words, and 17 for every question more
  const secondsOf = item => SECONDS[item.kind] + (item.kind === 'hear' ? LONGER[stepOf(LISTENING.find(t => t.id === item.id)) - 1] : 0);
  const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
  const shuffled = (rng, list) => list.map(x => [rng(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const latest = records => Object.values(records).reduce((d, r) => r.date > d ? r.date : d, '');
  // Never done, in order. Then the ones that were not all right, then the one from longest ago.
  const oldest = (ids, records) => ids.find(id => !records[id]) ?? [...ids].sort((a, b) => (records[a].right === records[a].of) - (records[b].right === records[b].of) || (records[a].date < records[b].date ? -1 : records[a].date > records[b].date ? 1 : 0))[0];

  // ---------- Which one is due ----------
  function unsure(state) {
    const all = Object.values(state.spell.decode), right = all.reduce((n, r) => n + r.right, 0), of = all.reduce((n, r) => n + r.of, 0);
    const recent = state.log.filter(e => e.done && e.of).slice(-6), slow = recent.length && recent.reduce((n, e) => n + e.right, 0) / recent.reduce((n, e) => n + e.of, 0) < .6;
    return slow || state.placement.group < 8 && !(of >= 24 && right / of > .9) || of >= 8 && right / of < .8;
  }
  function forToday(state, today, rng = Math.random) {
    const { spell } = state, last = { decode: latest(spell.decode), hear: latest(spell.heard), aloud: latest(spell.read) };
    if (!state.placement.done || Object.values(last).includes(today)) return null;
    const wrote = latest(state.dict.records); // a sentence to write is listening too: it takes the turn of a story, but there is one story a week. Not for a child who is not sure of the sounds: there each has its turn anyway
    if (last.hear && wrote > last.hear && !unsure(state) && days(last.hear, today) < 6) last.hear = wrote;
    const often = unsure(state) ? { decode: 1, hear: 1, aloud: 1 } : { hear: 3, aloud: 3, decode: 1 };
    const part = Object.keys(often).map(p => [last[p] ? Math.min(days(last[p], today), 30) * often[p] : 100, p]).reduce((a, b) => b[0] > a[0] ? b : a)[1];
    const it = item(part, state, rng), seconds = secondsOf(it);
    return { part, minutes: Math.round(seconds / 60), seconds, item: it };
  }
  // long: a story of two minutes may come. Only the Listen door has the time for it
  const item = (part, state, rng = Math.random, long = false) => ({ hear: hearItem, aloud: aloudItem, decode: decodeItem })[part](state, rng, long);
  // ---------- The four parts behind the Listen door ----------
  // The child does one at a time. session.items has only this one; what waits is in session.kept: part: its questions. A part that was begun goes on where it was, a part that was only opened is chosen anew.
  const partOf = q => ['hear', 'aloud', 'decode'].includes(q.kind) ? q.kind : 'write';
  const started = q => q.kind === 'aloud' ? !['look', 'ask'].includes(q.step) || !!(q.round || q.took || q.n) : q.kind === 'hear' ? !!(q.ready || q.got.length) : !!(q.put?.length || q.step || q.got?.length || ['ok', 'wrote', 'tries', 'said', 'shown2', 'retry'].some(k => q[k] !== undefined));
  // Pick another: the choice is on the screen again
  function leave(session) {
    const { items, pos } = session, kept = session.kept ??= {};
    if (items[pos].kind === 'pick') return;
    const rest = items.splice(pos), part = partOf(rest[0]);
    if (part === 'write' || rest.some(started)) kept[part] = rest;
    items.push({ kind: 'pick' });
  }
  // One part instead of the choice. make: gives a new question of this part. Is false when there are no words to write any more: then a new practice is needed
  function choose(session, part, make) {
    const { items, pos } = session, kept = session.kept ??= {}, rest = items.splice(pos + 1); // behind the first choice are the words of the day
    if (rest.length) kept.write = rest;
    if (part === 'write' && !kept.write) return false;
    session.more = true;
    items.splice(pos, 1, ...(kept[part] ?? [make()]));
    session.from = pos;
    delete kept[part];
    return true;
  }
  // What was begun and waits: the choice says so
  const waiting = ({ items, pos, kept = {} }) => Object.keys(kept).filter(p => kept[p].some(started) || p === 'write' && items.slice(0, pos).some(q => partOf(q) === 'write' && q.kind !== 'pick'));
  // Before the last question of a part is left behind: when another part was begun, the choice comes once more. Says whether it does
  function another(session) {
    if (session?.door !== 'listen' || session.pos < session.items.length - 1 || session.items[session.pos].kind === 'pick' || !waiting(session).length) return false;
    session.items.push({ kind: 'pick' });
    return true;
  }
  // Straight to one part, from outside the choice
  function place(session, it) {
    if (session.items[session.pos].kind === it.kind) return; // it is open already
    leave(session);
    choose(session, partOf(it), () => it);
  }

  // ---------- A story to listen to ----------
  // The pieces get longer in steps: 1 is about 50 words, then about 100, 150 and 200. One step up when the last three pieces of a step went well, one down when they went badly, until three of the step below went well again
  const stepOf = t => t.step ?? 1, LAST_STEP = 4;
  function hearStep({ spell: { heard } }) {
    const newest = list => list.map(t => heard[t.id]).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 3), last = (step, after = '') => newest(LISTENING.filter(t => !t.long && stepOf(t) === step && heard[t.id]?.date > after));
    const share = list => list.length < 3 ? null : list.reduce((n, r) => n + r.right, 0) / list.reduce((n, r) => n + r.of, 0), well = list => share(list) >= .8;
    const top = Math.max(1, ...LISTENING.filter(t => !t.long && heard[t.id]).map(stepOf));
    if (well(last(top))) return Math.min(top + 1, LAST_STEP);
    let step = top; // a short piece in between does not count for a longer step
    for (let here = last(step); step > 1 && here.length === 3 && share(here) < .5 && !well(last(step - 1, here.find(r => r.right * 2 < r.of).date)); here = last(step)) step--;
    return step;
  }
  function hearItem(state, rng, long) {
    const step = hearStep(state), { heard } = state.spell, day = list => list.reduce((d, t) => heard[t.id]?.date > d ? heard[t.id].date : d, ''), of = yes => LISTENING.filter(t => !!t.long === yes);
    const two = long && step === LAST_STEP && day(of(true)) <= day(of(false)); // turn by turn, one of two minutes and a shorter one
    // In Today a longer story and a short one take turns, so that listening does not take the time of something else. The short ones that are hardest come first
    const last = LISTENING.filter(t => heard[t.id]).sort((a, b) => heard[a.id].date < heard[b.id].date ? 1 : -1)[0], brief = !long && step > 1 && stepOf(last) > 1;
    const near = brief ? of(false).filter(t => stepOf(t) === 1).sort((a, b) => b.level - a.level) : of(two).sort((a, b) => Math.abs(stepOf(a) - step) - Math.abs(stepOf(b) - step) || stepOf(a) - stepOf(b));
    const id = oldest(near.map(t => t.id), heard), t = LISTENING.find(t => t.id === id);
    return { kind: 'hear', id, plays: 0, got: [], orders: t.ask.map(() => shuffled(rng, [0, 1, 2, 3])) };
  }

  // ---------- Reading aloud ----------
  const PIECES = Object.fromEntries(ALOUD_TEXTS.map(([id, level, title, text]) => [id, { id, level, title, lines: text.split('|') }]));
  const wordsIn = line => line.match(/[\p{L}’-]*\p{L}/gu) ?? [];
  const lower = word => word.toLowerCase();
  const countWords = id => PIECES[id].lines.flatMap(wordsIn).length;
  // About the level of the short texts. One lower after a piece with many hard words
  function aloudLevel({ reading, spell: { read } }) {
    const level = Math.min(Math.max(reading.level, 1), 3), [id, last] = Object.entries(read).sort((a, b) => a[1].date < b[1].date ? 1 : -1)[0] ?? [];
    return Math.max(1, last && PIECES[id].level >= level && last.stuck / countWords(id) > .12 ? level - 1 : level);
  }
  function aloudItem(state) {
    const level = aloudLevel(state), { read } = state.spell, ids = ALOUD_TEXTS.filter(t => t[1] === level).map(t => t[0]), old = missedWords(state);
    return { kind: 'aloud', id: ids.find(id => !read[id]) ?? ids.reduce((a, b) => read[b].date < read[a].date ? b : a), step: old ? 'warm' : 'look', ...(old && { warm: old.wrong, from: old.id, n: 0 }) };
  }
  // The words that a grown-up crossed out in the newest weekly check, until they were practised (listen-check.js)
  const lastCheck = ({ spell: { check } }) => Object.entries(check).sort((a, b) => a[0] < b[0] ? 1 : -1)[0]?.[1];
  const missedWords = state => { const c = lastCheck(state); return c && !c.done && c.wrong.length ? c : null; };
  // The parts of reading aloud, and in which one the child is. Without a recording there is nothing to listen to; one that only plays as a whole has no lines
  const HARD_LINES = 2, HARD_WORDS = 3; // so many are practised at most: the three words at the end need their time too
  function aloudPart({ step, round, live, whole, warm }) {
    const parts = [...(warm ? ['warm'] : []), 'read', ...(live ? [] : ['listen', ...(whole ? [] : ['lines'])]), 'words', 'again'];
    const now = round ? 'again' : { warm: 'warm', whole: 'listen', hear: 'lines', tap: 'words', word: 'words', quiz: 'words' }[step] ?? 'read';
    return [parts.indexOf(now) + 1, parts.length];
  }
  // After the reading: three words of the piece that the page can check, and before them the one that has waited longest from another piece. PIECE_ASKS: read-aloud-ask.js
  const quizAsk = word => ({ how: 'same', words: Object.values(PIECE_ASKS).flat().find(([w]) => w === word) });
  const pieceOfWord = word => Object.keys(PIECES).find(id => PIECE_ASKS[id].some(([w]) => w === word)) ?? null;
  function quizWords(id, { spell: { tricky } }) {
    const own = PIECE_ASKS[id].map(([w]) => w), [old] = byDate(tricky).filter(w => !own.includes(w));
    return [...(old ? [old] : []), ...own];
  }
  const byDate = table => Object.keys(table).sort((a, b) => table[a] < table[b] ? -1 : table[a] > table[b] ? 1 : 0);
  const mostHard = (id, state) => HARD_WORDS - (quizWords(id, state).length - 3); // a word from another day takes the time of one of these

  // What stands at the top instead of "Last one", when one question has many parts. Null: the usual number
  function says({ items, pos, door }) {
    const q = items[pos];
    if (q.kind === 'pick') return 'Pick one';
    if (pos < items.length - 1 || !['aloud', 'hear', 'dict'].includes(q.kind)) return null;
    const [n, of] = q.kind === 'aloud' ? aloudPart(q) : q.kind === 'dict' ? q.by === 'keys' ? [1 + (q.step ?? 0), 3 + q.hard.length] : [q.wrote || q.shown ? 2 + (q.step ?? 0) : 1, 4 + (q.by ? 0 : q.hard?.length ?? 2)] : [q.tell ? 3 : q.ready ? 2 : 1, 3];
    return `Part ${n} of ${of}`;
  }
  // How a word comes apart: { parts, how }. how: sounds, ed, beats, or odd (look at it as a whole). parts joined are the word again
  // First a vowel with its silent e (cake: c-ake), then an ending with a silent e (house: h-ou-se), then the letters that make one sound together
  const SOUND = /[aeiouy][^aeiouwxy]e(?=s?$)|(?:dge|[cgsvz]e|le)(?=s?$)|all(?=s?$)|el(?=s?$)|tch|dge|igh|eigh|ear|eer|air|oor|our|ore|sh|ch|th|ph|wh|gh|ck|ng(?!le)|nk|qu|kn|wr|mb|ai|ay|ee|ea|ie|oa|oe|old|ow|ou|oo|oi|oy|aw|au|ew|ue|ar|or|er|ir|ur|([a-z])\1|./g;
  function apart(word) {
    const w = lower(word), own = w.replace(/’s$/, ''), end = w.slice(own.length), odd = { parts: [w], how: 'odd' };
    if (Object.hasOwn(ALOUD_BEATS, own.replaceAll('-', ''))) { const beats = [...ALOUD_BEATS[own.replaceAll('-', '')]]; beats[beats.length - 1] += end; return { parts: beats, how: 'beats' }; }
    if (ALOUD_ODD.has(own) || w.includes('’')) return odd;
    if (w === 'shall') return { parts: ['sh', 'a', 'll'], how: 'sounds' }; // not as in ball
    if (/[^aeiou]ed$/.test(w) && w.length > 4) return { parts: [w.slice(0, -2), 'ed'], how: 'ed' }; // jump-ed is one beat; wait-ed is in ALOUD_BEATS
    const parts = w.match(SOUND);
    return parts.length > 1 ? { parts, how: 'sounds' } : odd;
  }
  // About how many words a minute, to the nearest five. It says nothing about how well it was read
  const pace = (id, seconds) => seconds ? Math.max(5, Math.round(countWords(id) / seconds * 12) * 5) : null;

  // Can this recording be a reading of these words at all? null: yes. Nobody listens to the words: it only sees how loud and how long it is.
  // quiet: hardly any voice. short: a small part of it at most. fast: faster than anybody reads aloud (a quick grown-up reads about 200 words a minute)
  const TAKE_WRONG = ['quiet', 'short', 'fast'], FASTEST = 260;
  function takeWrong(words, seconds, voiced) {
    if (voiced !== undefined && voiced < seconds * .2 && voiced < words * .1) return 'quiet';
    const speed = words / seconds * 60;
    return speed > FASTEST * 2.5 ? 'short' : speed > FASTEST ? 'fast' : null;
  }
  // How many seconds somebody is heard. loud and frame as in cut
  function voicedIn(loud, frame) { const top = [...loud].sort((a, b) => a - b)[Math.floor(loud.length * .98)] ?? 0; return top < .004 ? 0 : loud.filter(x => x > top * .15).length * frame; }

  // Where each line of the piece begins in a recording. loud: how loud each frame is, frame: seconds of one, lines: the texts. Gives the beginnings and the end, or null when nothing was heard.
  // Nobody listens to the words. It looks for pauses near the places where a line should end, so it can be wrong, and the child can move it.
  function cut(loud, frame, lines) {
    const top = [...loud].sort((a, b) => a - b)[Math.floor(loud.length * .95)] ?? 0;
    if (top < .004) return null;
    const talk = loud.map(x => x > top * .15), from = talk.indexOf(true), to = talk.lastIndexOf(true) + 1, before = [0];
    for (let i = 0; i < loud.length; i++) before.push(before[i] + (talk[i] ? 1 : 0));
    const spoken = before.at(-1), size = lines.map(l => wordsIn(l).join('').length), whole = size.reduce((a, b) => a + b, 0), n = lines.length - 1;
    const due = size.slice(0, -1).map((_, i) => size.slice(0, i + 1).reduce((a, b) => a + b, 0) / whole * spoken); // spoken frames before the end of line i
    const spots = [];
    for (let i = from; i < to; i++) if (!talk[i]) { let j = i; while (!talk[j]) j++; if ((j - i) * frame >= .15) spots.push({ at: (i + j) / 2, said: before[i], good: Math.min((j - i) * frame, 1) * .8 }); i = j; }
    for (const d of due) { const i = before.findIndex(b => b >= d); spots.push({ at: i, said: before[i], good: -1 }); } // no pause there: just guess
    spots.sort((a, b) => a.at - b.at);
    // The cheapest way to give every line end its own spot, in order
    let row = spots.map(() => ({ cost: 0, path: [] }));
    for (let k = 0; k < n; k++) {
      let best = k ? { cost: Infinity } : { cost: 0, path: [] };
      row = spots.map((s, i) => { const here = { cost: best.cost + Math.abs(s.said - due[k]) * frame - s.good, path: best.path && [...best.path, s.at] }; if (k && row[i].cost < best.cost) best = row[i]; return here; });
    }
    const { path } = n ? row.reduce((a, b) => b.cost < a.cost ? b : a) : { path: [] };
    return [from, ...path, to].map(i => i * frame);
  }

  // How long each word of a line takes when it is read slowly, in seconds: for the light on the words when the voice does not say where it is
  const wordTimes = (line, rate) => wordsIn(line).map(w => (.16 + w.length * .055) / rate);

  // ---------- Three lines of a short text ----------
  const FEELS = /\b(cried|yelled|shouted|whispered|laughed|gasped|screamed|roared|sobbed|giggled|grinned|smiled|sighed|happy|sad|angry|scared|proud|lonely|excited|worried|afraid|brave|love[ds]?|hate[ds]?|wow|oh|hooray)\b/i;
  function linesAfter(id, state) {
    if (!state.placement.done || state.spell.lines[id]) return null;
    const t = READING.TEXTS.find(t => t.id === id);
    if (!t) return null;
    const hard = Object.keys(READING.WORDS[id] ?? {}).map(w => lower(w.replaceAll('·', '')));
    let at = 0;
    const lines = t.body.flatMap(([as, ...list]) => list.map(s => ({ as, s, n: at++ }))).filter(({ as, s }) => ['p', 'verse', 'a', 'q'].includes(as) && wordsIn(s).length >= 4 && wordsIn(s).length <= 18 && !/\d/.test(s))
      .map(l => { const talk = /[,.?!…]”/.test(l.s), // not a single word in marks
        feel = /[!?]/.test(l.s) || FEELS.test(l.s), tricky = hard.some(w => lower(l.s).includes(w)); return { ...l, why: [talk && 'talk', feel && 'feel', tricky && 'hard'].filter(Boolean), good: talk * 3 + feel * 2 + tricky * 2 }; });
    const chosen = [];
    while (chosen.length < 3) { // the best one each time, and one that has something new before one that has not
      const had = new Set(chosen.flatMap(l => l.why)), worth = l => l.good + l.why.filter(w => !had.has(w)).length * 3, rest = lines.filter(l => l.good && !chosen.includes(l));
      if (!rest.length) return null;
      chosen.push(rest.reduce((a, b) => worth(b) > worth(a) ? b : a));
    }
    return { part: 'lines', minutes: 1, seconds: SECONDS.lines, item: { kind: 'lines', id, lines: chosen.map(l => l.n).sort((a, b) => a - b), step: 'look' } };
  }
  const textLines = q => { const all = READING.sentences(READING.TEXTS.find(t => t.id === q.id)); return q.lines.map(n => all[n]); };

  // ---------- Reading words ----------
  const WORDS_EACH = 8, TEACH = 2; // so many words, and at most so many sounds taught again at the end
  // Which of three words sounds like it: { how: 'ends', 'starts' or 'two', words }. The right one is the first. n: 0, and 1 for the second time, with other words
  const askOf = (word, n = 0) => SILLY_ASKS[word]?.[n];
  const slipAsk = ([word, chose]) => SILLY_ASKS[word]?.find(a => !chose || a.words.slice(1).includes(chose)); // the question in which a wrong word was chosen
  const isSilly = word => !WORDS[word]; // also one that is no longer in SILLY: it can still be in a practice that was begun before
  const rhymeOf = word => Object.values(SILLY).flat().find(([w]) => w === word)?.[1];
  // Sounds that were taught or practised here. Too few: the easiest ones that come first
  function soundsFor({ spell: { taught, decode }, words, placement }) {
    const all = Object.values(SOUNDS).filter(g => SILLY[g.name]), met = all.filter(g => taught[g.name] || g.words.some(w => words[w]?.stage > 0)), easy = all.filter(g => g.year && !met.includes(g));
    const list = [...met, ...easy.slice(0, Math.max(0, 4 - met.length))], wrong = g => decode[g.name] && decode[g.name].right < decode[g.name].of;
    const turn = g => decode[g.name]?.date ?? '';
    return list.sort((a, b) => wrong(b) - wrong(a) || (turn(a) < turn(b) ? -1 : turn(a) > turn(b) ? 1 : 0)).map(g => g.name);
  }
  const realWords = group => SOUNDS[group].words.filter(w => /^[a-z]{2,8}$/.test(w));
  // Each of four sounds twice: a real word, then one that does not exist
  function decodeItem(state, rng) {
    const words = soundsFor(state).slice(0, WORDS_EACH / 2).flatMap(g => [[shuffled(rng, realWords(g))[0], g], [shuffled(rng, SILLY[g])[0][0], g]]);
    const old = byDate(state.spell.tricky).slice(0, 2), real = words.filter(([w]) => !isSilly(w)); // words that were wrong in reading aloud come first, each in place of a real word
    return { kind: 'decode', words: [...real.slice(0, real.length - old.length), ...words.filter(([w]) => isSilly(w))], got: [], ladder: { group: words[0][1], step: 0 }, ...(old.length && { step: 'quiz', quiz: { words: old, got: [] } }) };
  }
  // After the eight: every sound that was wrong is shown again, and then one more word with it
  function teachAgain(it, rng) {
    if (it.taught) return;
    it.taught = true;
    // What the page heard to be wrong comes before what the child said, and all of it is taught
    const heard = it.words.filter((_, i) => it.chose?.[i] !== undefined && !it.got[i]).map(w => w[1]), missed = new Set([...heard, ...it.words.filter((_, i) => !it.got[i]).map(w => w[1])]);
    const wrong = [...missed].slice(0, Math.max(TEACH, new Set(heard).size)), used = it.words.map(w => w[0]);
    for (const g of wrong) it.words.push([shuffled(rng, SILLY[g].map(x => x[0]).filter(w => !used.includes(w)))[0], g, 'teach']);
  }

  const quizLeft = q => q.kind === 'decode' && q.step === 'quiz' ? q.quiz.words.length - q.quiz.got.length : 0;
  const onLadder = q => Number(!!q.ladder && !q.ladder.done); // before the words: one that is built from its sounds
  // The dots at the top belong to what is on the screen: the parts of a story or a piece, or the words of this part, not everything that was done behind the Listen door today. { done, left }, or null: as usual
  function along({ items, pos, door, from = 0 }) {
    const part = says({ items, pos, door })?.match(/^Part (\d+) of (\d+)$/);
    const q = items[pos], read = door === 'listen' && q.kind === 'decode' ? q.got.length + Number(!!q.ladder?.done) + (q.quiz?.got.length ?? 0) : 0; // the words of Read words are one question
    return part ? { done: part[1] - 1, left: part[2] - part[1] + 1 } : door === 'listen' && (from || read) && q.kind !== 'pick' ? { done: pos - from + read, left: items.length - pos + extra({ items, pos }) } : null;
  }

  // Reading words is one item with many words. So many more are to go than there are items: for the number at the top (roadView) and on the button of Today
  const extra = ({ items, pos }) => items.slice(pos).reduce((n, q) => n + (q.kind === 'decode' && q.ok === undefined ? q.words.length - q.got.length - 1 + onLadder(q) + quizLeft(q) : 0), 0);

  // ---------- Records ----------
  const fresh = () => ({ read: {}, decode: {}, check: {}, tricky: {}, lines: {} }); // check: date: { id, wrong: words, marks: [exact, stops, voice], done: the words were practised }. read: piece: { date, times, stuck, words, seconds: first and last time }. redo: a recording was not right and was asked for again: [why, whether the second one was]. decode: sound: { date, right, of, seen, slip }. lines: text: { date, redo }. read has ear: [right, of] of the words that the page checked. tricky: word: since when it is wrong. decode has low: how many times in a row it was not all right, from 2 on
  function record({ spell }, it, today) {
    if (it.kind === 'aloud') {
      if (it.warm) for (const c of Object.values(spell.check)) if (c.id === it.from) c.done = true;
      const old = spell.read[it.id], seconds = (it.took ?? []).filter(Boolean).map(s => Math.min(Math.max(Math.round(s), 1), 900));
      spell.read[it.id] = { date: today, times: Math.min((old?.times ?? 0) + 1, 999), stuck: (it.hard ?? []).length, words: (it.hard ?? []).slice(0, 20), seconds: old?.seconds.length ? [old.seconds[0], ...seconds.slice(-1)] : seconds.slice(0, 2), ...redone((it.redo ?? []).filter(Boolean).at(-1)), ...(it.quiz?.got.length && { ear: [it.quiz.got.filter(Boolean).length, it.quiz.got.length] }) };
    }
    it.quiz?.got.forEach((ok, i) => { const w = it.quiz.words[i]; if (ok) delete spell.tricky[w]; else spell.tricky[w] ??= today; }); // after a piece, or before reading words
    if (it.kind === 'decode') for (const g of new Set(it.words.map(w => w[1]))) {
      const own = it.words.flatMap(([, x, again], i) => x === g && !again && it.got[i] !== undefined ? [it.got[i]] : []);
      if (it.ladder?.group === g && it.ladder.right !== undefined) own.push(it.ladder.right);
      if (own.length) { const low = own.every(Boolean) ? 0 : lowOf(spell.decode[g]) + 1; spell.decode[g] = { date: today, right: own.filter(Boolean).length, of: own.length, ...(low > 1 && { low: Math.min(low, 99) }), ...slipOf(it, g) }; }
    }
    if (it.kind === 'lines') spell.lines[it.id] = { date: today, ...redone(it.redo?.[0]) };
  }
  // The weekly check of a grown-up (listen-check.js). A crossed-out word is practised at the start of the next reading aloud. After that it is asked like one that the page heard to be wrong: after a piece and in Read words, until it is right
  function crossed({ spell }, day, id, wrong, marks) {
    for (const w of spell.check[day]?.wrong ?? []) if (!wrong.includes(w) && spell.tricky[w] === day) delete spell.tricky[w]; // stored once more on the same day, without this cross
    for (const w of wrong) spell.tricky[w] ??= day;
    spell.check[day] = { id, wrong: [...wrong], marks: [...marks] };
  }
  const lowOf = r => !r || r.right === r.of ? 0 : r.low ?? 1;
  // For the parent page: see the top of this file
  function weak({ spell: { heard, decode, tricky } }) {
    const stories = LISTENING.filter(t => heard[t.id]).map(({ id, title }) => ({ id, title, ...heard[id] })).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0).slice(0, 3), sum = k => stories.reduce((n, r) => n + r[k], 0);
    return { listening: stories.length === 3 && sum('right') * 2 < sum('of') ? { right: sum('right'), of: sum('of'), stories } : null,
      sounds: Object.entries(decode).map(([group, r]) => ({ group, times: lowOf(r), slip: r.slip ?? null })).filter(x => x.times > 1).sort((a, b) => b.times - a.times), words: byDate(tricky) };
  }
  // The silly word that was heard wrong, and the word that the child took for it: for the parent page. seen: how many were heard at all
  function slipOf(it, g) {
    const own = it.words.flatMap(([w, x], i) => x === g && it.chose?.[i] !== undefined ? [[w, it.chose[i], it.got[i]]] : []), bad = own.find(([, , ok]) => !ok);
    return own.length ? { seen: Math.min(own.length, 9), ...(bad && { slip: bad.slice(0, 2) }) } : {};
  }
  const redone = r => r ? { redo: [r.why, !!r.fixed] } : {};
  const isIn = (id, word) => PIECES[id].lines.some(l => wordsIn(l).some(x => lower(x) === word));
  // From a backup. day, whole and keep are the ones of spelling.js
  function clean(r, { day, whole, keep, result, copy }) {
    const good = (r, id) => day(r?.date) && whole(r.times, 1, 999) && Array.isArray(r.words) && r.words.length <= 20 && r.words.every(w => isIn(id, w)) && whole(r.stuck, r.words.length, 200)
      && Array.isArray(r.seconds) && r.seconds.length <= 2 && r.seconds.every(s => whole(s, 1, 900));
    const redo = x => Array.isArray(x?.redo) && x.redo.length === 2 && TAKE_WRONG.includes(x.redo[0]) && typeof x.redo[1] === 'boolean' ? { redo: [...x.redo] } : {};
    const slip = x => ({ ...(whole(x.seen, 1, 9) && { seen: x.seen }), ...(Array.isArray(x.slip) && x.slip.length === 2 && isSilly(x.slip[0]) && (x.slip[1] === '' || slipAsk(x.slip)) && { slip: [...x.slip] }) });
    const read = Object.fromEntries(Object.entries(keep(r.read, k => Object.hasOwn(PIECES, k), () => true)).filter(([id, x]) => good(x, id)).map(([id, x]) => [id, { date: x.date, times: x.times, stuck: x.stuck, words: [...x.words], seconds: [...x.seconds], ...redo(x), ...(Array.isArray(x.ear) && x.ear.length === 2 && whole(x.ear[1], 1, 4) && whole(x.ear[0], 0, x.ear[1]) && { ear: [...x.ear] }) }]));
    const check = keep(r.check, day, c => Object.hasOwn(PIECES, c?.id) && Array.isArray(c.wrong) && c.wrong.length <= 3 && c.wrong.every(w => isIn(c.id, w)) && Array.isArray(c.marks) && c.marks.length === 3 && c.marks.every(m => typeof m === 'boolean'), ({ id, wrong, marks, done }) => ({ id, wrong: [...wrong], marks: [...marks], ...(done === true && { done }) }));
    return { read, decode: keep(r.decode, k => Object.hasOwn(SILLY, k), result, x => ({ ...copy(x), ...(x.right < x.of && whole(x.low, 2, 99) && { low: x.low }), ...slip(x) })), check, tricky: keep(r.tricky, k => !!quizAsk(k).words, day), lines: keep(r.lines, k => /^[a-z]\w{0,30}$/.test(k), x => day(x?.date), x => ({ date: x.date, ...redo(x) })) };
  }
  return { SECONDS, secondsOf, PIECES, HARD_LINES, quizAsk, pieceOfWord, quizWords, mostHard, weak, forToday, linesAfter, textLines, item, place, leave, choose, waiting, another, says, aloudPart, unsure, hearStep, aloudLevel, wordsIn, lower, countWords, apart, pace, takeWrong, voicedIn, wordTimes, along, onLadder, cut, isSilly, rhymeOf, askOf, slipAsk, crossed, soundsFor, realWords, teachAgain, extra, fresh, record, clean };
})();
if (typeof module !== 'undefined') module.exports = READ_OUT;
