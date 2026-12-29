// The monthly test next to the daily practice: when it comes, what it changes in the records, its card on the home page and its part of the parent page.
// The test itself is on exam.html (exam.js, exam-page.js). Its records are in state.exam. Only this file moves the results into the practice.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./core.js'), { EXAM: require('./exam.js') }, require('./topics.js'));

const EXAM_BOOK = (() => {
  const PRACTISE_FIRST = 3, WAIT = 28, LATER = 7, AGAIN = 3; // days: practised before the first test, from one test to the next, when put off, and until something wrong is asked again
  // The day the next test comes. null: not known yet
  function due({ exam: { tests }, placement, log }) {
    const last = tests.at(-1);
    if (last) return addDays(EXAM.PARTS.map(p => last.parts[p].date ?? last.began).sort().at(-1), WAIT);
    if (!placement.done) return null;
    const days = [...new Set(log.filter(e => e.done && e.kind === 'practice' && e.date > (placement.date ?? '')).map(e => e.date))].sort();
    return days.length < PRACTISE_FIRST ? null : addDays(days[PRACTISE_FIRST - 1], 1);
  }
  // On the home page now?
  function isOn(state, today) {
    const { exam } = state, day = due(state);
    return !(exam.later > today) && Boolean(EXAM.open(exam) || exam.open || day && day <= today);
  }
  const putOff = (state, today) => { Object.assign(state.exam, { open: false, later: addDays(today, LATER) }); };
  const bringOn = state => { Object.assign(state.exam, { open: true, later: null }); };

  // Papers that were handed in go into the practice, once. A point with something wrong is asked again in a few days. All right counts as one right answer.
  // Reading has many questions about one point, so there the rule of the short texts holds (GOOD_TEXT in core.js).
  function note(state) {
    let changed = false;
    for (const { parts } of state.exam.tests) for (const part of EXAM.PARTS) {
      const p = parts[part], wrong = [];
      if (!p.done || p.noted) continue;
      const puzzle = m => CHALLENGES.some(k => k.id === m.id); // the challenge questions have a record for each kind, not for each point
      for (const { id, right } of p.marks.filter(puzzle)) recordChallenge(state, { id, ok: right }, p.date);
      const points = p.marks.filter(m => !puzzle(m));
      for (const topic of new Set(points.map(m => m.topic))) {
        if (!COVERED.has(topic) && !makersOf(topic).length) continue; // no questions about it in the practice
        const own = points.filter(m => m.topic === topic), good = own.filter(m => m.right).length / own.length >= (part === 'reading' ? GOOD_TEXT : 1);
        const old = state.topics[topic], r = old ?? { level: levelOf(state, { kind: part === 'language' ? part : 'made', id: topic }), run: 0 }, again = addDays(p.date, AGAIN);
        if (!good) { wrong.push(topic); state.topics[topic] = { ...r, stage: 0, due: old?.stage === 0 && old.due < again ? old.due : again }; }
        else if (!old || isDue(old, p.date)) state.topics[topic] = { ...r, ...after(old, p.date) };
      }
      state.log.push({ date: p.date, seconds: p.seconds, done: true, kind: 'practice', door: 'exam', ...(wrong.length && { wrong }) });
      p.noted = changed = true;
    }
    return changed;
  }

  // What to work on, for the last test: at most two groups with more than two questions, the weakest first. Kinds with one or two questions are only listed.
  function advice(score) {
    const groups = [...score.areas.map(a => ({ part: a.part, name: a.area, right: a.right, of: a.of, expected: a.expected, has: m => m.part === a.part && m.area === a.area })),
      ...score.kinds.filter(k => k.part === 'reading').map(k => ({ part: k.part, name: k.name, right: k.right, of: k.of, has: m => m.part === k.part && m.id === k.id }))];
    // With harder questions fewer are right, and that is no gap: there an area counts when it is one question or more below what fits the rest of the paper
    return groups.filter(g => g.of > 2 && g.right / g.of < GOOD_TEXT && !(g.right > g.expected - 1)).sort((a, b) => a.right / a.of - b.right / b.of).slice(0, 2).map(({ expected, ...g }) => g);
  }
  return { due, isOn, putOff, bringOn, note, advice };
})();

