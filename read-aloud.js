// Listening, reading aloud and reading words: which one is due, which piece comes, how the words come apart, where the lines of a recording begin, and the records.
// No DOM and no sound here, so Node can test it. The screens are in read-aloud-page.js. The records are in state.spell: heard, read, decode.
//
// FOR THE PAGE THAT PLANS THE DAY (Today):
//   const t = READ_OUT.forToday(state, today());
//   → null: not yet (where to start is not finished), or one of the three was done today already. Otherwise
//   → { part: 'hear' | 'aloud' | 'decode', minutes, seconds, item }
//   Either put the item into the practice:   session.items.push(t.item)    It works there like every other question; its kind is t.part.
//     Count t.seconds for it: estimate() of core.js does not know these kinds (or add READ_OUT.SECONDS to the table SECONDS there).
//   Or show a button that goes straight to it:   <button data-do="readOut" data-part="${t.part}">
//   Call it once a day. By the dates in the records it gives a child who is not sure of the sounds yet: each of the three in turn, so every one at least twice in 7 days.
//   Everybody else: 3 stories, 3 times reading aloud, and once reading words. Days without practice do not break it.
//   Today does this: quietPart() in core.js. In there the item also has calm: true.
if (typeof module !== 'undefined') { Object.assign(globalThis, require('./words.js')); Object.assign(globalThis, require('./words-2.js'), require('./listening.js'), require('./read-aloud-data.js')); }
const READ_OUT = (() => {
  const SECONDS = { hear: 110, aloud: 300, decode: 120 };
  const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
  const shuffled = (rng, list) => list.map(x => [rng(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const latest = records => Object.values(records).reduce((d, r) => r.date > d ? r.date : d, '');
  // Never done, in order. Then the ones that were not all right, then the one from longest ago.
  const oldest = (ids, records) => ids.find(id => !records[id]) ?? [...ids].sort((a, b) => (records[a].right === records[a].of) - (records[b].right === records[b].of) || (records[a].date < records[b].date ? -1 : records[a].date > records[b].date ? 1 : 0))[0];

  // ---------- Which one is due ----------
  function unsure(state) {
    const all = Object.values(state.spell.decode), right = all.reduce((n, r) => n + r.right, 0), of = all.reduce((n, r) => n + r.of, 0);
    return state.placement.group < 8 && !(of >= 24 && right / of > .9) || of >= 8 && right / of < .75;
  }
  function forToday(state, today, rng = Math.random) {
    const { spell } = state, last = { decode: latest(spell.decode), hear: latest(spell.heard), aloud: latest(spell.read) };
    if (!state.placement.done || Object.values(last).includes(today)) return null;
    const wrote = latest(state.dict.records); // a sentence to write is listening too: it takes the turn of a story, but there is one story a week. Not for a child who is not sure of the sounds: there each has its turn anyway
    if (last.hear && wrote > last.hear && !unsure(state) && days(last.hear, today) < 6) last.hear = wrote;
    const often = unsure(state) ? { decode: 1, hear: 1, aloud: 1 } : { hear: 3, aloud: 3, decode: 1 };
    const part = Object.keys(often).map(p => [last[p] ? Math.min(days(last[p], today), 30) * often[p] : 100, p]).reduce((a, b) => b[0] > a[0] ? b : a)[1];
    return { part, minutes: Math.round(SECONDS[part] / 60), seconds: SECONDS[part], item: item(part, state, rng) };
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
  // The level goes up when the last three stories of a level went well, and down when they went badly
  function hearLevel({ spell: { heard } }) {
    const last = level => LISTENING.filter(t => t.level === level && heard[t.id]).map(t => heard[t.id]).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 3), share = list => list.reduce((n, r) => n + r.right, 0) / list.reduce((n, r) => n + r.of, 0);
    let level = 1;
    while (level < 3 && last(level).length === 3 && share(last(level)) >= .8) level++;
    return level > 1 && last(level).length === 3 && share(last(level)) < .5 ? level - 1 : level;
  }
  function hearItem(state, rng, long) {
    const level = hearLevel(state), { heard } = state.spell, day = list => list.reduce((d, t) => heard[t.id]?.date > d ? heard[t.id].date : d, ''), of = yes => LISTENING.filter(t => !!t.long === yes);
    const two = long && level === 3 && day(of(true)) <= day(of(false)); // turn by turn, a long one and a short one
    const near = of(two).sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level) || a.level - b.level);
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
  const HARD_LINES = 3;
  function aloudPart({ step, round, live, whole, warm }) {
    const parts = [...(warm ? ['warm'] : []), 'read', ...(live ? [] : ['listen', ...(whole ? [] : ['lines'])]), 'words', 'again'];
    const now = round ? 'again' : { warm: 'warm', whole: 'listen', hear: 'lines', tap: 'words', word: 'words' }[step] ?? 'read';
    return [parts.indexOf(now) + 1, parts.length];
  }
  // What stands at the top instead of "Last one", when one question has many parts. Null: the usual number
  function says({ items, pos, door }) {
    const q = items[pos];
    if (q.kind === 'pick') return 'Pick one';
    if (pos < items.length - 1 || !['aloud', 'hear'].includes(q.kind)) return null;
    const [n, of] = q.kind === 'aloud' ? aloudPart(q) : [q.tell ? 3 : q.ready ? 2 : 1, 3];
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

  // ---------- Reading words ----------
  const WORDS_EACH = 8, TEACH = 2; // so many words, and at most so many sounds taught again at the end
  const isSilly = word => Object.values(SILLY).some(l => l.some(([w]) => w === word));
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
    return { kind: 'decode', words: [...words.filter(([w]) => !isSilly(w)), ...words.filter(([w]) => isSilly(w))], got: [] };
  }
  // After the eight: every sound that was wrong is shown again, and then one more word with it
  function teachAgain(it, rng) {
    if (it.taught) return;
    it.taught = true;
    const wrong = [...new Set(it.words.filter((_, i) => !it.got[i]).map(w => w[1]))].slice(0, TEACH), used = it.words.map(w => w[0]);
    for (const g of wrong) it.words.push([shuffled(rng, SILLY[g].map(x => x[0]).filter(w => !used.includes(w)))[0], g, 'teach']);
  }

  // Reading words is one item with many words. So many more are to go than there are items: for the number at the top (roadView) and on the button of Today
  const extra = ({ items, pos }) => items.slice(pos).reduce((n, q) => n + (q.kind === 'decode' && q.ok === undefined ? q.words.length - q.got.length - 1 : 0), 0);

  // ---------- Records ----------
  const fresh = () => ({ read: {}, decode: {}, check: {} }); // check: date: { id, wrong: words, marks: [exact, stops, voice], done: the words were practised }. read: piece: { date, times, stuck, words, seconds: first and last time }. decode: sound: { date, right, of }
  function record({ spell }, it, today) {
    if (it.kind === 'aloud') {
      if (it.warm) for (const c of Object.values(spell.check)) if (c.id === it.from) c.done = true;
      const old = spell.read[it.id], seconds = (it.took ?? []).filter(Boolean).map(s => Math.min(Math.max(Math.round(s), 1), 900));
      spell.read[it.id] = { date: today, times: Math.min((old?.times ?? 0) + 1, 999), stuck: (it.hard ?? []).length, words: (it.hard ?? []).slice(0, 20), seconds: old?.seconds.length ? [old.seconds[0], ...seconds.slice(-1)] : seconds.slice(0, 2) };
    }
    if (it.kind === 'decode') for (const g of new Set(it.words.map(w => w[1]))) {
      const own = it.words.flatMap(([, x, again], i) => x === g && !again && it.got[i] !== undefined ? [it.got[i]] : []);
      if (own.length) spell.decode[g] = { date: today, right: own.filter(Boolean).length, of: own.length };
    }
  }
  const isIn = (id, word) => PIECES[id].lines.some(l => wordsIn(l).some(x => lower(x) === word));
  // From a backup. day, whole and keep are the ones of spelling.js
  function clean(r, { day, whole, keep, result, copy }) {
    const good = (r, id) => day(r?.date) && whole(r.times, 1, 999) && Array.isArray(r.words) && r.words.length <= 20 && r.words.every(w => isIn(id, w)) && whole(r.stuck, r.words.length, 200)
      && Array.isArray(r.seconds) && r.seconds.length <= 2 && r.seconds.every(s => whole(s, 1, 900));
    const read = Object.fromEntries(Object.entries(keep(r.read, k => Object.hasOwn(PIECES, k), () => true)).filter(([id, x]) => good(x, id)).map(([id, { date, times, stuck, words, seconds }]) => [id, { date, times, stuck, words: [...words], seconds: [...seconds] }]));
    const check = keep(r.check, day, c => Object.hasOwn(PIECES, c?.id) && Array.isArray(c.wrong) && c.wrong.length <= 3 && c.wrong.every(w => isIn(c.id, w)) && Array.isArray(c.marks) && c.marks.length === 3 && c.marks.every(m => typeof m === 'boolean'), ({ id, wrong, marks, done }) => ({ id, wrong: [...wrong], marks: [...marks], ...(done === true && { done }) }));
    return { read, decode: keep(r.decode, k => Object.hasOwn(SILLY, k), result, copy), check };
  }
  return { SECONDS, PIECES, HARD_LINES, forToday, item, place, leave, choose, waiting, another, says, aloudPart, unsure, hearLevel, aloudLevel, wordsIn, lower, countWords, apart, pace, cut, isSilly, rhymeOf, soundsFor, realWords, teachAgain, extra, fresh, record, clean };
})();
if (typeof module !== 'undefined') module.exports = READ_OUT;
