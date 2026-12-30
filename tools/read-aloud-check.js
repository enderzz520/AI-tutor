// Walks through the Listen door in WebKit (lying) and Chromium (standing): the choice and changing it, a story and telling it, reading aloud with a made-up microphone, reading words, ticks after dictation, and the parent page with the weekly check.
// Silent, and it never records the room: see quiet.js. Run:  NODE_PATH=<folder>/node_modules node tools/read-aloud-check.js [webkit|chromium] [part,part]    SHOTS=<folder> saves pictures
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const playwright = require('./quiet.js'), root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.ttf': 'font/ttf', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
// The page keeps silent in a test. Here it may play: quiet.js has taken the loudspeaker away. voices: none at first, then an Australian one, as on an iPad
const pretend = ({ late, none }) => {
  Object.defineProperty(navigator, 'webdriver', { value: false });
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  let voices = late || none ? [] : [{ name: 'AU', lang: 'en-AU' }];
  const heard = new EventTarget();
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => voices, cancel() {}, speak(u) { spoken.push(u.text); }, addEventListener: heard.addEventListener.bind(heard), removeEventListener: heard.removeEventListener.bind(heard), set onvoiceschanged(f) { heard.addEventListener('voiceschanged', f); } } });
  window.voicesArrive = () => { voices = [{ name: 'AU', lang: 'en-AU' }]; heard.dispatchEvent(new Event('voiceschanged')); };
};

