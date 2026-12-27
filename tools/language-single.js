// Puts the sample page for the English questions into one HTML file that works without a network.
// Run:  node tools/language-single.js /tmp/language.html
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f));
const types = { '.ttf': 'font/ttf', '.webp': 'image/webp' };
const inline = text => text.replace(/(?:fonts|art)\/[\w-]+\.(?:ttf|webp)/g, f => `data:${types[path.extname(f)]};base64,${read(f).toString('base64')}`);
const out = process.argv[2];
if (!out) throw new Error('Say where the file goes: node tools/language-single.js <file.html>');
const html = read('language.html').toString()
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${inline(read(f).toString())}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${inline(read(f).toString())}</script>`);
if (/(?:src|href)="(?!data:)/.test(html.replace(/<script>[\s\S]*?<\/script>/g, ''))) throw new Error('Something still points to another file.');
fs.writeFileSync(out, html);
console.log(`${out}: ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
