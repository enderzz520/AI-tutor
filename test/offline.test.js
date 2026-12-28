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
test('it can be put on the home screen, below /AI-tutor/ too', () => {
  const m = JSON.parse(read('manifest.webmanifest')); assert.equal(m.display, 'standalone');
  for (const x of [m.start_url, m.scope, ...m.icons.map(i => i.src)]) assert.ok(!/^(\/|http)/.test(x), x);
  for (const { src, sizes } of m.icons) { const png = fs.readFileSync(path.join(root, src)); assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes); }
  assert.ok(sw.includes('const OFF = false;'));
});
