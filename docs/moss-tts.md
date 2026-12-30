# MOSS-TTS-2.0 离线语音：盘点、价格与接入

这份文档只做两件事：把「现在网页里的朗读是怎么来的」盘清楚，以及为「离线用 MOSS-TTS-2.0 预生成音频」准备好脚本和接入清单。
脚本是 `tools/make-moss-audio.py`，这轮**没有调用过接口、没有花过钱、没有生成任何音频，也还没有 key**（`MOSS_API_KEY` 等注册）。

一句话结论：

- 网页里能预生成的**固定文字**一共 **3,811 条 / 212,885 个发送字符（含 `[pause]` 标记，21.29 万字）**，pro 和 flash 官方同价，**全量重生成一次约 ¥4.26**。
- 现在**已经有录音、孩子最常听到**的是 399 个文件（2.60 万字），**只换这部分约 ¥0.52**。
- 剩下的数学题、语法题、整页朗读是运行时用数据现拼的，**没法整批预生成**，只能继续用 iPad 系统声音兜底。

---

## 一、现在朗读是怎么做的

### 1.1 两条路

| 路 | 什么时候用 | 在哪里 |
|---|---|---|
| **① 录音文件**（`audio/*.m4a`） | 已经有录音的单词、听写句、六组小课台词 | `app.js` 的 `readAloud()`、`fetchClip()`、`player` |
| **② iPad 系统声音**（`speechSynthesis`） | 没有录音的词/句、听力故事、朗读示范、小课（数学/英文/阅读/写作）、每题的「Hear it」、整页朗读 | `app.js` 的 `say()`、`readBySystem()`，`use.js` 的 `hearLine()`，`child-help.js` 的 `hearPage()` |

### 1.2 录音那条路的流程

1. `audio/list.json` 是录音的台账：`voice: "teacher"`（旧音色名）、`middle`（音高/语速统计）、`files` 是 **`文件名 id → 文字`** 的映射（**里面没有扩展名**）。一共 399 条。
2. `app.js:121` `const clipFile = id => \`audio/${id}.m4a\`` —— 扩展名只写在这一行。
3. `fetchClip(id)`（`app.js:122`）把文件下载成 blob，缓存在 `clips` 里；`fetchClips()`（`app.js:131`）在进入一题时提前把后面几题的「单词/听写」录音拉下来。
4. `readAloud(q)`（`app.js:135`）：
   - 有录音的 `word` / `dict` / `lesson`：先放录音；文件取不到、5 秒没播起来或 `player.onerror` → `giveUp()` → **回退到 `readBySystem(q)`**（系统声音）。
   - `hear`（听力故事）和「没有录音的单词」总是走系统声音。
   - 测试驱动（`navigator.webdriver`）时不出声。
5. 离线：`sw.js` 的 `used()`（`sw.js:83`）把 `audio/` 下每次请求过的文件存进 `ai-tutor-used` 缓存（支持 Range/206，Safari 需要）；`offline.js` 在开着网页时后台一个个存；家长页「所有录音存好」那一块（`parent-more.js:76` 起）用 `list.json` 的 id + `clipFile(id)` 算出全部 URL，缺的才下，旁边写着 `SOUND_MB = 15`（`parent-more.js:79`）。
6. 生成录音的老脚本是 `tools/make-audio.py`：本地 Qwen3-TTS「温暖老师」音色 + 拼接 + Whisper 校验，输出 24 kHz 单声道 **AAC in m4a**（64 kbit/s，`place-/times-/pay-/listen-` 前缀 48 kbit/s），写完把 `files` 回写进 `list.json`，并删掉 `audio/` 里不在文字表里的 `*.m4a`。

### 1.3 哪些是固定录好的，哪些是运行时现念的

**固定、可预生成**（文字来自 `words.js` / `words-2.js` / `dictation-2.js` / 小课文件，名字和文字一一对应）：

