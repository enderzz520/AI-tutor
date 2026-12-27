// Check-up, review rules and backup. No DOM here, so Node can test it. See docs/plan.md for the rules.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./words.js'), require('./questions.js'), require('./topics.js'), require('./map-rules.js'));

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
const PER_SESSION = { math: 2, made: 3, word: 3 }; // skills (two sums each), questions from MAKERS, words. Always one thinking question and one sentence too
const NEW_TOPICS = 2; // knowledge points started in one day, at most
const STOP_AFTER = 3; // the check-up stops after this many "not yet"

const newState = () => ({
  v: 2,
  placement: { done: false, date: null, skill: 0, missed: false, notYet: [], group: 0, groupsNotYet: [] },
  math: {}, words: {},
  think: { at: 0, start: 0, misses: 0, help: [] },
  dict: { level: 1, streak: 0, records: {} },
  topics: {}, // questions from MAKERS, by knowledge point: { stage, due, level, run }
  log: [],
  session: null,
});

// ---------- Check-up (the first practice) ----------
// The next check-up question, or null when the check-up is finished.
function placementItem(state, rng) {
  const p = state.placement;
  if (p.skill < SKILLS.length && p.notYet.length < STOP_AFTER) {
    const skill = SKILLS[p.skill], last = state.session.items.at(-1);
    let q;
    do q = skill.make(rng); while (last && last.text === q.text);
    return { kind: 'math', id: skill.id, ...q };
  }
  if (p.group < WORD_GROUPS.length && p.groupsNotYet.length < STOP_AFTER) {
    const list = WORD_GROUPS[p.group][1];
    return { kind: 'word', id: list[Math.floor(rng() * list.length)][0] };
  }
  return null;
}

