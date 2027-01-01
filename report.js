// What the parent page says, worked out from the records. No page needed here, so Node can test it. The words for each knowledge point are in points.js, the page is parent.js.
// Also here: the last few questions that went wrong, kept word for word under a key of their own, so the records themselves stay as they are.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./core.js'), require('./topics.js'), require('./questions.js'), require('./words.js'), require('./map-rules.js'), require('./points.js'), { READING: require('./reading.js'), EXAM: require('./exam.js'), PICTURES: require('./pictures.js'), MATHS_FORMS: require('./maths-forms.js') });

const REPORT = (() => {
  const ENOUGH = 10; // practices, before a year is named
  const STUCK = 3, TWICE = 2, WEEK = 7; // days with a mistake in two weeks, or mistakes in one week
  const TEST = [2028, 3]; // NAPLAN of Year 3
  const MONTH = 28, SOON = 91, FEW = 8; // four weeks, three months, and the fewest days of practice in four weeks that say something about the speed

  // ---------- Questions that went wrong ----------
  // { [topic]: [{ date, ask, among, said, right, pic, saidPic, rightPic }] }, the newest first. among: the choices, when they are short. said is '' when the child wrote it by hand, and UNSURE after "I don't know yet". Pictures only when they are small.
  const MOST = 3, PIC = 8000, TEXT = 700, ROOM = 300000; // questions for each point, characters for a picture, for a text, and for everything together
  const plain = html => String(html ?? '').replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const UNSURE = '说还不会';
  // Questions that belong to no knowledge point, by the name they are kept under. They are never the weakest, but a grown-up can still look at them
  const OTHERS = { hear: '听故事', sounds: '看词读音、音的写法', word: '拼写', dict: '听写整句', think: '思考题', quick: '快算', lesson: '小课', write: '写作小练习' };
  const otherOf = kind => ({ which: 'sounds', build: 'sounds', decode: 'sounds' })[kind] ?? (Object.hasOwn(OTHERS, kind) ? kind : null);
  const isKept = topic => topic === 'challenge' || Object.hasOwn(OTHERS, topic) || Object.hasOwn(POINT_WORDS, topic);
  const number = (q, x) => q.dial !== undefined ? PICTURES.TOOLS.digital(x) : q.unit === '$' ? `$${x}` : [x, q.unit && PICTURES.unitOf(q.unit, x)].filter(p => p || p === 0).join(' ');
  // The maths questions that are answered with cards or steps, see maths-forms.js. Their answer is a number that says nothing to a grown-up.
  function formMiss(q) {
    const { on, digits } = MATHS_FORMS, card = c => plain(q.cards[c - 1]?.t ?? '（空）'), step = ([l, w]) => `第 ${l} 步：${plain(q.whys[w - 1] ?? '')}`;
    const tell = x => q.form === 'pick' ? q.cards.filter((_, i) => on(x, i)).map(c => plain(c.t)).join('，') : q.form === 'slip' ? step(digits(q, x)) : digits(q, x).map(card).join(q.form === 'order' ? ' → ' : '，');
    const rows = (q.rows ? [...(q.head ? [q.head] : []), ...q.rows] : []).map(r => r.map(c => typeof c === 'number' ? '___' : plain(c)).join(' | ')).join(' / '), lines = (q.lines ?? []).map((l, i) => `${i + 1}. ${plain(l)}`).join('  ');
    return { ask: [plain(q.text), rows, lines].filter(Boolean).join(' '), among: q.cards?.map(c => plain(c.t)).join(' / '), said: q.given === undefined || q.given === null ? UNSURE : tell(q.given), right: tell(q.answer) + (q.form === 'slip' ? `。应该是 ${plain(q.right)}` : '') };
  }
  function miss(item, date) {
    const cut = o => Object.fromEntries(Object.entries({ date, ...o }).filter(([k, v]) => v !== undefined && (!/pic$/i.test(k) || v && v.length <= PIC)).map(([k, v]) => [k, /pic$/i.test(k) ? v : String(v).slice(0, TEXT)]));
    if (item.kind === 'word') return cut({ ask: `听写：${WORDS[item.id].replace(new RegExp(`\\b${item.id}\\b`, 'i'), '____')}`, said: item.tries?.[0] ?? (item.wrote ? '' : UNSURE), right: item.id });
    if (item.kind === 'dict') return cut({ ask: '听写整句', said: `没写对：${[...new Set(item.slips ?? []), item.marks?.[0] === false && !item.slips && '单词', item.marks?.[1] === false && '大写', item.marks?.[2] === false && '标点'].filter(Boolean).join('、')}`, right: SENTENCES.find(s => s.id === item.id).text });
    if (item.kind === 'read' || item.kind === 'short') {
      const q = readQuestion(item), tell = x => x === undefined || x === null ? '' : q.choices ? q.choices[x].text : q.order ? x.map(i => q.order[i]).join(' → ') : READING.sentences(q.passage)[x];
      return cut({ ask: `《${q.passage.title}》${plain(q.text)}`, said: plain(tell(item.missed ?? item.given)), right: plain(tell(q.answer)) });
    }
    if (item.kind === 'which') { const { word, marked, wrong } = SOUNDS[item.id].asks[item.n], all = [word, ...wrong.map(w => marked.replace(/\[.*\]/, w))]; return cut({ ask: `Which spelling is right? (${word})`, among: item.order.map(i => all[i]).join(' / '), said: all[item.order[item.given]] ?? UNSURE, right: word }); }
    if (item.kind === 'build') return cut({ ask: '听一个词，把字母放进格子，一格一个音', said: item.put.map(i => item.tiles[i] ?? '_').join('-'), right: SOUND_WORDS.find(w => w.word === item.id).parts.join('-') });
    if (item.fix) return cut({ ask: `${item.text} ${item.sentence}`, said: item.slips ? `点错了 ${item.slips} 次${item.wrongs ? `：${item.wrongs.join('，')}` : ''}` : UNSURE, right: item.fix.map(f => `${f.shown} → ${f.choices[f.answer].text}`).join('；') });
    if (item.form) return cut({ ...formMiss(item), pic: item.picture || undefined });
    const q = item, given = q.given ?? q.missed ?? null, toldAll = q.kind === 'challenge' && q.told > 2, chosen = x => typeof x === 'string' ? x : q.choices[x].pic ? `图 ${PICTURES.letter(x)}` : plain(q.choices[x].text);
    // missed: the first of two tries at an English question. One word of the sentence is meant: it goes into brackets
    // Places for a mark: their letters go into the sentence
    const sentence = !q.sentence ? '' : q.inside?.mark ? q.inside.parts.map(([text, i]) => i === null ? text : ` [${q.choices[i].text}]`).join('') : q.write && !q.tap ? q.sentence.split(' ').map((w, i) => i === q.answer ? `[${w}]` : w).join(' ') : q.sentence.replace(/\*(\w+)/, '[$1]');
    const among = q.choices && !q.tap && !q.write && !q.choices[0].pic ? q.choices.map(c => plain(c.text)).join(' / ') : '';
    return cut({ ask: [plain(q.text), sentence].filter(Boolean).join(' '), among: among.length < 90 && among || undefined, pic: q.picture || undefined,
      said: toldAll ? '看了完整讲解，没有自己答' : q.write && q.tries?.length ? `${q.tap ? '找对了是哪个词，写成了 ' : ''}${q.tries[0]}` : given === null ? UNSURE : q.choices ? chosen(given) : number(q, given), right: q.write || (q.choices ? chosen(q.answer) + (q.inside?.right ? ` → ${q.inside.right}` : '') : number(q, q.answer)),
      saidPic: given === null || toldAll ? undefined : q.choices?.[given]?.pic, rightPic: q.choices?.[q.answer]?.pic });
  }
  // One story or one round of words has many questions: each wrong one is kept by itself
  function misses(item, date) {
    if (item.kind === 'hear') { const t = LISTENING.find(t => t.id === item.id); return item.got.flatMap((ok, n) => { const [ask, right, wrong, , form] = t.ask[n], pick = item.picks?.[n]; return ok ? [] : [{ date, ask: `听《${t.title}》：${ask}`, said: String((form ? pick : [right, ...wrong][item.orders[n][pick]]) ?? ''), right: String(right) }]; }); }
    if (item.kind === 'decode') return item.words.flatMap(([word, , again], n) => { const a = READ_OUT.askOf(word); return again || item.got[n] !== false ? [] : [{ date, ask: a ? `读这个没有意思的词：${word}。哪个词的${a.how === 'ends' ? '结尾' : '开头'}和它一样？` : `读这个词：${word}`, said: a ? item.chose?.[n] || UNSURE : '听了示范，说和自己念的不一样', right: a ? a.words[0] : word }]; });
    return [miss(item, date)];
  }
  const size = store => JSON.stringify(store).length;
  function keep(store, topic, one) {
    const next = { ...store, [topic]: [one, ...(store[topic] ?? [])].slice(0, MOST) };
    let left = size(next) - ROOM; // too much by this many characters
    if (left <= 0) return next;
    for (const m of Object.values(next).flat().sort((a, b) => a.date < b.date ? -1 : 1)) if (left > 0 && m !== one) { left -= size(m); delete m.pic; delete m.saidPic; delete m.rightPic; left += size(m); } // the pictures of the oldest ones go first
    for (const t of Object.keys(next).filter(t => t !== topic).sort((a, b) => next[a][0].date < next[b][0].date ? -1 : 1)) if (left > 0) { left -= size(next[t]); delete next[t]; }
    return next;
  }
  // For a backup: words only. Drawings are not taken back from a file, because a file can come from anywhere.
  const bare = store => Object.fromEntries(Object.entries(store).map(([t, list]) => [t, list.map(({ date, ask, among, said, right, pic, rightPic }) => ({ date, ask, ...(among && { among }), said, right, ...((pic || rightPic) && { drawn: true }) }))]));
  // Whatever is wrong is left out. It never stops the rest from coming back.
  function clean(store) {
    const out = {}, text = x => typeof x === 'string' && x.length <= TEXT;
    if (!store || typeof store !== 'object' || Array.isArray(store)) return out;
    for (const [t, list] of Object.entries(store)) {
      if (!isKept(t) || !Array.isArray(list)) continue;
      const good = list.filter(m => m && /^\d{4}-\d\d-\d\d$/.test(m.date) && text(m.ask) && text(m.said) && text(m.right)).slice(0, MOST).map(({ date, ask, among, said, right, drawn }) => ({ date, ask, ...(text(among) && { among }), said, right, ...(drawn === true && { drawn }) }));
      if (good.length) out[t] = good;
    }
    return out;
  }
  // What a backup brings back. A question that is still here too keeps its drawing.
  const take = (here, file) => Object.fromEntries(Object.entries(clean(file)).map(([t, list]) => [t, list.map(m => (here[t] ?? []).find(x => x.date === m.date && x.ask === m.ask && x.said === m.said) ?? m)]));
  // With the ones from the monthly test, which keeps its own
  function originals(state, store, topic) {
    const tests = state.exam.tests.flatMap(t => EXAM.PARTS.flatMap(p => (t.parts[p].done ? t.parts[p].marks : []).filter(m => !m.right && m.topic === topic).map(m => ({ date: t.parts[p].date, ask: m.ask, said: m.said, right: m.answer, test: true }))));
    return [...(store[topic] ?? []), ...tests].sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0).slice(0, MOST);
  }
  // Older records did not keep the question. Then the page shows one of the same kind, the same one all day.
  function sample(state, topic, today) {
    const rng = repeatable([...topic + today].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 0x5bd1e995), 7)), level = state.topics[topic]?.level ?? 1, ids = table => Object.keys(table).filter(id => table[id] === topic);
    const wrong = SKILL_IDS.filter(id => SKILL_TOPIC[id] === topic).sort((a, b) => (state.math[a]?.stage ?? 9) - (state.math[b]?.stage ?? 9))[0], word = ids(WORD_TOPIC).find(w => state.words[w]?.stage === 0), think = ids(THINK_TOPIC)[0];
    const item = wrong ? { kind: 'math', id: wrong, ...SKILLS.find(s => s.id === wrong).make(rng) } : word ? { kind: 'word', id: word } : makersOf(topic).length ? { kind: 'made', ...makeQuestion(topic, level, rng) }
      : LANGUAGE_TOPICS.includes(topic) ? { kind: 'language', ...makeLanguage(topic, level, rng, new Set()) } : think ? { kind: 'think', id: think, ...THINK.find(t => t.id === think).make(rng) } : null;
    return item && { ...miss({ ...item, given: undefined }, today), sample: true };
  }

  // ---------- How sure ----------
  // A guess: known only from "where to start", or right once. The same rule as in progressOf in core.js.
  const guessed = (state, r) => !!r.guess || !!state.placement.date && r.stage >= MASTERED && addDays(r.due, -[0, 3, 7, 14][r.stage]) <= state.placement.date;
  // sure: right again on a later day. looks: probably, not asked yet. learning: begun. null: nothing yet
  const how = (state, r) => !r ? null : r.stage < MASTERED ? 'learning' : guessed(state, r) ? 'looks' : 'sure';

  // ---------- The week, and what is weakest ----------
  const mistakes = ({ wrong = [], think, dict }) => [...new Set([...wrong, think && !think.ok && THINK_TOPIC[think.id], dict && dict.marks.includes(false) && SENTENCE_TOPIC[dict.id]].filter(t => t && Object.hasOwn(POINT_WORDS, t)))];
  function span(state, from, to) {
    const log = state.log.filter(e => e.date > from && e.date <= to && (e.seconds || e.of)), sum = key => log.reduce((n, e) => n + (e[key] ?? 0), 0), done = log.filter(e => e.done);
    return { days: new Set(done.map(e => e.date)).size, times: done.length, half: log.length - done.length, seconds: sum('seconds'), of: sum('of'), right: sum('right'), wrong: new Set(log.flatMap(mistakes)) };
  }
  // Listening and reading words are in no log and belong to no knowledge point. Here they get the same shape as the others, with an id of their own (EARS in parent.js).
  // hear: the last three stories together, less than half right. sounds: groups that went wrong twice in a row (low, see read-aloud.js), or three groups that were mostly wrong at the last try, because older records did not count.
  // The lane that owns listening may bring a function of its own: it only has to give this list.
  function ears({ spell: { heard, decode } }, store = {}) {
    const newest = table => Object.entries(table).sort((a, b) => a[1].date < b[1].date ? 1 : a[1].date > b[1].date ? -1 : 0), sum = (list, key) => list.reduce((n, [, r]) => n + r[key], 0), out = [];
    const three = newest(heard).slice(0, 3), right = sum(three, 'right'), of = sum(three, 'of');
    if (three.length === 3 && right * 2 < of) out.push({ id: 'hear', of, right, list: three.map(([id, r]) => ({ id, ...r })), stuck: right * 3 <= of });
    const wrong = newest(decode).filter(([, r]) => r.right < r.of), most = wrong.filter(([, r]) => r.right * 2 < r.of), bad = wrong.filter(x => x[1].low >= TWICE || most.length >= STUCK && most.includes(x));
    if (bad.length) out.push({ id: 'sounds', list: bad.map(([id, r]) => ({ id, ...r })), stuck: bad.length >= STUCK });
    return out.map(e => ({ ...e, ear: true, days: e.stuck ? STUCK : TWICE, times: e.list.length, last: e.list[0].date, asked: store[e.id] ?? [], lesson: null }));
  }
  // The same number of mistakes: numbers, sums, times and reading carry the rest, so they come before a small point of grammar
  const BASIC = ['Number Representation & Place Value', 'Addition & Subtraction', 'Multiplication & Division', 'Reading Comprehension'], OWN_BASIC = ['mt_19j_5AuuQI', 'mt_own_nearest', 'mt_w4wKFP3jud', 'mt_QB4qIGJIIj', 'mt_WZnwITSWr8']; // the last ones are not on the map
  const isBasic = ({ id, ear }) => !!ear || BASIC.includes(INDEX.byId[id]?.domain) || OWN_BASIC.includes(id);
  // A lesson that is about this, unless it was done in the last week
  function lessonFor(state, topic, today, lessons) {
    const slipped = id => SKILL_TOPIC[id] === topic && state.math[id]?.stage === 0 || THINK_TOPIC[id] === topic && state.log.findLast(e => e.think?.id === id)?.think.ok === false;
    return lessons.find(l => (l.helps.includes(topic) || l.helps.some(slipped)) && !state.lessons.some(d => d.id === l.id && d.date > addDays(today, -WEEK))) ?? null;
  }
  // A point that Today does not ask for two weeks (pausedPoints in core.js) needs a grown-up. back: the day it comes again.
  // helped: its lesson was done after the last mistake. On the day of that mistake only a second one counts: Today gives the lesson itself, and the mistake comes after it.
  // A point without a lesson leaves no trace when somebody helps, so it is on the first screen for one week. Helped ones go to the end, so that the first screen moves on
  function pauseOf(state, { id, last }, back, today, lessons) {
    const about = lessons.filter(l => l.helps.some(h => [h, SKILL_TOPIC[h], THINK_TOPIC[h]].includes(id))), done = state.lessons.filter(d => about.some(l => l.id === d.id));
    return { back, stuck: true, lesson: about.find(l => !done.some(d => d.id === l.id && d.date > addDays(today, -WEEK))) ?? about[0] ?? null,
      helped: about.length ? done.some(d => d.date > last) || done.filter(d => d.date === last).length > 1 : addDays(last, WEEK) <= today };
  }
  function build(state, store, today, lessons = []) {
    const paused = pausedPoints(state, today);
    const progress = progressOf(state), at = id => progress[id] ?? state.topics[id], sum = summary(state, today), last = addDays(today, -WEEK);
    const week = span(state, last, today), before = span(state, addDays(last, -WEEK), last), days = {}, now = {}; // now: mistakes this week
    for (const e of state.log) if (e.date > addDays(today, -2 * WEEK) && e.date <= today) for (const id of mistakes(e)) { (days[id] ??= new Set()).add(e.date); if (e.date > last) now[id] = (now[id] ?? 0) + 1; }
    const times = id => Math.max(now[id] ?? 0, (store[id] ?? []).filter(m => m.date > last && m.date <= today).length); // the log has a point once for each practice
    const weak = Object.entries(days).map(([id, set]) => ({ id, days: set.size, times: times(id), last: [...set].sort().at(-1), stuck: set.size >= STUCK || times(id) >= TWICE }))
      .filter(({ id, stuck }) => { const r = at(id); return paused.has(id) || r && (stuck ? r.stage < MASTERED : !r.stage); })
      .map(x => ({ ...x, asked: originals(state, store, x.id), lesson: lessonFor(state, x.id, today, lessons), ...(paused.has(x.id) && pauseOf(state, x, paused.get(x.id), today, lessons)) })).concat(ears(state, store))
      .sort((a, b) => !!a.helped - !!b.helped || b.stuck - a.stuck || b.days - a.days || b.times - a.times || isBasic(b) - isBasic(a) || (a.last < b.last ? 1 : a.last > b.last ? -1 : 0) || (INDEX.byId[a.id]?.level ?? 9) - (INDEX.byId[b.id]?.level ?? 9));
    const grown = sum.mastered;
    return { count: state.log.filter(e => e.done).length, week, before, weak, top: weak.find(w => !w.helped), grown, fixed: [...before.wrong].filter(id => !week.wrong.has(id) && at(id)?.stage >= 1 && !grown.includes(id)),
      looks: sum.maybe, progress };
  }

  // ---------- What "understood" means for the question on the card ----------
  // Only this question's own answer, or a line that names nothing at all. Never a fixed example (clips, pencils) from another question
  const DONE_PLAIN = '不看提示，能自己再做对一道同类的题，并说出是怎么想的。', DONE_LONG = 40;
  function doneFor(m) {
    if (!m) return null;
    const right = String(m.right ?? '').trim();
    return right && right.length <= DONE_LONG ? `不看提示，能自己答对这一道（${right}），并说出是怎么想的。` : DONE_PLAIN;
  }

  // ---------- What the next Today brings ----------
  // Made with a copy of the records, exactly as Today makes it. Its numbers are drawn again on the day, so this is the kind of question, not the question.
  function ahead(state, today) {
    const open = [state.session, state.parked.today].find(s => s?.door === 'today' && s.date === today), done = !open && state.log.some(e => e.date === today && e.day && e.done), day = done ? addDays(today, 1) : today;
    let items = open?.items.slice(open.pos), opened = open ? state.log[open.at]?.opened : null;
    if (!open) {
      const copy = structuredClone(state);
      Object.assign(copy, { session: null, parked: {} });
      startSession(copy, day, repeatable([...day].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 0x5bd1e995), 11)));
      items = copy.session.items; opened = copy.log.at(-1).opened;
    }
    const ids = [...new Set(items.filter(i => !i.example && !i.again && !SPELLING.KINDS.includes(i.kind) && !['lesson', 'writing'].includes(i.kind)).map(topicOf))].filter(t => t && Object.hasOwn(POINT_WORDS, t)), progress = progressOf(state), stage = id => (progress[id] ?? state.topics[id])?.stage;
    const fresh = ids.filter(id => opened?.includes(id)), wrong = ids.filter(id => stage(id) === 0 && !fresh.includes(id)), shown = id => items.find(i => !i.example && !['word', 'dict', 'read', 'short', 'lesson', 'writing', ...SPELLING.KINDS].includes(i.kind) && topicOf(i) === id), chief = [...fresh, ...wrong, ...ids].find(shown) ?? ids[0], item = shown(chief);
    return { tomorrow: done, lesson: items.find(i => i.kind === 'lesson')?.id ?? null, fresh, wrong, rest: ids.filter(id => !fresh.includes(id) && !wrong.includes(id)), text: items.find(i => i.kind === 'read')?.id ?? null, last: items.find(i => i.calm) ?? null, puzzles: items.filter(i => i.kind === 'challenge').length, chief, example: item ? miss({ ...item, given: undefined }, day) : null };
  }

  // ---------- What is still missing for the test ----------
  const AREAS = [
    ['数学', '数的大小和位值', ['Number Representation & Place Value', 'Counting & Cardinality', 'Algebra']], ['数学', '加减法', ['Addition & Subtraction']], ['数学', '乘除法', ['Multiplication & Division']], ['数学', '分数', ['Fractions']],
    ['数学', '钱、时间、测量', ['Measurement', 'Mathematical Thinking']], ['数学', '图形、图表、可能性', ['Geometry', 'Data & Statistics', 'Probability']],
    ['语言', '拼写', ['Spelling & Word Study', 'Phonics & Word Reading']], ['语言', '语法和标点', ['Grammar & Punctuation']], ['阅读', '阅读和词义', ['Reading Comprehension', 'Vocabulary']],
  ];
  // The points that began in the last four weeks. The log says so for Today
  const begunLately = (state, today) => new Set(state.log.filter(e => e.date > addDays(today, -MONTH) && e.date <= today).flatMap(e => e.opened ?? []));
  // Counts of knowledge points up to Year 3 that have questions here, the area with most left to do first. fresh: begun in the last four weeks. say: how it goes with those that were begun
  function areas(state, today) {
    const progress = progressOf(state), lately = begunLately(state, today);
    return AREAS.map(([paper, name, domains]) => {
      const ids = INDEX.topics.filter(t => domains.includes(t.domain) && t.level <= 3 && COVERED.has(t.id)).map(t => t.id), n = { sure: 0, looks: 0, learning: 0 };
      for (const id of ids) if (progress[id]) n[progress[id].stage < MASTERED ? 'learning' : proven(progress[id]) ? 'sure' : 'looks']++;
      const begun = n.sure + n.looks + n.learning, share = n.sure / ids.length, near = (n.sure + n.looks / 2 + n.learning / 4) / ids.length; // near: a guess counts half, one that is being learnt a quarter. Only for the order
      return { paper, name, all: ids.length, ...n, none: ids.length - n.sure - n.looks - n.learning, left: ids.length * (1 - near), fresh: ids.filter(id => lately.has(id) && progress[id]).length, share, near,
        say: !begun ? '还没开始学' : `学过 ${begun} 个，${n.sure === begun ? '都会了' : n.sure ? `会了 ${n.sure} 个` : n.looks > n.learning ? '应该会，还要再问' : '都还在练'}` };
    }).sort((a, b) => b.left - a.left);
  }
  // How far it goes until the test at the speed of the last four weeks. Counts what was begun, because the records do not say when something was learnt.
  // why: there is too little to say anything. Otherwise now and then: shares of all points. soon: how many were begun three months from now. parts: the same for each area
  function pace(state, today) {
    const list = areas(state, today), sum = key => list.reduce((n, a) => n + a[key], 0), all = sum('all'), begun = all - sum('none'), fresh = sum('fresh');
    const { days } = span(state, addDays(today, -MONTH), today), base = { all, begun, fresh, days }, first = state.log.find(e => e.kind === 'practice')?.date;
    if (!first || first > addDays(today, 1 - MONTH)) return { ...base, why: 'short' };
    if (days < FEW) return { ...base, why: 'few' };
    if (!fresh && begun < all) return { ...base, why: 'none' };
    const months = Math.max(0, (Date.UTC(TEST[0], TEST[1] - 1, 1) - Date.parse(today)) / 864e5 / MONTH);
    // Every area goes on at its own speed. What an area does not need any more goes to the others, as Today does it. short: how many of this area would not have come up by the test
    const own = list.map(a => Math.min(a.none, a.fresh * months)), sumOf = x => x.reduce((n, y) => n + y, 0), rest = sum('none') - sumOf(own), over = rest ? Math.min(1, (fresh * months - sumOf(own)) / rest) : 1;
    const parts = list.map((a, i) => ({ name: a.name, none: a.none, short: Math.round((a.none - own[i]) * (1 - over)) }));
    return { ...base, now: begun / all, then: Math.min(1, (begun + fresh * months) / all), months, soon: Math.min(all, begun + Math.round(fresh * SOON / MONTH)), parts };
  }
  // The last eight weeks, from the first practice on: how many days, and how many questions were right at once. Too few questions say nothing.
  function weeks(state, today) {
    const first = state.log.find(e => e.seconds || e.of)?.date;
    return !first ? [] : Array.from({ length: 8 }, (_, i) => addDays(today, -WEEK * (8 - i))).filter(d => addDays(d, WEEK) >= first).map(d => { const w = span(state, d, addDays(d, WEEK)); return { from: addDays(d, 1), days: w.days, of: w.of, right: w.right, share: w.of >= 10 ? w.right / w.of : null }; });
  }
  const monthsLeft = today => { const [y, m] = today.split('-').map(Number); return (TEST[0] - y) * 12 + TEST[1] - m; };

  // ---------- Five questions about one point ----------
  // Behind the button of the parent page. It goes through the same records as any practice. Its own place in state.session, so what waits behind the other doors stays there.
  // Reading and writing have doors of their own: then nothing is made, and the answer is that door.
  const SIZE = 5;
  function practise(state, topic, today, rng = Math.random) {
    if (topic === PLANNING) return 'write';
    const place = `help-${topic}`, items = [], level = kind => levelOf(state, { kind, id: topic });
    if (state.session?.date === today && state.session.door === place) return 'on';
    const waiting = state.parked[place];
    if (waiting?.date !== today) {
      const by = (table, records) => Object.keys(table).filter(id => table[id] === topic).sort((a, b) => (records[a]?.stage ?? 9) - (records[b]?.stage ?? 9));
      const early = r => !!r && !isDue(r, today); // not due yet: it can go down, not up
      const skills = SKILL_IDS.filter(id => SKILL_TOPIC[id] === topic || SKILL_ALSO[id]?.includes(topic)).sort((a, b) => (state.math[a]?.stage ?? 9) - (state.math[b]?.stage ?? 9));
      const words = by(WORD_TOPIC, state.words).filter(w => state.words[w]?.stage === 0), english = LANGUAGE_TOPICS.includes(topic), other = english || makersOf(topic).length;
      for (const id of (words.length || other ? words : by(WORD_TOPIC, state.words)).slice(0, other ? 3 : SIZE)) items.push({ kind: 'word', id, fill: early(state.words[id]), last: true });
      const { make } = SKILLS.find(s => s.id === skills[0]) ?? {};
      for (let i = 0; make && i < SIZE; i++) {
        let q; do q = make(rng); while (items.some(x => x.text === q.text));
        items.push({ kind: 'math', id: skills[0], fill: i !== 1 || early(state.math[skills[0]]), ...(i && { last: true }), ...q }); // two right in a row count once, as in Today
      }
      const said = new Set(), kind = english ? 'language' : 'made', had = items.length;
      for (let i = 0; !make && other && items.length < SIZE && i < 30; i++) {
        const q = english ? makeLanguage(topic, level(kind), rng, new Set([...said, ...(i < 15 ? state.said : [])])) : makeQuestion(topic, level(kind), rng);
        if (!q || !english && i < 25 && items.some(x => x.text === q.text && x.picture === q.picture)) continue;
        for (const k of q.keys ?? []) said.add(k);
        items.push({ kind, id: topic, fill: items.length > had || early(state.topics[topic]), ...q });
      }
      const think = THINK_IDS.find(id => THINK_TOPIC[id] === topic);
      if (!items.length && think) items.push({ kind: 'think', id: think, ...THINK.find(t => t.id === think).make(rng) });
      if (!items.length) return 'reading';
      state.said = [...state.said, ...said].slice(-40);
    }
    if (state.session) state.parked[state.session.door] = state.session;
    delete state.parked[place];
    if (waiting?.date === today) { state.session = waiting; return 'on'; }
    state.log.push({ date: today, seconds: 0, done: false, kind: 'practice', door: { word: 'listen', language: 'language' }[items[0].kind] ?? 'maths' });
    state.session = { date: today, door: place, kind: 'practice', pos: 0, items, at: state.log.length - 1 };
    return 'on';
  }

  return { ENOUGH, MOST, ROOM, OTHERS, otherOf, isKept, miss, misses, keep, bare, clean, take, originals, sample, how, ears, build, areas, pace, weeks, monthsLeft, practise, ahead, doneFor, DONE_PLAIN };
})();

if (typeof module !== 'undefined') module.exports = REPORT;
