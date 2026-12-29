// One new question straight after a mistake, the check-up line, and the child's map.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../core.js');
const T = require('../topics.js');
const M = require('../map-rules.js');
const { SKILLS, THINK } = require('../questions.js');
const { SENTENCES } = require('../words.js');
const { seeded } = require('../tools/pretend-child.js');

const DAY = '2027-03-02';
const PLACE = 'mt_THl9GLxwoL', END = 'mt_QEr24lqzvH';

const skill = (id, seed) => ({ kind: 'math', id, ...SKILLS.find(s => s.id === id).make(C.repeatable(seed)) });
const thinking = seed => ({ kind: 'think', id: 'moreThan', ...THINK.find(t => t.id === 'moreThan').make(C.repeatable(seed)) });
const made = seed => {
  for (let i = 0; i < 20; i++) {
    const q = T.makeQuestion(PLACE, 1, C.repeatable(seed + i * 17));
    if (q && q.level === 1) return { kind: 'made', id: PLACE, ...q };
  }
  throw new Error('no place question at this level');
};
const language = seed => {
  for (let i = 0; i < 30; i++) {
    const q = T.makeLanguage(END, 1, C.repeatable(seed + i), new Set(), []);
    if (q && q.level === 1) return { kind: 'language', id: END, ...q };
  }
  throw new Error('no language question at this level');
};
const same = (a, b) => a.text === b.text && a.answer === b.answer && (a.picture || '') === (b.picture || '') && (a.sentence || '') === (b.sentence || '')
  && JSON.stringify(a.choices || []) === JSON.stringify(b.choices || []) && JSON.stringify(a.keys || []) === JSON.stringify(b.keys || []);

function sit(door, items, { kind = 'practice', seconds = 0 } = {}) {
  const s = C.newState();
  s.placement.done = true;
  s.placement.date = DAY;
  s.log.push({ date: DAY, seconds, done: false, kind, ...(door !== 'today' && { door }) });
  s.session = { date: DAY, door, kind, pos: 0, items, at: 0 };
  return s;
}
const answer = (s, ok) => { C.record(s, ok, DAY); C.next(s, DAY, seeded(1)); };

test('a wrong answer is followed by one new question of the same kind and level', () => {
  const cases = [
    ['today', skill('within10', 3)], ['today', thinking(4)], ['today', made(5)], ['today', language(6)],
    ['maths', made(7)], ['maths', thinking(8)], ['language', language(9)],
  ];
  for (const [door, item] of cases) {
    const items = [item, { kind: 'word', id: 'cake', last: true }];
    const s = sit(door, items);
    answer(s, false);
    const extra = items[1];
    assert.equal(extra.again, true, `${door} ${item.kind}`);
    assert.deepEqual([extra.kind, extra.id], [item.kind, item.id]);
    assert.ok(!same(extra, item), `${door} ${item.kind} repeated the question`);
    if (Number.isInteger(item.level)) assert.equal(extra.level, item.level);
    assert.equal(items.filter(i => i.again).length, 1);
    assert.equal(items[2].kind, 'word', 'the question already chosen moved');
    assert.equal(s.session.pos, 1);
  }
});

test('vocabulary and estimate also get one more, and it does not reuse the sentence', () => {
  const bare = s => (s || '').replace(/\*/g, '');
  const words = T.LANGUAGE_KINDS.filter(k => ['same', 'opposite', 'parts', 'compound', 'meanings', 'context', 'shades', 'abc'].includes(k.id));
  const sums = T.MAKERS.filter(k => ['nearest', 'about'].includes(k.id));
  assert.deepEqual([words.length, sums.length], [8, 2]);
  const one = (make, kind) => {
    for (let i = 0; i < 40; i++) {
      const q = make(C.repeatable(i + 3), 1);
      if (q && (q.topic || q.sentence || q.text)) return { kind, id: q.topic, ...q, level: 1 };
    }
    throw new Error('no question');
  };
  for (const kind of words) {
    const item = one(kind.make, 'language');
    const items = [item], s = sit('language', items);
    answer(s, false);
    const extra = items[1];
    assert.equal(extra && extra.again, true, kind.id);
    assert.deepEqual([extra.kind, extra.id, extra.level], ['language', item.id, 1]);
    assert.notEqual(bare(extra.sentence), bare(item.sentence), kind.id);
    assert.ok((item.keys || []).every(k => !(extra.keys || []).includes(k)), kind.id);
    assert.ok(extra.keys.every(k => s.said.includes(k)), kind.id);
  }
  for (const kind of sums) {
    const item = one(kind.make, 'made');
    const items = [item];
    answer(sit('maths', items), false);
    const extra = items[1];
    assert.equal(extra && extra.again, true, kind.id);
    assert.deepEqual([extra.kind, extra.id, extra.level], ['made', item.id, 1]);
    assert.notEqual(extra.text, item.text, kind.id);
  }
});

