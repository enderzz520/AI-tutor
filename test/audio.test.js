const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { WORDS: ALL, SENTENCES: ALL_SENTENCES } = require('../words.js');
const { recorded } = require('../spelling.js');
const WORDS = Object.fromEntries(Object.entries(ALL).filter(([word]) => recorded(word))), SENTENCES = ALL_SENTENCES.filter(s => recorded(s.id)); // every word and dictation sentence has a recording now; what else is read aloud is in docs/to-record.md
const { LESSON_LINES } = require('../lesson.js');
const { BAR_LINES } = require('../lesson-bar.js');
const { SHARE_LINES } = require('../lesson-share.js');
const { PLACE_LINES } = require('../lesson-place.js');
const { TIMES_LINES } = require('../lesson-times.js');
const { PAY_LINES } = require('../lesson-pay.js');
const LINES = [LESSON_LINES, BAR_LINES, SHARE_LINES, PLACE_LINES, TIMES_LINES, PAY_LINES];
// The maths lessons, the English / reading / writing lessons, the read-aloud lines and the listening sentences
const MATHS = Object.values({ ...require('../lesson-maths.js'), ...require('../lesson-maths-2.js'), ...require('../lesson-maths-3.js'), ...require('../lesson-maths-4.js') }).flatMap(l => Object.entries(l.lines));
const ENGLISH = [...require('../lesson-english.js').ENGLISH_LESSONS, ...require('../lesson-english-2.js').ENGLISH_LESSONS_2, ...require('../lesson-reading.js').READING_LESSONS, ...require('../lesson-writing.js').WRITING_LESSONS].flatMap(l => Object.entries(l.lines));
const { LISTEN_LINES } = require('../tools/listen-lines.js');
const READ = Object.entries(LISTEN_LINES).filter(([id]) => id.startsWith('listen-read-')), STORY = Object.entries(LISTEN_LINES).filter(([id]) => id.startsWith('listen-story-'));
const { ASK_CLIPS } = require('../ask-clips.js');
const { readingTexts, languageTexts } = require('../tools/ask-lines.js');

const dir = path.join(__dirname, '..', 'audio');
const list = JSON.parse(fs.readFileSync(path.join(dir, 'list.json')));
const ASK = Object.entries(list.files).filter(([id]) => id.startsWith('ask-'));

// 641 + 120 + 259 + 952 + 746 + 319 + 964 + 3,267 = 7,268, as docs/audio.md says. A changed word, sentence, line or question needs a new recording: python3 tools/make-edge-audio.py --all. 3,267 of them are the questions about a text or about English (about 86 MB more): the 210 MB cap is the old 122 MB raised for them, not a looser check.
test('every word, sentence, line and question has a recording of exactly this text, and there are no others', () => {
  assert.deepEqual([Object.keys(WORDS).length, SENTENCES.length, LINES.reduce((n, l) => n + Object.keys(l).length, 0), MATHS.length, ENGLISH.length, READ.length, STORY.length, ASK.length], [641, 120, 259, 952, 746, 319, 964, 3267]);
  const want = Object.fromEntries([...Object.entries(WORDS).map(([word, sentence]) => [word, [word, sentence]]), ...SENTENCES.map(s => [s.id, s.text]), ...LINES.flatMap(Object.entries), ...MATHS, ...ENGLISH, ...Object.entries(LISTEN_LINES), ...ASK]);
  assert.equal(Object.keys(want).length, 7268); // no name is used twice
  assert.deepEqual(list.files, want);
  assert.match(list.voice, /^en-AU-[A-Za-z]+Neural$/, 'the voice the audio was made with (docs/audio.md)');
  assert.deepEqual(fs.readdirSync(dir).sort(), [...Object.keys(want).map(id => id + '.mp3'), 'list.json'].sort());
});

// The name of a question's recording is the question's words, hashed (ask-clips.js): the same words always find the same file.
test('every question recording is named after its own words, and every question that can be asked has one', () => {
  for (const [id, text] of ASK) assert.equal(id, ASK_CLIPS.idOf(text), text);
  assert.equal(new Set(ASK.map(([, text]) => text)).size, ASK.length, 'no two names for the same words');
  // Reading: every question of every text (reading-data*.js, the monthly check, the short reads, reading-more.js, reading-again.js, start.js)
  for (const text of readingTexts()) assert.ok(list.files[ASK_CLIPS.idOf(text)], `no recording for: ${text}`);
  // English: the question words are put together from lists, so each kind is asked a few hundred times at each level
  for (const text of languageTexts(400)) assert.ok(list.files[ASK_CLIPS.idOf(text)], `no recording for: ${text}`);
});

test('recordings are real mp3 files, 210 MB at most in all', () => {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.mp3')).map(f => fs.readFileSync(path.join(dir, f)));
  for (const f of files) assert.ok(f.length > 10000 && (f[0] === 0xff && (f[1] & 0xe0) === 0xe0 || f.toString('latin1', 0, 3) === 'ID3')); // an mp3 frame (or its ID3 tag): FF Fx
  assert.ok(files.reduce((n, f) => n + f.length, 0) <= 210e6);
});
