// The maths questions of one sitting, all together: no template comes twice, at least half of them ask the child to write a number,
// and now and then three of them are about one table or graph (maths-sets.js). startSession in core.js calls tidy() at the end.
// Only maths changes. What is due today stays: the same points, at the same level.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js'), MATHS_SETS: require('./maths-sets.js'), MATHS_STORIES: require('./maths-stories.js') });
const MATHS_SITTING = (() => {
  const KINDS = new Set(['made', 'think', 'challenge']), SAME = .75, SETS_SHARE = .5; // of the sittings may have three questions about one picture
  // Bare sums come in twos on purpose, so they are left out here
  const real = i => KINDS.has(i.kind) && !i.example, typed = q => !q.choices && !q.form && q.dial === undefined;

  // A choice between numbers that needs no choices: the same question, but the child writes the number. null when the choices are part of the question.
  const ASKS = /^(How many|What is \d|What number|What do you have) ?/, OPEN = /could|arrow points? to|does the arrow|never|NOT|all the counters/;
  function asNumber(q) {
    if (typed(q)) return q;
    if (q.kind === 'challenge' || !q.choices?.every(c => /^\d+$/.test(c.text ?? '')) || !ASKS.test(q.text.replace(/<[^>]*>/g, '').split(/(?<=[.?!]) /).at(-1)) || OPEN.test(q.text)) return null;
    const { choices, answer, ...rest } = q, traps = choices.filter((c, i) => c.why && i !== answer).map(c => [Number(c.text), c.why]);
    return { ...rest, unit: '', answer: Number(choices[answer].text), ...(traps.length && { traps }) };
  }

  // ---------- Templates ----------
  // The words of a question without names, numbers and signs. Two questions have the same template when most words are the same: only names, numbers or things differ.
  const words = q => q.text.replace(/<[^>]*>|\*/g, '').replace(new RegExp(`\\b(${MATHS_STORIES.PEOPLE.join('|')})\\b`, 'g'), 'N').toLowerCase().match(/[a-z]+|\?|[+−×÷]/g) ?? [];
  function sameTemplate(a, b) {
    const x = words(a), left = words(b), all = x.length + left.length;
    let same = 0;
    for (const w of x) { const i = left.indexOf(w); if (i >= 0) { same++; left.splice(i, 1); } }
    return 2 * same / all > SAME;
  }

  // ---------- The same point again within a week: in other words ----------
  // state.ways: { point: [{ date, text, check }] }, the templates of the last 7 days. Newer than the other records, so it may be missing
  const WEEK = 7, MOST = 6, template = q => words(q).join(' ').slice(0, 300), daysTo = (from, to) => (Date.parse(to) - Date.parse(from)) / 864e5;
  const lately = (state, id, today) => (state.ways?.[id] ?? []).filter(w => daysTo(w.date, today) < WEEK);
  function asked(state, { id, text, check }, today) { (state.ways ??= {})[id] = [...lately(state, id, today), { date: today, text: template({ text }), ...(check && { check }) }].slice(-MOST); }
  // Another child has an answer: is it right, or is it more or less? It works for every question with one number as its answer
  function checkIt(made, rng) {
    const q = made && asNumber(made), { int, oneOf } = PICTURES.TOOLS;
    if (!q || q.form || q.dial !== undefined || !Number.isInteger(q.answer) || !/\?$/.test(q.text)) return null;
    const { traps = [], unit, answer, explain, steps, ...rest } = q, side = int(rng, -1, 1), near = traps.map(t => t[0]).filter(n => Math.sign(n - answer) === side), off = answer < 20 ? int(rng, 1, 2) : oneOf(rng, [1, 2, 10]);
    const said = side ? near.length ? oneOf(rng, near) : answer + side * off : answer, name = oneOf(rng, MATHS_STORIES.PEOPLE.filter(n => !q.text.includes(n))), amount = n => unit === '$' ? `$${n}` : unit === 'c' ? `${n}c` : unit ? `${n} ${PICTURES.unitOf(unit, n)}` : `${n}`;
    if (said < 0) return null;
    const compare = `Work it out yourself first. Then compare your number with ${said}.`, texts = ['Yes, that is right.', 'No, the right answer is more.', 'No, the right answer is less.'], at = side === 0 ? 0 : side < 0 ? 1 : 2;
    return { ...rest, check: true, text: `${q.text} ${name} says ${amount(said)}. Is that right?`, choices: texts.map((text, i) => i === at ? { text } : { text, why: compare }), answer: at, explain,
      steps: [...steps, side ? `${name} says ${amount(said)}. The right answer is ${side < 0 ? 'more' : 'less'}: ${amount(answer)}.` : `${name} is right: it is ${amount(answer)}.`] };
  }
  // Points with only one way of asking at a level: here is another one. The question, its picture and its answers stay (the makers do not change: the monthly test needs the same papers)
  const REWORD = [
    [/^Every plate has the same number of (\w+)\. .*$/, 'Here are equal groups of $1. Pick the adding sum that matches the picture.'],
    [/^Look at the scale\. Which is (heavier|lighter), the (\w+) or the (\w+)\?$/, 'The $2 and the $3 are on a scale. Is one $1, or are they the same?'],
    [/^How much water is in the jug\?$/, 'Look at the top of the water. How many litres are there?'],
    [/^What number is missing\?$/, 'Look at the cards. Which number is missing?']]; // two points of the sums ask it in the very same words
  function reword(q) { const [from, to] = REWORD.find(([r]) => r.test(q?.text)) ?? []; return from ? { ...q, text: q.text.replace(from, to) } : null; }
  // The same point and level, asked in a way that did not come this week. When there is no other way at this level the question stays
  function otherWay(state, items, x, rng, today) {
    const old = lately(state, x.id, today), near = q => old.some(o => !o.check === !q.check && sameTemplate(o, q));
    if (!near(x) || x.set) return;
    const put = q => {
      const at = items.indexOf(x), before = items[at - 1];
      items[at] = { kind: 'made', id: x.id, ...(x.fill && { fill: true }), ...(x.confirm && { confirm: true }), ...q };
      // The example in front shows the new way too
      for (let i = 0; i < 40 && before?.example && !q.check && !sameTemplate(before, q); i++) { const e = makeQuestion(x.id, x.level, rng); if (e?.level === x.level && e.text !== q.text && sameTemplate(e, q)) { items[at - 1] = { ...e, kind: 'made', id: x.id, example: true, ok: true, given: e.answer }; return; } }
    };
    for (let i = 0; i < 40; i++) {
      const made = makeQuestion(x.id, x.level, rng), q = i < 20 ? made : i < 30 ? reword(made) : checkIt(made, rng);
      if (q?.level === x.level && !near(q) && !items.some(o => real(o) && o !== x && (q.check ? o.check : sameTemplate(o, q)))) return put(q);
    }
    // An extra one with no other way is about another point that was begun, not asked today and not in these words this week
    if (!x.fill || items[items.indexOf(x) - 1]?.example) return;
    const known = MADE.filter(id => state.topics[id]?.stage > 0 && !isHarder(id) && mathsLevel(state, id) && !items.some(o => o.id === id) && !rests(state, id)), from = Math.floor(rng() * known.length);
    for (const id of [...known.slice(from), ...known.slice(0, from)].slice(0, 5)) for (let i = 0; i < 10; i++) {
      const q = makeQuestion(id, mathsLevel(state, id), rng);
      if (q && ![...items.filter(o => real(o) && o !== x), ...lately(state, id, today)].some(o => sameTemplate(o, q))) { items[items.indexOf(x)] = { kind: 'made', id, fill: true, ...q }; return; }
    }
  }
  // From a backup: what is not right is left out
  const clean = raw => { const good = w => w && /^\d{4}-\d\d-\d\d$/.test(w.date) && !Number.isNaN(Date.parse(w.date)) && typeof w.text === 'string' && w.text.length <= 300 && /^[a-z?+−×÷ ]*$/.test(w.text);
    const kept = Object.entries(raw && typeof raw === 'object' ? raw : {}).filter(([id, l]) => MADE.includes(id) && Array.isArray(l)).map(([id, l]) => [id, l.filter(good).slice(-MOST).map(({ date, text, check }) => ({ date, text, ...(check === true && { check }) }))]).filter(([, l]) => l.length); return kept.length ? { ways: Object.fromEntries(kept) } : {}; };

  // Another question instead of x that fits the others: about the same point, or for an extra one about another point that was begun
  function instead(state, x, others, rng, number) {
    const fits = q => q && !others.some(o => sameTemplate(o, q));
    const find = (id, level) => { for (let i = 0; i < 15; i++) { const made = makeQuestion(id, level, rng), q = number && made ? asNumber(made) : made; level = made?.level ?? level; if (fits(q)) return { kind: 'made', id, ...(x.fill && { fill: true }), ...(x.confirm && { confirm: true }), ...q }; } };
    const own = find(x.id, x.level);
    if (own || !maySwap(state, x)) return own;
    const known = MADE.filter(id => id !== x.id && state.topics[id]?.stage > 0 && mathsLevel(state, id) && !others.some(o => o.id === id) && !rests(state, id)), from = Math.floor(rng() * known.length);
    for (const id of [...known.slice(from), ...known.slice(0, from)].slice(0, 5)) { const q = find(id, mathsLevel(state, id)); if (q) return { ...q, fill: true }; }
  }

  // An extra one that fills the time is never about a point that rests (core.js: pausedOrStuckWeek)
  const rests = (state, id) => pausedOrStuckWeek(state, id, state.session.date);
  // Behind the door Picture maths a question that is due may wait for another day: Today brings it. In Today it stays.
  const maySwap = (state, x) => x.fill || state.session.door !== 'today' && canWait(state, x);
  // Was right the last time, so it can come tomorrow. Not what is new, was wrong, has an example in front, or is needed for a harder point that waits for it
  let needed = new Set();
  const canWait = (state, x) => x.kind === 'made' && !x.example && !x.confirm && !x.set && !needed.has(x.id) && state.topics[x.id]?.stage > 0 && !state.session.items[state.session.items.indexOf(x) - 1]?.example;
  const room = (state, items, more) => estimate([...items.filter(i => !i.calm), ...more]) <= (state.session.space ?? state.session.room ?? LIMIT_SECONDS); // the quiet part at the end of Today has its own time

  // ---------- One picture, three questions ----------
  // About a point that was begun (the lead), at its level. A point that is due and is in the set is asked by the set, so it counts as always.
  // The other questions of the set are extra ones. When their own point is not begun yet, they count as questions about the lead: a set begins nothing new.
  function addSet(state, items, rng) {
    const door = state.session.door !== 'today', made = items.filter(i => i.kind === 'made' && i.fill && state.topics[i.id] || canWait(state, i)), order = MATHS_SETS.SETS.map(s => [rng(), s]).sort((a, b) => a[0] - b[0]);
    for (const [, { make }] of order) {
      const about = level => { const { then, topic } = make(repeatable(1), level); return [topic, ...then.map(q => q.topic)]; };
      let lead = made.find(i => about(i.level).includes(i.id));
      if (!lead && door) { const id = about(1).find(id => state.topics[id]?.stage > 0), level = id && (mathsLevel(state, id) ?? 1); if (id && about(level).includes(id)) lead = { id, level }; }
      if (!lead) continue;
      const { then, ...first } = make(rng, lead.level), set = [first, ...then], out = [];
      if (set.some((q, n) => set.slice(0, n).some(o => sameTemplate(q, o)))) continue; // two plants of the same diagram
      const own = set.map(q => { const i = made.find(i => i.id === q.topic && i.level === lead.level && !out.includes(i)); if (i) out.push(i); return i; });
      const extra = made.filter(i => !out.includes(i) && maySwap(state, i)).sort((a, b) => !a.fill - !b.fill).slice(0, 3 - out.length), asked = set.map((q, n) => ({ kind: 'made', id: state.topics[q.topic] ? q.topic : lead.id, ...((!own[n] || own[n].fill) && { fill: true }), ...q }));
      const rest = items.filter(i => !out.includes(i) && !extra.includes(i));
      if (out.length + extra.length < 3 && (!door || rest.filter(i => !i.example).length > 3)) continue;
      const at = items.slice(0, items.indexOf(out[0] ?? extra[0])).filter(i => rest.includes(i)).length;
      items.splice(0, items.length, ...rest.slice(0, at), ...asked, ...rest.slice(at));
      return;
    }
  }

  // The same place in the same set, with new numbers
  function another({ set, level }, rng) {
    const [, id, n] = set.match(/^(\w+) (\d)/), { then, ...first } = MATHS_SETS.SETS.find(s => s.id === id).make(rng, level);
    return [first, ...then][n - 1];
  }

  // Sums that the child can do, one by one, until half of the maths is typed, at most four in Today. They are practice only and change no record (extra, see record in core.js).
  // Behind the door Picture maths they also stand in when there is not enough to ask yet: it always has five or six questions.
  const canDo = (state, items) => [...(pastEasy(state) ? ['add20', 'sub20', 'add20', 'sub20', 'add20'] : Array(5).fill('within10')), ...SKILL_IDS.filter(id => id !== 'within10' && state.math[id]?.stage > 0 && !items.some(i => i.kind === 'math' && i.id === id)).slice(-4)]; // the first sums: anyone can do them. Not 10 − 3 for a child who is past that
  const extraSum = (id, rng) => ({ kind: 'math', id, extra: true, ...SKILLS.find(s => s.id === id).make(rng) });
  function addSums(state, items, rng) {
    const door = state.session.door === 'maths', maths = () => items.filter(i => real(i) || i.kind === 'math' && !i.example), made = () => items.filter(i => i.kind === 'made' && !i.example);
    const known = canDo(state, items), quick = !door && items.some(i => i.kind === 'quick') ? 4 : 0; // the ten quick sums are typed too: they stand for the four that Today would add
    // No room for one more: an extra choice goes, or behind the door one that can wait or is new, then any other (Today asks it), or a word on a reading day
    const give = () => {
      const out = i => !typed(i) && i.kind === 'made' && !i.example && !i.set, spare = door || made().length > 2;
      const x = spare && (items.findLast(i => out(i) && i.fill) ?? (door && (items.findLast(i => out(i) && (canWait(state, i) || !state.topics[i.id])) ?? items.findLast(i => out(i) && !needed.has(i.id))))) || !door && entryOf(state).day === 'reading' && items.findLast(i => i.kind === 'word');
      const at = items.indexOf(x), n = Number(!!items[at - 1]?.example);
      if (x) items.splice(at - n, 1 + n);
      return x;
    };
    while (known.length && (door || items.filter(i => i.extra).length < 4) && ((maths().filter(typed).length + quick) * 2 < maths().length + quick || door && maths().length < 5)) {
      const sum = extraSum(known.pop(), rng);
      if (items.some(i => i.text === sum.text)) continue;
      while (!room(state, items, [sum]) || door && maths().length > 5) if (!give()) return;
      items.splice(items.findLastIndex(i => real(i) || i.kind === 'math') + 1, 0, sum);
    }
    // A struggling child: so much rests that the day came out short of its room. Easy sums fill it to eleven minutes at least (the clock has room for them)
    if (!door && struggles(state) && state.session.space !== undefined && state.session.room !== undefined) for (const spare = canDo(state, items); spare.length && items.filter(i => i.extra).length < 5 && estimate(items.filter(i => !i.calm)) < 660;) {
      const sum = extraSum(spare.pop(), rng), roomLeft = () => estimate([...items.filter(i => !i.calm), sum]) <= Math.min(state.session.space, state.session.room);
      if (items.some(i => i.text === sum.text)) continue;
      if (!room(state, items, [sum]) || !roomLeft()) break;
      items.splice(items.findLastIndex(i => real(i) || i.kind === 'math') + 1, 0, sum);
    }
  }

  function tidy(state, items) {
    // Its own draw, so the questions of the other days stay as they are
    let seed = items.length;
    for (const c of items.map(i => i.text ?? i.id).join() + state.session.date) seed = Math.imul(seed ^ c.charCodeAt(0), 0x5bd1e995);
    const rng = repeatable(seed);
    needed = new Set(MADE.filter(isHarder).flatMap(id => backTo(state, id, state.topics[id], state.session.date)));
    if (items.some(i => i.kind === 'made' && !i.example) && rng() < SETS_SHARE) addSet(state, items, rng);
    for (const x of items.filter(i => i.kind === 'made' && !i.example)) otherWay(state, items, x, rng, state.session.date);
    // The extra ones give way first
    const change = (x, number) => {
      const q = instead(state, x, items.filter(i => real(i) && i !== x), rng, number);
      if (q) { items[items.indexOf(x)] = q; return q; }
      // The same point, in other words: when its maker has only the one wording at this level
      const r = reword(x);
      if (r && !items.some(o => real(o) && o !== x && sameTemplate(o, r))) { items[items.indexOf(x)] = r; return r; }
    };
    const twice = x => items.some(i => real(i) && i !== x && sameTemplate(i, x)), free = () => items.filter(i => i.kind === 'made' && !i.example && !i.set).sort((a, b) => !a.fill - !b.fill);
    for (const x of free()) {
      if (!twice(x) || change(x, false)) continue;
      if (maySwap(state, x) || state.session.door === 'today' && canWait(state, x)) {
        const few = free().length <= 2, can = canDo(state, items);
        items.splice(items.indexOf(x), 1);
        // A filler that goes leaves its time: an easy sum takes its place, while there is room (mostly wrong: a day is never short)
        const sum = can.length && extraSum(can.at(-1), rng);
        if (sum && (few || room(state, items, [sum]))) items.splice(items.findLastIndex(i => real(i) || i.kind === 'math') + 1, 0, sum); // in the first days there may be no other point: then a sum
      }
      else if (state.session.door !== 'today' && !needed.has(x.id)) { const at = items.indexOf(x), n = Number(!!items[at - 1]?.example), more = !state.topics[x.id] && items.find(i => i !== x && i.kind === 'made' && i.id === x.id && !i.example); items.splice(at - n, 1 + n); if (more) items.splice(items.indexOf(more), 1); } // Today brings it. Something new goes with its second question: that one has no example of its own
    }
    for (const x of free()) {
      const maths = items.filter(i => real(i) || i.kind === 'math' && !i.example);
      if (maths.filter(typed).length * 2 >= maths.length) break;
      if (typed(x)) continue;
      const q = asNumber(x);
      if (q) items[items.indexOf(x)] = q; else change(x, true);
    }
    if (['today', 'maths'].includes(state.session.door)) addSums(state, items, rng);
  }
  return { tidy, canWait, asked, clean, checkIt, reword, another, typed, asNumber, sameTemplate, real };
})();

if (typeof module !== 'undefined') module.exports = MATHS_SITTING;
