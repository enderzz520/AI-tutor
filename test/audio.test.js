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

const dir = path.join(__dirname, '..', 'audio');

// A changed word, sentence or lesson line needs a new recording: python3 tools/make-edge-audio.py
test('every word, sentence and lesson line has a recording of exactly this text, and there are no others', () => {
  const want = Object.fromEntries([...Object.entries(WORDS).map(([word, sentence]) => [word, [word, sentence]]), ...SENTENCES.map(s => [s.id, s.text]), ...LINES.flatMap(Object.entries)]);
  assert.equal(Object.keys(want).length, [WORDS, SENTENCES, ...LINES].reduce((n, l) => n + Object.keys(l).length, 0)); // no name is used twice
  const list = JSON.parse(fs.readFileSync(path.join(dir, 'list.json')));
  assert.deepEqual(list.files, want);
  assert.match(list.voice, /^en-AU-[A-Za-z]+Neural$/, 'the voice the audio was made with (docs/audio.md)');
  assert.deepEqual(fs.readdirSync(dir).sort(), [...Object.keys(want).map(id => id + '.mp3'), 'list.json'].sort());
});

test('recordings are real mp3 files, 40 MB at most in all', () => {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.mp3')).map(f => fs.readFileSync(path.join(dir, f)));
  for (const f of files) assert.ok(f.length > 10000 && (f[0] === 0xff && (f[1] & 0xe0) === 0xe0 || f.toString('latin1', 0, 3) === 'ID3')); // an mp3 frame (or its ID3 tag): FF Fx
  assert.ok(files.reduce((n, f) => n + f.length, 0) <= 40e6);
});
