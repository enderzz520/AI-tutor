// The parent page. In Chinese, and only for grown-ups. What it says is worked out in report.js, the words for each point are in points.js, the backup is in backup.js.
const byId = (list, id) => list.find(x => x.id === id);
// Listening and reading words are no knowledge points: report.js finds them in the records (ears)
const EARS = {
  hear: { name: '听故事，听完答得出', ask: '「刚才讲的是谁？先发生了什么？后来呢？」', english: 'first, then, in the end', done: '换一篇没听过的，听完 3 题里答对 2 题以上。', part: 'hear', go: '陪孩子听一篇', help: '您念一小段英文故事，念两三句就停下来问，答不出就把那两三句再念一遍。' },
  sounds: { name: '看着字母读出音', ask: '「这几个字母合起来是什么音？把整个词连起来念给我听。」', english: 'These letters make one sound.', done: '过两天换几个没见过的词，不用提醒也念得出来。', part: 'decode', go: '陪孩子读一组词', help: '一次只练一组。把有这个音的词写在纸上，孩子指着字母，一个音一个音地念，再连起来念。' },
};
const POINT = id => POINT_WORDS[id] ?? EARS[id];
const english = id => INDEX.byId[id] ? ` <span lang="en">${INDEX.byId[id].name}</span>` : '';
const topicName = id => POINT(id)?.name ?? INDEX.byId[id]?.zh ?? '其他';
const ASKS = { find: '直接找', infer: '推一推', order: '事情的先后', feel: '人物的心情', word: '词的意思', main: '全文主要讲什么', struct: '标题和图表的用处', craft: '作者为什么这样写', compare: '比两处内容' };
const SESSIONS = { check: '找起点', reading: 'Today：阅读日', language: 'Today：语言日', practice: '练习' }, BEHIND = { maths: '带图数学', challenge: '挑战题', reading: '阅读', language: '语言', listen: '听写', write: '写作', exam: '小考' };

const safe = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const names = ids => ids.map(id => `「${topicName(id)}」`).join('');

// ---------- The first screen: how the week went, what is weakest, and ten minutes at the weekend ----------
const parentActions = {
  // Five questions about one point, for the child to do next to the grown-up. Reading and writing have their own doors.
  practise({ topic }) {
    if (typeof LANGUAGE_3 === 'undefined' || typeof READING === 'undefined') { location.reload(); return; } // one of them did not arrive
    stepShown = cheer = null;
    const to = REPORT.practise(state, topic, today());
    if (to === 'write') openWriting();
    else if (to === 'reading') actions.start({ door: 'reading' });
    else { enterQuestion(); fetchClips(); }
  },
};
// One question that went wrong, with what it asks in Chinese (parent-asks.js), what the child gave and what is right. topic: its knowledge point
const gist = (m, topic) => { const { zh } = QUESTION_WORDS.of(topic, m.ask); return topic && zh ? `<p class="gist"><small>大意</small> ${safe(zh)}</p>` : ''; };
// The sentence in the text that proves the answer, and what it says in Chinese, for a grown-up who reads little English. A question to put things in order has none.
const answerLine = ask => {
  const title = /^《(.+?)》/.exec(ask)?.[1], text = title && typeof READING !== 'undefined' && READING.TEXTS.find(t => t.title === title), line = text && READING.lineOf(text.id, ask.replace(/^《.+?》/, ''));
  return line ? `<p class="answer-line"><small>答案在哪一句</small> <span lang="en">${safe(line.s)}</span></p><p class="gist say-zh"><small>这一句的意思</small> ${safe(line.zh)}</p>` : '';
};
const missed = (m, topic) => `<div class="missed"><p class="q" lang="en">${safe(m.ask)}</p>${gist(m, topic)}${answerLine(m.ask)}${m.sample ? '' : passage(m.ask)}${m.among ? `<p><small>选项</small> <span lang="en">${safe(m.among)}</span></p>` : ''}${m.pic ? `<div class="drawing">${m.pic}</div>` : m.drawn ? '<p><small>（这题有图，图没有放进备份。）</small></p>' : m.test ? '<p><small>（小考里的题。原题和图在下面「更多」的「小考」里看。）</small></p>' : ''}
  <p class="gave">${m.sample ? '' : `<span><small>孩子的答案</small> ${m.saidPic ? `<span class="drawing small">${m.saidPic}</span>` : m.said ? `<b lang="en">${safe(m.said)}</b>` : '写在屏幕上的，没有存下来'}</span>`}<span><small>对的答案</small> ${m.rightPic ? `<span class="drawing small">${m.rightPic}</span>` : `<b class="right" lang="en">${safe(m.right)}</b>`}</span></p></div>`;
