// The part of a story that is heard again after a wrong answer.
const test = require('node:test');
const assert = require('node:assert/strict');
const { LISTENING } = require('../listening.js'), { LISTEN_PARTS, storySentences, listenPart } = require('../listening-parts.js'), S = require('../spelling.js');

test('every question of every story has its part: whole sentences in order, much shorter than the story, and the voice can read it', () => {
  assert.deepEqual(Object.keys(LISTEN_PARTS).sort(), LISTENING.map(t => t.id).sort()); let short = 0, all = 0;
  for (const t of LISTENING) {
    const list = storySentences(t.id); assert.equal(list.join(' '), t.text, t.id); assert.equal(LISTEN_PARTS[t.id].length, t.ask.length, t.id);
    for (const [n, at] of LISTEN_PARTS[t.id].entries()) {
      assert.ok(at.length && at.every((x, i) => x < list.length && (!i || x > at[i - 1])), `${t.id} ${n}`); const words = listenPart(t.id, n).split(' ').length; all++;
      assert.ok(words <= 55 && at.length < list.length && S.spoken(listenPart(t.id, n)).length, `${t.id} ${n}: ${words}`); short += words <= 25;
    }
  }
  assert.ok(short > all * .7, `${short} of ${all}`);
});

test('the part has what the question or its explanation talks about', () => {
  const words = s => new Set(s.toLowerCase().match(/[a-z]{4,}/g)), dull = /^(that|they|them|then|this|with|from|have|were|what|when|there|will|just|because|only|does)$/;
  for (const t of LISTENING) for (const [n, [ask, right, , why, form]] of t.ask.entries()) {
    if (form === 'number') continue; // the explanation has digits, the story has words
    const part = [...words(listenPart(t.id, n))].map(w => w.slice(0, 4)), said = [...words(`${ask} ${right} ${why}`)].filter(w => !dull.test(w));
    assert.ok(said.some(w => part.includes(w.slice(0, 4))), `${t.id} ${n}: ${why}`);
  }
});
