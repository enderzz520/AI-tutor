# AI-tutor

给孩子在家用的练习网页：iPad 出题，孩子在小白板上写。第一次先摸底，之后每周约 3 次，每次最多 15 分钟。只做数学和英文。设计和复习规则见 [docs/plan.md](docs/plan.md)。

## 在 iPad 上用

1. 用 Safari 打开 https://enderzz520.github.io/AI-tutor/ 。
2. 每台 iPad 各记各的，一个孩子固定用一台。
3. 不要添加到主屏幕。主屏幕图标的记录和 Safari 是分开的，会接不上。
4. 每周在家长页点一次「复制备份」，存到备忘录。清除 Safari 的网站数据，记录就没了。

进入家长页：在开始页按住右下角的 Grown-ups 按钮 3 秒。

在 Mac 上改完代码想先看一眼，双击 `index.html` 就能打开。到拼写和听写时会出声朗读。

## 文件

- `words.js`：拼写词、例句和听写句子
- `questions.js`：算术题和思考题的生成
- `core.js`：摸底、复习规则、备份
- `app.js`、`style.css`、`index.html`：界面
- `fonts/`：Edu SA Beginner 字体和它的许可（SIL Open Font License 1.1）

## 测试

需要 Node 22。

```sh
node --test
```

浏览器检查要用 Playwright，它不在本仓库里，需要另找一个文件夹安装。检查全程静音，会更新 `docs/screenshots/`：

```sh
mkdir -p /tmp/pw && (cd /tmp/pw && npm init -y && npm i playwright && npx playwright install webkit chromium)
NODE_PATH=/tmp/pw/node_modules node tools/browser-check.js
```
