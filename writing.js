// The Writing door. One text takes four short sittings: look at a model, plan, write, check. The words are in writing-data.js.
// The rules come first and need no page, so Node can test them. Then the store for the handwriting, the screens, and the part of the parent page.
// Putting the parts in order and picking what fits are marked. What the child writes gets no mark: a typed text is read by the fixed rules of writing-check.js,
// one good thing and one thing to mend at a time, and a grown-up can fill in a table for any text.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./writing-data.js'), require('./writing-drills.js'), require('./writing-check.js'), require('./writing-pairs.js'), { addDays: require('./core.js').addDays, repeatable: require('./core.js').repeatable, recordPlanning: require('./core.js').recordPlanning, writingEntry: require('./core.js').writingEntry });

// ---------- Rules ----------
const WRITE_STEPS = ['Look', 'Plan', 'Write', 'Check'], MOST_PAGES = 8;
const unitOf = p => WRITING_UNITS.find(u => u.id === p.unit);
// step: 1 to 4. at: how far in this step. seen: sentences of the model that were tapped. placed, slips: parts in order so far, wrong tries for the next one.
// topic and side, or who and where: places in the lists of the unit. picks, crossed: reasons (or the problem) that are picked, or were wrong. missed: a slip in this step.
// more: what came later. drill: the little practice before the text, { id, from: its first question, got: [right on the first try?], slips, own, done }. mode: pen or type. text: what was typed. quick: like the test, but short and without a plan. For one of WRITE_BURST: five minutes, not ten
//   looks: how often the page looked at the typed text. fixed: how many places the child mended or left after the page showed them. skip: what it must not say again. count, parts, pair, again, three: see writing-better.js. spent: seconds on the short clock (Today, or in one go). said: { main, end }, the reason or the problem and the ending, typed from the paper. copy: before that, its two longest sentences. read: a grown-up heard the child read it. marks: the table of a grown-up, 0 to 2 for each of ASPECTS. clock: seconds, when written like the test
// pages: how many. ink: names of the pages that were saved in IndexedDB. date: the day it was finished
const newPiece = (unit, now, rng = Math.random) => ({ id: `${unit}-${now.toString(36)}`, unit, seed: Math.floor(rng() * 1e9), step: 1, at: 0, seen: [], placed: 0, slips: 0, missed: false,
  topic: null, side: null, who: null, where: null, picks: [], crossed: [], pages: 1, ink: [], date: null });
