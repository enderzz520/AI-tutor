// The parent page. In Chinese, and only for grown-ups. What its buttons do is in app.js.
const byId = (list, id) => list.find(x => x.id === id);
const english = id => `<span lang="en">${INDEX.byId[id].name}</span>`;
const topicName = id => ON_MAP.has(id) ? `<b>${english(id)}</b>：${INDEX.byId[id].zh}` : makersOf(id).length ? `带图题「${makersOf(id)[0].name}」` : `语言题「${LANGUAGE_KINDS.find(k => k.topics.includes(id)).name}」`;
const ASKS = { find: '直接找', infer: '推一推', order: '事情的先后', feel: '人物的心情', word: '词的意思', main: '全文主要讲什么', struct: '标题和图表的用处', craft: '作者为什么这样写', compare: '比两处内容' };
const SESSIONS = { check: '找起点', reading: 'Today：阅读日', language: 'Today：语言日', practice: '练习' }, BEHIND = { maths: '带图数学', challenge: '挑战题', reading: '阅读', language: '语言', listen: '听写', write: '写作', exam: '小考' };

// This week, next and stuck, from the same records as the map
function progressText() {
  if (!Object.keys(progressOf(state)).length) return '<p>还没有记录。先让孩子做几题，这里会写会了什么、下一步学什么。</p>';
  const { mastered, next, stuck } = summary(state, today());
  const list = (title, ids, line, none) => `<section><h3>${title}</h3>${ids.length ? `<ul>${ids.slice(0, 3).map(x => `<li>${line(x)}</li>`).join('')}</ul>${ids.length > 3 ? `<p>还有 ${ids.length - 3} 个，见星图。</p>` : ''}` : `<p>${none}</p>`}</section>`;
  const why = x => `${x.why.map(w => w.id ? english(w.id) : w.text).join('')}。${x.leadsTo ? `后面有 ${x.leadsTo} 个要用到它。` : ''}`;
  const maths = mathsYear(state, today()), names = ids => ids.map(id => `<b>${english(id)}</b>`).join('、');
  const year = !maths ? '' : `<p class="year">数学现在主要在 ${maths.main ? `Year ${maths.main}` : 'Foundation'} 的内容。${maths.up.length ? `最近两周升上 Year 4 的：${names(maths.up)}。` : '最近两周没有升上 Year 4 的。'}${maths.next ? `接下来开 ${names([maths.next])}${maths.left ? `，还有 ${maths.left} 个前面的要先学牢` : ''}。` : '有题的都开过了。'}</p>`;
  return `${year}<div class="now">${list('这周新会的', mastered, topicName, '这周还没有新掌握的。隔几天复习还答对，才算会了。')
    + list('下一步', next, x => `${topicName(x.id)}<br><small>${why(x)}</small>`, '现在没有新的可以开，先把正在学的学会。')
    + list('卡住的', stuck, id => `${topicName(id)}<br><small>两周里有 3 天以上做错，大人可以一起看看。</small>`, '没有。')}</div>`;
}

// What "where to start" found. Children who did the check-up before it keep that result.
function startText() {
  const p = state.placement, names = list => list.map(x => `「${x}」`).join('、'), groups = p.groupsNotYet.map(g => WORD_GROUPS[g][0]), got = Object.entries(p.lines);
  const note = '<p>这一步是在找起点。先不说对不对。</p>';
  if (!p.done) return note + (got.length ? '<p>还没做完，下次从停下的地方接着做。</p>' : '<p>还没有做。头两天的 Today 就是找起点。</p>');
  const words = `<li>拼写：${got.length ? '大约' : ''}会 ${got.length ? p.group : p.group - groups.length} 组。${groups.length ? `从「${groups[0]}」这一组开始练。还不会的是${names(groups)}。` : '问到的词全都会。'}</li>`;
  if (!got.length) {
    const skill = p.notYet.length ? byId(SKILLS, p.notYet[0]).name : null;
    return note + `<p>${p.date} ${state.log.some(e => e.kind === 'check' && e.done) ? '完成' : '停在一半，已经答过的都算'}（以前的摸底）。</p><ul><li>算术：会 ${p.skill - p.notYet.length} 项。${skill ? `从「${skill}」开始练。还不会的是${names(p.notYet.map(id => byId(SKILLS, id).name))}。` : '问到的题全都会。'}</li>${words}</ul>`;
  }
  const says = (id, [second, other]) => ['find', 'infer'].includes(id) ? second ? other ? '两题都对' : '第 2 档对，第 3 档还不会' : other ? '第 1 档对，第 2 档还不会' : '两题都还不会，大人可以陪着读几篇'
    : second ? other ? '从第 3 档开始，过几天再查一次' : '从第 3 档开始，先看一道做好的' : other ? '从第 2 档开始，先看一道做好的' : '从第 1 档开始，大人可以陪着做几题';
  return note + `<p>${p.date} 完成。每样只问 2 题，拼写只问 4 个词，是大概的起点，头 5 次练习会再调。</p><ul>${got.map(([id, l]) => `<li>${START_LINES[id].name}：${says(id, l.got)}。</li>`).join('')}${words}</ul>`;
}

