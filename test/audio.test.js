const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { WORDS, SENTENCES } = require('../words.js');
const { LESSON_LINES } = require('../lesson.js');
const { BAR_LINES } = require('../lesson-bar.js');
const { SHARE_LINES } = require('../lesson-share.js');

const dir = path.join(__dirname, '..', 'audio');

// 待录：两节新小课老师要说的句子，审完文字后再统一录音（未录时网页会自动用 iPad 自带语音朗读）。
const PENDING_AUDIO = [
  // 小课 1：画条形图，做两步应用题（lesson-bar.js，待录）
  'bar-watch-0', 'bar-watch-1', 'bar-watch-2', 'bar-watch-3', 'bar-watch-4',
  'bar-step-compare', 'bar-step-label', 'bar-step-plan', 'bar-step-calc1', 'bar-step-calc2', 'bar-next-problem',
  'bar-err-longer', 'bar-err-shorter', 'bar-err-same', 'bar-help-compare', 'bar-told-compare',
  'bar-err-gap-on-bar', 'bar-err-wrong-q', 'bar-err-label-other', 'bar-help-label', 'bar-told-label',
  'bar-err-plan-op-sub', 'bar-err-plan-op-add', 'bar-err-plan-early', 'bar-help-plan', 'bar-told-plan',
  'bar-err-wrong-op', 'bar-err-close', 'bar-err-calc1', 'bar-help-calc1', 'bar-told-calc1',
  'bar-err-one-step', 'bar-err-used-gap', 'bar-err-sub-total', 'bar-err-calc2', 'bar-help-calc2', 'bar-told-calc2',
  'bar-alone', 'bar-alone-next', 'bar-alone-one-step', 'bar-alone-wrong-dir', 'bar-alone-used-gap',
  'bar-alone-hint', 'bar-alone-bar', 'bar-alone-told',
  'bar-right', 'bar-end', 'bar-end-soon',
  // 小课 2：一堆东西的几分之一（lesson-share.js，待录）
  'share-watch-0', 'share-watch-1', 'share-watch-2', 'share-watch-3', 'share-watch-4', 'share-watch-5',
  'share-step-share', 'share-step-count', 'share-step-fill', 'share-step-whole', 'share-next-forward',
  'share-err-take-away', 'share-err-leftover', 'share-err-unequal', 'share-help-share', 'share-told-share',
  'share-err-sub-parts', 'share-err-num-plates', 'share-err-counted-all', 'share-err-close', 'share-err-count',
  'share-help-count', 'share-told-count',
  'share-rev-empty', 'share-rev-unequal', 'share-rev-help-fill', 'share-rev-told-fill',
  'share-err-add-parts', 'share-err-one-plate', 'share-err-whole', 'share-help-whole', 'share-told-whole',
  'share-alone-fwd', 'share-alone-rev', 'share-alone-fwd-hint', 'share-alone-fwd-help', 'share-alone-fwd-told',
  'share-alone-rev-small', 'share-alone-rev-hint', 'share-alone-rev-help', 'share-alone-rev-told',
  'share-right', 'share-end', 'share-end-soon',
];

// A changed word, sentence or lesson line needs a new recording: python tools/make-audio.py
test('every word, sentence and lesson line has a recording of exactly this text, and there are no others', () => {
  const want = Object.fromEntries([...Object.entries(WORDS).map(([word, sentence]) => [word, [word, sentence]]), ...SENTENCES.map(s => [s.id, s.text]), ...Object.entries(LESSON_LINES)]);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'list.json'))).files, want);
  assert.deepEqual(fs.readdirSync(dir).sort(), [...Object.keys(want).map(id => id + '.m4a'), 'list.json'].sort());
});

test('pending new lesson lines (待录) are listed separately, unique, and not yet recorded', () => {
  const pendingLines = { ...BAR_LINES, ...SHARE_LINES };
  const recorded = new Set([...Object.keys(WORDS), ...SENTENCES.map(s => s.id), ...Object.keys(LESSON_LINES)]);
  assert.deepEqual(Object.keys(pendingLines).sort(), [...PENDING_AUDIO].sort());
  for (const [id, text] of Object.entries(pendingLines)) {
    assert.ok(!recorded.has(id), 'collides with recorded id: ' + id);
    assert.ok(typeof text === 'string' && text.length > 5 && /[.?!]$/.test(text), id);
    assert.ok(!fs.existsSync(path.join(dir, id + '.m4a')), 'already recorded, move out of PENDING_AUDIO: ' + id);
  }
});

test('recordings are real m4a files, 10 MB at most in all', () => {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.m4a')).map(f => fs.readFileSync(path.join(dir, f)));
  for (const f of files) assert.ok(f.length > 10000 && f.toString('latin1', 4, 8) === 'ftyp');
  assert.ok(files.reduce((n, f) => n + f.length, 0) <= 10e6);
});
