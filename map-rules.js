// Rules of the knowledge map. No DOM here, so Node can test it. See docs/plan.md.
// Progress is kept apart from the map: { [topic id]: { stage, due } }, the same shape core.js uses.
// stage 0: not right yet, or wrong last time. 1: right once. 2: right again in the check after 3 days. 3: right again after 7 more.
const MASTERED = 2; // right when learnt, and still right in a check some days later

// Lookups for a map ({ topics, links } from data/map.js). covered: the topics we have questions for. Left out: all of them.
// tests: how often a point is asked in tests, { [topic id]: number }. Only for the order in recommend.
// shownBy: { [topic id]: harder points }. Mastering one of those is enough to take this one as known, though it is not on their road.
function indexMap({ topics, links }, covered = new Set(topics.map(t => t.id)), tests = {}, shownBy = {}) {
  const index = { topics, covered, tests, shownBy, byId: {}, before: {}, after: {}, chains: { before: {}, after: {} }, needed: {} }; // the last two fill up as they are asked for
  for (const t of topics) { index.byId[t.id] = t; index.before[t.id] = []; index.after[t.id] = []; }
  for (const l of links) { index.before[l.to].push(l); index.after[l.from].push(l); }
  return index;
}

const isMastered = (progress, id) => !!progress[id] && progress[id].stage >= MASTERED;
// The child map does not list topics that have no questions yet, or that wait for others. The parent map does.
const legendStates = (childView, names) => names.filter(s => !(childView && ['none', 'locked'].includes(s)));
const required = links => links.filter(l => l.strength === 'hard');
const recommended = links => links.filter(l => l.strength === 'soft');

// Every required topic before (or after) this one, near or far, as { id: steps away }.
function chain(index, id, side) {
  if (index.chains[side][id]) return index.chains[side][id];
  const steps = {}, other = side === 'before' ? 'from' : 'to';
  let edge = [id];
  for (let n = 1; edge.length; n++) {
    const found = edge.flatMap(i => required(index[side][i])).map(l => l[other]).filter(i => !(i in steps));
    edge = [...new Set(found)];
    for (const i of edge) steps[i] = n;
  }
  return index.chains[side][id] = steps;
}

// What has to be mastered first. A topic without questions cannot be checked, so we look past it to the ones before it.
const needs = (index, id) => index.needed[id] ??= [...new Set(required(index.before[id]).flatMap(l => index.covered.has(l.from) ? [l.from] : needs(index, l.from)))];

// "Probably known": no record of its own, but something later that needs it is mastered.
function assumed(index, progress) {
  const out = new Set();
  for (const id in progress) if (index.byId[id] && isMastered(progress, id)) for (const i in chain(index, id, 'before')) if (!progress[i]) out.add(i);
  for (const id in index.shownBy) if (index.shownBy[id].some(i => isMastered(progress, i))) for (const i of [id, ...Object.keys(chain(index, id, 'before'))]) if (!progress[i]) out.add(i);
  return out;
}

// Year 4 is a step up, so it asks more: everything needed first was really done here and right again some days later.
// "Probably known" is not enough, and neither is a guess (known from "where to start", or right only once, see core.js).
// Only points of Foundation and Year 1 may be "probably known": a strong child skips those, and would wait for ever.
const STEP_UP = 4;
const proven = r => !!r && r.stage >= MASTERED && !r.guess;

// Open: it has been started (once open, never closed), or everything it needs is mastered or probably known.
const isOpen = (index, progress, id, known = assumed(index, progress)) =>
  !!progress[id] || needs(index, id).every(i => index.byId[id].level === STEP_UP ? proven(progress[i]) || !progress[i] && index.byId[i].level < 2 && known.has(i) : isMastered(progress, i) || known.has(i));

// Helpful topics that are not mastered. Only a reminder, never in the way.
function reminders(index, progress, id) {
  const known = assumed(index, progress);
  return recommended(index.before[id]).map(l => l.from).filter(i => index.covered.has(i) && !isMastered(progress, i) && !known.has(i));
}

// The state of every topic: mastered, assumed, learning, next, locked, or none (we have no questions for it yet).
function states(index, progress) {
  const known = assumed(index, progress);
  return Object.fromEntries(index.topics.map(({ id }) => [id,
    isMastered(progress, id) ? 'mastered' : progress[id] ? 'learning' : known.has(id) ? 'assumed'
      : !index.covered.has(id) ? 'none' : isOpen(index, progress, id, known) ? 'next' : 'locked']));
}