const stageOf = p => unitOf(p)?.stage ?? 1, moreOf = p => p.more ??= {};
const drillOf = p => DRILLS.find(d => d.id === p.more?.drill?.id), DRILL_ASKS = 4;
const drillOpen = p => p.step === 1 && !!drillOf(p) && !p.more.drill.done;
const aspectsOf = p => ASPECTS.filter(a => a.id !== 'paras' || unitOf(p)?.level === 3), marked = p => !!p.more?.marks && aspectsOf(p).every(a => p.more.marks[a.id] !== undefined);
// The practice for a text: what the table of the text before asks for, else the one that goes with its move, while that one has new questions (it has two sets), else the one of the unit
function chooseDrill(pieces, p) {
  const old = pieces.filter(x => x !== p), last = old.findLast(x => x.date), id = last && (marked(last) && resultOf(last.more.marks, unitOf(p).kind).drill || typeof WRITE_BETTER !== 'undefined' && WRITE_BETTER.threeDone(last) && WRITE_BETTER.threeResult(last, unitOf(p).kind).drill) || (move => move && old.filter(x => x.more?.drill?.id === move && x.more.drill.got.length).length < 2 && move)(WRITING_MOVES[p.more?.move?.id]?.drill) || unitOf(p).drill;
  return { id, from: DRILL_ASKS * (old.filter(x => x.more?.drill?.id === id && x.more.drill.got.length).length % 2), got: [], slips: 0, own: false, done: false };
}
const drillQuestion = p => drillOf(p).ask[p.more.drill.from + p.more.drill.got.length];
// The pieces of a question as they lie on the screen: [{ text, n }]. pick: 0 is right. order: n is its place. tap: the one with the star has n 0
function bitsOf(q, seed) {
  if (q.tap) { const star = /^\*|\*/; return (typeof q.tap === 'string' ? q.tap.split(' ') : q.tap).map((text, i) => ({ text: text.replace(/\*/g, ''), n: star.test(text) ? 0 : i + 1 })); }
  const list = q.pick ?? q.order;
  for (let s = seed; ; s++) { const all = mixed(list.length, s); if (q.pick || all.some((x, i) => x !== i)) return all.map(n => ({ text: list[n], n })); }
}
// One tap in the practice. placed: parts in order so far. Gives back 'right', 'part', 'again' or 'told' (the second wrong try: the answer is shown)
function drillTap(p, n, placed = 0) {
  const d = p.more.drill, q = drillQuestion(p);
  if (q.order ? n === placed : n === 0) { if (q.order && placed + 1 < q.order.length) return 'part'; d.got.push(!d.slips); d.slips = 0; return 'right'; }
  if (++d.slips < 2) return 'again';
  d.got.push(false); d.slips = 0; return 'told';
}
// The text that is not finished yet
const openPiece = pieces => { const p = pieces.at(-1); return p && !p.date && unitOf(p) ? p : null; };
// How long the next text is. A child who wrote as many sentences in any text goes up at once, also after the very first one; else after the two units of that length
const LENGTHS = ['4 sentences', '8 sentences', '3 paragraphs', 'a whole text'], TEST_DAYS = 12; // from the day it was checked, and that is some days after the writing. So two to three weeks from one to the next
const sentencesIn = p => p.more?.mode === 'type' ? sentencesOf(p.more.text ?? '').length : p.more?.count?.stop ?? 0, lengthOf = u => u.stage === 3 ? 3 : u.level - 1;
const longestYet = pieces => { const most = Math.max(0, ...pieces.filter(p => p.date).map(sentencesIn)), done = l => WRITING_UNITS.filter(u => u.level === l).every(u => pieces.some(p => p.date && p.unit === u.id)); return most >= 8 || done(2) ? 3 : most >= 4 || done(1) ? 2 : 1; };
// A whole text like in the test, against the clock: the first one when the child has left the 4 sentences behind. They come in twos, a story and an opinion one after the other, and then again after a text in four steps, every two to three weeks
function testDue(pieces, day) {
  const done = pieces.filter(p => p.date && unitOf(p)), last = done.findLast(p => stageOf(p) === 3);
  if (last && last === done.at(-1) && (done.length < 2 || stageOf(done.at(-2)) !== 3)) return true;
  return pieces.some(p => p.date && unitOf(p)) && (last ? addDays(last.date, TEST_DAYS) <= day : longestYet(pieces) > 1);
}
// The first unit of the right length that is not done, an opinion after a story and the other way round. After all of them, the one that was done longest ago
function nextUnit(pieces, day) {
  const last = u => pieces.findLastIndex(p => p.date && p.unit === u.id), test = testDue(pieces, day), all = WRITING_UNITS.filter(u => (u.stage === 3) === test).sort((a, b) => last(a) - last(b));
  if (test) return all[0].id;
  const fresh = all.filter(u => last(u) < 0 && u.level >= longestYet(pieces)), was = pieces.findLast(p => p.date && unitOf(p) && stageOf(p) !== 3), now = fresh.filter(u => u.level === fresh[0].level);
  return (now.find(u => was && u.kind !== unitOf(was).kind) ?? fresh[0] ?? all[0]).id;
}
// The first time, a text like the test is short: no practice, 3 minutes to plan, 20 to write, 3 to check. The second time it is the whole test
const isQuick = (pieces, unit) => WRITING_UNITS.find(u => u.id === unit).stage === 3 && !pieces.some(p => p.date && p.unit === unit);
// The next text is that short one, and nothing of it is done yet
const testNext = (pieces, day) => { const p = openPiece(pieces), d = p?.more?.drill; return p ? p.step === 1 && !(d && (d.got.length || d.slips || d.done)) && isQuick(pieces, p.unit) : isQuick(pieces, nextUnit(pieces, day)); };
// What this text is about getting better at: one of WRITING_MOVES. The same again when a grown-up said “not yet”, else the one from longest ago
function nextMove(pieces, kind) {
  const all = Object.keys(WRITING_MOVES).filter(id => WRITING_MOVES[id].pairs[kind]), last = pieces.findLast(p => p.date && p.more?.move)?.more.move, at = id => pieces.findLastIndex(p => p.more?.move?.id === id);
  return last?.seen === 0 && all.includes(last.id) ? last.id : all.sort((a, b) => at(a) - at(b))[0];
}
// The text to go on with, or a new one. steps: Today asks for it, and has 15 minutes. Then the test is shorter, and it is checked on another day. more.spent: its clock, in seconds
function beginPiece(pieces, now, day, steps = false, rng) {
  const test = testNext(pieces, day), open = openPiece(pieces), p = open ?? newPiece(nextUnit(pieces, day), now, rng);
  if (!open) { moreOf(p).move = { id: nextMove(pieces, unitOf(p).kind) }; pieces.push(p); }
  if (test) { p.more.quick = true; delete p.more.drill; delete p.more.spent; if (steps) p.more.spent = 0; }
  else if (!open && !(pieces.at(-2)?.more?.again?.date === day)) p.more.drill = chooseDrill(pieces, p); // three minutes to warm up: this, or one sentence of the text before (dueAgain). They take turns
  return p;
}
function mixed(n, seed) {
  const rng = repeatable(seed), list = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
// The parts of the model, never in the right order already
function cardsOf(p) {
  const n = unitOf(p).model.length;
  for (let s = p.seed; ; s++) { const cards = mixed(n, s); if (cards.some((c, i) => c !== i)) return cards; }
}
const story = p => unitOf(p).kind === 'story', topicOfPiece = p => unitOf(p).topics[p.topic ?? 0];
// The two questions before the reasons or the problem
const asksOf = p => {
  const t = topicOfPiece(p);
  return story(p) ? [{ key: 'who', ask: 'Who is in your story?', of: t.who }, { key: 'where', ask: 'Where are they?', of: t.where }]
    : [{ key: 'topic', ask: 'What will you write about?', of: unitOf(p).topics.map(t => t.ask) }, { key: 'side', ask: t.ask, of: t.sides.map(s => s.say) }];
};
// why: empty when it fits, else what is wrong with it
const choicesOf = p => {
  const t = topicOfPiece(p), all = (list, why) => list.map(text => ({ text, why }));
  return story(p) ? [...all(t.problems, ''), ...all(t.flat, 'Nothing goes wrong here.')]
    : [...t.sides.flatMap((s, i) => all(s.reasons, i === p.side ? '' : 'This helps the other side.')), ...all(t.off, 'True, but it does not help.')];
};
const picksNeeded = p => story(p) || unitOf(p).own ? 1 : 2; // own: 1 in unit 7 and 8, the second reason is the child's own. 2 in unit 9 and 10, nothing to pick
function placeCard(p, part, state, today) {
  if (part < p.placed) return;
  if (part !== p.placed) { p.slips = Math.min(p.slips + 1, 2); p.missed = true; return; }
  p.placed++; p.slips = 0;
  if (p.placed === unitOf(p).model.length) recordPlanning(state, !p.missed, today);
}
function togglePick(p, i) {
  if (p.crossed.includes(i)) return;
  p.picks = p.picks.includes(i) ? p.picks.filter(x => x !== i) : [...p.picks, i].slice(-picksNeeded(p));
}
function checkPicks(p, state, today) {
  if (p.picks.length < picksNeeded(p)) return;
  const all = choicesOf(p), wrong = p.picks.filter(i => all[i].why);
  if (wrong.length) { p.crossed.push(...wrong); p.picks = p.picks.filter(i => !wrong.includes(i)); p.missed = true; return; }
  p.at = 3;
  recordPlanning(state, !p.missed, today);
}
function finishStep(p, state, today) {
  writingEntry(state, today).done = true;
  if (p.step === 4) p.date = today; else Object.assign(p, { step: p.step + 1, at: p.step === 1 && stageOf(p) > 1 ? 3 : 0, slips: 0, missed: false }); // no reasons to pick after unit 10
}
const PLAN_BOXES = {
  opinion: [['My idea', 'I think …'], ['Reason 1', 'First, …'], ['Reason 2', 'Also, …'], ['The end', 'So please …']],
  story: [['Who and where', 'One day, …'], ['The problem', 'But then …'], ['What they try', 'First, …'], ['The end', 'At last, …']],
};
const PLAN_ASKS = {
  opinion: ['What do you think?', 'What is your best reason?', 'What is another reason? Think of an example.', 'What do you ask people to do?'],
  story: ['Who is it about? Where are they?', 'What goes wrong?', 'What do they do about it?', 'How does it end?'],
};
// What the child has picked, next to each box of the plan
function planHelp(p) {
  if (stageOf(p) > 1) return PLAN_ASKS[unitOf(p).kind];
  const t = topicOfPiece(p), [one, two] = p.picks.map(i => choicesOf(p)[i].text), who = t.who?.[p.who];
  return story(p) ? [`${who[0].toUpperCase()}${who.slice(1)}, ${t.where[p.where]}.`, one ?? 'What goes wrong?', 'What do they do about it?', 'How does it end?'] : [t.sides[p.side].idea, one ?? 'What is your best reason?', two ?? 'What is another reason? Think of your own.', 'What do you ask people to do?'];
}
const leastOf = p => [3, 6, 6][unitOf(p).level - 1], MOST_FIXED = 10, FIX_BATCH = 3; // places in one text that the page talks about. The rest is on the parent page. FIX_BATCH: places that it shows at one time, two or three (round seven)
// What the page says about a typed text now: one good thing or null, and the places to mend, two or three at once. rest: there is more, but this is enough for one text
function lookAt(p) {
  const { text = '', skip = [], looks = 0, fixed = 0 } = p.more, good = praisesOf(text), all = fixesOf(text, { least: leastOf(p), ask: unitOf(p).ask }).filter(f => !skip.includes(f.key));
  const fixes = all.filter(f => fixed < MOST_FIXED || f.key.startsWith('typo:')).slice(0, FIX_BATCH); // a word that is surely spelled wrong is always said
  return { good: good[looks % (good.length || 1)] ?? null, fixes, rest: !fixes.length && all.length > 0 };
}
// How many lines of the paper have writing on them. Writing goes along the line and up and down; a stroke across the page or a scribble in one place does not
const LEAST_LINES = 3;
// How many pieces of ink lie next to each other on one line, with a gap between them. One long scribble is one piece, a sentence is two or more
function islands(strokes) {
  const spans = strokes.map(({ pts }) => { const xs = pts.map(p => p[0]); return [Math.min(...xs), Math.max(...xs)]; }).sort((a, b) => a[0] - b[0]);
  let n = 0, end = -Infinity;
  for (const [a, b] of spans) { if (a > end + 3) n++; end = Math.max(end, b); }
  return n;
}
function writtenLines(pages, sheet = PAGE, least = { wide: 130, turns: 6, words: 2 }) {
  const high = sheet[1] / sheet[2];
  let n = 0;
  for (const strokes of pages) for (let row = 0; row < sheet[2]; row++) {
    const here = strokes.filter(({ pts }) => Math.min(sheet[2] - 1, Math.max(0, Math.floor(pts.reduce((s, p) => s + p[1], 0) / pts.length / high))) === row), xs = here.flatMap(s => s.pts.map(p => p[0]));
    const wide = list => list.length ? list.reduce((a, b) => Math.max(a, b)) - list.reduce((a, b) => Math.min(a, b)) : 0;
    let turns = here.filter(s => wide(s.pts.map(p => p[0])) < 90).length; // a long flat stroke is not a letter
    for (const { pts } of here) { let far = pts[0][1], way = 0; for (const [, y] of pts) if (Math.abs(y - far) >= 6) { const now = Math.sign(y - far); if (way && now !== way) turns++; way = now; far = y; } else if (way && Math.sign(y - far) === way) far = y; }
    if (wide(xs) >= least.wide && turns >= least.turns && islands(here) >= least.words) n++;
  }
  return n;
}
// Too little ink for what was asked: a few words in every box of the plan, or one sentence. It counts where the ink is and how wide it goes, not how many strokes there are. A child who wrote is never stopped
const WORDS_IN_BOX = { wide: 36, turns: 3, words: 1 };
const fewInBoxes = boxes => boxes.filter(b => writtenLines([b], BOX, WORDS_IN_BOX)).length < boxes.length, noSentence = (strokes, sheet = STRIP) => writtenLines([strokes], sheet) < 1;
// More than enough lines for the stops that the child found, or too few? Then the page says nothing good about it. A line has 2 stops at most
const oddCount = (stops, lines) => stops > lines * 2;
// Like the test: 5 minutes to think, 30 to write, 5 to check. When the time is over the child may go on; it is only written down.
const CLOCK = { think: 300, write: 1800, fix: 300 }, clockPart = p => ['', 'think', 'write', 'fix'][p.step - 1], QUICK = { think: 180, write: 1200, fix: 180 }, limitOf = (p, part) => part === 'write' && p.more?.spent !== undefined ? WRITE_BURST.is(p) ? WRITE_BURST.limit(p) : 900 : (p.more?.quick ? QUICK : CLOCK)[part]; // 900: 3 minutes to plan and 12 to write, on one clock. Today has room for 15
// The short clock of Today and of the ten minutes in one go. It only runs while the child writes
const shortClock = p => p?.more?.spent !== undefined && (p.step === 3 || p.step === 2 && !!p.more.quick);

if (typeof module !== 'undefined') module.exports = { sentencesIn, unitOf, LENGTHS, lengthOf, longestYet, testDue, nextMove, WRITE_STEPS, newPiece, openPiece, nextUnit, cardsOf, asksOf, choicesOf, picksNeeded, placeCard, togglePick, checkPicks, finishStep, planHelp, PLAN_BOXES, stageOf, chooseDrill, drillQuestion, bitsOf, drillTap, drillOpen, drillOf, aspectsOf, marked, lookAt, FIX_BATCH, fewInBoxes, noSentence, oddCount, writtenLines, LEAST_LINES, isQuick, testNext, beginPiece, limitOf, leastOf, CLOCK, clockPart };

// ---------- The handwriting on this iPad ----------
// IndexedDB, because localStorage is too small for it. One record for every page: 'piece/page-0' or 'piece/plan-0'. Nothing is ever deleted or sent.
let inkBase = null, saving = false, inkFailed = false, inkMisses = 0, inkRetry = 0; // inkMisses: failed one after the other. inkRetry: the timer of the next try
const unsaved = new Map(); // pages that are newer here than in the store. A page stays in this list until it is really stored
const openInk = () => inkBase ??= new Promise((yes, no) => {
  setTimeout(() => no(new Error('no answer')), 6000);
  const r = indexedDB.open(KEY + '-writing', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('pages');
  r.onsuccess = () => { r.result.onclose = () => { inkBase = null; }; yes(r.result); };
  r.onerror = () => no(r.error);
});
// Safari can lose the connection in the background. So everything gets a second try with a new one.
async function inkStore(mode, ask, again = true) {
  try {
    const base = await openInk();
    return await new Promise((yes, no) => {
      const t = base.transaction('pages', mode), r = ask(t.objectStore('pages'));
      t.oncomplete = () => yes(r.result);
      t.onabort = t.onerror = () => no(t.error ?? r.error);
    });
  } catch (e) {
    inkBase = null;
    if (again) return inkStore(mode, ask, false);
    throw e;
  }
}
const packed = s => s.flat ??= Float32Array.from(s.pts.flat());
const unpacked = ({ p, fix }) => ({ pts: Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]]), flat: p, fix });
// The first time on a new iPad can be slow, and Safari can break off one save. So the page tries again by itself and says nothing.
// It only warns when it really cannot save: three times in a row, or twice without any answer (about 25 seconds)
async function saveInk() {
  if (saving) return; // the one that is running takes the newest page along
  clearTimeout(inkRetry); inkRetry = 0;
  saving = true;
  while (unsaved.size) {
    const [key, page] = unsaved.entries().next().value, { piece: { id, unit, topic }, name } = page;
    try {
      await inkStore('readwrite', store => store.put({ piece: id, name, unit, topic, lines: page.strokes.map(s => ({ p: packed(s), fix: !!s.fix })) }, key));
    } catch (e) {
      if (++inkMisses >= (e?.message === 'no answer' ? 2 : 3)) { inkFailed = true; showInkWarning(); }
      inkRetry = setTimeout(saveInk, inkFailed ? 5000 : 1000);
      break;
    }
    inkMisses = 0;
    if (unsaved.get(key) === page) unsaved.delete(key);
    if (inkFailed) { inkFailed = false; showInkWarning(); }
    const p = state.writing.find(p => p.id === id);
    if (p && !p.ink.includes(name) && /^(?:plan|page)-/.test(name)) { p.ink.push(name); save(); }
  }
  saving = false;
}
// All pages of one text, { name: strokes }, with the newest ones even when they could not be stored
async function readInk(id) {
  const rows = await inkStore('readonly', store => store.getAll(IDBKeyRange.bound(id + '/', id + '/~')));
  return Object.fromEntries([...rows.map(r => [r.name, r.lines.map(l => ({ ...unpacked(l), mark: MARKS.test(r.name) }))]), ...[...unsaved.values()].filter(u => u.piece.id === id).map(u => [u.name, u.strokes])]);
}

