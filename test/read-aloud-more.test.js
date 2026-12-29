// What the page can tell about reading aloud: three words to choose from by ear, a word that grows, a recording that cannot be a reading, three lines of a short text.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), R = require('../read-aloud.js'), S = require('../spelling.js');
const { SILLY_ASKS, LADDERS } = require('../read-aloud-ask.js'), { SILLY } = require('../read-aloud-data.js'), { SOUNDS } = require('../words-2.js');
const { seeded } = require('../tools/pretend-child.js');
const DAY = '2027-02-01', child = () => { const s = C.newState(); s.placement.done = true; s.placement.group = 9; return s; };

test('every silly word has two questions for the ear: three real words each, the right one first, and no wrong one is spelt with the same end (words of one beat)', () => {
  const all = Object.values(SILLY).flat(); assert.deepEqual(all.map(x => x[0]).sort(), Object.keys(SILLY_ASKS).sort());
  for (const [silly, rhyme] of all) {
    const two = [R.askOf(silly), R.askOf(silly, 1)], ends = two.filter(a => a.how === 'ends'); assert.equal(SILLY_ASKS[silly].length, 2); assert.equal(ends[0].words[0], rhyme); assert.ok(!two[1].words.some(w => two[0].words.includes(w)), `${silly}: other words the second time`);
    for (const { how, words } of two) {
    assert.equal(new Set(words).size, 3, silly);
    for (const w of words) { assert.match(w, /^[a-z]{2,8}$/); assert.ok(!SILLY_ASKS[w], w); assert.doesNotMatch(w, /^(read|lead|wind|tear|live|bow|row|close|use|wound|bass|minute)$/, `${w} can be said in two ways`); }
    if (how === 'ends') { const end = silly.match(/^[^aeiouy]*([aeiou]+[^aeiouy]*e?)$/)?.[1] ?? '?'; for (const w of words.slice(1)) assert.ok(!w.endsWith(end), `${silly}: ${w}`); }
    }
  }
  assert.equal(R.askOf('ship'), undefined); assert.ok(R.isSilly('shog') && !R.isSilly('ship'));
});

test('a word that grows: one for every group, its parts make the word, and the long one begins with it', () => {
  assert.deepEqual(Object.keys(LADDERS).sort(), Object.keys(SILLY).sort());
  for (const [group, { parts, word, long, words }] of Object.entries(LADDERS)) {
    assert.equal(parts.join(''), word); assert.ok(parts.length >= 2 && long.length === 2 && SOUNDS[group], group);
    assert.ok(long.join('').startsWith(word.replace(/e$/, '')), group); assert.equal(words[0], long.join('')); assert.equal(new Set(words).size, 3);
  }
});

test('what was chosen by ear is stored: which word it was taken for. A sound that the page heard to be wrong is always taught again', () => {
  const s = child(), it = R.item('decode', s, seeded(4)), silly = it.words.slice(4), wrong = w => R.askOf(w, 1).words[1]; // the second time
  assert.equal(it.words.length, 8); assert.deepEqual(it.ladder, { group: it.words[0][1], step: 0 });
  it.got = it.words.map((_, i) => i < 4); it.chose = Object.fromEntries(silly.map(([w], i) => [i + 4, wrong(w)])); it.ladder.right = true;
  R.teachAgain(it, seeded(1)); assert.deepEqual(it.words.slice(8).map(w => w[1]).sort(), silly.map(w => w[1]).sort(), 'all four, not only two');
  it.got.push(true, true, true, true); S.record(s, it, false, DAY);
  const [w, g] = silly[0]; assert.deepEqual(s.spell.decode[g], { date: DAY, right: g === it.ladder.group ? 2 : 1, of: g === it.ladder.group ? 3 : 2, seen: 1, slip: [w, wrong(w)] });
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  // Old records come back as they are, and what is made up is left out
  s.spell.decode = { ou: { date: DAY, right: 1, of: 2 }, igh: { date: DAY, right: 1, of: 2, seen: 99, slip: ['zight', '<b>'] } };
  assert.deepEqual(C.importBackup(C.exportBackup(s)).spell.decode, { ou: { date: DAY, right: 1, of: 2 }, igh: { date: DAY, right: 1, of: 2 } });
});

