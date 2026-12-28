# 知识点星图的数据

- `map.js`：347 个知识点（数学 Foundation 到 Year 4，英文 Foundation 到 Year 3）和 631 条先后关系。由 `tools/make-map.py` 生成，不要手改。
- `map-zh.json`：中文说明、「怎样算会了」和每条关系的中文原因，按知识点编号对应。手写，可以直接改，改完重新运行脚本。

## 出处

Marble Skill Taxonomy (v1) · © Generative Spark, Inc. (Marble) · https://withmarble.com · licensed under ODbL 1.0 (database) and CC BY-SA 4.0 (content).

原始数据：https://github.com/withmarbleapp/os-taxonomy ，固定用提交 `d0e68328407b5c60a45f1e40bc0ef3a4e601284e`。

## 我们改了什么

- 只留下对得上澳洲课纲第 9 版 Foundation 到 Year 3 的数学和英文知识点，再加上它们必须先会、而课纲没有直接对应的。
- 数学再加上对得上 Year 4（AC9M4…）的 35 个，和它们必须先会的 2 个，都放在 Year 4 这一层。原来 310 个点和 558 条关系一条没动；让前面年级等 Year 4 的关系不收。网页早就在练、有自己先后的 3 个 Year 4 的点不收。
- 删掉、新加或改了一些先后关系。每一条和原因都写在 `tools/make-map.py` 的 `CHANGES` 里。
- 名字和用词改成澳洲的说法和拼法，区分了重名的知识点。
- 加了中文。

## 许可

`map.js` 和 `map-zh.json` 是在上面的数据上改出来的，同样以 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)（数据库）和 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)（内容）公开。这两个许可只管这两份数据，不管本仓库的代码、图片、录音和其他文件。

This database is a modified version of the Marble Skill Taxonomy (v1). It is made available under the Open Database License (ODbL) 1.0, and its contents under CC BY-SA 4.0. These licences apply to `map.js` and `map-zh.json` only.

## 澳洲课纲

只用了课纲编号和年级，没有收课纲条目的原文。

© Australian Curriculum, Assessment and Reporting Authority (ACARA) 2009 to present, unless otherwise indicated. This material was downloaded from the ACARA website (https://www.australiancurriculum.edu.au/) (accessed 20 October 2026) and was modified: here only the content description codes and year levels are used. The material is licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). ACARA does not endorse any product that uses ACARA material or make any representations as to the quality of such products. Any product that uses material published on this website should not be taken to be affiliated with ACARA or have the sponsorship or approval of ACARA. It is up to each person to make their own assessment of the product.
