// Check-up, review rules and backup. No DOM here, so Node can test it. See docs/plan.md for the rules.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./words.js'), require('./questions.js'), require('./topics.js'), require('./map-rules.js'), require('./start.js'));
if (typeof module !== 'undefined') Object.assign(globalThis, { READING: require('./reading.js'), CHALLENGE: require('./challenge-2.js'), EXAM: require('./exam.js'), MATHS_SITTING: require('./maths-sitting.js'), SPELLING: require('./spelling.js'), QUICK_SUMS: require('./quick-sums.js'), MATHS_REASONS: require('./maths-reasons.js') }); // reading.js needs start.js

const INDEX = indexMap({ ...MAP, links: LINKS }, COVERED, TESTS, SHOWN_BY);
const DAILY_INDEX = indexMap({ ...MAP, links: LINKS }, new Set([...COVERED].filter(id => id !== PLANNING)), TESTS, SHOWN_BY); // for choosing the questions of the day: the Writing door must not change them
const SKILL_IDS = SKILLS.map(s => s.id);
const THINK_IDS = THINK.map(t => t.id);
const WORD_IDS = Object.keys(WORDS);
const SENTENCE_IDS = SENTENCES.map(s => s.id);

// ---------- Dates (device local time, "YYYY-MM-DD") ----------
const dateStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return dateStr(new Date(y, m - 1, d + n)); };

// ---------- Records ----------
const GAPS = [0, 3, 7, 14]; // days, by stage. Stage 0: got it wrong, comes back next practice.
const FAR = [14, 30, 60, 90]; // right again as something known: then it waits longer every time. Wrong once, and it begins at 0 again
const KNOWN = GAPS.length - 1; // stage of things that only need a check now and then
const LIMIT_SECONDS = 15 * 60;
const TODAY_SECONDS = 19.5 * 60, SHORT_CHECK = 14 * 60, MOST_SECONDS = 20 * 60, QUESTIONS_KEEP = 10 * 60; // Today by the table SECONDS: planned so long with its quiet part, never longer than MOST_SECONDS with the questions that follow mistakes, and one that has less than QUESTIONS_KEEP for the questions is short of time. SHORT_CHECK: \"where to start\" was shorter than this, so a few easy questions follow
const EASY_SECONDS = 8 * 60, EASY = { made: 2, language: 2, math: 1, word: 2 }; // Today on a day with "where to start": short, and no text
const WRITE_WEEK = 2, WRITE_GAP = 3; // Today has a step of a text after so many days, or a day sooner while there were fewer than two in a week
const DICTATION_GAP = 4; // so many days without a sentence to write: then it comes at the end of a reading day, instead of a story, unless there was no story for 6 days
const MATHS_STUCK = 2; // so many points of maths that are stuck, or one of Foundation or Year 1, or few right answers in the last 6 practices, is catching up: no challenge question in Today until that is better
// A reading day and a language day take turns. How many of each: math counts skills (two sums each). a thinking question comes on every second language day.
// The time goes by the papers of the test: maths with challenge questions 40 % at most, English questions with spelling 20 % or more, reading and writing 15 % or more each, listening and reading aloud about 10 %. test/papers.test.js counts it
const DAYS = {
  reading: { made: 2, challenge: 1, math: 1, language: 3, word: 3 }, // challenge: 1 stands for puzzlesToday. And one short text with all its questions; the third picture question only when the text is short. When no challenge question is ready: a thinking question
  language: { think: 1, challenge: 1, math: 1, language: 3, made: 3, word: 3, dict: 1 },
};
const SHORT_REST = 4; // a few lines to read with two questions: on three of four days without a text, when there is no long step of writing
// The doors of the home page: always open, one kind of thing each. Reading: one short text.
const DOORS = { maths: { made: 5 }, challenge: { challenge: 3 }, reading: {}, language: { language: 5 }, listen: { word: 5, dict: 1 } };
// A guess at the seconds a slow child needs. Change them here when real times are known. What goes first when a day comes out too long is in startSession.
const SECONDS = { math: 30, language: 40, write: 80, fix: 150, made: 75, think: 120, challenge: 120, word: 55, dict: 160, short: 120, example: 25 }; // write: find the wrong word and write it. fix: put 3 or 4 mistakes in a text right. word, dict: as long as by hand first, then typed. One hand is quicker: SPELLING.ONE_HAND
const SOUND_SECONDS = 65; // kept free on language days: SPELLING.extend teaches a new sound in it
const READ_SECONDS = { 1: { text: 110, ask: 32 }, 2: { text: 150, ask: 38 }, 3: { text: 220, ask: 40 }, 4: { text: 300, ask: 42 }, 5: { text: 280, ask: 44 } }; // by level: 60 to 100, 100 to 180, 180 to 280 and 280 to 380 words. 5: up to 350, and more to think about
const CHALLENGE_GAP = { not: 3, help: 7, alone: 7 }; // days until the same kind of challenge question comes again in Today
// Knowledge points started in one practice, at most: 2, and more or fewer by how the last 3 practices went (right on the first try). A short text comes by its level, so its questions do not count
// 4 only in the first practices after "where to start" (TUNE), when much of it is probably known already
const PACE = { days: 3, steps: [[.9, 4], [.75, 3], [.6, 2], [0, 1]], most: 3 };
const LEARNT_FIRST = .8; // of the Year 2 points of a subject were right again on a later day: then Year 4 may begin. What a point needs is always learnt first, see isOpen
const STRONG = .9, GOES_WELL = .75, LEARNT_WELL = .5; // so many right in the last 6 practices: then this much of Year 2 is enough
const SKIP_LOW = 4; // so many points of Year 2 or later in maths are learnt: the ones of Foundation and Year 1 need no lessons of their own any more, only a check now and then
const LOW_EVERY = 12; // practices: then one of those easy points is asked, to be sure
const YEAR_4_EVERY = 3; // practices: then a new point of Year 4 goes ahead of the others, when one may begin
const ONE_SUBJECT = 4; // practices in a row that begin something new in one subject only
const FIRST_AREAS = 20; // practices after "where to start" until every part in AREAS was met
const STUCK_WITHIN = 14; // days: wrong on two of them and still not right is stuck
const MANY_STUCK = 4; // this many: two of them a day instead of one, and nothing new but the parts of Year 2
const CHECK_SOON = 5, CHECK_WORDS = 12; // days until a guess is asked about, and how many words stand for all the words that are a guess
const EASY_SHARE = .65; // fewer than this right in the last 6 practices: most of Today is what the child can do
const QUICKEST = .55; // a child who is quicker than SECONDS gets more questions for the same time, as if it needed at least this much of them
const EXAM_SECONDS = 5 * 60, EXAM_SIZE = { made: 2, language: 2 }; // on a day with a paper of the monthly test: only a little to look at again
const DOOR_REST = 3; // days without a door before the home page points to it
const HARDER = 1 / 3; // of the maths questions of a practice, at most, are Year 4. One new Year 4 point a day, whatever door it comes from
const STOP_AFTER = 3; // looking for the first words to learn stops after this many "not yet"
const START_WORDS = 4; // on each day of "where to start", at the end, two for each group of words
const WARM_UP = 1; // an easy sum of Year 1 before the first question of all
const TUNE = 5; // the levels found there move faster in this many practices afterwards
const GOOD_TEXT = 0.8, HARD_TEXT = 0.5; // right on the first try. When the level goes up or down: textLevel(). Level 4 opens only that way: where to start ends at 3
const REMEMBER = 240; // two months of sentences of the English questions that do not come again soon

const newState = () => ({
  v: 2,
  // skill, missed and notYet are from the check-up before this one. lines: { got: [right?, right?], level, run, example }. tune: practices left
  placement: { done: false, date: null, skill: 0, missed: false, notYet: [], group: 0, groupsNotYet: [], lines: {}, tune: 0 },
  math: {}, words: {},
  think: { at: 0, start: 0, misses: 0, help: [] },
  dict: { level: 1, streak: 0, records: {} },
  challenge: { level: 1, run: [], kinds: {} }, // kinds: { date, how: alone, help or not }. run: the kinds of this level that were right one after the other
  topics: {}, // questions from MAKERS, English questions and reading, by knowledge point: { stage, due, level, run }
  reading: { level: 1, good: 0, texts: {}, now: null }, // texts: { date, right, of, missed }. now: the text that is not finished, { id, seed, got, missed }. Later also taught, the kinds that were shown how: { kind: { date, times } }, and recent, how the last texts went
  said: [], // the last sentences of the English questions
  echo: [], // of those, the ones from the question after a mistake. Today's draw skips them, so the questions already chosen stay put
  log: [],
  session: null, // what is on the screen: { date, door, kind, pos, items, at }. door: 'today' or one of DOORS. at: its place in the log
  parked: {}, // the ones that were left for another door, by door
  lessons: [], // the small lessons that were finished: { id, date, right, of }. right and of: only what was done alone. See lessons.js
  writing: [], // the child's texts, one after the other. Only what was tapped; the handwriting is in IndexedDB. See newPiece in writing.js
  spell: SPELLING.fresh(), // sounds that were taught, words missed twice, pieces that were listened to, see spelling.js
  exam: { tests: [], open: false, later: null }, // the monthly tests, see exam.js. open: a grown-up said now. later: not before this day
});
const entryOf = state => state.log[state.session.at];

// ---------- The Writing door ----------
// Its time and its steps go into the log like any practice: one entry for every step that is finished.
function writingEntry(state, today) {
  let e = state.log.findLast(e => e.door === 'write' && e.date === today && !e.done);
  if (!e) state.log.push(e = { date: today, seconds: 0, done: false, kind: 'practice', door: 'write' });
  return e;
}
// ok: the parts were put in order, or the reasons were picked, without a slip
function recordPlanning(state, ok, today) {
  const r = state.topics[PLANNING], own = { level: 1, run: 0, ...r };
  if (!ok) { state.topics[PLANNING] = { ...own, stage: 0, due: today }; (writingEntry(state, today).wrong ??= []).push(PLANNING); }
  else if (!r || isDue(r, today)) state.topics[PLANNING] = { ...own, ...after(r, today) };
}

// ---------- Where to start (the first two practices) ----------
const repeatable = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// On the second day a line begins where a line like it ended on the first day. That fits: one question is enough. Only when it says level 2 and level 2 was right, there is one more, of level 3.
const LIKE_LINE = { graph: 'place', spell: 'ends', infer: 'find', add: 'place', steps: 'choose' };
// The last two lines were right to the top: the next one begins there too.
const expected = (p, id) => p.lines[LIKE_LINE[id]]?.level ?? (START_ORDER.slice(0, START_ORDER.indexOf(id)).slice(-2).filter(l => lineDone(p, l) && p.lines[l].got.every(Boolean)).length === 2 ? 3 : undefined);
const lineDone = (p, id) => p.lines[id]?.got.length === 2;
const known = ({ group, groupsNotYet: [hard = WORD_GROUPS.length] }) => [group, hard]; // the first groups are known, this one is not

// The next question, or null when this day is finished: first the lines of the day, then the words.
function placementItem(state, rng) {
  const p = state.placement, { items, half } = state.session, easy = items.filter(i => i.easy && !i.warm).length, tail = items.slice(items.findLastIndex(i => i.easy) + 1).slice(-3);
  if (half && items.length < WARM_UP && items.every(i => i.warm) && !Object.keys(p.lines).length) {
    return { kind: 'math', id: 'add20', easy: true, warm: true, ...SKILLS.find(s => s.id === 'add20').make(rng) };
  }
  const line = START_ORDER.slice(0, half ? 5 : 10).find(id => !lineDone(p, id));
  if (line && easy < 2 && tail.length === 3 && tail.every(i => i.ok === false)) return { kind: 'math', id: 'within10', easy: true, ...SKILLS[0].make(rng) }; // one they can do
  const { got = [] } = p.lines[line] ?? {};
  // After "I don't know yet" three times in a row the easy question of a line comes first, and the one of level 2 only when that was right. See recordPlacement
  const eased = line && !got.length && items.findLast(i => i.line === line)?.easier;
  if (eased || line && !got.length && state.session.low) return { ...START_LINES[line].make(rng, eased ? 2 : 1), line, level: eased ? 2 : 1, ...(eased ? { upper: true } : { easier: true }) };
  if (line) { const level = got.length ? got[0] ? 3 : 1 : expected(p, line) ?? 2; return { ...START_LINES[line].make(rng, level), line, level }; }
  const [low, high] = known(p), asked = items.filter(i => i.kind === 'word');
  if (asked.length === START_WORDS || !high) return null; // not even the first group
  // Always from the middle of what is open, and two words of a group before it counts. When nothing is open any more, one from the groups that look known.
  const again = asked.at(-1)?.first && asked.at(-1).ok, group = again ? asked.at(-1).group : Math.floor(low < high ? state.session.low ? low : (low + high) / 2 : rng() * low); // low: the easiest group that is open
  const list = WORD_GROUPS[group][1].map(([word]) => word), left = list.filter(word => !asked.some(i => i.id === word));
  return { kind: 'word', id: (left.length ? left : list)[Math.floor(rng() * (left.length || list.length))], group, ...(!again && low < high ? { first: true } : {}) };
}

// About how many questions are left today, with the one on the page. From the lines and words that are still open, so it fits both days: the first asks two questions for every line, the second mostly one.
// A line that may take two counts as two. It never goes up. An easy sum in between and the one that is taught at the end are not counted: they would tell that something was wrong.
function checkLeft(state) {
  const p = state.placement, { items, half, low } = state.session, words = items.filter(i => i.kind === 'word' && i.ok !== undefined).length, teach = items.filter(i => i.teach && i.ok === undefined).length;
  const lines = START_ORDER.slice(0, half ? 5 : 10).filter(id => !lineDone(p, id)).reduce((n, id) => n + (p.lines[id]?.got.length || low || [1, 3].includes(expected(p, id)) ? 1 : 2), 0);
  const warm = half && !Object.keys(p.lines).length ? WARM_UP - items.filter(i => i.warm && i.ok !== undefined).length : 0;
  const left = items.some(i => i.teach) ? teach : warm + lines + (known(p)[1] ? START_WORDS - words : 0);
  return state.session.left = Math.min(state.session.left ?? left, left);
}

// Nothing is explained while the start is looked for. At the end of the sitting one question that was wrong is shown with its steps, and then one like it, with an answer. Neither counts.
function teachMissed({ items }, rng) {
  const missed = items.filter(i => i.line && !i.ok && i.kind !== 'read').sort((a, b) => a.level - b.level)[0];
  if (!missed) return [];
  const { line, ok, shown, unsure, easier, upper, ...q } = missed, { level } = q;
  let next;
  for (let i = 0; i < 50 && (!next || next.id !== q.id || next.text === q.text && next.sentence === q.sentence && next.picture === q.picture); i++) next = START_LINES[line].make(rng, level);
  return [{ ...q, example: true, ok: true, given: q.answer, teach: true }, { ...next, level, teach: true }];
}

function recordPlacement(state, item, today) {
  const p = state.placement, last = state.session.items.filter(i => !i.easy).slice(-3);
  if (last.length > 2 && last.every(i => i.unsure)) state.session.low = true;
  if (item.kind === 'language') state.said = [...state.said, ...item.keys].slice(-REMEMBER); // or the first practice asks the same sentence again
  if (item.line && item.easier && item.ok) return; // level 2 of this line comes next, and then the line is done
  if (item.line) {
    const line = p.lines[item.line] ??= { got: [], level: 1, run: 0, example: false };
    const want = line.got.length || item.easier || item.upper ? null : expected(p, item.line);
    line.got.push(...item.easier ? [false, false] : item.upper ? [item.ok, !item.ok] : [item.ok]); // [level 2, the other one]
    if (item.upper && item.ok) state.session.low = false; // not too easy for long
    if (want === 3) line.got = [true, item.ok]; else if (want === 1) line.got = [false, item.ok]; else if (want === 2 && !item.ok) line.got.push(true); // the easier level was right in the line like it
    if (line.got.length === 2) setLine(state, item.line, today);
  } else if (item.kind === 'word') {
    if (!item.ok) { // the groups from here on are not known after all
      p.groupsNotYet = [item.group];
      p.group = Math.min(p.group, item.group);
      for (const [, list] of WORD_GROUPS.slice(item.group)) for (const [word] of list) if (state.words[word]?.guess) delete state.words[word];
    } else if (!item.first && item.group >= p.group) {
      for (const [, list] of WORD_GROUPS.slice(p.group, item.group + 1)) for (const [word] of list) raise(state.words, word, KNOWN, today);
      p.group = item.group + 1;
    }
  }
}
// All words that are a guess wait for two weeks, but one word of each group is asked within a few days, the hardest groups first. See settle.
function checkWords(state, today) {
  const groups = WORD_GROUPS.slice(0, state.placement.group).map(([, list]) => list.map(([word]) => word).filter(word => state.words[word]?.guess)).filter(list => list.length).reverse(), size = Math.min(groups.length, CHECK_WORDS);
  for (let i = 0; i < size; i++) { const list = groups[Math.floor(i * groups.length / size)]; state.words[list[i % list.length]].due = addDays(today, 1 + Math.floor(i / 2)); }
}

// Taken as known. Never takes away what is there already.
function raise(records, id, stage, today) {
  if (!records[id] || records[id].stage < stage) records[id] = { ...records[id], stage, due: addDays(today, stage < KNOWN ? GAPS[1] : id in WORDS ? GAPS[KNOWN] : CHECK_SOON), guess: true };
}
// Not as sure as it looked: asked again soon.
function lower(records, id, today) { if (records[id] && records[id].stage >= MASTERED) Object.assign(records[id], { stage: 1, due: today }); }

// A guess was asked about. Right: the easier ones that were guessed with it can wait. Wrong: they are asked again soon.
function settle(records, id, ok, rungs, today) {
  const at = rungs.findLastIndex(ids => ids.includes(id));
  rungs.forEach((ids, i) => ids.forEach(x => {
    if (x === id || !records[x]?.guess) return;
    if (!ok) lower(records, x, today);
    else if (i <= at && records[x].stage === KNOWN && records[x].due < addDays(today, GAPS[KNOWN])) records[x].due = addDays(today, GAPS[KNOWN]);
  }));
}

// Too easy for this child on every level, so it is never asked again, but not learnt yet: it is taken as known. Else what needs it would wait for ever
function passEasy(state, today) {
  for (const id of MADE) { const r = state.topics[id]; if (r && r.stage > 0 && r.stage < MASTERED && mathsLevel(state, id) === null) Object.assign(r, { stage: KNOWN, due: addDays(today, GAPS[KNOWN]), guess: true }); }
}
// A guess that was not asked in the first week does not count any more: it is practised like the others. Words are asked by group, see checkWords.
function dropGuesses(state, today) {
  const { date } = state.placement;
  if (!date || addDays(date, 7) >= today || addDays(date, 14) < today) return; // older records keep theirs
  for (const records of [state.topics, state.math]) for (const id in records) if (records[id].guess && !records[id].run && addDays(records[id].due, 2) < today) lower(records, id, today);
}

