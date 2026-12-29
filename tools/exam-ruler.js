// How far apart are two maths tests of a child who has not changed? And one who has? node tools/exam-ruler.js [children]
// A pretend child has a place on the ruler of exam.js. Who gets the first six right gets harder ones, as on the real page.
const EXAM = require('../exam.js');
const N = Number(process.argv[2]) || 3000, rng = () => Math.random();
const levels = { gauge: [1, 1, 2, 2, 3, 3], easy: EXAM.ROUTES.easy.map(r => r.level), middle: [1, 1, 1, 2, 2, 2, 3, 3, 3, 3], hard: EXAM.ROUTES.hard.map(r => r.level) };
const did = (at, list) => list.map(level => ({ level, right: rng() < 1 / (1 + Math.exp((10 + 20 * level - at) / 12)) }));
function take(at, old) {
  const first = did(at, levels.gauge), n = first.filter(m => m.right).length;
  return EXAM.ruler([...first, ...did(at, old ? levels.middle : levels[n < 3 ? 'easy' : n < 5 ? 'middle' : 'hard'])]).score;
}
const share = x => `${Math.round(100 * x / N)}%`;
for (const at of [20, 35, 50, 65, 80, 90]) {
  let sum = 0, sq = 0, false1 = 0, up = 0, mixed = 0, off = 0;
  for (let i = 0; i < N; i++) {
    const a = take(at), b = take(at), o = take(at, true), c = take(Math.min(100, at + 20));
    sum += a; sq += (a - at) ** 2; off += (o - at) ** 2; false1 += Math.abs(a - b) >= EXAM.MOVED; mixed += Math.abs(a - o) >= EXAM.MOVED; up += c - a >= EXAM.MOVED;
  }
  console.log(`really ${at}: on average ${(sum / N).toFixed(0)}, usually off by ${Math.sqrt(sq / N).toFixed(1)} (old paper ${Math.sqrt(off / N).toFixed(1)}). Not changed, but called a change: ${share(false1)}, after an old paper: ${share(mixed)}. One level better, and called better: ${share(up)}`);
}
