// A pretend child, for the checks and the sample pages: two days of "where to start", then practice on five days a week up to yesterday.
// Mostly right, always wrong at one thing. Everything goes through core.js, so the records are like real ones.
// The questions that went wrong are kept next to the records, by BACKUP.noteMiss as on the page. records(child) gives both, for localStorage; the child alone has no questions.
const C = require('../core.js'), S = require('../spelling.js'), B = require('../writing-better.js'), W = require('../writing.js');
const BACKUP = require('../backup.js'), MATHS_3 = require('../maths-3.js'), CHALLENGE = require('../challenge.js'), LANGUAGE_FIX = require('../language-fix.js');
globalThis.WRITE_BETTER = B; // Today asks it for the step of a text

const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const SPENT = { math: 24, language: 30, made: 55, think: 80, word: 45, dict: 110, read: 38, short: 60, challenge: 80, sound: 20, which: 15, build: 25, hear: 90, quick: 90, aloud: 240, decode: 100, lines: 60, fix: 110, write: 60 }; // seconds for one question. fix, write: a text with mistakes, and a wrong word to find and write
const spent = i => i.secs ? i.secs * .8 : SPENT[i.fix ? 'fix' : i.write ? 'write' : i.kind]; // secs: a word with one hand

// Seconds the child sat in front of the iPad on a day. The clock of a practice stands still in a small lesson and in writing
const sat = (state, day, items) => state.log.filter(e => e.date === day).reduce((n, e) => n + e.seconds, 0) + items.reduce((n, i) => n + (i.minutes ?? 0) * 60, 0);

