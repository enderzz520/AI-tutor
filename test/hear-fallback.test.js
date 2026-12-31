// A listening story plays sentence by sentence from audio/listen-story-*.mp3. When a recording fails, the system voice reads the rest, cutting the text the same way.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { LISTENING } = require('../listening.js'), S = require('../spelling.js'), { speechParts } = require('../use.js');

// Load storyParts, storyClips and readBySystem as they are written in app.js, with say() recording what would be spoken.
function app() {
  const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  const pick = (re, name) => { const m = src.match(re); assert.ok(m, `${name} not found in app.js`); return m[0]; };
  const said = [], box = vm.createContext({
    LISTENING, SPELLING: S, WORDS: {}, speechParts, taught: { lines: {} },
    say: (texts, rate, gaps) => said.push({ texts, rate, gaps }),
  });
  vm.runInContext(pick(/const storyParts = [^\n]+/, 'storyParts').replace(/^const /, 'var '), box);
  vm.runInContext(pick(/const storyClips = [^\n]+/, 'storyClips').replace(/^const /, 'var '), box);
  vm.runInContext(pick(/function readBySystem\([\s\S]*?\n}\n/, 'readBySystem'), box);
  return {
    said, clips: id => vm.runInContext(`storyClips(${JSON.stringify(id)})`, box),
    fallback: (q, from) => { said.length = 0; vm.runInContext(`readBySystem(${JSON.stringify(q)}, ${from})`, box); return said; },
  };
}

test('every listening story has as many fallback voice sentences as recordings, from any sentence on', () => {
  assert.equal(LISTENING.length, 83);
  const { clips, fallback } = app();
  let differsFromSpeechParts = 0;
  for (const t of LISTENING) {
    const lines = S.spoken(t.text), ids = clips(t.id);
    assert.equal(ids.length, lines.length, t.id);
    assert.deepEqual(ids, lines.map((_, i) => `listen-story-${t.id}-${i + 1}`));
    if (lines.length !== speechParts(t.text).length) differsFromSpeechParts++; // the stories that used to lose their place
    for (let from = 0; from < lines.length; from++) {
      const out = fallback({ kind: 'hear', id: t.id }, from);
      assert.equal(out.length, 1, `${t.id} ${from}`);
      assert.deepEqual(out[0].texts, lines.slice(from), `${t.id} from ${from}`);
      assert.equal(out[0].gaps.sentence, 350, t.id);
    }
  }
  assert.equal(differsFromSpeechParts, 23);
});
