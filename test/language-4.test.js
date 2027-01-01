// Checks the questions of language-4.js against the sentences in language-data-4.js, read here a second time in a different way,
// the screen for a text with mistakes, and level 4 in the practice.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../topics.js'), C = require('../core.js');
const { KINDS } = require('../language-4.js'), FIX = require('../language-fix.js');
const D = require('../language-data-4.js');
const OLD = [require('../language-data.js'), require('../language-data-2.js'), require('../language-data-3.js')]; // with the sentences of the language-more files, see topics.js
const { seeded } = require('../tools/pretend-child.js');

const plain = l => l.split(' :: ')[0].replace(/\[([^|\]]+)[^\]]*\]/g, '$1').replace(/\{\w:([^|}]+)[^}]*\}/g, '$1').replace(' | ', ' ').replace('*', '');
const solved = q => q.fix ? q.sentence : q.sentence ? q.sentence.replace('___', q.choices[q.answer].text).replace('*', '') : q.choices[q.answer].text;
const all = Object.values(D).flat(2), every = all.map(plain), kindOf = id => KINDS.find(k => k.id === id);
const said = q => [q.text, q.sentence, ...q.choices.map(c => c.text + (c.slip ?? '')), ...q.steps].filter(Boolean).join(' / ');

test('at least 40 sentences for every kind and level, 30 texts, and nothing is there twice, here or in the other lists', () => {
  assert.deepEqual(Object.keys(D), KINDS.map(k => k.id));
  for (const [id, levels] of Object.entries(D)) { assert.equal(levels.length, id === 'owner' ? 3 : 4); /* round 6: tense, complex and refer have a level 4; a text also has a level 4 now: nobody tells how many mistakes there are */ levels.forEach((l, i) => assert.ok(l.length >= (id === 'fix' || i === 3 || /^(owner|tense)$/.test(id) ? 30 : 40) /* 30 at level 4, and in owner and tense: a word that an easier level asks for has gone from the harder one */, `${id} ${i + 1}`)); }
  assert.deepEqual(every.filter((s, i) => every.indexOf(s) !== i), []);
  const before = new Set(JSON.stringify(OLD).match(/"(?:[^"\\]|\\.)*"/g).map(s => plain(JSON.parse(s).replace(/^.* >> /, '')).replace(/ \| /g, ' ').replace(/~/g, '')));
  assert.deepEqual(every.filter(s => before.has(s)), []);
});

