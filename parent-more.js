// More of the parent page: the last eight weeks, what is still missing for NAPLAN, challenge questions that went wrong, and the list for trying it out on an iPad.
// The numbers come from report.js. parent.js calls these. Also here: the line for a grown-up after the first Today of a week.

// ---------- The last eight weeks ----------
// Two small pictures under each other, one bar and one dot for each week. Every value is written next to its mark, so nothing has to be read off a scale.
function weeksChart(list) {
  const W = 360, step = W / list.length, at = i => step * (i + .5), DAY = 9, foot = 108, top = 150, high = 60, y = share => top + high * (1 - share); // the lower picture goes from 0 to 100%
  const text = (x, y, t, more = '') => `<text x="${x}" y="${y}" ${more}>${t}</text>`, mid = 'text-anchor="middle"', said = w => w.share !== null;
  const bars = list.map((w, i) => (w.days ? `<path class="mark" d="M${at(i) - 10} ${foot}V${foot - w.days * DAY + 4}q0-4 4-4h12q4 0 4 4V${foot}Z"/>` : '') + text(at(i), foot - w.days * DAY - 6, w.days, mid)).join('');
  const line = list.map((w, i) => said(w) ? `${i && said(list[i - 1]) ? 'L' : 'M'}${at(i)} ${y(w.share)}` : '').join('');
  const dots = list.map((w, i) => said(w) ? `<circle class="mark" cx="${at(i)}" cy="${y(w.share)}" r="5"/>${text(at(i), y(w.share) + 22, `${Math.round(w.share * 100)}%`, mid)}` : '').join('');
  const days = list.map((w, i) => text(at(i), 256, i === list.length - 1 ? '这周' : `${Number(w.from.slice(5, 7))}/${Number(w.from.slice(8))}`, `${mid} class="soft"`)).join('');
  return `<svg class="weeks" viewBox="0 0 ${W} 264" role="img" aria-label="${list.map((w, i) => `${i === list.length - 1 ? '这周' : `${dayOf(w.from)}起`}练了 ${w.days} 天${said(w) ? `，第一次就对 ${Math.round(w.share * 100)}%` : ''}`).join('；')}">
    ${text(0, 16, '每周练了几天', 'class="soft"')}<path class="base" d="M0 ${foot}H${W}"/>${bars}${text(0, 138, '第一次就对的比例', 'class="soft"')}<path class="line" d="${line}"/>${dots}${days}</svg>`;
}
function weeksText() {
  const list = REPORT.weeks(state, today());
  if (list.length < 2) return '<p>练满两周，这里会有一条线，看得出几周的变化。</p>';
  return `${weeksChart(list)}<p><small>日期是那一周的第一天。第一次就对的比例，一周做满 10 题才算。孩子会了，题就跟着变难，所以这条线不往上走也正常；一连两三周低于 60%，就是太难了，先坐在旁边陪几次。</small></p>`;
}
const weeksNote = () => { const list = REPORT.weeks(state, today()), four = list.slice(-4); return list.length < 2 ? '还不到两周' : `最近 ${four.length} 周，平均每周练 ${Math.round(four.reduce((n, w) => n + w.days, 0) / four.length * 10) / 10} 天`; };

