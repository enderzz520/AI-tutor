// Walks through real practices in WebKit and Chromium at four iPad sizes, and saves screenshots.
// Silent: every page is silenced by quiet.js, and on top of that speechSynthesis and Audio are replaced by stubs that only record calls.
// Playwright is not part of this repo. Run:  NODE_PATH=<folder>/node_modules node tools/browser-check.js
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, webkit } = require('./quiet.js');
const C = require('../core.js');
const { pretendChild, records } = require('./pretend-child.js');
const { setClock } = require('./set-clock.js');
const TALL = require('./tall-steps.js');
// What to tap in a question with cards or steps (maths-forms.js), right or wrong
function formTaps(q, right) {
  const digits = [...String(q.answer)].map(Number);
  if (q.form === 'slip') return [`l${digits[0]}`, `w${right ? digits[1] : digits[1] % q.whys.length + 1}`];
  if (q.form !== 'pick') return (right ? digits : digits.reverse()).map(d => `c${d}`);
  const yes = [], no = []; q.cards.forEach((_, i) => (q.answer >> i & 1 ? yes : no).push(`c${i + 1}`));
  return right ? yes : [...yes.slice(1), no[0]];
}
// The same wrong answer as a number, as it stands in the records
const formSlip = q => q.form === 'pick' ? formTaps(q, false).reduce((n, x) => n + 2 ** (x.slice(1) - 1), 0) : Number(formTaps(q, false).map(x => x.slice(1)).join(''));

const root = path.join(__dirname, '..'), shots = path.join(root, 'docs', 'screenshots');
const RECORDINGS = fs.readdirSync(path.join(root, 'audio')).filter(f => f.endsWith('.mp3')).map(f => path.join(root, 'audio', f));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.ttf': 'font/ttf', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const SIZES = { landscape: { width: 1024, height: 690 }, portrait: { width: 810, height: 1000 }, // room left for Safari's bars
  'landscape-full': { width: 1080, height: 810 }, 'portrait-full': { width: 810, height: 1080 } };

// Single-line letters for the made-up handwriting. Base line 0, middle line 1, top line 2, tails below 0.
const LETTERS = {
  a: '.8,.9 .4,1 .05,.6 .15,.1 .5,0 .8,.4|.8,1 .8,.3 .95,0', b: '.1,2 .1,1 .1,0|.1,.6 .5,1 .85,.6 .6,.05 .1,.1', c: '.8,.85 .45,1 .05,.6 .2,.05 .55,0 .85,.2',
  d: '.8,.8 .4,1 .05,.5 .3,0 .8,.4|.8,2 .8,1 .85,0', e: '.1,.5 .8,.55 .6,1 .2,.9 .05,.4 .35,0 .8,.2', f: '.8,1.8 .5,2 .35,1.5 .35,0|.05,1 .7,1', h: '.1,2 .1,1 .1,0|.1,.6 .5,1 .8,.7 .8,0',
  i: '.2,1 .2,0|.2,1.4 .22,1.45', k: '.1,2 .1,1 .1,0|.7,1 .15,.5 .75,0', l: '.2,2 .2,.5 .4,0', m: '.05,1 .05,0|.05,.6 .35,1 .5,.7 .5,0|.5,.6 .8,1 .98,.7 .98,0', n: '.1,1 .1,0|.1,.6 .5,1 .8,.7 .8,0',
  o: '.5,1 .1,.8 .1,.2 .5,0 .85,.3 .8,.8 .45,1', p: '.1,1 .1,0 .1,-.9|.1,.6 .5,1 .85,.6 .6,.05 .1,.1', r: '.1,1 .1,0|.1,.6 .4,1 .7,.9', s: '.75,.85 .4,1 .15,.75 .7,.35 .5,0 .1,.1', t: '.3,1.6 .3,.3 .6,0|.05,1 .6,1',
  u: '.1,1 .1,.3 .4,0 .8,.4|.8,1 .8,.4 .85,0', v: '.05,1 .4,0 .4,0 .8,1', w: '.02,1 .25,0 .25,0 .5,.8 .5,.8 .75,0 .75,0 .98,1', y: '.1,1 .15,.4 .5,.2 .8,.5|.8,1 .75,-.6 .3,-.9', H: '.1,2 .1,1 .1,0|.85,2 .85,1 .85,0|.1,1 .85,1',
  E: '.1,2 .1,1 .1,0|.1,2 .8,2|.1,1 .7,1|.1,0 .8,0', T: '.45,2 .45,1 .45,0|0,2 .9,2',
  W: '0,2 .25,0 .25,0 .5,1.5 .5,1.5 .75,0 .75,0 1,2', '.': '.1,.02 .14,.04', ',': '.2,.1 .1,-.3', '?': '.1,1.6 .4,2 .75,1.6 .4,1 .4,.6|.4,.02 .43,.05',
  0: '.5,2 .1,1.4 .1,.5 .5,0 .85,.6 .85,1.4 .5,2', 1: '.4,2 .4,1 .4,0', 2: '.1,1.6 .5,2 .8,1.5 .1,0 .1,0 .85,0', 3: '.1,1.8 .6,2 .7,1.3 .3,1 .85,.7 .6,0 .1,.2', 4: '.6,2 .1,.7 .1,.7 .9,.7|.65,1.2 .65,0', 5: '.8,2 .2,2 .2,2 .15,1.1 .7,1.2 .8,.4 .4,0 .1,.2',
  6: '.7,2 .2,1.2 .1,.4 .5,0 .8,.5 .5,1 .15,.6', 7: '.1,2 .85,2 .85,2 .35,0', 8: '.5,1 .15,1.5 .5,2 .8,1.5 .2,.6 .5,0 .85,.5 .5,1', 9: '.8,1.6 .4,2 .1,1.4 .5,1 .8,1.6 .7,0', '+': '.1,1 .9,1|.5,1.5 .5,.5', '×': '.1,1.4 .8,.6|.8,1.4 .1,.6', '−': '.1,1 .9,1', '=': '.1,1.2 .9,1.2|.1,.7 .9,.7',
};

const stubSpeech = voices => {
  Object.defineProperty(navigator, 'webdriver', { value: false }); // the page keeps silent in a test; with these stand-ins it can read aloud as on an iPad
  const now = performance.now.bind(performance); // the page's clock for "the pen was here a moment ago"; a check can move it on
  window.clock = null; performance.now = () => window.clock ?? now();
  window.canvases = new Set(); // every canvas that was ever on the page
  new MutationObserver(() => document.querySelectorAll('canvas').forEach(c => canvases.add(c))).observe(document, { childList: true, subtree: true });
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: {
    getVoices: () => voices, cancel() {}, speak(u) { window.spoken.push(u.text); } } });
  // audioMode: ok, refuse (play fails) or stuck (nothing ever arrives)
  window.played = []; window.audioMode = 'ok'; window.blobs = {}; window.RealAudio = window.Audio;
  window.Audio = function () {
    return window.fakeAudio = { src: '', paused: true, pause() { this.paused = true; }, play() {
      window.played.push(this.src);
      if (window.audioMode === 'refuse') return Promise.reject(new Error('refused'));
      if (window.audioMode === 'stuck') return new Promise(() => {});
      this.paused = false; this.onplaying?.();
      return Promise.resolve();
    } };
  };
  const make = URL.createObjectURL.bind(URL);
  URL.createObjectURL = blob => { const url = make(blob); window.blobs[url] = blob; return url; };
};
const AU = [{ name: 'US', lang: 'en-US' }, { name: 'AU', lang: 'en-AU' }];

async function open(browser, engine, size, base, voices = AU, more = {}) {
  const context = await browser.newContext({ viewport: SIZES[size], hasTouch: true, ...more });
  await context.addInitScript(stubSpeech, voices);
  // The height to write on. Paper behind its button is opened for this, keeps 24 px from its own buttons, and is put away again.
  await context.addInitScript(() => { window.scratchRoom = pad => {
    const closed = pad.closest('[hidden]'); if (!closed) return pad.clientHeight;
    document.querySelector('.get-paper').click();
    const r = pad.getBoundingClientRect(), near = [...closed.querySelectorAll('button')].some(el => { const b = el.getBoundingClientRect(); return Math.max(b.left - r.right, r.left - b.right, b.top - r.bottom, r.top - b.bottom) < 24; });
    const room = near || r.bottom > innerHeight ? 0 : pad.clientHeight;
    closed.querySelector('[data-paper]').click();
    return closed.hidden ? room : 0;
  }; });
  const page = await context.newPage(), problems = [];
  const cdp = engine === 'chromium' ? await context.newCDPSession(page) : null;
  page.on('pageerror', e => problems.push(e.message));
  page.on('request', r => { if (!r.url().replace('blob:', '').startsWith(base)) problems.push('outside request ' + r.url()); });
  // Only go on when the scripts of the page have run
  const ready = () => page.waitForFunction(() => { try { return document.readyState === 'complete' && (!document.getElementById('app') || !!document.querySelector('.exam-page, .exam') || !!state); } catch { return false; } });
  for (const name of ['goto', 'reload']) { const go = page[name].bind(page); page[name] = async (...args) => { const r = await go(...args); await ready(); return r; }; }
  const t = {
    page,
    press: async sel => { await page.waitForTimeout(360); await page.tap(sel); },
    // Turns the page and waits until the writing area has its new size and is drawn again
    turn: async to => {
      await page.setViewportSize(to);
      await page.waitForFunction(({ width, height }) => {
        const c = document.querySelector('.pad canvas');
        if (innerWidth !== width || innerHeight !== height) return false;
        if (!c || c.closest('[hidden]')) return true;
        const { clientWidth: w, clientHeight: h } = c.parentNode, scale = Math.min(w / sheet.w, h / sheet.h);
        return Math.abs(c.width - sheet.w * scale * devicePixelRatio) <= 1 && Math.abs(c.height - sheet.h * scale * devicePixelRatio) <= 1;
      }, to);
    },
    saved: () => page.evaluate(() => JSON.parse(localStorage.getItem('ai-tutor'))),
    // Change the stored records while no question is on screen, then reload.
    edit: async (f, arg) => {
      await page.reload();
      await page.evaluate(([f, arg]) => { const s = JSON.parse(localStorage.getItem('ai-tutor')) || newState(); new Function('s', 'arg', f)(s, arg); localStorage.setItem('ai-tutor', JSON.stringify(s)); }, [f, arg]);
      await page.reload();
    },
    // Recordings played so far, by name. "ahead" when the file had been downloaded before.
    heard: async () => (await page.evaluate(() => Promise.all(played.map(async src => blobs[src] ? [...new Uint8Array(await blobs[src].arrayBuffer())] : src)))).map(x =>
      typeof x === 'string' ? path.basename(x, '.mp3') : 'ahead ' + path.basename(RECORDINGS.find(f => fs.readFileSync(f).equals(Buffer.from(x))), '.mp3')),
    layout: async where => {
      const bad = await page.evaluate(() => {
        const out = [], scroller = document.scrollingElement, parent = !!document.querySelector('.parent');
        if (scroller.scrollWidth > innerWidth) out.push('sideways scroll');
        if (!parent && scroller.scrollHeight > innerHeight) out.push(`page taller than screen: ${scroller.scrollHeight}`);
        for (const el of document.querySelectorAll('p, li, .slot')) if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.push('text cut: ' + el.textContent);
        for (const el of document.querySelectorAll('.eq')) {
          const r = el.getBoundingClientRect(), box = el.closest('p, li').getBoundingClientRect();
          if (el.getClientRects().length > 1) out.push('sum broken over lines: ' + el.textContent);
          if (r.right > box.right + 1) out.push('sum sticks out: ' + el.textContent);
        }
        const loose = [...document.querySelectorAll('.hint, .steps li')].map(el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('|')).join('|');
        if (/\d [+−×÷] \d/.test(loose)) out.push('sum not kept together: ' + loose);
        for (const b of document.querySelectorAll('.tools button')) if (b.offsetHeight > 60) out.push('button text on two lines: ' + b.textContent);
        const c = document.querySelector('.pad canvas');
        if (c && !c.closest('[hidden]')) { // the scratch paper may wait behind its button
          const r = c.getBoundingClientRect(), p = c.parentNode.getBoundingClientRect(), rows = Number(c.parentNode.style.getPropertyValue('--rows'));
          if (r.left < p.left - 1 || r.right > p.right + 1 || r.bottom > p.bottom + 1 || p.bottom > innerHeight) out.push('writing area sticks out');
          // Room to write: ruled lines at least 80 px apart, less only while a grown-up reads the sentence out from the screen
          if (!c.matches('.fixed') && rows > 1 && r.height / rows < (document.querySelector('.warn') ? 50 : 80)) out.push('lines too close: ' + r.height / rows);
          for (const el of document.querySelectorAll('button, .show p')) {
            const b = el.getBoundingClientRect(), gap = Math.max(b.left - r.right, r.left - b.right, b.top - r.bottom, r.top - b.bottom);
            if (gap < (!el.matches('button') ? 0 : c.matches('.fixed') ? 8 : 24)) /* 24 only while there is something to write */ out.push(`too close to the writing area (${gap}): ${el.textContent}`);
          }
        }
        const read = document.querySelector('.work.read');
        if (read) for (const el of read.querySelectorAll('.paper, .side')) { const b = el.getBoundingClientRect(); if (b.left < 0 || b.right > innerWidth || b.bottom > innerHeight + 1 || b.height < 150) out.push('text or question sticks out'); }
        for (const b of document.querySelectorAll('button')) {
          if (parent || b.closest('.read .ask')) b.scrollIntoView({ block: 'center' });
          const r = b.getBoundingClientRect();
          if (b.closest('details:not([open]), [hidden]')) continue; // folded away
          if (getComputedStyle(b).visibility === 'hidden' || !b.getClientRects().length) continue; // a card that lies in a box now, or is display:none (the portrait-only "See the whole text")
          for (const [x, y] of [[r.left + 8, r.top + r.height / 2], [r.right - 8, r.top + r.height / 2], [r.left + r.width / 2, r.top + 4], [r.left + r.width / 2, r.bottom - 4]])
            if (!b.contains(document.elementFromPoint(x, y))) out.push('covered: ' + b.textContent);
        }
        if (parent) scrollTo(0, 0);
        if (read) { const ask = read.querySelector('.ask'), foot = read.querySelector('.foot').getBoundingClientRect(); ask.scrollTop = 0; if (foot.bottom > innerHeight + 1) out.push('the Check button sticks out'); if (ask.scrollHeight > ask.clientHeight + 1 && !read.querySelector('[data-more=ask]').offsetHeight) out.push('the question is cut off, and nothing says so'); }
        return out;
      });
      assert.deepEqual(bad, [], `${engine} ${size} ${where}`);
    },
    shot: async name => {
      await page.evaluate(() => Promise.all([...document.getAnimations().map(a => a.finished), ...[...document.images].map(i => i.decode())]));
      if (!name.includes('map')) await t.layout(name); // tools/map-check.js looks at the map
      if (engine === 'webkit' && !size.endsWith('full') && !/^(picture-|empty)/.test(name) && !(name.startsWith('lesson') && size === 'portrait')) await page.screenshot({ path: path.join(shots, `${size}-${name}.png`), fullPage: /parent/.test(name) });
    },
    // Chromium gets real pen and finger input. WebKit has no way to send a pen, so it gets pointer events made by hand.
    draw: async (type, lines) => {
      if (cdp) for (const line of lines) {
        const send = (step, p) => type === 'pen'
          ? cdp.send('Input.dispatchMouseEvent', { type: ['mousePressed', 'mouseMoved', 'mouseReleased'][step], x: p[0], y: p[1], button: 'left', buttons: step === 2 ? 0 : 1, clickCount: 1, pointerType: 'pen' })
          : cdp.send('Input.dispatchTouchEvent', { type: ['touchStart', 'touchMove', 'touchEnd'][step], touchPoints: step === 2 ? [] : [{ x: p[0], y: p[1] }] });
        await Promise.all([send(0, line[0]), ...line.slice(1).map(p => send(1, p)), send(2, line.at(-1))]);
      } else await page.evaluate(([type, lines]) => lines.forEach(line => {
        const send = (name, [x, y]) => (document.elementFromPoint(x, y) || document.body).dispatchEvent(new PointerEvent(name, { pointerType: type, pointerId: 7, clientX: x, clientY: y, bubbles: true, cancelable: true }));
        send('pointerdown', line[0]); line.slice(1).forEach(p => send('pointermove', p)); send('pointerup', line.at(-1));
      }), [type, lines]);
    },
    later: ms => page.evaluate(ms => { clock = performance.now() + ms; }, ms),
    // Writes on the ruled lines (or large in the blank box) with the pen, a new line of text for every row.
    write: async (...rows) => {
      const box = await page.locator('.pad canvas').boundingBox(), ruled = await page.locator('.pad.ruled').count();
      const high = box.height / (ruled ? await page.locator('.pad').evaluate(p => +p.style.getPropertyValue('--rows')) : rows.length), unit = ruled ? high * .3 : Math.min(high * .3, 26);
      const wide = Math.min(unit * .95, (box.width - 40) / Math.max(...rows.map(r => r.length)));
      await t.draw('pen', rows.flatMap((row, i) => [...row].flatMap((ch, n) => ch === ' ' ? [] : LETTERS[ch].split('|').map(line =>
        line.split(' ').map(p => p.split(',').map(Number)).map(([x, y]) => [box.x + 20 + (n + x * .75) * wide, box.y + (i + .7) * high - y * unit])))));
    },
    // What is on the canvas: amount of ink and where it is, in parts of the canvas
    ink: () => page.evaluate(() => {
      const c = document.querySelector('.pad canvas');
      if (!c) return null;
      const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
      let n = 0, l = c.width, r = 0, top = c.height, b = 0;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (data[(y * c.width + x) * 4 + 3]) { n++; l = Math.min(l, x); r = Math.max(r, x); top = Math.min(top, y); b = Math.max(b, y); }
      return { n, shape: (r - l) / (b - top), inside: l > 0 && top > 0 && r < c.width - 1 && b < c.height - 1, sharp: Math.abs(c.width / c.clientWidth - devicePixelRatio) < .02 };
    }),
    // Enough ink for any word or sentence
    scribble: async () => {
      const box = await page.locator('.pad canvas').boundingBox();
      await t.draw('pen', [0, 1, 2].map(n => Array.from({ length: 20 }, (_, i) => [box.x + 30 + i * 12, box.y + box.height * (n + 1) / 4 + (i % 2) * 20])));
    },
    // The right words above, the child's own writing below, both whole on the screen
    compare: async right => {
      const above = await page.locator(right).last().boundingBox(), pad = await page.locator('.pad canvas.fixed').boundingBox(), { n } = await t.ink();
      assert.ok(n > 200, `only ${n} ink`); assert.ok(above.y >= 0 && above.y + above.height <= pad.y + 1 && pad.height >= 100 && pad.y + pad.height <= SIZES[size].height, `${engine} ${size}: ${JSON.stringify([above, pad])}`);
    },
    // After dictation: the sentence word by word above the child's writing. Every word is ticked, then the one at place `not` is taken back
    ticks: async (text, not) => {
      const words = page.locator('.paper.words [data-tick]'), all = text.split(' ').map((_, i) => i), on = () => words.evaluateAll(list => list.flatMap((b, i) => b.getAttribute('aria-pressed') === 'true' ? [i] : []));
      assert.equal((await words.allInnerTexts()).join(' '), text); assert.match(await words.first().evaluate(b => getComputedStyle(b).fontFamily), /Edu SA Beginner/);
      assert.deepEqual(await on(), [], 'the child ticks, not the page'); await t.compare('.paper.words'); await t.layout('words to tick');
      const { n } = await t.ink();
      for (const i of all) await page.tap(`[data-tick="${i}"]`);
      assert.deepEqual(await on(), all); await page.tap(`[data-tick="${not}"]`); assert.deepEqual(await on(), all.filter(i => i !== not));
      assert.equal((await t.ink()).n, n, 'the writing stays'); await t.compare('.paper.words'); await t.layout('words ticked');
    },
    letters: async word => { for (const l of word) await page.tap(`[data-letter="${l}"]`); },
    type: async n => { for (const d of String(n)) await page.tap(`[data-key="${d}"]`); },
    // Works out a sum from the text on screen, not from the app's own answer.
    solve: async () => {
      const text = (await page.innerText('.sum')).replace(/\s+/g, ' ').trim();
      let m;
      if ((m = text.match(/^(half|one third|one quarter) of (\d+)/))) return m[2] / { half: 2, 'one third': 3, 'one quarter': 4 }[m[1]];
      if ((m = text.match(/^(\d+) ([+−×÷]) (\d+) =/))) return { '+': +m[1] + +m[3], '−': m[1] - m[3], '×': m[1] * m[3], '÷': m[1] / m[3] }[m[2]];
      const [n, sum] = text.split(' = ');
      return n - sum.split('+').reduce((s, x) => s + Number(x), 0);
    },
    // Answers the question on the screen, one step at a time, right or wrong. Goes on after an answer.
    step: async right => {
      const q = await page.evaluate(() => { renderedAt = 0; const { picture, explain, ...q } = current(), r = isRead(q) && readQuestion(q);
        return { ...q, has: ['next', 'cover', 'penSame', 'penDone', 'spellCheck', 'dictNext', 'dictDone', 'capsCheck', 'seen', 'buildCheck', 'ready', 'hearNext', 'hearDone', 'tellDone'].filter(x => app.querySelector(`[data-do=${x}]`)), want: q.write || ['word', 'dict'].includes(q.kind) ? wanted(q) : '', caps: q.kind === 'dict' ? SPELLING.capitals(q.id) : [], words: q.kind === 'dict' ? SPELLING.wordsOf(q.id) : [], parts: q.kind === 'build' ? partsOf(q) : [], ...(r && { read: { answer: r.answer, order: r.order?.length, choices: r.choices?.length, all: READING.sentences(r.passage).length } }) }; });
      const tap = sel => page.locator(sel).first().tap();
      if (await page.locator('.resting').count()) return tap('[data-do=restOver]');
      if (q.has.includes('next')) return tap('[data-do=next]');
      if (q.kind === 'quick') { // the ten quick sums
        if (await page.locator('[data-do=quickGo]').count()) return tap('[data-do=quickGo]');
        await t.type(await page.evaluate(ok => QUICK_SUMS.answer(QUICK_SUMS.now(current())) + (ok ? 0 : 1), right)); return tap('[data-do=check]');
      }
      const how = page.locator('[data-method]'); // after some mistakes: how to answer this kind of question, before the text
      if (await how.count()) { if (await how.getAttribute('data-method') === 'check') { await tap('[data-try="0"]'); await page.evaluate(() => { renderedAt = 0; }); } return tap('[data-method]'); }
      // The quiet part at the end of Today. The writing itself is walked in writingDoor, reading aloud and reading words in read-aloud-check.js
      if (q.kind === 'writing') {
        await tap('.go[data-do=write]'); await page.waitForSelector('.writer, .drill, .look');
        return page.evaluate(() => { cheer = piece.step === 4 ? 'written' : `step ${piece.step}`; finishStep(piece, state, today()); screen = 'start'; writingDone(); save(); render(); });
      }
      if (q.kind === 'aloud') return tap('[data-do=aloudSwap]');
      if (q.kind === 'lines') { for (const x of ['threeDone', 'threeNo', 'threeGo']) if (await page.locator(`[data-do=${x}]`).count()) return tap(`[data-do=${x}]`); }
      if (q.kind === 'decode') {
        const ear = await page.evaluate(() => { const e = earHome(current()).ears; return e && !e.over && e.order; });
        if (ear) { for (const i of [0, 1, 2].sort((a, b) => ((ear[a] === 0) === right) - ((ear[b] === 0) === right))) await tap(`[data-ear="${i}"]`); return tap('[data-do=earCheck]'); } // the last one is chosen
        for (const rung of await page.locator('[data-rung]').all()) await rung.tap();
        for (const x of ['earNext', 'quizSaid', 'ladderUp', 'decodeReady', 'decodeHear', 'decodeNext', right ? 'decodeRight' : 'decodeWrong']) if (await page.locator(`[data-do=${x}]`).count()) return tap(`[data-do=${x}]`); }
      if (q.kind === 'pick') return tap('[data-part=write]'); // reading aloud and reading words have their own check: read-aloud-check.js
      // Spelling and listening: with the pen, then the letters. Only the first try is wrong
      if (q.has.includes('penSame')) return tap(right ? '[data-do=penSame]' : '[data-do=penNot]');
      if (q.has.includes('penDone')) { await t.scribble(); return tap('[data-do=penDone]:not([disabled])'); }
      const written = q.kind === 'hear' && q.ready && !q.told && q.given === undefined && await page.evaluate(() => { const q = current(), [, right, , , form] = LISTENING.find(t => t.id === q.id).ask[q.got.length]; return form && [form, right]; });
      if (written) { if (written[0] === 'word') await t.letters(right ? written[1] : 'x'); else await t.type(right ? written[1] : 7); return tap(written[0] === 'word' ? '[data-do=spellCheck]' : '[data-do=check]'); }
      if (q.has.includes('spellCheck')) { await t.letters(right || q.tries?.length ? q.want : q.want + 'e'); return tap('[data-do=spellCheck]'); }
      if (q.has.includes('capsCheck')) { for (const i of right ? q.caps.filter(i => !q.trying || !q.firstCaps.includes(i)) : [q.words.findIndex((_, i) => !q.caps.includes(i) && !(q.trying && q.capsTried.includes(i)))]) await tap(`[data-cap="${i}"]`); return tap('[data-do=capsCheck]'); }
      if (q.has.includes('buildCheck')) {
        const kept = q.put.filter(i => i !== null), free = q.tiles.map((_, i) => i).filter(i => !q.trying || !kept.includes(i)), need = q.parts.filter((_, n) => !q.trying || q.put[n] === null), put = need.map(p => free.splice(free.findIndex(i => q.tiles[i] === p), 1)[0]);
        for (const i of right ? put : [...put.slice(0, -1), free[q.trying ? free.length - 1 : 0]]) await tap(`[data-tile="${i}"]`);
        return tap('[data-do=buildCheck]');
      }
      for (const x of ['cover', 'dictNext', 'dictDone', 'seen', 'ready', 'hearNext', 'hearDone', 'tellDone']) if (q.has.includes(x)) return tap(`[data-do=${x}]`);
      const order = q.kind === 'hear' ? q.orders[q.got.length] : ['dict', 'which'].includes(q.kind) ? q.order : null;
      if (order) { await tap(`[data-pick="${order.findIndex((w, i) => (w === 0) === right && !(q.trying && i === (q.kind === 'hear' ? q.missed : q.given)))}"]`); return tap('[data-do=check]'); }
      if (q.read) {
        const { answer, order, choices, all } = q.read, other = [0, 1, 2, 3, 4].find(i => i !== answer && i !== q.missed && i !== q.missedAgain && i < (choices ?? all));
        if (order) for (const i of right ? answer : [...answer].reverse()) { if (await page.locator(`[data-turn="${i}"]`).isEnabled()) await tap(`[data-turn="${i}"]`); } // what was right last time stays
        else await tap(choices ? `[data-choice="${right ? answer : other}"]` : `.pane .s[data-s="${right ? answer : other}"]`);
      } else if (q.type) for (const key of q.choices[right ? q.answer : (q.answer + 1) % q.choices.length].text) await tap(`[data-press="${key === ' ' ? 'space' : key.toLowerCase()}"]`); // an English question that is typed: the keys are small letters
      else if (q.choices) await tap(`[data-pick="${right ? q.answer : (q.answer + (q.trying ? 2 : 1)) % q.choices.length}"]`);
      else if (q.form) for (const x of formTaps(q, right)) await tap(`[data-form="${x}"]`);
      else if (q.dial !== undefined) await setClock(page, right ? q.answer : (q.answer + 60) % 720);
      else { assert.ok(q.answer !== undefined, JSON.stringify(q)); await t.type(right ? q.answer : q.answer + 1); }
      await tap('[data-do=check]');
      if (!right && !q.trying) await t.second();
    },
    // Maths, after the first wrong answer: a hint, no answer yet, everything on the screen. Then wrong again.
    second: async () => {
      const q = await page.evaluate(() => { const { trying, answer, kind } = state.session ? current() : {}; return trying && { answer, kind }; });
      if (!q) return;
      assert.match(await page.innerText('.slip.again'), /^Not yet\. .{8,}/); assert.equal(await page.locator('.verdict, .steps').count(), 0, 'the answer comes after the second try');
      await t.layout('the second try');
      return t.step(false);
    },
    // The home page: Today, eight doors and what was just finished, all on the screen without scrolling
    home: async (title, ticks) => {
      await page.waitForSelector('.home');
      assert.equal(await page.innerText('h1'), title);
      assert.deepEqual(await page.locator('.door b').allInnerTexts(), ['Picture maths', 'Challenge', 'Reading', 'Language', 'Listen and write', 'Writing', 'Lessons', 'My map']);
      assert.equal(await page.locator('.door svg').count(), 8); assert.equal(await page.locator('[data-door=today]').count(), 1);
      if (ticks) assert.deepEqual(await page.locator('.door:has(i)').evaluateAll(x => x.map(d => d.dataset.door)), ticks);
      await t.layout('home, ' + title);
      assert.ok(await page.evaluate(() => [...document.querySelectorAll('.home button, .home h1')].every(b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && r.height >= 40; })), 'something is outside the screen');
    },
    openParent: async () => {
      const box = await page.locator('.grownups[data-hold]').boundingBox();
      await page.mouse.move(box.x + 20, box.y + 20);
      await page.mouse.down(); await page.waitForSelector('.parent', { timeout: 10000 }); await page.mouse.up();
      await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
    },
    close: async () => { assert.deepEqual(problems, []); await context.close(); },
  };
  await page.goto(base);
  if (await page.locator('.friends').count()) { await page.tap('[data-hero=smarthog]'); await page.evaluate(() => { renderedAt = 0; }); await page.reload(); } // the very first time a friend is picked; heroes() looks at that page
  return t;
}

const YESTERDAY = "s.session.date = s.log.at(-1).date = '2026-01-01';";
// "Where to start": two days, no word about right or wrong, stopping in the middle, and what comes out of it.
async function findStart(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved, layout, shot } = t;
  await page.evaluate(() => document.fonts.load('40px "Edu SA Beginner"'));
  assert.ok(await page.evaluate(() => [...document.fonts].some(f => f.status === 'loaded')), 'font did not load');
  assert.match(await page.innerText('#app'), /Some questions will be hard\. That is OK\./);
  await t.home('Hello!', []); await shot('start-1-hello');
  await press('[data-do=start]');
  const known = item => !item.line || item.level < 3, shown = new Set();
  let days = 0, back = false;
  for (let n = 0; ; n++) {
    assert.ok(n < 120);
    const on = await page.evaluate(() => screen === 'work' && state.session.kind === 'practice'); // a short start goes straight on with the short practice
    if (on || await page.evaluate(() => screen !== 'work')) {
      if (on) await press('[data-do=home]'); else { await t.home('Good work!', []); assert.ok(!/today is done/i.test(await page.innerText('#app')), 'finding the start is not all of today'); }
      if (++days === 2) break;
      const { placement } = await saved();
      assert.deepEqual([placement.done, Object.keys(placement.lines).length], [false, 5]);
      // The same day goes on with a mixed practice. The second half waits for the next day.
      await press('[data-do=start]'); assert.deepEqual(await page.evaluate(() => [state.session.kind, entryOf(state).day]), ['practice', 'language']); // the first one is short and has no text
      await t.edit("s.session = null; s.log.forEach(e => { e.date = '2026-01-01'; });"); await press('[data-do=start]'); assert.equal(await page.evaluate(() => state.session.kind), 'check');
    }
    const text = await page.innerText('#app'), item = await page.evaluate(() => { const { line, level, kind, shown, given, teach } = current(); return { line, level, kind, shown, given, teach }; });
    if (item.teach) { await layout('start, one of the missed ones'); await t.step(true); continue; } // after the last question of the day one is taught, and that says right or wrong
    assert.ok(!/that is right|the answer is|not yet\.|not that one|you chose|you wrote|question \d|\d+ of \d+/i.test(text.replace(/Page \d of \d\./, '')), 'the start must not show right or wrong: ' + text);
    assert.equal(await page.locator('.verdict').count(), 0);
    await layout(`start ${item.line ?? item.kind} ${item.level}`);
    if (item.line && !shown.has(item.line)) { shown.add(item.line); if (['place', 'ends', 'find'].includes(item.line)) await shot(`start-${{ place: 2, ends: 3, find: 4 }[item.line]}-${item.line}`); }
    const second = days === 1 && !back && await page.evaluate(() => state.session.pos === 2);
    if (n === 3 || second) { back ||= second; // closing the page: the same question. The next day: the same line
      const same = () => page.evaluate(() => JSON.stringify([current().line, current().text, current().id]));
      const before = await same(); await page.reload(); assert.match(await page.innerText('[data-do=start]'), /Keep going/);
      await press('[data-do=start]'); assert.equal(await same(), before);
      if (n === 3) { const old = (await saved()).session.items.at(-1); await t.edit(YESTERDAY); await press('[data-do=start]'); const now = (await saved()).session.items; assert.deepEqual([now.length, now[0].line, now[0].level], [1, old.line, old.level]); }
      continue;
    }
    await t.step(known(item) && !(item.kind === 'word' && n % 3 === 0));
  }
  const s = await saved();
  assert.ok(s.placement.done && Object.values(s.placement.lines).every(l => l.level === 2 && l.got[0] && !l.got[1]), JSON.stringify(s.placement));
  assert.ok(Object.keys(s.topics).length > 8 && Object.keys(s.math).length > 3 && s.reading.level === 2);
  assert.ok(!(await page.evaluate(() => window.spoken.length)), 'nothing is read out on its own');
  await t.openParent();
  assert.match(await page.innerText('.start'), /位值：从第 2 档开始，先看一道做好的/);

  // Again: cancel, then agree. A copy is kept, and another site's key must survive.
  await page.evaluate(() => localStorage.setItem('other-site', 'keep me'));
  page.once('dialog', d => d.dismiss()); await press('[data-do=restart]');
  assert.deepEqual(await saved(), s);
  page.once('dialog', d => d.accept()); await press('[data-do=restart]');
  await page.waitForFunction(() => document.getElementById('restarted').textContent.includes('好了'));
  assert.deepEqual([(await saved()).placement.done, (await saved()).math], [false, {}]);
  await layout('parent with a saved copy');
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); await page.tap('[data-saved]');
  page.once('dialog', d => d.accept()); await press('[data-do=restore]');
  assert.deepEqual(await saved(), s);
  assert.equal(await page.evaluate(() => localStorage.getItem('other-site')), 'keep me');
  await t.close();
}

