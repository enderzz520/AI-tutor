// The list of what would be read out if the short texts got recordings: every sentence, then every hard word with its meaning. Nothing is recorded here.
// node tools/reading-to-record.js > list.txt
require('../core.js'); // sets up what reading.js needs
const { TEXTS, WORDS, sentences } = READING;
for (const t of TEXTS) {
  console.log(`\n${t.id}`);
  for (const s of sentences(t)) console.log(s);
  for (const [word, meaning] of Object.entries(WORDS[t.id])) console.log(`${word.replaceAll('·', '')}: ${meaning}`);
}
