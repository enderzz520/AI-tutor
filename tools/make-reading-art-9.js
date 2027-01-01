// Draws the pictures for reading-data-9.js: one file for each text, art/read-<id>.svg, 600 by 300, with the pens of reading-art.js.
// Run it again after a change here:  node tools/make-reading-art-9.js
const fs = require('node:fs');
const path = require('node:path');
const { INK, range, at, p, f, c, e, box, eye, scene, sun, cloud, stars, tuft, flower, person } = require('../reading-art.js').pens;

const words = (x, y, s, size = 20, fill = INK) => `<text x="${x}" y="${y}" font-family="Verdana, Arial, sans-serif" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle">${s}</text>`;
const lines = (list, col, w) => p(list, 'none', col, w);
const ground = (y, col) => f(`M0 ${y}Q150 ${y - 12} 300 ${y}T600 ${y - 4}V300H0Z`, col);
const bird = (x, y, col, s = 1) => at(x, y, e(0, 0, 22, 14, col, INK, 3) + c(18, -8, 10, col, INK, 3) + eye(21, -9, 2.2) + p('M27-8L40-4L27-2Z', '#ffb347', INK, 2) + p('M-20 4L-38 16L-30 0Z', col, INK, 2.5), ` scale(${s})`);
const plane = (x, y, col, turn = 0, s = 1) => at(x, y, p('M-40 0L40-14L10 6L0 20L-8 4Z', col, INK, 3) + lines('M-40 0L40-14M0 20L-8 4', '#8a97a6', 2), ` rotate(${turn}) scale(${s})`);
const shell = (x, y, s = 1) => at(x, y, p('M-12 10Q-14-6 0-10Q14-6 12 10Z', '#b07a3c', INK, 3) + lines('M-10-2L0 6L10-2M-6-8L0-2L6-8', '#7a5327', 2.5), ` scale(${s})`);

