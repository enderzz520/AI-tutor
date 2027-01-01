const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { WRITING_UNITS } = require('../writing-data.js');
const { DRILLS } = require('../writing-drills.js');
const { WRITING_PAIRS, WRITING_MOVES } = require('../writing-pairs.js');
const K = require('../writing-check.js');
const W = require('../writing.js');
const B = require('../writing-better.js');
const C = require('../core.js');
const { WRONG, RIGHT } = require('./writing-mistakes.js');
const { seeded } = require('../tools/pretend-child.js');

globalThis.WRITE_BETTER = B; // as on the page
const DAY = '2026-10-05', root = path.join(__dirname, '..');
const piece = (unit, more) => ({ ...W.newPiece(unit, 1.8e12, seeded(3)), ...more }), done = (unit, date, more) => piece(unit, { step: 4, date, ...more });
const wrong = text => K.fixesOf(text, { least: 0 }).filter(f => !K.COULD_BE.test(f.key));
const movePairs = Object.values(WRITING_MOVES).flatMap(m => Object.values(m.pairs).flat());
const samples = [...Object.values(WRITING_PAIRS).flat(), ...movePairs].flatMap(p => [p.weak, p.strong.replaceAll('*', '')]);

test('mistakes that the page did not see before', () => {
  for (const [text, want] of WRONG) assert.ok(wrong(text).some(f => f.key === want || f.key.startsWith(want + ':')), `${want} not found: ${text}`);
  for (const [text] of WRONG) for (const f of wrong(text)) assert.ok(f.say && f.help && !/undefined|null/.test(f.say + f.help), text);
  assert.match(wrong('We seen a big shark.')[0].help, /“We saw”/); assert.match(wrong('Were going home.')[0].help, /We’re/); assert.match(wrong('My dogs tail is long.')[0].help, /dog’s/);
});
test('nothing that is right is called wrong: look-alikes, our own texts, and every sentence of the reading texts', () => {
  for (const text of RIGHT) assert.deepEqual(wrong(text).map(f => f.key), [], text);
  const own = [...WRITING_UNITS.flatMap(u => u.sample ? [u.sample.map(s => s[1]).join('\n\n')] : [u.model.map(p => p.lines.map(l => l[0]).join(' ')).join('\n\n'), ...u.topics.flatMap(t => (t.sides ?? []).flatMap(s => s.reasons ?? []))]), ...DRILLS.flatMap(d => d.own.map(o => o[1])), ...samples];
  const read = fs.readdirSync(root).filter(f => /^reading-data.*\.js$/.test(f)).flatMap(f => Object.values(require(path.join(root, f)))).flat().filter(t => t?.body).flatMap(t => t.body.filter(b => b[0] === 'p').map(b => b.slice(1).filter(x => typeof x === 'string').join(' ')));
  let n = RIGHT.length;
  for (const text of [...own, ...read]) { n += K.sentencesOf(text).length; assert.deepEqual(wrong(text).filter(f => f.key !== 'end').map(f => f.key), [], text); } // end: “Dear Nan,” alone is a line of a letter
  assert.ok(n > 2000, `${n} sentences`);
});

test('a pair for every topic of every unit: one thing better, and both without mistakes', () => {
  assert.deepEqual(Object.keys(WRITING_PAIRS), WRITING_UNITS.map(u => u.id));
  for (const u of WRITING_UNITS) {
    const all = WRITING_PAIRS[u.id]; assert.equal(all.length, u.topics?.length ?? 1, u.id);
    for (const p of all) {
      assert.ok((u.kind === 'story' ? ['detail', 'end'] : ['why', 'detail', 'end']).includes(p.what), u.id);
      assert.equal(p.strong.split('*').length % 2, 1); assert.ok(p.strong.includes('*') && !p.weak.includes('*'), u.id);
      if (p.what === 'why') assert.ok(/\*because /.test(p.strong) && !/because/.test(p.weak), u.id);
      const [a, b] = [p.weak, p.strong].map(t => K.wordsOf(t).length); assert.ok(a >= 10 && b <= 40 && b < a * 2.4, `${u.id} ${a} ${b}`);
      const given = JSON.stringify(u.topics ?? ''); for (const s of K.sentencesOf(p.strong.replaceAll('*', ''))) assert.ok(u.level === 1 || !given.includes(s.text.slice(0, -1) + '.') || p.weak.includes(s.text) , s.text);
    }
  }
  for (const u of WRITING_UNITS) for (const like of [0, 1]) for (const what of ['why', 'detail', 'end', 'stop']) assert.match(B.nextStep(piece(u.id), what, like), /[.?]$/);
});

