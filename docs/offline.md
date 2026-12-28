# 没有网也能用

有网时打开过一次，以后没有网也能打开、做题。写作、小考、星图和 Clock 也一样。没听过的录音没有网时放不出来，网页改用 iPad 自带的声音。

## 怎么做到的

- `sw.js` 在后台把整个网站存一套在 iPad 上（约 6 MB，不含录音）。录音听到哪个存哪个。
- **没有版本号要改。** 每次打开网页，它都去问服务器，把全部文件拿一遍（没变的不会重新下载），再逐个比内容。10 分钟里最多问一次。
- 新的一套**全部到齐**才算数，下次打开网页时整套换上。缺一个就还用旧的，所以不会新旧混用。
- 网页开着不关也会换：回到首页闲着的时候自己换。做题做到一半不会换。
- GitHub Pages 同一次发布的文件，日期都一样。日期不一样，说明新版本还没发完，等 10 分钟后再看到同样的一套才收。
- 练习记录在 localStorage，手写在 IndexedDB。`sw.js` 都不碰。

`offline.js` 负责登记和换新，`manifest.webmanifest` 和 `art/icon-*.png` 是主屏幕图标。

## 加文件时要做的

- 新的脚本和样式：写进 `index.html` 就行，会自己找到。
- 新的页面：加进 `sw.js` 的 `PAGES`。
- 新的图片：加进 `sw.js` 的 `PICTURES`。漏了的话 `test/offline.test.js` 会失败，并说出是哪一张。

## 出了问题怎么退回

从轻到重：

1. **只有一台 iPad 不对**：在网址后面加 `?fresh` 打开一次。存的网页文件全部扔掉，重新拿最新的。练习记录还在。
2. **新版本坏了**：在 GitHub 上把那次改动退回（`git revert`），照常发布。iPad 联网打开第一次还是坏的，它在后台拿好；第二次打开就是好的。网页脚本坏了也不影响，因为换新是 `sw.js` 自己做的。
3. **这个办法本身有问题**：把 `sw.js` 里的 `const OFF = false;` 改成 `true`，发布。每台 iPad 下次联网打开时，会扔掉存的文件、停掉后台，以后和从前一样直接从网上打开。

**不要直接删掉 `sw.js`。** 要停用，用第 3 条。

## 检查

```sh
node --test test/offline.test.js
NODE_PATH=/tmp/pw/node_modules node tools/offline-check.js webkit     # 再跑一次 chromium
NODE_PATH=/tmp/pw/node_modules node tools/offline-check.js webkit 3   # 只跑一部分，1 到 5
```

它在 `/AI-tutor/` 这个子目录下试：第一次打开、第二次打开、没有网、开着旧网页时发了新版本、下载到一半没网、服务器上新旧混着、坏版本和修好、`?fresh`、`OFF`。

检查用的浏览器把东西存在硬盘上，和 iPad 一样。无痕窗口只放在内存里，WebKit 换后台程序时会清掉，那样测不准。
