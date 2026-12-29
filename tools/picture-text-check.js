// How big the drawings and the words in them are on the screen: every kind of maths question with a drawing, the first time and at the second try, lying and standing.
// Words in a drawing are never smaller than 14 px. Silent. Run:  NODE_PATH=<folder>/node_modules node tools/picture-text-check.js [webkit|chromium] [landscape|portrait|...] [how many of each kind and level]
// With -v it only tells and does not fail.
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const playwright = require('./quiet.js');
const root = path.join(__dirname, '..'), args = process.argv.slice(2), list = args.includes('-v'), LEAST = 14;
const SIZES = { landscape: { width: 1024, height: 690 }, portrait: { width: 810, height: 1000 }, 'landscape-full': { width: 1080, height: 810 }, 'portrait-full': { width: 810, height: 1080 } };
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.ttf': 'font/ttf', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const PAGES = ['first', 'first after a mistake', 'second try', 'second try after a mistake', 'where to start'];

// Runs in the page. Every question on every page: the smallest words, the height of the drawing, the room to write, and whether anything has to be scrolled
function measure([n, PAGES]) {
  const rng = repeatable(2027), items = [];
  for (const k of MAKERS) for (const level of [1, 2, 3]) for (let i = 0; i < n; i++) items.push({ kind: 'made', id: k.topics[0], name: k.id, level, ...k.make(rng, level) });
  for (const { ...x } of items.filter((_, i) => i % 4 === 0)) { const q = MATHS_SITTING.checkIt(x, rng); if (q) items.push({ ...q, name: `is that right, ${x.name}` }); }
  for (const s of MATHS_SETS.SETS) for (const level of [1, 2, 3]) { const { then, ...first } = s.make(rng, level); for (const q of [first, ...then]) items.push({ kind: 'made', id: q.topic, name: `set ${s.id}`, level, ...q }); }
  for (const k of CHALLENGE.KINDS) for (let i = 0; i < n; i++) items.push({ kind: 'challenge', id: k.id, name: `challenge ${k.id}`, ...k.make(rng) });
  const out = [];
  for (const item of items) for (const way of PAGES) {
    if (!item.picture && !item.choices?.[0].pic && item.dial === undefined) continue;
    const q = { ...item, ...(/after/.test(way) && { again: true }) }, puzzle = q.kind === 'challenge';
    if (puzzle && /after|start/.test(way)) continue;
    if (/second/.test(way)) { if (!MATHS_TRY.canTry(q)) continue; Object.assign(q, { ok: false, trying: true, given: q.form === 'pick' ? q.answer ^ 1 : q.form === 'slip' ? Math.floor(q.answer / 10) * 10 + q.answer % 10 % q.whys.length + 1 : q.form ? Number([...String(q.answer)].reverse().join('')) : q.choices ? (q.answer + 1) % q.choices.length : q.traps?.[0]?.[0] ?? q.answer + 1 }); if (puzzle) { delete q.ok; q.told = 1; } }
    const check = way === 'where to start';
    if (check) state.placement.done = false;
    state.session = { date: today(), door: 'today', at: 0, kind: check ? 'check' : 'practice', pos: 0, items: [q] };
    state.log = [{ date: today(), seconds: 0, done: false, kind: 'practice' }];
    screen = 'work'; strokes = []; typed = ''; stepShown = null;
    render();
    const texts = [...app.querySelectorAll('.picture svg text, .tiles svg text')].map(t => parseFloat(getComputedStyle(t).fontSize) * Math.abs(Math.hypot(t.getScreenCTM().a, t.getScreenCTM().b)));
    const pics = [...app.querySelectorAll('.picture > svg')].map(s => { const m = s.getScreenCTM(), b = s.viewBox.baseVal; return [Math.round(b.width * m.a), Math.round(b.height * m.d)]; });
    const pad = app.querySelector('.pad'), box = app.querySelector('.picture');
    out.push({ name: item.name, level: item.level, way, text: q.text.slice(0, 90), least: texts.length ? Math.min(...texts) : null, pic: pics[0] ?? null, room: pad?.closest('[hidden]') ? null : pad ? pad.clientHeight : null, away: !!pad?.closest('[hidden]'), over: Math.max(document.scrollingElement.scrollHeight - innerHeight, ...[...app.querySelectorAll('.show, .do')].map(e => e.scrollHeight - e.clientHeight)), wide: document.scrollingElement.scrollWidth > innerWidth, box: box && Math.round(box.getBoundingClientRect().height) });
  }
  return out;
}

(async () => {
  const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] ?? 'text/plain' }); r.end(b); }); }).listen(0);
  await new Promise(done => server.once('listening', done));
  const has = o => { const some = Object.keys(o).filter(k => args.includes(k)); return some.length ? some : Object.keys(o); }, n = Number(args.find(a => /^\d+$/.test(a)) ?? 12);
  let failed = 0;
  for (const engine of has({ webkit: 1, chromium: 1 })) {
    const browser = await playwright[engine].launch();
    for (const size of args.some(a => SIZES[a]) ? has(SIZES) : ['landscape', 'portrait']) {
      const page = await (await browser.newContext({ viewport: SIZES[size], hasTouch: true })).newPage();
      await page.addInitScript(() => { speechSynthesis.getVoices = () => [{ name: 'AU', lang: 'en-AU' }]; }); // with a voice there is one row more: Hear it
      await page.goto(`http://localhost:${server.address().port}/index.html`);
      await page.waitForFunction(() => document.readyState === 'complete');
      const all = await page.evaluate(measure, [n, PAGES]);
      for (const way of PAGES) {
        const some = all.filter(x => x.way === way), small = some.filter(x => x.least !== null && x.least < LEAST - .05), over = some.filter(x => x.over > 1 || x.wide), room = some.filter(x => x.room !== null).map(x => x.room);
        console.log(`${engine} ${size}, ${way}: ${some.length} pages, ${small.length} with words under ${LEAST} px (smallest ${Math.min(...some.map(x => x.least ?? 99)).toFixed(1)}), ${over.length} to scroll, writing room from ${room.length ? Math.min(...room) : '-'} px, paper behind a button ${some.filter(x => x.away).length}`);
        failed += small.length + over.length;
        for (const [what, rows, by] of [['small words', small, x => x.least], ['to scroll', over, x => -x.over]]) for (const name of new Set(rows.map(x => x.name))) {
          const own = rows.filter(x => x.name === name).sort((a, b) => by(a) - by(b)), w = own[0];
          console.log(`   ${what} ${name}: ${own.length}, worst ${w.least?.toFixed(1)} px, drawing ${w.pic}, box ${w.box}, room ${w.room}, over ${w.over}, level ${w.level}: ${w.text}`);
        }
      }
      await page.close();
    }
    await browser.close();
  }
  server.close();
  if (!list) assert.equal(failed, 0, `words under ${LEAST} px, or pages to scroll`);
})();