- 拼写词（单词 → 例句 → 单词），现有 100 个已录，541 个没录；
- 听写句，现有 40 句已录（念两遍），80 句没录；
- 已录的六组小课台词：`lesson.js`、`lesson-bar.js`、`lesson-share.js`、`lesson-place.js`、`lesson-times.js`、`lesson-pay.js`，259 句；
- 没录但也是固定台词：数学小课 19 节 766 句（`lesson-maths*.js`）、英文/阅读/写作小课 20 节 742 句（`lesson-english*.js`、`lesson-reading.js`、`lesson-writing.js`）、朗读示范 319 行（`read-aloud-data.js`）、听力短文 964 句（`listening*.js`，`tools/listen-lines.js` 已经按命名规则拆好）。

**运行时现拼、不能整批预生成**：

- **数学题**：`questions.js`、`maths-*.js`、`challenge*.js`、`quick-sums.js` 等生成器随机出数字，题干和「Hear it」的话（`use.js:74` `hearLine(q)`）每次不一样；195 个数学知识点，数字组合不计其数。
- **语法/词汇题**：`language-data*.js`、`language-more*.js`、`language-words.js`、`language-texts.js` 一共约 4,233 条字符串（约 27.5 万字符）的固定句子池，但每题抽哪句、选项顺序、题干指令是运行时拼的。
- **阅读理解的「Hear it / Read with me」**：`reading-help.js` 把短文按句读（`say(items)`，一句一句亮）；短文本身有 229 篇 3,336 句（`reading-data*.js` 151 + 小考 18 + 短读 60），题面 974 题。可以按句子录，但要改成播文件，改动比单词大。
- **写作**：题目、范文、检查提示（`writing*.js`）。
- **整页朗读**：`child-help.js:52` `hearPage()` 把当前页面 DOM 的文字拼成一段，读到哪由页面决定。
- **家长页、星图的中文**：只显示，不朗读。

### 1.4 文件格式和命名规则

- 格式：24 kHz 单声道 **AAC / m4a**（`ftyp` 头），64 kbit/s（`place-`、`times-`、`pay-`、`listen-` 前缀 48 kbit/s），全部 399 个加 `list.json` 共约 16 MB。
- 命名：**`audio/<id>.m4a`，一个 id 对应 `list.json.files` 里的一个键**：
  - 单词 = 词本身，如 `cake.m4a`（内容：「Cake. We put six candles on the cake. Cake.」）；
  - 听写句 = 句子的 id，如 `a5.m4a`、`c3.m4a`（内容：整句念两遍）；
  - 小课台词 = `<小课前缀>-<行名>`，如 `lesson-watch-0.m4a`、`bar-right.m4a`、`share-end-soon.m4a`、`place-alone.m4a`、`times-right.m4a`、`pay-end.m4a`。
- 文字来源同一个键：`words.js` 的 `WORDS[word] = [word, sentence]`、`SENTENCES` 的 `{id, text}`、六组 `*_LINES`。`test/audio.test.js` 断言 `list.json.files` 与这三处**完全相等**，且 `audio/` 里只有这些 `id + '.m4a'` 和 `list.json`。

---

## 二、需要朗读的全部文字

数字由 `python3 tools/make-moss-audio.py --dry-run` / `--dry-run --all` 和本仓库数据直接数出来（2026-12-30，main `1cc0f8c` 之上）。
「发送字符」= 真正发给 TTS 的 `input` 长度（单词/听写句里的 `[pause 0.8s]`、`[pause 1.85s]` 标记也算字符，**计费按这个**）；「纯文字」=不含标记。

