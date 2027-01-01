// "Where to start", the reading and language days, and 60 days of practice for very different children.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');
const T = require('../topics.js');
const { START_TEXT, START_LINES, START_ORDER, SUM_RUNGS } = require('../start.js');
const LANGUAGE = require('../language.js'), LANGUAGE_2 = require('../language-2.js'), LANGUAGE_3 = require('../language-3.js'), LANGUAGE_4 = require('../language-4.js'), LANGUAGE_5 = require('../language-5.js'), CHALLENGE = require('../challenge-2.js');
const READING = require('../reading.js');
const { WORDS, WORD_GROUPS, SENTENCES } = require('../words.js');
const { SKILLS } = require('../questions.js');
const { live, seeded } = require('../tools/pretend-child.js');

const START = '2027-02-01', MAP = require('../data/map.js'), topicIds = new Set(MAP.topics.map(t => t.id));
const copy = structuredClone;

test('the light list in topics.js is the same as the real questions and texts', () => {
  const plain = kinds => kinds.map(k => [k.id, k.name, k.topics.map(id => topicIds.has(id) ? id : 'not on the map').sort()]);
  assert.deepEqual(plain(T.LANGUAGE_KINDS), plain([...LANGUAGE.KINDS, ...LANGUAGE_2.KINDS, ...LANGUAGE_3.KINDS, ...LANGUAGE_4.KINDS, ...LANGUAGE_5.KINDS]));
  const byId = list => list.map(({ id, name, hard }) => [id, name, hard]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  assert.deepEqual(byId(T.CHALLENGES), byId(CHALLENGE.KINDS));
  assert.deepEqual(T.TEXTS, Object.fromEntries(READING.TEXTS.map(t => [t.id, [t.level, READING.ask(t, seeded(1)).then.length + 1, t.title]])));
  assert.deepEqual([...T.READING_TOPICS].sort(), [...READING.KINDS[0].topics].sort());
  for (const id of [...T.LANGUAGE_TOPICS, ...T.READING_TOPICS]) assert.equal(T.COVERED.has(id), topicIds.has(id), id);
});

// ---------- Where to start ----------
// Only "where to start" itself: a short one goes straight on with a few easy questions, and those are left out here
const both = (isRight, seed = 1) => {
  const s = C.newState(), rng = seeded(seed);
  const [one, two] = [START, C.addDays(START, 1)].map(day => {
    const items = [];
    C.startSession(s, day, rng);
    while (s.session?.kind === 'check') { const i = s.session.items[s.session.pos]; items.push(i); if (!i.teach) C.record(s, isRight(i), day); const lines = copy(s.placement.lines); C.next(s, day, rng); if (s.session?.kind === 'practice') { s.session = null; s.log.pop(); s.placement.lines = lines; } }
    return { items };
  });
  return { s, one, two };
};

test('start text: about 100 words, every answer in it, all choices different, names from the list', () => {
  const lines = START_TEXT.body.flatMap(p => p.slice(1)), words = lines.join(' ').split(/\s+/).length;
  assert.ok(words >= 60 && words <= 115, `${words} words`);
  START_TEXT.ask.forEach((q, n) => {
    for (const proof of q.proof ?? []) assert.ok(lines.some(l => l.includes(proof)), proof);
    const made = READING.one('start', n, seeded(n));
    if (made.choices) { assert.equal(new Set(made.choices.map(c => c.text)).size, made.choices.length); assert.ok(made.choices.every((c, i) => i === made.answer || c.why)); }
  });
});

test('start: ten lines on two days, level 2 first, then 3 after right and 1 after wrong. On the second day one question where the line like it ended', () => {
  for (const right of [true, false]) {
    const { s, one, two } = both(() => right), lines = x => x.items.filter(i => i.line);
    assert.deepEqual([lines(one).length, lines(two).length], [right ? 7 : 10, 5]); // before: 10 and 10. After two lines that were all right the next ones start at level 3
    assert.deepEqual([...lines(one), ...lines(two)].map(i => [i.line, i.level]), START_ORDER.flatMap((id, n) => n < (right ? 2 : 5) ? [[id, 2], [id, right ? 3 : 1]] : [[id, right ? 3 : 1]]));
    assert.ok(s.placement.done && s.placement.tune === 5);
    // Four words at the end of each day, two for each group, each from the middle of what is still open. Only teaching comes after them.
    for (const { items } of [one, two]) assert.ok(items.slice(items.findIndex(i => i.kind === 'word')).every(i => i.kind === 'word' || i.teach));
    assert.deepEqual([one, two].map(x => x.items.filter(i => i.kind === 'word').map(i => i.group)), right ? [[10, 10, 15, 15], [18, 18, 19, 19]] : [[10, 5, 2, 1], [0]]);
    assert.equal(new Set([one, two].flatMap(x => x.items.filter(i => i.kind === 'word').map(i => i.id))).size, right ? 8 : 5);
    assert.equal(Object.keys(s.words).length, right ? 100 : 0);
    // The first of all is an easy sum of Year 1. Round five: it was two sums like 7 − 5, and a judge found that too easy and too long
    assert.deepEqual([one.items.slice(0, 2).map(i => !!i.warm), two.items.some(i => i.warm)], [[true, false], false]);
    assert.equal(one.items[0].id, 'add20');
    // Something was wrong: one question is shown with its answer, and then one like it
    const taught = x => x.items.filter(i => i.teach);
    for (const x of [one, two]) {
      assert.equal(taught(x).length, right ? 0 : 2);
      if (!right) { const [shown, asked] = taught(x); assert.ok(shown.example && !asked.example && shown.id === asked.id && x.items.slice(-2).every(i => i.teach)); }
    }
    assert.ok(!one.items.some(i => i.line && ['math', 'think'].includes(i.kind)), 'no sums on the first day');
  }
});

test('start: 3 wrong in a row bring one they can do, and it counts for nothing', () => {
  const { s, one, two } = both(() => false);
  for (const { items } of [one, two]) {
    let row = 0;
    for (const i of items.filter(i => !i.warm && !i.teach)) if (i.easy) { assert.equal(row, 3); row = 0; } else row++;
    assert.equal(items.filter(i => i.easy && !i.warm).length, items === one.items ? 2 : 1, 'never more than two sums');
  }
  assert.deepEqual(s.math, {});
  const { one: fine } = both(item => item.level !== 2);
  assert.ok(fine.items.every(i => !i.easy || i.warm));
});

test('start: stopping after any question goes on at the same place', () => {
  const isRight = i => i.line ? i.level < 3 : i.id.length < 5, whole = both(isRight), count = x => x.items.filter(i => i.line || i.kind === 'word').length;
  for (let stop = 1; stop < whole.one.items.length + 3; stop += 2) {
    let s = C.newState(), day = START, asked = 0;
    for (let n = 0; !s.placement.done; n++, day = C.addDays(day, 1)) {
      assert.ok(n < 15, 'never ends');
      asked += count(live(s, day, isRight, seeded(1), n ? Infinity : stop));
      s = C.importBackup(C.exportBackup(s));
    }
    assert.ok(asked >= 15);
    assert.deepEqual(Object.values(s.placement.lines).map(l => l.got), Object.values(whole.s.placement.lines).map(l => l.got), `stopped after ${stop}`);
  }
});

test('start: what was found decides the levels, and what is taken as known', () => {
  for (const id of START_ORDER) for (const [got, level] of [[[true, true], 3], [[true, false], 2], [[false, true], 2], [[false, false], 1]]) {
    const like = { graph: 'place', spell: 'ends', infer: 'find', add: 'place', steps: 'choose' }[id]; // the second day starts where this one ended
    const { s } = both(i => i.line === id || i.line === like ? got[+(i.level !== 2)] : false), line = s.placement.lines[id];
    assert.deepEqual([line.got, line.level, line.example], [got, level, !(got[0] && got[1])], id);
    START_LINES[id].rungs.forEach((topics, i) => topics.forEach(t => {
      if (i + 1 < level) assert.equal(s.topics[t]?.stage, C.KNOWN, `${id} ${t}`);
      else if (got[0] && got[1]) assert.equal(s.topics[t]?.stage, 2, `${id} ${t}`); // and looked at again in 3 days
    }));
    if (id === 'add') assert.deepEqual([!!s.math.add2d1d, !!s.math.add2d2dCarry, !!s.math.add3], [level > 1, level > 2, got[0] && got[1]]);
  }
  const text = (find, infer) => both(i => i.line === 'find' ? find : i.line === 'infer' ? infer : false).s.reading.level;
  assert.deepEqual([text(true, true), text(true, false), text(false, false)], [3, 2, 1]); // the middle one was 1: the easier 'infer' question is not asked any more after both 'find' ones were right
});

test('start: the first week starts at the level that was found', () => {
  for (const right of [true, false]) {
    const { s } = both(() => right), days = [2, 3, 4, 5].map(n => live(s, C.addDays(START, n), () => right, seeded(n)).items);
    const made = days.flat().filter(i => ['made', 'language'].includes(i.kind) && C.lineOf(i));
    assert.ok(made.length > 4);
    if (!right) for (const i of made) assert.equal(i.level, i.kind === 'made' ? T.makeQuestion(i.id, 1, seeded(1)).level : 1, i.id); // a few points have no level 1
    else assert.ok(made.filter(i => i.level === 3).length > made.length / 2);
  }
});

test('first 5 practices: 3 right in a row are a level up, 2 wrong in a row a level down', () => {
  const s = C.newState(), id = 'mt_enj1sMcfOT', level = () => s.placement.lines.verb.level;
  s.placement = { ...s.placement, done: true, tune: 5, lines: { verb: { got: [false, true], level: 2, run: 0, example: false } } };
  const go = ok => { s.session = { date: START, door: 'today', kind: 'practice', pos: 0, items: [{ kind: 'language', id, fill: true }], at: s.log.length }; s.log.push({ date: START, seconds: 0, done: false, kind: 'practice' }); C.record(s, ok, START); s.session = null; return level(); };
  assert.deepEqual([go(true), go(true), go(true)], [2, 2, 3]);
  assert.deepEqual([go(false), go(true), go(false), go(false), go(false), go(false), go(false)], [3, 3, 3, 2, 2, 1, 1]);
  s.placement.tune = 0;
  assert.deepEqual([go(true), go(true), go(true)], [1, 1, 1], 'after that every point has its own level');
  const { s: child } = both(() => true);
  for (let n = 2; n < 9; n++) { assert.equal(child.placement.tune, Math.max(7 - n, 0)); live(child, C.addDays(START, n), () => true, seeded(n)); }
});

// ---------- 60 days ----------
const before = Object.fromEntries(MAP.topics.map(t => [t.id, T.LINKS.filter(l => l.to === t.id && l.strength === 'hard').map(l => l.from)]));
const needed = id => before[id].flatMap(i => T.COVERED.has(i) ? [i] : needed(i));
const behind = (id, seen = new Set()) => { for (const i of before[id]) if (!seen.has(i)) { seen.add(i); behind(i, seen); } return seen; };
const MATHS = ['math', 'made', 'think'];
const CHILDREN = {
  'all right': () => true,
  'half right': (i, rng) => rng() < 0.5,
  'all wrong': () => false,
  'strong maths, weak English': (i, rng) => rng() < (MATHS.includes(i.kind) ? 0.95 : 0.25),
  'strong English, weak maths': (i, rng) => rng() < (MATHS.includes(i.kind) ? 0.25 : 0.95),
};

// Checks one practice against the records from just before it
function checkDay(old, s, today) {
  const pace = C.newTopics(old), weak = C.struggles(old), harder = id => C.INDEX.byId[id]?.level === 4;
  const { items } = s.session, { day } = s.log.at(-1), real = items.filter(i => !i.example && !i.extra), of = k => real.filter(i => i.kind === k), ids = k => [...new Set(of(k).map(i => i.id))];
  // Writing, a story, reading aloud or reading words may come at the end, on its own
  const calm = items.filter(i => i.calm), [end] = calm, { room, space } = s.session, more = Math.max(0, pace - 2) + Math.max(0, Math.ceil((space - room) / 75)) + Number(weak), spent = C.estimate(items.filter(i => !i.calm)), first = old.log.some(e => e.kind === 'check' && e.date === today);
  assert.ok(calm.length <= 1 && (!end || items.at(-1) === end));
  // Space is the time of the questions for a child who needs all the seconds of SECONDS, room the time on the clock
  assert.ok(spent <= space && room + C.estimate(calm) <= C.TODAY_SECONDS && C.TODAY_SECONDS < C.MOST_SECONDS, `${spent} seconds on a ${day} day, ${space}`);
  if (first) assert.ok(day === 'language' && spent <= 8 * 60 && !end && !of('challenge').length, 'the first one is short and has no text');
  // Challenge questions of a level that is open and not too soon after the last one: one a day, and none while the basics are still wrong. The thinking question takes turns with it, or comes when none is ready. Both make room when the day is full.
  const { level, kinds } = old.challenge, open = T.CHALLENGES.filter(k => k.hard <= level).map(k => k.id), rest = id => kinds[id] ? C.addDays(kinds[id].date, C.CHALLENGE_GAP[kinds[id].how]) : '';
  const anyReady = open.some(id => rest(id) <= today);
  const hard = first ? 0 : C.puzzlesToday(old, today), thinks = day === 'language' && C.thinkTurn(old, today); // on language days they take turns, but not for a child who has a hard time
  // At the very end one of two picture questions with the same words may go (maths-sitting.js): 75 seconds are free then
  const packed = spent > space - 65 - 120 - 75, want = Math.min(thinks ? 0 : hard, open.filter(id => rest(id) <= today).length), got = of('challenge').length;
  assert.ok(got === want || !got && packed, `${got} challenge questions, not ${want}`);
  for (const { id } of of('challenge')) assert.ok(open.includes(id) && rest(id) <= today, `${id} came too soon`);
  assert.ok(of('think').length <= 1 && (of('think').length || first || got || packed || C.THINK_IDS.some(id => C.stuckPoints(old, today).has(T.THINK_TOPIC[id]))), 'no thinking question'); // round five: a kind that was wrong on two days rests
  // A picture, a text or English first. Sums are few, words and the sentence come at the end.
  assert.ok(['made', 'read', 'short', 'language'].includes(items[0].kind) && ['made', 'read', 'short', 'language'].includes(real[0].kind), items[0].kind);
  assert.ok(items.filter(i => i.extra).every(i => i.reason || ['math', 'quick'].includes(i.kind)) && items.filter(i => i.extra && i.kind === 'math').length < 5 + more); // extra sums make half of the maths typed (maths-sitting.js), so more picture questions bring more of them. They change no record
  assert.ok(of('math').length <= (weak || day === 'reading' ? 4 : 2) && of('word').length <= 3 && of('dict').length <= 1);
  const listen = items.findIndex(i => ['word', 'dict'].includes(i.kind));
  assert.ok(listen < 0 || items.slice(listen).every(i => i.calm || ['word', 'dict'].includes(i.kind)));
  // Shown before it is asked
  for (const i of real) if (['made', 'language'].includes(i.kind) && !old.topics[i.id]) { const first = items.find(x => x.id === i.id); assert.ok(first.example && items[items.indexOf(first) + 1].id === i.id, `${i.id} was not shown first`); }
  if (day === 'reading') {
    assert.deepEqual([of('dict').filter(i => !i.calm).length, ids('read').length], [0, 1]); assert.ok(of('language').length >= 1 && of('language').length <= 5, `${of('language').length} English questions`); // a sentence to write only at the very end, in the place of a story
    const [id] = ids('read'), long = T.TEXTS[id][0] >= 4;
    const maths = of('made').length + of('math').length + items.filter(i => i.extra).length; // a sum stands in for a question that would look the same (maths-sitting.js)
    assert.ok(maths >= 1 && of('made').length <= 3 + more, `${of('made').length} pictures`);
    assert.ok(end?.kind !== 'writing' || end.id === 'burst', 'a whole text to read and one to write on the same day'); // round six: the five minutes in one go are small enough to come next to a text
    assert.ok(!long || old.reading.level === 4 || old.reading.now, `${id} is too hard yet`);
    if (!old.reading.now) assert.deepEqual([of('read').map(i => i.at), of('read').map(i => i.n)], [Array.from({ length: C.textSize(id) }, (_, n) => n), s.reading.now?.asks ?? of('read').map(i => i.n)], 'all questions of this sitting');
    if (Object.keys(T.TEXTS).some(x => !old.reading.texts[x] && (T.TEXTS[x][0] < 4 || old.reading.level === 4))) assert.ok(!old.reading.texts[id], `${id} came twice`);
    else assert.ok(Object.entries(old.reading.texts).every(([x, t]) => T.TEXTS[x][0] === 4 && old.reading.level < 4 || t.date >= old.reading.texts[id].date), 'the one from longest ago');
  } else {
    // More pictures only when more points may begin. Less of the rest when something long comes at the end: no words and no dictation next to writing
    const pictures = of('made').length + items.filter(i => i.reason).length, english = of('language').length, full = spent > space - 65 - 160 || C.stuckPoints(old, today).size > 9; // round five: much of it rests for a child who gets everything wrong
    assert.ok(english <= 5 && english >= (full ? 1 : 2) && of('made').length <= 3 + more && pictures >= (full ? 1 : 2), `${pictures} ${english}`);
    if (end?.kind === 'writing') assert.ok(!of('dict').length); else assert.ok(first || full || of('dict').length, 'no dictation');
    // No sentence twice in a day, not in the dictation either
    const dictated = [...of('dict').map(i => SENTENCES.find(x => x.id === i.id).text), ...of('word').map(w => WORDS[w.id])];
    const keys = items.filter(i => i.kind === 'language').flatMap(i => [...new Set(i.keys)]);
    assert.equal(new Set([...keys, ...dictated]).size, keys.length + dictated.length, 'a sentence came twice');
    assert.ok(!of('language').some(i => i.write && ids('word').includes(i.write)), 'a dictated word is on the screen');
  }
  assert.equal(new Set(of('made').map(i => i.text + i.picture + JSON.stringify(i.choices))).size, of('made').length, 'the same picture question twice');
  // Nothing new before what it needs. The texts go by their own level, and the easiest thinking question is always open.
  const progress = C.progressOf(old), good = i => progress[i]?.stage >= 2;
  const sure = new Set(Object.keys(progress).filter(good).flatMap(id => [...behind(id)]));
  // Known too: what a harder point shows, with all before it, and Foundation and Year 1 once 4 harder points in maths are learnt
  for (const id in T.SHOWN_BY) if (T.SHOWN_BY[id].some(good)) for (const i of [id, ...behind(id)]) sure.add(i);
  const maths = MAP.topics.filter(t => t.subject === 'maths');
  if (maths.filter(t => t.level >= 2 && good(t.id)).length >= 4) for (const t of maths) if (t.level < 2) sure.add(t.id);
  for (const id of [...sure]) if (progress[id]) sure.delete(id);
  const topics = [...new Set(real.filter(i => !i.calm && !['read', 'short'].includes(i.kind) && i.kind !== 'challenge' && i.id !== C.THINK_IDS[0]).map(T.topicOf).filter(Boolean))];
  const add = old.placement.lines.add?.level, asked = add > 1 ? SUM_RUNGS[add - 1].map(id => T.SKILL_TOPIC[id]) : []; // "where to start" found that these come next
  for (const id of topics) if (topicIds.has(id) && !progress[id] && !sure.has(id) && !asked.includes(id)) for (const i of needed(id)) assert.ok(good(i) || sure.has(i), `${id} came before ${i}`);
  for (const id of topics) if (!topicIds.has(id) && !old.topics[id]) for (const i of T.OFF_MAP[id]) assert.ok(good(i) || sure.has(i) || old.topics[i]?.stage >= 2, `${id} came before ${i}`);
  for (const i of of('language')) if (!old.topics[i.id]) for (const x of T.ALSO_FIRST[i.id] ?? []) assert.ok(good(x) || sure.has(x), `${i.id} came before ${x}`);
  const p = old.placement, met = new Set([...p.groupsNotYet.map(g => T.GROUP_TOPIC[WORD_GROUPS[g][0]]), ...p.notYet.map(id => T.SKILL_TOPIC[id]),
    ...Object.entries(p.lines).flatMap(([id, l]) => [...START_LINES[id].rungs.slice(0, l.level).flat(), ...START_LINES[id].topics]), ...asked]);
  assert.ok(topics.filter(id => !progress[id] && !old.topics[id] && !sure.has(id) && !met.has(id)).length <= pace, `more than ${pace} new points in a practice`);
  // Year 4: one new point a day, a third of the questions at most, and only after everything before it was really done and right again later
  const opened = new Set([...topics, ...old.log.filter(e => e.date === today).flatMap(e => e.opened ?? [])].filter(id => harder(id) && !progress[id]));
  assert.ok(opened.size <= 1, `${opened.size} new Year 4 points`);
  assert.ok(real.filter(i => !i.calm && harder(T.topicOf(i))).length <= Math.max(1, real.length / 3), `too much Year 4: ${real.map(i => i.kind + (harder(T.topicOf(i)) ? '4' : ''))}`);
  for (const id of topics.filter(id => harder(id) && !progress[id])) for (const i of needed(id)) assert.ok(good(i) && !progress[i].guess || C.INDEX.byId[i].level < 2 && sure.has(i), `${id} came before ${i} was sure`);
  // Wrong last time: comes first, as many as there is room for. What was wrong on two days takes one place (two when there are many), so it does not hold up the rest.
  const twiceToday = topic => old.log.filter(e => e.date === today).reduce((n, e) => n + (e.wrong ?? []).includes(topic) + (e.fresh ?? []).filter(f => !f.ok && T.topicOf(f) === topic).length, 0) > 1; // behind a door: enough for today
  const stuck = C.stuckPoints(old, today), held = new Set(real.filter(i => !i.calm && stuck.has(T.topicOf(i)) && old.topics[i.id]?.stage === 0 && ['made', 'language'].includes(i.kind)).map(i => i.id));
  const areas = C.metAreas(old), waits = new Set(Object.keys(T.AREAS).filter(a => !areas.has(a)).flatMap(a => T.AREAS[a]).flatMap(id => T.OFF_MAP[id] ?? [...needed(id)]));
  for (const list of [T.MADE, T.LANGUAGE_TOPICS]) assert.ok(list.filter(id => held.has(id)).length <= 2, 'too much that is stuck');
  for (const [k, records, list] of [['math', old.math, C.SKILL_IDS], ['word', old.words, C.WORD_IDS], ['made', old.topics, T.MADE], ['language', old.topics, T.LANGUAGE_TOPICS]]) {
    const wrong = list.filter(id => records[id]?.stage === 0 && records[id].due <= today && !stuck.has(T.topicOf({ kind: k, id })) && !twiceToday(T.topicOf({ kind: k, id })) && !harder(T.topicOf({ kind: k, id })) && !C.backTo(old, T.topicOf({ kind: k, id }), records[id], today).length), // wrong twice: it waits for what it needs first
      back = wrong.filter(id => ids(k).includes(id));
    // One place may go to a big part of Year 2 that is due, to what such a part waits for, or to something new in the subject that had nothing new for four practices, and one or two to what is stuck or waits
    const others = ids(k).filter(id => !wrong.includes(id) && (records[id]?.stage === 0 || waits.has(id) || (!progress[T.topicOf({ kind: k, id })] || records[id]?.guess) && ['made', 'math', 'language'].includes(k)));
    // A child who has a hard time gets one thing at a time that was wrong or is new, and else what went well before
    if (weak && !first) { if (of(k).length && wrong.length) assert.ok(ids(k).some(id => !records[id]?.stage) || ids(k).every(id => records[id].stage), `${k}: nothing that was wrong came back`); }
    else if (of(k).length) assert.ok(back.length >= Math.min(wrong.length, ids(k).length - Math.min(others.length, 2)), `${k}: wrong ones did not come back`);
  }
}

function sixty(isRight, seed, { days = 60, state, doors = 0 } = {}) {
  const rng = seeded(seed), seen = { reading: 0, language: 0, levels: [], seconds: [], said: [] };
  let s = state ?? C.newState(), day = START;
  for (let d = 0; d < days; d++, day = C.addDays(day, seed % 3 === 2 && d % 9 === 8 ? 8 : 1)) { // some children have a week off now and then
    for (let n = 0; n < doors; n++) live(s, day, i => isRight(i, rng), rng, rng() < .2 ? 3 : Infinity, Object.keys(C.DOORS)[Math.floor(rng() * 5)]); // sometimes the time runs out
    const old = copy(s);
    C.startSession(s, day, seeded(seed * 1000 + d));
    const { kind } = s.session, entry = s.log.at(-1);
    if (kind === 'practice') { checkDay(old, s, day); seen[entry.day]++; seen.seconds.push(C.estimate(s.session.items)); seen.said.push(...s.session.items.flatMap(i => i.kind === 'language' ? i.keys : [])); }
    s.session = null; s = old; // looked at it, now live it with the same numbers
    const done = live(s, day, i => isRight(i, rng), seeded(seed * 1000 + d));
    assert.equal(done.kind, kind);
    assert.ok(s.log.at(-1).done);
    seen.levels.push(s.reading.level);
    const now = C.progressOf(s);
    for (const id in C.progressOf(old)) assert.ok(now[id], 'a record got lost');
    assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  }
  return { s, seen, today: C.addDays(day, -1) };
}
const mastered = s => Object.values(C.progressOf(s)).filter(r => r.stage >= 2).length;

for (const [name, isRight] of Object.entries(CHILDREN)) test(`60 days, ${name}: never stuck, never over 15 minutes, no sentence twice in a day, nothing before what it needs`, t => {
  for (let seed = 1; seed <= 6; seed++) {
    const { s, seen, today } = sixty(isRight, seed), sum = C.summary(s, today);
    assert.ok(seen.reading >= 14 && seen.language > seen.reading, `${seen.reading} days with a text`);
    const n = kind => s.log.filter(e => e.done && e.door === kind).length, weeks = (Date.parse(today) - Date.parse(START)) / 6048e5;
    assert.ok(n('write') >= 16, `${n('write')} times writing in ${weeks} weeks`);
    if (name === 'all right') assert.ok(mastered(s) >= 60 && Object.keys(s.reading.texts).length >= 16 && s.reading.level === 4, `${mastered(s)}`);
    if (name === 'all wrong') { assert.deepEqual([sum.mastered, s.reading.level], [[], 1]); assert.ok(sum.stuck.length); assert.ok(Object.values(s.topics).every(r => r.stage === 0 && r.level === 1)); }
    if (name.startsWith('strong')) {
      const maths = MAP.topics.filter(x => x.subject === 'maths').map(x => x.id), p = C.progressOf(s), n = [0, 0];
      for (const id in p) if (p[id].stage >= 2) n[+!maths.includes(id)]++;
      assert.ok(name.startsWith('strong maths') ? n[0] > n[1] : n[1] > n[0], `${n}`);
    }
    if (seed === 1) t.diagnostic(`${mastered(s)} mastered, ${Object.keys(s.reading.texts).length} texts, reading level ${seen.levels[2]} to ${s.reading.level}, ${Math.round(Math.min(...seen.seconds) / 60)} to ${Math.round(Math.max(...seen.seconds) / 60)} minutes`);
  }
});

test('60 days with two doors before every practice: the same rules hold for every child', () => {
  for (const isRight of Object.values(CHILDREN)) for (let seed = 1; seed <= 3; seed++) {
    const { s, seen } = sixty(isRight, seed, { doors: 2 });
    assert.ok(seen.reading >= 14, 'the doors do not change whose turn it is');
    assert.equal(s.log.filter(e => e.door && e.door !== 'write').length, 120);
  }
});

test('200 days, everything right: every point with questions gets its turn, and no text comes twice while there are new ones', () => {
  const { s, seen } = sixty(() => true, 1, { days: 200 });
  const { byId } = C.INDEX, left = [...T.MADE, ...T.LANGUAGE_TOPICS].filter(id => !s.topics[id]);
  assert.ok(left.length < 20 && left.every(id => byId[id]?.subject === 'maths' && byId[id].level < 2), `${left}`); // the easy ones are known by then
  assert.equal(Object.keys(s.reading.texts).length, Math.min(seen.reading, 115));
});
test('when all texts are read, the one from longest ago comes again', () => {
  const s = C.newState(), ids = Object.keys(T.TEXTS);
  s.placement.done = true; s.reading.level = 4; s.log.push({ ...DONE, door: 'write' }, { ...DONE, day: 'language' });
  ids.forEach((id, i) => { s.reading.texts[id] = { date: C.addDays('2026-01-01', (i * 7 + 5) % ids.length), right: 5, of: T.TEXTS[id][1], missed: [] }; });
  C.startSession(s, START, seeded(1));
  assert.equal(s.reading.now.id, ids.find(id => s.reading.texts[id].date === '2026-01-01'));
});

// ---------- Reading ----------
test('a child who has read the 61 texts from before gets the new ones of the level first, and never one of the monthly check', () => {
  const all = [...require('../reading-data-5.js'), ...require('../reading-data-6.js'), ...require('../reading-data-7.js'), ...require('../reading-data-8.js'), ...require('../reading-data-9.js'), ...require('../reading-data-10.js')], exam = READING.EXAM.map(t => t.id);
  assert.ok(!fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').includes('reading-data-exam'), 'the page does not even load them');
  for (const level of [1, 2, 3]) for (let seed = 1; seed <= 5; seed++) {
    const s = C.newState(), rng = seeded(seed), read = [];
    s.placement.done = true; s.reading.level = level;
    const fresh = all.filter(t => t.level === level).map(t => t.id);
    for (const id of Object.keys(T.TEXTS)) if (!all.some(t => t.id === id)) s.reading.texts[id] = { date: '2027-01-01', right: 4, of: T.TEXTS[id][1], missed: [] };
    assert.equal(Object.keys(s.reading.texts).length, 61);
    const old = C.importBackup(C.exportBackup(s));
    for (let d = 0; read.length < 6; d++) read.push(...new Set(live(old, C.addDays(START, d), i => i.kind !== 'read' || i.at > 1, rng).items.filter(i => i.kind === 'read').map(i => i.id)));
    assert.ok(read.every(id => fresh.includes(id)) && new Set(read).size === 6, `${level}: ${read}`);
    assert.ok(!read.some(id => exam.includes(id)));
  }
});

test('the hard texts of level 5: only for a child who reads level 4 well, every second new text, and never a step down', () => {
  const hard = Object.keys(T.TEXTS).filter(id => T.TEXTS[id][0] === 5), other = Object.keys(T.TEXTS).filter(id => T.TEXTS[id][0] < 5);
  const next = (level, recent, read) => { const s = C.newState(); Object.assign(s.reading, { level, recent }); for (const id of read) s.reading.texts[id] = { date: '2027-01-01', right: 7, of: 7, missed: [] }; C.startSession(s, START, seeded(read.length), 'reading'); return s; };
  assert.equal(hard.length, 12);
  for (const [level, recent] of [[1, [2, 2]], [3, [2, 2, 1]], [4, []], [4, [2, 2]], [4, [2, 2, 1, 1]], [4, [2, 1, 0, 2]]]) for (const n of [40, 41, other.length]) assert.ok(!hard.includes(next(level, recent, other.slice(0, n)).reading.now.id), `${level} ${recent} ${n}`);
  for (const recent of [[2, 2, 2], [2, 1, 2, 2], [2, 2, 2, 0]]) for (const n of [40, 41, 42, 43]) assert.equal(hard.includes(next(4, recent, other.slice(0, n)).reading.now.id), n % 2 === 1, `${recent} ${n}`);
  for (const n of [0, 1, 5]) assert.equal(next(4, [2, 2, 2], [...other, ...hard.filter((_, i) => i !== n)]).reading.now.id, hard[n], 'the last one that is left');
  // All wrong: the level stays 4, and a backup with such a text in the middle and at the end can be read again
  const s = next(4, [2, 2, 2], other.slice(0, 41)), { id } = s.reading.now;
  while (s.reading.now) { C.record(s, false, START); C.next(s, START); if (s.reading.now) assert.equal(C.importBackup(C.exportBackup(s)).reading.now.id, id); }
  assert.deepEqual([s.reading.level, s.reading.recent, s.reading.texts[id].right], [4, [2, 2, 2, 1], 0]);
  assert.deepEqual(C.importBackup(C.exportBackup(s)).reading, s.reading);
});

const DONE = { date: C.addDays(START, -1), seconds: 1, done: true, kind: 'practice' }; // yesterday: a language day and a step of a text, so today has a text to read
const reader = level => { const s = C.newState(); s.placement.done = true; s.reading.level = level; s.log.push({ ...DONE, door: 'write' }, { ...DONE, day: 'language' }); return s; };
// Reads one text on the next reading day, with this share right on the first try. Gives the level of the text and the level after it.
const readOne = (s, share) => {
  const next = () => C.addDays(START, s.log.length);
  while (C.nextDay(s, next()) !== 'reading') live(s, next(), () => true, seeded(s.log.length));
  let n = 0, id;
  live(s, next(), i => { if (i.kind !== 'read') return true; id = i.id; return n++ < Math.round(share * C.textSize(id)); }, seeded(s.log.length));
  assert.deepEqual(C.importBackup(C.exportBackup(s)), s);
  return [T.TEXTS[id][0], s.reading.level];
};
const levels = (from, shares) => { const s = reader(from); return shares.map(x => readOne(s, x)[1]); };
test('reading levels: up after 3 good texts from level 1 and 2 from level 2, down after 2 hard ones in a row', () => {
  assert.deepEqual(levels(1, [1, 1, 1, 1, 1]), [1, 1, 2, 2, 3]);
  assert.deepEqual(levels(1, [1, 1, .6, 1, 1, 1]), [1, 1, 1, 1, 1, 2]);
  assert.deepEqual(levels(2, [1, .6, 1, 1]), [2, 2, 2, 3]);
  assert.deepEqual(levels(2, [.34, 1, .34, .34, .34]), [2, 2, 2, 1, 1], 'one hard text is not enough');
  assert.deepEqual(levels(3, [.4, .4]), [3, 2]);
});
test('reading levels: a quarter or less right is a level down at once', () => {
  assert.deepEqual(levels(3, [.14]), [2]);
  assert.deepEqual(levels(2, [1, 0]), [2, 1]);
  assert.deepEqual(levels(1, [0, 0]), [1, 1]);
});
test('reading level 4: first 3 good ones of the last 4 texts of level 3, then 5 good ones of the last 6 long texts, and no text of level 4 comes before', () => {
  // It was 3 of the last 4 of any length: a child who is right 88 % of the time was there after 5 weeks. Now the texts of 230 words and more have to be steady, too.
  // 29 of the 47 texts of level 3 are 230 words or more, so six long ones take about nine texts
  // Round six: the reading texts of the day are drawn in a different order (more short ones first), so the long texts that open level 4 arrive at the 14th text
  assert.deepEqual(levels(3, [1, 1, .6, ...Array(13).fill(1)]), [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4]);
  assert.deepEqual(levels(3, [1, .6, .6, 1, 1, .6]), [3, 3, 3, 3, 3, 3]);
  const s = reader(3);
  const seen = Array.from({ length: 16 }, () => readOne(s, 1)[1]), at = seen.indexOf(4);
  assert.ok(at > 0 && seen.slice(0, at).every(x => x === 3) && seen.slice(at).every(x => x === 4), seen.join());
  assert.deepEqual([.6, .4, .6, .4, .4].map(x => readOne(s, x)), [[4, 4], [4, 4], [4, 4], [4, 4], [4, 3]]);
  for (const id in T.TEXTS) if (T.TEXTS[id][0] < 4) s.reading.texts[id] = { date: START, right: 4, of: 7, missed: [] };
  assert.ok(readOne(s, .6)[0] < 4, 'all read, but still not a text of level 4');
});
test('reading levels: records from before go on, with the good text they had', () => {
  const s = C.importBackup(C.exportBackup(Object.assign(reader(2), { reading: { level: 2, good: 1, texts: {}, now: null } })));
  assert.equal(readOne(s, 1)[1], 3);
  assert.ok(s.reading.good <= 1 && !s.reading.recent.length);
});

test('reading: closing the page in the middle goes on at the same question, on the next day too', () => {
  for (const missed of [false, true]) {
    let s = reader(1);
    C.startSession(s, START, seeded(3));
    const { id } = s.session.items[0], whole = s.session.items.filter(i => i.kind === 'read').map(i => C.readQuestion(i));
    C.record(s, true, START); C.next(s, START);
    if (missed) { s.session.items[1].missed = 0; C.record(s, false, START); } // the second try was still to come
    s = C.importBackup(C.exportBackup(s));
    C.startSession(s, C.addDays(START, 1), seeded(9));
    assert.equal(s.log.at(-1).day, 'reading', 'a day that was not finished comes again');
    const items = s.session.items.filter(i => i.kind === 'read');
    assert.deepEqual([items[0].id, items[0].at, items[0].ok, items[0].missed], [id, 1, missed ? false : undefined, missed ? 0 : undefined]);
    assert.deepEqual(items.map(i => C.readQuestion(i)), whole.slice(1), 'the same questions, the choices in the same place');
    while (s.session && !s.session.items[s.session.pos].calm) { const i = s.session.items[s.session.pos]; C.record(s, true, START); if (i.ok === false) C.readAgain(s, i); C.next(s, START); }
    assert.deepEqual([s.reading.texts[id].right, s.reading.texts[id].of, s.reading.now], [missed ? 4 : 5, 5, null]);
  }
});

test('reading: a text that was begun before there were more questions goes on with its old ones, and old scores stay', () => {
  for (const id of ['snail', 'relay']) {
    const s = reader(3), size = C.textSize(id), done = { date: '2027-01-05', right: 2, of: 5, missed: ['find'] };
    Object.assign(s.reading, { texts: { wombat: done }, now: { id, seed: 77, got: [true, false] } }); // as it was saved then: no list of questions
    const back = C.importBackup(C.exportBackup(s));
    assert.deepEqual(back, s);
    C.startSession(back, START, seeded(1));
    if (back.log.at(-1).day !== 'reading') continue;
    const items = back.session.items.filter(i => i.kind === 'read');
    assert.deepEqual(items.map(i => [i.id, i.n, i.seed]), Array.from({ length: size - 2 }, (_, i) => [id, i + 2, 77]));
    while (back.session && !back.session.items[back.session.pos].calm) { C.record(back, true, START); C.next(back, START); }
    assert.deepEqual([back.reading.texts[id].right, back.reading.texts[id].of, back.reading.texts.wombat], [size - 1, size, done]);
  }
});
test('reading: the list of questions of a sitting is in the backup, and a bad one is refused', () => {
  const s = reader(1);
  C.startSession(s, START, seeded(3));
  const { now } = s.reading;
  assert.equal(now.asks.length, 5);
  assert.deepEqual(C.importBackup(C.exportBackup(s)).reading.now, now);
  for (const asks of [[], [1, 0], [2, 2], [99], ['1'], [-1, 2], 5, null]) { const b = copy(s); b.reading.now.asks = asks; assert.throws(() => C.importBackup(C.exportBackup(b)), `${asks}`); }
  const long = copy(s); long.reading.now.got = [true, true, true, true, true];
  assert.throws(() => C.importBackup(C.exportBackup(long)));
});

test('reading: what was taught and how the last texts went are the same after a save, a backup and a restore', () => {
  const s = reader(3), again = x => C.importBackup(C.exportBackup(x));
  assert.deepEqual(again(s), s); // an older backup has neither
  Object.assign(s.reading, { taught: { infer: { date: START, times: 2 }, main: { date: '2027-01-20', times: 1 } }, recent: [2, 0, 1, 2] });
  assert.deepEqual(again(s), s);
  assert.deepEqual(again(again(s)), s);
  // What is broken there is left out, and nothing else is lost
  const broken = copy(s);
  Object.assign(broken.reading.taught, { 'no kind': { date: START, times: 1 }, waytoolongkind: { date: START, times: 1 }, feel: { date: 'soon', times: 1 }, craft: { date: START, times: '1' }, word: null, order: { date: START, times: 1, more: '<b>' } });
  broken.reading.recent = [2, 7];
  const { recent, ...rest } = s.reading;
  assert.deepEqual(again(broken), { ...s, reading: { ...rest, taught: { ...s.reading.taught, order: { date: START, times: 1 } } } });
  for (const bad of ['x', 5, null, [1]]) { const b = copy(s); Object.assign(b.reading, { taught: bad, recent: { a: 1 } }); const { taught, recent, ...old } = s.reading; assert.deepEqual(again(b), { ...s, reading: old }); }
  const many = copy(s); many.reading.taught = Object.fromEntries(Array.from({ length: 500 }, (_, i) => ['k' + String.fromCharCode(97 + i % 26, 97 + (i / 26 | 0)), { date: START, times: 1 }])); many.reading.recent = Array(500).fill(2);
  assert.equal(Object.keys(again(many).reading.taught).length, 20); assert.ok(!('recent' in again(many).reading));
});

test('reading: when the time of the day is over the text is finished, then it stops', () => {
  const s = reader(1);
  C.startSession(s, START, seeded(3));
  s.log.at(-1).seconds = C.MOST_SECONDS;
  let n = 0;
  while (s.session && !s.session.items[s.session.pos].calm) { assert.equal(s.session.items[s.session.pos].kind, 'read'); C.record(s, true, START); C.next(s, START); n++; }
  assert.deepEqual([n, s.log.at(-1).done, Object.keys(s.reading.texts).length], [5, true, 1]);
  assert.equal(s.session.items.length, 6, 'only the short thing at the end is left');
});

// ---------- Older records ----------
const OLD = {
  v: 2,
  placement: { done: true, date: START, skill: 10, missed: false, notYet: ['twos', 'times5and10', 'place3'], group: 5, groupsNotYet: [2, 3, 4] },
  math: { within10: { stage: 3, due: '2027-02-15' }, add20: { stage: 0, due: '2027-02-03' }, twos: { stage: 2, due: '2027-02-13' } },
  words: { cake: { stage: 3, due: '2027-02-15' }, home: { stage: 1, due: '2027-02-06' } },
  think: { at: 2, start: 0, misses: 1, help: ['moreThan'] },
  dict: { level: 1, streak: 1, records: { a1: { ok: true, date: '2027-02-03' }, a2: { ok: false, date: '2027-02-06' } } },
  log: [{ date: START, seconds: 700.5, done: true, kind: 'check' }, { date: '2027-02-03', seconds: 600, done: true, kind: 'practice', think: { id: 'gainLose', ok: true }, dict: { id: 'a1', marks: [true, true, true] } }],
};
const PICTURES = { ...OLD, topics: { mt_THl9GLxwoL: { stage: 1, due: '2027-02-08', level: 2, run: 1 }, mt_goneFromTheMap: { stage: 0, due: START, level: 1, run: 0 } }, // the version with the map
  log: [...OLD.log, { date: '2027-02-06', seconds: 610, done: false, kind: 'practice', wrong: ['mt_THl9GLxwoL'] }] };
test('older records of both versions: nothing is lost, no new check-up, and 60 more days work', () => {
  for (const old of [OLD, PICTURES]) {
    const s = C.importBackup(JSON.stringify(old)), part = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object') part(a[k], b[k]); else assert.equal(a[k], b[k], k); };
    part(s, old);
    assert.deepEqual([s.placement.lines, s.placement.tune, s.reading, s.said], [{}, 0, C.newState().reading, []]);
    assert.deepEqual(s.challenge, { level: 1, run: [], kinds: {} });
    C.startSession(s, '2027-02-07', seeded(1));
    assert.deepEqual([s.session.kind, s.log.at(-1).day], ['practice', 'language']);
    assert.equal(s.session.items.at(-1).kind, 'writing'); // never wrote before, so it begins with writing and has no text
    s.session = null; s.log.pop();
    const { s: after } = sixty((i, rng) => rng() < .8, 1, { state: s });
    for (const k of ['math', 'words', 'topics']) for (const id in old[k] ?? {}) assert.ok(after[k][id], id);
    assert.deepEqual(after.log.slice(0, old.log.length), old.log);
  }
});

test('a check-up of the version before that was not finished never comes back: what was answered stays, and practice begins', () => {
  const old = { ...OLD, placement: { done: false, date: null, skill: 18, missed: false, notYet: ['add20'], group: 5, groupsNotYet: [4] }, math: { within10: { stage: 3, due: '2027-02-15' } }, log: [{ date: START, seconds: 300, done: false, kind: 'check' }] };
  for (const [skill, group, missed] of [[18, 5, false], [7, 0, false], [0, 0, true]]) {
    const s = C.importBackup(JSON.stringify({ ...old, placement: { ...old.placement, skill, group, missed } }));
    assert.ok(s.placement.done && s.math.within10.stage === 3 && s.words.cake);
    assert.equal(live(s, START, () => true, seeded(1)).kind, 'practice');
  }
});

test('looking for the start again: history, sentences, pictures and texts stay', () => {
  const { s } = sixty(() => true, 1, { days: 12 }), again = C.restartPlacement(s);
  assert.ok(Object.keys(s.challenge.kinds).length);
  for (const k of ['log', 'dict', 'topics', 'challenge', 'reading', 'said']) assert.deepEqual(again[k], s[k]);
  assert.deepEqual([again.placement, again.math, again.words], [C.newState().placement, {}, {}]);
  sixty((i, rng) => rng() < .7, 3, { state: again, days: 20 });
});

test('new records: bad ones in a backup are refused', () => {
  const { s } = sixty((i, rng) => rng() < .6, 1, { days: 11 });
  C.startSession(s, '2027-03-01', seeded(1)); if (s.log.at(-1).day !== 'reading') { s.log.at(-1).done = true; C.startSession(s, '2027-03-02', seeded(1)); }
  const edit = f => { const o = JSON.parse(C.exportBackup(s)); f(o); return JSON.stringify(o); };
  C.importBackup(edit(() => {}));
  for (const bad of [o => { o.placement.lines.x = o.placement.lines.add; }, o => { o.placement.lines.add.level = 4; }, o => { o.placement.lines.add.got = [1]; }, o => { o.placement.tune = 9; }, o => { o.reading.level = 0; }, o => { o.reading.level = 5; }, o => { o.challenge = []; }, o => { o.challenge.level = 4; }, o => { o.challenge.run = ['x']; }, o => { o.challenge.kinds['<b>'] = { date: START, how: 'not' }; }, o => { o.challenge.kinds.latin = { date: START, how: 'x' }; },
    o => { o.reading.texts['<b>'] = { date: START, right: 1, of: 5, missed: [] }; }, o => { Object.values(o.reading.texts)[0].missed = ['<b>']; }, o => { Object.values(o.reading.texts)[0].date = 'x'; },
    o => { o.reading.now.id = 'x'; }, o => { o.reading.now.got = Array(9).fill(true); }, o => { o.reading.now.seed = 'x'; }, o => { o.said = ['<b>']; }, o => { o.said = {}; }, o => { o.log.at(-1).day = 'x'; }]) assert.throws(() => C.importBackup(edit(bad)), undefined, String(bad));
});
