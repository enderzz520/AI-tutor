// sw.js needs a list of the pictures. Everything else it finds by itself. The whole of it runs in tools/offline-check.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), sw = read('sw.js');

test('every picture and font is kept for when there is no network. A new one goes into PICTURES in sw.js', () => {
  const list = new Function(`${sw.match(/const PICTURES = \[[^]*?\];/)[0]} return PICTURES;`)();
  const files = ['art', 'fonts'].flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => /\.(webp|svg|png|ttf)$/.test(f)).map(f => `${d}/${f}`));
  assert.deepEqual([...list].sort(), files.sort());
});
test('the pages it keeps load only files that exist, and the recordings are not among them', () => {
  const pages = new Function(`${sw.match(/const PAGES = .*;/)[0]} return PAGES;`)(); let size = 0;
  const files = new Set([...pages, ...pages.flatMap(p => [...read(p).matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|png|webmanifest))"/g)].map(m => m[1]))]);
  for (const f of files) size += fs.statSync(path.join(root, f)).size; // throws when one is missing
  for (const p of ['map.html', 'exam.html', 'clock.html', 'offline.js', 'app.js', 'parent.css']) assert.ok(files.has(p), p);
  assert.ok(![...files].some(f => f.startsWith('audio'))); assert.ok(size < 5e6, `${size} bytes before the pictures`);
  for (const src of [...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1])) assert.ok(files.has(src));
});
test('every file that a page uses is kept: a new script, page or picture that is not in the set does not pass', () => {
  const pages = new Function(`${sw.match(/const PAGES = .*;/)[0]} return PAGES;`)(), pictures = new Function(`${sw.match(/const PICTURES = \[[^]*?\];/)[0]} return PICTURES;`)();
  const kept = new Set([...pages, ...pictures, ...pages.flatMap(p => [...read(p).matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|png|webmanifest))"/g)].map(m => m[1]))]);
  // Pages for grown-ups who try out one kind of question. The home page does not lead there, so they need the network
  const TRY = ['challenge', 'language', 'maths-2', 'maths-4', 'maths-more', 'pictures', 'reading'].map(n => `${n}.html`), only = ['sw.js', ...TRY, ...['challenge', 'language', 'maths-more', 'reading'].map(n => `${n}-page.js`)];
  const all = fs.readdirSync(root).filter(f => /\.(js|css|html|webmanifest)$/.test(f));
  assert.deepEqual(all.filter(f => !kept.has(f) && !only.includes(f)), [], 'not kept: load it in one of PAGES, or name it here');
  assert.deepEqual(only.filter(f => !all.includes(f) || kept.has(f)), []);
  // Files that are named in a script, a page or a style sheet. Recordings are kept when they are first heard
  const named = [...kept].filter(f => /\.(js|css|html)$/.test(f)).flatMap(f => [...read(f).matchAll(/["'`(=]((?:[\w-]+\/)*[\w-]+\.(?:js|css|html|webmanifest|json|webp|svg|png|jpg|gif|ttf|woff2?|mp3|m4a|wav))(?=[?#"'`)])/g)].map(m => [f, m[1]]));
  assert.ok(named.length > 80);
  assert.deepEqual(named.filter(([f, n]) => !kept.has(n) && !n.startsWith('audio/') && !(f.endsWith('.js') && n.startsWith('./')) && !TRY.includes(n) && n !== 'sw.js').map(x => x.join(': ')), []);
});
test('it can be put on the home screen, below /AI-tutor/ too', () => {
  const m = JSON.parse(read('manifest.webmanifest')); assert.equal(m.display, 'standalone');
  for (const x of [m.start_url, m.scope, ...m.icons.map(i => i.src)]) assert.ok(!/^(\/|http)/.test(x), x);
  for (const { src, sizes } of m.icons) { const png = fs.readFileSync(path.join(root, src)); assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes); }
  assert.ok(sw.includes('const OFF = false;'));
});
