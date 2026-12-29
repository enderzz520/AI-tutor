// Opens the one-file sample page for the English questions in WebKit or Chromium, answers every kind at every level, and saves screenshots outside the repo.
// It has no sound. Playwright is not part of this repo. Run one part, or several at the same time:
//   NODE_PATH=<folder>/node_modules node tools/language-check.js <webkit|chromium> <landscape|portrait|phone> [folder for screenshots] [kinds]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const playwright = require('./quiet.js');
const KINDS = [...require('../language.js').KINDS, ...require('../language-2.js').KINDS, ...require('../language-3.js').KINDS, ...require('../language-4.js').KINDS, ...require('../language-5.js').KINDS];

const SIZES = { landscape: { width: 1024, height: 690 }, portrait: { width: 810, height: 1000 }, phone: { width: 390, height: 700 } };
const [name = 'webkit', size = 'landscape', folder = path.join(os.tmpdir(), 'language-questions'), only = ''] = process.argv.slice(2); // only: some kinds, as same,abc
const ROUNDS = 16; // questions answered for each kind and level

// Runs in the page: nothing hangs off the page, words fit in their buttons, and nothing covers anything else.
function faults(tablet) {
  const bad = [], page = document.documentElement;
  if (page.scrollWidth > innerWidth) bad.push(`the page is ${page.scrollWidth} wide`);
  if (tablet && page.scrollHeight > innerHeight) bad.push(`the page is ${page.scrollHeight} high`);
  for (const b of document.querySelectorAll('button')) {
    const r = b.getBoundingClientRect();
    if (r.left < 0 || r.right > innerWidth + 1) bad.push(`a button hangs off the page: ${b.textContent}`);
    if (b.scrollWidth > b.clientWidth + 1) bad.push(`words do not fit in a button: ${b.textContent}`);
    if (r.height < 44 || r.width < (!tablet && b.closest('.qwerty') ? 30 : 44)) /* ten letters in a row on a phone: 390 / 10 is less than 44. On an iPad every key is 44 */ bad.push(`a small button: ${b.textContent} ${r.width} × ${r.height}`);
  }
  const covers = (list, what) => list.forEach((a, i) => list.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push(`two ${what} cover each other`); }));
  const boxes = css => [...document.querySelectorAll(css)].map(e => e.getBoundingClientRect()).filter(r => r.height);
  covers(boxes('.show > *, .do > *'), 'parts of the page');
  covers(boxes('.paper button'), 'words');
  for (const p of document.querySelectorAll('.paper')) for (const s of p.children) if (s.getBoundingClientRect().right > p.getBoundingClientRect().right) bad.push(`outside the paper: ${s.textContent}`);
  return bad;
}

