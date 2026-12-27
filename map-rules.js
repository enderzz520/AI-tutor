// Rules of the knowledge map. No DOM here, so Node can test it. See docs/plan.md.
// Progress is kept apart from the map: { [topic id]: { stage, due } }, the same shape core.js uses.
// stage 0: not right yet. 1: right once. 2: right again in the check after 3 days. 3: right again after 7 more.
const MASTERED = 2; // right when learnt, and still right in a check some days later

// Lookups for a map ({ topics, links } from data/map.json).
function indexMap({ topics, links }) {
  const index = { topics, byId: {}, before: {}, after: {} };
  for (const t of topics) { index.byId[t.id] = t; index.before[t.id] = []; index.after[t.id] = []; }
  for (const l of links) { index.before[l.to].push(l); index.after[l.from].push(l); }
  return index;
}

const isMastered = (progress, id) => !!progress[id] && progress[id].stage >= MASTERED;
const required = links => links.filter(l => l.strength === 'hard');
const recommended = links => links.filter(l => l.strength === 'soft');

// Every required topic before (or after) this one, near or far, as { id: steps away }.
function chain(index, id, side) {
  const steps = {}, other = side === 'before' ? 'from' : 'to';
  let edge = [id];
  for (let n = 1; edge.length; n++) {
    const found = edge.flatMap(i => required(index[side][i])).map(l => l[other]).filter(i => !(i in steps));
    edge = [...new Set(found)];
    for (const i of edge) steps[i] = n;
  }
  return steps;
}

// Can be learnt: everything required is mastered, and it is not mastered yet.
const canLearn = (index, progress, id) =>
  !isMastered(progress, id) && required(index.before[id]).every(l => isMastered(progress, l.from));

// Helpful topics that are not mastered. Only a reminder, never in the way.
const reminders = (index, progress, id) => recommended(index.before[id]).map(l => l.from).filter(i => !isMastered(progress, i));

// The state of every topic: mastered, learning, next, locked or untested.
// Untested means nobody knows yet. It counts neither as known nor as not known:
//   nothing before it can tell us either, or the child already works on something that needs it.
function states(index, progress) {
  const out = {};
  const visit = id => {
    if (out[id]) return out[id];
    const needs = required(index.before[id]).map(l => l.from);
    needs.forEach(visit);
    if (progress[id]) return out[id] = isMastered(progress, id) ? 'mastered' : 'learning';
    if (Object.keys(chain(index, id, 'after')).some(i => progress[i])) return out[id] = 'untested';
    if (needs.length && needs.every(i => out[i] === 'mastered')) return out[id] = 'next';
    return out[id] = needs.some(i => ['learning', 'next', 'locked'].includes(out[i])) ? 'locked' : 'untested';
  };
  index.topics.forEach(t => visit(t.id));
  return out;
}

// What to learn next, at most `max`: the ones that lead to the most later topics, both subjects if possible.
// `subject` keeps it to maths or English. Each comes with `because`, the required topics already mastered, and `leadsTo`, how many topics lie beyond it.
function recommend(index, progress, max = 3, subject = null) {
  const state = states(index, progress);
  const list = index.topics.filter(t => state[t.id] === 'next' && (!subject || t.subject === subject)).map(t => ({
    id: t.id, subject: t.subject, level: t.level,
    because: required(index.before[t.id]).map(l => l.from),
    leadsTo: Object.keys(chain(index, t.id, 'after')).length,
  })).sort((a, b) => b.leadsTo - a.leadsTo || a.level - b.level || (a.id < b.id ? -1 : 1));
  const firsts = list.filter((x, i) => list.findIndex(y => y.subject === x.subject) === i).slice(0, max);
  return [...firsts, ...list.filter(x => !firsts.includes(x)).slice(0, max - firsts.length)];
}

if (typeof module !== 'undefined') module.exports = { MASTERED, indexMap, isMastered, chain, canLearn, reminders, states, recommend };
