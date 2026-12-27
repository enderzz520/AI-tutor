// Opens the knowledge map in WebKit and Chromium at several screen sizes, opens many topics, checks that no words
// overlap or leave the screen, and saves screenshots in the temporary folder. Silent: nothing here plays sound.
// With --time it only times the drawing while the sky is dragged. Run that on its own, other work slows it down.
// Playwright is not part of this repo. Run:  NODE_PATH=<folder>/node_modules node tools/map-check.js [webkit|chromium] [size] [page.html] [--time]
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium, webkit } = require('playwright');

const root = path.join(__dirname, '..'), shots = path.join(os.tmpdir(), 'knowledge-map-shots');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const SIZES = { 'ipad-landscape': [1024, 690, 2], 'ipad-portrait': [810, 1000, 2], phone: [390, 664, 3], 'phone-landscape': [750, 342, 3], desktop: [1440, 860, 1] };
const args = process.argv.slice(2), file = args.find(a => a.endsWith('.html'));
const engines = Object.entries({ webkit, chromium }).filter(([n]) => !args.some(a => a === 'webkit' || a === 'chromium') || args.includes(n));
const sizes = Object.entries(SIZES).filter(([n]) => !args.some(a => a in SIZES) || args.includes(n));

const { topics, links } = require('../data/map.js'), child = JSON.stringify(require('./pretend-child.js').pretendChild());
const busy = t => links.filter(l => l.to === t.id || l.from === t.id).length;
// The 12 busiest, the 6 longest names, and 12 spread over the rest
const CHOSEN = [...new Set([...[...topics].sort((a, b) => busy(b) - busy(a)).slice(0, 12), ...[...topics].sort((a, b) => b.name.length - a.name.length).slice(0, 6),
  ...topics.filter((_, i) => i % 26 === 5)].map(t => t.id))];

const settled = page => page.waitForFunction(() => document.getElementById('stops').classList.contains('shown'));
// Words that overlap, leave the road, or do not fit their own box
const crowded = page => page.evaluate(() => {
  const area = document.getElementById('route').getBoundingClientRect(), out = [];
  const list = [...document.querySelectorAll('#stops > *, #home, .lines')].map(e => {
    const range = document.createRange(); range.selectNodeContents(e);
    const words = range.getBoundingClientRect(), r = e.id === 'home' || e.matches('.stop') ? e.getBoundingClientRect() : words;
    return { name: e.textContent, x: Math.min(r.left, words.left), y: r.top, right: Math.max(r.right, words.right), bottom: Math.max(r.bottom, words.bottom) };
  });
  for (const a of list) {
    if (a.x < area.left || a.right > area.right + .5 || a.y < area.top || a.bottom > area.bottom + .5) out.push(`outside: ${a.name}`);
    for (const b of list) if (a !== b && a.x < b.right - 1 && b.x < a.right - 1 && a.y < b.bottom - 1 && b.y < a.bottom - 1) out.push(`overlap: ${a.name} / ${b.name}`);
  }
  const panel = document.getElementById('panel');
  if (panel.scrollWidth > panel.clientWidth) out.push('panel too wide');
  return out;
});

async function time(page, label, width) {
  // Drag the sky about for two seconds
  const sky = await page.evaluate(() => { const a = document.getElementById('top').getBoundingClientRect().bottom, b = document.getElementById('next').getBoundingClientRect().top; return (a + b) / 2; });
  await page.evaluate(() => { frames.length = 0; });
  await page.mouse.move(width * .3, sky); await page.mouse.down();
  for (let i = 0; i < 60; i++) { await page.mouse.move(width * (.5 + .2 * Math.sin(i / 8)), sky + 12 * Math.sin(i / 5)); await page.waitForTimeout(16); }
  await page.mouse.up();
  const [gaps, work] = await page.evaluate(() => [0, 1].map(k => frames.slice(1).map(f => f[k]).sort((a, b) => a - b)));
  const at = (list, p) => list[Math.floor(list.length * p)].toFixed(1);
  console.log(`${label}: ${gaps.length} frames, one every ${at(gaps, .5)} ms (95%: ${at(gaps, .95)}, longest ${at(gaps, .999)}), drawing ${at(work, .5)} ms (95%: ${at(work, .95)})`);
  await page.close();
}