| # | 组 | 来源 | 条数 | 英文词数 | 纯文字字符 | 发送字符 | 现在状态 |
|---|---|---|---:|---:|---:|---:|---|
| 1 | 拼写单词（已录） | `words.js` 100 词 | 100 | 830 | 4,492 | 7,092 | 有录音，网页在放 |
| 2 | 拼写单词（未录） | `words-2.js` + `words.js` 其余 | 541 | 5,787 | 30,784 | 44,850 | iPad 系统声音 |
| 3 | 听写句（已录，念两遍） | `words.js` 40 句 | 40 | 508 | 2,398 | 2,958 | 有录音 |
| 4 | 听写句（未录，念两遍） | `dictation-2.js` 80 句 | 80 | 476（单遍） | 2,306（单遍） | 5,812 | iPad 系统声音 |
| 5 | 小课台词（已录，6 组） | `lesson*.js` 六组 | 259 | 3,205 | 15,997 | 15,997 | 有录音 |
| 6 | 数学小课台词 | `lesson-maths*.js` 19 节 | 766 | 9,495 | 46,284 | 46,284 | iPad 系统声音 |
| 7 | 英文/阅读/写作小课台词 | 20 节（13+4+3） | 742 | 8,668 | 41,895 | 41,895 | iPad 系统声音 |
| 8 | 朗读示范（Read aloud） | `read-aloud-data.js` 36 篇 | 319 | 2,377 | 11,544 | 11,544 | iPad 系统声音 |
| 9 | 听力短文（Listen） | `listening*.js` 83 篇 | 964 | 7,481 | 36,453 | 36,453 | iPad 系统声音 |
| | **小计：固定台词，可预生成** | | **3,811** | **38,827** | **192,153** | **212,885** | 其中只有 399 条有录音 |
| 10 | 阅读短文（孩子读；Hear it/Read with me 用系统声） | `reading-data*.js` 151 + 小考 18 + 短读 60 | 229 篇 / 3,336 句 | 40,204 | 158,391 | — | 系统声音，按句播，要另做 |
| 11 | 阅读理解题面 | 同上 974 题 | 974 | 10,802 | 53,568 | — | 系统声音，运行时拼 |
| | **小计：阅读部分，可预生成但改动大** | | **5,014 项** | | **404,112** | | |
| 12 | 数学题 / 语法词汇题 / 写作题 / 整页朗读 | 生成器随机拼 | 不能枚举 | — | 语法词库约 27.5 万字符 | — | **不能预生成**，保留系统声音 |
| 13 | 中文讲解（不朗读，只显示） | `listen-check.js` 的 `HARD_HINTS` 发音小贴士 | 105 | — | 1,424 汉字 | — | 不在朗读范围 |

说明：

- 第 4 行的听写句是**念两遍**（旧录音在 `make-audio.py` 里拼两遍、中间停 1.85 s），所以两遍的发送字符是 5,812，纯文字两遍是 4,612。
- 第 1、2 行一个单词文件念「词. 例句. 词.」，旧录音在中间拼 0.8 s 静音；MOSS 用 2.0 支持的 `[pause 0.8s]` 写在 `input` 里，所以多了 26 个字符/条。
- 第 6、7 行的条数就是 `docs/lesson-lines.md`（766 句）和 `docs/english-lesson-lines.md`（742 句）的数。
- 表格小计「192,153」是纯文字（听写按单遍算），把听写第二遍也算上是 194,459；「发送字符」是脚本 `--all --dry-run` 的真实合计 212,885。

---

## 三、价格

官方定价（2026-12-30 查 `https://platform.moss.cn/en/pricing` 和模型页）：**`moss-tts-2.0-pro-preview` 和 `moss-tts-2.0-flash-preview` 都是 ¥0.20 / 万输入字符**（4 credits / 10K characters），按实际输入字符计费，两个模型同价。所以 pro 和 flash 的估算金额完全一样，只是 flash 更快、pro 音质/韵律更好（官方榜 pro 在 Artificial Analysis TTS Arena 排名靠前）。

计费按发给接口的 `input` 字符（含 `[pause …]` 标记）。

| 方案 | 条数 | 发送字符（万字） | pro 全量一次 | flash 全量一次 |
|---|---:|---:|---:|---:|
| **只换现在有录音的 399 个**（孩子现在最常听到的单词/听写/六组小课，纯文字 22,887 字） | 399 | 2.60 | **¥0.52**（纯文字口径 ¥0.46） | **¥0.52** |
| 再加 541 个新单词 + 80 句听写（系统声音在念、每天都会听到的） | 1,020 | 7.67 | **¥1.53** | **¥1.53** |
| 全部固定台词（`--all`，表格第 1–9 组） | 3,811 | 21.29 | **¥4.26** | **¥4.26** |
| 再加阅读短文和题面（第 1–11 组） | 5,014 | 40.4 | **¥8.08** | **¥8.08** |
| 试听 `--sample 10` | 10 | 0.068 | **¥0.014** | ¥0.014 |

（数学题/语法题/写作题/整页朗读不可枚举，没算进去。）