// ---------- What is on the screen ----------
let justWrong = []; // the cards of the last try that did not fit. Only these say why, and those of the tries before are gone
let recap = false; // the text was left on another day: first the plan and what is there already
let offers = null; // what the child can pick from when the door opens: see doorChoices
let piece = null, kept = null, pageAt = '', rubbing = false, tipAt = null; // kept: { state, pages: { name: strokes }, lost: [names] }
const MARKS = /^(?:stop|cap|part[1-3]|olda?)-/; // marks that the child made on the text, page by page. They never change the text
const WARM = 'warm-0'; // the child's own sentence of the practice. It is not in the list `ink` of the records
const ownOpen = p => drillOpen(p) && p.more.drill.got.length === DRILL_ASKS && !tried;
const ownReady = p => p.more.drill.mode === 'type' ? wordsOf(p.more.drill.text ?? '').length >= 3 : hasInk(WARM); // the warm-up sentence: with the keyboard, three words are a sentence
const typing = p => p.step > 2 && p.more?.mode === 'type';
let tried = null; // the answer that is on the screen: { q, bits, placed, how, n }
let begun = false, nudge = false, seenLook = null, sampleOpen = false; // begun: the first card of the practice was read. seenLook: what the page said last about the typed text
let bestRead = false; // one of the best was looked at, before the writing
let writerHeard = ''; // what the Hear it button may say: the question, or the whole text that is read in step 1. Never a choice, a hint, or a sample answer.
const needsInk = p => p.step > 2 || p.step === 2 && p.at === 3 || ownOpen(p);
const hasInk = name => kept?.pages[name]?.length > 0;
const PLANS = [0, 1, 2, 3].map(i => `plan-${i}`);
const planNames = p => stageOf(p) === 3 ? [PLANS[0]] : PLANS; // like the test: one empty page to think on
const linesOn = names => names.reduce((n, name) => n + (kept.pages[name]?.length ?? 0), 0), pageNames = () => Object.keys(kept.pages).filter(n => n.startsWith('page'));
const linesNow = () => writtenLines(pageNames().map(n => kept.pages[n]));
const tooLittle = p => typing(p) ? fewWords(p.more.text ?? '') : p.step === 2 ? stageOf(p) < 3 && fewInBoxes(planNames(p).map(n => kept.pages[n] ?? [])) : p.step === 3 && linesNow() < LEAST_LINES;
const inkReady = () => piece.step === 4 ? WRITE_BETTER.changed() : ownOpen(piece) ? ownReady(piece) : typing(piece) ? !!piece.more.text?.trim() : piece.step === 2 ? planNames(piece).every(hasInk) : Object.keys(kept.pages).some(n => n.startsWith('page') && hasInk(n));

// steps: from the button at the end of Today, see beginPiece
// door: from the button on the home page. what: 'burst' or 'text', picked on the first screen of the door
function openWriting({ steps, door, what } = {}) {
  offers = door && !what ? WRITE_BETTER.doorChoices(state, today()) : null;
  if (offers) { screen = 'writing'; piece = null; cheer = null; return; }
  const burst = what ? what === 'burst' : WRITE_BETTER.nextWriting(state, today()).id === 'burst';
  piece = burst ? WRITE_BURST.begin(state.writing, Date.now()) : openPiece(state.writing) ?? WRITE_BETTER.openAgain();
  if (burst || openPiece(state.writing)) WRITE_BETTER.endAgain();
  if (!piece || !burst && testNext(state.writing, today()) && !WRITE_BETTER.isAgain()) piece = beginPiece(state.writing, Date.now(), today(), !!steps);
  recap = piece.step === 3 && !WRITE_BURST.is(piece) && state.log.findLast(e => e.door === 'write' && e.seconds + e.done > 0)?.date < today();
  if (drillOpen(piece) && !piece.more.drill.got.length && !piece.more.drill.slips) piece.more.drill = chooseDrill(state.writing, piece); // a grown-up may have filled in the table since
  screen = 'writing'; tipAt = null; cheer = null; tried = null; begun = false; bestRead = false; nudge = false; seenLook = null; sampleOpen = false;
  saveInk();
  if (needsInk(piece)) loadInk();
}
function loadInk() {
  const p = piece, mine = kept = { state: 'loading', pages: {}, lost: [] };
  readInk(p.id).then(pages => {
    Object.assign(mine, { state: 'ready', pages, lost: p.ink.filter(n => !pages[n]) });
    if (ownOpen(p) && p.more.drill.own && p.more.drill.mode !== 'type' && !pages[WARM]?.length) p.more.drill.own = false; // a backup without the handwriting: write the sentence again, or Go on would stay grey
    p.pages = Math.max(p.pages, ...Object.keys(pages).filter(n => n.startsWith('page')).map(n => Number(n.slice(5)) + 1));
  }, () => { mine.state = 'failed'; }).then(() => {
    if (kept !== mine || screen !== 'writing') return;
    if (mine.state === 'ready' && WRITE_BETTER.lostAgain(p)) { WRITE_BETTER.letGo(p); openWriting({ what: 'text' }); } else if (mine.state === 'ready' && WRITE_BURST.is(p)) WRITE_BURST.enter(p); else if (mine.state === 'ready' && p.step === 4) WRITE_BETTER.enter(p);
    else if (mine.state === 'ready') showPage(ownOpen(p) ? WARM : p.step === 2 ? planNames(p).length === 1 ? PLANS[0] : PLANS.find(n => !hasInk(n)) ?? PLANS[0] : `page-${p.pages - 1}`);
    render();
  });
}
function showPage(name) { pageAt = name; strokes = kept.pages[name] ?? []; past = []; rubbing = false; }
// Called by the writing area in app.js after every line, Undo or rubbing out
function inkChanged() {
  kept.pages[pageAt] = strokes;
  unsaved.set(`${piece.id}/${pageAt}`, { piece, name: pageAt, strokes });
  if (!inkRetry) saveInk(); // else the next try comes in a moment
  enough();
}
// The button works as soon as something is there, and "Write a bit more first" goes away when there is enough
function enough() {
  if (WRITE_BURST.is(piece)) return WRITE_BURST.changed();
  const ready = app.querySelector('[data-ready]'), note = app.querySelector('.nudge');
  if (ready || piece.step === 4) { const ok = inkReady(); if (ready) { if (piece.step === 2) ready.ariaDisabled = String(!ok); else ready.disabled = !ok; } }
  if (nudge === true && note && !tooLittle(piece)) { const u = unitOf(piece); nudge = false; if (piece.step === 3) note.innerHTML = todoSay(piece, u); else note.textContent = 'Good. Go on.'; note.classList.remove('nudge'); }
  const count = document.getElementById('lines');
  if (count) count.textContent = linesSay();
  if (nudge === 'empty') {
    for (const box of app.querySelectorAll('.empty')) if (hasInk(box.dataset.box ?? PLANS[0])) box.classList.remove('empty');
    if (inkReady()) { nudge = false; if (note) { note.textContent = 'Good. Go on.'; note.classList.remove('nudge'); } }
  }
}
const strokeKind = () => screen !== 'writing' ? {} : rubbing ? { rub: true } : MARKS.test(pageAt) ? { mark: true } : piece.step === 4 && pageAt.startsWith('page') ? { fix: true } : {};
// The rubber takes away every line it touches. from, to: where it was and where it is now
const RUBBER = 12;
function rub(from, to) {
  const far = (p, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - ax - k * dx, p[1] - ay - k * dy); };
  const left = strokes.filter(({ pts }) => !pts.some((p, i) => far(p, from, to) < RUBBER || i && far(to, pts[i - 1], p) < RUBBER));
  if (left.length < strokes.length) { strokes = left; drawPad(); }
}
// Writing in another box of the plan needs no extra tap: the writing area moves there with the first touch.
function toBox(target) {
  const box = target.closest('[data-box]'), old = app.querySelector('.box.pad');
  if (!box || !old || box === old) return false;
  old.querySelector('svg').outerHTML = inkSvg(strokes, BOX);
  old.classList.remove('pad'); box.classList.add('pad');
  showPage(box.dataset.box);
  setUpPad();
  app.querySelector('[data-pad=rub]').setAttribute('aria-pressed', false);
  return true;
}

