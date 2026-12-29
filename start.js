// "Where to start": the first two days. Ten lines, two questions each: first one of level 2, then level 3 if it was right, or level 1 if not.
// What comes out is a level for every line (see setLine in core.js). The short text here is only used for this, never in the daily practice.
const START_TEXT = { id: 'start', level: 1, type: 'story', body: [
  ['title', 'The Singing Shed'],
  ['p', 'Every night, a funny song came from Grandpa’s shed.', 'Max was sure it was a ghost.'],
  ['p', 'On Friday, Max pulled on his boots and took a torch.', 'Grace went too, but she held his sleeve all the way.'],
  ['p', 'The door creaked open.', 'The song stopped.'],
  ['p', 'Max pointed the torch at an old watering can.', 'Two round eyes looked back.', 'Then a little green frog hopped out.'],
  ['p', '“So that is our ghost!” said Grace.', 'The can had made his small voice sound big.'],
  ['p', 'Now Max leaves the shed door open.', 'Every night, he falls asleep to the song.'],
], ask: [ // finding levels 1, 2, 3, then working out levels 1, 2, 3
  { kind: 'find', ask: 'Where did the funny song come from?', right: 'Grandpa’s shed', proof: ['a funny song came from'], why: 'The first sentence says that the song came from Grandpa’s shed.',
    wrong: [['Max’s bedroom', 'Max falls asleep to the song, but it comes from the shed.'], ['a hole in the garden', 'The text does not say anything about a hole.'], ['Grace’s boots', 'Max had the boots.']] },
  { kind: 'find', ask: 'What did Max carry to help him see in the dark?', right: 'a torch', proof: ['took a torch'], why: 'A torch gives light. Max took one with him.',
    wrong: [['a candle', 'The text does not say anything about a candle.'], ['a watering can', 'The can was already in the shed.'], ['a frog', 'Max found the frog later.']] },
  { kind: 'find', ask: 'Why did the frog sound so loud?', right: 'He was singing inside a can.', proof: ['a little green frog hopped out', 'The can had made'], why: 'He hopped out of the can. The can had made his small voice sound big.',
    wrong: [['He was a very big frog.', 'He was a little frog.'], ['He had a friend with him.', 'Only one frog hopped out.'], ['The shed door was open.', 'The door was shut until Max came.']] },
  { kind: 'infer', ask: 'Who was the “ghost”?', right: 'a frog', proof: ['a little green frog hopped out', 'So that is our ghost'], why: 'The frog hopped out, and Grace said, “So that is our ghost!”',
    wrong: [['Grandpa', 'It was his shed, but he was not in it.'], ['an owl', 'There is no owl in the text.'], ['Grace', 'Grace walked to the shed with Max.']] },
  { kind: 'infer', ask: 'Why did Grace hold on to Max’s sleeve?', right: 'She was a little scared.', proof: ['Max was sure it was a ghost', 'she held his sleeve'], why: 'They thought there was a ghost. Holding on made Grace feel safer.',
    wrong: [['She could not walk fast.', 'The text does not say that they were walking fast.'], ['She wanted to go to bed.', 'Grace chose to go with Max.'], ['Her hands were wet.', 'Nothing in the text is wet.']] },
  { kind: 'infer', ask: 'Why does Max leave the shed door open now?', right: 'He likes to hear the frog.', proof: ['leaves the shed door open', 'falls asleep to the song'], why: 'He falls asleep to the song every night, so he must like it. With the door open he can hear it.',
    wrong: [['He is still afraid of the ghost.', 'Max knows that there is no ghost.'], ['He wants the frog to go away.', 'Then there would be no song to fall asleep to.'], ['He cannot find the key.', 'The text does not say anything about a key.']] },
] };
const START_ART = (() => {
  const line = (d, fill, stroke = '#1d2f3f') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`, dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  return `<svg viewBox="0 0 600 300" role="img" aria-label="A shed at night" stroke-linecap="round" stroke-linejoin="round"><rect width="600" height="300" fill="#2c4a73"/>
    ${dot(505, 62, 34, '#ffe9a8')}${dot(490, 54, 30, '#2c4a73')}${[[60, 50], [130, 95], [400, 40], [430, 120], [560, 140], [40, 150]].map(([x, y]) => dot(x, y, 3, '#ffe9a8')).join('')}
    <path d="M0 236Q150 214 300 234T600 230V300H0Z" fill="#4f7f4a"/>${line('M170 118H390V252H170Z', '#b5793f', '#6b4219')}${line('M148 122L280 52L412 122Z', '#a8442f', '#6d2a1b')}
    ${line('M206 118V252M354 118V252', 'none', '#8a5a26')}${line('M236 146H324V252H236Z', '#1d2f3f', '#6b4219')}${line('M324 146L366 160V266L324 252Z', '#d39a5c', '#6b4219')}
    ${line('M108 176c0-22 14-22 14-40l26-6v40c0 12-12 16-20 12', 'none', '#ffe9a8')}${dot(116, 180, 10, '#ffe9a8')}${dot(136, 178, 10, '#ffe9a8')}
    ${line('M440 214H500L494 262H446Z', '#8fb4c4', '#3d6478')}${line('M446 240L414 212M408 218L420 206M498 222C528 222 522 254 496 252', 'none', '#3d6478')}</svg>`;
})();

const START_LINES = (() => {
  // Takes questions of one kind until the right sort turns up
  const until = (make, good) => { for (let i = 0; i < 500; i++) { const q = make(); if (good(q)) { const { then, ...rest } = q; return rest; } } throw new Error('no such question'); };
  const picture = (id, topics, good) => (rng, level) => { const q = until(() => MAKERS.find(k => k.id === id).make(rng, level), q => topics[level - 1].includes(q.topic) && good(q)); return { kind: 'made', id: q.topic, ...q }; };
  const language = id => (rng, level) => { const q = LANGUAGE_KINDS.find(k => k.id === id).make(rng, level); return { kind: 'language', id: q.topic, name: id, ...q }; };
  const oneOf = (list, rng) => list[Math.floor(rng() * list.length)];
  const skill = ids => (rng, level) => { const id = oneOf(ids[level - 1], rng); return { kind: 'math', id, ...SKILLS.find(s => s.id === id).make(rng) }; };
  const think = ids => (rng, level) => { const id = oneOf(ids[level - 1], rng); return { kind: 'think', id, ...THINK.find(t => t.id === id).make(rng) }; };
  const text = first => (rng, level) => { const n = first + level - 1, { topic, kind } = READING.one('start', n, rng); return { kind: 'read', id: 'start', n, seed: Math.floor(rng() * 1e9), topic, about: kind }; };
  const typed = q => !q.choices && !q.form, chosen = q => q.choices && !q.choices[0].pic;
  // rungs: the knowledge points that are taken as known when the child starts above that level. topics: the other points that start at the line's level.
  return {
    place: { name: '位值', rungs: [['mt_THl9GLxwoL'], ['mt_aPBzD28_mT', 'mt_8gy7uxRlF6'], ['mt_VFsuftfvYM']], topics: ['mt_ewmuMMPAzP'], make: picture('place', [['mt_THl9GLxwoL'], ['mt_aPBzD28_mT'], ['mt_aPBzD28_mT', 'mt_ewmuMMPAzP']], typed) },
    ends: { name: '大写和标点', rungs: [['mt_QEr24lqzvH'], ['mt_u1-UfD0rTH', 'mt_uM6q_KBWKy'], []], topics: [], make: language('end') },
    find: { name: '找答案', rungs: [[], [], []], topics: [], make: text(0) },
    choose: { name: '选对算法', rungs: [['mt_VAWV_l7J0D', 'mt_PZ909yPrEC', 'mt_ezc2m_0dzN'], ['mt_yTWxkzzoOZ'], ['mt_gtTl3R5buH', 'mt_Zdv-b-iW5K']], topics: ['mt_iNdrM2-oJf'],
      make: picture('sums', [['mt_VAWV_l7J0D', 'mt_PZ909yPrEC'], ['mt_yTWxkzzoOZ'], ['mt_gtTl3R5buH', 'mt_Zdv-b-iW5K']], chosen) },
    verb: { name: '动词', rungs: [['mt_yBJyCfhtem', 'mt_u7Jxjjatkh'], ['mt_enj1sMcfOT'], ['mt_Of-WsrRQ8B']], topics: [], make: language('verb') },
    graph: { name: '读图和单位', rungs: [['mt_c29FaCTNsx'], ['mt_VhBH8wrFC6'], ['mt_r8XnXwRA6g']], topics: [], make: picture('graph', [['mt_c29FaCTNsx', 'mt_VhBH8wrFC6'], ['mt_c29FaCTNsx', 'mt_VhBH8wrFC6'], ['mt_r8XnXwRA6g']], typed) },
    spell: { name: '改错词', rungs: [[], [], []], topics: ['mt_p_jxNLdus4', 'mt_FYK8m6eHQm', 'mt_Jq0MjURrRC', 'mt_37QCuGOxFe'], make: language('spfind') },
    infer: { name: '推原因', rungs: [[], [], []], topics: [], make: text(3) },
    add: { name: '进位加减', rungs: [[], [], []], topics: [], make: skill([['add2d1d'], ['add2d2dCarry', 'sub2d2dBorrow'], ['add3', 'sub3']]) },
    steps: { name: '两步故事', rungs: [['mt_yTWxkzzoOZ'], ['mt_Zdv-b-iW5K'], ['mt_anAe11HAEH']], topics: [], make: think([['gainLose'], ['groupsPlus', 'shareRest'], ['backwards', 'timesAsMany', 'sumAndGap']]) },
  };
})();
// The first five lines are for the first day: pictures, English and reading, no sums
const START_ORDER = Object.keys(START_LINES);
// Sums and thinking questions have their own order. What each level begins with:
const SUM_RUNGS = [['within10', 'add20', 'sub20', 'add2d1d'], ['add2d2d', 'add2d2dCarry', 'sub2d2d', 'sub2d2dBorrow'], ['add3', 'sub3']];
const THINK_FROM = [0, 2, 7];

if (typeof module !== 'undefined') module.exports = { START_TEXT, START_ART, START_LINES, START_ORDER, SUM_RUNGS, THINK_FROM };
