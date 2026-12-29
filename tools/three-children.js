// Pretend children practise once a day for 60 days: when do they meet each part of Year 2 maths, how much is new, how long does it take, and when does Year 4 begin?
// Run:  node tools/three-children.js [folder of another version of the code, to compare] [days]
// Two kinds of minutes. clock: what the pretend child really used, that is the time a child sits in front of the iPad. minutes: the same questions by SECONDS of core.js, how long a slow child would need; for a quick child it is more than the clock, and nobody sits there so long.
// With another version, only the points that have questions in that one are counted as left to open.
const path = require('node:path');

const START = '2027-02-01', SEEDS = [1, 2, 3, 4, 5], MATHS = ['math', 'made', 'think', 'challenge'];
const CHILDREN = { // how often they are right. item, its knowledge point
  '全对': () => 1, '九成对': () => .9, '八成对': () => .8, '常错': () => .45,
  '比大小一直错': (_, topic) => topic === 'mt_U0waNfD8PB' ? 0 : .88,
  '位值一直错': (_, topic) => topic === 'mt_aPBzD28_mT' ? 0 : .88,
  '会语文不会数学': i => MATHS.includes(i.kind) ? .35 : .97,
};
const PARTS = ['writing', 'hear', 'aloud', 'decode', 'challenge', 'word', 'dict', 'lesson'];
const middle = list => list.map(x => x ?? Infinity).sort((a, b) => a - b)[Math.floor(list.length / 2)], mean = list => list.reduce((a, b) => a + b, 0) / (list.length || 1);
// root: where the code is. common: only count these points, so that two versions can be compared. areas: which points make up a part
function sixtyDays(root, right, seed, days = 60, common = null, areas = require('../topics.js').AREAS) {
  const at = f => require(path.join(root, f)), C = at('core.js'), T = at('topics.js'), S = at('spelling.js'), R = at('read-aloud.js'), M = at('map-rules.js'), { live, seeded } = at('tools/pretend-child.js');
  const level = Object.fromEntries(at('data/map.js').topics.map(t => [t.id, t.level])), state = C.newState(), rng = seeded(seed), out = { perDay: [], areas: {}, gaps: [], kinds: {} }, seen = {};
  const last = {}, points = y => [...T.COVERED].filter(id => id !== T.PLANNING && level[id] === y && (!common || common.has(id)));
  for (let d = 1, day = START; d <= days; d++, day = C.addDays(day, 1)) {
    const before = { ...C.progressOf(state), ...state.topics };
    const { items } = live(state, day, i => rng() < (typeof right === 'number' ? right : right(i, S.KINDS.includes(i.kind) ? null : T.topicOf(i))), rng, Infinity, 'today', true);
    const asked = items.filter(i => !S.KINDS.includes(i.kind) && !i.example && i.ok !== undefined), topics = asked.map(T.topicOf), now = C.progressOf(state), known = M.assumed(C.INDEX, now);
    const fresh = i => topics[i] && !before[topics[i]];
    const spelling = i => S.KINDS.includes(i.kind) && !R.SECONDS[i.kind], more = i => spelling(i) ? S.SECONDS[i.kind] : 0;
    const done = items.filter(i => i.minutes || i.example || i.ok !== undefined && !i.again), seconds = C.estimate(done.filter(i => !spelling(i))) + done.reduce((n, i) => n + more(i), 0);
    for (const k of PARTS) out.kinds[k] = (out.kinds[k] ?? 0) + items.filter(i => i.kind === k && (i.minutes || i.ok !== undefined)).length;
    out.perDay.push({ day, asked: asked.length, fresh: asked.filter((_, i) => fresh(i)).length, points: new Set(topics.filter((_, i) => fresh(i))).size, opened: state.log.filter(e => e.date === day).flatMap(e => e.opened ?? []).length, minutes: seconds / 60, clock: (state.log.filter(e => e.date === day).reduce((n, e) => n + e.seconds, 0) + items.reduce((n, i) => n + (i.minutes ?? 0) * 60, 0)) / 60, year4: topics.filter(t => level[t] === 4).length, opened4: new Set(topics.filter((t, i) => level[t] === 4 && fresh(i))).size, right: asked.filter(i => i.ok).length });
    for (const a in areas) if (topics.some(t => areas[a].includes(t))) out.areas[a] ??= d;
    for (const t of new Set(asked.filter(i => !i.again && ['made', 'language', 'math'].includes(i.kind)).map(T.topicOf))) if (t) { if (seen[t]) out.gaps.push(d - seen[t]); seen[t] = d; }
    for (const y of [2, 3]) if (!last[y] && points(y).every(id => now[id] || known.has(id))) last[y] = d;
    if (!last[4] && topics.some(t => level[t] === 4)) last[4] = d;
    out.left = Object.fromEntries([2, 3, 4].map(y => [y, points(y).filter(id => !now[id] && !known.has(id)).length]));
  }
  return { ...out, last, state };
}
module.exports = { sixtyDays, CHILDREN, SEEDS };

