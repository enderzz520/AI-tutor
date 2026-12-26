// Walks through real practices in WebKit and Chromium at two iPad sizes, and saves screenshots.
// Silent: Chromium is muted, and speechSynthesis is replaced by a stub that only records calls.
// Playwright is not part of this repo. Run:  NODE_PATH=<folder>/node_modules node tools/browser-check.js
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, webkit } = require('playwright');

const root = path.join(__dirname, '..'), shots = path.join(root, 'docs', 'screenshots');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.ttf': 'font/ttf' };
const SIZES = { landscape: { width: 1024, height: 690 }, portrait: { width: 810, height: 1000 } }; // room left for Safari's bars

const stubSpeech = voices => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: {
    getVoices: () => voices, cancel() {}, speak(u) { window.spoken.push(u.text); } } });
};
const AU = [{ name: 'US', lang: 'en-US' }, { name: 'AU', lang: 'en-AU' }];

async function open(browser, engine, size, base, voices = AU) {
  const context = await browser.newContext({ viewport: SIZES[size], hasTouch: true });
  await context.addInitScript(stubSpeech, voices);
  const page = await context.newPage(), problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('request', r => { if (!r.url().startsWith(base)) problems.push('outside request ' + r.url()); });
  const t = {
    page,
    press: async sel => { await page.waitForTimeout(360); await page.tap(sel); },
    saved: () => page.evaluate(() => JSON.parse(localStorage.getItem('ai-tutor'))),
    // Change the stored records while no question is on screen, then reload.
    edit: async (f, arg) => {
      await page.reload();
      await page.evaluate(([f, arg]) => { const s = JSON.parse(localStorage.getItem('ai-tutor')) || newState(); new Function('s', 'arg', f)(s, arg); localStorage.setItem('ai-tutor', JSON.stringify(s)); }, [f, arg]);
      await page.reload();
    },
    layout: async where => {
      const bad = await page.evaluate(() => {
        const out = [], scroller = document.scrollingElement, parent = !!document.querySelector('.parent');
        if (scroller.scrollWidth > innerWidth) out.push('sideways scroll');
        if (!parent && scroller.scrollHeight > innerHeight) out.push(`page taller than screen: ${scroller.scrollHeight}`);
        for (const el of document.querySelectorAll('p, li, .slot')) if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.push('text cut: ' + el.textContent);
        for (const el of document.querySelectorAll('.eq')) {
          const r = el.getBoundingClientRect(), box = el.closest('p, li').getBoundingClientRect();
          if (el.getClientRects().length !== 1) out.push('sum broken over lines: ' + el.textContent);
          if (r.right > box.right + 1) out.push('sum sticks out: ' + el.textContent);
        }
        const loose = [...document.querySelectorAll('.hint, .steps li')].map(el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('|')).join('|');
        if (/\d [+−×÷] \d/.test(loose)) out.push('sum not kept together: ' + loose);
        for (const b of document.querySelectorAll('button')) {
          if (parent) b.scrollIntoView({ block: 'center' });
          const r = b.getBoundingClientRect();
          for (const [x, y] of [[r.left + 8, r.top + r.height / 2], [r.right - 8, r.top + r.height / 2], [r.left + r.width / 2, r.top + 4], [r.left + r.width / 2, r.bottom - 4]])
            if (document.elementFromPoint(x, y) !== b) out.push('covered: ' + b.textContent);
        }
        if (parent) scrollTo(0, 0);
        return out;
      });
      assert.deepEqual(bad, [], `${engine} ${size} ${where}`);
    },
    shot: async name => {
      await t.layout(name);
      if (engine === 'webkit') await page.screenshot({ path: path.join(shots, `${size}-${name}.png`), fullPage: name.endsWith('parent') });
    },
    type: async n => { for (const d of String(n)) await page.tap(`[data-key="${d}"]`); },
    // Works out a sum from the text on screen, not from the app's own answer.
    solve: async () => {
      const text = (await page.innerText('.sum')).replace(/\s+/g, ' ').trim();
      let m;
      if ((m = text.match(/^(half|one third|one quarter) of (\d+)/))) return m[2] / { half: 2, 'one third': 3, 'one quarter': 4 }[m[1]];
      if ((m = text.match(/^(\d+) ([+−×÷]) (\d+) =/))) return { '+': +m[1] + +m[3], '−': m[1] - m[3], '×': m[1] * m[3], '÷': m[1] / m[3] }[m[2]];
      const [n, sum] = text.split(' = ');
      return n - sum.split('+').reduce((s, x) => s + Number(x), 0);
    },
    openParent: async () => {
      const box = await page.locator('[data-hold]').boundingBox();
      await page.mouse.move(box.x + 20, box.y + 20);
      await page.mouse.down(); await page.waitForSelector('.parent', { timeout: 4500 }); await page.mouse.up();
    },
    close: async () => { assert.deepEqual(problems, []); await context.close(); },
  };
  await page.goto(base);
  return t;
}

