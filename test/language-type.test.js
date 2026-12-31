// What a wrong choice is told, typed answers, short stories, and the spelling rules: language-why.js and language-type.js, as the daily practice uses them.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const T = require('../topics.js'), C = require('../core.js'), TYPE = require('../language-type.js'), PASSAGES = require('../language-texts.js');
const { seeded } = require('../tools/pretend-child.js');
const right = q => q.choices[q.answer].text, KINDS = T.LANGUAGE_KINDS;
const draw = (n, f) => { for (const kind of KINDS) for (const level of [1, 2, 3, 4]) { const rng = seeded(level * 100 + KINDS.indexOf(kind)); for (let i = 0; i < n; i++) f(kind.make(rng, level), kind, level); } };

test('34 kinds, and every one of them makes questions at all 4 levels', () => {
  assert.equal(KINDS.length, 34);
  draw(40, (q, { id }, level) => { assert.ok(q.fix || right(q), `${id} ${level}`); assert.ok(q.keys.length && q.steps.every(s => s.length > 5), id); assert.doesNotMatch(JSON.stringify(q), /undefined|null,|NaN/); });
});

const EMPTY = /does not mean that|does not fit here|does not go with the rest|does not fit the meaning|the clue does not tell us that|is something else|Look at .+ again\.|read it again\.|is not right\.|is wrong\.$/i;
test('every wrong choice is told what is wrong with it, never just that it is wrong', () => {
  draw(150, (q, { id }) => {
    if (q.fix || /^spfi/.test(id)) return; // the word is written there, and the rule comes with it
    q.choices.forEach((c, i) => { if (i === q.answer) return; assert.ok(c.slip && c.slip.length > 12, `${id}: ${c.text} in ${q.sentence}`); assert.doesNotMatch(c.slip, EMPTY, `${id}: ${q.sentence}`); });
  });
});

test('no wrong choice that nobody would write: no capital inside a word, no two apostrophes', () => {
  const see = (w, where) => assert.doesNotMatch(w, /[a-z][A-Z]|’\w*’|[^v]er(er|est)$|est(er|est)$/, `${w} in ${where}`);
  draw(150, (q, { id }) => { if (id !== 'abc') for (const c of q.fix ? q.fix.flatMap(f => f.choices) : q.choices) for (const w of c.text.replace(/[“”]/g, '').split(' ')) see(w, q.sentence); });
});

test('about one in three is typed, from level 3 about half of end, apos, owner, tense, plural and comp, and part of apos, speech and tense stand in a story', () => {
  for (const id of ['end', 'apos', 'owner', 'tense', 'plural', 'comp']) for (const level of [1, 2, 3, 4]) {
    const kind = KINDS.find(k => k.id === id), rng = seeded(level), all = Array.from({ length: 400 }, () => kind.make(rng, level)), share = all.filter(q => q.type).length / 400;
    // Tense at level 4: most answers are two words (“had left”, “is riding”), and those are chosen, not typed.
    // Levels 1 and 2 were never typed. Now the child writes there too, but for the end of the very first sentences: they are whole sentences
    assert.ok(id === 'end' && level === 1 ? share === 0 : level < 3 ? share > .25 && share < .42 : id === 'tense' && level === 4 ? share > .1 : share > .4 && share < .6, `${id} ${level}: ${share}`);
  }
  for (const id of ['apos', 'speech', 'tense']) { const rng = seeded(5), kind = KINDS.find(k => k.id === id), long = Array.from({ length: 400 }, () => kind.make(rng, 3)).filter(q => q.sentence.length > 75).length; assert.ok(long > 40, `${id}: ${long}`); }
  assert.deepEqual([PASSAGES.apos.map(l => l.length), PASSAGES.speech.map(l => l.length)], [[12, 12], [12, 12]]);
});