const stepUp = (a, b) => (a.level === STEP_UP) - (b.level === STEP_UP); // Year 4 comes after what is still open below it
// A topic that one of a lower year waits for counts as that lower year, if that one has questions.
const yearFor = (index, id) => Math.min(...[id, ...Object.keys(chain(index, id, 'after')).filter(i => index.covered.has(i))].map(i => index.byId[i].level));
// Place value carries the sums, times tables and decimals after it, so its points of Year 2 and 3 with three or more behind them get 6 extra, and the easier ones that they need get 4.
function placeValue(index, id) {
  const inIt = i => index.byId[i].domain === 'Number Representation & Place Value', after = i => Object.keys(chain(index, i, 'after')), main = i => inIt(i) && [2, 3].includes(index.byId[i].level) && after(i).length >= 3;
  return main(id) ? 6 : inIt(id) && index.byId[id].level < 2 && after(id).some(i => index.covered.has(i) && main(i)) ? 4 : 0;
}
// All topics, the most useful first: how many later topics build on it, plus a tenth of how often tests ask it, plus 3 up to Year 2, plus the extra for place value. Year 4 comes last.
const useful = index => index.order ??= index.topics.map(({ id, level }) => ({ id, level, use: Object.keys(chain(index, id, 'after')).length + (index.tests[id] ?? 0) / 10 + (yearFor(index, id) <= 2 ? 3 : 0) + placeValue(index, id) }))
  .sort((a, b) => stepUp(a, b) || b.use - a.use || a.level - b.level || (a.id < b.id ? -1 : 1)).map(t => t.id);

// What to learn next, at most `max`, in the order above, both subjects if possible.
// `subject` keeps it to maths or English. Each comes with `because`, the required topics already known, and `leadsTo`, how many topics lie beyond it.
function recommend(index, progress, max = 3, subject = null) {
  const state = states(index, progress), order = useful(index);
  const list = index.topics.filter(t => state[t.id] === 'next' && (!subject || t.subject === subject)).map(t => ({
    id: t.id, subject: t.subject, level: t.level,
    because: needs(index, t.id),
    leadsTo: Object.keys(chain(index, t.id, 'after')).length,
  })).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  return bothSubjects(list, max);
}
function bothSubjects(list, max) {
  const firsts = list.filter((x, i) => list.findIndex(y => y.subject === x.subject) === i).slice(0, max);
  return [...firsts, ...list.filter(x => !firsts.includes(x)).slice(0, max - firsts.length)];
}

// The same topics for the grown-ups to read, on the parent page and on the map. The ones with the clearest reason come first:
// something before it is known, then the start of a road, then the ones where nothing before it has questions yet.
// `why` is the reason in Chinese, a list of words and topic ids: [{ text }, { id }, …].
function suggest(index, progress, max = 3, subject = null) {
  const known = assumed(index, progress);
  const list = recommend(index, progress, Infinity, subject).map(x => {
    const before = required(index.before[x.id]).map(l => l.from), near = [...new Set([...before, ...x.because])];
    const done = near.filter(i => isMastered(progress, i)), sure = near.filter(i => known.has(i));
    const names = ids => ids.slice(0, 2).flatMap((id, n) => n ? [{ text: ' 和 ' }, { id }] : [{ id }]).concat(ids.length > 2 ? { text: ` 等 ${ids.length} 个` } : []);
    if (done.length) return { ...x, order: 0, why: [{ text: '因为已经会了 ' }, ...names(done)] };
    if (sure.length) return { ...x, order: 0, why: [{ text: '因为 ' }, ...names(sure), { text: ' 应该会了' }] };
    if (!before.length) return { ...x, order: 1, why: [{ text: '这条路从这里开始' }] };
    return { ...x, order: 2, why: [{ text: '前面的 ' }, ...names(before), { text: '，网页还没有题，先直接试试看' }] };
  }).sort((a, b) => stepUp(a, b) || a.order - b.order);
  return bothSubjects(list, max).sort((a, b) => stepUp(a, b) || a.order - b.order);
}

if (typeof module !== 'undefined') module.exports = { MASTERED, STEP_UP, proven, indexMap, isMastered, legendStates, chain, useful, yearFor, needs, assumed, isOpen, reminders, states, recommend, bothSubjects, suggest };