test('a wrong extra does not bring another, and a sitting stops at 3', () => {
  const chain = [skill('add20', 2)];
  const s = sit('today', chain);
  answer(s, false);
  answer(s, false);
  assert.equal(chain.filter(i => i.again).length, 1);
  assert.equal(s.session, null);

  const items = [skill('within10', 1), thinking(2), made(3), language(4)];
  const many = sit('today', items);
  let mistakes = 0;
  while (many.session) {
    const item = many.session.items[many.session.pos];
    if (!item.again) mistakes++;
    answer(many, Boolean(item.again));
  }
  assert.equal(mistakes, 4);
  assert.equal(items.filter(i => i.again).length, 3);
});

test('a right answer, the check-up, an example, and the other work do not add one', () => {
  const right = [skill('within10', 12)];
  answer(sit('today', right), true);
  assert.equal(right.length, 1);

  const check = [skill('within10', 13)];
  const checking = sit('today', check, { kind: 'check' });
  checking.placement.done = false;
  answer(checking, false);
  assert.ok(check.every(i => !i.again));

  const shown = skill('within10', 14);
  const example = [{ ...shown, example: true, ok: true, given: shown.answer }, skill('add20', 15)];
  const practising = sit('today', example);
  answer(practising, false);
  assert.ok(example.every(i => !i.again));
  assert.equal(practising.session.pos, 1);

  const read = C.readQuestion({ id: 'snail', n: 0, seed: 1 });
  const others = [
    { kind: 'word', id: 'cake', last: true },
    { kind: 'dict', id: SENTENCES[0].id, marks: [null, null, null] },
    { kind: 'read', id: 'snail', n: 0, seed: 1, topic: read.topic, about: read.kind },
    { kind: 'challenge', id: 'spare' },
  ];
  for (const item of others) {
    const items = [structuredClone(item)];
    const s = sit('today', items);
    if (item.kind === 'read') s.reading.now = { id: 'snail', seed: 1, got: [] };
    answer(s, false);
    assert.ok(items.every(i => !i.again), item.kind);
  }
  for (const door of ['challenge', 'reading', 'listen']) {
    const items = [skill('within10', 16)];
    answer(sit(door, items), false);
    assert.ok(items.every(i => !i.again), door);
  }
});

test('the first answer sets the stage, and a right second answer changes nothing', () => {
  const s = sit('today', [skill('within10', 21)]);
  s.placement.tune = 5;
  s.placement.lines.add = { got: [true, true], level: 2, run: 1, example: false };
  answer(s, false);
  assert.deepEqual(s.math.within10, { stage: 0, due: DAY });
  assert.deepEqual([s.placement.lines.add.level, s.placement.lines.add.run], [2, -1]);
  const frozen = structuredClone({ math: s.math, topics: s.topics, think: s.think, line: s.placement.lines.add, progress: C.progressOf(s), wrong: s.log[0].wrong ?? null });
  answer(s, true);
  assert.deepEqual(s.math, frozen.math);
  assert.deepEqual(s.topics, frozen.topics);
  assert.deepEqual(s.think, frozen.think);
  assert.deepEqual(s.placement.lines.add, frozen.line);
  assert.deepEqual(C.progressOf(s), frozen.progress);
  assert.deepEqual(s.log[0].wrong ?? null, frozen.wrong);
  assert.equal(s.log[0].think, undefined);
  assert.deepEqual(s.log[0].fresh, [{ kind: 'math', id: 'within10', ok: true }]);
  assert.equal(C.freshNote(s, 'math', 'within10'), '讲完当场会了');

  // A right extra is not the other half of the pair, so the real second answer stays at the start.
  const pair = [skill('add20', 24), skill('add20', 25)];
  pair[1].last = true;
  const paired = sit('today', pair);
  answer(paired, false);
  answer(paired, true);
  answer(paired, true);
  assert.equal(pair.filter(i => i.again).length, 1);
  assert.deepEqual(paired.math.add20, { stage: 0, due: DAY });

  const [a, b] = [skill('within10', 22), skill('within10', 23)];
  s.log.push({ date: DAY, seconds: 0, done: false, kind: 'practice' });
  s.session = { date: DAY, door: 'today', kind: 'practice', pos: 0, items: [a, { ...b, last: true }], at: 1 };
  answer(s, true);
  answer(s, true);
  assert.deepEqual(s.math.within10, { stage: 1, due: C.addDays(DAY, 3) });
  assert.equal(C.freshNote(s, 'math', 'within10'), '');
});

