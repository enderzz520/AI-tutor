// Opens the one-file page of the challenge questions in WebKit and Chromium, answers every kind, takes every hint, and saves screenshots outside the repo.
// It has no sound. Playwright is not part of this repo. Run one part, or several at the same time:
//   NODE_PATH=<folder>/node_modules node tools/challenge-check.js <webkit|chromium> <landscape|portrait|phone> [folder for screenshots]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const playwright = require('./quiet.js');
const { KINDS } = require('../challenge-2.js');

const SIZES = { landscape: { width: 1024, height: 690 }, portrait: { width: 810, height: 1000 }, phone: { width: 390, height: 700 } };
const [name = 'webkit', size = 'landscape', folder = path.join(os.tmpdir(), 'challenge-questions')] = process.argv.slice(2);
const ROUNDS = 9; // questions looked at for each kind: a wrong answer, a right one, and three hints

// Runs in the page: everything drawn stays inside its picture, words do not cover each other, nothing hangs off the page.
function faults() {
  const bad = [], page = document.documentElement;
  if (page.scrollWidth > innerWidth) bad.push(`the page is ${page.scrollWidth} wide`);
  for (const b of document.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth + 1) bad.push(`a button hangs off the page: ${b.textContent}`); if (b.scrollWidth > b.clientWidth + 1 && !b.querySelector('svg')) bad.push(`words do not fit in a button: ${b.textContent}`); }
  for (const svg of document.querySelectorAll('.show svg[viewBox][role=img]')) {
    const m = svg.getScreenCTM(), v = svg.viewBox.baseVal, box = { left: m.e, top: m.f, right: m.e + v.width * m.a, bottom: m.f + v.height * m.d }, about = svg.getAttribute('aria-label');
    if (Math.abs(m.a - m.d) > .001) bad.push(`stretched: ${about}`);
    if (!svg.closest('.done .tiles') && (v.width * m.a < 50 || v.height * m.d < 30)) bad.push(`tiny: ${about}`);
    const frame = svg.parentNode.getBoundingClientRect();
    if (box.left < frame.left - 1 || box.right > frame.right + 1 || box.top < frame.top - 1 || box.bottom > frame.bottom + 1) bad.push(`bigger than its place: ${about}`);
    for (const el of svg.querySelectorAll('rect,circle,line,path,polygon,text')) {
      const r = el.getBoundingClientRect(), slack = 2.5 * m.a + 1;
      if (r.left < box.left - slack || r.right > box.right + slack || r.top < box.top - slack || r.bottom > box.bottom + slack) bad.push(`outside its picture: ${el.outerHTML.slice(0, 90)} in ${about}`);
    }
    const words = [...svg.querySelectorAll('text')].map(t => { const r = t.getBoundingClientRect(), h = r.height * .22; return { text: t.textContent, left: r.left + 1, right: r.right - 1, top: r.top + h, bottom: r.bottom - h }; });
    words.forEach((a, i) => words.slice(i + 1).forEach(b => { if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(`"${a.text}" covers "${b.text}" in ${about}`); }));
  }
  for (const b of document.querySelectorAll('.tiles button')) { const l = b.querySelector('b').getBoundingClientRect(), v = b.querySelector('svg'), m = v.getScreenCTM(), box = v.viewBox.baseVal; if (m.e < l.right && m.f < l.bottom - 4 && m.e + box.width * m.a > l.left) bad.push(`the letter ${b.textContent} is under its picture`); }
  const parts = [...document.querySelectorAll('.show > *, .do > *')].map(e => e.getBoundingClientRect()).filter(r => r.height);
  parts.forEach((a, i) => parts.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push('two parts of the page cover each other'); }));
  return bad;
}

(async () => {
  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, `challenge-${name}-${size}.html`), problems = [], asked = [];
  execFileSync(process.execPath, [path.join(__dirname, 'single-file.js'), file, 'challenge.html']);
  const browser = await playwright[name].launch(name === 'chromium' ? { args: ['--mute-audio'] } : {});
  const work = async (kind, k) => {
    const page = await browser.newPage({ viewport: SIZES[size], hasTouch: true });
    page.on('request', r => { if (!r.url().startsWith('data:') && r.url() !== 'file://' + file) asked.push(r.url()); });
    page.on('pageerror', e => problems.push(`${kind.id}: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') problems.push(`${kind.id}: ${m.text()}`); });
    await page.addInitScript(a => { Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, k * 97 + Object.keys(SIZES).indexOf(size) * 1009 + (name === 'webkit' ? 5 : 0));
    await page.goto('file://' + file);
    const look = async (what, shoot) => { problems.push(...(await page.evaluate(faults)).map(f => `${kind.id} ${what}: ${f}`)); if (shoot) await page.screenshot({ path: path.join(folder, `${name}-${size}-${kind.id}-${what}.png`), fullPage: true }); };
    if (!k) { assert.equal(await page.locator('[data-kind]').count(), KINDS.length); await look('menu', true); }
    await page.locator(`[data-kind="${k}"]`).tap();
    for (let round = 0; round < ROUNDS; round++) {
      const right = await page.evaluate(() => ({ answer: q.answer, choices: q.choices && q.choices.length, trap: q.traps?.[0][0] })), way = round % 3;
      await look('question', round === 0);
      assert.ok(await page.locator('[data-do=check]').isDisabled());
      if (way === 2) {
        for (const n of [1, 2, 3]) { await page.locator('[data-do=hint]').tap(); assert.equal(await page.locator('.hints li').count(), n % 3); await look(`hint${n}`, round === 2 && n === 2); }
        assert.match(await page.locator('.verdict').textContent(), /^The answer is /);
      } else {
        if (right.choices) await page.locator(`[data-pick="${way ? right.answer : (right.answer + 1) % right.choices}"]`).tap();
        else for (const d of String(way ? right.answer : right.trap)) await page.locator(`[data-key="${d}"]`).tap();
        await page.locator('[data-do=check]').tap();
        const verdict = await page.locator('.verdict').textContent();
        assert.equal(verdict === 'Yes, that is right.', way === 1, verdict);
        assert.equal(await page.locator('.slip').count(), way === 1 ? 0 : 1, 'a wrong answer says why');
        await look('answer', round === 0);
      }
      assert.ok(await page.locator('.steps li').count() >= 2 && await page.locator('.picture > svg').count() === 1);
      await page.locator('.do [data-do=another]').tap();
      assert.equal(await page.locator('.verdict').count(), 0);
    }
    await page.close();
  };
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (next < KINDS.length) { const k = next++; await work(KINDS[k], k); } })); // four pages at a time
  await browser.close();
  assert.deepEqual(asked, [], 'the one-file page asks for nothing else');
  if (problems.length) throw new Error([...new Set(problems)].join('\n'));
  console.log(`${name} ${size}: ${KINDS.length * ROUNDS} questions, no faults. Screenshots: ${folder}`);
})().catch(e => { console.error(e); process.exit(1); });
