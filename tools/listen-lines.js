// What a real voice would have to read for reading aloud and for the stories: { name of the file: line }, in the form that tools/make-edge-audio.py reads (like LESSON_LINES in lesson.js).
// Not recorded yet: the parents have to say yes first. How to turn it on is in docs/to-record.md.
const { ALOUD_TEXTS } = require('../read-aloud-data.js'), { LISTENING } = require('../listening.js'), S = require('../spelling.js');
const numbered = (kind, id, lines) => lines.map((l, i) => [`listen-${kind}-${id}-${i + 1}`, l]);
const LISTEN_LINES = Object.fromEntries([
  ...ALOUD_TEXTS.flatMap(([id, , , text]) => numbered('read', id, text.split('|'))), // line by line: the child hears one line and says it
  ...LISTENING.flatMap(({ id, text }) => numbered('story', id, S.spoken(text))), // sentence by sentence: the voice stays even, and one bad take is only one sentence
]);
module.exports = { LISTEN_LINES };
