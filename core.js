// Check-up, review rules and backup. No DOM here, so Node can test it. See docs/plan.md for the rules.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./words.js'), require('./questions.js'), require('./topics.js'), require('./map-rules.js'), require('./start.js'));
if (typeof module !== 'undefined') globalThis.READING = require('./reading.js'); // it needs start.js

const INDEX = indexMap(MAP, COVERED);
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
// A reading day and a language day take turns. How many of each: math counts skills (two sums each). Always one thinking question too.
const DAYS = {
  reading: { math: 0, language: 0, made: 2, word: 2, dict: 0 }, // and one short text with all its questions
  language: { math: 2, language: 4, made: 3, word: 3, dict: 1 },
};
// A guess at the seconds a slow child needs. Change them here when real times are known. A language day that comes out too long loses sums first.
const SECONDS = { math: 30, language: 40, write: 65, made: 75, think: 120, word: 40, dict: 120, example: 25 }; // write: find the wrong word and write it
const READ_SECONDS = { 1: { text: 110, ask: 32 }, 2: { text: 150, ask: 38 }, 3: { text: 220, ask: 40 } }; // by level: 60 to 100, 100 to 180 and 180 to 280 words
const NEW_TOPICS = 2; // knowledge points started in one day, at most. A short text comes by its level, so its questions do not count
const STOP_AFTER = 3; // looking for the first words to learn stops after this many "not yet"
const FIRST_WORDS = 10; // word groups on the first day of "where to start", the others on the second
const TUNE = 5; // the levels found there move faster in this many practices afterwards
const GOOD_TEXT = 0.8, HARD_TEXT = 0.5; // right on the first try: 2 good texts in a row are a level up, a hard one is a level down
const REMEMBER = 40; // sentences of the English questions that do not come again soon

const newState = () => ({
  v: 2,
  // skill, missed and notYet are from the check-up before this one. lines: { got: [right?, right?], level, run, example }. tune: practices left
  placement: { done: false, date: null, skill: 0, missed: false, notYet: [], group: 0, groupsNotYet: [], lines: {}, tune: 0 },
  math: {}, words: {},
  think: { at: 0, start: 0, misses: 0, help: [] },
  dict: { level: 1, streak: 0, records: {} },
  topics: {}, // questions from MAKERS, English questions and reading, by knowledge point: { stage, due, level, run }
  reading: { level: 1, good: 0, texts: {}, now: null }, // texts: { date, right, of, missed }. now: the text that is not finished, { id, seed, got, missed }
  said: [], // the last sentences of the English questions
  log: [],
  session: null,
});

// ---------- Where to start (the first two practices) ----------
const repeatable = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const lineDone = (p, id) => p.lines[id]?.got.length === 2;
const wordsDone = (p, groups = WORD_GROUPS.length) => p.group >= groups || p.groupsNotYet.length >= STOP_AFTER;

// The next question, or null when this day is finished: first the lines of the day, then words.
function placementItem(state, rng) {
  const p = state.placement, { items, half } = state.session, tail = items.slice(items.findLastIndex(i => i.easy) + 1).slice(-3);
  if (tail.length === 3 && tail.every(i => i.ok === false)) return { kind: 'math', id: 'within10', easy: true, ...SKILLS[0].make(rng) }; // one they can do
  const line = START_ORDER.slice(0, half ? 5 : 10).find(id => !lineDone(p, id));
  if (line) { const { got = [] } = p.lines[line] ?? {}, level = got.length ? got[0] ? 3 : 1 : 2; return { ...START_LINES[line].make(rng, level), line, level }; }
  if (wordsDone(p, half ? FIRST_WORDS : undefined)) return null;
  const list = WORD_GROUPS[p.group][1];
  return { kind: 'word', id: list[Math.floor(rng() * list.length)][0] };
}