// Hear it, Read with me, the hard words, and the page that shows how to answer a kind of question.
async function readingHelp(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved, layout, shot } = t;
  const day = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  const listen = () => page.evaluate(() => { window.spoken = []; window.said = []; speechSynthesis.speak = u => { spoken.push(u.text); said.push(u); }; Object.defineProperty(speechSynthesis, 'speaking', { get: () => said.length > 0, configurable: true }); }); // starts and ends when the check says so
  const begin = () => page.evaluate(() => said[0].onstart()), end = async () => { if (await page.evaluate(() => { said.shift().onend(); return speaking.length > spoken.length; })) { await page.waitForFunction(() => said.length); await begin(); } }; // the next sentence comes after a short stop
  const bar = () => page.innerText('.listen'), now = () => page.evaluate(() => [...document.querySelectorAll('.pane .now')].map(s => +s.dataset.s));
  await t.edit("s.placement.done = true; s.reading.level = 3; s.reading.now = { id: 'emu', seed: 5, got: [] };");
  await press('[data-door=reading]'); await listen();
  const all = await page.evaluate(() => READING.sentences(readQuestion(current()).passage)), parts = await page.evaluate(() => READING.parts(readQuestion(current()).passage));
  assert.match(await bar(), /Hear it[^]*Read with me/);
  await press('[data-hear=hear]'); await begin();
  assert.deepEqual(await page.evaluate(() => [speaking.length, spoken.length]), [parts[0].length, 1]); assert.deepEqual(await now(), [0]);
  await layout('hearing the text'); await shot('reading-5-hear');
  for (const _ of parts[0]) await end();
  assert.match(await bar(), /Hear the next part/); assert.deepEqual(await now(), []);
  await press('[data-hear=hear]'); await begin(); assert.deepEqual(await now(), [parts[1][0]]);
  await press('[data-hear=stop]'); assert.match(await bar(), /Hear the next part/); assert.deepEqual(await now(), []);
  await listen(); await press('[data-hear=with]'); await begin(); assert.match(await bar(), /Listen first/); await end();
  assert.match(await bar(), /Your turn/); assert.deepEqual(await now(), [0]); await layout('the child reads'); await shot('reading-6-with-me');
  await press('[data-hear=on]'); await begin(); assert.deepEqual(await now(), [1]); await press('[data-hear=stop]');
  assert.equal(await page.evaluate(() => picked), null);
  // Every hard word of every text, with the voice: the meaning shows, and the question stays where it is
  const bad = await page.evaluate(async () => {
    const out = [], item = current(), had = { ...item };
    for (const [id, words] of Object.entries(READING.WORDS)) {
      Object.assign(item, { id, n: 0 }); state.reading.now = null; heard = null; freshPick(item); render();
      const all = [...document.querySelectorAll('dfn')].map(d => d.dataset.w); // at levels 3 and 4 the word of a question is there, too, when that question is not in this practice
      if (!Object.keys(words).every(w => all.includes(w)) || all.length > Object.keys(words).length + 1) out.push(id + ': words to tap');
      for (const w of all) {
        showMeaning(w);
        const box = document.querySelector('.meaning').getBoundingClientRect(), pane = document.querySelector('.pane').getBoundingClientRect(), word = document.querySelector('dfn[aria-pressed=true]').getBoundingClientRect();
        if (box.bottom > innerHeight + 1 || box.height < 40 || pane.height < 140 || word.top < pane.top - 1 || word.bottom > pane.bottom + 1 || document.documentElement.scrollHeight > innerHeight + 1) out.push([id, w, box.bottom, pane.height, word.top - pane.top].join(' '));
      }
    }
    Object.assign(item, had); state.reading.now = { id: 'emu', seed: 5, got: [] }; render();
    return out;
  });
  assert.deepEqual(bad, [], `${engine} ${size}`);
  await page.locator('dfn').first().scrollIntoViewIfNeeded(); await page.locator('dfn').first().tap(); await layout('a hard word'); await shot('reading-7-word');
  await listen(); await press('.meaning [data-hear=word]'); assert.equal(await page.evaluate(() => spoken.length > 0), true);
  await press('.meaning button[data-w]'); assert.ok(await page.locator('.meaning').isHidden());

  // The word of a question has no meaning to tap until that question is over
  await t.edit("s.session = null; s.reading.now = { id: 'king', seed: 5, got: [], asks: [7] };"); await press('[data-door=reading]');
  assert.match(await page.innerText('.question'), /What does “looked hard” mean here/); assert.equal(await page.locator('dfn[data-w=hard]').count(), 0);
  await t.step(false); assert.equal(await page.locator('dfn[data-w=hard]').count(), 0, 'not after a hint'); await t.step(true); assert.match(await page.innerText('.verdict'), /^Yes/);
  await page.locator('dfn[data-w=hard]').scrollIntoViewIfNeeded(); await page.locator('dfn[data-w=hard]').tap(); assert.match(await page.innerText('.meaning'), /kept her eyes on them/); await layout('the word of a question');

  // Two texts with the same kind wrong: before the next text one page shows how. All of them fit, at every step.
  await t.edit(`s.session = null; s.reading.now = { id: 'emu', seed: 5, got: [] }; s.reading.texts = { snail: { date: '${day(3)}', times: 1, right: 4, of: 6, missed: ['infer'] }, wombat: { date: '${day(2)}', times: 1, right: 4, of: 6, missed: ['infer'] } }; delete s.reading.taught;`);
  await press('[data-door=reading]');
  const fits = await page.evaluate(() => {
    const out = [];
    for (const [kind, demos] of Object.entries(READING.METHODS)) for (const demo of demos) for (const [name, more] of [...demo.steps.map((_, step) => ['step ' + step, { step }]), ['try', { trying: true }], ...[1, 2].flatMap(w => [['not yet ' + w, { trying: true, missed: w }], ['explained ' + w, { trying: true, missed: 3 - w, picked: w, done: true }]]), ['right', { trying: true, picked: 0, done: true }]]) {
      method = { kind: 'infer', demo, step: 0, trying: false, picked: null, done: false, ...more }; render();
      const ask = document.querySelector('.ask'), pane = document.querySelector('.pane'), foot = document.querySelector('.foot').getBoundingClientRect();
      if (ask.scrollHeight > ask.clientHeight + 1 || pane.scrollHeight > pane.clientHeight + 1 || foot.bottom > innerHeight + 1 || document.documentElement.scrollHeight > innerHeight + 1) out.push([kind, demo.title, name, ask.scrollHeight - ask.clientHeight, pane.scrollHeight - pane.clientHeight].join(' '));
    }
    method = null; render(); return out;
  });
  assert.deepEqual(fits, [], `${engine} ${size}`);
  await shot('reading-8-method'); await layout('how to answer');
  while (await page.locator('[data-method=step]').count()) await press('[data-method=step]');
  await shot('reading-9-steps'); await press('[data-method=try]');
  await page.tap('[data-try="1"]'); await press('[data-method=check]'); assert.equal(await page.innerText('.verdict'), 'Not yet.'); await layout('try again');
  await page.tap('[data-try="0"]'); await press('[data-method=check]'); assert.equal(await page.innerText('.verdict'), 'Yes, that is right.'); await shot('reading-10-tried');
  await press('[data-method=read]'); assert.match(await page.innerText('.part'), /Question 1 of/);
  const { taught, now: text } = (await saved()).reading; assert.equal(taught.infer.times, 1); assert.deepEqual(text.got, []);
  await page.reload(); assert.deepEqual((await saved()).reading.taught, taught);
  await t.close();

  // Look back goes to the part with the answer and lights nothing. After every fourth text the child tells a grown-up about it
  const more = await open(browser, engine, size, base), seen = () => more.page.evaluate(() => { const p = document.querySelector('.pane').getBoundingClientRect(), a = document.querySelector(`.pane [data-s="${readQuestion(current()).evidence[0]}"]`).getBoundingClientRect(); return a.bottom > p.top && a.top < p.bottom; });
  await more.edit("s.placement.done = true; s.reading.level = 4; s.reading.now = { id: 'flydoc', seed: 5, got: [true, true, true, true, true], asks: [0, 1, 2, 3, 4, 5, 6] }; for (const id of ['snail', 'wombat', 'cup']) s.reading.texts[id] = { date: '2026-01-01', right: 5, of: 6, missed: [] };");
  await more.press('[data-door=reading]'); assert.match(await more.page.innerText('.paper .more'), /^Page 1 of \d\. More/); assert.ok(!await seen());
  await more.press('[data-back]'); assert.ok(await seen()); assert.equal(await more.page.locator('.pane .lit').count(), 0); await more.layout('look back');
  await more.page.evaluate(() => { document.querySelector('.pane').scrollTop = 0; }); await more.step(false); assert.ok(await seen(), 'a wrong answer goes there, too'); assert.equal(await more.page.locator('.pane .lit').count(), 0);
  for (let i = 0; i < 4 && !await more.page.locator('[data-told]').count(); i++) await more.step(true);
  assert.equal(await more.page.locator('[data-told]').count(), 3); await more.page.tap('[data-told="1"]'); assert.equal(await more.page.getAttribute('[data-told="1"]', 'aria-pressed'), 'true'); await more.shot('reading-11-tell'); await more.layout('tell a grown-up');
  const told = (await more.saved()).reading; assert.equal(Object.keys(told.texts).length, 4);
  // The next text comes from here, not by way of the home page. Then an order that is wrong: the wrong ones are marked, the right one stays
  await more.press('[data-do=another]'); assert.equal(await more.page.locator('[data-told]').count(), 0); assert.match(await more.page.innerText('.part'), /Question 1 of/);
  const on = await more.saved(); assert.deepEqual(on.reading.texts, told.texts); assert.ok(on.reading.now.id !== 'flydoc'); assert.deepEqual(on.log.slice(-2).map(e => [e.door, e.done]), [['reading', true], ['reading', false]]);
  await more.edit("s.session = null; s.reading.now = { id: 'wombat', seed: 5, got: [], asks: [5] };"); await more.press('[data-door=reading]'); await more.step(false);
  assert.deepEqual([await more.page.locator('.turns .moved').count(), await more.page.locator('.turns .right:disabled').count(), await more.page.locator('.pane .lit').count()], [2, 1, 0]);
  assert.match(await more.page.innerText('.look'), /^The orange ones are in the wrong place\./); await more.layout('an order, the wrong ones marked'); await more.shot('reading-12-order');
  await more.step(false); assert.ok(await more.page.locator('.pane .lit').count()); await more.step(true); assert.match(await more.page.innerText('.verdict'), /^Yes/); await more.layout('read another');
  // Round six: two wrong answers on one question bring one more of the same kind, about a short read, before anything else. So no Read another here
  assert.equal(await more.page.locator('[data-do=another]').count(), 0, 'the short one of the same kind comes first');
  await more.step(true); if (await more.page.locator('.read.tell').count()) { await more.press('[data-told="1"]'); await more.press('[data-do=next]'); } // the fourth text asks the child to tell a grown-up first
  assert.match(await more.page.innerText('.part'), /^One more like it/);
  // A short read: two questions in one place on the road
  await more.page.evaluate(() => { state.session = { date: today(), door: 'today', at: 0, kind: 'practice', pos: 0, items: [READING.shortItem(state, () => .5)] }; state.log.push({ date: today(), seconds: 0, done: false, kind: 'practice' }); screen = 'work'; freshPick(current()); render(); });
  assert.match(await more.page.innerText('.part'), /Question 1 of 2/); await more.layout('short read'); await more.step(true); await more.step(true);
  assert.match(await more.page.innerText('.part'), /Question 2 of 2/); await more.step(false); await more.layout('short read, a hint'); await more.step(true); await more.step(true);
  assert.deepEqual(Object.values((await more.saved()).reading.short).map(x => [x.right, x.of]), [[1, 2]]);
  await more.close();

  const quiet = await open(browser, engine, size, base, []); // no voice, no buttons
  await quiet.edit("s.placement.done = true;"); await quiet.press('[data-door=reading]');
  assert.equal((await quiet.page.innerText('.listen')).trim(), ''); assert.ok(await quiet.page.locator('dfn').count());
  await quiet.close();
}

// The text stays in its place, the first mistake gets a hint, the second one lights up the proof, the third one explains, and nothing gets lost on the way.
async function readingDay(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved, layout, shot } = t;
  await t.edit("s.placement.done = true; s.reading.level = 3; s.reading.now = { id: 'emu', seed: 5, got: [] }; s.words.cake = { stage: 1, due: '2099-01-01' }; s.topics.mt_THl9GLxwoL = { stage: 1, due: '2020-01-01', level: 1, run: 0 }; const date = addDays(dateStr(new Date()), -1); s.log = [{ date, seconds: 600, done: true, kind: 'practice', day: 'language' }, { date, seconds: 400, done: true, kind: 'practice', door: 'write' }];"); // wrote yesterday, so today there is a text to read
  await press('[data-do=start]');
  const items = (await saved()).session.items.filter(i => !i.example), reads = items.filter(i => i.kind === 'read'), pane = () => page.evaluate(() => document.querySelector('.pane').scrollTop);
  // Round six: quick sums now come on every reading day (what makes ten is always known), and their time leaves no room for words with letters: a long text, two pictures, two English questions and no words; the challenge question waits for another day
  assert.deepEqual([reads.length, items.filter(i => i.kind === 'made').length, items.filter(i => i.kind === 'challenge').length, items.filter(i => i.kind === 'word').length, items.filter(i => i.kind === 'language').length], [7, 2, 0, 0, 2]);
  const [text, ask] = [await page.locator('.paper').boundingBox(), await page.locator('.side').boundingBox()];
  if (size.startsWith('landscape')) assert.ok(text.x + text.width <= ask.x + 1, 'text left, question right'); else assert.ok(text.y + text.height <= ask.y + 1, 'text above, question below');
  assert.match(await page.innerText('.part'), /Question 1 of 7/);
  assert.equal(await page.locator('.tools').count(), 0);
  await shot('reading-1-question');
  // Hear it plays the question's own recording, named by its words. Nothing is played until it is tapped.
  assert.equal(await page.locator('.work .hear').count(), 1, 'one Hear it on a question about a text');
  assert.equal(await page.evaluate(() => played.length + spoken.length), 0, 'nothing is read out on its own');
  await press('.work .hear');
  assert.equal(await page.evaluate(() => { const src = played.at(-1); return Object.keys(clips).find(id => src === clips[id] || src === clipFile(id)); }), await page.evaluate(() => ASK_CLIPS.idOf(readQuestion(current()).text)));
  // "More" goes down, and the place in the text stays for the next question
  await press('.paper [data-more]'); await page.waitForTimeout(700); assert.ok(await pane() > 100);
  const kinds = new Set(); let looked = false;
  for (const [n] of reads.entries()) {
    // After two wrong answers to one question about the text: one more like it, about a short read. It is not one of the 7, and it changes nothing that is kept
    if (await page.evaluate(() => { const c = state.session.items[state.session.pos]; return !!c && c.kind === 'short' && !!c.again; })) { await t.step(true); await layout(`reading ${n} one more like it`); await t.step(true); }
    const q = await page.evaluate(() => { const q = readQuestion(current()); return { choices: !!q.choices, tap: !!q.tap, order: !!q.order }; });
    kinds.add(Object.keys(q).find(k => q[k]));
    assert.ok(await page.isDisabled('[data-do=check]')); await layout(`reading ${n}`);
    const right = n % 3 === 2, at = await pane();
    await t.step(right);
    if (right) { assert.equal(await page.innerText('.verdict'), 'Yes, that is right.'); await layout(`reading ${n} right`); await t.step(true); if (n < 6 && !(await page.evaluate(() => readQuestion(state.session.items[state.session.pos - 1]).tap))) assert.ok(Math.abs(await pane() - at) < 900); continue; }
    assert.equal(await page.innerText('.verdict'), 'Not yet.'); assert.equal(await page.locator('.pane .lit').count(), 0, 'a hint, and nothing is lit yet'); await layout(`reading ${n} hint`);
    if (!looked) await shot('reading-2-hint');
    if (n === 3) { await t.step(true); assert.match(await page.innerText('.verdict'), /^Yes, that is right/); await t.step(true); continue; } // right at the second try
    await t.step(false); assert.equal(await page.innerText('.verdict'), 'Not yet.'); assert.ok(await page.locator('.pane .lit').count(), 'the proof is lit'); assert.match(await page.textContent('.look'), /yellow part/); // what is wrong with the choice comes first, so this can be behind Show me more
    assert.equal(await page.locator('[data-do=next]').count(), 0);
    await page.waitForFunction(() => { const p = document.querySelector('.pane').getBoundingClientRect(), l = document.querySelector('.lit').getBoundingClientRect(); return l.bottom > p.top && l.top < p.bottom; }, null, { timeout: 4000 }).catch(async () => assert.fail('the lit part cannot be seen: ' + await page.evaluate(() => JSON.stringify([current().id, current().n, document.querySelector('.pane').scrollTop, [...document.querySelectorAll('.lit')].map(l => [l.getBoundingClientRect().top, l.textContent])]))));
    await layout(`reading ${n} not yet`);
    if (!looked) { await shot('reading-2-not-yet'); await page.reload(); await press('[data-do=start]'); assert.equal(await page.innerText('.verdict'), 'Not yet.'); assert.equal(await page.locator('.ask .wrong').count(), 2); assert.ok(await page.locator('.pane .lit').count()); await layout('not yet, page opened again'); assert.equal(await page.evaluate(() => played.length), 0, 'nothing is played on its own when the page opens again'); }
    await t.step(n % 2 === 1); // the third try: sometimes right. Only the first one counts
    assert.match(await page.innerText('.verdict'), n % 2 ? /^Yes, that is right/ : /^(The answer is|Here is the right order)/);
    assert.ok((await page.innerText('.note')).length > 20); await layout(`reading ${n} explained`);
    if (!looked) { looked = true; await shot('reading-3-explained'); }
    const { reading } = await saved(); if (n < 6) assert.deepEqual([reading.now.got.length, reading.now.missed], [n + 1, undefined]);
    await t.step(true);
  }
  assert.ok(kinds.size >= 2, [...kinds].join());
  const [done] = Object.values((await saved()).reading.texts);
  assert.deepEqual([done.right, done.of], [2, 7]); assert.ok(done.missed.length);
  assert.ok(!(await page.evaluate(() => window.spoken.length)), 'the text is not read out');
  while (await page.evaluate(() => screen === 'work')) await t.step(true);
  assert.equal((await saved()).log.at(-1).day, 'reading'); await t.home('You made it! Today is done.', []);
  await t.openParent();
  assert.match(await page.innerText('.reading'), /读过 1 篇[^]*2 \/ 7 题[^]*(直接找|推一推|词的意思)/);

  // Time is up in the middle: the text is finished first. A page closed on one day goes on with the same question the next day.
  await press('[data-do=home]'); await t.edit("s.log.push({ ...s.log.at(-1), day: 'language' });"); await press('[data-do=start]');
  await t.step(true); await t.step(true); await t.step(false);
  const before = (await saved()).reading.now; assert.equal(before.got.length, 2);
  await t.edit(YESTERDAY); await press('[data-do=start]');
  assert.deepEqual((await saved()).reading.now, before); assert.match(await page.innerText('.part'), /Question 2 of/); assert.equal(await page.innerText('.verdict'), 'Not yet.');
  await t.edit('s.log.at(-1).seconds = 1200;'); await press('[data-do=start]');
  while (await page.evaluate(() => screen === 'work')) { assert.ok(await page.evaluate(() => current().kind === 'read' || current().calm)); await t.step(true); }
  assert.equal(Object.keys((await saved()).reading.texts).length, 2);
  await t.close();
}

async function languageDay(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved, layout } = t;
  // A child who knew 12 skills and 5 word groups, and missed the next 3 of each. Two weeks of made-up history for the parent page.
  // A small lesson yesterday, or today begins with one and has no sums. Quick in the last practices (speed), so there is time for a question of nearly every kind.
  await t.edit(`const day = n => addDays(dateStr(new Date()), n), known = { stage: 3, due: day(5) };
    s.placement = { ...s.placement, done: true, date: day(-9), skill: 15, missed: false, notYet: SKILL_IDS.slice(12, 15), group: 8, groupsNotYet: [5, 6, 7] };
    for (const id of SKILL_IDS.slice(0, 12)) s.math[id] = known;
    for (const w of WORD_IDS.slice(0, 25)) s.words[w] = known;
    s.think.help = ['moreThan']; s.think.at = 2;
    s.dict.records.a1 = { ok: true, date: day(-5) }; s.dict.streak = 1;
    s.log = [{ date: day(-9), seconds: 780, done: true, kind: 'check' }, { date: day(-8), seconds: 600, done: true, kind: 'practice', day: 'language', speed: .6 }, { date: day(-7), seconds: 600, done: true, kind: 'practice', day: 'language', speed: .6 }, { date: day(-5), seconds: 610, done: true, kind: 'practice', day: 'reading', speed: .6, think: { id: 'moreThan', ok: false }, dict: { id: 'a1', marks: [true, true, true] } }, { date: day(-1), seconds: 400, done: true, kind: 'practice', door: 'write' }];
    s.lessons = [{ id: 'sub2d', date: day(-1), right: 4, of: 4, passed: true }]; s.exam.later = day(5); // the monthly test was put off
    if (innerWidth < innerHeight) s.log.unshift({ date: day(-16), seconds: 600, done: true, kind: 'practice' }, { date: day(-14), seconds: 640, done: true, kind: 'practice' }); // another island for the screenshots`);
  await page.tap(`[data-hero=${size.startsWith('portrait') ? 'lucy' : 'rosebud'}]`);
  await press('[data-do=start]');
  const plan = (await saved()).session.items, asked = plan.filter(i => !i.example), nth = {}, wrong = [];
  // Round six: quick sums come on two of three language days too, between the pictures and the thinking question. On every third day they are not there
  assert.match(asked.map(i => i.kind).join(' '), /^made short language language language (made )+(quick )?(challenge |think )(math )+(sound which which |build )+(word ){2,7}dict hear$/); // the words are drawn by lot: a new sound comes with them, or boxes and more words. One hand leaves time for that. The third word makes room for a picture question that is new
  assert.equal(asked.find(i => i.kind === 'math').id, 'times5and10');
  const reload = async () => { await page.reload(); await press('[data-do=start]'); }, verdict = () => page.innerText('.verdict');
  const ask = {
    // Sums: the first one wrong, refresh on the feedback, then half an answer and refresh
    async math(q, n) {
      const right = await t.solve();
      if (n) { await t.type(9); const text = await page.innerText('.sum'); await reload(); assert.notEqual(await page.innerText('.sum'), text); }
      await t.type(n ? right : right + 1); if (!n) await t.write(`${right + 1}`); await layout('sum'); await press('[data-do=check]'); if (!n) await t.second();
      assert.equal(await verdict(), n ? 'Yes, that is right.' : `You wrote ${right + 1}. The answer is ${right}.`);
      if (!n) { await t.shot('3-sum-wrong'); await reload(); assert.equal(await verdict(), `You wrote ${right + 1}. The answer is ${right}.`); }
      await press('[data-do=next]');
    },
    // Ten quick sums (what makes ten and what the child knows): the intro, ten sums, the two that took longest and the end
    async quick(q) {
      await layout('quick sums');
      for (let n = 0; n < 20 && await page.evaluate(id => state.session && current().kind === 'quick' && current().id === id, q.id); n++) await t.step(true);
      assert.ok(!(await page.evaluate(id => state.session && current().kind === 'quick' && current().id === id, q.id)), 'the quick sums finished');
    },
    // Questions about English: right, and wrong with the reason
    async language(q, n) {
      assert.equal(await page.innerText('p.ask'), q.text); assert.ok(await page.isDisabled('[data-do=check]'));
      if (!n) { // Hear it: the question's own recording, named by its words. Nothing plays until it is tapped
        const was = await page.evaluate(() => played.length); assert.equal(await page.locator('.work .hear').count(), 1, 'one Hear it on a question about English');
        await press('.work .hear');
        assert.equal(await page.evaluate(() => played.length), was + 1);
        assert.equal(await page.evaluate(() => { const src = played.at(-1); return Object.keys(clips).find(id => src === clips[id] || src === clipFile(id)); }), await page.evaluate(text => ASK_CLIPS.idOf(text), q.text));
      }
      if (n) await layout('language'); else await t.shot('language-1-question');
      await t.step(n > 0);
      assert.match(await verdict(), n ? /^Yes, that is right\.$/ : /^(You chose|You typed|Not that one)/);
      assert.ok(await page.locator('.why li').count());
      if (n) await layout('language answered'); else { await t.shot('language-2-wrong'); await reload(); assert.match(await verdict(), /^(You chose|You typed|Not that one)/); wrong.push(q.id); }
      await t.step(true);
    },
    // Questions with a drawing: a finger and the pen both write, the first one is wrong and explained, a refresh keeps the explanation
    async made(q, n) {
      const dial = q.dial !== undefined, given = n ? q.answer : q.choices ? (q.answer + 1) % q.choices.length : dial ? (q.answer + 60) % 720 : q.form ? formSlip(q) : q.answer + 1;
      assert.equal(await page.innerText('.story'), q.text);
      assert.ok(await page.isDisabled('[data-do=check]'));
      if (q.form) for (const x of formTaps(q, n)) await page.tap(`[data-form="${x}"]`);
      else if (dial) await setClock(page, given); // no box for writing: the clock needs the room
      else {
      const folded = await page.locator('.get-paper').count(); if (folded) await page.tap('.get-paper'); // next to a tall drawing the paper waits behind its button
      const box = await page.locator('.pad canvas').boundingBox(), line = n => [[0, 1, 2, 3].map(k => [box.x + 30 + k * 25, box.y + box.height * n / 3 + k * 2])];
      await t.later(5000); await t.draw('touch', line(1)); const one = (await t.ink()).n;
      await t.draw('pen', line(2)); assert.ok(one > 100 && (await t.ink()).n > one + 100, 'finger and pen write');
      if (folded) await page.locator('[data-paper]:not(.get-paper)').tap();
      if (q.choices) await page.tap(`[data-pick="${given}"]`); else await t.type(given);
      if (folded) { await page.tap('.get-paper'); await t.later(300); }
      assert.ok((await t.ink()).n > one, 'choosing keeps the writing');
      if (folded) await page.locator('[data-paper]:not(.get-paper)').tap();
      }
      await t.shot(n ? 'picture-' + n : '4-picture'); await press('[data-do=check]'); if (!n) await t.second();
      const said = await verdict();
      if (n) assert.equal(said, 'Yes, that is right.');
      else {
        assert.match(said, q.form ? /^Not yet\. .+\.$/ : /^You (chose|wrote|made) .+\. The answer is .+\.$/);
        assert.equal(await page.locator('.steps li').count(), q.steps.length); assert.ok(q.form || !q.picture && !q.explain || await page.locator('.picture svg').count());
        await t.shot('5-picture-wrong'); await reload();
        assert.equal(await verdict(), said);
        const { topics, log } = await saved();
        assert.deepEqual([topics[q.id].stage, log.at(-1).wrong], [0, [q.id]]);
      }
      await press('[data-do=next]');
    },
    async short() { await layout('short text'); while (await page.evaluate(() => current()?.kind === 'short')) await t.step(true); },
    // Challenge question, wrong, with the reason. More in challengeDoor.
    async challenge(q) {
      assert.equal(await page.innerText('.story'), q.text); await layout('challenge'); await t.step(false);
      assert.match(await verdict(), /^You (chose|wrote) /); await reload(); assert.match(await verdict(), /^You (chose|wrote) /);
      assert.deepEqual([(await saved()).challenge.kinds[q.id].how, (await saved()).log.at(-1).wrong.includes(q.id)], ['not', false]);
      await t.step(true);
    },
    // Thinking question, wrong, with the steps. The one that was wrong last time comes back: "moreThan".
    async think() {
      const [n, more] = (await page.innerText('.story')).match(/\d+/g).map(Number), all = n + n + more;
      await t.type(all + 1);
      await t.write(`${n} + ${more} = ${n + more}`, `${n + more} + ${n} = ${all + 1}`);
      await t.shot('6-think');
      await press('[data-do=check]'); await reload(); await t.shot('6-think-hint'); await t.second();
      assert.equal(await verdict(), `You wrote ${all + 1}. The answer is ${all}.`);
      assert.equal(await page.locator('.steps li').count(), 2);
      await t.shot('7-think-wrong'); await reload();
      assert.equal(await page.locator('.steps li').count(), 2);
      await press('[data-do=next]');
    },
    async word(q, n) {
      const by = await page.evaluate(() => current().by); assert.ok(['pen', 'keys'].includes(by));
      // The newer words have no recording: the system voice reads them
      if (await page.evaluate(id => SPELLING.recorded(id), q.id)) assert.equal((await t.heard()).at(-1), 'ahead ' + q.id); else assert.ok(JSON.stringify(await page.evaluate(() => window.spoken.at(-1))).toLowerCase().includes(q.id));
      assert.ok(!(await page.innerText('.work')).toLowerCase().includes(q.id), 'the word must stay hidden');
      await layout('word');
      if (by === 'keys') assert.equal(await page.locator('.pad').count() + await page.locator('[data-do=penDone]').count(), 0, 'one hand only');
      else if (!n) { await t.write(q.id); await t.shot('8-spelling'); }
      else { assert.ok(await page.isDisabled('[data-do=penDone]'), 'nothing written: it does not go on'); await t.scribble(); }
      if (by === 'pen') {
        await press('[data-do=penDone]:not([disabled])'); await layout('compare'); assert.equal(await page.innerText('.compare .word'), q.id); if (!n) await t.shot('9-spelling-compare');
        const old = (await saved()).words[q.id]; await press(n ? '[data-do=penSame]' : '[data-do=penNot]'); if (n) assert.deepEqual((await saved()).words[q.id], old, 'the pen alone changes nothing'); else assert.equal((await saved()).words[q.id].stage, 0);
        while (await page.evaluate(id => state.session && current().id === id, q.id)) await t.step(true);
        return;
      }
      assert.ok(await page.isDisabled('[data-do=spellCheck]')); assert.ok(!(await page.innerText('.work')).toLowerCase().includes(q.id), 'still hidden');
      await layout('letters');
      await t.letters(n ? q.id : q.id + 'e'); if (!n) await t.shot('9-spelling-letters');
      await press('[data-do=spellCheck]');
      if (n) { assert.ok(await page.evaluate(id => !state.session || current().id !== id, q.id), 'right the first time: straight to the next one'); assert.equal((await saved()).words[q.id]?.stage > 0, true); return; }
      assert.equal(await verdict(), 'Not yet.');
      {
        assert.deepEqual([await page.locator('.off').innerText(), await page.locator('.pair .word').nth(1).innerText()], ['e', q.id]);
        await t.shot('9-spelling-answer'); await reload(); assert.equal(await verdict(), 'Not yet.');
        assert.deepEqual([(await saved()).words[q.id].stage, (await saved()).session.items.find(i => i.id === q.id).ok], [0, false]);
      }
      while (await page.evaluate(id => state.session && current().id === id, q.id)) await t.step(true);
    },
    // The sound of the new words, which spelling, sounds in boxes, a story to listen to: right and wrong are in the child's walk of the Listen door
    async sound(q) { assert.equal(await page.locator('.looks .word b').count() > 2, true); await t.shot('sound-look'); await t.step(true); },
    async which(q, n) { await layout('which'); await t.step(n > 0); if (!n) { assert.equal(await verdict(), 'Not yet.'); await layout('which hint'); await t.step(false); } assert.equal(await verdict() === 'Yes, that is right.', n > 0); await layout('which done'); await t.step(true); },
    async build(q) { await t.shot('sound-boxes'); await t.step(false); assert.equal(await verdict(), 'Not yet.'); assert.ok(await page.locator('.boxes .right').count()); await layout('boxes hint'); await t.step(false); assert.equal(await verdict(), 'Not yet. Look at the word.'); await layout('boxes done'); await t.step(true); },
    async hear(q) {
      const text = await page.evaluate(id => LISTENING.find(l => l.id === id).text, q.id), hidden = async () => assert.ok(!(await page.innerText('.work')).includes(text.slice(0, 25)), 'the story stays hidden');
      await hidden(); await t.shot('listen-story'); await t.step(true); await hidden(); await layout('story question');
      while (await page.evaluate(() => !current().told)) { await t.step(true); await layout('story'); }
      assert.ok((await page.innerText('.heard')).includes(text.slice(0, 25))); await t.step(true); await layout('tell it'); await t.step(true);
    },
    // Whole sentence
    async dict(q) { // the easy one was right before: one of the next level
      const { text, caps } = await page.evaluate(id => ({ text: SPELLING.textOf(id), caps: SPELLING.capitals(id) }), q.id); assert.match(q.id, /^b/);
      const before = await page.evaluate(() => window.spoken.length); await press('[data-do=again]');
      assert.deepEqual((await t.heard()).slice(-2), ['ahead ' + q.id, 'ahead ' + q.id]);
      assert.equal(await page.evaluate(() => window.spoken.length), before);
      assert.equal(await page.evaluate(() => current().by), 'pen'); const written = async () => { await t.scribble(); await press('[data-do=penDone]:not([disabled])'); };
      await t.write(text.slice(0, 16), text.slice(16));
      await t.shot('10-sentence');
      await press('[data-do=penDone]:not([disabled])'); assert.equal(await page.locator('[data-letter]').count(), 0, 'one hand only');
      for (const n of caps) await page.tap(`[data-cap="${n}"]`); await press('[data-do=capsCheck]'); assert.equal(await verdict(), 'Yes, that is right.');
      await press('[data-do=home]'); await press('[data-do=start]'); assert.equal(await verdict(), 'Yes, that is right.'); await press('[data-do=dictNext]'); // the writing is still there
      await t.step(false); assert.equal(await verdict(), 'Not yet.'); await layout('marks hint'); await t.step(true); assert.equal(await verdict(), 'Yes, that is right.'); await press('[data-do=dictNext]'); assert.match(await page.innerText('.later-list'), /^Try these next time/);
      await t.ticks(text, 2); await t.shot('11-sentence-answer');
      assert.deepEqual((await saved()).session.items.find(i => i.kind === 'dict').marks, [null, true, false]); // the words are judged by the ticks, on Next
      await reload(); assert.equal(await page.locator('[data-tick]').count(), 0, 'after a refresh the writing is gone: the page must not say to look at it'); await written(); await t.ticks(text, 2); // written once more, and only that
      await press('[data-do=dictDone]');
    },
  };
  const gone = [];
  for (const [i, q] of plan.entries()) {
    // A wrong answer in Today inserts one extra question. It is not in the plan taken at the start.
    while (await page.evaluate(() => !!state.session?.items[state.session.pos]?.again)) {
      assert.equal(await page.innerText('.try'), 'Now try one like it.');
      await t.step(true); // right, so the first answer still decides the stage
      await t.step(true);
    }
    // The question after a mistake takes time: then one that can wait goes, so that the day stays under 20 minutes
    const now = await page.evaluate(() => { const item = state.session.items[state.session.pos]; return { id: item.id, kind: item.kind, example: !!item.example }; }), due = { id: q.id, kind: q.kind, example: !!q.example };
    if (JSON.stringify(now) !== JSON.stringify(due) && plan.slice(i + 1).some(x => x.id === now.id && x.kind === now.kind)) { gone.push(q); continue; }
    assert.deepEqual(now, due);
    if (q.example) { // shown first, and it counts for nothing
      const before = await saved();
      assert.deepEqual([await verdict(), await page.innerText('[data-do=next]'), plan[i + 1].id], ['Look how this one is done.', 'My turn', q.id]);
      if (q.kind === 'made') assert.ok((q.form || /The answer is .+\./.test(await page.innerText('.do'))) && (!q.picture && !q.explain || await page.locator('.picture svg').count()) && await page.locator('.steps li').count()); else assert.ok(await page.locator('.why li').count());
      await t.shot(nth[q.kind + 'X'] ? 'picture-example' : 'example-' + q.kind); nth[q.kind + 'X'] = 1;
      await press('[data-do=next]');
      const now = await saved(); assert.deepEqual([now.topics, now.math, now.think], [before.topics, before.math, before.think]);
    } else { nth[q.kind] ??= 0; await ask[q.kind](q, nth[q.kind]++); }
  }
  assert.ok(gone.filter(q => !q.example).length <= 4, `${gone.map(q => q.kind)} were dropped`);
  assert.ok(nth.madeX && nth.languageX, 'a new point is shown first');
  await t.home('You made it! Today is done.', []); await t.shot('12-end');

  // Parent page: records, bad and good restore
  const after = await saved();
  await t.openParent();
  const text = await page.innerText('.parent');
  for (const part of ['以前的摸底', '从「5 和 10 的乘法」开始练', '「比多少」这一类需要大人一起看', '比多少，做错', '标点有错']) assert.ok(text.includes(part), part);
  assert.match(text, /会了 \d+ 个，在练 \d+ 个/); assert.ok(!/还没查 \d+ 个/.test(text), 'no number that was only worked out from a few words');
  await t.shot('13-parent');
  const backup = await page.inputValue('#backup');
  await press('[data-do=copy]');
  await page.waitForFunction(() => document.getElementById('copied').textContent);
  await page.fill('#paste', backup.slice(0, -9)); await press('[data-do=restore]');
  assert.match(await page.innerText('#restored'), /没有改动/);
  assert.deepEqual(await saved(), after);

  // The next day begins with the small lesson about what was wrong twice, and in a week everything that was wrong is back. One hard question a day at most
  await press('[data-do=home]');
  await t.edit("Object.assign(s.log.find(e => e.day === 'reading'), { wrong: [SKILL_TOPIC.times5and10], sums: ['times5and10'] });"); // and today it was wrong again
  const back = new Set(), first = kind => asked.find(i => i.kind === kind).id;
  for (let n = 0; n < 7; n++) {
    await t.edit(`s.session = null; s.log.at(-1).done = true; Object.assign(s, JSON.parse(JSON.stringify(s).replace(/"(20\\d\\d-\\d\\d-\\d\\d)"/g, (_, d) => '"' + addDays(d, -1) + '"')))`); await press('[data-do=start]');
    const items = (await saved()).session.items; items.forEach(i => back.add(i.id));
    if (!n) assert.equal(items[0].kind, 'lesson');
    assert.ok(items.filter(i => i.kind === 'challenge' || i.kind === 'think' && !i.example).length <= 1);
    if (n < 6) await press('[data-do=home]');
  }
  assert.deepEqual([first('word'), first('made'), 'times5and10', wrong[0]].filter(id => !back.has(id)), [], 'what was wrong comes back');
  assert.equal((await saved()).dict.records[first('dict')].ok, false, 'nothing was answered in these days, so there was no time for the sentence yet: it still waits');

  // The time is up: this question can be finished, then only the quiet part at the end (writing or reading aloud) is left
  await press('[data-do=home]'); await press('[data-do=start]'); while (await page.evaluate(() => current().example)) await t.step(true);
  await t.edit('s.log.at(-1).seconds = 1200;'); await press('[data-do=start]');
  const last = () => page.evaluate(() => state.session && current().id), id = await last(); while (await last() === id) await t.step(true); // as many steps as this question has
  if (await last()) { assert.deepEqual(await page.evaluate(() => state.session.items.slice(state.session.pos).map(i => i.calm)), [true], 'only the quiet part is left'); while (await last()) await t.step(true); }
  await t.home('You made it! Today is done.', []);
  await t.close();
}