// ---------- Pictures of the handwriting ----------
const PAGE = [720, 540, 6], BOX = [480, 180, 2], STRIP = [720, 270, 3], FIX = '#1b7a4b', MARK = '#a81f8f'; // width, height and lines of the paper. FIX: the pen that mends the text in step 4. MARK: the one of the teacher
const LINES_ON = [.1, .4, .7]; // as in style.css: top line, middle line, the line to write on
function linePath(all) {
  const pts = all.filter((p, i) => !i || i === all.length - 1 || i % 2 === 0 || all.length < 12), r = p => p.map(n => Math.round(n * 10) / 10).join(' ');
  return pts.length < 2 ? `M${r(pts[0])}h.01` : `M${r(pts[0])}${pts.slice(1).map((p, i) => `Q${r(pts[i])} ${r(mid(pts[i], p))}`).join('')}L${r(pts.at(-1))}`;
}
const inkPaths = strokes => [['#1d2f3f', strokes.filter(s => !s.fix && !s.mark)], [FIX, strokes.filter(s => s.fix)], [MARK, strokes.filter(s => s.mark)]].filter(([, s]) => s.length).map(([colour, s]) => [colour, s.map(s => linePath(s.pts)).join('')]);
const inkSvg = (strokes = [], [w, h, rows]) => `<svg class="ink" viewBox="0 0 ${w} ${h}" style="--rows:${rows}" role="img" aria-label="handwriting">${inkPaths(strokes).map(([colour, d]) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${INK}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;

// ---------- Screens ----------
const INK_WARNING = 'Your writing is not being saved. Please get a grown-up. Do not close this page.';
function showInkWarning() { const w = document.getElementById('ink-warning'); if (w) { w.hidden = !inkFailed && !saveFailed; drawPad(); } }
const writer = (kind, body, right = '') => `<div class="writer ${kind}"><header class="bar"><button data-do="home">Home</button><p>${WRITE_BURST.is(piece) ? `<b>In one go</b>${piece.step < 3 ? ` ${WRITE_BURST.minutes(state.writing)} minutes` : ''}` : WRITE_BETTER.isAgain() ? '<b>Make it better</b>' : drillOpen(piece) ? '<b>Warm up</b> 3 minutes' : `<b>Step ${piece.step} of 4</b> ${WRITE_STEPS[piece.step - 1]}`}${WRITE_BURST.is(piece) || drillOpen(piece) || piece.more?.clock || piece.more?.quick || piece.step === 4 && piece.at && !WRITE_BETTER.isAgain() ? '' : ` <small>about ${WRITE_BETTER.nextWriting(state, today(), 'text').minutes} minutes</small>`}</p>${WRITE_BETTER.toGo(piece)}${piece.more?.clock || shortClock(piece) ? `<p class="time" id="time">${timeText(piece)}</p>` : ''}${voice() && writerHeard ? hearHtml(writerHeard) : ''}${right}</header>
  <div class="notes"><p class="warn" role="alert" id="ink-warning" ${inkFailed || saveFailed ? '' : 'hidden'}>${INK_WARNING}</p>${needsInk(piece) && kept?.lost.length ? '<p class="warn">Some of your writing is not on this iPad any more. Please tell a grown-up.</p>' : ''}</div>${body}</div>`;
function offerView() {
  const ask = offers.length > 1 ? 'What do you want to write today?' : 'Are you ready to write?', at = lengthOf(WRITING_UNITS.find(u => u.id === (openPiece(state.writing)?.unit ?? nextUnit(state.writing, today()))));
  writerHeard = tidy(`${ask} Next: ${LENGTHS[at]}.`);
  const buttons = offers.map((o, i) => `<button ${i ? '' : 'class="go"'} data-do="what" data-what="${o.what}">${o.say}<small>${o.what === 'text' ? 'about ' : ''}${o.minutes} minutes</small></button>`).join('');
  return `<div class="writer mode offers"><header class="bar"><button data-do="home">Home</button><p><b>Writing</b></p>${voice() ? hearHtml(writerHeard) : ''}</header><div class="middle"><p class="big">${ask}</p>${buttons}<p class="next-length">Next: ${LENGTHS[at]}</p><ol class="lengths">${LENGTHS.map((l, i) => `<li class="${i < at ? 'past' : i === at ? 'now' : ''}">${l}</li>`).join('')}</ol></div></div>`;
}
// Back after some days: the plan and the writing so far, before the pen goes on
function recapView(p) {
  const page = pageNames().filter(hasInk).sort().at(-1), text = typing(p) ? sentencesOf(p.more.text ?? '').slice(-4).map(s => s.text).join(' ') : '', begun = page || text, plan = stageOf(p) < 3 || hasInk(PLANS[0]);
  const ask = begun ? 'Welcome back! Read what you wrote. What comes next?' : 'Welcome back! Look at your plan. How will you begin?';
  writerHeard = tidy(`${ask} ${topicSay(p)}`);
  return writer('recap', `<p class="says">${ask}</p><p class="own-ask">${topicSay(p)}</p><div class="recap-sides">${plan ? `<section><h2>Your plan</h2>${stageOf(p) === 1 ? `<ul>${planHelp(p).filter((_, i) => i < 2 || unitOf(p).kind === 'opinion' && i === 2 && !unitOf(p).own).map(t => `<li>${t}</li>`).join('')}</ul>` : ''}${planOf(p)}</section>` : ''}${begun ? `<section><h2>Your writing</h2>${text ? `<p class="own-words">${text}</p>` : inkSvg(kept.pages[page], PAGE)}</section>` : ''}</div><footer><button class="go" data-do="goOn">Go on writing</button></footer>`);
}
function writingView() {
  writerHeard = '';
  if (offers) return offerView();
  const p = piece, u = unitOf(p);
  if (needsInk(p) && kept.state !== 'ready') return writer('wait', kept.state === 'loading' ? '<div class="middle"><p class="big">One moment …</p></div>'
    : '<div class="middle"><p class="big">This iPad cannot open your writing. Please get a grown-up.</p><button class="go" data-do="retry">Try again</button></div>');
  if (recap) return recapView(p);
  if (WRITE_BURST.is(p)) return WRITE_BURST.view(p);
  if (drillOpen(p)) return drillView(p);
  if (!bestRead && bestOf(p) && (stageOf(p) === 3 ? p.step === 1 : p.step === 3 && !p.more.text?.trim() && !pageNames().some(hasInk))) return bestView(p);
  if (sampleOpen) return sampleView(u);
  const own = p.step === 4 && WRITE_BETTER.view(p);
  if (own) return own;
  return [() => u.stage ? promptView(p, u) : p.at ? orderView(p, u) : lookView(p, u), () => p.at < 2 ? chooseView(p) : p.at === 2 ? pickView(p) : planView(p),
    () => !p.more?.mode && !pageNames().some(hasInk) ? modeView() : typing(p) ? typeView(p, typePanel(p, u)) : paperView(p, writePanel(p, u)), () => typing(p) ? typeView(p, checkPanel(p)) : paperView(p, checkPanel(p))][p.step - 1]();
}
// ---------- The practice before the text ----------
const ownSentence = p => drillOf(p).own[p.more.drill.from ? 1 : 0];
const finishedPieces = () => state.writing.filter(p => p.date && !WRITE_BURST.is(p)); // the texts of the 24 units
const lookBack = () => finishedPieces().length > 1 ? '<button class="go back-to" data-do="grow">My writing</button>' : '';
function drillView(p) {
  const d = drillOf(p), { got, own: wrote } = p.more.drill;
  if (!got.length && !begun) return writer('drill', `<div class="middle"><p class="big"><b>${d.name}</b></p><p class="big">${d.teach}</p><div class="eg"><p><span>${d.eg[0]}</span></p><p class="better"><span>${d.eg[1]}</span></p></div><button class="go" data-do="begin">Start</button></div>`, lookBack());
  if (ownOpen(p)) {
    writerHeard = wrote ? '' : tidy(ownSentence(p)[0]);
    const typed = p.more.drill.mode === 'type', said = p.more.drill.text ?? '', head = `<p class="says ${nudge ? 'again' : ''}" role="status">${nudge ? 'Write a bit more first.' : wrote ? 'Here is one way to do it. Does yours do the same?' : 'Now you try.'}</p><p class="own-ask">${wrote ? `<i>${ownSentence(p)[1]}</i>` : ownSentence(p)[0]}</p>`, next = `<button class="go" data-do="${wrote ? 'warm' : 'wrote'}" ${wrote ? '' : 'data-ready'} ${inkReady() ? '' : 'disabled'}>${wrote ? 'Go on' : 'I wrote it'}</button>`; // round seven: the keyboard is there, as for a whole text
    if (typed) return writer('drill own typing', `${head}<section class="sheet-side"><div class="tools"><p id="drill-count">${countText(said)}</p>${wrote ? '' : '<button data-do="drillMode" data-n="">Use my pencil</button>'}</div>${wrote ? `<div class="typed" lang="en">${said}</div>` : `<textarea id="drillText" aria-label="Your sentence" maxlength="300" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Write here.">${said}</textarea>`}</section>`, next);
    return writer('drill own', `${head}<section class="sheet-side">${wrote ? '' : inkTools('<button data-do="drillMode" data-n="type">With the keyboard</button>')}<div class="pad ruled" ${wrote ? 'data-fixed' : ''} data-sheet="${STRIP}" style="--rows:${STRIP[2]}"></div></section>`, next);
  }
  const { q, bits, placed, how } = tried ??= { q: drillQuestion(p), bits: bitsOf(drillQuestion(p), p.seed + p.more.drill.from + got.length), placed: 0, how: p.more.drill.slips ? 'again' : '' };
  const over = ['right', 'told'].includes(how), n = got.length + !over, words = typeof q.tap === 'string';
  const says = how === 'right' ? 'Yes, that is right.' : how === 'told' ? 'Look at the right answer.' : how === 'again' ? `Not yet. ${q.hint}` : q.q;
  writerHeard = tidy(q.q);
  const done = b => over ? q.order ? true : b.n === 0 : q.order && b.n < placed;
  const shown = over && q.order ? [...bits].sort((a, b) => a.n - b.n) : bits;
  return writer(`drill ${q.order ? 'order' : ''}`, `<p class="${how === 'right' ? 'verdict yes' : `says ${how === 'again' ? 'again' : ''}`}" role="status">${says}</p>${how ? `<p class="own-ask">${over ? '' : q.q}</p>` : ''}
    <div class="${words ? 'taps' : `cards one ${q.pick && q.pick.every(x => x.length < 14) ? 'short' : ''}`}">${shown.map(b => `<button data-do="try" data-n="${b.n}" ${over || q.order && b.n < placed ? 'disabled' : ''} class="${done(b) ? 'good' : ''}">${q.order && done(b) ? `<i>${b.n + 1}</i>` : ''}${b.text}</button>`).join('')}</div>
    ${over ? `<p class="why">${q.why}</p>` : ''}<footer>${over ? '<button class="go" data-do="nextAsk">Next</button>' : ''}</footer>`, `<p class="count">${n} of ${DRILL_ASKS}</p>`);
}
// ---------- One of the best, before the writing ----------
// A few lines of the same kind, about the one thing this text gets better at. Never the same one two times in a row
function bestOf(p) {
  const id = p.more?.move?.id, list = WRITING_MOVES[id]?.best[unitOf(p).kind], before = state.writing.filter(x => x !== p && unitOf(x)?.kind === unitOf(p).kind && x.more?.move?.id === id).length;
  return list?.[before % list.length];
}
function bestView(p) {
  const [text, good] = bestOf(p);
  writerHeard = tidy(`${text.replace(/\*/g, '')} ${good}`);
  return writer('best', `<div class="middle"><p class="big"><b>This is what the best ones do.</b></p><p class="own-words" lang="en">${text.replace(/\*([^*]+)\*/g, '<mark>$1</mark>')}</p><p class="big">${good}</p><button class="go" data-do="bestSeen">Now it is my turn</button></div>`);
}
// ---------- Only a prompt ----------
const pictureOfUnit = u => u.picture ? `<div class="scene">${WRITING_PICTURES[u.picture]}</div>` : '';
const JOB_CARDS = { idea: 'The idea', reason: 'A reason', end: 'The ending', start: 'Who and where', trouble: 'The problem', try: 'What they try' };
function promptView(p, u) {
  writerHeard = tidy(u.stage === 3 ? u.prompt + ' ' + u.ask : u.prompt);
  if (p.more?.quick) return writer('prompt', `<div class="middle">${pictureOfUnit(u)}<p class="big"><b>${u.prompt}</b><br>${u.ask}</p><p class="tip">${p.more.spent === undefined ? 'Write it all today.' : 'Plan it and write it today.'} Think of: ${u.kind === 'story' ? 'who, where, the problem, how it ends' : 'your idea, your reasons, the ending'}.</p>
    <p class="tip">${p.more.spent === undefined ? 'Like a real test: 3 minutes to plan, 20 minutes to write, 3 minutes to check.' : 'You have 3 minutes to plan and 12 minutes to write. You will check it another day.'}</p><button class="go" data-do="quick">Start the clock</button></div>`);
  // One that was begun in four steps, before the short clock was there
  if (isQuick(state.writing, p.unit)) return writer('prompt', `<div class="middle">${pictureOfUnit(u)}<p class="big"><b>${u.prompt}</b><br>${u.ask}</p><p class="tip">Think about: ${u.kind === 'story' ? 'who, where, the problem, how it ends' : 'your idea, your reasons, your examples, the ending'}.</p><button class="go" data-do="toPlan">Go on</button></div>`);
  if (u.stage === 3) return writer('prompt', `<div class="middle">${pictureOfUnit(u)}<p class="big"><b>${u.prompt}</b><br>${u.ask}</p><p class="tip">Think about: ${u.kind === 'story' ? 'who, where, the problem, how it ends' : 'your idea, your reasons, your examples, the ending'}.</p>
    <p class="tip">Like a real test: 5 minutes to think, 30 minutes to write, 5 minutes to check.</p><div class="two"><button class="go" data-do="clock">Start the clock</button><button data-do="toPlan">Write without a clock</button></div></div>`);
  const left = u.hints.length - p.seen.length;
  return writer('prompt', `<div class="middle"><p class="big"><b>${u.prompt}</b></p><div class="hints">${u.hints.map((h, i) => p.seen.includes(i) ? `<p>${h}</p>` : `<button data-do="tip" data-n="${i}">Think about this: ${i + 1}</button>`).join('')}</div>
    ${left ? '<p class="tip">Tap each one. Think of an answer.</p>' : '<button class="go" data-do="toPlan">I have an idea</button>'}</div>`);
}
const sampleView = u => writer('sample', `<section class="model">${u.sample.map(([job, text]) => `<div class="${job}"><b>${JOB_CARDS[job]}</b><div>${text.split('\n').map(t => `<p>${t}</p>`).join('')}</div></div>`).join('')}</section><p class="look-at">${u.notice}</p>`, '<button class="go" data-do="closeSample">Back to my writing</button>');
// ---------- With the keyboard ----------
const modeView = () => writer('mode', `<div class="middle"><p class="big">How do you want to write today?</p><button class="go" data-do="mode" data-n="pen">With my pencil</button><button data-do="mode" data-n="type">With the keyboard</button><p class="tip">In the Year 3 test, you write with a pencil.</p></div>`);
const countText = text => { const w = wordsOf(text).length; return `${w} ${w === 1 ? 'word' : 'words'}`; };
const typeView = (p, panel) => writer(`paper-and-plan typing step-${p.step}`, `<aside>${panel}</aside><section class="sheet-side"><div class="tools"><p id="count">${countText(p.more.text ?? '')}</p>${p.step === 3 && !p.more.text?.trim() ? '<button data-do="mode" data-n="">Use my pencil</button>' : ''}</div>
  <textarea id="typed" aria-label="Your writing" maxlength="15000" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Write here.">${p.more.text ?? ''}</textarea></section>`, p.step === 3 ? writtenButtons(p) : '');
