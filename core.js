// Check-up, review rules and backup. No DOM here, so Node can test it. See docs/plan.md for the rules.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./words.js'), require('./questions.js'));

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
const PER_SESSION = 3; // skills, and words
const STOP_AFTER = 3; // the check-up stops after this many "not yet"

const newState = () => ({
  v: 2,
  placement: { done: false, date: null, skill: 0, missed: false, notYet: [], group: 0, groupsNotYet: [] },
  math: {}, words: {},
  think: { at: 0, start: 0, misses: 0, help: [] },
  dict: { level: 1, streak: 0, records: {} },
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

// ---------- Choosing what to practise ----------
// Up to 3 ids, in this order: wrong last time and learning (due), new, checks that are due, hardest known ones.
function pick(ids, records, maxNew, today) {
  const hardestFirst = ids.filter(id => records[id]).reverse();
  const byDue = (a, b) => records[a].due < records[b].due ? -1 : records[a].due > records[b].due ? 1 : 0;
  const isDue = id => records[id].due <= today;
  const wrong = hardestFirst.filter(id => records[id].stage === 0);
  const active = [...wrong, ...hardestFirst.filter(id => records[id].stage > 0 && records[id].stage < KNOWN && isDue(id)).sort(byDue)];
  const chosen = active.slice(0, PER_SESSION);
  const add = list => chosen.push(...list.filter(id => !chosen.includes(id)).slice(0, PER_SESSION - chosen.length));
  if (wrong.length <= 1 && active.length <= 2) add(ids.filter(id => !records[id]).slice(0, maxNew));
  add(hardestFirst.filter(id => records[id].stage === KNOWN && isDue(id)).sort(byDue));
  const due = new Set(chosen);
  add(hardestFirst);
  return chosen.map(id => ({ id, fill: !due.has(id) }));
}

function pickSentence({ level, records }) {
  const wrong = SENTENCES.find(s => records[s.id] && !records[s.id].ok);
  if (wrong) return wrong.id;
  const unseen = SENTENCES.filter(s => !records[s.id]);
  const next = unseen.find(s => s.level >= level) || unseen[0];
  if (next) return next.id;
  return SENTENCE_IDS.reduce((a, b) => records[b].date < records[a].date ? b : a);
}

function startSession(state, today, rng = Math.random) {
  const check = !state.placement.done, items = [];
  state.session = { date: today, kind: check ? 'check' : 'practice', pos: 0, items };
  state.log.push({ date: today, seconds: 0, done: false, kind: state.session.kind });
  if (check) { items.push(placementItem(state, rng)); return; }
  for (const { id, fill } of pick(SKILL_IDS, state.math, 1, today)) {
    const make = SKILLS.find(s => s.id === id).make;
    const first = make(rng);
    let second;
    do second = make(rng); while (second.text === first.text);
    items.push({ kind: 'math', id, fill, ...first }, { kind: 'math', id, fill, last: true, ...second });
  }
  const think = THINK[state.think.at];
  items.push({ kind: 'think', id: think.id, ...think.make(rng) });
  for (const { id, fill } of pick(WORD_IDS, state.words, 2, today)) items.push({ kind: 'word', id, fill, last: true });
  items.push({ kind: 'dict', id: pickSentence(state.dict), marks: [null, null, null] });
}

// ---------- Recording answers ----------
// Record the first answer to the current question.
function record(state, ok, today) {
  const { items, pos, kind } = state.session, item = items[pos], entry = state.log.at(-1);
  if (item.ok !== undefined) return;
  item.ok = ok;
  if (kind === 'check') recordPlacement(state, item, today);
  else if (item.kind === 'think') { recordThink(state.think, item.id, ok); entry.think = { id: item.id, ok }; }
  else if (item.kind === 'dict') { recordSentence(state.dict, item.id, ok, today); entry.dict = { id: item.id, marks: item.marks }; }
  else recordReview(item.kind === 'math' ? state.math : state.words, item, items[pos - 1], today);
}

function recordReview(records, item, before, today) {
  if (!item.ok) { records[item.id] = { stage: 0, due: today }; return; }
  if (item.fill || !item.last || (item.kind === 'math' && !before.ok)) return;
  const stage = Math.min((records[item.id] ? records[item.id].stage : 0) + 1, KNOWN);
  records[item.id] = { stage, due: addDays(today, GAPS[stage]) };
}

// Right: next type. Wrong: same type next time, but after 3 in a row move on and ask a grown-up to help.
function recordThink(think, id, ok) {
  if (ok) think.help = think.help.filter(x => x !== id);
  else if (++think.misses < 3) return;
  else if (!think.help.includes(id)) think.help.push(id);
  think.misses = 0;
  think.at = think.at + 1 < THINK.length ? think.at + 1 : think.start;
}

// 3 sentences in a row right on the first try: next level.
function recordSentence(dict, id, ok, today) {
  const first = !dict.records[id], { level } = SENTENCES.find(s => s.id === id);
  if (level > dict.level) { dict.level = level; dict.streak = 0; } // the level below ran out of sentences
  dict.records[id] = { ok, date: today };
  if (!ok) dict.streak = 0;
  else if (first && ++dict.streak === 3) { dict.streak = 0; dict.level = Math.min(dict.level + 1, 3); }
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

// Start the check-up again. Practice history and sentence records stay.
const restartPlacement = state => ({ ...newState(), dict: state.dict, log: state.log });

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
    log: list(raw.log, e => {
      need(isObj(e) && Number.isFinite(e.seconds) && e.seconds >= 0);
      const entry = { date: date(e.date), seconds: e.seconds, done: bool(e.done), kind: id(e.kind, ['check', 'practice']) };
      if (e.think !== undefined) entry.think = { id: id(obj(e.think).id, THINK_IDS), ok: bool(e.think.ok) };
      if (e.dict !== undefined) { entry.dict = { id: id(obj(e.dict).id, SENTENCE_IDS), marks: list(e.dict.marks, bool) }; need(entry.dict.marks.length === 3); }
      return entry;
    }),
    session: null,
  };
}

if (typeof module !== 'undefined') {
  module.exports = { SKILL_IDS, THINK_IDS, WORD_IDS, SENTENCE_IDS, KNOWN, LIMIT_SECONDS, dateStr, addDays, newState, pick, startSession, record, next, restartPlacement, exportBackup, importBackup };
}