// A line has its two answers: what they say about every knowledge point.
function setLine(state, id, today) {
  const { lines } = state.placement, sure = id => lines[id].got.every(Boolean), line = lines[id], { rungs, topics } = START_LINES[id], [first, second] = line.got;
  line.level = first && second ? 3 : first || second ? 2 : 1; // the first question is of level 2, the second of level 3 or 1. Level 3 takes both
  line.example = !sure(id); // begins with one that is done for them
  rungs.forEach((points, i) => points.forEach(topic => {
    if (i + 1 < line.level) raise(state.topics, topic, KNOWN, today);
    else if (sure(id)) raise(state.topics, topic, MASTERED, today); // and looked at again in 3 days
  }));
  // The same point can be in two lines. Known in one of them is enough.
  const known = new Set(Object.keys(lines).filter(id => lineDone(state.placement, id)).flatMap(id => START_LINES[id].rungs.filter((_, i) => i + 1 < lines[id].level || sure(id)).flat()));
  for (const topic of rungs.flat()) if (!known.has(topic)) lower(state.topics, topic, today);
  for (const topic of [...rungs.flat(), ...topics]) if (state.topics[topic]) Object.assign(state.topics[topic], { level: line.level, run: 0 });
  if (id === 'add') { setSums(state, today); if (sure(id)) for (const sum of SUM_RUNGS[2]) raise(state.math, sum, MASTERED, today); }
  if (id === 'place' && line.level === 3) raise(state.math, 'place3', KNOWN, today);
  if (id === 'steps') {
    if (line.level === 3) for (const sum of ['twos', 'times5and10']) raise(state.math, sum, KNOWN, today);
    if (sure(id)) for (const sum of ['times3and4', 'divide']) raise(state.math, sum, MASTERED, today);
    state.think.start = state.think.at = THINK_FROM[line.level - 1];
  }
  // Long texts only when all four questions were right
  const { find, infer = find } = lines;
  if (id === 'find' || id === 'infer') Object.assign(state.reading, { level: lines.infer && sure('find') && sure('infer') ? 3 : Math.min(find.level, infer.level, 2), good: 0, recent: [] });
}
// The sums below the level are known. The ones of the level itself are looked at again when it came down.
function setSums(state, today) {
  const { level } = state.placement.lines.add;
  SUM_RUNGS.forEach((ids, i) => ids.forEach(id => { if (i + 1 < level) raise(state.math, id, KNOWN, today); else lower(state.math, id, today); }));
}

// ---------- The level of each line ----------
const lineOf = ({ kind, id }) => kind === 'math' ? SUM_RUNGS.flat().includes(id) ? 'add' : null : kind === 'think' ? 'steps' : !['made', 'language'].includes(kind) ? null
  : START_ORDER.find(line => line !== 'steps' && [...START_LINES[line].rungs.flat(), ...START_LINES[line].topics].includes(id)) ?? null;
// In the first practices a whole line moves together. After that every knowledge point has its own level.
function levelOf(state, item) {
  const { lines, tune } = state.placement, line = lines[lineOf(item)], r = state.topics[item.id];
  return line && (tune || !r) ? line.level : r ? r.level : 1;
}
// 3 right in a row: a level up. 2 wrong in a row: a level down.
function tuneLine(state, item, today) {
  const { lines, tune } = state.placement, id = lineOf(item), line = lines[id];
  if (!tune || !line || item.ok && item.hinted) return; // right with the drawing does not make it harder
  line.run = item.ok ? Math.max(line.run, 0) + 1 : Math.min(line.run, 0) - 1;
  if (line.run !== 3 && line.run !== -2) return;
  const level = Math.min(Math.max(line.level + Math.sign(line.run), 1), 3), moved = level !== line.level;
  Object.assign(line, { level, run: 0 });
  if (moved && id === 'add') setSums(state, today);
  if (moved && id === 'steps') state.think.start = THINK_FROM[level - 1];
}

// ---------- How far each knowledge point is ----------
// Worked out from the records every time, never saved: { [topic id]: { stage, due } }.
const isDue = (r, today) => r.due <= today;
// far: how often it was right since it was known, newer. An older record has none and goes on from two weeks
const after = (r, today) => {
  const stage = Math.min((r ? r.stage : 0) + 1, KNOWN), far = r?.stage === KNOWN && !r.guess ? Math.min((r.far ?? 0) + 1, FAR.length - 1) : 0;
  return { stage, due: addDays(today, far ? FAR[far] : GAPS[stage]), ...(far && { far }) };
};

// Thinking questions and sentences only have a log. This turns it into records of the same shape, by keyOf(id).
function fromLog(log, kind, keyOf) {
  const records = {};
  for (const { date, [kind]: e } of log) {
    const key = e && keyOf(e.id);
    if (!key) continue;
    const r = records[key];
    if (kind === 'think' ? !e.ok : e.marks.includes(false)) {
      const misses = (r && r.misses || 0) + 1;
      records[key] = { stage: 0, due: misses % 3 ? date : addDays(date, 7), misses }; // 3 wrong in a row: something else for a week
    } else if (!r || isDue(r, date)) records[key] = after(r, date);
  }
  return records;
}
const thinkRecords = state => fromLog(state.log, 'think', id => id);
const dictRecords = state => fromLog(state.log, 'dict', id => SENTENCE_TOPIC[id]);

// Every record there is for the topic. Skills, word groups and thinking types that share a topic count as one: as far as 4 out of 5 of them are.
function progressOf(state) {
  const found = {}, add = (id, r) => (found[id] ??= []).push(r), start = state.placement.date;
  const guessed = r => r.guess || !!start && r.stage >= MASTERED && addDays(r.due, -GAPS[r.stage]) <= start; // older records do not say so, but nothing done since the start is a guess too
  for (const [ids, records, table] of [[SKILL_IDS, state.math, SKILL_TOPIC], [WORD_IDS, state.words, WORD_TOPIC], [THINK_IDS, thinkRecords(state), THINK_TOPIC]]) {
    const groups = {};
    for (const id of ids) for (const topic of [table[id], ...(table === SKILL_TOPIC && SKILL_ALSO[id] || [])]) if (topic) (groups[topic] ??= []).push(records[id]);
    for (const [topic, list] of Object.entries(groups)) {
      const has = list.filter(Boolean).sort((a, b) => b.stage - a.stage), at = has[Math.ceil(list.length * 0.8) - 1];
      if (has.length) add(topic, { stage: at ? at.stage : Math.min(has[0].stage, 1), due: has.map(r => r.due).sort()[0], guess: has.some(guessed) });
    }
  }
  for (const [id, r] of [...Object.entries(dictRecords(state)), ...Object.entries(state.topics)]) if (ON_MAP.has(id)) add(id, { ...r, guess: guessed(r) });
  // Wrong in one kind of question is enough to go back.
  return Object.fromEntries(Object.entries(found).map(([id, list]) => {
    const stage = list.some(r => !r.stage) ? 0 : Math.max(...list.map(r => r.stage));
    return [id, { stage, due: list.map(r => r.due).sort()[0], ...(stage >= MASTERED && !list.some(proven) ? { guess: true } : {}) }];
  }));
}

// ---------- Choosing what to practise ----------
// Up to `size` ids, in this order: wrong last time and learning (due), new, things to confirm, checks that are due, known ones that are not due (fill).
// back: due ones that a harder point sent the child back to, right after what was wrong. few: at most `max` of the ones it is true for. most: so many that were wrong.
// first: before everything else. stuck: wrong again and again. They take one place a day, or two when there are many, so that everything else goes on. last: checks that matter least. quick: one new point goes ahead of what was right twice already.
function pick(ids, records, { first = [], fresh = [], confirm = [], last = [], back = [], quick = false, most = Infinity, stuck = () => false, few = () => false, max = 0, size, mix = list => list }, today) {
  const hardestFirst = ids.filter(id => records[id]).reverse();
  const byDue = (a, b) => records[a].due < records[b].due ? -1 : records[a].due > records[b].due ? 1 : 0;
  const due = hardestFirst.filter(id => isDue(records[id], today));
  const wrong = due.filter(id => records[id].stage === 0 && !stuck(id)), held = due.filter(id => records[id].stage === 0 && stuck(id)).sort(byDue), places = held.length < MANY_STUCK ? 1 : 2;
  const active = [...wrong.slice(0, most), ...held.slice(0, places), ...back.filter(id => ids.includes(id)), ...due.filter(id => records[id].stage > 0 && records[id].stage < KNOWN).sort(byDue)];
  const chosen = [];
  const add = list => { for (const id of list) if (chosen.length < size && !chosen.includes(id) && !held.slice(places).includes(id) && !wrong.slice(most).includes(id) && (!few(id) || chosen.filter(few).length < max)) chosen.push(id); };
  add(first);
  if (quick && !wrong.length) { add(active.filter(id => records[id].stage < MASTERED || back.includes(id))); add(fresh.slice(0, 1)); }
  add(active);
  if (wrong.length <= 1 && held.length < MANY_STUCK || most < Infinity) add(fresh);
  add(confirm); // each of them only once, so they come before the checks, which never end
  add(due.filter(id => records[id].stage === KNOWN).sort(byDue));
  add(last);
  const asked = new Set(chosen);
  add(mix(hardestFirst));
  return chosen.map(id => ({ id, fill: !asked.has(id) }));
}

// For a child who has a hard time: one that is new or was wrong, by turns, and then ones that were right: what is due, then the easiest
function pickEasy(ids, records, { first = [], keep = [], fresh = [], stuck = () => false, size, mix }, today, turn) {
  const wrong = ids.filter(id => records[id]?.stage === 0 && isDue(records[id], today)).sort((a, b) => stuck(a) - stuck(b)), hard = first[0] ?? (turn && fresh[0] || (wrong[0] ?? fresh[0]));
  const known = mix(ids.filter(id => id !== hard && records[id]?.stage > 0)).sort((a, b) => isDue(records[b], today) - isDue(records[a], today)), due = known.filter(id => isDue(records[id], today)), out = [hard, ...keep, ...due, ...wrong.filter(id => !stuck(id)), ...known].filter((id, i, all) => id && all.indexOf(id) === i).slice(0, size);
  return out.map(id => ({ id, fill: id !== hard && !isDue(records[id], today) }));
}

// Wrong last time, then a new one for a knowledge point that is due, then the next new one, then the one from longest ago.
function pickSentence(state, fresh, today) {
  const { records } = state.dict;
  const wrong = SENTENCES.find(s => records[s.id] && !records[s.id].ok);
  if (wrong) return wrong.id;
  const byTopic = dictRecords(state);
  const check = SENTENCES.filter(s => byTopic[SENTENCE_TOPIC[s.id]] && isDue(byTopic[SENTENCE_TOPIC[s.id]], today));
  const next = check.find(s => !records[s.id]);
  if (next || fresh.length) return next ? next.id : fresh[0];
  const oldest = (check.length ? check : SENTENCES.filter(s => records[s.id])).map(s => s.id);
  return oldest.length ? oldest.reduce((a, b) => records[b].date < records[a].date ? b : a) : null; // none was written yet, and none is open
}

// ---------- Challenge questions ----------
// Which kinds to ask. In Today only kinds that have waited long enough, and not one that waits behind the door: not right yet, right with help, new, then known.
// The door is always open: new ones first, then the ones that have waited long enough, and when there are too few, the ones from longest ago with other numbers.
// Kinds like the last ones of a test take turns with the others, so they are half of what is asked; one that was wrong and has waited goes before all. The side that was asked longest ago begins.
function pickChallenges(state, today, size, door, rng) {
  const { level, kinds } = state.challenge, waiting = Object.values(state.parked).filter(s => s.date === today).flatMap(s => s.items.slice(s.pos)).map(i => i.id);
  const rank = (id, r = kinds[id]) => waiting.includes(id) ? 6 : !r ? door ? 0 : 3 : addDays(r.date, CHALLENGE_GAP[r.how]) > today ? 5 : { not: 1, help: 2, alone: 4 }[r.how];
  const list = CHALLENGES.filter(k => k.hard <= level).map(({ id, test = false }) => ({ id, test, rank: rank(id), date: kinds[id]?.date ?? '', by: rng() })).filter(x => door || x.rank < 5)
    .sort((a, b) => a.rank - b.rank || (a.date < b.date ? -1 : a.date > b.date ? 1 : a.by - b.by));
  const side = test => list.filter(x => x.test === test && x.rank !== 1 && x.rank < 5), last = test => CHALLENGES.reduce((d, k) => !!k.test === test && kinds[k.id]?.date > d ? kinds[k.id].date : d, ''), first = last(true) <= last(false);
  const turns = [first, !first].flatMap((test, n) => side(test).map((x, i) => ({ x, at: 2 * i + n }))).sort((a, b) => a.at - b.at).map(t => t.x);
  return [...list.filter(x => x.rank === 1), ...turns, ...list.filter(x => x.rank >= 5)].slice(0, size).map(x => x.id);
}
// How many in Today: one, and none while catching up.
function catchingUp(state, today) {
  const stuck = [...stuckPoints(state, today)].filter(id => subjectOf(id) === 'maths');
  return struggles(state) || stuck.length >= MATHS_STUCK || stuck.some(id => INDEX.byId[id]?.level < 2);
}
function puzzlesToday(state, today) {
  return catchingUp(state, today) ? 0 : 1;
}
// told: how many hints were opened. The third one is the whole explanation, and that is not right. 3 different kinds of a level right in a row open the next level.
// Right again on the same day changes nothing: it has to be right on another day.
// And down again: when fewer than half of the last 5 kinds of this level (4 are enough to say so) were right without help.
function recordChallenge({ challenge: c }, { id, ok, told }, today) {
  if (ok && c.kinds[id]?.date === today) return;
  c.kinds[id] = { date: today, how: !ok ? 'not' : told ? 'help' : 'alone' };
  if (CHALLENGES.find(k => k.id === id).hard !== c.level) return;
  const last = CHALLENGES.filter(k => k.hard === c.level && c.kinds[k.id] && k.id !== id).map(k => c.kinds[k.id]).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 4).concat(c.kinds[id]);
  if (c.level > 1 && c.kinds[id].how !== 'alone' && last.length > 3 && last.filter(r => r.how === 'alone').length * 2 < last.length) { Object.assign(c, { level: c.level - 1, run: [] }); return; }
  if (c.level === 3) return;
  c.run = ok ? [...new Set([...c.run, id])] : [];
  if (c.run.length === 3) Object.assign(c, { level: c.level + 1, run: [] });
}

// ---------- How much is new, and the step up to Year 4 ----------
function newTopics(state) {
  // What is stuck was wrong before and will be wrong again: it does not slow the rest down
  const last = state.log.filter(e => e.done && e.of).slice(-PACE.days), stuck = last.length ? stuckPoints(state, last.at(-1).date) : new Set();
  const right = last.reduce((n, e) => n + e.right, 0), of = last.reduce((n, e) => n + e.of - (e.wrong ?? []).filter(id => stuck.has(id)).length, 0);
  return last.length < PACE.days ? 2 : Math.min(PACE.steps.find(([share]) => right / Math.max(of, 1) >= share)[1], state.placement.tune ? 4 : PACE.most);
}
// Fewer than this right in the last two weeks: nothing new begins. What was begun gets steady first, and easier points stand in for what rests, see easierOnes
const SHAKY = .6, SHAKY_DAYS = 14, SHAKY_LEAST = 4;
function shaky(state, today) {
  const last = state.log.filter(e => e.done && e.of && e.date > addDays(today, -SHAKY_DAYS)), sum = key => last.reduce((n, e) => n + e[key], 0);
  return last.length >= SHAKY_LEAST && sum('right') < sum('of') * SHAKY;
}
// A step back: when fewer than so many of the begun points of a kind are awake, points of a lower year come in, the ones about the same thing first. They begin as if they were wrong, so they have to be right on two days like any other
const AWAKE = 7;
function easierOnes(state, today) {
  if (!shaky(state, today)) return;
  const stuck = stuckPoints(state, today), levelOf = id => INDEX.byId[id]?.level ?? 9;
  for (const list of [MADE, LANGUAGE_TOPICS]) {
    const held = list.filter(id => stuck.has(id)), awake = list.filter(id => state.topics[id]?.stage < MASTERED && !stuck.has(id)).length;
    const near = id => held.some(h => INDEX.byId[h]?.domain === INDEX.byId[id].domain && levelOf(h) > levelOf(id));
    const clock = id => AREAS.time.includes(id) && !metAreas(state).has('time'); // nothing about the clock is easier than these
    const left = list.filter(id => !state.topics[id] && (levelOf(id) <= 1 || clock(id)) && (OFF_MAP[id] ?? []).length === 0).sort((a, b) => clock(b) - clock(a) || near(b) - near(a) || levelOf(b) - levelOf(a));
    if (held.length) for (const id of left.slice(0, Math.max(0, AWAKE - awake))) state.topics[id] = { stage: 0, due: today, level: 1, run: 0 };
  }
}
// ---------- Nothing is out of sight for long ----------
// The day a point was last asked, from its record. Null: only a guess, it never was
const lastAsked = r => !asked(r) ? null : addDays(r.due, -(r.far ? FAR[r.far] : GAPS[r.stage]));
// Graphs, clocks and time, and measuring come back within two weeks, however well they are known. Three days early, because a day can be too short
const SEEN_DAYS = 14, SEEN_EARLY = 3, SEEN = new Set(MADE.filter(id => ['Measurement', 'Data & Statistics'].includes(INDEX.byId[id]?.domain)));
const outOfSight = (state, today) => [...SEEN].filter(id => lastAsked(state.topics[id]) && lastAsked(state.topics[id]) <= addDays(today, SEEN_EARLY - SEEN_DAYS)).sort((a, b) => lastAsked(state.topics[a]) < lastAsked(state.topics[b]) ? -1 : 1);
// The parts that the parent page names first (REPORT.areas): something of each of them every third day, so on two days of every week
const FIRST_PARTS = 3, PART_DAYS = 3;
function partsNow(state, today) {
  if (typeof REPORT === 'undefined' || !state.placement.done) return [];
  const records = [...Object.entries(state.topics), ...SKILL_IDS.map(id => [SKILL_TOPIC[id], state.math[id]]), ...WORD_IDS.map(id => [WORD_TOPIC[id], state.words[id]])];
  return REPORT.areas(state, today).slice(0, FIRST_PARTS).map(({ domains }) => {
    const has = id => domains.includes(INDEX.byId[id]?.domain), last = records.reduce((d, [id, r]) => { const at = r && has(id) && lastAsked(r); return at > d ? at : d; }, '');
    return { has, last };
  }).filter(a => a.last <= addDays(today, -PART_DAYS)).sort((a, b) => a.last < b.last ? -1 : 1);
}
// Points that were wrong on two days or more of the last two weeks, and wrong last time too.
function stuckPoints(state, today) {
  const days = {};
  for (const { date, wrong = [] } of state.log) if (date > addDays(today, -STUCK_WITHIN)) for (const id of wrong) (days[id] ??= new Set()).add(date);
  const wrong = wrongNow(state);
  return new Set([...Object.keys(days).filter(id => days[id].size > 1 && (wrong.has(id) || [...days[id]].at(-2) > addDays(today, -REST))), ...pausedPoints(state, today).keys()]); // a point can have two kinds of sums, one wrong on each day
}
// Topics that were wrong the last time
function wrongNow(state) {
  return new Set([...Object.keys(state.topics).filter(id => !state.topics[id].stage), ...SKILL_IDS.filter(id => state.math[id]?.stage === 0).map(id => SKILL_TOPIC[id]), ...WORD_IDS.filter(id => state.words[id]?.stage === 0).map(id => WORD_TOPIC[id]), ...Object.entries(thinkRecords(state)).filter(([, r]) => !r.stage).map(([id]) => THINK_TOPIC[id])]);
}
const lastWrong = (state, topic) => state.log.findLast(e => e.wrong?.includes(topic))?.date ?? '';
// Wrong on a third day, after its lesson or the easier point: it is not asked for two weeks. { topic: the day it comes back }. The parent page names them
const PAUSE_AFTER = 3, PAUSE = 14, PAUSE_WITHIN = 42;
function pausedPoints(state, today) {
  const wrong = wrongNow(state), found = {};
  for (const { date, wrong: list = [] } of state.log) if (date > addDays(today, -PAUSE_WITHIN)) for (const id of list) if (wrong.has(id)) {
    const p = found[id] ??= { days: new Set(), back: '' };
    if (p.days.size >= PAUSE_AFTER && p.back <= date) p.days.clear(); // it rested: now it has three tries again
    if (p.days.add(date).size >= PAUSE_AFTER) p.back = addDays(date, PAUSE);
  }
  return new Map(Object.entries(found).map(([id, p]) => [id, p.back]).filter(([, back]) => back > today));
}
// Wrong on two days in the week before today, and nothing easier right since (or paused): it rests, and is no filler either
const pausedOrStuckWeek = (state, id, today) => pausedPoints(state, today).has(id) || !easierFirst(state, id, today) && new Set(state.log.filter(e => e.date > addDays(today, -7) && e.wrong?.includes(id)).map(e => e.date)).size >= 2;
// Wrong on two days: before it is asked a third time its small lesson is done, or a point that it needs was right since then. Nothing like that there: it waits a week
const REST = 7, easierPoints = topic => OFF_MAP[topic] ?? (DAILY_INDEX.byId[topic] ? needs(DAILY_INDEX, topic) : []);
function easierFirst(state, topic, today) {
  const last = lastWrong(state, topic);
  return addDays(last, REST) <= today || state.lessons.some(l => l.date > last && lessonList().find(x => x.id === l.id)?.helps.some(h => [h, SKILL_TOPIC[h], THINK_TOPIC[h]].includes(topic)))
    || easierPoints(topic).some(id => state.log.some(e => e.date > last && e.good?.includes(id)));
}
// Year 4 waits until most of Year 2 in its subject is learnt: right again on a later day, or probably known.
const YEAR_2 = DAILY_INDEX.topics.filter(t => t.level === 2 && DAILY_INDEX.covered.has(t.id));

