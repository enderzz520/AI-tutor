# 朗读录音：edge-tts 生成，mp3

网页里的录音由 [edge-tts](https://github.com/rany2/edge-tts)（Microsoft Edge 的免费在线朗读）生成，
不需要账号、不需要 key、不花钱。本机只要 `uvx edge-tts` 能跑（`uvx` 随 uv 安装）。

| 项 | 现在 |
|---|---|
| 音色 | `en-AU-NatashaNeural`（澳洲英语女声，主用）；男声是 `en-AU-WilliamNeural` |
| 格式 | mp3，24 kHz，单声道，48 kbit/s（edge-tts 的输出就是这一档，不用再转） |
| 文件 | `audio/<id>.mp3`，共 399 个 + `audio/list.json`，合计约 13.62 MB |
| 台账 | `audio/list.json` 只有 `voice` 和 `files`（`id → 文字`，没有扩展名） |
| 生成脚本 | `tools/make-edge-audio.py`（Python 3 标准库 + node + `uvx edge-tts`） |

## 现在有哪些录音

- 拼写词 100 个（`words.js` 的 `WORD_GROUPS`，念「词. 例句. 词.」）；
- 听写句 40 句（`words.js` 的 `SENTENCES`，整句念两遍）；
- 六组小课台词 259 句（`lesson.js`、`lesson-bar.js`、`lesson-share.js`、`lesson-place.js`、
  `lesson-times.js`、`lesson-pay.js` 的 `*_LINES`，一遍）。

还没有录音、继续用 iPad 自带声音念的：`words-2.js` 的 541 个词、`dictation-2.js` 的 80 句听写、
数学小课 766 句、英文/阅读/写作小课 742 句、朗读示范 319 行、听力短文 964 句，
以及运行时现拼的数学题、语法词汇题、写作题和整页朗读。清单见 `docs/to-record.md`。
没有录音的词和听写句，网页会自动改用系统声音（`app.js` 的 `readBySystem()`，`spelling.js` 的 `recorded()`）。

## 文件怎么命名，读的是什么

一个 id 一个文件，id 和 `list.json.files` 的键、`words.js` / 小课里的键完全一样：

| 种类 | 文件名 | 读的文字 |
|---|---|---|
| 单词 | `cake.mp3` | `Cake. We put six candles on the cake. Cake.`（句号后 edge-tts 自己停约 0.9 s） |
| 听写句 | `a5.mp3`、`c3.mp3` | 整句两遍，中间补约 1.85 s 静音（`DICTATION_PAUSE`） |
| 小课台词 | `lesson-watch-0.mp3`、`bar-right.mp3`、`share-end-soon.mp3`、`place-alone.mp3`、`times-right.mp3`、`pay-end.mp3` | 这一句，一遍 |

听写句只向 edge-tts 要一遍，再在 mp3 的帧之间插入同格式的静音帧接成两遍（24 kHz、48 kbit/s 时
一帧 144 字节、24 ms），所以两次读法完全一样。单词的停顿是 edge-tts 在句号处自己给的（约 0.85–0.9 s），
以前拼出来的 0.8 s 差不多。

## 重新生成

```sh
cd <repo>
python3 tools/make-edge-audio.py --dry-run          # 只列清单：会做哪些、跳过哪些，不联网
python3 tools/make-edge-audio.py --sample 10        # 挑 10 条写到 audio-samples/ 试听，不动 audio/
python3 tools/make-edge-audio.py                    # 补上 audio/list.json 里还缺的，写进 audio/
python3 tools/make-edge-audio.py --force cake a5    # 重做这几条，哪怕文件已经在
python3 tools/make-edge-audio.py --only cake a5     # 只做这几条
python3 tools/make-edge-audio.py --all              # 全部固定文字：641 词 + 120 听写句 + 259 小课台词
python3 tools/make-edge-audio.py --voice en-AU-WilliamNeural   # 换男声
```

- 默认只做 `audio/list.json` 里列着的 399 条；已有且是有效 mp3 就跳过（断点续跑，中途停下再跑会接着做）。
- 每条失败自动重试 4 次（等待 2、4、8 秒）；4 个文件并行，约 2 秒一条，399 条约 4 分钟。
- `--rate`、`--pitch` 默认不动（`+0%`、`+0Hz`），要慢一点可传 `--rate=-5%`。
- 每写完一条 mp3，最后会把 `audio/list.json` 重写一遍：`voice` 记这次用的音色，`files` 只列
  `audio/` 里确实有 mp3 的 id。`--sample` 和 `--out` 指定的别处不碰 `list.json`。
- 旧的 `middle` 字段（旧 Qwen 录音的音高/语速统计）已经删掉，代码和测试都不读它。
- 脚本不播声音，不联网干跑时不需要网络。

## 网页怎么接的 mp3

- `app.js` 一行：`const clipFile = id => \`audio/${id}.mp3\`;` —— 网页唯一写死扩展名的地方；
  `fetchClip` / `readAloud` / 家长页算 URL 都走它。
- 放不出来、5 秒没响或取不到文件 → `readBySystem(q)` 用 iPad 系统声音兜底（一行没改）。
- `sw.js` 的 `used()` 按请求存进 `ai-tutor-used`，扩展名无关；Range/206 的兜底 content-type 改成了 `audio/mpeg`。
- `parent-more.js` 的 `SOUND_MB` 是 `audio/` 实测总 MB（现在 14），`test/parent-asks.test.js` 会对。
- 检查脚本里本地静态服务器的 MIME 表和文件名：`tools/offline-check.js`、`tools/browser-check.js`、
  `tools/maths-lessons-check.js`、`tools/read-aloud-check.js`。

## 加新的词、句子或小课台词

1. 在 `words.js` / `words-2.js` / `dictation-2.js` 加词或句子，或在六组 `lesson*.js` 的 `*_LINES` 加台词；
2. `python3 tools/make-edge-audio.py --dry-run` 看新条目在不在清单里，然后 `--force <id>` 或直接跑一遍；
3. `audio/list.json` 会自动多出新 id；跑 `node --test`，`test/audio.test.js` 会核对文字和文件一一对应。

要新加一整组小课（例如数学小课、英文小课、听力短文），还得把它的台词来源加进
`tools/make-edge-audio.py` 的 `NODE` 表达式，并在 `test/audio.test.js` 的 `LINES` 和
网页的取录音逻辑里一起加上；`audio/` 会变大一倍多，先想好 iPad 离线要不要全存
（`test/audio.test.js` 和 `parent-more.js` 的 `SOUND_MB` 都要跟着改）。

## 盘点：固定文字一共多少

| 组 | 来源 | 条数 | 现在 |
|---|---|---:|---|
| 拼写单词 | `words.js` 100 + `words-2.js` 541 | 641 | 100 有录音，541 用系统声音 |
| 听写句（念两遍） | `words.js` 40 + `dictation-2.js` 80 | 120 | 40 有录音，80 用系统声音 |
| 六组小课台词 | `lesson.js`、`lesson-bar/share/place/times/pay.js` | 259 | 都有录音 |
| 数学小课台词 | `lesson-maths*.js` 19 节 | 766 | 系统声音 |
| 英文/阅读/写作小课台词 | 20 节 | 742 | 系统声音 |
| 朗读示范 | `read-aloud-data.js` 36 篇 | 319 | 系统声音 |
| 听力短文 | `listening*.js` 83 篇 | 964 | 系统声音 |
| **合计固定文字** | | **3,811** | 其中 399 条有录音 |

数学题、语法词汇题、写作题和整页朗读是运行时现拼的，不能整批预生成，一直用系统声音。
