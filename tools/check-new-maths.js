// Works out every new maths question of round six again, from its own words, the numbers in its picture and its choices only.
// Nothing here reads q.answer, q.traps or q.steps except when it compares at the end.
// node tools/check-new-maths.js [how many of each kind, default 200]
// Prints every wrong answer, every choice that cannot be right, and a list of kinds it has no way to work out from the words.
Object.assign(globalThis, require('../topics.js'));
const { repeatable } = require('../core.js');
const W = globalThis.MATHS_WIDE, S = globalThis.MATHS_STORIES;

const N = Number(process.argv[2]) || 200;
const low = s => String(s ?? '').replace(/[’‘]/g, "'").toLowerCase();
const ints = s => [...String(s ?? '').replace(/,/g, '').matchAll(/\d+(?:\.\d+)?/g)].map(m => Number(m[0]));
const words = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/\*/g, '');
const DRAG = x => x;
// Numbers a story needs: a spare number (an age, a bus number, a room, a time) is left out
const storyNums = text => ints(String(text).replace(/[’‘]/g, "'"))
  .slice(); // placeholder: real filtering is done on the string below
const cleanStory = text => String(text).replace(/[’‘]/g, "'")
  .replace(/(?:is|was) \d+ years? old/gi, ' ').replace(/\bnumber \d+ (bus|tram)\b/gi, ' ').replace(/\bRoom \d+/g, ' ').replace(/\bat \d+ o'clock/gi, ' ');

// ---------- Solids and fractions, known by their names ----------
const SOLID = {
  cube: { faces: 6, edges: 12, corners: 8, flat: { square: 6 } }, 'rectangular prism': { faces: 6, edges: 12, corners: 8, flat: { rectangle: 6 } },
  'triangular prism': { faces: 5, edges: 9, corners: 6, flat: { triangle: 2, rectangle: 3 } }, 'square pyramid': { faces: 5, edges: 8, corners: 5, flat: { square: 1, triangle: 4 } },
  'triangular pyramid': { faces: 4, edges: 6, corners: 4, flat: { triangle: 4 } }, cylinder: { faces: 3, edges: 2, corners: 0, flat: { circle: 2 } }, cone: { faces: 2, edges: 1, corners: 0, flat: { circle: 1 } }, sphere: { faces: 1, edges: 0, corners: 0, flat: {} },
  dice: 'cube', 'cereal box': 'rectangular prism', tent: 'triangular prism', 'pyramid in the desert': 'square pyramid',
};
const solidOf = phrase => { const p = low(phrase).replace(/^this (wooden )?/, '').trim(); return SOLID[p] ?? null; };
const solidName = phrase => { const p = low(phrase).trim(); const one = SOLID[p]; return typeof one === 'string' ? one : p; };
const FRAC = { 'one half': 2, half: 2, 'one third': 3, third: 3, 'one quarter': 4, quarter: 4, 'one fifth': 5, fifth: 5, 'one sixth': 6, sixth: 6, 'one eighth': 8, eighth: 8, 'one tenth': 10, tenth: 10, 'one twelfth': 12, twelfth: 12 };
const fracDen = text => { const m = low(text).match(/\bone ([a-z]+)\b/); return FRAC[m?.[1]] ?? null; };
const WORDS_NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const between12 = h => { const a = ((h % 12) + 12) % 12 * 30; return Math.min(a, 360 - a); };
const icons = q => ([q.picture ?? ''].join('').match(/class="thing"/g) ?? []).length;
const stripWhite = q => ((q.picture ?? '').match(/<rect[^>]*fill="#fffdf8"/g) ?? []).length;

// ---------- A solver for the word problems ----------
function story(q) {
  const t = String(q.text).replace(/[’‘]/g, "'"), l = t.toLowerCase(), nums = s => ints(s);
  // sums written as repeated addition: 3 + 3 + 3 + 9 is the same as ? × 3
  if (/is the same as \? × \d/.test(l)) {
    const m = l.match(/^([\d\s+]+?) is the same as \? × (\d+)/);
    if (m) return { ans: ints(m[1]).reduce((a, b) => a + b, 0) / Number(m[2]) };
  }
  // pay: buys A things at $B each and a C thing, pays with $NOTE
  if (/get back/.test(l)) {
    const n = nums(cleanStory(t)); if (n.length === 4) return { ans: n[3] - (n[0] * n[1] + n[2]), total: n[3] };
  }  // refill: P groups of N each, D in every / fitting in one
  if (/(candles on every|candles are left over|flowers into every|vases can be filled|flowers are left over|children fit into one boat|boats can be full|children do not get into|wheels for every|trucks can .*make|wheels are left over)/.test(l)) {
    const n = nums(cleanStory(t)); if (n.length === 3) {
      const all = n[0] * n[1], left = /left over|do not get into/.test(l);
      return { ans: left ? all % n[2] : Math.floor(all / n[2]), all };
    }
  }
  // times as many / as long: total = A + A × B
  if (/times as (many|long|as many)/.test(l)) {
    const n = nums(cleanStory(t)); if (n.length === 2) return { ans: n[0] + n[0] * n[1] };
    if (n.length === 3 && /times as many as|times as long as/.test(l)) return { ans: n[0] + n[0] * n[1] };
  }
  const n = nums(cleanStory(t));
  if (n.length === 4) return { ans: n[0] * n[1] + n[2] * n[3] }; // two groups: A × B and C × D
  if (n.length === 3) {
    // The others share: (T − C) ÷ A
    if (/the others|good ones|others|the rest|keeps/i.test(l) && /same (number|size)|the same/.test(l) && !/still|left|need|want/.test(l)) return { ans: (n[0] - n[1]) / n[2], total: n[0] };
    // target: A in all, B done, C more done
    if (/wants to (plant|buy)|for sale|has (\d+), and|walk around the lake|is still to do|are still to do|still to do|tickets are left|books does it need|metres are left/.test(l)) return { ans: n[0] - n[1] - n[2], total: n[0] };
    // times less: equal groups then C go / do not work / melt / eaten
    if (/melt|do not work|fall down|eat|wet|broken/.test(l)) return { ans: n[0] * n[1] - n[2] };
    // out and in: A is there, B go, C come
    if (/get off|taken away|go home with children|walk to the shed|fly out|are taken away|sells .* and bakes|go off at the island|do not work/.test(l)) return { ans: n[0] - n[1] + n[2] };
    // in then out: A there, B come, C go
    if (/more come, and then|go in, and .* move|wins .* and then loses|grows .* more and sells|come in, and then|new ones and gives/.test(l)) return { ans: n[0] + n[1] - n[2] };
    // times more: A groups of B and C more
    if (/extra|on top|more pages on sunday|more chairs at the back|another|more come|do not fit on a tray|each/.test(l)) return { ans: n[0] * n[1] + n[2] };
    // leftover of equal groups
    return { ans: n[0] * n[1] - n[2] };
  }
  if (n.length === 2) {
    // two parts: A and B more / fewer, then the two together
    if (/the two|two days|two trains|two classes|altogether/.test(l) && /(more|fewer|longer|shorter)/.test(l) && /(plants|sells|seats|steps|visitors)\b/.test(l) && !/(meals|packs|trays|each)/.test(l)) {
      const up = /more|longer/.test(l.replace(/fewer|shorter/g, '')) && !/fewer|shorter/.test(l);
      return { ans: up ? 2 * n[0] + n[1] : 2 * n[0] - n[1], total: 2 * n[0] + n[1] };
    }
    if (/at the start|were on the .* at the start|have at the start|are in the race\?/.test(l)) return { ans: n[0] + n[1] };
    // share into equal groups: N in all, A groups
    const share = /(teams of the same size|same number (on|in) each|same number in each|rows\. every row|each team|each tray|each tank|each row|each boat|each page)/;
    const div = /players|muffins|fish|roses|children go down|photos/i.test(t) && /(teams|trays|tanks|rows|boats|pages)/i.test(t) && !/each\?/.test('');
    if (div && /(make|puts|go into|plants|go down|sticks)/i.test(l) && /same/.test(l)) return { ans: n[0] / n[1], total: n[0] };
    // times: equal groups
    if (/( with \d+ .{0,20}(each|in each)|, each on|every day for|each tent|bring .* each|shelves with|rows of .* with)/.test(l)) return { ans: n[0] * n[1] };
    // how many more / difference
    if (/how many more|higher|warmer|still|left|are clean|are taken|sold|sells|go home|fly away|hop away|blows .* down|are done|put in|pays/.test(l)) return { ans: Math.abs(n[0] - n[1]) };
    return { ans: n[0] + n[1] };
  }
  return null;
}

// ---------- Every kind that can be worked out from the words and picture ----------
function solve(q) {
  const t = String(q.text ?? '').replace(/[’‘]/g, "'"), l = low(t), pic = String(q.picture ?? ''), ex = String(q.explain ?? '');
  const ch = (q.choices ?? []).map(c => c.text ?? '');
  // ---- halves and quarters ----
  let m;
  if ((m = l.match(/look at the .*\. how many .* make one (half|quarter) of the group/))) {
    const total = icons(q), by = m[1] === 'half' ? 2 : 4; if (total && total % by === 0) return { ans: total / by, total };
  }
  if ((m = l.match(/uses up three quarters of these .* how many .* are left/))) { const total = icons(q); if (total && total % 4 === 0) return { ans: total / 4, total }; }
  if ((m = l.match(/some .* are cut into (halves|quarters)\. there are (\d+) \1/))) {
    const by = m[1] === 'halves' ? 2 : 4; return { ans: Number(m[2]) / by, total: Number(m[2]) };
  }
  if ((m = l.match(/how many quarters are there in (\d+) and a half/))) return { ans: Number(m[1]) * 4 + 2, total: Number(m[1]) * 4 + 2 };
  if ((m = l.match(/(\d+) quarters of an orange together/))) {
    const n = Number(m[1]), w = Math.floor(n / 4), r = n % 4, want = `${w} whole and ${r} ${r === 1 ? 'quarter' : 'quarters'}`;
    const at = ch.findIndex(x => low(x) === want); if (at >= 0) return { pick: at };
  }
  if ((m = l.match(/one (half|quarter) of a number is (\d+)/))) return { ans: Number(m[2]) * (m[1] === 'half' ? 2 : 4) };
  if ((m = l.match(/that is one (half|quarter) of the (book|class|way)/)) || /that is one (half|quarter) of the/.test(l)) {
    const by = /one quarter/.test(l) ? 4 : 2, n = ints(t)[0]; if (n) return { ans: n * by };
  }
  if (/is the small piece one half/.test(l)) { const at = ch.findIndex(x => /^No, because halves must be the same size/.test(x)); if (at >= 0) return { pick: at }; }
  if (/do they eat the same amount/.test(l)) { const big = (t.match(/half of a big ([a-z ]+?)\./i) ?? [])[1]; const at = ch.findIndex(x => low(x) === low(`No, because half of the big ${big} is more.`)); if (at >= 0) return { pick: at }; }
  if ((m = l.match(/^(\d+) marbles cannot be put into two halves/))) { if (Number(m[1]) % 2) { const at = ch.findIndex(x => /is odd, so one marble is left over/.test(x)); if (at >= 0) return { pick: at }; } }
  // ---- fractions: which is bigger, which part ----
  if (/which one has the (biggest|smallest) pieces/.test(l)) {
    const big = /biggest/.test(l), list = ch.map(x => Number((x.match(/\d+/) ?? [])[0]));
    const want = big ? Math.min(...list) : Math.max(...list), at = ch.findIndex((x, i) => list[i] === want);
    if (list.every(Number.isFinite) && at >= 0) return { pick: at };
  }
  if (/which part of the same cake is the (biggest|smallest)/.test(l)) {
    const big = /biggest/.test(l), dens = ch.map(x => FRAC[low(x).replace(/^one /, 'one ')] ?? fracDen(x));
    const want = big ? Math.min(...dens) : Math.max(...dens), at = dens.findIndex(d => d === want);
    if (at >= 0) return { pick: at };
  }
  if ((m = l.match(/i am smaller than one ([a-z]+) but bigger than one ([a-z]+)/))) {
    const a = FRAC[m[1]] ?? FRAC[`one ${m[1]}`], b = FRAC[m[2]] ?? FRAC[`one ${m[2]}`], dens = ch.map(x => FRAC[low(x)] ?? fracDen(x));
    const at = dens.findIndex(d => d > Math.min(a, b) && d < Math.max(a, b));
    if (at >= 0) return { pick: at };
  }
  if ((m = l.match(/^(\w+) eats one ([a-z]+) of .*?\. (\w+) eats one ([a-z]+) of the same/))) {
    const denA = FRAC[m[2]] ?? FRAC[`one ${m[2]}`], denB = FRAC[m[4]] ?? FRAC[`one ${m[4]}`];
    const who = denA < denB ? m[1] : m[3], lo = Math.min(denA, denB), hi = Math.max(denA, denB);
    const at = ch.findIndex(x => new RegExp(`^${who}, because ${lo} parts are bigger than ${hi} parts\\.`, 'i').test(x));
    if (at >= 0) return { pick: at };
  }
  // ---- solids: known by name ----
  if ((m = l.match(/^this is a ([a-z ]+)\. how many of its faces are ([a-z]+)s?\?/))) {
    const s = SOLID[solidName(m[1])], kind = m[2].replace(/s$/, ''); if (s) return { ans: s.flat[kind] ?? 0 };
  }
  if ((m = l.match(/^how many flat faces does this ([a-z ]+?) have/))) { const s = SOLID[solidName(m[1])]; if (s) return { ans: s.faces }; }
  if ((m = l.match(/paints every face of this (?:wooden )?([a-z ]+?) in a different colour/))) { const s = SOLID[solidName(m[1])]; if (s) return { ans: s.faces }; }
  if ((m = l.match(/builds this ([a-z ]+?) with sticks and balls/))) {
    const s = SOLID[solidName(m[1])]; if (s) return { ans: /every edge is a stick/.test(l) ? s.edges : s.corners };
  }
  if ((m = l.match(/how many more faces does the ([a-z ]+?) have than the ([a-z ]+?)\?/))) {
    const a = SOLID[solidName(m[1])], b = SOLID[solidName(m[2])]; if (a && b) return { ans: a.faces - b.faces };
  }
  if ((m = l.match(/how many more (faces|edges|corners) does the ([a-z ]+?) have than the ([a-z ]+?)\?/))) {
    const k = m[1], a = SOLID[solidName(m[2])], b = SOLID[solidName(m[3])]; if (a && b) return { ans: a[k] - b[k] };
  }
  // ---- angles and turns ----
  if ((m = l.match(/points to (\d+)\. it turns (one|\d+) right angles? (forwards|backwards)/))) {
    const n = m[2] === 'one' ? 1 : Number(m[2]), from = Number(m[1]), back = m[3] === 'backwards';
    return { ans: (((from + (back ? -3 : 3) * n - 1) % 12) + 12) % 12 + 1 };
  }
  if ((m = l.match(/^at which time is the angle between the two hands the (biggest|smallest)/))) {
    if (ch.every(x => /o'clock|o’clock/.test(x))) {
      const hs = ch.map(x => Number((x.match(/\d+/) ?? [])[0])); if (hs.every(Number.isFinite)) {
        const wide = hs.map(between12), want = /biggest/.test(m[1]) ? Math.max(...wide) : Math.min(...wide);
        return { pick: hs.indexOf(hs[wide.indexOf(want)]) };
      }
    }
    return { skip: '看钟上的角' };
  }
  if ((m = l.match(/^at (\d+) o'clock the two hands make an angle\. at which other time/))) {
    if (ch.every(x => /o'clock/.test(x))) { const from = Number(m[1]), want = ((12 - from) % 12) || 12; const at = ch.findIndex(x => Number((x.match(/\d+/) ?? [])[0]) === want); if (at >= 0) return { pick: at }; }
    return { skip: '看钟上的角' };
  }
  if ((m = l.match(/^(?:look at the hands at|at) (\d+) o'clock/))) {
    const a = between12(Number(m[1])), kind = a < 90 ? 'smaller than a right angle' : a === 90 ? 'right' : a === 180 ? 'straight' : 'bigger than a right angle';
    const at = ch.findIndex(x => {
      const s = low(x);
      if (kind === 'straight') return /straight line/.test(s);
      if (kind === 'right') return /exactly a right angle|^a right angle$/.test(s);
      if (kind === 'smaller than a right angle') return /smaller than a right angle|acute angle/.test(s);
      return /bigger than a right angle|obtuse angle/.test(s);
    });
    if (at >= 0) return { pick: at };
  }
  // ---- tenths ----
  if (/how many tenths of the strip are/.test(l)) {
    const white = stripWhite(q), coloured = 10 - white; if (white >= 0 && white <= 10) return { ans: /not coloured/.test(l) ? white : coloured, total: 10 };
  }
  if ((m = l.match(/(?:digs|paints|walks|reads|fills) (\d+) tenths? .*? and (\d+) tenths?/))) {
    const a = Number(m[1]), b = Number(m[2]); return { ans: /still to do/.test(l) ? 10 - a - b : a + b, total: 10 };
  }
  if ((m = l.match(/how many tenths are there in (\d+) whole and (\d+) tenths?/))) return { ans: Number(m[1]) * 10 + Number(m[2]) };
  if ((m = l.match(/how much is (\d+) tenths\?/))) {
    const n = Number(m[1]), w = Math.floor(n / 10), t = n % 10, want = `${w} whole and ${t} ${t === 1 ? 'tenth' : 'tenths'}`;
    const at = ch.findIndex(x => low(x) === want); if (at >= 0) return { pick: at };
  }
  if (/which is (more|less) than one half\?/.test(l)) {
    const more = /more/.test(l), nums = ch.map(x => Number((x.match(/\d+/) ?? [])[0])), at = nums.findIndex(n => more ? n > 5 : n < 5);
    if (at >= 0) return { pick: at };
  }
  // ---- hundreds, counting, cards, number line ----
  if ((m = l.match(/^(?:alex|kate|luke|chloe|ben|tom|sam|max|emma|jack|grace|ruby|[a-z]+) has (\d+) (?:notes of \$10|full boxes)/))) {
    if (/make (\$100|100 pencils)/.test(l)) return { ans: 10 - Number(m[1]), total: 10 };
  }
  if ((m = l.match(/^today is ([a-z]+)\. what day (?:was it|will it be in) (\d+) days?/))) {
    const d = DAYS.indexOf(m[1]), n = Number(m[2]), ago = /was it/.test(l), want = DAYS[((d + (ago ? -n : n)) % 7 + 7) % 7];
    const at = ch.findIndex(x => low(x) === want); if (at >= 0) return { pick: at };
  }
  if ((m = l.match(/^start at (\d+)\. count (on|back) (\d+) by ones/))) return { ans: Number(m[1]) + (m[2] === 'on' ? 1 : -1) * Number(m[3]) };
  if ((m = l.match(/^count all the whole numbers from (\d+) to (\d+)/))) return { ans: Number(m[2]) - Number(m[1]) + 1 };
  if ((m = l.match(/counts (on|back) by ones and says (\d+) first\. what is the number that comes (\d+)th/))) return { ans: Number(m[2]) + (m[1] === 'on' ? 1 : -1) * (Number(m[3]) - 1) };
  if ((m = l.match(/counts by ones: ([\d, ]+)\. one number is left out/))) {
    const list = ints(m[1]), step = list[1] - list[0], want = list[0] + list.findIndex((x, i) => i > 0 && x !== list[0] + i * step) * step;
    return { ans: list[list.findIndex((x, i) => x !== list[0] + i * step) - 1] + step, list };
  }
  if ((m = l.match(/^use two of the cards (\d+), (\d+) and (\d+) to make a number (less|more) than (\d+)/))) {
    const cards = [Number(m[1]), Number(m[2]), Number(m[3])], lim = Number(m[5]), most = m[4] === 'less';
    const all = [...new Set(cards.flatMap(a => cards.filter(b => b !== a).map(b => a * 10 + b)))].sort((a, b) => a - b);
    const fits = all.filter(n => most ? n < lim : n > lim);
    return { ans: most ? Math.max(...fits) : Math.min(...fits) };
  }
  if (/the arrow is exactly in the middle/.test(l)) {
    const n = ints(words(pic)); if (n.length === 2) { const a = Math.min(...n), b = Math.max(...n); if ((a + b) % 2 === 0) return { ans: (a + b) / 2 }; }
  }
  if (/how many centimetres did it grow|how many more pages is that|how many more dollars does|how many points came after lunch/.test(l)) {
    const n = ints(t); if (n.length === 2) return { ans: Math.abs(n[1] - n[0]) };
  }
  if ((m = l.match(/^(\d+(?: \+ \d+)+) is the same as \? × (\d+)/))) return { ans: ints(m[1]).reduce((a, b) => a + b, 0) / Number(m[2]) };
  // ---- lighter and heavier ----
  if (/is (heavier|lighter) than/.test(l) && /which one is the (heaviest|lightest)/.test(l)) {
    const rel = [...t.matchAll(/The ([a-z]+) is (heavier|lighter) than the ([a-z]+)\./gi)].map(x => ({ a: low(x[1]), dir: low(x[2]), b: low(x[3]) }));
    const thing = [...new Set(rel.flatMap(r => [r.a, r.b]))];
    // heavier → lighter as arrows: the lightest has no arrow leaving it, the heaviest no arrow coming in
    const out = {}, inn = {}; for (const x of thing) { out[x] = 0; inn[x] = 0; }
    for (const r of rel) { const [heavy, light] = r.dir === 'heavier' ? [r.a, r.b] : [r.b, r.a]; out[heavy]++; inn[light]++; }
    const want = /heaviest/.test(l) ? thing.filter(x => inn[x] === 0) : thing.filter(x => out[x] === 0);
    if (want.length === 1) { const at = ch.findIndex(x => low(x) === `the ${want[0]}`); if (at >= 0) return { pick: at }; }
  }
  // ---- word problems ----
  if (STORY_TOPICS.has(q.topic)) { const st = story(q); if (st) return st; }
  return null;
}
const STORY_TOPICS = new Set(Object.keys(S.POINTS));

// ---------- Enumerating every new maker ----------
const makers = [];
const seen = new Set();
const add = (fn, id, level) => { if (!seen.has(fn)) { seen.add(fn); makers.push({ fn, id, level }); } };
for (const [id, lv] of Object.entries(W.TABLE)) for (const [level, [, list]] of Object.entries(lv)) list.forEach(fn => add(fn, id, Number(level)));
for (const [id, lv] of Object.entries(S.POINTS)) for (const [level, [, list]] of Object.entries(lv)) list.forEach(fn => add(fn, id, Number(level)));

const wrong = [], choiceBad = [], nonsense = [], skipped = {}, counts = { asked: 0, checked: 0 };
const checkChoices = (q, where) => {
  const texts = (q.choices ?? []).map(c => (c.text !== undefined ? String(c.text) : null)).filter(x => x !== null);
  const dup = texts.filter((x, i) => texts.indexOf(x) !== i);
  if (dup.length) choiceBad.push(`${where}: 重复选项 ${[...new Set(dup)].join(' / ')} | ${words(q.text).slice(0, 80)}`);
  for (const x of texts) { const n = Number(x.replace(/[$,]/g, '')); if (/^\$?-?\d/.test(x) && Number.isFinite(n) && n < 0) nonsense.push(`${where}: 负的选项 ${x} | ${words(q.text).slice(0, 80)}`); if (/^\$?\d+\.\d+$/.test(x.trim()) && !/\$/.test(x)) nonsense.push(`${where}: 选项不是整数 ${x} | ${words(q.text).slice(0, 80)}`); }
  for (const [v, why] of q.traps ?? []) {
    if (typeof v === 'number' && (!Number.isFinite(v) || v < 0 || !Number.isInteger(v))) nonsense.push(`${where}: 说不通的错项 ${v} | ${words(q.text).slice(0, 80)}`);
  }
  if (typeof q.answer === 'number' && (!Number.isFinite(q.answer) || q.answer < 0 || !Number.isInteger(q.answer))) nonsense.push(`${where}: 说不通的答案 ${q.answer} | ${words(q.text).slice(0, 80)}`);
};

for (const [i, { fn, id, level }] of makers.entries()) {
  const rng = repeatable(9000 + i * 7);
  for (let k = 0; k < N; k++) {
    const q = fn(repeatable(30000 + i * 1000 + k), level); if (!q || q.topic === null && !q.text) continue;
    if (!q.topic) q.topic = id;
    counts.asked++;
    const where = `${id} L${level} #${i}`;
    checkChoices(q, where);
    const r = solve(q);
    if (r?.skip) { skipped[r.skip] = (skipped[r.skip] ?? 0) + 1; continue; }
    if (!r) { skipped[where] = (skipped[where] ?? 0) + 1; continue; }
    counts.checked++;
    if (r.pick !== undefined) {
      if (r.pick !== q.answer) wrong.push(`${where}: 算出选项 ${r.pick}，网页 ${q.answer} | ${words(q.text).slice(0, 90)}`);
      continue;
    }
    if (typeof r.ans === 'number') {
      const ct = (q.choices ?? []).map(c => c.text);
      if (q.choices && ct.every(x => x !== undefined && Number.isFinite(Number(String(x).replace(/[$,]/g, ''))))) {
        const vals = ct.map(x => Number(String(x).replace(/[$,]/g, ''))), at = vals.findIndex(x => x === r.ans);
        if (at < 0) wrong.push(`${where}: 算出 ${r.ans}，选项里没有 | ${words(q.text).slice(0, 90)}`);
        else if (at !== q.answer) wrong.push(`${where}: 算出 ${r.ans} 是选项 ${at}，网页答案 ${q.answer} | ${words(q.text).slice(0, 90)}`);
        if (vals.filter(x => x === r.ans).length > 1) choiceBad.push(`${where}: 两个选项都对 ${r.ans} | ${words(q.text).slice(0, 90)}`);
      } else if (!q.choices && r.ans !== q.answer) wrong.push(`${where}: 算出 ${r.ans}，网页 ${q.answer} | ${words(q.text).slice(0, 90)}`);
      else if (q.choices) {
        const at = ct.findIndex(x => low(x) === String(r.ans).toLowerCase());
        if (at >= 0 && at !== q.answer) wrong.push(`${where}: 算出选项 ${at}，网页 ${q.answer} | ${words(q.text).slice(0, 90)}`);
        else if (at < 0 && String(q.answer) !== String(r.ans)) wrong.push(`${where}: 算出 ${r.ans}，网页 ${q.answer} | ${words(q.text).slice(0, 90)}`);
      }
      if (r.total !== undefined) {
        const top = Math.max(r.total, r.all ?? 0, q.answer);
        for (const [v] of q.traps ?? []) if (v > top) nonsense.push(`${where}: 错项 ${v} 比总数 ${r.total} 还多 | ${words(q.text).slice(0, 80)}`);
        for (const c of q.choices ?? []) { const v = Number(c.text); if (Number.isFinite(v) && v > top) nonsense.push(`${where}: 选项 ${c.text} 比总数 ${r.total} 还多 | ${words(q.text).slice(0, 80)}`); }
      }
      continue;
    }
  }
}

const uniq = a => [...new Set(a)];
console.log(`每类 ${N} 道，共 ${counts.asked} 道，重算 ${counts.checked} 道`);
if (wrong.length) { console.log(`\n答案对不上 ${wrong.length} 条：`); for (const x of uniq(wrong).slice(0, 60)) console.log('  ' + x); }
if (choiceBad.length) { console.log(`\n选项问题 ${choiceBad.length} 条：`); for (const x of uniq(choiceBad).slice(0, 60)) console.log('  ' + x); }
if (nonsense.length) { console.log(`\n说不通的 ${nonsense.length} 条：`); for (const x of uniq(nonsense).slice(0, 60)) console.log('  ' + x); }
const kinds = Object.keys(skipped).filter(k => !/ L\d+ #\d+$/.test(k));
console.log('\n写不出算法、跳过没算的：');
for (const k of kinds) console.log(`  ${k}: ${skipped[k]} 道`);
const NAME = { 2: '看图形选正好一半涂色', 4: '看图形选多于或少于一半涂色', 17: '看六个立体图形数符合特征的', 18: '看立体图形找出不属的那个', 19: '看三个立体图形找共同点', 23: '两个立体图形数面/棱/角（形状只在图里时）', 24: '听线索选立体图形', 25: '听线索选平面图形', 26: '看图形选直角', 28: '看四个角比大小', 33: '看五个角数锐角或钝角', 34: '看字母数横线或竖线', 35: '看字母选平行或垂直', 36: '看对称图数方格', 48: '看只有短针的钟读时间' };
const noRule = Object.keys(skipped).filter(k => / L\d+ #\d+$/.test(k));
if (noRule.length) {
  console.log(`\n没有对应算法、只靠图和字看不出来的种类 ${noRule.length} 个：`);
  for (const k of noRule) { const n = Number(k.match(/#(\d+)/)[1]), id = k.split(' ')[0], lv = k.match(/L(\d)/)[1]; console.log(`  ${NAME[n] ?? id}（${id} 第 ${lv} 档）: ${skipped[k]} 道`); }
}
