// The "怎样算懂了" line on a weak card is about the question on that card: only that question's own answer, or nothing specific at all.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), T = require('../topics.js'), R = require('../report.js'), REASONS = require('../maths-reasons.js'), { seeded } = require('../tools/pretend-child.js');
const DAY = '2027-02-10';

// Every kind of question, kept the way the parent page keeps it (the same sources as parent-asks.test.js)
function asked() {
  const rng = seeded(11), out = [], add = (topic, item) => {
    if (!topic) return;
    const q = item, given = q.missed ?? q.given ?? (q.choices ? (q.answer + 1) % q.choices.length : q.order ? [...q.answer].reverse() : (q.answer ?? 0) + 1);
    const m = R.miss({ ...q, given }, DAY);
    if (m.ask && m.right) out.push([topic, m]);
  };
  for (const id of T.MADE) for (let i = 0; i < 12; i++) add(id, { kind: 'made', id, ...T.makeQuestion(id, 1 + i % 3, rng) });
  for (const id of T.LANGUAGE_TOPICS) for (let i = 0; i < 30; i++) { const q = T.makeLanguage(id, 1 + i % 4, rng, new Set()); if (q) add(id, { kind: 'language', id, ...q }); }
  for (const s of SKILLS) for (let i = 0; i < 8; i++) add(T.SKILL_TOPIC[s.id], { kind: 'math', id: s.id, ...s.make(rng) });
  for (const s of THINK) for (let i = 0; i < 8; i++) add(T.THINK_TOPIC[s.id], { kind: 'think', id: s.id, ...s.make(rng) });
  for (const id in T.TEXTS) for (let n = 0; n < T.TEXTS[id][1]; n++) {
    const item = { kind: 'read', id, n, seed: 1 }, q = C.readQuestion(item);
    add(q.topic, { ...item, missed: q.choices ? (q.answer + 1) % q.choices.length : q.order ? [...q.answer].reverse() : q.answer ? 0 : 1 });
  }
  for (const id of C.WORD_IDS) add(T.WORD_TOPIC[id], { kind: 'word', id });
  for (const id of C.SENTENCE_IDS) add(T.SENTENCE_TOPIC[id], { kind: 'dict', id });
  for (const { id, topic } of REASONS.KINDS) for (let i = 0; i < 12; i++) add(topic, { kind: 'made', id: topic, ...REASONS.make(id, rng) });
  return out;
}

test('怎样算懂了 on a card with a question names only that question\'s own answer, or nothing at all', () => {
  let seen = 0;
  for (const [topic, m] of asked()) {
    const line = R.doneFor(m), right = String(m.right).trim();
    assert.ok(line, `${topic} ${m.ask}`);
    if (line === R.DONE_PLAIN) { assert.doesNotMatch(line, /[0-9A-Za-z]/, topic); continue; }
    // Everything in the line except the scaffold comes from this question's right answer
    assert.equal(line, `不看提示，能自己答对这一道（${right}），并说出是怎么想的。`, `${topic} ${m.ask}`);
    assert.ok(right.length <= 40, `${topic}: ${right}`);
    assert.doesNotMatch(line.replace(right, ''), /[0-9A-Za-z]/, `${topic} ${m.ask}`);
    seen++;
  }
  assert.ok(seen > 100, `only ${seen} answers went into the line`);
});

// The very question from the review: ribbon, 6 long sticks, how many short sticks. The old line about clips and pencils was from another example
test('the ribbon question gets the ribbon\'s own standard, not the clips-and-pencils example of the same point', () => {
  const ribbon = { date: DAY, ask: 'The ribbon is 6 long sticks long. Every long stick is as long as 2 short sticks. How many short sticks long is the ribbon?', said: '6 short sticks', right: '12 short sticks' };
  const line = R.doneFor(ribbon);
  assert.equal(line, '不看提示，能自己答对这一道（12 short sticks），并说出是怎么想的。');
  assert.doesNotMatch(line, /夹子|铅笔/);
  assert.notEqual(line, C.INDEX.byId['mt_e7tLi9SCIE'].done);
  // A long answer would fill half of the first screen: say it without the answer
  const long = { ask: 'Which sentence says why?', said: 'a', right: '因为'.repeat(30) };
  assert.equal(R.doneFor(long), R.DONE_PLAIN); assert.doesNotMatch(R.doneFor(long), /因为/);
  assert.equal(R.doneFor(null), null, 'no question on the card: the page uses the words for the point');
});