其他和费用有关的官方限制：70 次/分钟、并发 4、30,000 次/天 —— 3,811 条全量跑也远没到日限；脚本默认每条间隔 0.9 s（≈66 次/分钟）就压在 70 次/分钟以内。全量 3,811 条约 1 小时左右（取决于响应速度），可断点续跑。

---

## 四、脚本 `tools/make-moss-audio.py`

只用 Python 3 标准库 + 本机 node（读文字，和 `tools/make-audio.py` 同一个来源）。**不 pip install**，不播声音。

### 4.1 用法

```sh
cd <repo>

# 1) 干跑：列出会生成哪些文件、每条多少字、合计多少字、估算多少钱；不联网、不需要 key
python3 tools/make-moss-audio.py --dry-run

# 2) 试听 10 条：单词、听写句、小课台词各挑几条，写到 audio-samples/（绝不写进 audio/）
python3 tools/make-moss-audio.py --sample 10            # 干跑加 --dry-run 也行
python3 tools/make-moss-audio.py --sample 10 --model flash

# 3) 正式生成（默认写到 audio/，只补还缺的，已有就跳过）
export MOSS_API_KEY="..."              # 只从环境变量读，不写进任何文件
export MOSS_VOICE_ID="..."             # 或每次传 --voice <voice_id>
python3 tools/make-moss-audio.py

# 4) 其它
python3 tools/make-moss-audio.py --all --dry-run        # 看全部 3,811 条固定台词（不加 --out 时写 audio-moss/，不碰 audio/）
python3 tools/make-moss-audio.py --force cake a5        # 重生成指定文件，哪怕已经存在
python3 tools/make-moss-audio.py --out /tmp/moss-try --sample 10
```

参数：`--dry-run`、`--sample N`、`--force`、`--model pro|flash`（默认 pro）、`--voice <voice_id>`（默认 `$MOSS_VOICE_ID`）、`--language`（默认 `English`）、`--out DIR`（默认：`audio/`；`--sample` 时 `audio-samples/`；`--all` 时 `audio-moss/`）、`--retries`（默认 3）、`--delay`（默认 0.9 s）、`--timeout`（默认 120 s）、位置参数可指定文件名。

行为：

- **文字与命名**：和 `tools/make-audio.py` 一致——默认只做 `audio/list.json` 里那 399 条（已录的 100 词 + 40 听写 + 259 小课台词），文件名 `<id>.mp3`，`id` 不变，所以网页只要把扩展名从 `.m4a` 换成 `.mp3` 就能放（见第五节）。
- **一个文件一个请求**：单词发 `Cake. [pause 0.8s] We put six candles on the cake. [pause 0.8s] Cake.`；听写句发 `句子 [pause 1.85s] 句子`；小课台词原样一条。
- **断点续跑**：输出文件已存在且非空就跳过（打印 `N already there and skipped`），中途失败停下后再跑会从没做的接着做；`--force` 才重做。写文件是先写 `.part` 再改名，不会留下半个文件。
- **重试**：网络错误、429、5xx 指数退避重试（默认 3 次）；400/401/403/404 直接停，打印服务端原文，比如 key 不对、`voice_id` 不存在（`voice_not_found`）。
- **打印**：每条生成完打印 `i/n 名字.mp3 字数 KB 类型`；最后打印总条数、总字数、估算费用。
- **key**：只读 `MOSS_API_KEY` 环境变量，不打印、不写文件；`--dry-run` 不需要 key。

### 4.2 请求格式（按官方文档）

```http
POST https://api.mosi.cn/v1/audio/speech
Authorization: Bearer $MOSS_API_KEY
Content-Type: application/json

{"model": "moss-tts-2.0-pro-preview", "input": "...", "voice_id": "<voice_id>", "language": "English", "response_format": "mp3"}
```

- **注意字段名**：任务说明里写的是 OpenAI 兼容的 `voice`，但官方接口参考（`https://platform.moss.cn/en/docs/reference/speech`）里只有 `voice_id`（必填，取 `GET /v1/audio/voices/public` 或控制台音色卡上的 UUID），没有 `voice`。脚本按官方文档发 `voice_id`；命令行参数仍叫 `--voice`。注册好 key 后先用 `--sample 2` 验证一次，若真报参数错再调（只改 `request_speech` 里那一个键）。
- `language: "English"`：官方建议 pro 明确指定；flash 不传会自动识别。
- `response_format: "mp3"`，非流式，直接返回音频二进制；`delivery_method` 默认就是 `audio`。
- `[pause Ns]`（0.1–10 s）是 2.0 正式支持的语法。
- 脚本没有并发、没有流式、没有 `expected_duration_sec`（pro 不支持），按顺序一条条发。