function lookPanel(p) {
  const { good, fixes = [], again, rest, help } = seenLook ??= { ...lookAt(p), again: false }, head = again ? 'Look here again:' : 'Make this better:'; // again: this was said before. help: Show me was tapped
  const all = good ? [] : WRITE_BETTER.didOf(p, p.more.text ?? ''), did = all[(p.more.looks ?? 0) % (all.length || 1)]; // nothing special in it: then what the child did all the same
  const over = rest ? 'That is enough for one text. A grown-up can see the rest.' : 'I can only check a few things. Ask a grown-up to read it, too.', one = f => `${f.quote ? `<q>${f.quote}</q>` : ''}<p class="how"><b>${f.say}</b></p>${help ? `<p class="how">${f.help}</p>` : ''}`, few = fixes.length > 1;
  writerHeard = tidy(`${help ? '' : good ? `Good: ${good.say}` : did ?? ''} ${fixes.length ? `${head} ${fixes.map(f => `${f.say} ${help ? f.help : ''}`).join(' ')}` : over}`);
  return `<div role="status" class="look-panel">${good && !help ? `<p class="ask">Good:</p>${good.quote ? `<q>${good.quote}</q>` : ''}<p class="how">${good.say}</p>` : did && !help ? `<p class="ask">You did this:</p><p class="how">${did}</p>` : ''}
    ${fixes.length ? `<p class="ask mend">${head}</p>${fixes.map(one).join('')}` : `<p class="how"><b>${over}</b></p>`}</div>
    ${fixes.length ? `<button class="go" data-do="look">${few ? 'Look again' : 'Look again'}</button>${help ? '' : '<button data-do="showMe">Show me</button>'}${again || help ? '<button data-do="leave">Leave it like this</button>' : ''}` : '<button class="go" data-do="forward">Go on</button>'}`;
}
if (typeof document !== 'undefined') document.addEventListener('input', e => {
  if (e.target.id === 'drillText') { piece.more.drill.text = keepText(e.target.value).slice(0, 300); document.getElementById('drill-count').textContent = countText(piece.more.drill.text); enough(); save(); return; } // the warm-up sentence, typed
  if (e.target.id !== 'typed') return;
  moreOf(piece).text = keepText(e.target.value);
  document.getElementById('count').textContent = countText(piece.more.text);
  enough();
  save();
});
// The keyboard of the iPad covers half of the page. The page gets as low as the part that can be seen
globalThis.visualViewport?.addEventListener('resize', () => { document.documentElement.style.setProperty('--seen', `${Math.round(visualViewport.height)}px`); if (screen === 'writing') scrollTo(0, 0); });
// ---------- The clock ----------
function timeText(p) {
  const part = clockPart(p), left = limitOf(p, part) - (shortClock(p) ? p.more.spent : p.more.clock[part]);
  return !part ? '' : left <= 0 ? WRITE_BURST.is(p) ? 'Time is up.' : 'Time is up. You can go on.' : `${left < 60 ? 'Less than 1 minute' : `${Math.ceil(left / 60)} minutes`} left`;
}
let clockAt = Date.now();
if (typeof document !== 'undefined') setInterval(() => {
  const now = Date.now(), step = Math.min((now - clockAt) / 1000, 2), short = shortClock(piece), part = short || piece?.more?.clock && clockPart(piece);
  clockAt = now;
  if (screen !== 'writing' || document.hidden || !part || piece.date || recap) return;
  if (short) piece.more.spent = Math.round((piece.more.spent + step) * 10) / 10; else piece.more.clock[part] += step;
  const box = document.getElementById('time'), text = timeText(piece);
  if (box && box.textContent !== text) box.textContent = text;
}, 1000);
const linesOf = u => u.model.flatMap(part => part.lines.map(([text, tip]) => ({ text, tip, job: part.job })));
function lookView(p, u) {
  const all = linesOf(u), now = all[tipAt], left = all.length - p.seen.length;
  writerHeard = tidy(`${u.title}. ${all.map(l => l.text).join(' ')}`);
  let n = 0;
  const parts = u.model.map(part => (part.para && n ? '</p><p>' : '') + part.lines.map(([text]) => { const i = n++; return `<span role="button" tabindex="0" class="bit ${p.seen.includes(i) ? part.job : ''}" aria-pressed="${i === tipAt}" data-do="tip" data-n="${i}">${text}</span>`; }).join(' ')).join(' ');
  return writer('look', `<section class="model level-${u.level}"><h1>${u.title}</h1><p>${parts}</p></section>
    <section class="side">${now ? `<div role="status"><p class="job ${now.job}">This is ${JOBS[now.job]}.</p><p class="tip">${now.tip}</p></div>` : '<p class="big">Read it. Then tap each sentence.</p>'}
      ${left ? now ? `<p class="left">${left} more to tap.</p>` : '' : '<button class="go" data-do="toOrder">Next</button>'}</section>`);
}
function orderView(p, u) {
  const done = p.placed === u.model.length, next = u.model[p.placed];
  const says = done ? 'Yes! That is the right order.' : !p.slips ? p.placed ? 'Good. What comes next?' : 'The parts are mixed up. Tap the part that comes first.' : p.slips === 1 ? `Not that one yet. Look for ${JOBS[next.job]}.` : 'It is the yellow one. Read it, then tap it.';
  return writer('order', `<p class="says ${p.slips ? 'again' : ''}" role="status">${says}</p>
    <div class="cards">${(done ? u.model.map((_, i) => i) : cardsOf(p)).map(i => { const set = i < p.placed, part = u.model[i];
    return `<button data-do="card" data-n="${i}" ${set ? 'disabled' : ''} class="${set ? part.job : p.slips > 1 && i === p.placed ? 'show-me' : ''}">${set ? `<i>${i + 1}</i>` : ''}${part.lines.map(l => l[0]).join(' ')}</button>`; }).join('')}</div>
    <footer>${done ? '<button class="go" data-do="step">Step 1 is done</button>' : ''}</footer>`);
}
const goBack = '<button data-do="back">Go back</button>';
function chooseView(p) {
  const { ask, of } = asksOf(p)[p.at];
  writerHeard = tidy(ask);
  return writer('choose', `<p class="says">${ask}</p><div class="cards one">${of.map((text, i) => `<button data-do="choose" data-n="${i}">${text}</button>`).join('')}</div><footer>${p.at ? goBack : ''}</footer>`);
}
function pickView(p) {
  const all = choicesOf(p), need = picksNeeded(p), idea = story(p) ? 'A good story has a problem. Pick one.' : `${topicOfPiece(p).sides[p.side].idea} ${picksNeeded(p) === 1 ? 'Pick 1 reason that helps. You will think of another one.' : 'Pick 2 reasons that help.'}`;
  writerHeard = tidy(idea);
  return writer('pick', `<p class="says ${p.missed ? 'again' : ''}" role="status">${p.missed ? 'Not yet. Pick again.' : idea}</p>${p.missed && !story(p) ? `<p class="idea">${topicOfPiece(p).sides[p.side].idea}</p>` : ''}
    <div class="cards">${mixed(all.length, p.seed).filter(i => !p.crossed.includes(i) || justWrong.includes(i)).map(i => { const out = p.crossed.includes(i); return `<button data-do="pick" data-n="${i}" aria-pressed="${p.picks.includes(i)}" ${out ? 'disabled' : ''}>${all[i].text}${out ? `<small>${all[i].why}</small>` : ''}</button>`; }).join('')}</div>
    <footer>${goBack}<button class="go" data-do="checkPicks" ${p.picks.length < need ? 'disabled' : ''}>Check</button></footer>`);
}
const inkTools = text => `<div class="tools">${text}<button data-pad="rub" aria-pressed="${rubbing}">Rubber</button><button data-pad="undo">Undo</button></div>`;
// The plan: the grey button can be tapped, and then it shows the boxes that are still empty
const readyButton = text => `<button class="go" data-do="step" data-ready ${piece.step === 2 ? `aria-disabled="${!inkReady()}"` : inkReady() ? '' : 'disabled'}>${text}</button>`;
const writtenButtons = p => `${p.more?.clock || shortClock(p) ? '' : '<button class="pause" data-do="pause">Stop for today</button>'}${readyButton('I have finished writing')}`;
function planView(p) {
  const help = planHelp(p), u = unitOf(p), empty = name => nudge === 'empty' && !hasInk(name) ? 'empty' : '';
  if (stageOf(p) === 3) return writer('paper-and-plan', `<aside><p class="ask">${u.prompt}</p>${pictureOfUnit(u)}<p class="ask">${u.ask}</p><p class="how">Plan it here. Use words, lines or little pictures.</p></aside><section class="sheet-side">${inkTools(empty(PLANS[0]) ? '<p class="nudge" role="alert">Write your plan here first.</p>' : '<p>My plan</p>')}
    <div class="pad ${empty(PLANS[0])}" data-sheet="${PAGE}" style="--rows:1"></div></section>`, readyButton('My plan is ready'));
  return writer('plan', `${inkTools(nudge ? `<p class="nudge" role="alert">${nudge === 'empty' ? 'Some boxes are still empty.' : 'Write a bit more first.'}</p>` : '<p>Write a few words in each box.</p>')}
    <div class="boxes">${PLAN_BOXES[unitOf(p).kind].map(([name], i) => `<section><p><b>${name}</b> ${help[i]}</p><div class="box ruled ${PLANS[i] === pageAt ? 'pad' : ''} ${empty(PLANS[i])}" data-box="${PLANS[i]}" data-sheet="${BOX}" style="--rows:${BOX[2]}">${inkSvg(kept.pages[PLANS[i]], BOX)}</div></section>`).join('')}</div>`, readyButton('My plan is ready'));
}
const linesSay = () => { const n = linesNow(); return `You wrote ${n} ${n === 1 ? 'line' : 'lines'}.`; };
const todoSay = (p, u) => `${u.ask}${boxesSay(u)}${typing(p) ? '' : ` <b id="lines">${linesSay()}</b>`}`;
const moreFirst = () => `<p class="ask nudge" role="alert">${!typing(piece) ? `<b id="lines">${linesSay()}</b> ` : ''}${nudge === 'plan' ? `You need ${WRITE_BETTER.plannedOf(piece)} sentences or more. You have ${sentencesOf(piece.more.text).length}.` : 'Write a bit more first.'}</p>`;
const planOf = (p, names = PLAN_BOXES[unitOf(p).kind]) => stageOf(p) === 3 ? inkSvg(kept.pages[PLANS[0]], PAGE).replace('class="ink"', 'class="ink plain-ink"') : `<div class="small-plan">${names.map(([name, begin], i) => `<section><p><b>${name}</b> ${stageOf(p) > 1 || unitOf(p).own ? '' : begin}</p>${inkSvg(kept.pages[PLANS[i]], BOX)}</section>`).join('')}</div>`;
// The topic stays at the top, also when the page asks for more. The number of sentences goes with the four boxes of the plan
const boxesSay = u => u.stage === 3 ? '' : { 1: ' One for each box.', 2: ' Two for each box.', 3: ' Use your ideas from all four boxes.' }[u.level];
const topicSay = p => unitOf(p).prompt ?? topicOfPiece(p).ask;
const writePanel = (p, u) => `<p class="ask topic">${topicSay(p)}</p>${nudge ? moreFirst() : `<p class="how todo">${todoSay(p, u)}</p>`}${pictureOfUnit(u)}${p.more?.quick && !hasInk(PLANS[0]) ? '' : planOf(p)}`;
const typePanel = writePanel;
// The first and the last part of step 4. All between them is in writing-better.js
function checkPanel(p) {
  if (typing(p) && !p.at) return lookPanel(p);
  const first = finishedPieces()[0], u = unitOf(p);
  const left = WRITE_BETTER.leftOver(p), head = left ? 'One thing is left.' : 'You checked it all.', show = left ? `Show it to a grown-up. Ask them ${left}.` : 'Point to the words and read it to a grown-up.';
  const next = LENGTHS[lengthOf(WRITING_UNITS.find(x => x.id === nextUnit(state.writing.map(x => x === p ? { ...x, date: today() } : x), today())))];
  writerHeard = `${head} ${show}`;
  return `<p class="ask">${head}</p><div role="status"><p class="big">${show}</p></div><p class="next-length">Next: ${next}</p>
    <button class="go" data-do="step">I am finished</button><div class="others">${u.sample ? '<button data-do="openSample">See one way to do it</button>' : ''}<button data-do="models" data-kind="${u.kind}">See 3 ways to write it</button>${first ? '<button data-do="grow">See my first one</button>' : ''}<button class="grownups" data-hold="marks">Grown-ups: hold for 3 seconds</button></div>`;
}
function paperView(p, panel) {
  const n = Number(pageAt.split('-')[1]), tabs = Array.from({ length: p.pages }, (_, i) => `<button data-do="page" data-n="${i}" aria-pressed="${i === n}" aria-label="Page ${i + 1}">${i + 1}</button>`).join('');
  return writer(`paper-and-plan step-${p.step}`, `<aside>${panel}</aside><section class="sheet-side">${inkTools(`<div class="pages"><span>Page</span>${tabs}${p.pages < MOST_PAGES ? '<button data-do="addPage" aria-label="Add a page">+</button>' : ''}</div>`)}
    <div class="pad ruled" data-sheet="${PAGE}" style="--rows:${PAGE[2]}"></div></section>`, p.step === 3 ? writtenButtons(p) : '');
}