test('the four moves: a practice, two samples, one question for grown-ups, and what to say', () => {
  assert.deepEqual(Object.keys(WRITING_MOVES), ['why', 'detail', 'open', 'verb']);
  for (const [id, m] of Object.entries(WRITING_MOVES)) {
    assert.ok(DRILLS.some(d => d.id === m.drill) && (['why', 'detail'].includes(id) || /[?]$/.test(m.ask)) && (['why', 'detail'].includes(id) || m.next.length === 2) && m.grown.length === 3 && m.say.flat().length === 4, id); assert.deepEqual(wrong(m.grown[1]).map(f => f.key), [], id);
    for (const [kind, list] of Object.entries(m.pairs)) { assert.equal(list.length, 3); for (const p of list) { const [a, b] = [p.weak, p.strong].map(t => K.wordsOf(t).length); assert.ok(p.strong.split('*').length % 2 && p.strong.includes('*') && !p.weak.includes('*') && a >= 9 && b >= 9 && b <= 40 && b < a * 2.4, `${kind} ${p.strong}`); } }
  }
  const p = piece('snail', { topic: 0, more: { move: { id: 'why' } } }); assert.equal(B.pairOf(p), WRITING_PAIRS.snail[0], 'the samples of the unit when they are about the same'); p.more.move.id = 'verb'; assert.equal(B.pairOf(p).what, 'verb');
  assert.deepEqual(B.stationsOf({ ...p, more: { ...p.more, mode: 'type' } }), ['look', 'part0', 'part1', 'part2', 'topic', 'pair']); assert.deepEqual(B.stationsOf(piece('boot', { more: { move: { id: 'open' } } })), ['stop', 'part0', 'part1', 'part2', 'cap', 'copy', 'pair']);
  assert.deepEqual(['snail', 'cake', 'tree', 'film'].map(u => B.plannedOf(piece(u, { more: { move: { id: 'open' } } }))), [4, 8, 9, 6]);
  for (const u of WRITING_UNITS) for (const like of [0, 1]) for (const what of ['open', 'verb']) assert.match(B.nextStep(piece(u.id), what, like), /[.?]$/);
  const seen = n => ({ ...p, step: 4, date: DAY, more: { move: { id: 'verb', ...(n !== undefined && { seen: n }) } } }); assert.ok(!B.threeDone(seen()) && B.threeDone(seen(0)) && B.seen(seen(2)));
  assert.deepEqual([0, 1, 2].map(n => { const r = B.threeResult(seen(n)); return [r.next === null, r.drill]; }), [[false, 'words'], [false, null], [true, null]]);
  const s = C.newState(), put = move => C.importBackup(C.exportBackup({ ...s, writing: [piece('snail', { more: { move } })] })).writing[0].more; assert.deepEqual(put({ id: 'open', seen: 0 }), { move: { id: 'open', seen: 0 } }); assert.deepEqual([put({ id: 'open', seen: 7 }), put({ id: '<b>' }), put(3)], [{ move: { id: 'open' } }, {}, {}]);
});
test('step 4: the marks one after the other, for the pen and the keyboard', () => {
  const drill = { drill: { id: 'join', from: 0, got: [], slips: 0, own: true, done: true } };
  assert.deepEqual(B.stationsOf(piece('snail', { more: drill })), ['stop', 'part0', 'part1', 'cap', 'drill', 'pair', 'word']);
  assert.deepEqual(B.stationsOf(piece('boot')), ['stop', 'part0', 'part1', 'part2', 'cap', 'pair', 'word'], 'an old text without a practice');
  assert.deepEqual(B.stationsOf(piece('snail', { more: { ...drill, mode: 'type' } })), ['look', 'part0', 'part1', 'part2', 'topic', 'drill', 'pair', 'word']);
  assert.equal(B.stationsOf(piece('snail', { more: { drill: { id: 'words' } } })).at(-1), 'pair', 'that practice asks for a stronger word already');
  assert.deepEqual(['snail', 'boot', 'cushions', 'cake', 'tree', 'season', 'film'].map(u => B.plannedOf(piece(u))), [4, 4, 5, 5, 6, 6, 6]);
});
test('counting circles: one for each, also when it took two lines', () => {
  const ring = (x, y, r = 14) => ({ pts: Array.from({ length: 13 }, (_, i) => [x + r * Math.cos(i / 2), y + r * Math.sin(i / 2)]) }), half = (x, y, from) => ({ pts: Array.from({ length: 7 }, (_, i) => [x + 14 * Math.cos(from + i / 2), y + 14 * Math.sin(from + i / 2)]) });
  assert.equal(B.countMarks([]), 0); assert.equal(B.countMarks([ring(50, 60), ring(300, 60), ring(50, 150)]), 3);
  assert.equal(B.countMarks([half(50, 60, 0), half(50, 60, 3), ring(200, 60)]), 2, 'two halves'); assert.equal(B.countMarks([ring(50, 60), ring(52, 61, 16)]), 1, 'twice around the same one');
  assert.equal(B.countMarks([ring(100, 60, 40), ring(100, 150, 40)]), 2, 'one line below the other');
});
test('the same reason twice, and a new topic', () => {
  for (const [a, b, topic] of [['Dogs are fun because they play.', 'Also, dogs are fun to play with.', 'Should we get a dog?'], ['It is healthy to run.', 'Running is healthy.', ''], ['Chickens give us eggs.', 'We get eggs from chickens.', 'Should our class keep chickens?']]) assert.ok(B.sameReason(a, b, topic), a);
  for (const u of WRITING_UNITS.filter(u => u.kind === 'opinion' && u.topics)) for (const t of u.topics) for (const s of t.sides) for (const a of s.reasons ?? []) for (const b of s.reasons) if (a !== b) assert.ok(!B.sameReason(a, b, t.ask), `${a} / ${b}`);
  const text = (unit, text, more = {}) => piece(unit, { topic: 0, side: 0, picks: [0, 1], ...more, more: { mode: 'type', text } });
  assert.equal(B.offTopic(text('snail', 'Bananas are yellow. My brother has three. They are soft and he likes them.')), 'Should we eat lunch outside every day?');
  assert.equal(B.offTopic(text('snail', 'We can sit on the grass with our friends. The sun is warm outside.')), null);
  assert.equal(B.offTopic(text('snail', 'I like it.')), null, 'too short to say');
  assert.equal(B.offTopic(text('town', 'Bananas are yellow. My brother has three. They are soft and he likes them.')), null, 'no words that must come: it says nothing');
  for (const u of WRITING_UNITS) (WRITING_PAIRS[u.id]).forEach((p, topic) => { for (const side of [0, 1]) if (u.kind === 'opinion') assert.equal(B.offTopic(text(u.id, p.strong.replaceAll('*', ''), { topic, side })), null, `${u.id} ${topic}`); });
  for (const u of WRITING_UNITS.filter(u => u.sample)) assert.equal(B.offTopic(text(u.id, u.sample.map(s => s[1]).join('\n\n'))), null, u.id);
});