test('a recording: quiet, too short, faster than anybody reads, or it can be a reading', () => {
  const words = R.countWords('frog'); // 44
  assert.equal(R.takeWrong(words, 30, 18), null); assert.equal(R.takeWrong(words, 12, 8), null, 'a quick reader is left alone');
  assert.equal(R.takeWrong(words, 9, 7), 'fast'); assert.equal(R.takeWrong(words, 2.5, 2), 'short'); assert.equal(R.takeWrong(words, 30, 1), 'quiet');
  assert.equal(R.takeWrong(words, 60, 9), null, 'long pauses to think are fine'); assert.equal(R.takeWrong(words, 30), null, 'it only plays as a whole'); assert.equal(R.takeWrong(words, 2), 'short');
  for (const id in R.PIECES) for (const speed of [40, 90, 160, 220]) { const s = R.countWords(id) / speed * 60; assert.equal(R.takeWrong(R.countWords(id), s, s * .6), null, `${id} at ${speed}`); }
  assert.equal(R.voicedIn(Array(100).fill(.0005), .05), 0); assert.ok(Math.abs(R.voicedIn([...Array(40).fill(.1), ...Array(60).fill(.001)], .05) - 2) < .01);
  const s = child(); S.record(s, { kind: 'aloud', id: 'frog', took: [30, 25], redo: [{ why: 'short', fixed: true }] }, true, DAY);
  assert.deepEqual(s.spell.read.frog.redo, ['short', true]); assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  S.record(s, { kind: 'aloud', id: 'frog', took: [30, 25] }, true, DAY); assert.equal(s.spell.read.frog.redo, undefined);
});

test('three lines of a text: in order, somebody speaks or feels, not too long, and once for each text', () => {
  const s = child(), { TEXTS, sentences, WORDS } = READING; let some = 0, talk = 0;
  assert.equal(R.linesAfter('snail', C.newState()), null, 'where to start is not finished'); assert.equal(R.linesAfter('nothing', s), null);
  for (const t of TEXTS) {
    const l = R.linesAfter(t.id, s); if (!l) continue;
    some++; assert.deepEqual([l.part, l.minutes, l.seconds], ['lines', 1, 60]); assert.deepEqual(l.item.lines, [...new Set(l.item.lines)].sort((a, b) => a - b)); assert.equal(l.item.lines.length, 3);
    const lines = R.textLines(l.item), n = lines.flatMap(R.wordsIn).length; assert.deepEqual(lines, l.item.lines.map(i => sentences(t)[i])); assert.ok(n >= 12 && n <= 54, `${t.id}: ${n}`);
    if (sentences(t).filter(x => /[,.?!…]”/.test(x) && R.wordsIn(x).length > 3 && R.wordsIn(x).length < 19 && !/\d/.test(x)).length) { assert.ok(lines.some(x => /[,.?!…]”/.test(x)), t.id); talk++; }
  }
  assert.ok(some > TEXTS.length * .7, `${some} of ${TEXTS.length}`); assert.ok(talk > 40, `${talk}`);
  const { item } = R.linesAfter('snail', s); assert.equal(C.estimate([item]), 60); S.record(s, item, true, DAY); assert.deepEqual(s.spell.lines, { snail: { date: DAY } });
  assert.equal(R.linesAfter('snail', s), null); assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  const old = JSON.parse(C.exportBackup(s)); delete old.spell.lines; assert.deepEqual(C.importBackup(JSON.stringify(old)).spell.lines, {});
});

test('the dots at the top belong to the part on the screen, not to the words that were done before', () => {
  const s = child(), rng = seeded(2); C.openDoor(s, DAY, 'listen', rng); S.extend(s, DAY, rng, C.estimate(s.session.items));
  const { session } = s; R.choose(session, 'write'); assert.equal(R.along(session), null, 'the first part: as usual');
  session.pos = session.items.length; session.items.push({ kind: 'pick' }); const before = session.pos; assert.ok(before > 8);
  R.choose(session, 'decode', () => R.item('decode', s, rng)); assert.deepEqual(R.along(session), { done: 0, left: 9 });
  R.leave(session); R.choose(session, 'aloud', () => R.item('aloud', s)); assert.deepEqual(R.along(session), { done: 0, left: 5 }); session.items[before].step = 'whole'; assert.deepEqual(R.along(session), { done: 1, left: 4 });
  assert.deepEqual(R.along({ door: 'today', pos: 16, items: [...Array(16).fill({ kind: 'math' }), { kind: 'aloud', step: 'look' }] }), { done: 0, left: 5 }, 'in Today as well');
});

