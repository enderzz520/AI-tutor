# 朗读录音：edge-tts 生成，mp3

网页里的录音由 [edge-tts](https://github.com/rany2/edge-tts)（Microsoft Edge 的免费在线朗读）生成，
不需要账号、不需要 key、不花钱。本机只要 `uvx edge-tts` 能跑（`uvx` 随 uv 安装）。

| 项 | 现在 |
|---|---|
| 音色 | `en-AU-NatashaNeural`（澳洲英语女声，主用）；男声是 `en-AU-WilliamNeural` |
| 格式 | mp3，24 kHz，单声道，48 kbit/s（edge-tts 的输出就是这一档，不用再转） |
| 文件 | `audio/<id>.mp3`，共 7,268 个 + `audio/list.json`，合计约 203 MB |
| 台账 | `audio/list.json` 只有 `voice` 和 `files`（`id → 文字`，没有扩展名） |
| 生成脚本 | `tools/make-edge-audio.py`（Python 3 标准库 + node + `uvx edge-tts`；`--kbps` 时用 ffmpeg） |

203 MB 超过了原来的 120 MB 上限：第七轮加了 3,267 条题面录音（约 86 MB）。这一整批没有再用 ffmpeg 压小，全部还是 48 kbit/s；
`test/audio.test.js` 的总量上限跟着从 122 MB 提到 210 MB——是新增了录音，不是放松门槛。
真需要更小时跑 `python3 tools/make-edge-audio.py --kbps 32`（整批重压到 32 kbit/s 单声道，约 126 MB），
跑完 `parent-more.js` 的 `SOUND_MB`、`offline.js` 的 `ROOM`、`test/audio.test.js` 的上限和最小字节数要跟着改。

## 现在有哪些录音

所有固定文字都有录音了：

- 拼写词 641 个（`words.js` 的 100 个 + `words-2.js` 的 541 个，念「词. 例句. 词.」）；
- 听写句 120 句（`words.js` 的 40 句 + `dictation-2.js` 的 80 句，整句念两遍）；
- 六组小课台词 259 句（`lesson.js`、`lesson-bar.js`、`lesson-share.js`、`lesson-place.js`、
  `lesson-times.js`、`lesson-pay.js` 的 `*_LINES`，一遍）；
- 数学小课台词 952 句（`lesson-maths*.js` 的 23 节小课，一遍）；
- 英文、阅读、写作小课台词 746 句（`lesson-english.js`、`lesson-english-2.js`、`lesson-reading.js`、
  `lesson-writing.js` 的 20 节小课，一遍）；
- 朗读示范 319 行（`read-aloud-data.js` 的 36 篇，一行一个文件）；
- 听力短文 964 句（`listening.js`、`listening-2.js`、`listening-3.js`、`listening-4.js` 的 83 篇，一句一个文件）；
- 阅读和语言的题面 3,267 条（阅读题 1,400 句 + 语言题 1,868 句，同一句话只算一条；名字是 `ask-<哈希>`，见下）。

还没有录音、继续用 iPad 自带声音念的：

- 阅读短文的正文 229 篇（约 3,336 句）——运行时从 `reading-data*.js` 读出的整篇（题面有录音）；
- 语言题里的句子和选项（只录了题面和指令句）；
- 运行时现拼的数学题、语法词汇题、写作题，以及整页朗读（朗读示范的一整篇连读）。

这些不能整批预生成，所以一直用系统声音。
录音放不出来时，网页会自动改用系统声音（`app.js` 的 `readBySystem()`）；`spelling.js` 的 `recorded()` 对所有词和听写句都是 `true`。
听力短文、朗读示范的一行、所有小课台词、阅读和语言的题面都先放录音，放不出来再用系统声音。

## 文件怎么命名，读的是什么

一个 id 一个文件，id 和 `list.json.files` 的键、`words.js` / 小课里的键完全一样：

| 种类 | 文件名 | 读的文字 |
|---|---|---|
| 单词 | `cake.mp3` | `Cake. We put six candles on the cake. Cake.`（句号后 edge-tts 自己停约 0.9 s） |
| 听写句 | `a5.mp3`、`c3.mp3` | 整句两遍，中间补约 1.85 s 静音（`DICTATION_PAUSE`） |
| 小课台词（六组 + 数学 + 英文/阅读/写作） | `lesson-watch-0.mp3`、`clock-watch-0.mp3`、`en-stop-watch-0.mp3` | 这一句，一遍 |
| 朗读示范 | `listen-read-frog-1.mp3` | 这一行，一遍（`listen-read-<短文 id>-<第几行，从 1 起>`） |
| 听力短文 | `listen-story-lunchbox-1.mp3` | 这一句，一遍（`listen-story-<短文 id>-<第几句，从 1 起>`） |
| 题面（阅读、语言） | `ask-3f9a1c2b4d5e.mp3` | 这一题的题面或指令句，一遍（名字 = `ask-` + 12 位十六进制，由读出来的文字哈希而来） |

小课文件名就是 `id-行名`（`lesson-kit.js` / `lesson-english.js` 的 `lesson()` 已经加好前缀），不用另外记。
朗读示范和听力的名字由 `tools/listen-lines.js` 生成：朗读示范按 `|` 分行，听力按 `SPELLING.spoken()` 分句，
和网页播放时的切法一模一样。文件名清单见 `docs/to-record.md`。

阅读和语言的题面没有固定的 id（语言题的句子是现拼的），所以名字取自**文字本身**：`ask-clips.js` 的
`ASK_CLIPS.clean(text)` 先把文字整理成读出来的样子（去掉标签和引号，`<b class="mark">,</b>` 这类换成
comma / full stop / question mark / speech mark，`*` 去掉，`___` 读成 blank），再用 `idOf(text)` 做两个小哈希
（FNV-1a + djb2，取 12 位十六进制）得 `ask-<12 位>`。同一句话在哪里出现都对应同一个文件；网页和生成脚本用的是同一个函数。
`tools/ask-lines.js` 把要录的题面全部列出来：阅读题取自 `reading-data.js` 到 `reading-data-10.js`、
`reading-data-exam.js`、`reading-short.js`、`reading-more.js`、`reading-again.js` 和 `start.js`（每题 `q.ask`）；
语言题用 `topics.js` 的 `LANGUAGE_KINDS` 把每一类、每一档（有第 4 档的连第 4 档）用固定种子各抽 4,000 次，
收到的 `q.text` 就是所有可能的题面（1,868 句，含按词改字的那些）。长文正文不录。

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
python3 tools/make-edge-audio.py --all              # 全部固定文字：641 词 + 120 听写句 + 259/952/746 小课台词 + 319 朗读示范行 + 964 听力句 + 3,267 题面
python3 tools/make-edge-audio.py --kbps 32          # 整批用 ffmpeg 重压到 32 kbit/s 单声道（不需要网）
python3 tools/make-edge-audio.py --voice en-AU-WilliamNeural   # 换男声
```

- 默认只做 `audio/list.json` 里列着的那些；已有且是有效 mp3 就跳过（断点续跑，中途停下再跑会接着做）。
- 每条失败自动重试 4 次（等待 2、4、8 秒）；4 个文件并行（`--jobs` 可调）。这 7,268 条在 `--jobs 6` 下约 1 小时（3,267 条题面用了 32 分钟）。
- `--rate`、`--pitch` 默认不动（`+0%`、`+0Hz`），要慢一点可传 `--rate=-5%`。
- 每写完一条 mp3，最后会把 `audio/list.json` 重写一遍：`voice` 记这次用的音色，`files` 只列
  `audio/` 里确实有 mp3 的 id。`--sample` 和 `--out` 指定的别处不碰 `list.json`。
- `--kbps N` 只跑时把 `audio/` 里全部 mp3 再压到 N kbit/s（24 kHz 单声道，ffmpeg 的 libmp3lame），
  和 `--all` 一起跑就是在生成之后压；压完照样重写 `list.json`。压到 32 kbit/s 时最短的 mp3 会小于 10,000 字节，
  要改 `test/audio.test.js` 和 `tools/offline-check.js` 的最小字节数。
- 旧的 `middle` 字段（旧 Qwen 录音的音高/语速统计）已经删掉，代码和测试都不读它。
- 脚本不播声音，不联网干跑时不需要网络。

## 网页怎么接的 mp3

- `app.js` 一行：`const clipFile = id => \`audio/${id}.mp3\`;` —— 网页唯一写死扩展名的地方；
  `fetchClip` / `playClips` / `readAloud` / 家长页算 URL 都走它。
- `app.js` 的 `playClips(ids)` 放一个录音，或按顺序放几个：
  - 单词、听写句、小课台词：一个文件，`readAloud({ kind: 'word' | 'dict' | 'lesson', id })` 直接放；
  - 听力短文：`storyClips(id)` 给出 `listen-story-<id>-1…N`，一句一句放，句间停 350 ms（和系统声音一样）；
  - 朗读示范的一行：`read-aloud-more.js` 的 `sayLine(piece, line, text)` 放 `listen-read-<id>-<行>`，
    按词长估着点亮单词；
  - 小课（六组、数学、英文/阅读/写作）打开时 `lessons.js` 就 `fetchClip` 全部台词；播放走 `readAloud({ kind: 'lesson' })`。
- 放不出来、5 秒没响或取不到文件 → `readBySystem(q, from)` 用 iPad 系统声音兜底，从出错的那一句接着念。
  原来的系统声音读法一行没改。
- 阅读题和语言题的 **Hear it**（`english.js` 的 `HEAR_IT`，画在 `askView`、`languageView`、`typedView`、`textFixView`）：
  只在点的时候放，不自己播。语言题只在还没作答那一步（`ask`）画这个按钮，写完字、改错、对完答案的几步不画（那几步页面上本来就没有题面，也不把书写框挤窄）；
  阅读题的按钮一直在题面旁边。`app.js` 的 `askSaid(q)` 给出题面文字（阅读取 `readQuestion(q).text`，语言取 `q.text`），
  `readAsk(q)` 用 `ASK_CLIPS.idOf` 得到 `ask-<哈希>`，交给 `playClips([id])`；放不出来或取不到，用系统声音读
  `ASK_CLIPS.clean(text)`。`actions.hear()` 先走 `readAsk`，不是这两种题才回到原来的 `say`。`fetchClips()` 会提前取
  接下来几题的题面录音。检查脚本里的点击和核对见 `tools/browser-check.js` 的 `readingDay` 和 `languageDay`。
- 只有每日练习（`index.html`）里的阅读题和语言题加了 Hear it：阅读样子页 `reading.html`、语言样子页 `language.html`、
  每月小考 `exam.html` 都没有接；语言题写到字母（`lettersView`）和改错（`fixView`）那两步也没有题面按钮；
  先口答再告诉大人的那一页（`reading-help.js` 的 tell）和「怎么答」的示范页同样没有。
- `sw.js` 的 `used()` 按请求存进 `ai-tutor-used`，扩展名无关；Range/206 的兜底 content-type 改成了 `audio/mpeg`。
- `parent-more.js` 的 `SOUND_MB` 是 `audio/` 实测总 MB（现在 203），`test/parent-asks.test.js` 会对。
- `offline.js` 的 `ROOM = 224e6`（203 MB 录音 + 留给手写练习的空间），空间不够时后台自动存录音会先停。
- 检查脚本里本地静态服务器的 MIME 表和文件名：`tools/offline-check.js`、`tools/browser-check.js`、
  `tools/maths-lessons-check.js`、`tools/read-aloud-check.js`。`tools/read-aloud-check.js` 的朗读示范现在检查放录音的那一下（`hushed.played`），不再数 `speechSynthesis`。

## 加新的词、句子或小课台词

1. 在 `words.js` / `words-2.js` / `dictation-2.js` 加词或句子，或在六组 `lesson*.js` 的 `*_LINES`、`lesson-maths*.js`、
   `lesson-english*.js` / `lesson-reading.js` / `lesson-writing.js` 的 `lines` 里加台词/改文字；
2. `python3 tools/make-edge-audio.py --dry-run --all` 看新条目在不在清单里，然后 `--force <id>` 或直接跑一遍；
3. `audio/list.json` 会自动多出新 id；跑 `node --test`，`test/audio.test.js` 会核对文字、文件一一对应和各组条数。

要新加朗读示范或听力短文：直接改 `read-aloud-data.js` / `listening*.js`，名字由 `tools/listen-lines.js` 自动排出来
（改完跑 `node tools/to-record.js` 更新 `docs/to-record.md`），再按上面 2–3 跑。
改了阅读题的文字（`reading-data*.js`、`reading-short.js`、`reading-more.js`、`reading-again.js`、`start.js`）或语言题的
题面（`language*.js` 的 `text`/`ask` 或字库）：`tools/ask-lines.js` 会列出新的题面，旧文字的 `ask-*.mp3` 不再被列，
重跑 `python3 tools/make-edge-audio.py --all` 生成新文件、重写 `list.json`；旧的 `ask-*.mp3` 要自己删掉（`list.json`
里没有的不会再列），然后跑 `node --test`——`test/audio.test.js` 会核对 7,268 这个数和每个 `ask-` 名字等于文字哈希。
要新加一整组小课（像这轮加的数学、英文、朗读示范、听力、题面）：把它的来源加进 `tools/make-edge-audio.py` 的 `NODE`
表达式、`load_texts()` 的种类名，`test/audio.test.js` 的 `MATHS` / `ENGLISH` / `LISTEN_LINES` / `ASK` 和条数，以及网页的播放路径；
`audio/` 会变大，先量 MB，同步 `SOUND_MB`、`ROOM`、测试里的上限（现在是 210 MB，203 MB 实测）。要压到 32 kbit/s 就跑 `--kbps 32`。

## 盘点：固定文字一共多少

| 组 | 来源 | 条数 | 录音 |
|---|---|---:|---|
| 拼写单词 | `words.js` 100 + `words-2.js` 541 | 641 | 都有 |
| 听写句（念两遍） | `words.js` 40 + `dictation-2.js` 80 | 120 | 都有 |
| 六组小课台词 | `lesson.js`、`lesson-bar/share/place/times/pay.js` | 259 | 都有 |
| 数学小课台词 | `lesson-maths*.js` 23 节 | 952 | 都有 |
| 英文/阅读/写作小课台词 | `lesson-english*.js`、`lesson-reading.js`、`lesson-writing.js` 20 节 | 746 | 都有 |
| 朗读示范 | `read-aloud-data.js` 36 篇 | 319 | 都有 |
| 听力短文 | `listening*.js` 83 篇 | 964 | 都有 |
| 题面（阅读、语言） | `reading-data*.js`、`reading-short.js`、`reading-more.js`、`reading-again.js`、`start.js`；`language*.js` | 3,267 | 都有（`ask-<哈希>`） |
| **合计固定文字** | | **7,268** | 全都有录音，约 203 MB |

还没有录音：阅读短文的正文 229 篇（约 3,336 句）、语言题里的句子和选项，以及运行时现拼的数学题、语法词汇题、写作题和整页朗读，继续用系统声音。