// The short text that a question is about, so that the child can point to the sentence
function passage(ask) {
  const title = /^《(.+?)》/.exec(ask)?.[1], text = title && typeof READING !== 'undefined' && READING.TEXTS.find(t => t.title === title);
  return text ? `<details class="passage"><summary>先看短文</summary><div lang="en">${text.body.filter(([as]) => as !== 'title').map(([, ...s]) => `<p>${s.map(safe).join(' ')}</p>`).join('')}</div></details>` : '';
}
const ofReading = id => INDEX.byId[id]?.domain === 'Reading Comprehension' || READING_ONLY.includes(id);
const helpButton = w => w.lesson ? `<button class="go" data-do="lesson" data-lesson="${w.lesson.id}">上小课「${w.lesson.zh}」</button>` : `<button class="go" data-do="practise" data-topic="${w.id}">${ofReading(w.id) ? '一起读一篇短文' : w.id === PLANNING ? '去写作' : '让孩子做几题这一种'}</button>`;
// While a point rests, more questions of the same kind would only be wrong again: its lesson, a text to read together, or just the thing to ask
const pauseButton = w => w.back && (w.helped || !w.lesson && !ofReading(w.id) && w.id !== PLANNING) ? '' : helpButton(w);
const READING_ONLY = ['mt_WZnwITSWr8', 'mt_w4wKFP3jud', 'mt_QB4qIGJIIj'];
const dayOf = date => `${Number(date.slice(5, 7))} 月 ${Number(date.slice(8))} 日`;
const often = w => w.helped ? `网页先歇着，${dayOf(w.back)}再问` : w.back ? `几天都没做对，网页先歇两周，${dayOf(w.back)}再出` : w.days > 2 ? `两周里有 ${w.days} 天做错，卡住了` : w.times > 1 ? `这周错了 ${w.times} 次` : w.days > 1 ? `两周里有 ${w.days} 天做错` : `${dayOf(w.last)}做错过`;
// m: the question on the screen. Then the thing to ask is about that very question
// Only when it is this very question, and both the answer and what it means in Chinese are known. Never a guess
const askLine = (w, m) => {
  const said = m && QUESTION_WORDS.of(w.id, m.ask), right = m?.right == null ? '' : String(m.right).trim();
  const line = said?.known && said.zh && right ? `<p class="say">孩子要会说：<b lang="en">${safe(right)}</b></p>` : '';
  return `<p class="say">问孩子：${m ? safe(QUESTION_WORDS.of(w.id, m.ask).ask) : POINT(w.id).ask}</p>${line}`;
};
// With a question on the card, the standard is about that very question. Without one, the point's own line
const doneLine = (w, m) => `<p><b>怎样算懂了：</b>${m ? safe(REPORT.doneFor(m)) : POINT(w.id).done ?? INDEX.byId[w.id].done}</p>`;
const shownOf = w => w.asked[0] ?? (typeof LANGUAGE_3 === 'undefined' ? null : REPORT.sample(state, w.id, today()));
const original = (w, m) => m ? `${m.sample ? '<p><small>上次做错的那道没有存下来，下面是同一种的一道：</small></p>' : `<p><small>做错的原题（${dayOf(m.date)}）：</small></p>`}${missed(m, w.id)}` : '<p><small>上次做错的那道没有存下来。下次再错，这里会写出来。</small></p>';
const minutesOf = seconds => seconds < 60 ? '不到 1 分钟' : `${Math.round(seconds / 60)} 分钟`;

const earSays = w => w.id === 'hear' ? `最近 ${w.list.length} 篇一共 ${w.of} 题，对了 ${w.right} 题。` : `有 ${w.list.length} 组音${w.list.every(x => x.low) ? '连着两次' : '最近'}没念对。`;
const earList = w => `<ul lang="en">${w.list.slice(0, 6).map(x => `<li>${w.id === 'hear' ? `${LISTENING.find(t => t.id === x.id).title}: ${x.right} / ${x.of}` : `${nice(x.id)}: ${SOUNDS[x.id].words.slice(0, 3).join(', ')}`}</li>`).join('')}</ul>`;
const earButton = w => `<button class="go" data-do="readOut" data-part="${POINT(w.id).part}">${POINT(w.id).go}</button>`;