const ART = {
  bower: scene('', '#2d3f3a', range(24, i => lines(`M${(i * 71) % 600} ${(i * 37) % 90}v${60 + (i * 11) % 40}`, '#3f5a4a', 4)) + ground(214, '#7a8f62')
    + lines('M180 250L150 150M196 250L206 136M212 250L268 150M228 250L308 140M244 250L350 160M260 250L160 178M276 250L292 172', '#8f5a2c', 7)
    + lines('M360 250L330 150M376 250L392 140M392 250L442 160M408 250L470 148M424 250L500 156M440 250L424 168M456 250L350 176', '#8f5a2c', 7)
    + bird(300, 206, '#27448f', 1.5) + c(120, 262, 9, '#2f6fd0', INK, 3) + c(84, 276, 8, '#5b8fb0', INK, 3) + box(500, 258, 18, 26, '#3f8ff0', INK, 3, 3) + e(520, 282, 16, 6, '#e8c34a', INK, 2.5)),

  cicada: scene('', '#cdeafa', ground(240, '#8fc967') + box(300, 92, 34, 190, '#b98a5e', INK, 3, 4) + box(70, 150, 26, 132, '#c98d4e', INK, 3, 4) + box(130, 150, 26, 132, '#c98d4e', INK, 3, 4)
    + at(278, 184, e(0, 0, 26, 16, '#4f8f5a', INK, 3) + c(-26, -2, 13, '#4f8f5a', INK, 3) + eye(-30, -4, 2.4) + e(4, -18, 24, 10, '#cfe8f5', INK, 2.5, -18) + e(4, 16, 24, 10, '#cfe8f5', INK, 2.5, 18) + lines('M-12 6L-22 20M-2 8L-4 24M10 6L18 20', '#2f5a36', 3))
    + shell(220, 222, 1.7) + tuft(420, 262, '#4a8229', 1.5) + cloud(490, 54, .9)),

  planetest: scene('', '#f3e6c4', box(0, 230, 600, 70, '#d5a56b', '#8f5a2c', 0, 3) + box(48, 40, 150, 176, '#fffdf8', INK, 4, 5) + lines('M62 62H184M62 84H184', '#8a97a6', 3)
    + [[76, 100, '8'], [140, 100, '9'], [184, 100, '10'], [76, 150, '6'], [140, 150, '13'], [184, 150, '5'], [76, 200, '4'], [140, 200, '4'], [184, 200, '4']].map(([x, y, s]) => words(x, y + 24, s, 18)).join('')
    + lines('M58 124H194M58 174H194M86 94V222M150 94V222', '#8a97a6', 2.5) + words(46, 32, 'metres', 15)
    + plane(300, 70, '#fffdf8', -6, 1.15) + plane(380, 148, '#ffe08a', 4, 1.15) + plane(470, 196, '#9fd0e8', 8, 1.15)
    + lines('M262 210L262 244M530 232L530 244', '#8f5a2c', 4)
    + at(320, 264, box(-34, -14, 68, 26, '#c9d3db', INK, 5, 3) + lines('M-24-2H24', '#8a97a6', 3))),

  waterday: scene('', '#eaf4fa', box(40, 36, 520, 228, '#fffdf8', INK, 10, 5) + lines('M40 66H560M92 60V258', INK, 3)
    + words(300, 58, 'Water in one day (litres)', 16)
    + [['showers', 240, 0], ['toilet', 110, 1], ['garden', 90, 2], ['washing machine', 80, 3], ['kitchen', 50, 4]].map(([name, val, i]) => {
      const y = 84 + i * 34, w = val * 1.6;
      return box(96, y, w, 20, ['#5b8fb0', '#7a7ab8', '#6cae5c', '#e8c34a', '#e8737d'][i], INK, 2, 2) + words(88, y + 16, '', 11) + `<text x="86" y="${y + 15}" font-family="Verdana, Arial, sans-serif" font-weight="700" font-size="13" fill="${INK}" text-anchor="end">${name}</text>` + `<text x="${100 + w}" y="${y + 16}" font-family="Verdana, Arial, sans-serif" font-weight="700" font-size="13" fill="${INK}">${val}</text>`;
    }).join('')),

  fourbread: scene('', '#1f2a4d', stars([[40, 30], [120, 50], [520, 34], [570, 70]]) + range(6, i => box(i * 100 + 8, 96, 84, 170, '#2d3a63', '#141c36', 0, 3) + box(i * 100 + 24, 122, 22, 28, '#141c36'))
    + box(230, 60, 200, 206, '#ffe9a8', '#c98d3e', 8, 8) + lines('M330 60V266', '#c98d3e', 4) + box(210, 52, 240, 18, '#8f5a2c', INK, 4, 3)
    + person(282, 262, { shirt: '#fffdf8', hair: '#a5682a', arms: 'M-13-70L-30-46M13-70L34-66', s: 1.25 })
    + box(330, 200, 92, 26, '#d9c08a', INK, 4, 3) + c(344, 208, 9, '#e9c69a', '#8f5a2c', 2.5) + c(366, 206, 10, '#e9c69a', '#8f5a2c', 2.5) + c(390, 209, 8, '#e9c69a', '#8f5a2c', 2.5)
    + lines('M0 268Q150 258 300 268T600 264', '#3f4c78', 4)),

  wallet: scene('', '#c9d3db', box(60, 30, 200, 240, '#8f5a2c', INK, 4, 4) + lines('M60 84H260M164 60V84', '#6e4322', 3) + c(164, 130, 46, '#ffe08a', INK, 3) + lines('M140 130L156 146L190 112', INK, 7)
    + at(300, 176, p('M-140 30Q-150-10-110-16H110Q150-10 140 30Q0 54-140 30Z', '#8f5a2c', INK, 4) + p('M-104-14Q-108-70-70-74H70Q108-70 104-14Z', '#a8703f', INK, 3) + box(-64, -66, 62, 66, '#fffdf8', INK, 3, 3) + words(-33, -32, '🐴', 22)
    + box(4, -62, 62, 30, '#e8c34a', INK, 3, 2.5) + words(35, -40, '4', 18) + box(6, -24, 74, 22, '#c98d4e', INK, 2, 2) + lines('M14-18H70M14-10H58', '#8f5a2c', 2))
    + c(360, 70, 22, '#8a97a6', INK, 3) + lines('M360 50V90M352 262L360 240L368 262', INK, 3)),

  tenmore: scene('', '#cdeafa', sun(540, 46) + cloud(120, 44, .9) + ground(232, '#a9c77e') + box(40, 96, 80, 60, '#fffdf8', INK, 4, 5) + lines('M80 96V156M40 126H120', INK, 3) + c(80, 126, 30, 'none', INK, 3) + lines('M80 126V104M80 126L96 138', INK, 3)
    + lines('M200 232V186H236V232', '#5b8fb0', 9) + lines('M218 186V170M210 176Q218 164 226 176', '#5b8fb0', 4)
    + [236, 262, 288, 314, 340].map((x, i) => person(x, 250, { shirt: ['#e8737d', '#ffb347', '#6cae5c', '#8a7ab8', '#5b8fb0'][i], hair: ['#4a3322', '#a5682a', '#6b4226'][i % 3], arms: 'M-13-70L-24-56M13-70L24-56', s: .62 })).join('')
    + at(470, 250, p('M0 0V-54', '#8f5a2c', INK, 8) + c(0, -76, 44, '#4a8229', INK, 4) + c(-22, -64, 30, '#5f9a36') + c(24, -66, 28, '#5f9a36'))
    + person(430, 258, { shirt: '#e8c34a', hair: '#4a3322', arms: 'M-13-70L-40-78M13-70L40-66', legs: 'M-4-38L-22-16L-38-20M5-38L22-18L14 4', s: 1.05 }) + person(520, 258, { shirt: '#5b8fb0', hair: '#6b4226', arms: 'M-13-70L-40-66M13-70L40-78', legs: 'M-4-38L-22-20L-40-24M5-38L22-16L14 2', s: 1.05, face: -1 })),

  twogardens: scene('', '#cdeafa', ground(246, '#9aa7b0') + box(288, 60, 30, 190, '#b98a5e', INK, 0, 3) + range(6, i => lines(`M288 ${74 + i * 30}H318`, '#8f5a2c', 2))
    + range(4, i => box(40, 96 + i * 36, 200, 24, '#8f5a2c', INK, 0, 2) + range(4, j => c(66 + j * 46, 112 + i * 36, 12, '#e8432e', INK, 2) + tuft(66 + j * 46, 92 + i * 36, '#4a8229', .5)))
    + lines('M20 60V100M110 54V96', '#8f5a2c', 4) + box(34, 50, 92, 30, '#fffdf8', INK, 3, 2.5) + words(80, 70, 'rows', 14)
    + lines('M330 0V300', 'none', 0) + lines('M360 50L560 50M420 50L410 220M470 50L470 232', '#8a97a6', 3)
    + c(380, 224, 26, '#e59a4a', INK, 4) + c(452, 214, 32, '#e59a4a', INK, 4) + c(526, 228, 24, '#e59a4a', INK, 4) + lines('M380 198V232M452 182V216M526 204V236', '#b5673a', 3)
    + person(566, 264, { shirt: '#e8737d', hair: '#c9c4bb', arms: 'M-13-70L-26-52M13-70L30-108', s: 1.1 })),

  poolletter: scene('', '#cdeafa', f('M0 96h600v204H0z', '#5fb0c9') + range(8, i => lines(`M${(i * 77) % 560 + 10} ${120 + (i * 53) % 150}q14-8 28 0t28 0`, '#c8eef5', 3))
    + box(0, 44, 600, 34, '#fffdf8', INK, 0, 3) + dots()
    + at(300, 232, p('M-96 26Q-104 0-70-8H72Q106 0 98 26Q0 44-96 26Z', '#fffdf8', INK, 3) + lines('M-70-4H72M-60 8H64M-30 16H40', '#8a97a6', 2.5))
    + at(300, 190, e(-28, 0, 26, 16, '#5b8fb0', INK, 4) + e(28, 0, 26, 16, '#5b8fb0', INK, 4) + lines('M-52-2Q-44-22-30-10Q-14 8-2-2M2-2Q14 8 30-10Q44-22 52-2', '#2f6fd0', 4))),

  lightweek: scene('', '#121a36', stars([[40, 30], [110, 60, 3], [190, 24], [250, 70], [520, 30], [470, 90, 3], [580, 52]])
    + f('M0 216Q90 190 170 214T340 210T520 216T640 208V300H0Z', '#20355c') + range(6, i => lines(`M${i * 110 + 20} ${236 + (i * 29) % 30}q16-9 32 0t32 0`, '#c8eef5', 3))
    + p('M246 232L262 88L288 88L304 232Z', '#fffdf8', INK, 5) + box(252, 64, 46, 24, '#c23b22', INK, 4, 4) + p('M250 64L275 34L300 64Z', '#8f5a2c', INK, 4) + lines('M262 44V28L300 14', '#ffe08a', 4) + lines('M275 128V244', '#c8d3df', 3)
    + range(5, i => lines(`M232 ${196 + i * 10}q14-6 28 0`, '#8a97a6', 3))
    + c(490, 214, 6, '#fff3c4') + lines('M490 214V232', '#8a97a6', 3) + at(490, 232, p('M-26 6L26 6L16 18H-16Z', '#2d3a63', INK, 3))
    + box(360, 216, 54, 44, '#3f4c78', INK, 3, 3) + lines('M360 234H414', '#8a97a6', 3)),

  threelocks: scene('', '#3f4c78', range(18, i => lines(`M${(i * 53) % 600} ${(i * 29) % 260}l-7 20`, '#a9b8c6', 2.5)) + ground(242, '#2a3350')
    + box(170, 60, 220, 200, '#8f5a2c', INK, 4, 5) + range(3, i => box(210 + i * 58, 128, 40, 54, '#c9b25a', INK, 6, 5) + c(230 + i * 58, 148, 7, '#3a2f12', INK, 2) + lines(`M230 ${i * 58 - 190 + 148}v16`, '#3a2f12', 4))
    + person(400, 262, { shirt: '#5b8fb0', hair: '#4a3322', arms: 'M-13-70L-36-92M13-70L34-88', legs: 'M-7-38V0M7 0V-38', s: 1.15 })
    + box(470, 120, 100, 130, '#c98d4e', INK, 4, 4) + p('M460 124L520 70L580 124Z', '#8f5a2c', INK, 4) + box(500, 148, 40, 102, '#6e4322', INK, 3, 4) + c(538, 200, 5, '#ffe08a', INK, 2)
    + lines('M508 264v14M530 262v16', '#8f5a2c', 4)),

  ferry: scene('', '#eaf4fa', box(30, 34, 250, 232, '#fffdf8', INK, 8, 4) + lines('M30 60H280M155 56V266', INK, 2.5)
    + words(155, 52, 'Gull Island Ferry', 14)
    + [['8:00', '9:00'], ['10:00', '11:30'], ['1:00', '2:10'], ['4:00', '5:30']].map(([a, b], i) => words(92, 104 + i * 40, a, 17) + words(218, 104 + i * 40, b, 17)).join('')
    + lines('M30 82H280M110 82V266M195 82V266', '#8a97a6', 2)
    + box(330, 96, 230, 150, '#fffdf8', INK, 8, 4) + p('M320 246Q445 282 570 246Z', '#e8c34a', INK, 4) + box(370, 116, 150, 44, '#5b8fb0', INK, 4, 4) + range(4, i => box(382 + i * 34, 126, 22, 22, '#ffe9a8', INK, 2, 2))
    + lines('M445 96V70M445 70L470 78L445 86', '#c23b22', 4) + c(520, 176, 6, '#fffdf8', INK, 2.5) + p('M520 182L514 206H526Z', '#fffdf8', INK, 2.5)
    + e(100, 276, 90, 10, '#5fb0c9') + e(250, 280, 70, 8, '#5fb0c9')),
};

function dots() { return range(14, i => c(180 + i * 18, 78, 2, '#8a97a6')); }

for (const [id, art] of Object.entries(ART)) fs.writeFileSync(path.join(__dirname, `../art/read-${id}.svg`), art.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' role="img" aria-label=""', ''));
console.log(`${Object.keys(ART).length} drawings`);