test('a thinking question and a picture question keep the first answer', () => {
  const thought = sit('today', [thinking(30)]);
  answer(thought, false);
  assert.deepEqual(thought.log[0].think, { id: 'moreThan', ok: false });
  assert.deepEqual(thought.think.help, []);
  const help = structuredClone(thought.think), progress = C.progressOf(thought);
  answer(thought, true);
  assert.deepEqual(thought.log[0].think, { id: 'moreThan', ok: false });
  assert.deepEqual(thought.think, help);
  assert.deepEqual(C.progressOf(thought), progress);
  assert.equal(C.freshNote(thought, 'think', 'moreThan'), '讲完当场会了');
  thought.log.push({ date: C.addDays(DAY, 1), seconds: 10, done: true, kind: 'practice', think: { id: 'moreThan', ok: true } });
  assert.equal(C.freshNote(thought, 'think', 'moreThan'), '');

  const picture = sit('today', [made(40)]);
  const level = picture.session.items[0].level;
  answer(picture, false);
  const topic = structuredClone(picture.topics[PLACE]);
  assert.deepEqual([topic.stage, topic.due, topic.level], [0, DAY, level]);
  answer(picture, false);
  assert.deepEqual(picture.topics[PLACE], topic);
  assert.equal(C.freshNote(picture, 'made', PLACE), '讲完还不会');

  const english = sit('language', [language(41)]);
  answer(english, false);
  const before = structuredClone(english.topics[END]);
  answer(english, true);
  assert.deepEqual(english.topics[END], before);
  assert.equal(C.freshNote(english, 'language', END), '讲完当场会了');
});

test('the extra is still shown when time is up, and the question after it is not', () => {
  const items = [skill('sub20', 5), { kind: 'word', id: 'cake', last: true }];
  const s = sit('today', items, { seconds: C.LIMIT_SECONDS });
  answer(s, false);
  assert.equal(s.session.items[s.session.pos].again, true);
  answer(s, true);
  assert.equal(s.session, null);
  assert.equal(s.log[0].done, true);
  assert.equal(items.length, 2);
});

test('old records and a half-done session from before this question still open', () => {
  const plain = C.newState();
  plain.placement.done = true;
  plain.placement.date = DAY;
  plain.log.push({ date: DAY, seconds: 12, done: true, kind: 'practice' });
  assert.deepEqual(C.importBackup(C.exportBackup(plain)), plain);

  plain.log[0].fresh = [{ kind: 'math', id: 'within10', ok: true }, { kind: 'think', id: 'moreThan', ok: false }];
  assert.deepEqual(C.importBackup(C.exportBackup(plain)), plain);
  for (const fresh of [
    [{ kind: 'math', id: 'within10', ok: true }, { kind: 'math', id: 'add20', ok: false }, { kind: 'think', id: 'moreThan', ok: true }, { kind: 'made', id: PLACE, ok: false }],
    [{ kind: 'word', id: 'cake', ok: true }],
    [{ kind: 'math', id: 'bad id', ok: true }],
    [{ kind: 'math', id: 'within10', ok: 1 }],
    'no',
  ]) {
    const bad = JSON.parse(C.exportBackup(plain));
    bad.log[0].fresh = fresh;
    assert.throws(() => C.importBackup(JSON.stringify(bad)), /bad backup/);
  }

  const raw = JSON.parse(C.exportBackup(C.newState()));
  raw.placement.done = true;
  raw.placement.date = DAY;
  raw.log = [{ date: DAY, seconds: 20, done: false, kind: 'practice' }];
  raw.session = { date: DAY, door: 'today', kind: 'practice', pos: 0, at: 0, items: [{ kind: 'math', id: 'within10', text: '8 + 5 = ?', answer: 13, hint: 'Count on.', ok: false, given: 12 }] };
  const waiting = structuredClone(raw);
  const opened = C.importBackup(JSON.stringify(raw));
  assert.equal(opened.session, null);
  assert.equal(opened.log[0].fresh, undefined);
  opened.session = raw.session;
  assert.doesNotThrow(() => { C.record(opened, true, DAY); C.next(opened, DAY, seeded(1)); });
  assert.equal(opened.session.items[0].ok, false);
  assert.equal(opened.session.items.filter(i => i.again).length, 1);

  delete waiting.session.items[0].ok;
  delete waiting.session.items[0].given;
  const half = C.importBackup(JSON.stringify(waiting));
  half.session = waiting.session;
  assert.doesNotThrow(() => { C.record(half, false, DAY); C.next(half, DAY, seeded(3)); });
  assert.equal(half.math.within10.stage, 0);
  assert.equal(half.session.items[1].again, true);
});

