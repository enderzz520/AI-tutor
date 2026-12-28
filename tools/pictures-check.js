// Opens the one-file sample page in WebKit and Chromium, answers every kind at every level, and saves screenshots outside the repo.
// It has no sound. Playwright is not part of this repo. Run one part, or several at the same time:
//   NODE_PATH=<folder>/node_modules node tools/pictures-check.js <webkit|chromium> <landscape|portrait|phone> [folder for screenshots] [kinds]
// PAGE=maths-4.html looks at the questions of maths-4.js instead, and PAGE=maths-2.html at those of maths-2.js.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const playwright = require('./quiet.js');
const PAGE = process.env.PAGE ?? 'pictures.html', KINDS = /^maths-/.test(PAGE) ? require(`../${PAGE.slice(0, -5)}.js`).KINDS : [...require('../pictures.js').KINDS, ...require('../estimate.js').KINDS];

const SIZES = { landscape: { width: 1024, height: 690 }, portrait: { width: 810, height: 1000 }, phone: { width: 390, height: 700 } };
const [name = 'webkit', size = 'landscape', folder = path.join(os.tmpdir(), 'picture-questions'), only = ''] = process.argv.slice(2); // only: some kinds, as nearest,about
const ROUNDS = 12; // questions looked at for each kind and level

// Runs in the page: everything drawn stays inside its picture, words do not cover each other, nothing hangs off the page.
function faults() {
  const bad = [], page = document.documentElement;
  if (page.scrollWidth > innerWidth) bad.push(`the page is ${page.scrollWidth} wide`);
  for (const b of document.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth + 1) bad.push(`a button hangs off the page: ${b.textContent}`); if (b.scrollWidth > b.clientWidth + 1 && !b.querySelector('svg')) bad.push(`words do not fit in a button: ${b.textContent}`); }
  for (const svg of document.querySelectorAll('.show svg[viewBox][role=img]')) {
    const m = svg.getScreenCTM(), v = svg.viewBox.baseVal, box = { left: m.e, top: m.f, right: m.e + v.width * m.a, bottom: m.f + v.height * m.d }, about = svg.getAttribute('aria-label');
    if (Math.abs(m.a - m.d) > .001) bad.push(`stretched: ${about}`);
    if (!svg.closest('.done .tiles') && (v.width * m.a < 60 || v.height * m.d < 30)) bad.push(`tiny: ${about}`);
    const frame = svg.parentNode.getBoundingClientRect();
    if (box.left < frame.left - 1 || box.right > frame.right + 1 || box.top < frame.top - 1 || box.bottom > frame.bottom + 1) bad.push(`bigger than its place: ${about}`);
    for (const el of svg.querySelectorAll('rect,circle,ellipse,line,path,polygon,text')) {
      if (el.closest('.half')) continue;
      const r = el.getBoundingClientRect(), slack = 2.5 * m.a + 1;
      if (r.left < box.left - slack || r.right > box.right + slack || r.top < box.top - slack || r.bottom > box.bottom + slack) bad.push(`outside its picture: ${el.outerHTML.slice(0, 90)} in ${about}`);
    }
    const words = [...svg.querySelectorAll('text')].map(t => { const r = t.getBoundingClientRect(), h = r.height * .22; return { text: t.textContent, left: r.left + 1, right: r.right - 1, top: r.top + h, bottom: r.bottom - h }; });
    words.forEach((a, i) => words.slice(i + 1).forEach(b => { if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(`"${a.text}" covers "${b.text}" in ${about}`); }));
  }
  const parts = [...document.querySelectorAll('.show > *, .do > *')].map(e => e.getBoundingClientRect()).filter(r => r.height);
  parts.forEach((a, i) => parts.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push('two parts of the page cover each other'); }));
  return bad;
}

(async () => {
  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, `${PAGE.slice(0, -5)}-${name}-${size}.html`), problems = [], asked = [];
  execFileSync(process.execPath, [path.join(__dirname, 'single-file.js'), file, PAGE]);
  const browser = await playwright[name].launch(name === 'chromium' ? { args: ['--mute-audio'] } : {});
  const work = async (kind, k) => {
    const page = await browser.newPage({ viewport: SIZES[size], hasTouch: true });
    page.on('request', r => { if (!r.url().startsWith('data:') && r.url() !== 'file://' + file) asked.push(r.url()); });
    page.on('pageerror', e => problems.push(`${kind.id}: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') problems.push(`${kind.id}: ${m.text()}`); });
    await page.addInitScript(a => { Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, k * 97 + Object.keys(SIZES).indexOf(size) * 1009 + (name === 'webkit' ? 5 : 0));
    await page.goto('file://' + file);
    if (!k) { assert.equal(await page.locator('[data-kind]').count(), KINDS.length); problems.push(...(await page.evaluate(faults)).map(f => `menu: ${f}`)); await page.screenshot({ path: path.join(folder, `${name}-${size}-menu.png`), fullPage: true }); }
    for (const level of [1, 2, 3]) {
      await page.locator(`[data-level="${level}"]`).tap();
      if (level === 1) await page.locator(`[data-kind="${k}"]`).tap();
      for (let round = 0; round < ROUNDS; round++) {
        const look = async (what, shoot) => { problems.push(...(await page.evaluate(faults)).map(f => `${kind.id} ${level} ${what}: ${f}`)); if (shoot) await page.screenshot({ path: path.join(folder, `${name}-${size}-${kind.id}-${level}-${what}.png`), fullPage: true }); };
        const right = await page.evaluate(() => ({ answer: q.answer, choices: q.choices && q.choices.length }));
        const correct = round % 2 === 1, shown = round === 0;
        await look('question', shown);
        assert.ok(await page.locator('[data-do=check]').isDisabled());
        if (right.choices) await page.locator(`[data-pick="${correct ? right.answer : (right.answer + 1) % right.choices}"]`).tap();
        else for (const d of String(correct ? right.answer : right.answer + 1)) await page.locator(`[data-key="${d}"]`).tap();
        await page.locator('[data-do=check]').tap();
        const verdict = await page.locator('.verdict').textContent();
        assert.equal(verdict === 'Yes, that is right.', correct, verdict);
        assert.ok(await page.locator('.steps li').count() >= 2 && await page.locator('.picture > svg').count() === 1);
        await look('answer', shown);
        await page.locator('[data-do=next]').tap();
        assert.equal(await page.locator('.verdict').count(), 0);
      }
    }
    await page.close();
  };
  const chosen = KINDS.map((kind, k) => [kind, k]).filter(([kind]) => !only || only.split(',').includes(kind.id));
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (next < chosen.length) await work(...chosen[next++]); })); // four pages at a time
  await browser.close();
  assert.deepEqual(asked, [], 'the one-file page asks for nothing else');
  if (problems.length) throw new Error([...new Set(problems)].join('\n'));
  console.log(`${name} ${size}: ${chosen.length * 3 * ROUNDS} questions, no faults. Screenshots: ${folder}`);
})().catch(e => { console.error(e); process.exit(1); });
