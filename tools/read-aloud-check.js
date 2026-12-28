// Walks through the Listen door in WebKit (lying) and Chromium (standing): the choice, reading aloud with a made-up microphone, reading words, ticks after dictation, and the parent page.
// Silent, and it never records the room: see quiet.js. Run:  NODE_PATH=<folder>/node_modules node tools/read-aloud-check.js [webkit|chromium] [part,part]    SHOTS=<folder> saves pictures
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const playwright = require('./quiet.js'), root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.ttf': 'font/ttf', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.m4a': 'audio/mp4' };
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
          for (const [i, a] of flat.entries()) for (const b of flat.slice(i + 1)) { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) out.push(`on top of each other: ${a.textContent} / ${b.textContent}`); }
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
  const toTheEnd = async (t, why) => {
    const { page, press, see } = t;
    await see('[data-do=aloudGo]'); if (why) assert.match(await page.innerText('.do'), why); await t.layout('without a recording');
    await press('[data-do=aloudGo]'); await t.layout('to a grown-up', 'live'); await press('[data-do=aloudStop]'); await press('[data-do=aloudWords]'); await press('[data-do=aloudGo]'); await press('[data-do=aloudStop]'); await t.layout('read twice'); await press('[data-do=aloudDone]'); await see('.home');
    assert.equal(Object.keys((await t.saved()).spell.read).length, 1); await t.close();
  };
  const parts = {
    // Told about the microphone, recorded, line by line, hard words, practised, once more, both. With a closed page in between
    async aloud() {
      const t = await open(), { page, press, see, layout, saved } = t, mics = () => page.evaluate(() => [hushed.mics.length, hushed.mics.flatMap(s => s.getTracks()).filter(x => x.readyState === 'live').length]);
      const read = async () => { await see('[data-do=aloudStop]'); assert.deepEqual((await mics())[1], 1); await page.waitForTimeout(2500); await layout('recording', 'aloud-3-recording'); assert.equal(await page.locator('[data-do=hear]').count(), 0, 'no voice into the recording'); await press('[data-do=aloudStop]'); };
      await press('[data-door=listen]'); await layout('the choice', 'choice'); assert.equal(await page.locator('.parts small').count(), 1, 'one is for today');
      await press('[data-part=aloud]'); await layout('look', 'aloud-1-look');
      await press('[data-do=hear]'); assert.ok((await page.evaluate(() => spoken.length)) > 0);
      await press('[data-do=aloudGo]'); await layout('may I record', 'aloud-2-ask'); assert.equal(await page.locator('[data-do=hear]').count(), 1); assert.deepEqual(await mics(), [0, 0], 'nothing is recorded before the child says yes');
      await press('[data-do=aloudYes]'); await read();
      await see('.oneline'); assert.equal((await mics())[1], 0, 'the microphone is off again'); await layout('line 1', 'aloud-4-line');
      const lines = await page.evaluate(() => READ_OUT.PIECES[current().id].lines.length);
      await press('[data-do=aloudMine]'); const [, from, long] = await page.evaluate(() => hushed.last); assert.ok(from >= 0 && long > .2 && long < 2.5, `${from} ${long}`);
      await press('[data-do=aloudMove][data-by="1"]'); assert.ok(Math.abs((await page.evaluate(() => hushed.last[1])) - from) > .01, 'moved');
      const said = await page.evaluate(() => spoken.length); await press('[data-do=aloudModel]'); assert.ok(await page.evaluate(() => spoken.length) > said);
      await press('[data-do=aloudNext]'); await t.reload(); await press('[data-door=listen]'); await see('.oneline'); assert.match(await page.innerText('.count'), /^Line 2/); await press('[data-do=aloudMine]'); assert.ok(await page.evaluate(() => hushed.last?.length === 3), 'the recording is still there');
      for (let n = 2; n <= lines; n++) { await layout(`line ${n}`); await press('[data-do=aloudNext]'); }
      await layout('hard words', 'aloud-5-tap'); await page.locator('[data-hard]').nth(3).tap(); await page.locator('[data-hard]').nth(9).tap(); await layout('two tapped', 'aloud-6-tapped');
      const hard = (await saved()).session.items[0].hard; assert.equal(hard.length, 2);
      await press('[data-do=aloudWords]'); await layout('a word', 'aloud-7-word'); await press('[data-do=hear]'); await press('[data-do=aloudSaid]'); await press('[data-do=aloudSaid]');
      await layout('once more'); await press('[data-do=aloudGo]'); await read();
      await see('[data-take=last]'); await layout('both', 'aloud-8-both');
      for (const x of ['first', 'last']) { await page.evaluate(() => { delete hushed.last; }); await press(`[data-take=${x}]`); assert.ok(await page.evaluate(() => hushed.last?.[2] > 1), x + ' plays'); }
      await press('[data-do=aloudDone]'); await see('.home');
      const s = await saved(), [r] = Object.values(s.spell.read); assert.deepEqual([r.times, r.stuck, r.words, r.seconds.length], [1, 2, hard, 2]); assert.ok(r.seconds.every(x => x >= 1 && x < 10)); assert.ok(!JSON.stringify(s).includes('audio/'), 'no recording in the records');
      // The parent page: what was read, and all recordings away
      await page.evaluate(() => { screen = 'parent'; render(); }); const block = () => page.locator('[data-do=voiceWipe]').count(); assert.equal(await block(), 1);
      const text = await page.evaluate(() => document.body.textContent); assert.match(text, /现在存着 2 个录音/); assert.match(text, /每分钟大约 \d+ 个词/); assert.match(text, /不上传/);
      await page.evaluate(() => document.querySelector('[data-do=voiceWipe]').closest('details')?.setAttribute('open', '')); await press('[data-do=voiceWipe]'); await page.waitForFunction(() => document.getElementById('voice-wiped')?.textContent === '已删掉。');
      assert.equal(await block(), 0); await t.reload(); assert.equal(await page.evaluate(async () => { await VOICES.look(); return VOICES.kept().length; }), 0);
      await t.close();
    },
    // Not allowed, no recorder at all, "no", cannot be played, or nothing heard: it always goes on, up to the end
    async refused() { const t = await open({}, () => { window.micMode = 'refused'; }); await begin(t, 'Yes'); await toTheEnd(t, /microphone is not on/); },
    async noRecorder() { const t = await open({}, () => { delete window.MediaRecorder; }); await begin(t); await toTheEnd(t, /microphone is not on/); },
    async no() { const t = await open(); await begin(t, 'No'); await toTheEnd(t); },
    async cannotPlay() {
      const t = await open({}, () => { AudioContext.prototype.decodeAudioData = () => Promise.reject(new Error('no')); window.Audio = function () { this.pause = () => {}; setTimeout(() => this.onerror?.()); }; }), { press, see } = t;
      await begin(t, 'Yes'); await see('[data-do=aloudStop]'); await t.page.waitForTimeout(1000); await press('[data-do=aloudStop]'); await see('[data-hard]'); await press('[data-do=aloudWords]'); await press('[data-do=aloudGo]'); await press('[data-do=aloudStop]'); await press('[data-do=aloudDone]'); await see('.home'); await t.close();
    },
    async nothingHeard() {
      const t = await open({}, () => { window.micMode = 'silent'; }); await begin(t, 'Yes'); await t.see('[data-do=aloudStop]'); await t.page.waitForTimeout(800); await t.press('[data-do=aloudStop]');
      await t.page.waitForFunction(() => /could not hear you/.test(document.body.innerText)); await t.layout('nothing heard'); await t.press('[data-do=aloudNo]'); await toTheEnd(t);
    },
    // Leaving in the middle of a recording turns the microphone off
    async leaving() {
      const t = await open(); await begin(t, 'Yes'); await t.see('[data-do=aloudStop]'); await t.press('[data-do=home]'); assert.equal(await t.page.evaluate(() => hushed.mics[0].getTracks()[0].readyState), 'ended'); await t.press('[data-door=listen]'); await t.see('[data-do=aloudGo]'); await t.close();
    },
    // Eight words, one wrong: its sound is shown again. Straight from a button with readOut as well
    async decode() {
      const t = await open(), { page, press, layout, saved } = t;
      await page.evaluate(() => { const b = document.createElement('button'); b.id = 'due'; b.dataset.do = 'readOut'; b.dataset.part = 'decode'; b.textContent = 'x'; b.style.cssText = 'position:fixed;top:0;left:0;z-index:9'; app.append(b); });
      await press('#due'); assert.equal(await page.evaluate(() => current().kind), 'decode');
      const left = () => page.innerText('.left');
      for (let n = 0; n < 8; n++) {
        assert.equal(await left(), n < 7 ? `${8 - n} to go` : 'Last one'); assert.equal(await page.locator('[data-do=hear]').count(), 0, 'read it first');
        await layout(`word ${n}`, n === 5 ? 'decode-1-silly' : ''); await press('[data-do=decodeHear]'); await layout(`word ${n} heard`, n === 5 ? 'decode-2-heard' : '');
        if (n === 5) { await press('[data-do=decodeWrong]'); await layout('not the same', 'decode-3-wrong'); await t.reload(); await press('[data-door=listen]'); await press('[data-do=hear]'); await press('[data-do=decodeNext]'); } else await press('[data-do=decodeRight]');
      }
      await layout('the sound again', 'decode-4-sound'); await press('[data-do=decodeReady]'); await press('[data-do=decodeHear]'); await press('[data-do=decodeRight]'); await t.see('.home');
      const of = Object.values((await saved()).spell.decode); assert.equal(of.reduce((n, r) => n + r.of, 0), 8); assert.equal(of.reduce((n, r) => n + r.right, 0), 7);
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
      const none = await open({ none: true }); await none.part('decode'); await none.press('[data-do=decodeHear]'); await none.page.waitForTimeout(3500); await none.layout('no voice', 'no-voice'); await none.press('[data-do=decodeRight]'); await none.close();
    },
    // Every piece, every silly word and every story question fits on the screen, in each state
    async fits() {
      const t = await open(), { page, layout } = t;
      const show = async (item, what, name) => { await page.evaluate(item => { state.session = { date: today(), door: 'listen', at: 0, kind: 'practice', pos: 0, items: [item] }; state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice', door: 'listen' }]; screen = 'work'; stepShown = null; render(); }, item); await layout(what, name); };
      const ids = await page.evaluate(() => ALOUD_TEXTS.map(t => [t[0], t[3].split('|').reduce((a, b) => b.length > a.length ? b : a)]));
      for (const [id, long] of ids) {
        for (const step of ['look', 'tap', 'both', 'live']) await show({ kind: 'aloud', id, step, live: step === 'both' ? 'own' : undefined, round: step === 'both' ? 1 : 0 }, `${id} ${step}`, id === 'timecapsule' && step === 'tap' ? 'long-tap' : '');
        await page.evaluate(id => { VOICES.here = () => ({ sound: {}, cuts: [0, 1], date: today() }); }, id); await show({ kind: 'aloud', id, step: 'hear', key: id + '/first', line: await page.evaluate(([id, l]) => READ_OUT.PIECES[id].lines.indexOf(l), [id, long]) }, `${id} longest line`, id === 'homework' ? 'long-line' : '');
        const hard = await page.evaluate(id => [...new Set(READ_OUT.PIECES[id].lines.flatMap(READ_OUT.wordsIn).map(READ_OUT.lower))].sort((a, b) => b.length - a.length).slice(0, 2), id);
        for (const n of [0, 1]) await show({ kind: 'aloud', id, step: 'word', hard, n }, `${id} ${hard[n]}`, hard[n] === 'invisible' ? 'long-word' : '');
      }
      for (const [group, list] of await page.evaluate(() => Object.entries(SILLY))) {
        const words = [[list[0][0], group]]; await show({ kind: 'decode', words, got: [] }, `${group} silly`); await show({ kind: 'decode', words, got: [], said: true }, `${group} heard`); await show({ kind: 'decode', words, got: [], said: true, wrong: true }, `${group} wrong`); await show({ kind: 'decode', words: [[list[1][0], group, 'teach']], got: [] }, `${group} again`);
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
