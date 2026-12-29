// Puts one page into one HTML file that works without a network. Keep the file outside this repo.
//   node tools/single-file.js /tmp/pictures.html                     the picture questions
//   node tools/single-file.js /tmp/maths-2.html maths-2.html         the nine kinds of maths questions that fill the gaps
//   node tools/single-file.js /tmp/clock.html clock.html             Clock, without the home page it comes from
//   node tools/single-file.js /tmp/maths-4.html maths-4.html         the ten kinds of maths questions after those
//   node tools/single-file.js /tmp/maths-more.html maths-more.html         ten more kinds that fill the rest of the Year 2 and Year 3 gaps
//   node tools/single-file.js /tmp/challenge.html challenge.html    the challenge questions
//   node tools/single-file.js /tmp/exam.html exam.html              the monthly test. For looking only: open it with ?sample. Next to index.html it is the test of the pretend child
//   node tools/single-file.js /tmp/try/index.html index.html         the daily practice, with the records of a pretend child
//   node tools/single-file.js /tmp/try/map.html map.html             the knowledge map of the same child. Next to index.html the buttons between the two work
// The practice and the map keep their records under a name of their own, so a real child's records stay untouched. The recordings are left out.
const fs = require('node:fs');
const path = require('node:path');
const { pretendChild, records } = require('./pretend-child.js');

const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f)), LIMIT = { 'pictures.html': 480 * 1024 };
const types = { '.ttf': 'font/ttf', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const data = f => `data:${types[path.extname(f)]};base64,${read(f).toString('base64')}`;
const [out, page = 'pictures.html'] = process.argv.slice(2);
if (!out) throw new Error('Say where the file goes: node tools/single-file.js <file.html> [page]');
const sample = !['pictures.html', 'clock.html', 'maths-2.html', 'maths-4.html', 'maths-more.html', 'challenge.html'].includes(page);
let first = '';
if (['index.html', 'exam.html', 'map.html'].includes(page)) first = `const ART = ${JSON.stringify(Object.fromEntries(fs.readdirSync(path.join(root, 'art')).filter(f => /\.(webp|svg)$/.test(f) && (page !== 'map.html' || /^(hero|trip)-/.test(f))).map(f => [path.parse(f).name, data(`art/${f}`)])))};\n`;
if (sample) first += `if (!localStorage.getItem('ai-tutor')) { ${Object.entries(records(pretendChild())).map(([k, v]) => `localStorage.setItem('${k}', ${JSON.stringify(v)});`).join(' ')} }\n`; // with the questions that went wrong
const inline = text => (sample ? text.replaceAll("'ai-tutor", "'ai-tutor-sample") : text)
  .replaceAll('art/${name}.webp', '${ART[name]}').replaceAll('art/bg-${island()}.webp', "${ART['bg-' + island()]}").replaceAll('art/read-${t.id}.svg', "${ART['read-' + t.id]}").replaceAll('art/trip-${PLACES[n][0]}.svg', "${ART['trip-' + PLACES[n][0]]}").replaceAll('art/hero-${hero}.webp', "${ART['hero-' + hero]}")
  .replace(/(?:fonts|art)\/[\w-]+\.(?:ttf|webp)/g, data);
const html = read(page).toString()
  .replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]*>/g, '') // only for the home screen
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${inline(read(f).toString())}</style>`)
  .replace('<script src=', () => first ? `<script>\n${inline(first).replaceAll('</', '<\\/')}</script>\n<script src=` : '<script src=')
  .replace(/<script src="([^"]+)"(?: defer)?><\/script>/g, (_, f) => `<script>\n${inline(read(f).toString())}</script>`);
if (/(?:src|href)="(?!data:|https:|index\.html)/.test(html.replace(/<script>[\s\S]*?<\/script>/g, '')) || /art\/\$/.test(html)) throw new Error('Something still points to another file.');
if (Buffer.byteLength(html) >= LIMIT[page]) throw new Error(`Too big: ${Buffer.byteLength(html)} bytes.`);
fs.writeFileSync(out, html);
console.log(`${out}: ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
