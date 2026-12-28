// Puts the sample page for reading into one HTML file that works without a network.
// Run:  node tools/reading-single.js /tmp/reading.html
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f));
const types = { '.ttf': 'font/ttf', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const inline = text => text.replace(/(?:fonts|art)\/[\w-]+\.(?:ttf|webp|svg)/g, f => `data:${types[path.extname(f)]};base64,${read(f).toString('base64')}`);
const out = process.argv[2];
if (!out) throw new Error('Say where the file goes: node tools/reading-single.js <file.html>');
// The drawings of the newest texts are files. Here they go into the page, under the names that reading.js asks for.
const drawings = Object.fromEntries(fs.readdirSync(path.join(root, 'art')).filter(f => /^read-.*\.svg$/.test(f)).map(f => [`art/${f}`, inline(`art/${f}`)]));
const html = read('reading.html').toString()
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${inline(read(f).toString())}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${inline(read(f).toString())}</script>`)
  .replace('art[t.id] ?? `<img src="art/read-${t.id}.svg"', () => 'art[t.id] ?? `<img src="${DRAWINGS[`art/read-${t.id}.svg`]}"')
  .replace('<script>', () => `<script>\nconst DRAWINGS = ${JSON.stringify(drawings)};\n</script>\n<script>`);
if (/(?:src|href)="(?!data:)/.test(html.replace(/<script>[\s\S]*?<\/script>/g, ''))) throw new Error('Something still points to another file.');
fs.writeFileSync(out, html);
console.log(`${out}: ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
