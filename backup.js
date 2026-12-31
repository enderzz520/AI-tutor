// The backup as one file, with the handwriting, and back again. Also the drawer for the last questions that went wrong (see report.js).
// A backup is the text of exportBackup in core.js with two more things in it: missed and ink. So an older page can read a new one, and this page reads the old ones.
// Everything stays under names that start with KEY: -missed (the questions), -backup (the day of the last backup), -broken-<date and time> (records that could not be read, word for word), -lost (what the parent page says about them).
if (typeof module !== 'undefined') Object.assign(globalThis, require('./core.js'), { REPORT: require('./report.js') });

const BACKUP = (() => {
  const EVERY = 7; // days
  const read = key => { try { return localStorage.getItem(KEY + key); } catch { return null; } };
  const write = (key, text) => { try { localStorage.setItem(KEY + key, text); return true; } catch { return false; } };

  // ---------- Records that could not be read ----------
  // lost: from importBackup, or nothing when not one record could be read. The text is set aside with its date, next to the ones before it.
  // Only when there is no room does the oldest one go, and never one of the last two.
  const NAMES = { placement: '找起点', math: '算术', words: '拼写', think: '思考题', dict: '听写整句', topics: '知识点', challenge: '挑战题', reading: '阅读', said: '最近出过的题', echo: '最近出过的题', lessons: '小课', writing: '写作', spell: '教音和听力', exam: '小考', quick: '快算', ways: '问过的说法', reason: '每周一道「为什么」', log: '练习日期' };
  const brokenCopies = () => { try { return Object.keys(localStorage).filter(k => k.startsWith(KEY + '-broken')).sort().reverse(); } catch { return []; } };
  function setBroken(raw, lost) {
    const note = () => write('-lost', JSON.stringify({ date: today(), ...(lost && { count: lost.length, names: [...new Set(lost.map(n => NAMES[n]))] }) })), old = brokenCopies();
    if (old.some(k => localStorage.getItem(k) === raw)) return true; // opened again before anything was saved
    const name = `-broken-${today()} ${new Date().toTimeString().slice(0, 8)}`, free = Array.from({ length: 99 }, (_, n) => n ? `${name}.${String(n).padStart(2, '0')}` : name).find(k => read(k) === null);
    for (;;) {
      if (write(free, raw)) { note(); return true; }
      if (old.length < 2) return false;
      localStorage.removeItem(old.pop());
    }
  }
  // A line of the log went, so the practices that are under way point to another place. Their own line may be the one that went.
  function moved(s, lost) {
    const gone = lost.log ?? [];
    if (gone.includes(s.at)) return false;
    s.at -= gone.filter(n => n < s.at).length;
    return true;
  }
  // For two weeks, or until a backup was put back
  function lostSays() {
    let l; try { l = JSON.parse(read('-lost')); } catch {}
    if (!l || !/^\d{4}-\d\d-\d\d$/.test(l.date) || addDays(l.date, 14) < today()) return '';
    const day = `${Number(l.date.slice(5, 7))} 月 ${Number(l.date.slice(8))} 日`;
    return `<p class="warn">${l.count ? `${day}打开时，有 ${Number(l.count)} 条记录坏了，没有用（${l.names.map(n => Object.values(NAMES).includes(n) ? n : '其他').join('、')}）。其余的都还在，照常练。` : `${day}打开时，整份记录读不出来，只好重新开始。`}坏的那份原样存着，没有删。有备份的话，到下面「备份、恢复、换 iPad」里恢复。</p>`;
  }

  // ---------- Questions that went wrong ----------
  // They are only for the parent page. No room for them, or something odd in them: the practice goes on, and the records are safe.
  function questions() { try { return Object.fromEntries(Object.entries(JSON.parse(read('-missed')) ?? {}).filter(([, list]) => Array.isArray(list) && list.length && list.every(m => typeof m?.ask === 'string' && typeof m.date === 'string'))); } catch { return {}; } }
  function noteMiss(item) {
    try {
      const point = item.kind === 'challenge' ? 'challenge' : topicOf(item), topic = REPORT.isKept(point) ? point : REPORT.otherOf(item.kind);
      if (topic) for (const m of REPORT.misses(item, today()).reverse()) noteOwn(topic, m);
    } catch {}
  }
  // For the doors with questions of their own (lessons, writing, quick sums): { ask, said, right }
  function noteOwn(topic, m) { try { write('-missed', JSON.stringify(REPORT.keep(questions(), topic, { date: today(), ...m }))); } catch {} }

  // ---------- The handwriting as text ----------
  // Whole tenths of a point on the paper, two bytes each
  const bytesOf = line => new Uint8Array(Int16Array.from(line, n => Math.max(-32768, Math.min(32767, Math.round(n * 10)))).buffer);
  const toText = line => { let s = ''; for (const b of bytesOf(line)) s += String.fromCharCode(b); return btoa(s); };
  const toLine = text => Float32Array.from(new Int16Array(Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer), n => n / 10);
  const packInk = (keys, rows) => rows.map(({ piece, name, unit, topic, lines }, i) => ({ key: keys[i], piece, name, unit, topic, lines: lines.map(l => [toText(l.p), l.fix ? 1 : 0]) }));
  // Only pages that are what they should be. Everything else is left out and counted.
  function unpackInk(ink) {
    const good = [];
    for (const r of Array.isArray(ink) ? ink : []) try {
      const { piece, name, unit, topic = null } = r;
      if (!/^[a-z0-9-]{1,40}$/.test(piece) || !/^(plan-[0-3]|(page|stop|cap|part[1-3]|olda?)-[0-7]|(warm|newa?)-0)$/.test(name) || !/^[a-z0-9]{1,20}$/.test(unit) || !(topic === null || Number.isInteger(topic))) continue;
      const lines = r.lines.map(([text, fix]) => ({ p: toLine(text), fix: !!fix }));
      if (lines.every(l => l.p.length && l.p.length % 2 === 0)) good.push({ key: `${piece}/${name}`, row: { piece, name, unit, topic, lines } });
    } catch {}
    return good;
  }

  // ---------- Out ----------
  const text = ink => JSON.stringify({ ...JSON.parse(exportBackup(state)), missed: REPORT.bare(questions()), ...(ink?.length && { ink }), ...(typeof hero === 'string' && { hero }) });
  const restoreHero = h => { if (typeof isHero === 'function' && isHero(h)) { hero = h; try { localStorage.setItem(HERO_KEY, h); } catch {} } };
  async function inkNow() {
    await saveInk();
    const keys = await inkStore('readonly', store => store.getAllKeys());
    return packInk(keys, await inkStore('readonly', store => store.getAll()));
  }
  let ready = null, saying = ''; // ready: a file that is made and only waits for a tap
  const say = line => { saying = line; for (const p of document.querySelectorAll('.backup-says')) p.textContent = line; };
  const mark = () => write('-backup', today());
  async function save() {
    let file = ready, lost = '';
    if (!file) {
      say('正在准备……');
      let ink = [];
      if (document.getElementById('with-ink')?.checked ?? true) try { ink = await inkNow(); } catch { lost = '手写的字这次读不出来，没有放进去。'; }
      file = new File([text(ink)], `practice-backup-${today()}.json`, { type: 'application/json' });
    }
    ready = null;
    if (navigator.canShare?.({ files: [file] })) try { await navigator.share({ files: [file] }); done('备份好了。', lost); return; } catch (e) {
      if (e.name === 'AbortError') { say('已取消，这次没有备份。'); return; }
      if (e.name === 'NotAllowedError') { ready = file; say(`${lost}文件做好了，请再点一次「备份」。`); return; } // it took too long after the tap
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    done('备份文件已下载，在「文件」App 的「下载」里。', lost);
  }
  function done(line, lost) { mark(); say(line + lost); if (screen === 'parent') render(); }

  // ---------- In ----------
  async function restore(raw) {
    const tell = line => { const p = document.getElementById('restored'); if (p) p.textContent = line; };
    let incoming, more;
    const lost = [];
    try { more = JSON.parse(raw.trim()); incoming = importBackup(raw.trim(), lost); if (lost.length && !incoming.log.length) throw new Error('nothing in it'); }
    catch { tell('备份内容不完整或不正确。现有记录没有改动。'); return; }
    const pages = unpackInk(more.ink), odd = (Array.isArray(more.ink) ? more.ink.length : 0) - pages.length;
    const last = incoming.log.length ? `，最近一次是 ${incoming.log.at(-1).date}` : '';
    const going = [state.session, ...Object.values(state.parked)].filter(s => s && s.date === today() && (s.pos || s.items[0].ok !== undefined)), stay = s => JSON.stringify(state.log[s.at]) === JSON.stringify(incoming.log[s.at]); // the same practice is in the file: it can go on
    const bad = lost.length ? `\n其中 ${lost.length} 条坏了（${[...new Set(lost.map(n => NAMES[n]))].join('、')}），不会放回来，其余照用。` : '', half = going.some(s => !stay(s)) ? '\n这台设备上有做到一半的练习，恢复以后不能接着做。已经答过的，会存在另存的那份里。' : '';
    const byHand = !pages.length && incoming.writing.some(p => p.ink?.length) ? '\n注意：手写的字不在这份里。要连手写一起搬，请先取消，到旧 iPad 上用「备份（存成文件）」。这台 iPad 上已有的手写不会动。' : '';
    if (!confirm(`备份里有 ${incoming.log.length} 次练习${last}${pages.length ? `，还有 ${pages.length} 页手写的字` : ''}。\n这台设备现有 ${state.log.length} 次练习，会被备份替换。${bad}${half}${byHand}\n继续吗？`)) { tell('已取消。现有记录没有改动。'); return; }
    if (state.log.length && !setAside(text())) { tell('没能把现有记录另存，所以没有恢复。现有记录没有改动。请先清理一下存储空间。'); return; }
    const old = state, stayed = going.filter(stay);
    state = incoming;
    if (old.session && stayed.includes(old.session)) state.session = old.session;
    state.parked = Object.fromEntries(Object.entries(old.parked).filter(([, s]) => stayed.includes(s)));
    saveNow();
    if (saveFailed) { state = old; tell('没能保存。现有记录没有改动。'); return; }
    if (more.hero !== undefined) restoreHero(more.hero);
    if (more.missed) write('-missed', JSON.stringify(REPORT.take(questions(), more.missed)));
    broken = false;
    try { localStorage.removeItem(KEY + '-lost'); } catch {}
    mark(); // the file is there
    let line = '已恢复。';
    if (pages.length) try { // what is already on this iPad is never written over
      const here = new Set(await inkStore('readonly', store => store.getAllKeys())), fresh = pages.filter(p => !here.has(p.key));
      if (fresh.length) await inkStore('readwrite', store => { let r; for (const { key, row } of fresh) r = store.put(row, key); return r; });
      line = `已恢复，包括 ${pages.length} 页手写的字。`;
    } catch { line = '练习记录已恢复。手写的字没能存下，请看看存储空间，再恢复一次。'; }
    render();
    tell(line + (odd ? `有 ${odd} 页手写的字坏了，没有放回来。` : ''));
  }
  const saveNow = () => window.save(); // the one in app.js. save here makes the file

  // ---------- On the parent page ----------
  const daysSince = day => { let n = 0; for (let d = day; d < today() && n < 999; d = addDays(d, 1)) n++; return n; };
  const lastDay = () => { const d = read('-backup'); return /^\d{4}-\d\d-\d\d$/.test(d ?? '') ? d : null; };
  const lastSays = () => lastDay() ? `上次备份 ${lastDay()}` : isLate() ? '' : '还没有备份过'; // late: the first screen says it, once
  // More than 7 days since the last one, or since the first practice
  function isLate() { const from = lastDay() ?? state.log[0]?.date; return !!from && daysSince(from) > EVERY; }
  // Over the road at the top of a question: what the child answers now is not being kept. app.js calls it after every save and every new screen
  function saveSign() {
    const on = saveFailed && ['work', 'lesson'].includes(screen), sign = document.getElementById('save-sign');
    if (on && !sign) document.body.append(Object.assign(document.createElement('p'), { id: 'save-sign', textContent: 'Please get a grown-up. This iPad cannot save your answers.' })); else if (!on) sign?.remove();
    document.getElementById('save-sign')?.setAttribute('role', 'alert');
  }
  const onHome = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function reminder() {
    if (onHome() && !state.log.length) return '<p class="remind">这个图标里还没有记录。以前在 Safari 里练过的话，先到下面「备份、恢复、换 iPad」里选备份文件恢复，再让孩子练。</p>';
    const late = isLate();
    if (!late && !saying) return '';
    return `<p class="remind"><span class="backup-says" role="status">${saying || (lastDay() ? `已经 ${daysSince(lastDay())} 天没备份了。` : `第一次练到现在 ${daysSince(state.log[0].date)} 天，还没有备份过。`)}</span>${late ? '<button data-backup="save">现在备份</button>' : ''}</p>`;
  }
  const keepSays = () => { const k = read('-kept'); return k === 'yes' ? '浏览器已经答应长期保留这些记录。' : k === 'no' ? '浏览器没有答应长期保留这些记录，请每周备份一次。' : '还没有问过浏览器要不要长期保留这些记录，请每周备份一次。'; };
  const parent = saved => `
      <h3>备份</h3>
      <p>记录只在这台 iPad 上。清除网站数据，或者很多天不打开，Safari 都可能把它删掉。每周备份一次，存到「文件」或发给自己。</p>
      <p>${keepSays()}</p>
      <label class="tick"><input type="checkbox" id="with-ink" checked> 把孩子手写的作文也放进去</label>
      <p>孩子答过的题都会放进去。<b>这两样不在备份里：</b></p>
      <ul><li><b>朗读的录音。</b>只在这台 iPad 上，换了 iPad 就没有了。想留的，先放出来，用别的手机录一份。</li><li><b>做到一半的那一节。</b>先让孩子做完再备份；不然换了 iPad，要从新的一节开始。</li></ul>
      <button class="go" data-backup="save">备份（存成文件）</button>
      <p class="backup-says" role="status">${saying}</p>
      <h3>恢复</h3>
      <p>选以前存的备份文件。会先告诉你里面有什么，你点了确定才换。换之前，现在的记录会另存一份。</p>
      <label class="pick">选备份文件<input type="file" id="backup-file"></label>
      <p role="status" id="restored"></p>
      <h3>换一台 iPad，分三步</h3>
      <ol><li>旧 iPad：点上面的「备份（存成文件）」，用「隔空投送」传给新 iPad，或存到 iCloud 云盘。</li>
        <li>新 iPad：用 Safari 打开同一个网址，按住 Grown-ups 3 秒进家长页，到这里点「选备份文件」。</li>
        <li>看一眼第一屏的日子和次数对不对。对了，旧的那台就不要再练了，两台的记录不会合在一起。</li></ol>
      <h3>放到主屏幕，像 App 一样打开</h3>
      <p>没有网也能练：先在有网时打开一次，等一分钟。录音会在后台慢慢自动存好；还没存到的，没有网时用 iPad 自带的声音读。想马上全部存好，到下面「更多」里点「把声音都存到这台 iPad」。</p>
      <p><b>主屏幕图标的记录和 Safari 是分开的。</b>已经在 Safari 里练过的，先备份；再点 Safari 的分享按钮、「添加到主屏幕」；从新图标打开，到这里选备份文件恢复。以后只从图标进。</p>
      <details><summary>老办法：复制一段文字（不带手写的字）</summary><div>
      <p>这份文字里没有手写的作文。要连手写一起搬，请用上面的「备份（存成文件）」。</p>
      <button data-do="copy">复制备份</button>
      <label>备份内容<textarea id="backup" readonly>${text().replace(/&/g, '&amp;').replace(/</g, '&lt;')}</textarea></label>
      <p role="status" id="copied"></p>
      <label>把备份内容粘贴到这里<textarea id="paste" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea></label>
      ${saved.map(k => `<button data-saved="${k}">放入 ${k.slice(SAVED.length)} 另存的记录</button>`).join('')}
      ${brokenCopies().map(k => `<button data-saved="${k}">放入${k === KEY + '-broken' ? '以前' : ` ${k.slice(KEY.length + 8)} `}读不全的那份</button>`).join('')}
      <button data-do="restore">粘贴恢复</button></div></details>`;

  if (typeof document !== 'undefined') {
    const app = document.getElementById('app');
    app.addEventListener('click', e => { if (e.target.closest('[data-backup]')) save(); });
    app.addEventListener('change', async e => {
      if (e.target.id !== 'backup-file' || !e.target.files[0]) return;
      const raw = await e.target.files[0].text();
      e.target.value = ''; // the same file can be picked again
      restore(raw);
    });
  }
  return { saveSign, setBroken, brokenCopies, moved, lostSays, questions, noteMiss, noteOwn, packInk, unpackInk, text, mark, restore, isLate, lastSays, reminder, parent };
})();

if (typeof module !== 'undefined') module.exports = BACKUP;