async function checkUp(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved, layout } = t;
  await page.evaluate(() => document.fonts.load('40px "Edu SA Beginner"'));
  assert.ok(await page.evaluate(() => [...document.fonts].some(f => f.status === 'loaded')), 'font did not load');
  assert.match(await page.innerText('#app'), /Some questions will be hard\. That is OK\./);
  await t.shot('1-check-start');
  await press('[data-do=start]');
  const answer = async right => {
    const a = await t.solve();
    await t.type(right ? a : a + 1);
    await layout('check-up sum');
    await press('[data-do=check]');
    assert.equal(await page.locator('.verdict').count(), 0, 'the check-up must not show right or wrong');
  };
  await answer(true); // skill 1 right
  await answer(false); // skill 2: a slip
  assert.equal((await saved()).placement.missed, true);

  // Refresh: same question. Next day: same place, second try of the same skill.
  const text = await page.innerText('.sum');
  await page.reload();
  assert.equal(await page.innerText('[data-do=start]'), 'Keep going');
  await press('[data-do=start]');
  assert.equal(await page.innerText('.sum'), text);
  await t.edit("s.session.date = s.log[0].date = '2026-01-01';");
  assert.equal(await page.innerText('[data-do=start]'), 'Keep going');
  await press('[data-do=start]');
  assert.equal((await saved()).session.items[0].id, 'add20');
  await answer(true);
  await t.shot('2-check-sum');
  for (let i = 0; i < 2; i++) { await answer(false); await press('[data-do=unsure]'); } // skills 3 and 4: not yet
  await answer(true); // skill 5
  await press('[data-do=unsure]'); await press('[data-do=unsure]'); // skill 6: third "not yet", on to spelling
  assert.match(await page.innerText('.big'), /Write the word/);
  assert.equal(await page.evaluate(() => window.spoken.length), 3);
  await layout('check-up word');
  await press('[data-do=show]'); await press('[data-do=right]');
  for (let i = 0; i < 2; i++) { await press('[data-do=show]'); await press('[data-do=wrong]'); }
  await press('[data-do=unsure]');
  await page.waitForSelector('text=All done for today.');
  const s = await saved();
  assert.deepEqual(s.placement.notYet, ['sub20', 'add2d1d', 'add2d2dCarry']);
  assert.deepEqual([s.placement.done, Object.keys(s.math).length, Object.keys(s.words).length, s.placement.groupsNotYet.length], [true, 3, 5, 3]);
  await t.openParent();
  assert.match(await page.innerText('.parent'), /算术：会 3 项。从「20 以内减法」开始练/);

  // Check-up again: cancel, then agree. Another site's key must survive.
  await page.evaluate(() => localStorage.setItem('other-site', 'keep me'));
  page.once('dialog', d => d.dismiss()); await press('[data-do=restart]');
  assert.deepEqual(await saved(), s);
  page.once('dialog', d => d.accept()); await press('[data-do=restart]');
  await page.waitForFunction(() => document.getElementById('restarted').textContent.includes('好了'));
  assert.deepEqual([(await saved()).placement.done, (await saved()).math], [false, {}]);
  await layout('parent with a saved copy');
  await page.tap('[data-saved]');
  page.once('dialog', d => d.accept()); await press('[data-do=restore]');
  assert.deepEqual(await saved(), s);
  assert.equal(await page.evaluate(() => localStorage.getItem('other-site')), 'keep me');
  await t.close();
}