// ---------- NAPLAN ----------
// Every small square is one knowledge point
const naplanLeft = () => { const n = REPORT.monthsLeft(today()); return n ? `还有 ${n} 个月` : '就在这个月'; };
function naplanPace() {
  const p = REPORT.pace(state, today()), TEST_DAY = ' 2028 年 3 月';
  if (p.why === 'short') return '开始练还不满 4 周，还算不出速度。';
  if (p.why === 'few') return `最近 4 周只练了 ${p.days} 天，太少，还算不出到时候能学到哪里。一周练三四天，过几周这里就有数。`;
  if (p.why === 'none') return '最近 4 周都在巩固学过的，没有开新的知识点，所以这次不估。';
  const list = parts => parts.map(a => `「${a.name}」`).join(''), left = p.parts.filter(a => a.none), late = left.filter(a => a.short), week = Math.round(p.days / 4 * 10) / 10, test = `${TEST_DAY}考试前`;
  return `学过的有 ${p.begun} 个知识点。最近 4 周新学了 ${p.fresh} 个，平均一周练 ${week} 天。照这个速度：</p>
    <ul>${p.months * 28 > 91 ? `<li><b>三个月后：</b>大约学过 ${p.soon} 个。</li>` : ''}
    <li><b>${test}能学过一遍的：</b>${list(p.parts.filter(a => !a.short)) || '还没有哪一块'}。</li>
    ${late.length ? `<li><b>${test}学不完的：</b>${late.map(a => `「${a.name}」（大约剩 ${a.short} 个）`).join('')}。</li>` : ''}
    <li><b>要不要多练：</b>${!late.length ? '不用加，照现在这样练就够。' : week < 4 ? '一周能练到 4 天，就会学得更多。每次不用加长。' : '天数已经够了，不用再加。Today 会接着出没学到的。'}</li></ul>
    <p><small>学过不等于都会了。这是按最近 4 周估的，过几周再看会变。</small>`;
}
function naplanText() {
  const all = REPORT.areas(state, today()), done = state.writing.filter(p => p.date).length, begun = all.some(a => a.none < a.all);
  // What was begun, and how it goes there. Then, apart from it, what has not come up yet: that is not a mistake
  const squares = (a, kinds) => `<span class="squares">${kinds.map(k => `<i class="${k}"></i>`.repeat(a[k])).join('')}</span>`;
  const bar = a => `<span class="two-parts" role="img" aria-label="学过的里面，会了 ${a.sure}，应该会 ${a.looks}，在练 ${a.learning}。还没学到 ${a.none}">${a.none < a.all ? squares(a, ['sure', 'looks', 'learning']) : ''}${a.none ? squares(a, ['none']) : ''}</span>`;
  const row = (a, i) => `<li class="${begun && i < 3 ? 'first-three' : ''}"><b>${begun && i < 3 ? `<em>先补 ${i + 1}</em> ` : ''}${a.name}</b>${bar(a)}<span>${a.say}<small>${a.none ? `还没学到 ${a.none} 个` : '都学过了'}${a.fresh ? `，近 4 周新学 ${a.fresh} 个` : ''}</small></span></li>`;
  return `<p class="lead">${begun ? `先补前三块：${all.slice(0, 3).map(a => `「${a.name}」`).join('')}。` : '刚开始，还看不出先补哪块。'}</p><h3>照现在的速度，大概会到哪</h3><p>${naplanPace()}</p>
    <details class="more-fold"><summary>各块现在怎样</summary>
    <p class="squares-key"><b>学过的：</b><i class="sure"></i>会了<i class="looks"></i>应该会，过几天再问一次<i class="learning"></i>在练　<b>还没学到：</b><i class="none"></i>不是不会，是还没轮到</p>
    <p><small>一格是一个知识点，算到 Year 3。剩得多的排在上面。</small></p>
    <ul class="areas">${all.map(row).join('')}<li><b>写作</b><span>写完 ${done} 篇。网页判断不了写得好不好，要大人看。</span><span></span></li></ul>
    <p><small>不用自己安排，Today 会轮着出各块的题。阅读短文现在读到第 ${state.reading.level} 档难度。这里只数网页里有的知识点，不是考试分数，也猜不出考几分。</small></p></details>`;
}
const naplanNote = () => { const all = REPORT.areas(state, today()); return `${naplanLeft()}${all.some(a => a.none < a.all) ? `，先补「${all[0].name}」` : ''}`; };

// ---------- A text that no grown-up has looked at ----------
// Only the newest one: what was found in it is what the next text begins with
function waitingText() {
  const p = state.writing.findLast(p => p.date && !WRITE_BURST.is(p));
  return p && !WRITE_BETTER.seen(p) ? `<button class="text-waits" data-do="marks" data-id="${p.id}">有一篇作文等您看 2 分钟</button>` : '';
}

// ---------- The sounds to look at this week ----------
// The groups of the words that went wrong last time, the most words first
function soundsNow() {
  const by = {};
  for (const w of WORD_IDS) if (state.words[w]?.stage === 0 && GROUP_OF[w]) (by[GROUP_OF[w]] ??= []).push(w);
  const list = Object.entries(by).sort((a, b) => b[1].length - a[1].length).slice(0, 3);
  return list.length ? `<p><b>这周先补这 ${list.length} 组：</b></p><ul>${list.map(([g, words]) => `<li><span lang="en">${safe(SOUNDS[g].name)}</span>：上次写错 <b lang="en">${words.slice(0, 5).join(', ')}</b></li>`).join('')}</ul>` : '<p>现在没有要补的音。</p>';
}

// ---------- Challenge questions that went wrong ----------
function challengeMisses() {
  const list = BACKUP.questions().challenge ?? [];
  return list.length ? `<h4>最近做错的 ${list.length} 道</h4>${list.map(m => `<p><small>${dayOf(m.date)}</small></p>${missed(m)}`).join('')}` : '';
}

