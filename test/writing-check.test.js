const test = require('node:test');
const assert = require('node:assert/strict');
const { WRITING_UNITS } = require('../writing-data.js');
const { DRILLS } = require('../writing-drills.js');
const K = require('../writing-check.js');
const W = require('../writing.js');
const TEXTS = require('./writing-texts.js');
const { WRONG, RIGHT } = require('./writing-mistakes.js');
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
  const surely = /^(capital|end|i$|typo|name|of|their|an|twice|ask|long|ands|comma|verb|were|its|itis|owner)/;
  const texts = [...WRITING_UNITS.map(u => u.sample ? u.sample.map(s => s[1]).join('\n\n') : u.model.map(p => p.lines.map(l => l[0]).join(' ')).join('\n\n')), ...DRILLS.flatMap(d => d.own.map(o => o[1]))];
  for (const t of texts) assert.deepEqual(keys(t).filter(k => surely.test(k)), [], t);
});
test('the good thing: only a sentence without a mistake, and with a reason, a joining word or a clear detail. Else nothing', () => {
  for (const [text] of TEXTS) for (const g of K.praisesOf(text)) {
    assert.ok(g.say, text); assert.ok(text.replace(/\s+/g, ' ').includes(g.quote.replace(/ …$/, '')), g.quote);
    if (g.quote.endsWith('…') || !g.quote) continue;
    assert.deepEqual(K.fixesOf(g.quote, { least: 0 }).filter(f => !K.COULD_BE.test(f.key)), [], `praised, with a mistake in it: ${g.quote}`);
  }
  assert.deepEqual(K.praisesOf('  '), []);
  // What the page praised before, or could praise, and must not
  for (const t of ['We seen a big shark and it was realy scary.', 'Were going home becuase I cant see.', 'I ran and then I fell and then I got up and then I ran and then I cried and then we went home.', 'I like dogs because they was fun.', 'i like dogs because they are soft.', 'I like dogs because they are soft',
    'My dog is big, he raced to the gate because he saw a cat.', 'He crept to it’s nest.', 'I read as soon as a book comes.', 'My book is called “Oh, No!” It is funny.', 'I like the “best,” one.', 'He is as fast as the other boys.', 'We have a crashed car.', 'My dog Roared is big.', 'We swam.', 'The long and very big and slow and heavy red bus went to the shop.'])
    assert.deepEqual(K.praisesOf(t).map(p => p.quote).filter(Boolean), [], t);
  assert.deepEqual(K.praisesOf('We swam. It was wet.'), []); assert.deepEqual(K.praisesOf('we swam'), []);
  for (const [t, say] of [['“Who is it?” asked Mum.', /somebody said/], ['He said, "I am here."', /somebody said/], ['The moon was as big as a plate.', /as big as a plate/], ['We crept past the dog.', /crept/], ['I like dogs because they are soft.', /why/], ['She was tired, so she went to bed.', /“so”/], ['It was a long day but I liked it.', /“but”/], ['When I got home, he jumped on me.', /“when”/], ['Their leader had a tiny flag.', /“tiny flag”/]]) { assert.match(K.praisesOf(t)[0].say, say); assert.equal(K.praisesOf(t)[0].quote, t); }
});
test('one thing at a time; leaving it is allowed; it ends', () => {
  const p = { ...newPiece('snail', 1), more: { mode: 'type', text: 'my dog is big. He is a old dog. I like him alot because he is soft.' } }, seen = [];
  for (let i = 0; i < 20; i++) { const { good, fix } = W.lookAt(p); assert.equal(good, null, 'no sentence without a mistake'); if (!fix) break; seen.push(fix.key.split(':')[0]); (p.more.skip ??= []).push(fix.key); p.more.looks = i + 1; }
  assert.deepEqual(seen, ['capital', 'typo', 'an']);
  const at = more => W.lookAt({ ...p, more: { ...p.more, skip: [], ...more } });
  assert.match(at({ looks: 30 }).fix.key, /^capital/, 'looking often is not mending: old records with many looks go on');
  assert.match(at({ fixed: 10 }).fix.key, /^typo:alot/, 'after ten places only the words that are surely spelled wrong');
  assert.deepEqual([at({ fixed: 10, skip: ['typo:alot'] }).fix, at({ fixed: 10, skip: ['typo:alot'] }).rest], [null, true]);
  assert.equal(W.lookAt(p).rest, false, 'everything was left by the child');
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

test('what is said is short: two sentences or fewer. The rest is behind Show me', () => {
  for (const [text] of [...TEXTS, ...WRONG]) for (const f of K.fixesOf(text, { least: 3, ask: 'Write 4 sentences.' })) {
    assert.ok(f.say.split(/[.?!]”?(?: |$)/).filter(Boolean).length <= 2 && f.say.split(' ').length <= 18, f.say); assert.ok(f.help, f.key);
  }
});
test('for grown-ups: every place that is surely wrong, with one Chinese line, and nothing that is only a hint', () => {
  for (const [text] of [...TEXTS, ...WRONG]) {
    const all = K.fixesOf(text, { least: 0 }), sure = K.sureOf(text);
    assert.deepEqual(sure.map(f => f.key).sort(), all.filter(f => !K.COULD_BE.test(f.key) && !/^(?:ands|long)/.test(f.key)).map(f => f.key).sort(), text);
    for (const f of sure) { assert.match(f.zh, /[\u4e00-\u9fff]{3}/, f.key); for (const [from, to] of f.places) assert.ok(from >= 0 && to > from && to <= text.length, f.key); assert.ok(f.places.length || text.includes('\n'), `${f.key}: ${text}`); }
  }
  for (const text of RIGHT) assert.deepEqual(K.sureOf(text), [], text);
  const text = 'i saw becuase. My dog is big, he ran becuase i ran.', cut = K.sureOf(text).map(f => [f.key.split(':')[0], f.places.map(p => text.slice(...p))]);
  assert.deepEqual(Object.fromEntries(cut), { capital: ['i'], comma: ['big, he'], typo: ['becuase', 'becuase'] });
});
test('three whole texts for a story and for an opinion: each better than the one before, without a mistake, every note has its colour', () => {
  const { WRITING_MODELS, MODEL_ASPECTS, modelText } = require('../writing-models.js');
  assert.deepEqual(Object.keys(WRITING_MODELS), ['story', 'opinion']);
  for (const [kind, { ask, texts }] of Object.entries(WRITING_MODELS)) {
    assert.equal(texts.length, 3); assert.ok(!WRITING_UNITS.some(u => u.prompt === ask || u.topics?.some(t => t.ask === ask)), 'not a topic that a child writes about');
    texts.forEach((t, i) => {
      const text = modelText(kind, i), used = new Set([...t.paras.join().matchAll(/\[(\w+)\|/g)].map(m => m[1]));
      assert.ok(!/[[\]|]/.test(text), text); assert.deepEqual(K.fixesOf(text, { least: 5 }), [], kind);
      assert.deepEqual([...used].sort(), Object.keys(t.notes).sort()); assert.ok(Object.keys(t.notes).every(k => MODEL_ASPECTS[k])); assert.equal(!!t.next, i < 2);
      if (i) assert.ok(K.wordsOf(text).length > K.wordsOf(modelText(kind, i - 1)).length + 30 && Object.keys(t.notes).length > Object.keys(texts[i - 1].notes).length);
    });
  }
});
