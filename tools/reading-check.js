// Opens the one-file sample page for reading in WebKit and Chromium. Every text, also the ones for the monthly check, is done twice: all right, then all wrong, three times each.
// It has no sound. Playwright is not part of this repo. Run one part, or up to three at the same time:
//   NODE_PATH=<folder>/node_modules node tools/reading-check.js <webkit|chromium> <landscape|portrait|phone> [folder for screenshots]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const playwright = require('./quiet.js');
const { TEXTS, EXAM } = require('../reading.js');

const SIZES = { landscape: { width: 1024, height: 690 }, portrait: { width: 810, height: 1000 }, phone: { width: 390, height: 700 } };
const [name = 'webkit', size = 'landscape', folder = path.join(os.tmpdir(), 'reading')] = process.argv.slice(2);

// Runs in the page: nothing hangs off it, words fit, and the text can always be seen.
function faults() {
  const bad = [], page = document.documentElement, pane = document.querySelector('.pane');
  if (page.scrollWidth > innerWidth) bad.push(`the page is ${page.scrollWidth} wide`);
  for (const b of document.querySelectorAll('button:not([hidden])')) {
    const r = b.getBoundingClientRect();
    if (r.left < 0 || r.right > innerWidth + 1) bad.push(`a button hangs off the page: ${b.textContent}`);
    if (r.height < 40) bad.push(`a button is only ${r.height} high: ${b.textContent}`);
    if (b.scrollWidth > b.clientWidth + 1) bad.push(`words do not fit in a button: ${b.textContent}`);
  }
  for (const i of document.querySelectorAll('.art img')) if (!i.complete || !i.naturalWidth || Math.abs(i.clientWidth / i.clientHeight - 2) > .1) bad.push(`the drawing is not right: ${i.alt}`);
  if (!pane) return bad;
  if (page.scrollHeight > innerHeight + 1) bad.push('the whole page scrolls');
  if (pane.scrollWidth > pane.clientWidth + 1) bad.push('the text is too wide');
  const p = pane.getBoundingClientRect(), a = document.querySelector('.ask').getBoundingClientRect();
  if (p.height < innerHeight * .28) bad.push(`only ${Math.round(p.height)} of the text can be seen`);
  if (p.left < a.right - 1 && a.left < p.right - 1 && p.top < a.bottom - 1 && a.top < p.bottom - 1) bad.push('the question covers the text');
  const font = parseFloat(getComputedStyle(document.querySelector('.text')).fontSize);
  if (font < 20) bad.push(`the text is only ${font} px`);
  return bad;
}
// The first lit sentence is in view, inside the part of the text that shows.
function litInView() {
  const p = document.querySelector('.pane').getBoundingClientRect(), lit = [...document.querySelectorAll('.lit')];
  return lit.length > 0 && lit.some(s => { const r = s.getBoundingClientRect(); return r.top >= p.top - 1 && r.top < p.bottom - 10; });
}

