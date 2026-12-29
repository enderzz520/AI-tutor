// Once a week a grown-up listens to one piece: the part of the parent page. The page itself never says whether a child reads well, so somebody has to.
// The grown-up plays the recording, or the child reads it there and then. Three words that are easily misread, three ticks. What was crossed out comes first the next time the child reads aloud, and is asked again until it is right (crossed in read-aloud.js).
// The records are in state.spell.check: date: { id, wrong, marks, done }. In Chinese, like the rest of the page.
// Three words of each piece of read-aloud-data.js
const HARD_THREE = Object.fromEntries(`frog: this frog said|wetdog: scrub splash clean|whohat: what that lunch|bigred: hill bus stop|moonnight: there teeth waves|stuckjar: pulled stuck lolly|raindrop: shed roof wet|shopegg: shop crack eggs|bugrug: rug where packed
babysleep: asleep tiptoe past|fishwish: wish legs trip|snailmail: snail late very|pirate: aboard anchor island|dragoncold: tissue burnt quickly|trainbeat: track river asleep|homework: believe clever wonderful|kookaburra: laughs insects breakfast|shoelace: lace through first
lostsock: brother pyjamas beach|tenmore: minutes would watched|bouncy: creek thud backwards|newkid: stood lost scary|cloudshapes: cloud sheep crocodile|robotcook: breakfast socks mixed|stormnight: thunder lightning blanket|fussyking: hated roared golden|echidna: echidna spikes tongue
lasttwo: politely watched toothpaste|seachant: sailors whale shadow|timecapsule: years future argue|umpire: crowd breath towels|invisible: invisible cage licked|volcanocake: science mountain dripped|lighthouse: climbed hundred chest|argue: foot slow above|snorkel: mask breathing wings`
  .split(/[|\n]/).map(x => x.split(': ')).map(([id, words]) => [id, words.split(' ')]));