// ---------- The home page ----------
const EXAM_NAMES = { maths: ['Maths', '数学'], language: ['Language', '语言'], reading: ['Reading', '阅读'] };
function examCard() {
  if (!EXAM_BOOK.isOn(state, today())) return '';
  // Before Today it waits, out of sight. Not when a grown-up said now, and not a paper that is half done
  const test = EXAM.open(state.exam), begun = test ? EXAM.PARTS.some(p => !test.parts[p].done && test.parts[p].given.some(g => g !== null)) : state.exam.open;
  if (homePlan().first && !begun) return '';
  const did = p => test?.parts[p].done, count = EXAM.PARTS.filter(did).length, enough = EXAM.PARTS.some(p => test?.parts[p].date === today());
  return `<button class="exam-card" data-do="exam"><span><b>Three short tests</b><small>${enough ? 'One is done today. The next one is for tomorrow.' : count ? `${count} of 3 done. ${homePlan().first ? 'After Today, do the next one.' : 'Now do the next one.'}` : `${homePlan().first ? 'After Today, do one.' : 'Now do one.'} Take your time.`}</small></span>
    <span class="papers">${EXAM.PARTS.map(p => `<span class="${did(p) ? 'did' : ''}">${did(p) ? '<i role="img" aria-label="done">✓</i> ' : ''}${EXAM_NAMES[p][0]}</span>`).join('')}</span></button>`;
}

// ---------- The parent page ----------
const examEscape = text => text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const EXAM_SAYS = { up: '进步', down: '比上次少', same: '差不多' }, EXAM_ROUTES = { easy: '后 10 题出浅一些的', middle: '后 10 题出一样难的', hard: '后 10 题出更难的' };
const examSay = c => !c ? '题型改过，不能比' : [c.maths && `数学：${EXAM_SAYS[c.maths.say]}`, c.parts.length && `${c.maths ? `${c.parts.map(p => EXAM_NAMES[p.part][1]).join('和')}：` : ''}${EXAM_SAYS[c.total.say]}`].filter(Boolean).join('<br>');
// What the maths score means, for a grown-up who sees it for the first time
const EXAM_RULER = `<details><summary>数学难度分怎么看</summary><div><p>数学卷前 6 题人人一样难，用来探底。前 6 题对 0 到 2 题，后 10 题就浅一些；对 3 到 4 题，一样难；对 5 到 6 题，更难。所以只看对了几题不公平：出了难题，对得少也可能更好。</p>
    <p>难度分把题的难度也算进去，0 到 100 分。30 分：最浅的一档能对一半。50 分：中间一档能对一半。70 分：三年级较难的一档能对一半。90 分：超过三年级的挑战题能对一半。</p>
    <p>以前的卷也用同一把尺子重新算过，每个月都能直接比。每次都有 7 分左右的碰巧，差到 ${EXAM.MOVED} 分才写进步或比上次少。看三四次连起来的走向最可靠。这是这个应用自己的分，不是全国考试的分，也不是年级排名。</p></div></details>`;
function examParent() {
  const { exam } = state, now = today(), test = EXAM.open(exam), on = EXAM_BOOK.isOn(state, now), day = EXAM_BOOK.due(state);
  const when = on ? `首页上${homePlan().first ? '做完 Today 就会有' : '已经有'}小考的卡片，三张卷做完了 ${test ? EXAM.PARTS.filter(p => test.parts[p].done).length : 0} 张。`
    : exam.later > now ? `推迟了，${exam.later} 再出现。` : day ? `下一次 ${day} 出现在首页。` : '第一次在找起点做完、又练过 3 天以后出现。';
  const scores = exam.tests.map(t => ({ t, score: EXAM.score(t) })).filter(x => x.score.of);
  return `<p>${when}</p><p>每次三张小卷：数学、语言、阅读，一天最多做一张，每张大约 ${EXAM.MINUTES} 分钟。不强迫，Today 照常能做。</p>
    ${on ? '<button data-do="examLater">推迟一周</button>' : '<button data-do="examNow">现在就开</button>'}
    ${scores.length ? examNews(scores) + examTable(scores) : ''}`;
}
const examList = marks => `<ul>${marks.map(m => `<li>${EXAM_NAMES[m.part][1]}第 ${m.n + 1} 题：<span lang="en">${examEscape(m.ask)}</span><br><small>${m.skipped ? '没做' : `答的是 <span lang="en">${examEscape(m.said)}</span>`}。对的是 <span lang="en">${examEscape(m.answer)}</span></small></li>`).join('')}</ul>
  ${EXAM.PARTS.filter(p => marks.some(m => m.part === p)).map(p => `<button data-do="examSee" data-see="${marks[0].test}-${p}-${marks.filter(m => m.part === p).map(m => m.n).join('.')}">看${EXAM_NAMES[p][1]}原题和讲解</button>`).join('')}`;
