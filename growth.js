// What grew today: two or three pieces of good news after Today is done, and the next star for the child's own map.
// Everything is read from the records and from the questions of today.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./core.js'), require('./map-rules.js'), require('./topics.js'), require('./use.js'));

const GROWTH = (() => {
  const lit = (progress, id) => !!progress[id] && progress[id].stage >= MASTERED;
  // The records as they were before today: a right answer moved a record one stage up and set its next day, so today's ones go one stage back.
  function before(state, today) {
    const back = records => Object.fromEntries(Object.entries(records).map(([id, r]) => [id, r.stage && r.due === after({ stage: r.stage - 1 }, today).due ? { ...r, stage: r.stage - 1 } : r]));
    return progressOf({ ...state, math: back(state.math), words: back(state.words), topics: back(state.topics), log: state.log.filter(e => e.date < today) });
  }
  // One more right answer on another day lights this star. Not so when it still needs several words or sums.
  function almost(state, progress, id) {
    if (progress[id]?.stage !== 1) return false;
    const up = (records, key) => ({ ...records, [key]: { ...records[key], stage: MASTERED } });
    const tries = [state.topics[id]?.stage === 1 && { ...state, topics: up(state.topics, id) }];
    for (const [part, table] of [['math', SKILL_TOPIC], ['words', WORD_TOPIC]]) {
      const key = Object.keys(state[part]).find(k => table[k] === id && state[part][k].stage === 1);
      tries.push(key && { ...state, [part]: up(state[part], key) });
    }
    return tries.some(s => s && lit(progressOf(s), id));
  }
  const MISSING = 'Get it right once more on another day. Then it lights up.';
  const hadHelp = (state, today, id) => state.log.some(e => e.date < today && (e.wrong?.includes(id) || e.think && !e.think.ok && THINK_TOPIC[e.think.id] === id));
  // What was done today, in one sentence: the sum, the word or the question itself, else how many
  function didToday(own) {
    const q = own.at(-1), said = q.kind === 'math' ? `Today you worked out ${sumShown(q.text)}.` : q.kind === 'word' ? `Today you spelled ${q.id}.` : ['think', 'made'].includes(q.kind) ? gotRight(q) : '';
    return said || (own.length > 1 ? `Today you got ${own.length} of these right.` : 'Today you got one of these right.');
  }
  const KNOWN = new Set(['math', 'think', 'word', 'dict', 'made', 'language', 'read']); // the small spelling steps have no star of their own (topics.js)
  // At most two: { id, lit, how }. The new stars first, then the ones that needed help before.
  function today(state, items, day) {
    const then = before(state, day), now = progressOf(state), own = {}, wrong = new Set();
    for (const q of items ?? []) if (q && !q.example && KNOWN.has(q.kind) && topicOf(q)) { if (q.ok) (own[topicOf(q)] ??= []).push(q); else wrong.add(topicOf(q)); }
    return Object.keys(own).filter(id => ON_MAP.has(id) && !wrong.has(id) && now[id] && (lit(now, id) ? !lit(then, id) : now[id].stage > (then[id]?.stage ?? 0))).map(id => {
      const helped = hadHelp(state, day, id), said = didToday(own[id]);
      return { id, lit: lit(now, id), helped, how: helped ? `You needed help before. ${said.replace('Today you', 'Today, on your own, you')}` : said, more: !lit(now, id) && almost(state, now, id) ? MISSING : '' };
    }).sort((a, b) => b.lit - a.lit || b.helped - a.helped || !!b.more - !!a.more).slice(0, 2);
  }
  // The star that is nearest: one right answer away, the longest waiting first. Else one that can start. null: nothing to say
  function next(state) {
    const progress = progressOf(state), id = Object.keys(progress).filter(id => progress[id].stage === 1).sort((a, b) => progress[a].due < progress[b].due ? -1 : 1).find(id => almost(state, progress, id));
    if (id) return { id, almost: true, how: MISSING };
    const [open] = suggest(INDEX, progress, 1);
    return open ? { id: open.id, almost: false, how: 'You can start this one now.' } : null;
  }
  // "Where to start" says nothing about right or wrong while it goes on. In a rest and at the end it tells what was right, by line (start.js). The hardest ones first, the warm-up sums last
  const LINE = { place: 'You got a question about tens and ones right.', ends: 'You got a question about sentences right.', find: 'You found an answer in the story.', choose: 'You picked the right sum.', verb: 'You found the right word for a sentence.',
    graph: 'You got a question about a graph right.', spell: 'You found a word with a spelling mistake.', infer: 'You worked out something the story does not say.', steps: 'You worked out a number story.' };
  const hard = q => q.easy ? 0 : q.level ?? 1;
  const lineSays = q => q.kind === 'math' ? `You worked out ${sumShown(q.text)}.` : q.kind === 'word' ? `You spelled ${q.id}.` : LINE[q.line];
  const did = items => [...new Set(items.filter(q => q.ok && !q.example && !q.teach).sort((a, b) => hard(b) - hard(a)).map(lineSays).filter(Boolean))];
  // Its good news: a star that is on the map from today, and that the child got right today. Then what was right
  function started(state, items, day) {
    const now = progressOf(state), wrong = new Set(items.filter(q => q.ok === false).map(topicOf)), own = items.find(q => q.line && q.ok && !q.example && !wrong.has(topicOf(q)) && ON_MAP.has(topicOf(q)) && lit(now, topicOf(q)));
    return [...(own ? [`<b>${NAME(topicOf(own))}.</b> This star is on your map!`] : []), ...did(items.filter(q => !own || q.line !== own.line))].slice(0, 2);
  }
  const NAME = id => childName(INDEX.byId[id]);
  const STAR = (full, cls = '') => `<svg class="star ${full ? 'lit' : ''} ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 7Q54 8 62 35Q65 37 92 38Q95 42 72 59Q71 63 80 89Q78 93 52 76Q48 76 23 92Q19 90 29 61Q28 57 6 41Q7 37 36 36Q39 34 47 8Z"/></svg>`;
  // Two or three true things from this Today, the newest star first, and how much was done. Never how many were wrong
  function news(state, items, day) {
    const all = (items ?? []).filter(q => q && !q.example && typeof q.ok === 'boolean'), right = all.filter(q => q.ok).length, own = today(state, items, day), first = wonLine(items);
    const says = own.map(s => `<b>${NAME(s.id)}.</b> ${s.lit ? 'You lit this star!' : s.helped ? 'It was hard before!' : 'This star grew.'}`);
    if (items?.some(q => q.line)) { const good = started(state, items, day); return { lit: false, star: good[0]?.startsWith('<b>'), says: [...good, ...(all.length > 1 ? [`${all.length} questions done.`] : [])] }; }
    const count = all.length > 1 ? `${all.length} questions done.${right === all.length ? ' All of them right!' : ''}` : '';
    return { lit: own[0]?.lit, star: !!own.length, says: [...says, ...(own.length < 2 && first ? [first] : []), ...(count ? [count] : [])] };
  }
  function html(state, items, day) {
    const { lit, star, says } = news(state, items, day);
    return says.length ? `<section class="grown" aria-label="Good news from today">${star ? STAR(lit || items.some(q => q.line)) : art('buddy-pebble', 'class="pal"')}<div><h2>${lit ? 'A new star!' : 'Good news from today'}</h2><ul>${says.map(s => `<li>${s.replace(/ (?=[+−×÷=] )|(?<=[+−×÷=]) /g, '\u00a0')}</li>`).join('')}</ul></div></section>` : '';
  }
  return { today, next, almost, did, news, html, NAME, STAR };
})();

// On the home page, right after Today: beside the Today button, which then needs less room. True when there was something to show
function showGrowth() {
  const button = app.querySelector('.home .today'), card = ['today', 'check'].includes(cheer) && button ? GROWTH.html(state, wonFrom, today()) : '';
  if (!card) return false;
  const row = Object.assign(document.createElement('div'), { className: 'after-today', innerHTML: card });
  button.replaceWith(row);
  row.append(button);
  // Too full: the line in the middle goes
  const text = row.querySelector('.grown > div'), lines = [...text.querySelectorAll('li')];
  if (lines.length > 2 && text.offsetHeight > row.offsetHeight - 14) lines[1].remove();
  return true;
}

if (typeof module !== 'undefined') module.exports = { GROWTH };
