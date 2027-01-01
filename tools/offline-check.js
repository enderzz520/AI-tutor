// Working without a network, and changing to a new version, with the real sw.js below /AI-tutor/ as on GitHub Pages. Silent, no screenshots.
//   NODE_PATH=<folder>/node_modules node tools/offline-check.js webkit     or chromium. A number after it runs that part only, 1 to 7
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const engine = process.argv[2] ?? 'webkit', browserType = require('./quiet.js')[engine], root = path.join(__dirname, '..'), part = n => !process.argv[3] || process.argv[3] === String(n);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.ttf': 'font/ttf', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };

// A stand-in for GitHub Pages. Every version says its number in the page and in the first and last script, so a mixture shows.
const site = { version: 1, down: false, left: Infinity, wait: 0, off: false, broken: false, late: null, asked: 0, age: 600 };
const server = http.createServer((q, r) => {
  const url = new URL(q.url, 'http://x'), f = url.pathname.replace('/AI-tutor/', '') || 'index.html', full = path.join(root, f);
  if (site.down || site.left-- <= 0) { q.socket.destroy(); return; }
  site.asked++;
  if (!url.pathname.startsWith('/AI-tutor/') || !fs.existsSync(full)) { r.writeHead(404).end(); return; }
  const v = site.late?.includes(f) ? site.version - 1 : site.version;
  let body = fs.readFileSync(full);
  if (f === 'index.html') body = body.toString().replace('<body>', `<body data-v="${v}">`);
  if (f === 'words.js') body = `window.FIRST = ${v};\n${body}`;
  if (f === 'app.js') body = `${body}\nwindow.LAST = ${v};${site.broken ? "\napp.innerHTML = ''; throw new Error('broken on purpose');" : ''}`;
  if (f === 'offline.js' && site.quick) { body = body.toString().replace('SOUNDS_AFTER = 30000, SOUNDS_EVERY = 1500', 'SOUNDS_AFTER = 1500, SOUNDS_EVERY = 5'); assert.ok(body.includes('SOUNDS_EVERY = 5')); }
  if (f === 'sw.js') { body = body.toString().replace('10 * 60 * 1000', String(site.wait)); assert.ok(body.includes('AGAIN = ' + site.wait)); if (site.off) body = body.replace('OFF = false', 'OFF = true'); }
  const date = new Date(Date.UTC(2027, 0, v)).toUTCString(), tag = `"${v}-${f}-${site.broken}-${site.off}-${site.wait}"`, head = { 'content-type': types[path.extname(f)] ?? 'text/plain', 'last-modified': date, etag: tag, 'cache-control': `max-age=${site.age}` };
  if (q.headers['if-none-match'] === tag) { r.writeHead(304, head).end(); return; }
  r.writeHead(200, head).end(body);
});