// Parent page and map: only for grown-ups, real progress, and a way back without holding the button again.
async function progress(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, shot } = t, map = base + 'map.html';
  // Fixed day for this check: the pretend child is built up to 2026-12-29 and the page is told that it is that morning,
  // so which thing is weakest and the numbers on the parent page do not change with the calendar. new Date() is fixed;
  // the clock for the pen (performance.now) and the timers are not touched.
  const DAY = '2026-12-29';
  await page.addInitScript(day => {
    const fixed = new Date(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10)), 9, 0, 0).getTime(), Real = Date;
    function FixedDate(...args) { return args.length ? new Real(...args) : new Real(fixed); }
    FixedDate.prototype = Real.prototype; Object.setPrototypeOf(FixedDate, Real); FixedDate.now = () => fixed;
    window.Date = FixedDate;
  }, DAY);
  await page.goto(map);
  const chinese = () => page.evaluate(() => /[一-鿿]/.test([...document.body.children].filter(e => e.id !== 'credits' && e.tagName !== 'SCRIPT').map(e => e.innerText).join(' ') + document.title));
  await page.waitForSelector('#legend li', { state: 'attached' });
  assert.match(await page.innerText('h1'), /^Every star is something to learn/); assert.equal(await page.locator('.card').count(), 0); assert.ok(!(await chinese()));
  await page.goto(base + '#parent'); assert.equal(await page.innerText('h1'), 'Hello!', 'the address alone does not open the parent page');

  // Nothing recorded yet
  await t.openParent();
  assert.match(await page.innerText('.first'), /这周还没有练[^]*先把 Today 做两天，之后这里才准/); assert.ok(!/Year \d|卡住|在练/.test(await page.innerText('.first')));
  await press('[data-do=map]'); await page.waitForSelector('#legend li', { state: 'attached' });
  assert.match(await page.innerText('h1'), /还没有记录。先让孩子做几题/); assert.equal(await page.locator('.card').count(), 0);
  await shot('empty-map');
  await page.click('.leave'); await page.waitForSelector('.parent'); await press('[data-do=home]');

  // Five weeks of a pretend child
  const child = pretendChild(DAY);
  await page.goto(base); await page.evaluate(r => { for (const k in r) localStorage.setItem(k, r[k]); }, records(child)); await page.reload();
  await t.openParent();
  const text = await page.innerText('.parent');
  for (const part of ['问孩子：', '要会说：', '怎样算懂了：', 'Today 会练什么', '例题', '最近 8 周', '这周和上周比', '下周重点：', '先补前三块：', '还没学到', '没有网也能用', '离 Year 3 的 NAPLAN 还差哪几块', '打开星图']) assert.ok(text.includes(part), part);
  assert.ok(!/undefined|null|NaN|mt_|因为已经会了/.test(text));
  assert.match(await page.innerText('.first'), /这周练得怎样[^]*这周练了 4 天，够了[^]*做完 4 次[^]*现在最弱的一件事[^]*周末花 10 分钟这样帮/);
  // Round six, on the fixed day 2026-12-29: with reading's longer texts (level 5 now has 16), the five-minute writing and the whole texts in twos this pretend child's weakest thing is units: the smaller the unit, the more of them (单位越小，数越大). The child's own missed questions still wait below in the folded weak points: the question, the child's answer and the right one
  assert.match(await page.locator('.parent').textContent(), /做错的原题[^]*孩子的答案[^]*对的答案/); // the child's own question and answer, not one of the same kind
  assert.match(await page.innerText('.first'), /现在最弱的一件事[^]*单位越小，数越大[^]*这周错了 2 次/);
  // Round seven: 怎样算懂了 is about this very question (its own answer, or a line with no example at all), never a fixed example from the same point
  {
    const right = (await page.locator('.first .weakest .missed .gave .right').innerText()).trim(), say = (await page.innerText('.first')).match(/怎样算懂了：(.+)/)?.[1] ?? '';
    assert.ok(!/夹子|铅笔/.test(say), say); assert.ok(say.includes(right) || say === '不看提示，能自己再做对一道同类的题，并说出是怎么想的。', `${say} / ${right}`);
  }
  assert.ok(!/没有存下来/.test(text), 'every weak point has its question');
  assert.equal(await page.locator('.first section').count(), 3); assert.ok(await page.evaluate(() => { document.querySelectorAll('.first details').forEach(d => { d.open = false; }); scrollTo(0, 0); return document.querySelector('.first').getBoundingClientRect().bottom <= innerHeight; }), 'the three answers fit on the first screen'); // as a parent finds it: openParent opened the text of a reading question too
  assert.match(await page.innerText('.reading'), /短文\s*第一次就对\s*答错的问题/);
  // Round 5: only what was done has a line, the rest is one number (the list of everything was too long to read). Together they still make everything there is
  assert.deepEqual(await page.evaluate(() => ['lessons', 'spelling', 'writing'].map(b => document.querySelectorAll(`.block.${b} .all li`).length + [...document.querySelectorAll(`.block.${b} .not-yet`)].reduce((n, p) => n + Number(p.textContent.match(/\d+/)), 0))), await page.evaluate(() => [LESSONS.length, LISTENING.length, WRITING_UNITS.length + WRITE_BETTER.doneRows([]).length]), 'everything is listed or counted');
  assert.equal(await page.locator('.all li:not(.done)').count(), 0);
  await shot('14-progress-parent-open');
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = false; }));
  await shot('14-progress-parent');
  await press('[data-do=map]'); await page.waitForSelector('#legend li', { state: 'attached' }); await page.waitForTimeout(900);
  const known = await page.evaluate(() => states(INDEX, progressOf(importBackup(localStorage.getItem('ai-tutor')))));
  assert.ok((await page.innerText('h1')).startsWith(`已掌握 ${Object.values(known).filter(x => x === 'mastered').length} 个`));
  assert.deepEqual([...new Set(Object.values(known))].sort(), ['assumed', 'learning', 'locked', 'mastered', 'next', 'none']);
  await shot('15-map');
  await page.locator('.card').first().click(); await page.waitForFunction(() => document.getElementById('stops').classList.contains('shown')); await page.waitForTimeout(900);
  assert.match(await page.innerText('#panel'), /下一步可以学[^]*网页上哪些题练它/);
  await shot('16-map-road');
  await page.click('#home'); await page.click('.leave'); await page.waitForSelector('.parent');
  // The child's own door: the same stars in English, and back home
  await press('[data-do=home]'); await press('[data-do=stars]'); await page.waitForSelector('#legend li', { state: 'attached' }); await page.waitForTimeout(900);
  assert.match(await page.innerText('#mine h1'), /^The next star/); assert.ok(await page.locator('#mine li').count() > 5); assert.deepEqual(await page.evaluate(() => { document.querySelector('#mine li').lastChild.textContent = 'I can say what happened, what happens and what is happening'; return [...document.querySelectorAll('#mine li')].filter(l => { const g = document.createRange(); g.selectNodeContents(l); return g.getBoundingClientRect().height > l.getBoundingClientRect().height; }).map(l => l.textContent); }), [], 'three lines fit in their box'); assert.ok(!/Marble|Not yet/.test(await page.innerText('#mine'))); await shot('17-map-mine'); await page.tap('[data-all]'); await page.waitForTimeout(400);
  assert.match(await page.innerText('#now'), /^You have got \d+ stars?\.( \d+ more things? (?:is|are) still growing\.)?$/); assert.ok(!(await chinese()));
  await shot('17-map-child');
  await page.locator('.card').first().click(); await page.waitForFunction(() => document.getElementById('stops').classList.contains('shown')); await page.waitForTimeout(900);
  assert.match(await page.innerText('#panel'), /Go home and tap Today or Picture maths/); assert.ok(!(await chinese()));
  await shot('18-map-child-road');
  await page.click('#home'); await page.click('.leave'); await t.home('Hello!');
  assert.deepEqual(await t.saved(), JSON.parse(JSON.stringify(child)), 'looking changes nothing');
  await t.close();
}

// Every thinking type, the longest sums and every sentence must fit on the screen.
async function fits(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, layout } = t;
  const show = async (item, where) => {
    await page.evaluate(item => { state.session = { date: today(), door: 'today', at: 0, kind: 'practice', pos: 0, items: [item] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice' }]; screen = 'work'; typed = item.trying ? '' : String(item.given ?? 888); strokes = []; stepShown = null;
      const { ok, shown } = item; delete item.ok; delete item.shown; render(); // written first, then answered
      if (ok !== undefined || shown) { strokes = [{ pts: [[20, 20], [60, 60]] }]; item.ok = ok; item.shown = shown; render(); } }, item);
    await layout(where);
  };
  const items = await page.evaluate(() => {
    const longest = make => Array.from({ length: 300 }, () => make(Math.random)).sort((a, b) => (b.text + (b.hint || b.steps.join())).length - (a.text + (a.hint || a.steps.join())).length)[0];
    return [...SKILLS.map(s => ({ kind: 'math', id: s.id, ...longest(s.make) })), ...THINK.map(s => ({ kind: 'think', id: s.id, ...longest(s.make) }))];
  });
  for (const item of items) { await show(item, item.id); await show({ ...item, ok: false, given: 888 }, item.id + ' wrong'); }
  for (const id of await page.evaluate(() => SENTENCE_IDS)) {
    await show({ kind: 'dict', id, marks: [null, null, null] }, id);
    const hard = await page.evaluate(id => SPELLING.hardWords(id).length, id), mark = { kind: 'dict', id, wrote: true, order: [0, 1, 2], given: 1 };
    for (let step = 0; step < hard; step++) await show({ ...mark, step, marks: [null, null, null] }, `${id} word ${step}`);
    for (const [n, marks] of [[0, [true, false, null]], [1, [true, false, false]], [2, [false, false, false]]]) await show({ ...mark, step: hard + n, marks }, `${id} step ${n}`);
    await show({ ...mark, step: hard, marks: [true, false, null], trying: true, capsTried: [1], firstCaps: [1], caps: [] }, `${id} capitals hint`); await show({ ...mark, step: hard + 1, marks: [true, false, false], trying: true }, `${id} marks hint`);
  }
  for (const id of await page.evaluate(() => Object.keys(WORDS))) {
    const wrong = id + 'eee';
    await show({ kind: 'word', id, wrote: true, tries: [wrong], ok: false }, id + ' wrong');
    if (id.length > 8 || id === 'cat') for (const more of [{ look: true }, { wrote: true }, { wrote: true, tries: [wrong, wrong], retry: 2, ok: false }, { wrote: true, tries: [wrong, id], ok: false }]) await show({ kind: 'word', id, ...more }, id + JSON.stringify(more));
  }
  for (const id of await page.evaluate(() => Object.keys(SOUNDS))) { await show({ kind: 'sound', id }, 'sound ' + id); for (const n of [0, 1]) await show({ kind: 'which', id, n, order: [1, 0, 2], answer: 1, given: 0, ok: false }, `which ${id} ${n}`); for (const n of [0, 1]) await show({ kind: 'which', id, n, order: [1, 0, 2], answer: 1, given: 0, ok: false, trying: true }, `which hint ${id} ${n}`); }
  for (const { word, parts, more } of await page.evaluate(() => SOUND_WORDS)) for (const more2 of [{}, { ok: false }, { ok: false, trying: true, kept: 1, put: parts.map((_, i) => i ? null : 0) }]) await show({ kind: 'build', id: word, tiles: [...parts, ...more], put: parts.map((_, i) => i), ...more2 }, 'boxes ' + word);
  for (const { id, ask } of await page.evaluate(() => LISTENING)) {
    const base = { kind: 'hear', id, plays: 1, orders: ask.map(() => [0, 1, 2, 3]) };
    await show({ ...base, got: [] }, id); for (const n of ask.keys()) { await show({ ...base, ready: true, got: Array(n).fill(true) }, `${id} ask ${n}`); await show({ ...base, ready: true, got: Array(n + 1).fill(false), given: ask[n][4] ? '1' : 1 }, `${id} why ${n}`); }
    await show({ ...base, ready: true, told: true, got: ask.map(() => false) }, id + ' told'); await show({ ...base, ready: true, told: true, tell: 'tell', got: ask.map(() => false), ok: false }, id + ' tell');
  }
  // What the system voice reads aloud has no speech marks
  const spoken = await page.evaluate(() => { window.spoken.length = 0; SENTENCE_IDS.forEach(id => readBySystem({ kind: 'dict', id })); return window.spoken; });
  assert.ok(spoken.length >= 240);
  for (const s of spoken) assert.match(s, /^[A-Za-z' ,.?!]+$/);

  // Unreadable records are set aside, not deleted. Records from the first sample are kept too.
  await page.evaluate(() => { screen = 'start'; localStorage.setItem('ai-tutor', '{broken'); }); await page.reload();
  assert.match(await page.innerText('.warn'), /grown-up/);
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('ai-tutor-broken')).map(k => localStorage.getItem(k))), ['{broken']);
  await layout('broken');
  await page.evaluate(() => localStorage.setItem('ai-tutor', '{"v":1}')); await page.reload();
  assert.equal(await page.evaluate(() => localStorage.getItem('ai-tutor-v1')), '{"v":1}');
  assert.equal((await t.saved()).v, 2);
  await t.close();

  // No recording and no English voice: say so, and let a grown-up read
  const q = await open(browser, engine, size, base, [{ name: 'ZH', lang: 'zh-CN' }]);
  await q.edit("s.placement.done = true; s.log = [{ date: dateStr(new Date()), seconds: 0, done: false, kind: 'practice' }]; s.session = { date: dateStr(new Date()), door: 'today', at: 0, kind: 'practice', pos: 0, more: true, items: [{ kind: 'dict', id: 'c3', marks: [null, null, null] }] };");
  await q.page.evaluate(() => { audioMode = 'refuse'; });
  await q.press('[data-do=start]');
  assert.match(await q.page.innerText('.warn'), /cannot read aloud/);
  await q.layout('no voice');
  await q.press('[data-do=peek]');
  assert.match(await q.page.innerText('.sentence'), /Come and look/);
  await q.layout('no voice, shown');
  for (const item of [{ kind: 'word', id: 'neighbour' }, { kind: 'word', id: 'neighbour', wrote: true }, { kind: 'word', id: 'neighbour', wrote: true, tries: ['x', 'x'], retry: 2, ok: false }, { kind: 'build', id: 'street', tiles: ['s', 't', 'r', 'ee', 't', 'ea', 'd'], put: [] }, { kind: 'which', id: 'ee, ea', n: 0, order: [1, 0, 2], answer: 1 }, { kind: 'hear', id: 'lunchbox', plays: 1, got: [], orders: [[0, 1, 2, 3], [0, 1, 2, 3]] }, { kind: 'hear', id: 'lunchbox', plays: 1, ready: true, got: [], orders: [[0, 1, 2, 3], [0, 1, 2, 3]] }])
    for (const peek of [false, true]) { await q.page.evaluate(item => { state.session.items = [item]; strokes = item.wrote ? [{ pts: [[20, 20], [60, 60]] }] : []; typed = ''; noVoice = true; render(); }, { ...item, peek }); await q.layout(`no voice ${JSON.stringify(item)} ${peek}`); }
  await q.close();
}

// Every kind of English question at every level, and every question of every text: asked, wrong once, and explained.
async function english(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page } = t, bad = [];
  const show = async (item, where, more = {}) => {
    await page.evaluate(([item, more]) => { state.session = { date: today(), door: 'today', at: 0, kind: 'practice', pos: 0, items: [item] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice' }]; screen = 'work'; typed = more.typed ?? ''; stepShown = null; strokes = more.shown ? [{ pts: [[20, 20], [90, 90]] }] : []; Object.assign(item, more); if (item.kind === 'read') freshPick(item); render(); }, [item, more]);
    await t.layout(where).catch(e => bad.push(e.message.split('\n')[0] + JSON.stringify(e.actual)));
    if (/[一-鿿]/.test(await page.innerText('#app'))) bad.push(where + ': Chinese words');
  };
  const items = await page.evaluate(() => LANGUAGE_KINDS.flatMap(k => [1, 2, 3, ...(LEVEL_4[k.id] ? [4] : [])].flatMap(level => {
    const some = Array.from({ length: 150 }, () => k.make(Math.random, level)), long = f => [...some].sort((a, b) => f(b) - f(a))[0];
    return [...new Set([long(q => (q.sentence ?? q.choices.map(c => c.text).join('')).length), long(q => q.steps.join('').length + Math.max(0, ...q.choices.map(c => c.slip?.length ?? 0))), some[0]])].map(q => ({ kind: 'language', id: q.topic, name: k.id, level, ...q }));
  })));
  for (const item of items) {
    const where = `${item.name} ${item.level}: ${item.sentence ?? item.text}`, other = (item.answer + 1) % item.choices.length, given = item.type ? item.choices[other].text : other;
    await show(item, where, { typed: String(given) });
    if (item.open) await show({ ...item, text: item.open, open: undefined, unsure: 'extraordinarily' }, where + ' unsure');
    if (item.write) { if (item.tap) await show(item, where + ' write', { given, ok: false }); await show(item, where + ' compare', { given, ok: false, shown: true, tries: [item.write] }); await t.compare('.show > .word'); await show(item, where + ' type', { given, shown: true }); await show(item, where + ' not yet', { given, ok: false, shown: true, tries: ['x'] }); } else await show(item, where + ' wrong', { given, ok: false });
  }
  // A word that we do not know is no mistake: the choices come, nothing is recorded, and after that the answer counts
  await show(items.find(q => q.open && q.name === 'same'), 'typed by hand', { typed: '' });
  for (const key of 'zebra') await page.tap(`[data-press="${key}"]`); await page.tap('[data-do=check]');
  assert.match(await page.innerText('.do .slip'), /I do not know “zebra” here, so it does not count/); assert.match(await page.innerText('.ask'), /: “.+” or “/);
  assert.deepEqual(await page.evaluate(() => [typed, current().ok, current().trying]), ['', undefined, undefined]); await t.layout('unsure').catch(e => bad.push(e.message));
  for (const key of await page.evaluate(() => current().choices[current().answer].text)) await page.tap(`[data-press="${key === ' ' ? 'space' : key}"]`); await page.tap('[data-do=check]');
  assert.equal(await page.innerText('.do .verdict'), 'Yes, that is right.'); assert.equal(await page.evaluate(() => current().ok), true);
  // The questions of a text are many, so each size looks at its own share of the texts
  const mine = Object.keys(SIZES).indexOf(size) * 2 + (engine === 'webkit');
  const texts = await page.evaluate(() => Object.entries(TEXTS).flatMap(([id, [, of]], i) => Array.from({ length: of }, (_, n) => [i, { kind: 'read', id, n, seed: 5 }])));
  for (const [i, item] of texts) if (i % 8 === mine) {
    const [first, second] = await page.evaluate(item => { const q = readQuestion(item); return q.order ? [q.answer.toReversed(), q.answer.toReversed()] : [0, 1, 2].filter(x => x !== q.answer); }, item);
    await show(item, `${item.id} ${item.n}`); await show(item, `${item.id} ${item.n} not yet`, { ok: false, missed: first }); await show(item, `${item.id} ${item.n} explained`, { ok: false, missed: first, given: second, done: true });
  }
  assert.deepEqual(bad.slice(0, 12), [], `${engine} ${size}: ${bad.length}`);
  await t.close();
}

// The clock with hands to move: a finger, the pen and the buttons, one minute at a time. The page stays still, and a mistake is explained.
async function movingHands(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page } = t;
  const ask = (level, answer) => page.evaluate(([level, answer]) => {
    let q; do q = MATHS_3.KINDS[0].make(Math.random, level); while (q.dial === undefined || answer && q.answer !== answer);
    state.session = { date: today(), door: 'maths', at: 0, kind: 'practice', pos: 0, items: [{ kind: 'made', id: q.topic, level, ...q }] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice', door: 'maths' }]; screen = 'work'; typed = ''; strokes = []; stepShown = null; save(); render(); renderedAt = 0;
    return q;
  }, [level, answer]);
  const now = () => page.evaluate(() => { const at = c => Number(document.querySelector(c).getAttribute('transform').match(/[\d.]+/)[0]); const t = MATHS_3.timeOn(current(), typed); return { t, fits: at('[data-dial] .hour') === t / 2 && at('[data-dial] .minute') === t % 60 * 6, top: scrollY }; });
  const is = async (want, what) => assert.deepEqual(await now(), { t: want, fits: true, top: 0 }, what);
  const drag = async (type, r, ...degs) => { const c = await page.evaluate(() => { const svg = document.querySelector('[data-dial]'), m = svg.getScreenCTM(), v = svg.viewBox.baseVal; return [m.e + v.width / 2 * m.a, m.f + v.height / 2 * m.d, m.a]; }); await t.draw(type, [degs.map(d => [c[0] + r * c[2] * Math.sin(d * Math.PI / 180), c[1] - r * c[2] * Math.cos(d * Math.PI / 180)])]); };
  await ask(2, 156); await t.layout('a clock to set');
  const wide = await page.evaluate(() => document.querySelector('[data-dial]').getScreenCTM().a * 91 * Math.PI / 30);
  assert.ok(wide > 11, `one minute is only ${wide} px wide`);
  assert.ok(await page.isDisabled('[data-do=check]'));
  await drag('touch', 28, 0, 30, 61); await is(120, 'the short hand by finger');
  await drag('touch', 80, 0, 6); await is(121, 'one minute');
  await drag('touch', 80, 6, 100, 214); await is(156, 'the long hand by finger, and the short one goes along');
  await page.tap('[data-hand="1"]'); await is(157, 'a button'); await page.tap('[data-hand="60"]'); await is(217, 'an hour on');
  await t.shot('hands-1');
  await page.tap('[data-do=check]'); await t.second();
  assert.equal(await page.innerText('.verdict'), 'You made 3:36. The answer is 2:36.');
  assert.match(await page.innerText('.slip'), /^The minutes are right\./); await t.shot('hands-2-wrong');
  await page.reload(); await page.evaluate(() => { screen = 'work'; render(); });
  assert.equal(await page.innerText('.verdict'), 'You made 3:36. The answer is 2:36.');
  // The one like it is about the clock again, at the same level, and the clock still fits
  const { id, level } = await page.evaluate(() => { renderedAt = 0; return current(); }); await page.tap('[data-do=next]');
  assert.equal(await page.innerText('.try'), 'Now try one like it.'); assert.deepEqual(await page.evaluate(() => { const q = current(); return [q.id, q.level, q.again]; }), [id, level, true]);
  await t.layout('a clock like it'); await t.step(true); assert.equal(await page.innerText('.verdict'), 'Yes, that is right.');
  const { dial, answer } = await ask(3), far = (answer - dial + 720) % 720; await t.later(5000); // the clock begins at the time now. Over the 12 with the pen
  await is(dial, 'the time now'); await drag('pen', 80, ...[0, .3, .6, 1].map(x => (dial + Math.round(x * far)) % 60 * 6)); await is(answer, 'the long hand by pen, into the next hour');
  await page.evaluate(() => { renderedAt = 0; }); await page.tap('[data-do=check]'); assert.equal(await page.innerText('.verdict'), 'Yes, that is right.');
  assert.deepEqual(t.errors ?? [], []);
  await t.close();
}

// Maths: the second try can be right, the drawing behind the Hint button, "Show me how" the second time that a kind is wrong, and back from the lesson to the same page.
async function secondTry(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, saved } = t, tap = sel => page.locator(sel).first().tap(), awake = () => page.evaluate(() => { renderedAt = 0; });
  const plant = make => page.evaluate(make => {
    const q = eval(make)();
    state.placement.done = true; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice', door: 'maths' }]; state.lessons = [];
    state.session = { date: today(), door: 'maths', at: 0, kind: 'practice', pos: 0, items: [].concat(q) }; screen = 'work'; typed = ''; strokes = []; stepShown = null; save(); render(); renderedAt = 0;
    return current().answer;
  }, make);
  // Wrong, the page loaded again, then right: the records keep the first try
  let answer = await plant("() => ({ kind: 'math', id: 'sub2d2dBorrow', last: true, one: true, ...SKILLS.find(k => k.id === 'sub2d2dBorrow').make(repeatable(4)) })");
  await t.write('12'); await t.type(answer + 10); await tap('[data-do=check]'); await t.shot('try-1-hint'); await t.layout('the hint for a sum');
  await page.reload(); await page.evaluate(() => { screen = 'work'; render(); renderedAt = 0; });
  assert.match(await page.innerText('.slip.again'), /^Not yet\. You wrote \d+\. /); assert.ok(await page.isDisabled('[data-do=check]'));
  await t.type(answer); await tap('[data-do=check]'); assert.equal(await page.innerText('.verdict'), 'Yes, that is right.'); await t.layout('right the second time');
  assert.deepEqual(await page.evaluate(() => [state.math.sub2d2dBorrow.stage, entryOf(state).right, current().ok]), [0, 0, false]);
  // New numbers, wrong again: the small lesson, and back to this page
  await awake(); await tap('[data-do=redo]'); await awake(); await t.step(false); await t.layout('Show me how'); await t.shot('try-2-show');
  const at = await page.evaluate(() => JSON.stringify([state.session.pos, current().text]));
  await awake(); await tap('[data-lesson=sub2d]'); await page.waitForSelector('.work.lesson');
  await page.evaluate(() => { taught.result = () => ({ right: 2, of: 2, passed: true }); state.lessons.push({ id: 'sub2d', date: today(), right: 2, of: 2, passed: true }); });
  await tap('[data-do=home]');
  assert.equal(await page.evaluate(() => JSON.stringify([state.session.pos, current().text])), at, 'back to the same question');
  assert.equal(await page.locator('[data-lesson]').count(), 0); await awake(); await tap('[data-do=redo]');
  assert.match(await page.innerText('.sum'), /^\d+ − Your answer|^\d+ −/); assert.equal(await page.innerText('.try'), 'This one asks in a different way.'); await t.layout('another way'); await t.step(true);
  assert.equal(await page.innerText('.verdict'), 'Yes, that is right.');
  // The hardest level: no drawing until Hint
  answer = await plant("() => { let q; do q = MAKERS.find(k => k.id === 'steps').make(Math.random, 3); while (!MATHS_TRY.tucked({ kind: 'made', level: 3, ...q })); return { kind: 'made', id: q.topic, level: 3, ...q }; }");
  assert.equal(await page.locator('.picture').count(), 0); await t.layout('no drawing'); await t.shot('try-3-tucked');
  await tap('[data-do=drawing]'); assert.equal(await page.locator('.picture svg').count(), 1); await t.layout('the drawing');
  await t.type(answer); await tap('[data-do=check]'); assert.equal(await page.innerText('.verdict'), 'Yes, that is right.');
  assert.ok((await saved()).session.items[0].hinted);
  // Three questions about one picture
  await plant("() => { const { then, ...q } = MATHS_SETS.SETS[1].make(repeatable(2), 2); return [q, ...then].map(q => ({ kind: 'made', id: q.topic, ...q })); }");
  const see = await page.innerHTML('.picture');
  for (let n = 0; n < 3; n++) { assert.equal(await page.innerHTML('.picture'), see); await t.layout('one picture ' + n); await t.step(true); await t.layout('one picture, answered ' + n); await awake(); await t.step(true); }
  assert.deepEqual(t.errors ?? [], []); await t.close();
}

// The kinds of maths-2.js and maths-more.js, at every level: a mistake with an explanation of its own, one more like it, and the answer to that one.
async function mistakeKinds(browser, engine, size, base, which) {
  const t = await open(browser, engine, size, base), { page } = t;
  for (const [k, level] of await page.evaluate(which => (which === 'MATHS_MORE' ? MATHS_MORE : MATHS_2).KINDS.flatMap((_, k) => [1, 2, 3].map(level => [k, level])), which)) {
    const { id, given, next, slip, choices } = await page.evaluate(([k, level, which]) => {
      const q = (which === 'MATHS_MORE' ? MATHS_MORE : MATHS_2).KINDS[k].make(Math.random, level), given = q.choices ? (q.answer + 1) % 4 : q.traps[0][0];
      state.session = { date: today(), door: 'maths', at: 0, kind: 'practice', pos: 0, items: [{ kind: 'made', id: q.topic, level, ...q }] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice', door: 'maths' }]; screen = 'work'; typed = ''; strokes = []; stepShown = null; save(); render(); renderedAt = 0;
      const next = q.choices ? (q.answer + 2) % 4 : given; // the first choice is out for the second try
      return { id: q.topic, given, next, slip: MATHS_3.why(q, next), choices: !!q.choices };
    }, [k, level, which]);
    const what = `${id} ${level}`, plain = x => x.replace(/\s+/g, ' ').trim();
    for (const x of [given, next]) {
      if (choices) await page.locator(`[data-pick="${x}"]`).first().tap(); else await t.type(x);
      await page.tap('[data-do=check]');
      if (x === given && await page.locator('.slip.again').count()) await t.layout(what + ' the second try'); else break;
    }
    assert.ok(slip && plain(await page.locator('.slip').textContent()) === plain(slip), what); await t.layout(what + ' wrong');
    await page.evaluate(() => { renderedAt = 0; }); await page.tap('[data-do=next]');
    assert.equal(await page.innerText('.try'), 'Now try one like it.');
    assert.deepEqual(await page.evaluate(() => { const q = current(); return [q.id, q.level, q.again]; }), [id, level, true], what);
    await t.layout(what + ' one like it'); await t.step(true);
    assert.equal(await page.innerText('.verdict'), 'Yes, that is right.', what);
  }
  await t.close();
}
async function mistakes(browser, engine, size, base) { await mistakeKinds(browser, engine, size, base, 'MATHS_2'); }
async function moreGaps(browser, engine, size, base) { await mistakeKinds(browser, engine, size, base, 'MATHS_MORE'); }

// Every kind of question with a drawing, at every level: the longest words, the longest steps and a few by chance, asked and answered wrong.
async function drawings(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page } = t, bad = [];
  const items = await page.evaluate(() => MAKERS.flatMap(k => [1, 2, 3].flatMap(level => {
    const some = Array.from({ length: 150 }, () => k.make(Math.random, level)), long = f => [...some].sort((a, b) => f(b) - f(a))[0];
    return [...new Set([long(q => q.text.length), long(q => q.steps.join('').length), ...some.slice(0, 3)])].map(({ then, ...q }) => ({ kind: 'made', id: q.topic, level, name: k.id, ...q }));
  })));
  for (const item of items) for (const done of [false, true, 'example']) {
    const slip = item.form ? String(formSlip(item)) : item.choices ? String((item.answer + 1) % item.choices.length) : '888';
    await page.evaluate(([item, done, slip]) => {
      state.session = { date: today(), door: 'today', at: 0, kind: 'practice', pos: 0, items: [item] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice' }]; screen = 'work'; strokes = []; stepShown = null;
      typed = slip;
      if (done) { item.ok = false; item.given = Number(typed); }
      if (done === 'example') Object.assign(item, { example: true, ok: true, given: item.answer });
      render();
    }, [item, done, slip]);
    const where = `${item.name} ${item.level} ${done === 'example' ? done : done ? 'answered' : 'asked'}: ${item.text}`;
    await t.layout(where).catch(e => bad.push(e.message.split('\n')[0] + JSON.stringify(e.actual)));
    // The drawing is there, large enough, and inside its box
    const [n, low, room] = await page.evaluate(() => { const all = [...document.querySelectorAll('.picture > svg, .tiles svg')].map(x => x.getBoundingClientRect()); const pad = document.querySelector('.pad'); return [all.length, Math.min(...all.map(r => r.height)), pad ? scratchRoom(pad) : null]; });
    if (n ? low < 50 : item.picture && !(await page.locator('.bring').count())) bad.push(`${where}: drawing ${low} high`); // some questions are only numbers to choose from
    if (!done && item.dial === undefined && !item.form && room < 85) bad.push(`${where}: only ${room} to write on`);
    if (/[一-鿿]/.test(await page.innerText('#app'))) bad.push(`${where}: Chinese words`);
  }
  assert.deepEqual(bad.slice(0, 12), [], `${engine} ${size}: ${bad.length} of ${items.length * 3}`);
  await t.close();
}

// Every kind of challenge question: the longest words, hints and explanations and a few by chance. Asked, with one and two hints, at the second try (the first hint has opened), wrong, and explained.
async function challenges(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page } = t, bad = [];
  const items = await page.evaluate(() => CHALLENGE.KINDS.flatMap(k => {
    const some = Array.from({ length: 120 }, () => k.make(Math.random)), long = f => [...some].sort((a, b) => f(b) - f(a))[0];
    return [...new Set([long(q => q.text.length), long(q => q.hints.join('').length), long(q => q.steps.join('').length), some[0], some[1]])].map(q => ({ kind: 'challenge', id: k.id, ...q }));
  }));
  for (const item of items) for (const way of ['asked', 'hint 1', 'hint 2', 'second', 'wrong', 'explained']) {
    await page.evaluate(([item, way]) => {
      state.session = { date: today(), door: 'challenge', at: 0, kind: 'practice', pos: 0, items: [item] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice' }]; screen = 'work'; strokes = []; stepShown = null;
      typed = item.choices ? String((item.answer + 1) % item.choices.length) : String(item.traps[0][0]);
      if (way.startsWith('hint')) item.told = Number(way.at(-1));
      if (way === 'second') { Object.assign(item, { trying: true, given: Number(typed), told: 1 }); typed = ''; }
      if (way === 'wrong') Object.assign(item, { ok: false, given: Number(typed) });
      if (way === 'explained') Object.assign(item, { ok: false, told: 3 });
      render();
    }, [item, way]);
    const where = `${item.id} ${way}: ${item.text}`, count = sel => page.locator(sel).count();
    await t.layout(where).catch(e => bad.push(e.message.split('\n')[0] + JSON.stringify(e.actual)));
    const [n, low, room, covered] = await page.evaluate(() => {
      const all = [...document.querySelectorAll('.picture > svg, .tiles svg')].map(x => x.getBoundingClientRect()), pad = document.querySelector('.pad');
      const covered = [...document.querySelectorAll('.tiles button')].some(b => { const l = b.querySelector('b').getBoundingClientRect(), v = b.querySelector('svg'), m = v.getScreenCTM(), box = v.viewBox.baseVal; return m.e < l.right && m.f < l.bottom - 4 && m.e + box.width * m.a > l.left; });
      return [all.length, Math.min(...all.map(r => r.height)), pad ? scratchRoom(pad) : null, covered];
    });
    if (n && low < 50) bad.push(`${where}: drawing ${low} high`);
    if (covered) bad.push(`${where}: a letter is under its picture`);
    if (room !== null && room < (way === 'second' ? 72 : 85)) /* 72: as for every second try (pictures.css) */ bad.push(`${where}: only ${room} to write on`);
    if (await count('.hints li') !== (way.startsWith('hint') ? Number(way.at(-1)) : Number(way === 'second')) || await count('.slip') !== Number(['second', 'wrong'].includes(way)) || await count('[data-do=hint]') !== Number(!['wrong', 'explained'].includes(way))) bad.push(`${where}: hints or reason`);
    if (/[一-鿿]|undefined/.test(await page.innerText('#app'))) bad.push(`${where}: Chinese words`);
  }
  assert.deepEqual(bad.slice(0, 12), [], `${engine} ${size}: ${bad.length} of ${items.length * 6}`);
  await t.close();
}

// The ten quick sums at the front of Picture maths: one wrong, one slow, closed in the middle. The two come again, no word about being slower, once a day.
async function quickSums(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved } = t, words = () => page.innerText('.do .big');
  await t.edit("s.placement.done = true; for (const id of ['add20', 'sub20', 'twos']) s.math[id] = { stage: 3, due: '2099-01-01' }; s.quick = { date: '2026-01-01', knew: 6, hard: [] };");
  await press('[data-door=maths]'); assert.match(await words(), /Take the time you need/); await t.layout('quick sums, start'); await press('[data-do=quickGo]');
  for (let n = 0; n < 10; n++) {
    assert.equal(await page.innerText('.part'), `${n + 1} of 10`); if (n === 1) await t.layout('a quick sum');
    if (n === 5) { await page.reload(); await press('[data-door=maths]'); assert.equal(await page.innerText('.part'), '6 of 10', 'goes on where it was'); }
    await t.step(n !== 2);
    if (n === 2) { assert.equal(await words(), 'This is how it goes.'); assert.match(await page.innerText('.sum'), /= \d+$/); await t.layout('a quick sum, wrong'); await t.step(true); }
    if (n === 7) await page.evaluate(() => { current().got[7][1] = 30000; });
  }
  assert.equal(await words(), 'Do these two once more.'); await t.layout('the two sums'); assert.deepEqual(await page.evaluate(() => current().twice), [2, 7]);
  for (let n = 0; n < 3; n++) await t.step(true);
  const { quick, math, log } = await saved(); assert.match(await words(), /^You knew [78] of the 10 straight away\. That is [12] more than last time\.$/); assert.equal(quick.hard.length, 2); assert.deepEqual([math.add20.stage, log.at(-1).of], [3, undefined]); await t.layout('quick sums, end');
  await t.step(true); assert.notEqual(await page.evaluate(() => current().kind), 'quick');
  await t.close();
}

// The Challenge door: hints one at a time, what is kept, three kinds each time, always open, and what the parent page says.
async function challengeDoor(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved, shot } = t, ids = [], hint = '[data-do=hint]';
  await t.edit('s.placement.done = true;');
  await press('[data-door=challenge]');
  // Wrong first: the hint opens by itself, nothing is kept yet, and it is still there after closing the page. (Right then counts as right with help.)
  // Right without a hint, right after one hint, and the whole explanation
  for (const n of [0, 1, 3]) {
    ids.push(await page.evaluate(() => current().id));
    if (n === 1) await shot('challenge-1-question');
    if (n === 1) {
      const q = await page.evaluate(() => ({ answer: current().answer, choices: current().choices?.length }));
      if (q.choices) await press(`[data-pick="${(q.answer + 1) % q.choices}"]`); else await t.type(q.answer + 1);
      await press('[data-do=check]'); assert.match(await page.innerText('.slip.again'), /^Not yet\. .*Read the hint and try once more\.$/); assert.equal((await saved()).challenge.kinds[ids[1]], undefined);
      await page.reload(); await press('[data-door=challenge]'); assert.equal(await page.locator('.hints li').count(), 1, 'the open hint is still there'); await shot('challenge-2-hint');
    } else for (let i = 0; i < n; i++) {
      assert.equal(await page.innerText(hint), ['Hint', 'One more hint', 'Show me how'][i]); await press(hint);
      if (i < 2) assert.equal(await page.locator('.hints li').count(), i + 1);
      if (!i) { await page.reload(); await press('[data-door=challenge]'); assert.equal(await page.locator('.hints li').count(), 1, 'an open hint is still there'); }
    }
    if (n < 3) await t.step(true); else { assert.match(await page.innerText('.verdict'), /^The answer is /); await shot('challenge-3-explained'); }
    assert.equal(await page.locator(hint).count(), 0); assert.ok(await page.locator('.steps li').count() > (n < 3 && await page.evaluate(() => !!current().choices) ? 0 : 1)); // after a right choice only the step that says why
    await t.step(true);
  }
  assert.equal(new Set(ids).size, 3); await t.home('Well done!', ['challenge']);
  const how = async () => Object.fromEntries(Object.entries((await saved()).challenge.kinds).map(([id, r]) => [id, r.how])), first = { [ids[0]]: 'alone', [ids[1]]: 'help', [ids[2]]: 'not' };
  assert.deepEqual(await how(), first);
  // Again on the same day, when the other kinds of this level were asked later: other numbers, nothing counts as known, no harder level
  const others = await page.evaluate(ids => CHALLENGES.filter(k => k.hard === 1 && !ids.includes(k.id)).map(k => k.id), ids), later = f => t.edit(`for (const id of ${JSON.stringify(others)}) ${f};`);
  await later("s.challenge.kinds[id] = { date: addDays(today(), 1), how: 'alone' }");
  await press('[data-door=challenge]');
  for (let n = 0; n < 3; n++) { assert.ok(ids.includes(await page.evaluate(() => current().id))); await t.step(true); await t.step(true); }
  await later('delete s.challenge.kinds[id]'); assert.deepEqual([await how(), (await saved()).challenge.level], [first, 1]);
  await t.openParent(); const names = await page.evaluate(ids => ids.map(id => CHALLENGES.find(k => k.id === id).name), ids);
  assert.match(await page.innerText('.maths'), new RegExp(`自己会（1 种）：${names[0]}[^]*有帮助才会（1 种）：${names[1]}[^]*还不会（1 种）：${names[2]}`)); assert.match(await page.innerText('.language'), /还没做过的有 \d+ 种/); await t.layout('parent page with challenge questions');
  await t.close();
}

