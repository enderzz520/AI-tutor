// Clock (clock.html): in from the home page, 200 times New clock at every level, one right answer each time, never the same time twice in a row, and out again.
// The answer is worked out from the hands on the screen. No sound. Playwright is not part of this repo.
//   NODE_PATH=<folder>/node_modules node tools/clock-check.js <webkit|chromium> <landscape|portrait|phone> [folder for screenshots]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const playwright = require('./quiet.js');
const { setClock } = require('./set-clock.js');

const SIZES = { landscape: { width: 1024, height: 690 }, portrait: { width: 810, height: 1000 }, phone: { width: 390, height: 700 } };
const [name = 'webkit', size = 'landscape', folder = path.join(os.tmpdir(), 'clock')] = process.argv.slice(2), root = 'file://' + path.join(__dirname, '..');

(async () => {
  fs.mkdirSync(folder, { recursive: true });
  const browser = await playwright[name].launch(name === 'chromium' ? { args: ['--mute-audio'] } : {}), context = await browser.newContext({ viewport: SIZES[size], hasTouch: true }), page = await context.newPage(), problems = [], kinds = {};
  page.on('pageerror', e => problems.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Origin null/.test(m.text())) problems.push(m.text()); }); // a page opened by double click cannot fetch
  const shot = what => page.screenshot({ path: path.join(folder, `${name}-${size}-${what}.png`) });
  // Everything can be tapped without scrolling on an iPad, and nothing hangs off the page
  const fits = async what => { const bad = await page.evaluate(phone => [...document.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 1 || !phone && r.bottom > innerHeight + 1 || b.scrollWidth > b.clientWidth + 1 && !b.querySelector('svg'); }).map(b => b.textContent), size === 'phone'); if (bad.length) problems.push(`${what}: ${bad}`); };
  await page.addInitScript(() => { try { localStorage.getItem('ai-tutor-hero') ?? localStorage.setItem('ai-tutor-hero', 'smarthog'); } catch {} }); // a friend was picked long ago
  await page.goto(root + '/index.html');
  await page.waitForSelector('.home'); await page.waitForTimeout(500);
  if (size !== 'phone') assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'the home page does not scroll');
  if (size !== 'phone') await fits('home'); // the home page is made for an iPad
  await shot('home');
  await page.tap('[data-do=clock]'); await page.waitForSelector('.sheet.clock');
  const before = await page.evaluate(() => localStorage.getItem('ai-tutor'));
  const wrong = [];
  for (const level of [1, 2, 3]) {
    await page.tap(`[data-level="${level}"]`);
    let last = [];
    for (let i = 0; i < 200; i++) {
      const seen = await page.evaluate(() => {
        const hands = svg => { const at = c => Number(svg.querySelector(c).getAttribute('transform').match(/[\d.]+/)[0]); return Math.floor(at('.hour') / 30) * 60 + at('.minute') / 6; };
        const time = s => { let m; if ((m = s.match(/^(\d+):(\d\d)$/))) return m[2] < 60 ? m[1] % 12 * 60 + +m[2] : -1; if (/^\d+$/.test(s)) return 60 - s; m = s.match(/^(\d+) minutes? (past|to) (\d+)$/); return (m[3] % 12 * 60 + (m[2] === 'to' ? 720 - m[1] : +m[1])) % 720; };
        const text = document.querySelector('.story').textContent.trim(), main = document.querySelector('.picture > svg'), now = main && hands(main), pick = [...document.querySelectorAll('[data-pick]')], values = pick.map(b => b.querySelector('svg') ? hands(b.querySelector('svg')) : time(b.textContent));
        const later = text.match(/(\d+) minutes later|takes (\d+) minutes/), asked = text.match(/Which clock shows (.+)\?/) ?? text.match(/Make the clock show (.+)\./), until = /until/.test(document.querySelector('.story').textContent), end = until ? now % 60 : later ? (now + +(later[1] ?? later[2])) % 720 : asked ? time(asked[1]) : now;
        return { text, times: later ? [now, end] : [until ? now : end], end, values, dial: !!document.querySelector('[data-dial]') };
      });
      assert.ok(!seen.times.some(t => last.includes(t)), `the same time twice: ${seen.text}`); last = seen.times;
      const hits = seen.values.filter(v => v === seen.end).length, kind = `${level} ${seen.dial ? 'hands' : seen.text.replace(/\d+/g, '#').slice(0, 22)}`, n = kinds[kind] = (kinds[kind] ?? 0) + 1;
      if (seen.values.length) assert.deepEqual([seen.values.length, hits, new Set(seen.values).size], [4, 1, 4], seen.text);
      if (n > 4) { await page.tap('[data-do=another]'); continue; } // not answered: a new one is always there
      await fits(kind); if (n === 1) await shot(kind.replace(/\W+/g, '-'));
      const right = n % 2 === 0;
      if (seen.dial) await setClock(page, right ? seen.end : (seen.end + 60) % 720);
      else await page.tap(`[data-pick="${right ? seen.values.indexOf(seen.end) : seen.values.findIndex(v => v !== seen.end)}"]`);
      await page.tap('[data-do=check]');
      assert.equal(await page.innerText('.verdict') === 'Yes, that is right.', right, seen.text);
      assert.equal(await page.locator('.slip').count(), right ? 0 : 1, 'a mistake is explained');
      await fits(kind + ' answered'); if (n === 1) { await shot(kind.replace(/\W+/g, '-') + '-wrong'); wrong.push(kind); }
      await page.tap('[data-do=another]');
      assert.equal(await page.locator('.verdict').count(), 0);
    }
  }
  await page.reload(); assert.equal(await page.getAttribute('[data-level="3"]', 'aria-pressed'), 'true', 'the level is kept');
  await page.tap('[data-do=home]'); await page.waitForSelector('.home');
  assert.equal(await page.evaluate(() => localStorage.getItem('ai-tutor')), before, 'nothing went into the records');
  await browser.close();
  if (problems.length) throw new Error([...new Set(problems)].join('\n'));
  console.log(`${name} ${size}: 600 clocks, ${wrong.length} kinds, no faults. Screenshots: ${folder}`);
})().catch(e => { console.error(e); process.exit(1); });
