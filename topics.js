// Which knowledge point (mt_…, see data/map.js) every kind of question belongs to. This is the only place that says so.
// One main knowledge point each. null: nothing on the map fits, so it is practised in list order and does not show on the map.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./words.js'), require('./questions.js'), { PICTURES: require('./pictures.js'), MAP: require('./data/map.js'), LANGUAGE: require('./language.js'), LANGUAGE_2: require('./language-2.js'), LANGUAGE_3: require('./language-3.js'), LANGUAGE_4: require('./language-4.js'), LANGUAGE_5: require('./language-5.js'), ESTIMATE: require('./estimate.js'), MATHS_2: require('./maths-2.js'), MATHS_3: require('./maths-3.js'), MATHS_4: require('./maths-4.js'), MATHS_MORE: require('./maths-more.js'), MATHS_BRIDGE: require('./maths-bridge.js'), MATHS_STORIES: require('./maths-stories.js'), MATHS_WIDE: require('./maths-wide.js'), MATHS_GRADES: require('./maths-grades.js'), MATHS_TYPED: require('./maths-typed.js'), MATHS_WAYS: require('./maths-ways.js'), MATHS_FORMS: require('./maths-forms.js') });
if (typeof module !== 'undefined') for (const n of ['', '-2', '-3', '-4', '-6']) require(`./language-more${n}.js`); // they add to the lists of language.js, language-2.js and language-3.js
if (typeof module !== 'undefined') { for (const n of ['words', 'texts', 'more-7', 'why']) require(`./language-${n}.js`); Object.assign(globalThis, { LANGUAGE_TYPE: require('./language-type.js'), LANGUAGE_MIX: require('./language-mix.js') }); } // more words and texts, what to say about each wrong choice, and typed answers (core.js uses these)