// Recordings: the right file, from the tap itself, stopping, downloading ahead, and the system voice when one fails.
async function sound(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press } = t, asked = [];
  page.on('request', r => { if (r.url().includes('/audio/')) asked.push(path.basename(r.url())); });
  const items = [{ kind: 'math', id: 'add20', text: '8 + 5 = ?', answer: 13, hint: '8 + 2 = 10' }, { kind: 'word', id: 'neighbour' }, { kind: 'word', id: 'right', last: true }, { kind: 'dict', id: 'c3', marks: [null, null, null] }];
  const reset = async (mode, list = items) => {
    await t.edit("s.placement.done = true; s.log = [{ date: dateStr(new Date()), seconds: 0, done: false, kind: 'practice' }]; s.session = { date: dateStr(new Date()), door: 'today', at: 0, kind: 'practice', pos: 0, more: true, items: arg };", list);
    await page.evaluate(mode => { audioMode = mode; }, mode);
  };
  const last = async () => (await t.heard()).at(-1);
  const count = () => page.evaluate(() => played.length), quiet = () => page.evaluate(() => fakeAudio.paused), spoken = () => page.evaluate(() => spoken);
  const ready = n => page.waitForFunction(n => Object.keys(blobs).length === n, n);
  // Presses a button and reports whether play() was called before the tap was over
  const tap = async sel => { await page.waitForTimeout(360); return page.evaluate(sel => { const n = played.length; document.querySelector(sel).click(); return played.length === n + 1; }, sel); };

  await reset('ok');
  assert.equal(asked.length, 0); // nothing before the practice starts
  await press('[data-do=start]'); await ready(3);
  assert.deepEqual(asked.sort(), ['c3.mp3', 'neighbour.mp3', 'right.mp3']); // only what this practice needs, once
  assert.equal(await count(), 0);
  await t.type(13); await press('[data-do=check]');
  assert.ok(await tap('[data-do=next]')); assert.equal(await last(), 'ahead neighbour'); assert.equal(await quiet(), false);
  assert.ok(await tap('[data-do=again]')); assert.equal(await count(), 2); assert.equal(await last(), 'ahead neighbour');
  await t.scribble(); await press('[data-do=penDone]:not([disabled])'); assert.equal(await quiet(), true);
  await t.letters('neighbour'); assert.ok(await tap('[data-do=spellCheck]')); // right: the next word, from the same tap
  assert.equal(await last(), 'ahead right');

  // Going to the background stops it. Coming back stays quiet.
  const hide = hidden => page.evaluate(hidden => { Object.defineProperty(document, 'hidden', { value: hidden, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
  await hide(true); assert.equal(await quiet(), true);
  await hide(false); await page.waitForTimeout(100); assert.equal(await quiet(), true); assert.equal(await count(), 3);

  // Changing question and going back to the start page stop it at once
  await press('[data-do=again]'); assert.equal(await quiet(), false);
  await page.evaluate(() => { state.session.items[3].kind = 'math'; state.session.items[3].text = '1 + 1 = ?'; answer(true); actions.next(); render(); });
  assert.equal(await quiet(), true);
  await page.evaluate(() => { readAloud({ kind: 'word', id: 'right' }); }); assert.equal(await quiet(), false);
  await page.evaluate(() => { actions.home(); render(); }); assert.equal(await quiet(), true);

  // A sentence plays its own file too
  await reset('ok', items.slice(3)); await press('[data-do=start]'); await ready(1);
  assert.ok(await tap('[data-do=again]')); assert.equal(await last(), 'ahead c3');
  assert.deepEqual(await spoken(), []); // the system voice was never needed

  // Download fails: the system voice reads, from the tap itself, and the recording is used once it arrives
  await page.route('**/audio/**', r => r.abort());
  await reset('ok'); await press('[data-do=start]'); await page.waitForFunction(() => clips.right === null && clips.neighbour === null);
  await t.type(13); await press('[data-do=check]'); await press('[data-do=next]');
  assert.equal(await count(), 0); assert.deepEqual(await spoken(), ['neighbour', 'Our neighbour has a noisy parrot.', 'neighbour']);
  assert.equal(await page.locator('.warn').count(), 0);
  await page.unroute('**/audio/**');
  await press('[data-do=again]'); await page.waitForFunction(() => clips.neighbour);
  assert.ok(await tap('[data-do=again]')); assert.equal(await last(), 'ahead neighbour');

  // It cannot be played, or nothing arrives for 5 seconds: the system voice reads. Not after it was stopped.
  for (const mode of ['refuse', 'stuck']) {
    await reset(mode, items.slice(3)); await press('[data-do=start]');
    await page.waitForFunction(() => spoken.length === 2, null, { timeout: 8000 });
    assert.deepEqual(await spoken(), Array(2).fill('Come and look at this, said Emma.'));
    assert.equal(await page.locator('.warn').count(), 0);
  }
  await reset('stuck', items.slice(3)); await press('[data-do=start]'); await t.scribble(); await press('[data-do=penDone]:not([disabled])');
  await page.waitForTimeout(5200); assert.deepEqual(await spoken(), []);

  // Safari's engine can open recordings, straight from the server and downloaded ahead. Loaded only, never played.
  // One in 32 of them: every one of the 4,001 at once is far more than an iPad ever holds, and takes minutes.
  if (engine === 'webkit' && size === 'landscape') {
    const some = RECORDINGS.filter((_, i) => i % 32 === 0), lengths = await page.evaluate(names => Promise.all(names.flatMap(name => [false, true].map(async ahead => {
      const src = ahead ? URL.createObjectURL(await (await fetch(name)).blob()) : name;
      return new Promise((ok, no) => { const a = new RealAudio(); a.muted = true; a.preload = 'metadata'; a.onloadedmetadata = () => ok(a.duration); a.onerror = () => no(new Error(name)); a.src = src; a.load(); });
    }))), some.map(f => 'audio/' + path.basename(f)));
    for (const s of lengths) assert.ok(s > 1 && s < 20, `length ${s}`);
    console.log(`${lengths.length / 2} of ${RECORDINGS.length} recordings open, straight and downloaded ahead, ${Math.min(...lengths).toFixed(1)} to ${Math.max(...lengths).toFixed(1)} s`);
  }
  await t.close();
}

async function writing(browser, engine, size, base) {
  const t = await open(browser, engine, size, base, AU, { deviceScaleFactor: 2 }), { page, press, ink, draw } = t;
  const start = async items => {
    await t.edit("s.placement.done = true; s.log = [{ date: dateStr(new Date()), seconds: 0, done: false, kind: 'practice' }]; s.session = { date: dateStr(new Date()), door: 'today', at: 0, kind: 'practice', pos: 0, more: true, items: arg };", items);
    await press('[data-do=start]');
  };
  const sum = { kind: 'math', id: 'add20', text: '8 + 5 = ?', answer: 13, hint: '8 + 2 = 10' };
  await start([{ kind: 'dict', id: 'c3', marks: [null, null, null] }, { kind: 'word', id: 'neighbour' }, sum, { ...sum, last: true }]);
  const line = async (n, dx = 0) => { const b = await page.locator('.pad canvas').boundingBox(); return Array.from({ length: 12 }, (_, i) => [b.x + 60 + dx + i * 12, b.y + 40 + n * 70 + i * 3]); };
  const off = async () => [await page.isDisabled('[data-pad=undo]'), await page.isDisabled('[data-pad=clear]')];
  const before = await page.evaluate(() => [scrollX, scrollY, visualViewport.scale]);

  assert.equal((await ink()).n, 0); assert.deepEqual(await off(), [true, true]);
  await page.evaluate(() => { clock = performance.now(); }); // time stands still, so a slow computer changes nothing
  await draw('touch', [await line(0)]);
  const finger = (await ink()).n;
  assert.ok(finger > 500, `finger line ${finger}`); assert.deepEqual(await off(), [false, false]);
  await draw('pen', [await line(1)]);
  const two = (await ink()).n;
  assert.ok(two > finger * 1.8 && (await ink()).sharp);
  await draw('touch', [await line(2)]);
  assert.equal((await ink()).n, two, 'a finger after the pen must leave nothing');
  await t.later(1900); await draw('touch', [await line(2)]);
  assert.equal((await ink()).n, two, 'nor 1.9 seconds later');
  await t.later(200); await draw('touch', [await line(2)]);
  assert.ok((await ink()).n > two * 1.3, 'after 2 seconds a finger writes again');
  await press('[data-pad=undo]');
  await draw('pen', [await line(2)]);
  await press('[data-pad=undo]');
  assert.equal((await ink()).n, two, 'Undo takes one line away');
  await press('[data-pad=clear]');
  assert.equal((await ink()).n, 0); assert.deepEqual(await off(), [true, true]);

  // The palm lands first, then the pen: only the pen line stays. While the pen writes, buttons do nothing.
  await page.evaluate(() => {
    clock += 3000;
    const c = document.querySelector('.pad canvas'), b = c.getBoundingClientRect();
    const send = (name, type, id, x, y) => c.dispatchEvent(new PointerEvent(name, { pointerType: type, pointerId: id, clientX: b.left + x, clientY: b.top + y, bubbles: true }));
    send('pointerdown', 'touch', 1, 200, 60); send('pointermove', 'touch', 1, 260, 60);
    send('pointerdown', 'pen', 2, 20, 20); send('pointermove', 'touch', 1, 300, 60); send('pointermove', 'pen', 2, 40, 40);
    document.querySelector('[data-pad=clear]').click();
    send('pointerup', 'pen', 2, 40, 40);
  });
  assert.equal(await page.evaluate(() => strokes.length === 1 && strokes[0].type === 'pen'), true);
  await press('[data-pad=clear]');

  // The longest sentence, then turning the iPad and back
  await t.write('Have you seen', 'the lions, bears', 'and monkeys?');
  const wrote = await ink(), turned = { width: SIZES[size].height, height: SIZES[size].width };
  assert.ok(wrote.inside, 'the longest sentence fits');
  await t.layout('longest sentence');
  for (const view of [turned, SIZES[size]]) {
    await t.turn(view);
    const now = await ink();
    assert.ok(now.n > 1000 && now.inside && now.sharp && Math.abs(now.shape / wrote.shape - 1) < .03, `turned ${JSON.stringify([wrote, now])}`);
    await t.layout('turned');
  }

  // Next to the answer, and fixed
  await press('[data-do=penDone]:not([disabled])');
  while (await page.evaluate(() => dictStep(current()) !== 'end')) await t.step(true);
  const [answer, mine] = [await page.locator('.paper.words').boundingBox(), await page.locator('.pad canvas').boundingBox()];
  assert.ok(answer.y >= 0 && answer.y + answer.height <= mine.y && mine.y + mine.height <= SIZES[size].height, 'answer above, writing below');
  const shown = await ink();
  assert.ok(shown.n > 1000 && shown.inside);
  await draw('pen', [await line(0)]);
  assert.equal((await ink()).n, shown.n, 'no writing after the answer');
  assert.equal(await page.locator('[data-pad]').count(), 0);
  await t.layout('longest sentence, answer');
  await t.ticks('“Come and look at this,” said Emma.', 4);

  // Only the usual records are stored
  const stored = await page.evaluate(async () => [Object.keys(localStorage).filter(k => !['ai-tutor-hero', 'ai-tutor-kept'].includes(k)), sessionStorage.length, (await indexedDB.databases()).length, localStorage.getItem('ai-tutor')]);
  assert.deepEqual(stored.slice(0, 3), [['ai-tutor'], 0, 0]);
  assert.deepEqual(Object.keys(JSON.parse(stored[3]).session.items[0]).sort(), ['caps', 'given', 'hard', 'id', 'kind', 'marks', 'order', 'step', 'ticks', 'wrote']);
  assert.ok(stored[3].length < 1500);

  // Next question: empty, and a finger right after the pen still leaves nothing
  await press('[data-do=dictDone]');
  assert.deepEqual((await t.saved()).spell.left, { this: 1 }, 'the word without a tick is remembered');
  assert.equal((await ink()).n, 0);
  await draw('pen', [await line(0)]); await press('[data-pad=clear]');
  await draw('touch', [await line(0)]);
  assert.equal((await ink()).n, 0);
  await t.write('neighbour'.replace('g', 'y'));
  assert.ok((await ink()).inside, 'the longest word fits');

  // Refresh: writing gone, question kept, a finger works again
  await page.reload(); await press('[data-do=start]');
  assert.equal((await t.saved()).session.pos, 1);
  assert.equal((await ink()).n, 0);
  await draw('touch', [await line(0)]);
  assert.ok((await ink()).n > 500);
  await press('[data-do=again]'); while (await page.evaluate(() => state.session.pos === 1)) await t.step(true);

  // Working out a sum is optional
  await t.write('8 + 5');
  await t.type(12); await press('[data-do=check]'); assert.ok((await ink()).n > 300, 'the writing stays for the second try'); await t.second();
  assert.ok((await ink()).n > 300);
  await press('[data-do=next]');
  assert.equal((await ink()).n, 0);
  await t.type(await page.evaluate(() => current().answer)); await press('[data-do=check]'); // a new sum like the one that was wrong
  assert.equal(await ink(), null, 'no empty box after the answer');
  assert.deepEqual(await page.evaluate(() => [scrollX, scrollY, visualViewport.scale]), before);
  await t.close();
}

// Today five times (finding the start on two days, the short first one, a day with writing, a reading day) or every door twice, all right or all wrong, never loading the page again.
// Wherever there is a writing area, a finger writes, then the pen, then a finger again.
const TODAY = ['check 1', 'language', 'check 2', 'language 2', 'reading'], DOORS = ['maths', 'challenge', 'reading', 'language', 'listen'], DOOR_KINDS = { maths: 'made math quick', challenge: 'challenge', reading: 'read short', language: 'language', listen: 'pick word dict sound which build hear' };
async function everyDay(browser, engine, size, base, right, door) {
  const t = await open(browser, engine, size, base), { page, draw } = t, bad = [], kinds = {};
  let goneOn = false; // a short "where to start" goes straight on with the short practice
  await page.evaluate(() => { window.keptWrong = {}; const { misses } = REPORT; REPORT.misses = (item, date) => { const all = misses(item, date); (window.keptWrong[item.kind] ??= []).push(...all); return all; }; });
  for (const part of door ? [...DOORS, ...DOORS.map(d => d + ' again')] : TODAY) {
    if (!door && ['check 2', 'language 2', 'reading'].includes(part)) await page.evaluate(() => { for (const e of state.log) e.date = e.door === 'write' ? addDays(today(), -1) : '2026-01-01'; render(); }); // the next day. The writing was yesterday
    if (goneOn) { goneOn = false; if (part === 'language') continue; }
    await page.evaluate(() => { renderedAt = 0; });
    await page.tap(`[data-door=${door ? part.split(' ')[0] : 'today'}]`);
    let last = -1, steps = 0;
    while (await page.evaluate(() => screen === 'work')) {
      assert.ok(++steps < 260, 'never ends');
      const { kind, pos, day, layoutAt } = await page.evaluate(() => ({ kind: current().kind, pos: state.session.pos, day: entryOf(state).door ?? entryOf(state).day ?? 'check', layoutAt: `${current().line ?? current().id} ${current().name ?? ''} ${current().level ?? ''}` }));
      if (!door && part.startsWith('check') && day === 'language') goneOn = true;
      assert.ok(part.startsWith(day) || goneOn, `${day} in ${part}`);
      if (door) assert.ok(DOOR_KINDS[day].split(' ').includes(kind), `${kind} behind the door ${day}`);
      if (pos !== last) { last = pos; (kinds[part] ??= {})[kind] = (kinds[part][kind] || 0) + 1; }
      await t.layout(`${part} ${kind} ${layoutAt}`).catch(e => bad.push(`${part} ${kind} ${layoutAt} ${JSON.stringify(e.actual ?? e.message)}`));
      if (await page.locator('.pad canvas:not(.fixed)').filter({ visible: true }).count()) {
        const box = await page.locator('.pad canvas').boundingBox();
        let before = (await t.ink()).n;
        if (before) bad.push(`${part} ${pos} ${kind}: not empty`);
        for (const [i, type] of ['touch', 'pen', 'touch'].entries()) {
          await t.later(2100);
          await draw(type, [[0, 1, 2, 3].map(k => [box.x + 30 + k * 25, box.y + box.height * (i + 1) / 4 + k * 2])]);
          const { n: after } = await t.ink();
          if (after < before + 100) bad.push(`${part} ${pos} ${kind}: line ${i + 1}, ${type}, left no ink`);
          before = after;
        }
      } else if (await page.locator('.pad canvas.fixed').count() && !(await t.ink())?.n) bad.push(`${part} ${pos} ${kind}: writing gone next to the answer`);
      await t.step(right);
    }
    if (door) await t.home('Well done!', part.endsWith('again') ? DOORS : DOORS.slice(0, DOORS.indexOf(part) + 1)); else await t.home(part.startsWith('check') && !goneOn ? 'Good work!' : 'You made it! Today is done.', []);
  }
  const { log, placement, reading } = await t.saved();
  assert.ok(log.every(e => e.done));
  if (door) assert.deepEqual([log.map(e => e.door), placement.done, Object.keys(reading.texts).length], [[...DOORS, ...DOORS], false, 2]);
  else {
    assert.match(log.filter(e => e.door !== 'write').map(e => e.day ?? 'check').join(' '), /^check language check (language )?language reading$/); // the second half of the start may be short too: then it goes straight on as well
    assert.deepEqual([log.filter(e => e.door === 'write').length, placement.done, Object.keys(reading.texts).length], [1, true, 1]);
  }
  if (!right) { // the parent page can show every question that went wrong, and what the child gave
    const kept = await page.evaluate(() => window.keptWrong), asked = new Set(Object.values(kinds).flatMap(Object.keys)); for (const no of ['sound', 'pick', 'quick', 'writing', 'aloud', 'lines']) asked.delete(no); // nothing to get wrong, or kept by the door itself
    for (const kind of asked) if (!kept[kind]?.length) bad.push(`${kind}: not kept`);
    for (const [kind, list] of Object.entries(kept)) for (const m of list) if (!m.ask || !m.right || !m.said && !['word', 'dict'].includes(kind) || /undefined|null|NaN|<\w/.test(`${m.ask}|${m.said}|${m.right}`)) bad.push(`${kind}: ${JSON.stringify({ ...m, pic: 0 })}`);
    console.log(`${engine} ${size} kept: ${Object.entries(kept).map(([k, l]) => `${k} ${l.length}`).join(', ')}`);
  }
  const made = await page.evaluate(() => canvases.size);
  if (made !== 1) bad.push(`${made} canvases made`);
  if (size === 'landscape') console.log(`${engine} every question, all ${right ? 'right' : 'wrong'}: ${JSON.stringify(kinds)}`);
  assert.deepEqual(bad, []);
  await t.close();
}
const everyRight = (...a) => everyDay(...a, true), everyWrong = (...a) => everyDay(...a, false);
const doorsRight = (...a) => everyDay(...a, true, true), doorsWrong = (...a) => everyDay(...a, false, true);

// How a child can come to the new home page. The older ones are records as the version before it left them.
const OPENINGS = (() => {
  const day = n => C.addDays(C.dateStr(new Date()), n), today = day(0), sum = { kind: 'math', id: 'add20', text: '8 + 5 = ?', answer: 13, hint: '8 + 2 = 10' };
  const known = (ids, stage = 3) => Object.fromEntries(ids.map(id => [id, { stage, due: day(9) }]));
  const old = (placement, more = {}) => { const { reading, said, parked, topics, ...s } = C.newState(), { lines, tune, ...p } = s.placement; return { ...s, topics: {}, placement: { ...p, ...placement }, ...more }; };
  const check = items => ({ log: [{ date: today, seconds: 240, done: false, kind: 'check' }], session: { date: today, kind: 'check', pos: items.length - 1, items } });
  const long = pretendChild(); long.parked = {}; long.log.filter(e => e.day).slice(-2).forEach(e => { e.brief = true; }); // the monthly test waited for two days already, so Today is as long as ever
  return {
    'nothing yet': null,
    'old check-up, at the sums': old({ skill: 6, notYet: [] }, { math: known(C.SKILL_IDS.slice(0, 6)), ...check([{ ...sum, ok: true, given: 13 }, { ...sum, last: true }]) }),
    'old check-up, at the words': old({ skill: 15, notYet: C.SKILL_IDS.slice(12, 15), group: 3, groupsNotYet: [] }, { math: known(C.SKILL_IDS.slice(0, 12)), words: known(C.WORD_IDS.slice(0, 15)), ...check([{ kind: 'word', id: C.WORD_IDS[16] }]) }),
    'old practice of today, half done': old({ done: true, date: day(-6), skill: 15, notYet: C.SKILL_IDS.slice(12, 15), group: 5, groupsNotYet: [5, 6, 7] }, { math: { ...known(C.SKILL_IDS.slice(0, 12)), add20: { stage: 0, due: today } }, words: known(C.WORD_IDS.slice(0, 25)),
      log: [{ date: day(-6), seconds: 700, done: true, kind: 'check' }, { date: today, seconds: 90, done: false, kind: 'practice', wrong: ['mt_VAWV_l7J0D'] }], session: { date: today, kind: 'practice', pos: 2, items: [{ ...sum, ok: false, given: 12 }, { ...sum, last: true, ok: true, given: 13 }, { ...sum, id: 'sub20' }, { ...sum, id: 'sub20', last: true }, { kind: 'word', id: 'cake' }] } }),
    'many days': long,
  };
})();
// A picture, reading or English in the first three questions, the answers from before are still there, and every door opens from the home page.
// With OPENINGS=<folder> it saves the home page and the first questions of every opening there.
async function openings(browser, engine, size, base) {
  for (const [n, [name, child]] of Object.entries(OPENINGS).entries()) {
    const t = await open(browser, engine, size, base), { page, press } = t;
    if (child) await t.edit('for (const k in s) delete s[k]; Object.assign(s, arg);', child);
    const folder = engine === 'webkit' && !size.endsWith('full') && process.env.OPENINGS;
    const shot = async what => { await t.layout(`${name}, ${what}`); if (folder) { await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished))); await page.screenshot({ path: path.join(folder, `${size}-${n + 1}-${name.replace(/[^a-z]+/g, '-')}-${what}.png`) }); } };
    await t.home('Hello!', []); assert.ok(!/Keep going/.test(await page.innerText('.home')), 'nothing old goes on');
    await page.waitForLoadState('networkidle'); await shot('0-home');
    await press('[data-door=today]');
    const kinds = []; let taught = false;
    for (let i = 1; kinds.length < 3; i++) {
      const { kind, example, ok } = await page.evaluate(() => ({ kind: current().kind, example: current().example, ok: current().ok }));
      if (ok === undefined && !await page.evaluate(() => current().warm)) kinds.push(kind); // two easy sums come before "where to start"
      await shot(`${i}-${example ? 'example' : 'question'}-${kind}`);
      if (kind === 'lesson') { taught = true; kinds.pop(); for (const b of ['[data-do=lesson]', '[data-do=home]', '[data-door=today]', '[data-do=next]']) await press(b); continue; } // begun and put off. The question it is about comes next
      await page.evaluate(() => { window.from = state.session.pos; });
      while (await page.evaluate(() => state.session?.pos === window.from)) await t.step(true);
    }
    assert.ok(taught || ['made', 'read', 'language'].includes(kinds[0]), `${name} begins with ${kinds}`);
    assert.equal(await page.evaluate(() => state.session.kind), child ? 'practice' : 'check', 'the old check-up never comes back');
    const now = await t.saved();
    if (child) {
      for (const k of ['math', 'words', 'topics']) for (const id in child[k]) assert.ok(now[k][id], `${id} got lost`);
      assert.deepEqual(now.log.slice(0, child.log.length), JSON.parse(JSON.stringify(child.log)));
    }
    for (const door of DOORS) {
      await press('[data-do=home]'); await t.home('Hello!'); assert.match(await page.innerText('[data-door=today]'), /Keep going/);
      await press(`[data-door=${door}]`); assert.ok(DOOR_KINDS[door].split(' ').includes(await page.evaluate(() => current().kind)));
    }
    // A lesson in the middle of it all changes nothing
    await press('[data-do=home]'); const kept = () => page.evaluate(() => JSON.stringify(state)), all = await kept();
    await press('[data-door=lessons]'); await shot('9-lessons'); await press('[data-do=lesson]'); await press('[data-do=next]'); await press('[data-do=home]'); await t.home('Hello!'); assert.equal(await kept(), all);
    await press('[data-door=today]');
    await press('[data-do=home]'); await press('[data-door=today]');
    assert.deepEqual((await t.saved()).session.items.map(i => i.id + i.kind), now.session.items.map(i => i.id + i.kind), 'today goes on where it was');
    await t.close();
  }
}

