// Writes docs/lesson-lines.md: what the twenty-three maths lessons say, and the file name of each line's recording (audio/<id>.mp3). Run: node tools/lesson-lines.js
const fs = require('node:fs'), path = require('node:path');
const ALL = Object.values({ ...require('../lesson-maths.js'), ...require('../lesson-maths-2.js'), ...require('../lesson-maths-3.js'), ...require('../lesson-maths-4.js') });
const n = ALL.reduce((k, l) => k + Object.keys(l.lines).length, 0);
fs.writeFileSync(path.join(__dirname, '../docs/lesson-lines.md'), `# 23 节数学小课的台词

一共 ${n} 句，每一句都有录音 audio/<名字>.mp3（见 docs/audio.md）。这一页由 \`node tools/lesson-lines.js\` 写出，不要手改。

${ALL.map(l => `## ${l.zh} · ${l.name}\n\n| 名字 | 句子 |\n|---|---|\n${Object.entries(l.lines).map(([id, t]) => `| ${id} | ${t} |`).join('\n')}\n`).join('\n')}`);
console.log(n);
