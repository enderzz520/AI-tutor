// A pretend child, for the checks and the sample pages: two days of "where to start", then practice on five days a week up to yesterday.
// Mostly right, always wrong at one thing. Everything goes through core.js, so the records are like real ones.
const C = require('../core.js');

const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const SPENT = { math: 24, language: 30, made: 55, think: 80, word: 30, dict: 70, read: 38, challenge: 80 }; // seconds for one question

// One session from beginning to end. isRight(item) answers. stopAfter: the time runs out during that question. door: 'today' or one of DOORS.
function live(state, day, isRight, rng, stopAfter = Infinity, door = 'today') {
  C.startSession(state, day, rng, door);
  const { items, kind } = state.session, entry = state.log.at(-1);
  for (let n = 1; state.session; n++) {
    const item = items[state.session.pos];
    if (item.ok === undefined) {
      // The question after a mistake has its own draw. Its right or wrong must not move the questions already chosen.
      const ok = item.again ? false : isRight(item);
      if (item.kind === 'dict') item.marks = [true, ok, true];
      if (item.kind === 'read' && !ok) item.missed = 0;
      C.record(state, ok, day);
    }
    if (item.kind === 'read' && !item.ok && kind === 'practice') C.readAgain(state, item);
    entry.seconds += item.example ? 15 : SPENT[item.kind];
    if (n === stopAfter) entry.seconds = C.LIMIT_SECONDS;
    C.next(state, day, rng);
  }
  return { items, kind, day: entry.day };
}

function pretendChild(today = C.dateStr(new Date()), { weeks = 5, seed = 4, groups = 6, stuck = 'mt_U0waNfD8PB' } = {}) {
  const rng = seeded(seed), s = C.newState();
  for (let d = weeks * 7; d > 0; d--) if (d % 7 !== 2 && d % 7 !== 5) live(s, C.addDays(today, -d), item => s.placement.done ? item.id !== stuck && rng() < 0.88 : item.line ? item.level < 3 && item.line !== 'verb' : item.group < groups, rng);
  return s;
}
module.exports = { pretendChild, live, seeded };