// ---------- All recordings on this iPad ----------
// sw.js keeps a recording when it is first heard. This fetches the others too, into the same place, so that they play without a network.
// What is there already is not fetched again. It stops at the first one that does not fit or does not arrive; the next tap goes on from there.
const SOUND_MB = 203; // all of audio/, test/parent-asks.test.js compares
let soundsSaid = '', soundsBusy = false;
const saySounds = line => { soundsSaid = line; const p = document.getElementById('sounds-said'); if (p) p.textContent = line; };
async function missingSounds() {
  const box = await caches.open('ai-tutor-used'), have = new Set((await box.keys()).map(r => r.url)), r = await fetch('audio/list.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error(r.status);
  const all = Object.keys((await r.json()).files).map(id => new URL(clipFile(id), location.href).href);
  return { box, all, left: all.filter(u => !have.has(u)) };
}
async function keepSounds() {
  if (soundsBusy) return;
  soundsBusy = true;
  try {
    saySounds('正在看还差哪些……');
    const { box, all, left } = await missingSounds(), queue = [...left];
    let done = all.length - left.length, stop = null;
    await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length && !stop) try {
      const url = queue.shift(), r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      await box.put(url, r);
      saySounds(`存好了 ${++done} 个，共 ${all.length} 个。先不要关掉这一页。`);
    } catch (e) { stop ??= e; } }));
    if (stop) throw stop;
    saySounds(`${all.length} 个录音都存好了，没有网也能放。`);
  } catch (e) { saySounds(e.name === 'QuotaExceededError' ? '这台 iPad 存满了，没有全部存下。清理一下存储空间，再点一次，会接着存。' : '没有存完，可能是网断了。连上网再点一次，会接着存。'); }
  soundsBusy = false;
}
const soundsText = () => `<p>单词、听写、小课的录音，朗读示范和听力，还有阅读和语言题的题面，联网开着网页时会在后台自动慢慢存到这台 iPad，大约 ${SOUND_MB} MB，不影响练习。马上要出门、没有网，可以点一下，几分钟就全部存好。</p>
  ${typeof caches === 'undefined' ? '<p>这样打开的网页存不了，请用 Safari 从网址打开。</p>' : '<button class="go" data-sounds>把声音都存到这台 iPad</button>'}<p role="status" id="sounds-said">${soundsSaid}</p>
  <p><small>阅读短文的正文、语言题里的句子和选项还没有录音，一直用 iPad 自带的声音读，没有网也行。</small></p>`;
if (typeof document !== 'undefined') document.getElementById('app').addEventListener('click', e => { if (e.target.closest('[data-sounds]')) keepSounds(); });

// ---------- What to try on the iPad ----------
const IPAD_TRIES = `<p>家里的 iPad 只有你能试。大约 10 分钟，三样分开试，每样照着点，看到的和写的一样就对了。</p>
  <h3>一、没有网也能用</h3><ol>
    <li>有网时用 Safari 打开网页，等一分钟，再关掉重新打开一次。</li>
    <li>打开「飞行模式」，Wi-Fi 也关掉。</li>
    <li>关掉网页，再打开。<b>算对：</b>首页和平时一样，八个门的画都在。</li>
    <li>点 <b lang="en">Picture maths</b>，做一题。<b>算对：</b>题目和图都出来，点 <b lang="en">Check</b> 有反应。</li>
    <li>做完把网开回来。</li></ol>
  <h3>二、备份</h3><ol>
    <li>在这一页点开「备份、恢复、换 iPad」，点「备份（存成文件）」。<b>算对：</b>跳出 iPad 的分享面板。如果写着「请再点一次」，就再点一次。</li>
    <li>选「存储到“文件”」，挑一个找得到的文件夹。<b>算对：</b>按钮下面写着「备份好了」。</li>
    <li>打开「文件」App，去刚才的文件夹。<b>算对：</b>有一个 <span lang="en">practice-backup</span> 开头、带今天日期的文件。</li></ol>
  <h3>三、换到另一台 iPad</h3><ol>
    <li>先在旧 iPad 上记下「更多」里「最近的练习」写着哪一天，再把备份文件用「隔空投送」传到新 iPad。</li>
    <li>新 iPad 用 Safari 打开同一个网址，按住 <b lang="en">Grown-ups</b> 3 秒进家长页。</li>
    <li>点开「备份、恢复、换 iPad」，点「选备份文件」，选刚传来的那个。<b>算对：</b>跳出一句话，写着备份里有几次练习、最近一次是哪天。</li>
    <li>点确定。<b>算对：</b>写着「已恢复」，「最近的练习」和旧 iPad 上的一样，写过的作文也看得到。</li>
    <li>没有第二台 iPad：换到主屏幕图标也是一样的步骤，图标和 Safari 的记录是分开的。</li></ol>
  <p><b>有一步不对：</b>不要清除网站数据，先截图，记下是第几步。记录还在原来那台 iPad 上。</p>`;

// ---------- After the first Today of a week ----------
// A week begins on Monday. The line only shows where the button for grown-ups is. It still has to be held.
function firstOfWeek() {
  const day = today(), monday = addDays(day, -((new Date(`${day}T12:00`).getDay() + 6) % 7));
  return state.log.filter(e => e.day && e.done && e.date >= monday && e.date <= day).length === 1;
}
const showLine = () => cheer === 'today' && firstOfWeek() ? '<button class="show-line" data-show>Show this to a grown-up</button>' : '';
if (typeof document !== 'undefined') document.getElementById('app').addEventListener('click', e => {
  if (!e.target.closest('[data-show]')) return;
  const b = document.querySelector('.home [data-hold]');
  b.classList.add('here'); b.scrollIntoView({ block: 'nearest' }); b.focus();
});