// ---------- The big parts of Year 2 maths ----------
// Asked, not only guessed: a guess has never been right or wrong itself, so its run is 0. Column graphs are asked in "where to start".
const asked = r => !!r && (!r.guess || !!r.run);
const metAreas = ({ topics, math, placement }) => new Set(Object.keys(AREAS).filter(a => a === 'graphs' && lineDone(placement, 'graph') || AREAS[a].some(id => asked(topics[id]) || SKILL_IDS.some(s => SKILL_TOPIC[s] === id && asked(math[s])))));
const finishedDays = log => log.filter(e => e.done && (e.day || e.kind === 'check')).length;
// The parts that should have been met by now and were not. One of them comes in this practice.
function dueAreas(state) {
  const met = metAreas(state), all = Object.keys(AREAS), n = finishedDays(state.log);
  return met.size < Math.ceil((n - 1) * all.length / FIRST_AREAS) ? all.filter(a => !met.has(a)) : [];
}

const isHarder = topic => INDEX.byId[topic]?.level === STEP_UP;
const worth = id => Object.keys(chain(DAILY_INDEX, id, 'after')).length + (TESTS[id] ?? 0) + (yearFor(DAILY_INDEX, id) <= 2 ? 3 : 0);
const ORDER = useful(DAILY_INDEX); // what starts first
// The same with much more weight on what tests ask, for a child who will not get through everything
const SHORT_ORDER = [...ORDER].sort((a, b) => Number(isHarder(a)) - Number(isHarder(b)) || worth(b) - worth(a));
const WHOLE = ['Number Representation & Place Value', 'Addition & Subtraction', 'Multiplication & Division', 'Fractions'], WHOLE_KNOWN = 3; // parts of maths where one hard question says something about the easier ones, once so many points are known
const TURN = 3; // about every third new point is the one that has waited longest
const subjectOf = topic => INDEX.byId[topic]?.subject ?? (MADE.includes(topic) ? 'maths' : 'english');
// The record that a point is practised with: its pictures, else its hardest sums.
const ownRecord = (state, topic) => state.topics[topic] ?? state.math[SKILL_IDS.findLast(id => SKILL_TOPIC[id] === topic && state.math[id])];
// Wrong twice in a row on a Year 4 point, or on the easiest level of any other: what it needs first comes back now. Nothing is taken away from it. What was only taken as known is asked
function stepBack(state, topic, today, stuck = false) {
  if (!stuck && !isHarder(topic) && state.topics[topic]?.run !== 0) return;
  for (const id of OFF_MAP[topic] ?? needs(DAILY_INDEX, topic)) {
    const r = ownRecord(state, id);
    if (r && !isDue(r, today)) r.due = today;
    else if (!r && !isHarder(topic) && [...MADE, ...LANGUAGE_TOPICS].includes(id)) state.topics[id] = { stage: 1, due: today, level: 1, run: 0, guess: true };
  }
}
// The points it needs that were not right again since. Until they are, the harder point waits. own: its record
const backTo = (state, topic, own, today) => own && !own.stage && !own.run && (isHarder(topic) || own.level === 1) ? (OFF_MAP[topic] ?? needs(DAILY_INDEX, topic)).filter(id => { const r = ownRecord(state, id); return r && isDue(r, today); }) : [];

// Probably known: what the map says, and for a child who is well into Year 2, all of Foundation and Year 1 in maths.
function knownIn(index, progress) {
  const known = assumed(index, progress), maths = index.topics.filter(t => t.subject === 'maths');
  if (maths.filter(t => t.level >= 2 && isMastered(progress, t.id)).length >= SKIP_LOW) for (const t of maths) if (t.level < 2 && !progress[t.id]) known.add(t.id);
  return known;
}

