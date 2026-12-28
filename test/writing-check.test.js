const test = require('node:test');
const assert = require('node:assert/strict');
const { WRITING_UNITS } = require('../writing-data.js');
const { DRILLS } = require('../writing-drills.js');
const K = require('../writing-check.js');
const W = require('../writing.js');
const TEXTS = require('./writing-texts.js');
const { newPiece } = W;

const keys = text => K.fixesOf(text, { least: 3, ask: 'Write 3 sentences.' }).map(f => f.key), fits = (key, want) => key === want || key.startsWith(want + ':');

test('more than 60 made-up texts: nothing is called wrong that is right, and what is listed is found', () => {
  assert.ok(TEXTS.length >= 60);
  for (const [text, want] of TEXTS) {
    const got = keys(text);
    assert.deepEqual(got.filter(k => !want.some(w => fits(k, w))), [], `called wrong: ${text}`);
    assert.deepEqual(want.filter(w => !got.some(k => fits(k, w))), [], `not found: ${text}`);
  }
});
test('our own texts have nothing wrong in them either', () => {
  const surely = /^(capital|end|i$|typo|name|of|their|an|twice|ask|long)/;
  const texts = [...WRITING_UNITS.map(u => u.sample ? u.sample.map(s => s[1]).join('\n\n') : u.model.map(p => p.lines.map(l => l[0]).join(' ')).join('\n\n')), ...DRILLS.flatMap(d => d.own.map(o => o[1]))];
  for (const t of texts) assert.deepEqual(keys(t).filter(k => surely.test(k)), [], t);
});
test('the good thing is always the child’s own sentence, and there is always one', () => {
  for (const [text] of TEXTS) { const all = K.praisesOf(text); assert.ok(all.length, text); for (const g of all) assert.ok(text.replace(/\s+/g, ' ').includes(g.quote.replace(/ …$/, '')), g.quote); }
  assert.deepEqual(K.praisesOf('  '), []);
  // Praise that would not be true
  for (const t of ['I read as soon as a book comes.', 'The sign said "Keep out!" We did not go in.', 'My book is called “Oh, No!” It is funny.', 'I like the “best,” one.', 'I sat for a while and then I ran all the way to the shop.', 'After a while we got up.', 'When is it?', 'Mum said when I am ten.',
    'He is as fast as the other boys.', 'We have a crashed car.', 'My dog Roared is big.', 'We swam.']) assert.deepEqual(K.praisesOf(t).map(p => p.say).filter(s => s !== 'I like this part.'), [], t);
  for (const [t, say] of [['“Who is it?” asked Mum.', /talk/], ['He said, "I am here."', /talk/], ['The moon was as big as a plate.', /as big as a plate/], ['We crept past the dog.', /crept/], ['When the bell rang, we all ran to the big gate.', /“when”/]]) assert.match(K.praisesOf(t)[0].say, say);
});
test('one thing at a time; leaving it is allowed; it ends', () => {
  const p = { ...newPiece('snail', 1), more: { mode: 'type', text: 'my dog is big. He is a old dog. I like him alot because he is soft.' } }, seen = [];
  for (let i = 0; i < 20; i++) { const { good, fix } = W.lookAt(p); assert.ok(good); if (!fix) break; seen.push(fix.key.split(':')[0]); (p.more.skip ??= []).push(fix.key); p.more.looks = i + 1; }
  assert.deepEqual(seen, ['capital', 'typo', 'an']);
  assert.equal(W.lookAt({ ...p, more: { ...p.more, skip: [], looks: 10 } }).fix, null, 'after ten looks it is enough');
});
test('signs that mean something to the page are kept as look-alikes; strange words do not break it', () => {
  assert.equal(K.keepText('a <b> & c'), 'a ‹b› ＆ c'); assert.equal(K.keepText('x'.repeat(20000)).length, 15000);
  for (const t of ['constructor toString valueOf __proto__ hasOwnProperty.', '…', '!!!', '😀😀', '\n\n\n', '“', '1. 2. 3.', 'a'.repeat(5000)]) { K.fixesOf(t); K.praisesOf(t); K.sentencesOf(t); }
  assert.ok(!keys('The constructor went toString. I saw it. It was big.').some(k => /typo|name/.test(k)));
  assert.ok(K.fewWords('asdf asdf asdf asdf asdf asdf asdf') && K.fewWords('') && !K.fewWords('I like my big red dog.'));
});
test('the table: every aspect has three steps with an example, and every way to fill it in gives a best and a next', () => {
  assert.equal(K.ASPECTS.length, 7);
  for (const a of K.ASPECTS) for (const part of a.both ? [a.both] : [a.opinion, a.story]) assert.ok(a.good && a.best && a.next && part.length === 4 && part.slice(1).every(([zh, en]) => /[\u4e00-\u9fff]/.test(zh) && /[a-z]/.test(en)), a.id);
  for (let n = 0; n < 3 ** 7; n++) {
    const marks = Object.fromEntries(K.ASPECTS.map((a, i) => [a.id, Math.floor(n / 3 ** i) % 3])), levels = Object.values(marks), { best, say, next, drill } = K.resultOf(marks, n % 2 ? 'story' : 'opinion');
    assert.equal(best ? marks[best.id] : 0, Math.max(...levels)); assert.equal(next ? marks[next.id] : 2, Math.min(...levels));
    assert.equal(!!drill, !!next); if (best) { assert.notEqual(best, next); assert.equal(say, marks[best.id] === 2 ? best.best : best.good, 'the highest praise only for the highest step'); }
  }
});
