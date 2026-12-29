// What the child sees around the questions: what grew today, short explanations, the rests in "where to start", and what is read out.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js'), T = require('../topics.js'), U = require('../use.js');
const { GROWTH } = require('../growth.js'), { FEEDBACK } = require('../feedback.js');
globalThis.tidy = U.tidy;
const { CHILD_HELP } = require('../child-help.js');
const DAY = '2026-03-10', on = n => C.addDays(DAY, n), CLOCK = 'mt_0XxyaQLRhn';
const base = topics => { const s = C.newState(); s.placement.done = true; s.topics = topics; return s; };
const right = { kind: 'made', id: CLOCK, ok: true, text: 'x' };

test('a star is new only when it lit up today, and help is only named when there was a mistake before', () => {
  const s = base({ [CLOCK]: { stage: 2, due: on(7), level: 1, run: 1 } });
  s.log = [{ date: DAY, done: true, day: 'reading' }];
  const [one] = GROWTH.today(s, [right], DAY);
  assert.deepEqual([one.id, one.lit, one.helped, one.how], [CLOCK, true, false, 'Today you got a question about clocks right.']);
  s.log.unshift({ date: on(-7), done: true, wrong: [CLOCK] });
  assert.equal(GROWTH.today(s, [right], DAY)[0].how, 'You needed help before. Today, on your own, you got a question about clocks right.');
  s.topics[CLOCK].due = on(4); // it lit up three days ago
  assert.deepEqual(GROWTH.today(s, [right], DAY), []);
});
test('nothing is made up: wrong today, only an example, or only a guess says nothing', () => {
  const s = base({ [CLOCK]: { stage: 1, due: on(3), level: 1, run: 1 } });
  assert.equal(GROWTH.today(s, [right], DAY)[0].lit, false);
  assert.deepEqual(GROWTH.today(s, [right, { ...right, ok: false }], DAY), []);
  assert.deepEqual(GROWTH.today(s, [{ ...right, example: true }], DAY), []);
  assert.deepEqual(GROWTH.today(s, [], DAY), []);
  for (const kind of ['sound', 'which', 'build', 'hear', 'pick', 'listen', 'readout', 'lesson', 'challenge']) assert.deepEqual(GROWTH.today(s, [{ kind, id: 'x', ok: true }], DAY), [], kind); // no star of its own
  assert.deepEqual(GROWTH.today(base({ [CLOCK]: { stage: 3, due: on(14), level: 1, run: 1, guess: true } }), [right], DAY), []);
});
test('the next star says what is missing, and one more right answer really lights it', () => {
  const s = base({ [CLOCK]: { stage: 1, due: on(-1), level: 1, run: 1 } }), near = GROWTH.next(s);
  assert.deepEqual([near.id, near.almost], [CLOCK, true]);
  s.topics[CLOCK] = { ...s.topics[CLOCK], ...C.after(s.topics[CLOCK], DAY) };
  assert.ok(C.progressOf(s)[CLOCK].stage >= 2);
  assert.equal(GROWTH.next(s)?.almost ?? false, false);
  // one word of a whole group is not enough
  const w = base({}); w.words[Object.keys(T.WORD_TOPIC)[0]] = { stage: 1, due: DAY };
  assert.equal(GROWTH.next(w).almost, false);
});
test('explanations: two sentences stay, a tag is never cut, and in a lesson the one that says what to do stays', () => {
  assert.deepEqual(FEEDBACK.sentences('Tens: <span class="eq">2 + 3 = 5</span>. Ones: 4. Then 54.'), ['Tens: <span class="eq">2 + 3 = 5</span>.', 'Ones: 4.', 'Then 54.']);
  assert.deepEqual(FEEDBACK.sentences('A <b>one. Two</b> x.'), ['A <b>one. Two</b> x.']);
  assert.deepEqual(FEEDBACK.sentences('It costs $4.50 now.'), ['It costs $4.50 now.']);
  assert.deepEqual(FEEDBACK.keep([1, 2, 1], 2), [1, 1, 0]);
  assert.deepEqual(FEEDBACK.keepToDo(3, 2), [1, 2], 'no star: it is at the end');
  assert.deepEqual(FEEDBACK.keepToDo(4, 2, [3]), [1, 2], '“You wrote 7.” stands before the line');
  assert.deepEqual(FEEDBACK.keepToDo(3, 2, [3, 1]), [0, 2]);
  assert.deepEqual(FEEDBACK.keepToDo(3, 1, [2, 1]), [1, 2], 'two stars: both stay, even next to a note');
  assert.deepEqual(FEEDBACK.keepToDo(1, 2, [3]), [0], 'a hint that could not be cut');
});
test('where to start: a rest after 6 and after 12, once each, never in the middle of a text', () => {
  const taken = []; let seen = 0;
  for (let done = 0; done <= 17; done++) { const n = CHILD_HELP.restDue(done, seen, false); if (n) { taken.push(done); seen = n; } }
  assert.deepEqual(taken, [6, 12]);
  assert.equal(CHILD_HELP.restDue(6, 0, true), 0); assert.equal(CHILD_HELP.restDue(7, 0, false), 1);
});
test('a sum is read out in words, never with its answer', () => {
  assert.equal(CHILD_HELP.saySum('4 + 6 = ?'), 'What is 4 plus 6?');
  assert.equal(CHILD_HELP.saySum('half of 8 = ?'), 'What is half of 8?');
  assert.equal(CHILD_HELP.saySum('20 = 13 + ?'), '20 equals 13 plus what number?');
  for (const s of C.SKILL_IDS) { const q = SKILLS.find(x => x.id === s).make(() => .4), said = CHILD_HELP.saySum(q.text); assert.doesNotMatch(said, /[+−×÷=]/, said); }
});