// ---------- Question makers that carry their own knowledge points ----------
// Each entry is { id, name, topics, make(rng, level) } and each question says its own topic, as in pictures.js.
// To add more: load the file in index.html and map.html, require it above, and add its KINDS here.
// MATHS_WAYS.wrap: more directions to ask (maths-ways.js). MATHS_FORMS.wrap: some kinds can also be answered in another way (maths-forms.js). MATHS_TYPED.wrap: times, place value and graphs without choices (maths-typed.js).
const MAKERS = MATHS_TYPED.wrap(MATHS_FORMS.wrap(MATHS_WAYS.wrap([...PICTURES.KINDS, ...ESTIMATE.KINDS, ...MATHS_3.KINDS, ...MATHS_2.KINDS, ...MATHS_4.KINDS, ...MATHS_MORE.KINDS, ...MATHS_BRIDGE.KINDS, ...MATHS_WIDE.KINDS])));
// The English questions of language.js and language-2.js to language-5.js, the challenge questions and the short texts of reading.js load after the start page, so what the rules need to know about them
// is written here too (test/practice.test.js compares the two).
const [SPEECH, COMPARING, SAME, ABC, NEAREST, FIXING] = ['mt_own_speech', 'mt_own_comparing', 'mt_own_same', 'mt_own_abc', 'mt_own_nearest', 'mt_own_fixing']; // not on the map, so they have an id of our own. In language-2.js, language-3.js and language-4.js their topic is null
const LANGUAGE_KINDS = [
  ['spfind', '找错词，再写对', ['mt_p_jxNLdus4', 'mt_FYK8m6eHQm', 'mt_Jq0MjURrRC', 'mt_37QCuGOxFe']],
  ['spfix', '写对错词', ['mt_p_jxNLdus4', 'mt_FYK8m6eHQm', 'mt_Jq0MjURrRC']],
  ['verb', '动词', ['mt_enj1sMcfOT', 'mt_u7Jxjjatkh', 'mt_Of-WsrRQ8B']],
  ['end', '句首和句末', ['mt_QEr24lqzvH', 'mt_u1-UfD0rTH']],
  ['cap', '名字的大写', ['mt_uM6q_KBWKy']],
  ['class', '词的种类', ['mt_yBJyCfhtem', 'mt_qzwQAOfurw']],
  ['pron', '代词', ['mt_sZXPK1FnRB', 'mt_9yFAtUkoYr']],
  ['prep', '介词', ['mt_B8JOz79O6t']],
  ['apos', '撇号', ['mt_IntmJBg4VQ', 'mt_mKAZTqItRG', 'mt_HdI1y5KsBl']],
  ['sent', '完整句子和断句', ['mt_wtbCz5hBdw', 'mt_QEr24lqzvH']],
  ['list', '列举的逗号', ['mt_ntqNLHsj5n']],
  ['speech', '引号', [SPEECH]],
  ['conj', '连词', ['mt_YXVQaufkKO', 'mt_wq-1OJ_8s5', 'mt_B8JOz79O6t']],
  ['art', '名词前的小词（a、this、each、many）', ['mt_RioBUxHz1X']],
  ['homo', '读音相同的词', ['mt_37QCuGOxFe']],
  ['comp', '比较的词', [COMPARING]],
  ['plural', '不规则复数', ['mt_nFBLNoChD0']],
  ['same', '意思相近的词', [SAME]],
  ['opposite', '意思相反的词', ['mt_oL9s_bufDp']],
  ['parts', '词头和词尾', ['mt_aw0PldeT_L', 'mt_HrgDjxcWvf']],
  ['compound', '两个词合成一个', ['mt_70Ys4i1AB1']],
  ['meanings', '一个词两个意思', ['mt__3hJj0H4HF']],
  ['context', '看上下文猜词', ['mt_6-MYToNZ39']],
  ['shades', '程度不同的词', ['mt_VLu59hpQ4T']],
  ['abc', '按字母排先后', [ABC]],
  ['owner', '所有格撇号', ['mt_mKAZTqItRG', 'mt_HdI1y5KsBl']],
  ['tense', '时态前后一致', ['mt_enj1sMcfOT', 'mt_Of-WsrRQ8B']],
  ['complex', '复合句和句中逗号', ['mt_wq-1OJ_8s5']],
  ['refer', '代词指的是谁', ['mt_9yFAtUkoYr']],
  ['fix', '一段话改错', [FIXING]],
  ['spot', '三处里找错', ['mt_enj1sMcfOT', 'mt_p_jxNLdus4', 'mt_uM6q_KBWKy', 'mt_u7Jxjjatkh', 'mt_u1-UfD0rTH', 'mt_IntmJBg4VQ', 'mt_sZXPK1FnRB', 'mt_37QCuGOxFe', 'mt_mKAZTqItRG', 'mt_Of-WsrRQ8B', COMPARING]],
  ['where', '标点放哪里', ['mt_wtbCz5hBdw', 'mt_ntqNLHsj5n', SPEECH, 'mt_wq-1OJ_8s5']],
  ['both', '一个词放进两句', ['mt__3hJj0H4HF']],
  ['exact', '最准的词', ['mt_VLu59hpQ4T']],
].map(([id, name, topics]) => ({ id, name, topics, make: (rng, level, topic) => { const q = [...LANGUAGE.KINDS, ...LANGUAGE_2.KINDS, ...LANGUAGE_3.KINDS, ...LANGUAGE_4.KINDS, ...LANGUAGE_5.KINDS].find(k => k.id === id).make(rng, level, topic); return { ...q, topic: q.topic ?? topics[0] }; } }));
// The kinds that have a level 4, harder than Year 3, and the points it asks about. All other questions stop at level 3.
const LEVEL_4 = { spfind: ['mt_p_jxNLdus4', 'mt_FYK8m6eHQm', 'mt_Jq0MjURrRC'], verb: ['mt_u7Jxjjatkh', 'mt_Of-WsrRQ8B'], end: ['mt_u1-UfD0rTH'], cap: ['mt_uM6q_KBWKy'], class: ['mt_yBJyCfhtem', 'mt_qzwQAOfurw'], pron: ['mt_sZXPK1FnRB'],
  apos: ['mt_IntmJBg4VQ', 'mt_mKAZTqItRG', 'mt_HdI1y5KsBl'], sent: ['mt_wtbCz5hBdw', 'mt_QEr24lqzvH'], list: ['mt_ntqNLHsj5n'], speech: [SPEECH], conj: ['mt_YXVQaufkKO', 'mt_wq-1OJ_8s5', 'mt_B8JOz79O6t'], art: ['mt_RioBUxHz1X'], homo: ['mt_37QCuGOxFe'],
  comp: [COMPARING], plural: ['mt_nFBLNoChD0'], same: [SAME], opposite: ['mt_oL9s_bufDp'], parts: ['mt_aw0PldeT_L', 'mt_HrgDjxcWvf'], compound: ['mt_70Ys4i1AB1'], meanings: ['mt__3hJj0H4HF'], context: ['mt_6-MYToNZ39'], shades: ['mt_VLu59hpQ4T'], abc: [ABC],
  tense: ['mt_enj1sMcfOT', 'mt_Of-WsrRQ8B'], complex: ['mt_wq-1OJ_8s5'], refer: ['mt_9yFAtUkoYr'], fix: [FIXING] };
