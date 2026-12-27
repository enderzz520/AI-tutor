// Which knowledge point (mt_…, see data/map.js) every kind of question belongs to. This is the only place that says so.
// One main knowledge point each. null: nothing on the map fits, so it is practised in list order and does not show on the map.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./words.js'), require('./questions.js'), { PICTURES: require('./pictures.js'), MAP: require('./data/map.js') });

// ---------- Question makers that carry their own knowledge points ----------
// Each entry is { id, name, topics, make(rng, level) } and each question says its own topic, as in pictures.js.
// To add more: load the file in index.html and map.html, require it above, and add its KINDS here.
const MAKERS = [...PICTURES.KINDS];
// Points of theirs that are not on the map (test/daily.test.js finds any that are missing here). They are practised, but the map
// leaves them out and the parent page shows them by kind of question. The list says what has to be mastered first.
const OFF_MAP = {
  mt_19j_5AuuQI: ['mt_M5PPDJStGm'], // where a number up to 120 sits on a line
  mt_IL86kadLSS: ['mt_4emC463IyW'], // what time will it be
  mt_UooUHC_V7U: ['mt_zuOGOGFAKb'], mt_Xt1cRqaBOW: ['mt_Mnodea7mG_'], // which shape, which object am I
  mt_61Pa4Eksva: [], mt_w4cUnN_SsQ: ['mt_61Pa4Eksva'], mt_HX8VtJRt0Y: ['mt_61Pa4Eksva'], // squares with letters and numbers: name them, paths, compass and scale
  mt_hR2Y7NhMSY: ['mt_sBcRdUfAzV'], mt_hRZyKvz1KN: ['mt_hR2Y7NhMSY'], // the other half, fold lines
};
// Year 4 in the Australian Curriculum, though Year 3 papers ask it. Only when most of the other picture questions are past level 1.
const LATE = ['mt_61Pa4Eksva', 'mt_hR2Y7NhMSY'];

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
  times6to9: null, // the full tables are Year 4
  times2d1d: 'mt_DyGBW3ZHh3', // written multiplication
  fractions: 'mt_cFltwUQi-d', // fractions of amounts
};
const THINK_TOPIC = {
  gainLose: 'mt_yTWxkzzoOZ', moreThan: 'mt_yTWxkzzoOZ', // two-step word problems, adding and taking away
  groupsPlus: 'mt_Zdv-b-iW5K', shareRest: 'mt_Zdv-b-iW5K', // word problems with equal groups and sharing
  change: 'mt_iQYPw8bMfN', // money, length and time problems
  time: 'mt_4emC463IyW', // elapsed time
  pattern: 'mt_W3VOAuFwVw', // growing number patterns
  enoughSeats: 'mt_anAe11HAEH', backwards: 'mt_anAe11HAEH', timesAsMany: 'mt_anAe11HAEH', // two steps, all four operations
  sumAndGap: 'mt_XuHmIn2xje', // missing numbers
  legs: null, // a puzzle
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
const COVERED = new Set([...MADE, ...[SKILL_TOPIC, THINK_TOPIC, GROUP_TOPIC, SENTENCE_TOPIC].flatMap(Object.values)].filter(id => ON_MAP.has(id))); // points on the map with questions

const topicOf = ({ kind, id }) => kind === 'made' ? id : { math: SKILL_TOPIC, think: THINK_TOPIC, word: WORD_TOPIC, dict: SENTENCE_TOPIC }[kind][id];

// A question about this point, at this level or the nearest one that has any. Says which level it really is.
const noSuch = new Set(); // levels where 100 tries found nothing. The rarest kind there is comes up once in 10
function makeQuestion(topic, level, rng) {
  const makers = makersOf(topic);
  for (const l of [level, level - 1, level + 1, level - 2, level + 2].filter(l => l >= 1 && l <= 3 && !noSuch.has(topic + l))) {
    for (let i = 0; i < 100 * makers.length; i++) {
      const { then, ...q } = makers[i % makers.length].make(rng, l);
      if (q.topic === topic) return { ...q, level: l };
    }
    noSuch.add(topic + l);
  }
}

if (typeof module !== 'undefined') module.exports = { MAKERS, OFF_MAP, LATE, SKILL_TOPIC, THINK_TOPIC, GROUP_TOPIC, SENTENCE_TOPIC, WORD_TOPIC, ON_MAP, MADE, COVERED, makersOf, topicOf, makeQuestion };