// Round four: before every new text, no longer after every four and two weeks. That came once in 60 days
test('one sentence of the last text made better: before every new one, once each, not before a text like in a test', () => {
  const again = (p, date) => { p.more = { again: { n: 1, what: 'stop', date } }; return p; };
  assert.equal(B.dueAgain([]), null); const one = done('snail', DAY); assert.equal(B.dueAgain([one]), one, 'also on the same day');
  assert.equal(B.dueAgain([one, piece('boot')]), null, 'first the open one'); assert.equal(B.dueAgain([again(one, null)]), one, 'half done'); assert.equal(B.dueAgain([again(one, DAY)]), null);
  const two = [one, done('boot', DAY)]; assert.ok(W.testNext(two)); assert.equal(B.dueAgain(two), null, 'the next one is long enough');
  const three = [...two, done('film', DAY)]; assert.equal(B.dueAgain(three), null, 'round six: a whole text is followed by another one, so no old sentence first'); assert.equal(B.dueAgain([...three, done('umbrella', DAY)]), null, 'five minutes in one go is not a text of the units');
  assert.equal(B.againWhat(done('boot', DAY, { more: { count: { stop: 2 } } })), 'stop'); assert.equal(B.againWhat(done('boot', DAY)), 'end'); assert.equal(B.againWhat(done('snail', DAY)), 'detail');
});
test('a sentence that says why already is not asked for “because” again, also when it is spelled wrong', () => {
  const p = piece('snail'); assert.match(B.nextStep(p, 'why', 0, 'I like it.'), /with “because”/); assert.match(B.nextStep(p, 'why', 0), /with “because”/);
  assert.match(B.nextStep(p, 'why', 0, 'I like it becuase it is fun.'), /says why\. Mend “becuase”/); assert.match(B.nextStep(p, 'why', 0, 'I like it because it is fun.'), /says why\. Write it again and tell us more/);
});
test('for Today: the next small step, and how long it takes', () => {
  const s = C.newState(), next = () => B.nextWriting(s, DAY), p = piece('boot', { more: { drill: { id: 'detail', from: 0, got: [], slips: 0, own: false, done: false } } });
  assert.deepEqual(next(), { id: 'look', say: 'Get ready to write 4 sentences', minutes: 7, doneToday: false });
  s.writing.push(p); assert.deepEqual([next().id, next().minutes], ['look', 7]); p.more.drill.done = true; assert.equal(next().minutes, 4);
  const seen = []; while (!p.date) { seen.push(next().id); W.finishStep(p, s, DAY); } assert.deepEqual(seen, ['look', 'plan', 'write', 'check']); assert.equal(next().doneToday, true); assert.equal(B.nextWriting(s, C.addDays(DAY, 1)).doneToday, false);
  s.writing = [done('snail', '2026-09-01')]; assert.equal(next().id, 'burst'); s.writing.unshift(done('umbrella', C.addDays(DAY, -1))); assert.deepEqual([next().id, next().minutes], ['again', 7], 'one old sentence first');
  s.writing.push(done('boot', '2026-09-05')); assert.deepEqual([next().id, next().minutes, next().test], ['test', 15, undefined], 'like in a test, short enough for Today'); s.writing = [];
  // Left in the middle of a text against the clock: only the time that is left, so Today can end with it
  const half = piece('film', { step: 3, more: { quick: true, clock: { think: 0, write: 0, fix: 0 } } }); s.writing = [half];
  assert.deepEqual([next().id, next().minutes], ['write', 23]); half.more.clock.write = 600; assert.equal(next().minutes, 13); half.more.clock.write = 1500; assert.equal(next().minutes, 8); // 20 minutes to write and 3 to check
  s.writing = [piece('film', { step: 3, more: { quick: true, spent: 0 } })]; assert.deepEqual([next().id, next().minutes], ['write', 15]); s.writing[0].more.spent = 500; assert.equal(next().minutes, 7); s.writing[0].more.spent = 950; assert.equal(next().minutes, 3);
});
test('three places for grown-ups: every way to tap gives something to praise, and one thing at most', () => {
  for (const unit of ['snail', 'boot']) for (let n = 0; n < 12; n++) {
    const p = done(unit, DAY, { more: { three: { stops: n % 2, aloud: (n >> 1) % 2, parts: Math.floor(n / 4) } } }), { praise, next, drill } = B.threeResult(p);
    assert.ok(B.threeDone(p) && praise.length === 2 && !!next === !!drill && !!next === !(n % 2 && (n >> 1) % 2 && n > 7)); if (drill) assert.ok(DRILLS.some(d => d.id === drill));
  }
  assert.ok(!B.threeDone(done('snail', DAY, { more: { three: { stops: 1 } } })));
  const q = piece('jobs'); assert.equal(W.chooseDrill([done('tree', DAY, { more: { three: { stops: 0, parts: 2, aloud: 1 } } }), q], q).id, 'marks', 'the next practice');
});
// ---------- By hand: what the page can and cannot say ----------
// Round five: every text by hand, two sentences. Before: every second text, three sentences. enter() gives it to a text at the beginning of step 4 (the browser check walks through it)
test('by hand: two sentences are typed, in the place of the swapped word, so it takes no more time. And no good word for stops that do not fit the paper', () => {
  const has = more => B.stationsOf(piece('cake', { more })); assert.ok(has({ copy: '' }).includes('copy') && !has({ copy: '' }).includes('word') && has({}).includes('word') && !has({}).includes('copy')); assert.equal(has({ copy: '' }).length, has({}).length);
  const p = piece('snail'), odd = (stop, lines) => B.oddText(p, { stop, lines });
  assert.ok(odd(9, 3), 'nine stops in three lines'); assert.ok(odd(4, 2), 'two lines'); assert.ok(!odd(4, 3) && !odd(6, 5) && !odd(9, undefined));
  assert.match(B.leftOver(piece('snail', { more: { count: { stop: 9, cap: 9, lines: 3 } } })), /read it with you/); assert.equal(B.leftOver(piece('snail', { more: { count: { stop: 5, cap: 5, lines: 5 } } })), null);
  assert.ok(!B.seen(p) && B.seen(piece('snail', { more: { read: true } })));
});
// ---------- Round five: is it really the reason, the ending? ----------
const ASK_TEXT = ['I think we should eat lunch outside every day.', 'My brother is seven.', 'We can sit on the grass because it is soft.', 'Fresh air wakes us up.', 'Bananas are yellow.', 'Sam has a red hat.', 'So please let us eat outside.'];
const asks = (i, at, all = ASK_TEXT, parts = [], unit = 'snail', more = {}) => B.askBack(piece(unit, { topic: 0, side: 0, picks: [0, 1], step: 4, ...more, more: { mode: 'type', parts } }), i, at, all)?.[1] ?? null;
test('a tapped reason or ending: the page asks once when nothing in it says why, and says it when it is the first sentence or the same one again', () => {
  for (const [i, at, want] of [[0, 0, 'Does this say why?'], [0, 1, 'Does this say why?'], [0, 2, null], [0, 3, null], [1, 4, 'Does this say why?'], [1, 5, 'Does this say why?'], [2, 6, null], [2, 5, 'Does this finish your writing?'], [2, 2, 'Is this your ending?']]) assert.equal(asks(i, at), want, `${i}: ${ASK_TEXT[at]}`);
  assert.equal(asks(2, 6, ASK_TEXT, [{ how: 'found', text: ASK_TEXT[6] }]), 'Is it your ending, too?'); assert.equal(asks(0, 0, ['I like snails because they are quiet.', 'x']), null, 'the first sentence may say why');
  assert.equal(asks(0, 1, ['I think so.', 'I like it becos it is fun.']), null, 'also when it is spelled wrong');
  const story = ['One day Ben found a key.', 'He put it in his bag.', 'But then the bag was gone.', 'At last Ben saw it on the bus.'], s = (i, at, parts) => asks(i, at, story, parts, 'boot', { who: 0, where: 0, picks: [0] }), trouble = [null, { how: 'found', text: story[2] }];
  assert.deepEqual([s(0, 0), s(0, 3), s(1, 0), s(1, 2), s(2, 1, trouble), s(2, 3, trouble), s(2, 2, trouble)], [null, 'Does this tell us who and where?', 'Does something go wrong here?', null, 'Is the problem fixed here?', null, 'Is it the part where it is fixed, too?']);
});
test('good reasons and endings are not asked about, sentences about something else are', () => {
  let good = 0, all = 0, off = 0, tried = 0;
  const see = (unit, more, i, at, list) => { all++; if (asks(i, at, list, [], unit, more)) good++; };
  for (const u of WRITING_UNITS.filter(u => u.kind === 'opinion')) {
    u.topics?.forEach((t, topic) => t.sides.forEach((s, side) => (s.reasons ?? []).forEach(r => see(u.id, { topic, side }, 0, 1, [s.idea, r, 'x.', 'y.']))));
    if (u.sample) { const list = u.sample.flatMap(([job, text]) => sentencesOf(text).map(s => [job, s.text])), texts = list.map(x => x[1]); see(u.id, {}, 0, list.findIndex(x => x[0] === 'reason'), texts); see(u.id, {}, 2, texts.length - 1, texts); }
    for (const t of ['My brother is seven.', 'I like pizza.', 'Bananas are yellow.', 'My cat is brown.', 'We went to the beach.', 'Sam has a new hat.', 'It is good.', 'I like it.']) { tried++; if (asks(0, 1, ['I think it is good.', t, 'x.', 'y.'], [], u.id)) off++; }
  }
  assert.ok(all > 40 && good === 0, `${good} of ${all}`); assert.ok(off / tried > .95, `${off} of ${tried}`);
});
test('by pen: a line in the same place, an ending with a lot of writing after it, a problem that is fixed before it is there', () => {
  const p = piece('snail'), s = piece('boot'), q = (p, spots, last) => B.askPen(p, spots, last)?.[1] ?? null;
  assert.equal(q(p, [[1, 100, 500]], 5), null); assert.equal(q(p, [[1, 100, 500], [1, 120, 480]], 5), 'Is it your second reason, too?'); assert.equal(q(p, [[1, 20, 300], [1, 380, 700]], 5), null, 'two reasons on one line');
  assert.equal(q(p, [[1, 0, 9], null, [2, 100, 500]], 9), 'Is this your ending?'); assert.equal(q(p, [[1, 0, 9], null, [8, 100, 500]], 9), null); assert.equal(q(s, [[0, 0, 500], [3, 0, 500], [2, 0, 500]], 5), 'Is the problem fixed here?');
});
test('a weak text: first what the child really did, and nothing that is not there', () => {
  const did = (unit, text) => B.didOf(piece(unit, { topic: 0, side: 0, who: 0, where: 0, picks: [0, 1], more: { mode: 'type', text } }), text);
  assert.deepEqual(did('snail', 'We eat lunch outside its good. I like it.'), ['You wrote about “lunch”. That is in your question.', 'You wrote 2 sentences and ended them with a stop.']);
  assert.deepEqual(did('boot', 'One day a boy went. He was sad'), ['You began with “One day”. That is a good way to start a story.', 'You wrote 8 words.'], 'one stop is not two sentences');
  assert.deepEqual(did('snail', 'i like it it is good'), ['You wrote 6 words.']); assert.deepEqual(did('snail', 'asdf qwer zxcv sdfg wert xcvb dfgh'), []); assert.deepEqual(did('snail', ''), []);
});
test('the door: two things to pick from when something new would begin, the best one first. Only one before the first text is finished', () => {
  const s = C.newState(), pick = () => B.doorChoices(s, DAY)?.map(x => [x.what, x.minutes]) ?? null, old = C.addDays(DAY, -9);
  assert.deepEqual(pick(), [['text', 7]], 'the very first text'); s.writing = [done('snail', old)]; assert.deepEqual(pick(), [['burst', 5], ['text', 7]]); assert.match(B.doorChoices(s, DAY)[1].say, /one old sentence better/);
  s.writing.push(piece('boot', { step: 2 })); assert.deepEqual(pick(), [['text', 7], ['burst', 5]], 'a text that was begun goes on, or the short one this week'); s.writing.splice(1, 0, { ...W.newPiece('umbrella', 1), step: 3 }); assert.deepEqual(pick()?.map(x => x[0]), ['text', 'burst'], 'both were begun: the child picks');
  s.writing = [done('snail', old), done('umbrella', C.addDays(DAY, -1))]; assert.deepEqual(pick(), [['text', 7], ['burst', 5]]); s.writing[1].date = DAY; assert.deepEqual(pick(), [['text', 7]], 'one in a day');
  s.writing = [done('snail', old), done('umbrella', C.addDays(DAY, -1)), done('boot', old)]; assert.deepEqual(pick(), [['text', 26], ['burst', 5]], 'like in a test');
  s.writing = [done('snail', old), { ...W.newPiece('umbrella', 1), step: 3 }]; assert.equal(pick(), null, 'the ten minutes that were begun');
});
test('backup: the marks come back, broken ones are left out', () => {
  const more = { count: { stop: 3, cap: 2 }, parts: [{ how: 'found', text: 'It is fun.' }, { how: 'none' }], pair: { like: 0, old: 'It is good.', now: 'It is good because it is ours.' }, again: { n: 4, what: 'stop', date: DAY, old: 'a', now: 'b' }, three: { stops: 1, parts: 2, aloud: 0 } };
  const s = C.newState(), put = more => C.importBackup(C.exportBackup({ ...s, writing: [piece('snail', { more })] })).writing[0].more;
  assert.deepEqual(put(more), more);
  assert.deepEqual(put({ count: { stop: -1, x: 2 }, parts: 'x', pair: { like: 5, old: '<b>' }, again: { n: 1, what: 'x' }, three: { stops: 7, parts: 1 } }), { count: {}, pair: {}, three: { parts: 1 } });
  assert.deepEqual(put({ parts: [null, { how: 'added' }] }).parts, [{ how: 'none' }, { how: 'added' }]);
});
test('no name in the new files is used twice on the page', () => {
  const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), files = [...page.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), seen = {};
  for (const f of files) for (const m of fs.readFileSync(path.join(root, f), 'utf8').matchAll(/^(?:const|let|(?:async )?function|class) +([A-Za-z_$][\w$]*)/gm)) { assert.ok(!seen[m[1]], `${m[1]}: ${seen[m[1]]} and ${f}`); seen[m[1]] = f; }
});
test('the list on the parent page: what was done after the writing, and how often', () => {
  assert.deepEqual(B.doneRows([]).map(r => r[1]), ['', '', '', '', '', '', '']);
  const more = { count: { stop: 3 }, parts: [{ how: 'found' }], pair: { like: 0 }, again: { n: 4, what: 'stop', date: DAY }, three: { stops: 1 } };
  assert.deepEqual(B.doneRows([done('snail', DAY, { more }), done('boot', DAY, { more: { count: { stop: 1 } } }), done('cake', DAY)]).map(r => r[1]), ['2 篇', '1 篇', '1 篇', '1 篇', '', '', '1 篇']);
});

