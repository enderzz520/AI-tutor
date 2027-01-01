// Spelling and listening: which new words come, when a sound is taught first, what is wrong in a word, and the check of a whole sentence. No DOM here, so Node can test it.
// core.js chooses the words as before. When a practice has just been made, extend() adds to it. What it needs to remember is in state.spell.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./words.js'), require('./dictation-2.js'), require('./words-2.js'), require('./word-tips.js'), require('./listening.js'), { READ_OUT: require('./read-aloud.js') });
const SPELLING = (() => {
  const LIMIT = 15 * 60, KINDS = ['sound', 'which', 'build', 'hear', 'pick', 'aloud', 'decode', 'lines']; // the page that teaches a sound, which spelling, sounds in boxes, listen and answer; the choice at the Listen door; read-aloud.js
  const SECONDS = { sound: 25, which: 20, build: 35, hear: 110, word: 55 };
  const WORDS_A_DAY = { today: 4, listen: 6 };
  const OLD = new Set(WORD_GROUPS.flatMap(([, list]) => list.map(([w]) => w)));
  const fresh = () => ({ taught: {}, missed: {}, built: {}, heard: {}, left: {}, ...READ_OUT.fresh() }); // taught: group: date. missed: word: how many times in a row. built, heard: { date, right, of }. left: words the child did not tick in its own sentence: how many times
  const plusDays = (s, n) => { const [y, m, d] = s.split('-').map(Number), t = new Date(y, m - 1, d + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
  const shuffled = (rng, list) => list.map(x => [rng(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

  // ---------- What comes next ----------
  // New words in order. A child who knew the first 8 groups at the start begins with Year 2, and looks at Year 1 when nothing else is left.
  function newWords(state) {
    const groups = Object.values(SOUNDS).filter(g => g.year), late = g => state.placement.group >= 8 && g.year === 1;
    return [...groups.filter(g => !late(g)), ...groups.filter(late)].flatMap(g => g.words).filter(w => !OLD.has(w) && !state.words[w]);
  }
  // A child who writes most words right at once does not write whole groups. First the two hardest words of a group, without its page: both right, and the group counts as known.
  // One of the others is asked now and then. One of the two wrong: its page comes, and the group goes word by word.
  const PROBE = 2, SURE = .85, SURE_GROUPS = 8;
  const hardest = g => [...SOUNDS[g].words].filter(w => !OLD.has(w)).sort((a, b) => b.length - a.length).slice(0, PROBE);
  function sureOfWords(state) {
    const { words, placement } = state;
    if (struggles(state)) return false; // wrong words come back soon and are right then. That is not a child who knows them at once
    const own = Object.keys(words).filter(w => WORDS[w] && !words[w].guess);
    return own.length < 8 ? placement.group >= SURE_GROUPS : own.filter(w => words[w].stage).length >= own.length * SURE;
  }
  const canProbe = (state, g) => SOUNDS[g].year && !state.spell.taught[g] && SOUNDS[g].words.every(w => !state.words[w] || state.words[w].stage > 1 && (OLD.has(w) || hardest(g).includes(w))) && hardest(g).length === PROBE;
  function nextWords(state) {
    const list = newWords(state);
    return sureOfWords(state) ? list.filter(w => !canProbe(state, GROUP_OF[w]) || hardest(GROUP_OF[w]).includes(w)) : list;
  }
  // Never asked first, in order. Then the ones that were not all right, then the one from longest ago.
  const oldest = (ids, records) => ids.find(id => !records[id]) ?? [...ids].sort((a, b) => (records[a].right === records[a].of) - (records[b].right === records[b].of) || (records[a].date < records[b].date ? -1 : records[a].date > records[b].date ? 1 : 0))[0];
  const needsTeaching = (state, id) => { const g = GROUP_OF[id]; return !state.spell.taught[g] && (state.words[id]?.stage === 0 || !SOUNDS[g].words.some(w => state.words[w])); };

  // A child who knows the easy sentences does not write “The dog ran up the hill.” One of them all right, or the first 8 groups of words known at the start, is enough for level 2.
  // After that core.js moves the level up. A sentence that was wrong still comes back first. Lists with commas wait until they are taught.
  function harder(state, item, items) {
    const { level, records } = state.dict, levelOf = id => SENTENCES.find(s => s.id === id).level;
    const want = Math.max(level, state.placement.group >= 8 || Object.values(records).some(r => r.ok) ? 2 : 1);
    if (records[item.id] || levelOf(item.id) >= want) return;
    item.id = SENTENCES.find(s => s.level === want && !records[s.id] && !(want === 2 && s.text.includes(', ')) && !items.some(i => i.keys?.includes(s.text)))?.id ?? item.id;
  }

  // A word that is only typed, or only written, takes less time. That time goes to more words with the letters, and to more new ones: in Today up to 4 more, behind the Listen door one more.
  const ONE_HAND = { keys: [30, 4], pen: [42, 0] }, PEN_DAY = 5; // seconds for a word, and how many more. On every 5th day the words are written with the pen
  // seconds: what core.js thinks the practice takes, without the quiet part at the end of Today, which has its own time
  function extend(state, today, rng, seconds) {
    const { session: s } = state;
    if (!s || s.more || s.kind !== 'practice' || !WORDS_A_DAY[s.door] || s.pos || s.items[0].shown || s.items[0].ok !== undefined && !s.items[0].example) return;
    s.more = true;
    const { items } = s, words = items.filter(i => i.kind === 'word');
    const sentence = items.findIndex(i => i.calm && i.kind === 'dict'); // a sentence at the end of a reading day: one word goes with it, and its sound when that is new
    let left = (s.space ?? s.room ?? LIMIT) - seconds + (sentence < 0 ? 0 : SECONDS.word + SECONDS.sound + 2 * SECONDS.which);
    const [one, more] = ONE_HAND[s.hand] ?? [SECONDS.word, 0], most = WORDS_A_DAY[s.door] + (s.door === 'today' ? more : Math.sign(more));
    left += words.length * (SECONDS.word - one);
    for (const i of items) if (i.kind === 'dict') harder(state, i, items);
    const pay = n => left >= n && (left -= n, true);
    if (words.length || s.door === 'listen' || sentence >= 0) { // core.js gives none when enough new things have begun today, but this door is about words
      const wrong = words.filter(i => state.words[i.id]?.stage === 0).length, rests = w => s.rest?.includes(WORD_TOPIC[w]), next = nextWords(state).filter(w => !rests(w)), sure = sureOfWords(state);
      // A word that is only there to fill the time makes room for a new one
      for (const i of words) if (!OLD.has(i.id) && !state.words[i.id] || i.fill && wrong < 2) { if (next.length) { i.id = next.shift(); delete i.fill; } }
      const has = () => new Set(items.map(i => i.id)), due = Object.keys(state.words).filter(w => WORDS[w] && state.words[w].stage < 3 && state.words[w].due <= today && !rests(w) && !has().has(w));
      const teach = SECONDS.sound + 2 * SECONDS.which, owed = words.some(i => state.words[i.id]?.stage === 0 && needsTeaching(state, i.id)) ? teach : 0; // a word that was wrong needs the time for its sound before another word comes
      while (items.filter(i => i.kind === 'word').length < most) {
        const begun = items.filter(i => i.kind === 'word' && !state.words[i.id]).length, id = sure && begun < (s.hand === 'keys' ? 2 : 1) * PROBE && !wrong ? next.shift() ?? due.shift() : due.shift() ?? (wrong < 2 ? next.shift() : null);
        if (!id || left < one + owed || !pay(one)) break;
        items.splice(items.findLastIndex(i => i.kind === 'word') + 1 || Math.max(sentence, 0), 0, { kind: 'word', id, last: true });
      }
      for (const i of items.filter(i => i.kind === 'word')) {
        const g = GROUP_OF[i.id];
        if ((state.spell.missed[i.id] ?? 0) > 1) i.look = true;
        if (sure && !state.words[i.id] && canProbe(state, g) && hardest(g).includes(i.id)) { i.probe = g; continue; }
        if (!needsTeaching(state, i.id) || items.some(x => x.kind === 'sound' && x.id === g)) continue;
        // a sound is always taught before it is asked
        if (left < teach) { items.splice(items.indexOf(i), 1); left += one; continue; } // no time for it: the word comes on another day
        left -= teach;
        items.splice(items.indexOf(i), 0, { kind: 'sound', id: g }, ...SOUNDS[g].asks.map((a, n) => { const order = shuffled(rng, [0, 1, 2]); return { kind: 'which', id: g, n, order, answer: order.indexOf(0) }; }));
      }
      // A group whose words are already known (the two hardest right: see canProbe) still gets its page as a whole set, so the rule of the sound is taught to every child.
      // If the day is short, one word of the day makes room for the set: the group was met already
      const known = g => Object.values(SOUNDS).includes(g) && g.year && !state.spell.taught[g.name] && g.words.some(w => state.words[w]?.guess) && g.words.every(w => OLD.has(w) || state.words[w]);
      const set = Object.values(SOUNDS).find(g => known(g) && !items.some(x => x.kind === 'sound' && x.id === g.name));
      if (set) {
        let freed = 0; while (freed < teach) { const last = items.findLastIndex(i => i.kind === 'word'); if (last < 0) break; items.splice(last, 1); freed += one; }
        left += freed;
        if (left >= teach) { left -= teach; items.push({ kind: 'sound', id: set.name }, ...set.asks.map((a, n) => { const order = shuffled(rng, [0, 1, 2]); return { kind: 'which', id: set.name, n, order, answer: order.indexOf(0) }; })); }
      }
      if (pay(SECONDS.build)) {
        const id = oldest(SOUND_WORDS.map(w => w.word), state.spell.built), w = SOUND_WORDS.find(w => w.word === id), at = items.findIndex(i => ['sound', 'word'].includes(i.kind));
        items.splice(at, 0, { kind: 'build', id, tiles: shuffled(rng, [...w.parts, ...w.more]), put: [] });
      }
    }
    if (s.hand) for (const i of items) if (i.kind === 'word') i.secs = one; // so that the child does not look quicker than it is
    if (s.door === 'listen') items.unshift({ kind: 'pick' }); // write words, listen, read aloud or read words
  }

  // ---------- Records ----------
  function record(state, item, ok, today) {
    if (item.ok !== undefined) return;
    item.ok = ok;
    const { spell } = state;
    if (item.kind === 'sound') spell.taught[item.id] = today;
    if (item.kind === 'build') spell.built[item.id] = { date: today, right: Number(ok), of: 1 };
    if (['aloud', 'decode', 'lines'].includes(item.kind)) READ_OUT.record(state, item, today);
    if (item.kind === 'hear') spell.heard[item.id] = { date: today, right: item.got.filter(Boolean).length, of: item.got.length };
  }
  // After core.js has written down a word. first: there was no record of it before.
  function note(state, { id, ok, probe, self }, first, today) {
    const { spell: { missed }, words } = state;
    if (ok && self) return; // the child's own look at the pen writing proves nothing yet
    if (ok) {
      delete missed[id];
      if (first && !OLD.has(id)) words[id] = { stage: 2, due: plusDays(today, 7) }; // right the very first time: one step is enough
      if (probe && hardest(probe).every(w => words[w]?.stage > 1)) SOUNDS[probe].words.filter(w => !words[w]).forEach((w, n) => { words[w] = { stage: 3, due: plusDays(today, 21 * (n + 1)), guess: true }; });
      return;
    }
    missed[id] = Math.min((missed[id] ?? 0) + 1, 9);
    if (missed[id] > 1) words[id] = { stage: 0, due: plusDays(today, 1) }; // comes back on another day: look, cover, write
  }
  // The child looked at its own sentence and ticked the words that are the same. ticked: their places
  function noteTicks({ spell: { left } }, id, ticked) {
    const words = wordsOf(id).map(plain), missed = new Set(words.filter((_, i) => !ticked.includes(i)));
    for (const w of new Set(words)) if (missed.has(w)) left[w] = Math.min((left[w] ?? 0) + 1, 9); else delete left[w];
  }
  // From a backup: only what is known and well formed. The rest is left out, and the other records still come back.
  function clean(raw) {
    const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x) ? x : {}, day = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && plusDays(d, 0) === d, whole = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
    const keep = (table, known, good, copy = x => x) => Object.fromEntries(Object.entries(obj(table)).filter(([k, v]) => known(k) && good(v)).map(([k, v]) => [k, copy(v)]));
    const own = (o, k) => Object.hasOwn(o, k), result = r => day(obj(r).date) && whole(r.of, 1, 9) && whole(r.right, 0, r.of), copy = ({ date, right, of }) => ({ date, right, of }), r = obj(raw);
    return { taught: keep(r.taught, k => own(SOUNDS, k), day), missed: keep(r.missed, k => own(WORDS, k), n => whole(n, 1, 9)),
      built: keep(r.built, k => SOUND_WORDS.some(w => w.word === k), result, copy), heard: keep(r.heard, k => LISTENING.some(t => t.id === k), result, copy),
      left: keep(r.left, k => SENTENCES.some(s => wordsOf(s.id).some(w => plain(w) === k)), n => whole(n, 1, 9)), ...READ_OUT.clean(r, { day, whole, keep, result, copy }) };
  }

  // ---------- What is wrong in a word ----------
  const plain = s => s.toLowerCase().replaceAll('’', "'");
  const same = (typed, want) => plain(typed) === plain(want);
  // Letter by letter: { wrote, word }, two lists of [letter, fits]. The longest row of letters that both have fits.
  function compare(typed, want) {
    const a = [...plain(typed)], b = [...plain(want)], len = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) len[i][j] = a[i] === b[j] ? len[i + 1][j + 1] + 1 : Math.max(len[i + 1][j], len[i][j + 1]);
    const wrote = a.map(l => [l, false]), word = b.map(l => [l, false]);
    for (let i = 0, j = 0; i < a.length && j < b.length;) { if (a[i] === b[j] && len[i][j] === len[i + 1][j + 1] + 1) { wrote[i++][1] = word[j++][1] = true; } else if (len[i + 1][j] >= len[i][j + 1]) i++; else j++; }
    return { wrote, word };
  }
  const tipFor = word => WORD_TIPS[word] ?? SOUNDS[GROUP_OF[word]].tip; // the word's own tip, or the one of its group
  // What to say about it: which letters, and the tip of the sound when the mistake is in its letters
  function advice(typed, want) {
    const { wrote, word } = compare(typed, want), marked = MARKED[want], out = [];
    if (WORDS[plain(typed)]) out.push(`“${typed}” is a real word, but it does not fit here.`);
    const spots = new Set(); // places in the word that are missing, or next to a letter too many
    word.forEach(([, fits], i) => { if (!fits) spots.add(i); });
    let at = 0;
    for (const [, fits] of wrote) if (fits) { while (!word[at][1]) at++; at++; } else for (const i of [at - 1, at]) if (i >= 0 && i < word.length) spots.add(i);
    let i = 0, inside = false, hit = false;
    const parts = [];
    for (const c of marked ?? '') if (c === '[') { inside = true; parts.push(''); } else if (c === ']') inside = false; else { if (inside) { parts[parts.length - 1] += c; hit ||= spots.has(i); } i++; }
    if (hit) out.push(tipFor(want));
    else {
      const missing = word.filter(([, fits]) => !fits).map(([l]) => l);
      out.push(missing.length ? `Look at ${missing.length > 1 ? 'these letters' : 'this letter'}: ${missing.join(', ')}.` : 'There is a letter too many. Say the word slowly.');
    }
    return out;
  }

  // ---------- A whole sentence, checked one thing after the other: its hard words, its capital letters, its other marks ----------
  const HARD = { a1: 'hill', a2: 'soup lunch', a3: 'shoes', a4: 'small gate', a5: 'boat lake', a6: 'star sky', a7: 'milk fridge', a8: 'played game', a9: 'clock loud', a10: 'found crab', a11: 'book', a12: 'train late', a13: 'three buttons', a14: 'rained farm',
    b1: 'went beach', b2: 'where glue', b3: 'flew', b4: 'flour butter', b5: 'does soup', b6: 'lives near', b7: 'visit', b8: 'white black', b9: 'friend born', b10: 'bears monkeys', b11: 'saw shop', b12: 'long here', b13: 'packed towel',
    c1: "don't late", c2: "it's outside", c3: 'look said', c4: "can't key", c5: 'where asked', c6: "they're", c7: 'love song', c8: "that's bike", c9: "didn't puddle", c10: 'shouted driver', c11: "you're first", c12: 'asked help', c13: "we're nearly", ...MORE_HARD };
  const hardWords = id => HARD[id].split(' ');
  // The two words that are typed, in the order of the sentence: one hard word and one other, by chance, so nobody knows before which ones it will be. No names, and no word that comes twice.
  function twoWords(id, rng) {
    const words = wordsOf(id), hard = hardWords(id), once = words.filter(w => words.filter(x => same(x, w)).length === 1), one = shuffled(rng, hard)[0];
    const isHard = w => hard.some(h => same(h, w)), others = once.filter(w => !same(w, one) && (/^[a-z]/.test(w) || isHard(w)));
    const two = shuffled(rng, [w => w.length > 3 || isHard(w), w => w.length > 2, () => true].map(f => others.filter(f)).find(list => list.length))[0]; // short ones only when there is nothing longer
    return words.filter(w => same(w, one) || same(w, two)).map(w => hard.find(h => same(h, w)) ?? plain(w));
  }
  // The hand for the words of a day: the letters, and on every 5th day with a practice the pen. In "where to start" always the letters. A whole sentence is always written with the pen (spelling-page.js)
  const hand = ({ log, session }, today) => session.kind !== 'check' && new Set(log.filter(e => e.date < today && e.kind === 'practice').map(e => e.date)).size % PEN_DAY === PEN_DAY - 1 ? 'pen' : 'keys';
  const textOf = id => SENTENCES.find(s => s.id === id).text;
  const wordsOf = id => textOf(id).replace(/[“”.,?!]/g, '').split(' '); // as they are written, with their capital letters
  const capitals = id => wordsOf(id).flatMap((w, i) => /^[A-Z]/.test(w) ? [i] : []);
  // Three ways to put the marks in: the right one first. The other two are wrong for certain.
  function markings(id) {
    const text = textOf(id), end = text.at(-1), bare = text.replace(/[“”]/g, '');
    if (bare !== text) return [text, `“${bare}”`, bare];
    if (text.includes(', ')) return [text, text.replace(', ', ' '), text.replace(' and ', ' and, ')];
    return [text, text.slice(0, -1) + (end === '?' ? '.' : '?'), text.slice(0, -1) + ','];
  }
  const markWhy = id => {
    const text = textOf(id);
    return /“/.test(text) ? 'The speech marks go around the words that are spoken, and only those.' : text.includes(', ') ? 'In a list, a comma goes between the things. There is no comma after “and”.' : text.endsWith('?') ? 'It asks something, so it ends with a question mark.' : 'It tells you something, so it ends with a full stop.';
  };

  // ---------- The words and sentences with a recording: every one of them now (audio/*.mp3, docs/audio.md) ----------
  // When a file will not load or will not play, app.js falls back to the voice of the iPad.
  const recorded = () => true;
  const spoken = text => (text.replace(/[“”]/g, '').replaceAll('’', "'").match(/[^.?!]+[.?!]*/g) ?? []).map(s => s.trim());
  return { KINDS, LIMIT, SECONDS, OLD, fresh, clean, extend, record, note, newWords, same, compare, tipFor, advice, noteTicks, hardWords, twoWords, ONE_HAND, hand, textOf, wordsOf, capitals, markings, markWhy, recorded, spoken };
})();
if (typeof module !== 'undefined') module.exports = SPELLING;
