// A pretend child, for the checks and the sample pages: a check-up, then practice on five days a week up to yesterday.
// Mostly right, always wrong at one thing. Everything goes through core.js, so the records are like real ones.
const C = require('../core.js');

function pretendChild(today = C.dateStr(new Date()), { weeks = 5, seed = 4, skills = 9, groups = 6, stuck = 'mt_U0waNfD8PB' } = {}) {
  const rng = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const s = C.newState();
  for (let d = weeks * 7; d > 0; d--) {
    if (d % 7 === 2 || d % 7 === 5) continue;
    const day = C.addDays(today, -d);
    C.startSession(s, day, rng);
    while (s.session) {
      const { items, pos, kind } = s.session, item = items[pos];
      const ok = kind === 'check' ? (item.kind === 'math' ? s.placement.skill < skills : s.placement.group < groups) : item.id !== stuck && rng() < 0.88;
      if (item.kind === 'dict') item.marks = [true, ok, true];
      C.record(s, ok, day);
      s.log.at(-1).seconds += { math: 24, made: 55, think: 80, word: 30, dict: 70 }[item.kind];
      C.next(s, day, rng);
    }
  }
  return s;
}
module.exports = { pretendChild };