async function check(browser, engine, size, base) {
  const [width, height, deviceScaleFactor] = SIZES[size], label = `${engine} ${size}`, errors = [];
  const open = async options => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor, ...options }); page.setDefaultTimeout(8000);
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    // Time every frame: the gap to the one before, and the work done in it
    await page.addInitScript(() => {
      const real = window.requestAnimationFrame.bind(window); window.frames = []; let before = 0;
      window.requestAnimationFrame = f => real(t => { const s = performance.now(); f(t); window.frames.push([t - before, performance.now() - s]); before = t; });
    });
    if (!file) await page.addInitScript(s => { localStorage.setItem('ai-tutor', s); sessionStorage.setItem('ai-tutor-grownup', '1'); }, child);
    await page.goto(base); await page.waitForSelector('#legend li', { state: 'attached' });
    return page;
  };
  const page = await open();
  if (args.includes('--time')) { await page.waitForTimeout(500); return time(page, label, width); }
  assert.match(await page.textContent('#now'), /^已掌握 \d+ 个，正在学 /);
  assert.equal(await page.locator('#legend li').count(), 6);
  const cards = await page.locator('.card').count();
  assert.ok(cards >= 1 && cards <= 3);
  await page.waitForTimeout(700);
  const name = size;
  if (engine === 'webkit' && !file) await page.screenshot({ path: path.join(shots, `${name}-sky.png`) });

  // Only one subject
  await page.click('[data-subject=english]');
  assert.equal(await page.locator('.card.maths').count(), 0);
  await page.click('[data-subject=""]');

  // The flight from the sky, then many roads
  await page.locator('.card').first().click();
  await page.waitForTimeout(900);
  if (engine === 'webkit' && !file) await page.screenshot({ path: path.join(shots, `${name}-path.png`) });
  await settled(page); await page.waitForTimeout(900);
  if (engine === 'webkit' && !file) await page.screenshot({ path: path.join(shots, `${name}-road.png`) });
  const problems = [], seen = new Set();
  const look = async () => {
    await settled(page); seen.add(await page.textContent('.stop.self b'));
    assert.equal(await page.textContent('.stop.self b'), await page.textContent('#panel h2'));
    for (const p of await crowded(page)) problems.push(`${await page.textContent('#panel h2')}: ${p}`);
  };
  await look();
  for (let i = 0; i < 6; i++) { // walk along the entries of the panel
    const items = page.locator('#panel .item'), n = await items.count();
    if (!n) break;
    await items.nth(i % n).click(); await page.waitForTimeout(60); await look();
  }
  await page.keyboard.press('Escape'); await page.waitForSelector('#route', { state: 'hidden' });

  // The rest, without the flights: same road, less waiting
  const quick = await open({ reducedMotion: 'reduce' });
  for (const id of CHOSEN) {
    await quick.evaluate(id => mapOpen(id), id); await settled(quick);
    seen.add(await quick.textContent('.stop.self b'));
    for (const p of await crowded(quick)) problems.push(`${await quick.textContent('#panel h2')}: ${p}`);
  }
  if (engine === 'webkit' && !file) { await quick.evaluate(id => mapOpen(id), CHOSEN[2]); await quick.waitForTimeout(200); await quick.screenshot({ path: path.join(shots, `${name}-busy.png`) }); }
  await quick.click('#home');
  assert.ok(await quick.isVisible('#next'));
  await quick.click('[data-credits]');
  assert.match(await quick.textContent('#credits'), /Marble Skill Taxonomy \(v1\) · © Generative Spark, Inc\. \(Marble\).*ACARA does not endorse/s);
  assert.deepEqual(problems.slice(0, 8), []); assert.deepEqual(errors, []);
  console.log(`${label}: ${seen.size} topics, all words fit`);
  await page.close(); await quick.close();
}

(async () => {
  const server = http.createServer((req, res) => {
    const f = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    fs.readFile(f, (e, data) => { res.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); res.end(data); });
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const base = file ? pathToFileURL(path.resolve(file)).href : `http://127.0.0.1:${server.address().port}/map.html`;
  fs.mkdirSync(shots, { recursive: true });
  let failed = false;
  for (const [engine, type] of engines) {
    const browser = await type.launch(engine === 'chromium' ? { args: ['--mute-audio'] } : {});
    for (const [size] of sizes) await check(browser, engine, size, base).catch(e => { failed = true; console.error(`${engine} ${size} FAILED`, e.message); });
    await browser.close();
  }
  server.close();
  if (failed) process.exit(1);
})();
