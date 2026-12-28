// Short texts with questions. The texts and answers are in reading-data.js, -2, -3 and -4, the drawings in reading-art.js and reading-art-2.js.
// The drawings for reading-data-3.js, reading-data-4.js and reading-data-exam.js are files, art/read-<id>.svg, and a page gets one only when it shows it.
// EXAM has the texts for the monthly check. make() and TEXTS leave them out; ask() and one() know them.
// The daily practice uses one(), reading.html uses ask().
//
// READING.make(rng, level) picks a text and gives its first question. level: 1 = 60 to 100 words, 2 = 100 to 180, 3 = 180 to 280, 4 = 280 to 380.
// READING.ask(passage, rng) does the same for one text.
//   text      what the child reads in the question
//   passage   { id, level, type, title, body }, the same for every question about it
//   picture   the drawing that goes with the text
//   choices   [{ text, why }], and answer is the place of the right one. why says what is wrong with a wrong one
//   tap       true when the child taps a sentence; answer is its number
//   order     sentences in a mixed order; answer lists their places, first thing first
//   evidence  the numbers of the sentences that prove the answer
//   steps     what to say after the answer
//   then      the other questions about the same text, to be asked one after the other
//   topic     the knowledge point (mt_…) in github.com/withmarbleapp/os-taxonomy, commit d0e6832, data/topics.json
const READING = (() => {
  const data = typeof module !== 'undefined' ? [...require('./reading-data.js'), ...require('./reading-data-2.js'), ...require('./reading-data-3.js'), ...require('./reading-data-4.js'), ...require('./reading-data-5.js')] : [...READING_TEXTS, ...(typeof READING_TEXTS_2 === 'undefined' ? [] : READING_TEXTS_2), ...(typeof READING_TEXTS_3 === 'undefined' ? [] : READING_TEXTS_3), ...(typeof READING_TEXTS_4 === 'undefined' ? [] : READING_TEXTS_4), ...(typeof READING_TEXTS_5 === 'undefined' ? [] : READING_TEXTS_5)];
  const WORDS = typeof module !== 'undefined' ? require('./reading-words.js') : typeof READING_WORDS === 'undefined' ? {} : READING_WORDS;
  const METHODS = typeof module !== 'undefined' ? require('./reading-methods.js') : typeof READING_METHODS === 'undefined' ? {} : READING_METHODS;
  const { READING_NUDGES: NUDGES, READING_NUDGES_ANY: ANY } = typeof module !== 'undefined' ? require('./reading-nudges.js') : typeof READING_NUDGES === 'undefined' ? { READING_NUDGES: {}, READING_NUDGES_ANY: { tap: {} } } : { READING_NUDGES, READING_NUDGES_ANY };
  const exam = typeof module !== 'undefined' ? require('./reading-data-exam.js') : typeof READING_TEXTS_EXAM === 'undefined' ? [] : READING_TEXTS_EXAM;
  const art = typeof module !== 'undefined' ? { ...require('./reading-art.js'), ...require('./reading-art-2.js') } : { ...READING_ART, ...(typeof READING_ART_2 === 'undefined' ? {} : READING_ART_2) };
  const range = n => Array.from({ length: n }, (_, i) => i);
  function shuffle(rng, list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  const TOPICS = { find: 'mt_E5KC4AnRLW', infer: 'mt_E5KC4AnRLW', feel: 'mt_ukLvUD8DFA', word: 'mt_WZnwITSWr8', order: 'mt_zlSoIKPyId', orderFacts: 'mt_w4wKFP3jud', struct: 'mt_ZhUuT__i2H', craft: 'mt_QB4qIGJIIj', compare: 'mt_JcLwbDGGvJ' };
  const passages = list => list.map(({ ask, ...t }) => ({ ...t, title: t.body.find(([as]) => as === 'title')[1], picture: art[t.id] ?? `<img src="art/read-${t.id}.svg" alt="${t.alt}" width="600" height="300" loading="lazy" draggable="false">` }));
  const TEXTS = passages(data), EXAM = passages(exam), source = id => [...data, ...exam].find(t => t.id === id);
  const sentences = passage => passage.body.flatMap(([, ...s]) => s);

  function question(passage, q, rng) {
    const all = sentences(passage), place = words => all.findIndex(s => s.includes(words));
    const base = { kind: q.kind, topic: q.topic ?? TOPICS[q.kind === 'order' && !['story', 'postcard', 'news', 'tale', 'diary'].includes(passage.type) ? 'orderFacts' : q.kind], text: q.ask, passage, picture: passage.picture, evidence: (q.proof ?? [q.tap]).map(place), steps: [q.why] };
    if (q.tap) return { ...base, tap: true, answer: place(q.tap) };
    if (q.order) {
      let mixed;
      do mixed = shuffle(rng, q.order); while (mixed.every((s, i) => s === q.order[i]));
      return { ...base, order: mixed, answer: q.order.map(s => mixed.indexOf(s)) };
    }
    const choices = shuffle(rng, [{ text: q.right }, ...q.wrong.map(([text, why]) => ({ text, why }))]);
    return { ...base, choices, answer: choices.findIndex(c => c.text === q.right) };
  }
  function ask(passage, rng) {
    const [first, ...then] = source(passage.id).ask.map(q => question(passage, q, rng));
    return { ...first, then };
  }
  // One question about one text, for the daily practice. n: which one.
  function one(id, n, rng) {
    const { ask, ...passage } = id === 'start' ? { ...START_TEXT, title: START_TEXT.body[0][1], picture: START_ART } : source(id);
    return question(id === 'start' ? passage : [...TEXTS, ...EXAM].find(t => t.id === id), ask[n], rng);
  }
  function make(rng, level) {
    const some = TEXTS.filter(t => t.level === level);
    return ask(some[Math.floor(rng() * some.length)], rng);
  }

  // given: a choice, a sentence number, or the places in the order the child tapped them
  const right = (q, given) => q.order ? q.answer.every((n, i) => n === given[i]) : given === q.answer;
  // After a first wrong answer: one question to think about, and nothing is lit. The reason beside the choice, when it asks something; else the one for this question; else one for this kind. It starts with where to look.
  // After a second one (again): the sentences of hint() are lit, and the child tries once more. The answer comes after the third.
  function nudge(q, missed, again) {
    if (again) return q.tap ? 'The answer is in the yellow part. Which sentence is it?' : q.order ? 'Read the yellow parts from the top. Which one comes first?' : 'Read the yellow part slowly. Then choose again.';
    const own = q.choices?.[missed]?.why ?? '', n = source(q.passage.id).ask.findIndex(a => a.ask === q.text);
    const says = /\?(?!”)/.test(own) ? own : NUDGES[q.passage.id]?.[n] ?? (q.tap ? ANY.tap[q.kind] : q.order ? ANY.order : ANY.choose);
    return /\b(Look|Read|Find)\b/.test(says) ? says : `Look back at the text. ${says}`;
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
  // words: true makes the hard words of reading-words.js something to tap, each one the first time it comes. The texts for the monthly check have none.
  function page(passage, words) {
    const hard = words ? Object.keys(WORDS[passage.id] ?? {}).map(w => [w, new RegExp(`(?<![\\w’-])${w.replaceAll('·', '')}(?![\\w’-])`, 'i')]) : [];
    const mark = t => { for (const [i, x] of hard.entries()) { const m = x && x[1].exec(t); if (m) { hard[i] = null; return `${mark(t.slice(0, m.index))}<dfn data-w="${x[0]}" role="button" tabindex="0">${m[0]}</dfn>${mark(t.slice(m.index + m[0].length))}`; } } return t; };
    let n = 0, open = '', html = '', boards = 0;
    for (const [as, ...s] of passage.body) {
      const list = LISTS[as] ?? '';
      if (list !== open) { html += (open ? `</${open}>` : '') + (list ? `<${list}>` : ''); open = list; }
      if (as === 'board') html += `${boards++ ? '</section>' : ''}<section>`;
      const tag = TAGS[as] ?? 'p', words = s.map(t => `<span class="s" data-s="${n++}">${as === 'when' || as === 'timed' ? t.replace(/^(\w+:\d*)/, '<b>$1</b>') : TAGS[as] === 'h1' || TAGS[as] === 'h2' ? t : mark(t)}</span>`).join(' ');
      html += `<${tag}${TAGS[as] || as === 'p' ? '' : ` class="${as}"`}>${words}</${tag}>`;
      if (as === 'title') html += `<div class="art">${passage.picture}</div>`;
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
  const turnPage = box => box.scrollTo({ top: atEnd(box) ? 0 : box.scrollTop + box.clientHeight * .8, behavior: 'smooth' });

  // One kind, in the same shape as the kinds in the maths files. codes: the Australian Curriculum (version 9).
  const KINDS = [{ id: 'reading', name: '阅读', codes: ['AC9E2LY05', 'AC9E3LY05', 'AC9E2LY03', 'AC9E3LY03', 'AC9E2LE03', 'AC9E3LA10', 'AC9E2LA03', 'AC9E3LA04', 'AC9E3LE04', 'AC9E2LY01'], topics: [...new Set([...Object.values(TOPICS), ...data.flatMap(t => t.ask.map(q => q.topic).filter(Boolean))])], make }];
  return { TEXTS, EXAM, KINDS, make, ask, one, right, hint, nudge, page, parts, sentences, toTeach, fit, turnPage, WORDS, METHODS };
})();

if (typeof module !== 'undefined') module.exports = READING;
