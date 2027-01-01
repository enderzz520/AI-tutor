// Writes docs/to-record.md: the recordings of the read-aloud pieces and the listening stories, and what has no recording yet.
// Run:  node tools/to-record.js
const fs = require('node:fs'), path = require('node:path');
const { WORDS, SENTENCES } = require('../words.js'), { LISTENING } = require('../listening.js'), S = require('../spelling.js');
const { ALOUD_TEXTS } = require('../read-aloud-data.js'), { LISTEN_LINES } = require('./listen-lines.js');
const sentences = SENTENCES.filter(s => !S.recorded(s.id));
const words = Object.keys(WORDS).filter(w => !S.recorded(w));
const lines = Object.entries(LISTEN_LINES), minutes = list => Math.round(list.join(' ').split(/\s+/).length * 1.35 / 3.54 / 60); // about 1.35 syllables in a word, 3.54 in a second (the pace the old recordings were made at)
const rows = kind => lines.filter(([n]) => n.startsWith(`listen-${kind}-`)), all = lines.map(l => l[1]);
const text = `# 朗读示范和听力的录音（一行或一句一个文件）

这份清单由 \`node tools/to-record.js\` 写出来，改了短文就再跑一次，不要手改。
朗读示范、听力短文、小课台词、拼写词和听写句都已经录好（\`audio/*.mp3\`，见 docs/audio.md），网页先放录音，放不出来再用 iPad 自带的声音。

- 听力短文：${LISTENING.length} 段，按句子分成 ${rows('story').length} 个文件。
- 朗读示范：${ALOUD_TEXTS.length} 段，${rows('read').length} 行。
- 这些一共大约 ${minutes(all)} 分钟的语音。
${words.length ? `- 还没有录音的词：${words.length} 个。\n` : `- 所有的 ${Object.keys(WORDS).length} 个词都有录音。\n`}${sentences.length ? `- 还没有录音的听写句：${sentences.length} 句。\n` : `- 所有的 ${SENTENCES.length} 句听写都有录音。\n`}
还没有录音、继续用系统声音的：阅读短文的正文（229 篇，约 3,336 句）、语言题里的句子和选项，以及运行时现拼的数学题、写作题和整页朗读。阅读和语言的题面有录音（\`ask-<hash>.mp3\`，见 docs/audio.md）。只改了短文或听力时，\`tools/make-edge-audio.py --all\` 会只补缺的文件（阅读或语言的题面改了字也一样，见 tools/ask-lines.js）；要再压到 32 kbit/s 就跑 \`--kbps 32\`。

## 听一小段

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