test('too few stops are never all right: none, or not even half of the plan', () => {
  const p = (unit, count, more = {}) => ({ ...W.newPiece(unit, 1), step: 4, more: { mode: 'pen', count, ...more } });
  for (const [unit, stops, few] of [['snail', 0, true], ['snail', 1, true], ['snail', 2, false], ['cushions', 2, true], ['cushions', 3, false], ['film', 2, true], ['film', 3, false]]) assert.equal(B.tooFew(p(unit), stops), few, `${unit} ${stops}`);
  assert.equal(B.tooFew(p('snail'), undefined), false, 'an old text without marks'); assert.equal(B.tooFew({ unit: 'gone' }, 0), false);
  assert.match(B.leftOver(p('snail', { stop: 0, cap: 0 })), /stops/); assert.match(B.leftOver(p('snail', { stop: 4, cap: 0 })), /capital/); assert.equal(B.leftOver(p('snail', { stop: 4, cap: 4 })), null);
  assert.match(B.leftOver(p('snail', { stop: 4, cap: 4 }, { parts: [{ how: 'found' }, { how: 'none' }] })), /second reason/);
  assert.match(B.leftOver({ ...p('snail'), more: { mode: 'type', text: 'I like it alot.' } }), /mend next/); assert.equal(B.leftOver({ ...p('snail'), more: { mode: 'type', text: 'I like it a lot.' } }), null);
  assert.equal(B.doneRows([p('snail', { stop: 0, cap: 0 })])[0][1], '', 'nothing circled is nothing done');
});