// The last test in a few plain sentences. A tap opens the questions.
function examNews(scores) {
  const { t, score } = scores.at(-1), before = scores.at(-2), c = before && EXAM.compare(before.score, score), weak = EXAM_BOOK.advice(score);
  const wrong = score.parts.flatMap(({ part }) => t.parts[part].marks.map((m, n) => ({ ...m, part, n, test: state.exam.tests.indexOf(t), area: EXAM.placeOf(part, m.id)?.area }))).filter(m => !m.right);
  const rest = wrong.filter(m => !weak.some(g => g.has(m))), names = [...new Set(rest.map(m => EXAM.placeOf(m.part, m.id)?.name ?? m.id))];
  const fold = (title, marks) => `<details><summary>${title}</summary><div>${examList(marks)}</div></details>`;
  const maths = score.maths && `<p>数学难度分 <b>${score.maths.score}</b>（满 100）${EXAM_ROUTES[score.maths.path] ? `，前 6 题以后，${EXAM_ROUTES[score.maths.path]}` : ''}。${!c?.maths ? '' : { up: `上次 ${c.maths.before}，看起来有进步。`, same: `上次 ${c.maths.before}，差不多，这点差别可能是碰巧。`, down: `上次 ${c.maths.before}，这次低一些。可能有地方忘了，也可能是那天状态不好。` }[c.maths.say]}</p>${EXAM_RULER}`;
  const others = c?.maths ? `${c.parts.map(p => EXAM_NAMES[p.part][1]).join('和')}` : '';
  const than = !before ? '这是第一次，还没有可以比的。' : !c ? '题型改过，不能和上次比。' : !c.parts.length ? '' : { up: `${others}比上次多对 ${c.total.now - c.total.before} 题，看起来有进步。`, same: `${others}和上次差不多。`, down: `${others || '同样的卷，'}比上次少对 ${c.total.before - c.total.now} 题。可能有地方忘了，也可能是那天状态不好。` }[c.total.say];
  return `<h3>最近一次</h3><p>${score.parts.length < 3 ? `做完了 ${score.parts.length} 张卷，` : ''}${score.of} 题对了 ${score.right} 题。${than}</p>
    ${maths || ''}
    ${weak.length ? `<p>最值得先补的是${weak.map(g => `${EXAM_NAMES[g.part][1]}「${g.name}」`).join('和')}。题不多，先当作提醒。</p>${weak.map(g => fold(`${EXAM_NAMES[g.part][1]}「${g.name}」：${g.of} 题对了 ${g.right} 题`, wrong.filter(g.has))).join('')}` : '<p>没有哪一类明显要补。</p>'}
    ${rest.length ? `<p>另外还错了这几类，有的只有一两题，先不下结论。</p>${fold(names.map(x => `「${x}」`).join(''), rest)}` : ''}
    ${wrong.length ? '<p>错的知识点，过几天会在 Today 里换新题再练。</p>' : ''}`;
}
function examTable(scores) {
  const maths = (s, old) => s?.maths ? `<b>${s.maths.score}</b> 分${old?.maths ? `<br><small>上次 ${old.maths.score}</small>` : ''}<br><small>对 ${s.parts.find(x => x.part === 'maths').right} / 16${s.maths.path === 'hard' ? '，题更难' : s.maths.path === 'easy' ? '，题浅一些' : ''}</small>` : '还没做';
  const cell = (now, old) => now ? `${now.right} / ${now.of}${old ? `<br><small>上次 ${old.right}</small>` : ''}` : '还没做';
  const rows = scores.map(({ t, score }, i) => {
    const before = scores[i - 1]?.score, of = (s, p) => s?.parts.find(x => x.part === p), last = EXAM.PARTS.map(p => t.parts[p].date).filter(Boolean).sort();
    return `<tr><td>${last[0]}${last.at(-1) > last[0] ? `<br><small>到 ${last.at(-1).slice(5)}</small>` : ''}</td>${EXAM.PARTS.map(p => `<td>${p === 'maths' ? maths(score, before) : cell(of(score, p), of(before, p))}</td>`).join('')}<td>${before ? examSay(EXAM.compare(before, score)) : ''}</td></tr>`;
  });
  return `<h3>每一次</h3><table><thead><tr>${['日期', ...EXAM.PARTS.map(p => p === 'maths' ? '数学难度分' : EXAM_NAMES[p][1]), '和上次比'].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.reverse().join('')}</tbody></table>
    <p><small>语言和阅读每次的题型和难度一样，题目不一样。数学后 10 题看前 6 题的情况出，所以比难度分。差几题多半是碰巧，差得够多才写进步或比上次少。</small></p>`;
}
const examNote = () => { const n = state.exam.tests.filter(t => EXAM.PARTS.every(p => t.parts[p].done)).length; return EXAM.open(state.exam) ? '正在做' : n ? `做过 ${n} 次` : '还没有做过'; };

const examActions = {
  exam() { if (!EXAM.open(state.exam)) EXAM_BOOK.bringOn(state); location.href = 'exam.html'; },
  examNow() { EXAM_BOOK.bringOn(state); },
  examLater() { EXAM_BOOK.putOff(state, today()); },
  examSee({ see }) { grownup(true); location.href = `exam.html#${see}`; },
};
// Coming back from the test with the Back button can bring an old copy of the page. It must not write over the new answers.
if (typeof module === 'undefined') addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

if (typeof module !== 'undefined') module.exports = EXAM_BOOK;