### 4.3 安全

- key 只在环境变量里；脚本不写任何含 key 的文件，也不打印它。
- 仓库是公开的：脚本只读仓库里已有的英文/中文文字，不引入姓名、学校、住址、邮箱。
- 生成的音频（`audio-samples/`、`audio-moss/`、以及之后的 `audio/*.mp3`）这轮**没有生成、也没有提交**；真正生成 mp3 时请确认要不要进 git（现在 `audio/` 是提交进仓库的，约 16 MB，换成 mp3 后体积和质量要实测再定）。

---

## 五、接入：换成 mp3 要改哪些地方

现状：`audio/` 里是 `.m4a`，扩展名写死在 `app.js:121`，`list.json` 只存 id 不存扩展名。换 `.mp3` 的**最小改动清单**如下（能少改就少改；旧录音保留，系统声音兜底不动）。

### 5.1 必改（不改就跑不起来 / 测试不过）

| 文件:行 | 现在 | 改成 | 原因 |
|---|---|---|---|
| `app.js:121` | `const clipFile = id => \`audio/${id}.m4a\`;` | `...audio/${id}.mp3\`` | 网页唯一写死扩展名的地方；`fetchClip`、`readAloud`、家长页算 URL 全都走它 |
| `test/audio.test.js:23` | `[...Object.keys(want).map(id => id + '.m4a'), 'list.json']` | `'.mp3'` | 断言 `audio/` 目录里只有这些文件 |
| `test/audio.test.js:26–28` | `filter(f => f.endsWith('.m4a'))`、`f.toString('latin1', 4, 8) === 'ftyp'`、≤ 16 MB | `.mp3`；MP3 魔数（头 3 字节 `ID3`，或前两字节 `FF FB/F3/F2`）；上限按新体积重定 | m4a 的 `ftyp` 检查对 mp3 不成立；大小上限也要跟着真实体积调 |
| `parent-more.js:79` | `const SOUND_MB = 15;` | 改成实测 `audio/` 总 MB（取整，误差 1.5 MB 内） | `test/parent-asks.test.js:77–80` 断言 `SOUND_MB` 和 `audio/` 实际总大小差 ≤ 1.5 MB；家长页文案也用它 |
| `audio/` 里的旧 `*.m4a` | 和 mp3 同目录 | **移出 `audio/`**（如 `audio-teacher/`，或先只用 `audio-samples/` 试听） | `test/audio.test.js` 断言 `readdirSync(audio/)` 恰好是「id 列表 + list.json」，两种扩展名并存必挂；`SOUND_MB` 和总大小也会翻倍 |

### 5.2 断网检查 `tools/offline-check.js`（属于必改：它按扩展名给 MIME 并数文件）

| 行 | 改什么 |
|---|---|
| `tools/offline-check.js:5` | `types` 加 `'.mp3': 'audio/mpeg'`（本地静态服务器靠它给 content-type，否则 Safari 可能不播） |
| `tools/offline-check.js:53, 58` | `fetch('audio/cake.m4a')` 两处 → `audio/cake.mp3` |
| `tools/offline-check.js:68, 72, 77` | `.endsWith('.m4a')` 三处 → `.mp3`（缓存计数、读目录、计数） |

### 5.3 浏览器检查 `tools/browser-check.js`（跑浏览器检查时才需要，但不是 `node --test` 的一部分）

| 行 | 改什么 |
|---|---|
| `tools/browser-check.js:25` | `RECORDINGS` 过滤 `.m4a` → `.mp3` |
| `tools/browser-check.js:26` | `types` 加 `'.mp3': 'audio/mpeg'` |
| `tools/browser-check.js:111` | `path.basename(x, '.m4a')` 两处 → `'.mp3'` |
| `tools/browser-check.js:1139` | `['c3.m4a', 'neighbour.m4a', 'right.m4a']` → `.mp3` |
| 另一个本地静态服务器 `tools/maths-lessons-check.js:6`、`tools/read-aloud-check.js:5` | MIME 表各加 `'.mp3': 'audio/mpeg'`（它们现在不用音频文件，顺手加即可） |