(async () => {
  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, `reading-${name}-${size}.html`), problems = [], asked = [];
  let count = 0;
  execFileSync(process.execPath, [path.join(__dirname, 'reading-single.js'), file]);
  const browser = await playwright[name].launch(name === 'chromium' ? { args: ['--mute-audio'] } : {});
  const work = async (list, all, more = '') => {
    const page = await browser.newPage({ viewport: SIZES[size], hasTouch: true, reducedMotion: 'reduce' });
    page.on('request', r => { if (!r.url().startsWith('data:') && r.url().split('?')[0] !== 'file://' + file) asked.push(r.url()); });
    page.on('pageerror', e => problems.push(e.message));
    page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
    await page.goto('file://' + file + more);
    const shot = what => page.screenshot({ path: path.join(folder, `${name}-${size}-${what}.png`) });
    for (const { id } of list) for (const correct of [true, false]) {
      if (id === all[0].id && correct) { assert.equal(await page.locator('[data-text]').count(), all.length); problems.push(...(await page.evaluate(faults)).map(f => `menu: ${f}`)); await page.screenshot({ path: path.join(folder, `${name}-${size}-menu${more.replace('?', '-')}.png`), fullPage: true }); }
      await page.locator(`[data-text="${id}"]`).tap();
      const total = await page.evaluate(() => queue.length);
      const look = async (what, shoot) => { problems.push(...(await page.evaluate(faults)).map(f => `${id} ${what}: ${f}`)); if (shoot) await shot(`${id}-${what}`); };
      if (correct) { // the whole text in one picture
        await page.setViewportSize({ width: SIZES[size].width, height: 4000 });
        await page.locator('.text').screenshot({ path: path.join(folder, `${name}-${size}-${id}-text.png`) });
        await page.setViewportSize(SIZES[size]);
      }
      for (let n = 0; n < total; n++) {
        const q = await page.evaluate(() => ({ kind: q.kind, answer: q.answer, choices: q.choices && q.choices.length, order: q.order && q.order.length }));
        // go: which wrong answer this is, or 0 for the right one
        const give = async go => {
          if (q.choices) await page.locator(`[data-pick="${(q.answer + go) % q.choices}"]`).tap();
          else if (q.order) for (const i of go ? [...q.answer].reverse() : q.answer) { const b = page.locator(`[data-turn="${i}"]`); if (await b.isEnabled()) await b.tap(); }
          else {
            const s = page.locator(`[data-s="${q.answer > 2 ? q.answer - go : q.answer + go}"]`);
            await s.scrollIntoViewIfNeeded();
            const line = await s.evaluate(el => { const r = el.getClientRects()[0], b = el.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 }; });
            await s.tap({ position: line });
          }
        };
        const kind = q.choices ? 'choose' : q.order ? 'order' : 'tap';
        await look(`${n + 1}-${kind}`, correct);
        assert.ok(await page.locator('[data-do=check]').isDisabled());
        assert.equal(await page.locator('.lit').count(), 0, 'nothing is lit before an answer');
        await give(correct ? 0 : 1);
        await page.locator('[data-do=check]').tap();
        if (!correct) {
          assert.equal(await page.locator('.verdict').textContent(), 'Not yet.');
          assert.equal(await page.locator('.lit').count(), 0, 'a hint first, nothing is lit');
          assert.ok(await page.locator('[data-do=check]').isDisabled());
          await look(`${n + 1}-hint`, true);
          await give(2);
          await page.locator('[data-do=check]').tap();
          assert.equal(await page.locator('.verdict').textContent(), 'Not yet.');
          assert.ok(await page.evaluate(litInView), `${id} ${n + 1}: the lit sentence is out of view`);
          assert.ok(await page.locator('[data-do=check]').isDisabled());
          await look(`${n + 1}-again`, true);
          await give(3);
          await page.locator('[data-do=check]').tap();
        }
        assert.equal(await page.locator('.verdict').textContent() === 'Yes, that is right.', correct);
        assert.ok(await page.evaluate(litInView), `${id} ${n + 1}: the proof is out of view`);
        assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.lit')].map(s => Number(s.dataset.s))), await page.evaluate(() => [...q.evidence].sort((a, b) => a - b)));
        await look(`${n + 1}-${correct ? 'right' : 'why'}`, !correct || n === 0);
        await page.locator('[data-do=next]').tap();
        count++;
      }
      assert.equal(await page.locator('[data-text]').count(), all.length, 'back at the list');
    }
    await page.close();
  };
  await Promise.all([...[0, 1, 2, 3].map(k => work(TEXTS.filter((_, i) => i % 4 === k), TEXTS)), work(EXAM, EXAM, '?exam')]);
  await browser.close();
  assert.deepEqual(asked, [], 'the one-file page asks for nothing else');
  if (problems.length) throw new Error([...new Set(problems)].join('\n'));
  console.log(`${name} ${size}: ${count} questions, no faults. Screenshots: ${folder}`);
})().catch(e => { console.error(e); process.exit(1); });