test('typing: the right answer is right, also with a straight apostrophe or a capital, and a wrong one is told why', () => {
  draw(100, (q, { id }) => {
    if (!q.type) return;
    const answer = right(q), typed = [...answer.toLowerCase()].reduce((t, c) => TYPE.press(t, c === ' ' ? 'space' : c), '');
    assert.ok(TYPE.good(q, typed) && TYPE.good(q, answer.replace('’', "'").toUpperCase()), `${id}: ${answer}`);
    for (const k of new Set(answer.toLowerCase())) assert.ok(TYPE.keys().includes(`data-press="${k === ' ' ? 'space' : k}"`), k);
    for (const c of q.choices) if (c.text !== answer) { assert.ok(!TYPE.good(q, c.text)); assert.ok(TYPE.result({ ...q, given: c.text }).includes(c.slip)); }
    assert.ok(!TYPE.good(q, '')); assert.doesNotMatch(TYPE.result({ ...q, given: 'zz' }) + TYPE.sentence(q, 'zz'), /undefined|null/);
  });
  assert.equal(TYPE.press('cats', 'back'), 'cat');
});

test('a spelling question gives the rule, or says which letters to remember', () => {
  assert.equal(TYPE.rule('tried', 'tryed'), '“Try” ends in y after a consonant. Change the y to i, then add ed: “tried”.');
  assert.match(TYPE.rule('hopped', 'hoped'), /^“Hop” has a short vowel and one p at the end\. Double the p, then add ed: “hopped”\.$/);
  assert.equal(TYPE.rule('butterflies', 'buterflies'), null, 'the ies is right already');
  for (const w of ['died', 'added', 'jumped', 'cake']) assert.equal(TYPE.rule(w, w), null, w);
  draw(300, (q, { id }) => { if (/^spfi/.test(id)) { assert.equal(q.steps.length, 1); assert.match(q.steps[0], /^[A-Z“].{15,}[.”]$/); assert.notEqual(right(q), q.write); assert.ok(q.sentence.split(' ')[q.answer].includes(right(q))); } });
});

test('the wrong spellings are ones that children write', () => {
  const src = fs.readFileSync(path.join(__dirname, '../language-type.js'), 'utf8').match(/CLOSER = Object\.fromEntries\(`([^`]+)`/)[1].trim().split(/\s+/).map(x => x.split('>')), out = new Set(src.map(x => x[0])), got = new Set();
  draw(3000, (q, { id }) => { if (/^spfi/.test(id)) got.add(right(q)); });
  assert.deepEqual([...got].filter(w => out.has(w)), []);
  assert.deepEqual(src.map(x => x[1]).filter(w => !got.has(w)), [], 'never comes');
});

test('every practice with English questions has something to write', () => {
  let none = 0, two = 0, all = 0;
  for (const door of ['language', 'today']) for (let s = 0; s < 150; s++) {
    const state = C.newState(), rng = seeded(s); state.placement.done = true;
    for (const id of T.LANGUAGE_TOPICS) state.topics[id] = { stage: Math.floor(rng() * 4), due: `2027-02-0${1 + Math.floor(rng() * 9)}`, level: 1 + Math.floor(rng() * T.topLevel(id)), run: 0 };
    if (door === 'today') state.log.push({ date: '2027-01-30', day: 'reading', done: true, kind: 'practice', seconds: 9 }, { date: '2027-02-05', door: 'write', done: true, kind: 'practice', seconds: 9 }); // wrote yesterday, so today has its usual English
    C.startSession(state, '2027-02-06', rng, door);
    const mine = state.session.items.filter(i => i.kind === 'language' && !i.example), n = mine.filter(i => i.type || i.write || i.fix).length;
    if (!mine.length) continue;
    all++; none += !n; two += n > 1;
    for (const q of mine) if (q.type) { assert.ok(TYPE.good(q, right(q))); assert.match(q.text, /^[A-Z“].*[.?]$/); }
    if (s < 20) assert.deepEqual(C.importBackup(C.exportBackup(state)).topics, state.topics);
  }
  // Round six: quick sums come on two of three language days too and take their time. In 8 of 300 practices with English only a text with mistakes and a kind that cannot be typed are left (2.7%)
  assert.ok(all > 250 && none / all < .03 && two / all > .8, `${all} practices, ${none} with nothing to write, ${two} with two`);
});
