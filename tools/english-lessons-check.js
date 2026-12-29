// The lessons about English, reading and writing on the screen: once all right and once all wrong, from the home page, then every step in every state for the room it needs.
// Usage: node tools/english-lessons-check.js <folder for pictures> [chromium|webkit] [landscape|portrait] [lesson id…]. Needs Playwright.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.join(__dirname, '..'), [out, engine = 'chromium', only, ...ids] = process.argv.slice(2), browserType = require('./quiet.js')[engine];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const SIZES = { landscape: { width: 1024, height: 690 }, portrait: { width: 810, height: 1000 } };
const LOOK = () => { // what does not fit on the page
  const bad = [], page = document.scrollingElement;
  if (page.scrollHeight > innerHeight) bad.push(`tall ${page.scrollHeight}`); if (page.scrollWidth > innerWidth) bad.push('wide');
  for (const b of document.querySelectorAll('button')) { const r = b.getBoundingClientRect(), name = b.textContent.trim().slice(0, 20); if (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1 || r.top < -1) bad.push(`button outside: ${name}`); if (r.height < 44) bad.push(`small button: ${name}`); if (b.scrollWidth > b.clientWidth + 1) bad.push(`text cut: ${name}`); }
  for (const box of document.querySelectorAll('.show, .do')) if (box.scrollHeight > box.clientHeight + 1) bad.push(`${box.className} scrolls ${box.scrollHeight - box.clientHeight}`);
  const show = document.querySelector('.show')?.getBoundingClientRect();
  for (const el of document.querySelectorAll('.show > *')) { const r = el.getBoundingClientRect(); if (r.bottom > show.bottom + 1 || r.top < show.top - 1 || r.right > show.right + 1) bad.push(`sticks out: ${el.className}`); }
  return [...new Set(bad)];
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const server = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, data) => { r.writeHead(e ? 404 : 200, { 'Content-Type': MIME[path.extname(q.url.split('?')[0])] ?? 'application/octet-stream' }); r.end(data); })).listen(0);
  const browser = await browserType.launch(), bad = [];
  const ready = p => p.waitForFunction(() => { try { return document.readyState === 'complete' && !!state && LESSONS.length > 34; } catch { return false; } });
  const run = async (size, ofSubject) => {
    const p = await browser.newPage({ viewport: SIZES[size], hasTouch: true });
    p.on('pageerror', e => bad.push(`${size} error ${e.message}`));
    await p.addInitScript(() => { try { localStorage.getItem('ai-tutor-hero') ?? localStorage.setItem('ai-tutor-hero', 'smarthog'); } catch {} }); // a friend was picked long ago
    await p.goto(`http://localhost:${server.address().port}/index.html`); await ready(p);
    const tap = async sel => { await p.evaluate(() => { renderedAt = 0; }); await p.locator(sel).first().tap({ timeout: 5000 }); }, count = sel => p.locator(sel).count();
    const look = async where => { for (const x of await p.evaluate(LOOK)) bad.push(`${size} ${where}: ${x}`); };
    const open = async id => { await tap('[data-door=lessons]'); await tap(`[data-tab=${ofSubject}]`); await look(`the tab ${ofSubject}`); while (!await count(`[data-lesson=${id}]`)) await tap('[data-do=lessonMore]'); await tap(`[data-lesson=${id}]`); }; // the tab, and there it is
    const at = () => p.evaluate(() => { const l = taught.now(), s = stepOf(taught, l); return { part: l.part, say: l.say, done: l.done, hand: s?.hand, want: s?.hand ? s.data.want : s?.want, of: s?.data.words?.length ?? s?.data.choices.length, misses: l.misses, n: `${l.index}-${l.step}-${l.frame}` }; });
    for (const id of (await p.evaluate(s => LESSONS.filter(l => l.subject === s).map(l => l.id), ofSubject)).filter(id => !ids.length || ids.includes(id))) {
      for (const right of [true, false]) {
        await open(id); let left = false;
        for (let n = 0; !await count('.end'); n++) {
          assert.ok(n < 90, `${id} never ends`);
          const now = await at(); await look(`${id} ${now.say}`); await p.screenshot({ path: path.join(out, `${engine}-${size}-${id}-${right ? 'right' : 'wrong'}-${String(n).padStart(2, '0')}.png`) });
          // Once in every lesson: Stop, close the page, and come back to the same place
          if (right && !left && now.part === 'together' && n > 7) { left = true; await tap('.pair [data-do=home]'); await p.reload(); await ready(p); await open(id); assert.deepEqual(await at(), now); }
          if (await count('[data-do=next]')) { await tap('[data-do=next]'); continue; }
          const to = right ? now.want : now.hand ? (now.want + 1) % now.of : now.want % now.of + 1;
          await tap(now.hand ? `[data-cell="${to}"]` : `[data-digit="${to}"]`); await tap('[data-do=check]');
        }
        await look(`${id} end`);
        const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('ai-tutor')).lessons.at(-1)); assert.deepEqual([kept.id, kept.right, kept.of], [id, right ? 3 : 0, 3]);
        await tap('[data-do=home]');
      }
      // Every question there is, in every state, with and without a voice
      const { found, n } = await p.evaluate(([id, look]) => {
        const look2 = new Function(`return (${look})()`), found = {}, keep = noVoice, seen = new Set(); let n = 0;
        taught = LESSONS.find(l => l.id === id); screen = 'lesson';
        for (let i = 0; i < 60; i++) {
          taught.start(); const l = taught.now();
          while (l.part !== 'end') {
            const step = stepOf(taught, l), was = { ...l }, d = step?.data, key = d ? d.text + d.words + d.passage + d.above + l.part : `watch ${l.frame}`;
            const see = more => { for (const mute of [false, true]) { Object.assign(l, was, more); noVoice = mute; typed = ''; render(); n++; for (const b of look2()) found[`${l.say}${mute ? ' no voice' : ''}: ${b.replace(/\d+$/, '')}`] = `${b} ${key.slice(0, 80)}`; } Object.assign(l, was); };
            if (!seen.has(key)) {
              seen.add(key); see({});
              if (step) {
                const long = d.hand ? null : d.choices.map((c, i) => [c.length, i + 1]).filter(c => c[1] !== step.want).sort((a, b) => b[0] - a[0])[0][1];
                for (const line of new Set(d.errs.filter(Boolean))) see({ misses: 1, given: long, say: `${id}-err-${line}` });
                see({ misses: 2, given: long, say: step.help }); see({ misses: 3, given: long, done: true, told: true, say: step.told }); see({ done: true, say: `${id}-right` });
              }
            }
            if (!step) { stepsNext(taught, l); continue; }
            step.solve?.(l.work); stepsCheck(taught, l, step.want); if (l.done) stepsNext(taught, l);
          }
        }
        noVoice = keep; screen = 'start'; render(); return { n, found: Object.entries(found).map(([k, v]) => `${k} | ${v}`) };
      }, [id, LOOK.toString()]);
      for (const x of found) bad.push(`${size} ${x}`);
      console.log(engine, size, id, n, bad.length);
    }
    await p.close();
  };
  await Promise.all(Object.keys(SIZES).filter(s => !only || s === only).flatMap(size => ['english', 'reading', 'writing'].map(s => run(size, s))));
  await browser.close(); server.close();
  console.log(bad.slice(0, 60).join('\n')); console.log(`${bad.length} things to look at`); process.exitCode = bad.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