// Today's practice, as { math, language, made, word, think, dict }. some: one of DAYS or DOORS. New things only where everything needed first is mastered, see map-rules.js.
function plan({ ...state }, today, rng, some) {
  ({ [PLANNING]: state.writing, ...state.topics } = state.topics);
  const size = { math: 0, language: 0, made: 0, think: 0, word: 0, dict: 0, ...some }; // more: may have more picture questions
  const progress = progressOf(state), known = knownIn(DAILY_INDEX, progress), p = state.placement;
  const shown = assumed(DAILY_INDEX, Object.fromEntries(Object.entries(progress).filter(([, r]) => proven(r)))); // something harder that needs it was right again on a later day
  const think = thinkRecords(state), from = state.think.start;
  // The things nobody has practised yet, in learning order. What is not on the map waits for everything before it in its own list.
  const unseen = (kind, ids, records) => {
    const left = ids.filter(id => !records[id]);
    return left.filter((id, i) => { const topic = topicOf({ kind, id }); return topic ? isOpen(DAILY_INDEX, progress, topic, known) : i === 0; });
  };
  // The easiest kind of thinking question is always open, so there is always one. Change from a note needs groups first.
  const thinkOpen = ids => { const open = unseen('think', ids, think); return ids.filter(id => !think[id] && (id === THINK_IDS[0] || open.includes(id) && (id !== 'change' || think.groupsPlus?.stage >= MASTERED))); };
  let longest, turnNow; // see below
  const partsTurn = some.more ? partsNow(state, today) : [];
  const weak = !!some.weak; // then what is asked most in tests, and what most others need, goes first
  const later3 = id => DAILY_INDEX.byId[id] && yearFor(DAILY_INDEX, id) > 2 && !begun(subjectOf(id)) ? ORDER.length : 0; // Year 3 waits until most of Year 2 is learnt, as long as there is something of Year 2 to open
  const rank = id => EARLY.includes(id) ? EARLY.indexOf(id) - EARLY.length : id === longest || id === turnNow ? 0 : ((weak ? SHORT_ORDER : ORDER).indexOf(id) + 1 || ORDER.length + 1) + later3(id);
  const sure = id => known.has(id) || isMastered(progress, id);
  const others = Object.entries(state.topics).filter(([id]) => ON_MAP.has(id) && MADE.includes(id)), past = others.filter(([, r]) => r.level > 1).length;
  const ready = i => sure(i) || state.topics[i] && state.topics[i].stage >= MASTERED;
  const offOpen = id => (OFF_MAP[id] || []).every(ready) && (!LATE.includes(id) || past >= 3 && past * 2 >= others.length);
  const open = id => ON_MAP.has(id) ? isOpen(DAILY_INDEX, progress, id, known) && (ALSO_FIRST[id] || []).every(sure) : offOpen(id);
  const fits = id => mathsLevel(state, id) !== null; // too easy or too hard for this child on every level: it is left out
  const made = MADE.filter(id => !state.topics[id] && open(id) && fits(id));
  const language = LANGUAGE_TOPICS.filter(id => !state.topics[id] && open(id));
  const words = id => ABOUT_WORDS.includes(id), last = Object.keys(state.topics).filter(id => LANGUAGE_TOPICS.includes(id)).at(-1), turn = !(last && words(last)); // records stay in the order they were started
  const { level, records } = state.dict, later = SENTENCES.filter(s => !records[s.id]);
  const sentences = [...later.filter(s => s.level >= level), ...later.filter(s => s.level < level)]; // the ones skipped on the way up come last
  const does = lately(state), met4 = state.log.some(e => e.date === today && e.opened?.some(isHarder)), learnt = t => known.has(t.id) || proven(progress[t.id]) || shown.has(t.id), begun = subject => { const all = YEAR_2.filter(t => t.subject === subject); return all.filter(learnt).length >= all.length * (does.right >= does.of * GOES_WELL ? LEARNT_WELL : LEARNT_FIRST); };
  const noEnglish = state.log.filter(e => e.opened).slice(-2).every(e => e.opened.every(id => subjectOf(id) === 'maths')); // then a new point of English goes ahead of what is due
  const wait = id => isHarder(id) && !progress[id] && (met4 || !begun(subjectOf(id))); // one new Year 4 point a day, and none before most of Year 2 is learnt
  // Sums that were not right in "where to start", while the easier ones were: these come next, and they are open
  const sumsNext = p.done && p.lines.add?.level > 1 ? SUM_RUNGS[p.lines.add.level - 1] : [];
  const lists = {
    think: thinkOpen([...THINK_IDS.slice(from), ...THINK_IDS.slice(0, from)]),
    dict: sentences.filter(s => SENTENCE_TOPIC[s.id] ? isOpen(DAILY_INDEX, progress, SENTENCE_TOPIC[s.id], known) : s.level <= level || later.every(x => x.level >= s.level)).map(s => s.id),
    language: language.filter(id => !sure(id)),
    word: unseen('word', WORD_IDS, state.words),
    made: made.filter(id => !sure(id) && !wait(id)),
    math: [...new Set([...unseen('math', SKILL_IDS, state.math), ...sumsNext.filter(id => !state.math[id])])].filter(id => !wait(SKILL_TOPIC[id])),
  };
  for (const kind in lists) if (!size[kind]) lists[kind] = [];
  // Started before, probably known, or already asked in the check-up: not new.
  const met = new Set([...sumsNext.map(id => SKILL_TOPIC[id]), ...p.notYet.map(id => SKILL_TOPIC[id]), ...p.groupsNotYet.map(g => GROUP_TOPIC[WORD_GROUPS[g][0]]),
    ...Object.entries(p.lines).flatMap(([id, l]) => [...START_LINES[id].rungs.slice(0, l.level).flat(), ...START_LINES[id].topics])]);
  const isNew = topic => topic && !progress[topic] && !known.has(topic) && !met.has(topic);
  // Big and quite new: only on a day that can begin with its small lesson, and then one of them comes first
  const big = topic => some.teach !== undefined && isNew(topic) && !(finishedDays(state.log) > FIRST_AREAS && late.includes(topic)) && !!firstLesson(state, topic), late = some.more ? dueAreas(state).flatMap(a => AREAS[a]) : [];
  lists.made.sort((a, b) => rank(a) - rank(b));
  const teach = some.teach ? ['made', 'math'].flatMap(kind => lists[kind].map(id => ({ kind, id, topic: topicOf({ kind, id }) }))).filter(x => big(x.topic)).sort((a, b) => late.includes(b.topic) - late.includes(a.topic))[0] : null;
  for (const kind of ['made', 'math']) lists[kind] = lists[kind].filter(id => { const topic = topicOf({ kind, id }); return !big(topic) || topic === teach?.topic; });
  // A part of Year 2 that is due: its first point that is open, or the first open one of what that needs. Sums come on language days only.
  // When none is due: a Year 4 point that may begin, every few days, or it would wait until all of Year 3 has begun.
  const had4 = state.log.filter(e => e.done && e.day).slice(1 - YEAR_4_EVERY).some(e => e.opened?.some(isHarder)), next4 = some.more && !had4 ? lists.made.filter(id => isHarder(id) && isNew(id)).sort((a, b) => rank(a) - rank(b)).map(id => ({ kind: 'made', topic: id, id }))[0] : null;
  const stuck = stuckPoints(state, today);
  // Or a part that is due waits for a point that was begun and is not sure yet: that one does not wait behind other questions
  const holds = (some.more ? dueAreas(state) : []).flatMap(a => AREAS[a]).flatMap(id => OFF_MAP[id] ?? needs(DAILY_INDEX, id)).find(id => state.topics[id]?.stage < MASTERED && isDue(state.topics[id], today) && !stuck.has(id) && MADE.includes(id)), held = holds && { kind: 'made', topic: holds, id: holds };
  const must = (some.more ? dueAreas(state) : []).flatMap(a => [...AREAS[a]].sort((x, y) => sure(x) - sure(y)).flatMap(id => open(id) ? [id] : (OFF_MAP[id] ?? needs(DAILY_INDEX, id)).filter(i => !sure(i) && !state.topics[i] && open(i)))).filter(id => !big(id) || id === teach?.topic).sort((a, b) => weak ? rank(a) - rank(b) : 0)
    .map(topic => MADE.includes(topic) ? { kind: 'made', topic, id: topic } : size.math ? { kind: 'math', topic, id: SKILL_IDS.find(id => SKILL_TOPIC[id] === topic) } : null).find(Boolean) ?? held ?? teach ?? next4;
  // Which points may start today: first for a kind of question that has nothing else to ask, then the longest wait, then in the order of useful().
  const paused = pausedPoints(state, today);
  const amount = some.easy ? 1 : shaky(state, today) ? 0 : newTopics(state);
  // The longest wait: the lower year first, then the one whose last needed point began earliest.
  const opened = state.log.flatMap(e => e.opened ?? []), since = id => Math.max(-1, ...needs(DAILY_INDEX, id).map(i => opened.indexOf(i)));
  if (!weak && opened.length % TURN + amount >= TURN) longest = Object.entries(lists).flatMap(([kind, ids]) => ids.map(id => topicOf({ kind, id }))).filter(id => isNew(id) && DAILY_INDEX.byId[id])
    .sort((a, b) => yearFor(DAILY_INDEX, a) - yearFor(DAILY_INDEX, b) || since(a) - since(b) || rank(a) - rank(b))[0];
  // A part that needs most and has its turn: something new of it, when there is something
  turnNow = partsTurn.map(({ has }) => [...lists.made, ...lists.language].filter(id => has(id) && isNew(id) && !isHarder(id)).sort((a, b) => rank(a) - rank(b))[0]).find(Boolean);
  lists.made.sort((a, b) => !progress[a] - !progress[b] || rank(a) - rank(b));
  lists.language.sort((a, b) => (words(b) === turn) - (words(a) === turn) || !progress[a] - !progress[b] || rank(a) - rank(b));
  lists.math.sort((a, b) => sumsNext.includes(b) - sumsNext.includes(a) || rank(SKILL_TOPIC[a]) - rank(SKILL_TOPIC[b]));
  const empty = { think: !Object.keys(think).length, dict: lists.dict.every(id => isNew(topicOf({ kind: 'dict', id }))), language: !language.some(sure) && !LANGUAGE_TOPICS.some(id => state.topics[id]), word: !Object.keys(state.words).length, made: !made.some(sure) && !Object.keys(state.topics).length, math: !Object.keys(state.math).length };
  // One of a kind, and when more may begin a second: English takes one about words and one about grammar.
  const few = (kind, list) => amount < 3 || !['made', 'language'].includes(kind) ? list.slice(0, 1) : kind === 'made' ? mixed(list, amount - 1) : [list[0], list.find(id => words(id) !== words(list[0]))].filter(Boolean);
  // Up to n from the front of the list. After the first, one about something else goes ahead if it is among the next four.
  function mixed(list, n) {
    const about = id => INDEX.byId[id]?.domain, out = [];
    while (out.length < Math.min(n, list.length)) {
      const left = list.filter(id => !out.includes(id));
      out.push(left.slice(0, 4).find(id => !out.some(o => about(o) === about(id))) ?? left[0]);
    }
    return out;
  }
  // Both subjects when there are two or more. When there is only one, the subjects take turns.
  const before = state.log.findLast(e => e.opened)?.opened.map(subjectOf) ?? [];
  const first = Object.keys(lists).flatMap(kind => few(kind, lists[kind]).map((id, i) => ({ must: empty[kind] && !i, topic: topicOf({ kind, id }) }))).filter(x => isNew(x.topic)).map(x => ({ ...x, subject: subjectOf(x.topic) }));
  first.sort((a, b) => b.must - a.must || (a.must ? 0 : amount === 1 && before.every(s => s === a.subject) - before.every(s => s === b.subject) || rank(a.topic) - rank(b.topic)));
  const single = first.filter((x, i) => first.findIndex(y => y.topic === x.topic) === i), step = single.find(x => isHarder(x.topic));
  const due = must && isNew(must.topic) ? [must.topic] : [], rest = bothSubjects(single.filter(x => !isHarder(x.topic) || x === step && !isHarder(must?.topic)), amount).map(x => x.topic);
  if (due.length) rest.sort((a, b) => (subjectOf(a) === 'maths') - (subjectOf(b) === 'maths')); // the one that is due is maths, so English has the next place
  // After four practices in a row with new points of one subject only, the other one goes ahead of everything
  const begins = state.log.filter(e => e.opened?.length).slice(-ONE_SUBJECT).map(e => new Set(e.opened.map(subjectOf))), same = begins.length === ONE_SUBJECT && begins.every(b => b.size === 1 && b.has([...begins[0]][0])) && [...begins[0]][0];
  const other = same && [...lists.language, ...lists.made].find(id => isNew(id) && !isHarder(id) && subjectOf(id) !== same);
  const start = [...new Set([...(other ? [other] : []), ...due, ...rest])].slice(0, amount);
  // What looks known as a whole: one hard question about the last point of it that is open. Right: the others need no lessons of their own, and each is asked once, some days later. Wrong: step by step as always
  const skips = {}, domainOf = id => INDEX.byId[id]?.domain;
  if (some.more && amount >= PACE.most) for (const domain of WHOLE) {
    const begun = Object.keys(progress).filter(id => domainOf(id) === domain), others = lists.made.filter(id => domainOf(id) === domain && isNew(id) && !isHarder(id) && !big(id) && id !== must?.id).sort((a, b) => yearFor(DAILY_INDEX, b) - yearFor(DAILY_INDEX, a) || rank(b) - rank(a));
    if (others.length < 2 || begun.filter(id => isMastered(progress, id)).length < WHOLE_KNOWN || begun.some(id => !progress[id].stage)) continue;
    skips[others[0]] = others.slice(1);
    const at = start.findIndex(id => others.includes(id));
    if (at >= 0) start[at] = others[0]; else if (start.length < amount) start.push(others[0]); else if (!due.includes(start.at(-1))) start[start.length - 1] = others[0];
    if (!start.includes(others[0])) delete skips[others[0]]; else break;
  }
  // More new points need more picture questions, as long as there are pictures left to open. The time stays the same: see startSession
  const more = size.more && lists.made.some(isNew) ? Math.max(0, amount - 2) : 0;
  const may = kind => id => { const topic = topicOf({ kind, id }); return !resting(id, undefined, topic) && (!isNew(topic) || start.includes(topic)); }; // a new kind of question about a point that rests waits with it
  const mix = list => list.map(id => [rng(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]), hard = list => mix(list.slice(0, 5));
  const low = id => INDEX.byId[id]?.level < 2; // Foundation and Year 1: once a harder one is right, only a check when nothing else is due
  // Year 4: at most a third (none next to a long step of writing, there are only a few questions then), and a point that sent the child back waits for the ones before it
  const back = [...MADE.flatMap(id => backTo(state, id, state.topics[id], today)), ...SKILL_IDS.flatMap(id => backTo(state, SKILL_TOPIC[id], state.math[id], today))];
  const ready4 = (id, own) => !backTo(state, id, own, today).length, harder = size.short ? 0 : Math.floor((size.made + 2 * size.math + (size.challenge ?? 0)) * HARDER);
  // A guess that is due comes early, one of each kind a day. The hardest first: when that is right, the easier ones can wait, see settle.
  const guess = (ids, records) => ids.filter(id => records[id]?.guess && !shown.has(id) && records[id].stage && isDue(records[id], today)).slice(-1);
  // What is stuck rests for a day after it was wrong, unless a small lesson about it comes first today.
  const justFound = r => some.easy && !!r?.guess; // found today in "where to start": not again on the same day
  const tired = topic => missesOn(state, topic, today) >= ENOUGH; // a door on the same day
  const wrongLately = new Set(state.log.filter(e => e.date > addDays(today, -2)).flatMap(e => e.wrong ?? []));
  const resting = (id, record, topic = id) => tired(topic) || paused.has(topic) && !some.helps?.includes(id) || stuck.has(topic) && !some.helps?.includes(id) && (wrongLately.has(topic) || !easierFirst(state, topic, today));
  // When all that was begun rests, the ones from longest ago are asked after all: no day without English or pictures
  const awakeOf = (ids, records) => {
    const awake = ids.filter(id => !resting(id, records[id]));
    return awake.some(id => records[id]) ? awake : [...awake, ...ids.filter(id => records[id] && !awake.includes(id) && !tired(id)).sort((a, b) => lastWrong(state, a) < lastWrong(state, b) ? -1 : 1).slice(0, 2)];
  };
  // Behind the door for words there are always enough of them (helps: only Today has it)
  const restful = WORD_IDS.filter(id => !resting(id, state.words[id], WORD_TOPIC[id])), someWords = some.helps || restful.filter(id => state.words[id]).length >= size.word ? restful : WORD_IDS;
  const talk = awakeOf(LANGUAGE_TOPICS, state.topics), awake = SKILL_IDS.filter(id => ready4(SKILL_TOPIC[id], state.math[id]) && !(id === 'within10' && state.math[id]?.stage !== 0 && pastEasy(state)) && !justFound(state.math[id]) && !resting(id, state.math[id], SKILL_TOPIC[id])); // without sums there are still pictures
  // There is one kind of sum a day. A new one goes ahead every second time, or the sums that were guessed would keep it waiting for weeks.
  const newSum = lists.math.filter(may('math')).filter(id => !weak || INDEX.byId[SKILL_TOPIC[id]].level < 3).slice(0, 1), sumWrong = awake.some(id => state.math[id]?.stage === 0 && isDue(state.math[id], today)), sumTurn = languageDays(state) % 2 && !sumWrong;
  // Sums that are only a guess and the last thing that keeps a Year 4 point closed: they do not wait until they are due, or that point would wait for half a year
  const closing = !begun('maths') ? [] : MADE.filter(id => isHarder(id) && !progress[id]).flatMap(id => { const left = needs(DAILY_INDEX, id).filter(i => !proven(progress[i])); return left.every(i => progress[i]?.guess) ? left : []; });
  const checks = (n = 1) => awake.filter(id => state.math[id]?.guess && state.math[id].stage && (closing.includes(SKILL_TOPIC[id]) || isDue(state.math[id], today) && !shown.has(SKILL_TOPIC[id]))).slice(-n);
  const lowCheck = some.more && finishedDays(state.log) % LOW_EVERY === 0 ? made.filter(id => sure(id) && low(id)).slice(0, 1) : [];
  const taughtNow = list => (some.taught ?? []).filter(id => list.includes(id)).slice(0, 1); // the question that follows the lesson of today
  // What was out of sight, and one of the parts that need most: what is not sure yet and due goes first, then what waited longest
  const awakeMade = some.more ? awakeOf(MADE.filter(id => fits(id) && !isHarder(id) && ready4(id, state.topics[id]) && !justFound(state.topics[id])), state.topics).filter(id => asked(state.topics[id])) : [], sight = outOfSight(state, size.short ? addDays(today, -1) : today).filter(id => awakeMade.includes(id)).slice(0, 1);
  const turnOf = ({ has }) => [...awakeMade, ...(some.more ? talk : [])].filter(id => has(id) && asked(state.topics[id])).sort((a, b) => { const [x, y] = [a, b].map(id => state.topics[id]); return isDue(y, today) - isDue(x, today) || (x.stage >= MASTERED) - (y.stage >= MASTERED) || (lastAsked(x) < lastAsked(y) ? -1 : 1); })[0];
  const parts = some.more ? partsTurn.filter(({ has }) => ![...sight, ...start, must?.topic].some(has)).map(turnOf).filter(Boolean).slice(0, 1) : [], keep = new Set([...sight, ...parts]);
  const most = weak ? 1 : Infinity, easiest = list => mix(list).sort((a, b) => (INDEX.byId[SKILL_TOPIC[a] ?? a]?.level ?? 1) - (INDEX.byId[SKILL_TOPIC[b] ?? b]?.level ?? 1)), choose = weak ? (ids, records, rules, today) => pickEasy(ids, records, { ...rules, mix: easiest }, today, languageDays(state) % 2) : pick;
  const math = choose(awake, state.math, { first: [...taughtNow(SKILL_IDS), ...(must?.kind === 'math' && !(weak && sumWrong) && (!isNew(must.topic) || start.includes(must.topic)) ? [must.id] : sumTurn ? newSum : [])], fresh: newSum, size: size.math, mix: hard,
    back: SKILL_IDS.filter(id => back.includes(SKILL_TOPIC[id]) && state.math[id] && state.math[id] === ownRecord(state, SKILL_TOPIC[id])).concat(checks()), few: id => isHarder(SKILL_TOPIC[id]), max: Math.floor(harder / 2) }, today);
  return {
    // other: two guesses in one practice, one sum each
    math, more, stuck, keep, rest: [...new Set(WORD_IDS.map(id => WORD_TOPIC[id]))].filter(topic => resting(topic)), must: other && !start.includes(must?.topic) ? other : must?.id, skips, teach: teach?.topic, other: math.length === 1 && checks().includes(math[0].id) ? checks(2).find(id => id !== math[0].id) : null, isNew: topic => isNew(topic) && !state.topics[topic],
    language: choose(talk, state.topics, { first: [...taughtNow(LANGUAGE_TOPICS), ...(LANGUAGE_TOPICS.includes(other) ? [other] : []), ...(weak ? [] : parts.filter(id => LANGUAGE_TOPICS.includes(id)))], keep: parts.filter(id => LANGUAGE_TOPICS.includes(id)), fresh: few('language', lists.language.filter(may('language'))), confirm: language.filter(sure).sort((a, b) => INDEX.byId[b].level - INDEX.byId[a].level), back: guess(LANGUAGE_TOPICS, state.topics), stuck: id => stuck.has(id), quick: noEnglish, size: size.language, mix }, today),
    made: choose(awakeOf(MADE.filter(id => fits(id) && ready4(id, state.topics[id]) && !justFound(state.topics[id])), state.topics), state.topics, { first: [...taughtNow(MADE), ...(MADE.includes(other) ? [other] : must?.kind === 'made' && (!isNew(must.topic) || start.includes(must.topic)) ? [must.id] : lowCheck), ...(weak ? [] : [...keep].filter(id => MADE.includes(id)))], keep: [...keep].filter(id => MADE.includes(id)), quick: amount >= PACE.most, stuck: id => stuck.has(id), back: [...MADE.filter(id => back.includes(id) && state.topics[id]), ...guess(MADE, state.topics)], few: isHarder, max: harder - 2 * math.filter(x => isHarder(SKILL_TOPIC[x.id])).length, fresh: [...Object.keys(skips), ...lists.made.filter(may('made'))].filter((id, i, all) => all.indexOf(id) === i).slice(0, Math.max(1, size.made - 3, amount - 1)), confirm: made.filter(id => sure(id) && !low(id)).sort((a, b) => INDEX.byId[b].level - INDEX.byId[a].level).slice(0, 1), last: made.filter(id => sure(id) && low(id)), size: size.made + more + sight.length, mix }, today),
    word: pick(someWords, state.words, { fresh: lists.word.filter(may('word')).slice(0, Math.max(2, size.word)), back: WORD_IDS.filter(id => state.words[id]?.guess && isDue(state.words[id], today)).reverse().sort((a, b) => state.words[a].due < state.words[b].due ? -1 : 1).slice(0, weak ? Infinity : 1), quick: !weak, stuck: id => stuck.has(WORD_TOPIC[id]), size: size.word, most, mix: hard }, today),
    think: pick(THINK_IDS.filter(id => !resting(id, think[id], THINK_TOPIC[id])), think, { first: taughtNow(THINK_IDS), fresh: lists.think.filter(may('think')), size: size.think, mix: list => mix(list).sort((a, b) => !think[a].stage - !think[b].stage) }, today), // the ones that wait for a week come last
    dict: size.dict ? pickSentence(state, lists.dict.filter(may('dict')), today) : null,
    sure,
  };
}

// Seconds for a list of questions, by the tables at the top.
function estimate(items) {
  let text = null;
  return items.reduce((n, i) => {
    if (i.example) return n + SECONDS.example;
    if (i.secs) return n + i.secs; // a word done with one hand (SPELLING.extend)
    if (i.minutes) return n + i.minutes * 60; // a lesson, or a step of a text
    if (i.kind === 'quick') return n + QUICK_SUMS.SECONDS;
    if (READ_OUT.SECONDS[i.kind]) return n + READ_OUT.secondsOf(i);
    if (i.kind !== 'read') return n + (SECONDS[i.fix ? 'fix' : i.write ? 'write' : i.kind] ?? SPELLING.SECONDS[i.kind]);
    const { text: whole, ask } = READ_SECONDS[TEXTS[i.id]?.[0] ?? 1], first = text !== i.id;
    text = i.id;
    return n + ask + (first ? whole : 0);
  }, 0);
}

// ---------- A small lesson when something is still wrong on a second day ----------
const lessonList = () => typeof LESSONS === 'undefined' ? [] : LESSONS; // lessons.js comes after this file
const HELP_WITHIN = 14, HELP_FOR = 7; // days: two days with a slip this near to each other, and how long a lesson can help
const slipsOf = ({ sums = [], wrong = [], think }) => [...sums, ...wrong, ...(think && !think.ok ? [think.id] : [])];
// Works from the log alone. A practice of today counts when it is finished. After a lesson, or after the 7 days, it takes two new days.
// A lesson about reading or writing says itself on which days something went wrong (asks): the log knows only the point, not the kind of question. once: one such day is enough.
function canHelp({ helps, id, asks, once }, state, today) {
  const { log, lessons, onlyBefore } = state;
  const last = lessons.findLast(l => l.id === id)?.date ?? '';
  const found = asks ? asks(state).filter(day => day > last && !(day >= onlyBefore)) : log.filter(e => e.date > last && (e.done || e.date < today) && slipsOf(e).some(x => helps.includes(x))).map(e => e.date), days = [...new Set(found)].sort();
  if (once) return days.some(day => today < addDays(day, HELP_WITHIN));
  const again = new Set(log.filter(e => e.date > last && (e.done || e.date < today) && e.fresh?.some(f => !f.ok && (helps.includes(f.id) || helps.includes(SKILL_TOPIC[f.id])))).map(e => e.date)); // wrong, and the question like it was wrong too
  let before = null, until = '';
  for (const day of days) {
    if (day < until) continue;
    if (before && day < addDays(before, HELP_WITHIN) || again.has(day)) { until = addDays(day, HELP_FOR); before = null; } else before = day;
  }
  return today < until;
}
const beforeToday = ({ log, lessons, reading, writing }, today) => ({ reading, writing, onlyBefore: today, log: log.filter(e => e.date < today), lessons: lessons.filter(l => l.date < today) });
// The lesson that Today begins with, if there is one. A text needs most of the time, so on a reading day it waits for the next day.
// Of the lessons that can help with what is still wrong: one that was not passed yet, then the one that helps with most of it.
const LESSON_WEEK = 2, LESSON_AGAIN = 60; // lessons in Today in 7 days, and never two days in a row. The same one twice in 60 days, then a grown-up has to help
const stillWrong = (state, { helps }) => { const all = { ...state.topics, ...state.math, ...thinkRecords(state) }; return helps.filter(id => all[id]?.stage === 0); };
const lessonRests = (state, today) => { const days = state.lessons.map(l => l.date).filter(d => d < today && d > addDays(today, -7)); return days.includes(addDays(today, -1)) || days.length >= LESSON_WEEK; };
function lessonToday(state, today, day) {
  if (day === 'reading' || lessonRests(state, today)) return null;
  const old = beforeToday(state, today), wrote = wroteOn(old).at(-1);
  if (wrote < addDays(today, -WRITE_GAP) && writingDue({ ...state, ...old }, today)) return null; // the writing waited already: now the lesson waits a day
  const passed = l => Number(old.lessons.some(x => x.id === l.id && x.passed)), wrong = l => stillWrong(state, l).length;
  return lessonList().filter(l => canHelp(l, old, today) && wrong(l) && old.lessons.filter(x => x.id === l.id && x.date > addDays(today, -LESSON_AGAIN)).length < 2).sort((a, b) => passed(a) - passed(b) || wrong(b) - wrong(a))[0] ?? null;
}

// Done twice and still wrong: the lesson that a grown-up should do together with the child. Null: none
const lessonForTwo = (state, today) => lessonList().filter(l => state.lessons.filter(x => x.id === l.id && x.date > addDays(today, -LESSON_AGAIN)).length > 1).sort((a, b) => stillWrong(state, b).length - stillWrong(state, a).length).find(l => stillWrong(state, l).length)?.id ?? null;
// Something big that is quite new comes with its small lesson first: a first point of times and shares, fractions or area
const BIG = new Set(['Fractions', 'Multiplication & Division']), AREA = ['mt_y1n0Zwhoca', 'mt_wE7-Gs9ENL'];
const firstLesson = (state, topic) => BIG.has(INDEX.byId[topic]?.domain) || AREA.includes(topic) ? lessonList().find(l => !state.lessons.some(x => x.id === l.id) && l.helps.some(h => h === topic || SKILL_TOPIC[h] === topic)) : null;

// ---------- The one door after Today ----------
// The same all day: only what was there before today counts, so it stays when it is done. A small lesson, then the door that waited longest.
// Writing is a part of Today (writingToday). Only a text against the clock is too long for it: that one is done behind its own door, and one that is not begun waits there for a week.
function nextDoor(state, today) {
  const old = beforeToday(state, today), own = state.log.find(e => e.date === today && e.day), day = own?.day ?? nextDay(state, today), taken = own && day === 'language' && !lessonRests(state, today) && state.lessons.find(l => l.date === today),
    inToday = (taken || lessonToday(state, today, day))?.id; // once it was taken and its question was right, lessonToday has another one or none
  if (toCheck(state, today, 'today') || !state.placement.done && !own) return null; // "where to start" is enough for a day
  const text = state.writing.at(-1);
  if (text?.more?.clock && (!text.date && text.step === 3 || (text.date ?? today) === today && wroteOn(state).includes(today))) return 'write';
  const test = typeof WRITE_BETTER !== 'undefined' && !writingRests(state, today) && WRITE_BETTER.nextWriting(state, today).test, help = lessonList().some(l => l.id !== inToday && canHelp(l, old, today));
  if (test && !(help && struggles(old))) return 'write'; // it waits a week only. A child who has a hard time does the lesson
  if (help) return 'lessons';
  const last = door => old.log.findLast(e => e.door === door && (e.done || e.seconds >= 60))?.date ?? '';
  return Object.keys(DOORS).filter(door => last(door) < addDays(today, -DOOR_REST)).sort((a, b) => last(a) < last(b) ? -1 : last(a) > last(b) ? 1 : 0)[0] ?? null;
}

// ---------- The quiet part at the end of Today: a step of a text, a story, a sentence to write, reading aloud or reading words ----------
const wroteOn = state => state.log.filter(e => e.door === 'write' && e.done).map(e => e.date);
// Today on a day with "where to start"
const easyDay = (state, today) => state.log.some(e => e.kind === 'check' && e.date === today);
function writingRests(state, today) {
  const days = [...new Set(wroteOn(state))], few = days.filter(d => d > addDays(today, -7)).length < WRITE_WEEK;
  return days.at(-1) > addDays(today, few ? 1 - WRITE_GAP : -WRITE_GAP);
}
// A paper of the monthly test takes 20 minutes. Then Today is only five minutes to look at some things again
// Nobody has to do the paper. After two such days without one, Today is as long as ever, until a paper is done.
const BRIEF_DAYS = 2, briefSince = (state, today) => state.log.slice(state.log.findLastIndex(e => e.door === 'exam') + 1).filter(e => e.brief && e.date < today).length;
const examDay = (state, today) => typeof EXAM_BOOK !== 'undefined' && state.placement.done && (EXAM_BOOK.isOn(state, today) && briefSince(state, today) < BRIEF_DAYS || EXAM.PARTS.some(p => state.exam.tests.at(-1)?.parts[p].date === today));
// How the last 6 practices went: { right, of }
const lately = state => state.log.filter(e => e.done && e.of).slice(-6).reduce((n, e) => ({ right: n.right + e.right, of: n.of + e.of }), { right: 0, of: 0 });
const struggles = state => { const { right, of } = lately(state); return right < of * EASY_SHARE; };
// Maths that fits, by the table in maths-grades.js. The easiest questions of all are for a child who cannot do them yet, and what is beyond Year 3 is for a child who gets nearly everything right.
const TOP_SHARE = .92, pastEasy = state => !struggles(state) && (state.placement.lines.add?.level > 1 || MAP.topics.filter(t => t.subject === 'maths' && t.level >= 2 && state.topics[t.id]?.stage >= MASTERED).length >= SKIP_LOW);
const doesTop = state => { const { right, of } = lately(state); return state.log.filter(e => e.done && e.of).length >= 6 && right >= of * TOP_SHARE; };
// Questions like the ones of Year 4 wait until most of the maths of Year 2 is learnt.
const endsYear2 = state => { const all = YEAR_2.filter(t => t.subject === 'maths' && MADE.includes(t.id)); return all.filter(t => state.topics[t.id]?.stage >= MASTERED).length >= all.length * LEARNT_FIRST; };
const mathsLevel = (state, id, level = levelOf(state, { kind: 'made', id })) => { const r = state.topics[id], fit = easy => MATHS_GRADES.fit(id, level, { easy, stretch: doesTop(state), later: !endsYear2(state) }); return fit(r?.stage === 0 && r.run !== -1 || !pastEasy(state)) ?? (r?.stage === 0 ? fit(true) : null); }; // wrong once: again at the same grade. Too easy only after two in a row, or when the point has nothing else
// How long the child really takes for a second of SECONDS: the middle one of the last 5 practices of this kind, or of any kind while there are few. Not known yet: as the table says
const speedOf = (state, day) => {
  const known = state.log.filter(e => e.speed), own = known.filter(e => e.day === day), last = (own.length < 3 ? known : own).slice(-5).map(e => e.speed).sort((a, b) => a - b);
  return last.length < 3 ? 1 : Math.min(1, Math.max(QUICKEST, last[Math.floor(last.length / 2)] * (day === 'reading' ? .9 : .94)));
};
// The next step of a text, when it is time for one
function writingDue(state, today) {
  if (typeof WRITE_BETTER === 'undefined' || !state.placement.done || easyDay(state, today) || examDay(state, today)) return null;
  const text = state.log.findLast(e => e.day); // a text to read that was left in the middle comes again first
  if (text?.day === 'reading' && !text.done && state.reading.now?.got.length) return null;
  if (writingRests(state, today)) return null;
  return WRITE_BETTER.nextWriting(state, today);
}
// The next step of a text, two or three times a week. null: not today, or it is too long for Today
function writingToday(state, today) {
  const step = writingDue(state, today);
  // Too long together with the lesson of today: it waits a day. A lesson does not come on two days in a row
  return step && step.minutes * 60 < MOST_SECONDS && step.minutes * 60 + (!state.lessons.some(l => l.date === today) && lessonToday(state, today, 'language')?.minutes || 0) * 60 <= LIMIT_SECONDS ? step : null;
}
// No sentence to write for some days
const dictationLate = (state, today) => !Object.values(state.dict.records).some(r => r.date > addDays(today, -DICTATION_GAP));
// { seconds, item }. A long text and reading aloud together are a lot, and next to reading aloud there is no time for a sentence that is late: then a story, unless nothing was read aloud for a week
function quietPart(state, today, day, rng) {
  if (easyDay(state, today) || examDay(state, today)) return null;
  const step = writingToday(state, today);
  if (step) return { seconds: step.minutes * 60, item: { kind: 'writing', id: step.id, text: `${step.say}.`, minutes: step.minutes, calm: true } };
  const due = READ_OUT.forToday(state, today, rng), late = dictationLate(state, today), long = day === 'language' ? late : READ_SECONDS[state.reading.now ? TEXTS[state.reading.now.id][0] : state.reading.level].text >= READ_SECONDS[3].text;
  if (!due) return null;
  const item = due.part === 'aloud' && long && Object.values(state.spell.read).some(r => r.date > addDays(today, -6)) ? READ_OUT.item('hear', state, rng) : due.item;
  // The sentence itself is chosen with the rest of the practice
  if (item.kind === 'hear' && day === 'reading' && Object.values(state.spell.heard).some(r => r.date > addDays(today, -6)) && late) return { seconds: SECONDS.dict, item: { kind: 'dict', marks: [null, null, null], calm: true } };
  return { seconds: READ_OUT.secondsOf(item), item: { ...item, calm: true } };
}
const roomFor = seconds => TODAY_SECONDS - seconds;
// The step that Today was waiting for is done, whichever way the child came to it. Gives the questions of that Today, or null
function wroteForToday(state, today) {
  const s = [state.session, state.parked.today].find(s => s?.door === 'today' && s.date === today && s.items[s.pos]?.kind === 'writing');
  if (!s) return null;
  openDoor(state, today);
  next(state, today);
  return s.items;
}

// The day after a finished reading day is a language day, and the other way round. A day with writing has no text to read, and neither has an easy one.
// So is a day with a small lesson: something that was wrong twice does not wait, unless the last two days were language days already
const lessonSoon = (state, today) => state.placement.done && lessonToday(state, today, 'language') && state.log.filter(e => e.done && e.day).slice(-2).some(e => e.day === 'reading');
const nextDay = (state, today) => easyDay(state, today) || examDay(state, today) || writingToday(state, today) || lessonSoon(state, today) || state.log.findLast(e => e.done && e.day)?.day === 'reading' ? 'language' : 'reading';

// A text of the child's level that is not read yet, else of the nearest level. When all are read: the one from longest ago. Texts of level 4 wait until the child is there.
// The ones of level 5 are a challenge for a child who reads level 4 well: 3 of the last 4 texts were good. Then every second new text is one of them, but not in Today when the child has a hard time: that day everything is easier. The child's own level stays 4, so a hard one that goes wrong never sends the child down.
const steadyReader = ({ level, recent = [] }) => level === 4 && recent.filter(r => r === 2).length > 2;
const openTexts = reading => Object.keys(TEXTS).filter(id => TEXTS[id][0] < 4 || reading.level === 4 && (TEXTS[id][0] === 4 || steadyReader(reading)));
function nextText(state, rng) {
  const { reading, session } = state, { texts } = reading, hard = steadyReader(reading) && Object.keys(texts).length % 2 && !(session?.door === 'today' && struggles(state)), ids = openTexts(reading), left = ids.filter(id => !texts[id]), level = hard ? 5 : reading.level, away = id => Math.abs(TEXTS[id][0] - level) + (TEXTS[id][0] > level ? .5 : 0);
  if (!left.length) return ids.reduce((a, b) => texts[b].date < texts[a].date ? b : a);
  // A text that asks about a point of reading that never came yet goes first: some points are in a few texts only
  const near = Math.min(...left.map(away)), all = left.filter(id => away(id) === near), asksNew = id => Array.from({ length: TEXTS[id][1] }, (_, n) => readQuestion({ id, n, seed: 0 }).topic).some(topic => !state.topics[topic]);
  const some = all.some(asksNew) ? all.filter(asksNew) : all;
  return some[Math.floor(rng() * some.length)];
}
const readQuestion = ({ id, n, seed }) => READING.one(id, n, repeatable(seed + n));
// How many questions one sitting has. A text can have more: then now.asks says which ones. A text that was begun before there were more has no asks, and goes on with the first ones.
const textSize = id => Math.min(TEXTS[id][0] + 4, 7);
const textAsks = ({ id, asks }) => asks ?? Array.from({ length: textSize(id) }, (_, n) => n);
// The questions of the text of today, from where the child stopped.
function readItems(state, rng) {
  if (!state.reading.now) { const id = nextText(state, rng); state.reading.now = { id, seed: Math.floor(rng() * 1e9), got: [], asks: READING.sitting(id, textSize(id), rng) }; }
  const { now } = state.reading, { id, seed, got, missed } = now;
  return textAsks(now).map((n, at, { length: of }) => {
    const { topic, kind } = readQuestion({ id, n, seed });
    return { kind: 'read', id, n, at, of, seed, topic, about: kind, ...(missed !== undefined && at === got.length - 1 ? { ok: false, missed } : {}) };
  }).slice(missed === undefined ? got.length : got.length - 1);
}

// Opens a door: what was left there today goes on, else something new. What is on the screen now waits behind its own door.
function openDoor(state, today, door = 'today', rng = Math.random) {
  if (state.session?.date === today && state.session.door === door) return;
  if (state.session) state.parked[state.session.door] = state.session;
  const { [door]: own, ...others } = state.parked;
  state.parked = others;
  state.session = own?.date === today ? own : null;
  if (!state.session) { startSession(state, today, rng, door); return; }
  // The text may have been read on behind another door
  const { items, pos } = state.session, { now } = state.reading, left = items.slice(pos), text = left.find(i => i.kind === 'read');
  if (text && state.session.kind === 'practice') {
    items.splice(pos, left.length, ...(now && now.id === text.id ? readItems(state, rng) : []), ...left.filter(i => i.kind !== 'read'));
    if (pos === items.length) { entryOf(state).done = true; state.session = null; startSession(state, today, rng, door); }
  }
}

// "Where to start" comes in two halves, on two days. After the first half today goes on like any other day.
const toCheck = (state, today, door) => door === 'today' && !state.placement.done && !state.log.some(e => e.kind === 'check' && e.done && e.date === today);

// On language days a thinking question and the challenge question take turns: the one that was asked longest ago. Not while catching up
const thinkTurn = (state, today) => !catchingUp(state, today) && (state.log.findLast(e => e.think)?.date ?? '') < Object.values(state.challenge.kinds).reduce((d, r) => r.date > d ? r.date : d, '');
const languageDays = state => state.log.filter(e => e.done && e.day === 'language').length;
// before: seconds of "where to start" just now, when this goes on right after it
function startSession(state, today, rng = Math.random, door = 'today', before = 0) {
  const check = toCheck(state, today, door), items = [], day = check || door !== 'today' ? null : nextDay(state, today), exam = day && examDay(state, today), easy = day && (easyDay(state, today) || exam), weak = day && !easy && struggles(state), quiet = day && quietPart(state, today, day, rng), room = exam ? EXAM_SECONDS : easy ? Math.min(EASY_SECONDS, TODAY_SECONDS - before) : roomFor(quiet?.seconds ?? 0), speed = !day || easy ? 1 : speedOf(state, day);
  let space = room / speed; // what fits into it, in seconds of SECONDS
  const levelFor = item => { const n = levelOf(state, item), level = weak ? Math.max(1, Math.min(n - 1, 2)) : n; return mathsLevel(state, item.id, level) ?? level; }; // a hard time: everything one level easier
  const size = { ...(exam ? EXAM_SIZE : easy ? EASY : DAYS[day] ?? DOORS[door]) };
  if (day && !easy) size.challenge = puzzlesToday(state, today);
  if (weak) Object.assign(size, { language: 2, made: 4, ...(size.math && { math: 2 }) }); // more sums and pictures that the child can do
  if (quiet?.item.kind === 'writing') size.dict = 0;
  if (quiet?.item.kind === 'dict') size.dict = 1;
  state.log.push({ date: today, seconds: 0, done: false, kind: check ? 'check' : 'practice', ...(day && { day }), ...(exam && { brief: true }), ...(door !== 'today' && { door }) });
  state.session = { date: today, door, kind: check ? 'check' : 'practice', pos: 0, items, at: state.log.length - 1, ...(day && { room, space }) }; // room: seconds for the questions before the quiet part, by the clock. space: the same by the table SECONDS, for a child as quick as this one
  const plenty = day ? Math.floor((space - room) / 60) : 0; // minutes for more questions: four for maths, then one for English
  const top = plenty > 0 && (r => r.right >= r.of * .85)(lately(state));
  if (plenty > 0) { size.made += Math.ceil(plenty * 4 / 5); size.language += Math.max(Number(top), Math.floor(plenty * .2)); }
  if (check) {
    if (!START_ORDER.slice(0, 5).every(id => lineDone(state.placement, id))) state.session.half = true;
    items.push(placementItem(state, rng));
    return;
  }
  const turn = day === 'language' && !easy && thinkTurn(state, today);
  if (turn) size.challenge = 0;
  const puzzles = size.challenge ? pickChallenges(state, today, size.challenge, door !== 'today', rng) : [];
  if (day === 'language' && !turn) size.think = 0;
  if (day) { dropGuesses(state, today); easierOnes(state, today); }
  let lesson = day && !easy && !state.lessons.some(l => l.date === today) && lessonToday(state, today, day);
  const teach = !lesson && day === 'language' && !easy && !state.lessons.some(l => l.date === today) && !lessonRests(state, today) && (quiet?.seconds ?? 0) <= 5 * 60; // something big may begin, with its lesson
  const chosen = plan(state, today, rng, day ? { ...size, helps: lesson ? lesson.helps : [], taught: lesson ? stillWrong(state, lesson) : [], ...(!puzzles.length && !easy && { think: 1 }), more: !easy, easy, weak, teach, short: room < QUESTIONS_KEEP } : size), { more } = chosen;
  if (day) passEasy(state, today); // for the plan of the next day
  state.session.rest = chosen.rest; // groups of words that rest, for SPELLING.extend
  if (day === 'reading' || door === 'reading') items.push(...readItems(state, rng));
  if (teach && chosen.teach && [...chosen.made, ...chosen.math.map(x => ({ id: SKILL_TOPIC[x.id] }))].some(x => x.id === chosen.teach)) lesson = { ...firstLesson(state, chosen.teach), helps: [chosen.teach, ...SKILL_IDS.filter(id => SKILL_TOPIC[id] === chosen.teach)] };
  // Three lines of the text read aloud after it, when Today does not end with reading aloud. On three of four days without a text: a few lines with two questions
  const lines = day === 'reading' && quiet?.item.kind !== 'aloud' && READ_OUT.linesAfter(state.reading.now.id, state), short = day === 'language' && !easy && room >= QUESTIONS_KEEP * .9 && languageDays(state) % SHORT_REST !== SHORT_REST - 1 && READING.shortItem(state, rng);
  if (lines) items.push(lines.item);
  if (short) items.push(short);

  // A lesson and reading aloud take as long for a quick child as for a slow one
  const same = (lesson ? lesson.minutes * 60 : 0) + (lines ? lines.seconds : 0);
  if (day) space = state.session.space = same + (room - same) / speed;
  if (size.language) state.said = addSentences(state, items, chosen, size.language, rng, levelFor);
  const made = chosen.made.filter((x, i) => door === 'maths' || !x.fill || i < size.made - 1);
  for (let i = 0; made.length && made.length < (door === 'maths' ? size.made : 2); i++) made.push({ ...(made.filter(x => !chosen.stuck.has(x.id))[i] ?? made[i]), fill: true }); // two questions about the same thing
  for (const { id, fill } of made) {
    let q;
    for (let i = 0; i < 80 && (!q || items.some(x => x.text === q.text && (i < 50 || x.picture === q.picture))); i++) q = makeQuestion(id, chosen.skips[id] ? mathsLevel(state, id, Math.min(3, topLevel(id))) ?? 1 : levelFor({ kind: 'made', id }), rng); // some always ask in the same words: then another picture
    items.push({ kind: 'made', id, fill, ...(!state.topics[id] && chosen.sure(id) ? { confirm: true } : {}), ...(chosen.skips[id] && { skips: chosen.skips[id] }), ...q });
  }
  // Ten quick sums: on every day with a text, and on two of three others, so at least four times a week. They take the time of the sums that are not due yet. Behind the door Picture maths they come first (at the end). Their own draw, so the other questions stay as they are
  const quick = (day && !easy && !exam && (day === 'reading' || Date.parse(today) / 864e5 % 3) || door === 'maths') && QUICK_SUMS.forToday(state, today, repeatable(Date.parse(today) / 864e5));
  if (quick && day) items.push(quick);
  // A language day begins with a picture. Sums come late, listening comes last.
  if (day === 'language') { const first = items.findIndex(i => i.kind === 'made'); if (first > 0) items.unshift(...items.splice(first, 1)); }
  for (const id of puzzles) items.push({ kind: 'challenge', id, ...CHALLENGE.KINDS.find(k => k.id === id).make(rng) });
  const spared = x => quick && day && x.id !== chosen.must && (state.math[x.id]?.stage ?? 0) >= MASTERED; // a sum that the child knows: not at all when it is not due, else once and not twice
  for (const { id, fill } of chosen.math.filter(x => !(spared(x) && x.fill))) {
    const make = SKILLS.find(s => s.id === id).make;
    if (chosen.other) { for (const x of [id, chosen.other]) items.push({ kind: 'math', id: x, last: true, one: true, ...SKILLS.find(s => s.id === x).make(rng) }); continue; }
    if (spared({ id })) { items.push({ kind: 'math', id, last: true, one: true, ...make(rng) }); continue; }
    const first = make(rng);
    let second;
    do second = make(rng); while (second.text === first.text);
    items.push({ kind: 'math', id, fill, ...first }, { kind: 'math', id, fill, last: true, ...second });
  }
  for (const { id } of chosen.think) items.push({ kind: 'think', id, ...MATHS_STORIES.think(id, rng) });
  for (const { id, fill } of chosen.word) items.push({ kind: 'word', id, fill, last: true });
  if (quiet?.item.kind === 'dict') { if (chosen.dict) quiet.item.id = chosen.dict; else quiet.item = { ...READ_OUT.item('hear', state, rng), calm: true }; } // no sentence yet: a story after all
  else if (chosen.dict) items.push({ kind: 'dict', id: chosen.dict, marks: [null, null, null] });
  addExamples(state, items, chosen, rng);
  if (lesson) addLesson(state, items, lesson, space);
  // Too long: what goes first and what stays longest is the order of the drops below, and in words in docs/plan.md.
  const long = list => estimate(list) > (day ? space : LIMIT_SECONDS) - (day && list.some(i => i.kind === 'word') ? SOUND_SECONDS + (plenty > 0 ? 60 : 0) : 0);
  // With a lesson, addLesson has made it short enough.
  const drop = f => { if (!lesson && long(items)) for (const x of items.filter(f)) items.splice(items.indexOf(x), 1); };
  // When there are more picture questions than usual, sums that are not due make room, then a second English question about the same point, then the third word for one that is new, if that is enough. If not, one picture question less.
  const real = kind => items.filter(i => i.kind === kind && !i.example), spare = real('math').filter(i => i.fill), twiceEnglish = real('language').slice(top ? 4 : 2).filter(i => i.fill);
  // The picture question that goes: the last one that was not wrong, one that is not new before a new one. It is not due as a part of Year 2 and has nothing to do with the lesson of today. When there is none, one that is stuck
  const spareMade = () => { const made = real('made').filter(i => i.id !== chosen.must && !chosen.keep.has(i.id) && !lesson?.helps?.includes(i.id)); return made.findLast(i => state.topics[i.id]?.stage > 0) ?? made.findLast(i => state.topics[i.id]?.stage !== 0) ?? made.findLast(i => chosen.stuck.has(i.id)) ?? real('made').at(-1); };
  while (more && real('made').length > 2) {
    const fits = [[], spare, [...spare, ...twiceEnglish], [...spare, ...twiceEnglish, ...(real('made').some(i => !state.topics[i.id]) ? real('word').slice(2) : [])]].map(out => items.filter(i => !out.includes(i))).find(list => !long(list));
    if (fits) { items.splice(0, items.length, ...fits); break; }
    const x = spareMade(), at = items.indexOf(x), n = items[at - 1]?.example ? 1 : 0;
    items.splice(at - n, 1 + n);
  }
  // A text with mistakes takes as long as four questions: at most one other English question stays
  if (items.some(i => i.fix && !i.example)) { const two = real('language').filter(i => !i.fix).slice(top ? 2 : 1); drop(i => two.includes(i) || i.example && two.includes(items[items.indexOf(i) + 1])); }
  const third = real('made').length > 2 ? spareMade() : null;
  drop(i => i === third || i.example && items[items.indexOf(i) + 1] === third);
  // What was right before goes first, then what is new, then what was wrong
  const kept = i => (i.kind === 'word' ? state.words : state.topics)[i.id], again = i => i.id === chosen.must || chosen.keep.has(i.id) && !i.fill ? 0 : kept(i)?.stage > 0 || i.fill ? 2 : kept(i) ? 0 : 1;
  // The text of the week (language-mix.js) is not counted: it stays next to them
  const few = (kind, n) => { for (const x of real(kind).filter(i => !i.weekly || !n).sort((a, b) => again(a) - again(b)).slice(n).reverse()) drop(i => i === x || i.example && items[items.indexOf(i) + 1] === x); };
  const [thought] = real('think');
  drop(i => i.example && i.kind === 'think');
  const wrongWord = Number(real('word').some(i => state.words[i.id]?.stage === 0)); // one word that was wrong keeps its place
  // Next to a text two pictures, two sums and the quick sums stay as long as they can
  if (day === 'reading') for (const [kind, n] of [['challenge', 0], ['lines', 0], ...(plenty > 0 ? [['made', 4]] : []), ['word', 2], ['language', top ? 4 : 2], ['word', 1], ['think', 0], ['made', 2], ['word', wrongWord], ['language', 1]]) few(kind, n);
  drop(i => i.kind === 'math' && i.fill && i.id !== chosen.must);
  if (day) { few('language', top ? 4 : 3); if (!weak) few('word', 2); }
  const english = real('language').sort((a, b) => again(a) - again(b)).slice(0, 1).flatMap(i => items[items.indexOf(i) - 1]?.example ? [items[items.indexOf(i) - 1], i] : [i]);
  if (day) {
    for (const [kind, n] of [['made', 4], ['word', 2], ['word', 1]]) few(kind, n);
    for (const x of real('made').slice(1).filter(i => i.fill).reverse()) drop(i => i === x); // one more about something known goes before the thinking question
    few('made', weak ? 1 : 3);
  }
  drop(i => day && i.kind === 'word' && !(state.words[i.id] && isDue(state.words[i.id], today)));
  const { right, of } = lately(state), strong = day === 'language' && right >= of * STRONG; // then the hard question stays longer than a second picture and a second question about English
  if (strong) { for (const [kind, n] of [['word', 1], ['made', 2], ['word', wrongWord], ['language', top ? 3 : 2], ['think', 0]]) few(kind, n); drop(i => i.kind === 'math' && state.math[i.id]?.stage !== 0 && i.id !== chosen.must); few('made', 1); }
  drop(i => i.kind === 'think' && thinkRecords(state)[i.id]?.stage !== 0);
  drop(i => i.kind === 'math' && state.math[i.id]?.stage !== 0 && i.id !== chosen.must); // what was wrong, or a sum of a part of Year 2 that is due, stays longest
  if (day) few('made', 2);
  if (day) for (const [kind, n] of [['math', 0], ...(weak ? [['dict', 0], ['challenge', 0]] : [['challenge', 0], ['made', 1], ['dict', 0]]), ['word', 0], ['language', 1], ['quick', 0], ['lines', 0], ['think', 0], ['language', 0]]) few(kind, n);
  // What went after the thinking question may have made room for it
  if (day && thought && !items.includes(thought) && !long([...items, thought])) { const at = items.findIndex(i => ['word', 'dict'].includes(i.kind)); items.splice(at < 0 ? items.length : at, 0, thought); }
  // Next to one of the longest texts, reading aloud leaves no time for any English question: then the question stays and a story ends this day. Reading aloud comes the next day
  if (day === 'reading' && quiet?.item.kind === 'aloud' && english.length && !real('language').length) { const at = items.findIndex(i => ['word', 'dict'].includes(i.kind)); items.splice(at < 0 ? items.length : at, 0, ...english); quiet.item = { ...READ_OUT.item('hear', state, rng), calm: true }; const now = roomFor(READ_OUT.secondsOf(quiet.item)); state.session.space += (now - state.session.room) / speed; state.session.room = now; }
  if (quiet) items.push(quiet.item);
  // The day got shorter, and Year 4 would be more than a third of it: one sum of it and not two
  const asked = items.filter(i => !i.example), four = asked.filter(i => isHarder(topicOf(i))), sums = four.filter(i => i.kind === 'math');
  if (day && sums.length === 2 && four.length > asked.length / 3) { items.splice(items.indexOf(sums[0]), 1); sums[1].one = true; }
  LANGUAGE_TYPE.writeSome(items); // two or three English questions with something to write, not only to choose
  // When fewer can be written: other sentences about the same points. The third only when there is time for it
  const chosenOnes = () => items.filter(i => i.kind === 'language' && !i.example && !i.type && !i.write && !i.weekly), written = () => items.filter(i => i.kind === 'language' && !i.example && (i.type || i.write)).length;
  for (let n = 0; n < 9 && day && written() < 3 && chosenOnes().length; n++) {
    const old = chosenOnes()[n % chosenOnes().length], q = makeLanguage(old.id, old.level, rng, new Set([...items.flatMap(i => i.keys ?? []), ...dictated(chosen), ...state.said]), chosen.word.map(w => w.id));
    if (!q) continue;
    const { kind, id, fill, confirm, skips } = old, now = { kind, id, fill, ...(confirm && { confirm }), ...(skips && { skips }), ...q };
    LANGUAGE_TYPE.writeSome([now]);
    if ((now.type || now.write) && (written() < 2 || !long(items.map(i => i === old ? now : i)))) { items[items.indexOf(old)] = now; state.said = [...state.said, ...q.keys].slice(-REMEMBER); }
  }
  MATHS_SITTING.tidy(state, items);
  if (day && !easy) addReason(state, items, today);
  // Still too much Year 4, after a day behind the doors: its last pictures wait
  for (const x of day ? items.filter(i => i.kind === 'made' && !i.example && isHarder(i.id)).slice(1).reverse() : []) {
    const own = items.filter(i => !i.example && !i.extra), at = items.indexOf(x), n = items[at - 1]?.example ? 1 : 0;
    if (own.filter(i => isHarder(topicOf(i))).length > own.length * HARDER) items.splice(at - n, 1 + n);
  }
  if (quick && !day) items.unshift(quick);
  const opened = [...new Set(items.filter(i => !i.extra && !['read', 'short', 'challenge', 'lesson'].includes(i.kind) && (!i.calm || i.kind === 'dict')).map(topicOf).filter(topic => topic && chosen.isNew(topic)))];
  if (opened.length) entryOf(state).opened = opened;
}

// Once a week: which sentence says why? It takes the place of two sums or a picture question that the child knows and that only come for a check. None there: of a picture question that was right the last time. That one stays due and comes on another day, so nothing else gets less time. None of these: the question waits a day.
function addReason(state, items, today) {
  const sums = items.filter(i => i.kind === 'math' && !i.extra && !i.example && !i.one && state.math[i.id]?.stage >= KNOWN), pair = sums.filter(i => i.id === sums.at(-1).id);
  const waits = items.filter(i => MATHS_SITTING.canWait(state, i)), one = waits.findLast(i => state.topics[i.id].stage >= KNOWN) ?? waits.at(-1), out = pair.length === 2 ? pair : one ? [one] : [];
  const q = out.length && !items.some(i => i.kind === 'lesson') && MATHS_REASONS.item(state, today, repeatable(Date.parse(today) / 864e5)); // the questions after a lesson belong to it
  if (q && !stuckPoints(state, today).has(q.id) && estimate([...items.filter(i => !out.includes(i) && !i.calm), q]) <= (state.session.space ?? LIMIT_SECONDS)) items.splice(items.indexOf(out[0]), out.length, q); // no time for it, or it is about something that is stuck: it waits a day too
}

// Something was wrong on two days: today it is taught in another way first, and then asked. The rest makes room, the most important last.
function addLesson(state, items, { id, minutes, helps }, room) {
  const own = items.filter(i => helps.includes(i.id) && ['math', 'think', 'made', 'language'].includes(i.kind) && !i.example), first = own.filter(i => i.id === own[0]?.id), rest = items.filter(i => !first.includes(i) && !(i.example && i.id === first[0]?.id));
  items.splice(0, items.length, { kind: 'lesson', id, minutes }, ...first, ...rest);
  const spare = [i => i.kind === 'challenge', i => i.kind === 'think', i => i.kind === 'made', i => i.kind === 'word', i => i.kind === 'math', i => i.kind === 'dict', i => i.kind === 'language'];
  for (const f of spare) while (estimate(items) > room) {
    const x = items.findLast(i => f(i) && !i.example && !first.includes(i));
    if (!x) break;
    const at = items.indexOf(x), n = items[at - 1] && (items[at - 1].example || x.kind === 'math' && items[at - 1].id === x.id) ? 1 : 0; // sums come in twos
    items.splice(at - n, 1 + n);
  }
}

// The sentences that are read out today
const dictated = ({ word, dict }) => [...word.map(w => WORDS[w.id]), ...(dict ? [SENTENCES.find(s => s.id === dict).text] : [])];

const FIX_DAYS = 2, CLUES = 'mt_6-MYToNZ39'; // days between two texts with mistakes, so that two come in most weeks. Next to a reading text it waits longer: there is no time for both. What a word means, from the rest of the sentence
// Questions about English. No sentence comes twice in a day, not in the dictation either, and the last ones wait a while.
function addSentences(state, items, chosen, size, rng, levelFor) {
  const topics = LANGUAGE_MIX.mix(state, chosen, size, state.session.date, state.session.door, addDays, entryOf(state)?.day === 'reading' ? 9 : FIX_DAYS), spoken = chosen.word.map(w => w.id), today = dictated(chosen);
  const twice = topics.filter(t => !chosen.stuck.has(t.id)); // what is stuck comes once
  for (let i = 0; topics.length && topics.length < size; i++) topics.push({ id: (twice.length ? twice : topics)[i % (twice.length || topics.length)].id, fill: true });
  const echo = new Set(state.echo || []);
  let said = state.said;
  for (const { id, fill, weekly } of topics) {
    const level = levelFor({ kind: 'language', id }), prior = said.filter(k => !echo.has(k));
    // The extra question's sentences are kept out of this draw. A later one, from its own numbers, takes their place.
    // A new word that was met on another day comes in its second sentence first
    let q = (id === CLUES ? LANGUAGE_AGAIN.next(rng, said, today) : null) ?? makeLanguage(id, level, rng, new Set([...today, ...prior]), spoken) ?? makeLanguage(id, level, rng, new Set(today), spoken);
    if (q?.keys?.some(k => echo.has(k))) q = otherSentence(id, level, q, new Set([...today, ...said]), spoken) || q;
    if (!q) continue;
    items.push({ kind: 'language', id, fill, ...(weekly && { weekly }), ...(!state.topics[id] && chosen.sure(id) && !items.some(i => i.id === id) ? { confirm: true } : {}), ...q });
    today.push(...q.keys);
    said = [...said, ...q.keys].slice(-REMEMBER);
  }
  state.echo = (state.echo || []).filter(k => said.includes(k));
  return said;
}

// Another sentence for the same point, when the draw landed on the question that followed a mistake. Its own numbers.
function otherSentence(id, level, q, banned, spoken) {
  let s = level;
  for (const k of q.keys) for (let i = 0; i < k.length; i++) s = Math.imul(s ^ k.charCodeAt(i), 0x5bd1e995);
  const alt = repeatable(s);
  for (let n = 0; n < 30; n++) {
    const next = makeLanguage(id, level, alt, banned, spoken);
    if (next && !next.keys.some(k => banned.has(k))) return next;
  }
}

// "Look how this one is done": before the first picture or English question about a point that is new, and before the first question
// of a line that was not right at the start (two of those in a practice at most).
function addExamples(state, items, chosen, rng) {
  const shown = new Set();
  let left = 2;
  for (const item of [...items]) {
    const line = state.placement.lines[lineOf(item)], fresh = ['made', 'language'].includes(item.kind) && !state.topics[item.id] && !shown.has(item.id);
    const hard = ['made', 'language', 'math'].includes(item.kind) && chosen.stuck.has(topicOf(item)) && (item.kind !== 'math' || state.math[item.id]?.stage === 0) && !shown.has(item.id); // wrong on two days: shown again before it is asked
    if (!fresh && !hard && !(left && line?.example)) continue;
    const { id, kind } = item, used = new Set([...items.flatMap(i => i.keys ?? []), ...dictated(chosen)]);
    let q;
    for (let i = 0; i < 50 && (!q || items.some(x => x.text === q.text && !x.keys)); i++) q = kind === 'math' ? SKILLS.find(s => s.id === id).make(rng) : kind === 'think' ? MATHS_STORIES.think(id, rng)
      : kind === 'made' ? makeQuestion(id, item.level, rng) : makeLanguage(id, item.level, rng, used, chosen.word.map(w => w.id));
    if (!fresh && !hard) left--;
    if (line) line.example = false;
    if (!q) continue;
    shown.add(id);
    items.splice(items.indexOf(item), 0, { kind, id, ...q, example: true, ok: true, given: q.answer });
  }
}

// ---------- Enough of one point for today ----------
// Wrong twice on one day, the question that follows a mistake counts too: the point does not come again on that day, not behind a door either.
const ENOUGH = 2, ONE_POINT = new Set(['made', 'language', 'math', 'word', 'think']);
function missesOn(state, topic, day) {
  const now = state.session && entryOf(state), own = i => ONE_POINT.has(i.kind) && topicOf(i) === topic;
  return state.log.filter(e => e.date === day && e !== now).reduce((n, e) => n + Number((e.wrong ?? []).includes(topic)) + (e.fresh ?? []).filter(f => !f.ok && own(f)).length, 0)
    + (now?.date === day ? state.session.items.filter(i => own(i) && i.ok === false && !i.extra).length : 0);
}
const enoughToday = (state, item) => ONE_POINT.has(item.kind) && missesOn(state, topicOf(item), state.session.date) >= ENOUGH;
// What is left about it in this practice becomes a question of the same kind about something that was right the last time, the easiest first (not what stepBack put there a moment ago: it was never shown). A sum that stands in changes no record. Behind a door with nothing to take its place it stays: the child asked for this kind, and a door has 5 questions
function changeRest(state, item) {
  const { items, pos, door } = state.session, stays = door !== 'today', topic = topicOf(item), year = id => INDEX.byId[SKILL_TOPIC[id] ?? id]?.level ?? 1;
  const rng = repeatable(pos * 31 + items.length + Date.parse(state.session.date) / 864e5);
  for (const x of items.slice(pos + 1).filter(i => ONE_POINT.has(i.kind) && topicOf(i) === topic && !i.extra)) {
    if (['word', 'think'].includes(x.kind)) { if (!stays) items.splice(items.indexOf(x), 1); continue; }
    const [known, records] = x.kind === 'math' ? [SKILL_IDS, state.math] : [x.kind === 'made' ? MADE : LANGUAGE_TOPICS, state.topics];
    const id = x.example ? null : known.filter(id => records[id]?.stage > 0 && !(records[id].guess && records[id].due === state.session.date) && (x.kind === 'made' ? mathsLevel(state, id) !== null : id !== 'within10' || !pastEasy(state)) && !items.some(i => i.id === id) && !pausedOrStuckWeek(state, id, state.session.date)).map(id => [rng(), id]).sort((a, b) => year(a[1]) - year(b[1]) || a[0] - b[0])[0]?.[1], level = id && (x.kind === 'made' ? mathsLevel(state, id) : levelOf(state, { kind: x.kind, id }));
    const q = id && (x.kind === 'math' ? { extra: true, ...SKILLS.find(s => s.id === id).make(rng) } : { fill: true, ...(x.kind === 'made' ? makeQuestion(id, level, rng) : makeLanguage(id, level, rng, new Set([...items.flatMap(i => i.keys ?? []), ...state.said]), items.filter(i => i.kind === 'word').map(i => i.id))) });
    if (q?.text || !stays) items.splice(items.indexOf(x), 1, ...(q?.text ? [{ kind: x.kind, id, ...q }] : []));
  }
}

// ---------- Recording answers ----------
// Record the first answer to the current question. The one that follows a mistake (item.again) is kept for the parent page only.
function record(state, ok, today) {
  const item = state.session.items[state.session.pos], first = item.ok === undefined;
  recordAnswer(state, ok, today);
  if (first && !ok && !item.extra && enoughToday(state, item)) changeRest(state, item);
}
function recordAnswer(state, ok, today) {
  const { items, pos, kind } = state.session, item = items[pos], entry = entryOf(state);
  if (item.ok !== undefined) return;
  item.ok = ok;
  if (item.reason) MATHS_REASONS.note(state, item.reason, today);
  if (item.extra) return; // one more sum, only for practice (maths-sitting.js), or the question of the week about why (maths-reasons.js)
  if (item.again) { entry.fresh = [...(entry.fresh || []), { kind: item.kind, id: item.id, ok }]; return; }
  if (kind === 'practice') tuneLine(state, item, today);
  if (kind === 'practice' && item.kind !== 'challenge') { entry.of = (entry.of ?? 0) + 1; entry.right = (entry.right ?? 0) + ok; } // challenge questions are meant to be hard
  if (kind === 'check') recordPlacement(state, item, today);
  else if (item.kind === 'think') { entry.think = { id: item.id, ok }; recordThink(state, item.id, ok); }
  else if (item.kind === 'challenge') recordChallenge(state, item, today);
  else if (item.kind === 'dict') { recordSentence(state.dict, item.id, ok, today); entry.dict = { id: item.id, marks: item.marks }; }
  else if (item.kind === 'made' || item.kind === 'language') { recordMade(state, item, today); if (item.kind === 'made' && item.text) MATHS_SITTING.asked(state, item, today); }
  else if (item.kind === 'read') recordRead(state, item, today);
  else if (item.kind === 'short') recordShort(state, item, today);
  else {
    const before = items.slice(0, pos).findLast(x => !x.again); // the question after a mistake sits between the two sums
    recordReview(state, item.kind === 'math' ? state.math : state.words, item, before, today, neverWrong(state, SKILL_TOPIC[item.id]));
    if (item.kind === 'math' && !ok && item.last && !item.one && before && !before.ok) stepBack(state, SKILL_TOPIC[item.id], today);
  }
  const topic = topicOf(item);
  if (kind === 'practice' && !ok && item.kind === 'math') entry.sums = [...new Set([...(entry.sums || []), item.id])]; // which sums, for the Lessons door. It changes no practice
  if (kind === 'practice' && !ok && topic) entry.wrong = [...new Set([...(entry.wrong || []), topic])];
  // good: what was right and is needed for something that is stuck, see easierFirst
  if (kind === 'practice' && ok && ONE_POINT.has(item.kind) && [...stuckPoints(state, today)].some(id => easierPoints(id).includes(topic))) entry.good = [...new Set([...(entry.good || []), topic])];
  if (kind === 'practice' && !ok && ONE_POINT.has(item.kind) && stuckPoints(state, today).has(topic)) stepBack(state, topic, today, true);
}

function recordReview(state, records, item, before, today, clean) {
  if (records[item.id]?.guess && (!item.ok || item.last && !item.fill && !item.self)) settle(records, item.id, item.ok, item.kind === 'math' ? SUM_RUNGS : [WORD_GROUPS.find(([, list]) => list.some(([word]) => word === item.id))?.[1].map(([word]) => word) ?? SOUNDS[GROUP_OF[item.id]].words], today);
  if (!item.ok) { records[item.id] = item.kind === 'math' ? slip(records[item.id], today) : { stage: 0, due: today }; return; }
  if (item.fill || !item.last || (item.kind === 'math' && !item.one && !before.ok)) return;
  if (item.self) return; // written with the pen and looked at by the child: nothing is proved yet, and nothing has to wait for it. The letters come on the next day
  records[item.id] = item.kind === 'math' && clean && records[item.id]?.stage !== 0 ? quickly(records[item.id], today) : after(records[item.id], today);
}

// 2 right in a row: a harder one next time. 2 wrong in a row: an easier one. The level says how hard, the stage how sure.
// Never wrong yet: it comes again the next day, and right then as well is enough. It rests for two weeks, and every right answer after that brings a harder one.
// Wrong twice in a row on the easiest level: what it needs first comes back.
const neverWrong = ({ log }, topic) => !log.some(e => e.wrong?.includes(topic));
function recordMade(state, item, today) {
  const { topics, placement: { tune, lines } } = state, line = tune ? lines[lineOf(item)] : null;
  const { level = item.ok && item.skips ? item.level : 1, run = 0, ...old } = topics[item.id] || {}, { ok } = item, clean = ok && !item.fill && old.stage !== 0 && neverWrong(state, item.id);
  const r = !ok ? slip(old, today) : item.confirm ? { stage: KNOWN, due: addDays(today, GAPS[KNOWN]), guess: true } : item.fill ? old : clean ? quickly(old, today) : after(topics[item.id], today);
  const helped = ok && item.hinted, twice = !helped && (run === (ok ? 1 : -1) || clean && r.stage === KNOWN && !item.confirm), step = ok ? 1 : -1; // right with the drawing: it counts, but not towards a harder level
  const next = line ? line.level : twice ? Math.min(Math.max(level + step, 1), topLevel(item.id)) : level;
  topics[item.id] = { stage: r.stage, due: r.due, level: next, run: line || twice && !(step < 0 && next < level && next === 1 && !isHarder(item.id)) ? 0 : helped ? run : step, ...(r.guess ? { guess: true } : {}), ...(r.far ? { far: r.far } : {}) };
  if (old.guess) for (const { rungs } of Object.values(START_LINES)) if (rungs.flat().includes(item.id)) settle(topics, item.id, ok, rungs, today);
  if (ok && item.skips) for (const id of item.skips) if (!topics[id]) topics[id] = { stage: KNOWN, due: addDays(today, CHECK_SOON), level: 2, run: 0, guess: true };
  if (!ok && twice) stepBack(state, item.id, today);
}
// Wrong: back to the beginning. What was right on two days is not lost for one slip: it is asked again tomorrow, and only wrong again it begins anew
const slip = (old, today) => old?.stage >= MASTERED && !old.guess ? { stage: 1, due: addDays(today, 1) } : { stage: 0, due: today };
const quickly = (r, today) => r?.stage ? r.stage === KNOWN ? after(r, today) : { stage: KNOWN, due: addDays(today, GAPS[KNOWN]) } : { stage: 1, due: addDays(today, 1) };

// One text says little: a child between two levels went up and down all the time. So it takes a few. recent: the last texts at this level, 2 good, 1 in between, 0 hard.
// Up: from level 1 after 3 good ones in a row, from level 2 after 2, from level 3 when 3 of the last 4 were good. Down: after 2 hard ones in a row, or at once when a quarter or less was right.
function textLevel(reading, how, share) {
  const recent = reading.recent = [...(reading.recent ?? (reading.good ? [2] : [])), how].slice(-4), { level } = reading;
  const last = (n, x) => recent.length >= n && recent.slice(-n).every(r => r === x);
  const up = level === 3 ? recent.filter(r => r === 2).length > 2 : last(level === 1 ? 3 : 2, 2), down = last(2, 0) || how === 0 && share <= .25;
  if (up && level < 4 || down && level > 1) Object.assign(reading, { level: level + (up ? 1 : -1), recent: [] });
  reading.good = Number(reading.recent.at(-1) === 2); // the pages before this one count with it
}
// Only the first try counts. item.missed: what the child gave then. The text itself is worked out after its last question.
function recordRead({ reading, topics }, item, today) {
  const { now } = reading, { id, seed, got } = now;
  got.push(item.ok);
  if (!item.ok) now.missed = item.missed;
  const asks = textAsks(now);
  if (got.length < asks.length) return;
  const all = got.map((ok, i) => ({ ok, ...readQuestion({ id, n: asks[i], seed }) })), right = got.filter(Boolean).length, share = right / got.length;
  reading.texts[id] = { date: today, right, of: got.length, missed: [...new Set(all.filter(q => !q.ok).map(q => q.kind))] };
  reading.now = null;
  readTopics(topics, all, today);
  const [level] = TEXTS[id];
  textLevel(reading, share >= GOOD_TEXT && level >= reading.level ? 2 : share < HARD_TEXT && level <= reading.level ? 0 : 1, share);
}
// all: the questions of one text, each with ok and topic
function readTopics(topics, all, today) {
  for (const topic of new Set(all.map(q => q.topic))) {
    const own = all.filter(q => q.topic === topic), r = topics[topic] ?? { level: 1, run: 0 };
    if (own.filter(q => q.ok).length / own.length < GOOD_TEXT) topics[topic] = { ...r, stage: 0, due: today };
    else if (!topics[topic] || isDue(r, today)) topics[topic] = { ...r, ...after(topics[topic], today) };
  }
}
// A short read (READING.shortItem) is one item with 2 questions: got has the first tries. It counts for the reading points and not for the level, because 2 questions say too little.
function recordShort({ reading, topics }, item, today) {
  const { id, seed, got, of } = item;
  got.push(item.ok);
  if (got.length < of) return;
  reading.short = { ...reading.short, [id]: { date: today, right: got.filter(Boolean).length, of } };
  readTopics(topics, got.map((ok, n) => ({ ok, ...readQuestion({ id, n, seed }) })), today);
}
function nextShort(item) {
  for (const k of ['ok', 'done', 'given', 'missed', 'missedAgain']) delete item[k];
  const n = item.got.length, { topic, kind } = readQuestion({ ...item, n });
  Object.assign(item, { n, at: n, topic, about: kind });
}
// The text question is over: right at a later try, or the answer was shown.
function readAgain(state, item) { item.done = true; if (state.reading.now && item.kind === 'read') delete state.reading.now.missed; }

// Wrong 3 times in a row: a grown-up should help. The records themselves come from the log.
function recordThink({ think, log }, id, ok) {
  const misses = ok ? 0 : fromLog(log, 'think', x => x)[id].misses % 3;
  think.at = THINK_IDS.indexOf(id);
  think.misses = misses;
  if (ok) think.help = think.help.filter(x => x !== id);
  else if (!misses && !think.help.includes(id)) think.help.push(id);
}

// 3 sentences in a row right on the first try: next level.
function recordSentence(dict, id, ok, today) {
  const first = !dict.records[id], { level } = SENTENCES.find(s => s.id === id);
  if (level > dict.level) { dict.level = level; dict.streak = 0; } // the level below ran out of sentences
  dict.records[id] = { ok, date: today };
  if (!ok) dict.streak = 0;
  else if (first && level === dict.level && ++dict.streak === 3) { dict.streak = 0; dict.level = Math.min(dict.level + 1, 3); }
}

// After a wrong answer in Today, Picture maths or Language: one new question of the same kind and level.
// Not after the extra itself, and at most 3 in a sitting. Its own draw, so the questions already chosen stay put.
// The same sentence does not come back, even with the choices in another order. Vocabulary, estimate and Year 4 use the same rule.
// When every sentence of that level was used, the one from longest ago comes back, never the one just answered.
const LIKE_DOORS = new Set(['today', 'maths', 'language']), LIKE_KINDS = new Set(['math', 'think', 'made', 'language']);
function likeIt(state) {
  const { items, pos, door, kind } = state.session, item = items[pos];
  if (kind !== 'practice' || !LIKE_DOORS.has(door) || !LIKE_KINDS.has(item.kind) || item.ok !== false || item.example || item.again || item.fix || item.extra) return; // a second text would take too long
  if (items.filter(i => i.again).length >= 3 || enoughToday(state, item)) return;
  const all = items.filter(i => !i.example && (LIKE_KINDS.has(i.kind) || ['read', 'challenge'].includes(i.kind))), hard = all.filter(i => isHarder(topicOf(i))).length;
  if (door === 'today' && isHarder(topicOf(item)) && hard + 1 > (all.length + 1) * HARDER) return; // two wrong ones of Year 4 must not fill the day with it
  const level = Number.isInteger(item.level) ? item.level : levelOf(state, item), text = item.text || '';
  let s = pos * 13 + level;
  for (let i = 0; i < text.length; i++) s = Math.imul(s ^ text.charCodeAt(i), 0x5bd1e995);
  const bare = t => (t || '').replace(/\*/g, '');
  const shown = q => JSON.stringify((q.choices || []).map(c => c.text ?? c.pic).sort());
  const asked = (q, x) => (q.keys || []).some(k => (x.keys || []).includes(k))
    || (q.text === x.text && (q.picture || '') === (x.picture || '') && (q.sentence || '') === (x.sentence || '') && shown(q) === shown(x));
  const spoken = items.filter(i => i.kind === 'word').map(i => i.id);
  const heard = [...spoken.map(id => WORDS[id]), ...items.flatMap(i => i.kind === 'dict' ? [SENTENCES.find(x => x.id === i.id)?.text] : [])].filter(Boolean);
  const sitting = items.flatMap(x => [...(x.keys || []), bare(x.sentence)].filter(Boolean));
  const used = new Set([...sitting, ...state.said, ...heard]);
  const rng = repeatable(s);
  const draw = ban => item.kind === 'math' ? SKILLS.find(x => x.id === item.id).make(rng)
    : item.kind === 'think' ? MATHS_STORIES.think(item.id, rng)
    : item.set ? MATHS_SITTING.another(item, rng) : item.kind === 'made' ? makeQuestion(item.id, level, rng)
    : makeLanguage(item.id, level, rng, ban, spoken);
  const fits = q => q && !((item.kind === 'made' || item.kind === 'language') && q.level !== level) && !items.some(x => asked(q, x));
  let picked = null;
  for (let n = 0; n < 50 && !picked; n++) {
    const q = draw(used);
    if (fits(q)) picked = q;
  }
  if (!picked && item.kind === 'language') {
    const ban = new Set([...sitting, ...heard]), ageOf = q => (q.keys || []).reduce((a, k) => Math.min(a, state.said.lastIndexOf(k)), Infinity);
    let age = Infinity;
    for (let n = 0; n < 40; n++) {
      const q = draw(ban);
      if (!fits(q)) continue;
      const at = ageOf(q);
      if (at < age) { age = at; picked = q; if (at < 0) break; }
    }
  }
  if (!picked) return;
  const rest = { ...picked };
  for (const k of ['then', 'ok', 'given', 'example', 'again', 'fill', 'confirm', 'last', 'told']) delete rest[k];
  items.splice(pos + 1, 0, { ...rest, kind: item.kind, id: item.id, again: true });
  if (rest.keys?.length) {
    const added = rest.keys.filter(k => !state.said.includes(k));
    state.said = [...state.said, ...rest.keys].slice(-REMEMBER);
    state.echo = [...(state.echo || []), ...added].filter(k => state.said.includes(k));
  }
}

// The clock of a practice (app.js) stands still in a small lesson
const lessonTime = items => estimate(items.filter(i => i.kind === 'lesson'));
// The question after a mistake takes the place of another one when the day would be too long: first one more about something known, then what comes last
function keepShort(state) {
  const { items, pos, room, space } = state.session, seconds = entryOf(state).seconds + lessonTime(items);
  if (!room) return;
  const over = () => seconds + estimate(items.slice(pos + 1).filter(i => !i.calm)) * room / space > room + MOST_SECONDS - TODAY_SECONDS; // by the clock: what was used, and what is left at the pace of this child
  const mate = x => items.find((i, n) => n > pos && i !== x && i.kind === 'math' && i.id === x.id && !i.again && !i.last), half = i => i.kind === 'math' && i.last && !i.one && !mate(i); // the second sum of a pair that has begun: without it the first one does not count
  const later = f => items.findLast((i, n) => n > pos && !half(i) && ['made', 'math', 'language', 'word', 'think', 'challenge'].includes(i.kind) && !i.again && !i.calm && !i.example && f(i));
  while (over()) {
    const x = later(i => i.fill || i.extra) ?? later(() => true) ?? (items[pos + 1]?.again && items[pos + 1]); // nothing else is left: no question after this mistake
    if (!x) return;
    if (x.kind === 'math' && x.last && !x.one && mate(x)) Object.assign(mate(x), { last: true, one: true }); // one sum of the pair stays, and counts alone
    const at = items.indexOf(x), n = at - 1 > pos && items[at - 1].example ? 1 : 0;
    items.splice(at - n, 1 + n);
  }
}

// Move on. Ends the session after the last question, or once time is up. A text that was begun, and the question after a mistake, can be finished.
// The quiet part is never left out: when time is up it comes next. The practice counts as done when the child gets there, so one that is left goes on tomorrow with the next kind of day.
function next(state, today, rng = Math.random) {
  const entry = entryOf(state), { items, kind } = state.session, p = state.placement, q = items[state.session.pos];
  if (q.kind === 'short' && q.got.length < q.of) { nextShort(q); return; }
  if (kind === 'check') {
    const item = !items.some(i => i.teach) && placementItem(state, rng);
    if (item) items.push(item);
    else if (!items.some(i => i.teach)) {
      if (START_ORDER.every(id => lineDone(p, id))) { Object.assign(p, { done: true, date: today, tune: TUNE }); checkWords(state, today); }
      items.push(...teachMissed(state.session, rng));
    }
  } else { likeIt(state); keepShort(state); }
  const at = ++state.session.pos, { room = LIMIT_SECONDS, space = room } = state.session, now = items[at], used = entry.seconds + lessonTime(items), up = used >= room || !!now && used + estimate([now]) * Math.min(1, room / space) > room + 15; // or the next question would go over
  if (up && now && now.kind !== 'read' && !now.again && !now.teach && !now.calm) { const quiet = items.findIndex(i => i.calm); items.splice(at, quiet < 0 ? items.length : quiet - at); }
  if (entry.opened) { entry.opened = entry.opened.filter(id => items.some(i => topicOf(i) === id)); if (!entry.opened.length) delete entry.opened; } // what was not reached has not begun, nor a word that spelling.js changed for another one
  if (items[at] && !items[at].calm) return;
  if (entry.day && p.tune && !entry.done && !easyDay(state, today)) p.tune--; // the few questions right after "where to start" are not one of the first five
  if (entry.day && !entry.done && entry.seconds > 0) entry.speed = Math.round(Math.min(3, Math.max(.1, entry.seconds / estimate(items.slice(0, at).filter(i => i.kind !== 'lesson')))) * 100) / 100;
  entry.done = true;
  if (items[at]) return;
  state.session = null;
  if (kind === 'check' && estimate(items) < SHORT_CHECK) startSession(state, today, rng, 'today', estimate(items)); // "where to start" was short: a few easy questions right after it
}

// ---------- For the grown-ups ----------
// What the parent page says about the question that followed a mistake, while that kind is still at the start.
// A later real try replaces it. For a thinking question, a later entry in the log does.
function freshNote(state, kind, id) {
  let ok = null, at = -1;
  state.log.forEach((e, i) => { for (const f of e.fresh || []) if (f.kind === kind && f.id === id) { ok = f.ok; at = i; } });
  if (ok === null) return '';
  if (kind === 'think') { if (state.log.some((e, i) => i > at && e.think && e.think.id === id)) return ''; }
  else if ((kind === 'math' ? state.math : state.topics)[id]?.stage !== 0) return '';
  return ok ? '讲完当场会了' : '讲完还不会';
}

// { mastered, maybe, next, stuck, words }: topic ids for the parent page. Points that are not on the map are only in `stuck`.
// mastered: new this week, and really right again on a later day. maybe: looks known, not checked yet, all of them. words: { known, maybe }, how many.
function summary(state, today) {
  const week = addDays(today, -7), progress = progressOf(state);
  // The records as they were a week ago, as far as it matters here: a second right answer since then is taken back.
  const back = records => Object.fromEntries(Object.entries(records).map(([id, r]) => [id, r.stage === MASTERED && addDays(r.due, -GAPS[MASTERED]) > week ? { ...r, stage: 1 } : r]));
  const then = progressOf({ ...state, math: back(state.math), words: back(state.words), topics: back(state.topics), log: state.log.filter(e => e.date <= week) });
  const words = Object.values(state.words);
  const missed = {}; // topic id: the last two weeks' days with something wrong
  for (const { date, wrong = [], think, dict } of state.log) if (date > addDays(today, -14))
    for (const id of [...wrong, think && !think.ok && THINK_TOPIC[think.id], dict && dict.marks.includes(false) && SENTENCE_TOPIC[dict.id]]) if (ON_MAP.has(id) || state.topics[id] && [...MADE, ...LANGUAGE_TOPICS].includes(id)) (missed[id] ??= new Set()).add(date);
  return {
    mastered: Object.keys(progress).filter(id => proven(progress[id]) && !proven(then[id])),
    maybe: Object.keys(progress).filter(id => isMastered(progress, id) && progress[id].guess),
    words: { known: words.filter(proven).length, maybe: words.filter(r => r.stage >= MASTERED && r.guess).length },
    next: suggest(INDEX, progress),
    stuck: Object.keys(missed).filter(id => missed[id].size >= 3 && !isMastered(ON_MAP.has(id) ? progress : state.topics, id)).sort((a, b) => missed[b].size - missed[a].size),
  };
}

// Which year the maths is in now: { main, up, next, left }. main: the year with the most points being learnt. up: Year 4 points that began in the last two weeks.
// next: the one that opens next, the same as on the map. left: how many points still come before it.
function mathsYear(state, today) {
  const progress = progressOf(state), maths = INDEX.topics.filter(t => t.subject === 'maths' && COVERED.has(t.id)), count = {};
  if (!maths.some(t => progress[t.id])) return null;
  const learning = maths.filter(t => progress[t.id] && !isMastered(progress, t.id)), fresh = suggest(INDEX, progress, Infinity, 'maths');
  for (const t of learning.length ? learning : fresh) count[t.level] = (count[t.level] ?? 0) + 1;
  const main = Object.keys(count).map(Number).sort((a, b) => count[b] - count[a] || b - a)[0] ?? Math.max(...maths.filter(t => progress[t.id]).map(t => t.level));
  const up = [...new Set(state.log.filter(e => e.date > addDays(today, -14)).flatMap(e => e.opened ?? []))].filter(id => isHarder(id) && progress[id]);
  const waiting = maths.filter(t => !progress[t.id]).map(t => ({ id: t.id, level: t.level, left: needs(DAILY_INDEX, t.id).filter(i => !proven(progress[i])).length })).sort((a, b) => a.level - b.level || a.left - b.left); // nothing is open now: the lowest year first
  return { main, up, next: fresh[0]?.id ?? waiting[0]?.id ?? null, left: fresh.length ? 0 : waiting[0]?.left ?? 0 };
}

// Look for the start again. Practice history, sentences, pictures, challenge questions, English questions and the texts stay.
const restartPlacement = state => ({ ...newState(), dict: state.dict, topics: state.topics, challenge: state.challenge, reading: state.reading, said: state.said, echo: state.echo, lessons: state.lessons, writing: state.writing, spell: state.spell, exam: state.exam, log: state.log, ...(state.quick && { quick: state.quick }), ...(state.ways && { ways: state.ways }), ...(state.reason && { reason: state.reason }) });

// ---------- Backup ----------
const exportBackup = ({ session, parked, ...rest }) => JSON.stringify(rest);

// What a text of the Writing door got later: typed words, the little practice before it, the table for grown-ups, the clock. Bad parts are left out; this never throws.
function cleanMore(m) {
  const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x), int = (x, hi) => Number.isInteger(x) && x >= 0 && x <= hi, text = (x, most) => typeof x === 'string' && x.length <= most && !/[<>&]/.test(x);
  const out = {}, { drill: d, marks, clock: c } = isObj(m) ? m : {};
  if (isObj(d) && text(d.id, 20) && int(d.from, 99) && Array.isArray(d.got) && d.got.length <= 9 && d.got.every(x => typeof x === 'boolean')) out.drill = { id: d.id, from: d.from, got: [...d.got], slips: int(d.slips, 9) ? d.slips : 0, own: d.own === true, done: d.done === true };
  if (['pen', 'type'].includes(m?.mode)) out.mode = m.mode;
  if (text(m?.text, 20000)) out.text = m.text;
  if (int(m?.looks, 99)) out.looks = m.looks;
  if (int(m?.fixed, 99)) out.fixed = m.fixed; // newer
  for (const k of ['quick', 'read']) if (m?.[k] === true) out[k] = true; // newer. read: a grown-up heard it
  if (Number.isFinite(m?.spent) && m.spent >= 0 && m.spent <= 86400) out.spent = m.spent; // newer: seconds on the short clock
  if (isObj(m?.move) && ['why', 'detail', 'open', 'verb'].includes(m.move.id)) out.move = { id: m.move.id, ...(int(m.move.seen, 2) && { seen: m.move.seen }) }; // newer: the one thing this text gets better at, and what a grown-up said about it
  if (text(m?.copy, 900)) out.copy = m.copy; // newer: three sentences from the paper, typed
  if (Array.isArray(m?.skip)) out.skip = m.skip.filter(x => text(x, 100)).slice(0, 50);
  if (isObj(marks)) out.marks = Object.fromEntries(Object.entries(marks).filter(([k, x]) => /^[a-z]{1,20}$/.test(k) && int(x, 2)).slice(0, 20));
  // Newer: what the child marked, the sentence that was written again, and the three places for grown-ups. See writing-better.js
  if (isObj(m?.count)) out.count = Object.fromEntries(['stop', 'cap', 'lines'].filter(k => int(m.count[k], 999)).map(k => [k, m.count[k]]));
  if (Array.isArray(m?.parts) && m.parts.length <= 3) out.parts = m.parts.map(x => isObj(x) && ['found', 'added', 'none'].includes(x.how) ? { how: x.how, ...(text(x.text, 300) && { text: x.text }) } : { how: 'none' });
  const wrote = r => Object.fromEntries(['old', 'now'].filter(k => text(r[k], 900)).map(k => [k, r[k]]));
  if (isObj(m?.pair)) out.pair = { ...(int(m.pair.like, 1) && { like: m.pair.like }), ...wrote(m.pair) };
  if (isObj(m?.again) && int(m.again.n, 9999) && ['why', 'detail', 'end', 'stop'].includes(m.again.what)) out.again = { n: m.again.n, what: m.again.what, date: /^\d{4}-\d\d-\d\d$/.test(m.again.date ?? '') ? m.again.date : null, ...wrote(m.again) };
  if (isObj(m?.three)) out.three = Object.fromEntries(Object.entries({ stops: 1, parts: 2, aloud: 1 }).filter(([k, hi]) => int(m.three[k], hi)).map(([k]) => [k, m.three[k]]));
  if (isObj(c) && ['think', 'write', 'fix'].every(k => Number.isFinite(c[k]) && c[k] >= 0)) out.clock = { think: c.think, write: c.write, fix: c.fix };
  return out;
}