function recordPlacement(state, item, today) {
  const p = state.placement;
  if (item.easy) return;
  if (item.line) (p.lines[item.line] ??= { got: [], level: 1, run: 0, example: false }).got.push(item.ok);
  else if (item.kind === 'word') {
    if (item.ok) for (const [word] of WORD_GROUPS[p.group][1]) raise(state.words, word, KNOWN, today);
    else p.groupsNotYet.push(p.group);
    p.group++;
  } else if (item.ok) raise(state.math, item.id, KNOWN, today); // a sum from the check-up before this one
}

// Taken as known. Never takes away what is there already.
function raise(records, id, stage, today, more) {
  if (!records[id] || records[id].stage < stage) records[id] = { ...records[id], ...more, stage, due: addDays(today, stage === KNOWN ? GAPS[KNOWN] : GAPS[1]) };
}
// Not as sure as it looked: asked again soon.
function lower(records, id, today) { if (records[id] && records[id].stage >= MASTERED) Object.assign(records[id], { stage: 1, due: today }); }

// Both days are finished: what the ten lines say about every knowledge point.
function setStart(state, today) {
  const { lines } = state.placement, sure = id => lines[id].got.every(Boolean);
  for (const [id, line] of Object.entries(lines)) {
    const [second, other] = line.got;
    line.level = second ? 3 : other ? 2 : 1; // right on level 2: start with level 3
    line.example = !sure(id); // begins with one that is done for them
    START_LINES[id].rungs.forEach((topics, i) => topics.forEach(topic => {
      if (i + 1 < line.level) raise(state.topics, topic, KNOWN, today, { level: line.level, run: 0 });
      else if (sure(id)) raise(state.topics, topic, MASTERED, today, { level: line.level, run: 0 }); // and looked at again in 3 days
    }));
  }
  // The same point can be in two lines. Known in one of them is enough, so this comes after all of them.
  const known = new Set(Object.entries(lines).flatMap(([id, l]) => START_LINES[id].rungs.filter((_, i) => i + 1 < l.level || sure(id)).flat()));
  for (const [id, line] of Object.entries(lines)) for (const topic of [...START_LINES[id].rungs.flat(), ...START_LINES[id].topics]) if (state.topics[topic]) {
    if (!known.has(topic) && START_LINES[id].rungs.flat().includes(topic)) lower(state.topics, topic, today);
    Object.assign(state.topics[topic], { level: line.level, run: 0 });
  }
  setSums(state, today);
  if (sure('add')) for (const id of SUM_RUNGS[2]) raise(state.math, id, MASTERED, today);
  if (lines.place.level === 3) raise(state.math, 'place3', KNOWN, today);
  if (lines.steps.level === 3) for (const id of ['twos', 'times5and10']) raise(state.math, id, KNOWN, today);
  if (sure('steps')) for (const id of ['times3and4', 'divide']) raise(state.math, id, MASTERED, today);
  state.think.start = state.think.at = THINK_FROM[lines.steps.level - 1];
  // Long texts only when all four questions were right
  Object.assign(state.reading, { level: sure('find') && sure('infer') ? 3 : Math.min(lines.find.level, lines.infer.level, 2), good: 0 });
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
  const found = {}, add = (id, r) => (found[id] ??= []).push(r);
  for (const [ids, records, table] of [[SKILL_IDS, state.math, SKILL_TOPIC], [WORD_IDS, state.words, WORD_TOPIC], [THINK_IDS, thinkRecords(state), THINK_TOPIC]]) {
    const groups = {};
    for (const id of ids) if (table[id]) (groups[table[id]] ??= []).push(records[id]);
    for (const [topic, list] of Object.entries(groups)) {
      const has = list.filter(Boolean).sort((a, b) => b.stage - a.stage), at = has[Math.ceil(list.length * 0.8) - 1];
      if (has.length) add(topic, { stage: at ? at.stage : Math.min(has[0].stage, 1), due: has.map(r => r.due).sort()[0] });
    }
  }
  for (const [id, r] of [...Object.entries(dictRecords(state)), ...Object.entries(state.topics)]) if (ON_MAP.has(id)) add(id, r);
  // Wrong in one kind of question is enough to go back.
  return Object.fromEntries(Object.entries(found).map(([id, list]) =>
    [id, { stage: list.some(r => !r.stage) ? 0 : Math.max(...list.map(r => r.stage)), due: list.map(r => r.due).sort()[0] }]));
}