// Said once, and never in the first unit. The second tap goes on
const fewerThanPlanned = p => p.unit !== WRITING_UNITS[0].id && !p.more.skip?.includes('plan') && !isPoem(p.more.text) && sentencesOf(p.more.text).length < WRITE_BETTER.plannedOf(p);
const writingActions = {
  what: openWriting,
  goOn() { recap = false; },
  hear() { if (writerHeard) say([writerHeard], 0.8); },
  retry: loadInk,
  tip({ n }) { tipAt = Number(n); if (!piece.seen.includes(tipAt)) piece.seen.push(tipAt); },
  toOrder() { piece.at = 1; },
  toPlan() { finishStep(piece, state, today()); if (needsInk(piece)) loadInk(); },
  clock() { piece.more = { ...piece.more, clock: { think: 0, write: 0, fix: 0 } }; writingActions.toPlan(); },
  quick() { if (piece.more.spent !== undefined) Object.assign(piece, { step: 2, at: 3 }); else { piece.more.clock = { think: 0, write: 0, fix: 0 }; finishStep(piece, state, today()); } loadInk(); },
  begin() { begun = true; },
  bestSeen() { bestRead = true; },
  try({ n }) {
    const { q, bits, placed } = tried, first = !piece.more.drill.slips, text = i => bits.find(b => b.n === i)?.text ?? '', how = drillTap(piece, Number(n), tried.placed); Object.assign(tried, { how: how === 'part' ? '' : how, placed: tried.placed + (how === 'part') });
    if (first && how === 'again') BACKUP.noteOwn('write', { ask: q.q, said: text(Number(n)), right: q.order ? q.order.join(' → ') : text(0), ...(typeof q.tap === 'string' && { among: q.tap.replaceAll('*', '') }) });
  },
  nextAsk() { tried = null; if (ownOpen(piece)) loadInk(); },
  drillMode({ n }) { if (n === 'type') piece.more.drill.mode = 'type'; else delete piece.more.drill.mode; nudge = false; },
  wrote() { const d = piece.more.drill; if (d.mode === 'type') { nudge = wordsOf(d.text ?? '').length < 3; if (!nudge) d.own = true; return; } nudge = noSentence(strokes); if (!nudge) piece.more.drill.own = true; },
  warm() { piece.more.drill.done = true; strokes = []; },
  mode({ n }) { if (n) moreOf(piece).mode = n; else delete piece.more.mode; if (n === 'pen') showPage('page-0'); },
  look() {
    const m = piece.more, was = (seenLook?.fixes ?? []).map(f => f.key);
    m.looks = (m.looks ?? 0) + 1; seenLook = lookAt(piece);
    const now = new Set(seenLook.fixes.map(f => f.key)), gone = was.filter(k => !now.has(k)).length;
    if (was.length && gone) { m.fixed = (m.fixed ?? 0) + gone; seenLook = lookAt(piece); } // mended or left, one place each. Looking twice at the same places counts once
    else seenLook.again = was.length > 0;
  },
  showMe() { seenLook.help = true; },
  leave() { (piece.more.skip ??= []).push(...(seenLook.fixes ?? []).map(f => f.key)); writingActions.look(); },
  openSample() { sampleOpen = true; },
  closeSample() { sampleOpen = false; },
  marks: openMarks, grow: openGrow,
  pause() { nudge = tooLittle(piece); if (nudge) return; writingEntry(state, today()).done = true; cheer = 'door'; screen = 'start'; writingDone(); }, // one part of the text is enough for one day
  card({ n }) {
    const { missed: was, placed } = piece, say = i => unitOf(piece).model[i].lines.map(l => l[0]).join(' ');
    placeCard(piece, Number(n), state, today());
    if (!was && piece.missed) BACKUP.noteOwn(PLANNING, { ask: `Put the text in order: “${unitOf(piece).title}”. Part ${placed + 1}`, said: say(Number(n)), right: say(placed) });
  },
  choose({ n }) { piece[asksOf(piece)[piece.at].key] = Number(n); Object.assign(piece, { at: piece.at + 1, picks: [], crossed: [] }); if (piece.at === 2 && unitOf(piece).own === 2) { piece.at = 3; loadInk(); } },
  back() { piece.at--; },
  pick({ n }) { togglePick(piece, Number(n)); },
  checkPicks() { const old = piece.crossed.length, was = piece.missed, all = choicesOf(piece), off = piece.picks.filter(i => all[i].why); checkPicks(piece, state, today()); justWrong = piece.crossed.slice(old); if (!was && piece.missed) BACKUP.noteOwn(PLANNING, { ask: unitOf(piece).kind === 'story' ? 'Pick the problem for the story' : 'Pick the reasons that help your side', said: off.map(i => all[i].text).join(' / '), right: all.filter(x => !x.why).map(x => x.text).join(' / ') }); if (needsInk(piece)) loadInk(); },
  page({ n }) { nudge = false; showPage(`${pageAt.split('-')[0]}-${n}`); },
  addPage() { nudge = false; showPage(`page-${piece.pages++}`); },
  step() {
    if (WRITE_BURST.is(piece)) { WRITE_BURST.step(); return; }
    if (piece.step === 2 && !inkReady() && !(piece.more?.quick && nudge === 'empty')) { /* against the clock the second tap goes on without a plan */ nudge = 'empty'; showPage(planNames(piece).find(n => !hasInk(n))); return; }
    nudge = [2, 3].includes(piece.step) && tooLittle(piece);
    if (!nudge && piece.step === 3 && typing(piece) && fewerThanPlanned(piece)) { nudge = 'plan'; (piece.more.skip ??= []).push('plan'); }
    if (nudge) return;
    if (piece.step === 2 && shortClock(piece)) { nudge = false; Object.assign(piece, { step: 3, at: 0 }); loadInk(); return; }
    if (piece.more?.clock && piece.step < 4) { finishStep(piece, state, today()); loadInk(); return; } // like the test: it goes straight on
    if (piece.step === 2 || piece.step === 3) seenLook = null;
    cheer = piece.step === 4 ? 'written' : `step ${piece.step}`; finishStep(piece, state, today()); screen = 'start'; writingDone();
  },
};
// The Writing door on the home page
const writingDoor = () => { const p = openPiece(state.writing), burst = WRITE_BURST.openOne(state.writing) || !p && WRITE_BURST.due(state.writing, today()); return !p && doneToday('write') ? '<i role="img" aria-label="done today">✓</i>' : burst ? `<small>${WRITE_BURST.minutes(state.writing)} minutes</small>` : testNext(state.writing, today()) ? '<small>About 26 minutes</small>' : p ? `<small>Step ${p.step} of 4</small>` : ''; }; // nothing begun: no step