const topLevel = topic => Object.values(LEVEL_4).some(list => list.includes(topic)) ? 4 : 3;
const LANGUAGE_TOPICS = [...new Set(LANGUAGE_KINDS.flatMap(k => k.topics))];
// The challenge questions of challenge.js and challenge-2.js (test: like the last ones of a test): how hard, then the kinds. Their record goes by kind, not by knowledge point: each kind needs an idea of its own.
const kindsBy = (table, more) => Object.entries(table).flatMap(([hard, kinds]) => Object.entries(kinds).map(([id, name]) => ({ id, name, hard: Number(hard), ...more })));
const CHALLENGES = [...kindsBy({
  1: { spare: '多给了没用的数', space: '数方格求面积', latin: '九格里每行都不重复' },
  2: { backwards: '倒着推', ways: '列出所有可能', enough: '条件够不够', crossout: '用表格排除', cycle: '先分组再看剩余', gaps: '间隔和个数', view: '从上面和正面看', hidden: '看不见的方块',
    jigsaw: '拼图', spin: '转动和翻转', around: '走一圈有多长', punch: '折纸打孔', overlay: '两张图叠起来', odd: '哪个不同类', changes: '转动和数量一起变' },
  3: { both: '两个条件同时满足', cheapest: '怎样买最便宜', twice: '重复数了的人', halves: '切成一样的两块', pairs: '照样子变', walkers: '两个一起走' },
}), ...kindsBy({
  1: { shoptable: '看价目表再算', holes: '表格里缺的数', secret: '几个条件找一个数' },
  2: { threesteps: '三步应用题', slipstep: '找错的一步', moneytime: '钱和时间一起算', timetable: '看车次表挑一辆', budget: '三个条件挑一个' },
  3: { stall: '一行一行算钱', packtrip: '要几辆，一共多少钱', clockback: '从结束倒着排时间', threedigits: '几个条件找三位数' },
}, { test: true })];
const TEXTS = { // id: [level, questions, title]
  snail: [1, 6, 'Zoom’s Big Race'],
  wombat: [1, 6, 'Why Is Wombat Poo Square?'],
  cup: [1, 6, 'Beach in a Cup'],
  gus: [1, 6, 'Please Do Not Feed Gus!'],
  camp: [1, 6, 'A Monster at Camp'],
  boats: [2, 7, 'The Dry Creek Boat Race'],
  dragon: [2, 7, 'Is It Seaweed?'],
  chook: [2, 7, 'A Letter to Number 9'],
  branch: [2, 7, 'Hold My Hat'],
  emu: [3, 7, 'Emu Gatecrashes Fun Run'],
  crabs: [3, 7, 'The Red Crabs of Christmas Island'],
  thief: [3, 7, 'The Strawberry Thief'],
  wind: [1, 7, 'Windy Washing Day'],
  backwards: [1, 7, 'Backwards Day'],
  toast: [1, 6, 'No Toast in Space'],
  bays: [2, 7, 'Two Bays, Two Signs'],
  rain: [2, 7, 'Let Us Out in the Rain!'],
  jar: [2, 8, 'The Hungry Jar'],
  catch: [2, 8, 'One Ball, Two Stories'],
  ute: [2, 7, 'A Car for Church and Pigs'],
  king: [3, 8, 'The King Who Could Not Sleep'],
  penguin: [3, 7, 'Ask a Penguin Keeper'],
  mango: [3, 7, 'Who Took the Big Mango?'],
  runner: [3, 7, 'The Long Road to Melbourne'],
  hiccups: [1, 7, 'Hic!'],
  phone: [1, 7, 'Make a String Phone'],
  tent: [2, 8, 'A Night in the Tent'],
  bigme: [2, 6, 'Do Not Open Until You Are Thirty'],
  swap: [2, 8, 'The Great Toy Swap'],
  lake: [3, 7, 'The Lake That Looked Like a Milkshake'],
  bins: [3, 7, 'The Red Bin Run'],
  dogday: [3, 8, 'Should a Dog Come to School?'],
  iceblock: [3, 7, 'The Boy Who Forgot His Drink'],
  lift: [3, 7, 'Stuck Between Two and Three'],
  octopus: [3, 8, 'Three Hearts and No Bones'],
  longgrass: [3, 7, 'Please Stop Mowing Our Grass'],
  leftarm: [3, 7, 'Six Hard Weeks'],
  umbrella: [3, 7, 'If It Asks'],
  ducks: [3, 7, 'The Ducks That Went to Sea'],
  raingauge: [3, 7, 'Catch the Rain'],
  windowseat: [3, 8, 'The Window Seat'],
  relay: [4, 8, 'The Fourth Name'],
  turtles: [4, 7, 'Boys or Girls? Ask the Sand'],
  bored: [4, 8, 'In Praise of Nothing to Do'],
  myroom: [4, 8, 'To Whoever Gets My Room'],
  scarecrow: [4, 8, 'The Scarecrow’s Night Off'],
  elephant: [4, 7, 'Who Painted the Elephant?'],
  waterclock: [4, 7, 'Make a Clock That Drips'],
  lights: [4, 8, 'Lights for the Skate Park?'],
  humming: [4, 7, 'When Pop Hums'],
  beedance: [4, 7, 'The Dance That Is a Map'],
  papertown: [4, 8, 'The Town That Was Not There'],
  wonder: [4, 8, 'The Wonder Pencil'],
  upstairs: [4, 8, 'Notes Under the Door'],
  voice: [4, 7, 'The Week I Lost My Voice'],
  glove: [4, 8, 'The Left Glove'],
  shadow: [4, 8, 'Ask a Stick'],
  parcel: [4, 8, 'Special Delivery'],
  noises: [4, 7, 'Ask a Noise Maker'],
  camptwo: [4, 7, 'Two Stars or Five?'],
  captain: [4, 8, 'Vote for the Girl with the Form'],
  pink: [1, 8, 'Eat Your Dinner and Turn Pink'],
  lunchmix: [1, 8, 'The Wrong Lunch Box'],
  boot: [1, 8, 'My Boot Is in the Mud'],
  tinyboot: [1, 7, 'Found: One Very Small Boot'],
  walldog: [1, 7, 'Make a Dog on the Wall'],
  pages: [1, 7, 'Four Pages Short'],
  bean: [1, 8, 'Emma’s Bean'],
  goat: [1, 8, 'Goat Eats Homework'],
  pjs: [1, 7, 'Pyjamas at School? Yes, Please!'],
  sleepy: [1, 8, 'Who Sleeps the Most?'],
  tadpole: [1, 8, 'From Jelly to Frog'],
  dogcat: [1, 8, 'Monday at Our House'],
  snowdad: [1, 8, 'Hello from the Snow!'],
  crossing: [1, 7, 'The Lady at the Crossing'],
  wrongdog: [2, 8, 'The Wrong Dog'],
  platypus: [2, 7, 'The Animal That Looked Like a Trick'],
  bus: [2, 7, 'The Beach Bus'],
  petshow: [2, 8, 'The Not-So-Perfect Pet Show'],
  mozzie: [2, 8, 'The Mozzie'],
  fridge: [2, 7, 'A Letter from Your Fridge'],
  billycart: [2, 7, 'Billycart Day'],
  bathtime: [2, 7, 'How to Wash a Big Dog'],
  latebook: [2, 8, 'Book Comes Home'],
  figtree: [2, 7, 'Let Us Climb the Fig Tree'],
  lettuce: [2, 8, 'Who Ate the Lettuce?'],
  boff: [2, 8, 'The Drum That Would Not Play'],
  treetwo: [3, 8, 'Tree Number Two'],
  realgame: [3, 8, 'A Real Game'],
  lyrebird: [3, 8, 'The Bird That Can Do a Dog'],
  hearts: [3, 8, 'Fast Hearts, Slow Hearts'],
  twiglet: [3, 8, 'I Am in Charge of a Stick'],
  light: [3, 8, 'Happy Birthday, Traffic Light!'],
  penguinface: [3, 8, 'One Piece Short'],
  fixit: [3, 8, 'One Small Screw'],
  lostbox: [3, 8, 'The Lost Property Box'],
  sloth: [3, 8, 'Slow Down with a Sloth'],
  snailparts: [1, 6, 'The Parts of a Snail'],
  threebins: [1, 7, 'Which Bin?'],
  sunflower: [1, 8, 'Grow a Sunflower'],
  cafe: [2, 7, 'The Oval Café'],
  pool: [2, 7, 'Hill Street Pool'],
  wanderer: [2, 7, 'From Egg to Butterfly'],
  spider: [2, 7, 'Is It an Insect or a Spider?'],
  parkmap: [2, 7, 'Walks in Creek Park'],
  thermo: [2, 7, 'How a Thermometer Works'],
  planets: [3, 7, 'How Long Is a Year?'],
  uv: [3, 7, 'What Is the UV Number?'],
  crocs: [3, 7, 'Two Australian Crocodiles'],
  raincycle: [3, 7, 'The Same Water Again and Again'],
  label: [3, 7, 'How to Read a Food Label'],
  fifthleg: [3, 7, 'The Fifth Leg'],
  windscale: [4, 7, 'How to Measure the Wind with Your Eyes'],
  whichlight: [4, 7, 'Which Light Is That?'],
  compost: [4, 8, 'How to Make Compost'],
  auction: [4, 7, 'Sold!'],
  scones: [4, 7, 'Nan’s Secret'],
  blackout: [4, 7, 'The Night the Street Went Dark'],
  dish: [4, 7, 'The Signal from the Kitchen'],
  fence: [4, 7, 'The Longest Fence in the World'],
  dugout: [4, 7, 'The Town with No Front Lawns'],
  banknotes: [4, 7, 'Money That Can Go for a Swim'],
  cassowary: [4, 7, 'The Gardener with the Dangerous Feet'],
  binbird: [4, 7, 'Be Nice to the Bin Chicken'],
  cookday: [4, 7, 'Give Us the Kitchen'],
  busfour: [4, 7, 'To the Driver of Bus 4'],
  midwinter: [4, 7, 'A Letter from the Bottom of the World'],
  scareddog: [4, 7, 'The Sheepdog Who Was Scared of Sheep'],
  waitrain: [4, 7, 'The Bucket on the Step'],
  bluethief: [4, 7, 'Blue Thief Caught Behind the Hall'],
  stormcount: [4, 7, 'How Far Away Is the Storm?'],
  bottlelamb: [4, 7, 'Diary of a Lamb’s Mum'],
  flydoc: [4, 7, 'Ask a Flying Doctor Pilot'],
  swoop: [4, 7, 'Look Behind You!'],
  cakestall: [4, 7, 'Rain at the Spring Fair'],
  jetty: [4, 7, 'What Shall We Do with the Old Jetty?'],
  rip: [4, 7, 'The Quiet Water'],
  airschool: [4, 7, 'Two Letters from Far Away'],
  dropbear: [4, 7, 'Look Out Above!'],
  wetmonday: [1, 5, 'Monday'],
  fridgenote: [1, 5, 'A Note on the Fridge'],
  newcarpet: [1, 5, 'No Library on Friday'],
  shedkey: [1, 5, 'The Shed Key'],
  plumjam: [1, 5, 'Plum Jam'],
  booknote: [1, 5, 'A Note in a Book'],
  lastclock: [5, 7, 'The Last Day of the Clock Shop'],
  seedroom: [5, 7, 'The Cold Room in the Mountain'],
  voiceoff: [5, 7, 'Turn the Voice Off'],
  bestline: [5, 7, 'The Best Line'],
  lasttram: [5, 7, 'The Last Tram'],
  mothlamp: [5, 7, 'The Moth and the Lamp'],
  waterbear: [5, 7, 'The Animal That Waits'],
  eiffel: [5, 7, 'The Tower That Moves'],
  balloon: [5, 7, 'The First Ones to Fly'],
  otter: [5, 7, 'The Otter Who Wraps Up'],
  eel: [5, 7, 'The Fish with a Battery'],
  pigeon: [5, 7, 'The Birds That Came Home'],
  barcode: [5, 7, 'The Lines That Tell a Price'],
  honey: [5, 7, 'Why Honey Keeps'],
  tunnel: [5, 7, 'Under the City'],
  cornerlot: [5, 7, 'Two Letters about the Corner Lot'],  bower: [3, 7, 'The Bird Who Loves Blue'],
  cicada: [3, 7, 'Seven Years in the Dark'],
  planetest: [3, 7, 'Which Paper Plane Is Best?'],
  waterday: [3, 7, 'One Day of Water'],
  fourbread: [3, 7, 'The Four O’Clock Bread'],
  wallet: [3, 7, 'Wallet Comes Home After 41 Years'],
  tenmore: [3, 7, 'Where Did Our Lunch Break Go?'],
  twogardens: [3, 7, 'Two Gardens, One Wall'],
  poolletter: [3, 7, 'Before You Jump In'],
  lightweek: [3, 7, 'Five Days in a Round Room'],
  threelocks: [3, 7, 'The Miller with Three Locks'],
  ferry: [3, 7, 'The Gull Island Ferry'],
};
const READING_TOPICS = ['mt_E5KC4AnRLW', 'mt_ukLvUD8DFA', 'mt_WZnwITSWr8', 'mt_zlSoIKPyId', 'mt_w4wKFP3jud', 'mt_ZhUuT__i2H', 'mt_QB4qIGJIIj', 'mt_JcLwbDGGvJ', 'mt_aFvsj35QzC', 'mt_OltpfaX7l6', 'mt_sMAcZW6vWM'];
// Points of the picture and English questions that are not on the map (test/daily.test.js finds any that are missing here). They are practised, but the map
// leaves them out and the parent page shows them by kind of question. The list says what has to be mastered first.
const OFF_MAP = {
  mt_19j_5AuuQI: ['mt_M5PPDJStGm'], // where a number up to 120 sits on a line
  mt_IL86kadLSS: ['mt_4emC463IyW'], // what time will it be
  mt_UooUHC_V7U: ['mt_Mnodea7mG_'], mt_Xt1cRqaBOW: ['mt_zuOGOGFAKb'], // which object, which shape am I
  mt_61Pa4Eksva: [], mt_w4cUnN_SsQ: ['mt_61Pa4Eksva'], mt_HX8VtJRt0Y: ['mt_61Pa4Eksva'], // squares with letters and numbers: name them, paths, compass and scale
  mt_hR2Y7NhMSY: ['mt_sBcRdUfAzV'], mt_hRZyKvz1KN: ['mt_hR2Y7NhMSY'], // the other half, fold lines
  [SPEECH]: ['mt_QEr24lqzvH', 'mt_uM6q_KBWKy'], // speech marks: full stops and capitals first
  [SAME]: ['mt_oL9s_bufDp'], // words that mean the same: opposites first
  [ABC]: [],
  [FIXING]: ['mt_QEr24lqzvH', 'mt_uM6q_KBWKy', 'mt_enj1sMcfOT', 'mt_p_jxNLdus4'], // mistakes in a text: marks, capitals, the past and spelling first
  [NEAREST]: ['mt_9L3NQqgqRd'], // the nearest ten: first where a number sits on a line
  [COMPARING]: ['mt_qzwQAOfurw'], // big, bigger, biggest: words that describe first
};
// Apostrophes are on the map, but the map does not ask for full stops and capitals before them. We do, for the English questions.
const ALSO_FIRST = Object.fromEntries(['mt_IntmJBg4VQ', 'mt_mKAZTqItRG', 'mt_HdI1y5KsBl'].map(id => [id, ['mt_QEr24lqzvH', 'mt_uM6q_KBWKy']]));
// Year 4 in the Australian Curriculum, though Year 3 papers ask it. Only when most of the other picture questions are past level 1.
const LATE = ['mt_hR2Y7NhMSY'];
// The big parts of Year 2 maths. A child who does nothing but Today meets each of them in the first weeks (see dueArea in core.js), in this order when it can.
// Each part: its points, the one to begin with first. squares: a map with letters and numbers. Only pictures.js level 1, "What is in square C1?", comes at the start.
const AREAS = {
  time: ['mt_0XxyaQLRhn', 'mt_HNOPGJYiRK'], money: ['mt_AF2BeFQwfX', 'mt_iQYPw8bMfN'], patterns: ['mt_W3VOAuFwVw', 'mt_OkSJfrmFb_', 'mt_aHAM29nidj'], groups: ['mt_GRWwTDZ3wD', 'mt_zOWwLxa77y'],
  fractions: ['mt_-hTTat0mBR', 'mt_g3W0mdADVu'], shapes: ['mt_sBcRdUfAzV', 'mt_zuOGOGFAKb'], length: ['mt_KaF0SQvaiu', 'mt_e7tLi9SCIE'], graphs: ['mt_VhBH8wrFC6', 'mt_c29FaCTNsx'],
  chance: ['mt_iFFKZd-Vgv'], tables: ['mt_HhuSDxwDNM'], squares: ['mt_61Pa4Eksva', 'mt_w4cUnN_SsQ', 'mt_HX8VtJRt0Y'],
};
// The map puts dollars with cents before adding up a few coins. Here the coins come first: "How many cents are there altogether?" needs no dollars.
const LINKS = MAP.links.map(l => l.from === 'mt_pbuhUQJjtt' && l.to === 'mt_AF2BeFQwfX' ? { ...l, strength: 'soft' } : l);
// Points of Foundation and Year 1 that need no practice of their own once one of these harder ones was right twice, some days apart. The map's own links already say so for the others.
const SHOWN_BY = {
  mt_M5PPDJStGm: ['mt_THl9GLxwoL', 'mt_U0waNfD8PB', 'mt_aPBzD28_mT'], // counting to 100: tens and ones, comparing numbers
  mt_PZ909yPrEC: ['mt_iNdrM2-oJf', 'mt_Zdv-b-iW5K'], // adding the same number again: sharing, word problems with groups
  mt_ezc2m_0dzN: ['mt_yTWxkzzoOZ', 'mt_cChv2j_-Da'], mt_oIzycTBeE4: ['mt_cChv2j_-Da', 'mt_yTWxkzzoOZ'], // the missing number, the equals sign: two-step stories, sums to 100
  mt_c29FaCTNsx: ['mt_VhBH8wrFC6'], mt_fEuoBYw6bU: ['mt_sBcRdUfAzV', 'mt_Mnodea7mG_'], // tally charts: column graphs. Sorting shapes: their sides, corners and faces
  mt_KaF0SQvaiu: ['mt_6oxQPNLHNv'], mt_bnwHo5wfCD: ['mt_zd0YkB3xNj'], // length and mass
  mt_bj1YCgNWUx: ['mt_EXlmTURK_o'], mt_AF2BeFQwfX: ['mt_pbuhUQJjtt'], // days and months: how many of them. A few coins: dollars and cents
  mt_8gy7uxRlF6: ['mt_aPBzD28_mT'], mt_9L3NQqgqRd: ['mt_VFsuftfvYM'], mt_U0waNfD8PB: ['mt_VFsuftfvYM', 'mt_jY7uf0Cb7o'], // numbers to 120: numbers to 1000
};
// What helps reading most is started first, in this order, as soon as it is open. Then the nearest ten. New points of English take turns: one about words, one about grammar.
const EARLY = [SAME, 'mt_oL9s_bufDp', 'mt_6-MYToNZ39', 'mt_aw0PldeT_L', 'mt_HrgDjxcWvf', NEAREST];
const ABOUT_WORDS = LANGUAGE_KINDS.slice(LANGUAGE_KINDS.findIndex(k => k.id === 'same'), LANGUAGE_KINDS.findIndex(k => k.id === 'owner')).flatMap(k => k.topics); // the kinds of language-3.js