for (const kind of KINDS.filter(k => k.id !== 'fix')) for (const level of [1, 2, 3]) test(`${kind.id} level ${level}: 400 questions`, () => {
  const rng = seeded(level * 1000 + KINDS.indexOf(kind)), lines = new Set(D[kind.id][level - 1].map(plain)), typedLines = new Set(D[kind.id].flat().map(plain)), seen = new Set();
  for (let i = 0; i < 400; i++) {
    const q = kind.make(rng, level), texts = q.choices.map(c => c.text), words = said(q);
    assert.ok((q.type ? typedLines : lines).has(solved(q)), `not from the list: ${solved(q)}`);
    assert.deepEqual(q.keys, [solved(q)]);
    assert.ok(q.keys[0].length < 200 && !/[<>&]/.test(q.keys[0]), 'a backup keeps only such sentences');
    assert.ok(texts.length === 3 || texts.length === 4, words);
    assert.equal(new Set(texts).size, texts.length, words);
    q.choices.forEach((c, n) => assert.equal(!c.slip, n === q.answer, words));
    assert.doesNotMatch(words, /undefined|null|NaN|  |\$|\[|\]|\{|::|['"]/, words);
    assert.ok(q.steps.length && q.steps.every(s => /^[A-Z“].*[.?!”]$/.test(s)), words);
    assert.ok(kind.topics.includes(q.topic), q.topic);
    seen.add(solved(q));
  }
  assert.ok(seen.size >= lines.size * .9, `only ${seen.size} different ones`);
});

test('every kind has curriculum codes, and asks about every knowledge point it lists', () => {
  for (const kind of KINDS) {
    const rng = seeded(7), got = new Set();
    for (const level of [1, 2, 3]) for (let i = 0; i < 300; i++) got.add(kind.make(rng, level).topic);
    assert.deepEqual([...got].sort(), [...kind.topics].sort());
    assert.equal(kind.topics.includes(null), !!kind.missing);
    for (const c of kind.codes) assert.match(c, /^AC9E[1234]L[AY]\d\d$/);
  }
});

test('sentences start with a capital letter and end with a mark, names are from the list, and the spelling is Australian', () => {
  const known = new Set('Earth Darwin Greek Britain London May Football Ben Tom Sam Max Emma Jack Grace Ruby I Grandma Grandpa Mum Dad Diary Mr Frog Aunt Shell Street Sir Hobart Lake Park June Mayor Snowy Green Hill Trouble Principal York King Turbo Button Biscuit Pickles Saturday Sunday Monday Tuesday Wednesday Thursday Thursdays Friday Doctor Uncle Murray River New Zealand Darwin March July August December Easter Do Perth Tasmania China Christmas Paris February October January April Australia September Day Notice Dear Pudding “Late “Which'.split(' '));
  for (const s of every) {
    assert.match(s, /^[“A-Z].*[.?!]”?$/, s);
    assert.doesNotMatch(s, /['"]|  /, s);
    for (const part of s.split(/(?<=[.?!]”?) /)) { assert.match(part, /^“?[A-Z]|^(he|she|it|said|asked) /, s); for (const w of part.split(' ').slice(1)) { const word = w.replace(/[.,?!”]+$/, '').replace(/’\w*$/, ''); if (/^[A-Z]/.test(word)) assert.ok(known.has(word), `${w} in: ${s}`); } }
  }
  assert.doesNotMatch(all.join(' '), /\b(color|favorite|gray|mom|neighbor|center|cookies?|candy|soccer|pajamas|practiced)\b/i);
});

test('a text: 40 to 72 words, 3 or 4 mistakes, four choices for each, and only one of them is right', () => {
  for (const [i, level] of D.fix.entries()) for (const line of level) {
    const words = plain(line).split(' ').length;
    assert.ok(words >= 40 && words <= 72, `${words}: ${line}`);
    const marks = [...line.matchAll(/\{(\w):([^}]+)\}/g)];
    assert.ok(marks.length >= 3 && marks.length <= (i === 3 ? 6 : 4), line); // level 4 has more of them, and does not say how many
    assert.equal(line.split(' :: ')[1].split(' | ').length, marks.length, line);
    for (const [, code, inside] of marks) { assert.match(code, /[spcv]/); assert.equal(new Set(inside.split('|')).size, 4, inside); }
    assert.ok(new Set(marks.map(m => m[1])).size >= 3, `three kinds of mistake: ${line}`);
  }
  for (const level of [1, 2, 3, 4]) for (let i = 0; i < 100; i++) {
    const q = kindOf('fix').make(seeded(i), level), words = q.sentence.split(' '), line = D.fix[level - 1].map(plain);
    for (const f of [...q.fix].reverse()) { assert.equal(words.slice(f.at, f.at + f.words).join(' '), f.shown); words.splice(f.at, f.words, f.choices[f.answer].text); }
    assert.ok(line.includes(words.join(' ')), words.join(' '));
    assert.ok(words.join(' ').startsWith(q.keys[0]) && q.keys[0].length < 200, q.keys[0]);
  }
});

test('putting a text right: one slip is fine, two are not, and help comes step by step', () => {
  const fresh = () => kindOf('fix').make(seeded(3), 1), wrong = f => 'c' + [0, 1, 2, 3].find(n => n !== f.answer);
  const free = q => 'w' + q.sentence.split(' ').findIndex((_, i) => !q.fix.some(f => i >= f.at && i < f.at + f.words));
  const all = (q, before = () => {}) => q.fix.map((f, i) => { before(f, i); if (q.open !== i) FIX.tap(q, 'w' + f.at); assert.equal(q.open, i); return FIX.tap(q, 'c' + f.answer); });
  let q = fresh();
  assert.deepEqual(all(q), q.fix.map((_, i) => i === q.fix.length - 1), 'done after the last one');
  assert.ok(FIX.good(q));
  q = fresh(); FIX.tap(q, free(q)); assert.match(q.note[1], /is right\. Look again/); all(q); assert.ok(FIX.good(q));
  q = fresh(); FIX.tap(q, free(q)); FIX.tap(q, free(q)); assert.match(q.note[1], /Look for/); FIX.tap(q, free(q)); assert.equal(q.open, 0, 'the third time it shows one'); all(q); assert.ok(!FIX.good(q));
  q = fresh(); FIX.tap(q, 'w' + q.fix[0].at); FIX.tap(q, wrong(q.fix[0])); assert.match(q.note[1], /Not that one/); assert.equal(q.open, 0);
  FIX.tap(q, wrong(q.fix[0])); assert.match(q.note[1], /^It is “/); assert.deepEqual(q.found, [0], 'the second time it is told');
  assert.equal(JSON.stringify(JSON.parse(JSON.stringify(q))), JSON.stringify(q), 'it can be saved half done');
  assert.doesNotMatch(FIX.text(q) + FIX.side(q, ''), /undefined|null/);
});

test('level 4: exactly the points that have it, up with two right, down with two wrong, and a backup keeps it', () => {
  const got = {}, rng = seeded(4);
  for (const kind of T.LANGUAGE_KINDS) if (T.LEVEL_4[kind.id]) { got[kind.id] = new Set(); for (let i = 0; i < 400; i++) got[kind.id].add(kind.make(rng, 4).topic); }
  assert.deepEqual(Object.fromEntries(Object.entries(got).map(([id, s]) => [id, [...s].sort()])), Object.fromEntries(Object.entries(T.LEVEL_4).map(([id, l]) => [id, [...l].sort()])));
  for (const id of T.LANGUAGE_TOPICS) {
    const s = C.newState(); s.placement.done = true; s.topics[id] = { stage: 1, due: '2027-02-01', level: 3, run: 0 };
    const answer = ok => { s.log.push({ date: '2027-02-01', seconds: 0, done: false, kind: 'practice' }); s.session = { date: '2027-02-01', door: 'language', kind: 'practice', pos: 0, items: [{ kind: 'language', id, keys: [] }], at: s.log.length - 1 }; C.record(s, ok, '2027-02-01'); return s.topics[id].level; };
    answer(true);
    assert.equal(answer(true), T.topLevel(id), id);
    s.session = null;
    assert.deepEqual(C.importBackup(C.exportBackup(s)).topics[id], s.topics[id]);
    if (T.topLevel(id) === 4) assert.equal(T.makeLanguage(id, 4, rng, new Set()).level, 4);
    answer(false); assert.equal(answer(false), T.topLevel(id) - 1);
  }
});

test('a backup: level 4 and a half-done text come back the same, an old backup too, and a level that a point does not have is refused as before', () => {
  const s = C.newState(), four = T.LEVEL_4.verb[0], three = Object.values(T.SKILL_TOPIC)[0], q = KINDS.find(k => k.id === 'fix').make(seeded(3), 2);
  s.topics[four] = { stage: 1, due: '2027-02-01', level: 4, run: 1 }; s.topics[three] = { stage: 0, due: '2027-02-01', level: 3, run: -1 };
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  const edit = f => { const o = JSON.parse(C.exportBackup(s)); f(o); return C.importBackup(JSON.stringify(o)); };
  assert.throws(() => edit(o => { o.topics[three].level = 4; })); // a maths point: every English point has a level 4 now
  assert.equal(edit(o => { o.topics[four].level = 3; }).topics[four].level, 3);
  assert.throws(() => edit(o => { o.topics[four].level = 5; }));
  s.log.push({ date: '2027-02-01', seconds: 0, done: false, kind: 'practice' });
  s.session = { date: '2027-02-01', door: 'language', kind: 'practice', pos: 0, items: [{ kind: 'language', id: 'mt_own_fixing', ...q, level: 2, found: [0], slips: 1 }], at: 0 };
  assert.deepEqual(C.importBackup(C.exportBackup(s)).topics, s.topics, 'with a practice half done');
});

test('level 4 of a text: nobody says how many mistakes there are, and the child says when all are found', () => {
  const q = kindOf('fix').make(seeded(5), 4), look = () => q.text + FIX.side(q, '');
  assert.ok(q.uncounted && q.fix.length > 3); assert.doesNotMatch(look(), /\d+ of \d+|There are \d/); assert.match(look(), /data-fix="all">That is all</);
  assert.equal(FIX.tap(q, 'all'), false); assert.equal(q.slips, 1); assert.match(q.note[1], /^Not yet\. Something is still wrong\./);
  for (const [i, f] of q.fix.entries()) { FIX.tap(q, 'w' + f.at); assert.equal(q.open, i); assert.doesNotMatch(FIX.side(q, ''), /That is all/); assert.equal(FIX.tap(q, 'all'), false); assert.equal(FIX.tap(q, 'c' + f.answer), false, 'it does not end by itself'); }
  const free = q.sentence.split(' ').findIndex((_, i) => !q.fix.some(f => i >= f.at && i < f.at + f.words)); // all is right, and one more word is tapped
  assert.equal(FIX.tap(q, 'w' + free), false); assert.match(q.note[1], /is right\.$/); assert.equal(q.open, null);
  assert.equal(FIX.tap(q, 'all'), true);
  const again = kindOf('fix').make(seeded(5), 4); for (let i = 0; i < 3; i++) FIX.tap(again, 'all'); assert.equal(again.open, 0, 'the third time it shows one');
});
test('putting a text right: the child types the word or mark, and every reason is listed at the end', () => {
  const q = kindOf('fix').make(seeded(8), 2), typ = (q2, text) => { for (const c of text) FIX.tap(q2, c === ' ' ? ' ' : c); return FIX.tap(q2, 'check'); };
  for (const [i, f] of q.fix.entries()) {
    FIX.tap(q, 'w' + f.at); assert.equal(q.open, i); assert.match(FIX.side(q, ''), /data-fix="check"/);
    assert.doesNotMatch(FIX.side(q, ''), /data-fix="c\d"/);
    assert.equal(typ(q, f.choices[f.answer].text), i === q.fix.length - 1, 'done after the last one');
  }
  q.ok = FIX.good(q);
  const side = FIX.side(q, '');
  for (const f of q.fix) assert.ok(side.includes(f.why), f.why);
  assert.ok(FIX.good(q));
  const bad = kindOf('fix').make(seeded(8), 2); FIX.tap(bad, 'w' + bad.fix[0].at); typ(bad, 'zzz'); assert.equal(bad.slips, 1); assert.equal(bad.open, 0);
});