// The one thing to do next, on the first screen: the next Today, or what to make up first
const nextStep = r => {
  const a = r.ahead, lesson = a?.lesson && LESSONS.find(l => l.id === a.lesson);
  if (a?.chief) return `${a.tomorrow ? '明天' : '今天'} Today ${lesson ? `先上小课「${lesson.zh}」，再` : ''}练「${topicName(a.chief)}」`;
  if (r.top) return `先补「${topicName(r.top.id)}」${r.top.back ? '，这两周靠您陪' : ''}`;
  return '照常每天一次 Today';
};
function weekText(r) {
  const { week } = r;
  const says = week.days >= 4 ? `这周练了 ${week.days} 天，够了` : week.days >= 2 ? `这周练了 ${week.days} 天，有点少` : week.days ? '这周只练了 1 天' : week.half ? '还没有做完过一次' : '这周还没有练';
  const right = !week.of ? '' : `一共 ${week.of} 题，第一次就对的有 ${week.right} 题${week.of < 10 ? '' : week.right / week.of >= .9 ? '，会得很稳' : week.right / week.of >= .6 ? r.weak.some(w => w.stuck) ? '，大部分会，有卡住的' : '，难度正合适' : '，偏难，先坐在旁边陪几次'}。`;
  return `<section class="how-week">${waitingText()}<h2>这周练得怎样</h2><p class="lead">${says}</p>
    <p>${week.days ? `做完 ${week.times} 次。` : ''}${right}${week.seconds ? `用了 ${minutesOf(week.seconds)}。` : ''}${week.half ? `另有 ${week.half} 次没做完，不算次数。` : ''}${week.days && week.days < 4 ? '每天一次 Today 就行。' : ''}</p>
    <p class="next-step"><b>下一步：</b>${nextStep(r)}</p>
    <details class="fine"><summary>怎么算的</summary><p>按最近 7 天算，练满 4 天就算够。分钟只算开着题目的时间。</p></details></section>`;
}
function firstScreen(r) {
  const w = r.top, card = (kind, title, body) => `<section class="${kind}"><h2>${title}</h2>${body}</section>`;
  if (!state.placement.done) return weekText(r) + card('wide', '先把 Today 做两天，之后这里才准', `<p class="lead">${state.log.some(e => e.kind === 'check' && e.done) ? '第 1 天做完了，还差 1 天。' : '首页的 Today 是每天的练习，头两天用来找起点。'}</p>
    <p>现在不用教，也不用准备。坐在旁边看着就好。孩子说不会，就点 <b lang="en">I don’t know yet</b>，不要告诉答案，不然起点会定得太高。</p><button class="go" data-do="home">回首页，做 Today</button>`);
  const slipped = WORD_IDS.filter(id => state.words[id]?.stage === 0);
  if (!w && slipped.length) { // most words belong to no knowledge point, so they are not in r.weak
    const some = slipped.slice(0, 5), tips = [...new Set(some.map(SPELLING.tipFor))].slice(0, 2);
    return weekText(r) + card('weakest', '现在最弱的一件事', `<p class="lead">拼写：${slipped.length} 个词上次写错</p><p class="say" lang="en">${some.join(', ')}</p>${slipped.length > some.length ? `<p>还有 ${slipped.length - some.length} 个，在下面「各科的记录」的「拼写和听写」里。</p>` : ''}`)
      + card('weekend', '周末花 10 分钟这样帮', `<ol><li>你读一个词，再用它说一句话，孩子写在纸上。</li><li>写错的，一起看是哪几个字母，盖住再写一遍。这几个词的窍门：<ul lang="en">${tips.map(t => `<li>${t}</li>`).join('')}</ul></li><li><b>怎样算懂了：</b>过两天再问，不看也写得对。<button class="go" data-do="start" data-door="listen">去听写</button></li></ol>`);
  }
  if (!w) {
    const { chief } = r.ahead ?? {};
    return weekText(r) + card('weakest', '现在最弱的一件事', r.count < 3 ? '<p class="lead">还看不出来</p><p>再做两三次 Today，这里就会写出来。</p>' : r.weak.length ? `<p class="lead">没有新的要补</p>${r.weak.slice(0, 3).map(x => `<p>「${topicName(x.id)}」${often(x)}。</p>`).join('')}` : '<p class="lead">没有反复做错的</p><p>最近两周错过的，后来都做对了。</p>')
      + card('weekend', '周末花 10 分钟这样帮', chief ? `<p>一起看看${r.ahead.fresh.includes(chief) ? '马上要学的' : '正在练的'}<b>「${topicName(chief)}」</b>。</p>${askLine({ id: chief })}${doneLine({ id: chief })}${helpButton({ id: chief })}` : '<p>让孩子挑一篇短文，读给你听。</p><button class="go" data-do="start" data-door="reading">一起读一篇短文</button>');
  }
  if (w.ear) return weekText(r) + card('weakest', '现在最弱的一件事', `<p class="lead">${topicName(w.id)}</p><p>${earSays(w)}</p>${earList(w)}`)
    + card('weekend', '周末花 10 分钟这样帮', `<ol><li>${POINT(w.id).help}${askLine(w)}</li><li>${doneLine(w)}</li><li>再到网页上练一次，您坐在旁边：${earButton(w)}</li></ol>`);
  const two = LESSONS.find(l => l.id === lessonForTwo(state, today())), m = shownOf(w), sees = !!m, shown = original(w, m), hard = w.stuck || r.week.of >= 10 && r.week.right / r.week.of < .6; // hard: a grown-up is needed, so that comes first
  return weekText(r) + card('weakest', '现在最弱的一件事', `<p class="lead">${topicName(w.id)}</p><p>${often(w)}${w.stuck ? '' : '，还不算卡住'}。</p>${shown}`)
    + card('weekend', '周末花 10 分钟这样帮', `${w.back ? `<p class="lead">这两周网页不出这种题，靠您陪</p>${pauseButton(w)}` : hard ? `<p class="lead">${two && w.lesson?.id === two.id ? '这节自己上过两次还没会，这周请坐下来陪着上' : `这周请坐下来陪做这一${w.lesson ? '节' : '种'}`}</p>${helpButton(w)}` : ''}<ol><li>${ofReading(w.id) && w.asked[0] ? '点开左边的「先看短文」一起读，再看那道题，不急着说答案。' : sees ? '一起看左边这道题，不急着说答案。' : ofReading(w.id) ? '一起读一篇短文，读几句就停下来问。' : '陪孩子做一道这一种的题，不急着说答案。'}${askLine(w, m)}</li><li>${doneLine(w, m)}</li>${hard ? '' : `<li>${w.lesson ? '再让孩子上这节小课，讲的就是这个：' : ofReading(w.id) ? '再一起读一篇别的，你在旁边听：' : '再让孩子自己做，你在旁边看：'}${helpButton(w)}</li>`}${two && w.lesson?.id !== two.id ? `<li>下次再陪一节：这节自己上过两次还没会。${helpButton({ lesson: two })}</li>` : ''}</ol>`);
}