// Returns a clean state, or throws. Never touches the current records.
// lost: a list, for records that are in use. Then a bad record costs only itself: its name goes into the list, and everything else stays. lost.log: the places in the log that are gone.
// It still throws when the text cannot be read at all.
function importBackup(text, lost = null) {
  const need = ok => { if (!ok) throw new Error('bad backup'); };
  const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const obj = x => { need(isObj(x)); return x; };
  const bool = x => { need(typeof x === 'boolean'); return x; };
  const int = (x, lo, hi) => { need(Number.isInteger(x) && x >= lo && x <= hi); return x; };
  const id = (x, ids) => { need(ids.includes(x)); return x; };
  const list = (x, clean) => { need(Array.isArray(x)); return x.map(clean); };
  const date = s => { need(typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && addDays(s, 0) === s); return s; };
  const table = (x, ids, clean) => Object.fromEntries(Object.entries(obj(x)).map(([k, r]) => [id(k, ids), clean(obj(r))]));
  // The same for the records one by one. `make` throws when something is wrong
  const field = (name, make, empty) => { if (!lost) return make(); try { return make(); } catch { lost.push(name); return empty; } };
  const part = name => field(name, () => obj(raw[name]), newState()[name]);
  const rows = (name, x, clean) => !lost ? list(x, clean) : !Array.isArray(x) ? field(name, () => need(false), []) : x.flatMap((r, i) => { const had = lost.length, made = field(name, () => [clean(r)], []); if (lost.length > had && name === 'log') (lost.log ??= []).push(i); return made; });
  const cells = (name, x, key, clean) => !lost ? Object.fromEntries(Object.entries(obj(x)).map(([k, r]) => [key(k), clean(obj(r), k)])) : !isObj(x) ? field(name, () => need(false), {}) : Object.fromEntries(Object.entries(x).flatMap(([k, r]) => field(name, () => [[key(k), clean(obj(r), k)]], [])));
  const from = ids => k => id(k, ids);
  const topicId = x => { need(typeof x === 'string' && /^mt_[\w-]+$/.test(x)); return x; };
  const review = r => ({ stage: int(r.stage, 0, KNOWN), due: date(r.due), ...(r.guess === undefined ? {} : { guess: bool(r.guess) }), ...(r.far === undefined ? {} : { far: int(r.far, 1, FAR.length - 1) }) }); // guess, far: newer

  const place = x => int(x, 0, 99), TEXT_IDS = Object.keys(TEXTS);
  const readingNow = x => {
    const now = x === null ? null : obj(x);
    if (now) { id(now.id, TEXT_IDS); if (now.asks !== undefined) need(Array.isArray(now.asks) && now.asks.length && now.asks.every((n, i) => Number.isInteger(n) && n < TEXTS[now.id][1] && n > (now.asks[i - 1] ?? -1))); need(Array.isArray(now.got) && now.got.length < textAsks(now).length && (now.missed === undefined || now.got.at(-1) === false)); }
    return now && { id: now.id, seed: int(now.seed, 0, 1e9), got: list(now.got, bool), ...(now.asks === undefined ? {} : { asks: [...now.asks] }), ...(now.missed === undefined ? {} : { missed: Array.isArray(now.missed) ? list(now.missed, place) : place(now.missed) }) };
  };
  const reading = r => {
    // Newer, and a help only: what is wrong in these three is left out, and the rest of the backup still counts.
    const isDate = x => { try { return Boolean(date(x)); } catch { return false; } }, some = {};
    if (isObj(r.taught)) some.taught = Object.fromEntries(Object.entries(r.taught).filter(([k, x]) => /^[a-z]{1,10}$/.test(k) && isObj(x) && isDate(x.date) && Number.isInteger(x.times) && x.times > 0 && x.times < 1000).slice(0, 20).map(([k, x]) => [k, { date: x.date, times: x.times }]));
    if (isObj(r.short)) some.short = Object.fromEntries(Object.entries(r.short).filter(([k, x]) => /^s[1-4]\d\d$/.test(k) && isObj(x) && isDate(x.date) && [0, 1, 2].includes(x.right) && x.of === 2).map(([k, x]) => [k, { date: x.date, right: x.right, of: 2 }]));
    if (Array.isArray(r.recent) && r.recent.length <= 4 && r.recent.every(x => [0, 1, 2].includes(x))) some.recent = [...r.recent];
    return { level: field('reading', () => int(r.level, 1, 4), 1), good: field('reading', () => int(r.good, 0, 1), 0), ...some,
      texts: cells('reading', r.texts, from(TEXT_IDS), t => ({ date: date(t.date), right: place(t.right), of: place(t.of), missed: list(t.missed, x => { need(typeof x === 'string' && /^[a-z]{1,10}$/.test(x)); return x; }) })),
      now: field('reading', () => readingNow(r.now), null) };
  };

  const match = (x, form) => { need(typeof x === 'string' && form.test(x)); return x; }, few = x => { need(Array.isArray(x) && x.length <= 50); return list(x, place); };
  const maybe = x => x === null ? null : place(x);
  const piece = w => ({ id: match(obj(w).id, /^[a-z0-9-]{1,40}$/), unit: match(w.unit, /^[a-z0-9]{1,20}$/), seed: int(w.seed, 0, 1e9), step: int(w.step, 1, 4), at: place(w.at),
    seen: few(w.seen), placed: place(w.placed), slips: place(w.slips), missed: bool(w.missed), topic: maybe(w.topic), side: maybe(w.side), who: maybe(w.who), where: maybe(w.where),
    picks: few(w.picks), crossed: few(w.crossed), pages: int(w.pages, 1, 8), ink: list(w.ink, x => match(x, /^(plan-[0-3]|page-[0-7])$/)), date: w.date === null ? null : date(w.date), ...(w.more === undefined ? {} : { more: cleanMore(w.more) }) });

  const CHALLENGE_IDS = CHALLENGES.map(k => k.id);
  const puzzles = c => ({ level: field('challenge', () => int(c.level, 1, 3), 1), run: rows('challenge', c.run, x => id(x, CHALLENGE_IDS)), kinds: cells('challenge', c.kinds, from(CHALLENGE_IDS), r => ({ date: date(r.date), how: id(r.how, Object.keys(CHALLENGE_GAP)) })) });

  const raw = obj(JSON.parse(text));
  need(raw.v === 2);
  const p = part('placement'), t = part('think'), d = part('dict'), place0 = (make, empty) => field('placement', make, empty), think = make => field('think', make, 0);
  const examTools = { need, obj, int, bool, date, list }, exam = x => EXAM.clean(x, examTools), oneTest = t => exam({ tests: [t], open: false, later: null }).tests[0];
  // Newer, and only helps: what is right in it is kept, and it is told when something was left out
  const helper = (name, clean) => { const some = clean(raw[name])[name]; return raw[name] === undefined ? {} : { [name]: field(name, () => { need(JSON.stringify(some) === JSON.stringify(raw[name])); return some; }, some) }; };
  const state = {
    v: 2,
    placement: {
      done: place0(() => bool(p.done), false), date: place0(() => p.date === null ? null : date(p.date), null),
      skill: place0(() => int(p.skill, 0, SKILLS.length), 0), missed: place0(() => bool(p.missed), false), notYet: rows('placement', p.notYet, x => id(x, SKILL_IDS)),
      group: place0(() => int(p.group, 0, WORD_GROUPS.length), 0), groupsNotYet: rows('placement', p.groupsNotYet, x => int(x, 0, WORD_GROUPS.length - 1)),
      // Everything called "newer" here is missing in older backups.
      lines: cells('placement', p.lines ?? {}, from(START_ORDER), l => { need(Array.isArray(l.got) && l.got.length <= 2); return { got: list(l.got, bool), level: int(l.level, 1, 3), run: int(l.run, -1, 2), example: bool(l.example) }; }), // newer
      tune: place0(() => int(p.tune ?? 0, 0, TUNE), 0), // newer
    },
    math: cells('math', raw.math, from(SKILL_IDS), review),
    words: cells('words', raw.words, from(WORD_IDS), review),
    think: { at: think(() => int(t.at, 0, THINK.length - 1)), start: think(() => int(t.start, 0, THINK.length - 1)), misses: think(() => int(t.misses, 0, 2)), help: rows('think', t.help, x => id(x, THINK_IDS)) },
    dict: { level: field('dict', () => int(d.level, 1, 3), 1), streak: field('dict', () => int(d.streak, 0, 2), 0), records: cells('dict', d.records, from(SENTENCE_IDS), r => ({ ok: bool(r.ok), date: date(r.date) })) },
    // newer. Any mt_ id is kept: the map can change.
    topics: cells('topics', raw.topics ?? {}, topicId, (r, k) => ({ ...review(r), level: int(r.level, 1, topLevel(k)), run: int(r.run, -1, 1) })),
    challenge: raw.challenge === undefined ? newState().challenge : puzzles(part('challenge')), // newer
    reading: raw.reading === undefined ? newState().reading : reading(part('reading')), // newer
    said: rows('said', raw.said ?? [], x => { need(typeof x === 'string' && x.length < 200 && !/[<>&]/.test(x)); return x; }), // newer
    echo: rows('echo', raw.echo ?? [], x => { need(typeof x === 'string' && x.length < 200 && !/[<>&]/.test(x)); return x; }), // newer: sentences of the question after a mistake
    lessons: rows('lessons', raw.lessons ?? [], l => ({ id: match(obj(l).id, /^[a-z0-9-]{1,20}$/), date: date(l.date), right: place(l.right), of: place(l.of), ...(l.passed === true && { passed: true }) })), // newer. passed: the last two alone were right at once
    writing: rows('writing', raw.writing ?? [], piece), // newer
    ...(Number.isInteger(raw.trip) && raw.trip >= 0 && raw.trip < 100 ? { trip: raw.trip } : {}), // newer, see trip.js. Without it the stars say where the friend is
    ...helper('quick', QUICK_SUMS.clean), ...helper('ways', MATHS_SITTING.clean), ...helper('reason', MATHS_REASONS.clean), // newer
    spell: SPELLING.clean(raw.spell), // newer. What it does not know is left out, the rest still comes back
    exam: raw.exam === undefined ? newState().exam : !lost ? exam(raw.exam) : (x => ({ tests: rows('exam', x.tests, oneTest), open: field('exam', () => bool(x.open), false), later: field('exam', () => x.later === null ? null : date(x.later), null) }))(part('exam')), // newer
    log: rows('log', raw.log, e => {
      need(isObj(e) && Number.isFinite(e.seconds) && e.seconds >= 0);
      const entry = { date: date(e.date), seconds: e.seconds, done: bool(e.done), kind: id(e.kind, ['check', 'practice']) };
      if (e.door !== undefined) entry.door = id(e.door, [...Object.keys(DOORS), 'write', 'exam']); // newer
      if (e.day !== undefined) entry.day = id(e.day, Object.keys(DAYS)); // newer
      if (e.think !== undefined) entry.think = { id: id(obj(e.think).id, THINK_IDS), ok: bool(e.think.ok) };
      if (e.dict !== undefined) { entry.dict = { id: id(obj(e.dict).id, SENTENCE_IDS), marks: list(e.dict.marks, bool) }; need(entry.dict.marks.length === 3); }
      if (e.wrong !== undefined) entry.wrong = list(e.wrong, topicId);
      if (e.good !== undefined) entry.good = list(e.good, topicId); // newer
      if (e.fresh !== undefined) { need(Array.isArray(e.fresh) && e.fresh.length <= 3); entry.fresh = list(e.fresh, f => ({ kind: match(obj(f).kind, /^(math|think|made|language)$/), id: match(f.id, /^[A-Za-z0-9_-]{1,40}$/), ok: bool(f.ok) })); }
      if (e.sums !== undefined) entry.sums = list(e.sums, x => id(x, SKILL_IDS)); // newer
      if (e.of !== undefined) { entry.of = int(e.of, 1, 999); entry.right = int(e.right, 0, e.of); } // newer: questions, and right on the first try
      if (e.speed !== undefined) { need(Number.isFinite(e.speed) && e.speed > 0 && e.speed <= 3); entry.speed = e.speed; } // newer: real seconds for a second of the estimate
      if (e.brief === true) entry.brief = true; // newer: a short Today, because a paper of the monthly test was on
      if (e.opened !== undefined) entry.opened = list(e.opened, topicId); // newer: the points that began here
      return entry;
    }),
    session: null,
    parked: {},
  };
  if (lost) {
    // Nobody who has practised begins again with "where to start"
    const first = state.log.find(e => e.kind === 'practice');
    if (lost.includes('placement') && first && !state.placement.done) Object.assign(state.placement, { done: true, date: state.placement.date ?? first.date });
    const had = raw.spell, count = x => isObj(x) ? Object.keys(x).length : 0;
    if (had !== undefined && !isObj(had)) lost.push('spell');
    else for (const k in had) if (state.spell[k] !== undefined) for (let n = isObj(had[k]) ? count(had[k]) - count(state.spell[k]) : Number(JSON.stringify(had[k]) !== JSON.stringify(state.spell[k])); n > 0; n--) lost.push('spell');
  }
  // A check-up of the kind before "where to start" that was not finished: what was answered stays, and practice begins.
  if (!state.placement.done && !Object.keys(state.placement.lines).length && (p.skill || p.group || p.missed)) Object.assign(state.placement, { done: true, date: state.log.at(-1)?.date ?? null });
  return state;
}