// The challenge questions, by how each kind went last time
function challengeText() {
  const { level, kinds } = state.challenge, done = Object.keys(kinds).length;
  const row = (title, how) => { const names = CHALLENGES.filter(k => kinds[k.id]?.how === how).map(k => k.name); return `<li><b>${title}</b>（${names.length} 种）${names.length ? `：${names.join('、')}` : ''}</li>`; };
  return done ? `<p>一共 24 种，做过 ${done} 种。现在出到 ${'★'.repeat(level)}，最难是 ★★★。</p><ul>${row('自己会', 'alone')}${row('有帮助才会', 'help')}${row('还不会', 'not')}</ul>` : '<p>还没有做过。</p>';
}

const openBlocks = new Set(); // stays open when the page is drawn again
const block = (id, title, note, text) => `<details class="block ${id}" data-block="${id}" ${openBlocks.has(id) ? 'open' : ''}><summary><h2>${title}</h2><span>${note}</span></summary><div>${text}</div></details>`;

function parentView() {
  const { log, reading, placement } = state, table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const last = (key, line) => {
    const items = log.filter(e => e[key]).slice(-6).reverse();
    return items.length ? `<ul>${items.map(e => `<li>${e.date}：${line(e[key], e)}</li>`).join('')}</ul>` : '<p>还没有做过。</p>';
  };
  const minutes = seconds => Math.max(1, Math.round(seconds / 60)), week = log.filter(e => e.date > addDays(today(), -7) && e.seconds);
  const status = (r, id) => { const base = !r ? '还没学' : r.stage === KNOWN ? '会了' : r.stage ? '在练' : '在练，上次做错', note = id && freshNote(state, 'math', id); return note ? `${base}，${note}` : base; };
  const count = own => { const good = own.filter(r => r.stage >= MASTERED).length; return own.length ? [good && `会了 ${good} 项`, own.length > good && `在练 ${own.length - good} 项`].filter(Boolean).join('，') : '还没做过'; };
  const kinds = (list, kind) => `<ul class="skills">${list.map(k => {
    const notes = [...new Set(k.topics)].flatMap(id => { const note = freshNote(state, kind, id); return note ? [`${topicName(id)}：${note}`] : []; });
    return `<li><span>${k.name}</span><span>${count(k.topics.map(id => state.topics[id]).filter(Boolean))}</span>${notes.length ? `<small>${notes.join('；')}</small>` : ''}</li>`;
  }).join('')}</ul>`;
  const allKnown = (ids, records) => ids.every(id => records[id] && records[id].stage === KNOWN);
  const top = '<p class="top">已经到顶，需要加新内容。</p>';
  const wrongWords = WORD_IDS.filter(w => state.words[w] && state.words[w].stage === 0), words = f => WORD_IDS.filter(w => f(state.words[w])).length;
  const texts = Object.entries(reading.texts).sort((a, b) => a[1].date < b[1].date ? 1 : -1), saved = savedCopies();
  return `<div class="parent" lang="zh-CN">
    <header ${scene()}><h1>家长页</h1>${art('hero-' + hero)}<button data-do="home">返回</button></header>
    ${broken ? '<p class="warn">这台设备上的旧记录读不出来，原文已另存，没有删除。如果有备份，请在最下面粘贴恢复。</p>' : ''}
    ${saveFailed ? '<p class="warn">浏览器不让保存记录。请检查是否开了无痕浏览，或存储空间是否已满。</p>' : ''}
    ${inkFailed ? '<p class="warn">孩子刚写的字没能存下来，现在只在这个打开着的网页里。先不要关掉，请在下面「写作」里存成图片，再看看存储空间是不是满了。</p>' : ''}
    <section class="week">
      <p class="counts"><span>这周练了 <b>${week.length}</b> 次</span><span>一共 <b>${week.length ? minutes(week.reduce((n, e) => n + e.seconds, 0)) : 0}</b> 分钟</span></p>
      <h2>学到哪了</h2>${progressText()}
      <button class="go" data-do="map">打开星图</button>
    </section>
    ${block('maths', '数学', '算术、思考题、挑战题、带图题', `
      <h3>算术</h3>${allKnown(SKILL_IDS, state.math) ? top : ''}
      <ul class="skills">${SKILLS.map(s => `<li><span>${s.name}</span><span>${status(state.math[s.id], s.id)}</span></li>`).join('')}</ul>
      <h3>思考题</h3>
      ${state.think.help.map(id => `<p class="warn">「${byId(THINK, id).name}」这一类需要大人一起看。</p>`).join('')}
      ${last('think', (t, e) => `${byId(THINK, t.id).name}，${t.ok ? '做对' : '做错'}${freshNote(state, 'think', t.id) && e === log.findLast(x => x.think?.id === t.id) ? `，${freshNote(state, 'think', t.id)}` : ''}`)}
      <h3>挑战题</h3>${challengeText()}
      <h3>带图题</h3>${kinds(MAKERS, 'made')}`)}
    ${block('lessons', '小课', state.lessons.length ? `上过 ${new Set(state.lessons.map(l => l.id)).size} 节，共 ${LESSONS.length} 节` : '还没有上过', lessonsParent(table))}
    ${block('language', '语言', '找错词、动词、标点、连词、引号等 30 类', kinds(LANGUAGE_KINDS, 'language'))}
    ${block('reading', '阅读', texts.length ? `读过 ${texts.length} 篇，共 ${Object.keys(TEXTS).length} 篇` : '还没有读过', `
      <p>现在读第 ${reading.level} 档，共 4 档。第 4 档大约是 Year 4 的程度：第 3 档连着两篇读得好才会开，读不好会退回第 3 档。只数第一次就答对的。</p>
      ${reading.now ? `<p>还没读完：<b lang="en">${TEXTS[reading.now.id][2]}</b>，下次接着做第 ${reading.now.got.length + (reading.now.missed === undefined ? 1 : 0)} 题。</p>` : ''}
      ${texts.length ? table(['日期', '短文', '第一次就对', '答错的问题'], texts.map(([id, t]) => [t.date, `<span lang="en">${TEXTS[id][2]}</span>`, `${t.right} / ${t.of} 题`, t.missed.map(k => ASKS[k] ?? '其他').join('、') || '没有'])) : ''}`)}
    ${block('spelling', '拼写和听写', `会了 ${words(r => r && r.stage === KNOWN)} 个词`, `
      <h3>拼写</h3>${allKnown(WORD_IDS, state.words) ? top : ''}
      <p>会了 ${words(r => r && r.stage === KNOWN)} 个，在练 ${words(r => r && r.stage < KNOWN)} 个，还没学 ${words(r => !r)} 个。${wrongWords.length ? `上次写错：${wrongWords.join('、')}。` : ''}</p>
      <h3>听写整句</h3>${SENTENCE_IDS.every(id => state.dict.records[id]?.ok) ? top : `<p>现在在第 ${state.dict.level} 级，共 3 级。</p>`}
      ${last('dict', d => d.marks.every(Boolean) ? '全对' : ['单词', '大写', '标点'].filter((_, i) => !d.marks[i]).join('、') + '有错')}`)}
    ${block('writing', '写作', state.writing.some(p => p.date) ? `写完 ${state.writing.filter(p => p.date).length} 篇` : state.writing.length ? '正在写第一篇' : '还没有写过', writingParent())}
    ${block('exam', '小考', examNote(), examParent())}
    ${block('log', '最近的练习', log.length ? `最近一次 ${log.at(-1).date}` : '还没有练习记录', log.length ? table(['日期', '内容', '用时', '结果'],
      log.slice(-12).reverse().map(e => [e.date, e.door ? BEHIND[e.door] : SESSIONS[e.day ?? e.kind], `${minutes(e.seconds)} 分钟`, e.done ? '做完' : '没做完'])) : '')}
    ${block('backup', '备份和恢复', '建议每周备份一次', `
      <h3>备份</h3>
      <p>记录只存在这台设备的浏览器里。建议每周复制一次，存到备忘录。</p>
      <button data-do="copy">复制备份</button>
      <label>备份内容<textarea id="backup" readonly>${exportBackup(state)}</textarea></label>
      <p role="status" id="copied"></p>
      <h3>恢复</h3>
      <label>把备份内容粘贴到这里<textarea id="paste" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea></label>
      ${saved.map(k => `<button data-saved="${k}">放入 ${k.slice(SAVED.length)} 另存的记录</button>`).join('')}
      <button data-do="restore">粘贴恢复</button>
      <p role="status" id="restored"></p>`)}
    ${block('start', '找起点', placement.done ? `${placement.date} 完成` : '还没做完', `
      ${startText()}
      <h3>重新找起点</h3>
      <p>从头找一次，分两天做。现在的记录会先自动另存，之后可以在上面「恢复」里放回来。</p>
      <button data-do="restart">重新找起点</button>
      <p role="status" id="restarted"></p>`)}</div>`;
}