// ---------- The desk: the table for grown-ups, and the first text next to the newest ----------
// Its own screen, so a grown-up who reads here adds no practice time. id: the text. at: which of its aspects. from: the screen before
let desk = null;
const lastText = () => { const open = openPiece(state.writing); return open?.step === 4 ? open : finishedPieces().at(-1) ?? null; };
async function openDesk(what, id) {
  const p = what !== 'grow' ? state.writing.find(p => p.id === id) ?? lastText() : null, done = finishedPieces(), now = openPiece(state.writing);
  const texts = p ? [p] : [done[0], now?.step === 4 && done[0] !== now ? now : done.at(-1)].filter(Boolean);
  const mine = desk = { what, from: desk && screen === 'desk' ? desk.from : screen, texts, at: 0, pages: null };
  if (p && what === 'three') mine.at = WRITE_BETTER.threeDone(p) ? 3 : 0;
  else if (p) mine.at = marked(p) ? aspectsOf(p).length : Math.max(0, aspectsOf(p).findIndex(a => p.more?.marks?.[a.id] === undefined));
  screen = 'desk';
  const pages = await Promise.all(texts.map(t => readInk(t.id).catch(() => null)));
  if (desk !== mine || screen !== 'desk') return;
  mine.pages = pages; render();
}
function openMarks({ id } = {}) { openDesk('three', id); } // the table with seven aspects is one tap further
function openGrow() { openDesk('grow'); }
// One text as it was written: the pages, or the typed words
function sheetOf(p, pages) {
  const names = Object.keys(pages ?? {}).filter(n => n.startsWith('page') && pages[n].length).sort();
  if (p.more?.mode === 'type') return desk.what === 'three' ? WRITE_BETTER.typedMarks(p.more.text ?? '') : `<div class="typed" lang="en">${p.more.text ?? ''}</div>`;
  return names.length ? names.map(n => desk.what === 'grow' ? inkSvg(pages[n], PAGE) : WRITE_BETTER.withMarks(pages, n)).join('') : `<p class="none">${desk.from === 'writing' && desk.what === 'grow' ? 'This writing is not on this iPad.' : '这台设备上找不到这篇的字。'}</p>`;
}
const LINES = text => text.replace('<br>', ' <i>¶</i> ');
function deskView() {
  const { what, texts, at, pages, from } = desk, grown = what !== 'grow' || from === 'parent', back = '<button data-do="closeDesk">' + (grown ? '返回' : 'Go back') + '</button>';
  const page = (title, body, kind = '') => `<div class="writer desk ${kind}" ${grown ? 'lang="zh-CN"' : ''}><header class="bar">${back}<p><b>${title}</b></p></header>${body}</div>`;
  if (what === 'models') return modelsView(desk);
  if (!texts.length) return page(grown ? '只看这一招' : 'My writing', `<div class="middle"><p class="big">${grown ? '还没有写到最后一步的文章。写完一篇，再来这里对照。' : 'There is no writing yet.'}</p></div>`);
  if (!pages) return page(grown ? '正在打开……' : 'One moment …', '');
  if (what === 'grow') {
    const [a, b] = texts, both = b && marked(a) && marked(b), names = grown ? ['第一篇', '最近一篇'] : ['My first writing', 'My newest writing'];
    return page(grown ? '第一篇和最近一篇' : 'Look how you write now', `<div class="two-texts">${texts.slice(0, b && a !== b ? 2 : 1).map((t, i) => `<section><h2>${names[i]} <small>${t.date ?? ''}</small></h2><div class="sheet-text">${sheetOf(t, pages[i])}</div></section>`).join('')}</div>
      ${grown ? both && a !== b ? `<ul class="change">${ASPECTS.filter(x => a.more.marks[x.id] !== undefined && b.more.marks[x.id] !== undefined).map(x => { const [m, n] = [a, b].map(t => t.more.marks[x.id]); return `<li><b>${x.name}</b> ${TABLE_LEVELS[m]} → ${TABLE_LEVELS[n]}${n > m ? ' <em>进步了</em>' : ''}</li>`; }).join('')}</ul>` : `<p class="change">${a === b || !b ? '写完第二篇，就能并排看了。' : '两篇都点过对照表，这里会显示每一方面怎么变。'}</p>` : '<p class="change">What do you do better now?</p>'}`, 'grow');
  }
  if (what === 'three') return page(texts[0].more?.move ? '只看这一招，一个问题' : '只看 3 处，两分钟', WRITE_BETTER.threeView(texts[0], pages[0], at));
  const p = texts[0], kind = unitOf(p)?.kind ?? 'story', list = aspectsOf(p), a = list[at], marks = p.more?.marks ?? {};
  let side;
  if (a) {
    const [look, ...levels] = a[kind] ?? a.both;
    side = `<p class="ask">${at + 1} / ${list.length}　${a.name}</p><p class="how">${look}</p><div class="levels">${levels.map(([zh, en], i) => `<button data-do="mark" data-n="${i}" aria-pressed="${marks[a.id] === i}"><b>${TABLE_LEVELS[i]}</b>：${zh}<span lang="en">${LINES(en)}</span></button>`).join('')}</div>
      ${at ? '<button class="plain-button" data-do="lastMark">上一样</button>' : ''}`;
  } else {
    const { best, say: praise, next } = resultOf(marks, kind), say = ([en, zh]) => `<q lang="en">${en}</q><span class="zh">${zh}</span>`;
    side = `<p class="ask">${best ? `这篇最好的是：${best.name}` : '写完整整一篇，本身就值得夸'}</p><p class="how">可以对孩子说：${say(praise ?? ['You finished a whole text. Well done!', '你写完了整整一篇，真棒！'])}</p>
      <p class="ask">${next ? `下一篇只练一样：${next.name}` : '每一样都很好'}</p><p class="how">${next ? `可以对孩子说：${say(next.next)}` : '下一篇照常练新的技巧。'}</p>
      ${next ? '<p class="how">下一篇开头的小练习，已经换成这一样。别的错先不提。</p>' : ''}
      <ul class="all">${list.map((x, i) => `<li><button data-do="toMark" data-n="${i}">${x.name}：${TABLE_LEVELS[marks[x.id]]}</button></li>`).join('')}</ul><button class="go" data-do="closeDesk">好了</button>`;
  }
  return page('写作对照表', `<div class="marking"><section class="sheet-text">${p.more?.mode === 'type' ? `<p class="none">${wordsOf(p.more.text ?? '').length} 个词，大约 ${sentencesOf(p.more.text ?? '').length} 句</p>` : ''}${sheetOf(p, pages[0])}</section>
    <aside>${side}${a && !at ? '<p class="small">每样点一下，一共两分钟。参照 NAPLAN 写作看的几方面，由我们简化，不是考试分数。拿不准就选中间。</p>' : ''}</aside></div>`);
}
const deskActions = {
  closeDesk() { const { from } = desk; desk = null; if (from === 'writing') openWriting({ what: WRITE_BURST.is(piece) ? 'burst' : 'text' }); else screen = from; },
  mark({ n }) { const p = desk.texts[0]; (moreOf(p).marks ??= {})[aspectsOf(p)[desk.at].id] = Number(n); desk.at = marked(p) ? aspectsOf(p).length : desk.at + 1; },
  lastMark() { desk.at--; },
  toMark({ n }) { desk.at = Number(n); },
};

