// Writes docs/lesson-lines.md: what the nineteen lessons say, for the day when it is recorded. Run: node tools/lesson-lines.js
const fs = require('node:fs'), path = require('node:path');
const ALL = Object.values({ ...require('../lesson-maths.js'), ...require('../lesson-maths-2.js'), ...require('../lesson-maths-3.js') });
const n = ALL.reduce((k, l) => k + Object.keys(l.lines).length, 0);
fs.writeFileSync(path.join(__dirname, '../docs/lesson-lines.md'), `# 还没有录音的句子：19 节数学小课

一共 ${n} 句。现在由 iPad 自带的声音读。家长同意录音以后，用左边的名字存文件。这一页由 \`node tools/lesson-lines.js\` 写出，不要手改。

${ALL.map(l => `## ${l.zh} · ${l.name}\n\n| 名字 | 句子 |\n|---|---|\n${Object.entries(l.lines).map(([id, t]) => `| ${id} | ${t} |`).join('\n')}\n`).join('\n')}`);
console.log(n);
