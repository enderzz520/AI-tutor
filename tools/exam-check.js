// Opens the one-file page of the monthly test with ?sample in WebKit or Chromium and does three tests, every paper from start to end. Saves screenshots outside the repo.
// It has no sound. Playwright is not part of this repo. Run one part, or up to three at the same time:
//   NODE_PATH=<folder>/node_modules node tools/exam-check.js <webkit|chromium> <landscape|portrait|phone> [folder for screenshots]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const playwright = require('./quiet.js');
const EXAM = require('../exam.js');

const SIZES = { landscape: { width: 1024, height: 690 }, portrait: { width: 810, height: 1000 }, phone: { width: 390, height: 700 } };
const [name = 'webkit', size = 'landscape', folder = path.join(os.tmpdir(), 'exam')] = process.argv.slice(2);
const KEY = 'ai-tutor-sample-exam-sample';

// Runs in the page: nothing hangs off it, words fit in their buttons, drawings stay in their boxes, and nothing covers anything else.
function faults(tablet) {
  const bad = [], page = document.documentElement, box = e => e.getBoundingClientRect(), question = document.querySelector('.exam');
  if (page.scrollWidth > innerWidth) bad.push(`the page is ${page.scrollWidth} wide`);
  if (tablet && question && page.scrollHeight > innerHeight + 1) bad.push(`the page is ${page.scrollHeight} high`);
  for (const b of document.querySelectorAll('button:not([hidden])')) {
    const r = box(b);
    if (r.left < 0 || r.right > innerWidth + 1) bad.push(`a button hangs off the page: ${b.textContent}`);
    if (b.scrollWidth > b.clientWidth + 1) bad.push(`words do not fit in a button: ${b.textContent}`);
    if (r.height < 40 || r.width < (!tablet && b.closest('.qwerty') ? 30 : 40)) /* ten letters in a row on a phone */ bad.push(`a small button: ${b.textContent} ${Math.round(r.width)} × ${Math.round(r.height)}`);
  }
  for (const svg of document.querySelectorAll('.show svg')) {
    const s = box(svg), p = box(svg.parentNode);
    if (s.left < p.left - 1 || s.right > p.right + 1 || s.top < p.top - 1 || s.bottom > p.bottom + 1) bad.push('a drawing hangs out of its box');
    if (s.height < 40) bad.push(`a drawing is only ${Math.round(s.height)} high`);
    if ([...svg.querySelectorAll('text')].some(t => { const r = box(t); return r.width && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); })) bad.push('words hang out of a drawing');
  }
  const covers = css => { const list = [...document.querySelectorAll(css)].map(box).filter(r => r.height); list.forEach((a, i) => list.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push(`two parts cover each other: ${css}`); })); };
  covers('.show > *, .do > *'); covers('.exam nav > *'); covers('.words button');
  for (const b of document.querySelectorAll('.tiles button > b')) {
    const r = document.createRange(); r.selectNodeContents(b);
    const l = r.getBoundingClientRect(), all = [...b.parentNode.querySelectorAll('svg *')].filter(e => !e.children.length).map(box);
    if (all.some(d => d.width && d.left < l.right - 2 && l.left < d.right - 2 && d.top < l.bottom - 6 && l.top < d.bottom)) bad.push(`a drawing covers the letter ${b.textContent}`);
  }
  const ask = document.querySelector('.read .ask'), next = ask?.querySelector('.go');
  if (next && box(next).bottom > box(ask).bottom + 1) bad.push('the Next button is cut off');
  const pane = document.querySelector('.pane');
  if (pane && (pane.scrollWidth > pane.clientWidth + 1 || box(pane).height < innerHeight * .25)) bad.push('the text cannot be seen well');
  return bad;
}

