// Short texts with questions. The texts and answers are in reading-data.js and -2 to -7, the drawings in reading-art.js and reading-art-2.js.
// reading-more.js has questions that came later. They stand after the old ones, so the number of an old question never changes. A text can have more questions than one sitting has room for: sitting() picks.
// The drawings for reading-data-3.js to -7.js and reading-data-exam.js are files, art/read-<id>.svg, and a page gets one only when it shows it.
// EXAM has the texts for the monthly check. make() and TEXTS leave them out; ask() and one() know them.
// The daily practice uses one(), reading.html uses ask().
// SHORT has the short reads of reading-short.js. They have no drawing. make() and TEXTS leave them out, too.
//
// FOR THE PAGE THAT PLANS THE DAY (Today), on a day without a long text:
//   const item = READING.shortItem(state, rng);
//   → null: every short read up to the child's level is read. Otherwise a whole question for session.items.push(item), kind 'short'.
//   It has 2 questions inside. next() in core.js goes from the first to the second, so it is one item and one place on the road. estimate() counts 2 minutes for it.
//   The first tries go to the same reading points as those of a long text. Which ones are read is in state.reading.short. The reading level does not change by them.
//
// READING.make(rng, level) picks a text and gives its first question. level: 1 = 60 to 100 words, 2 = 100 to 180, 3 = 180 to 280, 4 = 280 to 380.
// READING.ask(passage, rng) does the same for one text.
//   text      what the child reads in the question
//   passage   { id, level, type, title, body }, the same for every question about it
//   picture   the drawing that goes with the text
//   choices   [{ text, why, after }], and answer is the place of the right one. why says what is wrong with a wrong one
//   tap       true when the child taps a sentence; answer is its number
//   order     sentences in a mixed order; answer lists their places, first thing first
//   evidence  the numbers of the sentences that prove the answer
//   steps     what to say after the answer
//   then      the other questions about the same text, to be asked one after the other
//   word      in the data only: the word that a question asks about. Its meaning can be tapped after the question is answered
//   topic     the knowledge point (mt_…) in github.com/withmarbleapp/os-taxonomy, commit d0e6832, data/topics.json
const READING = (() => {
  const MORE = typeof module !== 'undefined' ? require('./reading-more.js') : typeof READING_MORE === 'undefined' ? {} : READING_MORE;
  const data = (typeof module !== 'undefined' ? [...require('./reading-data.js'), ...require('./reading-data-2.js'), ...require('./reading-data-3.js'), ...require('./reading-data-4.js'), ...require('./reading-data-5.js'), ...require('./reading-data-6.js'), ...require('./reading-data-7.js'), ...require('./reading-data-8.js'), ...require('./reading-data-9.js'), ...require('./reading-data-10.js')] : [...READING_TEXTS, ...(typeof READING_TEXTS_2 === 'undefined' ? [] : READING_TEXTS_2), ...(typeof READING_TEXTS_3 === 'undefined' ? [] : READING_TEXTS_3), ...(typeof READING_TEXTS_4 === 'undefined' ? [] : READING_TEXTS_4), ...(typeof READING_TEXTS_5 === 'undefined' ? [] : READING_TEXTS_5), ...(typeof READING_TEXTS_6 === 'undefined' ? [] : READING_TEXTS_6), ...(typeof READING_TEXTS_7 === 'undefined' ? [] : READING_TEXTS_7), ...(typeof READING_TEXTS_8 === 'undefined' ? [] : READING_TEXTS_8), ...(typeof READING_TEXTS_9 === 'undefined' ? [] : READING_TEXTS_9), ...(typeof READING_TEXTS_10 === 'undefined' ? [] : READING_TEXTS_10)]).map(t => MORE[t.id] ? { ...t, ask: [...t.ask, ...MORE[t.id]] } : t);
  const WORDS = typeof module !== 'undefined' ? require('./reading-words.js') : typeof READING_WORDS === 'undefined' ? {} : READING_WORDS;
  const LINES = typeof module !== 'undefined' ? require('./reading-lines.js') : typeof READING_LINES === 'undefined' ? {} : READING_LINES;
  // The sentence that proves the answer to one question, and what it says in Chinese, for the parent page. ask: the question without its title.
  const lineOf = (id, ask) => { const n = source(id).ask.findIndex(q => q.ask === ask); return n < 0 ? null : LINES[id]?.[n] ?? null; };
  const METHODS = typeof module !== 'undefined' ? require('./reading-methods.js') : typeof READING_METHODS === 'undefined' ? {} : READING_METHODS;
  const { READING_NUDGES: NUDGES, READING_NUDGES_ANY: ANY, READING_LOOK: LOOK } = typeof module !== 'undefined' ? require('./reading-nudges.js') : typeof READING_NUDGES === 'undefined' ? { READING_NUDGES: {}, READING_NUDGES_ANY: { tap: {} }, READING_LOOK: {} } : { READING_NUDGES, READING_NUDGES_ANY, READING_LOOK };
  const exam = typeof module !== 'undefined' ? require('./reading-data-exam.js') : typeof READING_TEXTS_EXAM === 'undefined' ? [] : READING_TEXTS_EXAM;
  const AGAIN = typeof module !== 'undefined' ? require('./reading-again.js') : typeof READING_AGAIN === 'undefined' ? {} : READING_AGAIN;
  const short = (typeof module !== 'undefined' ? require('./reading-short.js') : typeof READING_SHORT === 'undefined' ? [] : READING_SHORT).map(t => ({ ...t, ask: [...t.ask, ...(AGAIN[t.id] ?? [])] })), SHORT_ASKS = 2; // the others are only for like()
  const art = typeof module !== 'undefined' ? { ...require('./reading-art.js'), ...require('./reading-art-2.js') } : { ...READING_ART, ...(typeof READING_ART_2 === 'undefined' ? {} : READING_ART_2) };
  const range = n => Array.from({ length: n }, (_, i) => i);
  function shuffle(rng, list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  const TOPICS = { find: 'mt_E5KC4AnRLW', infer: 'mt_E5KC4AnRLW', feel: 'mt_ukLvUD8DFA', word: 'mt_WZnwITSWr8', order: 'mt_zlSoIKPyId', orderFacts: 'mt_w4wKFP3jud', struct: 'mt_ZhUuT__i2H', craft: 'mt_QB4qIGJIIj', compare: 'mt_JcLwbDGGvJ' };
  const passages = list => list.map(({ ask, ...t }) => ({ ...t, title: t.body.find(([as]) => as === 'title')[1], picture: t.short ? '' : art[t.id] ?? `<img src="art/read-${t.id}.svg" alt="${t.alt}" width="600" height="300" loading="lazy" draggable="false">` }));
  const TEXTS = passages(data), EXAM = passages(exam), SHORT = passages(short), source = id => [...data, ...exam, ...short].find(t => t.id === id);
  const sentences = passage => passage.body.flatMap(([, ...s]) => s);

  function question(passage, q, rng) {
    const all = sentences(passage), place = words => all.findIndex(s => s.includes(words));
    const base = { kind: q.kind, topic: q.topic ?? TOPICS[q.kind === 'order' && !['story', 'postcard', 'news', 'tale', 'diary'].includes(passage.type) ? 'orderFacts' : q.kind], text: q.ask, passage, picture: passage.picture, evidence: (q.proof ?? [q.tap]).map(place), steps: [q.why], ...(q.word && { word: q.word }) };
    if (q.tap) return { ...base, tap: true, answer: place(q.tap) };
    if (q.order) {
      let mixed;
      do mixed = shuffle(rng, q.order); while (mixed.every((s, i) => s === q.order[i]));
      return { ...base, order: mixed, answer: q.order.map(s => mixed.indexOf(s)) };
    }
    const choices = shuffle(rng, [{ text: q.right }, ...q.wrong.map(([text, why, after]) => ({ text, why, ...(after && { after }) }))]);
    return { ...base, choices, answer: choices.findIndex(c => c.text === q.right) };
  }
  // late: false leaves out the questions that came to the texts of the monthly check later. The papers from before are made without them.
  function ask(passage, rng, late = true) {
    const [first, ...then] = source(passage.id).ask.filter(q => late || !q.late).map(q => question(passage, q, rng));
    return { ...first, then };
  }
  // One question about one text, for the daily practice. n: which one.
  function one(id, n, rng) {
    const { ask, ...passage } = id === 'start' ? { ...START_TEXT, title: START_TEXT.body[0][1], picture: START_ART } : source(id);
    return question(id === 'start' ? passage : [...TEXTS, ...EXAM, ...SHORT].find(t => t.id === id), ask[n], rng);
  }
  // The next short read: one of the child's level that is not read yet, then one that is easier. Never a harder one. How to use it: at the top.
  function shortItem({ reading: { level, short: read = {} } }, rng = Math.random) {
    const left = SHORT.filter(t => t.level <= level && !read[t.id]), top = Math.max(...left.map(t => t.level)), some = left.filter(t => t.level === top);
    if (!some.length) return null;
    const { id } = some[Math.floor(rng() * some.length)], seed = Math.floor(rng() * 1e9), { topic, kind } = one(id, 0, rng);
    return { kind: 'short', id, n: 0, at: 0, of: SHORT_ASKS, seed, topic, about: kind, got: [] };
  }
  // After two wrong answers: one question of the same kind about a short read, as near to the level of the text as there is. Not about a text of this sitting (items). It says what an item of kind 'short' says, with one question.
  function like({ id, n }, items, rng = Math.random) {
    const { level, ask } = source(id), kind = ask[n].kind, some = short.flatMap(t => t.level > level || items.some(i => i.id === t.id) ? [] : t.ask.flatMap((q, n) => q.kind === kind ? [{ id: t.id, n, level: t.level }] : []));
    if (!some.length) return null;
    const near = shuffle(rng, some).sort((a, b) => b.level - a.level).slice(0, 6), one = near[Math.floor(rng() * near.length)], seed = Math.floor(rng() * 1e9);
    return { kind: 'short', id: one.id, n: one.n, at: 0, of: 1, seed, topic: question(SHORT.find(t => t.id === one.id), source(one.id).ask[one.n], rng).topic, about: kind, got: [], again: true };
  }
  // Which questions one sitting has: size of them, in the order of the data. Always one about a word and one to find, and at the first two levels one to put in order when there is one.
  // Three times out of four there is only one question to tap a sentence, and more only when nothing else is left. The fourth time gives every question its turn.
  function sitting(id, size, rng) {
    const { level, ask } = source(id), all = shuffle(rng, range(ask.length)), some = new Set(), one = all.at(-1) % 4 > 0; // the last one is as good as a new number, and the rest of the day stays as it was
    for (const kind of level < 3 ? ['word', 'find', 'order'] : ['word', 'find']) { const n = all.find(i => ask[i].kind === kind); if (n !== undefined) some.add(n); }
    for (const n of all) if (one && some.size < size && !(ask[n].tap && [...some].some(i => ask[i].tap))) some.add(n);
    for (const n of all) if (some.size < size) some.add(n);
    return [...some].sort((a, b) => a - b);
  }
  function make(rng, level) {
    const some = TEXTS.filter(t => t.level === level);
    return ask(some[Math.floor(rng() * some.length)], rng);
  }

  // given: a choice, a sentence number, or the places in the order the child tapped them
  const right = (q, given) => q.order ? q.answer.every((n, i) => n === given[i]) : given === q.answer;
  // Putting things in order: a list as long as the answer, null where nothing stands yet. last: the wrong order before. What was right in it stays, so only the others are done again.
  const places = (q, last) => q.answer.map((n, i) => last?.[i] === n ? n : null);
  // A tap on sentence n: it gets the next free place. Tapped again, it and the ones after it are out, but not those in kept.
  function turn(list, n, kept) {
    const at = list.includes(n) ? list.indexOf(n) : list.indexOf(null);
    return list.includes(n) ? list.map((x, i) => i < at || kept[i] !== null ? x : null) : list.map((x, i) => i === at ? n : x);
  }
  // The buttons to put in order. Those that were wrong last time are marked until they stand somewhere new, the right ones are fixed.
  const turns = (q, list, last) => { const kept = places(q, last); return `<div class="options turns">${q.order.map((s, i) => { const at = list.indexOf(i), ok = kept.includes(i); return `<button data-turn="${i}" aria-pressed="${at >= 0}" ${ok ? 'disabled' : ''} class="${ok ? 'right' : last && at < 0 ? 'moved' : ''}"><span class="turn">${at < 0 ? last ? '✗' : '' : at + 1}</span>${s}</button>`; }).join('')}</div>`; };
  // After a first wrong answer: one question to think about, and nothing is lit. The reason beside the choice, when it asks something; else the one for this question; else one for this kind. It says where to look: at levels 1 and 2 which part, and which words to find there.
  // For an order it says first which ones are in the wrong place. After a second one (again: what that was): what is wrong with it, the sentences of hint() are lit, and the child tries once more. The answer comes after the third.
  // The name of the part that sentence n is in, as a child would find it on the page.
  function where({ body }, n) {
    let i = 0;
    for (let seen = 0; n >= seen + body[i].length - 1; i++) seen += body[i].length - 1;
    const [as, says] = body[i], under = as === 'sign' || as === 'ps' ? undefined : body.slice(0, i).findLast(([t]) => t === 'h' || t === 'board');
    return as === 'title' ? 'the title' : as === 'when' ? `the line “${says.split(' ')[0]}”` : as === 'step' ? `step ${body.slice(0, i + 1).filter(([t]) => t === 'step').length}` : under ? `the part “${under[1]}”` : as === 'verse' ? `the verse that begins “${says.split(/[ –]+/).slice(0, 3).join(' ').replace(/[“”.,!?]/g, '')}”` : `the part that begins “${says.split(' ').slice(0, 3).join(' ').replace(/[“”]|[.,!?]+$/g, '')}”`;
  }
  // What the table READING_LOOK says for this question, or for this wrong answer to it.
  const lookFor = (q, n, missed) => { const own = q.passage.exam ? '' : LOOK[q.passage.id]?.[n] ?? ''; return own.any ? own[q.choices[missed].text] ?? own.any : own; };
  function look(q, own) {
    const { passage } = q, all = sentences(passage);
    if (q.order) return `Start at ${where(passage, q.evidence[0])}.`;
    if (q.word && q.evidence[0] === 0) return 'Go back to the title and read it slowly.';
    if (q.word) return `Go back to ${where(passage, q.evidence[0])}. ${all[q.evidence[0]].toLowerCase().includes(q.word.toLowerCase()) ? `Read what comes before “${q.word}”, and what comes after it` : 'Read that sentence and the next one'}.`;
    const [place, words] = own.includes('|') ? own.split('|') : [where(passage, all.findIndex(s => s.includes(own))), own];
    return words && place.includes(words) ? `Go back to ${place} and read it slowly.` : words ? `Go back to ${place} and find “${words}”.` : `Look at ${place} again.`;
  }
  function nudge(q, missed, again) {
    const off = q.order && `${places(q, again ?? missed).includes(null) && places(q, again ?? missed).some(x => x !== null) ? 'The orange ones are' : 'They are all'} in the wrong place.`;
    if (again !== undefined) return q.tap ? 'The answer is in the yellow part. Which sentence is it?' : q.order ? `${off} Which yellow part comes first?` : `${told(q, again, true) || q.choices[again].why} Read the yellow part and choose again.`;
    const own = q.choices?.[missed]?.why ?? '', n = source(q.passage.id).ask.findIndex(a => a.ask === q.text);
    const at = lookFor(q, n, missed);
    if (/[.?]$/.test(at)) return at;
    if (q.order) return `${off} ${NUDGES[q.passage.id]?.[n] ?? `${look(q, at).slice(0, -1)}, and read on from there. Which of these things comes first?`}`;
    if (q.tap && at) return q.kind === 'find' && !NUDGES[q.passage.id]?.[n] ? `${look(q, at)} Which sentence there answers the question?` : `${NUDGES[q.passage.id]?.[n] ?? ANY.tap[q.kind]} ${look(q, at)}`;
    const says = /\?(?!”)/.test(own) ? own : NUDGES[q.passage.id]?.[n] ?? (q.tap ? ANY.tap[q.kind] : ANY.choose);
    if (q.passage.level < 3 && !q.passage.exam && !q.passage.short) return `${says === ANY.choose ? own : says} ${look(q, at)}`;
    return /\b(Look|Read|Find)\b/.test(says) ? says : `Look back at the text. ${says}`;
  }
  // What is said about a wrong choice when the answer is out. It tells, and asks nothing: a reason that is a question is left out, and so is what sends the child back to the text.
  // For the meaning of a word it says what the word can mean somewhere else, and that it does not mean that here. A third thing beside a wrong choice in the data is said just as it is.
  // open: the answer is not out yet, so that third thing stays away.
  function told(q, picked, open) {
    if (!open && q.choices[picked].after) return q.choices[picked].after;
    const says = q.choices[picked].why.split(/(?<=[.!?…][”’)]*) +(?=[“A-Z0-9])/), asks = says.some(s => /\?$/.test(s));
    if (asks && !q.word) return '';
    const tells = says.filter(s => !/\?$/.test(s) && !/^(But |Now )?(look|read|find|count|think|check|try)\b/i.test(s)).join(' ');
    return q.word ? `${tells} Here, “${q.word}” does not mean that.`.trim() : tells;
  }
  // The sentences to light up after a second wrong answer. When the answer is a sentence to tap, its whole paragraph is lit, or there would be nothing left to find. A line that stands alone is lit with the others of its list.
  function hint(q) {
    if (!q.tap) return q.evidence;
    const { body } = q.passage, first = i => body.slice(0, i).reduce((n, b) => n + b.length - 1, 0);
    let a = body.findIndex((_, i) => q.answer < first(i + 1)), b = a;
    if (body[a].length === 2) { while (body[a - 1]?.[0] === body[b][0]) a--; while (body[b + 1]?.[0] === body[a][0]) b++; }
    return range(first(b + 1) - first(a)).map(i => first(a) + i);
  }

  // The text as a page. Each sentence is a <span class="s" data-s="number">.
  const LISTS = { li: 'ul', step: 'ol' }, TAGS = { title: 'h1', h: 'h2', board: 'h2', li: 'li', step: 'li' };
  // A picture with something to read in it: a table, a map, labels. It stands under the title. Any other picture stands small beside the title, so the text begins at the top of the screen.
  const WIDE = ['snailparts', 'threebins', 'sunflower', 'cafe', 'pool', 'wanderer', 'spider', 'parkmap', 'thermo', 'planets', 'uv', 'crocs', 'raincycle', 'label', 'fifthleg', 'windscale', 'whichlight', 'compost', 'stormcount', 'beedance', 'bus', 'dogday', 'hearts', 'lights', 'myroom', 'papertown', 'shadow', 'sleepy', 'swap', 'turtles', 'waterclock', 'wonder', 'planetest', 'waterday', 'ferry', 'tunnel'];
  // words: true makes the hard words of reading-words.js something to tap, each one the first time it comes. The texts for the monthly check have none.
  // At levels 3 and 4 the words that a question asks about are there, too, in the sentence that the question is about, but not the ones in held: their question is not answered yet.
  const asked = ({ id, level, short }) => level < 3 || short ? [] : source(id).ask.filter(q => q.word);
  const meaning = (id, word) => WORDS[id][word] ?? source(id).ask.find(q => q.word === word).right;
  const wordIn = w => new RegExp(`(?<![\\w’-])${w.replaceAll('·', '')}(?![\\w’-])`, 'i');
  function page(passage, words, held = []) {
    const hard = words ? Object.keys(WORDS[passage.id] ?? {}).map(w => [w, wordIn(w)]).concat(asked(passage).filter(q => !held.includes(q.word)).map(q => [q.word, wordIn(q.word), q.proof[0]])) : [];
    const mark = (t, all = t) => { for (const [i, x] of hard.entries()) { const m = x && (!x[2] || all.includes(x[2])) && x[1].exec(t); if (m) { hard[i] = null; return `${mark(t.slice(0, m.index), all)}<dfn data-w="${x[0]}" role="button" tabindex="0">${m[0]}</dfn>${mark(t.slice(m.index + m[0].length), all)}`; } } return t; };
    let n = 0, open = '', html = '', boards = 0;
    for (const [as, ...s] of passage.body) {
      const list = LISTS[as] ?? '';
      if (list !== open) { html += (open ? `</${open}>` : '') + (list ? `<${list}>` : ''); open = list; }
      if (as === 'board') html += `${boards++ ? '</section>' : ''}<section>`;
      const tag = TAGS[as] ?? 'p', words = s.map(t => `<span class="s" data-s="${n++}">${as === 'when' || as === 'timed' ? t.replace(/^(\w+:\d*)/, '<b>$1</b>') : TAGS[as] === 'h1' || TAGS[as] === 'h2' ? t : mark(t)}</span>`).join(' ');
      const own = `<${tag}${TAGS[as] || as === 'p' ? '' : ` class="${as}"`}>${words}</${tag}>`, art = as === 'title' && passage.picture ? `<div class="art">${passage.picture}</div>` : '';
      html += art && !WIDE.includes(passage.id) ? `<div class="top">${own}${art}</div>` : own + art;
    }
    return `<article class="text ${passage.type} t-${passage.id}" lang="en-AU">${html}${open ? `</${open}>` : ''}${boards ? '</section>' : ''}</article>`;
  }

  // The text in parts to read aloud: lists of sentence numbers. A heading goes with what follows it, and a list is one part. The steps of a recipe come one by one.
  function parts(passage) {
    const out = [], HEADS = ['mast', 'title', 'h', 'board'], LIST = ['li', 'when', 'timed'];
    let n = 0, last = '';
    for (const [as, ...s] of passage.body) {
      const own = s.map(() => n++);
      if (HEADS.includes(last) || LIST.includes(as) && as === last) out.at(-1).push(...own); else out.push(own);
      last = as;
    }
    return out;
  }

  // The kind of question that went wrong in at least 2 of the last 5 texts, and not only before it was shown how. One of these pages a day at most.
  // reading: the records, with texts { id: { date, missed } } and taught { kind: { date, times } }
  function toTeach({ texts, taught = {} }, today) {
    if (Object.values(taught).some(t => t.date === today)) return null;
    const last = Object.values(texts).sort((a, b) => (a.date > b.date) - (a.date < b.date)).slice(-5), count = k => last.filter(t => t.missed.includes(k) && !(t.date <= taught[k]?.date)).length;
    return Object.keys(METHODS).map(k => [k, count(k)]).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  }

  // The question beside the text: smaller letters when it does not fit, and a bar that says there is more when that is not enough.
  const atEnd = box => box.scrollTop + box.clientHeight > box.scrollHeight - 12;
  function fit(side) {
    const box = side.querySelector('.ask'), bar = side.querySelector('.more'), over = () => box.scrollHeight > box.clientHeight + 1, say = () => { bar.textContent = atEnd(box) ? 'Back to the top ↑' : 'More ↓'; };
    side.classList.remove('tight'); bar.hidden = true;
    if (over()) side.classList.add('tight');
    if (over()) bar.hidden = false;
    say();
    box.onscroll = say;
  }
  // The lines of the text, and its pictures: [top, bottom] in the scrolled box. What stands side by side is one.
  function rows(pane) {
    const off = pane.scrollTop - pane.getBoundingClientRect().top, out = [];
    for (const [top, bottom] of [...pane.querySelectorAll('.s, .art')].flatMap(e => [...e.getClientRects()]).map(r => [r.top + off, r.bottom + off]).sort((a, b) => a[0] - b[0])) {
      const last = out.at(-1);
      if (last && top < last[1] - (bottom - top) * .35) last[1] = Math.max(last[1], bottom); else out.push([top, bottom]);
    }
    return out;
  }
  // Where every page of the text begins: at the first line that was not whole on the page before. The last page is full, so it can begin with lines that were there already.
  function starts(pane, all = rows(pane)) {
    const height = pane.clientHeight, lines = all.map(r => r[0] - 6), most = pane.scrollHeight - height, out = [0];
    while (all.length && all.at(-1)[1] > out.at(-1) + height) {
      const at = out.at(-1), cut = all.findIndex(r => r[1] > at + height), next = lines[cut] > at + height * .3 ? lines[cut] : at + height * .8;
      out.push(next < most ? next : lines.findLast(top => top <= most && top > at) ?? most);
      if (next >= most) break;
    }
    return out;
  }
  const textEnds = pane => { const last = rows(pane).at(-1); return !last || last[1] <= pane.scrollTop + pane.clientHeight; };
  function pages(pane) {
    const list = starts(pane), of = list.length, end = textEnds(pane), now = end ? of : Math.min(Math.max(1, of - 1), list.filter(top => top <= pane.scrollTop + 4).length);
    return { now, of, says: `Page ${now} of ${of}. ${end ? 'Back to the top ↑' : 'More ↓'}` };
  }
  const turnPage = box => box.scrollTo({ top: !box.matches('.pane') ? atEnd(box) ? 0 : box.scrollTop + box.clientHeight * .8 : textEnds(box) ? 0 : starts(box).find(top => top > box.scrollTop + 4) ?? box.scrollHeight, behavior: 'smooth' });
  // The top of the line at this height, so that a page never begins in the middle of one
  const lineAt = (pane, top) => rows(pane).findLast(r => r[0] - 6 <= top)?.[0] - 6 || 0;
  // A line that is only half on the page is not shown until it is whole. Called after every scroll; it waits until the text stands still.
  let still = 0;
  function whole(pane) {
    clearTimeout(still);
    pane.style.clipPath = '';
    still = setTimeout(() => {
      const end = pane.scrollTop + pane.clientHeight, cut = rows(pane).find(r => r[0] < end && r[1] > end);
      if (cut && end - cut[0] < pane.clientHeight * .3) pane.style.clipPath = `inset(0 0 ${Math.ceil(end - cut[0])}px 0)`;
    }, 120);
  }

  // One kind, in the same shape as the kinds in the maths files. codes: the Australian Curriculum (version 9).
  const KINDS = [{ id: 'reading', name: '阅读', codes: ['AC9E2LY05', 'AC9E3LY05', 'AC9E2LY03', 'AC9E3LY03', 'AC9E2LE03', 'AC9E3LA10', 'AC9E2LA03', 'AC9E3LA04', 'AC9E3LE04', 'AC9E2LY01'], topics: [...new Set([...Object.values(TOPICS), ...data.flatMap(t => t.ask.map(q => q.topic).filter(Boolean))])], make }];
  return { TEXTS, EXAM, SHORT, KINDS, make, ask, one, shortItem, like, sitting, meaning, right, places, turn, turns, hint, nudge, told, page, parts, sentences, toTeach, fit, pages, turnPage, lineAt, whole, WORDS, METHODS, lineOf };
})();

if (typeof module !== 'undefined') module.exports = READING;
