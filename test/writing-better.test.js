const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { WRITING_UNITS } = require('../writing-data.js');
const { DRILLS } = require('../writing-drills.js');
const { WRITING_PAIRS } = require('../writing-pairs.js');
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
const samples = Object.values(WRITING_PAIRS).flat().flatMap(p => [p.weak, p.strong.replaceAll('*', '')]);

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

test('an old text made better: after every four, two weeks old, once each', () => {
  const ids = WRITING_UNITS.map(u => u.id), list = n => ids.slice(0, n).map((u, i) => done(u, C.addDays('2026-09-01', i * 5)));
  assert.equal(B.dueAgain([], DAY), null); assert.equal(B.dueAgain(list(3), DAY), null);
  assert.equal(B.dueAgain(list(4), '2026-09-14'), null, 'nothing is two weeks old');
  const four = list(4), old = B.dueAgain(four, '2026-09-20'); assert.equal(old.unit, 'boot', 'the newest that is old enough');
  assert.equal(B.dueAgain([...four, piece('tree')], '2026-09-20'), null, 'first the open one');
  old.more = { again: { n: 4, what: 'stop', date: null } }; assert.equal(B.dueAgain(four, '2026-09-20'), old, 'half done'); old.more.again.date = '2026-09-20'; assert.equal(B.dueAgain(four, '2026-12-01'), null);
  const eight = [...four, ...list(8).slice(4)]; assert.equal(B.dueAgain(eight.slice(0, 7), '2026-12-01'), null); assert.equal(B.dueAgain(eight, '2026-12-01').unit, ids[7]);
  assert.equal(B.againWhat(done('boot', DAY, { more: { count: { stop: 2 } } })), 'stop'); assert.equal(B.againWhat(done('boot', DAY)), 'end'); assert.equal(B.againWhat(done('snail', DAY)), 'detail');
});
test('a sentence that says why already is not asked for “because” again, also when it is spelled wrong', () => {
  const p = piece('snail'); assert.match(B.nextStep(p, 'why', 0, 'I like it.'), /with “because”/); assert.match(B.nextStep(p, 'why', 0), /with “because”/);
  assert.match(B.nextStep(p, 'why', 0, 'I like it becuase it is fun.'), /says why\. Mend “becuase”/); assert.match(B.nextStep(p, 'why', 0, 'I like it because it is fun.'), /says why\. Write it again and tell us more/);
});
test('for Today: the next small step, and how long it takes', () => {
  const s = C.newState(), next = () => B.nextWriting(s, DAY), p = piece('boot', { more: { drill: { id: 'detail', from: 0, got: [], slips: 0, own: false, done: false } } });
  assert.deepEqual(next(), { id: 'look', say: 'Start a new text', minutes: 7, doneToday: false });
  s.writing.push(p); assert.deepEqual([next().id, next().minutes], ['look', 7]); p.more.drill.done = true; assert.equal(next().minutes, 4);
  const seen = []; while (!p.date) { seen.push(next().id); W.finishStep(p, s, DAY); } assert.deepEqual(seen, ['look', 'plan', 'write', 'check']); assert.equal(next().doneToday, true); assert.equal(B.nextWriting(s, C.addDays(DAY, 1)).doneToday, false);
  s.writing = ['snail', 'boot', 'cushions', 'cake'].map(u => done(u, '2026-09-01')); assert.equal(next().id, 'again');
  // Left in the middle of a text against the clock: only the time that is left, so Today can end with it
  const half = piece('film', { step: 3, more: { quick: true, clock: { think: 0, write: 0, fix: 0 } } }); s.writing = [half];
  assert.deepEqual([next().id, next().minutes], ['write', 25]); half.more.clock.write = 600; assert.equal(next().minutes, 15); half.more.clock.write = 1500; assert.equal(next().minutes, 10);
});
test('three places for grown-ups: every way to tap gives something to praise, and one thing at most', () => {
  for (const unit of ['snail', 'boot']) for (let n = 0; n < 12; n++) {
    const p = done(unit, DAY, { more: { three: { stops: n % 2, aloud: (n >> 1) % 2, parts: Math.floor(n / 4) } } }), { praise, next, drill } = B.threeResult(p);
    assert.ok(B.threeDone(p) && praise.length === 2 && !!next === !!drill && !!next === !(n % 2 && (n >> 1) % 2 && n > 7)); if (drill) assert.ok(DRILLS.some(d => d.id === drill));
  }
  assert.ok(!B.threeDone(done('snail', DAY, { more: { three: { stops: 1 } } })));
  const q = piece('jobs'); assert.equal(W.chooseDrill([done('tree', DAY, { more: { three: { stops: 0, parts: 2, aloud: 1 } } }), q], q).id, 'marks', 'the next practice');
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
  assert.deepEqual(B.doneRows([]).map(r => r[1]), ['', '', '', '', '']);
  const more = { count: { stop: 3 }, parts: [{ how: 'found' }], pair: { like: 0 }, again: { n: 4, what: 'stop', date: DAY }, three: { stops: 1 } };
  assert.deepEqual(B.doneRows([done('snail', DAY, { more }), done('boot', DAY, { more: { count: { stop: 1 } } }), done('cake', DAY)]).map(r => r[1]), ['2 篇', '1 篇', '1 篇', '1 篇', '1 篇']);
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
