// Draws the pictures for reading-data-10.js: one file for each text, art/read-<id>.svg, 600 by 300, with the pens of reading-art.js.
// Run it again after a change here:  node tools/make-reading-art-10.js
const fs = require('node:fs');
const path = require('node:path');
const { INK, range, at, p, f, c, e, box, eye, scene, sun, cloud, stars, tuft, person } = require('../reading-art.js').pens;

const ground = (y, col) => f(`M0 ${y}Q150 ${y - 12} 300 ${y}T600 ${y - 4}V300H0Z`, col);
const stroke = (d, col, w) => p(d, 'none', col, w);
const words = (x, y, s, size = 18, fill = INK) => `<text x="${x}" y="${y}" font-family="Verdana, Arial, sans-serif" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle">${s}</text>`;

const ART = {
  waterbear: scene('', '#2f5d3a',
    range(26, i => c((i * 83) % 600, (i * 59) % 300, 10 + (i % 4) * 5, '#3b7047')) + ground(252, '#234a2e')
    + c(158, 160, 112, '#e9f3d9', '#1e3d26', 5) + at(158, 176, c(0, -34, 48, '#c9a66b', INK, 4) + c(-30, 4, 27, '#c9a66b', INK, 3) + c(-56, 18, 23, '#c9a66b', INK, 3) + c(30, 4, 27, '#c9a66b', INK, 3) + c(56, 18, 23, '#c9a66b', INK, 3)
      + range(4, i => stroke(`M${-42 + i * 28} 20q${i % 2 ? 6 : -6} 20 2 30`, '#8a6a3c', 6)) + eye(-34, -40, 4) + stroke('M-46-14q4 4 8 0', '#8a6a3c', 3))
    + c(430, 176, 60, '#a98756', '#5f4523', 5) + e(430, 176, 40, 17, '#8a6a3c', '#6b5028', 3) + range(5, i => stroke(`M${392 + i * 19} 128l-4-20M${392 + i * 19} 128l4-18`, '#8a6a3c', 5))
    + words(430, 272, 'dry tun', 20, '#e9f3d9') + words(158, 288, 'water bear', 20, '#e9f3d9')),

  eiffel: scene('', '#f7d9a0',
    sun(520, 54, 26) + cloud(110, 48, .9) + ground(256, '#8fae6a')
    + p('M282 256Q288 170 270 78L300 16L330 78Q312 170 318 256Z', '#6b4a32', INK, 4)
    + p('M268 160H332M258 196H342M250 228H350', '#6b4a32', INK, 7)
    + stroke('M300 16L252 256M300 16L348 256', '#6b4a32', 4)
    + stroke('M286 256q14-40 28 0', 'none', '#3b2a1d', 6)
    + stroke('M372 44q40 30 0 66', '#c9552a', 3) + stroke('M385 58q20 16 0 36', '#c9552a', 3)
    + c(566, 120, 25, 'none') + stroke('M540 120H592M566 94V146', '#b5651f', 3)
    + range(4, i => box(30 + i * 40, 232 - i % 2 * 14, 30, 24 + i % 2 * 14, '#d8c29a', INK, 2, 3))
    + words(300, 290, '1889', 20, '#3b2a1d')),

  balloon: scene('', '#b9dcf5',
    sun(70, 44, 24) + cloud(500, 56, 1) + ground(252, '#8fae6a')
    + c(300, 104, 88, '#e8d9a8', INK, 5) + p('M212 104Q212 30 300 24Q388 30 388 104Q388 160 300 190Q212 160 212 104Z', '#d8b878', INK, 5)
    + range(4, i => stroke(`M${300 + [-72, -32, 32, 72][i]} ${42 + i % 2 * 10}Q${300 + [-58, -26, 26, 58][i]} 110 300 188`, '#a9834a', 3))
    + stroke('M268 184L282 216M332 184L318 216', INK, 4)
    + p('M270 216H330L324 250H276Z', '#a97a42', INK, 4)
    + c(286, 222, 9, '#f2ede2', INK, 2) + c(300, 220, 9, '#f2ede2', INK, 2) + p('M294 212l5-7l5 7l-4 0Z', '#c9552a', INK, 2)
    + p('M318 224q10-10 16 0l4 8l-16 2Z', '#f2ede2', INK, 2) + c(322, 226, 2, INK)
    + p('M296 238q10-8 16 2l8 0l-2 8l-18 0Z', '#f2ede2', INK, 2) + c(304, 240, 2, INK)
    + stroke('M300 190q-4 14 0 20', '#e0a11b', 5) + p('M292 196q8-12 16 0q-8 10-16 0Z', '#ffb347', INK, 2)
    + range(5, i => c(96 + i * 28, 270, 10, ['#d9573a', '#5b8fb0', '#e8c34a', '#8a7ab8', '#6cae5c'][i], INK, 2))),
  otter: scene('', '#8fcbe0',
    sun(70, 40, 22) + ground(180, '#5fa8bd') + range(6, i => stroke(`M${30 + i * 100} 182q20 30 0 60t0 60`, '#3f8a6a', 7))
    + at(280, 186, c(0, 0, 64, '#8a6a4c', INK, 5) + c(-46, -26, 30, '#a98762', INK, 3) + eye(-56, -34, 3.5) + p('M-72-26l-16 4M-72-18l-16-2', 'none', INK, 3) + eye(-26, -38, 3.5)
      + c(6, -6, 20, '#e8dcc8', INK, 2) + c(-10, -10, 9, '#6b6b6b', INK, 2) + p('M-30 20q26 14 54 2', 'none', '#5f4523', 4) + p('M24 38q22-10 40 2M24 48q24 8 42 0', 'none', '#5f4523', 4))
    + at(470, 170, c(0, 0, 44, '#8a6a4c', INK, 4) + c(-30, -18, 22, '#a98762', INK, 3) + eye(-36, -24, 3) + c(18, -6, 14, '#e8dcc8', INK, 2))
    + stroke('M352 176q24 8 40 2', '#5f4523', 5) + stroke('M424 168q-20-8-38-2', '#5f4523', 5)),

  eel: scene('', '#1d3a45',
    ground(230, '#2a4f5c') + range(10, i => c(40 + (i * 97) % 560, 30 + (i * 61) % 200, 3, '#3f7a88'))
    + `<path d="M40 190Q140 80 260 160Q380 240 500 140Q540 108 570 132" fill="none" stroke="#6b7a4a" stroke-width="34" stroke-linecap="round"/>`
    + `<path d="M40 190Q140 80 260 160Q380 240 500 140Q540 108 570 132" fill="none" stroke="#8a9a5a" stroke-width="18" stroke-linecap="round"/>`
    + c(572, 130, 16, '#6b7a4a', INK, 3) + eye(580, 126, 3)
    + [100, 180, 300, 430].map((x, i) => `<path d="M${x} ${150 + i % 2 * 24}l24-18l-7 22l24 4" fill="none" stroke="#ffe08a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
    + at(360, 236, c(0, 0, 14, '#d8b878', INK, 2) + p('M12 0l20-10l-4 10l4 10Z', '#d8b878', INK, 2) + eye(-4, -4, 2.4) + stroke('M-12-8q-8-14-14-16M-12 8q-8 14-14 16', INK, 2.5))),

  pigeon: scene('', '#bfe3f7',
    sun(70, 42, 22) + cloud(490, 50, .9) + ground(228, '#8fae6a')
    + p('M420 228l40-46l40 46ZM460 228v-46h60c14 0 22 10 22 24v22Z', '#c9554a', INK, 4) + box(492, 198, 18, 20, '#ffe08a', INK, 2, 2)
    + at(250, 110, c(0, 0, 30, '#9aa7b0', INK, 4) + c(26, -18, 20, '#7f8b96', INK, 3) + p('M42-26l18 6l-18 6Z', '#ffb347', INK, 2) + eye(32, -22, 3)
      + p('M-20 4q-44-26-60 10q36 12 62 4Z', '#7f8b96', INK, 3.5) + p('M-4 18q-10 34 8 44', 'none', '#7f8b96', 6)
      + stroke('M20 26l2 10', '#d9343a', 3) + box(14, 34, 12, 16, '#e8c34a', INK, 2, 2))
    + range(3, i => stroke(`M90 ${190 + i * 20}q30-10 60 0`, '#e9f3d9', 3))),
};
for (const [id, art] of Object.entries(ART)) fs.writeFileSync(path.join(__dirname, `../art/read-${id}.svg`), art.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' role="img" aria-label=""', ''));
console.log(`${Object.keys(ART).length} drawings`);