// ---------- After a piece: three words that the page can check ----------
const { PIECE_ASKS } = require('../read-aloud-ask.js'), { LISTENING } = require('../listening.js');
test('three words of every piece: they are in it, and the two wrong ones are other real words that do not sound the same', () => {
  assert.deepEqual(Object.keys(PIECE_ASKS).sort(), Object.keys(R.PIECES).sort()); const seen = {};
  const SAME = [['there', 'their'], ['through', 'threw'], ['would', 'wood'], ['creek', 'creak'], ['past', 'passed'], ['whale', 'wail'], ['where', 'wear'], ['beach', 'beech']];
  for (const [id, asks] of Object.entries(PIECE_ASKS)) {
    assert.equal(asks.length, 3, id);
    for (const words of asks) {
      assert.equal(new Set(words).size, 3, words.join()); assert.ok(R.PIECES[id].lines.some(l => R.wordsIn(l).some(w => R.lower(w) === words[0])), `${id}: ${words[0]}`);
      for (const w of words) { assert.match(w, /^[a-z]{2,11}$/); assert.doesNotMatch(w, /^(read|lead|wind|tear|live|bow|row|close|closer|use|wound|bass|minute|polish|tears)$/, `${w} can be said in two ways`); }
      for (const [a, b] of SAME) assert.ok(!(words.includes(a) && words.includes(b)), words.join());
      assert.deepEqual(seen[words[0]] ?? words, words, 'the same question wherever the word is'); seen[words[0]] = words; assert.deepEqual(R.quizAsk(words[0]), { how: 'same', words });
    }
  }
});

test('a word that was wrong after a piece comes back after the next one, until it is right. Then one hard word fewer is practised', () => {
  const s = child(), read = (id, got, day) => { const words = R.quizWords(id, s); S.record(s, { kind: 'aloud', id, took: [30, 25], hard: [], quiz: { words, got: words.map(w => !got.includes(w)) } }, true, day); };
  assert.deepEqual(R.quizWords('frog', s), ['this', 'frog', 'said']); assert.equal(R.mostHard('frog', s), 3);
  read('frog', ['said', 'this'], DAY); assert.deepEqual(s.spell.read.frog.ear, [1, 3]); assert.deepEqual(s.spell.tricky, { this: DAY, said: DAY });
  assert.deepEqual(R.quizWords('bigred', s), ['this', 'hill', 'bus', 'stop']); assert.equal(R.mostHard('bigred', s), 2); assert.deepEqual(R.quizWords('frog', s), ['this', 'frog', 'said'], 'not twice');
  read('bigred', ['bus'], '2027-02-03'); assert.deepEqual(s.spell.tricky, { said: DAY, bus: '2027-02-03' }); assert.deepEqual(R.weak(s).words, ['said', 'bus']); assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  assert.deepEqual(R.quizWords('raindrop', s)[0], 'said', 'the one that waited longest');
  S.record(s, { kind: 'aloud', id: 'wetdog', took: [30, 25] }, true, DAY); assert.equal(s.spell.read.wetdog.ear, undefined, 'no voice: nothing was checked');
});

