// The twenty-three lessons of lesson-maths.js, lesson-maths-2.js, lesson-maths-3.js and lesson-maths-4.js on the screen: once all right and once all wrong, from the home page, then every step in every state for the room it needs.
// Usage: node tools/maths-lessons-check.js <folder for pictures> [landscape|portrait] [lesson id…]. Needs Playwright.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require('./quiet.js');
const root = path.join(__dirname, '..'), [out, only, ...ids] = process.argv.slice(2);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const SIZES = { landscape: { width: 1024, height: 690 }, portrait: { width: 810, height: 1000 } };
// What does not fit on the page
const LOOK = () => {
  const bad = [], page = document.scrollingElement;
  if (page.scrollHeight > innerHeight) bad.push(`tall ${page.scrollHeight}`); if (page.scrollWidth > innerWidth) bad.push('wide');
  for (const b of document.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1 || r.top < -1) bad.push(`button outside: ${b.textContent.trim().slice(0, 20)}`); if (r.height < 44) bad.push(`small button: ${b.textContent.trim().slice(0, 20)}`); }
  const show = document.querySelector('.show')?.getBoundingClientRect();
  for (const el of document.querySelectorAll('.show p, .show svg, .show table, .do li, .slot')) { const r = el.getBoundingClientRect(); if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline' && el.tagName !== 'svg') bad.push(`text cut: ${el.textContent.trim().slice(0, 30)}`); if (show && el.closest('.show') && (r.right > show.right + 1 || r.left < show.left - 1)) bad.push(`sticks out: ${el.tagName}`); }
  for (const t of document.querySelectorAll('.kit-pic text')) { const size = t.getBoundingClientRect().height; if (size && size < 13) bad.push(`small number: ${t.textContent} ${size.toFixed(0)}`); }
  const c = document.querySelector('.pad canvas')?.getBoundingClientRect(); if (c && (c.height < 90 || c.bottom > innerHeight)) bad.push(`box ${c.height.toFixed(0)}`);
  return [...new Set(bad)];
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const server = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, data) => { r.writeHead(e ? 404 : 200, { 'Content-Type': MIME[path.extname(q.url.split('?')[0])] ?? 'text/plain' }); r.end(data); })).listen(0);
  const base = `http://localhost:${server.address().port}/index.html`, browser = await chromium.launch(), bad = [];
  const ready = p => p.waitForFunction(() => { try { return document.readyState === 'complete' && !!state && LESSONS.length > 24; } catch { return false; } });
  for (const size of Object.keys(SIZES).filter(s => !only || s === only)) {
    const p = await browser.newPage({ viewport: SIZES[size], hasTouch: true });
    p.on('pageerror', e => bad.push(`${size} error ${e.message}`));
    await p.addInitScript(() => { try { localStorage.getItem('ai-tutor-hero') ?? localStorage.setItem('ai-tutor-hero', 'smarthog'); } catch {} }); // a friend was picked long ago
    await p.goto(base); await ready(p);
    const tap = async sel => { await p.evaluate(() => { renderedAt = 0; }); await p.locator(sel).first().tap({ timeout: 5000 }); }, count = sel => p.locator(sel).count();
    const look = async where => { for (const x of await p.evaluate(LOOK)) bad.push(`${size} ${where}: ${x}`); };
    const all = await p.evaluate(() => LESSONS.map(l => l.id).slice(6, 25)); assert.equal(all.length, 19);
    const open = async id => { await tap('[data-door=lessons]'); while (!await count(`[data-lesson=${id}]`)) await tap('[data-do=lessonMore]'); await tap(`[data-lesson=${id}]`); };
    const at = () => p.evaluate(() => { const l = taught.now(), s = stepOf(taught, l); return { part: l.part, say: l.say, misses: l.misses, done: l.done, hand: s?.hand, want: s?.want, right: s?.right_is, slips: s?.slips, options: s?.options?.map(o => o[0]), n: `${l.part}-${l.index}-${l.step}-${l.frame}-${l.misses}-${l.done}` }; });
    for (const id of all.filter(id => !ids.length || ids.includes(id))) {
      for (const right of [true, false]) {
        await open(id); let left = false;
        // Voices can arrive late. The bar of the short texts must not write over the lesson
        assert.ok(await p.evaluate(() => { const page = app.innerHTML; showHeard(); return page === app.innerHTML; }), `${id}: late voices change the page`);
        for (let n = 0; !await count('.end'); n++) {
          assert.ok(n < 120, `${id} never ends`);
          const now = await at(), name = `${id}-${right ? 'right' : 'wrong'}-${String(n).padStart(2, '0')}`;
          await look(`${name} ${now.say}`); await p.screenshot({ path: path.join(out, `${size}-${name}.png`) });
          // Once in every lesson: Stop, close the page, and come back to the same place
          if (right && !left && now.part === 'together' && n > 7) { left = true; await tap('.pair [data-do=home]'); await p.reload(); await ready(p); await open(id); assert.deepEqual(await at(), now, `${id} goes on where it was`); }
          if (await count('[data-do=next]')) { await tap('[data-do=next]'); continue; }
          const wrong = now.hand ? now.options.find(o => o !== now.right) : now.slips[now.misses % Math.max(1, now.slips.length)]?.[0] ?? now.want + 1;
          if (now.hand) await tap(`[data-take="${right ? now.right : wrong}"]`); else for (const d of String(right ? now.want : wrong)) await tap(`.keys button:text-is("${d}")`);
          await tap('[data-do=check]');
        }
        await look(`${id} end`);
        const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('ai-tutor')).lessons.at(-1)); assert.deepEqual([kept.id, kept.right, kept.of], [id, right ? 3 : 0, 3]);
        await tap('[data-do=home]');
      }
      // Every step of six lessons: as it starts, after every kind of mistake, with help, told, and without a voice
      for (const x of await p.evaluate(([id, look]) => {
        const look2 = new Function(`return (${look})()`), found = {}, keep = noVoice; let n = 0;
        taught = LESSONS.find(l => l.id === id); screen = 'lesson';
        for (let i = 0; i < 6; i++) {
          taught.start(); const l = taught.now();
          while (l.part !== 'end') {
            const step = stepOf(taught, l), was = { ...l };
            const see = more => { for (const mute of [false, true]) { Object.assign(l, was, more); noVoice = mute; typed = ''; render(); n++; for (const b of look2()) found[`${l.say}${mute ? ' no voice' : ''}: ${b.replace(/\d+$/, '')}`] = `${b} ${JSON.stringify(questionOf(l) ?? '')}`; } Object.assign(l, was); };
            see({});
            if (!step) { stepsNext(taught, l); continue; }
            for (const [v, line] of [...step.slips, [999, step.other]]) see({ misses: 1, given: step.hand ? null : v, say: line });
            see({ misses: 2, given: step.hand ? null : 999, say: step.help }); see({ misses: 3, given: step.hand ? null : 999, done: true, told: true, say: step.told }); see({ done: true, say: `${id}-right` });
            step.solve?.(l.work); stepsCheck(taught, l, step.want); if (l.done) stepsNext(taught, l);
          }
        }
        noVoice = keep; screen = 'start'; render(); return Object.entries(found).map(([k, v]) => `${k} | ${v}`);
      }, [id, LOOK.toString()])) bad.push(`${size} ${x}`);
      console.log(size, id, bad.length);
    }
    await p.close();
  }
  await browser.close(); server.close();
  console.log(bad.slice(0, 60).join('\n')); console.log(`${bad.length} things to look at`); process.exitCode = bad.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
