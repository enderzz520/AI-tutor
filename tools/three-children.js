// Three pretend children practise once a day for 60 days: how soon do new points open, how much is new, and when does Year 4 begin?
// Run:  node tools/three-children.js [folder of another version of the code, to compare] [days]
// With another version, only the points that have questions in that one are counted as left to open.
const path = require('node:path');

const CHILDREN = { '全对': 1, '八成对': .8, '常错': .45 }, SEEDS = [1, 2, 3, 4, 5], START = '2027-02-01';
// root: where the code is. common: only count these points, so that two versions can be compared
function sixtyDays(root, right, seed, days = 60, common = null) {
  const at = f => require(path.join(root, f)), C = at('core.js'), T = at('topics.js'), M = at('map-rules.js'), { live, seeded } = at('tools/pretend-child.js');
  const level = Object.fromEntries(at('data/map.js').topics.map(t => [t.id, t.level])), state = C.newState(), rng = seeded(seed), out = { seen: [], perDay: [] };
  const last = {}, points = y => [...T.COVERED].filter(id => id !== T.PLANNING && level[id] === y && (!common || common.has(id)));
  for (let d = 1, day = START; d <= days; d++, day = C.addDays(day, 1)) {
    const before = { ...C.progressOf(state), ...state.topics };
    const { items } = live(state, day, () => rng() < right, rng);
    const asked = items.filter(i => !i.example && i.ok !== undefined), topics = asked.map(i => i.kind === 'line' ? null : T.topicOf(i)), now = C.progressOf(state), known = M.assumed(C.INDEX, now);
    const fresh = i => topics[i] && !before[topics[i]];
    out.perDay.push({ day, asked: asked.length, fresh: asked.filter((_, i) => fresh(i)).length, points: new Set(topics.filter((_, i) => fresh(i))).size, year4: topics.filter(t => level[t] === 4).length, opened4: new Set(topics.filter((t, i) => level[t] === 4 && fresh(i))).size, right: asked.filter(i => i.ok).length });
    for (const y of [2, 3]) if (!last[y] && points(y).every(id => now[id] || known.has(id))) last[y] = d;
    if (!last[4] && topics.some(t => level[t] === 4)) last[4] = d;
    out.left = Object.fromEntries([2, 3, 4].map(y => [y, points(y).filter(id => !now[id] && !known.has(id)).length]));
  }
  return { ...out, last, state };
}
module.exports = { sixtyDays, CHILDREN, SEEDS };

if (require.main === module) {
  const [other, days = 60, only] = process.argv.slice(2), here = path.join(__dirname, '..');
  if (only) { // one version in one process: the files share their globals
    const common = other === '-' ? null : require(path.join(path.resolve(other), 'topics.js')).COVERED;
    for (const [name, right] of Object.entries(CHILDREN)) console.log(JSON.stringify([name, SEEDS.map(s => { const { state, ...run } = sixtyDays(only, right, s, Number(days), common); return run; })]));
    return;
  }
  const middle = list => list.map(x => x ?? Infinity).sort((a, b) => a - b)[Math.floor(list.length / 2)], day = x => x === Infinity ? `${days} 天内没有` : `第 ${x} 天`, mean = list => (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1);
  const old = other && path.resolve(other), rows = [];
  for (const [version, root] of [...(old ? [['改之前', old]] : []), ['改之后', here]])
    for (const line of require('node:child_process').execFileSync(process.execPath, [__filename, old ?? '-', days, root], { encoding: 'utf8' }).trim().split('\n')) {
      const [name, runs] = JSON.parse(line), all = runs.flatMap(r => r.perDay.slice(2)), mid = f => middle(runs.map(f));
      rows.push([name, version, day(mid(r => r.last[2])), day(mid(r => r.last[3])), day(mid(r => r.last[4])), [2, 3, 4].map(y => mid(r => r.left[y])).join(' / '), mean(all.map(x => x.asked)), mean(all.map(x => x.points)), mean(all.map(x => x.fresh)), mean(all.map(x => x.asked - x.fresh)), mean(all.map(x => x.year4))]);
    }
  rows.sort((a, b) => Object.keys(CHILDREN).indexOf(a[0]) - Object.keys(CHILDREN).indexOf(b[0]));
  const head = ['孩子', '', 'Year 2 开完', 'Year 3 开完', '第一个 Year 4', `${days} 天后没开的 Year 2 / 3 / 4`, '每天几题', '每天新知识点', '新题', '旧题', 'Year 4 题'];
  for (const r of [head, head.map(() => '---'), ...rows]) console.log(`| ${r.join(' | ')} |`);
}