// How often old test papers ask each kind of question: the counts in docs/exam.md. The more common ones start a little sooner, see useful() in map-rules.js.
const ASKED = { sums: 19, signs: 19, arrays: 19, graph: 15, displays: 15, life: 14, money: 12, shape: 12, order: 12, map: 10, position: 10, measure: 9, units: 9, rightunit: 9, pattern: 9, tablepatterns: 9, threes: 9, place: 7, thousands: 7, tens: 7, places: 7, big: 7, time: 7, minutes: 7, chance: 6, mass: 6, inhead: 5, fraction: 4, shares: 4, sameparts: 4, wholes: 4, calendar: 4, symmetry: 2,
  verb: 20, class: 16, pron: 14, sent: 12, prep: 10, end: 9, apos: 9, cap: 7, list: 6, speech: 6, conj: 5, art: 5, homo: 5, comp: 4, plural: 2 };
const TESTS = {};
for (const { id, topics } of [...MAKERS, ...LANGUAGE_KINDS]) for (const t of topics) TESTS[t] = Math.max(TESTS[t] ?? 0, ASKED[id] ?? 0);

// ---------- Everything else ----------
const SKILL_TOPIC = {
  within10: 'mt_e8CZ7E5qW7', // number bonds to 10
  add20: 'mt_m1W6nTQJ2b', sub20: 'mt_m1W6nTQJ2b', // addition and subtraction within 20
  add2d1d: 'mt_glPPG-kTQY', // adding and subtracting ones and tens
  add2d2d: 'mt_cChv2j_-Da', add2d2dCarry: 'mt_cChv2j_-Da', sub2d2d: 'mt_cChv2j_-Da', sub2d2dBorrow: 'mt_cChv2j_-Da', // within 100. The small lesson is about this one too
  twos: 'mt_HhuSDxwDNM', times5and10: 'mt_HhuSDxwDNM', // 2, 5 and 10 times tables
  place3: 'mt_aPBzD28_mT', // hundreds, tens and ones
  add3: 'mt_HFRYjTb-Z5', sub3: 'mt_HFRYjTb-Z5', // within 1000
  times3and4: 'mt_wQ89AEXhz3', divide: 'mt_wQ89AEXhz3', // 3, 4 and 8 times tables, with the division facts
  times6to9: 'mt_K5jM7vlVhA', // the full tables. Year 4, so they wait like every point of that year
  times2d1d: 'mt_DyGBW3ZHh3', // written multiplication
  fractions: 'mt_cFltwUQi-d', // fractions of amounts
};
// Points that the same sums practise too. They go up and down with those sums, and need no questions of their own.
const ALSO_PRACTISES = ['mt_s2mfRBoTal', 'mt__t4afSyZRm']; // number bonds to 20, and adding and subtracting within 20 fluently
const SKILL_ALSO = { add20: ALSO_PRACTISES, sub20: ALSO_PRACTISES };
const THINK_TOPIC = {
  gainLose: 'mt_yTWxkzzoOZ', moreThan: 'mt_yTWxkzzoOZ', // two-step word problems, adding and taking away
  groupsPlus: 'mt_Zdv-b-iW5K', shareRest: 'mt_Zdv-b-iW5K', // word problems with equal groups and sharing
  change: 'mt_iQYPw8bMfN', // money, length and time problems
  time: 'mt_4emC463IyW', // elapsed time
  pattern: 'mt_W3VOAuFwVw', // growing number patterns
  enoughSeats: 'mt_anAe11HAEH', backwards: 'mt_anAe11HAEH', timesAsMany: 'mt_anAe11HAEH', // two steps, all four operations
  sumAndGap: 'mt_XuHmIn2xje', // missing numbers
  legs: null, // a puzzle
  // More kinds with two steps. They have no point on the map on purpose: a point counts as known when 4 out of 5 of its kinds are, so new ones would take away what a child has.
  // So they start one after the other, when all the kinds before them have been asked.
  ...Object.fromEntries(['busStop', 'eggsUsed', 'readBook', 'chain', 'threeDays', 'lineBetween', 'emptyChairs', 'halfThen', 'comparePay', 'lineBoth', 'beforeGift', 'moneyBefore', 'giveSame', 'saveUp', 'repack', 'packsSpare', 'recipe', 'halfBack', 'restOfThree', 'snail', 'cuts', 'busesCome', 'growTotal', 'ageLater', 'fencePieces', 'basket'].map(id => [id, null])),
};
const [PAIRS, OTHER_WAYS, TRICKY, ENDINGS, WITH_R] = ['mt_BtMbZibZUj', 'mt_p_jxNLdus4', 'mt_Jq0MjURrRC', 'mt_FYK8m6eHQm', 'mt_a6m7PqTuJN'];
const GROUP_TOPIC = {
  'a_e, ai, ay': PAIRS, 'ee, ea': PAIRS, 'i_e, igh': 'mt_roAgL1rQRF', 'o_e, oa, ow': PAIRS, 'oo, u_e, ew': PAIRS,
  'ar, or': WITH_R, 'er, ir, ur': WITH_R, 'ou, ow, oi, oy': 'mt_fMd7v87IiI',
  'double letters': OTHER_WAYS, 'silent letters': OTHER_WAYS, 'tch, dge': OTHER_WAYS, 'soft c and g': OTHER_WAYS, // the same sound, spelt another way
  'adding ing and ed': ENDINGS, 'ies, ves': ENDINGS, 'ful, less, ly': ENDINGS, // endings that change the word
  'un, re, dis': 'mt_zBUcAPDRPM', 'tion, ture': 'mt_tHtjfjjFrl', 'ough, augh, eigh': TRICKY, 'tricky words': TRICKY,
  'Australian spelling': null,
};
const [STOPS, CAPITALS, COMMAS, CONTRACTIONS] = ['mt_QEr24lqzvH', 'mt_uM6q_KBWKy', 'mt_ntqNLHsj5n', 'mt_IntmJBg4VQ'];
const SENTENCE_TOPIC = Object.fromEntries(SENTENCES.map(({ id, level, text }) => [id,
  level === 1 || id === 'b2' ? STOPS // capital letter to begin, full stop or question mark to end
    : level === 3 ? /[a-z]’[a-z]/.test(text) ? CONTRACTIONS : null // speech marks alone: not on the map
      : /, /.test(text) ? COMMAS : CAPITALS])); // names, places, days and months