// ---------- Below it ----------
const SHOWN = 2; // with the one on the first screen: three things. The others wait behind one line
// One sentence of the question, for the folded line: the whole English text waits until it is opened
const stemOf = ask => {
  const t = String(ask ?? '').replace(/\s+/g, ' ').trim(), end = t.search(/[.!?](?=\s|$)/), s = end >= 0 ? t.slice(0, end + 1) : t;
  return s.length > 100 ? s.slice(0, 97).trimEnd() + '…' : s;
};
const fold = (name, m, body) => `<details class="weak-point"><summary><b>${name}</b>${m ? `<span lang="en">${safe(stemOf(m.ask))}</span>` : ''}</summary><div>${body}</div></details>`;
function stuckText({ weak, top: first }) {
  const rest = weak.filter(w => w !== first), more = first?.asked.slice(first.ear ? 0 : 1) ?? [], resting = weak.filter(w => w.back);
  const row = w => {
    if (w.ear) return `<details class="weak-point"><summary><b>${topicName(w.id)}</b><span>${earSays(w).slice(0, -1)}</span></summary><div>${earList(w)}${w.asked.map(m => missed(m)).join('')}<p>${POINT(w.id).help}</p>${askLine(w)}${doneLine(w)}${earButton(w)}</div></details>`;
    const m = shownOf(w);
    return fold(topicName(w.id), m, `<p><small>${often(w)}</small></p>${(q => original(w, q) + askLine(w, q))(m)}${doneLine(w, m)}${pauseButton(w)}`);
  };
  // Mistakes that belong to no knowledge point, from the last two weeks
  const store = BACKUP.questions(), own = Object.entries(REPORT.OTHERS).flatMap(([id, name]) => weak.some(w => w.id === id) ? [] : (store[id] ?? []).filter(m => m.date > addDays(today(), -14)).map(m => ({ ...m, name }))).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  const others = own.length ? `<details class="weak-point"><summary><b>另外做错的题</b><span>${[...new Set(own.map(m => m.name))].join('、')}，${own.length} 道</span></summary><div>${own.map(m => fold(m.name, m, `<p><small>${m.name}，${dayOf(m.date)}</small></p>${missed(m)}`)).join('')}</div></details>` : '';
  if (!rest.length && !more.length && !own.length) return '';
  return `${resting.length ? `<p class="resting"><b>网页先歇两周的：</b>${resting.map(w => `「${topicName(w.id)}」到 ${dayOf(w.back)}`).join('，')}。这几天 Today 不出这些题${resting.some(w => !w.helped) ? '，请您照下面写的陪一次' : '，到时再问'}。</p>` : ''}${more.length ? `<details class="weak-point"><summary><b>${topicName(first.id)}</b><span>再看 ${more.length} 道最近做错的</span></summary><div>${more.map(m => fold(topicName(first.id), m, `<p><small>${dayOf(m.date)}</small></p>${missed(m, first.id)}`)).join('')}</div></details>` : ''}
    ${rest.slice(0, SHOWN).map(row).join('')}${rest.length > SHOWN || others ? `<details class="weak-point"><summary><b>其余的，不急</b><span>${rest.length > SHOWN ? `${rest.length - SHOWN} 样` : '零散的错题'}</span></summary><div>${rest.slice(SHOWN).map(row).join('')}${others}</div></details>` : ''}`;
}
// Last week and this week, and what comes next
function weekNews({ week, before, grown, fixed, top, count, ahead }) {
  const maths = count >= REPORT.ENOUGH ? mathsYear(state, today()) : null, some = ids => names(ids.slice(0, 4)) + (ids.length > 4 ? `等 ${ids.length} 样` : '');
  const than = !before.times ? '<li>上周没有练，没法比。</li>' : `<li>${week.days === before.days ? `和上周一样，练了 ${week.days} 天。` : week.days > before.days ? `比上周多练了 ${week.days - before.days} 天。` : `比上周少练了 ${before.days - week.days} 天。`}</li>`;
  const list = [than, grown.length && `<li><b>这周真的会了：</b>${some(grown)}。隔了几天再问，还是答对。</li>`, fixed.length && `<li><b>进步：</b>${some(fixed)}上周做错过，后来做对了。</li>`, !grown.length && !fixed.length && '<li>这周还没有新会的。要隔几天再问还答对，才算会。</li>',
    `<li><b>下周重点：</b>${top ? `先补${names([top.id])}${top.back ? '，网页先歇着，靠您陪' : ''}` : ahead?.chief ? `学${names([ahead.chief])}` : '照常每天一次 Today'}。</li>`,
    `<li>${maths ? `数学现在主要在练 Year ${maths.main || '1 以前'} 的内容。${maths.up.length ? `最近两周开了 Year 4 的：${names(maths.up)}。` : ''}` : `还在找起点：做完了 ${count} 次，满 ${REPORT.ENOUGH} 次再说在几年级。`}</li>`];
  return `<h3>这周和上周比</h3><ul>${list.filter(Boolean).join('')}</ul>`;
}
// The writing, story or reading at the end of Today
const LAST_STEP = { look: '写作：看一段好文章，做个小练习', plan: '写作：想好写什么', write: '写作：写正文', check: '写作：自己当老师，检查这一篇', again: '写作：先改上一篇里的一句，再开始新的一篇', burst: '写作：10 分钟一口气写', test: '写作：像考试那样，没有提纲，计时写' };
const calmText = ({ kind, id, minutes }) => kind === 'writing' ? `${LAST_STEP[id]}（大约 ${minutes} 分钟）` : kind === 'hear' ? '听一段故事，答 3 题' : kind === 'aloud' ? `朗读一段短文「<span lang="en">${READ_OUT.PIECES[id].title}</span>」，录下来自己听。周围吵可以不录，换成听故事` : kind === 'dict' ? '听写一个句子' : kind === 'lines' ? '从刚读的短文里挑 3 行读出声' : '看词读出来，8 个词';
function aheadText({ ahead: a }) {
  if (!a) return '';
  const line = (title, ids) => ids.length ? `<li><b>${title}</b>${names(ids.slice(0, 5))}</li>` : '';
  return `<ul>${a.lesson ? `<li><b>先上一节小课：</b>「${byId(LESSONS, a.lesson).zh}」</li>` : ''}${line('新学：', a.fresh)}${line('上次错了，再来：', a.wrong)}${a.text ? `<li><b>读一篇短文：</b><span lang="en">${TEXTS[a.text][2]}</span></li>` : ''}${line('复习：', a.rest)}${a.puzzles ? `<li><b>挑战题：</b>${a.puzzles} 道</li>` : ''}${a.last ? `<li><b>最后：</b>${calmText(a.last)}</li>` : ''}</ul>
    ${a.example ? `<p>例题（${topicName(a.chief)}）。到时候数字和句子会换：</p>${missed({ ...a.example, sample: true }, a.chief)}` : ''}`;
}
// What "where to start" found. Children who did the check-up before it keep that result.
function startText() {
  const p = state.placement, names = list => list.map(x => `「${x}」`).join('、'), groups = p.groupsNotYet.map(g => WORD_GROUPS[g][0]), got = Object.entries(p.lines);
  const note = '<p>这一步是在找起点。先不说对不对。</p>';
  if (!p.done) return note + (got.length ? '<p>还没做完，下次从停下的地方接着做。</p>' : '<p>还没有做。头两天的 Today 就是找起点。</p>');
  const words = `<li>拼写：${got.length ? '大约' : ''}会 ${got.length ? p.group : p.group - groups.length} 组${got.length ? '（从 8 个词推出来的，没有逐个问）' : ''}。${groups.length ? `从「${groups[0]}」这一组开始练。还不会的是${names(groups)}。` : '问到的词全都会。'}</li>`;
  if (!got.length) {
    const skill = p.notYet.length ? byId(SKILLS, p.notYet[0]).name : null;
    return note + `<p>${p.date} ${state.log.some(e => e.kind === 'check' && e.done) ? '完成' : '停在一半，已经答过的都算'}（以前的摸底）。</p><ul><li>算术：会 ${p.skill - p.notYet.length} 项。${skill ? `从「${skill}」开始练。还不会的是${names(p.notYet.map(id => byId(SKILLS, id).name))}。` : '问到的题全都会。'}</li>${words}</ul>`;
  }
  const says = (id, [second, other]) => ['find', 'infer'].includes(id) ? second ? other ? '两题都对' : '第 2 档对，第 3 档还不会' : other ? '第 1 档对，第 2 档还不会' : '两题都还不会，大人可以陪着读几篇'
    : second && other ? '从第 3 档开始，过几天再查一次' : second || other ? '从第 2 档开始，先看一道做好的' : '从第 1 档开始，大人可以陪着做几题';
  return note + `<p>${p.date} 完成。每样只问 2 题，拼写只问 8 个词，是大概的起点，头 5 次练习会再调。</p><ul>${got.map(([id, l]) => `<li>${START_LINES[id].name}：${says(id, l.got)}。</li>`).join('')}${words}</ul>`;
}