(async () => {
  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, `exam-${name}-${size}.html`), problems = [], asked = [];
  execFileSync(process.execPath, [path.join(__dirname, 'single-file.js'), file, 'exam.html']);
  const browser = await playwright[name].launch(name === 'chromium' ? { args: ['--mute-audio'] } : {});
  let questions = 0;
  const work = async (seed, part) => {
    const context = await browser.newContext({ viewport: SIZES[size], hasTouch: true, reducedMotion: 'reduce' }), page = await context.newPage();
    let items = EXAM.paper(seed, part, part === 'maths' ? '' : undefined);
    page.setDefaultTimeout(10000);
    page.on('request', r => { if (!r.url().startsWith('data:') && r.url().split('?')[0] !== 'file://' + file) asked.push(r.url()); });
    page.on('pageerror', e => problems.push(`${part}: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') problems.push(`${part}: ${m.text()}`); });
    await page.goto(`file://${file}?sample`);
    await page.evaluate(([k, s]) => { sheet = s; localStorage.setItem(k, JSON.stringify(s)); }, [KEY, EXAM.start(seed)]);
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    const look = async what => {
      problems.push(...(await page.evaluate(faults, size !== 'phone')).map(f => `${seed} ${part} ${what}: ${f}`));
      await page.screenshot({ path: path.join(folder, `${name}-${size}-${seed}-${part}-${what}.png`), fullPage: true });
    };
    const now = () => page.evaluate(p => sheet.parts[p], part), tap = css => page.locator(css).first().tap();
    const type = async word => { for (const k of String(word)) await tap(`[data-key="${k}"]`); };
    const sentence = async i => {
      const s = page.locator(`[data-s="${i}"]`);
      await s.scrollIntoViewIfNeeded();
      await s.tap({ position: await s.evaluate(el => { const r = el.getClientRects()[0], b = el.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 }; }) });
    };
    // Answers the question on the screen, right or wrong.
    const give = async ({ q }, ok) => {
      const wrong = q.choices && (q.answer + 1) % q.choices.length;
      if (q.order) for (const i of ok ? q.answer : [...q.answer].reverse()) await tap(`[data-turn="${i}"]`);
      else if (q.write) { if (q.tap) await tap(`[data-pick="${q.answer}"]`); await type(ok ? q.write.toLowerCase() : 'zz'); }
      else if (part === 'reading' && q.tap) await sentence(ok ? q.answer : q.answer ? q.answer - 1 : 1);
      else if (q.choices) await tap(`[data-pick="${ok ? q.answer : wrong}"]`);
      else await type(ok ? q.answer : q.answer + 1);
    };
    if (seed === 1 && part === 'maths') await look('0-menu');
    await tap(`[data-part="${part}"]`);
    // The first six of maths decide about the rest: 2, 4 and 6 right, so that all three ways are looked at
    const kindOf = i => part === 'maths' && i < 6 ? i < seed * 2 ? 'right' : ['wrong', 'skip'][i % 2] : ['right', 'wrong', 'skip'][(i + seed) % 3], sure = [];
    for (let i = 0; i < items.length; i++) {
      questions++;
      assert.match(await page.locator('nav').textContent(), new RegExp(`Question ${i + 1} of ${items.length}`));
      assert.equal(await page.locator('.right, .wrong, .verdict, .lit, .hint').count(), 0, 'nothing says if it is right');
      assert.equal(await page.locator('[data-do=next]').textContent(), 'Skip');
      await look(`${i + 1}`);
      if (kindOf(i) !== 'skip') {
        if (kindOf(i) === 'right' && i % 2 && !items[i].q.order && !items[i].q.write && items[i].q.choices) await give(items[i], false); // changes the answer
        await give(items[i], kindOf(i) === 'right');
        assert.equal(await page.locator('[data-do=next]').textContent(), 'Next');
        await look(`${i + 1}-given`);
      }
      sure.push(kindOf(i) === 'right');
      if (i === 5) { // stops here, closes the page and comes back
        const before = await now(), text = await page.locator('.story, .ask, .question').first().textContent();
        await tap('[data-do=menu]'); await page.reload();
        assert.deepEqual((await now()).given, before.given);
        await tap(`[data-part="${part}"]`); await tap('[data-do=list]'); await tap('[data-go="5"]');
        assert.equal(await page.locator('.story, .ask, .question').first().textContent(), text);
      }
      if (i === items.length - 2) await page.evaluate(p => { sheet.parts[p].seconds = 20 * 60; }, part); // the time is over before the last question
      await tap('[data-do=next]');
      if (part === 'maths' && i === 5) { const { path } = await now(); assert.equal(path, ['easy', 'middle', 'hard'][seed - 1]); items = EXAM.paper(seed, part, path); }
    }
    await look('list');
    // Goes back to one that was left out, does it after the time, and hands in.
    const left = items.findIndex((_, i) => kindOf(i) === 'skip');
    assert.equal(await page.locator('.numbers button:not(.did)').count(), items.filter((_, i) => kindOf(i) === 'skip').length);
    await tap(`[data-go="${left}"]`);
    await give(items[left], true); sure[left] = true;
    assert.equal((await now()).late[left], true);
    await tap('[data-do=list]'); await tap('[data-do=hand]');
    assert.match(await page.locator('h1').textContent(), new RegExp(`You got ${sure.filter(Boolean).length} of ${items.length}`));
    await look('over');
    await tap('[data-do=fix]');
    for (const i of items.map((_, i) => i).filter(i => !sure[i])) {
      assert.ok(await page.locator('.verdict').textContent());
      if (part === 'reading') assert.ok(await page.evaluate(() => { const p = document.querySelector('.pane').getBoundingClientRect(), r = document.querySelector('.lit').getBoundingClientRect(); return r.top >= p.top - 1 && r.top < p.bottom; }), 'the yellow sentence can be seen');
      await look(`${i + 1}-fix`);
      await tap('[data-do=nextfix]');
    }
    await tap('[data-do=score]');
    assert.match(await page.locator('h1').textContent(), new RegExp(`${items.length} 题对了 ${sure.filter(Boolean).length} 题`));
    await look('score');
    if (seed === 1 && part === 'maths') for (const other of ['sample', 'compare']) { await tap('[data-do=menu]'); await tap(`[data-do=${other}]`); await look(`0-${other}`); }
    await context.close();
  };
  const jobs = [...[1, 2, 3].flatMap(seed => EXAM.PARTS.map(part => [seed, part])), ...[3, 4, 5].map(n => [3e8 + n, 'reading'])]; // the last three are sets 4 to 6 of the texts
  await Promise.all([0, 1, 2].map(async i => { for (const [seed, part] of jobs.filter((_, j) => j % 3 === i)) await work(seed, part); }));
  await browser.close();
  assert.deepEqual(asked, [], 'the one-file page asks for nothing else');
  if (problems.length) throw new Error([...new Set(problems)].join('\n'));
  console.log(`${name} ${size}: ${questions} questions, no faults. Screenshots: ${folder}`);
})().catch(e => { console.error(e); process.exit(1); });