const WORD_TOPIC = Object.fromEntries(WORD_GROUPS.flatMap(([group, list]) => list.map(([word]) => [word, GROUP_TOPIC[group]])));

// ---------- Lookups ----------
const ON_MAP = new Set(MAP.topics.map(t => t.id));
const makersOf = topic => MAKERS.filter(k => k.topics.includes(topic));
const MADE = [...new Set(MAKERS.flatMap(k => k.topics))]; // points with questions from MAKERS, on the map or not
const PLANNING = 'mt_9P9o6d0Qm3'; // the Writing door: putting a text in order and picking what fits. The text itself is never marked, so no other point of writing moves
const COVERED = new Set([PLANNING, ...MADE, ...LANGUAGE_TOPICS, ...READING_TOPICS, ...ALSO_PRACTISES, ...[SKILL_TOPIC, THINK_TOPIC, GROUP_TOPIC, SENTENCE_TOPIC].flatMap(Object.values)].filter(id => ON_MAP.has(id))); // points on the map with questions

const topicOf = ({ kind, id, topic }) => kind === 'challenge' || kind === 'lesson' ? null : kind === 'made' || kind === 'language' ? id : kind === 'read' || kind === 'short' ? topic : { math: SKILL_TOPIC, think: THINK_TOPIC, word: WORD_TOPIC, dict: SENTENCE_TOPIC }[kind]?.[id];