if (require.main === module) {
  const [other, days = 60, only, name] = process.argv.slice(2), here = path.join(__dirname, '..');
  if (only) { // one version and one child in one process: the files share their globals
    const common = other === '-' ? null : require(path.join(path.resolve(other), 'topics.js')).COVERED;
    require(path.join(only, 'tools/pretend-child.js')).loadLessons();
    process.stdout.write(JSON.stringify(SEEDS.map(s => { const { state, ...run } = sixtyDays(only, CHILDREN[name], s, Number(days), common, require(path.join(here, 'topics.js')).AREAS); return run; })));
    return;
  }
  const day = x => x === Infinity ? '没有' : x, one = n => n.toFixed(1), old = other && path.resolve(other), names = { time: '看钟', money: '认钱', patterns: '数列', groups: '乘除法的意思', tables: '口诀', steps: '两步应用题', shapes: '图形', chance: '可能性', squares: '格子地图', graphs: '图表', length: '量长度', fractions: '分数' };
  const run = (root, name) => new Promise((good, bad) => require('node:child_process').execFile(process.execPath, [__filename, old ?? '-', days, root, name], { encoding: 'utf8', maxBuffer: 1e9 }, (e, text) => e ? bad(e) : good(JSON.parse(text))));
  (async () => {
    const jobs = Object.keys(CHILDREN).flatMap(name => [...(old ? [['前', old]] : []), ['后', here]].map(([version, root]) => ({ name, version, root })));
    let at = 0;
    await Promise.all([1, 2, 3].map(async () => { while (at < jobs.length) { const j = jobs[at++]; j.runs = await run(j.root, j.name); } })); // three at a time
    const table = (head, row) => { for (const r of [head, head.map(() => '---'), ...jobs.map(j => [j.name, j.version, ...row(j.runs)])]) console.log(`| ${r.join(' | ')} |`); console.log(''); };
    // The middle one of the children, and the slowest one in brackets
    table(['第几次练习见到', '', ...Object.values(names)], runs => Object.keys(names).map(a => { const list = runs.map(r => r.areas[a]); return `${day(middle(list))}（${day(Math.max(...list.map(x => x ?? Infinity)))}）`; }));
    table([`${days} 次里有几次`, '', '写作', '听力', '朗读', '读词', '挑战题', '单词', '听写', '小课'], runs => PARTS.map(k => middle(runs.map(r => r.kinds[k]))));
    table(['孩子', '', `${days} 次开的点`, '每次新点 平均／最多', '按钟 平均／最长', '按慢孩子的表 平均／最长', '隔几天再见 中位／平均', '第一个 Year 4', '没开的 Year 2 / 3 / 4'], runs => {
      const all = runs.flatMap(r => r.perDay.slice(2)), gaps = runs.flatMap(r => r.gaps);
      return [middle(runs.map(r => r.perDay.reduce((n, x) => n + x.opened, 0))), `${one(mean(all.map(x => x.opened)))}／${Math.max(...all.map(x => x.opened))}`, ...['clock', 'minutes'].map(k => `${one(mean(all.map(x => x[k])))}／${one(Math.max(...all.map(x => x[k])))}`), `${middle(gaps)}／${one(mean(gaps))}`, day(middle(runs.map(r => r.last[4]))), [2, 3, 4].map(y => middle(runs.map(r => r.left[y]))).join(' / ')];
    });
    console.log('「按钟」是孩子坐在 iPad 前的时间：假孩子真用掉的分钟，连小课和写作。每天不超过 20 分钟，看的是这一个。');
    console.log('「按慢孩子的表」不是孩子坐着的时间：同样这些题，换一个做得很慢的孩子要多久。做得快的孩子题多，这个数会超过 20。');
  })();
}