(async () => {
  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, `language-${name}-${size}.html`), problems = [], asked = [];
  execFileSync(process.execPath, [path.join(__dirname, 'language-single.js'), file]);
  const browser = await playwright[name].launch(name === 'chromium' ? { args: ['--mute-audio'] } : {});
  const work = async (kind, k) => {
    const page = await browser.newPage({ viewport: SIZES[size], hasTouch: true });
    page.on('request', r => { if (!r.url().startsWith('data:') && r.url() !== 'file://' + file) asked.push(r.url()); });
    page.on('pageerror', e => problems.push(`${kind.id}: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') problems.push(`${kind.id}: ${m.text()}`); });
    await page.addInitScript(a => { Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, k * 97 + Object.keys(SIZES).indexOf(size) * 1009 + (name === 'webkit' ? 5 : 0));
    await page.goto('file://' + file);
    await page.evaluate(() => document.fonts.ready);
    if (!k) { assert.equal(await page.locator('[data-kind]').count(), KINDS.length); problems.push(...(await page.evaluate(faults, false)).map(f => `menu: ${f}`)); await page.screenshot({ path: path.join(folder, `${name}-${size}-menu.png`), fullPage: true }); }
    for (const level of kind.levels ?? [1, 2, 3]) {
      await page.locator(`[data-level="${level}"]`).tap();
      if (level === (kind.levels ?? [1])[0]) await page.locator(`[data-kind="${k}"]`).tap();
      for (let round = 0; round < ROUNDS; round++) {
        const look = async what => {
          problems.push(...(await page.evaluate(faults, size !== 'phone')).map(f => `${kind.id} ${level} ${what}: ${f}`));
          if (!round) await page.screenshot({ path: path.join(folder, `${name}-${size}-${kind.id}-${level}-${what}.png`), fullPage: true });
        };
        if (kind.id === 'fix') { // odd rounds without a slip, even ones with three
          await look('1');
          const spots = await page.evaluate(() => q.fix.map(f => [f.at, f.answer])), fine = await page.evaluate(() => q.sentence.split(' ').findIndex((_, i) => !q.fix.some(f => i >= f.at && i < f.at + f.words)));
          if (round % 2 === 0) { await page.locator(`[data-fix="w${fine}"]`).tap(); await look('2'); }
          for (const [n, [w, a]] of spots.entries()) {
            await page.locator(`[data-fix="w${w}"]`).first().tap();
            if (!n) await look('3');
            if (!n && round % 2 === 0) { await page.locator(`.options [data-fix="c${(a + 1) % 4}"]`).tap(); await look('4'); }
            await page.locator(`.options [data-fix="c${a}"]`).tap();
          }
          if (level === 4) { await look('all found'); await page.locator('[data-fix="all"]').tap(); } // nobody says that this was the last one
          await look('5');
          assert.equal(/^Yes, /.test(await page.locator('.verdict').textContent()), round % 2 === 1);
          assert.equal(await page.locator('.paper b').count(), spots.length);
          await page.locator('[data-do=next]').tap();
          continue;
        }
        const at = await page.evaluate(() => ({ answer: q.answer, choices: q.choices.length, tap: !!q.tap, write: q.write, typed: q.type && q.choices.map(c => c.text) })), correct = round % 2 === 1;
        await look('1');
        if (at.tap || !at.write) {
          assert.ok(await page.locator('[data-do=check]').isDisabled());
          const n = correct ? at.answer : (at.answer + 1) % at.choices;
          if (at.typed) for (const key of at.typed[n].toLowerCase()) await page.locator(`[data-press="${key === ' ' ? 'space' : key}"]`).tap();
          else await page.locator(`[data-pick="${n}"]`).tap();
          await page.locator('[data-do=check]').tap();
          assert.equal(/^Yes, /.test(await page.locator('.verdict').textContent()), correct);
          await look('2');
        }
        if (at.write) {
          const box = await page.locator('.pad canvas').boundingBox();
          await page.mouse.move(box.x + 30, box.y + 40); await page.mouse.down(); await page.mouse.move(box.x + 80, box.y + 90, { steps: 4 }); await page.mouse.up();
          assert.equal(await page.evaluate(() => strokes.length), 1, 'the pen writes');
          await page.locator('[data-do=show]').tap();
          assert.equal(await page.locator('.word').textContent(), at.write);
          await look('3');
          await page.locator('[data-do=next]').first().tap();
        } else {
          assert.equal(await page.locator('.show .right, .paper b').count(), kind.id === 'both' ? 2 : 1, 'the right answer is marked');
          if (kind.id === 'cap' && at.tap) assert.match(await page.locator('.paper b').textContent(), /^[A-Z]/);
          await page.locator('[data-do=next]').tap();
        }
        assert.equal(await page.locator('.why').count(), 0);
      }
    }
    await page.close();
  };
  const chosen = KINDS.map((kind, k) => [kind, k]).filter(([kind]) => !only || only.split(',').includes(kind.id));
  for (let i = 0; i < chosen.length; i += 4) await Promise.all(chosen.slice(i, i + 4).map(([kind, k]) => work(kind, k)));
  await browser.close();
  assert.deepEqual(asked, [], 'the one-file page asks for nothing else');
  if (problems.length) throw new Error([...new Set(problems)].join('\n'));
  console.log(`${name} ${size}: ${chosen.flatMap(([k]) => k.levels ?? [1, 2, 3]).length * ROUNDS} questions, no faults. Screenshots: ${folder}`);
})().catch(e => { console.error(e); process.exit(1); });