async function practice(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved, layout } = t;
  // A child who knew 12 skills and 5 word groups, and missed the next 3 of each. Two weeks of made-up history for the parent page.
  await t.edit(`const day = n => addDays(dateStr(new Date()), n), known = { stage: 3, due: day(5) };
    s.placement = { done: true, date: day(-9), skill: 15, missed: false, notYet: SKILL_IDS.slice(12, 15), group: 8, groupsNotYet: [5, 6, 7] };
    for (const id of SKILL_IDS.slice(0, 12)) s.math[id] = known;
    for (const w of WORD_IDS.slice(0, 25)) s.words[w] = known;
    s.think.help = ['moreThan']; s.think.at = 2;
    s.dict.records.a1 = { ok: true, date: day(-5) }; s.dict.streak = 1;
    s.log = [{ date: day(-9), seconds: 780, done: true, kind: 'check' }, { date: day(-5), seconds: 610, done: true, kind: 'practice', think: { id: 'moreThan', ok: false }, dict: { id: 'a1', marks: [true, true, true] } }];`);
  await press('[data-do=start]');
  const plan = (await saved()).session.items;
  assert.deepEqual(plan.map(i => i.kind).join(' '), 'math math math math math math think word word word dict');
  assert.deepEqual([...new Set(plan.slice(0, 6).map(i => i.id))], ['times5and10', 'sub3', 'add3']);

  // Sums: first one wrong, refresh on the feedback, then half an answer and refresh
  const right = await t.solve();
  await t.type(right + 1); await press('[data-do=check]');
  const wrote = `You wrote ${right + 1}. The answer is ${right}.`;
  assert.equal(await page.innerText('.verdict'), wrote);
  await t.shot('3-sum-wrong');
  await page.reload(); await press('[data-do=start]');
  assert.equal(await page.innerText('.verdict'), wrote);
  await press('[data-do=next]');
  const second = await page.innerText('.sum');
  await t.type(9); await page.reload(); await press('[data-do=start]');
  assert.equal(await page.innerText('.sum'), second);
  for (let i = 0; i < 5; i++) {
    await t.type(await t.solve()); await layout('sum'); await press('[data-do=check]');
    assert.match(await page.innerText('.verdict'), /that is right/);
    await press('[data-do=next]');
  }

  // Thinking question, wrong, with the steps. The story here is the "groupsPlus" type.
  const [n, each, extra] = (await page.innerText('.story')).match(/\d+/g).map(Number);
  await t.type(n * each + extra + 1);
  await t.shot('4-think');
  await press('[data-do=check]');
  assert.equal(await page.innerText('.verdict'), `You wrote ${n * each + extra + 1}. The answer is ${n * each + extra}.`);
  assert.equal(await page.locator('.steps li').count(), 2);
  await t.shot('5-think-wrong');
  await page.reload(); await press('[data-do=start]');
  assert.equal(await page.locator('.steps li').count(), 2);
  await press('[data-do=next]');

  // Spelling
  for (let i = 0; i < 3; i++) {
    const word = plan[7 + i].id, heard = await page.evaluate(() => window.spoken.splice(0));
    assert.equal(heard[0], word); assert.equal(heard.length, 3);
    assert.ok(!(await page.innerText('#app')).toLowerCase().includes(word), 'the word must stay hidden');
    await layout('word');
    await press('[data-do=show]');
    assert.equal(await page.innerText('.word'), word);
    if (!i) await t.shot('6-spelling-answer');
    await press(i ? '[data-do=right]' : '[data-do=wrong]');
  }

  // Whole sentence
  let heard = await page.evaluate(() => window.spoken.splice(0));
  assert.deepEqual(heard, ['We had soup for lunch.', 'We had soup for lunch.']);
  await press('[data-do=again]');
  assert.equal(await page.evaluate(() => window.spoken.splice(0).length), 2);
  await t.shot('7-sentence');
  await press('[data-do=show]');
  assert.equal(await page.innerText('.whole'), 'We had soup for lunch.');
  assert.match(await page.evaluate(() => getComputedStyle(document.querySelector('.whole')).fontFamily), /Edu SA Beginner/);
  assert.ok(await page.isDisabled('[data-do=marked]'));
  await page.tap('[data-mark="0"][data-value=true]'); await page.tap('[data-mark="1"][data-value=true]');
  await page.reload(); await press('[data-do=start]');
  assert.equal(await page.locator('[aria-pressed=true]').count(), 2);
  await page.tap('[data-mark="2"][data-value=false]');
  await t.shot('8-sentence-answer');
  await press('[data-do=marked]');
  await page.waitForSelector('text=All done for today.');
  await layout('end');

  // Parent page: records, bad and good restore
  const after = await saved();
  await t.openParent();
  const text = await page.innerText('.parent');
  for (const part of ['从「5 和 10 的乘法」开始练', '「比多少」这一类需要大人一起看', '几组再加几个，做错', '标点有错', '会了 25 个，在练 2 个']) assert.ok(text.includes(part), part);
  await t.shot('9-parent');
  const backup = await page.inputValue('#backup');
  await press('[data-do=copy]');
  await page.waitForFunction(() => document.getElementById('copied').textContent);
  await page.fill('#paste', backup.slice(0, -9)); await press('[data-do=restore]');
  assert.match(await page.innerText('#restored'), /没有改动/);
  assert.deepEqual(await saved(), after);

  // Next practice: everything that was wrong is back
  await press('[data-do=home]'); await press('[data-do=start]');
  const again = (await saved()).session.items;
  assert.equal(again[0].id, 'times5and10');
  assert.equal(again.find(i => i.kind === 'word').id, plan[7].id);
  const think = again.find(i => i.kind === 'think');
  assert.equal(think.id, 'groupsPlus');
  assert.equal(again.at(-1).id, 'a2');

  // 15 minutes are up: this question can be finished, then it ends
  await t.edit('s.log.at(-1).seconds = 900;'); await press('[data-do=start]');
  await t.type(await t.solve()); await press('[data-do=check]'); await press('[data-do=next]');
  await page.waitForSelector('text=All done for today.');
  await t.close();
}