// ---------- The parent page (in Chinese) ----------
const pieceTitle = ({ unit, topic }) => { const burst = WRITE_BURST.askOf({ unit }), u = WRITING_UNITS.find(u => u.id === unit); return burst ? `一口气写：<span lang="en">${burst.say}</span>` : u ? u.prompt ? `${u.kind === 'story' ? '故事' : '劝说文'}：<span lang="en">${u.prompt} ${u.stage === 3 ? u.ask : ''}</span>` : u.kind === 'story' ? `故事（范文：<span lang="en">${u.title}</span>）` : `劝说文${topic === null ? '' : `：<span lang="en">${u.topics[topic]?.ask ?? ''}</span>`}` : '写作'; };
const pieceRow = (p, note) => `<details class="piece" data-piece="${p.id}"><summary><b>${pieceTitle(p)}</b><span>${note}</span></summary><div>正在打开……</div></details>`;
const writingParent = () => `
  ${WRITE_BETTER.moveSay(state.writing)}
  <p><b>每写完一篇，只看一招，只答一个问题。</b>一篇只练一招：把理由说完整、加一个具体的细节、开头一句抓住人、换一个更有力的动词，轮着来。问题旁边配了对的和错的例子，英文不熟也能答。答完告诉您怎么夸、怎么说下一步；答「还没有」，下一篇就接着练这一招。没看也能继续写。</p>
  <button class="go" data-do="marks">只看这一招（最近一篇）</button> <button data-do="grow">第一篇和最近一篇并排看</button>
  <p>同一道题的三篇范文（中等、好、最高档），好在哪里用颜色标出：<button data-do="models" data-kind="story">故事</button> <button data-do="models" data-kind="opinion">劝说文</button></p>
  <p><b>长度一级一级往上：4 句 → 8 句 → 三段 → 整篇。</b>有一篇写到 4 句，下一篇就是 8 句；写到 8 句，下一篇就是三段；没写到的，每一级最多两篇也往上走。过了 4 句这一级，就来第一篇整篇；整篇两篇连着来（一篇故事、一篇劝说），以后大约每两三周再来两篇，照 NAPLAN 的样子：一个题目、一张图或一句提示，先想 3 分钟，写 20 分钟，查 3 分钟（在 Today 里是想 3 分钟、写 12 分钟，隔天再查 5 分钟）。每月小考只有数学、语言、阅读，写作就靠这一篇。</p>
  <p>一共 24 篇，越往后给的帮助越少。这 6 篇第二次再来时，是计时 40 分钟的完整考试。其他的文章，每篇分四次做：小练习和看题、写提纲、写正文、自己检查。可以用笔写，也可以打字；打的字，网页会查大写、句号、动词、撇号和常见错词，只查得出一部分，有把握才说。用笔写的网页看不懂，孩子会自己当老师，圈出句号。紫色是孩子做的记号，绿色是检查时改的字。每一篇手写的，都会请他把<b>理由句和结尾句</b>（故事是出事的那句和结尾句）打成字：网页先看有没有真的说出理由、有没有接上题目，再查拼写和标点。这两句放在那一篇的最上面，您先看它们就行。动笔以前，孩子会先看一小段最高档的范文。开始新的一篇以前，先花两三分钟改上一篇里的一句。</p>
  <p><b>每周一次 5 分钟短写：</b>写完第一篇以后，Today 每周排一次，Writing 门里也能选。一句话加一张图，不列提纲，一口气写 4 分钟；写完只回头看一样：每句停在哪里。它不占长文章的次数，写到一半的那篇照样接着写。</p>
  <p><b>请孩子指着字，把写好的念给您听。</b>听过了，在下面那一篇里点「听他读过了」。没点也不挡孩子往下写。</p>
  <h3>一起看的时候</h3>
  <p><b>先说一处写得好的，再一起改一处。不用每个错都圈出来。</b>可以这样开头：</p>
  <ul lang="en"><li>I like the part where …</li><li>Your best sentence is this one, because …</li><li>Can we make this sentence clearer? What could we add?</li></ul>
  <h3>写过的</h3>
  ${state.writing.length ? '' : '<p>还没有写过。</p>'}
  ${[...state.writing].reverse().map(p => pieceRow(p, p.date ? `${p.date} 写完${WRITE_BETTER.tooFew(p, p.more?.count?.stop) ? '，句号圈得太少' : ''}${WRITE_BETTER.seen(p) ? '，看过了' : '，还没听孩子读'}` : p === openPiece(state.writing) ? `做到第 ${p.step} 步，共 4 步` : '没写完')).join('')}
  <div id="other-writing"></div>
  <p>手写的字只存在这台设备的浏览器里，不上传。「备份」存成的文件里带着它，也带着打的字、孩子的记号和您点过的；「老办法」复制的那段文字里没有手写的字。清除 Safari 的网站数据，或很久没有打开这个网页，字可能会没了。想留下来的，请存成图片。</p>`;
// Handwriting that no record points to, after an old backup was put back
async function otherWriting() {
  const box = document.getElementById('other-writing'), rows = {};
  let keys;
  try { keys = await inkStore('readonly', store => store.getAllKeys()); } catch { box.innerHTML = '<p class="warn">这台设备上的字现在读不出来。没有删除，请关掉网页再打开试试。</p>'; return; }
  for (const id of new Set(keys.map(k => k.split('/')[0]))) if (!state.writing.some(p => p.id === id)) rows[id] = pieceRow({ id, unit: id.split('-')[0], topic: null }, '记录里没有这篇，字还在');
  box.innerHTML = Object.values(rows).join('');
}
const kindOfId = id => (WRITING_UNITS.find(u => u.id === id.split('-')[0]) ?? WRITE_BURST.askOf({ unit: id.split('-')[0] }))?.kind ?? 'story';
const shownPieces = {}; // id: pages, for the button that makes a picture
async function openPieceRow(row) {
  const id = row.dataset.piece, p = state.writing.find(p => p.id === id), box = row.querySelector('div'), kind = kindOfId(id);
  let pages;
  try { pages = await readInk(id); } catch { box.innerHTML = '<p class="warn">这篇的字现在读不出来。没有删除，请关掉网页再打开试试。</p>'; return; }
  shownPieces[id] = pages;
  const typed = p?.more?.mode === 'type' && p.more.text?.trim(), clock = p?.more?.clock, exam = p && stageOf(p) === 3, min = (part, name) => `${name} ${Math.round(clock[part] / 60)} 分钟${clock[part] > limitOf(p, part) ? '（超过了时间）' : ''}`;
  const lost = (p?.ink ?? []).filter(n => !pages[n]), sheets = Object.keys(pages).filter(n => n.startsWith('page') && pages[n].length).sort(), plans = PLANS.some(n => pages[n]?.length);
  box.innerHTML = `${lost.length ? `<p class="warn">有 ${lost.length} 页在这台设备上找不到了。可能清除过网站数据，或记录是从另一台设备恢复来的。</p>` : ''}
    ${WRITE_BETTER.saidSay(p)}${p?.more?.spent !== undefined ? `<p>计时：写了 ${Math.round(p.more.spent / 60)} 分钟，给的时间是 ${limitOf(p, 'write') / 60} 分钟。</p>` : ''}${clock ? p.more.quick ? `<p>考试式整篇：${min('think', '想')}，${min('write', '写')}，${min('fix', '改')}。给的时间是 3、20、3 分钟。</p>` : `<p>计时：${min('think', '想')}，${min('write', '写')}，${min('fix', '改')}。考试是 5、30、5 分钟。</p>` : ''}
    ${pages[WARM]?.length ? `<h3>写前的小练习：<span lang="en">${drillOf(p ?? {})?.name ?? ''}</span></h3><div class="sheets">${inkSvg(pages[WARM], STRIP)}</div>` : ''}
    ${plans && exam ? `<h3>提纲</h3><div class="sheets">${inkSvg(pages[PLANS[0]], PAGE).replace('class="ink"', 'class="ink plain-ink"')}</div>` : plans ? `<h3>提纲</h3><div class="small-plan">${PLAN_BOXES[kind].map(([name], i) => `<section><p lang="en"><b>${name}</b></p>${inkSvg(pages[PLANS[i]], BOX)}</section>`).join('')}</div>` : ''}
    ${sheets.length ? `<h3>正文</h3><div class="sheets">${sheets.map(n => WRITE_BETTER.withMarks(pages, n)).join('')}</div>` : ''}
    ${typed ? `<h3>正文（打字）</h3><div class="typed" lang="en">${p.more.text}</div>` : ''}
    ${WRITE_BETTER.marksSay(p)}${WRITE_BETTER.betterSay(p, pages)}${p?.date && !WRITE_BETTER.seen(p) ? `<p>请孩子用手指着，把这一篇读给您听。</p><button data-seen="${id}">听他读过了</button>` : ''}
    ${p?.step === 4 && unitOf(p) ? `<button data-do="marks" data-id="${id}">${p.more?.move ? '只看这一招' : '只看 3 处'}</button>` : ''}
    ${plans || sheets.length ? `<button data-picture="${id}">存成图片</button><p role="status"></p>` : lost.length || typed ? '' : '<p>还没有写字。</p>'}`;
}
// Plan and pages in one tall picture
function pictureOf(id, pages) {
  const burst = WRITE_BURST.askOf({ unit: id.split('-')[0] }), kind = kindOfId(id), p = state.writing.find(p => p.id === id), sheets = Object.keys(pages).filter(n => n.startsWith('page') && pages[n].length).sort();
  const exam = burst || p && stageOf(p) === 3; // its plan is one page
  if (exam && pages[PLANS[0]]?.length) sheets.unshift(PLANS[0]);
  const w = 720, half = 350, box = half * BOX[1] / BOX[0], top = 56, h = top + (exam ? 0 : 2 * (box + 36) + 12) + sheets.length * (PAGE[1] + 16), c = document.createElement('canvas'), k = Math.min(2, Math.sqrt(16e6 / (w * h))), x = c.getContext('2d'); // an iPad makes no picture above 16.7 million points
  c.width = Math.floor(w * k); c.height = Math.floor(h * k); x.scale(k, k);
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#1d2f3f'; x.font = '600 22px system-ui, sans-serif';
  x.fillText(burst ? burst.say : kind === 'story' ? 'My story' : p && unitOf(p) && p.topic !== null ? topicOfPiece(p).ask : (p && unitOf(p)?.prompt) || 'My writing', 8, 34, 560);
  x.textAlign = 'right'; x.fillText(p?.date ?? '', w - 8, 34); x.textAlign = 'left';
  const paper = (strokes, left, up, wide, [sw, sh, rows]) => {
    x.save(); x.translate(left, up); x.scale(wide / sw, wide / sw);
    x.lineWidth = 2; x.strokeStyle = '#c9d5dc'; x.strokeRect(1, 1, sw - 2, sh - 2);
    for (let r = 0; r < rows; r++) LINES_ON.forEach((at, i) => { x.setLineDash(i === 1 ? [10, 8] : []); x.strokeStyle = i === 2 ? '#4f8fb0' : '#9cc3d8'; x.beginPath(); x.moveTo(0, (r + at) * sh / rows); x.lineTo(sw, (r + at) * sh / rows); x.stroke(); });
    x.setLineDash([]); x.lineWidth = INK; x.lineCap = x.lineJoin = 'round';
    for (const [colour, d] of inkPaths(strokes ?? [])) { x.strokeStyle = colour; x.stroke(new Path2D(d)); }
    x.restore();
  };
  x.font = '600 17px system-ui, sans-serif';
  if (!exam) PLAN_BOXES[kind].forEach(([name], i) => { const left = i % 2 * (half + 20), up = top + (i >> 1) * (box + 36); x.fillText(name, left + 4, up + 18); paper(pages[PLANS[i]], left, up + 26, half, BOX); });
  sheets.forEach((n, i) => paper(pages[n], 0, h - (sheets.length - i) * (PAGE[1] + 16), w, PAGE));
  return c;
}
async function savePicture(button) {
  const id = button.dataset.picture, say = text => { button.nextElementSibling.textContent = text; }, c = pictureOf(id, shownPieces[id]);
  const blob = await new Promise(done => c.toBlob(done, 'image/png'));
  c.width = c.height = 0; // gives the memory back
  if (!blob) { say('没能做成图片。请关掉别的网页再试一次。'); return; }
  const file = new File([blob], `writing-${id}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) try { await navigator.share({ files: [file] }); say('好了。'); return; } catch (e) { if (e.name === 'AbortError') { say('已取消。'); return; } }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  say('图片已下载。');
}