// The challenge questions, by how each kind went last time
function challengeText() {
  const { level, kinds } = state.challenge, done = Object.keys(kinds).length;
  const row = (title, how) => { const names = CHALLENGES.filter(k => kinds[k.id]?.how === how).map(k => k.name); return `<li><b>${title}</b>（${names.length} 种）${names.length ? `：${names.join('、')}` : ''}</li>`; };
  return done ? `<p>一共 ${CHALLENGES.length} 种，做过 ${done} 种。现在出到 ${'★'.repeat(level)}，最难是 ★★★。</p><ul>${row('自己会', 'alone')}${row('有帮助才会', 'help')}${row('还不会', 'not')}</ul>` : '<p>还没有做过。</p>';
}

// ---------- Everything there is, and what was done of it ----------
// Only what was done has a line of its own. The rest is one number
const doneList = rows => { const done = rows.filter(([, what]) => what), left = rows.length - done.length; return `${done.length ? `<ul class="skills all">${done.map(([name, what]) => `<li class="done"><span>${name}</span><span>${what}</span></li>`).join('')}</ul>` : ''}${left ? `<details class="more-fold"><summary>其余还没轮到的</summary><p class="not-yet">还没做过的有 ${left} 样。</p></details>` : ''}`; };
const score = r => `${dayOf(r.date)}，${r.right} / ${r.of} 题`;
const lessonTable = () => Object.entries({ maths: '数学', english: '英文', reading: '阅读', writing: '写作' }).map(([subject, name]) => {
  const all = LESSONS.filter(l => subjectOfLesson(l) === subject), last = l => state.lessons.findLast(x => x.id === l.id), n = all.filter(last).length;
  return `<h3>${name}小课${n ? `：上过 ${n} 节` : ''}</h3>${doneList(all.map(l => [l.zh, last(l) && score(last(l))]))}`;
}).join('');
const writingList = () => [['opinion', '劝说文'], ['story', '故事']].map(([kind, name]) => {
  const all = WRITING_UNITS.filter(u => u.kind === kind), last = u => state.writing.findLast(p => p.unit === u.id && p.date), n = all.filter(last).length;
  return `<h3>${name}${n ? `：写完 ${n} 篇` : ''}</h3>${doneList(all.map(u => [`<span lang="en">${u.title ?? u.prompt}${u.stage === 3 && u.prompt.length < 30 ? ` (${u.id})` : ''}</span>`, last(u) ? `${dayOf(last(u).date)}写完` : state.writing.some(p => p.unit === u.id) ? '写到一半' : '']))}`;
}).join('') + `<h3>写完以后做的</h3>${doneList(WRITE_BETTER.doneRows(state.writing))}`;
function soundText() {
  const { taught, built } = state.spell, all = Object.entries(SOUNDS), say = list => `<span lang="en">${list.map(([, g]) => safe(g.name)).join('; ')}</span>`, wrong = SOUND_WORDS.filter(w => built[w.word] && !built[w.word].right), tried = SOUND_WORDS.filter(w => built[w.word]).length;
  const row = (title, list) => { const known = list.filter(([id]) => taught[id]); return `<li><b>${title}</b>：共 ${list.length} 组，教过 ${known.length} 组。${known.length ? `教过：${say(known)}。` : ''}</li>`; };
  return `<h3>教音</h3><p>写新单词之前，先教这组词里的音怎么写。</p>${soundsNow()}<details class="weak-point"><summary><b>全部的音</b></summary><div><ul class="sounds">${[1, 2, 3, 4].map(y => row(`Year ${y}`, all.filter(([, g]) => g.year === y))).join('')}${row('最早的 100 个词，写错了才教', all.filter(([, g]) => !g.year))}</ul></div></details>
      <h3>把音放进格子</h3><p>做过 ${tried} 个词。${wrong.length ? `上次没拼对：<span lang="en">${wrong.map(w => w.word).join(', ')}</span>。` : ''}</p>`;
}
const listenText = () => { const { heard } = state.spell, n = LISTENING.filter(t => heard[t.id]).length; return `<h3>听力${n ? `：听过 ${n} 段` : ''}</h3>${doneList(LISTENING.map(t => [`<span lang="en">${t.title}</span>`, heard[t.id] && score(heard[t.id])]))}`; };

