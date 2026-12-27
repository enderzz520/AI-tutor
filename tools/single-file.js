// Puts the sample page for the picture questions into one HTML file that works without a network.
// Run:  node tools/single-file.js /tmp/pictures.html
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f)), LIMIT = 480 * 1024;
const types = { '.ttf': 'font/ttf', '.webp': 'image/webp' };
const inline = text => text.replace(/(?:fonts|art)\/[\w-]+\.(?:ttf|webp)/g, f => `data:${types[path.extname(f)]};base64,${read(f).toString('base64')}`);
const out = process.argv[2];
if (!out) throw new Error('Say where the file goes: node tools/single-file.js <file.html>');
const html = read('pictures.html').toString()
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${inline(read(f).toString())}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${inline(read(f).toString())}</script>`);
if (/(?:src|href)="(?!data:)/.test(html.replace(/<script>[\s\S]*?<\/script>/g, ''))) throw new Error('Something still points to another file.');
if (Buffer.byteLength(html) >= LIMIT) throw new Error(`Too big: ${Buffer.byteLength(html)} bytes.`);
fs.writeFileSync(out, html);
console.log(`${out}: ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