### 5.4 不用改的（确认过）

| 地方 | 为什么不用改 |
|---|---|
| `audio/list.json` | `files` 只存 id，没扩展名；文字没变就不用重写。MOSS 脚本不写 `list.json`（旧的 `tools/make-audio.py` 才会写）。注意旧脚本里 `voice: "teacher"` 还在，两套并存时别让旧脚本再跑一遍覆盖 |
| `sw.js` | ① 音频**不在**安装包预缓存里（`PICTURES`/`PAGES` 都不含 `audio/`），第一次播时才走 `used()` 进 `ai-tutor-used`；② `sw.js:96` 的 `/^(audio\|art)\//` 路径判断不看扩展名；③ `sw.js:92` Range/206 里 `?? 'audio/mp4'` 只是兜底，真实响应带 `content-type: audio/mpeg` 并被缓存，可不动（想严谨可把兜底改成按扩展名或 `audio/mpeg`） |
| `offline.js` | 不写死扩展名，只用 `missingSounds()`（`parent-more.js:82`）和 `clipFile(id)`，自动跟着 `app.js:121` 走 |
| `parent-more.js` 的计数/空间逻辑 | `missingSounds()` 用 `list.json` 的 id + `clipFile(id)` 生成 URL，统计「存到第几个/共几个」不依赖扩展名；只有 `SOUND_MB` 文案常量要改（5.1 已列） |
| `test/offline.test.js:30` | 文件名的正则**已经**包含 `mp3`（`mp3\|m4a\|wav`），不用改 |
| `test/quiet.test.js`、`test/use.test.js` 等 | 不涉及音频扩展名 |
| iPad 系统声音兜底（`say()`、`readBySystem()`、`speechSynthesis` 相关的所有代码） | **不动**；没有录音的词、听力、题目提示照旧用系统声音 |

### 5.5 切换时另外两件事

1. **旧录音保留对比**：把旧 `audio/*.m4a` + `audio/list.json` 原样挪到 `audio-teacher/`（或 git 里另存一个 tag/分支），先只用 `audio-samples/` 的 10 条和旧 m4a 对比听完，再决定换。`audio/` 里只放一种扩展名。
2. **iPad 上的旧缓存**：`sw.js` 的 `ai-tutor-used` 用完整 URL 做 key，`audio/cake.m4a` 和 `audio/cake.mp3` 是两条缓存。切到 mp3 以后旧的 399 个 m4a 缓存会一直留在 `ai-tutor-used` 里占空间（约 16 MB），目前没有清理机制。切换后在一台 iPad 上做过「把声音都存到这台 iPad」的话，建议清一次站点数据（或之后给 `used()` 加一句「只留当前扩展名」的清理）。

### 5.6 体积要实测

旧的 m4a 是 64 kbit/s（部分 48 kbit/s），全部约 16 MB。MOSS mp3 的码率和体积还没实测（这轮没生成）。真生成 `--all` 或 399 条后先 `du -sh audio*`，再定 `SOUND_MB` 和 `test/audio.test.js` 的 16 MB 上限、以及要不要进 git。

---

## 六、这轮做过的验证

- `python3 tools/make-moss-audio.py --dry-run`：399 files / 26,047 字符 / ¥0.521（不联网）。
- `python3 tools/make-moss-audio.py --dry-run --all`：3,811 files / 212,885 字符 / ¥4.258。
- `python3 tools/make-moss-audio.py --dry-run --sample 10`：10 files / 680 字符 / ¥0.014，写 `audio-samples/`。
- 用一个本地假服务器（`MOSS_API_URL=http://127.0.0.1:<port>`，假 key，**没有连过 api.mosi.cn**）验证过：请求路径/头/字段（`model`、`input`、`voice_id`、`language`、`response_format`）、写文件、`--force`、断点续跑（第二次 `Nothing to do`）、500 重试 2 次后停并报错、缺 `MOSS_API_KEY` 时报错退出。
- `node --test`：见提交说明 / PR（本机已跑，全部通过）。