// ---------- Choosing what to practise ----------
// Up to `size` ids, in this order: wrong last time and learning (due), new, checks that are due, things to confirm, known ones that are not due (fill).
function pick(ids, records, { fresh = [], confirm = [], size, mix = list => list }, today) {
  const hardestFirst = ids.filter(id => records[id]).reverse();
  const byDue = (a, b) => records[a].due < records[b].due ? -1 : records[a].due > records[b].due ? 1 : 0;
  const due = hardestFirst.filter(id => isDue(records[id], today));
  const wrong = due.filter(id => records[id].stage === 0);
  const active = [...wrong, ...due.filter(id => records[id].stage > 0 && records[id].stage < KNOWN).sort(byDue)];
  const chosen = active.slice(0, size);
  const add = list => chosen.push(...list.filter(id => !chosen.includes(id)).slice(0, size - chosen.length));
  if (wrong.length <= 1) add(fresh);
  add(due.filter(id => records[id].stage === KNOWN).sort(byDue));
  add(confirm);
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

// Today's practice, as { math, language, made, word, think, dict }. size: one of DAYS. New things only where everything needed first is mastered, see map-rules.js.
function plan(state, today, rng, size) {
  const progress = progressOf(state), known = assumed(INDEX, progress), p = state.placement;
  const think = thinkRecords(state), from = state.think.start;
  // The things nobody has practised yet, in learning order. What is not on the map waits for everything before it in its own list.
  const unseen = (kind, ids, records) => {
    const left = ids.filter(id => !records[id]);
    return left.filter((id, i) => { const topic = topicOf({ kind, id }); return topic ? isOpen(INDEX, progress, topic, known) : i === 0; });
  };
  // The easiest kind of thinking question is always open, so there is always one. Change from a note needs groups first.
  const thinkOpen = ids => { const open = unseen('think', ids, think); return ids.filter(id => !think[id] && (id === THINK_IDS[0] || open.includes(id) && (id !== 'change' || think.groupsPlus?.stage >= MASTERED))); };
  const order = recommend(INDEX, progress, Infinity).map(x => x.id), rank = id => (order.indexOf(id) + 1 || order.length + 1);
  const sure = id => known.has(id) || isMastered(progress, id);
  const others = Object.entries(state.topics).filter(([id]) => ON_MAP.has(id) && MADE.includes(id)), past = others.filter(([, r]) => r.level > 1).length;
  const offOpen = id => (OFF_MAP[id] || []).every(i => sure(i) || state.topics[i] && state.topics[i].stage >= MASTERED) && (!LATE.includes(id) || past >= 3 && past * 2 >= others.length);
  const made = MADE.filter(id => !state.topics[id] && (ON_MAP.has(id) ? isOpen(INDEX, progress, id, known) : offOpen(id)));
  const language = LANGUAGE_TOPICS.filter(id => !state.topics[id] && isOpen(INDEX, progress, id, known));
  const newest = list => list.filter(id => !sure(id)).sort((a, b) => !progress[a] - !progress[b] || rank(a) - rank(b));
  const { level, records } = state.dict, later = SENTENCES.filter(s => !records[s.id]);
  const sentences = [...later.filter(s => s.level >= level), ...later.filter(s => s.level < level)]; // the ones skipped on the way up come last
  const lists = {
    think: thinkOpen([...THINK_IDS.slice(from), ...THINK_IDS.slice(0, from)]),
    dict: sentences.filter(s => SENTENCE_TOPIC[s.id] ? isOpen(INDEX, progress, SENTENCE_TOPIC[s.id], known) : s.level <= level || later.every(x => x.level >= s.level)).map(s => s.id),
    language: newest(language),
    word: unseen('word', WORD_IDS, state.words),
    made: newest(made),
    math: unseen('math', SKILL_IDS, state.math),
  };
  for (const kind in size) if (!size[kind]) lists[kind] = [];
  // Started before, probably known, or already asked in the check-up: not new.
  const met = new Set([...p.notYet.map(id => SKILL_TOPIC[id]), ...p.groupsNotYet.map(g => GROUP_TOPIC[WORD_GROUPS[g][0]]),
    ...Object.entries(p.lines).flatMap(([id, l]) => [...START_LINES[id].rungs.slice(0, l.level).flat(), ...START_LINES[id].topics])]);
  const isNew = topic => topic && !progress[topic] && !known.has(topic) && !met.has(topic);
  // Which points may start today: first for a kind of question that has nothing else to ask, then the ones that lead to the most.
  const empty = { think: !Object.keys(think).length, dict: !Object.keys(state.dict.records).length, language: !language.some(sure) && !LANGUAGE_TOPICS.some(id => state.topics[id]), word: !Object.keys(state.words).length, made: !made.some(sure) && !Object.keys(state.topics).length, math: !Object.keys(state.math).length };
  const first = Object.keys(lists).filter(kind => lists[kind].length).map(kind => ({ must: empty[kind], topic: topicOf({ kind, id: lists[kind][0] }) })).filter(x => isNew(x.topic));
  const start = [...new Set(first.sort((a, b) => b.must - a.must || (a.must ? 0 : rank(a.topic) - rank(b.topic))).map(x => x.topic))].slice(0, NEW_TOPICS);
  const may = kind => id => { const topic = topicOf({ kind, id }); return !isNew(topic) || start.includes(topic); };
  const mix = list => list.map(id => [rng(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]), hard = list => mix(list.slice(0, 5));
  return {
    math: pick(SKILL_IDS, state.math, { fresh: lists.math.filter(may('math')).slice(0, 1), size: size.math, mix: hard }, today),
    language: pick(LANGUAGE_TOPICS, state.topics, { fresh: lists.language.filter(may('language')).slice(0, 2), confirm: language.filter(sure).sort((a, b) => INDEX.byId[b].level - INDEX.byId[a].level), size: size.language, mix }, today),
    made: pick(MADE, state.topics, { fresh: lists.made.filter(may('made')).slice(0, 1), confirm: made.filter(sure).sort((a, b) => INDEX.byId[b].level - INDEX.byId[a].level), size: size.made, mix }, today),
    word: pick(WORD_IDS, state.words, { fresh: lists.word.filter(may('word')).slice(0, 2), size: size.word, mix: hard }, today),
    think: pick(THINK_IDS, think, { fresh: lists.think.filter(may('think')), size: 1, mix: list => mix(list).sort((a, b) => !think[a].stage - !think[b].stage) }, today), // the ones that wait for a week come last
    dict: size.dict ? pickSentence(state, lists.dict.filter(may('dict')), today) : null,
    sure,
  };
}

// Seconds for a list of questions, by the tables at the top.
function estimate(items) {
  let text = null;
  return items.reduce((n, i) => {
    if (i.example) return n + SECONDS.example;
    if (i.kind !== 'read') return n + SECONDS[i.write ? 'write' : i.kind];
    const { text: whole, ask } = READ_SECONDS[TEXTS[i.id]?.[0] ?? 1], first = text !== i.id;
    text = i.id;
    return n + ask + (first ? whole : 0);
  }, 0);
}

// The day after a finished reading day is a language day, and the other way round.
const nextDay = state => state.log.filter(e => e.done && e.day).length % 2 ? 'language' : 'reading';

// A text of the child's level that is not read yet, else of the nearest level. When all are read: the one from longest ago.
function nextText({ reading: { level, texts } }, rng) {
  const ids = Object.keys(TEXTS), left = ids.filter(id => !texts[id]), away = id => Math.abs(TEXTS[id][0] - level) + (TEXTS[id][0] > level ? .5 : 0);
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

function startSession(state, today, rng = Math.random) {
  const check = !state.placement.done, items = [], day = check ? null : nextDay(state), size = DAYS[day];
  const chosen = check ? null : plan(state, today, rng, size);
  state.session = { date: today, kind: check ? 'check' : 'practice', pos: 0, items };
  state.log.push({ date: today, seconds: 0, done: false, kind: state.session.kind, ...(day && { day }) });
  if (check) {
    if (!START_ORDER.slice(0, 5).every(id => lineDone(state.placement, id))) state.session.half = true;
    items.push(placementItem(state, rng));
    return;
  }
  if (day === 'reading') items.push(...readItems(state, rng));
  for (const { id, fill } of chosen.math) {
    const make = SKILLS.find(s => s.id === id).make;
    const first = make(rng);
    let second;
    do second = make(rng); while (second.text === first.text);
    items.push({ kind: 'math', id, fill, ...first }, { kind: 'math', id, fill, last: true, ...second });
  }
  if (chosen.dict) state.said = addSentences(state, items, chosen, rng);
  const made = chosen.made.filter((x, i) => !x.fill || i < 2);
  if (made.length === 1) made.push({ ...made[0], fill: true }); // two questions about the same thing
  for (const { id, fill } of made) {
    let q;
    for (let i = 0; i < 50 && (!q || items.some(x => x.text === q.text)); i++) q = makeQuestion(id, levelOf(state, { kind: 'made', id }), rng);
    items.push({ kind: 'made', id, fill, ...(!state.topics[id] && chosen.sure(id) ? { confirm: true } : {}), ...q });
  }
  const { id } = chosen.think[0];
  items.push({ kind: 'think', id, ...THINK.find(t => t.id === id).make(rng) });
  for (const { id, fill } of chosen.word) items.push({ kind: 'word', id, fill, last: true });
  if (chosen.dict) items.push({ kind: 'dict', id: chosen.dict, marks: [null, null, null] });
  addExamples(state, items, chosen, rng);
  // Too long: the second skill goes first, then the third picture question.
  const drop = f => { if (estimate(items) > LIMIT_SECONDS) for (const x of items.filter(f)) items.splice(items.indexOf(x), 1); };
  drop(i => i.kind === 'math' && i.id === chosen.math[1]?.id);
  const third = items.filter(i => i.kind === 'made' && !i.example)[2];
  drop(i => i === third);
}

// The sentences that are read out today
const dictated = ({ word, dict }) => [...word.map(w => WORDS[w.id]), ...(dict ? [SENTENCES.find(s => s.id === dict).text] : [])];

// Four questions about English. No sentence comes twice in a day, not in the dictation either, and the last ones wait a while.
function addSentences(state, items, chosen, rng) {
  const topics = [...chosen.language], spoken = chosen.word.map(w => w.id), today = dictated(chosen);
  for (let i = 0; topics.length && topics.length < DAYS.language.language; i++) topics.push({ id: topics[i].id, fill: true });
  let said = state.said;
  for (const { id, fill } of topics) {
    const level = levelOf(state, { kind: 'language', id }), q = makeLanguage(id, level, rng, new Set([...today, ...said]), spoken) ?? makeLanguage(id, level, rng, new Set(today), spoken);
    if (!q) continue;
    items.push({ kind: 'language', id, fill, ...(!state.topics[id] && chosen.sure(id) && !items.some(i => i.id === id) ? { confirm: true } : {}), ...q });
    today.push(...q.keys);
    said = [...said, ...q.keys].slice(-REMEMBER);
  }
  return said;
}

// "Look how this one is done": before the first question of a line that was not right at the start. Two in a practice at most.
function addExamples(state, items, chosen, rng) {
  let left = 2;
  for (const item of [...items]) {
    const line = state.placement.lines[lineOf(item)];
    if (!left || !line?.example) continue;
    const { id, kind } = item, used = new Set([...items.flatMap(i => i.keys ?? []), ...dictated(chosen)]);
    let q;
    for (let i = 0; i < 50 && (!q || items.some(x => x.text === q.text && !x.keys)); i++) q = kind === 'math' ? SKILLS.find(s => s.id === id).make(rng) : kind === 'think' ? THINK.find(t => t.id === id).make(rng)
      : kind === 'made' ? makeQuestion(id, item.level, rng) : makeLanguage(id, item.level, rng, used, chosen.word.map(w => w.id));
    line.example = false;
    if (!q) continue;
    items.splice(items.indexOf(item), 0, { kind, id, ...q, example: true, ok: true, given: q.answer });
    left--;
  }
}

// ---------- Recording answers ----------
// Record the first answer to the current question.
function record(state, ok, today) {
  const { items, pos, kind } = state.session, item = items[pos], entry = state.log.at(-1);
  if (item.ok !== undefined) return;
  item.ok = ok;
  if (kind === 'practice') tuneLine(state, item, today);
  if (kind === 'check') recordPlacement(state, item, today);
  else if (item.kind === 'think') { entry.think = { id: item.id, ok }; recordThink(state, item.id, ok); }
  else if (item.kind === 'dict') { recordSentence(state.dict, item.id, ok, today); entry.dict = { id: item.id, marks: item.marks }; }
  else if (item.kind === 'made' || item.kind === 'language') recordMade(state, item, today);
  else if (item.kind === 'read') recordRead(state, item, today);
  else recordReview(item.kind === 'math' ? state.math : state.words, item, items[pos - 1], today);
  const topic = topicOf(item);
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
  const r = !ok ? { stage: 0, due: today } : item.confirm ? { stage: KNOWN, due: addDays(today, GAPS[KNOWN]) } : item.fill ? old : after(topics[item.id], today);
  const twice = run === (ok ? 1 : -1);
  topics[item.id] = { stage: r.stage, due: r.due, level: line ? line.level : twice ? Math.min(Math.max(level + run, 1), 3) : level, run: line || twice ? 0 : ok ? 1 : -1 };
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
  reading.good = share >= GOOD_TEXT && level >= reading.level ? reading.good + 1 : 0;
  if (reading.good === 2) Object.assign(reading, { level: Math.min(reading.level + 1, 3), good: 0 });
  else if (share < HARD_TEXT && level <= reading.level) reading.level = Math.max(reading.level - 1, 1);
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

// Move on. Ends the session after the last question, or once time is up. A text that was begun can be finished.
function next(state, today, rng = Math.random) {
  const entry = state.log.at(-1), { items, kind } = state.session, p = state.placement;
  if (kind === 'check') {
    const item = placementItem(state, rng);
    if (item) items.push(item);
    else if (START_ORDER.every(id => lineDone(p, id)) && wordsDone(p)) {
      Object.assign(p, { done: true, date: today, tune: TUNE });
      setStart(state, today);
    }
  }
  state.session.pos++;
  if (state.session.pos < items.length && (entry.seconds < LIMIT_SECONDS || items[state.session.pos].kind === 'read')) return;
  entry.done = true;
  if (kind === 'practice' && p.tune) p.tune--;
  state.session = null;
}

// ---------- For the grown-ups ----------
// { mastered, next, stuck }: topic ids for the parent page. Points that are not on the map are only in `stuck`.
function summary(state, today) {
  const week = addDays(today, -7), progress = progressOf(state);
  // The records as they were a week ago, as far as it matters here: a second right answer since then is taken back.
  const back = records => Object.fromEntries(Object.entries(records).map(([id, r]) => [id, r.stage === MASTERED && addDays(r.due, -GAPS[MASTERED]) > week ? { ...r, stage: 1 } : r]));
  const then = progressOf({ ...state, math: back(state.math), words: back(state.words), topics: back(state.topics), log: state.log.filter(e => e.date <= week) });
  const missed = {}; // topic id: the last two weeks' days with something wrong
  for (const { date, wrong = [], think, dict } of state.log) if (date > addDays(today, -14))
    for (const id of [...wrong, think && !think.ok && THINK_TOPIC[think.id], dict && dict.marks.includes(false) && SENTENCE_TOPIC[dict.id]]) if (ON_MAP.has(id) || state.topics[id] && makersOf(id).length) (missed[id] ??= new Set()).add(date);
  return {
    mastered: Object.keys(progress).filter(id => isMastered(progress, id) && !isMastered(then, id)),
    next: suggest(INDEX, progress),
    stuck: Object.keys(missed).filter(id => missed[id].size >= 3 && !isMastered(ON_MAP.has(id) ? progress : state.topics, id)).sort((a, b) => missed[b].size - missed[a].size),
  };
}

// Look for the start again. Practice history, sentences, pictures, English questions and the texts stay.
const restartPlacement = state => ({ ...newState(), dict: state.dict, topics: state.topics, reading: state.reading, said: state.said, log: state.log });

// ---------- Backup ----------
const exportBackup = ({ session, ...rest }) => JSON.stringify(rest);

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
  const review = r => ({ stage: int(r.stage, 0, KNOWN), due: date(r.due) });

  const place = x => int(x, 0, 99), TEXT_IDS = Object.keys(TEXTS);
  const reading = r => {
    const now = r.now === null ? null : obj(r.now);
    if (now) { id(now.id, TEXT_IDS); need(Array.isArray(now.got) && now.got.length < TEXTS[now.id][1] && (now.missed === undefined || now.got.at(-1) === false)); }
    return { level: int(r.level, 1, 3), good: int(r.good, 0, 1),
      texts: table(r.texts, TEXT_IDS, t => ({ date: date(t.date), right: place(t.right), of: place(t.of), missed: list(t.missed, x => { need(typeof x === 'string' && /^[a-z]{1,10}$/.test(x)); return x; }) })),
      now: now && { id: now.id, seed: int(now.seed, 0, 1e9), got: list(now.got, bool), ...(now.missed === undefined ? {} : { missed: Array.isArray(now.missed) ? list(now.missed, place) : place(now.missed) }) } };
  };

  const raw = obj(JSON.parse(text));
  need(raw.v === 2);
  const p = obj(raw.placement), t = obj(raw.think), d = obj(raw.dict);
  return {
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
    topics: Object.fromEntries(Object.entries(obj(raw.topics ?? {})).map(([k, r]) => [topicId(k), { ...review(obj(r)), level: int(r.level, 1, 3), run: int(r.run, -1, 1) }])),
    reading: raw.reading === undefined ? newState().reading : reading(obj(raw.reading)), // newer
    said: list(raw.said ?? [], x => { need(typeof x === 'string' && x.length < 200 && !/[<>&]/.test(x)); return x; }), // newer
    log: list(raw.log, e => {
      need(isObj(e) && Number.isFinite(e.seconds) && e.seconds >= 0);
      const entry = { date: date(e.date), seconds: e.seconds, done: bool(e.done), kind: id(e.kind, ['check', 'practice']) };
      if (e.day !== undefined) entry.day = id(e.day, Object.keys(DAYS)); // newer
      if (e.think !== undefined) entry.think = { id: id(obj(e.think).id, THINK_IDS), ok: bool(e.think.ok) };
      if (e.dict !== undefined) { entry.dict = { id: id(obj(e.dict).id, SENTENCE_IDS), marks: list(e.dict.marks, bool) }; need(entry.dict.marks.length === 3); }
      if (e.wrong !== undefined) entry.wrong = list(e.wrong, topicId);
      return entry;
    }),
    session: null,
  };
}

if (typeof module !== 'undefined') {
  module.exports = { DAYS, SECONDS, READ_SECONDS, estimate, nextDay, readQuestion, readAgain, levelOf, lineOf, SKILL_IDS, THINK_IDS, WORD_IDS, SENTENCE_IDS, KNOWN, LIMIT_SECONDS, dateStr, addDays, newState, INDEX, progressOf, summary, pick, startSession, record, next, restartPlacement, exportBackup, importBackup };
}