test('a word that a grown-up crossed out: first in the next reading aloud, then after pieces and before reading words, until it is right', () => {
  const s = child(), { HARD_THREE } = require('../listen-check.js'), day = n => C.addDays(DAY, n);
  for (const [id, words] of Object.entries(HARD_THREE)) for (const w of words) assert.ok(R.quizAsk(w).words, `${id}: the page can ask for ${w}`);
  R.crossed(s, DAY, 'wetdog', ['scrub', 'splash'], [true, true, false]); R.crossed(s, DAY, 'wetdog', ['scrub', 'clean'], [true, true, false]); // tapped once more on the same day
  assert.deepEqual(s.spell.tricky, { scrub: DAY, clean: DAY }); assert.deepEqual(R.weak(s).words, ['scrub', 'clean']); assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  const it = R.item('aloud', s); assert.deepEqual([it.step, it.warm], ['warm', ['scrub', 'clean']]);
  const words = R.quizWords(it.id, s); assert.equal(words[0], 'scrub'); S.record(s, { ...it, took: [30, 25], quiz: { words, got: words.map(() => true) } }, true, day(1));
  assert.deepEqual(s.spell.tricky, { clean: DAY }, 'one was right, the other one still waits'); assert.equal(R.item('aloud', s).step, 'look');
  const read = R.item('decode', s, seeded(3)); assert.deepEqual([read.step, read.quiz], ['quiz', { words: ['clean'], got: [] }]); assert.equal(read.words.length, 7, 'in place of one real word');
  const session = { door: 'listen', pos: 0, items: [read] }; assert.equal(R.extra(session), 8); // 7 words, one that grows, one that waited: 9 in all
  read.got = read.words.map(() => true); read.quiz.got = [false]; S.record(s, read, true, day(2)); assert.deepEqual(s.spell.tricky, { clean: DAY }, 'wrong: it comes again');
  const next = R.item('decode', s, seeded(4)); next.got = next.words.map(() => true); next.quiz.got = [true]; S.record(s, next, true, day(3)); assert.deepEqual(s.spell.tricky, {}); assert.equal(R.item('decode', s, seeded(5)).step, undefined);
});

test('a question answered right only after hearing the story a third time is with help, not first right', () => {
  const s = C.newState(); s.placement.done = true;
  const it = { kind: 'hear', id: LISTENING[0].id, got: [true, true, false], helpedAt: [0] };
  S.record(s, it, false, DAY); assert.deepEqual(s.spell.heard[LISTENING[0].id], { date: DAY, right: 1, of: 3, helped: 1 });
  assert.deepEqual(C.importBackup(C.exportBackup(s)).spell.heard, s.spell.heard);
});
test('for the parent page: weak in listening, and sounds that were wrong two times in a row', () => {
  const s = child(), hear = (n, right, day) => { s.spell.heard[LISTENING[n].id] = { date: day, right, of: 3 }; };
  assert.deepEqual(R.weak(s), { listening: null, sounds: [], words: [] });
  hear(0, 0, '2027-02-01'); hear(1, 1, '2027-02-02'); assert.equal(R.weak(s).listening, null, 'two are too few to say anything');
  hear(2, 3, '2027-02-03'); assert.deepEqual([R.weak(s).listening?.right, R.weak(s).listening?.of], [4, 9]); hear(3, 2, '2027-02-04'); assert.equal(R.weak(s).listening, null, '6 of 9 in the newest three');
  hear(4, 0, '2027-02-05'); hear(5, 0, '2027-02-06'); const { listening } = R.weak(s); assert.deepEqual([listening.right, listening.of, listening.stories.map(x => x.id)], [2, 9, [5, 4, 3].map(n => LISTENING[n].id)]); assert.equal(listening.stories[0].title, LISTENING[5].title);
  const words = ok => S.record(s, { kind: 'decode', words: [['ship', 'sh, ch, th'], ['shog', 'sh, ch, th']], got: [true, ok], chose: { 1: ok ? 'frog' : 'chip' } }, ok, DAY);
  words(false); assert.deepEqual(R.weak(s).sounds, [], 'once is not enough'); words(false); assert.deepEqual(R.weak(s).sounds, [{ group: 'sh, ch, th', times: 2, slip: ['shog', 'chip'] }]); assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  words(false); assert.equal(R.weak(s).sounds[0].times, 3); words(true); assert.deepEqual(R.weak(s).sounds, []);
  s.spell.decode.ee = { date: DAY, right: 1, of: 2 }; S.record(s, { kind: 'decode', words: [['green', 'ee']], got: [false] }, false, DAY); assert.equal(R.weak(s).sounds[0].times, 2, 'a record from before this counts as the first time');
});