async function walk(engine, base) {
  const browser = await playwright[engine].launch(), viewport = engine === 'webkit' ? { width: 1024, height: 690 } : { width: 810, height: 1000 };
  const open = async (how = {}, before) => {
    const context = await browser.newContext({ viewport, hasTouch: true }), page = await context.newPage(), problems = [];
    page.setDefaultTimeout(30000); // many pages open at once, and the computer can be busy
    await context.addInitScript(() => { try { localStorage.getItem('ai-tutor-hero') ?? localStorage.setItem('ai-tutor-hero', 'smarthog'); } catch {} }); // a friend was picked long ago
    await context.addInitScript(pretend, how); if (before) await context.addInitScript(before);
    page.on('pageerror', e => problems.push(e.message)); page.on('dialog', d => d.accept());
    page.on('request', r => { if (!r.url().replace('blob:', '').startsWith(base)) problems.push('outside request ' + r.url()); });
    const load = async () => { await page.waitForFunction(() => { try { return document.readyState === 'complete' && !!state; } catch { return false; } }); };
    const t = {
      page, problems,
      press: async sel => { await page.waitForTimeout(360); await page.locator(sel).first().tap(); },
      see: sel => page.locator(sel).first().waitFor(),
      saved: () => page.evaluate(() => JSON.parse(localStorage.getItem('ai-tutor'))),
      reload: async () => { await page.reload(); await load(); },
      edit: async f => { await t.reload(); await page.evaluate(f => { const s = JSON.parse(localStorage.getItem('ai-tutor')) || newState(); new Function('s', f)(s); localStorage.setItem('ai-tutor', JSON.stringify(s)); }, f); await t.reload(); },
      part: async part => { if (await page.locator('[data-do=home]').count()) await t.press('[data-do=home]'); await t.press('[data-door=listen]'); await t.press(`[data-part=${part}]`); },
      // One Hear it at most. Every button and every line of the text is on the screen, big enough, and nothing lies on something else
      layout: async (what, name) => {
        await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))));
        const bad = await page.evaluate(() => {
          const out = document.querySelectorAll('.work .hear').length > 1 || document.querySelectorAll('.left').length > 1 ? ['a second Hear it, or a second number of questions'] : [], el = document.scrollingElement, boxes = [...document.querySelectorAll('.work button, .work p, .work h1')].filter(b => b.offsetParent);
          if (el.scrollHeight > innerHeight || el.scrollWidth > innerWidth) out.push(`scrolls: ${el.scrollWidth} × ${el.scrollHeight}`);
          for (const b of boxes) { const r = b.getBoundingClientRect(); if (r.top < 0 || r.left < 0 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1) out.push('off the screen: ' + b.textContent); if (b.scrollWidth > b.clientWidth + 1 && getComputedStyle(b).display !== 'inline') out.push('cut: ' + b.textContent); }
          for (const s of document.querySelectorAll('.work .show, .work .do')) if (s.scrollHeight > s.clientHeight + 1) out.push(`${s.className} is ${s.scrollHeight - s.clientHeight} too tall`);
          const flat = boxes.filter(b => !boxes.some(x => x !== b && x.contains(b)) );
          for (const [i, a] of flat.entries()) for (const b of flat.slice(i + 1)) { if ([a, b].some(x => x.matches('.show-me.beside'))) continue; /* it floats: the words go around it */ const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) out.push(`on top of each other: ${a.textContent} / ${b.textContent}`); }
          return out;
        });
        assert.deepEqual(bad, [], `${engine} ${what}`);
        if (name && process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, `${engine}-${name}.png`) });
      },
      close: async () => { assert.deepEqual(problems, []); await context.close(); },
    };
    await page.goto(base + 'index.html'); await load(); await page.evaluate(() => document.fonts.ready);
    await t.edit('s.placement.done = true; s.placement.group = 6; s.reading.level = 1;');
    return t;
  };
  const begin = async (t, say) => { await t.part('aloud'); await t.press('[data-do=aloudGo]'); if (say) await t.press(`[data-do=aloud${say}]`); };
  // Three words of the piece: read first, then heard. wrong: the number of the one that is chosen wrong
  const quiz = async (t, wrong = -1, names = {}) => {
    await t.see('[data-do=quizSaid]'); const n = await t.page.evaluate(() => current().quiz.words.length);
    for (let i = 0; i < n; i++) {
      await t.layout(`check ${i}`, names[i] && `${names[i]}-1`); assert.equal(await t.page.locator('[data-do=hear]').count(), 0, 'read it first'); await t.press('[data-do=quizSaid]'); await t.layout(`check ${i} to hear`, names[i] && `${names[i]}-2`);
      await ear(t, i !== wrong); assert.equal(await t.page.innerText('.verdict'), i === wrong ? 'Not yet.' : 'Yes, that is right.'); await t.layout(`check ${i} answered`, names[i] && `${names[i]}-3`); await t.press('[data-do=earNext]');
    }
    return n;
  };
  const toTheEnd = async (t, why) => {
    const { page, press, see } = t;
    await see('[data-do=aloudGo]'); if (why) assert.match(await page.innerText('.do'), why); await t.layout('without a recording');
    await press('[data-do=aloudGo]'); await t.layout('to a grown-up', 'live'); await press('[data-do=aloudStop]'); await press('[data-do=aloudWords]'); await quiz(t); await press('[data-do=aloudGo]'); await press('[data-do=aloudStop]'); await t.layout('read twice'); await press('[data-do=aloudDone]'); await see('.home');
    assert.equal(Object.keys((await t.saved()).spell.read).length, 1); await t.close();
  };
  const LONG = 11500; // a piece of 44 words takes at least 10 seconds: a shorter recording is asked for again
  // Hears all three and chooses the right one, or a wrong one. Reads the word that grows first
  const ear = async (t, right) => { const order = await t.page.evaluate(() => earHome(current()).ears.order), last = order.findIndex(w => (w === 0) === right); for (const i of [0, 1, 2].filter(i => i !== last).concat(last)) { assert.ok(await t.page.locator('[data-do=earCheck]').isDisabled() || i === last); await t.page.locator(`[data-ear="${i}"]`).tap(); } await t.press('[data-do=earCheck]'); };
  // A silly word: two times, with other words the second time
  const twice = async (t, right = true, name) => {
    const words = () => t.page.evaluate(() => current().ears.words), first = await words(); await ear(t, true); assert.equal(await t.page.innerText('.verdict'), 'Yes, that is right.'); await t.press('[data-do=earNext]');
    const second = await words(); assert.ok(!second.some(w => first.includes(w)), 'other words'); await t.layout('the second time', name); await ear(t, right);
  };
  const grow = async (t, name) => {
    const { page, press, layout } = t; await layout('the sounds', name && 'grow-1'); assert.ok(await page.locator('[data-do=ladderUp]').isDisabled()); for (const b of await page.locator('[data-rung]').all()) await b.tap();
    await press('[data-do=ladderUp]'); await layout('the word', name && 'grow-2'); assert.equal(await page.locator('[data-do=hear]').count(), 0, 'read it first'); await press('[data-do=ladderUp]'); await layout('the long word', name && 'grow-3'); await press('[data-do=ladderUp]'); await layout('which one was it', name && 'grow-4');
    await ear(t, true); assert.equal(await page.innerText('.verdict'), 'Yes, that is right.'); await layout('grown', name && 'grow-5'); await press('[data-do=earNext]');
  };
  const parts = {
    // Told about the microphone, recorded, heard, three hard lines, hard words, practised, once more, both. With a closed page in between
    async aloud() {
      const t = await open(), { page, press, see, layout, saved } = t, mics = () => page.evaluate(() => [hushed.mics.length, hushed.mics.flatMap(s => s.getTracks()).filter(x => x.readyState === 'live').length]);
      const read = async () => { await see('[data-do=aloudStop]'); assert.deepEqual((await mics())[1], 1); await page.waitForTimeout(LONG); await layout('recording', 'aloud-3-recording'); assert.equal(await page.locator('[data-do=hear]').count(), 0, 'no voice into the recording'); await press('[data-do=aloudStop]'); };
      await press('[data-door=listen]'); await layout('the choice', 'choice'); assert.equal(await page.locator('[data-do=pickAnother]').count(), 0); const part = () => page.innerText('.left'); assert.equal(await page.locator('.parts small').count(), 1, 'one is for today');
      await press('[data-part=aloud]'); await layout('look', 'aloud-1-look'); assert.equal(await part(), 'Part 1 of 5');
      await press('[data-do=hear]'); assert.ok((await page.evaluate(() => spoken.length)) > 0);
      await press('[data-do=aloudGo]'); await layout('may I record', 'aloud-2-ask'); assert.equal(await page.locator('[data-do=hear]').count(), 1); assert.deepEqual(await mics(), [0, 0], 'nothing is recorded before the child says yes');
      await press('[data-do=aloudYes]'); await read();
      await see('[data-hard-line]'); assert.equal((await mics())[1], 0, 'the microphone is off again'); assert.equal(await part(), 'Part 2 of 5');
      await press('[data-do=aloudAll]'); assert.ok(await page.evaluate(() => hushed.last[2] > 1), 'all of it plays'); assert.equal(await page.innerText('[data-do=aloudLines]'), 'No hard lines');
      for (const i of [5, 1, 3, 2]) await page.locator(`[data-hard-line="${i}"]`).tap(); await layout('hard lines', 'aloud-4-lines');
      assert.deepEqual((await saved()).session.items[0].lines, [1, 5], 'two at most, in order'); await press('[data-do=aloudLines]');
      await see('.oneline'); await layout('line 1', 'aloud-4-line'); assert.equal(await part(), 'Part 3 of 5'); assert.equal(await page.innerText('.oneline'), await page.evaluate(() => READ_OUT.PIECES[current().id].lines[1]));
      const lines = 2;
      assert.equal(await page.locator('[data-do=aloudNext]').count(), 0, 'listen first'); const before = await page.evaluate(() => hushed.played); await press('[data-do=aloudModel]'); assert.ok(await page.evaluate(() => hushed.played) > before); await see('.lit'); await page.waitForTimeout(700); assert.ok(await page.locator('.lit').count() <= 1, 'one word at a time'); await layout('your turn', 'aloud-4-turn');
      await press('[data-do=aloudMine]'); const [, from, long] = await page.evaluate(() => hushed.last); assert.ok(from >= 0 && long > .2 && long < 5, `${from} ${long}`);
      const said = await page.evaluate(() => hushed.played); await press('[data-do=aloudModel]'); assert.ok(await page.evaluate(() => hushed.played) > said);
      assert.equal(await page.innerText('[data-do=aloudNext]'), 'I read it'); await press('[data-do=aloudNext]'); await t.reload(); await press('[data-door=listen]'); await see('.oneline'); assert.match(await page.innerText('.count'), /^Hard line 2 of 2/); await press('[data-do=aloudModel]'); await press('[data-do=aloudMine]'); assert.ok(await page.evaluate(() => hushed.last?.length === 3), 'the recording is still there');
      for (let n = 2; n <= lines; n++) { if (n > 2) await press('[data-do=aloudModel]'); await layout(`line ${n}`); await press('[data-do=aloudNext]'); }
      await layout('hard words', 'aloud-5-tap'); assert.equal(await part(), 'Part 4 of 5'); await page.locator('[data-hard]').nth(3).tap(); await page.locator('[data-hard]').nth(9).tap(); await layout('two tapped', 'aloud-6-tapped');
      const hard = (await saved()).session.items[0].hard; assert.equal(hard.length, 2);
      await press('[data-do=aloudWords]'); await layout('a word', 'aloud-7-word'); await press('[data-do=hear]'); await press('[data-do=aloudSaid]'); await press('[data-do=aloudSaid]');
      assert.equal(await part(), 'Part 4 of 5'); assert.equal(await quiz(t, 1, { 0: 'quiz-right', 1: 'quiz-wrong' }), 3); assert.deepEqual((await saved()).session.items[0].quiz.got, [true, false, true]);
      await layout('once more'); assert.equal(await part(), 'Part 5 of 5'); await press('[data-do=aloudGo]'); await read();
      await see('[data-take=last]'); await layout('both', 'aloud-8-both');
      for (const x of ['first', 'last']) { await page.evaluate(() => { delete hushed.last; }); await press(`[data-take=${x}]`); assert.ok(await page.evaluate(() => hushed.last?.[2] > 1), x + ' plays'); }
      await press('[data-do=aloudDone]'); await see('.home');
      const s = await saved(), [r] = Object.values(s.spell.read); assert.deepEqual([r.times, r.stuck, r.words, r.seconds.length], [1, 2, hard, 2]); assert.deepEqual([r.ear, Object.keys(s.spell.tricky)], [[2, 3], ['frog']]); assert.ok(r.seconds.every(x => x >= 9 && x < 25), `${r.seconds}`); assert.equal(r.redo, undefined); assert.ok(!JSON.stringify(s).includes('audio/'), 'no recording in the records');
      // The parent page: what was read, and all recordings away
      await page.evaluate(() => { screen = 'parent'; render(); }); const block = () => page.locator('[data-do=voiceWipe]').count(); assert.equal(await block(), 1);
      const text = await page.evaluate(() => document.body.textContent); assert.match(text, /现在存着 2 个录音/); assert.match(text, /每分钟大约 \d+ 个词/); assert.match(text, /不上传/); assert.match(text, /3 个对 2 个/); assert.match(text, /还会再问的词：frog/);
      await page.evaluate(() => { for (let d = document.querySelector('[data-do=voiceWipe]').closest('details'); d; d = d.parentNode.closest('details')) d.open = true; }); await press('[data-do=voiceWipe]'); await page.waitForFunction(() => document.getElementById('voice-wiped')?.textContent === '已删掉。');
      assert.equal(await block(), 0); await t.reload(); assert.equal(await page.evaluate(async () => { await VOICES.look(); return VOICES.kept().length; }), 0);
      await t.close();
    },
    // Not allowed, no recorder at all, "no", cannot be played, or nothing heard: it always goes on, up to the end
    async refused() { const t = await open({}, () => { window.micMode = 'refused'; }); await begin(t, 'Yes'); await toTheEnd(t, /microphone is not on/); },
    async noRecorder() { const t = await open({}, () => { delete window.MediaRecorder; }); await begin(t); await toTheEnd(t, /microphone is not on/); },
    async no() { const t = await open(); await begin(t, 'No'); await toTheEnd(t); },
    async cannotPlay() {
      const t = await open({}, () => { AudioContext.prototype.decodeAudioData = () => Promise.reject(new Error('no')); window.Audio = function () { this.pause = () => {}; setTimeout(() => this.onerror?.()); }; }), { press, see } = t;
      await begin(t, 'Yes'); await see('[data-do=aloudStop]'); await t.page.waitForTimeout(1000); await press('[data-do=aloudStop]'); await see('[data-hard]'); await press('[data-do=aloudWords]'); await quiz(t); await press('[data-do=aloudGo]'); await press('[data-do=aloudStop]'); await press('[data-do=aloudDone]'); await see('.home'); await t.close();
    },
    async nothingHeard() {
      const t = await open({}, () => { window.micMode = 'silent'; }); await begin(t, 'Yes'); await t.see('[data-do=aloudStop]'); await t.page.waitForTimeout(800); await t.press('[data-do=aloudStop]');
      await t.page.waitForFunction(() => /could not hear you/.test(document.body.innerText)); await t.layout('nothing heard'); await t.press('[data-do=aloudNo]'); await toTheEnd(t);
    },
    // Far too short to be all of it: asked for again, once. The parent page says so
    async tooShort() {
      const t = await open(), { page, press, see } = t, take = async ms => { await see('[data-do=aloudStop]'); await page.waitForTimeout(ms); await press('[data-do=aloudStop]'); };
      await begin(t, 'Yes'); await take(1500); await page.waitForFunction(() => /very short/.test(document.body.innerText)); await t.layout('too short', 'too-short'); assert.equal(await page.evaluate(() => VOICES.kept().length), 0, 'not kept');
      await press('[data-do=aloudGo]'); await take(LONG); await see('[data-hard-line]'); assert.deepEqual((await t.saved()).session.items[0].redo, [{ why: 'short', fixed: true }]);
      await press('[data-do=aloudLines]'); await press('[data-do=aloudWords]'); await quiz(t); await press('[data-do=aloudGo]'); await take(7500); await page.waitForFunction(() => /very fast/.test(document.body.innerText)); await press('[data-do=aloudGo]'); await take(1500); await see('[data-do=aloudDone]'); await press('[data-do=aloudDone]'); await see('.home');
      assert.deepEqual((await t.saved()).spell.read.frog.redo, ['fast', false]); await page.evaluate(() => { screen = 'parent'; render(); }); assert.match(await page.evaluate(() => document.body.textContent), /太快，不像在读，请孩子再读一次；第二次还是不对/); await t.close();
    },
    // Three lines of a short text, with a recording, without one, and after a refused microphone
    async three() {
      const put = t => t.page.evaluate(() => { const { item } = READ_OUT.linesAfter('snail', state); state.session = { date: today(), door: 'today', at: 0, kind: 'practice', pos: 0, more: true, items: [item] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice' }]; screen = 'work'; typed = ''; render(); });
      const t = await open(), { page, press, see, layout } = t; await put(t); assert.equal(await page.locator('.piece p').count(), 3); await layout('three lines', 'three-1'); await press('[data-do=hear]'); await press('[data-do=threeGo]'); await layout('may I'); await press('[data-do=threeYes]'); await see('[data-do=threeStop]'); await layout('recording three'); await page.waitForTimeout(1200); await press('[data-do=threeStop]');
      await page.waitForFunction(() => /very (short|fast)/.test(document.body.innerText)); await layout('three again'); await press('[data-do=threeGo]'); await see('[data-do=threeStop]'); await page.waitForTimeout(9000); await press('[data-do=threeStop]'); await see('[data-do=tellHear]'); await layout('three heard', 'three-2'); await press('[data-do=tellHear]'); assert.ok(await page.evaluate(() => hushed.last?.length > 1)); await press('[data-do=threeDone]'); await see('.home');
      const [r] = Object.values((await t.saved()).spell.lines); assert.equal(r.redo[1], true); await t.close();
      const n = await open({}, () => { window.micMode = 'refused'; }); await put(n); await n.press('[data-do=threeGo]'); await n.press('[data-do=threeYes]'); await n.page.waitForFunction(() => /microphone is not on/.test(document.body.innerText)); await n.layout('three without'); await n.press('[data-do=threeDone]'); await n.see('.home'); await n.close();
    },
    // Leaving in the middle of a recording turns the microphone off
    async leaving() {
      const t = await open(); await begin(t, 'Yes'); await t.see('[data-do=aloudStop]'); await t.press('[data-do=home]'); assert.equal(await t.page.evaluate(() => hushed.mics[0].getTracks()[0].readyState), 'ended'); await t.press('[data-door=listen]'); await t.see('[data-do=aloudGo]'); await t.close();
    },
    // The wrong part was opened: back to the choice, nothing is left of it. A part that was begun waits, also over a closed page, and comes back at the end of another one
    async another() {
      const t = await open(), { page, press, layout, saved } = t, tags = () => page.locator('.parts small').allInnerTexts();
      await t.part('hear'); await layout('a story', 'another-1'); await press('[data-do=home]'); await press('[data-door=listen]'); await press('[data-do=pickAnother]'); assert.ok(!(await tags()).includes('Keep going'), 'only opened');
      await press('[data-part=aloud]'); await press('[data-do=aloudGo]'); await press('[data-do=aloudYes]'); await t.see('[data-do=aloudStop]'); await page.waitForTimeout(1500); await press('[data-do=pickAnother]'); assert.equal(await page.evaluate(() => hushed.mics[0].getTracks()[0].readyState), 'ended', 'the microphone is off');
      await press('[data-part=aloud]'); await press('[data-do=aloudGo]'); await t.see('[data-do=aloudStop]'); await page.waitForTimeout(LONG); await press('[data-do=aloudStop]'); await t.see('[data-hard-line]'); await press('[data-do=pickAnother]'); assert.ok((await tags()).includes('Keep going')); await layout('one waits', 'another-2');
      await press('[data-part=write]'); assert.ok(!['pick', 'hear', 'aloud', 'decode'].includes(await page.evaluate(() => current().kind))); await layout('words'); const words = (await saved()).session.items.length; await press('[data-do=pickAnother]');
      await t.reload(); await press('[data-door=listen]'); await press('[data-part=decode]'); await grow(t); for (let n = 0; n < 8; n++) { await press('[data-do=decodeHear]'); if (n < 4) await press('[data-do=decodeRight]'); else { await twice(t); await press('[data-do=earNext]'); } }
      await t.see('.parts'); assert.deepEqual(await tags(), ['Keep going']); assert.equal((await saved()).log.at(-1).done, true, 'one part is enough for the door'); await layout('the choice again', 'another-3');
      await press('[data-part=write]'); assert.equal(await page.evaluate(() => state.session.items.length - state.session.pos), words, 'the words are all there'); await press('[data-do=pickAnother]');
      await press('[data-part=aloud]'); await t.see('[data-hard-line]'); await press('[data-do=aloudAll]'); assert.ok(await page.evaluate(() => hushed.last[2] > .5), 'its recording as well'); await t.close();
    },
    // A long story: answers that are written, the text, and telling it with a recording that is not stored
    async story() {
      const t = await open(), { page, press, see, layout, saved } = t, letters = async w => { for (const l of w) await page.locator(`[data-letter="${l}"]`).tap(); };
      await page.evaluate(() => { for (const x of LISTENING.filter(x => !x.long)) state.spell.heard[x.id] = { date: addDays(today(), -2), right: 3, of: 3 }; }); await t.part('hear');
      assert.equal(await page.evaluate(() => current().id), 'campnotice', 'the long ones come at the third level'); await page.evaluate(() => { current().id = 'guineapigs'; render(); }); await press('[data-do=ready]');
      await layout('a word to write', 'story-1'); await letters('White'.toLowerCase()); await press('[data-do=spellCheck]'); assert.match(await page.innerText('.verdict'), /^Yes/); await layout('written'); await press('[data-do=hearNext]');
      await page.evaluate(() => { const q = current(); document.querySelector(`[data-pick="${q.orders[q.got.length].indexOf(1)}"]`).click(); }); await press('[data-do=check]');
      // The first wrong answer: no answer yet, only the part of the story, also after the page was closed
      assert.equal(await page.innerText('.verdict'), 'Not yet.'); await layout('that part again', 'story-again'); assert.equal(await page.locator('.right, [data-do=hearNext]').count(), 0); const partSaid = await page.evaluate(() => { const n = SPELLING.spoken(listenPart('guineapigs', 1)).length; return spoken.length >= n; }); assert.ok(partSaid);
      await t.reload(); await press('[data-door=listen]'); await press('[data-do=hearPart]'); await layout('that part, later'); assert.deepEqual((await saved()).session.items.at(-1).got, [true]);
      await page.evaluate(() => { const q = current(); document.querySelector(`[data-pick="${q.orders[q.got.length].indexOf(2)}"]`).click(); }); await press('[data-do=check]'); assert.equal(await page.innerText('.verdict'), 'Not that one.'); assert.equal(await page.innerText('.tip'), await page.evaluate(() => LISTENING.find(t => t.id === 'guineapigs').ask[1][3]), 'a wrong answer gets the same words from the story'); await press('[data-do=hearNext]');
      while (await page.locator('[data-pick]').count()) { await page.evaluate(() => { const q = current(); document.querySelector(`[data-pick="${q.orders[q.got.length].indexOf(0)}"]`).click(); }); await press('[data-do=check]'); await press('[data-do=hearNext]'); }
      await see('.heard'); await layout('the text', 'story-2'); assert.ok(await page.evaluate(() => { const b = document.querySelector('.heard'); b.scrollTop = 1e4; return b.scrollTop > 0 || b.scrollHeight <= b.clientHeight; }), 'the end can be reached');
      await press('[data-do=hearDone]'); assert.equal(await page.innerText('.left'), 'Part 3 of 3'); await layout('tell it', 'story-3'); assert.deepEqual((await saved()).spell.heard.guineapigs.right, 4, 'it counts already');
      await press('[data-do=tellRecord]'); await layout('may I'); await press('[data-do=tellYes]'); await see('[data-do=tellStop]'); await page.waitForTimeout(1200); await layout('telling'); await press('[data-do=tellStop]'); await see('[data-do=tellHear]'); await layout('told', 'story-4');
      await press('[data-do=tellHear]'); assert.ok(await page.evaluate(() => hushed.last?.length > 1)); assert.equal(await page.evaluate(async () => { await VOICES.look(); return VOICES.kept().length; }), 0, 'not stored'); await press('[data-do=tellDone]'); await see('.home'); await t.close();
      const n = await open({}, () => { window.micMode = 'refused'; }); await n.page.evaluate(() => { state.session = { date: today(), door: 'listen', at: 0, kind: 'practice', pos: 0, more: true, items: [{ kind: 'hear', id: 'oldbook', plays: 1, ready: true, got: [], orders: Array(5).fill([0, 1, 2, 3]) }] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice', door: 'listen' }]; screen = 'work'; typed = ''; render(); });
      await n.layout('a number to write', 'story-5'); await n.press('[data-key="8"]'); await n.press('[data-do=check]'); assert.match(await n.page.innerText('.work'), /You wrote 8[^]*this part again/); await n.layout('a wrong number', 'story-number'); await n.press('[data-key="9"]'); await n.press('[data-do=check]'); assert.match(await n.page.innerText('.verdict'), /^Yes/); assert.deepEqual(await n.page.evaluate(() => current().got), [false], 'the first try counts');
      await n.page.evaluate(() => { Object.assign(current(), { got: [1, 1, 1, 1, 1], told: true, given: undefined }); render(); }); await n.press('[data-do=hearDone]'); await n.press('[data-do=tellRecord]'); await n.press('[data-do=tellYes]'); await n.page.waitForFunction(() => /cannot record you/.test(document.body.innerText)); await n.layout('no microphone'); await n.press('[data-do=tellDone]'); await n.see('.home'); await n.close();
    },
    // Once a week a grown-up listens: ticks, one word crossed out, stored, and the word comes first the next time
    async check() {
      const t = await open(), { page, press, saved } = t, parent = async () => { await page.evaluate(() => { openBlocks.add('listen-check'); screen = 'parent'; render(); }); };
      await begin(t, 'Yes'); await t.see('[data-do=aloudStop]'); await page.waitForTimeout(LONG); await press('[data-do=aloudStop]'); await press('[data-do=aloudLines]'); await press('[data-do=aloudWords]'); await quiz(t); await press('[data-do=aloudGo]'); await t.see('[data-do=aloudStop]'); await page.waitForTimeout(LONG); await press('[data-do=aloudStop]'); await press('[data-do=aloudDone]');
      await parent(); assert.match(await page.innerText('.listen-check'), /这周还没听/); await page.evaluate(() => { delete hushed.last; }); assert.deepEqual(await page.locator('.listen-check [data-do=takePlay]').allInnerTexts(), ['放第一次的录音', '放最近一次的录音']); await press('.listen-check [data-take="frog/first"]'); await page.waitForFunction(() => hushed.last?.[2] > .5); await page.evaluate(() => { delete hushed.last; }); await press('.listen-check [data-take="frog/last"]'); await page.waitForFunction(() => hushed.last?.[2] > .5); assert.equal(await page.locator('td [data-do=takePlay]').count(), 2, 'and in the table of what was read');
      const box = await page.locator('[data-do=checkWord]').first().boundingBox(); await press('[data-do=checkWord]'); assert.ok(Math.abs((await page.locator('[data-do=checkWord]').first().boundingBox()).y - box.y) < 3, 'the page stays where it is');
      await press('[data-do=checkMark]'); await page.locator('.listen-check').scrollIntoViewIfNeeded(); if (process.env.SHOTS) await page.locator('.listen-check').screenshot({ path: path.join(process.env.SHOTS, `${engine}-check.png`) });
      assert.ok(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth)); await press('[data-do=checkSave]'); assert.match(await page.innerText('#check-told'), /记下了。下次朗读先练：this。以后/); assert.match(await page.innerText('.listen-check summary'), /这周听过了/);
      const [c] = Object.values((await saved()).spell.check); assert.deepEqual(c, { id: 'frog', wrong: ['this'], marks: [true, false, false] });
      await parent(); assert.match(await page.innerText('.listen-check'), /请特别听这几个词：[^]*this[^]*（[^）]+）/);
      await press('[data-do=home]'); await t.part('aloud'); assert.match(await page.innerText('.count'), /From last time: word 1 of 1/); assert.equal(await page.innerText('.left'), 'Part 1 of 6'); await t.layout('the word from last time', 'check-word'); await press('[data-do=aloudSaid]'); await t.see('[data-do=aloudGo]');
      // And it is asked before reading words, until it is right
      assert.deepEqual((await saved()).spell.tricky, { this: await page.evaluate(() => today()) }); await press('[data-do=pickAnother]'); await press('[data-part=decode]'); assert.match(await page.innerText('.count'), /From last time: Word 1 of 1/); assert.equal(await page.innerText('.word'), 'this'); assert.equal(await page.innerText('.left'), '9 to go'); await t.layout('before reading words', 'check-decode');
      await press('[data-do=quizSaid]'); await ear(t, true); await press('[data-do=earNext]'); await grow(t); for (let n = 0; n < 7; n++) { await press('[data-do=decodeHear]'); if (n < 3) await press('[data-do=decodeRight]'); else { await twice(t); await press('[data-do=earNext]'); } }
      await t.see('.home'); assert.deepEqual((await saved()).spell.tricky, {}); await t.close();
    },
    // Eight words, one wrong: its sound is shown again. Straight from a button with readOut as well
    async decode() {
      const t = await open(), { page, press, layout, saved } = t;
      await page.evaluate(() => { const b = document.createElement('button'); b.id = 'due'; b.dataset.do = 'readOut'; b.dataset.part = 'decode'; b.textContent = 'x'; b.style.cssText = 'position:fixed;top:0;left:0;z-index:9'; app.append(b); });
      await press('#due'); assert.equal(await page.evaluate(() => current().kind), 'decode');
      const left = () => page.innerText('.left'); assert.equal(await left(), '9 to go', 'the word that grows, and eight'); await grow(t, 1);
      for (let n = 0; n < 8; n++) {
        assert.equal(await left(), n < 7 ? `${8 - n} to go` : 'Last one'); assert.equal(await page.locator('[data-do=hear]').count(), 0, 'read it first');
        await layout(`word ${n}`, n === 5 ? 'decode-1-silly' : ''); await press('[data-do=decodeHear]'); await layout(`word ${n} heard`, n === 5 ? 'decode-2-heard' : '');
        if (n < 4) { await press('[data-do=decodeRight]'); continue; }
        await t.reload(); await press('[data-door=listen]'); await twice(t, n !== 5, n === 5 ? 'decode-2-twice' : ''); await layout('heard or not', n === 5 ? 'decode-3-wrong' : n === 6 ? 'decode-3-right' : ''); assert.equal(await page.innerText('.verdict'), n === 5 ? 'Not yet.' : 'Yes, that is right.'); await press('[data-do=hear]'); await press('[data-do=earNext]');
      }
      assert.deepEqual(await page.evaluate(() => spoken.map(u => u.text ?? u).flatMap(s => s.toLowerCase().match(/[a-z]+/g) ?? []).filter(w => SILLY_ASKS[w])), [], 'the voice never says a silly word');
      await layout('the sound again', 'decode-4-sound'); await press('[data-do=decodeReady]'); await press('[data-do=decodeHear]'); await press('[data-do=earUnsure]'); await layout('not sure'); await press('[data-do=earNext]'); await t.see('.home');
      const of = Object.values((await saved()).spell.decode); assert.equal(of.reduce((n, r) => n + r.of, 0), 9, 'eight, and the word that grows'); assert.equal(of.reduce((n, r) => n + r.right, 0), 8); assert.equal(of.filter(r => r.slip).length, 1);
      await page.evaluate(() => { screen = 'parent'; render(); }); assert.match(await page.evaluate(() => document.body.textContent), /应该和 [a-z]+ 一样，孩子选了 [a-z]+/);
      await t.close();
    },
    // The words of a dictation that were not ticked
    async ticks() {
      const t = await open(), { page, press, layout, saved } = t;
      await page.evaluate(() => { state.session = { date: today(), door: 'listen', at: 0, kind: 'practice', pos: 0, more: true, items: [{ kind: 'dict', id: 'b20', wrote: true, order: [0, 1, 2], given: 0, step: SPELLING.hardWords('b20').length + 2, marks: [true, true, true] }] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice', door: 'listen' }]; screen = 'work'; typed = ''; strokes = []; stepShown = null; const { step } = current(); current().step = 0; current().wrote = false; render(); strokes = [{ pts: [[20, 20], [60, 60]] }]; Object.assign(current(), { step, wrote: true }); render(); });
      await layout('ticks', 'ticks-1'); const n = await page.locator('[data-tick]').count(); assert.equal(n, 6);
      for (let i = 0; i < n; i++) if (i !== 1) await page.locator(`[data-tick="${i}"]`).tap();
      await layout('ticked', 'ticks-2'); await press('[data-do=dictDone]'); assert.deepEqual((await saved()).spell.left, { bought: 1 }); await t.close();
    },
    // The voices arrive late, or never
    async voices() {
      const t = await open({ late: true }), { page, press, layout } = t; await t.part('aloud'); await layout('no voice yet'); const before = await page.innerText('.piece');
      await page.evaluate(() => voicesArrive()); await page.waitForTimeout(300); assert.equal(await page.innerText('.piece'), before); await layout('the voice has come'); await press('[data-do=hear]'); assert.ok(await page.evaluate(() => spoken.length)); await t.close();
      const none = await open({ none: true }); await none.part('decode'); for (const b of await none.page.locator('[data-rung]').all()) await b.tap(); for (let i = 0; i < 3; i++) await none.press('[data-do=ladderUp]'); await none.press('[data-do=decodeHear]'); await none.page.waitForTimeout(3500); await none.layout('no voice', 'no-voice'); await none.press('[data-do=decodeRight]'); await none.close();
    },
    // Every piece, every silly word and every story question fits on the screen, in each state
    async fits() {
      const t = await open(), { page, layout } = t;
      const show = async (item, what, name) => { await page.evaluate(item => { state.session = { date: today(), door: 'listen', at: 0, kind: 'practice', pos: 0, items: [item] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice', door: 'listen' }]; screen = 'work'; stepShown = null; render(); }, item); await layout(what, name); };
      const ids = await page.evaluate(() => ALOUD_TEXTS.map(t => [t[0], t[3].split('|').reduce((a, b) => b.length > a.length ? b : a)]));
      for (const [id, long] of ids) {
        for (const step of ['look', 'tap', 'both', 'live']) await show({ kind: 'aloud', id, step, live: step === 'both' ? 'own' : undefined, round: step === 'both' ? 1 : 0 }, `${id} ${step}`, id === 'timecapsule' && step === 'tap' ? 'long-tap' : '');
        await page.evaluate(id => { VOICES.here = () => ({ sound: {}, cuts: [0, 1], date: today() }); }, id); await show({ kind: 'aloud', id, step: 'whole', key: id + '/first', lines: [0, 1, 2] }, `${id} hard lines`); await show({ kind: 'aloud', id, step: 'hear', key: id + '/first', line: await page.evaluate(([id, l]) => READ_OUT.PIECES[id].lines.indexOf(l), [id, long]) }, `${id} longest line`, id === 'homework' ? 'long-line' : '');
        const hard = await page.evaluate(id => [...new Set(READ_OUT.PIECES[id].lines.flatMap(READ_OUT.wordsIn).map(READ_OUT.lower))].sort((a, b) => b.length - a.length).slice(0, 2), id);
        for (const n of [0, 1]) await show({ kind: 'aloud', id, step: 'word', hard, n }, `${id} ${hard[n]}`, hard[n] === 'invisible' ? 'long-word' : '');
      }
      for (const [id, n] of await page.evaluate(() => LISTENING.map(t => [t.id, t.ask.length]))) await show({ kind: 'hear', id, plays: 1, orders: Array(n).fill([0, 1, 2, 3]), ready: true, got: Array(n).fill(true), told: true, ok: true, tell: 'tell' }, `${id} tell`);
      for (const [id, n] of await page.evaluate(() => LISTENING.filter(t => t.step).map(t => [t.id, t.ask.length]))) await show({ kind: 'hear', id, plays: 1, orders: Array(n).fill([0, 1, 2, 3]), ready: true, got: Array(n).fill(true), told: true, ok: true }, `${id} text`, ['echo', 'greenbottle'].includes(id) ? `text-${id}` : '');
      for (const [id, k] of await page.evaluate(() => LISTENING.flatMap(t => t.ask.map((_, k) => [t.id, k])))) { const of = await page.evaluate(id => LISTENING.find(t => t.id === id).ask.length, id), form = await page.evaluate(([id, k]) => LISTENING.find(t => t.id === id).ask[k][4], [id, k]); await show({ kind: 'hear', id, plays: 1, orders: Array(of).fill([0, 1, 2, 3]), ready: true, got: Array(k).fill(true), trying: true, missed: form ? 'chocolate'.slice(0, form === 'word' ? 9 : 0) || '8' : 1 }, `${id} ${k} again`); }
      for (const [id, words] of await page.evaluate(() => Object.entries(PIECE_ASKS))) for (const [i, w] of words.entries()) await show({ kind: 'aloud', id, step: 'quiz', quiz: { words: words.map(x => x[0]), got: Array(i).fill(true), ears: { how: 'same', words: w, order: [1, 0, 2], heard: [0, 1, 2], pick: 0, over: true } } }, `${id} ${w[0]} wrong`);
      for (const [group, list] of await page.evaluate(() => Object.entries(SILLY))) {
        const words = [[list[0][0], group]]; await show({ kind: 'decode', words, got: [] }, `${group} silly`); const ask = await page.evaluate(w => READ_OUT.askOf(w), list[0][0]); for (const over of [false, true]) await show({ kind: 'decode', words, got: [], said: true, ears: { ...ask, order: [1, 0, 2], heard: [0], pick: 0, over, turn: 1 } }, `${group} ear ${over}`);
        for (const step of [0, 1, 2, 3]) await show({ kind: 'decode', words, got: [], ladder: { group, step, ...(step > 2 && { ears: { how: 'same', words: await page.evaluate(g => LADDERS[g].words, group), order: [1, 0, 2], heard: [], pick: 0, over: true } }) } }, `${group} grows ${step}`); await show({ kind: 'decode', words, got: [], said: true }, `${group} heard`); await show({ kind: 'decode', words, got: [], said: true, wrong: true }, `${group} wrong`); await show({ kind: 'decode', words: [[list[1][0], group, 'teach']], got: [] }, `${group} again`);
      }
      await t.close();
    },
  };
  const names = process.argv[3]?.split(',') ?? Object.keys(parts), results = await Promise.allSettled(names.map(name => [name, parts[name]]).map(async ([name, f]) => { const from = Date.now(); await f(); console.log(`ok  ${engine} ${name} ${Math.round((Date.now() - from) / 1000)}s`); }));
  await browser.close();
  return results.flatMap((r, i) => r.status === 'rejected' ? [`FAILED ${engine} ${names[i]}: ${r.reason.stack}`] : []);
}

(async () => {
  const server = http.createServer((q, a) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'text/plain' }); fs.createReadStream(f).pipe(a); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const failed = (await Promise.all((process.argv[2] ? [process.argv[2]] : ['webkit', 'chromium']).map(e => walk(e, `http://127.0.0.1:${server.address().port}/`)))).flat();
  server.close();
  failed.forEach(e => console.error(e));
  process.exitCode = failed.length ? 1 : 0;
})();
