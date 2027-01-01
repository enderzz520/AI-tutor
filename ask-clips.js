// The words of a question about a text, or about English, have a recording of their own: audio/ask-<12 hex>.mp3.
// The name comes from the words alone (clean + two hashes), so the page and tools/make-edge-audio.py find the same file
// from the same question, on any page and on any day. tools/ask-lines.js lists every question that has one.
const ASK_CLIPS = (() => {
  const MARKS = { ',': 'comma', '.': 'full stop', '?': 'question mark', '!': 'exclamation mark', '“': 'speech mark', '”': 'speech mark' };
  // What is said: no tags, no speech marks, an underline or a gap said in words. The same as make-edge-audio.py's clean().
  const clean = text => String(text ?? '')
    .replace(/<b class="mark">([^<]+)<\/b>/g, (_, m) => ` ${MARKS[m] ?? m} `)
    .replace(/<[^>]+>/g, ' ').replace(/[“”]/g, '').replace(/[‘’]/g, "'").replace(/\*/g, '')
    .replace(/___+/g, ' blank ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
  // UTF-8 bytes of the words, so the hash does not depend on how a language stores its letters
  const bytes = s => {
    const out = [];
    for (const ch of s) {
      const c = ch.codePointAt(0);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | c >> 6, 0x80 | c & 63);
      else if (c < 0x10000) out.push(0xe0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63);
      else out.push(0xf0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63);
    }
    return out;
  };
  // FNV-1a and djb2 over the bytes: 6 + 6 hex places, enough that no two of the questions share a name
  function hashes(s) {
    let a = 0x811c9dc5, b = 5381;
    for (const x of bytes(s)) { a = Math.imul(a ^ x, 0x01000193) >>> 0; b = (Math.imul(b, 33) ^ x) >>> 0; }
    return (a.toString(16).padStart(8, '0').slice(0, 6) + b.toString(16).padStart(8, '0').slice(0, 6));
  }
  const idOf = text => 'ask-' + hashes(clean(text));
  return { clean, idOf };
})();
if (typeof module !== 'undefined') module.exports = { ASK_CLIPS };
