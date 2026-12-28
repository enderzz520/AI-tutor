// Writes docs/to-record.md: the words and pieces that have no recording yet. The voice of the iPad reads them until then.
// Run:  node tools/to-record.js
const fs = require('node:fs'), path = require('node:path');
const { WORDS, SENTENCES } = require('../words.js'), { SOUNDS } = require('../words-2.js'), { LISTENING } = require('../listening.js'), S = require('../spelling.js');
const sentences = SENTENCES.filter(s => !S.recorded(s.id));
const words = Object.keys(WORDS).filter(w => !S.recorded(w));
const text = `# 还没有录音的词和短文

这份清单由 \`node tools/to-record.js\` 写出来，改了词或短文就再跑一次，不要手改。
现在这些都由 iPad 自带的声音念（先找澳洲英语）。家长同意以后再录。录好的词，要在 \`spelling.js\` 的 \`recorded\` 里登记，网页才会放录音。

- 词：${words.length} 个，每个念「词、句子」。
- 短文：${LISTENING.length} 段。
- 听写：${sentences.length} 句，按听写的速度慢慢念。
- 旧的 100 个词和 40 句听写都有录音，没有改过。

## 词

${Object.values(SOUNDS).filter(g => g.words.some(w => words.includes(w))).map(g => `### ${g.name}\n\n| 词 | 句子 |\n|---|---|\n${g.words.filter(w => words.includes(w)).map(w => `| ${w} | ${WORDS[w]} |`).join('\n')}`).join('\n\n')}

## 听写

| 编号 | 句子 |
|---|---|
${sentences.map(s => `| ${s.id} | ${s.text} |`).join('\n')}

## 听一小段

${LISTENING.map(t => `### ${t.title}（${t.id}）\n\n${t.text}`).join('\n\n')}
`;
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'to-record.md'), text);
console.log(`${words.length} words, ${LISTENING.length} pieces`);
