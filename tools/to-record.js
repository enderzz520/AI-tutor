// Writes docs/to-record.md: the words and pieces that have no recording yet. The voice of the iPad reads them until then.
// Run:  node tools/to-record.js
const fs = require('node:fs'), path = require('node:path');
const { WORDS, SENTENCES } = require('../words.js'), { SOUNDS } = require('../words-2.js'), { LISTENING } = require('../listening.js'), S = require('../spelling.js');
const { ALOUD_TEXTS } = require('../read-aloud-data.js'), { LISTEN_LINES } = require('./listen-lines.js');
const sentences = SENTENCES.filter(s => !S.recorded(s.id));
const words = Object.keys(WORDS).filter(w => !S.recorded(w));
const lines = Object.entries(LISTEN_LINES), minutes = list => Math.round(list.join(' ').split(/\s+/).length * 1.35 / 3.54 / 60); // about 1.35 syllables in a word, 3.54 in a second (the pace the old recordings were made at)
const rows = kind => lines.filter(([n]) => n.startsWith(`listen-${kind}-`)), all = lines.map(l => l[1]);
const text = `# 还没有录音的词和短文

这份清单由 \`node tools/to-record.js\` 写出来，改了词或短文就再跑一次，不要手改。
所有的词和听写句现在都有录音（\`audio/*.mp3\`，见 docs/audio.md）。下面这些短文、朗读示范和听力还没有，由 iPad 自带的声音念（先找澳洲英语）。

${words.length ? `- 词：${words.length} 个，每个念「词、句子」。\n` : ''}- 短文：${LISTENING.length} 段，按句子分成 ${rows('story').length} 个文件。
- 朗读示范：${ALOUD_TEXTS.length} 段，${rows('read').length} 行。
${sentences.length ? `- 听写：${sentences.length} 句，按听写的速度慢慢念。\n` : ''}- 所有的 ${Object.keys(WORDS).length} 个词和 ${SENTENCES.length} 句听写都有录音。

## 家长同意以后怎么录朗读和听力

台词在 \`tools/listen-lines.js\`，由题库自动排出来，格式和六组小课台词一样：文件名对一句话。录音用 \`tools/make-edge-audio.py\`（免费的 edge-tts，见 docs/audio.md）。

1. 在 \`tools/make-edge-audio.py\` 的文本来源里加上 \`LISTEN_LINES\`（现在只有词、听写句和六组小课台词）。
2. 运行 \`python3 tools/make-edge-audio.py\`（先用 \`--sample 10\` 试听，写到 \`audio-samples/\`）。
3. 在 \`test/audio.test.js\` 的 \`LINES\` 里加上 \`LISTEN_LINES\`，并放宽 test/audio.test.js 的 40 MB 上限。这些一共大约 ${minutes(all)} 分钟，48 kbit/s 时约 ${Math.round(minutes(all) * 60 * 48 / 8 / 1000)} MB，要先想好 iPad 离线时存不存。
4. 网页现在还是用 iPad 自带的声音念，要另外改成放录音。

${words.length ? `## 词\n\n${Object.values(SOUNDS).filter(g => g.words.some(w => words.includes(w))).map(g => `### ${g.name}\n\n| 词 | 句子 |\n|---|---|\n${g.words.filter(w => words.includes(w)).map(w => `| ${w} | ${WORDS[w]} |`).join('\n')}`).join('\n\n')}\n\n` : ''}${sentences.length ? `## 听写\n\n| 编号 | 句子 |\n|---|---|\n${sentences.map(s => `| ${s.id} | ${s.text} |`).join('\n')}\n\n` : ''}## 听一小段

${LISTENING.map(t => `### ${t.title}（${t.id}）\n\n${t.text}`).join('\n\n')}

## 朗读示范，一行一个文件

| 文件名 | 台词 |
|---|---|
${rows('read').map(([n, l]) => `| ${n} | ${l} |`).join('\n')}

## 听一小段，一句一个文件

| 文件名 | 台词 |
|---|---|
${rows('story').map(([n, l]) => `| ${n} | ${l} |`).join('\n')}
`;
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'to-record.md'), text);
console.log(`${words.length} words, ${LISTENING.length} pieces, ${lines.length} lines`);