// From door to door in the middle of everything. Nothing starts again, a closed page changes nothing, and the end of one thing leads on to the next.
async function doorToDoor(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved } = t, all = ['today', ...DOORS], open_ = new Set(all), left = {};
  await t.edit('s.placement.done = true;');
  const where = () => page.evaluate(() => JSON.stringify([state.session.pos, current().kind, current().id, current().n, current().text, current().ok]));
  let last = null;
  for (let n = 0; open_.size; n++) {
    assert.ok(n < 60, 'never ends');
    const door = [...open_][n * 2 % open_.size];
    await press(`[data-door=${door}]`);
    if (left[door]) assert.equal(await where(), left[door], `${door} went on somewhere else`);
    for (let i = 0; await page.evaluate(([i, d]) => screen === 'work' && (i < 3 || !halfDone(d)), [i, door]); i++) await t.step(n % 3 > 0); // three steps, or until something is answered
    if (await page.evaluate(() => screen === 'work')) {
      if (n % 4 === 1) { const at = await where(); await page.reload(); if (door === 'today') assert.match(await page.innerText('[data-door=today]'), /Keep going/); await press(`[data-door=${door}]`); assert.equal(await where(), at); }
      left[door] = await where(); await press('[data-do=home]'); last = null; if (door === 'today') { assert.match(await page.innerText('[data-door=today]'), /Keep going/); assert.match(await page.innerText('.home header'), /You can keep going with Today/); } const calls = await page.locator('.door small').count(); assert.ok(calls <= 1 && !(calls && await page.evaluate(() => homePlan().first)), 'one label at most, and none before Today is done');
      if (left[door].includes('"read"')) for (const d of ['today', 'reading']) delete left[d]; // one text, wherever it is read
    } else { open_.delete(door); last = door; assert.ok(await page.locator('.home').count()); }
  }
  await t.home(last === 'today' ? 'You made it! Today is done.' : 'Well done!', DOORS);
  const { log, parked, session } = await saved();
  assert.ok(log.every(e => e.done)); assert.deepEqual([parked, session], [{}, null]);
  // From the screen that says it is done, one tap to a picture, to a text and to English, without loading the page
  await page.evaluate(() => { window.same = true; });
  for (const door of [...DOORS, 'today']) {
    await press(`[data-door=${door}]`); if (door !== 'today') assert.ok(DOOR_KINDS[door].split(' ').includes(await page.evaluate(() => current().kind)));
    await page.evaluate(() => { entryOf(state).seconds = 900; }); // time is up: this ends after the question, a text after its last one
    while (await page.evaluate(() => screen === 'work')) await t.step(true);
    await t.home(door === 'today' ? 'You made it! Today is done.' : 'Well done!', DOORS);
  }
  assert.ok(await page.evaluate(() => window.same));
  await t.close();
}

// The monthly test, from every opening: a grown-up brings it on or it comes by itself, half a paper, the page closed, one paper a day, the parent page, and an old backup.
async function monthlyTest(browser, engine, size, base) {
  const seeds = [], day = n => C.addDays(C.dateStr(new Date()), n);
  for (const [name, child] of Object.entries(OPENINGS)) {
    const t = await open(browser, engine, size, base), { page, press, saved } = t, many = name === 'many days', tap = css => page.locator(css).first().tap();
    const snap = async what => { if (process.env.EXAM_SHOTS && many) { await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {})))); await page.screenshot({ path: path.join(process.env.EXAM_SHOTS, `${engine}-${size}-${what}.png`), fullPage: true }); } };
    const leave = async css => { await Promise.all([page.waitForURL(/index\.html|:\d+\/$/), tap(css)]); await page.waitForFunction(() => { try { return document.readyState === 'complete' && !!state; } catch { return false; } }); };
    const toTest = async () => { await page.waitForTimeout(360); await Promise.all([page.waitForURL(/exam\.html/), tap('.exam-card')]); await page.waitForSelector('.cards'); };
    if (child) await t.edit('for (const k in s) delete s[k]; Object.assign(s, arg);', child);
    const before = await saved();
    await t.home('Hello!'); assert.equal(await page.locator('.exam-card').count(), 0, `${name}: before Today no card`); if (many) assert.equal(await page.evaluate(() => { state.log.push({ date: today(), seconds: 600, done: true, kind: 'practice', day: 'reading' }); render(); const n = document.querySelectorAll('.exam-card').length; state.log.pop(); render(); return n; }), 1, `${name}: the card after Today`);
    if (!many) {
      await t.openParent(); assert.match(await page.innerText('.block.exam'), /第一次在找起点做完、又练过 3 天以后出现|下一次/);
      await press('[data-do=examNow]'); assert.equal(await page.locator('[data-do=examLater]').count(), 1); await press('[data-do=home]');
    } else { // put off, and brought back
      await t.openParent(); await press('[data-do=examLater]'); await press('[data-do=home]'); assert.equal(await page.locator('.exam-card').count(), 0);
      await t.openParent(); assert.match(await page.innerText('.block.exam'), new RegExp(`推迟了，${day(7)}`)); await press('[data-do=examNow]'); await press('[data-do=home]');
    }
    await t.home('Hello!'); await snap('1-home');
    await toTest(); await snap('2-papers');
    assert.deepEqual(await page.locator('.cards button').evaluateAll(b => b.map(x => x.disabled)), [false, true, true], 'one after the other');
    await tap('[data-part=maths]');
    const give = async n => { const { q } = await page.evaluate(() => { const { q } = item(); return { q: { answer: q.answer, choices: q.choices?.length } }; }); if (q.choices) await tap(`[data-pick="${n % 3 ? q.answer : (q.answer + 1) % q.choices}"]`); else for (const k of String(n % 3 ? q.answer : q.answer + 1)) await tap(`[data-key="${k}"]`); };
    for (let n = 0; n < 7; n++) { await give(n); await tap('[data-do=next]'); }
    // The page is closed in the middle, and opened again from the home page
    const half = (await saved()).exam.tests[0].parts.maths.given; assert.equal(half.filter(g => g !== null).length, 7);
    await page.goto('about:blank').catch(() => {}); await page.goto(base); assert.match(await page.innerText('.exam-card'), /(Now do one|After Today, do one)\. Take your time/, 'a paper that is half done stays in sight');
    await toTest(); assert.match(await page.innerText('[data-part=maths]'), /7 of 16 done[\s\S]*Keep going/); await tap('[data-part=maths]');
    assert.match(await page.innerText('.exam nav'), /Question 8 of 16/); assert.deepEqual((await saved()).exam.tests[0].parts.maths.given, half);
    for (let n = 7; n < 16; n++) { await give(n); await tap('[data-do=next]'); }
    await tap('[data-do=hand]'); assert.match(await page.innerText('h1'), /You got 10 of 16/); await snap('3-over');
    await tap('[data-do=fix]'); await snap('4-look'); for (let n = 0; n < 6; n++) await tap('[data-do=nextfix]');
    assert.match(await page.innerText('h1'), /enough for today/); assert.deepEqual(await page.locator('.cards button').evaluateAll(b => b.map(x => x.disabled)), [false, true, true], 'one paper a day'); await snap('5-enough');
    await leave('[data-do=home]'); await t.home('Hello!'); assert.equal(await page.locator('.exam-card').count(), 0, 'it waits for Today again'); await snap('6-home-one-done');
    // Nothing from before is lost, what was wrong waits for a few days, and Today goes on
    const now = await saved(), test = now.exam.tests[0]; seeds.push(test.seed);
    if (before) {
      assert.deepEqual(now.log.slice(0, before.log.length), before.log);
      for (const k of ['math', 'words', 'topics']) for (const id in before[k]) assert.ok(now[k][id], `${id} got lost`);
      for (const k of ['placement', 'think', 'dict', 'math', 'words', 'reading', 'said', 'writing']) assert.deepEqual(now[k], C.importBackup(JSON.stringify(before))[k], `${name}: ${k}`);
    }
    assert.equal(now.log.at(-1).door, 'exam'); assert.ok(now.log.at(-1).wrong.length >= 4); for (const id of now.log.at(-1).wrong) assert.equal(now.topics[id].stage, 0);
    await press('[data-door=today]'); assert.ok(await page.evaluate(() => !!current())); await press('[data-do=home]');
    if (many) {
      // The other two papers, on two other days, after Today: before that there is no card. Then a second test, four weeks later
      await t.edit("s.session = null; s.log.push({ date: arg, seconds: 600, done: true, kind: 'practice', day: 'reading' });", day(0));
      const rest = async () => { for (const p of ['language', 'reading']) {
        await t.edit("for (const p of Object.values(s.exam.tests.at(-1).parts)) if (p.date) p.date = arg;", day(-1));
        await toTest(); await tap(`[data-part=${p}]`); await page.evaluate(p => { paper().forEach(({ q }, n) => { if (n % 4) EXAM.answer(sheet, p, n, q.write ? q.tap ? { at: q.answer, word: q.write } : q.write : q.answer); }); save(); }, p);
        await tap('[data-do=list]'); await tap('[data-do=hand]'); await tap('[data-do=menu]'); if (p === 'reading') { assert.match(await page.innerText('h1'), /All three are done/); await snap('7-all-done'); } await leave('[data-do=home]');
      } };
      await rest(); await t.home('Hello!'); assert.equal(await page.locator('.exam-card').count(), 0, 'the card goes away');
      await t.edit("for (const p of Object.values(s.exam.tests[0].parts)) p.date = arg;", day(-28));
      assert.equal(await page.locator('.exam-card').count(), 1, 'four weeks later');
      await toTest(); await tap('[data-part=maths]'); await page.evaluate(() => { for (let n = 0; n < 16; n++) { if (n === EXAM.FIRST) EXAM.route(sheet); if (n !== 6) EXAM.answer(sheet, 'maths', n, paper()[n].q.answer); } }); await tap('[data-do=list]'); await tap('[data-do=hand]'); await tap('[data-do=menu]'); await leave('[data-do=home]');
      await rest(); assert.deepEqual((await saved()).exam.tests.map(x => x.seed), [test.seed, test.seed + 1]);
      await t.openParent();
      const arrows = () => page.evaluate(() => { const list = [...document.querySelectorAll('.block.exam details')], up = d => new DOMMatrix(getComputedStyle(d.querySelector('summary'), '::after').transform).a < 0; list[0].open = false; const out = list.map(d => [d.open, up(d)]); list[0].open = true; return out; });
      for (const [open, up] of await arrows()) assert.equal(up, open, 'the arrow points up only when it is open');
      const text = await page.innerText('.block.exam'), missed = await page.evaluate(() => { const m = state.exam.tests.at(-1).parts.maths.marks[6]; return EXAM.placeOf('maths', m.id).name; });
      for (const part of ['做过 2 次', '47 题对了', '比上次', '每一次', '对 15 / 16，题更难', '数学难度分怎么看', '看起来有进步', missed]) assert.ok(text.includes(part), `${part}: ${text}`);
      assert.ok(!/undefined|null|NaN|mt_/.test(text)); await t.layout('parent page with two tests'); await snap('8-parent');
      await page.locator('.block.exam').screenshot({ path: path.join(process.env.EXAM_SHOTS ?? require('node:os').tmpdir(), `${engine}-${size}-9-parent-part.png`) });
      // The questions themselves, and back
      await page.waitForTimeout(360); await Promise.all([page.waitForURL(/exam\.html#/), tap('[data-do=examSee][data-see*=maths]')]); await page.waitForSelector('.verdict'); await snap('10-see');
      await leave('[data-do=home]'); await page.waitForSelector('.parent');
      // The backup has the tests. One from before the tests works too
      await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
      const backup = await page.inputValue('#backup'); assert.equal(JSON.parse(backup).exam.tests.length, 2);
      page.on('dialog', d => d.accept());
      const { exam, ...old } = JSON.parse(backup);
      for (const [from, n] of [[JSON.stringify(old), 0], [backup, 2]]) { await page.fill('#paste', from); await press('[data-do=restore]'); assert.equal(await page.innerText('#restored'), '已恢复。'); assert.equal((await saved()).exam.tests.length, n); await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); }
    }
    await t.close();
  }
  assert.equal(new Set(seeds).size, seeds.length, 'every new iPad gets another test');
}

// A line that is cut off half way must never block the next line or the buttons.
async function cutOff(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, ink } = t, bad = [];
  const send = (name, type, x, y, id = 5) => page.evaluate(([name, type, x, y, id]) => {
    const c = document.querySelector('.pad canvas'), b = c.getBoundingClientRect();
    c.dispatchEvent(new PointerEvent(name, { pointerType: type, pointerId: id, isPrimary: true, clientX: b.left + x, clientY: b.top + y, bubbles: true }));
  }, [name, type, x, y, id]);
  const turned = { width: SIZES[size].height, height: SIZES[size].width };
  const hide = hidden => page.evaluate(hidden => { Object.defineProperty(document, 'hidden', { value: hidden, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
  const cuts = {
    'next question': () => page.evaluate(() => { state.session.items[0].ok = true; state.session.pos++; enterQuestion(); render(); }),
    'drawn again': () => page.evaluate(() => render()),
    turned: async () => { await t.turn(turned); await send('pointermove', cuts.type, 90, 60); await send('pointerup', cuts.type, 90, 60); },
    cancelled: () => send('pointercancel', cuts.type, 60, 30),
    background: async () => {
      await hide(true);
      await page.evaluate(() => { const c = document.querySelector('.pad canvas'); c.width = c.width; }); // the iPad may throw the picture away
      await hide(false);
      if (!(await ink()).n) bad.push(`${cuts.type}, background: writing gone`);
    },
    'end never came': () => {},
  };
  for (const type of ['pen', 'touch']) for (const [name, cut] of Object.entries(cuts).filter(c => c[1].call)) for (const next of ['pen', 'touch', 'button']) {
    await t.turn(SIZES[size]);
    await page.evaluate(() => {
      const sum = { kind: 'math', id: 'add20', text: '8 + 5 = ?', answer: 13, hint: '8 + 2 = 10' };
      state = newState(); state.placement.done = true; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice' }];
      state.session = { date: today(), door: 'today', at: 0, kind: 'practice', pos: 0, items: [sum, { ...sum }] };
      stepShown = null; enterQuestion(); render();
      clock = performance.now() + 10000;
    });
    cuts.type = type;
    await send('pointerdown', type, 20, 20); await send('pointermove', type, 60, 30);
    await cut();
    await t.later(6000);
    if (next === 'button') {
      await page.tap('[data-key="7"]');
      if (await page.innerText('.slot') !== '7') bad.push(`${type}, ${name}: buttons dead`);
    } else {
      const before = (await ink()).n;
      await send('pointerdown', next, 20, 90, 6); await send('pointermove', next, 90, 95, 6); await send('pointerup', next, 90, 95, 6);
      // A finger line that never ended counts as a palm when the pen comes, so it may go
      if ((await ink()).n < (name === 'end never came' && type === 'touch' && next === 'pen' ? 200 : before + 200)) bad.push(`${type}, ${name}: ${next} cannot write`);
    }
  }
  // Without any waiting: the same pen or finger coming back shows that its last line is over
  for (const type of ['pen', 'touch']) {
    await page.evaluate(() => { strokes = []; render(); }); await t.later(10000);
    await send('pointerdown', type, 20, 20); await send('pointermove', type, 60, 30);
    const before = (await ink()).n;
    await send('pointerdown', type, 20, 90, 6); await send('pointermove', type, 90, 95, 6); await send('pointerup', type, 90, 95, 6);
    if ((await ink()).n < before + 200) bad.push(`${type} back at once cannot write`);
  }
  // The pen is still writing after more than 2 seconds: a finger leaves nothing
  await page.evaluate(() => { strokes = []; render(); }); await t.later(10000);
  await send('pointerdown', 'pen', 20, 20); await t.later(3000); await send('pointerdown', 'touch', 20, 90, 6); await send('pointerup', 'touch', 20, 90, 6);
  await send('pointermove', 'pen', 60, 30); await send('pointerup', 'pen', 60, 30);
  if (await page.evaluate(() => strokes.length) !== 1) bad.push('a finger left a line while the pen was writing');
  assert.deepEqual(bad, []);
  await t.close();
}

// Today goes on where it was: two questions answered, Home, the page opened again, and the very next question is the one that waited.
// The same after the page itself is opened again in the same iPad, not only reloaded.
async function homeSession(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved } = t;
  await page.evaluate(s => localStorage.setItem('ai-tutor', s), JSON.stringify(pretendChild())); await page.reload();
  await press('[data-door=today]'); await page.waitForSelector('.work');
  for (let n = 0; n < 2; n++) {
    const at = await page.evaluate(() => state.session.pos), kind = await page.evaluate(() => current().kind);
    for (let i = 0; i < 8 && await page.evaluate(a => state.session?.pos === a && screen === 'work', at); i++) await t.step(true);
    assert.notEqual(await page.evaluate(a => state.session?.pos, at), at, `question ${n + 1} (${kind}) did not move on`);
  }
  const where = () => page.evaluate(() => JSON.stringify([state.session.pos, state.session.kind, current().kind, current().id, current().n, current().text, current().ok]));
  const before = await where(), items = await page.evaluate(() => JSON.stringify(state.session.items.map(i => [i.kind, i.id, i.text ?? i.n ?? ''])));
  assert.equal(await page.evaluate(() => state.session.items.filter(i => i.ok !== undefined).length), 2, 'two questions were answered');
  await press('[data-do=home]'); await page.waitForSelector('.home');
  assert.match(await page.innerText('[data-door=today]'), /Keep going/);
  const stored = await saved(); assert.ok(stored.session && stored.session.items.every((i, at) => JSON.stringify([i.kind, i.id, i.text ?? i.n ?? '']) === JSON.stringify(JSON.parse(items)[at])), 'the session is in the records, away from Home');
  // The page is loaded again, and then closed and opened again: the same question waits
  for (const again of [() => page.reload(), async () => { await page.goto('about:blank'); await page.goto(base); }]) {
    await again(); await page.waitForSelector('.home');
    assert.match(await page.innerText('[data-door=today]'), /Keep going/);
    assert.equal(await page.evaluate(() => JSON.stringify(state.session?.items.map(i => [i.kind, i.id, i.text ?? i.n ?? '']))), items, 'the same questions are kept');
    await press('[data-door=today]'); await page.waitForSelector('.work');
    assert.equal(await where(), before, 'Today goes on at the very same question');
    await press('[data-do=home]'); await page.waitForSelector('.home');
  }
  // Today done: the cheer is on the page once, with the days in a row, and a door leaves no cheer behind
  await page.evaluate(() => { state.session = null; state.log.push({ date: today(), seconds: 600, done: true, kind: 'practice', day: 'reading' }); cheer = 'today'; won = ''; save(); render(); });
  assert.match(await page.innerText('.cheer'), /Today done!\s*\d+ days? in a row!/); assert.equal(await page.locator('.door').count(), 8);
  assert.match(await page.innerText('h1'), /You made it! Today is done\./); assert.doesNotMatch(await page.innerText('.home header'), /Keep going/);
  await t.layout('Today done'); await t.shot('today-done');
  await press('[data-door=maths]'); await press('[data-do=home]'); await page.waitForSelector('.home');
  assert.equal(await page.evaluate(() => cheer), null, 'a door leaves no cheer on the home page');
  assert.equal(await page.locator('.cheer').count(), 0);
  await t.close();
}

// The end of Today: the pair of this week, one more question, good news, and the line about the backup. And "I don't know yet" three times in "where to start"
async function childAlone(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved } = t, day = n => C.addDays(C.dateStr(new Date()), n), shot = async n => { if (process.env.ALONE) await page.screenshot({ path: path.join(process.env.ALONE, `${engine}-${size}-${n}.png`) }); };
  for (let n = 0; n < 40 && !await page.evaluate(() => state.session?.low); n++) { if (!n) await press('[data-do=start]'); const warm = await page.evaluate(() => { renderedAt = 0; return current().warm; }); if (warm) await t.step(true); else await page.tap('[data-do=unsure]'); }
  await page.waitForSelector('.resting'); assert.match(await page.innerText('.resting'), /Now some easier ones\. About \d+ more today\./); await t.layout('easier ones'); await shot('easier');
  await press('[data-do=restOver]'); assert.equal(await page.locator('.resting').count(), 0); await page.evaluate(() => { while (current().easy) { finish(true); } render(); }); assert.equal(await page.evaluate(() => current().level), 1);
  // Today of an older child: one sum left. It was wrong last week. The week begins on Monday, so last week is 7 days ago
  await t.edit("for (const k in s) delete s[k]; Object.assign(s, arg[0]); s.log.unshift({ date: arg[1], seconds: 600, done: true, kind: 'practice', day: 'reading' }); localStorage.removeItem('ai-tutor-backup');", [C.newState(), day(-20)]);
  await page.evaluate(d => { state.placement.done = true; const topic = SKILL_TOPIC.add2d2dCarry; localStorage.setItem('ai-tutor-missed', JSON.stringify({ [topic]: [{ date: d, ask: '38 + 24 = ?', said: '52', right: '62' }] }));
    startSession(state, today()); const s = state.session, one = (a, b) => ({ kind: 'math', id: 'add2d2dCarry', text: `${a} + ${b} = ?`, answer: a + b, hint: 'Add the tens, then the ones.' }); s.items = [one(27, 35), one(46, 28)]; stepShown = null; screen = 'work'; render(); }, day(-7));
  for (let n = 0; n < 2; n++) { await t.type(await t.solve()); await press('[data-do=check]'); await press('[data-do=next]'); }
  await page.waitForSelector('.weekly'); assert.match(await page.innerText('.then-now'), /Last week, this was hard\.\s+38 \+ 24 = \?\s+This week, you got this one!/); assert.ok(!(await page.innerText('.then-now')).includes('52')); await t.layout('this week'); await shot('weekly');
  assert.ok((await saved()).log.at(-1).done, 'Today is done already'); const before = (await saved()).math;
  await press('[data-do=weekGo]'); await t.type(await t.solve()); await press('[data-do=check]'); assert.match(await page.innerText('.verdict'), /right/); await press('[data-do=next]');
  await t.home('You made it! Today is done.', []); assert.match(await page.innerText('.grown'), /3 questions done\. All of them right!/); assert.ok(await page.locator('.grown li').count() >= 2); await shot('news');
  assert.deepEqual((await saved()).math, before, 'one more changes no record'); assert.equal((await saved()).log.at(-1).of, 2);
  // The backup: the button for grown-ups says a backup is due, and the parent page makes the file. The child stays on the home page
  assert.match(await page.innerText('.grownups'), /Backup due/); assert.equal(await page.locator('.door').count(), 8);
  await page.evaluate(() => { navigator.canShare = undefined; }); await t.openParent();
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('.remind button').tap()]); assert.match(file.suggestedFilename(), /^practice-backup-/);
  await page.waitForFunction(() => /已下载/.test(document.querySelector('.remind').innerText));
  await press('[data-do=home]'); await page.waitForSelector('.home'); assert.doesNotMatch(await page.innerText('.grownups'), /Backup due/, 'saved: the words are gone');
  await t.layout('saved from the parent page');
  // Five weeks later the friend is somewhere, and the place can be seen on the Today button
  await page.evaluate(s => localStorage.setItem('ai-tutor', s), JSON.stringify(pretendChild())); await page.reload(); await page.waitForSelector('.today .spot'); await page.waitForFunction(() => [...document.querySelectorAll('.today .spot img')].every(i => i.complete));
  const place = await page.evaluate(() => { const [scene, who] = document.querySelectorAll('.today .spot img'), r = scene.getBoundingClientRect(); return { n: TRIP.at(state), src: scene.getAttribute('src'), drawn: scene.naturalWidth > 0 && who.naturalWidth > 0, wide: r.width, high: r.height }; });
  assert.ok(place.n > 2 && place.drawn && place.wide > 200 && place.high > 100, JSON.stringify(place));
  await t.close();
}

// Spelling: words with the letters or, on some days, the pen. A sentence with the pen. Never both in one question
async function oneHand(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, saved } = t;
  for (const hand of ['pen', 'keys']) {
    await t.edit("for (const k in s) delete s[k]; Object.assign(s, newState()); s.placement.done = true; const word = id => ({ kind: 'word', id, last: true }); s.log = [{ date: arg[1], seconds: 0, done: false, kind: 'practice', door: 'listen' }]; s.session = { date: arg[1], door: 'listen', at: 0, kind: 'practice', pos: 0, more: true, hand: arg[0], items: [word('because'), word('friend'), { kind: 'dict', id: 'b9', marks: [null, null, null] }] };", [hand, C.dateStr(new Date())]);
    await press('[data-door=listen]'); const used = { word: new Set(), dict: new Set() }, seen = new Set();
    for (let n = 0; await page.locator('.work').count(); n++) {
      assert.ok(n < 60, 'it never ends');
      const q = await page.evaluate(() => { renderedAt = 0; return { id: current().id, kind: current().kind, tries: current().tries?.length ?? 0, ok: current().ok }; });
      if (await page.locator('.pad:not([data-fixed])').count()) used[q.kind].add('pen'); if (await page.locator('[data-letter]').count()) used[q.kind].add('keys');
      await t.layout(`${hand} ${q.id}`); seen.add(await page.locator('.work').getAttribute('class'));
      if (process.env.ALONE) await page.screenshot({ path: path.join(process.env.ALONE, `${engine}-${size}-${hand}-${n}.png`) });
      if (await page.locator('[data-tick]').count() && !await page.locator('[aria-pressed=true]').count()) for (const b of await page.locator('[data-tick]').all()) await b.tap();
      await t.step(q.id !== 'because' || q.ok === false); // the first word is wrong the first time
    }
    assert.deepEqual([[...used.word], [...used.dict]], [[hand], ['pen']]);
    const { words, dict, log } = await saved();
    assert.deepEqual([words.because.stage, words.friend?.stage, dict.records.b9.ok, log.at(-1).dict.marks], [0, hand === 'pen' ? undefined : 2, true, [true, true, true]], hand); // own look at a word written with the pen lights nothing
  }
  await t.close();
}

async function heroes(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press } = t, KEY = 'marble_island_run_save_v1';
  const chosen = () => page.getAttribute('[data-hero][aria-pressed=true]', 'data-hero');
  await page.evaluate(() => localStorage.removeItem('ai-tutor-hero')); await page.reload(); // the first time of all
  assert.deepEqual(await page.locator('.friends b').allInnerTexts(), ['SmartHog', 'Rosebud', 'Lucy', 'Eggyman']); assert.equal(await page.locator('.door').count(), 0); await t.layout('pick a friend');
  assert.ok(await page.evaluate(() => [...document.querySelectorAll('.friends button')].every(b => { const r = b.getBoundingClientRect(); return r.bottom <= innerHeight && r.width > 150 && r.height > 150; })));
  await page.tap('[data-hero=lucy]'); await t.home('Hello!'); assert.equal(await chosen(), 'lucy'); assert.match(await page.innerText('.home header'), /I am Lucy/); await page.reload(); assert.equal(await chosen(), 'lucy', 'asked only once');
  await page.evaluate(() => localStorage.removeItem('ai-tutor-hero')); await page.reload();
  for (const [raw, want] of [['{"heroId":"marble","coins":5}', 'marble'], ['{"heroId":"lucy"}', 'lucy'], ['{oops', null], ['null', null], ['7', null], ['{"heroId":"constructor"}', null], ['{"heroId":["x"]}', null], ['{"heroId":"rosebud","xp":3}', 'rosebud']]) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, raw]); await page.reload();
    if (want) assert.equal(await chosen(), want, raw); else assert.equal(await page.locator('.friends').count(), 1, `${raw}: nobody was picked yet`);
    assert.equal(await page.evaluate(k => localStorage.getItem(k), KEY), raw);
  }
  await page.tap('[data-hero=marble]'); await page.reload();
  assert.equal(await chosen(), 'marble', 'own choice wins and is remembered');
  assert.equal(await page.evaluate(() => localStorage.getItem('ai-tutor-hero')), 'marble');

  // Check-up: right and wrong look the same
  const roads = await page.evaluate(() => [true, false].map(ok => {
    state = newState(); startSession(state, today()); stepShown = null; screen = 'work'; render();
    finish(ok); render();
    return app.querySelector('.road').outerHTML + document.getAnimations().map(a => a.animationName);
  }));
  assert.equal(roads[0], roads[1]);
  assert.match(roads[0], /walk/); assert.doesNotMatch(roads[0], /hop/);

  // Practice: a step for right and for wrong, a hop only for right, all of it short
  const play = () => page.evaluate(() => [true, false].map(ok => {
    state = newState(); state.placement.done = true; startSession(state, today()); state.session.items.splice(0, 9, { kind: 'math', id: 'add20', text: '8 + 5 = ?', answer: 13, hint: '8 + 2 = 10' }); stepShown = null; screen = 'work'; render();
    const at = () => +app.querySelector('.hero').style.getPropertyValue('--at'), from = at();
    current().given = 0; answer(ok); render();
    const moves = document.getAnimations();
    return { step: at() - from, names: moves.map(a => a.animationName).join(' '), longest: Math.max(0, ...moves.map(a => a.effect.getComputedTiming().endTime)) };
  }));
  const [right, wrong] = await play();
  assert.ok(right.step > 0 && right.step === wrong.step);
  assert.deepEqual([right.names, wrong.names], ['walk hop', 'walk']);
  assert.ok(right.longest <= 1000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const still = await play();
  assert.deepEqual(still.map(s => s.names), ['', '']); assert.equal(still[0].step, right.step);

  // Nine islands in turn, and the home page fits on every one, with every friend
  const seen = await page.evaluate(() => Array.from({ length: 10 }, (_, n) => { state.log = Array(n).fill({ done: true }); return island(); }));
  assert.equal(new Set(seen).size, 9); assert.equal(seen[9], seen[0]);
  for (const id of ['smarthog', 'rosebud', 'lucy', 'marble']) for (let n = 0; n < 9; n++) {
    await page.evaluate(async ([id, n]) => { hero = id; state = newState(); state.log = Array(n).fill({ done: true, date: today(), door: 'maths' }); cheer = [null, 'today', 'check', 'door'][n % 4]; screen = 'start'; render(); await Promise.all([...document.images].map(i => i.decode())); }, [id, n]);
    await t.home(['Hello!', 'You made it! Today is done.', 'Good work!', 'Well done!'][n % 4], n ? ['maths'] : []);
  }
  assert.equal(await page.evaluate(k => localStorage.getItem(k), KEY), '{"heroId":"rosebud","xp":3}');
  await t.close();

  // First visit: pictures under 800 KB, one island only
  const first = await open(browser, engine, size, base), files = new Set();
  first.page.on('response', r => { if (r.url().endsWith('.webp')) files.add(path.basename(r.url())); });
  await first.page.reload(); await first.press('[data-do=start]'); await first.page.waitForSelector('.road');
  await first.page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  const bytes = [...files].reduce((n, f) => n + fs.statSync(path.join(root, 'art', f)).size, 0);
  assert.equal([...files].filter(f => f.startsWith('bg-')).length, 1); assert.ok(files.size >= 8 && bytes < 800000, `${[...files]} ${bytes}`);
  if (engine === 'webkit' && size === 'landscape') console.log(`first visit: ${files.size} pictures, ${bytes} bytes`);
  await first.close();
}