// What a child who also speaks Chinese often says instead, and what the mouth does
const HARD_HINTS = Object.fromEntries(`
this: 容易念成 dis。舌尖轻轻放在上下牙中间，再出声。
frog: 容易漏掉 r，念成 fog。f 后面嘴唇收圆，舌头往后缩，舌尖不碰上面。
said: 容易照字母念成 say-d。念短短的 sed，和 red 押韵。
scrub: 开头三个音 s-c-r 连着念，中间不要加「呃」。最后嘴唇合上。
splash: s-p-l 连着念，中间不加「呃」。结尾 sh 嘴唇往前撅，不要念成 s。
clean: 容易把 l 念成 r。舌尖顶住上牙后面。ee 要拉长，嘴角往两边。
what: 结尾的 t 容易丢。舌尖顶上去停一下就行，不用念成「特」。
that: 开头容易念成 dat。舌尖放在牙中间。结尾的 t 要收住。
lunch: 容易念成 lanch。嘴巴半开，短短的 u。结尾 ch 只有气，不要念成「吃」。
hill: 容易念成 heel。i 要短，嘴放松。结尾 l 舌尖顶上去。
bus: 结尾是 s，不要加成「巴士」两拍。只有一拍。
stop: s 和 t 中间不加「呃」。结尾嘴唇合上就停，不要念成「普」。
there: 开头容易念成 dare。舌尖放在牙中间出声。
teeth: 结尾容易念成 teef 或 tees。舌尖放在牙中间，只吹气。
waves: v 容易念成 w。上牙轻轻碰下嘴唇，再出声。结尾是 z 的声音。
pulled: 容易念成两拍 pull-ed。只有一拍，结尾轻轻一个 d。
stuck: 容易漏掉结尾的 k。u 嘴巴半开，短短的，不要念成「斯塔克」。
lolly: 两个 l 都要舌尖顶上牙后面，不要念成 r。
shed: 容易念成 said。sh 嘴唇往前撅。
roof: r 舌尖不碰上面，不要念成 loof。结尾 f 上牙碰下嘴唇吹气。
wet: 容易念成 vet。w 先把嘴唇收圆，牙不碰嘴唇。
shop: 嘴唇往前撅念 sh。结尾嘴唇合上就停，不加「呃」。
crack: c 和 r 连着念，不加「呃」。a 嘴张大，不要念成 creck。
eggs: 只有一拍，结尾是 gz。容易把 s 漏掉。
rug: r 舌尖不碰上面，不要念成 lug。结尾 g 要听得见。
where: 容易念成 very 的 v。嘴唇收圆开始，牙不碰嘴唇。
packed: 容易念成 pack-ed 两拍。只有一拍，结尾念 t。
asleep: 重音在后面 sleep。ee 拉长，不要念成 slip。
tiptoe: 两拍 tip-toe。中间 p 嘴唇合一下，不要漏掉。
past: 澳洲念 pahst，a 像「啊」。结尾 s 和 t 都要有。
wish: 容易念成 we-sh。i 要短。结尾 sh 嘴唇往前撅。
legs: 结尾是 gz，容易漏掉 s。l 舌尖顶上牙后面。
trip: 容易念成 chip。t 后面有 r，嘴唇收圆。i 要短。
snail: 容易把开头念成「斯内」。s 和 n 连着念，结尾 l 舌尖顶上去。
late: 结尾的 t 容易丢，变成 lay。舌尖顶上去停一下。
very: 容易念成 wery。v 是上牙轻轻碰下嘴唇，再出声。
aboard: 重音在后面 board。开头的 a 很轻，像「呃」。
anchor: ch 在这里念 k：ang-ker。不要念成 an-chor。
island: s 不念：eye-land。
tissue: 念 tish-oo，中间是 sh 的声音，嘴唇往前撅。
burnt: 舌头放平，er 拉长。结尾 n 和 t 都要有。
quickly: qu 是 kw，嘴唇收圆。l 不要念成 r。
track: t 和 r 连着念，嘴唇收圆。a 嘴张大，不要念成 truck。
river: r 舌尖不碰上面。中间 v 上牙碰下嘴唇，不要念成 riwer。
believe: 重音在后面。结尾 v 上牙碰下嘴唇，不要念成 f 或 w。
clever: c 和 l 连着念。v 上牙碰下嘴唇，不要念成 clewer。
wonderful: 开头念 wun，不是 won’t 的 wo。三拍 won-der-ful，第一拍最重。
laughs: 澳洲念 lahfs，gh 念 f。结尾 f 和 s 都要有。
insects: 结尾 cts 三个音，慢一点，不要只念 insec。重音在前面。
breakfast: 开头念 brek，不是 break。重音在前面。
lace: 容易念成 less。ay 要拉长，像字母 A。
through: 容易念成 true 或 srew。舌尖放在牙中间吹气，再接 r。
first: 舌头放平，er 拉长。结尾 s 和 t 都要有。
brother: 中间 th 容易念成 z 或 d。舌尖放在牙中间出声。
pyjamas: 三拍 puh-jah-muz，重音在中间的 jah，第一拍很轻。结尾是 z 的声音。
beach: ee 要拉长，嘴角往两边。念短了是另一个词。
minutes: 念 min-its，不要照字母念 min-yutes。
would: l 不念，和 good 押韵。嘴唇收圆开始。
watched: 容易念成 watch-ed 两拍。只有一拍，结尾念 t。
creek: c 和 r 连着念。ee 拉长，不要念成 crick。
thud: 开头容易念成 sud。舌尖放在牙中间吹气。
backwards: 中间 w 嘴唇收圆，不要念成 v。结尾是 dz。
stood: s 和 t 连着念，不加「呃」。oo 短，和 good 押韵。
lost: 结尾 s 和 t 都要有，不要只念 los。
scary: 念 scair-ee，和 hairy 押韵。不要念成 scar。
cloud: 容易念成 crowd。l 舌尖顶上牙后面。结尾 d 要收住。
sheep: ee 要拉长，嘴角往两边。念短了就成了 ship。
crocodile: 三拍 croc-o-dile，重音在前面。结尾 l 舌尖顶上去。
socks: 结尾 ks 两个音都要有。容易念成 sock。
mixed: 只有一拍，结尾是 kst。不要念成 mix-ed。
thunder: 开头容易念成 sunder。舌尖放在牙中间吹气。
lightning: 只有两拍 light-ning，不要念成 light-en-ing。
blanket: b 和 l 连着念，不加「呃」。l 不要念成 r。结尾 t 要收住。
hated: 这里 ed 要念出来，两拍 hay-ted。
roared: 只有一拍，结尾轻轻一个 d。r 舌尖不碰上面。
golden: l 容易漏掉，念成 go-den。舌尖顶一下上牙后面。
echidna: ch 念 k：e-kid-na，重音在 kid。
spikes: s 和 p 连着念。i 像字母 I。结尾 ks 都要有。
tongue: 念 tung，只有一拍。后面的 ue 不念。
politely: 三拍 po-lite-ly，重音在 lite。两个 l 都不要念成 r。
toothpaste: 中间 th 舌尖放在牙中间吹气，再闭嘴念 p。
sailors: 两拍 say-lers。l 舌尖顶上牙后面。结尾是 z 的声音。
whale: 容易念成 well。ay 拉长，结尾 l 舌尖顶上去。
shadow: a 嘴张大，不要念成 shed-ow。重音在前面。
years: 开头 y 容易丢，念成 ears。舌面先抬高，再滑下来。
future: 念 few-cher，中间是 ch 的声音。
argue: 两拍 ar-gyoo，重音在前面。不要念成 arg。
crowd: 容易念成 cloud。舌尖不碰上面，嘴唇收圆。
breath: 念短的 e，和 death 押韵。结尾舌尖放在牙中间吹气。
towels: 两拍 tow-els，tow 像 cow。结尾 l 后面是 z。
invisible: 四拍 in-vis-i-ble，重音在 vis。v 上牙碰下嘴唇。
cage: ay 拉长。结尾像 j，短短的，不要加「呃」。
licked: 只有一拍，结尾是 kt。不要念成 lick-ed。
science: 两拍 sigh-ence。c 不念。
mountain: 念 moun-tin，后一拍很轻。不要念成 tain。
dripped: d 和 r 连着念。只有一拍，结尾是 pt。
climbed: b 不念，只有一拍：climd，i 像字母 I。
hundred: 两拍 hun-dred。dr 连着念，不要念成 hun-der。
chest: 结尾 s 和 t 都要有。e 嘴半开，不要念成 chased。
foot: oo 短，和 put 押韵。结尾 t 收住。
slow: s 和 l 连着念，不加「呃」。l 舌尖顶上去，不要念成 srow。
above: 重音在后面 buv。结尾 v 上牙碰下嘴唇。
mask: 澳洲念 mahsk，a 像「啊」。结尾 s 和 k 都要有。
breathing: ea 拉长。th 舌尖放在牙中间，要出声。
wings: w 嘴唇收圆，不要念成 v。ng 从鼻子出来，后面是 z。
`.trim().split('\n').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(': ') + 2)]));
const CHECK_MARKS = ['读得准', '停得对', '有语气'], CHECK_ASKS = ['大部分词念对了，没有跳字', '句号、逗号的地方停一下，句子中间不乱停', '问句像在问，谁说话就像谁'];

