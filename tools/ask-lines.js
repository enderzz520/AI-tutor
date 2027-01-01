// The words of every question that a child has to read in a question about a text, or in a question about English:
// { name of the file: what is said }, in the form that tools/make-edge-audio.py reads (like LESSON_LINES in lesson.js).
// The name is ask-<hash> (ask-clips.js): the same words always have the same file, whichever question asks them.
// The long texts themselves are not recorded, only the questions and the instructions.
const { ASK_CLIPS } = require('../ask-clips.js');
const { START_TEXT } = require('../start.js');

// Reading: every question in reading-data*.js, the monthly check, the short reads (reading-short.js), and the
// questions that came later (reading-more.js, reading-again.js). The text of a question is q.ask (q.text on the page).
function readingTexts() {
  const data = [...require('../reading-data.js'), ...require('../reading-data-2.js'), ...require('../reading-data-3.js'), ...require('../reading-data-4.js'),
    ...require('../reading-data-5.js'), ...require('../reading-data-6.js'), ...require('../reading-data-7.js'), ...require('../reading-data-8.js'),
    ...require('../reading-data-9.js'), ...require('../reading-data-10.js'), ...require('../reading-data-exam.js'), ...require('../reading-short.js'), START_TEXT];
  const more = require('../reading-more.js'), again = require('../reading-again.js');
  const texts = new Set();
  for (const t of data) for (const q of [...t.ask, ...(more[t.id] ?? []), ...(again[t.id] ?? [])]) if (q.ask) texts.add(q.ask);
  return texts;
}

// English: every question the kinds of language.js to language-5.js (as topics.js gathers them, with the level 4 ones
// that language-more-6.js adds) can ask. Their words are put together from lists, so each kind is asked many times
// with a fixed seed: 4,000 draws at each level bring up every wording there is (a kind has at most 120 of them).
function languageTexts(draws = 4000) {
  const T = require('../topics.js');
  const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const texts = new Set();
  for (const k of T.LANGUAGE_KINDS) for (const level of [1, 2, 3, ...(T.LEVEL_4[k.id] ? [4] : [])]) {
    const rng = seeded(level * 977 + k.id.length), topic = level === 4 ? T.LEVEL_4[k.id][0] : undefined;
    for (let i = 0; i < draws; i++) { const q = k.make(rng, level, topic); if (q?.text) texts.add(q.text); }
  }
  return texts;
}

// name -> what is said. Sorted, so the same questions always give the same list.
function askLines(texts) {
  const out = {}, seen = new Map();
  for (const text of [...texts].map(ASK_CLIPS.clean).sort()) {
    if (!text) continue;
    const id = ASK_CLIPS.idOf(text), other = seen.get(id);
    if (other !== undefined && other !== text) throw new Error(`two questions share a name: ${other} / ${text}`);
    seen.set(id, text);
    out[id] = text;
  }
  return out;
}

let cached = null;
const all = () => cached ??= askLines([...readingTexts(), ...languageTexts()]);
module.exports = { readingTexts, languageTexts, askLines };
Object.defineProperty(module.exports, 'ASK_LINES', { get: all }); // asked for only when the recordings are made (a few seconds)

if (require.main === module) {
  const reading = readingTexts().size, language = languageTexts().size, lines = all();
  console.log(`${Object.keys(lines).length} question recordings (${reading} reading questions, ${language} English questions, the same words counted once)`);
}