(async () => {
  await new Promise(go => server.listen(0, go));
  const base = `http://localhost:${server.address().port}/AI-tutor/`, home = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'offline-check-')), said = [];
  const note = text => { said.push(text); console.log(`${engine}: ${text}`); };
  // On the disk, as on an iPad: what a private window keeps in memory, WebKit drops when the worker is changed
  const visit = async () => {
    Object.assign(site, { version: 1, down: false, left: Infinity, wait: 0, off: false, broken: false, late: null, age: 600, quick: false });
    const context = await browserType.disk(fs.mkdtempSync(path.join(home, 'p-')), { viewport: { width: 1024, height: 690 }, hasTouch: true, serviceWorkers: 'allow' }), page = context.pages()[0] ?? await context.newPage();
    await context.addInitScript(() => { try { localStorage.getItem('ai-tutor-hero') ?? localStorage.setItem('ai-tutor-hero', 'smarthog'); } catch {} }); // a friend was picked long ago
    const t = { context, page, go: (p = '') => page.goto(base + p, { waitUntil: 'load' }),
      seen: () => page.evaluate(() => [Number(document.body.dataset.v), window.FIRST, window.LAST]),
      book: () => page.evaluate(async () => { const box = await caches.open('ai-tutor-book'), last = (await box.keys()).map(r => r.url).sort().at(-1), r = last && await box.match(last); return r ? r.json() : {}; }),
      until: async (f, what) => { for (let i = 0; i < 150; i++) { if (f(await t.book().catch(() => ({})))) return; await page.waitForTimeout(100); } throw new Error(`waited too long: ${what} ${JSON.stringify({ ...await t.book(), print: 0 })}`); },
      same: async (v, what) => assert.deepEqual(await t.seen(), [v, v, v], what) };
    return t;
  };
  const publish = async (t, more) => { await t.page.waitForTimeout(1500); Object.assign(site, more); }; // the look of the last visit is over by then
  const first = async t => { await t.go(); await t.until(b => b.now, 'the first set'); };

  if (part(1)) { // The first time, the second time, and without a network
    const t = await visit(), { page } = t;
    await first(t); await t.same(1);
    assert.equal(await page.evaluate(async () => { let n = 0; for (const name of await caches.keys()) for (const r of await (await caches.open(name)).keys()) if (r.url.includes('/audio/')) n++; return n; }), 0, 'no recordings yet');
    const size = await page.evaluate(async () => { let n = 0; for (const name of await caches.keys()) { const c = await caches.open(name); for (const k of await c.keys()) n += (await (await c.match(k)).arrayBuffer()).byteLength; } return n; });
    assert.ok(size < 8.5e6, size); // 23 maths lessons: about 8 MB of pages and pictures note(`first visit: works, and ${Math.round(size / 1e5) / 10} MB are kept`);
    await page.evaluate(() => localStorage.setItem('kept', 'yes'));
    site.wait = 600000; await t.go(); await t.same(1); note('second visit: works');
    await page.evaluate(() => fetch('audio/cake.mp3').then(r => r.arrayBuffer())); await page.waitForTimeout(300);
    site.down = true;
    await t.go(); await t.same(1); assert.equal(await page.innerText('h1'), 'Hello!');
    await page.waitForTimeout(400); await page.tap('.today'); await page.waitForSelector('.work'); assert.ok(await page.locator('.work .do button').count());
    const pictures = await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().then(() => 1, () => 0)))); assert.ok(pictures.length && pictures.every(Boolean), 'pictures');
    const part = await page.evaluate(async () => { const all = (await (await fetch('audio/cake.mp3')).arrayBuffer()).byteLength, r = await fetch('audio/cake.mp3', { headers: { range: 'bytes=0-1' } }); return [r.status, (await r.arrayBuffer()).byteLength, r.headers.get('content-range') === `bytes 0-1/${all}`]; });
    assert.deepEqual(part, [206, 2, true], 'a recording that was heard');
    assert.equal(await page.evaluate(() => fetch('audio/list.json').then(() => 'came', () => 'failed')), 'failed');
    for (const p of ['map.html', 'exam.html', 'clock.html']) { await t.go(p); assert.ok((await page.innerText('body')).trim().length > 20, p); }
    await t.go('pictures.html'); assert.match(await page.innerText('body'), /This page needs the internet/);
    await t.go('?something'); await t.same(1); assert.equal(await page.evaluate(() => localStorage.getItem('kept')), 'yes');
    note('no network: opens, a question comes up, pictures and a heard recording are there, the map, the test and the clock open');
    await t.context.close();
  }
  if (part(6)) { // All recordings at once, from the parent page. The network goes in the middle, then the rest
    const t = await visit(), { page } = t, count = () => page.evaluate(async () => (await (await caches.open('ai-tutor-used')).keys()).filter(r => r.url.endsWith('.mp3')).length);
    await first(t); await page.evaluate(() => { screen = 'parent'; openBlocks.add('sounds'); render(); });
    site.left = 60; await page.locator('[data-sounds]').tap(); await page.waitForFunction(() => /没有存完/.test(document.getElementById('sounds-said').textContent), null, { timeout: 60000 }); const half = await count(); assert.ok(half > 0 && half < 100, half);
    site.left = Infinity; site.asked = 0; await page.locator('[data-sounds]').tap(); await page.waitForFunction(() => /都存好了/.test(document.getElementById('sounds-said').textContent), null, { timeout: 60000 });
    const all = fs.readdirSync(path.join(root, 'audio')).filter(f => f.endsWith('.mp3')); assert.equal(await count(), all.length); assert.ok(site.asked <= all.length - half + 5, 'what was there is not fetched again');
    site.down = true; assert.equal(await page.evaluate(async files => { let n = 0; for (const f of files) if ((await (await fetch('audio/' + f)).arrayBuffer()).byteLength > 10000) n++; return n; }, all), all.length);
    note(`all ${all.length} recordings kept from the parent page, also after the network was lost half way (${half} by then), and all play without it`); await t.context.close();
  }
  if (part(7)) { // The recordings come by themselves: slowly, through a lost network, and never into the last room
    const files = fs.readdirSync(path.join(root, 'audio')).filter(f => f.endsWith('.mp3')).length, said = p => p.evaluate(() => soundsSaid), count = p => p.evaluate(async () => (await (await caches.open('ai-tutor-used')).keys()).filter(r => r.url.endsWith('.mp3')).length);
    const reach = async (p, f, what, tries = 600) => { for (let i = 0; i < tries; i++) { if (await f(p)) return; await p.waitForTimeout(100); } throw new Error(`waited too long: ${what}: ${await count(p)} ${await said(p)}`); };
    const t = await visit(), { page } = t, bad = []; page.on('pageerror', e => bad.push(e.message)); site.quick = true; await first(t); await t.go();
    await reach(page, async p => await count(p) > 20, 'the first ones'); site.down = true; await page.waitForTimeout(500); const half = await count(page); assert.ok(half < files);
    await page.locator('[data-door=today]').tap(); await page.waitForSelector('.work'); assert.equal(await page.evaluate(() => /[一-鿿]/.test(app.innerText)), false); // the practice goes on, and says nothing
    await page.waitForTimeout(2000); assert.ok(await count(page) <= half + 1); site.down = false; await reach(page, async p => await count(p) === files, 'the rest', Math.max(600, files * 2)); await reach(page, async p => /都存好了/.test(await said(p)), 'the words for the parent');
    assert.equal(await page.locator('.work').count(), 1, 'still at the same question'); await page.evaluate(() => { screen = 'parent'; openBlocks.add('sounds'); render(); }); assert.match(await page.innerText('#sounds-said'), new RegExp(`^${files} 个录音都存好了`)); assert.deepEqual(bad, []); await t.context.close();
    const small = await visit(); site.quick = true; await small.context.addInitScript(() => { navigator.storage.estimate = async () => ({ quota: 150e6, usage: 60e6 }); }); await first(small); await small.go();
    await reach(small.page, async p => /空间不多了/.test(await said(p)), 'no room'); assert.equal(await count(small.page), 0); await small.context.close();
    note(`all ${files} recordings came by themselves, the network was lost at ${half}, the practice went on; with little room left none is taken`);
  }
  if (part(2)) { // A new version while the old one is open
    const t = await visit(), { page } = t;
    await first(t);
    await page.waitForTimeout(400); await page.tap('.today'); await page.waitForSelector('.work'); // in the middle of something
    const { now } = await t.book(); await publish(t, { version: 2 });
    await page.evaluate(() => navigator.serviceWorker.controller.postMessage('look')); await t.until(b => b.next, 'the new set');
    await page.waitForTimeout(5500); assert.ok(await page.locator('.work').count(), 'a question is not taken away'); await t.same(1); assert.equal((await t.book()).now, now);
    await t.go(); await t.same(2, 'all of it new at the next visit'); note('new version while a question is open: nothing moves, the next visit is all new');
    await publish(t, { version: 3 }); await page.evaluate(() => { sessionStorage.clear(); renderedAt = 0; navigator.serviceWorker.controller.postMessage('look'); });
    await page.waitForFunction(() => window.LAST === 3, null, { timeout: 20000 }); await t.same(3); note('new version while the home page is open: it changes by itself');
    await publish(t, { version: 4 }); await t.go(); await t.same(3); await t.until(b => b.next, 'the set of version 4'); await t.go('map.html'); await t.go(); await t.same(4); note('new version before a visit: old once, then new');
    await t.context.close();
  }
  if (part(3)) { // The network goes away in the middle, then comes back. And half of a new version
    const t = await visit(), { page } = t;
    await first(t); const { now } = await t.book();
    await publish(t, { version: 2, left: 40 }); await t.go(); await page.waitForTimeout(2500);
    await t.same(1); assert.ok(!(await t.book()).next); await t.go(); await t.same(1, 'the old one is still whole'); assert.equal((await t.book()).now, now);
    await publish(t, { left: Infinity }); await t.go(); await t.until(b => b.next, 'the rest'); await t.go(); await t.same(2); note('network lost half way: the old one stays whole, later all new');
    assert.equal(await page.evaluate(async () => (await caches.keys()).filter(k => k.startsWith('ai-tutor-set-')).length), 1, 'nothing left over');
    await publish(t, { wait: 600000, version: 3, late: ['app.js'] });
    await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); }); await page.waitForTimeout(2500);
    assert.ok(!(await t.book()).next, 'files of two versions'); await t.go(); await t.same(2);
    site.late = null; site.wait = 0; await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); }); await t.until(b => b.next, 'version 3'); await t.go(); await t.same(3); note('files of two versions on the server: waits until they belong together');
    await t.context.close();
  }
  if (part(4)) { // The first download is cut off
    const t = await visit(), { page } = t;
    site.left = 90; await t.go().catch(() => {}); await page.waitForTimeout(1500); site.left = Infinity;
    await t.go(); await t.same(1); await t.until(b => b.now, 'the first set'); site.down = true; await t.go(); await t.same(1); note('network lost in the very first visit: the next visit makes it whole');
    await t.context.close();
  }
  if (part(5)) { // A version that does not work, then the repair. And both ways out
    const t = await visit(), { page } = t;
    await first(t); await page.evaluate(() => localStorage.setItem('kept', 'yes'));
    await publish(t, { version: 2, broken: true }); await t.go(); await t.until(b => b.next, 'the broken one'); await t.go(); assert.equal(await page.locator('h1').count(), 0);
    await publish(t, { version: 3, broken: false }); await t.go(); await t.until(b => b.next, 'the repair'); await t.go(); await t.same(3); assert.equal(await page.innerText('h1'), 'Hello!'); note('a broken version: the repair arrives by itself, at the second visit');
    await publish(t, { version: 4 }); await t.go('?fresh'); await t.same(4); await t.until(b => b.now, 'a set again'); note('?fresh: everything new at once');
    await t.context.close();
  }
  if (part(5)) { // Switched off. The browser itself may keep a file for ten minutes, as it always did; here they are over at once
    const t = await visit(), { page } = t;
    site.age = 0; await first(t); await page.evaluate(() => localStorage.setItem('kept', 'yes'));
    await publish(t, { version: 5, off: true }); await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); });
    await page.waitForFunction(async () => !(await navigator.serviceWorker.getRegistration())?.active && !(await caches.keys()).some(k => k.startsWith('ai-tutor-')), null, { timeout: 15000 });
    await t.go(); await t.same(5); assert.equal(await page.evaluate(() => localStorage.getItem('kept')), 'yes'); note('OFF: everything is gone but the records, and the page comes from the network');
    await t.context.close();
  }
  fs.rmSync(home, { recursive: true, force: true }); server.close(); console.log(`${engine}: all ${said.length} passed`);
})().catch(e => { console.error(e); process.exit(1); });