// The next step of a text, as the Writing door does it. Five minutes in one go draws nothing from rng, so the answers of the child stay the same
function write(state, day, rng) {
  if (B.nextWriting(state, day).id === 'burst') { const b = WRITE_BURST.begin(state.writing, Date.parse(day), () => 0); b.more = { quick: true, spent: WRITE_BURST.LIMIT }; WRITE_BURST.finish(b, state, day); return; }
  const old = B.dueAgain(state.writing, day);
  if (old) old.more = { ...old.more, again: { n: state.writing.filter(x => x.date).length, what: B.againWhat(old), date: day } };
  const p = W.beginPiece(state.writing, Date.parse(day), day, true, rng);
  if (p.more?.spent === 0 && p.step === 1) { p.step = 3; p.more.spent = 900; } // like in a test, but short
  if (p.step === 2 && W.unitOf(p).topics) { // the plan: always the first topic and side, or the first person and place, and what helps
    for (const { key } of W.asksOf(p)) p[key] ??= 0;
    if (W.unitOf(p).own !== 2) p.picks = W.choicesOf(p).flatMap((c, i) => c.why ? [] : [i]).slice(0, W.picksNeeded(p));
  }
  W.finishStep(p, state, day);
}
// ---------- A wrong answer ----------
// Set in the question where the page sets it (app.js, english.js, spelling-page.js, reading), so that the page's own code can tell what the child gave. Draws nothing from rng.
const misspelt = w => [w.replace(/([a-z])\1/, '$1'), w.length > 3 && w.replace(/e$/, ''), w.replace(/[aeiou](?=[^aeiou]*$)/, v => ({ a: 'e', e: 'i', i: 'e', o: 'u', u: 'o' })[v]), w + w.at(-1)].find(x => x && x !== w);
function wrongNumber(q) { // a mistake that the page has words for, if there is one close by
  const why = q.kind === 'challenge' ? CHALLENGE.why : MATHS_3.why, near = [1, 10, 2, 100].flatMap(n => [q.answer - n, q.answer + n]).filter(n => n >= 0);
  return q.dial !== undefined ? (q.answer + 60) % 720 : q.traps?.find(([n]) => n !== q.answer)?.[0] ?? near.find(n => why(q, n)) ?? q.answer + 1;
}
function giveWrong(q, checking) {
  const slot = checking ? 'given' : 'missed', other = (n, right) => (right + 1) % n;
  if (q.kind === 'word') q.tries = [misspelt(q.id)];
  else if (q.kind === 'which') q.given = q.order.findIndex(w => w !== 0);
  else if (q.kind === 'build') { const { parts } = SOUND_WORDS.find(w => w.word === q.id), left = q.tiles.map((_, i) => i); q.put = parts.map(p => left.splice(left.findIndex(i => q.tiles[i] === p), 1)[0]); if (left.length) q.put[q.put.length - 1] = left[0]; else q.put.reverse(); }
  else if (q.kind === 'hear') q.picks = q.orders.map((order, n) => { const [, right, , , form] = LISTENING.find(t => t.id === q.id).ask[n]; return form === 'number' ? String(Number(right) + 1) : form ? misspelt(right) : order.findIndex(w => w !== 0); });
  else if (q.kind === 'decode') q.chose = Object.fromEntries(q.words.flatMap(([w], n) => { const a = READ_OUT.askOf(w); return a ? [[n, a.words[1]]] : []; }));
  else if (['read', 'short'].includes(q.kind)) { const { choices, order, answer, passage } = C.readQuestion(q); q[slot] = choices ? other(choices.length, answer) : order ? [...answer].reverse() : other(READING.sentences(passage).length, answer); }
  else if (q.fix) { // one tap on a word that is right, then everything is found
    const free = q.sentence.split(' ').findIndex((_, i) => !q.fix.some(f => i >= f.at && i < f.at + f.words)); LANGUAGE_FIX.tap(q, `w${free}`);
    for (const f of q.fix) { LANGUAGE_FIX.tap(q, `w${f.at}`); LANGUAGE_FIX.tap(q, `c${f.answer}`); }
  } else if (q.form) q.given = wrongForm(q);
  else if (q.write && !q.tap) q.tries = [misspelt(q.write)];
  else if (q.choices) { const n = q.choices.findIndex((c, i) => i !== q.answer && c.why), at = n < 0 ? other(q.choices.length, q.answer) : n; q[q.kind === 'language' ? slot : 'given'] = q.type ? q.choices[at].text : at; }
  else if (typeof q.answer === 'number') q.given = wrongNumber(q);
}
// Cards and steps, see maths-forms.js: one wrong card, another reason, or two boxes the other way round
function wrongForm(q) {
  if (q.form === 'pick') { const all = q.cards.map((_, i) => i), yes = all.find(i => MATHS_FORMS.on(q.answer, i)), no = all.find(i => !MATHS_FORMS.on(q.answer, i)); return q.answer - 2 ** yes + 2 ** no; }
  const d = MATHS_FORMS.digits(q, q.answer);
  return Number((q.form === 'slip' ? [d[0], d[1] % q.whys.length + 1] : [d[1], d[0], ...d.slice(2)]).join(''));
}
const KEPT = new WeakMap(); // child: its localStorage
const PAGE = ['KEY', 'today', 'localStorage'];
// answer() in app.js: a question after a mistake is only practice when there were enough of them
function keepMiss(state, q, day) {
  const box = KEPT.get(state), was = PAGE.map(k => globalThis[k]);
  if (!box || q.again && (q.kind === 'challenge' || (entryOf(state).fresh ?? []).length >= 3)) return;
  Object.assign(globalThis, { KEY: 'ai-tutor', today: () => day, localStorage: { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } } });
  try { BACKUP.noteMiss(q); } finally { PAGE.forEach((k, i) => { globalThis[k] = was[i]; }); }
}
const records = child => ({ 'ai-tutor': JSON.stringify(child), ...KEPT.get(child) });

