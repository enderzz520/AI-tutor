// Check-up, review rules and backup. No DOM here, so Node can test it. See docs/plan.md for the rules.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./words.js'), require('./questions.js'), require('./topics.js'), require('./map-rules.js'), require('./start.js'));
if (typeof module !== 'undefined') Object.assign(globalThis, { READING: require('./reading.js'), CHALLENGE: require('./challenge.js'), EXAM: require('./exam.js'), SPELLING: require('./spelling.js') }); // reading.js needs start.js

const INDEX = indexMap(MAP, COVERED, TESTS);
const DAILY_INDEX = indexMap(MAP, new Set([...COVERED].filter(id => id !== PLANNING)), TESTS); // for choosing the questions of the day: the Writing door must not change them
const SKILL_IDS = SKILLS.map(s => s.id);
const THINK_IDS = THINK.map(t => t.id);
const WORD_IDS = Object.keys(WORDS);
const SENTENCE_IDS = SENTENCES.map(s => s.id);

// ---------- Dates (device local time, "YYYY-MM-DD") ----------
const dateStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return dateStr(new Date(y, m - 1, d + n)); };

// ---------- Records ----------
const GAPS = [0, 3, 7, 14]; // days, by stage. Stage 0: got it wrong, comes back next practice.
const KNOWN = GAPS.length - 1; // stage of things that only need a check now and then
const LIMIT_SECONDS = 15 * 60;
// A reading day and a language day take turns. How many of each: math counts skills (two sums each).
const DAYS = {
  reading: { made: 2, challenge: 1, word: 2 }, // and one short text with all its questions. When no challenge question is ready: a thinking question
  language: { think: 1, challenge: 1, math: 1, language: 4, made: 3, word: 2, dict: 1 },
};
// The doors of the home page: always open, one kind of thing each. Reading: one short text.
const DOORS = { maths: { made: 5 }, challenge: { challenge: 3 }, reading: {}, language: { language: 5 }, listen: { word: 5, dict: 1 } };
// A guess at the seconds a slow child needs. Change them here when real times are known. What goes first when a day comes out too long is in startSession.
const SECONDS = { math: 30, language: 40, write: 65, fix: 150, made: 75, think: 120, challenge: 120, word: 40, dict: 120, example: 25 }; // write: find the wrong word and write it. fix: put 3 or 4 mistakes in a text right
const READ_SECONDS = { 1: { text: 110, ask: 32 }, 2: { text: 150, ask: 38 }, 3: { text: 220, ask: 40 }, 4: { text: 300, ask: 42 } }; // by level: 60 to 100, 100 to 180, 180 to 280 and 280 to 380 words
const CHALLENGE_GAP = { not: 3, help: 7, alone: 7 }; // days until the same kind of challenge question comes again in Today
// Knowledge points started in one practice, at most: 2, and more or fewer by how the last 3 practices went (right on the first try). A short text comes by its level, so its questions do not count
const PACE = { days: 3, steps: [[.95, 4], [.85, 3], [.6, 2], [0, 1]] };
const HARDER = 1 / 3; // of the maths questions of a practice, at most, are Year 4. One new Year 4 point a day, whatever door it comes from
const STOP_AFTER = 3; // looking for the first words to learn stops after this many "not yet"
const START_WORDS = 2; // on each day of "where to start", at the end
const TUNE = 5; // the levels found there move faster in this many practices afterwards
const GOOD_TEXT = 0.8, HARD_TEXT = 0.5; // right on the first try. When the level goes up or down: textLevel(). Level 4 opens only that way: where to start ends at 3
const REMEMBER = 40; // sentences of the English questions that do not come again soon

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
const lineDone = (p, id) => p.lines[id]?.got.length === 2;
const known = ({ group, groupsNotYet: [hard = WORD_GROUPS.length] }) => [group, hard]; // the first groups are known, this one is not

// The next question, or null when this day is finished: first the lines of the day, then 2 words.
function placementItem(state, rng) {
  const p = state.placement, { items, half } = state.session, easy = items.filter(i => i.easy).length, tail = items.slice(items.findLastIndex(i => i.easy) + 1).slice(-3);
  const line = START_ORDER.slice(0, half ? 5 : 10).find(id => !lineDone(p, id));
  if (line && easy < 2 && tail.length === 3 && tail.every(i => i.ok === false)) return { kind: 'math', id: 'within10', easy: true, ...SKILLS[0].make(rng) }; // one they can do
  if (line) { const { got = [] } = p.lines[line] ?? {}, level = got.length ? got[0] ? 3 : 1 : 2; return { ...START_LINES[line].make(rng, level), line, level }; }
  const [low, high] = known(p);
  if (low >= high || items.filter(i => i.kind === 'word').length === START_WORDS) return null;
  const group = Math.floor((low + high) / 2), list = WORD_GROUPS[group][1]; // always from the middle of what is open
  return { kind: 'word', id: list[Math.floor(rng() * list.length)][0], group };
}

function recordPlacement(state, item, today) {
  const p = state.placement;
  if (item.line) {
    const line = p.lines[item.line] ??= { got: [], level: 1, run: 0, example: false };
    line.got.push(item.ok);
    if (line.got.length === 2) setLine(state, item.line, today);
  } else if (item.kind === 'word') {
    if (!item.ok) { p.groupsNotYet = [item.group]; return; }
    for (const [, list] of WORD_GROUPS.slice(p.group, item.group + 1)) for (const [word] of list) raise(state.words, word, KNOWN, today);
    p.group = item.group + 1;
  }
}

// Taken as known. Never takes away what is there already.
function raise(records, id, stage, today) {
  if (!records[id] || records[id].stage < stage) records[id] = { ...records[id], stage, due: addDays(today, stage === KNOWN ? GAPS[KNOWN] : GAPS[1]), guess: true };
}
// Not as sure as it looked: asked again soon.
function lower(records, id, today) { if (records[id] && records[id].stage >= MASTERED) Object.assign(records[id], { stage: 1, due: today }); }