// The small lesson: all right, every kind of mistake, wrong in both rounds, stopping half way. Until its end a lesson leaves the stored records the same to the byte, and then it only adds its own line.
async function smallLesson(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, layout, shot } = t;
  // Without the note where a lesson was left: that is not in the records
  const stored = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => k !== 'ai-tutor-lessons-open').sort()));
  const count = sel => page.locator(sel).count(), hint = () => page.innerText('.hint');
  // By name only, which is quick. What is in the files is compared once, after watching.
  const last = () => page.evaluate(() => { const src = played.at(-1); return Object.keys(clips).find(id => src === clips[id] || src === clipFile(id)); });
  // Presses a button. The recording has to start before the tap is over.
  const tap = async (sel, id) => {
    assert.ok(await page.evaluate(sel => { const n = played.length; renderedAt = 0; document.querySelector(sel).click(); return played.length === n + 1; }, sel), 'sound straight from the tap ' + sel);
    if (id) assert.equal(await last(), id);
  };
  const step = async () => { const [, a, b] = (await page.innerText('.row.now')).match(/(\d+) − (\d+) =/).map(Number); return { from: a, to: a - b }; };
  const put = async (n, id) => { await t.type(n); await tap('[data-do=check]', id); };
  const begin = async () => { await page.evaluate(() => { localStorage.removeItem('ai-tutor-lessons-open'); lessonActions.lessons(); render(); }); await tap('[data-do=lesson]', 'lesson-watch-0'); };
  const watch = async () => { for (let i = 1; i < 5; i++) await tap('[data-do=next]', 'lesson-watch-' + i); await tap('[data-do=next]', 'lesson-step-0'); };
  const together = async () => {
    for (const say of ['lesson-step-1', 'lesson-step-2', 'lesson-right']) await put((await step()).to, say);
    await layout('together, right'); await tap('[data-do=next]');
  };
  const alone = async right => {
    assert.equal(await count('.hint, .line, .row'), 0, 'no help when alone');
    const n = await t.solve();
    if (right) { await put(n, 'lesson-right'); assert.equal(await page.innerText('.verdict'), 'Yes, that is right.'); }
    else { // a hint and the line with only the first jump, then a smaller one, then all three jumps and their sums
      await put(n + 1, 'lesson-close'); assert.match(await hint(), /^You are very close\./); await page.tap('[data-show-me]'); assert.match(await hint(), new RegExp(`^You wrote ${n + 1}\\. You are very close`));
      assert.deepEqual([await count('.line .jump'), await count('.row'), await count('.keys')], [1, 0, 1]); assert.ok(!(await page.innerText('.sum')).includes(`= ${n}`));
      await layout('alone, hint'); await shot('lesson-alone-hint');
      // Wrong for the second time: a smaller one first, in the system voice, with no recording of its own
      await t.type(n + 1); await page.locator('[data-do=check]').tap();
      assert.match(await page.innerText('.lesson'), /A smaller one first/); assert.equal(await count('.line'), 0);
      await layout('alone, smaller one'); await shot('lesson-alone-small');
      const tiny = await page.evaluate(() => taught.keep().small.q.want);
      await t.type(tiny); await page.locator('[data-do=check]').tap(); assert.match(await page.innerText('.verdict'), /Yes, that is right\./);
      await page.evaluate(() => { renderedAt = 0; }); await page.locator('[data-do=next]').tap(); assert.match(await hint(), /Count back in ones/);
      await put(n + 1, 'lesson-alone-wrong'); assert.deepEqual([await count('.line .jump'), await count('.row'), await count('.keys')], [3, 3, 0]);
      assert.ok((await page.innerText('.sum')).replace(/\s+/g, ' ').endsWith(`= ${n}`)); await shot('lesson-alone-told');
    }
    await layout('alone, answered'); await tap('[data-do=next]');
  };

  // A finger writes, then the pen, and a finger again: at once it is a palm, after 2 seconds it writes
  const penAndFinger = async () => {
    const box = await page.locator('.pad canvas').boundingBox();
    let ink = (await t.ink()).n;
    assert.equal(ink, 0);
    for (const [i, [type, wait, writes]] of [['touch', 2100, true], ['pen', 0, true], ['touch', 1900, false], ['touch', 200, true]].entries()) {
      await t.later(wait);
      await t.draw(type, [[0, 1, 2, 3].map(k => [box.x + 30 + k * 25, box.y + box.height * (i + 1) / 5 + k * 2])]);
      const { n } = await t.ink();
      assert.ok(writes ? n > ink + 100 : n === ink, `line ${i + 1}, ${type}: ${ink} to ${n}`);
      ink = n;
    }
    assert.equal(await page.evaluate(() => canvases.size), 1, 'one canvas for the whole visit');
  };

  // A practice from another day, half done, and SmartHog's own record. Any save would change this text.
  await page.evaluate(() => {
    const s = newState(); s.placement.done = true; startSession(s, '2026-01-02'); s.session.pos = 2; s.math.add20 = { stage: 1, due: '2026-01-05' }; s.trip = 0; // the home page would write it down
    localStorage.setItem('ai-tutor', JSON.stringify(s, null, 1)); localStorage.setItem('marble_island_run_save_v1', '{"heroId":"rosebud", "xp":3}');
  });
  await page.reload();
  let before = await stored();
  const same = async where => assert.equal(await stored(), before, 'records changed: ' + where), rest = () => page.evaluate(() => JSON.stringify({ ...state, lessons: null })), others = await rest(), own = [];
  const finished = async (right, of) => {
    own.push({ id: 'sub2d', date: C.dateStr(new Date()), right, of, ...(right === of && { passed: true }) });
    assert.deepEqual((await t.saved()).lessons, own); assert.equal(await rest(), others, 'only the lesson was added');
    assert.equal(await page.evaluate(() => JSON.stringify({ ...JSON.parse(localStorage.getItem('ai-tutor')), lessons: null })), others);
    assert.equal(await page.evaluate(() => localStorage.getItem('marble_island_run_save_v1')), '{"heroId":"rosebud", "xp":3}');
    before = await stored();
  };
  await t.openParent();
  { const says = await page.innerText('.block.lessons'); assert.match(says, /还没有上过[^]*还没做过的有 \d+ 样/); assert.doesNotMatch(says, /问孩子/); } // what to ask is only written for a lesson that was done, so the page stays short; after the lesson it is checked in lessonsDoor below
  assert.equal(await count('[data-do=lesson]'), 0); await layout('parent with the lesson');
  await press('[data-do=home]'); await press('[data-door=lessons]'); await layout('one card'); await same('looking at the cards');

  // 1. Watch: one jump for every tap
  await tap('[data-do=lesson]', 'lesson-watch-0');
  for (const [i, words] of ['Watch the line.', '54 − 20 = 34', '34 − 4 = 30', '30 − 4 = 26', '54 − 28 = 26'].entries()) {
    if (i) await tap('[data-do=next]', 'lesson-watch-' + i);
    assert.equal(await page.innerText('.says'), words); assert.equal(await count('.line .jump'), Math.min(i, 3));
    if (i === 1) { assert.ok(await count('.fresh')); await tap('[data-do=again]', 'lesson-watch-1'); assert.equal(await count('.fresh'), 0, 'hearing it again does not jump again'); }
    await shot('lesson-1-watch-' + i);
  }
  await tap('[data-do=next]', 'lesson-step-0');

  assert.deepEqual((await t.heard()).map(x => x.replace('ahead ', '')), [0, 1, 1, 2, 3, 4].map(i => 'lesson-watch-' + i).concat('lesson-step-0'));

  // 2. Together: every kind of mistake. Neither the hint nor the line gives the answer before the third.
  await shot('lesson-2-together');
  const hidden = async to => { const text = await hint() + ' ' + await page.locator('.line').textContent(); assert.ok(!(text.replace(/− \d+/g, ' ').match(/\d+/g) || []).includes(String(to)), text); };
  let s = await step();
  await put(s.from + 5, 'lesson-up'); assert.match(await hint(), /^Take away goes down\. Try again\./); await page.tap('[data-show-me]'); assert.match(await hint(), new RegExp(`^You wrote ${s.from + 5}\\. That number went up`)); await hidden(s.to);
  await shot('lesson-3-hint');
  await put(s.to - 1, 'lesson-line-tens'); await hidden(s.to); assert.ok((await page.locator('.line').textContent()).includes('?'));
  await put(s.to, 'lesson-step-1'); s = await step();
  await put(s.to + 1, s.to + 1 > s.from ? 'lesson-up' : 'lesson-close'); await hidden(s.to);
  await put(1, 'lesson-line-ones'); await hidden(s.to);
  await shot('lesson-4-line');
  await put(1, 'lesson-told'); assert.match((await page.innerText('.row.now')).replace(/\s+/g, ' '), new RegExp(`= ${s.to}$`));
  assert.equal(await count('.keys'), 0);
  await shot('lesson-5-told');
  await tap('[data-do=next]', 'lesson-step-2'); s = await step();
  await put(2, 'lesson-other'); await hidden(s.to);
  await put(2, 'lesson-line-ones'); await layout('last step, line');
  await put(s.to, 'lesson-right'); assert.equal(await count('.line .jump'), 3);
  await shot('lesson-6-right');
  await tap('[data-do=next]', 'lesson-step-0');
  await together(); assert.equal(await last(), 'lesson-alone');
  await same('together');

  // 3. Alone, with the writing box. 4. The end.
  const [, a, b] = (await page.innerText('.sum')).match(/(\d+) − (\d+)/);
  await t.write(`${a} − ${b}`); assert.ok((await t.ink()).n > 300);
  await tap('[data-do=again]', 'lesson-alone'); assert.ok((await t.ink()).n > 300, 'hearing it again keeps the writing');
  await shot('lesson-7-alone');
  await page.tap('[data-pad=clear]'); await penAndFinger();
  await alone(true); assert.equal(await last(), 'lesson-alone-next'); assert.equal((await t.ink()).n, 0);
  await penAndFinger();
  await alone(true); assert.equal(await last(), 'lesson-end');
  assert.match(await page.innerText('.card'), /All done for today\.\s+Tell a grown-up how you did it\./);
  await shot('lesson-8-end'); await finished(2, 2);
  await press('[data-do=home]'); await t.home('Well done!', ['lessons']); await same('home again');

  // One wrong: one more together and two more alone. Then both ways to end.
  for (const [second, end] of [[true, 'lesson-end'], [false, 'lesson-end-soon']]) {
    await begin(); await watch(); await together(); await together();
    await alone(false); await alone(true); assert.equal(await last(), 'lesson-again');
    await together(); assert.equal(await last(), 'lesson-alone');
    await alone(second); await alone(second); assert.equal(await last(), end);
    await layout(end); await finished(second ? 3 : 1, 4);
  }
  assert.match(await page.innerText('.card'), /That is enough for today/); await same('both rounds wrong');

  // Stop at every part: silent, back at the start page, and the old practice is still there
  for (const way of [[], [watch], [watch, together, together]]) {
    await begin(); for (const go of way) await go();
    await press('[data-do=home]');
    assert.equal(await page.innerText('h1'), 'Hello!'); assert.equal(await page.evaluate(() => fakeAudio.paused), true);
    await same('stopped after ' + way.length);
  }
  await page.waitForTimeout(1100); await same('later'); // the practice clock ticks every second
  await page.reload(); await same('reloaded');
  // The closed page was at the questions done alone, and there it goes on
  await press('[data-door=lessons]'); assert.match(await page.innerText('[data-lesson=sub2d]'), /Keep going/); await press('[data-lesson=sub2d]'); assert.equal(await page.evaluate(() => lesson.part), 'alone'); await same('back again'); if (await page.locator('[data-do=next]').count()) { await page.evaluate(() => { renderedAt = 0; }); await page.locator('[data-do=next]').tap(); } await press('[data-do=home]');

  // Less movement: nothing is animated, the jump is just there
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await begin(); await tap('[data-do=next]');
  assert.deepEqual(await page.evaluate(() => [document.getAnimations().length, document.querySelectorAll('.line .jump').length]), [0, 1]);

  // Every shape of the line: numbers large enough and never over each other, with and without the little jumps
  const crowded = await page.evaluate(() => {
    const out = [];
    // The line looks at the ones and at how many tens go, so one sum for each pair of ones, with the most tens
    const sums = Object.values(Object.fromEntries(LESSON_SUMS.map(([a, b]) => [`${a % 10} ${b % 10}`, [a, b]])));
    for (const [a, b] of sums) for (const [step, misses] of [[0, 2], [1, 2], [2, 2], [3, 0]]) {
      Object.assign(lesson, { part: 'together', sum: lessonSum(a, b), step, misses, given: 99, say: 'lesson-up' }); render();
      const boxes = [...document.querySelectorAll('.line text')].map(x => x.getBoundingClientRect()), svg = document.querySelector('.line');
      if (boxes.some((p, i) => p.left < 0 || boxes.slice(i + 1).some(q => p.left < q.right + 4 && q.left < p.right + 4 && p.top < q.bottom - 6 && q.top < p.bottom - 6))) out.push(`${a} ${b} ${step}`);
      if (32 * svg.getScreenCTM().a < 26) out.push(`small ${a} ${b}`);
      if (document.scrollingElement.scrollHeight > innerHeight) out.push(`tall ${a} ${b} ${step}`);
    }
    return out;
  });
  assert.deepEqual(crowded, []);

  // No recording: the system voice reads the same line. No voice at all: the words are on the screen.
  await begin(); await page.evaluate(() => { audioMode = 'refuse'; spoken.length = 0; }); await press('[data-do=next]');
  await page.waitForFunction(() => spoken.length === 1);
  assert.match((await page.evaluate(() => spoken))[0], /^First, take away the tens\. Fifty-four/);
  await same('all of it');
  await t.close();
  const q = await open(browser, engine, size, base, []);
  await q.page.evaluate(() => { audioMode = 'refuse'; screen = 'lessons'; render(); });
  await q.press('[data-do=lesson]'); await q.page.waitForSelector('.warn');
  for (let i = 0; i < 5; i++) { assert.ok((await q.page.innerText('.show')).includes(await q.page.evaluate(() => LESSON_LINES[lesson.say]))); await q.layout('lesson, no voice ' + i); await q.press('[data-do=next]'); await q.page.waitForTimeout(50); }
  assert.deepEqual(await q.page.evaluate(() => Object.keys(localStorage).filter(k => !['ai-tutor-hero', 'ai-tutor-kept'].includes(k))), ['ai-tutor-lessons-open']);
  await q.close();
}

// The Lessons door: one card or many, the card that can help first, ticks, and the parent page.
async function lessonsDoor(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, layout, shot } = t, day = n => C.addDays(C.dateStr(new Date()), n);
  const cards = () => page.locator('.lesson-cards b').allInnerTexts(), badge = () => page.locator('[data-door=lessons] .help').count(), said = () => page.locator('.lesson-cards em').allInnerTexts();
  const whole = () => page.evaluate(() => { const bad = [...document.querySelectorAll('.lessons button, .lessons h1')].filter(b => { const r = b.getBoundingClientRect(); return r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth; }); return bad.map(b => b.textContent); });
  const slips = [-3, -1].map(n => ({ date: day(n), seconds: 300, done: true, kind: 'practice', day: 'language', sums: ['sub2d2dBorrow'] })).concat({ date: day(0), seconds: 300, done: true, kind: 'practice', day: 'language' }); // Today is done: the mark waits for that
  await t.home('Hello!', []); assert.equal(await badge(), 0);
  await press('[data-door=lessons]'); assert.deepEqual([(await cards()).length, await said(), await whole()], [8, [], []]); await shot('lessons-1-cards');
  for (let n = await page.evaluate(() => Math.ceil(LESSONS.filter(l => subjectOfLesson(l) === 'maths').length / 8)); n > 1; n--) { await press('[data-do=lessonMore]'); assert.deepEqual(await whole(), []); await layout(`cards, ${n}`); }
  assert.equal(await page.locator('[data-do=lessonMore]:disabled').count(), 1);
  await page.evaluate(() => { window.two = LESSONS.splice(1); render(); }); assert.deepEqual([(await cards()).length, await whole()], [1, []]); await shot('lessons-2-only-one');
  await page.evaluate(() => { LESSONS.push(...two); });
  await press('[data-do=home]'); await t.home('Hello!', []);

  // Wrong on two days: a small mark on the door, and that card first
  await t.edit('s.placement.done = true; s.log = arg;', slips); const log = JSON.stringify((await t.saved()).log);
  await page.evaluate(() => { LESSONS.push(LESSONS.shift()); }); // so that it has a place to come from
  assert.equal(await badge(), 1); await t.home('Hello!', []); await shot('lessons-3-door');
  await press('[data-door=lessons]'); assert.deepEqual([(await cards())[0], await said(), await whole()], ['Take away big numbers', ['This one can help you.'], []]);
  await shot('lessons-4-help');

  // Half way: Stop, then a closed page. The records stay as they were, the mark is still there, and it goes on where it was
  for (const leave of [() => press('[data-do=home]'), () => page.reload()]) {
    await press('[data-lesson=sub2d]'); while (await page.evaluate(() => lesson.part) === 'watch') await press('[data-do=next]'); assert.equal(await page.evaluate(() => lesson.part), 'together');
    await leave(); await t.home('Hello!', []); assert.equal(await badge(), 1); assert.deepEqual((await t.saved()).lessons ?? [], []); await press('[data-door=lessons]');
  }
  // To the end: the mark is gone, the card has a tick and can be taken again
  await press('[data-lesson=sub2d]');
  while (!await page.evaluate(() => taught.result())) {
    const n = await page.evaluate(() => { renderedAt = 0; return !app.querySelector('.keys') ? null : lesson.part === 'alone' ? lesson.sum.answer : lesson.sum.steps[lesson.step].to; });
    if (n === null) await page.tap('[data-do=next]'); else { await t.type(n); await page.tap('[data-do=check]'); }
  }
  await press('[data-do=home]'); await t.home('Well done!', ['lessons']); assert.equal(await badge(), 0);
  const after = await t.saved(); assert.deepEqual(after.lessons, [{ id: 'sub2d', date: day(0), right: 2, of: 2, passed: true }]); assert.equal(JSON.stringify(after.log), log);
  await press('[data-door=lessons]'); assert.deepEqual([await said(), await page.locator('.lesson-cards i').count()], [[], 1]); await shot('lessons-5-done');
  await press('[data-lesson=sub2d]'); assert.equal(await page.evaluate(() => lesson.part), 'watch'); await press('[data-do=home]');
  await t.openParent(); assert.match(await page.innerText('.block.lessons'), /上过 1 节[^]*两位数减法（退位）\s*2 \/ 2 题[^]*问孩子/); assert.ok(!/小课/.test(await page.innerText('.block.maths')));
  assert.ok(await page.evaluate(() => [...new Set([...document.querySelectorAll('.block')].map(b => b.parentElement))].every(box => new Set([...box.querySelectorAll(':scope > .block > summary')].map(x => x.getBoundingClientRect().left)).size === 1)), 'all folds of one level line up');
  await layout('parent page with a lesson');
  await page.locator('.block.lessons').scrollIntoViewIfNeeded(); await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = d.dataset.block === 'lessons'; })); await shot('lessons-6-parent');

  // The backup has it, a backup from before works, and after 7 days the mark is gone
  const backup = await page.evaluate(() => exportBackup(state)); assert.deepEqual(JSON.parse(backup).lessons, after.lessons);
  await t.edit('for (const k in s) delete s[k]; Object.assign(s, arg);', (({ lessons, ...old }) => old)(JSON.parse(backup))); assert.deepEqual(await page.evaluate(() => state.lessons), []); assert.equal(await badge(), 1);
  await t.edit('s.log.forEach((e, i) => { e.date = arg[i]; });', [day(-9), day(-7)]); assert.equal(await badge(), 0);
  await t.close();
}

// The lessons with things to move: every step right, then every step wrong three times. What is on the screen is all this check goes by.
// The lessons made of steps: all right, wrong three times at every step, left half way, by hand, and without a voice
// Without the stand-ins: the page makes no sound in a test, and does read aloud when it is not one (counted by quiet.js, not heard)
async function silent(browser, engine, size, base) {
  for (const test of [true, false]) {
    const page = await browser.newPage({ viewport: SIZES[size], hasTouch: true });
    if (!test) await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { value: false }));
    await page.goto(base); await page.waitForFunction(() => { try { return !!state; } catch { return false; } });
    assert.equal(await page.evaluate(() => navigator.webdriver), test);
    await page.evaluate(() => { readAloud({ kind: 'lesson', id: 'lesson-end' }); say(['one'], 1); });
    const { spoken, played, voices } = await page.evaluate(() => ({ ...hushed, voices: !!voice() }));
    assert.deepEqual([played, spoken], test ? [0, 0] : [1, voices ? 1 : 0]);
    await page.context().close();
  }
}

// The lessons made of steps, on the pages that need the most room: most rows, blocks and coins, longest words, with and without a voice
async function tallSteps(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page } = t, bad = [];
  const cases = await page.evaluate(tall => {
    window.show = one => { taught = LESSONS.find(l => l.id === one.id); taught.start(); const l = Object.assign(taught.now(), structuredClone(one.l)); l[one.l.part] = [one.p]; noVoice = one.mute; typed = ''; strokes = []; screen = 'lesson'; render(); };
    const out = [];
    for (const [id, { together, alone, works }] of Object.entries(tall)) for (const [part, list] of Object.entries({ together, alone })) for (const p of list) {
      const lesson = LESSONS.find(l => l.id === id), work = part === 'together' ? lesson.begin(p) : null, steps = part === 'together' ? lesson.steps(p) : [lesson.alone(p)];
      steps.forEach((step, i) => {
        const add = (say, more = {}) => { for (const mute of [false, true]) out.push({ id, p, mute, l: { part, index: 0, step: i, misses: 0, done: false, told: false, given: null, yes: part === 'together' && i > 0, work, say, ...more } }); };
        if (step.hand) add(step.say);
        const help = w => typeof step.help === 'function' ? step.help(w) : step.help;
        if (step.hand) for (const w of (works[step.say] ?? []).map(w => ({ ...work, ...w }))) { if (step.ok(w)) continue; add(step.wrong(w), { misses: 1, work: w }); add(help(w), { misses: 2, work: w }); }
        else for (const w of [{}, ...works[step.say] ?? []].map(w => work && { ...work, ...w })) {
          add(step.say, { work: w });
          const said = {}; for (let n = 0; n < 1000; n++) if (n !== step.want) said[step.wrong(n, w)] = n; // the last one is the longest
          for (const [say, given] of Object.entries(said)) add(say, { misses: 1, given, work: w });
          add(help(w), { misses: 2, given: 999, work: w });
          add(step.told, { misses: 3, done: true, told: true, given: 999, work: w });
        }
        step.solve?.(work);
        add(step.right ?? `${id}-right`, { done: true, work }); if (step.hand) add(step.told, { misses: 3, done: true, told: true, work });
        if (i < steps.length - 1) step.after?.(work);
      });
    }
    return structuredClone(out);
  }, TALL);
  for (const one of cases) {
    await page.evaluate(one => show(one), one);
    await t.layout(`${one.id} ${one.l.say} ${JSON.stringify(one.p)}${one.mute ? ' no voice' : ''}`).catch(e => bad.push(`${one.id} ${one.l.say} ${JSON.stringify(one.p)}${one.mute ? ' no voice' : ''} ${JSON.stringify(e.actual ?? e.message)}`));
  }
  assert.ok(cases.length > 200); assert.deepEqual(bad.slice(0, 30), [], `${bad.length} of ${cases.length}`);
  await t.close();
}

async function stepLessons(browser, engine, size, base, voices = AU) {
  const t = await open(browser, engine, size, base, voices), { page, press } = t, bad = [], today = C.dateStr(new Date());
  const tap = async sel => { await page.evaluate(() => { renderedAt = 0; }); await page.locator(sel).first().tap(); }, count = sel => page.locator(sel).count();
  const look = async where => t.layout(where).catch(e => bad.push(`${where} ${JSON.stringify(e.actual ?? e.message)}`));
  const now = () => page.evaluate(() => { const l = taught.now(), step = stepOf(taught, l); return { part: l.part, say: l.say, done: l.done, alone: l.alone.length, hand: step?.hand, want: step?.want, p: questionOf(l), work: l.work }; });
  const write = async n => { if (await count('[data-digit]')) for (const d of String(n)) await tap(`[data-digit="${d}"]`); else await t.type(n); };
  // What the child does with its hands at each step
  const hands = {
    'place-step-build': async ({ p }) => { for (const k of ['h', 't', 'o']) for (let i = 0; i < p[k]; i++) await tap(`[data-take=${k}]`); },
    'place-step-ones': async () => { for (let i = 0; i < 10; i++) await tap(`[data-cell="${i}"]`); },
    'place-step-digits': async ({ p }) => { for (const [d, k] of [[p.h + 1, 'h'], [0, 't'], [p.o, 'o']]) { await tap(`[data-take="${d}"]`); await tap(`[data-drop=${k}]`); } },
    'times-step-build': ({ p }) => tap(`[data-cell="${p.r - 1},${p.c - 1}"]`),
    'times-step-cut': () => tap('[data-cell="5"]'),
    'pay-step-exact': ({ p }) => coins(p.price, [200, 100, 50, 20, 10]),
    'pay-step-cents': ({ p }) => coins(100 - p.price % 100, [50, 20, 10]),
    'pay-step-dollars': ({ p }) => coins(p.paid - Math.ceil(p.price / 100) * 100, [500, 200, 100]),
  };
  hands['place-step-tens'] = hands['place-step-ones']; hands['pay-step-next'] = hands['pay-step-cents'];
  const coins = async (left, kinds) => { for (const k of kinds) for (; left >= k; left -= k) await tap(`[data-take="${k}"]`); };
  const slip = async () => { if (await count('[data-do=check]:disabled')) await tap(await count('[data-cell]') ? '[data-cell]' : '[data-take]'); if (await count('[data-do=check]:disabled')) await tap('[data-drop=t]'); };
  const doors = async id => { await press('[data-door=lessons]'); await press(`[data-lesson=${id}]`); };
  const onePage = async right => {
    const at = await now();
    if (right && ['place-step-digits', 'times-step-top', 'pay-step-dollars'].includes(at.say)) await t.shot(`lesson-${at.say}`);
    if (await count('[data-do=next]')) return tap('[data-do=next]');
    if (!at.hand) await write(right ? at.want : String(at.want).length === 3 ? 999 : 1); else if (right) await hands[at.say](at); else await slip();
    await tap('[data-do=check]');
  };
  for (const id of ['place', 'times', 'pay']) for (const right of voices.length ? [true, false] : [false]) {
    await doors(id);
    for (let n = 0; !await count('.end:not(.lesson-cover)'); n++) { assert.ok(n < 90, `${id} never ends`); await look(`${id} ${right ? 'right' : 'wrong'} ${(await now()).say}`); await onePage(right); }
    await look(`${id} end`); const of = (await now()).alone;
    assert.deepEqual((await t.saved()).lessons.at(-1), { id, date: today, right: right ? of : 0, of, ...(right && { passed: true }) }, id);
    await press('[data-do=home]'); await t.home('Well done!', ['lessons']);
  }
  if (!voices.length) { assert.deepEqual(bad.slice(0, 12), [], `${bad.length}`); return t.close(); }
  await stepLessons(browser, engine, size, base, []);
  const kept = (await t.saved()).lessons.length;
  // Left half way, by Stop and by closing the page: nothing goes into the records, and it goes on where it was
  for (const id of ['place', 'times', 'pay']) for (const leave of [() => press('[data-do=home]'), () => page.reload()]) {
    await doors(id); while ((await now()).part !== 'alone') await onePage(true);
    await leave(); assert.equal((await t.saved()).lessons.length, kept); await doors(id); assert.equal((await now()).part, 'alone'); if (await count('[data-do=next]')) await tap('[data-do=next]'); await press('[data-do=home]');
  }
  // With a finger, a pen and a mouse: dragged to its place, and slid over the dots
  const middle = async sel => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const start = async id => { await page.evaluate(() => localStorage.removeItem('ai-tutor-lessons-open')); await doors(id); while ((await now()).part === 'watch') await tap('[data-do=next]'); };
  for (const how of ['touch', 'pen', 'mouse']) {
    await start('place'); const from = await middle('[data-take=h]'), to = await middle('[data-drop=t]'); // it goes to its own place
    await t.draw(how, [[from, [from[0] - 30, from[1] + 20], to]]);
    await page.waitForFunction(() => taught.now().work.h === 1, null, { timeout: 5000 }); assert.equal(await count('.drag-ghost'), 0); await press('[data-do=home]');
    await start('times'); await t.draw(how, [[await middle('[data-cell="0,0"]'), await middle('[data-cell="1,1"]'), await middle('[data-cell="2,3"]')]]);
    await page.waitForFunction(() => document.querySelectorAll('[data-cell].on').length === 12, null, { timeout: 5000 }); await press('[data-do=home]');
    await start('pay'); await t.draw(how, [[await middle('[data-take="50"]'), await middle('.pay-counter')]]);
    await page.waitForFunction(() => taught.now().work.on.join() === '50', null, { timeout: 5000 });
    await page.waitForTimeout(100); // a click right after dragging belongs to the dragging
    await tap('.pay-counter [data-drop="0"]'); assert.deepEqual((await now()).work.on, []); await press('[data-do=home]');
  }
  assert.deepEqual(bad.slice(0, 12), [], `${bad.length}`);
  await t.close();
}

async function movingLessons(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press } = t, bad = [];
  const tap = async sel => { await page.evaluate(() => { renderedAt = 0; }); await page.locator(sel).first().tap(); }, count = sel => page.locator(sel).count();
  const look = async where => t.layout(where).catch(e => bad.push(`${where} ${JSON.stringify(e.actual ?? e.message)}`));
  for (const id of ['bar', 'share']) for (const right of [true, false]) {
    await press('[data-door=lessons]'); await press(`[data-lesson=${id}]`);
    for (let n = 0; !await count('.end:not(.lesson-cover)'); n++) {
      assert.ok(n < 150, `${id} never ends`);
      const where = `${id} ${right ? 'right' : 'wrong'} ${await page.evaluate(() => taught.sayId())}`; await look(where);
      if (await count('[data-do=next]')) { await tap('[data-do=next]'); continue; }
      const text = (await page.innerText('.bar-story, .share-title')).replace(/\s+/g, ' ');
      if (await count('[data-bar-size]')) await tap(`[data-bar-size=${/fewer/.test(text) === right ? 'shorter' : 'longer'}]`);
      else if (await count('[data-bar-chip]:disabled')) {} // still where they were put the last time
      else if (await count('[data-bar-chip]')) for (const [chip, slot] of right ? [['a', 'top'], ['d', 'gap'], ['q', 'bottom']] : [['a', 'top'], ['q', 'gap'], ['d', 'bottom']]) { await tap(`[data-bar-chip=${chip}]`); await tap(`[data-bar-slot=${slot}]`); }
      else if (await count('[data-pick]')) { const all = await page.locator('[data-pick]').allInnerTexts(), sign = /fewer/.test(text) ? '−' : '+'; await tap(`[data-pick="${all.findIndex(x => x.startsWith('Find') && x.includes(sign) === right)}"]`); }
      else if (await count('[data-share-plate]')) {
        const [, each] = text.match(/ is (\d+)/) ?? [], plates = await count('.share-plate'), all = text.match(/of (\d+)/)?.[1];
        await tap('[data-share-reset]');
        if (right) for (let i = each ? 1 : 0; i < plates; i++) for (let k = 0; k < (each ?? all / plates); k++) await tap(`[data-share-plate="${i}"]`);
      } else { // a number, worked out from the words
        const [x, y] = text.match(/\d+/g).map(Number), parts = { half: 2, third: 3, quarter: 4 }[text.match(/half|third|quarter/)?.[0]], b = /fewer/.test(text) ? x - y : x + y;
        const want = id === 'share' ? / is /.test(text) ? x * parts : x / parts : /Altogether/.test(await page.innerText('.row.now')) ? x + b : b;
        await t.type(right ? want : 1);
      }
      await tap('[data-do=check]');
    }
    await look(`${id} end`);
    assert.deepEqual((await t.saved()).lessons.at(-1), { id, date: C.dateStr(new Date()), right: right ? 3 : 0, of: 3, ...(right && { passed: true }) }, id);
    await press('[data-do=home]'); await t.home('Well done!', ['lessons']);
  }
  // A piece can be dragged too, and leaving in the middle of it breaks nothing
  await press('[data-door=lessons]'); await press('[data-lesson=share]'); while (await count('[data-do=next]')) await tap('[data-do=next]');
  const middle = async sel => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const pieces = await count('[data-share-token]'), from = await middle('[data-share-token]'), to = await middle('[data-share-plate="1"]');
  await t.draw('touch', [[from, [from[0] + 20, from[1] + 20], to]]);
  await page.waitForFunction(n => document.querySelectorAll('[data-share-token]').length === n - 1, pieces, { timeout: 5000 }); assert.equal(await count('[data-share-plate="1"] .share-icon'), 1);
  await press('[data-do=home]'); await t.home('Hello!'); assert.equal(await count('.drag-ghost'), 0);
  assert.deepEqual(bad.slice(0, 12), [], `${bad.length}`);
  await t.close();
}