// One session from beginning to end. isRight(item) answers. stopAfter: the time runs out during that question. door: 'today' or one of DOORS.
function live(state, day, isRight, rng, stopAfter = Infinity, door = 'today', spelling = false) {
  C.startSession(state, day, rng, door);
  if (spelling) S.extend(state, day, rng, C.estimate(state.session.items.filter(i => !i.calm))); // new words and sounds, as on the page
  let { items, kind } = state.session, entry = state.log.at(-1);
  const all = [], first = { kind, day: entry.day };
  for (let n = 1; state.session; n++) {
    if (items !== state.session.items) { all.push(...items); ({ items, kind } = state.session); entry = state.log.at(-1); } // a few questions right after "where to start"
    const item = items[state.session.pos];
    if (item.kind === 'writing') { write(state, day, rng); C.wroteForToday(state, day); continue; }
    if (item.kind === 'lesson') { state.lessons.push({ id: item.id, date: day, right: 2, of: 3 }); C.next(state, day, rng); continue; }
    if (item.kind === 'quick') { while (!QUICK_SUMS.over(item)) QUICK_SUMS.give(item, QUICK_SUMS.answer(QUICK_SUMS.now(item)), 3000), item.wrong = null; QUICK_SUMS.finish(state, item, day); }
    if (item.ok === undefined) {
      // The question after a mistake has its own draw. Its right or wrong must not move the questions already chosen.
      const ok = item.again ? false : isRight(item);
      const first = !state.words[item.id];
      if (item.kind === 'hear') item.got = item.orders.map(() => ok);
      if (item.kind === 'decode') item.got = item.words.map(() => ok);
      if (item.kind === 'dict') item.marks = [true, ok, true];
      if (!ok) { giveWrong(item, kind === 'check'); keepMiss(state, item, day); }
      if (S.KINDS.includes(item.kind)) { S.record(state, item, ok, day); entry.seconds += spent(item); C.next(state, day, rng); continue; }
      C.record(state, ok, day);
      if (item.kind === 'word' && kind === 'practice') S.note(state, item, first, day);
    }
    if (['read', 'short'].includes(item.kind) && !item.ok && kind === 'practice') C.readAgain(state, item);
    entry.seconds += item.example ? 15 : spent(item);
    if (n === stopAfter) entry.seconds = C.MOST_SECONDS;
    C.next(state, day, rng);
  }
  return { items: [...all, ...items], ...first };
}

function pretendChild(today = C.dateStr(new Date()), { weeks = 5, seed = 4, groups = 6, stuck = 'mt_0XxyaQLRhn' } = {}) {
  const rng = seeded(seed), s = C.newState();
  KEPT.set(s, {});
  for (let d = weeks * 7; d > 0; d--) if (d % 7 !== 2 && d % 7 !== 5) live(s, C.addDays(today, -d), item => s.placement.done ? item.id !== stuck && rng() < 0.88 : item.line ? item.level < 3 && item.line !== 'verb' : item.group < groups, rng, Infinity, 'today', true);
  return s;
}
// All small lessons, in the order of index.html: the rules look at what they help with
function loadLessons() {
  Object.assign(globalThis, require('../lessons.js'));
  for (const [, f] of require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8').matchAll(/src="(lesson[-\w]*\.js)"/g)) if (f !== 'lessons.js') Object.assign(globalThis, require('../' + f));
}
// A child who has a hard time and learns: harder years and levels are right less often, and every time a point was asked and explained the next time goes better, more so after its lesson
const LEVELS = require('../data/map.js').topics.reduce((all, t) => ({ ...all, [t.id]: t.level }), {});
const SEEN = new WeakMap();
function learner(item, rng, state) {
  const topic = (item.kind === 'quick' || S.KINDS.includes(item.kind) ? null : topicOf(item)) ?? item.id, seen = SEEN.get(state) ?? SEEN.set(state, new Map()).get(state), n = seen.get(topic) ?? 0;
  seen.set(topic, n + 1);
  const start = [.65, .5, .35, .15, .05][item.kind === 'read' ? 1 : LEVELS[topic] ?? 2] - .1 * ((item.level ?? 1) - 1), taught = state.lessons.some(l => LESSONS.find(x => x.id === l.id)?.helps.some(h => h === topic || h === item.id));
  return rng() < Math.min(.92, Math.max(.05, start + .07 * n + (taught ? .15 : 0)));
}
module.exports = { sat, records, learner, pretendChild, live, seeded, loadLessons };
