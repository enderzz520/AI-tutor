// The monthly test: three short papers with the same kinds of questions at the same levels every time, so that two tests can be compared.
// The child does it on exam.html (exam-page.js). When it comes, what it changes in the practice, and the parent page are in exam-book.js. docs/exam.md has the plan.
//
//   EXAM.start(seed)              an answer sheet. It is plain JSON: save it after every answer, and load it to go on
//   EXAM.questions(sheet, part)   the questions of one paper: [{ part, id, name, area, level, q }]. The same sheet always gives the same paper
//   EXAM.route(sheet)             maths: the first six questions are done, so the other ten are chosen. Also done by answer() and handIn() when it is time
//   EXAM.paper(seed, part, path)  the questions without a sheet. No path: as they were before maths had easier and harder ones
//   EXAM.answer(sheet, part, n, given)   writes down an answer. given: null (nothing), a number, the place of a choice or a sentence,
//                                 a list of places (order), a word (spfix), or { at, word } (spfind)
//   EXAM.handIn(sheet, part, date)   the paper is finished. Keeps what was right in the sheet, so that the score stays the same when the questions change later
//   EXAM.score(sheet)             what was right, by paper, level, area and kind, what was not done, and what was done after the time
//   EXAM.compare(before, now)     two scores next to each other
//   EXAM.next(book, date, rng)    begins the next test. book: { tests: [sheets], open, later }, state.exam in the records (core.js)
//   EXAM.clean(book, tools)       checks a book from a backup, see importBackup in core.js
// The seed goes up for each test: three in a row never share a sentence or a sum, and six in a row never share a text. Every iPad begins somewhere else.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js'), CHALLENGE: require('./challenge.js'), LANGUAGE: require('./language.js'), LANGUAGE_2: require('./language-2.js'), READING: require('./reading.js'), THINK: require('./questions.js').THINK });
const EXAM = (() => {
  // VERSION: put it up when the plan changes. Tests with different versions are not compared.
  const VERSION = 1, MINUTES = 20, ROUND = 3;

  // ---------- The plan ----------
  // How many of each kind: the 618 questions of the five old papers, 2012 to 2016, shared out over 16 places (docs/exam.md has the sums).
  // One line for each place: kind, level, then what keeps it the same from month to month: the knowledge point, and typed for a number to type.
  const row = (id, name, area, level, from, more = {}) => ({ id, name, area, level, from, ...more });
  const NUMBER = '数和运算', DATA = '测量和数据', SPACE = '图形和方向', SPELL = '拼写', WORDS = '用词', MARKS = '标点和句子';
  const pictures = id => (rng, level) => PICTURES.KINDS.find(k => k.id === id).make(rng, level);
  const challenge = id => rng => CHALLENGE.KINDS.find(k => k.id === id).make(rng);
  const think = (id, topic) => rng => ({ picture: '', explain: '', topic, ...THINK.find(k => k.id === id).make(rng) });
  const language = id => (rng, level) => [...LANGUAGE.KINDS, ...LANGUAGE_2.KINDS].find(k => k.id === id).make(rng, level);
  const PLAN = {
    maths: [
      row('order', '比大小', NUMBER, 1, pictures('order'), { topic: 'mt_U0waNfD8PB' }),
      row('place', '位值', NUMBER, 1, pictures('place'), { topic: 'mt_aPBzD28_mT' }),
      row('measure', '长度', DATA, 1, pictures('measure'), { topic: 'mt_KaF0SQvaiu', typed: true }),
      row('time', '看钟', DATA, 1, pictures('time'), { topic: 'mt_HNOPGJYiRK' }),
      row('pattern', '数的规律', NUMBER, 1, pictures('pattern'), { topic: 'mt_W3VOAuFwVw', typed: true }),
      row('graph', '读图表', DATA, 2, pictures('graph'), { topic: 'mt_VhBH8wrFC6', typed: true }),
      row('money', '找零钱', NUMBER, 2, pictures('money'), { topic: 'mt_AF2BeFQwfX', typed: true }),
      row('shape', '立体图形', SPACE, 2, pictures('shape'), { topic: 'mt_Mnodea7mG_', typed: true }),
      row('chance', '可能性', DATA, 2, pictures('chance')),
      row('sums', '选算式和等式', NUMBER, 2, pictures('sums'), { topic: 'mt_yTWxkzzoOZ' }),
      row('sums', '选算式和等式', NUMBER, 3, pictures('sums'), { topic: 'mt_oIzycTBeE4', typed: true }),
      row('map', '格子地图', SPACE, 3, pictures('map'), { topic: 'mt_61Pa4Eksva' }),
      row('mass', '轻重', DATA, 3, pictures('mass'), { topic: 'mt_bnwHo5wfCD' }),
      row('steps', '两步文字题', NUMBER, 3, think('groupsPlus', 'mt_Zdv-b-iW5K')),
      row('view', '挑战：从不同方向看', SPACE, 3, challenge('view')),
      row('spin', '挑战：转动和翻转', SPACE, 3, challenge('spin')),
    ],
    language: [
      ...[1, 1, 2, 3].map(l => row('spfix', '写对错词', SPELL, l, language('spfix'), { topic: 'mt_p_jxNLdus4' })),
      ...[1, 1, 2, 3].map(l => row('spfind', '找错词，再写对', SPELL, l, language('spfind'), { topic: l === 2 ? 'mt_FYK8m6eHQm' : 'mt_p_jxNLdus4' })),
      row('end', '句首和句末', MARKS, 1, language('end')),
      row('verb', '动词', WORDS, 2, language('verb')),
      row('prep', '介词', WORDS, 2, language('prep')),
      row('sent', '断句', MARKS, 2, language('sent')),
      row('class', '词的种类', WORDS, 3, language('class')),
      row('pron', '代词', WORDS, 3, language('pron'), { topic: 'mt_9yFAtUkoYr' }),
      row('cap', '专有名词大写', MARKS, 3, language('cap')),
      row('apos', '撇号', MARKS, 3, language('apos'), { topic: 'mt_mKAZTqItRG' }),
    ],
    // One text for each level (reading-data-exam.js), and which of its questions are asked. The last ones are about words, the whole text and how it is written.
    reading: [['find', 'find', 'infer', 'main'], ['find', 'find', 'infer', 'word', 'main'], ['find', 'infer', 'infer', 'word', 'craft', 'main']].flatMap((kinds, i) => kinds.map(kind =>
      row(...({ find: ['find', '直接找'], infer: ['infer', '推一推'] }[kind] ?? ['more', '词义、大意和写法']), null, i + 1, null, { kind }))),
  };
  const PARTS = Object.keys(PLAN);
  // Maths since round 5: six places of the plan come first, two of each level. How many are right decides about the other ten: easier ones, the ten of the plan, or harder ones (level 4: beyond Year 3).
  // parts.maths.path in a sheet: '' not known yet, then one of these. Sheets from before have no path and keep the old order. The plan is the same, so VERSION is too, and ruler() compares all of them.
  const GAUGE = [0, 3, 5, 6, 10, 11], FIRST = GAUGE.length, routeFor = right => right < 3 ? 'easy' : right < 5 ? 'middle' : 'hard';
  const ROUTES = {
    easy: [
      row('place', '位值', NUMBER, 1, pictures('place'), { topic: 'mt_aPBzD28_mT' }),
      row('measure', '长度', DATA, 1, pictures('measure'), { topic: 'mt_KaF0SQvaiu', typed: true }),
      row('pattern', '数的规律', NUMBER, 1, pictures('pattern'), { topic: 'mt_W3VOAuFwVw', typed: true }),
      row('flat', '平面图形', SPACE, 1, pictures('shape'), { topic: 'mt_sBcRdUfAzV', typed: true }),
      row('chance', '可能性', DATA, 1, pictures('chance')),
      row('sums', '选算式和等式', NUMBER, 1, pictures('sums'), { topic: 'mt_ezc2m_0dzN', typed: true }),
      row('symmetry', '对称', SPACE, 1, pictures('symmetry'), { topic: 'mt_hR2Y7NhMSY' }),
      row('mass', '轻重', DATA, 2, pictures('mass'), { topic: 'mt_zd0YkB3xNj' }),
      row('sums', '选算式和等式', NUMBER, 2, pictures('sums'), { topic: 'mt_yTWxkzzoOZ' }),
      row('steps', '两步文字题', NUMBER, 2, think('gainLose', 'mt_yTWxkzzoOZ')),
    ],
    hard: [
      row('place', '位值', NUMBER, 3, pictures('place'), { topic: 'mt_ewmuMMPAzP', typed: true }),
      row('measure', '长度', DATA, 3, pictures('measure'), { topic: 'mt_6oxQPNLHNv', typed: true }),
      row('pattern', '数的规律', NUMBER, 3, pictures('pattern'), { topic: 'mt_W3VOAuFwVw', typed: true }),
      row('shape', '立体图形', SPACE, 3, pictures('shape'), { topic: 'mt_Mnodea7mG_', typed: true }),
      row('chance', '可能性', DATA, 3, pictures('chance')),
      row('steps', '两步文字题', NUMBER, 3, think('groupsPlus', 'mt_Zdv-b-iW5K')),
      row('view', '挑战：从不同方向看', SPACE, 3, challenge('view')),
      row('both', '挑战：两个条件同时满足', NUMBER, 4, challenge('both')),
      row('twice', '挑战：重复数了的人', NUMBER, 4, challenge('twice')),
      row('halves', '挑战：切成一样的两块', SPACE, 4, challenge('halves')),
    ],
  };
  const placeOf = (part, id) => [...PLAN[part], ...part === 'maths' ? [...ROUTES.easy, ...ROUTES.hard] : []].find(s => s.id === id);

  // ---------- Making a paper ----------
  function seeded(a) {
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hash(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return (h ^ (h >>> 15)) >>> 0; }
  const PEOPLE = new RegExp(`\\b(${PICTURES.TOOLS.NAMES.join('|')})\\b`, 'g');
  // What a question is made of. The names of the people do not count, and nor does the order of the choices.
  const keyOf = q => q.keys ? q.keys[0] : q.key ?? [q.text, q.picture, ...(q.choices ?? []).map(c => c.text ?? c.pic).sort()].join('|').replace(PEOPLE, '');
  const wordsOf = q => q.keys ? [q.sentence, ...q.choices.map(c => c.text), ...q.keys].join(' ').toLowerCase().match(/[a-z’]+/g) : [];
  // A word to spell must not be on the paper anywhere else.
  const givesAway = (a, b) => [[a, b], [b, a]].some(([x, y]) => x.write && wordsOf(y).includes(x.write.toLowerCase()));

  const turn = seed => ((seed % ROUND) + ROUND) % ROUND; // which third of the sentences
  // Which set of texts. There were only sets 1 to 3 at first, with seeds up to 1e8. Those sheets keep their texts, and all new seeds are above SIX.
  // Above LATE a paper can ask about a word at level 1, in place of the question about the whole text: six tests with one, six with the other. Sheets from before keep their questions.
  const SIX = 3e8, LATE = 6e8, asksWord = seed => seed > LATE && Math.floor(seed / 6) % 2 === 0, setOf = seed => seed < SIX ? turn(seed) + 1 : seed % 6 + 1;
  function readingPaper(seed, rng) {
    return [1, 2, 3].flatMap(level => {
      const { then, ...first } = READING.ask(READING.EXAM.find(t => t.level === level && t.exam === setOf(seed)), rng, seed > LATE), places = PLAN.reading.filter(s => s.level === level).map(s => level === 1 && s.kind === 'main' && asksWord(seed) ? { ...s, kind: 'word' } : s);
      const items = [first, ...then].flatMap(q => { const at = places.findIndex(s => s.kind === q.kind); if (at < 0) return []; const [{ from, kind, ...slot }] = places.splice(at, 1); return [{ ...slot, q }]; }); // in the order of the text
      if (places.length) throw new Error(`The text for level ${level}, set ${setOf(seed)} has no question for ${places.map(s => s.kind)}`);
      return items;
    });
  }
  const made = new Map();
  function paper(seed, part, path) {
    const old = path === undefined, name = `${seed} ${part}${old ? '' : ` ${path || 'middle'}`}`;
    if (made.has(name)) return made.get(name);
    const rng = seeded(hash(name)), plan = old ? null : paper(seed, part), items = old ? [] : GAUGE.map(n => plan[n]);
    if (part === 'reading') items.push(...readingPaper(seed, rng));
    else if (!old && !ROUTES[path]) items.push(...plan.filter((_, n) => !GAUGE.includes(n)));
    else for (const { from, topic, typed, ...slot } of old ? PLAN[part] : ROUTES[path]) {
      for (let i = 0; ; i++) {
        if (i === 20000) throw new Error(`No question for ${slot.id} ${slot.level}`);
        const { then, ...q } = from(rng, slot.level);
        if ((topic && q.topic !== topic) || (typed && q.choices) || hash(keyOf(q)) % ROUND !== turn(seed)) continue;
        if (items.some(x => keyOf(x.q) === keyOf(q) || (q.write && x.q.write === q.write) || givesAway(q, x.q))) continue;
        items.push({ ...slot, q });
        break;
      }
    }
    const all = items.map(x => ({ part, ...x }));
    made.set(name, all);
    return all;
  }

  // ---------- The answer sheet ----------
  const questions = (sheet, part) => paper(sheet.seed, part, sheet.parts[part].path);
  const print = (seed, part, path) => hash(JSON.stringify((path === undefined ? [undefined] : ['middle', ...Object.keys(ROUTES)]).flatMap(p => paper(seed, part, p)).map(x => x.q))); // every way the paper can go on
  const start = seed => ({ version: VERSION, seed, parts: Object.fromEntries(PARTS.map(p => [p, { given: PLAN[p].map(() => null), late: PLAN[p].map(() => false), seconds: 0, done: false, ...(p === 'maths' && { path: '' }), print: print(seed, p, p === 'maths' ? '' : undefined) }])) });
  // False when the questions were changed after the sheet was made: then the answers belong to other questions, and the paper must be started again.
  const fits = (sheet, part) => sheet.version === VERSION && sheet.parts[part].print === print(sheet.seed, part, sheet.parts[part].path);
  const isLate = sheet => sheet.seconds >= MINUTES * 60;
  // Once. Going back to one of the first six later changes its own mark, not the questions that come after.
  function route(sheet) {
    const p = sheet.parts.maths;
    if (p.path === '') p.path = routeFor(questions(sheet, 'maths').slice(0, FIRST).filter((x, n) => isRight(x, p.given[n])).length);
  }
  function answer(sheet, part, n, given) {
    const p = sheet.parts[part];
    if (p.done) return;
    if (part === 'maths' && n >= FIRST) route(sheet);
    p.given[n] = given;
    p.late[n] = given !== null && isLate(p);
  }
  const answered = ({ q }, given) => given !== null && (q.order ? given.length === q.order.length : q.write ? Boolean(q.tap ? given.word : given) : true);
  const same = (word, q) => word.trim().toLowerCase() === q.write.toLowerCase();
  const isRight = (item, given) => answered(item, given) && (item.part === 'reading' ? READING.right(item.q, given)
    : item.q.write ? item.q.tap ? given.at === item.q.answer && same(given.word, item.q) : same(given, item.q) : given === item.q.answer);

  // ---------- Handing in ----------
  const plain = html => html.replace(/<[^>]*>|\*/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  // An answer in words, for the parent page
  function tell({ part, q }, given) {
    if (q.order) return given.map(i => q.order[i]).join(' → ');
    if (q.write) return q.tap && given.at !== q.answer ? `${q.choices[given.at].text} → ${given.word}` : q.tap ? given.word : given;
    if (q.choices) return plain(q.choices[given].text ?? PICTURES.letter(given));
    return part === 'reading' ? READING.sentences(q.passage)[given] : q.unit === '$' ? `$${given}` : [given, q.unit && PICTURES.unitOf(q.unit, given)].filter(x => x || x === 0).join(' ');
  }
  // What came out, question by question. For the ones that were not right also the words of the question and the answers.
  const marksOf = (sheet, part) => questions(sheet, part).map((x, n) => {
    const { given, late } = sheet.parts[part], { q } = x, right = isRight(x, given[n]), skipped = !answered(x, given[n]);
    return { id: x.id, level: x.level, topic: q.topic, right, ...(skipped && { skipped }), ...(late[n] && !skipped && { late: true }),
      ...(!right && { ask: plain([q.passage?.title, q.text, q.sentence].filter(Boolean).join(' · ')), said: skipped ? '' : tell(x, given[n]), answer: tell(x, q.write ? q.tap ? { at: q.answer, word: q.write } : q.write : q.answer) }) };
  });
  function handIn(sheet, part, date) { if (part === 'maths') route(sheet); Object.assign(sheet.parts[part], { marks: marksOf(sheet, part), done: true, date }); }

  // ---------- One test after the other ----------
  const open = book => { const last = book.tests.at(-1); return last && PARTS.some(p => !last.parts[p].done) ? last : null; }; // the one that is not finished
  function next(book, date, rng = Math.random) {
    const last = book.tests.at(-1), first = !last ? LATE + 1 + Math.floor(rng() * 1e8) : last.seed + 1 + (last.seed < SIX ? LATE : last.seed < LATE ? SIX : 0);
    // Two seeds are for the next third of the sentences, with two sets of texts. Take the set that was not used for the longest time.
    const used = seed => book.tests.findLastIndex(t => setOf(t.seed) === setOf(seed));
    const sheet = { ...start(used(first + ROUND) < used(first) ? first + ROUND : first), began: date };
    book.tests.push(sheet);
    Object.assign(book, { open: false, later: null });
    return sheet;
  }
  // The questions of a paper that is not handed in were changed: it begins again. The other papers stay.
  function restart(sheet, part) {
    Object.assign(sheet.parts, { [part]: start(sheet.seed).parts[part] });
    if (sheet.version !== VERSION) { for (const p of PARTS) if (!sheet.parts[p].done) sheet.parts[p] = start(sheet.seed).parts[p]; sheet.version = VERSION; }
  }
  function clean(book, { need, obj, int, bool, date, list }) {
    const text = (x, most) => { need(typeof x === 'string' && x.length <= most); return x; }, form = (x, f) => { need(typeof x === 'string' && f.test(x)); return x; };
    const word = x => form(x, /^[a-z]{0,14}$/i), place = x => int(x, 0, 999), few = (x, f) => { need(Array.isArray(x) && x.length <= 40); return list(x, f); };
    const given = x => x === null ? null : typeof x === 'number' ? place(x) : typeof x === 'string' ? word(x) : Array.isArray(x) ? few(x, place) : { at: place(obj(x).at), word: word(x.word) };
    const mark = m => ({ id: form(obj(m).id, /^[a-z]{1,12}$/), level: int(m.level, 1, 4), topic: form(m.topic, /^mt_[\w-]+$/), right: bool(m.right), ...(m.skipped && { skipped: true }), ...(m.late && { late: true }),
      ...(!m.right && { ask: text(m.ask, 900), said: text(m.said, 900), answer: text(m.answer, 900) }) });
    const one = p => {
      need(Number.isFinite(obj(p).seconds) && p.seconds >= 0);
      return { given: few(p.given, given), late: few(p.late, bool), seconds: p.seconds, done: bool(p.done), print: int(p.print, 0, 2 ** 32), ...(p.path !== undefined && { path: form(p.path, /^(|easy|middle|hard)$/) }), ...(p.done && { marks: few(p.marks, mark), date: date(p.date) }), ...(p.noted && { noted: true }) };
    };
    return { tests: list(obj(book).tests, t => ({ version: int(obj(t).version, 1, 999), seed: int(t.seed, 0, 1e9), parts: Object.fromEntries(PARTS.map(p => [p, one(obj(t.parts)[p])])), began: date(t.began) })),
      open: bool(book.open), later: book.later === null ? null : date(book.later) };
  }

  // ---------- The score ----------
  const count = items => ({ right: items.filter(x => x.right).length, of: items.length });
  const groups = (items, key) => [...new Set(items.map(x => x[key]))].map(k => ({ [key]: k, ...count(items.filter(x => x[key] === k)) }));
  // One ruler for maths, whichever ten questions came: 0 to 100. 30: half of level 1 is right, 50: half of level 2, 70: half of level 3, 90: half of level 4.
  // For every place on the ruler: how likely are just these right and wrong answers there? The middle of all places, weighed by that, is the score. Old papers are put on the same ruler, because the level of every question is in their marks.
  const HALF = level => 10 + 20 * level, chance = (at, level) => 1 / (1 + Math.exp((HALF(level) - at) / 12));
  function ruler(marks) {
    let all = 0, sum = 0;
    for (let at = 0; at <= 100; at++) { const w = marks.reduce((p, m) => p * (m.right ? chance(at, m.level) : 1 - chance(at, m.level)), Math.exp(-(((at - 50) / 30) ** 2) / 2)); all += w; sum += w * at; }
    const score = Math.round(sum / all);
    return { score, expected: [1, 2, 3, 4].map(level => chance(score, level)) }; // expected: how many of each level are right at this place
  }
  // Only papers that were handed in count. A question that was not done is not right.
  function score(sheet) {
    const done = PARTS.filter(p => sheet.parts[p].done);
    const all = done.flatMap(part => (sheet.parts[part].marks ?? marksOf(sheet, part)).map((m, n) => ({ part, n, area: placeOf(part, m.id)?.area, ...m })));
    const places = list => list.map(({ part, n, id, right }) => ({ part, n, id, right }));
    const path = sheet.parts.maths.path, own = done.includes('maths') && ruler(all.filter(x => x.part === 'maths'));
    // Easier or harder questions: how many of an area this child should get right, by the place on the ruler (advice in exam-book.js)
    const should = g => path !== undefined && own && g.part === 'maths' ? { expected: all.filter(x => x.area === g.area).reduce((n, x) => n + own.expected[x.level - 1], 0) } : {};
    return {
      version: sheet.version, seed: sheet.seed, ...count(all),
      parts: done.map(part => ({ part, ...count(all.filter(x => x.part === part)), minutes: Math.round(sheet.parts[part].seconds / 60) })),
      ...(own && { maths: { ...(path !== undefined && { path }), score: own.score } }),
      levels: [1, 2, 3, ...(all.some(x => x.level === 4) ? [4] : [])].map(level => ({ level, ...count(all.filter(x => x.level === level)) })),
      areas: groups(all.filter(x => x.area), 'area').map(g => ({ part: all.find(x => x.area === g.area).part, ...g })).map(g => ({ ...g, ...should(g) })),
      kinds: done.flatMap(part => groups(all.filter(x => x.part === part), 'id').map(g => ({ part, name: placeOf(part, g.id)?.name ?? g.id, ...g }))),
      skipped: places(all.filter(x => x.skipped)).map(({ right, ...x }) => x),
      late: places(all.filter(x => x.late)),
    };
  }
  // up, down or same. few: one or two questions say nothing.
  // Two tests differ by luck too. For n questions the usual difference is at most .7 × √n, so only √n or more is called a change.
  const FEW = 2, MOVED = 15; // MOVED: on the ruler. A child who has not changed gets a smaller difference about six times out of seven (docs/exam.md)
  const say = (before, now, of) => of <= FEW ? 'few' : Math.abs(now - before) < Math.sqrt(of) ? 'same' : now > before ? 'up' : 'down';
  // Compares the papers that were handed in both times. null: the two tests had different plans.
  // maths: on the ruler. When one of the two had easier or harder questions, the numbers of right answers say nothing: then maths is only there, and not in the total and the lists.
  function compare(before, now) {
    if (before.version !== now.version) return null;
    const both = now.parts.filter(p => before.parts.some(b => b.part === p.part)).map(p => p.part), own = both.includes('maths') && [before, now].some(s => s.maths.path !== undefined);
    const parts = both.filter(p => p !== 'maths' || !own), gap = both.includes('maths') ? now.maths.score - before.maths.score : 0;
    const pairs = (key, list = 'kinds') => now[list].filter(x => parts.includes(x.part)).map(x => {
      const old = before[list].find(b => b.part === x.part && b[key] === x[key]);
      const { right, expected, ...rest } = x;
      return { ...rest, before: old.right, now: right, say: say(old.right, right, x.of) };
    });
    const papers = pairs('part', 'parts').map(({ minutes, ...p }) => p), sum = key => papers.reduce((a, p) => a + p[key], 0);
    return { ...(own && { maths: { before: before.maths.score, now: now.maths.score, say: Math.abs(gap) < MOVED ? 'same' : gap > 0 ? 'up' : 'down' } }), total: { before: sum('before'), now: sum('now'), of: sum('of'), say: say(sum('before'), sum('now'), sum('of')) }, parts: papers, areas: pairs('area', 'areas'), kinds: pairs('id') };
  }

  return { VERSION, MINUTES, PARTS, PLAN, FIRST, ROUTES, MOVED, placeOf, questions, route, ruler, start, fits, restart, open, next, handIn, clean, paper, answer, answered, isRight, score, compare };
})();

if (typeof module !== 'undefined') module.exports = EXAM;