// ---------- The Writing door ----------
// Everything on this iPad that is not about writing, as text, to see that nothing of it changes
const others = page => page.evaluate(() => { const { writing, log, topics, session, parked, trip, ...s } = state, { [PLANNING]: _, ...t } = topics; return JSON.stringify([s, t, log.filter(e => e.door !== 'write')]); });
const inStore = page => page.evaluate(async () => Object.fromEntries((await inkStore('readonly', s => s.getAll())).map(r => [r.name, r.lines.length])));
const written = page => page.waitForFunction(() => !saving && !unsaved.size);
// Taps without the wait for a double tap; that wait has its own check
const quick = t => ({ ...t, press: async sel => { await t.page.evaluate(() => { renderedAt = 0; }); await t.page.tap(sel); } });
// When the door has two things to pick from, the first one is taken. Then one of the best, if it is shown before the writing, and the paper of the drawing may take a moment to open
const openWritingDoor = async ({ page, press }, sel) => { await press('[data-door=write]'); if (await page.locator('.offers').count()) await press('.offers .go'); await page.waitForSelector(`${sel}, [data-do=bestSeen]`); if (await page.locator('[data-do=bestSeen]').count()) await press('[data-do=bestSeen]'); await page.waitForSelector(sel); };
// The little practice before a text. slip: a wrong tap in every question. The page is closed once in the middle
async function warmUp(t, slip) {
  const { page, press } = t;
  await openWritingDoor(t, '.drill'); await t.layout('practice, first card'); await press('[data-do=begin]');
  for (let i = 0; i < 4; i++) {
    const { parts, wrong } = await page.evaluate(() => { const q = drillQuestion(piece); return { parts: q.order?.length ?? 1, wrong: Number([...document.querySelectorAll('[data-do=try]')].map(b => b.dataset.n).sort().at(-1)) }; });
    await t.layout(`practice ${i}`); if (slip) { await press(`[data-do=try][data-n="${wrong}"]`); assert.match(await page.innerText('.says'), /^Not yet\. ./); await t.layout(`practice ${i}, again`); }
    for (let n = 0; n < parts; n++) await press(`[data-do=try][data-n="${n}"]`);
    assert.equal(await page.innerText('.verdict'), 'Yes, that is right.'); await t.layout(`practice ${i}, why`); if (i === 1) await t.shot('writing-0-practice');
    if (i === 2) { await page.reload(); await openWritingDoor(t, '.drill'); assert.match(await page.innerText('.count'), /^4 of 4/); } else await press('[data-do=nextAsk]');
  }
  await page.waitForSelector('.pad canvas'); await t.layout('practice, own sentence');
  await t.draw('pen', [await across(page, '.pad canvas')]); await press('[data-do=wrote]'); assert.match(await page.innerText('.says'), /Write a bit more first/);
  await t.write('we eat it');
  await press('[data-do=wrote]'); assert.match(await page.innerText('.says'), /one way to do it/); await t.layout('practice, one way'); await written(page);
  assert.deepEqual((await t.saved()).writing.at(-1).more.drill.got, Array(4).fill(!slip)); assert.deepEqual((await t.saved()).writing.at(-1).ink, []);
  await press('[data-do=warm]'); await page.waitForSelector('.look, .prompt'); await press('[data-do=home]');
}
// Step 1 and 2 up to the plan. slip: a wrong tap in both
async function toPlan(t, slip) {
  const { page, press } = t;
  await openWritingDoor(t, '.look'); await t.layout('writing, look');
  const n = await page.locator('.bit').count();
  for (let i = 0; i < n; i++) {
    assert.equal(await page.locator('[data-do=toOrder]').count(), 0, 'every sentence first');
    await press(`.bit[data-n="${i}"]`); assert.ok((await page.innerText('.tip')).length > 10); await t.layout(`writing, sentence ${i}`);
    if (!i) { await page.reload(); await openWritingDoor(t, '.look'); assert.equal((await t.saved()).writing.at(-1).seen.length, 1, 'goes on where it was left'); }
  }
  await t.shot('writing-1-look');
  await press('[data-do=toOrder]'); await t.layout('writing, order');
  const parts = await page.evaluate(() => unitOf(piece).model.length);
  if (slip) { for (const hint of [/^Not that one yet\. Look for/, /yellow/]) { await press(`[data-n="${parts - 1}"]`); assert.match(await page.innerText('.says'), hint); await t.layout('writing, wrong order'); } }
  for (let i = 0; i < parts; i++) await press(`[data-n="${i}"]`);
  await t.shot('writing-1-order');
  await press('[data-do=step]'); await t.home('Well done! Step 1 is done.'); assert.match(await stepOf(page), /Step 2 of 4/);
  await openWritingDoor(t, '.choose'); await t.layout('writing, choose');
  await press('[data-n="1"]'); await press('[data-do=back]'); await press('[data-n="0"]'); await t.layout('writing, choose 2'); await press('[data-n="0"]');
  if (await page.evaluate(() => unitOf(piece).own === 2)) { await page.waitForSelector('.boxes'); await t.layout('writing, plan'); return; } // nothing to pick any more
  const { good, bad, need } = await page.evaluate(() => { const all = choicesOf(piece).map((c, i) => [i, c.why]); return { good: all.filter(c => !c[1]).map(c => c[0]), bad: all.filter(c => c[1]).map(c => c[0]), need: picksNeeded(piece) }; });
  if (slip) {
    for (let i = 0; i < bad.length; i += need) { for (const b of bad.slice(i, i + need)) await press(`[data-n="${b}"]`); if (bad.length - i < need) await press(`[data-n="${good[0]}"]`); await press('[data-do=checkPicks]'); await t.layout('writing, wrong picks'); assert.equal(await page.locator('.cards small').count(), Math.min(need, bad.length - i), 'only the cards of this try say why'); if (!i) await t.shot('writing-2-pick'); }
  }
  for (const g of good.slice(0, need)) if (await page.getAttribute(`[data-n="${g}"]`, 'aria-pressed') !== 'true') await press(`[data-n="${g}"]`);
  await press('[data-do=checkPicks]'); await page.waitForSelector('.boxes'); await t.layout('writing, plan');
}
// Two short words in a box or on a line, up and down like letters. A straight line across is not writing
const wordsAt = async (page, sel, n = 0) => { const b = await page.locator(sel).boundingBox(); return [0, 1].map(w => Array.from({ length: 16 }, (_, i) => [b.x + 40 + w * 90 + i * 4, b.y + 25 + n * 30 + i % 2 * 18])); };
const across = async (page, sel, n = 0) => { const b = await page.locator(sel).boundingBox(); return Array.from({ length: 12 }, (_, i) => [b.x + 40 + i * 12, b.y + 25 + n * 30 + i * 2]); };
async function writingPlan(t) {
  const { page, press } = t;
  const grey = () => page.getAttribute('[data-ready]', 'aria-disabled'), empty = () => page.evaluate(() => [...document.querySelectorAll('.box.empty')].map(b => b.dataset.box));
  await page.evaluate(() => { clock = performance.now(); });
  assert.equal(await grey(), 'true');
  await t.write('eat inside', 'now');
  // The grey button shows which boxes are still empty. Writing in one takes its line away
  assert.deepEqual(await empty(), []); await page.evaluate(() => { renderedAt = 0; }); await page.locator('[data-ready]').tap({ force: true }); assert.deepEqual(await empty(), ['plan-1', 'plan-2', 'plan-3']); assert.match(await page.innerText('.nudge'), /still empty/); await t.layout('plan, empty boxes'); await t.shot('writing-2-empty');
  await t.draw('pen', [await across(page, '[data-box=plan-1]')]); assert.deepEqual(await empty(), ['plan-2', 'plan-3']); await press('[data-pad=undo]'); await t.later(2100); await t.draw('pen', [await across(page, '[data-box=plan-0]')]); await press('[data-pad=undo]'); await page.evaluate(() => { clock = performance.now(); });
  // A palm next to the pen does not open another box or leave a line. The pen goes on there without an extra tap.
  const lines = () => page.evaluate(() => [pageAt, strokes.length]), first = await lines();
  await t.draw('touch', [await across(page, '[data-box=plan-1]')]); assert.deepEqual(await lines(), first);
  for (const i of [1, 2, 3]) { await t.draw('pen', await wordsAt(page, `[data-box=plan-${i}]`)); assert.deepEqual(await lines(), [`plan-${i}`, 2]); }
  await press('[data-pad=undo]'); await press('[data-pad=undo]'); assert.equal(await grey(), 'true', 'an empty box is not ready');
  await written(page); await page.reload(); await openWritingDoor(t, '.boxes');
  assert.deepEqual(await lines(), ['plan-3', 0], 'goes on in the box that is empty'); assert.equal((await inStore(page))['plan-0'], first[1]);
  await t.later(2100); await t.draw('touch', await wordsAt(page, '[data-box=plan-3]')); assert.deepEqual(await lines(), ['plan-3', 2], 'a finger can write');
  await t.shot('writing-2-plan');
  await press('[data-do=step]'); await t.home('Well done! Step 2 is done.');
}
// From nothing, or after many days of practice: a whole text in four sittings, closing the page again and again
// Step 4 from any place to its end: marks with the pen or taps on the sentences, the two samples, and one sentence written again
async function teacher(t, name) {
  const { page, press } = t, there = sel => page.locator(sel).count(), seen = t.seen ??= new Set(); // the same screen with the same words is measured once
  for (let i = 0; !await there('[data-do=step]'); i++) {
    assert.ok(i < 40, `${name}: step 4 comes to an end`); const looks = await page.evaluate(() => document.querySelector('.writer').className + innerWidth + document.querySelector('.writer').innerText); if (!seen.has(looks)) { seen.add(looks); await t.layout(`${name}, teacher ${i}`); }
    if (!await there('.rewrite.both')) { assert.equal(await there('.hear'), 1, `${name}: one Hear it button`); assert.equal(await there('.left'), 1); if (!i) { const n = await page.evaluate(() => spoken.length); await press('[data-do=hear]'); assert.match(await page.evaluate(n => spoken.slice(n).join(' '), n), /\w+ \w+/); } }
    const typed = await there('.tap-lines'), mark = async () => typed ? press(`[data-do=tap][data-n="${i % 2}"]`) : t.draw('pen', [await across(page, '.pad canvas', i % 5)]);
    if (await there('[data-do=counted]')) { await mark(); await press('[data-do=counted]'); }
    else if (await there('[data-do=found]')) { await mark(); await press('[data-do=found]'); }
    else if (await there('[data-do=copied]')) { // two sentences from the paper, typed: too little, then with two mistakes
      if (!await there('[data-do=forward]')) { await press('[data-do=copied]'); assert.equal(await there('[data-do=forward]'), 1, 'the child may go on without typing'); }
      else { await page.fill('#copy', 'Yesterday we go out in the sun. The flies was bad.'); await press('[data-do=copied]'); assert.match(await page.innerText('aside'), /go/); }
    }
    else if (await there('[data-do=copyAgain]')) { if (/Look here again/.test(await page.innerText('aside'))) await press('[data-do=copyLeave]'); else await press('[data-do=copyAgain]'); }
    else if (await there('[data-do=copyGreen]')) await press('[data-do=copyGreen]');
    else if (await there('[data-do=saidBoth]')) { // the two sentences that matter most, typed from the paper
      if (await page.locator('.saying .note').count()) await press(await there('[data-do=saidAgain]') ? '[data-do=saidAgain]' : '[data-do=forward]');
      else { const story = await page.evaluate(() => unitOf(piece).kind === 'story'); await page.fill('[data-said=main]', story ? 'But then the dog ran away.' : 'We can eat inside because it is too hot.'); await page.fill('[data-said=end]', story ? 'At last we found it and were happy.' : 'So please let us eat inside.'); await press('[data-do=saidBoth]'); }
    }
    else if (await there('[data-do=like]:not([disabled])')) await press(`[data-do=like][data-n="${i % 2}"]`);
    else if (await there('[data-do=toOld]')) await press('[data-do=toOld]');
    else if (await there('[data-do=chosen]')) { await mark(); await press('[data-do=chosen]'); }
    else if (await there('#better')) { await page.fill('#better', 'We could slide to the bakery on Main Street.'); await press('[data-do=wroteBetter]'); }
    else if (await there('[data-do=wroteBetter]')) { await t.write('we could slide', 'to the shops'); await press('[data-do=wroteBetter]'); await page.waitForSelector('.rewrite.both, [data-do=step]'); }
    else if (await there('[data-do=askGrownUp]')) { await press('[data-do=askGrownUp]'); await t.layout(`${name}, ask a grown-up`); await press('[data-do=forward]'); }
    else if (await there('[data-do=swapped]')) { await press('[data-do=swapped]'); assert.match(await page.innerText('aside'), /Change one word first/); if (i % 2) await press('[data-do=forward]'); else { if (await there('#typed')) await page.fill('#typed', `${await page.inputValue('#typed')} It was tiny.`); else await t.draw('pen', [await across(page, '.pad canvas', 5)]); await press('[data-do=swapped]'); } }
    else await press('[data-do=forward]');
  }
}
// The step that waits. The door shows it when Today is done and Writing is next
const stepOf = page => page.evaluate(() => writingDoor());
async function writingDoor(browser, engine, size, base) {
  for (const [name, child] of Object.entries({ 'nothing yet': null, 'many days': OPENINGS['many days'] })) {
    const t = quick(await open(browser, engine, size, base, AU, { acceptDownloads: true })), { page, press } = t;
    if (child) await t.edit('for (const k in s) delete s[k]; Object.assign(s, arg, { writing: [], log: arg.log.filter(e => e.door !== "write") });', child); // Today has written already: this one begins at step 1
    await t.home('Hello!', []); assert.equal(await stepOf(page), '', 'nothing written yet: no step'); assert.equal((await page.innerText('[data-door=write]')).trim(), 'Writing', 'no mark before Today is done');
    const before = await others(page);
    await warmUp(t, !child); await toPlan(t, !child);
    assert.deepEqual(await page.evaluate(() => [state.topics[PLANNING].stage, state.log.filter(e => e.wrong?.includes(PLANNING) && e.door === 'write').length]), child ? [1, 0] : [0, 2]);
    await writingPlan(t);

    // Step 3: two pages, then the page is closed in the middle
    await openWritingDoor(t, '.mode'); await t.shot('writing-3-how'); await press('[data-n=pen]'); assert.equal(await page.locator('.small-plan path').count(), 4, 'the plan is next to the paper');
    await t.layout('writing, paper'); await t.later(4000);
    await t.write('We should eat inside', 'some days are too hot', 'and flies come', 'to eat our lunch', 'so please let us', 'eat inside.');
    const one = await page.evaluate(() => strokes.length), ink = await t.ink(); assert.ok(ink.inside, 'six lines fit');
    await t.shot('writing-3-write');
    await press('[data-do=pause]'); await t.home('Well done!'); assert.match(await stepOf(page), /Step 3 of 4/); // one part is enough for one day
    await openWritingDoor(t, '.sheet-side'); assert.equal(await page.evaluate(() => strokes.length), one);
    await press('[data-do=addPage]'); assert.equal((await t.ink()).n, 0); await t.write('We are noisy', 'but dry'); const two = await page.evaluate(() => strokes.length);
    await written(page); await page.reload();
    await t.home('Hello!'); assert.match(await stepOf(page), /Step 3 of 4/);
    await openWritingDoor(t, '.sheet-side'); assert.deepEqual(await page.evaluate(() => [pageAt, strokes.length]), ['page-1', two]);
    await press('[data-do=page][data-n="0"]'); assert.equal(await page.evaluate(() => strokes.length), one);
    const again = await t.ink(); assert.ok(Math.abs(again.n / ink.n - 1) < .03 && Math.abs(again.shape / ink.shape - 1) < .01, 'the same writing');
    assert.equal(await page.locator('.small-plan path').count(), 4);
    const turned = { width: SIZES[size].height, height: SIZES[size].width };
    for (const view of [turned, SIZES[size]]) { await t.turn(view); const now = await t.ink(); assert.ok(now.inside && now.sharp && Math.abs(now.shape / ink.shape - 1) < .03, 'turned'); }

    // The rubber takes the lines it touches and nothing else. Undo brings them back.
    await press('[data-pad=rub]'); const spot = await page.evaluate(() => { const r = canvas.getBoundingClientRect(), k = r.width / sheet.w, [x, y] = strokes[0].pts[1]; return [r.left + x * k, r.top + y * k]; });
    await t.draw('pen', [[spot, [spot[0] + 1, spot[1]]]]); const fewer = await page.evaluate(() => strokes.length); assert.ok(fewer < one && fewer >= one - 2, `${one} to ${fewer}`);
    await press('[data-pad=undo]'); assert.equal(await page.evaluate(() => strokes.length), one); await press('[data-pad=rub]');
    await press('[data-do=step]'); await t.home('Well done! Step 3 is done.');

    // Step 4: one check after the other, and mending on the page itself
    await openWritingDoor(t, '.step-4'); await t.layout('writing, check');
    const own = await inStore(page), ring = n => across(page, '.pad canvas', n);
    assert.ok(await page.isDisabled('[data-pad=undo]')); await t.draw('pen', [await ring(0), await ring(2)]); assert.equal(await page.innerText('#tally'), 'You found 2.'); await t.layout('writing, circles'); await t.shot('writing-4-check');
    await written(page); await page.reload(); await openWritingDoor(t, '.step-4'); assert.equal(await page.innerText('#tally'), 'You found 2.', 'the marks are still there');
    await press('[data-do=counted]'); assert.match(await page.innerText('aside'), /You need 4 sentences or more\. You found 2 stops\.\s+Where does your voice stop\?/); assert.equal(await page.locator('[data-do=forward]').count(), 1, 'half of the plan: the child may say that is all'); await t.layout('writing, too few stops');
    await press('[data-do=mend]'); await t.layout('writing, mend'); await t.draw('pen', [await ring(1)]); await press('[data-do=count]'); await t.draw('pen', [await ring(4), await ring(5)]); await press('[data-do=counted]');
    // The stops fit the plan now, so it goes straight on to the two sentences that matter most (round six, by hand)
    assert.equal((await t.saved()).writing[0].more.count.stop, 4); await page.waitForSelector('[data-said=main]'); await t.layout('writing, two sentences');
    await press('[data-do=saidBoth]'); assert.match(await page.innerText('.saying'), /Type both sentences first/);
    await page.fill('[data-said=main]', 'We should eat inside because some days are too hot.'); await page.fill('[data-said=end]', 'So please let us eat inside.');
    await press('[data-do=saidBoth]'); assert.equal(await page.locator('.saying .note').count(), 2, 'what the page saw about each sentence');
    while (await page.locator('[data-do=saidAgain]').count()) await press('[data-do=saidAgain]');
    await press('[data-do=forward]');
    await teacher(t, 'writing'); await t.layout('writing, checked'); await written(page);
    const store = await inStore(page), swapped = await page.evaluate(n => kept.pages['page-0'].length - n - 1, own['page-0']); assert.ok(swapped === 0 || swapped === 1, 'at most one more, for the plain word'); assert.deepEqual([store['page-0'], store['page-1'], store['plan-0'], store['warm-0']], [own['page-0'] + 1 + swapped, store['page-1'], own['plan-0'], own['warm-0']], 'the text has only the green lines more'); assert.equal(store['stop-0'], 4); assert.ok(store['new-0'], 'the sentence written again'); assert.ok(!store['old-0'], 'the old sentence is the one typed from the paper, so no line under it');
    const m = (await t.saved()).writing[0].more; assert.equal(m.count.stop, 4); assert.equal(m.said.main, 'We should eat inside because some days are too hot.'); assert.equal(m.said.end, 'So please let us eat inside.');
    await press('[data-do=step]'); await t.home('Your writing is finished!', ['write']);
    assert.equal(await others(page), before, 'nothing else in the records has changed');
    const { log, writing } = await t.saved(); assert.equal(writing[0].date, C.dateStr(new Date())); assert.deepEqual(log.filter(e => e.door === 'write').map(e => e.done), [true, true, true, true, true]);
    assert.ok(!JSON.stringify(await t.saved()).includes('pts'), 'no handwriting in localStorage'); assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k => !['ai-tutor-hero', 'ai-tutor-kept'].includes(k)).sort()), child ? ['ai-tutor'] : ['ai-tutor', 'ai-tutor-missed']); // missed: what the first child got wrong in the warm-up and the plan, for the parent page. The second one had everything right
    assert.deepEqual(await page.evaluate(() => Object.entries(BACKUP.questions()).map(([k, l]) => [k, l.every(m => m.ask && m.said && m.right)]).filter(([, whole]) => !whole)), []);

    // The parent page, and the picture
    await page.evaluate(() => { screen = 'parent'; openBlocks.add('writing'); render(); });
    await page.locator('.piece summary').tap(); await page.waitForSelector('[data-picture]');
    assert.equal(await page.locator('.piece .ink').count(), 8); assert.match(await page.locator('.child-marks').first().innerText(), /自己圈了 4 个句号.*计划至少写 4 句/); await t.shot('parent-writing');
    await page.evaluate(() => { navigator.canShare = undefined; });
    const [file] = await Promise.all([page.waitForEvent('download'), page.locator('[data-picture]').tap()]); assert.match(file.suggestedFilename(), /^writing-snail-\w+\.png$/);
    const head = fs.readFileSync(await file.path()).subarray(0, 24); assert.equal(head.toString('latin1', 1, 4), 'PNG'); assert.equal(head.readUInt32BE(16), 1440);
    await page.evaluate(() => { screen = 'start'; render(); });
    await press('[data-door=write]'); await page.waitForSelector('.offers'); assert.match(await page.innerText('.offers'), /Write a whole text today[^]*Next: a whole text/); await press('[data-what=text]'); if (await page.locator('[data-do=bestSeen]').count()) await press('[data-do=bestSeen]'); await page.waitForSelector('.prompt'); assert.equal(await page.evaluate(() => piece.unit), 'film', 'four sentences in full: a whole text comes next');
    await t.close();
  }
}
// Every other unit, with all wrong picks on the screen
const begin = (page, unit) => page.evaluate(u => { state.writing = [newPiece(u, 1.8e12)]; save(); screen = 'start'; render(); }, unit);
async function writingUnits(browser, engine, size, base) {
  const t = quick(await open(browser, engine, size, base));
  for (const unit of ['boot', 'cushions', 'cake', 'tree', 'goat', 'pyjamas', 'kite', 'bikes', 'thief']) { await begin(t.page, unit); await toPlan(t, true); }
  await t.close();
}
// A story that was left at the plan, and everything that can go wrong with the store
async function writingTrouble(browser, engine, size, base) {
  const t = quick(await open(browser, engine, size, base)), { page, press } = t, WARNING = '#ink-warning:not([hidden])';
  await begin(page, 'goat'); await page.evaluate(() => { Object.assign(state.writing[0], { step: 2, at: 3, who: 1, where: 0, picks: [2] }); save(); }); await page.reload();
  await openWritingDoor(t, '.boxes'); for (const i of [0, 1, 2, 3]) await t.draw('pen', [await across(page, `[data-box=plan-${i}]`)]);
  await press('[data-do=step]'); assert.match(await page.innerText('.tools'), /Write a bit more first/); for (const i of [0, 1, 2, 3]) await t.draw('pen', await wordsAt(page, `[data-box=plan-${i}]`, 1));
  await press('[data-do=step]'); await openWritingDoor(t, '.mode'); await press('[data-n=pen]'); await t.draw('pen', [await across(page, '.pad canvas')]); await written(page);

  // The first save is slow, or is broken off for a moment: nothing is lost, and nobody gets a fright. 60: instead of 6 seconds without an answer
  await page.evaluate(() => {
    const later = window.setTimeout; window.setTimeout = (f, ms) => later(f, ms === 6000 ? 60 : ms); window.warned = 0; window.realShow = showInkWarning; showInkWarning = () => { warned += inkFailed; realShow(); };
    const open = IDBFactory.prototype.open; let n = 0; IDBFactory.prototype.open = function (...a) { return n++ < 2 ? {} : open.apply(this, a); }; inkBase?.then(b => b.close()); inkBase = null;
  });
  await t.draw('pen', [await across(page, '.pad canvas', 4)]); await written(page); assert.deepEqual([await page.evaluate(() => warned), (await inStore(page))['page-0']], [0, 2], 'slow at first');
  await page.evaluate(() => { const put = IDBObjectStore.prototype.put; let n = 0; IDBObjectStore.prototype.put = function (...a) { if (n++ < 2) throw new DOMException('gone', 'AbortError'); return put.apply(this, a); }; });
  await t.draw('pen', [await across(page, '.pad canvas', 5)]); await written(page); assert.deepEqual([await page.evaluate(() => warned), (await inStore(page))['page-0']], [0, 3], 'broken off once');
  await page.evaluate(() => { window.realOpen = IDBFactory.prototype.open; IDBFactory.prototype.open = () => ({}); inkBase = null; }); await t.draw('pen', [await across(page, '.pad canvas', 5)]); await page.waitForSelector(WARNING, { timeout: 5000 });
  await page.evaluate(() => { IDBFactory.prototype.open = realOpen; }); await written(page); assert.equal(await page.locator(WARNING).count(), 0, 'saved by itself, and the warning goes'); assert.equal((await inStore(page))['page-0'], 4);
  for (let i = 0; i < 3; i++) await press('[data-pad=undo]'); await written(page);

  // Saving fails for good: it says so, keeps the lines, and stores them as soon as it can
  await page.evaluate(() => { window.realPut = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await t.draw('pen', [await across(page, '.pad canvas', 1)]); await page.waitForSelector(WARNING); await t.layout('writing, not saved');
  await press('[data-do=home]'); assert.ok(await page.locator('.home .warn').count()); await openWritingDoor(t, '.sheet-side'); assert.equal(await page.evaluate(() => strokes.length), 2, 'still there after going home'); assert.ok(await page.locator(WARNING).count());
  await page.evaluate(() => { screen = 'parent'; openBlocks.add('writing'); render(); }); assert.match(await page.innerText('.parent > .warn'), /没能存下来/);
  await page.evaluate(() => { screen = 'start'; render(); }); await openWritingDoor(t, '.sheet-side');
  await page.evaluate(() => { IDBObjectStore.prototype.put = realPut; });
  await t.draw('pen', [await across(page, '.pad canvas', 2)]); await written(page); assert.equal(await page.locator(WARNING).count(), 0); assert.equal((await inStore(page))['page-0'], 3);

  // Safari loses the connection: the next line opens a new one
  await page.evaluate(async () => (await openInk()).close()); await t.draw('pen', [await across(page, '.pad canvas', 3)]); await written(page); assert.equal((await inStore(page))['page-0'], 4); assert.equal(await page.locator(WARNING).count(), 0);

  // Reading fails: no empty paper, nothing overwritten, and Try again works
  await page.reload(); await page.evaluate(() => { window.realGet = IDBObjectStore.prototype.getAll; IDBObjectStore.prototype.getAll = () => { throw new Error('broken'); }; });
  await openWritingDoor(t, '[data-do=retry]'); assert.match(await page.innerText('.middle'), /cannot open your writing/); assert.equal(await page.locator('canvas').count(), 0); await t.layout('writing, cannot open');
  await page.evaluate(() => { IDBObjectStore.prototype.getAll = realGet; }); await press('[data-do=retry]'); await page.waitForSelector('.sheet-side'); assert.equal(await page.evaluate(() => strokes.length), 4);

  // One page is gone, and a backup without this text is put back: both are said, and the handwriting can still be found
  await page.evaluate(() => inkStore('readwrite', s => s.delete(`${piece.id}/plan-1`))); await press('[data-do=home]'); await openWritingDoor(t, '.sheet-side');
  assert.match(await page.innerText('.notes'), /not on this iPad any more/); await t.layout('writing, a page is gone');
  await t.edit('s.writing = [];'); await page.evaluate(() => { screen = 'parent'; openBlocks.add('writing'); render(); });
  await page.waitForSelector('#other-writing .piece'); await page.locator('#other-writing .piece summary').first().tap(); await page.waitForSelector('[data-picture]'); assert.ok(await page.locator('.sheets path').count());
  await t.close();
}
// Every unit without a text to read, from the prompt to the end: with the pen or the keyboard, with the clock or without. Then the table of the grown-up, and first and newest side by side
// A text like the test comes after three others: no practice, no plan, the clock, all in one go. And a backup without the handwriting never leaves a grey button
async function writingQuick(browser, engine, size, base) {
  const t = quick(await open(browser, engine, size, base)), { page, press } = t;
  await page.evaluate(() => { state.writing = ['snail', 'boot', BURSTS[0].id].map((u, i) => ({ ...newPiece(u, i + 1), date: today(), step: 4, topic: 0, side: 0, who: 0, where: 0 })); save(); render(); });
  // Today has room for it, too: 3 minutes to plan and 12 to write, and the checking on another day. Behind the door it is 3, 20 and 3
  await page.evaluate(() => { const day = addDays(today(), -8), e = (d, more) => ({ date: d, seconds: 300, done: true, kind: 'practice', ...more }); state.placement.done = true; state.session = null; state.parked = {}; state.log = [e(day, { day: 'language' }), e(day, { door: 'write' })]; save(); screen = 'start'; render(); });
  assert.equal(await page.locator('.door.then[data-door=write]').count(), 0);
  await press('[data-door=today]'); await page.evaluate(() => { const { session } = state; session.items.splice(0, session.items.length - 1); session.pos = 0; save(); render(); });
  await press('.go[data-do=write]'); if (await page.locator('[data-do=bestSeen]').count()) await press('[data-do=bestSeen]'); await page.waitForSelector('.prompt'); assert.deepEqual(await page.evaluate(() => [piece.unit, piece.more]), ['film', { move: { id: 'why' }, quick: true, spent: 0 }]); assert.match(await page.innerText('.prompt'), /12 minutes to write/); await t.layout('quick in Today, prompt');
  await press('[data-do=quick]'); await page.waitForSelector('.pad canvas'); assert.match(await page.innerText('.time'), /3 minutes left/); await t.layout('quick in Today, plan'); await press('[data-do=home]'); await page.evaluate(() => { piece.step = 1; piece.at = 0; save(); });
  await openWritingDoor(t, '.prompt'); assert.deepEqual(await page.evaluate(() => [piece.unit, piece.more]), ['film', { move: { id: 'why' }, quick: true }]); await t.layout('quick, prompt'); await t.shot('writing-9-quick');
  await press('[data-do=quick]'); await page.waitForSelector('.pad canvas'); assert.match(await page.innerText('.time'), /3 minutes left/); await t.layout('quick, plan'); await t.shot('writing-9-quick-plan'); await t.draw('pen', [await across(page, '.pad canvas')]); await press('[data-do=step]');
  await page.waitForSelector('.mode'); await press('[data-n=pen]'); await t.layout('quick, write'); await t.shot('writing-9-quick-write'); assert.deepEqual([await page.locator('.plain-ink').count(), await page.locator('.pause').count()], [1, 0]); assert.match(await page.innerText('.time'), /20 minutes left/);
  await t.write('books are best', 'we can take', 'a book to bed'); await written(page); await page.reload(); await openWritingDoor(t, '.pad canvas'); assert.match(await page.innerText('#lines'), /You wrote 3 lines/);
  await press('[data-do=step]'); await page.waitForSelector('.step-4'); await teacher(t, 'quick'); await press('[data-do=step]'); await t.home('Your writing is finished!');
  // The sentence of the practice was written, but its handwriting is not on this iPad
  await page.evaluate(() => { const p = newPiece('cake', 9e11); p.more = { drill: { id: 'detail', from: 0, got: [true, true, true, true], slips: 0, own: true, done: false } }; state.writing.push(p); save(); screen = 'start'; render(); });
  await openWritingDoor(t, '.drill.own'); assert.equal(await page.locator('[data-do=wrote]').count(), 1, 'write it again'); await t.write('we eat cake'); await press('[data-do=wrote]'); await press('[data-do=warm]'); await page.waitForSelector('.look');
  await t.close();
}
// The same topic written three times, one page each
async function models(t, n) {
  const { page, press } = t; await press('[data-do=models]'); await page.waitForSelector('.models');
  for (const i of [0, 1, 2]) {
    await press(`[data-do=model][data-n="${i}"]`); await t.layout(`three ways, ${i}`); await t.shot(`writing-8-${n ? 'story' : 'opinion'}-${i + 1}`);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.whole-text, .models aside')].map(x => x.scrollHeight <= x.clientHeight + 1)), [true, true], 'the whole text is there without scrolling');
  }
  await press('[data-do=hear]'); await press('[data-do=closeDesk]'); await page.waitForSelector('.step-4');
}
async function writingAlone(browser, engine, size, base) {
  const t = quick(await open(browser, engine, size, base)), { page, press } = t;
  await page.evaluate(() => { state.writing = [{ ...newPiece(BURSTS[0].id, 0), step: 4, date: today() }]; save(); }); // so ten minutes in one go are not due
  for (const [n, u] of (await page.evaluate(() => WRITING_UNITS.filter(u => u.stage).map(u => ({ id: u.id, stage: u.stage })))).entries()) {
    const typed = n % 2 === 0, clock = u.stage === 3 && n % 3 > 0;
    // A text like in a test was written before, so now it is the whole test. The short one is in writingQuick
    await page.evaluate(({ id, stage }) => { if (stage === 3) state.writing.unshift({ ...newPiece(id, 1), step: 4, date: '2026-01-01' }); state.writing.push(newPiece(id, Date.now())); save(); screen = 'start'; render(); }, u);
    await openWritingDoor(t, '.prompt'); await t.layout(`${u.id}, prompt`);
    if (u.stage === 2) for (const i of [0, 1, 2]) await press(`[data-do=tip][data-n="${i}"]`);
    if (['season', 'door'].includes(u.id)) await t.shot(`writing-5-${u.id}`); await press(clock ? '[data-do=clock]' : '[data-do=toPlan]'); await page.waitForSelector('.pad canvas'); if (u.stage === 3) await page.evaluate(() => { state.writing.shift(); save(); }); await t.layout(`${u.id}, plan`);
    if (u.stage === 2) for (const i of [0, 1, 2, 3]) await t.draw('pen', await wordsAt(page, `[data-box=plan-${i}]`)); else await t.draw('pen', [await across(page, '.pad canvas')]);
    await press('[data-do=step]'); if (clock) await page.waitForSelector('.mode'); else await openWritingDoor(t, '.mode');
    await press(`[data-n=${typed ? 'type' : 'pen'}]`); await t.layout(`${u.id}, write`); assert.equal(await page.locator('.time').count(), Number(clock));
    if (typed) {
      await page.fill('#typed', 'It is good.'); await press('[data-do=step]'); assert.match(await page.innerText('aside'), /Write a bit more first/);
      await page.fill('#typed', `my town needs a slide becuase walking is slow. We could all slide to the shops. ${n === 2 ? '<b>Mum</b>' : 'Mum'} would like it, but Dad would scream.\n\nPlease help us to build it. It will be fun!`); assert.match(await page.innerText('#count'), /^\d+ words$/);
      await page.reload(); await openWritingDoor(t, '#typed'); assert.match(await page.inputValue('#typed'), n === 2 ? /‹b›Mum.*\n\nPlease/s : /Mum.*\n\nPlease/s);
    } else {
      await t.draw('pen', [await across(page, '.pad canvas')]); await press('[data-do=step]'); assert.match(await page.innerText('aside'), /Write a bit more first/); await t.layout(`${u.id}, more first`);
      for (let i = 1; i < 12; i++) await t.draw('pen', [await across(page, '.pad canvas', i % 6)]); assert.match(await page.innerText('aside'), /You wrote 0 lines\. Write a bit more first/, '12 strokes are not writing');
      await t.write('we like it here', 'it is so hot', 'eat inside'); assert.match(await page.innerText('#lines'), /You wrote 3 lines/); assert.ok(!/bit more/.test(await page.innerText('aside')));
    }
    if (clock) { await page.evaluate(() => { piece.more.clock.write = 1801; }); await page.waitForFunction(() => /Time is up/.test(document.getElementById('time').textContent)); await t.layout(`${u.id}, time is up`); }
    await press('[data-do=step]'); if (await page.evaluate(() => /You need/.test(document.querySelector('aside')?.innerText))) { await t.layout(`${u.id}, fewer than planned`); await press('[data-do=step]'); } if (clock) await page.waitForSelector('.step-4'); else await openWritingDoor(t, '.step-4');
    if (typed) {
      const says = () => page.innerText('aside'); assert.match(await says(), /first letter/); await press('[data-do=look]'); assert.match(await says(), /Look here again/); assert.ok(!/capital letter: My/.test(await says())); await press('[data-do=showMe]'); assert.match(await says(), /capital letter: My/); await t.layout(`${u.id}, help`);
      await page.fill('#typed', (await page.inputValue('#typed')).replace('my town', 'My town')); await press('[data-do=look]'); assert.match(await says(), /becuase/); assert.ok(!/because\./.test(await says())); if (!n) await t.shot('writing-4-typed');
      await press('[data-do=look]'); await press('[data-do=leave]'); while (await page.locator('[data-do=look]').count()) { await press('[data-do=look]'); if (await page.locator('[data-do=leave]').count()) await press('[data-do=leave]'); }
    }
    await teacher(t, u.id);
    await t.layout(`${u.id}, checked`); await press('[data-do=openSample]'); await t.layout(`${u.id}, one way`); if (n === 9) await t.shot('writing-4-one-way'); await press('[data-do=closeSample]');
    if (n < 2) await models(t, n);
    if (n === 0 || n === 13) {
      await page.evaluate(() => { const b = document.querySelector('[data-hold=marks]'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); await page.waitForSelector('.marking.three', { timeout: 5000 });
      for (let i = 0; i < 3; i++) { assert.match(await page.innerText('.marking aside'), new RegExp(`${i + 1} / 3`)); await t.layout(`three places ${i}`); if (!i) { await t.shot('writing-6-three'); assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.typed mark')].map(m => m.textContent)), n ? [] : ['becuase']); } await press(`[data-do=three][data-n="${i === 1 ? 1 : 0}"]`); }
      await t.layout('three places, what to say'); assert.match(await page.innerText('.marking aside'), /再改一处，只改这一处/); await press('[data-do=table]'); await page.waitForFunction(() => desk.pages && /1 \/ 7/.test(app.innerText));
      for (let i = 0; i < 7; i++) { await t.layout(`table ${i}`); if (i === 1) await t.shot('writing-6-table'); await press(`[data-do=mark][data-n="${n ? 2 - (i === 2) : i % 2}"]`); }
      await t.shot('writing-6-result'); await press('[data-do=toMark][data-n="2"]'); await press('[data-do=mark][data-n="0"]'); await press('[data-do=closeDesk]'); await page.waitForSelector('.step-4');
    }
    await written(page); await press('[data-do=step]'); await t.home('Your writing is finished!');
  }
  await page.evaluate(() => { state.writing.at(-1).more.again = { date: '2026-01-01' }; save(); }); // one sentence of the last text: see writingOld
  await openWritingDoor(t, '.drill'); assert.equal(await page.evaluate(() => piece.more.drill.id), 'words', 'the practice that the table asks for');
  await press('[data-do=grow]'); await page.waitForSelector('.two-texts'); await t.shot('writing-6-first-and-newest'); await press('[data-do=closeDesk]'); await page.waitForSelector('.drill');
  const before = JSON.stringify((await t.saved()).writing); await page.reload(); assert.equal(JSON.stringify((await t.saved()).writing), before);
  await page.evaluate(() => { screen = 'parent'; openBlocks.add('writing'); render(); }); await press('.block.writing [data-do=grow]'); await page.waitForSelector('.change li'); assert.equal(await page.locator('.change li').count(), 7); assert.match(await page.innerText('.change'), /进步了/);
  await t.close();
}
// Ten minutes in one go: every question on the screen, one text with the keyboard and one with the pen, and what the grown-up sees
async function writingBurst(browser, engine, size, base) {
  const t = quick(await open(browser, engine, size, base)), { page, press } = t;
  const start = () => page.evaluate(() => { state.writing = [{ ...newPiece('snail', 1), step: 4, date: addDays(today(), -9), topic: 0, side: 0 }, newPiece(BURSTS[0].id, 3), { ...newPiece('boot', 2), step: 2 }]; save(); screen = 'start'; render(); });
  // Both were begun, as it could be before the ten minutes waited for the other text: the child picks
  const inOneGo = async sel => { await press('[data-door=write]'); if (await page.locator('.offers').count()) await press('[data-what=burst]'); await page.waitForSelector(sel); };
  await start(); await inOneGo('.prompt.burst'); await t.shot('writing-10-burst');
  const all = await page.evaluate(() => BURSTS.map(b => b.id));
  for (const id of all) { await page.evaluate(id => { piece.unit = id; render(); }, id); await t.layout(`${id}, prompt`); }
  assert.deepEqual(await page.evaluate(() => state.writing.map(p => p.step)), [4, 1, 2], 'the open text stays the last one');
  for (const mode of ['type', 'pen']) {
    if (mode === 'pen') { await start(); await inOneGo('.prompt.burst'); }
    await press('[data-do=burstStart]'); await page.waitForSelector('.mode'); await press(`[data-n=${mode}]`); assert.match(await page.innerText('.time'), /10 minutes left/);
    for (const id of all) { await page.evaluate(id => { piece.unit = id; render(); }, id); await t.layout(`${id}, ${mode}`); } await t.shot(`writing-10-burst-${mode}`);
    if (mode === 'type') {
      await page.fill('#typed', 'It is.'); await press('[data-do=step]'); assert.match(await page.innerText('aside'), /Write a bit more first/); await t.layout('burst, too little');
      const text = 'My freind ran away I ran after him. We got wet! It was so much fun'; await page.fill('#typed', text);
      await press('[data-do=step]'); assert.match(await page.innerText('aside'), /You still have \d+ minutes?\./); await t.layout('burst, time left'); await page.reload(); await inOneGo('#typed'); assert.equal(await page.inputValue('#typed'), text);
      await press('[data-do=step]'); await press('[data-do=step]'); await page.waitForSelector('.stops'); await t.layout('burst, look back');
      await press('[data-do=stopHere][data-n="7"]'); await press('[data-do=stopsDone]'); assert.match(await page.innerText('aside'), /Look at this part/); await t.layout('burst, one hint'); await t.shot('writing-10-stops');
      await press('[data-do=stopHere][data-n="3"]'); await press('[data-do=stopsDone]'); assert.match(await page.innerText('aside'), /You found 2 stops/); await t.layout('burst, found'); await press('[data-do=putStops]'); assert.match(await page.innerText('aside'), /freind/); await t.layout('burst, a word'); await t.shot('writing-10-word'); await press('[data-do=burstWords]'); await t.home('Your writing is finished!');
      assert.match((await t.saved()).writing[1].more.text, /^My freind ran away\. I ran after him\./);
    } else {
      await t.write('we ran home', 'it was dark', 'the cat sat'); await written(page); await page.reload(); await inOneGo( '.sheet-side'); assert.match(await page.innerText('#lines'), /You wrote 3 lines/);
      await page.evaluate(() => { piece.more.spent = 601; }); await page.waitForFunction(() => /Time is up/.test(document.getElementById('time').textContent)); await t.draw('pen', [await across(page, '.pad canvas', 4)]); assert.match(await page.innerText('#todo'), /Finish your sentence/); await t.layout('burst, time is up');
      await press('[data-do=step]'); await page.waitForSelector('.step-4'); await t.layout('burst, circles'); await t.draw('pen', [await across(page, '.pad canvas')]); assert.match(await page.innerText('#tally'), /You found 1/);
      await press('[data-do=stopsDone]'); await t.layout('burst, how many'); await press('[data-do=greenPen]'); await t.layout('burst, green pen'); await t.draw('pen', [await across(page, '.pad canvas', 3)]); await written(page); await press('[data-do=burstDone]'); await t.home('Your writing is finished!');
    }
    assert.equal(await page.evaluate(() => openPiece(state.writing).unit), 'boot', 'the text with four steps still waits');
  }
  await page.evaluate(() => { screen = 'parent'; openBlocks.add('writing'); render(); }); assert.match(await page.innerText('.block.writing'), /一口气写：/); await page.locator('.piece summary').nth(1).tap(); await page.waitForSelector('[data-seen]'); await page.locator('[data-seen]').first().tap(); await page.waitForFunction(() => state.writing[1].more.read); assert.match(await page.innerText('.block.writing'), /看过了/); await t.shot('parent-writing-burst');
  await t.close();
}
// What the door shows first, one old sentence made better, what the page says about a weak text, and what it asks about a tapped reason and ending
async function writingAsk(browser, engine, size, base) {
  const t = quick(await open(browser, engine, size, base)), { page, press } = t, big = () => page.innerText('aside .big'), tap = n => press(`[data-do=tap][data-n="${n}"]`);
  const set = (...list) => page.evaluate(list => { state.writing = list.map(([unit, days, more]) => ({ ...newPiece(unit, window.nth = (window.nth ?? 0) + 1), step: 4, date: days === null ? null : addDays(today(), -days), topic: 0, side: 0, who: 0, where: 0, picks: [0, 1], ...more })); save(); screen = 'start'; render(); }, list);
  const both = () => page.locator('.offers .middle button').evaluateAll(all => all.map(b => b.dataset.what));
  await set(['snail', 9, { more: { mode: 'type', text: 'I like it. We can sit on the grass.' } }]); await press('[data-door=write]'); await page.waitForSelector('.offers'); assert.deepEqual(await both(), ['burst', 'text']); await t.layout('door, ten minutes first'); await t.shot('writing-11-door');
  await press('[data-do=hear]'); assert.match(await page.evaluate(() => spoken.join(' ')), /What do you want to write today/);
  await press('[data-what=text]'); await page.waitForSelector('.tap-lines'); await t.layout('again, tap it'); await t.shot('writing-11-again'); await tap(0); await press('[data-do=chosen]'); await page.fill('#better', 'I like it because we sit on the grass.'); await press('[data-do=wroteBetter]'); await page.waitForSelector('.rewrite.both'); await press('[data-do=againDone]');
  await page.waitForSelector('.look'); assert.equal(await page.evaluate(() => piece.unit), 'boot', 'the new text comes next, not the ten minutes');
  await set(['snail', 9, { more: { again: { date: '2026-10-01' } } }], ['umbrella', 2]); await press('[data-door=write]'); await page.waitForSelector('.offers'); assert.deepEqual(await both(), ['text', 'burst']); await t.layout('door, a new text first'); await press('[data-do=home]'); await press('[data-door=write]'); await press('[data-what=burst]'); await page.waitForSelector('.prompt.burst'); assert.equal(await page.evaluate(() => state.writing.length), 3);
  // A weak text with the keyboard
  await set(['snail', null, { more: { mode: 'type', text: 'I think we should eat lunch outside. My brother is seven. Bananas are yellow. it is hot. I like it.' } }]); await press('[data-door=write]'); await page.waitForSelector('.look-panel');
  assert.match(await page.innerText('.look-panel'), /You did this:\s*You wrote about “lunch”/); await t.layout('weak text'); await t.shot('writing-11-weak');
  while (await page.locator('[data-do=look]').count()) await press(await page.locator('[data-do=leave]').count() ? '[data-do=leave]' : '[data-do=look]');
  await press('[data-do=forward]'); await tap(1); await press('[data-do=found]'); assert.equal(await big(), 'Does this say why?'); await t.layout('no reason'); await t.shot('writing-11-why');
  await tap(0); assert.doesNotMatch(await big(), /say why/); await press('[data-do=found]'); assert.match(await page.innerText('aside'), /how your writing begins/); await press('[data-do=found]'); // the second tap on the same one goes on
  await tap(2); await press('[data-do=found]'); await press('[data-do=found]'); await tap(2); await press('[data-do=found]'); assert.match(await page.innerText('aside'), /for your second reason/); await t.layout('the same sentence again'); await tap(4); await press('[data-do=found]'); assert.equal(await big(), 'Does this finish your writing?'); await press('[data-do=found]');
  assert.deepEqual(await page.evaluate(() => piece.more.parts.map(x => x.text)), ['I think we should eat lunch outside.', 'Bananas are yellow.', 'I like it.']);
  // By pen: two lines in the same place
  await set(['snail', null, { more: { mode: 'pen' } }]); await page.evaluate(() => inkStore('readwrite', s => s.put({ piece: state.writing[0].id, name: 'page-0', unit: 'snail', topic: 0, lines: Array.from({ length: 24 }, (_, i) => ({ p: Float32Array.from([20 + i % 8 * 60, 40 + (i >> 3) * 90, 24 + i % 8 * 60, 70 + (i >> 3) * 90, 40 + i % 8 * 60, 40 + (i >> 3) * 90]), fix: false })) }, `${state.writing[0].id}/page-0`)));
  // It does not fit two times: then the child may go on, and the parent page has the number
  await press('[data-door=write]'); await page.waitForSelector('[data-do=counted]'); await press('[data-do=counted]'); assert.match(await page.innerText('aside'), /Ask a grown-up/); await press('[data-do=mend]'); await press('[data-do=count]'); await press('[data-do=counted]'); assert.match(await page.innerText('aside'), /two times/); await t.layout('looked two times'); await press('.go[data-do=forward]');
  await page.evaluate(() => { piece.at = stationsAt(piece); WRITE_BETTER.enter(piece); render(); function stationsAt(p) { return WRITE_BETTER.stationsOf(p).indexOf('part0'); } });
  for (const n of [0, 1]) { await t.draw('pen', [await across(page, '.pad canvas', 1)]); await press('[data-do=found]'); if (!n) assert.match(await page.innerText('aside'), /your second reason/); }
  assert.equal(await big(), 'Is it your second reason, too?'); await t.layout('by pen, the same place'); await press('[data-do=found]'); assert.equal(await page.evaluate(() => piece.more.parts.length), 2); await written(page);
  // Back after some days: with the plan only, by pen and with the keyboard
  await page.evaluate(() => { state.log.push({ date: addDays(today(), -4), seconds: 300, done: true, kind: 'practice', door: 'write' }); save(); });
  for (const [name, more] of [['plan', {}], ['pen', { mode: 'pen' }], ['type', { mode: 'type', text: 'We should eat outside. It is warm. We can sit on the grass. The birds sing to us. I like it.' }]]) {
    await set(['snail', null, { step: 3, more: { move: { id: 'why' }, ...more } }]);
    if (name === 'pen') await page.evaluate(() => { const id = state.writing[0].id; return Promise.all(['page-0', 'plan-0', 'plan-1', 'plan-2', 'plan-3'].map(name => inkStore('readwrite', s => s.put({ piece: id, name, unit: 'snail', topic: 0, lines: Array.from({ length: 8 }, (_, i) => ({ p: Float32Array.from([20 + i * 50, 30, 24 + i * 50, 60, 40 + i * 50, 30]), fix: false })) }, `${id}/${name}`)))); });
    await press('[data-door=write]'); await page.waitForSelector('.recap'); assert.match(await page.innerText('.recap'), name === 'plan' ? /How will you begin/ : /Read what you wrote/); await t.layout(`back, ${name}`); await t.shot(`writing-11-back-${name}`); await press('[data-do=goOn]'); if (await page.locator('[data-do=bestSeen]').count()) await press('[data-do=bestSeen]'); await page.waitForSelector(name === 'plan' && !await page.locator('.sheet-side').count() ? '.mode' : '.sheet-side'); await press('[data-do=home]');
  }
  // The four moves: two samples each, and one question for the grown-up
  for (const id of ['why', 'detail', 'open', 'verb']) for (const unit of id === 'why' ? ['cushions'] : ['cushions', 'goat']) {
    await set([unit, null, { at: 5, more: { mode: 'type', text: 'We went out. It was hot.', move: { id } } }]); await press('[data-door=write]'); await page.waitForSelector('.pair'); await t.layout(`${unit}, ${id}`); await press('[data-do=like][data-n="0"]'); await t.layout(`${unit}, ${id}, told`); if (unit === 'goat' && id === 'open') await t.shot('writing-11-move'); await press('[data-do=home]');
  }
  await set(['snail', 1, { more: { mode: 'type', text: 'We went out. It was hot.', move: { id: 'why' } } }]); await page.evaluate(() => openDesk('three', state.writing[0].id)); await page.waitForSelector('.marking.three'); await t.layout('one question'); await t.shot('writing-11-parent'); assert.match(await page.innerText('.marking aside'), /把理由说完整/);
  await press('[data-do=three][data-n="0"]'); await t.layout('one question, what to say'); assert.match(await page.innerText('.marking aside'), /再改一处/); await t.shot('writing-11-parent-say'); await press('[data-do=closeDesk]');
  await t.close();
}
// The six old texts as they were saved before, one of them half done: everything opens and goes on
async function writingOld(browser, engine, size, base) {
  const t = quick(await open(browser, engine, size, base)), { page, press } = t;
  const old = (unit, step, more = {}) => ({ id: `${unit}-old`, unit, seed: 5, step, at: 0, seen: [], placed: 0, slips: 0, missed: false, topic: null, side: null, who: null, where: null, picks: [], crossed: [], pages: 1, ink: [], date: null, ...more });
  const ink = ['plan-0', 'plan-1', 'plan-2', 'plan-3', 'page-0'], done = { step: 4, at: 4, ink, date: '2026-10-01', picks: [0, 1] };
  const texts = [...['snail', 'cushions', 'tree'].map(u => old(u, 4, { ...done, topic: 0, side: 0 })), ...['boot', 'cake'].map(u => old(u, 4, { ...done, who: 0, where: 0, picks: [0] })), old('goat', 3, { who: 1, where: 1, picks: [1], ink })];
  await t.edit('s.writing = arg;', texts);
  await page.evaluate(async () => { for (const p of state.writing) for (const name of p.ink) await inkStore('readwrite', s => s.put({ piece: p.id, name, unit: p.unit, topic: p.topic, lines: Array.from({ length: 12 }, (_, i) => ({ p: Float32Array.from([20 + i % 4 * 60, 40 + (i >> 2) * 90, 24 + i % 4 * 60, 60 + (i >> 2) * 90, 28 + i % 4 * 60, 40 + (i >> 2) * 90]), fix: false })) }, `${p.id}/${name}`)); });
  assert.deepEqual((await t.saved()).writing, texts, 'nothing is added to old records');
  await openWritingDoor(t, '.sheet-side'); assert.deepEqual(await page.evaluate(() => [piece.unit, pageAt, strokes.length]), ['goat', 'page-0', 12]); await t.layout('old text, half done');
  await press('[data-do=step]'); await page.evaluate(() => { state.writing.splice(-1, 0, { ...newPiece(BURSTS[0].id, 6), step: 4, date: today() }); save(); }); // ten minutes in one go would come first
  await openWritingDoor(t, '.step-4'); await teacher(t, 'old text'); await written(page); await press('[data-do=step]'); await t.home('Your writing is finished!');
  // Six are finished. First one sentence of the last text, and right after it the new one
  const next = () => page.evaluate(() => { const { id, minutes, doneToday } = WRITE_BETTER.nextWriting(state, today()); return [id, minutes, doneToday]; });
  await page.evaluate(() => { state.writing.splice(5, 0, { ...newPiece('film', 5), step: 4, date: addDays(today(), -1) }); save(); }); // a text like in a test was not long ago, so the next one is a usual one
  assert.deepEqual(await next(), ['again', 7, true]); const was = await page.evaluate(() => state.writing.find(p => p.unit === 'goat').ink);
  await openWritingDoor(t, '[data-do=chosen]'); assert.equal(await page.evaluate(() => piece.unit), 'goat'); await t.layout('old text, made better'); await t.draw('pen', [await across(page, '.pad canvas')]); await press('[data-do=chosen]');
  await t.write('they fell asleep'); await t.layout('old text, new sentence'); await press('[data-do=wroteBetter]'); await page.waitForSelector('.rewrite.both'); await t.layout('old text, both'); await t.shot('writing-7-again'); await written(page); await press('[data-do=againDone]'); await page.waitForSelector('.look'); // the new text, without a way home first, and without the practice: that was the warm-up
  assert.deepEqual([await page.evaluate(() => state.writing.find(p => p.unit === 'goat').ink), (await t.saved()).writing.length], [was, 9]); await t.edit('s.writing = s.writing.filter(p => texts.includes(p.unit)); '.replace('texts', JSON.stringify(texts.map(p => p.unit)))); await page.reload();
  await page.evaluate(() => { screen = 'parent'; openBlocks.add('writing'); render(); });
  for (let i = 0; i < 6; i++) { await page.locator('.piece summary').nth(i).tap(); await page.waitForFunction(i => document.querySelectorAll('.piece')[i].querySelectorAll('.ink path').length >= 5, i); }
  await page.evaluate(() => { renderedAt = 0; }); await page.locator('.piece [data-do=marks]').last().tap(); await page.waitForSelector('.marking'); assert.equal(await page.locator('.sheet-text path').count(), 1); assert.match(await page.innerText('.marking aside'), /1 \/ 3/); await press('[data-do=table]'); assert.match(await page.innerText('.marking aside'), /1 \/ 6/); await press('[data-do=closeDesk]'); await page.waitForSelector('.parent');
  await t.close();
}
// Two pages full of writing, on a computer made four times slower where that is possible: how long the page is busy for one move of the pen, one line, and turning over
async function writingFull(browser, engine, size, base) {
  const t = await open(browser, engine, size, base, AU, { deviceScaleFactor: 2 }), { page } = t;
  await page.evaluate(async () => {
    const letter = (x, y) => ({ pts: Array.from({ length: 40 }, (_, i) => [x + i * .4 + 5 * Math.sin(i / 4), y - 14 + 14 * Math.cos(i / 5)]) });
    const full = () => Array.from({ length: 6 }, (_, r) => Array.from({ length: 40 }, (_, i) => letter(12 + i * 17, r * 90 + 60))).flat();
    piece = { ...newPiece('goat', Date.now()), step: 3, pages: 2, who: 0, where: 0, picks: [0] }; state.writing.push(piece); kept = { state: 'ready', pages: { 'page-0': full(), 'page-1': full() }, lost: [] };
    screen = 'writing'; showPage('page-1'); render(); inkChanged();
  });
  await written(page);
  if (engine === 'chromium') await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const [move, line, undo, turn, store] = await page.evaluate(async () => {
    const r = canvas.getBoundingClientRect(), send = (name, i) => canvas.dispatchEvent(new PointerEvent(name, { pointerType: 'pen', pointerId: 5, clientX: r.left + 40 + i % 300, clientY: r.top + 40 + i % 7, bubbles: true, cancelable: true }));
    const time = f => { const from = Date.now(); f(); ctx.getImageData(0, 0, 1, 1); return Date.now() - from; }, worst = [];
    const moves = time(() => { for (let l = 0; l < 10; l++) { send('pointerdown', 0); for (let i = 0; i < 100; i++) send('pointermove', i); send('pointerup', 100); } }) / 1000;
    for (let l = 0; l < 8; l++) worst.push(time(() => { send('pointerdown', l * 9); send('pointermove', l * 9 + 4); send('pointerup', l * 9 + 5); }));
    const back = time(() => app.querySelector('[data-pad=undo]').click()), over = time(() => { writingActions.page({ n: 0 }); render(); }), from = Date.now();
    while (saving || unsaved.size) await new Promise(r => setTimeout(r, 4));
    if (kept.pages['page-1'].length !== 240 + 17) throw new Error('not all lines were drawn');
    return [moves, worst.sort((a, b) => a - b)[4], back, over, Date.now() - from];
  });
  console.log(`${engine} ${size} two full pages: ${move.toFixed(2)} ms a move, ${line} ms a line, ${undo} ms Undo, ${turn} ms to turn over, saved ${store} ms later`);
  assert.ok(move < 8 && line < 50 && undo < 400 && turn < 600, 'too slow');
  await t.close();
}

// A wrong answer in each of the four kinds, then one new question. Also the check-up line, the block key, and the child's map.
async function againNow(browser, engine, size, base) {
  const t = await open(browser, engine, size, base), { page, press, shot } = t;
  await press('[data-do=start]');
  // The first check-up question is place value, but not always three digits. Put a three-digit one there so the key is seen at its smallest picture.
  await page.evaluate(() => {
    let made;
    for (let i = 0; i < 60 && !made; i++) {
      const q = PICTURES.KINDS.find(k => k.id === 'place').make(repeatable(11 + i), 2);
      if (q && !q.choices && q.answer >= 100 && /class="hundred"/.test(q.picture || '')) made = q;
    }
    if (!made) throw new Error('no three-digit blocks');
    const line = state.session.items[0].line;
    state.session.items[0] = { kind: 'made', id: made.topic, ...made, level: 2, line };
    render();
  });
  assert.equal(await page.innerText('.start-note'), 'We are finding your starting place. We do not say right or wrong yet.');
  const opening = await page.innerText('#app');
  assert.ok(!/that is right|the answer is|not yet\.|not that one|you chose|you wrote|question \d|\d+ of \d+/i.test(opening), opening);
  const blocksKey = () => page.evaluate(() => {
    const key = document.querySelector('.place-key'), pic = document.querySelector('.picture'), story = document.querySelector('.story'), note = document.querySelector('.start-note');
    const px = el => el ? parseFloat(getComputedStyle(el).fontSize) : 0, left = el => !!el && ['left', 'start'].includes(getComputedStyle(el).textAlign);
    const html = pic ? pic.innerHTML : '';
    return {
      size: px(key), text: key ? key.textContent.replace(/\s+/g, ' ').trim() : '',
      outside: !!key && !!pic && !!(key.compareDocumentPosition(pic) & Node.DOCUMENT_POSITION_FOLLOWING) && !/class="key"|place-key|= 100/.test(html),
      hundreds: html.includes('class="hundred"'),
      note: px(note), noteLeft: left(note), noteDark: !!note && getComputedStyle(note).color === getComputedStyle(story).color,
    };
  });
  const openKey = await blocksKey();
  assert.deepEqual(openKey.text.match(/= \d+/g), ['= 100', '= 10', '= 1'], openKey.text);
  assert.ok(openKey.outside && openKey.hundreds && openKey.size >= 16, JSON.stringify(openKey));
  assert.ok(openKey.note >= 18 && openKey.noteLeft && openKey.noteDark, JSON.stringify(openKey));
  await shot('again-1-start');
  await shot('start-2-place');
  await t.step(false);
  assert.equal(await page.locator('.start-note').count(), 0, 'only before the first check-up question');

  const plant = spec => page.evaluate(spec => {
    const rng = n => repeatable(n);
    let q;
    if (spec.kind === 'math') q = { kind: 'math', id: 'within10', ...SKILLS.find(s => s.id === 'within10').make(rng(spec.seed)) };
    else if (spec.kind === 'think') q = { kind: 'think', id: 'moreThan', ...THINK.find(s => s.id === 'moreThan').make(rng(spec.seed)) };
    else if (spec.kind === 'made') {
      for (let i = 0; i < 80 && !q; i++) {
        const made = PICTURES.KINDS.find(k => k.id === 'place').make(rng(spec.seed + i), 2);
        if (made && !made.choices && made.answer >= 100 && made.topic === 'mt_aPBzD28_mT' && /class="hundred"/.test(made.picture || '')) q = { kind: 'made', id: made.topic, ...made, level: 2 };
      }
    } else {
      for (let i = 0; i < 80 && !q; i++) {
        const lang = makeLanguage('mt_QEr24lqzvH', 1, rng(spec.seed + i), new Set(), []);
        if (lang && !lang.write && lang.choices && lang.level === 1) q = { kind: 'language', id: lang.topic, ...lang };
      }
    }
    if (!q) throw new Error('no question for ' + spec.kind);
    state.placement.done = true;
    state.log.push({ date: today(), seconds: 30, done: false, kind: 'practice' });
    state.session = { date: today(), door: 'today', kind: 'practice', pos: 0, items: [q], at: state.log.length - 1 };
    stepShown = null; typed = ''; strokes = []; screen = 'work';
    window.questionMark = JSON.stringify({ id: q.id, text: q.text, answer: q.answer, sentence: q.sentence || '', picture: q.picture || '', choices: q.choices || [], keys: q.keys || [], level: q.level });
    render();
  }, spec);
  const different = () => page.evaluate(() => {
    const q = current(), first = JSON.parse(questionMark);
    const same = q.text === first.text && q.answer === first.answer && (q.sentence || '') === first.sentence && (q.picture || '') === first.picture
      && JSON.stringify(q.choices || []) === JSON.stringify(first.choices) && JSON.stringify(q.keys || []) === JSON.stringify(first.keys);
    return { again: !!q.again, kind: q.kind, id: q.id, level: q.level, firstLevel: first.level, firstId: first.id, same, try: document.querySelector('.try')?.textContent || '' };
  });
  const frozen = () => page.evaluate(() => JSON.stringify({
    math: state.math, topics: state.topics, think: state.think, progress: progressOf(state),
    thinkLog: state.log[state.session.at].think ?? null, wrong: state.log[state.session.at].wrong ?? null,
  }));

  const kinds = [['math', 3, false], ['think', 4, true], ['made', 5, false], ['language', 6, true]];
  for (const [n, [kind, seed, right]] of kinds.entries()) {
    await plant({ kind, seed });
    await page.waitForTimeout(400);
    if (kind === 'made') {
      const blocks = await blocksKey();
      assert.deepEqual(blocks.text.match(/= \d+/g), ['= 100', '= 10', '= 1'], blocks.text);
      assert.ok(blocks.outside && blocks.hundreds && blocks.size >= 16, JSON.stringify(blocks));
    }
    await t.step(false);
    assert.ok(await page.locator('.steps, .hint, .why, .verdict').count(), kind + ' explanation');
    if (kind === 'made') assert.equal(await page.locator('.place-key').count(), 0, 'the explanation already names the values');
    await shot(`again-${n + 2}-${kind}-wrong`);
    await press('[data-do=next]');
    const now = await different();
    assert.deepEqual([now.again, now.try, now.same], [true, 'Now try one like it.', false], kind);
    const line = await page.evaluate(() => {
      const el = document.querySelector('.try'), story = document.querySelector('.story, .sum, .ask'), s = getComputedStyle(el);
      return { size: parseFloat(s.fontSize), weight: Number(s.fontWeight), align: s.textAlign, dark: s.color === getComputedStyle(story).color };
    });
    assert.ok(line.size >= 20 && line.weight >= 700 && ['left', 'start'].includes(line.align) && line.dark, kind + ' ' + JSON.stringify(line));
    if (kind === 'made') {
      const again = await blocksKey();
      assert.ok(again.outside && again.hundreds && again.size >= 16, JSON.stringify(again));
    }
    assert.equal(now.kind, kind);
    assert.equal(now.id, now.firstId, kind);
    if (Number.isInteger(now.firstLevel)) assert.equal(now.level, now.firstLevel, kind);
    await shot(`again-${n + 2}-${kind}-like`);
    const before = await frozen();
    await t.step(right);
    assert.equal(await frozen(), before, kind + ' records');
    const fresh = await page.evaluate(() => state.log[state.session.at].fresh.at(-1));
    assert.deepEqual(fresh, { kind, id: fresh.id, ok: right });
    if (kind === 'math') {
      assert.equal(await page.evaluate(() => state.session.items.filter(i => i.again).length), 1, 'no chain');
      await press('[data-do=next]');
      assert.equal(await page.evaluate(() => state.session), null, 'the extra was the last question');
    }
  }

  await press('[data-do=home]');
  await t.openParent();
  const parent = await page.innerText('.parent');
  for (const line of ['讲完当场会了', '讲完还不会', '这一步是在找起点。先不说对不对。']) assert.ok(parent.includes(line), line);
  await press('[data-do=home]');
  await press('[data-do=stars]');
  await page.waitForSelector('#legend li', { state: 'attached' });
  assert.equal(await page.locator('#legend li').count(), 4);
  assert.ok(!(await page.innerText('#legend')).includes('Not here yet')); await page.tap('[data-all]');
  await shot('again-map-child');
  await page.evaluate(() => sessionStorage.setItem('ai-tutor-grownup', '1'));
  await page.goto(base + 'map.html');
  await page.waitForSelector('#legend li', { state: 'attached' });
  assert.equal(await page.locator('#legend li').count(), 6);
  assert.ok((await page.innerText('#legend')).includes('网页还没有这类题'));
  await shot('again-map-parent');

  await page.goto(base);
  const yesterday = await page.evaluate(() => {
    const s = newState();
    s.placement.done = true;
    s.placement.date = '2026-01-01';
    s.log = [{ date: '2026-01-01', seconds: 40, done: false, kind: 'practice' }];
    s.session = { date: '2026-01-01', door: 'today', kind: 'practice', pos: 1, at: 0, items: [
      { kind: 'math', id: 'within10', text: '2 + 2 = ?', answer: 4, hint: 'Count.', ok: true, given: 4 },
      { kind: 'math', id: 'within10', text: '3 + 1 = ?', answer: 4, hint: 'Count.' },
    ] };
    const raw = JSON.stringify(s);
    localStorage.setItem('ai-tutor', raw);
    return raw;
  });
  await page.reload();
  assert.equal(await page.evaluate(() => localStorage.getItem('ai-tutor')), yesterday, 'an old half-done session was rewritten');
  assert.equal(await page.locator('.warn').count(), 0);

  await page.evaluate(() => {
    const s = newState();
    s.placement.done = true;
    s.log = [{ date: today(), seconds: 40, done: false, kind: 'practice' }];
    s.session = { date: today(), door: 'today', kind: 'practice', pos: 0, at: 0, items: [
      { kind: 'math', id: 'within10', text: '8 + 5 = ?', answer: 13, hint: 'Start at 8. Count on 5: 9, 10, 11, 12, 13.', ok: false, given: 12 },
    ] };
    localStorage.setItem('ai-tutor', JSON.stringify(s));
  });
  await page.reload();
  assert.equal(await page.locator('.warn').count(), 0);
  await press('[data-do=start]');
  const kept = await page.innerText('#app');
  assert.ok(kept.includes('8 + 5') && kept.includes('You wrote 12'), kept);
  await t.close();
}

(async () => {
  fs.mkdirSync(shots, { recursive: true });
  const server = http.createServer((req, res) => {
    const file = path.join(root, req.url === '/' ? 'index.html' : path.normalize(decodeURIComponent(req.url)));
    if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404).end(); return; }
    const body = fs.readFileSync(file), type = { 'content-type': types[path.extname(file)] || 'text/plain' };
    const part = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''); // Safari's engine plays sound only from a server that can send parts, like GitHub Pages
    if (!part) { res.writeHead(200, type).end(body); return; }
    const from = +part[1], to = Math.min(part[2] ? +part[2] : Infinity, body.length - 1);
    res.writeHead(206, { ...type, 'content-range': `bytes ${from}-${to}/${body.length}` }).end(body.subarray(from, to + 1));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const [only, onlySize, onlyPart] = process.argv.slice(2), browsers = {}; // some parts: node tools/browser-check.js webkit portrait smallLesson,writingOld
  if (only !== 'chromium') browsers.webkit = await webkit.launch();
  if (only !== 'webkit') browsers.chromium = await chromium.launch({ args: ['--mute-audio'] });
  const jobs = Object.entries(browsers).flatMap(([name, b]) => Object.keys(SIZES).filter(size => !onlySize || size === onlySize).flatMap(size => [findStart, againNow, readingDay, readingHelp, languageDay, progress, fits, childAlone, homeSession, oneHand, english, drawings, movingHands, secondTry, mistakes, moreGaps, challenges, quickSums, sound, writing, everyRight, everyWrong, doorsRight, doorsWrong, openings, monthlyTest, doorToDoor, challengeDoor, cutOff, heroes, smallLesson, lessonsDoor, movingLessons, stepLessons, tallSteps, silent, writingDoor, writingUnits, writingAlone, writingBurst, writingQuick, writingOld, writingTrouble, writingFull, writingAsk].filter(f => !onlyPart || onlyPart.split(',').includes(f.name)).map(async f => {
    const from = Date.now();
    await f(b, name, size, base);
    console.log(`ok  ${name} ${size} ${f.name} ${Math.round((Date.now() - from) / 1000)}s`);
  })));
  const results = await Promise.allSettled(jobs);

  // Opening the file by double click works too
  const page = await Object.values(browsers)[0].newPage();
  await page.addInitScript(stubSpeech, AU);
  await page.goto('file://' + path.join(root, 'index.html'));
  await page.waitForFunction(() => { try { return !!state; } catch { return false; } });
  await page.click('[data-hero=lucy]'); await page.waitForTimeout(400); await page.tap?.('[data-do=start]').catch(() => page.click('[data-do=start]')); // buttons ignore the first moment
  await page.waitForSelector('.work');
  await page.evaluate(() => document.fonts.load('40px "Edu SA Beginner"'));
  const font = await page.evaluate(() => [...document.fonts][0].status);
  console.log(`file:// opens, font ${font}`);

  for (const b of Object.values(browsers)) await b.close();
  server.close();
  const failed = results.filter(r => r.status === 'rejected');
  failed.forEach(r => console.error(r.reason));
  process.exitCode = failed.length || font !== 'loaded' ? 1 : 0;
})();