// The piece of this week: the one that was heard already, else the last one the child read, else the one that comes next
function checkPiece(state, today) {
  const { check, read } = state.spell, week = addDays(today, -7), latest = list => list.sort((a, b) => a[0] < b[0] ? 1 : -1)[0]?.[1];
  return latest(Object.entries(check).filter(([d]) => d > week).map(([d, c]) => [d, c.id])) ?? latest(Object.entries(read).filter(([, r]) => r.date > week).map(([id, r]) => [r.date, id])) ?? READ_OUT.item('aloud', state).id;
}

const stayHere = () => { const y = scrollY; queueMicrotask(() => scrollTo(0, y)); }; // after every tap the page is drawn again, from the top
if (typeof module === 'undefined') Object.assign(spellActions, {
  checkWord({ word }) { stayHere(); const { wrong } = checkNow(); checkDraft.wrong = wrong.includes(word) ? wrong.filter(w => w !== word) : [...wrong, word]; checkDraft.told = ''; },
  checkMark({ n }) { stayHere(); const { marks } = checkNow(); marks[n] = !marks[n]; checkDraft.told = ''; },
  checkSave() {
    stayHere();
    const { id, wrong, marks } = checkNow();
    READ_OUT.crossed(state, today(), id, wrong, marks);
    checkDraft.told = `记下了。${wrong.length ? `下次朗读先练：${wrong.join('、')}。以后朗读和读单词时还会再问，直到孩子选对。` : ''}`;
  },
  async takePlay({ take, told }) {
    stayHere();
    if (!await playKept(take) && screen === 'parent') document.getElementById(told).textContent = '这段录音放不出来。请孩子当面读一遍。';
  },
});
// The recordings of a piece that are on this iPad: the first one and the newest one, a button each. told: where to say that one cannot be played
const takesOf = id => ['first', 'last'].map(which => VOICES.kept().find(k => k.key === `${id}/${which}`));
const takeButton = (take, name, told) => take ? `<button data-do="takePlay" data-take="${take.key}" data-told="${told}">${name}</button>` : '';
let checkDraft = null; // what is ticked and not stored yet
function checkNow() {
  const day = today(), id = checkPiece(state, day), old = state.spell.check[day];
  if (checkDraft?.day !== day || checkDraft.id !== id) checkDraft = { day, id, wrong: old ? [...old.wrong] : [], marks: old ? [...old.marks] : [false, false, false], told: '' };
  return checkDraft;
}
function listenCheck() {
  const { id, wrong, marks, told } = checkNow(), { check } = state.spell, piece = READ_OUT.PIECES[id], dates = Object.keys(check).sort().reverse(), fresh = dates[0] > addDays(today(), -7);
  const [first, last] = takesOf(id), take = last ?? first;
  const special = Object.keys(state.spell.tricky).map(w => ({ w, id: READ_OUT.pieceOfWord(w) })).filter(x => x.id).slice(-5);
  return block('listen-check', '每周请大人听一段', fresh ? `这周听过了（${dayOf(dates[0])}）` : '这周还没听，大约 3 分钟', `
    <p>网页听不出孩子念得对不对，请您每周听一次。${first && last ? `先听第一次的录音（${dayOf(first.date)}），再听最近一次的（${dayOf(last.date)}），比一比有没有进步。也可以请孩子当面再读一遍。` : take ? `先放孩子 ${dayOf(take.date)} 的录音，也可以请孩子当面再读一遍。` : '这一段没有录音，请孩子当面读给您听。'}</p>
    ${special.length ? `<p><b>请特别听这几个词：</b>${special.map(({ w, id }) => `<span lang="en">${w}</span>（<span lang="en">${READ_OUT.PIECES[id].title}</span>）`).join('、')}。</p>` : ''}
    <h3 lang="en">${piece.title}</h3><div class="check-piece" lang="en">${piece.lines.map(l => `<p>${l}</p>`).join('')}</div>
    ${take ? `<div class="takes">${takeButton(first, '放第一次的录音', 'check-told')}${takeButton(last, '放最近一次的录音', 'check-told')}</div>` : ''}
    <h3>留心这三个词</h3><p>念错了就点一下，打上叉。先不要打断，读完再一起练。</p>
    <ul class="check-words">${HARD_THREE[id].map(w => `<li><button data-do="checkWord" data-word="${w}" aria-pressed="${wrong.includes(w)}" aria-label="${w} 念错了"><b lang="en">${w}</b><i aria-hidden="true">${wrong.includes(w) ? '✗' : ''}</i></button><span>${HARD_HINTS[w]}</span></li>`).join('')}</ul>
    <h3>听完打勾</h3>
    <ul class="check-words">${CHECK_MARKS.map((m, i) => `<li><button data-do="checkMark" data-n="${i}" aria-pressed="${marks[i]}"><b>${m}</b><i aria-hidden="true">${marks[i] ? '✓' : ''}</i></button><span>${CHECK_ASKS[i]}</span></li>`).join('')}</ul>
    <button data-do="checkSave">记下来</button><p role="status" id="check-told">${told}</p>
    ${dates.length ? `<table><thead><tr><th>日期</th><th>短文</th>${CHECK_MARKS.map(m => `<th>${m}</th>`).join('')}<th>打叉的词</th></tr></thead><tbody>${dates.slice(0, 8).map(d => { const c = check[d]; return `<tr><td>${d}</td><td lang="en">${READ_OUT.PIECES[c.id].title}</td>${c.marks.map(m => `<td>${m ? '✓' : '还没有'}</td>`).join('')}<td>${c.wrong.length ? `<span lang="en">${c.wrong.join(', ')}</span>${!c.done ? '（下次朗读先练）' : c.wrong.some(w => state.spell.tricky[w]) ? `（练过了，还会再问：<span lang="en">${c.wrong.filter(w => state.spell.tricky[w]).join(', ')}</span>）` : '（练过了，也选对了）'}` : '没有'}</td></tr>`; }).join('')}</tbody></table>` : ''}`);
}

if (typeof module !== 'undefined') module.exports = { HARD_THREE, HARD_HINTS, checkPiece };