// Every thinking type, the longest sums and every sentence must fit on the screen.
async function fits(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, layout } = t;
  const show = async (item, where) => {
    await page.evaluate(item => { state.session = { date: today(), kind: 'practice', pos: 0, items: [item] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice' }]; screen = 'work'; typed = '888'; render(); }, item);
    await layout(where);
  };
  const items = await page.evaluate(() => {
    const longest = make => Array.from({ length: 300 }, () => make(Math.random)).sort((a, b) => (b.text + (b.hint || b.steps.join())).length - (a.text + (a.hint || a.steps.join())).length)[0];
    return [...SKILLS.map(s => ({ kind: 'math', id: s.id, ...longest(s.make) })), ...THINK.map(s => ({ kind: 'think', id: s.id, ...longest(s.make) }))];
  });
  for (const item of items) { await show(item, item.id); await show({ ...item, ok: false, given: 888 }, item.id + ' wrong'); }
  for (const id of await page.evaluate(() => SENTENCE_IDS)) await show({ kind: 'dict', id, shown: true, marks: [null, null, null] }, id);
  for (const id of await page.evaluate(() => WORD_IDS)) await show({ kind: 'word', id, shown: true }, id);
  // What is read aloud has no speech marks
  const spoken = await page.evaluate(() => { window.spoken.length = 0; SENTENCE_IDS.forEach(id => readAloud({ kind: 'dict', id })); return window.spoken; });
  assert.equal(spoken.length, 80);
  for (const s of spoken) assert.match(s, /^[A-Za-z' ,.?!]+$/);

  // Unreadable records are set aside, not deleted. Records from the first sample are kept too.
  await page.evaluate(() => { screen = 'start'; localStorage.setItem('ai-tutor', '{broken'); }); await page.reload();
  assert.match(await page.innerText('.warn'), /grown-up/);
  assert.equal(await page.evaluate(() => localStorage.getItem('ai-tutor-broken')), '{broken');
  await layout('broken');
  await page.evaluate(() => localStorage.setItem('ai-tutor', '{"v":1}')); await page.reload();
  assert.equal(await page.evaluate(() => localStorage.getItem('ai-tutor-v1')), '{"v":1}');
  assert.equal((await t.saved()).v, 2);
  await t.close();

  // No English voice: say so, and let a grown-up read
  const q = await open(browser, engine, size, base, [{ name: 'ZH', lang: 'zh-CN' }]);
  await q.edit("s.placement.done = true; s.log = [{ date: dateStr(new Date()), seconds: 0, done: false, kind: 'practice' }]; s.session = { date: dateStr(new Date()), kind: 'practice', pos: 0, items: [{ kind: 'dict', id: 'c3', marks: [null, null, null] }] };");
  await q.press('[data-do=start]');
  assert.match(await q.page.innerText('.warn'), /cannot read aloud/);
  await q.layout('no voice');
  await q.press('[data-do=peek]');
  assert.match(await q.page.innerText('.sentence'), /Come and look/);
  await q.layout('no voice, shown');
  await q.close();
}

(async () => {
  fs.mkdirSync(shots, { recursive: true });
  const server = http.createServer((req, res) => {
    const file = path.join(root, req.url === '/' ? 'index.html' : path.normalize(decodeURIComponent(req.url)));
    if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'text/plain' }).end(fs.readFileSync(file));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browsers = { webkit: await webkit.launch(), chromium: await chromium.launch({ args: ['--mute-audio'] }) };
  const jobs = Object.entries(browsers).flatMap(([name, b]) => Object.keys(SIZES).flatMap(size => [checkUp, practice, fits].map(async f => {
    await f(b, name, size, base);
    console.log(`ok  ${name} ${size} ${f.name}`);
  })));
  const results = await Promise.allSettled(jobs);

  // Opening the file by double click works too
  const page = await browsers.webkit.newPage();
  await page.addInitScript(stubSpeech, AU);
  await page.goto('file://' + path.join(root, 'index.html'));
  await page.waitForTimeout(400); await page.tap?.('[data-do=start]').catch(() => page.click('[data-do=start]'));
  await page.waitForSelector('.keys');
  await page.evaluate(() => document.fonts.ready);
  const font = await page.evaluate(() => [...document.fonts][0].status);
  console.log(`file:// opens, font ${font}`);

  for (const b of Object.values(browsers)) await b.close();
  server.close();
  const failed = results.filter(r => r.status === 'rejected');
  failed.forEach(r => console.error(r.reason));
  process.exitCode = failed.length || font !== 'loaded' ? 1 : 0;
})();