function recordPlacement(state, item, today) {
  const p = state.placement, known = () => ({ stage: KNOWN, due: addDays(today, GAPS[KNOWN]) });
  if (item.kind === 'math') {
    if (!item.ok && !p.missed) { p.missed = true; return; } // one more try, it may have been a slip
    if (item.ok) state.math[item.id] = known(); else p.notYet.push(item.id);
    p.missed = false;
    p.skill++;
  } else {
    if (item.ok) for (const [word] of WORD_GROUPS[p.group][1]) state.words[word] = known();
    else p.groupsNotYet.push(p.group);
    p.group++;
  }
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

// Today's practice, as { math, made, word, think, dict }. New things only where everything needed first is mastered, see map-rules.js.
function plan(state, today, rng) {
  const progress = progressOf(state), known = assumed(INDEX, progress), p = state.placement;
  const think = thinkRecords(state), from = state.think.start;
  // The things nobody has practised yet, in learning order. What is not on the map waits for everything before it in its own list.
  const unseen = (kind, ids, records) => {
    const left = ids.filter(id => !records[id]);
    return left.filter((id, i) => { const topic = topicOf({ kind, id }); return topic ? isOpen(INDEX, progress, topic, known) : i === 0; });
  };
  const order = recommend(INDEX, progress, Infinity).map(x => x.id), rank = id => (order.indexOf(id) + 1 || order.length + 1);
  const sure = id => known.has(id) || isMastered(progress, id);
  const others = Object.entries(state.topics).filter(([id]) => ON_MAP.has(id)), past = others.filter(([, r]) => r.level > 1).length;
  const offOpen = id => (OFF_MAP[id] || []).every(i => sure(i) || state.topics[i] && state.topics[i].stage >= MASTERED) && (!LATE.includes(id) || past >= 3 && past * 2 >= others.length);
  const made = MADE.filter(id => !state.topics[id] && (ON_MAP.has(id) ? isOpen(INDEX, progress, id, known) : offOpen(id)));
  const byStage = made.filter(id => !sure(id)).sort((a, b) => !progress[a] - !progress[b] || rank(a) - rank(b));
  const { level, records } = state.dict, later = SENTENCES.filter(s => !records[s.id]);
  const sentences = [...later.filter(s => s.level >= level), ...later.filter(s => s.level < level)]; // the ones skipped on the way up come last
  const lists = {
    think: unseen('think', [...THINK_IDS.slice(from), ...THINK_IDS.slice(0, from)], think),
    dict: sentences.filter(s => SENTENCE_TOPIC[s.id] ? isOpen(INDEX, progress, SENTENCE_TOPIC[s.id], known) : s.level <= level || later.every(x => x.level >= s.level)).map(s => s.id),
    word: unseen('word', WORD_IDS, state.words),
    made: byStage,
    math: unseen('math', SKILL_IDS, state.math),
  };
  // Started before, probably known, or already asked in the check-up: not new.
  const met = new Set([...p.notYet.map(id => SKILL_TOPIC[id]), ...p.groupsNotYet.map(g => GROUP_TOPIC[WORD_GROUPS[g][0]])]);
  const isNew = topic => topic && !progress[topic] && !known.has(topic) && !met.has(topic);
  // Which points may start today: first for a kind of question that has nothing else to ask, then the ones that lead to the most.
  const empty = { think: !Object.keys(think).length, dict: !Object.keys(state.dict.records).length, word: !Object.keys(state.words).length, made: !made.some(sure) && !Object.keys(state.topics).length, math: !Object.keys(state.math).length };
  const first = Object.keys(lists).filter(kind => lists[kind].length).map(kind => ({ must: empty[kind], topic: topicOf({ kind, id: lists[kind][0] }) })).filter(x => isNew(x.topic));
  const start = [...new Set(first.sort((a, b) => b.must - a.must || (a.must ? 0 : rank(a.topic) - rank(b.topic))).map(x => x.topic))].slice(0, NEW_TOPICS);
  const may = kind => id => { const topic = topicOf({ kind, id }); return !isNew(topic) || start.includes(topic); };
  const mix = list => list.map(id => [rng(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]), hard = list => mix(list.slice(0, 5));
  return {
    math: pick(SKILL_IDS, state.math, { fresh: lists.math.filter(may('math')).slice(0, 1), size: PER_SESSION.math, mix: hard }, today),
    made: pick(MADE, state.topics, { fresh: lists.made.filter(may('made')).slice(0, 1), confirm: made.filter(sure).sort((a, b) => INDEX.byId[b].level - INDEX.byId[a].level), size: PER_SESSION.made, mix }, today),
    word: pick(WORD_IDS, state.words, { fresh: lists.word.filter(may('word')).slice(0, 2), size: PER_SESSION.word, mix: hard }, today),
    think: pick(THINK_IDS, think, { fresh: lists.think.filter(may('think')), size: 1, mix }, today),
    dict: pickSentence(state, lists.dict.filter(may('dict')), today),
    sure,
  };
}

function startSession(state, today, rng = Math.random) {
  const check = !state.placement.done, items = [];
  const chosen = check ? null : plan(state, today, rng);
  state.session = { date: today, kind: check ? 'check' : 'practice', pos: 0, items };
  state.log.push({ date: today, seconds: 0, done: false, kind: state.session.kind });
  if (check) { items.push(placementItem(state, rng)); return; }
  for (const { id, fill } of chosen.math) {
    const make = SKILLS.find(s => s.id === id).make;
    const first = make(rng);
    let second;
    do second = make(rng); while (second.text === first.text);
    items.push({ kind: 'math', id, fill, ...first }, { kind: 'math', id, fill, last: true, ...second });
  }
  const made = chosen.made.filter((x, i) => !x.fill || i < 2);
  if (made.length === 1) made.push({ ...made[0], fill: true }); // two questions about the same thing
  for (const { id, fill } of made) {
    const r = state.topics[id];
    let q;
    for (let i = 0; i < 50 && (!q || items.some(x => x.text === q.text)); i++) q = makeQuestion(id, r ? r.level : 1, rng);
    items.push({ kind: 'made', id, fill, ...(!r && chosen.sure(id) ? { confirm: true } : {}), ...q });
  }
  const { id } = chosen.think[0];
  items.push({ kind: 'think', id, ...THINK.find(t => t.id === id).make(rng) });
  for (const { id, fill } of chosen.word) items.push({ kind: 'word', id, fill, last: true });
  items.push({ kind: 'dict', id: chosen.dict, marks: [null, null, null] });
}

// ---------- Recording answers ----------
// Record the first answer to the current question.
function record(state, ok, today) {
  const { items, pos, kind } = state.session, item = items[pos], entry = state.log.at(-1);
  if (item.ok !== undefined) return;
  item.ok = ok;
  if (kind === 'check') recordPlacement(state, item, today);
  else if (item.kind === 'think') { entry.think = { id: item.id, ok }; recordThink(state, item.id, ok); }
  else if (item.kind === 'dict') { recordSentence(state.dict, item.id, ok, today); entry.dict = { id: item.id, marks: item.marks }; }
  else if (item.kind === 'made') recordMade(state.topics, item, today);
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
function recordMade(topics, item, today) {
  const { level = 1, run = 0, ...old } = topics[item.id] || {}, { ok } = item;
  const r = !ok ? { stage: 0, due: today } : item.confirm ? { stage: KNOWN, due: addDays(today, GAPS[KNOWN]) } : item.fill ? old : after(topics[item.id], today);
  const twice = run === (ok ? 1 : -1);
  topics[item.id] = { stage: r.stage, due: r.due, level: twice ? Math.min(Math.max(level + run, 1), 3) : level, run: twice ? 0 : ok ? 1 : -1 };
}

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

// Move on. Ends the session after the last question, or once time is up.
function next(state, today, rng = Math.random) {
  const entry = state.log.at(-1), { items, kind } = state.session, p = state.placement;
  if (kind === 'check') {
    const item = placementItem(state, rng);
    if (item) items.push(item);
    else {
      p.done = true;
      p.date = today;
      state.think.start = state.think.at = Object.keys(state.math).length > 12 ? 4 : 0;
    }
  }
  state.session.pos++;
  if (state.session.pos < items.length && entry.seconds < LIMIT_SECONDS) return;
  entry.done = true;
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
    next: recommend(INDEX, progress),
    stuck: Object.keys(missed).filter(id => missed[id].size >= 3 && !isMastered(ON_MAP.has(id) ? progress : state.topics, id)).sort((a, b) => missed[b].size - missed[a].size),
  };
}

// Start the check-up again. Practice history, sentences and the picture questions stay.
const restartPlacement = state => ({ ...newState(), dict: state.dict, topics: state.topics, log: state.log });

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

  const raw = obj(JSON.parse(text));
  need(raw.v === 2);
  const p = obj(raw.placement), t = obj(raw.think), d = obj(raw.dict);
  return {
    v: 2,
    placement: {
      done: bool(p.done), date: p.date === null ? null : date(p.date),
      skill: int(p.skill, 0, SKILLS.length), missed: bool(p.missed), notYet: list(p.notYet, x => id(x, SKILL_IDS)),
      group: int(p.group, 0, WORD_GROUPS.length), groupsNotYet: list(p.groupsNotYet, x => int(x, 0, WORD_GROUPS.length - 1)),
    },
    math: table(raw.math, SKILL_IDS, review),
    words: table(raw.words, WORD_IDS, review),
    think: { at: int(t.at, 0, THINK.length - 1), start: int(t.start, 0, THINK.length - 1), misses: int(t.misses, 0, 2), help: list(t.help, x => id(x, THINK_IDS)) },
    dict: { level: int(d.level, 1, 3), streak: int(d.streak, 0, 2), records: table(d.records, SENTENCE_IDS, r => ({ ok: bool(r.ok), date: date(r.date) })) },
    // Newer than the first backups, so they may be missing. Any mt_ id is kept: the map can change.
    topics: Object.fromEntries(Object.entries(obj(raw.topics ?? {})).map(([k, r]) => [topicId(k), { ...review(obj(r)), level: int(r.level, 1, 3), run: int(r.run, -1, 1) }])),
    log: list(raw.log, e => {
      need(isObj(e) && Number.isFinite(e.seconds) && e.seconds >= 0);
      const entry = { date: date(e.date), seconds: e.seconds, done: bool(e.done), kind: id(e.kind, ['check', 'practice']) };
      if (e.think !== undefined) entry.think = { id: id(obj(e.think).id, THINK_IDS), ok: bool(e.think.ok) };
      if (e.dict !== undefined) { entry.dict = { id: id(obj(e.dict).id, SENTENCE_IDS), marks: list(e.dict.marks, bool) }; need(entry.dict.marks.length === 3); }
      if (e.wrong !== undefined) entry.wrong = list(e.wrong, topicId);
      return entry;
    }),
    session: null,
  };
}

if (typeof module !== 'undefined') {
  module.exports = { SKILL_IDS, THINK_IDS, WORD_IDS, SENTENCE_IDS, KNOWN, LIMIT_SECONDS, dateStr, addDays, newState, INDEX, progressOf, summary, pick, startSession, record, next, restartPlacement, exportBackup, importBackup };
}
