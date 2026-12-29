// What the page can tell about reading aloud: three words to choose from by ear, a word that grows, a recording that cannot be a reading, three lines of a short text.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), R = require('../read-aloud.js'), S = require('../spelling.js');
const { SILLY_ASKS, LADDERS } = require('../read-aloud-ask.js'), { SILLY } = require('../read-aloud-data.js'), { SOUNDS } = require('../words-2.js');
const { seeded } = require('../tools/pretend-child.js');
const DAY = '2027-02-01', child = () => { const s = C.newState(); s.placement.done = true; s.placement.group = 9; return s; };

test('every silly word has a question for the ear: three real words, the right one first, and no wrong one is spelt with the same end (words of one beat)', () => {
  const all = Object.values(SILLY).flat(); assert.deepEqual(all.map(x => x[0]).sort(), Object.keys(SILLY_ASKS).sort());
  for (const [silly, rhyme] of all) {
    const { how, words } = R.askOf(silly); assert.equal(new Set(words).size, 3, silly);
    for (const w of words) { assert.match(w, /^[a-z]{2,8}$/); assert.ok(!R.isSilly(w), w); assert.doesNotMatch(w, /^(read|lead|wind|tear|live|bow|row|close|use|wound|bass|minute)$/, `${w} can be said in two ways`); }
    if (how === 'ends') { assert.equal(words[0], rhyme); const end = silly.match(/^[^aeiouy]*([aeiou]+[^aeiouy]*e?)$/)?.[1] ?? '?'; for (const w of words.slice(1)) assert.ok(!w.endsWith(end), `${silly}: ${w}`); }
  }
  assert.equal(R.askOf('ship'), undefined);
});

test('a word that grows: one for every group, its parts make the word, and the long one begins with it', () => {
  assert.deepEqual(Object.keys(LADDERS).sort(), Object.keys(SILLY).sort());
  for (const [group, { parts, word, long, words }] of Object.entries(LADDERS)) {
    assert.equal(parts.join(''), word); assert.ok(parts.length >= 2 && long.length === 2 && SOUNDS[group], group);
    assert.ok(long.join('').startsWith(word.replace(/e$/, '')), group); assert.equal(words[0], long.join('')); assert.equal(new Set(words).size, 3);
  }
});

test('what was chosen by ear is stored: which word it was taken for. A sound that the page heard to be wrong is always taught again', () => {
  const s = child(), it = R.item('decode', s, seeded(4)), silly = it.words.slice(4), wrong = w => R.askOf(w).words[1];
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