const openBlocks = new Set(); // stays open when the page is drawn again. A block with an open one in it is open too
const block = (id, title, note, text) => `<details class="block ${id}" data-block="${id}" ${openBlocks.has(id) || [...openBlocks].some(x => text.includes(`data-block="${x}"`)) ? 'open' : ''}><summary><h2>${title}</h2><span>${note}</span></summary><div>${text}</div></details>`;

// Only the first screen is open. What follows is one line each
const belowFirst = r => {
  const also = stuckText(r), rest = r.weak.filter(w => w !== r.top), n = rest.length;
  return (also ? block('also', '别的要留意的', n > 0 ? names(rest.slice(0, 2).map(w => w.id)) + (n > 2 ? `等 ${n} 样` : '') : '最近做错的题', also) : '')
    + (r.ahead ? block('next', `${r.ahead.tomorrow ? '明天' : '今天'} Today 会练什么`, r.ahead.chief ? names([r.ahead.chief]) : '', aheadText(r)) : '') + block('weeks', '几周的变化', weeksNote(), `<h3>最近 8 周</h3>${weeksText()}${weekNews(r)}`) + (REPORT.monthsLeft(today()) < 0 ? '' : block('naplan', '离 Year 3 的 NAPLAN 还差哪几块', naplanNote(), naplanText()));
};