// A question about this point, at this level or the nearest one that has any. Says which level it really is.
// Does this level have any? Looked up once, with its own numbers: then the same day gives the same questions, whatever was asked before it
const levelsWith = {};
const hasLevel = (topic, l) => levelsWith[topic + l] ??= (() => {
  const makers = makersOf(topic); let n = l;
  const own = () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let i = 0; i < 100 * makers.length; i++) if (makers[i % makers.length].make(own, l, topic).topic === topic) return true; // the rarest kind there is comes up once in 10
  return false;
})();
function makeQuestion(topic, level, rng) {
  const all = makersOf(topic), wide = all.at(-1).id === 'wide' && all.at(-1);
  for (const l of [level, level - 1, level + 1, level - 2, level + 2].filter(l => l >= 1 && l <= 3 && hasLevel(topic, l))) for (let i = 0, makers = wide && MATHS_WIDE.share(topic, l) > rng() ? [wide] : all; i < 100 * makers.length; i++) {
    const { then, ...q } = makers[i % makers.length].make(rng, l, topic);
    if (q.topic === topic) return { ...MATHS_STORIES.dress(q, rng), level: l, ...(MATHS_GRADES.isStretch(topic, l) && { stretch: true }) };
  }
}

// A question about English. banned: sentences that must not come. spoken: words that are dictated today.
function makeLanguage(topic, level, rng, banned, spoken = []) {
  const kinds = LANGUAGE_KINDS.filter(k => k.topics.includes(topic));
  for (const l of [level, level - 1, level + 1, level - 2, level + 2, level - 3].filter(l => l >= 1 && l <= topLevel(topic))) for (let i = 0; i < 150; i++) {
    const own = l === 4 ? kinds.filter(k => LEVEL_4[k.id]?.includes(topic)) : kinds, { id, make } = own[Math.floor(rng() * own.length)], q = make(rng, l, topic);
    if (q.topic === topic && !q.keys.some(k => banned.has(k)) && !spoken.includes(q.write)) return { ...q, name: id, level: l };
  }
}

if (typeof module !== 'undefined') module.exports = { LANGUAGE_KINDS, LANGUAGE_TOPICS, LEVEL_4, topLevel, CHALLENGES, ALSO_FIRST, TEXTS, READING_TOPICS, makeLanguage, MAKERS, OFF_MAP, LATE, AREAS, LINKS, SHOWN_BY, EARLY, ABOUT_WORDS, TESTS, SKILL_TOPIC, SKILL_ALSO, THINK_TOPIC, GROUP_TOPIC, SENTENCE_TOPIC, WORD_TOPIC, PLANNING, ON_MAP, MADE, COVERED, makersOf, topicOf, makeQuestion };