if (typeof module !== 'undefined') {
  Object.assign(globalThis, { levelOf, estimate, LIMIT_SECONDS, SKILL_IDS, repeatable, entryOf, backTo, isHarder, mathsLevel, pastEasy, struggles, pausedOrStuckWeek }); // maths-sitting.js and spelling.js need them
  module.exports = { mathsLevel, pastEasy, doesTop, checkLeft, openTexts, steadyReader, pickChallenges, pausedPoints, thinkTurn, TODAY_SECONDS, enoughToday, easierFirst, easierPoints, catchingUp, backTo, lessonForTwo, firstLesson, struggles, speedOf, examDay, MOST_SECONDS, writingToday, wroteForToday, puzzlesToday, canHelp, nextDoor, lessonToday, stuckPoints, metAreas, mathsYear, isHarder, newTopics, DAYS, DOORS, CHALLENGE_GAP, openDoor, SECONDS, READ_SECONDS, estimate, nextDay, readQuestion, textSize, readAgain, levelOf, lineOf, SKILL_IDS, THINK_IDS, WORD_IDS, SENTENCE_IDS, KNOWN, LIMIT_SECONDS, dateStr, addDays, newState, INDEX, progressOf, summary, pick, startSession, record, next, freshNote, restartPlacement, exportBackup, importBackup, writingEntry, recordPlanning, repeatable, isDue, after, GOOD_TEXT, recordChallenge };
}