function parentView() {
  const { log, reading, placement } = state, table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const last = (key, line) => {
    const items = log.filter(e => e[key]).slice(-6).reverse();
    return items.length ? `<ul>${items.map(e => `<li>${e.date}：${line(e[key], e)}</li>`).join('')}</ul>` : '<p>还没有做过。</p>';
  };
  // "Known" is only what was right again on a later day. What was taken from "where to start" is said apart.
  const how = r => REPORT.how(state, r), sayHow = { sure: '会了', looks: '应该会，过几天再问', learning: '在练' };
  const status = (r, id) => { const base = r.stage ? sayHow[how(r)] : '在练，上次做错', note = freshNote(state, 'math', id); return note ? `${base}，${note}` : base; };
  const count = own => Object.entries({ 会了: 'sure', 应该会: 'looks', 在练: 'learning' }).map(([say, k]) => [say, own.filter(r => how(r) === k).length]).filter(([, n]) => n).map(([say, n]) => `${say} ${n} 项`).join('；');
  // What was not done yet takes one line
  const notYet = list => list.length ? `<details class="more-fold"><summary>其余还没轮到的</summary><p class="not-yet">还没做过的有 ${list.length} 种。</p></details>` : '';
  const kinds = (all, kind) => { const begun = k => k.topics.some(id => state.topics[id]), list = all.filter(begun); return `<ul class="skills">${list.map(k => {
    const notes = [...new Set(k.topics)].flatMap(id => { const note = freshNote(state, kind, id); return note ? [`${topicName(id)}：${note}`] : []; });
    return `<li><span>${k.name}</span><span>${count(k.topics.map(id => state.topics[id]).filter(Boolean))}</span>${notes.length ? `<small>${notes.join('；')}</small>` : ''}</li>`;
  }).join('')}</ul>${notYet(all.filter(k => !begun(k)))}`; };
  const allKnown = (ids, records) => ids.every(id => how(records[id]) === 'sure');
  const top = '<p class="top">已经到顶，需要加新内容。</p>';
  const wrongWords = WORD_IDS.filter(w => state.words[w] && state.words[w].stage === 0), words = f => WORD_IDS.filter(w => f(state.words[w])).length;
  const report = REPORT.build(state, BACKUP.questions(), today(), LESSONS);
  if (placement.done && typeof READING !== 'undefined' && typeof LANGUAGE_3 !== 'undefined') report.ahead = REPORT.ahead(state, today());
  // What was only worked out from a few answers gets no number: it would look like a count
  const wordsNow = `会了 ${words(r => how(r) === 'sure')} 个，在练 ${words(r => how(r) === 'learning')} 个`, wordsGuess = words(r => how(r) === 'looks');
  const texts = Object.entries(reading.texts).sort((a, b) => a[1].date < b[1].date ? 1 : -1), saved = savedCopies();
  return `<div class="parent" lang="zh-CN">
    <header ${scene()}><h1>家长页</h1><button data-do="home">返回</button></header>
    ${BACKUP.lostSays()}
    ${saveFailed ? '<p class="warn">浏览器不让保存记录。请检查是否开了无痕浏览，或存储空间是否已满。</p>' : ''}
    ${inkFailed ? '<p class="warn">孩子刚写的字没能存下来，现在只在这个打开着的网页里。先不要关掉，请在下面「各科的记录」的「写作」里存成图片，再看看存储空间是不是满了。</p>' : ''}
    ${BACKUP.reminder()}
    <div class="first">${firstScreen(report)}</div>
    ${placement.done ? belowFirst(report) : ''}
    <button data-do="map">打开星图，看全部知识点</button>
    ${block('subjects', '各科的记录', '数学、语言、阅读、拼写、朗读、写作、小课', `
    ${block('maths', '数学', '算术、思考题、挑战题、带图题', `
      <h3>算术</h3>${allKnown(SKILL_IDS, state.math) ? top : ''}
      <ul class="skills">${SKILLS.filter(s => state.math[s.id]).map(s => `<li><span>${s.name}</span><span>${status(state.math[s.id], s.id)}</span></li>`).join('')}</ul>${notYet(SKILLS.filter(s => !state.math[s.id]))}
      <h3>思考题</h3>
      ${state.think.help.map(id => `<p class="warn">「${byId(THINK, id).name}」这一类需要大人一起看。</p>`).join('')}
      ${last('think', (t, e) => `${byId(THINK, t.id).name}，${t.ok ? '做对' : '做错'}${freshNote(state, 'think', t.id) && e === log.findLast(x => x.think?.id === t.id) ? `，${freshNote(state, 'think', t.id)}` : ''}`)}
      <h3>挑战题</h3>${challengeText()}${challengeMisses()}
      <h3>带图题</h3>${kinds(MAKERS, 'made')}`)}
    ${block('language', '语言', `找错词、动词、标点、连词、引号等 ${LANGUAGE_KINDS.length} 类`, kinds(LANGUAGE_KINDS, 'language'))}
    ${block('reading', '阅读', texts.length ? `读过 ${texts.length} 篇${reading.short ? `；短读 ${Object.keys(reading.short).length} 段` : ''}` : '还没有读过', `
      <p>现在读第 ${reading.level} 档。</p>
      <details class="more-fold"><summary>级别怎么升</summary><p>共 4 档。第 4 档大约是 Year 4 的程度：第 3 档最近 4 篇里有 3 篇读得好，而且最近 6 篇长的（230 词以上）里有 5 篇读得好，才会开；连着两篇很难，或一篇只对四分之一以下，才退回第 3 档。第 4 档最近 4 篇里有 3 篇读得好时，每隔一篇出一篇更难的（像 Year 3 到 Year 5 的考卷），做不好不会降档。只数第一次就答对的。</p></details>
      ${reading.now ? `<p>还没读完：<b lang="en">${TEXTS[reading.now.id][2]}</b>，下次接着做第 ${reading.now.got.length + (reading.now.missed === undefined ? 1 : 0)} 题。</p>` : ''}
      ${texts.length ? table(['日期', '短文', '第一次就对', '答错的问题'], texts.map(([id, t]) => [t.date, `<span lang="en">${TEXTS[id][2]}</span>`, `${t.right} / ${t.of} 题`, t.missed.map(k => ASKS[k] ?? '其他').join('、') || '没有'])) : ''}`)}
    ${block('spelling', '拼写和听写', !placement.done ? '还在找起点' : words(r => r && how(r) !== 'looks') ? wordsNow : words(Boolean) ? '刚找完起点，还没有逐个问过' : '还没有练过', `
      <h3>拼写</h3>${allKnown(WORD_IDS, state.words) ? top : ''}
      <p>${wordsNow}。${wordsGuess ? '还有一些应该会，没有逐个问过，以后慢慢问。' : ''}${wrongWords.length ? `上次写错：${wrongWords.join('、')}。` : ''}</p>
      ${soundText()}
      <h3>听写整句</h3>${SENTENCE_IDS.every(id => state.dict.records[id]?.ok) ? top : `<p>现在在第 ${state.dict.level} 级，共 3 级。</p>`}
      ${last('dict', d => d.marks.every(Boolean) ? '全对' : ['单词', '大写', '标点'].filter((_, i) => !d.marks[i]).join('、') + '有错')}
      ${listenText()}`)}
    ${block('voice', '朗读和读词', voiceNews(), voiceParent())}
    ${block('writing', '写作', state.writing.some(p => p.date) ? `写完 ${state.writing.filter(p => p.date).length} 篇` : state.writing.length ? '正在写第一篇' : '还没有写过', writingParent() + writingList())}
    ${block('lessons', '小课', state.lessons.length ? `上过 ${new Set(state.lessons.map(l => l.id)).size} 节` : '还没有上过', lessonTable() + lessonsParent(table))}`)}
    ${listenCheck()}
    ${block('backup', '备份、恢复、换 iPad', BACKUP.lastSays(), BACKUP.parent(saved))}
    ${block('more', '更多', '小考、最近的练习、存声音、找起点', `
    ${block('exam', '小考', examNote(), examParent())}
    ${block('log', '最近的练习', log.length ? `最近一次 ${log.at(-1).date}` : '还没有练习记录', log.length ? table(['日期', '内容', '用时', '结果'],
      log.slice(-12).reverse().map(e => [e.date, e.door ? BEHIND[e.door] : SESSIONS[e.day ?? e.kind], minutesOf(e.seconds), e.done ? '做完' : '没做完'])) : '')}
    ${block('sounds', '没有网也要听声音', `大约 ${SOUND_MB} MB`, soundsText())}
    ${block('ipad', '在 iPad 上自己试一遍', '没有网、备份、换 iPad', IPAD_TRIES)}
    ${block('start', '找起点', placement.done ? `${placement.date} 完成` : log.some(e => e.kind === 'check' && e.done) ? '第 1 天做完了，共 2 天' : '还没做完，共 2 天', `
      ${startText()}
      <h3>重新找起点</h3>
      <p>从头找一次，分两天做。现在的记录会先自动另存，想放回来，到上面「备份、恢复、换 iPad」最下面的「老办法」里选。</p>
      <button data-do="restart">重新找起点</button>
      <p role="status" id="restarted"></p>`)}`)}</div>`;
}
