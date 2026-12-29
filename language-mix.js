// Which points of English a practice asks about, after core.js has chosen by what is due: every visit to the Language door has something about spelling,
// about grammar or marks, and about words, and a text with mistakes comes every week, in the door or in Today.
const LANGUAGE_MIX = (() => {
  const SPELLING = new Set(['mt_p_jxNLdus4', 'mt_FYK8m6eHQm', 'mt_Jq0MjURrRC', 'mt_37QCuGOxFe']);
  const groupOf = topic => SPELLING.has(topic) ? 'spelling' : ABOUT_WORDS.includes(topic) ? 'words' : 'grammar';
  // Where a group begins when nothing of it was asked yet: the points that need nothing else first
  const FIRST = { spelling: 'mt_p_jxNLdus4', grammar: 'mt_QEr24lqzvH', words: 'mt_oL9s_bufDp' };
  const FIXING = 'mt_own_fixing', GAPS = [0, 3, 7, 14], FAR = [14, 30, 60, 90]; // days until a point is due, by stage, and by far once it is known, as in core.js
  const FIX_EVERY = 5; // days between two texts with mistakes, so that a day without room for one still makes it one a week

  // chosen: what plan() in core.js gives. Its list is [{ id, fill }] in order. Gives the same list with one of each group in it (only the door), and with a text when its week is over
  function mix(state, chosen, size, today, door, addDays, every = FIX_EVERY) {
    const list = [...chosen.language], { topics } = state, groups = door === 'language' ? Object.keys(FIRST) : [], isNew = x => !topics[x.id], isWrong = x => topics[x.id]?.stage === 0;
    // What makes room: the last extra one, or else the last one that was right. Never one that was wrong or is new, and not the last one of its group
    const spare = () => { const may = list.filter(x => x.id !== FIXING && topics[x.id]?.stage && (!groups.length || list.filter(y => groupOf(y.id) === groupOf(x.id)).length > 1)); return may.findLast(x => x.fill) ?? may.findLast(x => topics[x.id].stage > 1) ?? may.at(-1); };
    const add = x => { const out = list.length < size ? null : spare(); if (out) list.splice(list.indexOf(out), 1); list.push(x); }; // nothing to spare: one more
    for (const group of groups) if (!list.some(x => groupOf(x.id) === group)) {
      const begun = Object.keys(topics).filter(id => LANGUAGE_TOPICS.includes(id) && id !== FIXING && groupOf(id) === group).sort((a, b) => topics[a].due < topics[b].due ? -1 : 1), id = begun[0] ?? FIRST[group];
      add({ id, fill: Boolean(topics[id]) && topics[id].due > today });
    }
    const last = topics[FIXING] && addDays(topics[FIXING].due, -(topics[FIXING].far ? FAR[topics[FIXING].far] : GAPS[topics[FIXING].stage])), ready = () => OFF_MAP[FIXING].every(id => chosen.sure(id) || topics[id]?.stage > 1);
    // The first one: never before what it needs, and never one more new point on a day: it comes on a day without any. After three weeks it does not wait for such a day: it takes the place of another new one in English
    const other = list.findIndex(isNew), calm = other < 0 && !chosen.made.some(isNew) && chosen.math.every(x => state.math[x.id]);
    if (list.some(x => x.id === FIXING)) ; // it is due by itself
    else if (!last) { if (ready() && other >= 0 && chosen.isNew(list[other].id) && !groups.length && state.log.length > 21) list[other] = { id: FIXING }; else if (ready() && calm) list.push({ id: FIXING }); }
    else if (!chosen.stuck?.has(FIXING) && last <= addDays(today, -every) && list.filter(isWrong).length < 2) list.push({ id: FIXING }); // two or more that were wrong come back first. What is stuck rests, see core.js
    const at = list.findIndex(x => x.id === FIXING);
    if (at < 0) return list;
    // A text takes long, and core.js lets the ones behind the first go when there is no time: so what was wrong stands first, then what is new, then what was right only once
    const turn = x => x.fill ? 4 : topics[x.id]?.stage ?? .5, rest = list.filter((x, i) => i !== at).sort((a, b) => turn(a) - turn(b));
    return [...rest.slice(0, 1), { ...list[at], weekly: true }, ...rest.slice(1)]; // weekly: it stays
  }
  return { groupOf, mix };
})();

if (typeof module !== 'undefined') module.exports = LANGUAGE_MIX; // ABOUT_WORDS, LANGUAGE_TOPICS and OFF_MAP come from topics.js