test('the child map hides topics with no questions, and the check-up says what it is', () => {
  const names = ['mastered', 'learning', 'assumed', 'next', 'locked', 'none'];
  assert.deepEqual(M.legendStates(true, names), names.filter(s => !['none', 'locked'].includes(s)));
  assert.deepEqual(M.legendStates(false, names), names);

  Object.assign(globalThis, {
    today: () => DAY, addDays: C.addDays, KNOWN: C.KNOWN, freshNote: C.freshNote, mathsYear: C.mathsYear, SKILL_IDS: C.SKILL_IDS, WORD_IDS: C.WORD_IDS, SENTENCE_IDS: C.SENTENCE_IDS,
    CHALLENGE_GAP: C.CHALLENGE_GAP, progressOf: C.progressOf, summary: C.summary, savedCopies: () => [], scene: () => '', art: () => '', hero: 'marble',
    broken: false, saveFailed: false, inkFailed: false, lessonsParent: () => '', examParent: () => '', examNote: () => '', LESSONS: [{ id: 'one', zh: '小课甲', helps: [] }, { id: 'two', zh: '小课乙', helps: [], subject: 'english' }], subjectOfLesson: l => l.subject ?? 'maths', writingParent: () => '', WRITE_BETTER: require('../writing-better.js'), WRITING_UNITS: require('../writing-data.js').WRITING_UNITS, exportBackup: C.exportBackup, voiceNews: () => '', voiceParent: () => '', listenCheck: () => '', nice: text => text,
    INDEX: C.INDEX, REPORT: require('../report.js'), QUESTION_WORDS: require('../parent-asks.js'), BACKUP: { questions: () => ({}), reminder: () => '', lostSays: () => '', lastSays: () => '', parent: () => '' }, TEXTS: T.TEXTS,
    MAKERS: T.MAKERS, LANGUAGE_KINDS: T.LANGUAGE_KINDS, CHALLENGES: T.CHALLENGES, ON_MAP: T.ON_MAP, makersOf: T.makersOf,
  });
  for (const f of ['parent.js', 'parent-more.js']) vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), { filename: f });
  const say = () => startText();
  global.state = C.newState();
  assert.match(say(), /这一步是在找起点。先不说对不对。/);
  assert.match(say(), /还没有做/);
  state.placement.lines.place = { got: [false], level: 1, run: 0, example: false };
  assert.match(say(), /还没做完/);
  state.placement.done = true;
  state.placement.date = DAY;
  state.placement.lines = {};
  assert.match(say(), /以前的摸底/);
  state.placement.lines.place = { got: [true, false], level: 2, run: 0, example: true };
  assert.match(say(), /完成[^]*拼写只问 8 个词[^]*从第 2 档开始，先看一道做好的/);

  state.math.within10 = { stage: 0, due: DAY };
  state.topics[PLACE] = { stage: 0, due: DAY, level: 1, run: -1 };
  state.topics[END] = { stage: 0, due: DAY, level: 1, run: 0 };
  state.log.push(
    { date: DAY, seconds: 40, done: true, kind: 'practice', think: { id: 'moreThan', ok: false }, fresh: [{ kind: 'math', id: 'within10', ok: false }, { kind: 'think', id: 'moreThan', ok: true }] },
    { date: DAY, seconds: 40, done: true, kind: 'practice', fresh: [{ kind: 'made', id: PLACE, ok: false }, { kind: 'language', id: END, ok: true }] },
  );
  state.lessons.push({ id: 'two', date: DAY, right: 3, of: 4 });
  state.writing.push({ id: 'snail-a', unit: 'snail', date: DAY });
  Object.assign(state.spell.heard, { [LISTENING[2].id]: { date: DAY, right: 2, of: 3 } }); state.spell.taught['sh, ch, th'] = DAY;
  const page = parentView();
  for (const line of ['讲完还不会', '讲完当场会了', '这一步是在找起点。先不说对不对。']) assert.ok(page.includes(line), line);
  assert.match(page, /data-block="naplan" ><summary>/, 'closed until it is tapped'); assert.match(page, /先补前三块/); assert.match(page, /开始练还不满 4 周/); assert.match(page, /没有网也能用[^]*备份[^]*换到另一台 iPad/);
  // How the week went, a text that waits for a grown-up, and only the sounds that went wrong
  assert.match(page, /这周(练了 \d 天，|只练了 1 天)/); assert.match(page, /练满 4 天就算够/);
  assert.match(page, /data-do="marks" data-id="snail-a">有一篇作文等您看 2 分钟/); state.writing.at(-1).more = { three: { stops: 1, parts: 2, aloud: 1 } }; assert.ok(!parentView().includes('等您看 2 分钟')); delete state.writing.at(-1).more;
  assert.match(page, /现在没有要补的音/); const was = structuredClone(state.words); for (const w of ['ship', 'fish', 'cake', 'rain', 'boat', 'night']) if (WORDS[w]) state.words[w] = { stage: 0, due: DAY };
  assert.match(parentView(), /这周先补这 [23] 组/); state.words = was;
  // Only what was done has a line of its own. The rest is one number (round 5: the list of everything was too long to read)
  const row = name => page.match(new RegExp(`<li class="([^"]*)"><span>(?:<span lang="en">)?${name.replace(/[?.()]/g, '.')}(?:</span>)?</span><span>([^<]*)</span>`))?.slice(1);
  assert.deepEqual([row('小课甲'), row('小课乙')], [undefined, ['done', `${dayOf(DAY)}，3 / 4 题`]]);
  assert.equal(row('A Snail for Our Class')[0], 'done'); assert.equal(row('The Missing Boot'), undefined); assert.equal(row(LISTENING[2].title)[1], `${dayOf(DAY)}，2 / 3 题`);
  assert.doesNotMatch(page, /还没做</); for (const n of [LISTENING.length - 1, WRITING_UNITS.filter(u => u.kind === 'story').length - 1]) assert.ok(page.includes(`还没做过的有 ${n} 样。`), n);
  // Listening and sounds that are weak: on the first screen, with what to ask and how to help
  Object.assign(state.spell.heard, Object.fromEntries(LISTENING.slice(4, 7).map(t => [t.id, { date: DAY, right: 0, of: 3 }])));
  state.spell.heard[LISTENING[2].id].date = C.addDays(DAY, -9);
  state.spell.decode = { 'sh, ch, th': { date: DAY, right: 0, of: 2, low: 2 } };
  // A word on the screen and the letters next to it are of the same sound
  for (const [group, list] of WORD_GROUPS) for (const [word] of list) if (T.GROUP_TOPIC[group]) {
    const said = askLine({ id: T.GROUP_TOPIC[group] }, { ask: '听写：____', right: word }).match(/<b lang="en">(.*)<\/b>/)[1], letters = said.split(', ');
    if (letters.every(x => /^([a-z]_e|[a-z]{1,4})$/.test(x))) assert.ok(letters.some(x => new RegExp(x.replace('_', '[a-z]')).test(word)), `${word}: ${said}`); else assert.match(group, /adding|tricky|letters|soft/);
  }
  const weak = parentView(), first = weak.slice(weak.indexOf('class="first"'), weak.indexOf('data-block="also"'));
  assert.match(first, /听故事，听完答得出[^]*最近 3 篇一共 9 题，对了 0 题。[^]*0 \/ 3[^]*问孩子：「刚才讲的是谁[^]*data-do="readOut" data-part="hear"/);
  assert.match(weak.slice(weak.indexOf('data-block="also"')), /看着字母读出音[^]*有 1 组音连着两次没念对[^]*sh, ch, th: ship[^]*问孩子：「这几个字母合起来[^]*data-part="decode"/);
  assert.match(page, /Year 1<\/b>：共 8 组，教过 1 组/); assert.match(page, /34 类/); assert.match(page, /最近 4 篇里有 3 篇读得好才会开/);
});
