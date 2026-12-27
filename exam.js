// The monthly test: three short papers with the same kinds of questions at the same levels every time, so that two tests can be compared.
// Not in the app yet, only on exam.html. docs/exam.md says how to put it in, and how to change the texts.
//
//   EXAM.start(seed)              an answer sheet. It is plain JSON: save it after every answer, and load it to go on
//   EXAM.paper(seed, part)        the questions of one paper: [{ part, id, name, area, level, q }]. The same seed always gives the same paper
//   EXAM.answer(sheet, part, n, given)   writes down an answer. given: null (nothing), a number, the place of a choice or a sentence,
//                                 a list of places (order), a word (spfix), or { at, word } (spfind)
//   EXAM.score(sheet)             what was right, by paper, level, area and kind, what was not done, and what was done after the time. Keep this one for later
//   EXAM.compare(before, now)     two scores next to each other
// Use 1, 2, 3 … as seeds, one for each month: three in a row never share a text, a sentence or a sum.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js'), CHALLENGE: require('./challenge.js'), LANGUAGE: require('./language.js'), LANGUAGE_2: require('./language-2.js'), READING: require('./reading.js'), THINK: require('./questions.js').THINK });
const EXAM = (() => {
  // The texts. When reading-data-exam.js is there, change these two lines (see docs/exam.md).
  const TEXTS = typeof module !== 'undefined' ? [...require('./reading-data.js'), ...require('./reading-data-2.js')] : [...READING_TEXTS, ...READING_TEXTS_2];
  const ART = typeof module !== 'undefined' ? { ...require('./reading-art.js'), ...require('./reading-art-2.js') } : { ...READING_ART, ...READING_ART_2 };

  // VERSION: put it up when the plan changes. Tests with different versions are not compared.
  const VERSION = 1, MINUTES = 20, ROUND = 3;

  // ---------- The plan ----------
  // How many of each kind: the 618 questions of the five old papers, 2012 to 2016, shared out over 16 places (docs/exam.md has the sums).
  // One line for each place: kind, level, then what keeps it the same from month to month: the knowledge point, and typed for a number to type.
  const row = (id, name, area, level, from, more = {}) => ({ id, name, area, level, from, ...more });
  const NUMBER = '数和运算', DATA = '测量和数据', SPACE = '图形和方向', SPELL = '拼写', WORDS = '用词', MARKS = '标点和句子';
  const pictures = id => (rng, level) => PICTURES.KINDS.find(k => k.id === id).make(rng, level);
  const challenge = id => rng => CHALLENGE.KINDS.find(k => k.id === id).make(rng);
  const think = id => rng => ({ picture: '', explain: '', ...THINK.find(k => k.id === id).make(rng) });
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
      row('steps', '两步文字题', NUMBER, 3, think('groupsPlus')),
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
    // One text for each level, with this many questions of each kind. more: words, the whole text, order, and how it is written.
    reading: [{ find: 2, infer: 1, more: 1 }, { find: 1, infer: 2, more: 2 }, { find: 1, infer: 2, more: 3 }].flatMap((mix, i) => Object.entries(mix).flatMap(([id, n]) =>
      Array.from({ length: n }, () => row(id, { find: '直接找', infer: '推一推', more: '词义、大意和写法' }[id], null, i + 1)))),
  };
  const PARTS = Object.keys(PLAN);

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

  const turn = seed => ((seed % ROUND) + ROUND) % ROUND; // which third of the sentences, and which set of texts
  const groupOf = kind => kind === 'find' ? 'find' : ['infer', 'feel'].includes(kind) ? 'infer' : 'more';
  function text(seed, level) {
    const plan = PLAN.reading.filter(s => s.level === level), enough = t => ['find', 'infer', 'more'].every(id => t.ask.filter(q => groupOf(q.kind) === id).length >= plan.filter(s => s.id === id).length);
    const all = TEXTS.filter(t => t.level === level && enough(t)), n = turn(seed);
    const found = all.find(t => t.set === n + 1) ?? all[n]; // a text can say which set it belongs to
    if (!found) throw new Error(`No text for level ${level}, set ${n + 1}. It needs the questions that PLAN.reading asks for.`);
    return found;
  }
  function readingPaper(seed, rng) {
    return [1, 2, 3].flatMap(level => {
      const source = text(seed, level), places = PLAN.reading.filter(s => s.level === level), all = READING.all(source, ART[source.id], rng);
      return all.flatMap(q => { const at = places.findIndex(s => s.id === groupOf(q.kind)); return at < 0 ? [] : [{ ...places.splice(at, 1)[0], q }]; }); // in the order of the text
    });
  }
  const made = new Map();
  function paper(seed, part) {
    const name = `${seed} ${part}`;
    if (made.has(name)) return made.get(name);
    const rng = seeded(hash(name)), items = [];
    if (part === 'reading') items.push(...readingPaper(seed, rng));
    else for (const { from, topic, typed, ...slot } of PLAN[part]) {
      for (let i = 0; ; i++) {
        if (i === 20000) throw new Error(`No question for ${slot.id} ${slot.level}`);
        const { then, ...q } = from(rng, slot.level);
        if ((topic && q.topic !== topic) || (typed && q.choices) || hash(keyOf(q)) % ROUND !== turn(seed)) continue;
        if (items.some(x => keyOf(x.q) === keyOf(q) || (q.write && x.q.write === q.write) || givesAway(q, x.q))) continue;
        items.push({ ...slot, q });
        break;
      }
    }
    const paper = items.map(x => ({ part, ...x }));
    made.set(name, paper);
    return paper;
  }

  // ---------- The answer sheet ----------
  const print = (seed, part) => hash(JSON.stringify(paper(seed, part).map(x => x.q)));
  const start = seed => ({ version: VERSION, seed, parts: Object.fromEntries(PARTS.map(p => [p, { given: PLAN[p].map(() => null), late: PLAN[p].map(() => false), seconds: 0, done: false, print: print(seed, p) }])) });
  // False when the questions were changed after the sheet was made: then the answers belong to other questions, and the paper must be started again.
  const fits = (sheet, part) => sheet.version === VERSION && sheet.parts[part].print === print(sheet.seed, part);
  const isLate = sheet => sheet.seconds >= MINUTES * 60;
  function answer(sheet, part, n, given) {
    const p = sheet.parts[part];
    if (p.done) return;
    p.given[n] = given;
    p.late[n] = given !== null && isLate(p);
  }
  const answered = ({ q }, given) => given !== null && (q.order ? given.length === q.order.length : q.write ? Boolean(q.tap ? given.word : given) : true);
  const same = (word, q) => word.trim().toLowerCase() === q.write.toLowerCase();
  const isRight = (item, given) => answered(item, given) && (item.part === 'reading' ? READING.right(item.q, given)
    : item.q.write ? item.q.tap ? given.at === item.q.answer && same(given.word, item.q) : same(given, item.q) : given === item.q.answer);

  // ---------- The score ----------
  const count = items => ({ right: items.filter(x => x.right).length, of: items.length });
  const groups = (items, key) => [...new Set(items.map(x => x[key]))].map(k => ({ [key]: k, ...count(items.filter(x => x[key] === k)) }));
  // Only papers that were handed in count. A question that was not done is not right.
  function score(sheet) {
    const done = PARTS.filter(p => sheet.parts[p].done);
    const all = done.flatMap(p => paper(sheet.seed, p).map((x, n) => { const given = sheet.parts[p].given[n]; return { ...x, n, right: isRight(x, given), skipped: !answered(x, given), late: sheet.parts[p].late[n] && answered(x, given) }; }));
    const places = list => list.map(({ part, n, id, right }) => ({ part, n, id, right }));
    return {
      version: sheet.version, seed: sheet.seed, ...count(all),
      parts: done.map(part => ({ part, ...count(all.filter(x => x.part === part)), minutes: Math.round(sheet.parts[part].seconds / 60) })),
      levels: [1, 2, 3].map(level => ({ level, ...count(all.filter(x => x.level === level)) })),
      areas: groups(all.filter(x => x.area), 'area').map(g => ({ part: all.find(x => x.area === g.area).part, ...g })),
      kinds: done.flatMap(part => groups(all.filter(x => x.part === part), 'id').map(g => ({ part, name: PLAN[part].find(s => s.id === g.id).name, ...g }))),
      skipped: places(all.filter(x => x.skipped)).map(({ right, ...x }) => x),
      late: places(all.filter(x => x.late)),
    };
  }
  // up, down or same. few: one or two questions say nothing.
  // Two tests differ by luck too. For n questions the usual difference is at most .7 × √n, so only √n or more is called a change.
  const FEW = 2;
  const say = (before, now, of) => of <= FEW ? 'few' : Math.abs(now - before) < Math.sqrt(of) ? 'same' : now > before ? 'up' : 'down';
  // Compares the papers that were handed in both times. null: the two tests had different plans.
  function compare(before, now) {
    if (before.version !== now.version) return null;
    const parts = now.parts.filter(p => before.parts.some(b => b.part === p.part)).map(p => p.part);
    const pairs = (key, list = 'kinds') => now[list].filter(x => parts.includes(x.part)).map(x => {
      const old = before[list].find(b => b.part === x.part && b[key] === x[key]);
      const { right, ...rest } = x;
      return { ...rest, before: old.right, now: right, say: say(old.right, right, x.of) };
    });
    const papers = pairs('part', 'parts').map(({ minutes, ...p }) => p), sum = key => papers.reduce((a, p) => a + p[key], 0);
    return { total: { before: sum('before'), now: sum('now'), of: sum('of'), say: say(sum('before'), sum('now'), sum('of')) }, parts: papers, areas: pairs('area', 'areas'), kinds: pairs('id') };
  }

  return { VERSION, MINUTES, PARTS, PLAN, start, fits, paper, answer, answered, isRight, score, compare };
})();

if (typeof module !== 'undefined') module.exports = EXAM;
