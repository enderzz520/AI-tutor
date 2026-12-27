const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { WORDS, SENTENCES } = require('../words.js');
const { LESSON_LINES } = require('../lesson.js');

const dir = path.join(__dirname, '..', 'audio');

// A changed word, sentence or lesson line needs a new recording: python tools/make-audio.py
test('every word, sentence and lesson line has a recording of exactly this text, and there are no others', () => {
  const want = Object.fromEntries([...Object.entries(WORDS).map(([word, sentence]) => [word, [word, sentence]]), ...SENTENCES.map(s => [s.id, s.text]), ...Object.entries(LESSON_LINES)]);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'list.json'))).files, want);
  assert.deepEqual(fs.readdirSync(dir).sort(), [...Object.keys(want).map(id => id + '.m4a'), 'list.json'].sort());
});

test('recordings are real m4a files, 10 MB at most in all', () => {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.m4a')).map(f => fs.readFileSync(path.join(dir, f)));
  for (const f of files) assert.ok(f.length > 10000 && f.toString('latin1', 4, 8) === 'ftyp');
  assert.ok(files.reduce((n, f) => n + f.length, 0) <= 10e6);
});