// A line has its two answers: what they say about every knowledge point.
function setLine(state, id, today) {
  const { lines } = state.placement, sure = id => lines[id].got.every(Boolean), line = lines[id], { rungs, topics } = START_LINES[id], [second, other] = line.got;
  line.level = second ? 3 : other ? 2 : 1; // right on level 2: start with level 3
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
  if (!tune || !line) return;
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
const after = (r, today) => { const stage = Math.min((r ? r.stage : 0) + 1, KNOWN); return { stage, due: addDays(today, GAPS[stage]) }; };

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
// back: due ones that a harder point sent the child back to, right after what was wrong. few: at most `max` of the ones it is true for.
function pick(ids, records, { fresh = [], confirm = [], back = [], few = () => false, max = 0, size, mix = list => list }, today) {
  const hardestFirst = ids.filter(id => records[id]).reverse();
  const byDue = (a, b) => records[a].due < records[b].due ? -1 : records[a].due > records[b].due ? 1 : 0;
  const due = hardestFirst.filter(id => isDue(records[id], today));
  const wrong = due.filter(id => records[id].stage === 0);
  const active = [...wrong, ...back, ...due.filter(id => records[id].stage > 0 && records[id].stage < KNOWN).sort(byDue)];
  const chosen = [];
  const add = list => { for (const id of list) if (chosen.length < size && !chosen.includes(id) && (!few(id) || chosen.filter(few).length < max)) chosen.push(id); };
  add(active);
  if (wrong.length <= 1) add(fresh);
  add(confirm); // each of them only once, so they come before the checks, which never end
  add(due.filter(id => records[id].stage === KNOWN).sort(byDue));
  const asked = new Set(chosen);
  add(mix(hardestFirst));
  return chosen.map(id => ({ id, fill: !asked.has(id) }));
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
  return oldest.reduce((a, b) => records[b].date < records[a].date ? b : a);
}

// ---------- Challenge questions ----------
// Which kinds to ask. In Today only kinds that have waited long enough, and not one that waits behind the door: not right yet, right with help, new, then known.
// The door is always open: new ones first, then the ones that have waited long enough, and when there are too few, the ones from longest ago with other numbers.
function pickChallenges(state, today, size, door, rng) {
  const { level, kinds } = state.challenge, waiting = Object.values(state.parked).filter(s => s.date === today).flatMap(s => s.items.slice(s.pos)).map(i => i.id);
  const rank = (id, r = kinds[id]) => waiting.includes(id) ? 6 : !r ? door ? 0 : 3 : addDays(r.date, CHALLENGE_GAP[r.how]) > today ? 5 : { not: 1, help: 2, alone: 4 }[r.how];
  return CHALLENGES.filter(k => k.hard <= level).map(({ id }) => ({ id, rank: rank(id), date: kinds[id]?.date ?? '', by: rng() })).filter(x => door || x.rank < 5)
    .sort((a, b) => a.rank - b.rank || (a.date < b.date ? -1 : a.date > b.date ? 1 : a.by - b.by)).slice(0, size).map(x => x.id);
}
// told: how many hints were opened. The third one is the whole explanation, and that is not right. 3 different kinds of a level right in a row open the next level.
// Right again on the same day changes nothing: it has to be right on another day.
function recordChallenge({ challenge: c }, { id, ok, told }, today) {
  if (ok && c.kinds[id]?.date === today) return;
  c.kinds[id] = { date: today, how: !ok ? 'not' : told ? 'help' : 'alone' };
  if (c.level === 3 || CHALLENGES.find(k => k.id === id).hard !== c.level) return;
  c.run = ok ? [...new Set([...c.run, id])] : [];
  if (c.run.length === 3) Object.assign(c, { level: c.level + 1, run: [] });
}

// ---------- How much is new, and the step up to Year 4 ----------
function newTopics({ log }) {
  const last = log.filter(e => e.done && e.of).slice(-PACE.days), sum = key => last.reduce((n, e) => n + e[key], 0);
  return last.length < PACE.days ? 2 : PACE.steps.find(([share]) => sum('right') / sum('of') >= share)[1];
}
// Every new point of Year 4 waits until all of Year 2 in its subject has begun, or is probably known.
const YEAR_2 = DAILY_INDEX.topics.filter(t => t.level === 2 && DAILY_INDEX.covered.has(t.id));
const ORDER = useful(DAILY_INDEX); // what starts first
const TURN = 3; // about every third new point is the one that has waited longest
const isHarder = topic => INDEX.byId[topic]?.level === STEP_UP;
const subjectOf = topic => INDEX.byId[topic]?.subject ?? (MADE.includes(topic) ? 'maths' : 'english');
// The record that a point is practised with: its pictures, else its hardest sums.
const ownRecord = (state, topic) => state.topics[topic] ?? state.math[SKILL_IDS.findLast(id => SKILL_TOPIC[id] === topic && state.math[id])];
// Wrong twice in a row on a Year 4 point: what it needs first comes back now. Nothing is taken away from it.
function stepBack(state, topic, today) {
  if (isHarder(topic)) for (const r of needs(DAILY_INDEX, topic).map(id => ownRecord(state, id))) if (r && !isDue(r, today)) r.due = today;
}
// The points it needs that were not right again since. Until they are, the harder point waits. own: its record
const backTo = (state, topic, own, today) => isHarder(topic) && own && !own.stage && !own.run ? needs(DAILY_INDEX, topic).filter(id => { const r = ownRecord(state, id); return r && isDue(r, today); }) : [];

// Today's practice, as { math, language, made, word, think, dict }. some: one of DAYS or DOORS. New things only where everything needed first is mastered, see map-rules.js.
function plan({ ...state }, today, rng, some) {
  ({ [PLANNING]: state.writing, ...state.topics } = state.topics);
  const size = { math: 0, language: 0, made: 0, think: 0, word: 0, dict: 0, ...some }; // more: may have more picture questions
  const progress = progressOf(state), known = assumed(DAILY_INDEX, progress), p = state.placement;
  const think = thinkRecords(state), from = state.think.start;
  // The things nobody has practised yet, in learning order. What is not on the map waits for everything before it in its own list.
  const unseen = (kind, ids, records) => {
    const left = ids.filter(id => !records[id]);
    return left.filter((id, i) => { const topic = topicOf({ kind, id }); return topic ? isOpen(DAILY_INDEX, progress, topic, known) : i === 0; });
  };
  // The easiest kind of thinking question is always open, so there is always one. Change from a note needs groups first.
  const thinkOpen = ids => { const open = unseen('think', ids, think); return ids.filter(id => !think[id] && (id === THINK_IDS[0] || open.includes(id) && (id !== 'change' || think.groupsPlus?.stage >= MASTERED))); };
  let longest; // see below
  const rank = id => EARLY.includes(id) ? EARLY.indexOf(id) - EARLY.length : id === longest ? 0 : ORDER.indexOf(id) + 1 || ORDER.length + 1;
  const sure = id => known.has(id) || isMastered(progress, id);
  const others = Object.entries(state.topics).filter(([id]) => ON_MAP.has(id) && MADE.includes(id)), past = others.filter(([, r]) => r.level > 1).length;
  const ready = i => sure(i) || state.topics[i] && state.topics[i].stage >= MASTERED;
  const offOpen = id => (OFF_MAP[id] || []).every(ready) && (!LATE.includes(id) || past >= 3 && past * 2 >= others.length);
  const open = id => ON_MAP.has(id) ? isOpen(DAILY_INDEX, progress, id, known) && (ALSO_FIRST[id] || []).every(sure) : offOpen(id);
  const made = MADE.filter(id => !state.topics[id] && open(id));
  const language = LANGUAGE_TOPICS.filter(id => !state.topics[id] && open(id));
  const words = id => ABOUT_WORDS.includes(id), last = Object.keys(state.topics).filter(id => LANGUAGE_TOPICS.includes(id)).at(-1), turn = !(last && words(last)); // records stay in the order they were started
  const { level, records } = state.dict, later = SENTENCES.filter(s => !records[s.id]);
  const sentences = [...later.filter(s => s.level >= level), ...later.filter(s => s.level < level)]; // the ones skipped on the way up come last
  const met4 = state.log.some(e => e.date === today && e.opened?.some(isHarder)), begun = subject => YEAR_2.every(t => t.subject !== subject || progress[t.id] || known.has(t.id));
  const wait = id => isHarder(id) && !progress[id] && (met4 || !begun(subjectOf(id))); // one new Year 4 point a day, and none before Year 2 has begun
  const lists = {
    think: thinkOpen([...THINK_IDS.slice(from), ...THINK_IDS.slice(0, from)]),
    dict: sentences.filter(s => SENTENCE_TOPIC[s.id] ? isOpen(DAILY_INDEX, progress, SENTENCE_TOPIC[s.id], known) : s.level <= level || later.every(x => x.level >= s.level)).map(s => s.id),
    language: language.filter(id => !sure(id)),
    word: unseen('word', WORD_IDS, state.words),
    made: made.filter(id => !sure(id) && !wait(id)),
    math: unseen('math', SKILL_IDS, state.math).filter(id => !wait(SKILL_TOPIC[id])),
  };
  for (const kind in lists) if (!size[kind]) lists[kind] = [];
  // Started before, probably known, or already asked in the check-up: not new.
  const met = new Set([...p.notYet.map(id => SKILL_TOPIC[id]), ...p.groupsNotYet.map(g => GROUP_TOPIC[WORD_GROUPS[g][0]]),
    ...Object.entries(p.lines).flatMap(([id, l]) => [...START_LINES[id].rungs.slice(0, l.level).flat(), ...START_LINES[id].topics])]);
  const isNew = topic => topic && !progress[topic] && !known.has(topic) && !met.has(topic);
  // Which points may start today: first for a kind of question that has nothing else to ask, then the longest wait, then in the order of useful().
  const amount = newTopics(state);
  // The longest wait: the lower year first, then the one whose last needed point began earliest.
  const opened = state.log.flatMap(e => e.opened ?? []), since = id => Math.max(-1, ...needs(DAILY_INDEX, id).map(i => opened.indexOf(i)));
  if (opened.length % TURN + amount >= TURN) longest = Object.entries(lists).flatMap(([kind, ids]) => ids.map(id => topicOf({ kind, id }))).filter(id => isNew(id) && DAILY_INDEX.byId[id])
    .sort((a, b) => yearFor(DAILY_INDEX, a) - yearFor(DAILY_INDEX, b) || since(a) - since(b) || rank(a) - rank(b))[0];
  lists.made.sort((a, b) => !progress[a] - !progress[b] || rank(a) - rank(b));
  lists.language.sort((a, b) => (words(b) === turn) - (words(a) === turn) || !progress[a] - !progress[b] || rank(a) - rank(b));
  lists.math.sort((a, b) => rank(SKILL_TOPIC[a]) - rank(SKILL_TOPIC[b]));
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
  const start = bothSubjects(single.filter(x => x === step || !isHarder(x.topic)), amount).map(x => x.topic);
  // More new points need more picture questions, as long as there are pictures left to open. The time stays the same: see startSession
  const more = size.more && lists.made.some(isNew) ? Math.max(0, amount - 2) : 0;
  const may = kind => id => { const topic = topicOf({ kind, id }); return !isNew(topic) || start.includes(topic); };
  const mix = list => list.map(id => [rng(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]), hard = list => mix(list.slice(0, 5));
  // Year 4: at most a third, and a point that sent the child back waits for the ones before it
  const back = [...MADE.flatMap(id => backTo(state, id, state.topics[id], today)), ...SKILL_IDS.flatMap(id => backTo(state, SKILL_TOPIC[id], state.math[id], today))];
  const ready4 = (id, own) => !backTo(state, id, own, today).length, harder = Math.floor((size.made + 2 * size.math + (size.challenge ?? 0)) * HARDER);
  const math = pick(SKILL_IDS.filter(id => ready4(SKILL_TOPIC[id], state.math[id])), state.math, { fresh: lists.math.filter(may('math')).slice(0, 1), size: size.math, mix: hard,
    back: SKILL_IDS.filter(id => back.includes(SKILL_TOPIC[id]) && state.math[id] && state.math[id] === ownRecord(state, SKILL_TOPIC[id])), few: id => isHarder(SKILL_TOPIC[id]), max: Math.floor(harder / 2) }, today);
  return {
    math, more, isNew: topic => isNew(topic) && !state.topics[topic],
    language: pick(LANGUAGE_TOPICS, state.topics, { fresh: few('language', lists.language.filter(may('language'))), confirm: language.filter(sure).sort((a, b) => INDEX.byId[b].level - INDEX.byId[a].level), size: size.language, mix }, today),
    made: pick(MADE.filter(id => ready4(id, state.topics[id])), state.topics, { back: MADE.filter(id => back.includes(id) && state.topics[id]), few: isHarder, max: harder - 2 * math.filter(x => isHarder(SKILL_TOPIC[x.id])).length, fresh: lists.made.filter(may('made')).slice(0, Math.max(1, size.made - 3, amount - 1)), confirm: made.filter(sure).sort((a, b) => INDEX.byId[b].level - INDEX.byId[a].level), size: size.made + more, mix }, today),
    word: pick(WORD_IDS, state.words, { fresh: lists.word.filter(may('word')).slice(0, Math.max(2, size.word)), size: size.word, mix: hard }, today),
    think: pick(THINK_IDS, think, { fresh: lists.think.filter(may('think')), size: size.think, mix: list => mix(list).sort((a, b) => !think[a].stage - !think[b].stage) }, today), // the ones that wait for a week come last
    dict: size.dict ? pickSentence(state, lists.dict.filter(may('dict')), today) : null,
    sure,
  };
}

// Seconds for a list of questions, by the tables at the top.
function estimate(items) {
  let text = null;
  return items.reduce((n, i) => {
    if (i.example) return n + SECONDS.example;
    if (i.kind !== 'read') return n + SECONDS[i.fix ? 'fix' : i.write ? 'write' : i.kind];
    const { text: whole, ask } = READ_SECONDS[TEXTS[i.id]?.[0] ?? 1], first = text !== i.id;
    text = i.id;
    return n + ask + (first ? whole : 0);
  }, 0);
}

// The day after a finished reading day is a language day, and the other way round.
const nextDay = state => state.log.filter(e => e.done && e.day).length % 2 ? 'language' : 'reading';

// A text of the child's level that is not read yet, else of the nearest level. When all are read: the one from longest ago. Texts of level 4 wait until the child is there.
function nextText({ reading: { level, texts } }, rng) {
  const ids = Object.keys(TEXTS).filter(id => TEXTS[id][0] < 4 || level === 4), left = ids.filter(id => !texts[id]), away = id => Math.abs(TEXTS[id][0] - level) + (TEXTS[id][0] > level ? .5 : 0);
  if (!left.length) return ids.reduce((a, b) => texts[b].date < texts[a].date ? b : a);
  const near = Math.min(...left.map(away)), some = left.filter(id => away(id) === near);
  return some[Math.floor(rng() * some.length)];
}
const readQuestion = ({ id, n, seed }) => READING.one(id, n, repeatable(seed + n));
// The questions of the text of today, from where the child stopped.
function readItems(state, rng) {
  const now = state.reading.now ??= { id: nextText(state, rng), seed: Math.floor(rng() * 1e9), got: [] }, { id, seed, got, missed } = now;
  return Array.from({ length: TEXTS[id][1] }, (_, n) => {
    const { topic, kind } = readQuestion({ id, n, seed });
    return { kind: 'read', id, n, seed, topic, about: kind, ...(missed !== undefined && n === got.length - 1 ? { ok: false, missed } : {}) };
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

function startSession(state, today, rng = Math.random, door = 'today') {
  const check = toCheck(state, today, door), items = [], day = check || door !== 'today' ? null : nextDay(state), size = DAYS[day] ?? DOORS[door];
  state.log.push({ date: today, seconds: 0, done: false, kind: check ? 'check' : 'practice', ...(day && { day }), ...(door !== 'today' && { door }) });
  state.session = { date: today, door, kind: check ? 'check' : 'practice', pos: 0, items, at: state.log.length - 1 };
  if (check) {
    if (!START_ORDER.slice(0, 5).every(id => lineDone(state.placement, id))) state.session.half = true;
    items.push(placementItem(state, rng));
    return;
  }
  const puzzles = size.challenge ? pickChallenges(state, today, size.challenge, door !== 'today', rng) : [];
  const chosen = plan(state, today, rng, day ? { ...size, ...(!puzzles.length && { think: 1 }), more: true } : size), { more } = chosen;
  if (day === 'reading' || door === 'reading') items.push(...readItems(state, rng));
  if (size.language) state.said = addSentences(state, items, chosen, size.language, rng);
  const made = chosen.made.filter((x, i) => door === 'maths' || !x.fill || i < 2);
  for (let i = 0; made.length && made.length < (door === 'maths' ? size.made : 2); i++) made.push({ ...made[i], fill: true }); // two questions about the same thing
  for (const { id, fill } of made) {
    let q;
    for (let i = 0; i < 50 && (!q || items.some(x => x.text === q.text)); i++) q = makeQuestion(id, levelOf(state, { kind: 'made', id }), rng);
    items.push({ kind: 'made', id, fill, ...(!state.topics[id] && chosen.sure(id) ? { confirm: true } : {}), ...q });
  }
  // A language day begins with a picture. Sums come late, listening comes last.
  if (day === 'language') { const first = items.findIndex(i => i.kind === 'made'); if (first > 0) items.unshift(...items.splice(first, 1)); }
  for (const id of puzzles) items.push({ kind: 'challenge', id, ...CHALLENGE.KINDS.find(k => k.id === id).make(rng) });
  for (const { id, fill } of chosen.math) {
    const make = SKILLS.find(s => s.id === id).make;
    const first = make(rng);
    let second;
    do second = make(rng); while (second.text === first.text);
    items.push({ kind: 'math', id, fill, ...first }, { kind: 'math', id, fill, last: true, ...second });
  }
  for (const { id } of chosen.think) items.push({ kind: 'think', id, ...THINK.find(t => t.id === id).make(rng) });
  for (const { id, fill } of chosen.word) items.push({ kind: 'word', id, fill, last: true });
  if (chosen.dict) items.push({ kind: 'dict', id: chosen.dict, marks: [null, null, null] });
  addExamples(state, items, chosen, rng);
  // Too long: the third picture question goes first, then the worked thinking question (that kind is not new), then the sums, then the thinking question.
  const drop = f => { if (estimate(items) > LIMIT_SECONDS) for (const x of items.filter(f)) items.splice(items.indexOf(x), 1); };
  // When there are more picture questions than usual, sums that are not due and up to 2 English questions about known things make room, if that is enough. If not, one picture question less.
  const real = kind => items.filter(i => i.kind === kind && !i.example), spare = [real('math').filter(i => i.fill), ...real('language').filter(i => i.fill || state.topics[i.id]?.stage === KNOWN).slice(-2).reverse().map(i => [i])];
  while (more && real('made').length > 2) {
    const lists = [0, 1, 2, 3].map(n => { const out = spare.slice(0, n).flat(); return items.filter(i => !out.includes(i)); }), fits = lists.find(list => estimate(list) <= LIMIT_SECONDS);
    if (fits) { items.splice(0, items.length, ...fits); break; }
    const x = real('made').at(-1), at = items.indexOf(x), n = items[at - 1]?.example ? 1 : 0;
    items.splice(at - n, 1 + n);
  }
  // A text with mistakes takes as long as four questions: at most two other English questions make room
  if (items.some(i => i.fix && !i.example)) { const two = real('language').filter(i => !i.fix).slice(1); drop(i => two.includes(i) || i.example && two.includes(items[items.indexOf(i) + 1])); }
  const third = items.filter(i => i.kind === 'made' && !i.example)[2];
  drop(i => i === third || i.example && items[items.indexOf(i) + 1] === third);
  // A long text of level 4: the words wait for the language day, and then one picture question less
  if (items.some(i => i.kind === 'read' && TEXTS[i.id][0] === 4)) { drop(i => i.kind === 'word'); const last = real('made').at(-1); drop(i => i === last || i.example && items[items.indexOf(i) + 1] === last); }
  drop(i => i.example && i.kind === 'think');
  drop(i => i.kind === 'math');
  drop(i => i.kind === 'think');
  const opened = [...new Set(items.filter(i => !['read', 'challenge'].includes(i.kind)).map(topicOf).filter(chosen.isNew))];
  if (opened.length) entryOf(state).opened = opened;
}

// The sentences that are read out today
const dictated = ({ word, dict }) => [...word.map(w => WORDS[w.id]), ...(dict ? [SENTENCES.find(s => s.id === dict).text] : [])];

// Questions about English. No sentence comes twice in a day, not in the dictation either, and the last ones wait a while.
function addSentences(state, items, chosen, size, rng) {
  const topics = [...chosen.language], spoken = chosen.word.map(w => w.id), today = dictated(chosen);
  for (let i = 0; topics.length && topics.length < size; i++) topics.push({ id: topics[i].id, fill: true });
  const echo = new Set(state.echo || []);
  let said = state.said;
  for (const { id, fill } of topics) {
    const level = levelOf(state, { kind: 'language', id }), prior = said.filter(k => !echo.has(k));
    // The extra question's sentences are kept out of this draw. A later one, from its own numbers, takes their place.
    let q = makeLanguage(id, level, rng, new Set([...today, ...prior]), spoken) ?? makeLanguage(id, level, rng, new Set(today), spoken);
    if (q?.keys?.some(k => echo.has(k))) q = otherSentence(id, level, q, new Set([...today, ...said]), spoken) || q;
    if (!q) continue;
    items.push({ kind: 'language', id, fill, ...(!state.topics[id] && chosen.sure(id) && !items.some(i => i.id === id) ? { confirm: true } : {}), ...q });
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
    if (!fresh && !(left && line?.example)) continue;
    const { id, kind } = item, used = new Set([...items.flatMap(i => i.keys ?? []), ...dictated(chosen)]);
    let q;
    for (let i = 0; i < 50 && (!q || items.some(x => x.text === q.text && !x.keys)); i++) q = kind === 'math' ? SKILLS.find(s => s.id === id).make(rng) : kind === 'think' ? THINK.find(t => t.id === id).make(rng)
      : kind === 'made' ? makeQuestion(id, item.level, rng) : makeLanguage(id, item.level, rng, used, chosen.word.map(w => w.id));
    if (!fresh) left--;
    if (line) line.example = false;
    if (!q) continue;
    shown.add(id);
    items.splice(items.indexOf(item), 0, { kind, id, ...q, example: true, ok: true, given: q.answer });
  }
}

// ---------- Recording answers ----------
// Record the first answer to the current question. The one that follows a mistake (item.again) is kept for the parent page only.
function record(state, ok, today) {
  const { items, pos, kind } = state.session, item = items[pos], entry = entryOf(state);
  if (item.ok !== undefined) return;
  item.ok = ok;
  if (item.again) { entry.fresh = [...(entry.fresh || []), { kind: item.kind, id: item.id, ok }]; return; }
  if (kind === 'practice') tuneLine(state, item, today);
  if (kind === 'practice' && item.kind !== 'challenge') { entry.of = (entry.of ?? 0) + 1; entry.right = (entry.right ?? 0) + ok; } // challenge questions are meant to be hard
  if (kind === 'check') recordPlacement(state, item, today);
  else if (item.kind === 'think') { entry.think = { id: item.id, ok }; recordThink(state, item.id, ok); }
  else if (item.kind === 'challenge') recordChallenge(state, item, today);
  else if (item.kind === 'dict') { recordSentence(state.dict, item.id, ok, today); entry.dict = { id: item.id, marks: item.marks }; }
  else if (item.kind === 'made' || item.kind === 'language') recordMade(state, item, today);
  else if (item.kind === 'read') recordRead(state, item, today);
  else {
    const before = items.slice(0, pos).findLast(x => !x.again); // the question after a mistake sits between the two sums
    recordReview(item.kind === 'math' ? state.math : state.words, item, before, today);
    if (item.kind === 'math' && !ok && item.last && before && !before.ok) stepBack(state, SKILL_TOPIC[item.id], today);
  }
  const topic = topicOf(item);
  if (kind === 'practice' && !ok && item.kind === 'math') entry.sums = [...new Set([...(entry.sums || []), item.id])]; // which sums, for the Lessons door. It changes no practice
  if (kind === 'practice' && !ok && topic) entry.wrong = [...new Set([...(entry.wrong || []), topic])];
}

function recordReview(records, item, before, today) {
  if (!item.ok) { records[item.id] = { stage: 0, due: today }; return; }
  if (item.fill || !item.last || (item.kind === 'math' && !before.ok)) return;
  records[item.id] = after(records[item.id], today);
}

// 2 right in a row: a harder one next time. 2 wrong in a row: an easier one. The level says how hard, the stage how sure.
function recordMade(state, item, today) {
  const { topics, placement: { tune, lines } } = state, line = tune ? lines[lineOf(item)] : null;
  const { level = 1, run = 0, ...old } = topics[item.id] || {}, { ok } = item;
  const r = !ok ? { stage: 0, due: today } : item.confirm ? { stage: KNOWN, due: addDays(today, GAPS[KNOWN]), guess: true } : item.fill ? old : after(topics[item.id], today);
  const twice = run === (ok ? 1 : -1);
  topics[item.id] = { stage: r.stage, due: r.due, level: line ? line.level : twice ? Math.min(Math.max(level + run, 1), topLevel(item.id)) : level, run: line || twice ? 0 : ok ? 1 : -1, ...(r.guess ? { guess: true } : {}) };
  if (!ok && twice) stepBack(state, item.id, today);
}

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
  if (got.length < TEXTS[id][1]) return;
  const all = got.map((ok, n) => ({ ok, ...readQuestion({ id, n, seed }) })), right = got.filter(Boolean).length, share = right / got.length;
  reading.texts[id] = { date: today, right, of: got.length, missed: [...new Set(all.filter(q => !q.ok).map(q => q.kind))] };
  reading.now = null;
  for (const topic of new Set(all.map(q => q.topic))) {
    const own = all.filter(q => q.topic === topic), r = topics[topic] ?? { level: 1, run: 0 };
    if (own.filter(q => q.ok).length / own.length < GOOD_TEXT) topics[topic] = { ...r, stage: 0, due: today };
    else if (!topics[topic] || isDue(r, today)) topics[topic] = { ...r, ...after(topics[topic], today) };
  }
  const [level] = TEXTS[id];
  textLevel(reading, share >= GOOD_TEXT && level >= reading.level ? 2 : share < HARD_TEXT && level <= reading.level ? 0 : 1, share);
}
// The second try is over, right or wrong.
function readAgain(state, item) { item.done = true; if (state.reading.now) delete state.reading.now.missed; }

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
  if (kind !== 'practice' || !LIKE_DOORS.has(door) || !LIKE_KINDS.has(item.kind) || item.ok !== false || item.example || item.again || item.fix) return; // a second text would take too long
  if (items.filter(i => i.again).length >= 3) return;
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
    : item.kind === 'think' ? THINK.find(x => x.id === item.id).make(rng)
    : item.kind === 'made' ? makeQuestion(item.id, level, rng, false)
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

// Move on. Ends the session after the last question, or once time is up. A text that was begun, and the question after a mistake, can be finished.
function next(state, today, rng = Math.random) {
  const entry = entryOf(state), { items, kind } = state.session, p = state.placement;
  if (kind === 'check') {
    const item = placementItem(state, rng);
    if (item) items.push(item);
    else if (START_ORDER.every(id => lineDone(p, id))) Object.assign(p, { done: true, date: today, tune: TUNE });
  } else likeIt(state);
  state.session.pos++;
  if (state.session.pos < items.length && (entry.seconds < LIMIT_SECONDS || items[state.session.pos].kind === 'read' || items[state.session.pos].again)) return;
  entry.done = true;
  if (entry.day && p.tune) p.tune--;
  state.session = null;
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

// { mastered, next, stuck }: topic ids for the parent page. Points that are not on the map are only in `stuck`.
function summary(state, today) {
  const week = addDays(today, -7), progress = progressOf(state);
  // The records as they were a week ago, as far as it matters here: a second right answer since then is taken back.
  const back = records => Object.fromEntries(Object.entries(records).map(([id, r]) => [id, r.stage === MASTERED && addDays(r.due, -GAPS[MASTERED]) > week ? { ...r, stage: 1 } : r]));
  const then = progressOf({ ...state, math: back(state.math), words: back(state.words), topics: back(state.topics), log: state.log.filter(e => e.date <= week) });
  const missed = {}; // topic id: the last two weeks' days with something wrong
  for (const { date, wrong = [], think, dict } of state.log) if (date > addDays(today, -14))
    for (const id of [...wrong, think && !think.ok && THINK_TOPIC[think.id], dict && dict.marks.includes(false) && SENTENCE_TOPIC[dict.id]]) if (ON_MAP.has(id) || state.topics[id] && [...MADE, ...LANGUAGE_TOPICS].includes(id)) (missed[id] ??= new Set()).add(date);
  return {
    mastered: Object.keys(progress).filter(id => isMastered(progress, id) && !isMastered(then, id)),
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
  const waiting = maths.filter(t => isHarder(t.id) && !progress[t.id]).map(t => ({ id: t.id, left: needs(DAILY_INDEX, t.id).filter(i => !proven(progress[i])).length })).sort((a, b) => a.left - b.left);
  return { main, up, next: fresh[0]?.id ?? waiting[0]?.id ?? null, left: fresh.length ? 0 : waiting[0]?.left ?? 0 };
}

// Look for the start again. Practice history, sentences, pictures, challenge questions, English questions and the texts stay.
const restartPlacement = state => ({ ...newState(), dict: state.dict, topics: state.topics, challenge: state.challenge, reading: state.reading, said: state.said, echo: state.echo, lessons: state.lessons, writing: state.writing, spell: state.spell, exam: state.exam, log: state.log });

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
  if (Array.isArray(m?.skip)) out.skip = m.skip.filter(x => text(x, 100)).slice(0, 50);
  if (isObj(marks)) out.marks = Object.fromEntries(Object.entries(marks).filter(([k, x]) => /^[a-z]{1,20}$/.test(k) && int(x, 2)).slice(0, 20));
  if (isObj(c) && ['think', 'write', 'fix'].every(k => Number.isFinite(c[k]) && c[k] >= 0)) out.clock = { think: c.think, write: c.write, fix: c.fix };
  return out;
}

// Returns a clean state, or throws. Never touches the current records.
function importBackup(text) {
  const need = ok => { if (!ok) throw new Error('bad backup'); };
  const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const obj = x => { need(isObj(x)); return x; };
  const bool = x => { need(typeof x === 'boolean'); return x; };
  const int = (x, lo, hi) => { need(Number.isInteger(x) && x >= lo && x <= hi); return x; };
  const id = (x, ids) => { need(ids.includes(x)); return x; };
  const list = (x, clean) => { need(Array.isArray(x)); return x.map(clean); };
  const date = s => { need(typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && addDays(s, 0) === s); return s; };
  const table = (x, ids, clean) => Object.fromEntries(Object.entries(obj(x)).map(([k, r]) => [id(k, ids), clean(obj(r))]));
  const topicId = x => { need(typeof x === 'string' && /^mt_[\w-]+$/.test(x)); return x; };
  const review = r => ({ stage: int(r.stage, 0, KNOWN), due: date(r.due), ...(r.guess === undefined ? {} : { guess: bool(r.guess) }) }); // guess: newer

  const place = x => int(x, 0, 99), TEXT_IDS = Object.keys(TEXTS);
  const reading = r => {
    const now = r.now === null ? null : obj(r.now);
    if (now) { id(now.id, TEXT_IDS); need(Array.isArray(now.got) && now.got.length < TEXTS[now.id][1] && (now.missed === undefined || now.got.at(-1) === false)); }
    // Newer, and a help only: what is wrong in these two is left out, and the rest of the backup still counts.
    const isDate = x => { try { return Boolean(date(x)); } catch { return false; } }, some = {};
    if (isObj(r.taught)) some.taught = Object.fromEntries(Object.entries(r.taught).filter(([k, x]) => /^[a-z]{1,10}$/.test(k) && isObj(x) && isDate(x.date) && Number.isInteger(x.times) && x.times > 0 && x.times < 1000).slice(0, 20).map(([k, x]) => [k, { date: x.date, times: x.times }]));
    if (Array.isArray(r.recent) && r.recent.length <= 4 && r.recent.every(x => [0, 1, 2].includes(x))) some.recent = [...r.recent];
    return { level: int(r.level, 1, 4), good: int(r.good, 0, 1), ...some,
      texts: table(r.texts, TEXT_IDS, t => ({ date: date(t.date), right: place(t.right), of: place(t.of), missed: list(t.missed, x => { need(typeof x === 'string' && /^[a-z]{1,10}$/.test(x)); return x; }) })),
      now: now && { id: now.id, seed: int(now.seed, 0, 1e9), got: list(now.got, bool), ...(now.missed === undefined ? {} : { missed: Array.isArray(now.missed) ? list(now.missed, place) : place(now.missed) }) } };
  };

  const match = (x, form) => { need(typeof x === 'string' && form.test(x)); return x; }, few = x => { need(Array.isArray(x) && x.length <= 50); return list(x, place); };
  const maybe = x => x === null ? null : place(x);
  const piece = w => ({ id: match(obj(w).id, /^[a-z0-9-]{1,40}$/), unit: match(w.unit, /^[a-z0-9]{1,20}$/), seed: int(w.seed, 0, 1e9), step: int(w.step, 1, 4), at: place(w.at),
    seen: few(w.seen), placed: place(w.placed), slips: place(w.slips), missed: bool(w.missed), topic: maybe(w.topic), side: maybe(w.side), who: maybe(w.who), where: maybe(w.where),
    picks: few(w.picks), crossed: few(w.crossed), pages: int(w.pages, 1, 8), ink: list(w.ink, x => match(x, /^(plan-[0-3]|page-[0-7])$/)), date: w.date === null ? null : date(w.date), ...(w.more === undefined ? {} : { more: cleanMore(w.more) }) });

  const CHALLENGE_IDS = CHALLENGES.map(k => k.id);
  const puzzles = c => ({ level: int(c.level, 1, 3), run: list(c.run, x => id(x, CHALLENGE_IDS)), kinds: table(c.kinds, CHALLENGE_IDS, r => ({ date: date(r.date), how: id(r.how, Object.keys(CHALLENGE_GAP)) })) });

  const raw = obj(JSON.parse(text));
  need(raw.v === 2);
  const p = obj(raw.placement), t = obj(raw.think), d = obj(raw.dict);
  const state = {
    v: 2,
    placement: {
      done: bool(p.done), date: p.date === null ? null : date(p.date),
      skill: int(p.skill, 0, SKILLS.length), missed: bool(p.missed), notYet: list(p.notYet, x => id(x, SKILL_IDS)),
      group: int(p.group, 0, WORD_GROUPS.length), groupsNotYet: list(p.groupsNotYet, x => int(x, 0, WORD_GROUPS.length - 1)),
      // Everything called "newer" here is missing in older backups.
      lines: table(p.lines ?? {}, START_ORDER, l => { need(Array.isArray(l.got) && l.got.length <= 2); return { got: list(l.got, bool), level: int(l.level, 1, 3), run: int(l.run, -1, 2), example: bool(l.example) }; }), // newer
      tune: int(p.tune ?? 0, 0, TUNE), // newer
    },
    math: table(raw.math, SKILL_IDS, review),
    words: table(raw.words, WORD_IDS, review),
    think: { at: int(t.at, 0, THINK.length - 1), start: int(t.start, 0, THINK.length - 1), misses: int(t.misses, 0, 2), help: list(t.help, x => id(x, THINK_IDS)) },
    dict: { level: int(d.level, 1, 3), streak: int(d.streak, 0, 2), records: table(d.records, SENTENCE_IDS, r => ({ ok: bool(r.ok), date: date(r.date) })) },
    // newer. Any mt_ id is kept: the map can change.
    topics: Object.fromEntries(Object.entries(obj(raw.topics ?? {})).map(([k, r]) => [topicId(k), { ...review(obj(r)), level: int(r.level, 1, topLevel(k)), run: int(r.run, -1, 1) }])),
    challenge: raw.challenge === undefined ? newState().challenge : puzzles(obj(raw.challenge)), // newer
    reading: raw.reading === undefined ? newState().reading : reading(obj(raw.reading)), // newer
    said: list(raw.said ?? [], x => { need(typeof x === 'string' && x.length < 200 && !/[<>&]/.test(x)); return x; }), // newer
    echo: list(raw.echo ?? [], x => { need(typeof x === 'string' && x.length < 200 && !/[<>&]/.test(x)); return x; }), // newer: sentences of the question after a mistake
    lessons: list(raw.lessons ?? [], l => ({ id: match(obj(l).id, /^[a-z0-9-]{1,20}$/), date: date(l.date), right: place(l.right), of: place(l.of), ...(l.passed === true && { passed: true }) })), // newer. passed: the last two alone were right at once
    writing: list(raw.writing ?? [], piece), // newer
    spell: SPELLING.clean(raw.spell), // newer. What it does not know is left out, the rest still comes back
    exam: raw.exam === undefined ? newState().exam : EXAM.clean(raw.exam, { need, obj, int, bool, date, list }), // newer
    log: list(raw.log, e => {
      need(isObj(e) && Number.isFinite(e.seconds) && e.seconds >= 0);
      const entry = { date: date(e.date), seconds: e.seconds, done: bool(e.done), kind: id(e.kind, ['check', 'practice']) };
      if (e.door !== undefined) entry.door = id(e.door, [...Object.keys(DOORS), 'write', 'exam']); // newer
      if (e.day !== undefined) entry.day = id(e.day, Object.keys(DAYS)); // newer
      if (e.think !== undefined) entry.think = { id: id(obj(e.think).id, THINK_IDS), ok: bool(e.think.ok) };
      if (e.dict !== undefined) { entry.dict = { id: id(obj(e.dict).id, SENTENCE_IDS), marks: list(e.dict.marks, bool) }; need(entry.dict.marks.length === 3); }
      if (e.wrong !== undefined) entry.wrong = list(e.wrong, topicId);
      if (e.fresh !== undefined) { need(Array.isArray(e.fresh) && e.fresh.length <= 3); entry.fresh = list(e.fresh, f => ({ kind: match(obj(f).kind, /^(math|think|made|language)$/), id: match(f.id, /^[A-Za-z0-9_-]{1,40}$/), ok: bool(f.ok) })); }
      if (e.sums !== undefined) entry.sums = list(e.sums, x => id(x, SKILL_IDS)); // newer
      if (e.of !== undefined) { entry.of = int(e.of, 1, 999); entry.right = int(e.right, 0, e.of); } // newer: questions, and right on the first try
      if (e.opened !== undefined) entry.opened = list(e.opened, topicId); // newer: the points that began here
      return entry;
    }),
    session: null,
    parked: {},
  };
  // A check-up of the kind before "where to start" that was not finished: what was answered stays, and practice begins.
  if (!p.done && !Object.keys(state.placement.lines).length && (p.skill || p.group || p.missed)) Object.assign(state.placement, { done: true, date: state.log.at(-1)?.date ?? null });
  return state;
}

if (typeof module !== 'undefined') {
  module.exports = { mathsYear, isHarder, newTopics, DAYS, DOORS, CHALLENGE_GAP, openDoor, SECONDS, READ_SECONDS, estimate, nextDay, readQuestion, readAgain, levelOf, lineOf, SKILL_IDS, THINK_IDS, WORD_IDS, SENTENCE_IDS, KNOWN, LIMIT_SECONDS, dateStr, addDays, newState, INDEX, progressOf, summary, pick, startSession, record, next, freshNote, restartPlacement, exportBackup, importBackup, writingEntry, recordPlanning, repeatable, isDue, after, GOOD_TEXT, recordChallenge };
}
