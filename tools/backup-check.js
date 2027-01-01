// The backup as a file and back again, the reminder, a full iPad, and "a few of this kind" from the parent page. Silent.
//   NODE_PATH=<folder>/node_modules node tools/backup-check.js webkit     or chromium. SHOTS=<folder> saves screenshots
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const engine = process.argv[2] ?? 'webkit', browserType = require('./quiet.js')[engine], root = path.join(__dirname, '..');
const C = require('../core.js'), { pretendChild } = require('./pretend-child.js');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.ttf': 'font/ttf', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : new URL(q.url, 'http://x').pathname); if (!fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'text/plain' }).end(fs.readFileSync(f)); });

(async () => {
  await new Promise(go => server.listen(0, go));
  const base = `http://localhost:${server.address().port}/`, browser = await browserType.launch(), today = C.dateStr(new Date());
  const note = text => console.log(`${engine}: ${text}`);
  const ipad = async (records, before, size = { width: 1024, height: 690 }) => {
    const context = await browser.newContext({ viewport: size, hasTouch: true, acceptDownloads: true }), page = await context.newPage(), bad = [];
    page.on('pageerror', e => bad.push(e.message)); page.on('dialog', d => { page.asked = d.message(); d.accept(); });
    await page.addInitScript(() => { try { localStorage.getItem('ai-tutor-hero') ?? localStorage.setItem('ai-tutor-hero', 'smarthog'); } catch {} }); // a friend was picked long ago
    if (before) await page.addInitScript(before);
    await page.goto(base); if (records) { await page.evaluate(r => { for (const k in r) localStorage.setItem(k, r[k]); }, records); await page.reload(); }
    await page.waitForTimeout(400);
    return { page, saved: () => page.evaluate(() => JSON.parse(localStorage.getItem('ai-tutor'))), missed: () => page.evaluate(() => localStorage.getItem('ai-tutor-missed')),
      ink: () => page.evaluate(async () => { const keys = await inkStore('readonly', s => s.getAllKeys()), rows = await inkStore('readonly', s => s.getAll()); return rows.map((r, i) => [keys[i], r.unit, r.lines.map(l => [[...l.p].map(n => Math.round(n * 10)), l.fix])]); }),
      parent: async () => { const b = await page.locator('.grownups[data-hold]').boundingBox(); await page.mouse.move(b.x + 20, b.y + 20); await page.mouse.down(); await page.waitForSelector('.parent', { timeout: 10000 }); await page.mouse.up(); await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); },
      shot: async name => { if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, `${engine}-${name}.png`) }); },
      close: async () => { assert.deepEqual(bad, []); await context.close(); } };
  };
  // NEAR: no lesson, so its button makes five questions (rounding has a lesson now). Wrong on two days only: after three it would rest for two weeks, without that button
  const child = pretendChild(today), NEAR = 'mt_ehGS_uVSJv', REST = 'mt_own_nearest';
  for (const id of [NEAR, REST]) child.topics[id] = { stage: 0, due: today, level: 1, run: -1 };
  child.log.filter(e => e.done).slice(-4).forEach((e, n) => { e.wrong = [...e.wrong ?? [], REST, ...n > 1 ? [NEAR] : []]; });
  const noShare = () => { navigator.canShare = undefined; }, says = p => p.locator('.backup-says').last().innerText();
  const records = { 'ai-tutor': JSON.stringify(child), 'ai-tutor-missed': JSON.stringify({ mt_U0waNfD8PB: [{ date: today, ask: '3 + 4 = ?', said: '8', right: '7' }] }) };
  let file;

  { // Out: reminder, file
    const t = await ipad(records, () => { navigator.canShare = undefined; try { localStorage.setItem('ai-tutor-hero', 'lucy'); } catch {} }), { page } = t;
    await page.evaluate(() => inkStore('readwrite', s => { for (const [i, name] of ['stop-0', 'cap-0', 'part1-0', 'part2-0', 'part3-1', 'old-0', 'olda-0', 'new-0', 'newa-0'].entries()) s.put({ piece: 'snail-a1', name, unit: 'snail', topic: 0, lines: Array.from({ length: i + 1 }, (_, n) => ({ p: Float32Array.from([n, i, n + 1, 9.5]), fix: false })) }, `snail-a1/${name}`); /* what a child made in step 4 */ s.put({ piece: 'snail-a1', name: 'plan-0', unit: 'snail', topic: 0, lines: [{ p: Float32Array.from([1.5, 2, 30.4, 700.1]), fix: false }] }, 'snail-a1/plan-0'); return s.put({ piece: 'snail-a1', name: 'page-0', unit: 'snail', topic: 0, lines: [{ p: Float32Array.from([5, 6]), fix: true }] }, 'snail-a1/page-0'); }));
    const ink = await t.ink(), was = await t.saved();
    await t.parent(); assert.match(await page.innerText('.remind'), /还没有备份过/); await t.shot('remind');
    const [got] = await Promise.all([page.waitForEvent('download'), page.locator('.remind button').tap()]);
    assert.equal(got.suggestedFilename(), `practice-backup-${today}.json`); file = await got.path().then(p => fs.readFileSync(p, 'utf8')); assert.equal(JSON.parse(file).hero, 'lucy');
    await page.waitForFunction(() => /已下载/.test(document.querySelector('.remind')?.innerText)); assert.equal(await page.locator('.remind button').count(), 0);
    await page.evaluate(() => localStorage.setItem('ai-tutor-backup', addDays(today(), -8))); await page.reload(); await page.waitForTimeout(400); await t.parent(); assert.match(await page.innerText('.remind'), /已经 8 天没备份了/);
    note('one tap makes a file, and the reminder comes after 7 days');
    // The share sheet: cancelled, too slow, done
    await page.evaluate(() => { navigator.canShare = () => true; window.how = 'AbortError'; navigator.share = async d => { if (how) throw new DOMException('', how); window.sent = d.files[0].name; }; });
    await page.locator('.remind button').tap(); await page.waitForFunction(() => /已取消/.test(document.querySelector('.backup-says').textContent)); assert.notEqual(await page.evaluate(() => localStorage.getItem('ai-tutor-backup')), today);
    await page.evaluate(() => { how = 'NotAllowedError'; }); await page.locator('.remind button').tap(); await page.waitForFunction(() => /再点一次/.test(document.querySelector('.backup-says').textContent));
    await page.evaluate(() => { how = ''; }); await page.locator('.remind button').tap(); await page.waitForFunction(() => /备份好了/.test(document.querySelector('.backup-says').textContent)); assert.equal(await page.evaluate(() => sent), got.suggestedFilename());
    note('the share sheet: cancelled is not a backup, too slow asks for another tap, then done');
    await t.close();

    // In: a new iPad gets everything
    const n = await ipad(null, noShare); await n.parent();
    await n.page.evaluate(() => localStorage.setItem('marble_island_run_save_v1', '{"heroId":"smarthog"}'));
    const smartBefore = await n.page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => !k.startsWith('ai-tutor')).sort().map(k => [k, localStorage.getItem(k)])));
    await n.page.setInputFiles('#backup-file', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(file) });
    await n.page.waitForFunction(() => /已恢复/.test(document.getElementById('restored')?.textContent));
    assert.match(n.page.asked, new RegExp(`备份里有 ${was.log.length} 次练习[^]*11 页手写的字`)); assert.deepEqual(await n.saved(), was); assert.equal(await n.missed(), records['ai-tutor-missed']); assert.deepEqual(await n.ink(), ink);
    assert.equal(await n.page.evaluate(() => localStorage.getItem('ai-tutor-hero')), 'lucy');
    assert.equal(await n.page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => !k.startsWith('ai-tutor')).sort().map(k => [k, localStorage.getItem(k)]))), smartBefore);
    await n.page.reload(); await n.page.waitForTimeout(400); assert.deepEqual(await n.saved(), was); note('a new iPad: records, the questions that went wrong and the handwriting are all the same');
    // A broken file changes nothing
    await n.parent(); await n.page.setInputFiles('#backup-file', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(file.slice(0, -40)) });
    await n.page.waitForFunction(() => /不完整/.test(document.getElementById('restored').textContent)); assert.deepEqual(await n.saved(), was); note('half a file: nothing changes');
    await n.close();
  }
  { // A backup from before all this, pasted as before
    const old = C.exportBackup(child), t = await ipad(null, noShare); await t.parent();
    await t.page.fill('#paste', old); await t.page.locator('[data-do=restore]').tap(); await t.page.waitForFunction(() => /已恢复/.test(document.getElementById('restored')?.textContent));
    assert.deepEqual(await t.saved(), JSON.parse(JSON.stringify(C.importBackup(old)))); assert.equal((await t.saved()).log.length, child.log.length); note(`an old backup: all ${child.log.length} practices are there`);
    await t.close();
  }
  { // One bad record: only that one goes, today's practice goes on, and the parent page says so. Two weeks without a backup: the line on the home page
    const t = await ipad({ ...records, 'ai-tutor-backup': C.addDays(today, -15) }, noShare), { page } = t;
    await page.locator('[data-door=today]').tap(); await page.waitForSelector('.work'); const was = await t.saved(), word = Object.keys(was.words)[0], bad = structuredClone(was); bad.words[word] = 5; bad.log[0].seconds = null;
    await page.evaluate(s => { screen = 'start'; localStorage.setItem('ai-tutor', s); }, JSON.stringify(bad)); await page.reload(); await page.waitForTimeout(400);
    const now = await t.saved(), want = structuredClone(was); delete want.words[word]; want.log.shift(); want.session.at--; assert.deepEqual(now, want);
    assert.equal(await page.locator('.home .warn').count(), 0); assert.match(await page.locator('.home .grownups').innerText(), /Backup due/); await t.shot('late-home');
    await t.parent(); assert.match(await page.innerText('.parent > .warn'), /有 2 条记录坏了，没有用（[^）]*拼写[^）]*）。其余的都还在/); assert.match(await page.innerText('.remind'), /已经 15 天没备份了/); await t.shot('one-bad');
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('ai-tutor-broken')).map(k => localStorage.getItem(k))), [JSON.stringify(bad)]);
    note('one bad record: only that one goes, the practice goes on, and the text is set aside'); await t.close();
  }
  for (const size of [{ width: 1024, height: 690 }, { width: 810, height: 1000 }]) { // The iPad gets full in the middle of a practice: the question itself says so, over the road, and stops saying it when it can store again
    const t = await ipad(records, noShare, size), { page } = t, sign = page.locator('#save-sign');
    await page.locator('[data-door=today]').tap(); await page.waitForSelector('.work'); assert.equal(await sign.count(), 0);
    await page.evaluate(() => { window.realSet = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; save(); });
    assert.match(await sign.innerText(), /grown-up/); await t.shot(`full-${size.width}`);
    const [s, road] = await page.evaluate(() => ['#save-sign', '.road'].map(x => document.querySelector(x).getBoundingClientRect().toJSON())); assert.ok(s.top >= road.top && s.bottom <= road.bottom && s.right <= size.width, 'only over the road, on nothing that can be tapped');
    await page.evaluate(() => { Storage.prototype.setItem = realSet; save(); }); assert.equal(await sign.count(), 0); await t.close();
  }
  { // Pasted text has no handwriting in it: said before anything is replaced
    const s = structuredClone(child); s.writing = [{ id: 'snail-a1', unit: 'snail', seed: 1, step: 4, at: 0, seen: [], placed: 0, slips: 0, missed: false, topic: null, side: null, who: null, where: null, picks: [], crossed: [], pages: 1, ink: ['page-0'], date: today }];
    const t = await ipad(null, noShare); await t.parent(); await t.page.fill('#paste', C.exportBackup(s)); await t.page.locator('[data-do=restore]').tap(); await t.page.waitForFunction(() => /已恢复/.test(document.getElementById('restored')?.textContent));
    assert.match(t.page.asked, /手写的字不在这份里[^]*备份（存成文件）/); await t.page.reload(); await t.page.waitForTimeout(400); await t.parent();
    await t.shot('text-waits'); assert.ok(await t.page.evaluate(() => document.querySelector('.first').getBoundingClientRect().bottom <= innerHeight)); await t.page.locator('.text-waits').tap(); await t.page.waitForSelector('.marking.three'); await t.shot('three'); note('full in the middle, text without handwriting, and a text that waits for a grown-up'); await t.close();
  }
  { // A small lesson is closed half way, and so is a paper of the monthly test: both go on from there
    const t = await ipad(records, noShare), { page } = t;
    await page.evaluate(() => { lessonActions.lesson({ lesson: LESSONS.find(l => l.keep).id }); render(); });
    const where = () => page.evaluate(() => JSON.stringify([taught.id, taught.keep()]));
    for (let n = 0; n < 12 && !(await page.evaluate(() => taught.keep()?.moves > 1)); n++) { const go = page.locator('.lesson [data-do=next]'); if (!await go.count()) break; await page.evaluate(() => { renderedAt = 0; }); await go.first().tap(); }
    const at = await where(), id = JSON.parse(at)[0]; assert.ok(JSON.parse(at)[1].moves, 'some way into the lesson');
    await page.reload(); await page.waitForTimeout(400); assert.equal((await t.saved()).lessons.filter(l => l.id === id).length, child.lessons.filter(l => l.id === id).length, 'half a lesson is not a lesson');
    await page.evaluate(id => { lessonActions.lesson({ lesson: id }); render(); }, id); assert.equal(await where(), at);
    await page.evaluate(() => { EXAM_BOOK.bringOn(state); save(); }); await page.goto(base + 'exam.html'); await page.locator('[data-part=maths]').tap();
    for (let n = 0; n < 3; n++) { const pick = page.locator('.exam [data-pick]'); await (await pick.count() ? pick.first() : page.locator('[data-key="7"]')).tap(); await page.locator('[data-do=next]').tap(); }
    const given = () => page.evaluate(() => JSON.stringify(EXAM.open(JSON.parse(localStorage.getItem('ai-tutor')).exam).parts.maths.given)), was = await given(); assert.equal(JSON.parse(was).filter(g => g !== null).length, 3);
    await page.reload(); await page.locator('[data-part=maths]').tap(); assert.equal(await given(), was); assert.match(await page.innerText('.exam nav'), /Question 4 of/);
    // Full in the middle of the test: said at the question, and once more before the page goes
    await page.evaluate(() => { window.realSet = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    const one = page.locator('.exam [data-pick]'); await (await one.count() ? one.first() : page.locator('[data-key="7"]')).tap(); assert.match(await page.innerText('.exam nav .trouble'), /grown-up/); await t.shot('full-test');
    assert.ok(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.exam nav > *')].every(x => x.getBoundingClientRect().right <= innerWidth)));
    await page.locator('[data-do=menu]').tap(); await page.locator('[data-do=home]').tap(); await page.waitForTimeout(300); assert.match(page.url(), /exam\.html/); assert.match(await page.innerText('.trouble'), /cannot save/);
    await page.evaluate(() => { Storage.prototype.setItem = realSet; }); await page.locator('[data-do=home]').tap(); await page.waitForSelector('.home'); assert.equal((JSON.parse(await given())).filter(g => g !== null).length, 4, 'the answer from before is saved as soon as there is room');
    note('a small lesson and a paper that were closed half way go on from there, and a full iPad is said in the test too'); await t.close();
  }
  { // An English question that went wrong: the parent page has the question itself, what the child chose, and Chinese
    const t = await ipad(records, noShare), { page } = t;
    const topic = await page.evaluate(() => { const id = 'mt_u7Jxjjatkh'; state.topics[id] = { stage: 0, due: today(), level: 1, run: -1 }; let q; for (let n = 0; !q && n < 20; n++) { REPORT.practise(state, id, today()); q = state.session.items.find(i => i.kind === 'language' && i.choices && !i.tap && !i.write && !i.type && !i.inside); } /* five at random: sometimes all of them are typed */ state.session.items = [q]; enterQuestion(); save(); render(); return id; });
    const q = await page.evaluate(() => ({ ask: current().text, answer: current().answer, texts: current().choices.map(c => c.text) })), wrong = (q.answer + 1) % q.texts.length;
    await page.waitForTimeout(400); await page.locator(`[data-pick="${wrong}"]`).first().tap(); await page.locator('[data-do=check]').tap();
    const kept = JSON.parse(await t.missed())[topic][0]; assert.equal(kept.said, q.texts[wrong]); assert.equal(kept.right, q.texts[q.answer]);
    const html = await page.evaluate(id => missed(BACKUP.questions()[id][0], id), topic); assert.ok(html.includes('孩子的答案') && /大意<\/small> [^<]*[一-鿿]/.test(html), html); note('an English mistake: the question, what the child chose, and what it asks in Chinese'); await t.close();
  }
  { // Nothing can be stored
    const t = await ipad(null, () => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    assert.match(await t.page.innerText('.home'), /grown-up/); await t.shot('cannot-save'); note('an iPad that cannot store: the home page says so before the first question');
    await t.close();
  }
  for (const size of [{ width: 1024, height: 690 }, { width: 810, height: 1000 }]) { // A few of this kind, half of it, then the rest
    const t = await ipad(records, noShare, size), { page } = t;
    await t.parent(); const back = C.pausedPoints(child, today).get(REST); assert.ok((await page.innerText('.resting')).includes(`到 ${Number(back.slice(5, 7))} 月 ${Number(back.slice(8))} 日`), 'a point that rests, with its day');
    const button = page.locator('.first [data-do=practise], .weak-point [data-do=practise]').filter({ hasText: '做几题' }).first(), topic = await button.getAttribute('data-topic');
    await page.waitForTimeout(400); await page.evaluate(() => document.querySelectorAll('.weak-point').forEach(d => { d.open = true; })); await button.tap(); await page.waitForSelector('.work'); await t.shot(`few-${size.width}`);
    const s = (await t.saved()).session; assert.equal(s.door, `help-${topic}`); assert.equal(s.items.length, 5);
    await page.reload(); await page.waitForTimeout(400); assert.deepEqual((await t.saved()).session.items.map(i => i.id), s.items.map(i => i.id), 'still there');
    assert.ok(await page.evaluate(() => { const e = document.scrollingElement; return e.scrollWidth <= innerWidth; }));
    // All five as a child: the first one wrong, the others right
    if (await page.locator('.home').count()) { await t.parent(); await page.waitForTimeout(400); await page.evaluate(() => document.querySelectorAll('.weak-point').forEach(d => { d.open = true; })); await button.tap(); }
    await page.waitForSelector('.work'); const wrong = (await t.saved()).session.items[0], kept = JSON.parse(await t.missed())[topic]?.length ?? 0;
    for (let n = 0, missedOne = false; n < 40 && await page.evaluate(() => screen === 'work' && !!state.session && !cheer); n++) {
      await page.evaluate(() => { renderedAt = 0; }); const next = page.locator('[data-do=next]');
      if (await next.count()) { if (missedOne === 1) { await t.shot(`few-wrong-${size.width}`); missedOne = 2; } await next.first().tap(); continue; }
      const q = await page.evaluate(() => ({ answer: current().answer, of: current().choices?.length })), right = !!missedOne; missedOne ||= 1;
      if (!q.of) { await page.evaluate(right => { const q = current(), order = [...q.cards ?? []].map((c, i) => i).sort((a, b) => !q.cards[a].why - !q.cards[b].why); typed = String(right ? q.answer : !q.form ? q.answer + 1 : q.form === 'pick' ? order.slice(0, q.need).reduce((n, i) => n + 2 ** i, 0) : q.form === 'slip' ? q.answer + (q.answer < 20 ? 10 : -10) : [...String(q.answer)].reverse().join('')); render(); renderedAt = 0; }, right); await page.locator('[data-do=check]').tap(); continue; } // cards, places and steps
      await page.locator(`[data-pick="${right ? q.answer : (q.answer + 1) % q.of}"]`).tap(); await page.locator('[data-do=check]').tap();
    }
    const end = await t.saved(); assert.equal(end.session, null); assert.equal(end.log.at(-1).done, true); await t.shot(`few-end-${size.width}`);
    const list = JSON.parse(await t.missed())[topic]; assert.ok(list.length === Math.min(3, kept + 1)); assert.ok(list[0].ask && list[0].said && list[0].right, wrong.text);
    await t.close();
  }
  { // A reading question that went wrong: the text is there, to point to the sentence
    const t = await ipad({ ...records, 'ai-tutor-missed': JSON.stringify({ mt_x: [{ date: today, ask: '《The Left Glove》What does it mean?', said: 'a', right: 'b' }] }) }, noShare);
    const html = await t.page.evaluate(() => missed(BACKUP.questions().mt_x[0])); assert.match(html, /先看短文/); assert.match(html, /So look at me: a glove!/); assert.ok(!(await t.page.evaluate(() => passage('《<b>》x')))); await t.close();
  }
  note('a few of this kind: starts from the parent page, stays after the page was closed, and a mistake is kept with the answer the child gave');
  await browser.close(); server.close(); console.log(`${engine}: all passed`);
})().catch(e => { console.error(e); process.exit(1); });
