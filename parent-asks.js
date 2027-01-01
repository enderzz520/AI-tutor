// The parent page only: for every kind of question, what it asks in Chinese and one thing to ask the child about this very question.
// One knowledge point has several kinds of questions ("half past 4, what time was it 3 hours ago?" and "where is the short hand?"), so one line for each point is not enough.
// One line for each kind: the English | what it asks | what to ask the child. # is a number, * is anything inside a sentence, ** anything at all, (a|b) is one of them. {1}, {2} … in the Chinese are what stood there, in Chinese when TELL knows it.
// The lines below a point (mt_…) are looked at first, then those below "any". The first one that fits counts. No line fits: the page says something that is always right (see of).
// A new kind of question needs a line here. test/parent-asks.test.js names those that have none.
if (typeof module !== 'undefined') Object.assign(globalThis, { PICTURES: require('./pictures.js') });

const QUESTION_WORDS = (() => {
  const TELL = Object.fromEntries(`half 一半|halves 一半|quarter 四分之一|quarters 四分之一|third 三分之一|thirds 三分之一|fifths 五分之一|sixths 六分之一|eighth 八分之一|eighths 八分之一|ninths 九分之一|tenths 十分之一|twelfths 十二分之一|three quarters 四分之三
    flowers 花|fish 鱼|stars 星星|shells 贝壳|apples 苹果|squares 方块|circles 圆|diamonds 菱形|cards 卡片|marbles 弹珠|stickers 贴纸|stamps 邮票|books 书|pencils 铅笔|beads 珠子|footy cards 球星卡|grapes 葡萄|blocks 积木|badges 徽章|muffins 松饼|crackers 饼干|strawberries 草莓|counters 圆片|bananas 香蕉|mangoes 芒果|dogs 狗|cats 猫|cricket 板球|soccer 足球|tennis 网球|netball 无挡板篮球|rabbits 兔子|birds 鸟
    puzzle 拼图|ball 球|book 书|cap 帽子|hat 帽子|kite 风筝|game 游戏|boat 小船|drum 鼓|cat 猫|apple 苹果|shell 贝壳|flower 花|star 星星|pencil 铅笔|crayon 蜡笔|ribbon 丝带|robot 机器人|notebook 本子
    pizza 比萨|cake 蛋糕|pie 派|loaf of bread 面包|butterfly 蝴蝶|ladybird 瓢虫|mask 面具|square 正方形|triangle 三角形|pentagon 五边形
    smallest 最小的|biggest 最大的|longest 最长的|shortest 最短的|highest 最高的|lowest 最低的|most 最多的|fewest 最少的|second most 第二多的|second fewest 第二少的|oldest 最早种的|youngest 最晚种的|second oldest 第二早种的|second youngest 第二晚种的|heaviest 最重的|lightest 最轻的|latest 最晚|earliest 最早|heavier 更重|lighter 更轻|taller 高|longer 长|more 多|fewer 少|least likely 最不可能|most likely 最有可能
    red 红色|blue 蓝色|green 绿色|yellow 黄色|likely 很可能|unlikely 不太可能|certain 一定会|impossible 不可能|best 最大|worst 最小|greater 大|less 小
    left 左|right 右|up 上|down 下|above 上面|below 下面|top 最上|middle 中间|bottom 最下|north 北|south 南|east 东|west 西|across 横|parallel 平行|perpendicular 垂直|vertical 竖直|horizontal 水平
    Monday 星期一|Tuesday 星期二|Wednesday 星期三|Thursday 星期四|Friday 星期五|Saturday 星期六|Sunday 星期日|January 1 月|February 2 月|March 3 月|April 4 月|May 5 月|June 6 月|July 7 月|August 8 月|September 9 月|October 10 月|November 11 月|December 12 月
    days 日子|pets 宠物|sports 运动|fruits 水果|hundred 整百|ten 整十|hundreds 百|tens 十|ones 一|faces 面|edges 棱|corners 尖角|first 最前面|last 最后面|comes first 最前面|comes last 最后面|quarter past 过一刻|quarter to 差一刻|half past 半|odd 单数|even 双数|starts with 开头
    lesson 课|show 演出|bus 公共汽车|walk 走路|swimming lesson 游泳课|film 电影|bus trip 坐车|soccer game 足球赛|puppet show 木偶戏|walk to the beach 走去海边|one 1|two 2|on 加|back 减|grams 克|kilograms 公斤|litres 升|metres 米|centimetres 厘米`.split(/[|\n]/).map(x => x.trim()).filter(Boolean).map(x => { const at = x.search(/ [^a-zA-Z ]/); return [x.slice(0, at), x.slice(at + 1)]; }));

  const LINES = {
    any: `
* is more than *. Which sentence says why|{1} 比 {2} 大，哪一句说出了为什么|「先看哪一位？它们各有几个？后面那一位为什么可以不看？」
In #, the # is worth more than the #. Which sentence says why|{1} 里的 {2} 比 {3} 值得多，哪一句说出了为什么|「{2} 站在哪一位？它代表多少？{3} 呢？」
* is closer to * than to *. Which sentence says why|{1} 离 {2} 更近，离 {3} 更远，哪一句说出了为什么|「从 {1} 走到 {2} 要几步？走到 {3} 要几步？」
* = * is true. Which sentence says why|{1} 和 {2} 一样多，哪一句说出了为什么|「等号左边算出来是多少？右边呢？」
* = *, so * = *. Which sentence says why|知道 {1} = {2}，就知道 {3} = {4}，哪一句说出了为什么|「先加了多少？又拿走了多少？那会回到哪里？」
* is the same as *. Which sentence says why|{1} 和 {2} 一样多，哪一句说出了为什么|「把圆片摆成几行几列，再转过来看，多了还是少了？」
(Two|Five) friends cannot share * marbles equally. Which sentence says why|几个小朋友平分 {2} 颗弹珠，分不匀，哪一句说出了为什么|「每人先分几颗？分完还剩几颗？够不够每人再拿一颗？」
One quarter of a * is less than one half of the same *. Which sentence says why|同一个{1}，四分之一比一半小，哪一句说出了为什么|「切成 4 份和切成 2 份，哪一种每份更小？为什么？」
At half past # the short hand is between # and #. Which sentence says why|{1} 点半，短针在 {2} 和 {3} 中间，哪一句说出了为什么|「整点时短针指哪里？过了半个小时，它走了多远？」
A bag has # * and # * marbles. * takes one without looking. It is more likely to be *. Which sentence says why|袋子里有 {1} 颗{2}弹珠、{3} 颗{4}弹珠，更可能摸到{6}的，哪一句说出了为什么|「哪一种颜色的弹珠多？多几颗？」
One # coin is worth more than # coins of #. Which sentence says why|一个 {1} 的硬币比 {2} 个 {3} 的硬币值钱，哪一句说出了为什么|「{2} 个 {3} 加起来是多少？和 {1} 比呢？」
It is *. Move the hands to show what time it was # (hour|hours) ago|往回推 {2} 个小时，把钟的针拨到那个时候|「“ago” 是往回还是往后？短针要往回走几格？长针动不动？」
It is * now. Move the hands to the time # (hour|hours) later|往后推 {2} 个小时，把钟的针拨到那个时候|「短针往前走几格？长针为什么还在原来的地方？」
It is * now. Move the hands to the time # minutes later|往后推 {2} 分钟，把钟的针拨到那个时候|「长针每走一个大格是几分钟？要走几格？短针要不要也动一点？」
The clock shows the time now. Move the hands *|看钟上现在的时间，再把针拨到过一会儿的时间|「现在几点？再过这么久，长针走到哪里？短针呢？」
Move the hands. Make the clock show *|把钟的针拨到题里说的时间|「长针先指到哪里？这时短针是正对着数字，还是在两个数字中间？」
* at the time on the clock. * Move the hands to show when it ends|从钟上的时间开始，加上用掉的时间，把针拨到结束的时候|「先走到整点要几分钟？还剩几分钟？」
Put these times in order. Start with the earliest|把几个时间从早到晚排好|「“to” 是还没到整点，“past” 是过了。哪一个最早？」
Each stick is 1 ten. What number do all the sticks make|一根是十，数出一共是多少|「十根合起来是多少？再多几根呢？」
The tags say *. Put the numbers in order. Start with the smallest|看标签上的数，从小到大排好|「先比哪一位？这一位一样的时候，再比哪一位？」
Put the numbers in order. Start with the (biggest|smallest)|把几个数排好，从{1}开始|「先比最左边的一位。一样的时候再比哪一位？」
Put the * in order. Start with the most|看图，把几样从多到少排好|「每一样是几个？先把数写在旁边，再排。」
Look at both scales. Put the three things in order. Start with the (heaviest|lightest)|看两台秤，把三样东西排好，从{1}开始|「哪一样在两台秤上都有？拿它去和另外两样比。」
Both scales are level. How many more cubes does the * weigh than the *?|两台秤都平了，{1}比{2}重几块方块|「每一样和几块方块一样重？两个数差多少？」
How many (days|hours|minutes|months) are there in *?|换算时间：一共是多少|「一份里有多少？有几份？」
Today is # *. * birthday is on # *. How many days is it until then|从今天数到生日，还有几天|「今天算不算？这个月还剩几天？下个月再走几天？」
Go from the * to the *. First go *, then go *. How many squares do you go *?|在地图上从{1}走到{2}，数往{5}走了几格|「先走的是哪一段？起点那一格不算，用手指走一遍。」
Start at the *. How many squares * is the *?|从{1}出发，往{2}数几格到{3}|「地图上哪边是北？起点那一格不算，走一步数一步。」
Go from the * to the *. You can go across, up or down, but not corner to corner. *|从{1}走到{2}，不能斜着走，最少走几格|「横着要走几格？竖着呢？加起来是多少？」
Every flat side of this object is called a face. *|数出这个立体图形有几个面|「下面画出来的每一块就是一个面。上面和底下的数进去了吗？」
Some of these objects have a curved side, so they can roll. *|数一数哪些东西能滚|「哪几个有弯的面？推一下，它会滚还是滑？」
* has # bags with # * in each. How many * altogether?|{2} 袋，每袋 {3} 个{4}，一共几个|「有几份？一份是几个？可以写成几乘几？」
* puts # * into # bags. Every bag gets the same number. *|{2} 个{3}平均装进 {4} 袋，每袋几个|「每袋先放一个，再放一个，放到没有为止。{4} 乘几是 {2}？」
There are # plates with # * on each plate. *|{1} 个盘子，每盘 {2} 个{3}，一共几个|「有几份？一份是几个？可以写成几乘几？」
# children share these # * so that everyone gets the same. *|{2} 个{3}平均分给 {1} 个孩子，每人几个|「一人先拿一个，还剩几个？{1} 乘几是 {2}？」
Put these # * into bags of #. How many bags do you need|{1} 个{2}，每袋装 {3} 个，要几个袋子|「圈出一袋，再圈一袋。一共圈了几个圈？」
** is the same as ? × #. What number goes in the place of the question mark|同一个数加了几次，写成乘法|「一共有几个 {2}？数一数，那就是几个 {2}。」
Take away # (hundred|hundreds|ten|tens) from these blocks. *|从积木里拿走 {1} 个{2}，还剩多少|「拿走的是哪一种积木？别的积木变了吗？」
This shape is cut into # equal parts. Each part is one *. How many * are coloured|平均分成 {1} 份，涂了颜色的有几份|「一共几份？每一份叫什么？涂了几份？」
These pizzas are the same size, and each one is cut into equal slices. Put them in order. Start with the * slices|一样大的比萨，切的块数不同，按一块的大小排好|「切得越多，一块是越大还是越小？为什么？」
The dashed line is a fold line, and only one half is drawn. *|只画了对称图形的一半，想出整个图形有几个涂色的方块|「另一半有几个？两半合起来呢？」
How many dollars are there altogether|把几个硬币或纸币的钱加起来，一共几元|「从最大的一个开始加。每一个是几元，不是一个算一元，对吗？」
* has # * and finds # more. *|有 {2} 个{3}，又找到 {4} 个，现在几个|「变多了还是变少了？从大的数往上数。」
* has # * and gives # away. *|有 {2} 个{3}，送掉 {4} 个，现在几个|「变多了还是变少了？从 {2} 往回数几个？」
# + # = ?|算出 {1} 加 {2}|「先加哪一位？加起来满 10 了没有，满了怎么办？」
# − # = ?|算出 {1} 减 {2}|「先减哪一位？够不够减，不够怎么办？」
# × # = ?|算出 {1} 乘 {2}|「{1} × {2} 是几个几？不记得的话，先想一个你会的，再加一份。」
# ÷ # = ?|算出 {1} 除以 {2}|「{2} 乘几是 {1}？」
* of # = ?|{2} 的{1}是多少|「{2} 平均分成几份？一份是几？」
# = # + ? + #|{1} 拆开来，缺的那一份是多少|「{1} 里有几个百、几个十、几个一？缺的是哪一种？」
Type the one that fits|从几个里面选一个合适的，打出来|「把每一个都放进空的地方念一遍，哪个合适？别的为什么不行？」
Type the opposite of “*”|打出和“{1}”意思相反的词|「“{1}”是什么意思？反过来怎么说？」
Type the word that means the same as “*”|打出和“{1}”意思差不多的词|「把“{1}”换成每个词念一遍，哪一句意思没有变？」
The underlined word is wrong. Type it|画线的词写错了，改对打出来|「把整句念一遍，这个词哪里不对？应该怎么写？」
The underlined word sounds right|画线的词听起来对，其实用错了词，要打出对的|「这个词是什么意思？放在这一句里说得通吗？」
Look at the top of the water. How many litres|看水面，里面有几升|「水面在哪条线上？每一小格是多少？」
听写：|听一个词，写下来。句子里空着的就是这个词|「这个词哪几个字母最难记？圈出来，盖住，再写一次。」
听写整句|听一句话，整句写下来|「写完念一遍：每个词都有吗？开头大写了吗？句末有没有标点？」
《*》Put *|读短文《{1}》，把几件事按先后排好|「哪一件最先发生？哪个词告诉你下一件是什么？」
《*》(What happened|What happens|What do you do|What does the child do|What did *) *first, next|读短文《{1}》，把几件事按先后排好|「哪一件最先？你是从哪一段看出来的？」
《*》(Which would be the best new title|Which headline)|读短文《{1}》，给它选一个新题目|「全篇都在讲什么？哪个题目只说了一小部分，哪个说到了全部？」
《*》Which is the best short version|读短文《{1}》，选出最能概括全文的一句|「哪一句漏了重要的事？哪一句多说了文章里没有的？」
《*》**(mostly about|really about|big idea|main thing|teach us|teach you|tell us?|text for?)|读短文《{1}》，说出它主要想讲什么|「用一句话告诉我，这篇在讲什么？」
《*》**(mean here|really mean|mean by|What is a “|does he mean|does she mean|mean?)|读短文《{1}》，说出一个词或一句话在这里的意思|「盖住这个词，放个什么词进去还通？前后哪一句告诉你的？」
《*》**(feel|cross with|not mind|scared)|读短文《{1}》，说出人物的心情|「他心里怎么样？是哪个动作或哪句话告诉你的？」
《*》**(Where should it go|should it go|Which part|In which part|Where does the writer|What is the part)|读短文《{1}》，看清哪一段讲什么|「每一段各讲什么？这句话和哪一段说的是同一件事？」
《*》**(Look at the table|Look at the picture|only from the picture)|读短文《{1}》，在图或表里找答案|「该看哪一行、哪一格？用手指给我看。」
《*》**(the same about|different|not the same|not like|leaves out|only * tell)|读短文《{1}》，把两处放在一起比|「这两处哪里一样？哪里不一样？」
《*》**(want us|want you|want everybody|want the school|asking the school)|读短文《{1}》，说出作者想让人怎么想、怎么做|「作者想让你做什么？哪句话最像在劝你？」
《*》**Tap|读短文《{1}》，点出告诉你答案的那一句|「答案在哪一句？用手指给我看，为什么是这句？」
《*》Why (does|did) the writer|读短文《{1}》，想想作者为什么这样写|「少了这一句，读起来会有什么不一样？」
《*》**Why|读短文《{1}》，说出为什么|「你是从哪句看出原因的？用手指给我看。」
《*》How do you know|读短文《{1}》，说出怎么知道的|「哪一句是线索？用手指给我看。」
《*》|读短文《{1}》，回答一个问题|「你是从哪句看出来的？用手指给我看。」
One word is spelled wrong|句子里有一个词拼错了：找出来，再写对|「一个一个读过去，哪个词看着不对？错的是哪几个字母？」
Write the underlined word the right way|画线的词拼错了，写出对的|「听起来对，错在哪几个字母？圈出来，再写一次。」
One word is the wrong word|句子里有一个词用错了，读音一样，写法和意思不同：找出来改对|「这个词读音一样的还有哪个？这里说的是哪个意思？」
There (is|are) # mistakes?|这一小段里有 {2} 处错：一处一处点出来改对|「读一句停一下，哪里看着或听着不对？」
Which sentence is written correctly|哪一句写得完全对？看大写和标点|「每一句从头看到尾：开头、名字、句末，哪里不一样？」
Some words or marks are wrong. Nobody has counted|一段话里有几处写错了，没有说几处：全部找出来改对|「每一句慢慢读两遍：一遍看词，一遍看标点。还有没有？」
Three parts are marked. Which one is wrong|句子里标出了三处，哪一处写错了|「三处一处一处读出声：哪一处看着或听着不对？该怎么写？」
One comma is missing|句子里少了一个逗号，该放在哪里|「读出声，在哪里会停一下？一共说了几样东西？」
One full stop is missing|这里少了一个句号，该放在哪里|「读出声，第一句话到哪里说完？后面又是谁做了什么？」
One * is missing: * Where does it go|句子里少了一个标点，该放在哪里|「读出声，在哪里停？哪几个字是说出来的话？」
Which one is written correctly|哪一个写得完全对？看大写和标点|「读出声，一句话到哪里说完？那里有没有标点，下一句开头大写了吗？」
Both sides of the equals sign are worth the same|等号两边一样多，缺的数是多少|「先算没有缺数的那一边，一共是多少？另一边还差多少？」
Work it out in your head|心算：不用笔|「加减的是几个百、几十，还是几个？只变哪一位？」
* wants to work out **Tap the first step that is wrong|别人算的，一步一步看，点出第一个算错的步骤，再说为什么错|「第一步算得对吗？自己算一遍，再看下一步。」
The clocks? shows? **What time does|看钟读时间|「短针过了几点？长针指着几，是几分？」
What number is missing?|缺的数是多少|「先看已经有的数，是在变大还是变小？缺的那个和它们有什么关系？」
Look at the cards. Which number is missing?|看卡片上的算式，缺的是哪个数|「卡片上写的是加还是减？缺的是总共，还是其中一部分？用加法还是减法倒回去找？」
Which word fits in the gap|句子里空着的地方，填哪个词对？|「把每个词都放进去读一遍，哪一句说得通？为什么？」
Which one fits in the gap|句子里空着的地方，填哪个对？|「把每个都放进去读一遍，哪一句说得通？为什么？」
What fits in the gap|句子里空着的地方，填哪个对？|「把每个都放进去读一遍，哪一句说得通？为什么？」
* has # (cards|marbles|stickers|books|stamps|shells|beads). * gets # more, then gives|{1} 有 {2} 个{3}，又得到 {5} 个，再送掉几个，现在有几个|「先多了还是先少了？第一步算完是几个？」
* has # *. * has # more than *. How many * altogether|{1} 有 {2} 个，另一个人比这多 {5} 个，两人一共几个|「另一个人有几个？先算出来，再加在一起。」
There are # * with # * in each. There are # more|{1} 份，每份 {3} 个，另外还有 {5} 个，一共几个|「哪一部分是几个一样多的？另外那几个什么时候加？」
* has # *. * eats #, then shares|一共 {2} 个，吃掉 {5} 个，剩下的平分，每人几个|「先算什么？为什么不能一开始就分？」
A * costs #. A * costs #. **How much change|买几样东西，付一张大钞票，找回多少|「一共要付多少？付了多少？找回的怎么算？」
A * starts at # and ends at #|从 {2} 到 {3}，一共几分钟|「从开始到下一个整点是几分钟？再到结束呢？」
Look at the pattern: #, … It keeps|数列照样子接下去，第几个数是多少|「从一个数到下一个，差几？每次都一样吗？」
# children want to cross the lake. Each boat holds #|{1} 个孩子过湖，每条船坐 {2} 个，要几条船才都有座位|「坐满几条？剩下的人怎么办？」
I think of a number|想一个数，先乘再加，得到结果。原来的数是多少|「从最后的结果往回走，先去掉加上的，再怎么办？」
* has # times as many|一个人的是另一个人的 {2} 倍，知道总数，求一个人有几个|「把少的那个人当作一份，两个人一共是几份？」
* and * have # * altogether. * has # more|两人一共 {3} 个，其中一人多 {6} 个，各有几个|「先把多出来的拿走，剩下的两人一样多，一人几个？」
Type the one that fits|从题目里写的几个中，选对的打出来|「把每一个放进去读一遍，哪个说得通？」`,

    mt_e8CZ7E5qW7: `
# + # = ?|算出 {1} 加 {2}|「从大的数接着往上数，是几？想不起来，就用手指或积木摆一摆。」
# − # = ?|算出 {1} 减 {2}|「{2} 再加几是 {1}？」`,
    mt_m1W6nTQJ2b: `
# + # = ?|算出 {1} 加 {2}|「先凑成 10，要借走几？还剩几没加？」
# − # = ?|算出 {1} 减 {2}|「先减到 10，还要再减几？」`,

    // Numbers
    mt_THl9GLxwoL: `
These blocks show #. Swap|积木是 {1}。把一条十换成十个一，现在有几个一|「原来有几个一？换进来几个？」
I have # tens. My ones digit is # more|我有 {1} 个十，个位比十位大 {2}。我是几|「十位是几？个位比它大 {2}，那是几？」
What number is # tens and #|{1} 个十和 {2} 个一，合起来是多少|「哪个写在十位，哪个写在个位？」
Which one is NOT #|哪一个不是 {1}|「每一个都算出来，哪个和别的不一样？」
What number do the blocks show|积木表示的数是多少|「有几条十？有几个一？」
Which blocks make #|哪一堆积木是 {1}|「{1} 里有几个十？先找条数对的。」
Take away # tens|从这堆积木里拿走 {1} 条十，还剩多少|「原来有几条十？拿走几条，个位变不变？」
Add # more tens|再加 {1} 条十，是多少|「原来有几条十？加上以后几条，个位变不变？」`,
    mt_aPBzD28_mT: `
# = |{1} 拆开来，缺的那一份是多少|「{1} 里有几个百、几个十、几个一？缺的是哪一种？」
Which number do the blocks show|积木表示的是哪个数|「几块一百、几条十、几个一？哪一种没有？」
What number do the blocks show|积木表示的数是多少|「几块一百、几条十、几个一？」
Which one is NOT #|哪一个不是 {1}|「每一个都算出来，哪个和别的不一样？」
You have three cards: **. What is the (smallest|biggest) number|用三张数字卡，摆出{2}三位数|「百位放哪一张？为什么先想百位？」
I have # hundreds. My tens digit is # less|我有 {1} 个百，十位比百位小 {2}，没有一。我是几|「百位是几？十位呢？没有一，个位写什么？」
I have # tens. My ones digit is # more|我有 {1} 个十，个位比十位大 {2}。我是几|「十位是几？个位比它大 {2}，那是几？」
What number is # hundreds|几个百、几个十、几个一，合起来是多少|「哪个写在百位？没有的那一位写什么？」
What number is # tens|几个十和几个一，合起来是多少|「10 个十是多少？那 {1} 个十呢？」`,
    mt_8gy7uxRlF6: `
These blocks show #. Swap every hundred|积木是 {1}。把每一块百都换成十，现在一共几条十|「一块百换几条十？原来就有的十也算进去了吗？」`,
    mt_ewmuMMPAzP: `
Take away # tens|从这堆积木里拿走 {1} 条十，还剩多少|「十够不够拿？不够的话，把一块百换成几条十？」
These blocks show #. Make # again with only #|同一个数 {1}，只用 {3} 块百，要几条十才够|「少用了几块百？一块百换几条十？」`,
    mt_VFsuftfvYM: `
Which sum matches the blocks|哪个算式和积木一样|「几块一百、几条十、几个一？写成加法是什么？」`,
    mt_W3VOAuFwVw: `
The numbers always change|数列每次变一样多，把对的数放进空格|「找两个挨着的数，差几？往后是加还是减？」
The numbers go (up|down) by the same|数列每次变一样多，缺的数是多少|「找两个挨着的数，差几？那空的地方是几？」
#. The numbers should go up by #|这串数应该每次加 {2}，有一个错了，是哪个|「从头每次加 {2}，念给我听，哪里对不上？」
The same number of * is added each time|每张图多一样多的{1}，后面那张有几个|「从第 1 张到第 2 张多了几个？再往后数几次？」
#, … What is the *|数列往后数，第几个数是多少|「每次加几？从最后一个数往后，还要加几次？」
A row starts at # and goes up by # each time. Which number never|从 {1} 开始每次加 {2}，哪个数不会出现|「接着往下念，会念到哪几个？」
A row starts at # and goes up by # each time. What is|从 {1} 开始每次加 {2}，第几个数是多少|「第 1 个是 {1}，到要找的那个，一共加了几次？」
There are # numbers in a row|知道最后一个数和每次加几，求第一个数|「从最后往回走，每次减几？要减几次？」
#, … What number comes next|接下去的数是多少|「从一个数到下一个，差几？」
#. These numbers go up|这串数每次加几|「拿后面一个减前面一个，是几？」
#, … Which rule|这串数是照什么规律来的|「差几？每次都一样吗？」
Tim the frog sits on #. Every jump is #|青蛙从 {1} 开始，每次跳 {2}，跳几次到终点|「一次一次跳，边跳边数，跳了几次？」`,
    mt_OkSJfrmFb_: `
The numbers go (up|down) by the same|每次加或减一样多，缺的数是多少|「差几？个位变不变，十位怎么变？」`,
    mt_M5PPDJStGm: `
The numbers go (up|down) by one|火车上的数每次多 1 或少 1，最后一节是几|「一个一个念下去，过了整十的时候是几？」`,
    mt_M2v1A9OEuM: `
The numbers go (up|down) by one|火车上的数每次多 1 或少 1，最后一节是几|「一个一个念下去，过了整十、整百的时候是几？」`,
    mt_U0waNfD8PB: `
Put the numbers in order. Start with the (smallest|biggest)|把这些数排队，从{1}开始|「先比十位。十位一样的，再比哪一位？」
* book has more than # pages, but fewer|页数比 {2} 多，又比另一个数少，可能是几|「哪几个数比 {2} 大？里面哪个没有超过另一头？」
The tags say how many metres up each kite is. Which kite is the (highest|lowest)|牌子上写着风筝飞多高，哪只是{1}|「先比哪一位？一样的话再比哪一位？」
The tags say how many beads are in each jar. Which jar has the (second most|second fewest|most|fewest)|牌子上写着罐子里有几颗珠子，哪一罐是{1}|「先比哪一位？一样的话再比哪一位？」`,
    mt_AQcVRBddko: `
Put the numbers in order. Start with the (smallest|biggest)|把这些数排队，从{1}开始|「先比百位。百位一样的，再比哪一位？」
* book has more than # pages, but fewer|页数比 {2} 多，又比另一个数少，可能是几|「哪几个数比 {2} 大？里面哪个没有超过另一头？」
The tags say how many beads are in each jar. Which jar has the (second most|second fewest|most|fewest)|牌子上写着罐子里有几颗珠子，哪一罐是{1}|「先比哪一位？一样的话再比哪一位？」`,
    mt_aHAM29nidj: `
Start at # and count (on|back) in #s|从 {1} 开始，每次{2} {3}，会数到哪几个|「每次{2} {3}，念给我听，念到的点一下。」
Start at #. Count (on|back) two jumps of #|从 {1} 开始，每次{2} {3}，跳两次到哪|「跳一次到几？再跳一次呢？」
The numbers go (up|down) by #|数列每次变 {2}，缺的数是多少|「前一个数是几？加或减 {2} 是几？」
A row starts at # and goes up by # each time. Which number never|从 {1} 开始每次加 {2}，哪个数不会出现|「接着往下念，会念到哪几个？」
A row starts at # and goes up by # each time. What is|从 {1} 开始每次加 {2}，第几个数是多少|「第 1 个是 {1}，到要找的那个，一共加了几次？」
There are # numbers in a row|知道最后一个数和每次加几，求第一个数|「从最后往回走，每次减几？要减几次？」
Tim the frog sits on #. Every jump is #|青蛙从 {1} 开始，每次跳 {2}，跳几次到终点|「一次一次跳，边跳边数，跳了几次？」
#, … What number comes|接下去的数是多少|「从一个数到下一个，差几？」
#, … What is|数列往后数，第几个数是多少|「每次加几？从最后一个数往后，还要加几次？」
#. The numbers should go up by #|这串数应该每次加 {2}，有一个错了，是哪个|「从头每次加 {2}，念给我听，哪里对不上？」
* puts # * in every|每份 {2} 个，装了几份，一共几个|「{2} 个 {2} 个地数，数几次？」
Count in #s from #|从 {2} 开始，{1} 个 {1} 个地数|「每次加 {1}，念给我听。」`,
    mt_izien3ZX51: `
Fill the table|填表：比一个数少几、多几，各是多少|「多 10 是哪一位变？多 100 呢？那一位是 9 怎么办？」
What is # (more|less) than #|比 {3} {2} {1}，是多少|「只变哪一位？别的位要不要动？」
# (more|less) than my number is #|比我的数{2} {1} 是 {3}，我的数是几|「{3} 已经变过了。要回到原来的数，是加还是减？」
You are on #. You make one jump|从 {1} 跳一次，向上或向下，哪里到不了|「往上跳是几？往下跳是几？哪个没有？」
How many jumps of # take you from # to #|从 {2} 到 {3}，每次跳 {1}，要几次|「一次一次跳，念出来，跳了几次？」
Add # to #, then add #|{2} 先加 {1}，再加 {3}，是多少|「第一次变的是哪一位？第二次呢？」
Take # from #, then take #|{2} 先减 {1}，再减 {3}，是多少|「第一次变的是哪一位？第二次呢？」
# and #. How much more|第二个数比第一个多几|「哪一位不一样？差几个十，还是几个百？」
**You count in #s|{2} 个 {2} 个地数，缺的是几|「前一个数加 {2} 是几？」
* has # cards and gets|有 {2} 张，再得到一包，一共几张|「加一包，是哪一位变了？」
A shop has # balloons and sells|有 {1} 个，卖掉一包，还剩几个|「减一包，是哪一位变了？」`,
    mt_zQfWqImxva: `
A machine takes away #. The number # comes|机器每次减 {1}，出来是 {2}，放进去的是几|「出来的已经减过了。要找原来的，加还是减？」
Follow the steps. What do you|照步骤一步一步做，最后是几|「第一步叫你做什么？做完是几？再看下一步。」
Follow the steps. What did|照步骤做完是这个数，开始是几|「从最后一步往回走，加的要减掉，减的要加回来。」
The rule for the machine|机器照同一个规律变数，把出来的数填进表|「规律先叫你做什么，再做什么？拿第一个数试一遍。」
# goes in and # comes out. # goes in and # comes out. # goes|机器照同一个规律变数，它做了什么|「{1} 怎样变成 {2}？用这个办法，第二组也对吗？」
A machine always does the same thing. # goes in and # comes out|机器照同一个规律变数，再放一个数，出来是几|「{1} 怎样变成 {2}？第二组也对吗？再用到新的数上。」
A machine adds #. The number # comes|机器每次加 {1}，出来是 {2}，放进去的是几|「出来的已经加过了。要找原来的，加还是减？」
A machine adds # and then doubles. #|机器先加 {1}，再加倍，放进 {2}，出来是几|「先做哪一步？做完是几？再加倍。」
A machine doubles a number and then adds #. #|机器先加倍，再加 {1}，放进 {2}，出来是几|「先做哪一步？做完是几？再加 {1}。」
A machine multiplies every whole number by #|机器把每个数乘 {1}，哪个数不可能出来|「出来的数都在 {1} 的口诀里。哪个不在？」
Start with #. Add #. Do that|从 {1} 开始，加 {2}，做几次，最后是几|「做一次记一下，一共做了几次？」
Start with #. Take away # again|从 {1} 开始，每次减 {2}，减到比一个数小就停|「每减一次看一眼：到了要停的时候吗？」
Start with #. Double|从 {1} 开始，一次一次加倍，几次才到题目说的数|「加倍一次是几？再加倍呢？一共加倍了几次？」`,
    mt_CDa5AVakLE: `
A shop has # balloons. It sells|店里有 {1} 个，卖掉一些，又进了一些，现在几个|「先少了几个？剩几个？再多了几个？」
A school wants #|要 {1} 本，两次到了一些，还差几本|「两次一共到了几本？离 {1} 还差多少？」
**gets # more and gives # away|又得到又送掉，别人算的，点出第一个错的步骤，再说为什么|「先多了还是先少了？自己算第一步，对得上吗？」
Farm A has #|甲农场有 {1} 只羊，乙农场比它多或少几只，两个一共几只|「乙农场有几只？先算出来，再加在一起。」`,
    mt_DOe893F6gN: `
* says **Which one should it say|单位说错了，应该是哪个|「这个单位是量什么的？量这样东西该用哪一种？」
Which sentence is right|哪句话的单位用得对|「想想这样东西真的有多大、多重，哪一句说得通？」
Which ones would you measure in (grams|kilograms|litres|metres|centimetres)|哪几样该用{1}来量|「{1}是用来量长短、轻重，还是装多少水？哪几样大小合适？」
**Which unit|量这样东西，用哪个单位合适|「量的是长短、轻重、冷热，还是装多少？用小的单位还是大的？」`,
    mt_19j_5AuuQI: `
What number does the arrow point|箭头指着数轴上的哪个数|「这条线从几到几？一小格是多少？」`,
    mt_F_zEAJ8VIo: `
What number does the arrow point|箭头指着数轴上的哪个数|「这条线从几到几？一小格是多少？」
The arrow is exactly halfway|箭头正好在中间，是哪个数|「两头各是几？正中间离两头一样远，是几？」`,
    mt_9L3NQqgqRd: `
This piece of a number chart **The whole chart has #|数字表只剩一小块，每行 {2} 个数，缺的是几|「往右一格多几？往下一格多几？」`,
    mt_MHaiUd2FLA: `
Each tree shows the year it was planted. Which tree is the (second oldest|second youngest|oldest|youngest)|牌子上写着树是哪一年种的，哪棵是{1}|「年份的数小，是种得早还是晚？先比哪一位？」`,
    mt_own_nearest: `
Which numbers are closer to # than to any other (ten|hundred)|哪几个数离 {1} 最近，比离别的{2}都近|「这个数在哪两个{2}中间？离哪个近？一个一个试。」
Which number is closest to #|哪个数离 {1} 最近|「每个数和 {1} 差多少？差得最少的是哪个？」
* thinks of a number. The hundred closest to it is #|一个数离 {2} 最近（看整百），它可能是哪个|「这个数在哪两个整百中间？过了一半没有？」
*. Which (ten|hundred) is # closest to|{3} 离哪个{2}最近|「{3} 在哪两个{2}中间？离哪个近？」`,
    'mt_QaYfeVL-0C': `
* wants to know about how much|估大概：别人估的，点出第一个错的步骤，再说为什么|「{1} 把每个数看成了几十？离得最近吗？」
Four children work out|四个孩子各说一个答案，哪个大得或小得离谱|「不用算准，大约是多少？谁的差得最远？」
The ring has # dots|圈里有 {1} 个点，全部大约有几个|「这样大的圈，要画几个才圈得完？」
* has two jars|两罐东西，不用算准，一共大约几个|「每一罐大约是几十？加起来呢？」
* has # * and gives away #|送掉一些，不用算准，大约还剩几个|「这两个数各离几十最近？再减。」
Each jar has #|每罐 {1} 个，不用算准，几罐一共大约几个|「{1} 离几十最近？有几罐？」`,
    mt_jY7uf0Cb7o: `
Look at the # in #|{2} 里面的 {1} 代表多少|「{1} 在哪一位？是几个千、几个百，还是几个十？」
What number do the counters show? One|圆片表示哪个数，有一位是空的|「空的那一位写什么？不写行不行？」
What number do the counters show|圆片表示哪个数|「千位几个？百位、十位、个位呢？」
Which sum makes #|哪个算式合起来是 {1}|「拆开写，是几千加几百加几十加几？」
There are # (tens|hundreds). What number|有 {1} 个{2}，所有的圆片合起来是多少|「满 10 个就往左换 1 个，{1} 个里能换几个？」
How many (tens|hundreds) make #|几个{1}是 {2}|「1000 里有几个{1}？那 {2} 呢？」`,
    mt_lC_Q5mSL_I: `
Put the numbers in order. Start with the (smallest|biggest)|把这些数排队，从{1}开始|「先比哪一位？一样的话再比哪一位？」
Which number is closest to #|哪个数离 {1} 最近|「每个数和 {1} 差多少？差得最少的是哪个？」
What number is the arrow|箭头指着数轴上的哪个数|「箭头在哪两个数中间？一小格是多少？」
Which number is the (smallest|biggest)|哪个数是{1}|「先看有几位，再从最左边开始比。」`,
    mt_JwP9QFv6gQ: `
Put the numbers in order. Start with the (smallest|biggest)|把很大的数排队，从{1}开始|「先比有几位，再从最左边开始比。」
Which list|哪一串是照大小排好的|「一串一串看：后面的每次都变大（或变小）吗？」
Which number is the (smallest|biggest)|哪个数是{1}|「先比有几位，再从最左边开始比。」
Which number is made of|几个千、几个百……合起来是哪个数|「没有说到的那一位，写什么？」
Which number is (one million)|哪个数是一百万|「一百万有几个 0？是几个千？」
Which number is *(hundred|thousand)|题目用英文说一个数，是哪个数字|「先听是几个千，写在前面。后面三位哪一位是 0？」
Write this number|题目用英文说一个数，写成数字|「是几千？没有说到的百位、十位写什么？」`,
    mt_QqG6IdmTSE: `
Fill the table|填表：把数变成 10 倍、100 倍，或变小|「变成 10 倍，每个数字往哪边挪一位？空出来的写什么？」
What is # (×|times) #|{1} 乘 {3} 是多少|「往左挪一位还是两位？空出来的写什么？」
What is # ÷ #|{1} 除以 {2} 是多少|「往右挪一位还是两位？」
# times my number is #|我的数的 {1} 倍是 {2}，我的数是几|「往回走：变小，每个数字往右挪几位？」
How many tens make #|几个十是 {1}|「一百里有几个十？那 {1} 呢？」
* has # boxes with # * in each|{2} 盒，每盒 {3} 个，一共几个|「10 个 10 个是多少？100 个呢？」
In three pairs|四对数，哪一对不是照同样的倍数变的|「每一对，后面的数字往左挪了几位？」
Which number is # times #|哪个数是 {2} 的 {1} 倍|「往左挪一位还是两位？空出来的写什么？」
# is # ÷ what|{2} 除以几是 {1}|「从 {2} 到 {1}，每个数字往右挪了几位？」
The # in # is how many times|一个数里两个一样的数字，左边的是右边的几倍|「两个数字隔几位？挪一位是几倍？」
A # stands in|数字 {1} 换了一位，现在是原来的几倍|「往左挪了几位？挪一位是几倍？」`,

    // Fractions
    mt_g3W0mdADVu: `
Cut every whole pizza|每个比萨都切成四分之一，一共几块|「一个比萨切成几块？有几个比萨？」
Which picture has one (quarter|half)|哪张图涂了{1}|「分成了几份？每份一样大吗？涂了几份？」`,
    'mt_-hTTat0mBR': `
Cut every whole pizza|每个比萨都切成一半，一共几块|「一个比萨切成几块？这两块一样大吗？有几个比萨？」`,
    'mt_gC-6JXAG5S': `
Which picture has|哪张图正好涂了题目说的那么多|「分成了几份？每份一样大吗？涂了几份？」
Cut every whole pizza|每个比萨都切成八分之一，一共几块|「一个比萨切成几块？有几个比萨？」`,
    mt_hyvHv2BCwb: `
These pizzas are the same size. * wants the (smallest|biggest)|几个一样大的比萨，切法不同，哪个的一块是{2}|「哪个切的块数多？块数多，每块是大还是小？」`,
    'mt_cFltwUQi-d': `
* gives away (three quarters|one *) of these|图里的东西，送掉题目说的那几分之几，送掉几个|「一共几个？平均分成几份？要送的是几份？」
This is only one|图里只是全部的一份，全部有几个|「这是几份里的一份？一样的要几份才是全部？」`,
    'mt_Xp-rj46S2w': `
Look at both shapes|看两个图形，哪句话对|「两个各分成几份？样子不一样，大小能不能一样？」
Are the parts|这个图形分成的几份，一样大吗|「把一份想成剪下来，叠在另一份上，正好吗？」
What fraction|涂色的是几分之几|「一共几份？每份一样大吗？涂了几份？」
The parts are the same size|每份一样大，一份叫什么|「一共分成几份？分成 4 份的，一份叫什么？」`,
    mt_a1FdAsRKOF: `
* wants to work out|分数加减，别人算的，点出第一个错的步骤，再说为什么|「每一份有没有变大变小？那下面的数要不要变？」
**of the bar is blue and|蓝色和黄色加起来是几分之几|「一共分成几份？蓝的几份，黄的几份？」
What is|同样大小的份，加或减，得几分之几|「一份多大不变。上面的份数怎么算？」
# + ?/|分数加法，缺的上面那个数是几|「现在有几份？一共要几份？」
* eats **What fraction|两个人各吃了一些，还剩几分之几|「一共切成几份？两个人吃掉几份？」
**How many more|再要几份才是完整的一条|「完整的一条是几份？已经有几份？」`,
    mt_AYzE1EAvI0: `
Which fractions are worth # wholes?|哪几个分数正好等于 {1} 个整的|「几份才是一个整的？上面的数里有几个这么多？」
# = ?/|整数写成分数，缺的数是几|「一个整的是几份？{1} 个整的呢？」
# = |整数写成分数，缺的数是几|「上面的数分成 {1} 组，一组几份？」
Which of these fractions is the same as a whole|哪个分数正好是整数|「上面的数能不能正好分成几个整的？」
What whole number|这个分数等于几个整的|「几份是一个整的？一共能拼成几个？」
Which fraction is the same as #|哪个分数和 {1} 一样多|「一个整的是几份？{1} 个呢？」
Every jump on this line|数轴上每一跳一样长，箭头那里是几分之几|「从 0 到 1 跳了几下？箭头那里是第几下？」
This bar is cut|一条全部涂满了，写成分数是什么|「一共切成几份？涂了几份？」
Each bar is one whole|几条完整的，一共有几份小的|「一条切成几份？有几条？」`,
    mt_ndGqFPWyen: `
Put the fractions in order|把分数排队，从最小的开始|「份数一样时比什么？拿的一样多时，切得多的每份大还是小？」
What fraction of the bar is not|没有涂色的是几分之几|「一共几份？问的是涂了的还是没涂的？」
What fraction of the bar is|涂了颜色的是几分之几|「一共平均分成几份？涂了几份？」
A pie is cut into #|一个派切成 {1} 块，两个人吃了一些，还剩几分之几|「一共几块？两个人吃了几块？还剩几块？」`,
    mt_YzM5goBctT: `
The bar is cut into|一条平均分成几份，涂色的是几分之几|「一共几份？涂了几份？」
Count in tenths|从一个数开始，十分之一、十分之一地数，箭头指哪里|「从 0 到 1 有几小格？一小格是多少？」
Every bar is one whole|每一条切成十份，一共涂了几个十分之一|「涂满的一条是几个十分之一？再加没涂满的那条。」
# children share|{1} 个孩子平分几个，每人得多少|「一个切成 10 份，每人拿一份。有几个可以切？」`,
    mt_Ep7TDFuYUa: `
Which fractions are the same size as #|哪几个分数和 {1} 一样大|「上下两个数，能不能同时乘一样的数变过去？」
**The two fractions are the same size|两个分数一样大，缺的数是几|「下面的数变成了几倍？那上面呢？」
This bar is|哪一条涂的和上面这条一样多|「只比涂色的长短，不比块数。哪条一样长？」
The two bars are the same length|两条一样长，切法不同，几份小的才和大的一样多|「把小的一份一份对齐，对到同样长要几份？」`,
    mt_TqDq6jyOmL: `
Put the numbers in order. Start with the (smallest|biggest)|把小数排队，从{1}开始|「先比小数点前面，再比后面第一位，再比第二位。」
Which number is the (smallest|biggest)|哪个小数是{1}|「先比小数点前面，再比后面第一位。写得长的就大吗？」
This bar is one whole|一条是 1，涂色的写成小数是多少|「分成几份？涂了几份？」
The big square is one whole. It has #|大方块是 1，里面 {1} 小格，涂色的写成小数是多少|「涂满几整条？再加几小格？」`,

    // Adding, times and sharing
    mt_ezc2m_0dzN: `
What number is missing|减法里缺的数是多少|「减掉的加上剩下的，等于原来的。倒回去想：再加几？」`,
    mt_ehGS_uVSJv: `
What number is missing|用一道加法想出减法里缺的数|「两份加起来是一个整的。整的减掉一份，剩下哪一份？」`,
    mt_3JgrHY221M: `
What number is missing|算式里缺的数是多少|「缺的是总数，还是其中一份？用加还是减去找？」`,
    mt_oDU_8zMZjp: `
What number is missing|三位数加减，缺的数是多少|「从一个数到另一个数，变的是百位、十位，还是个位？差多少？」
* wants to work out|三位数加减，别人算的，点出第一个错的步骤，再说为什么|「第一步算的是哪一位？自己算一遍，对得上吗？」
# (+|−) ? = #|三位数加减，缺的数是多少|「从一个数到另一个数，变了哪一位？差多少？」
Do one step after|一步一步算，先算前面的|「先算哪一步？记住得数，再算下一步。」
Start with #. (Add|Take away) # (hundreds|tens|ones)|从 {1} 开始，加上或拿走 {3} 个{4}，是多少|「只变哪一位？别的位变不变？」`,
    mt_PZ909yPrEC: `
Every plate has the same number|每个盘子里一样多，哪个加法能算出一共几个|「有几个盘子？每盘几个？那要加几次？」
Here are equal groups of|每组一样多，哪个加法和图一样|「有几组？每组几个？那要加几次？」`,
    mt_VAWV_l7J0D: `
Which one finds how many more * than * there are|哪个算式能算出{1}比{2}多几个|「哪一样多？要知道多几个，用加还是减？」`,
    mt_yTWxkzzoOZ: `
* has # *. That is # (more|fewer) than|一个人有 {2} 个，比另一个人{5} {4} 个。哪个算式能算出另一个人的|「另一个人的比他多还是少？那用加还是减？」
* gives away # *. Now|送掉 {2} 个，还剩一些，哪个算式能算出开始有几个|「开始时比现在多还是少？那用加还是减？」
* has # *. There are # blue|一共 {2} 个，有 {4} 个蓝的，别的是红的。哪个算式能算出红的|「知道的是一共，还是其中一份？」
* has # * and wants #|有 {2} 个，想要 {4} 个，还差几个，用哪个算式|「从现在有的到想要的，差多少？用加还是减找？」`,
    mt_gtTl3R5buH: `
Which story matches # × #|哪个故事说的是 {1} × {2}|「{1} × {2} 是几组、每组几个？哪个故事也是这样？」`,
    'mt_iNdrM2-oJf': `
Which story matches # ÷ #|哪个故事说的是 {1} ÷ {2}|「{1} 是一共的，还是一份的？故事里分成几份？」`,
    'mt_Zdv-b-iW5K': `
* has # bags with # * in each. * finds|{2} 袋，每袋 {3} 个，又找到几个，用哪个算式算一共|「哪一部分是几个一样多的？找到的那几个加几次？」
* has # bags with # * in each. * gives|{2} 袋，每袋 {3} 个，送掉几个，用哪个算式算还剩|「先算一共几个，用什么算？送掉的再怎么办？」`,
    mt_GRWwTDZ3wD: `
Rows go across. Fill|横的是行。看图把行数、每行几个、一共几个填进表|「有几行？每行几个？一共怎么算最快？」
Rows go across. Which|横的是行。哪句话说的是这张图|「有几行？每行几个？别把行和列弄反。」
Every row has the same|每行一样多，一共几个点|「有几行？每行几个？」
Paint covers|有些地砖被油漆盖住了，连盖住的一共几块|「看得到的那一行有几块？那一列有几块？」
# rows of # make|{1} 行、每行 {2} 个。哪张图的数目一样多|「{1} 乘 {2} 是多少？哪张图也是这么多？」
There are # *. Every row has #|一共 {1} 个，每行 {3} 个，有几行|「{3} 个 {3} 个地数，数几次到 {1}？」
# * are put in # equal rows|{1} 个排成 {3} 行一样多的，每行几个|「{1} 平均分成 {3} 份，一份几个？」
The picture shows|图里是现在的，再来几行一样的，一共几个|「每行几个？加上新来的，一共几行？」`,
    mt_zOWwLxa77y: `
# × # = #. Use this. What is|用这道乘法，直接说出除法的得数|「三个数是同一家的。除法问的是哪一个？」
# is # equal groups|{1} 平均分成 {2} 组，每组几个|「{2} 乘几是 {1}？」
Three of these are true|四个算式三个对，哪个不对|「一个一个算，哪个两边不一样？」
Which sum matches|哪个算式和图一样|「有几组？每组几个？」
Which question does # ÷ #|{1} ÷ {2} 问的是哪件事|「{1} 是一共的。{2} 是几份，还是一份几个？」
# × # = # × ?|两边一样多，缺的数是多少|「先算出左边。右边是几个几？」
# + *= ? ×|几个一样的数相加，写成乘法，缺的是几|「一样的数加了几次？」
Which one is the same as # × #|哪个和 {1} × {2} 一样多|「{1} 个 {2} 是多少？反过来乘会不会变？」
Look at # and|看两个数，哪个算式是对的|「把每个算式读出来，算一算两边一样吗？」
Which sign|缺的是哪个符号|「得数比前面的数大还是小？那是 × 还是 ÷？」
# ÷ ? =|除法里缺的数是多少|「几乘得数是 {1}？」
# * are shared equally onto #|{1} 个平均放进 {3} 个盘子，是哪个算式|「一共的写在前面还是后面？是分开，还是合起来？」
# * are shared by #|{1} 个分给 {3} 个孩子。算式里那个数说的是什么|「算式里三个数，哪个是一共、哪个是人数、哪个是每人几个？」`,
    mt_w6MxaaoMXZ: `
Which numbers are in the # times|哪几个数在 {1} 的口诀里|「{1} 个 {1} 个地数，会数到它吗？看末尾的数字也行。」
Start at # and count in #s|从 {1} 开始，{2} 个 {2} 个地数，几次到终点|「数一次伸一个手指，数到了伸了几个？」
# is in the # times table. Which|{1} 在 {2} 的口诀里，下一个是几|「再加一个 {2} 是几？」
I am in the # times|我在 {1} 的口诀里，在两个数中间。我是几|「把 {1} 的口诀念出来，哪个在中间？」
Three of these numbers are in the #|三个数在 {1} 的口诀里，哪个不在|「{1} 个 {1} 个地数，跳过了哪个？」
Which number is in the # times table and also in the # times|哪个数同时在 {1} 和 {2} 的口诀里|「先找 {1} 的，再看哪个也在 {2} 的里。」
Look at the # times table and the # times|用 {1} 的口诀，想出 {2} 的|「{2} 是 {1} 的几倍？那得数呢？」
These numbers are in the #|这些数都在 {1} 的口诀里，哪句话对|「看每个数的末尾，有什么一样？」
# × # = #. Use this|用一道会的乘法，算出另一道|「多了几份，还是少了几份？一份是几？」
The # times table goes on|{1} 的口诀一直往下，哪个数会在里面|「看末尾的数字，{1} 的口诀末尾都是什么？」
This is a piece|乘法表的一小块，缺的是几|「这一行每次加几？这一列呢？」
Which one has an (odd|even)|不用全算，哪个的得数是{1}|「两个数里有没有双数？有双数乘出来会怎样？」`,
    mt_K5jM7vlVhA: `
This is a piece|乘法表的一小块，把数放进空格|「这一行每次加几？这一列呢？」
# × # = ?|算出 {1} 乘 {2}|「不记得 {1} × {2}，附近哪一句你会？从那里加一份或减一份。」
# rows of # make #|{1} 行、每行 {2} 个是 {3}。换一个行数是多少|「多了几行，还是少了几行？一行是 {2} 个。」
# × ? = #|乘法里缺的数是多少|「{1} 乘几是 {2}？从 {1} 开始数。」
There are # *. Every * has #|{1} 份，每份 {4} 个，一共几个|「是几个几？附近哪一句口诀你会？」
# * go into|{1} 个，几个装一份，要几份|「每份几个？几份才到 {1}？」`,
    mt_18fK9sQdIz: `
* wants to work out|两三位数乘一位数，别人算的，点出第一个错的步骤，再说为什么|「拆成几百、几十、几，每一份都乘到了吗？」
* works out **First|先乘了一部分，还要加多少|「哪一部分乘过了？哪一部分还没乘？」
What is # × #|四个孩子各说一个得数，谁对|「拆成几十和几，分别乘，再加起来是多少？」
# boxes have the same|{1} 盒一样多，知道一共，一盒几个|「一共的平均分成 {1} 份，先分几十，再分剩下的。」
# boxes have # pencils|知道几盒一共几个、每盒几个，求另外几盒几个|「一盒几个？要求的是几盒？」
One * has #. |一份 {2} 个，几份一共几个|「{2} 拆成几十和几，每一份都乘到了吗？」
One * has # |一份 {2} 个，几份一共几个|「{2} 拆成几十和几，每一份都乘到了吗？」
A ticket costs|买几张票，还剩多少钱|「先算几张票一共多少钱，再从有的钱里减。」
Which one is the same as # × #|哪个和 {1} × {2} 一样多|「{1} 可以拆成几十和几？每一份都要乘。」
* has # bags with|两个人各有几袋，谁多，多几个|「每人的先各自算出来，再减。」`,
    mt_MCu_SNg_OW: `
* has # *. * puts # in every **Fill the table|一份装 {5} 个，装到不够为止。装满几份、剩几个，填进表|「能装满几份？剩下的够不够再装一份？」
* has # eggs. A carton|鸡蛋装盒，最后一盒还差几个才满|「装满几盒？最后一盒里有几个？还空几个？」
# children go to camp. A tent holds #|{1} 个孩子，一个帐篷睡 {2} 个，要几个帐篷|「住满几个？剩下的孩子睡哪里？」
A boat holds # people. # people|一条船坐 {1} 个，{2} 个人同时过去，要几条|「坐满几条？剩下的人还要不要一条船？」
* has # photos to put in a book. A page holds #|{2} 张照片，一页放 {3} 张，全放进去要几页|「放满几页？剩下的几张放哪里？」
**how many * are left|装满以后，剩下几个|「装满几份？用掉几个？还剩几个？」
**How many full|能装满几份|「每份几个？够装几份，剩下的算不算？」
**How many * are left|平均分，剩下几个|「每份几个？分完一共用掉几个？」
**How many * are in each|平均分，每份几个|「一人一个轮着分，能分几轮？」`,
    mt_Lb2ZnMdkYR: `
Which ones make the same number as # × #|哪几个和 {1} × {2} 一样多|「{1} × {2} 换个顺序，或拆成两半，哪几个也是这么多？」
Which one equals # × # × #|三个数连着乘，哪个和它一样多|「先把哪两个乘起来？乘完的那个数对得上吗？」
Which one equals # ÷ #|哪个和 {1} ÷ {2} 一样多|「{1} 拆成两份，每份都能除以 {2} 吗？」
Which one equals # × #|哪个和 {1} × {2} 一样多|「{1} × {2} 能拆成哪两道你会的？」
Which one is NOT the same as # × #|哪个和 {1} × {2} 不一样多|「一个一个看：是换了顺序、拆开了，还是真的变多变少了？」
Which one is the same as # × #|哪个和 {1} × {2} 一样多|「换个顺序乘，得数会不会变？」
# × # = # × #|把乘法拆成两部分，缺的数是几|「{2} 拆成几和几？每一部分都要乘。」
# × # = # × ?|两边一样多，缺的数是多少|「换个顺序乘，得数变不变？那缺的是哪一个？」
# × # = # and #|两道乘法的得数，拼出第三道|「要算的是几个几？这两道合起来够不够？」
# × # = #. What|知道一道乘法，想出另一道|「这两道哪里一样？是换了顺序，还是多了几份？」
What is # × # × #|三个数连着乘|「哪两个数先乘最容易？再乘剩下的。」
In which pair|哪一对的两边得数不一样|「加和乘可以换顺序，减和除呢？」`,
    mt_pjfmCMMPjO: `
* wants to work out|带整十整百的乘法，别人算的，点出第一个错的步骤，再说为什么|「先不管 0，算出来是几？0 放回来了吗，一共几个？」
* has # points. That is # times|一个人有 {2} 分，是另一个人的 {3} 倍，另一个人几分|「谁的多？{2} 平均分成 {3} 份，一份是几？」
Two friends share #|{1} 张两个人平分，每人几张|「{1} 先拆成几十和几，各分一半，再合起来。」
What is # × # × #|三个数连着乘|「哪两个数先乘最容易？再乘剩下的。」
What is # × # ÷ #|先乘再除|「先算哪一步？乘了又除同一个数会怎样？」
What is # × #? Double|{1} 乘 {2}，再加倍、再加倍|「加倍一次是几？再加倍呢？」
What is # × #|算出 {1} 乘 {2}|「末尾有 0 的，先不看 0，算出来是几？再把 0 放回来。」
What is # ÷ #|算出 {1} 除以 {2}|「末尾有 0 的，先不看 0，算出来是几？再把 0 放回来。」
# × ? = #|乘法里缺的数是多少|「{1} 乘几是 {2}？末尾有 0 的，先不看 0 想一想。」
Three of these make|四个算式，三个得数一样，哪个不一样|「一个一个算，得数的 0 有几个？」
* wants to find|先多乘了一点，再减掉多出来的，要减多少|「多乘了几份？一份是多少？」`,
    'mt_AR-K72OIIO': `
A hall has #|长桌 {1} 张，圆桌几张，每种坐的人数不同，一共几把椅子|「长桌一共几把？圆桌一共几把？再加起来。」
* picks # lemons|{1} 摘了 {2} 个，另一个人摘的是几倍，两人一共几个|「另一个人摘了几个？先算出来，再加在一起。」
* buys # packs with #|买了 {2} 包，每包 {3} 张，家里还有几张，一共几张|「哪一部分是几个一样多的？家里的那几张加几次？」`,
    'mt_p-nbe0w_lf': `
* bakes # biscuits|烤了 {2} 块，焦了几块，剩下的平均放进罐子，每罐几块|「先算什么？为什么焦的要先拿掉？」
* buys # books|买 {2} 本书和一支笔，付一张大钞票，找回多少|「一共要付多少？书的钱怎么算？再算找回的。」
**How many plates|买了几包面包，每盘放几个，能装满几盘|「一共几个面包？几个装一盘？」
**How many rolls are left|买了几包面包，每盘放几个，装满以后剩几个|「一共几个面包？装满几盘，用掉几个？」`,

    // Money, time, measuring
    mt_AF2BeFQwfX: `
Which ones make exactly #? Pick|挑几个，合起来正好 {1}|「先拿最大的，还差多少？再找。」
* buys a * and pays with a # note. * gets # back|付了 {3}，找回 {5}，东西要多少钱|「付的钱里，拿掉找回的，剩下的是什么？」
Which purse has exactly #|哪个钱包里正好是 {1}|「从大的开始加，每个钱包各有多少？」
How many cents are there|图里的硬币一共几分|「从大的开始数，一共是多少？」
* buys both|两样都买，用这张钱付，找回多少|「两样一共多少？再从这里往上数到付的钱。」
* pays # for a * and a *. The * costs|两样一共 {2}，知道一样的价钱，另一样多少|「一共的里面，拿掉知道的那样，剩多少？」
* buys the * and pays|买{2}，用图里的钱付，找回多少|「从价钱往上数，数到付的钱，一共数了多少？」`,
    mt_pbuhUQJjtt: `
How much money|图里一共多少钱|「先数整元的，再数几分的。满 100 分怎么办？」`,
    mt_iQYPw8bMfN: `
* has # coins of #c and|{2} 个 {3} 分和另外几个硬币，一共几分|「第一种一共几分？第二种呢？再加起来。」
How many #c coins make #|几个 {1} 分的硬币是 {2}|「$1 要几个 {1} 分的？」
Which one is the most money|哪一堆钱最多|「看个数，还是看每个值多少？每堆各数一遍。」
* has this much money|图里的钱，买得起哪个玩具|「一共有多少钱？哪个的价钱没有超过？」
* wants to buy the *.|想买{2}，还差多少|「现在有多少？从这里往上数到价钱。」`,
    mt_K3R0yaHVcx: `
A window has #|窗户有 {1} 小块，排成几行，每行几块|「{1} 平均分成几行，一行几块？」
How many squares does|这个图形盖住几格|「有几行？每行几格？能不能用乘法？」
* jumps along|两条绳子，一条用米、一条用厘米，差几厘米|「1 米是几厘米？先换成一样的单位，再减。」
Pancakes for # people|{1} 个人的煎饼要多少面粉，换一个人数要多少|「人数变成了几倍？面粉也要变成几倍。」
There are # rows|几排椅子，每把椅子几本书，一共几本|「先算一共几把椅子，再算书。」
Which is the longest|用米和厘米写的长度，哪个最长|「1 米是几厘米？先换成一样的单位，再比。」
A sheet of paper|一张纸有几行格子，涂掉一半或四分之一，涂了几格|「一共几格？平均分成几份？」
How many centimetres is|几米换成厘米|「1 米是几厘米？这里有几个 1 米？」
How many metres is|几厘米换成米|「100 厘米是 1 米。这里有几个 100？」
A rug is|地毯的长和宽，盖住多少地方|「一行几格？有几行？」
A recipe needs|食谱加倍，面粉要多少|「加倍是几个一样多的？」
Which garden bed|哪块地最大|「每一块：一行几格，有几行？乘出来再比。」
A mat covers|知道盖住多少地方和长，求宽|「长乘几是这么多？」`,
    mt_0XxyaQLRhn: `
The clock shows half past #. Where is|钟上是 {1} 点半，短针在哪里|「半点的时候，短针走过了 {1}，到下一个数了没有？」
It is # o’clock. What time was it #|现在 {1} 点整，{2} 小时前是几点|「{2} 小时前，是往回数还是往前数？一个小时一个小时数给我看。」
It is half past #. What time was it #|现在 {1} 点半，{2} 小时前是几点|「{2} 小时前，是往回数还是往前数？几点变了，“半”变不变？」
The clock shows the time now. What time will it be in one|看钟：再过 1 小时是几点|「现在几点？过 1 小时，长针回到原来的地方，短针走到哪？」
Which clock shows half past #|哪个钟是 {1} 点半|「半点时长针指几？短针应该在哪两个数中间？」
What time does the clock show|看钟：现在几点|「长针指 12 还是 6？短针指着哪里？」`,
    mt_HNOPGJYiRK: `
What time does|看钟：现在几点几分|「短针过了几点？长针指的数，5 个 5 个数过去是几分？」
It is #. How many minutes is it until #|现在 {1}，到 {2} 点还有几分钟|「从现在到整点，5 个 5 个数，要数几下？」
The long hand of a clock points to the #|长针指着 {1}，过了整点几分钟|「从 12 开始，5 个 5 个数到 {1}，是几？」
Which clock shows (quarter past|quarter to) #|哪个钟是{2} 点{1}|「一刻是几分钟？长针应该指几？短针呢？」
The clock shows the time now. What time will it be in one|看钟：再过 1 小时是几点|「现在几点？过 1 小时，几分变不变？」
The clock shows the time now. What time will it be in half|看钟：再过半小时是几点|「现在几点？长针再走半圈，指到哪？」
Which time is the (latest|earliest)|哪个时间{1}|「先比几点。一样的话，再比几分。」
Which clock shows the same time|哪个钟和它是同一个时间|「先说出它是几点几分。再找长针对的钟。」
Which clock shows # minutes (to|past)|哪个钟是题目说的几点差几分或过几分|「过几分，还是差几分？长针应该指几？」`,
    mt_UNzojLkNdm: `
What time does|看钟：现在几点几分|「先 5 个 5 个数，再一格一格数，是几分？」
Which clock shows # minutes past #|哪个钟是 {2} 点过 {1} 分|「长针从 12 数到 {1} 分，在哪一格？」
It is # now. Move the hands to show the time #|现在 {1}，拨到 {2} 分钟以后|「会不会过了下一个整点？先走到整点，再走剩下的。」
Move the hands. Make the clock show # minutes to #|把钟拨到差 {1} 分 {2} 点|「差几分，长针从 12 往回数几格？短针到 {2} 了没有？」
Move the hands. Make the clock show #|把钟拨到 {1}|「先拨长针：几分在哪一格？短针在哪两个数中间？」
Which words say|哪句话说的是钟上的时间|「过了半点没有？没有就说过几分，过了就说差几分。」
How many minutes is it until #|到 {1} 点还有几分钟|「从长针现在的地方到 12，还有几格？」
The * starts at the time on|钟上是开始的时间，过几分钟结束，是几点|「先走到下一个整点，用掉几分？还剩几分？」
The * leaves at the time on|钟上是出发的时间，过几分钟到，是几点|「先走到下一个整点，用掉几分？还剩几分？」`,
    mt_4emC463IyW: `
Which one takes the longest|哪件事用的时间最长|「每件事几点开始、几点结束？各用了多久？」
The clocks show when|两个钟是开始和结束，一共几分钟|「从开始到下一个整点是几分？再到结束呢？加起来。」`,
    mt_IL86kadLSS: `
The clock shows the time now. What time will it be in (#|half)|看钟：再过一会儿是几点|「现在几点？加上去，会不会过了下一个整点？」`,
    mt_4m8BimI4G5: `
* wants to know how long|上午到下午过了多久，别人算的，点出第一个错的步骤，再说为什么|「从开始到中午 12 点是多久？自己算第一步，对得上吗？」
Put the times|把一天的时间排好，从最早的开始|「先分上午（am）和下午（pm），再比几点。12 点多的放哪？」
The * starts at # am and ends at #.|从上午到下午一共多久|「先算到中午 12 点，再算下午的，加起来。」
The * starts at # am and ends|从上午到下午，一共多久。中间有休息的要减掉|「先算到中午 12 点，再算下午的，加起来。有没有休息要减？」
The * starts at # am and goes|上午开始，过几小时结束，是几点|「先数到中午 12 点，用掉几小时？还剩几小时？」`,
    mt_tVvZVWO5d6: `
What is the date of the|这个月第几个星期几，是几号|「先找到第一个，再一个星期一个星期往下数。」
* on # *. **weeks later|几个星期以后是几号|「一个星期是 7 天。往下一行就是一个星期，要走几行？」
Today is ***holiday starts tomorrow|假期明天开始，放几天，最后一天是几号|「第一天是几号？第一天算一天，再往后数。」
Today is ***How many days is it until|今天到派对还有几天|「从明天开始数，数到那一天是几天？」
Today is ***What day of the week is the concert|几天以后是星期几|「过 7 天还是同一个星期几。再多几天？」
How many * are there in|这个月有几个这样的星期几|「先找到第一个，再一个星期一个星期往下数，有几个？」
What day|查日历：这一天是星期几|「先用手指找到这一天，再往上看是哪一列？」`,
    mt_bj1YCgNWUx: `
Put the months|把月份按先后排好|「从题目说的那个月开始，下一个月是哪个？」
Put the days|把星期几按先后排好|「从题目说的那一天开始，第二天是星期几？」
Today is ***tomorrow|看日历：明天是星期几|「先找到今天，再往后走一天，是星期几？」
Today is ***yesterday|看日历：昨天是星期几|「先找到今天，再往回走一天，是星期几？」`,
    mt_EXlmTURK_o: `
* party is on **before that|派对前几天寄的卡片，那天是星期几|「先找到派对那天，再往回数，满 7 天就是同一个星期几。」
Today is ***What day of the week|再过几天是星期几|「先找到今天，再往后数，满 7 天就是同一个星期几。」
Today is ***What date|再过几天是几号|「先找到今天，再往后数。会不会到了下个月？」`,
    'mt_-P1kdZhHbL': `
Look at the scale. Which is (heavier|lighter)|看天平：哪一样{1}|「天平哪边低？低的那边是重还是轻？」`,
    mt_zd0YkB3xNj: `
The scale is level. How many cubes weigh the same as the * alone|天平是平的，{1}一个抵几块积木|「两边一样重。那边多出来的积木先拿走，剩几块？」
Both scales are level. How many cubes heavier|两个天平都平，一样东西比另一样重几块积木|「每一样各抵几块积木？差几块？」`,
    mt_bnwHo5wfCD: `
Look at all three scales. Which is the (heaviest|lightest)|三个天平一起看，四样里哪一样是{1}|「先看一个天平，谁重？再拿它和别的比。」
Both scales are level. Which is|两个天平都平，两样东西哪一样更重或更轻|「每一样各抵几个同样的东西？抵得多的重还是轻？」`,
    mt_KaF0SQvaiu: `
Look at where the * starts|看尺：{1}有多长|「从 0 开始量了吗？两头各在几？中间有几格？」
How much (taller|longer) is|两样东西差多少，看图上的数|「两样各是多少？长的减短的。」`,
    mt_6oxQPNLHNv: `
How much water|两个水壶一共有多少水|「每个壶的水面到哪一条线？一格是多少？再加起来。」
How much more water|一个壶比另一个多多少水|「每个壶的水面到哪一条线？一格是多少？再减。」
How much (taller|longer) is|量出两样，差多少|「各是多少？单位一样吗？大的减小的。」
The scale is level. How many grams does the * weigh|天平是平的，{1}有几克|「另一边一共几克？这边还有没有别的砝码要减掉？」
The * are put end to end|两样接在一起，一共多长|「各是多长？单位一样吗？再加起来。」`,
    mt_4lp_b5Pzik: `
How much more water will fill the jug up to the #|再加多少水才到 {1} 升那条线|「现在水面在哪一条线？到 {1} 还差几格？」
How much water|壶里有多少水|「水面到哪一条线？一格是多少？」`,
    mt_e7tLi9SCIE: `
Put the lengths in order. Start with the (longest|shortest)|把长度排队，从{1}开始|「单位一样吗？先都换成同一种，再比。」
The ribbon is # long|丝带长 {1} 根长棍，换成短棍是几根|「一根长棍等于几根短棍？那 {1} 根呢？」
The ribbon is measured|用长棍和短棍量丝带，哪个说得最准|「量完还剩一小段，哪种棍子剩得少？」
A rope is #|绳子长 {1} 米，换成厘米是多少|「1 米是几厘米？那 {1} 米呢？」
* measures the same table|用不同的东西量同一张桌子，哪个量出来的数最大或最小|「用小的东西量，要用得多还是少？」
* and * measure the same bench|两个人量同一张长椅，谁的棍子长或短|「棍子长，用的根数多还是少？」
A desk is #|桌子长 {1} 个小的，换成大的是几个|「几个小的等于一个大的？{1} 里有几个这么多？」
It takes #|用大的要 {1} 个，换成小的，可能要几个|「小的每个少一点，那要用得更多还是更少？」`,
    'mt_wE7-Gs9ENL': `
A garden is|花园一圈有多长，别人算的，点出第一个错的步骤，再说为什么|「有几条边？每条都加了吗？」
This shape is a rectangle|长方形，绕一圈有多长|「没写数的那两条边是多长？四条都加了吗？」
Two sides have no|有两条边没写数，先算出来，再算一圈|「对面的边一共多长？那这条缺的是多少？」
An ant walks|蚂蚁沿着边走一圈，走了多远|「从一个角开始，每条边都加了吗？有没有加两次？」`,
    mt_y1n0Zwhoca: `
How many squares|这个图形盖住几格|「一格一格点着数，有没有漏掉的？」
Two half squares|两个半格算一格，一共几格|「先数整格，再数半格。两个半格合成几格？」
Some tiles|地上铺了几块砖，铺满一共要几块|「一行几块？有几行？」`,

    // Shapes, places, graphs and chance
    mt_sBcRdUfAzV: `
Fold each * down the middle. Which one is NOT|把{1}对折，哪一只两边不一样|「看左边的一个点，右边同样的地方也有吗？」
Fold each * down the middle. Which one is the same|把{1}对折，哪一只两边一样|「看左边的一个点，右边同样的地方也有吗？」
Which shape has # more sides? than a *?|哪个图形比{2}多 {1} 条边|「{2}有几条边？再多 {1} 条是几条？」
How many corners|两个图形一共几个角|「第一个有几个角？第二个呢？加起来。」`,
    mt_zuOGOGFAKb: `
How many of these shapes have #|有几个图形正好是 {1} 条边|「每个都点着边数一遍，数过的做个记号。」`,
    mt_fEuoBYw6bU: `
Which object can roll|哪个东西能滚，也能平着站稳|「有没有弯的面？有没有平的面？两样都要有。」`,
    'mt_Mnodea7mG_': `
The dashed lines are at the back. How many (faces|edges|corners)|虚线是背面看不见的。它有几个{1}|「先数看得见的，再数背面的。数过的做个记号。」`,
    mt_UooUHC_V7U: `
I have # faces|按线索猜是哪个立体图形|「看第一条线索，哪些可以划掉？再看第二条。」
|按线索猜图形|「看第一条线索，哪些可以划掉？再看第二条。」`,
    mt_Xt1cRqaBOW: `
|按线索猜平面图形|「看第一条线索，哪些可以划掉？再看第二条。」`,
    mt_MFfYcnv6Tv: `
**On which clock|哪个钟的两根针正好成直角|「拿一张纸的角去比，正好一样吗？」
**How many right angles does|这个图形有几个直角|「拿一张纸的角，一个角一个角去比。」
Which shape has exactly #|哪个图形正好有 {1} 个直角|「拿一张纸的角去比，每个图形各有几个？」`,
    mt_8OAGVdeTJ_: `
Which angle is open the|哪个角张得最开或最小|「只看张开多少，不看边画得多长。」
Which angle below|下面哪个角和这个张得一样开，可能转过方向|「把头转一转再看。边长不一样要不要紧？」`,
    mt_h0CVtqI2xo: `
A right angle is like|和书角（直角）比，这个角多大|「拿纸角比一比：比直角小，正好，还是比直角大？」
Put the angles|把角排队，从张得最小的开始|「哪个张得最小？先找比直角小的。」
An acute|锐角比直角小。哪个是锐角|「拿纸角比一比，哪个比直角小？」
An obtuse|钝角比直角大。哪个是钝角|「拿纸角比一比，哪个比直角大？」`,
    mt_u23IGDxOpk: `
Which two lines are (parallel|perpendicular)|哪两条线{1}|「平行是永远碰不到，垂直是碰出一个方角。你找的是哪一种？」
How many pairs|这个图形有几对平行的边|「一条边一条边看：对面有没有永远碰不到的？」
At how many corners|这个图形有几个角的两条边垂直|「拿一张纸的角去比，哪几个正好？」
Which line is (parallel|perpendicular) to|哪条线和红线{1}|「平行是永远碰不到，垂直是碰出一个方角。和红线比，是哪一种？」
Which line is (vertical|horizontal)|哪条线是{1}的|「像旗杆一样直上直下，还是像地面一样平？」`,
    mt_hR2Y7NhMSY: `
The dashed line is a fold line|虚线是折线，哪一块能把另一半补齐|「这一点离折线几格？另一边也要几格？」`,
    mt_hRZyKvz1KN: `
Fold the shape|沿哪条线对折，两边正好重合|「想象折过去，尖角会不会碰到尖角？」
A fold line makes two halves that match. How many|这个图形有几条对折的线|「竖着折行吗？横着呢？斜着呢？」
A fold line makes two halves that match. Which shape has exactly #|哪个图形正好有 {1} 条对折的线|「每个图形竖着、横着、斜着都试一试。」`,
    mt_TdV9YGJEoY: `
How do you get from the * to the *?|从{1}到{2}，要怎么走|「先往左还是往右，走几格？再往上还是往下？」
Where is the *?|图里的{1}在哪里|「在哪一行？在左边、中间，还是右边？」
What is in the * row|在图里找到这个位置，那里是什么|「先找对哪一行，再看左、中、右。」
Start at the|从一样东西出发，照指令走，走到哪|「用手指走：先往哪边走几格，再往哪边走几格？」`,
    mt_61Pa4Eksva: `
Start in square|从一格出发，照指令走，停在哪一格|「先找到开始的那一格，再往哪边走几格？」
Some letters and numbers have rubbed off this map. Which square is the * in|地图边上有些字母和数字擦掉了，{1}在哪一格|「先把缺的字母和数字补上，再看是哪一列、哪一行。」
What is one square (above|below) *?|{2} 的{1}一格是什么|「先找到 {2}，再往哪边走一格？」
What is one square|某一格旁边的一格是什么|「先找到题目说的那一格，再往哪边走一格？」
What is in square *?|{1} 这一格里是什么|「先看下面的字母，再看旁边的数字。」
Which square is the * in|{1}在哪一格|「先看下面的字母，再看旁边的数字，是哪一格？」`,
    mt_w4cUnN_SsQ: `
You can go across, up or down, but never corner to corner. What is the closest to the *?|只能横着、竖着走，离{1}最近的是什么|「从它出发，到每一样要走几格？别斜着走。」`,
    mt_HX8VtJRt0Y: `
Each square is # metres|一格 {1} 米，沿着路走，往一个方向一共走几米|「那个方向在地图的哪一边？走了几格？一格几米？」
Start in square|从一格出发，照东南西北走，停在哪一格|「上面是北。先走哪边几格，再走哪边几格？」`,
    mt_c29FaCTNsx: `
*Find the most|最多的和最少的差几个|「哪一行最多，是几？哪一行最少，是几？多的减少的。」
*altogether|图里全部加起来是几个|「每一行各是几个？有没有漏掉一行？」
How many * more|图里两行差几个|「两行各是几个？多的减少的。」
How many|图里这一行有几个|「先找对哪一行。画记一捆是几个？」
Put the * in order from (most to fewest|fewest to most)|把几行按多少排好，第二个是哪个|「每一行各是几个？先找最多的，第二多的呢？」`,
    mt_VhBH8wrFC6: `
How many more|条形图上两根差几个|「每根的顶对着旁边的几？多的减少的。」
How many fewer|条形图上两根差几个|「每根的顶对着旁边的几？多的减少的。」
How many * on * and * altogether|条形图上，两天加起来是几个|「这两根的顶各对着几？加起来。」
How many children chose * or|条形图上，两种加起来是几个|「这两根的顶各对着几？加起来。」
**altogether|条形图上全部加起来是几个|「每根的顶各对着旁边的几？有没有漏掉一根？」
Find the most|最多的和最少的差几个|「哪根最高，是几？哪根最矮，是几？」
Put the * in order|条形图上按多少排好，第二个是哪个|「哪根最高？第二高的是哪根？」
|看条形图回答|「先找对是哪一根，它的顶对着旁边的几？」`,
    mt_r8XnXwRA6g: `
How many * altogether|图里一个代表好几个，算出一共几个|「先看说明：一个图代表几个？半个呢？」
How many * (more|fewer)|图里一个代表好几个，两行差几个|「先看说明：一个图代表几个？两行差几个图？」
How many (more|fewer)|图里一个代表好几个，两行差几个|「先看说明：一个图代表几个？两行差几个图？」
How many *not|图里一个代表好几个，除了这一样，别的一共几个|「先看说明：一个图代表几个？哪一行不要算？」
|图里一个代表好几个，看图回答|「先看说明：一个图代表几个？半个呢？」`,
    'mt_iFFKZd-Vgv': `
* spins the arrow. Which colour is (least likely|most likely)|转转盘，哪个颜色{2}|「哪个颜色占的地方最大？哪个最小？」
* turns these cards|牌翻过来打乱，抽一张，有多大可能是题目说的那种|「一共几张？符合的有几张？多半是，还是少半是？」
* takes out # * marbles and keeps|先拿走几颗不放回去，再闭着眼拿一颗，有多大可能是题目说的颜色|「现在罐子里还剩几颗？这个颜色有几颗？」
* takes one marble without looking. How likely is it to be (red|blue|green|yellow) or (red|blue|green|yellow)|闭着眼拿一颗弹珠，有多大可能是{2}或{3}|「一共几颗？这两个颜色加起来有几颗？」
* takes one marble without looking. How likely is it to be (red|blue|green|yellow)|闭着眼拿一颗弹珠，有多大可能是{2}|「一共几颗？这个颜色有几颗？」
* takes one marble from a jar without looking. For which jar is * (likely|unlikely|certain|impossible)|哪个罐子，拿到{2}弹珠是“{3}”|「每个罐子里，{2}的占多少？全是、多半、很少，还是没有？」
* wants a * marble and takes one without looking. Which jar gives the (best|worst)|想要{2}弹珠，哪个罐子的机会{3}|「只看颗数够吗？每个罐子里{2}的占多少？」`,
    mt_QpJydot2Kh: `
One number is missing in the table|表里缺一个数，从图上找到，再算两样差几个|「缺的那个，在图上是几？再拿多的减少的。」
Read the graph|看图，把同样的数填进表|「一格是几？每根的顶对着几？」
In a picture graph, every picture stands for #|图里一个代表 {1} 本，有几个图，是几本|「一个图是 {1} 本，这一行有几个图？」
* makes tally|画记几捆又几根，一共几只|「一捆是几？有几捆？再加几根？」
Both displays|两张图应该一样，哪一列画错了|「一列一列对：这张是几，那张是几？」
You draw a column|要画条形图，旁边的数每格加几合适|「最大的数是多少？每格加 1 要几格，画得下吗？」
* draws a picture graph. Every picture stands for #|图里一个代表 {2} 票，还要再画几个图|「一共要画几个图？已经画了几个？」
* wants to see|想一眼看出哪个最多，看哪一种最快|「看数字要一个一个比，看什么可以不比就知道？」
* needs the exact|想知道准确的数，看哪一种最好|「哪一种直接写着数，不用猜？」
**How high must|另一张图里这根应该画到几|「先在一张里找到这一天是几，另一张也要一样。」
* makes a picture graph with the same numbers. Every picture stands for #|改成一个代表 {2} 个的图，要画几个图|「先看是几，再看每 {2} 个画一个，要几个？」`,

    // Grammar and words. The sentence itself is not translated
    mt_QEr24lqzvH: `
Which sentence is written|哪一句写得完全对？看句首和句末|「开头大写了吗？句末有没有标点？」`,
    'mt_u1-UfD0rTH': `
Which mark goes|句末该放哪个标点|「这句是在问人、在说一件事，还是在喊？转告别人问了什么，算不算在问？」`,
    mt_uM6q_KBWKy: `
Tap the word that needs|哪个词要大写？点出来|「哪个是人名、地名、星期几，或者 I？」
Which sentence|哪一句写得完全对？看名字的大写|「哪个是人名、地名、星期几？都大写了吗？不是名字的有没有多写？」`,
    mt_yBJyCfhtem: `
**Tap the action|点出表示动作的词（动词）|「这句里谁在做什么？做的那个词是哪个？」
**Tap the naming|点出人或东西的名字（名词）|「哪个词是看得到、摸得到的人或东西？」
Two things happen here.**Tap the word that tells|句子里有两件事，点出题目问的那个人做的动作|「题目问的是谁做的事？句子里有哪两个动作词？各是谁做的？」
**Tap the one that is an action|同一个词出现两次，点出其中作动作（动词）的那一个|「这个词在两个地方意思一样吗？哪一边是说做什么？」
**Tap the one that is a naming|同一个词出现两次，点出其中作名字（名词）的那一个|「这个词在两个地方意思一样吗？哪一边是东西的名字？」`,
    mt_qzwQAOfurw: `
**Tap the describing|点出说“什么样子”的词（形容词）|「哪个词在说它是什么样子的？」
Which word tells how|哪个词在说怎样做的|「他是怎样做的？句子里哪个词告诉你？」
Which word tells when|哪个词在说什么时候|「是什么时候的事？句子里哪个词告诉你？」
What (is|are) * like|哪个词在说它是什么样子的（形容词）|「题目问的是哪样东西？紧挨着它前面的是哪个词？」
**Tap the action|点出表示动作的词（动词）|「这句里谁在做什么？」
**Tap the naming|点出人或东西的名字（名词）|「哪个词是人或东西？」
Two things happen here.**Tap the word that tells|句子里有两件事，点出题目问的那个人做的动作|「题目问的是谁做的事？句子里有哪两个动作词？各是谁做的？」
**Tap the one that is a describing|同一个词出现两次，点出其中形容某样东西的那一个|「这个词在两个地方意思一样吗？哪一边在说是什么样子的？」
**Tap the one that tells how|同一个词出现两次，点出其中说怎样做的那一个|「这个词在两个地方意思一样吗？哪一边在说怎样做的？」
**Tap the one that tells when|同一个词出现两次，点出其中说什么时候的那一个|「这个词在两个地方意思一样吗？哪一边在说什么时候的？」`,
    mt_37QCuGOxFe: `
The missing word sounds just like|空着的词和引号中的词读音一样，写出对的那个|「两个词读音一样，意思各是什么？这一句说的是哪个？」`,
    mt_sZXPK1FnRB: `
Which word fits|空着的地方，用哪个词代替这个人或东西|「说的是一个人还是好几个？是在做事的，还是被怎样的？」`,
    mt_9yFAtUkoYr: `
(Who or what|What) does “*” mean here|句子里带记号的“{2}”，说的是谁或什么|「把每个选项换进去读一遍，哪一个说得通？」
Which word fits|空着的地方，用哪个词接着说前面的人或东西|「前面说的是人还是东西？」`,
    mt_enj1sMcfOT: `
Type “*” so that|把“{1}”变一变，放进句子里|「这是以前的事还是现在的事？哪个词告诉你？」
Which (word|one)|空着的地方，动词该用哪一种|「这是以前的事还是现在的事？哪个词告诉你？」`,
    mt_u7Jxjjatkh: `
Type “*” so that|把“{1}”变一变，放进句子里|「前面说的是一个还是好几个？」
Which word|空着的地方，动词该用哪一种|「前面说的是一个还是好几个？」`,
    'mt_Of-WsrRQ8B': `
Type “*” so that|把“{1}”变一变，放进句子里|「别的动词说的是以前、现在，还是以后？这个也要一样。」
Which (word|one)|空着的地方，动词该用哪一种|「是以前、现在，还是以后的事？哪个词告诉你？」`,
    mt_B8JOz79O6t: `
Which word fits|空着的地方，填哪个词对？（在哪里、什么时候，或把话连起来）|「把每个词放进去，画出来是什么样子？哪个说得通？」`,
    mt_IntmJBg4VQ: `
The missing word is short for “*”|写出“{1}”缩短以后的写法|「哪几个字母不见了？撇号就放在那里。」
Which word fits|空着的地方，填哪个词对？看撇号的位置|「不缩短，原来是哪两个词？撇号代替了哪几个字母？」`,
    mt_mKAZTqItRG: `
The missing word is short for “*”|写出“{1}”缩短以后的写法|「哪几个字母不见了？撇号就放在那里。」
**Type “*” so that it shows the owner|把题目里引号中的词变一变，说明东西是它的。看撇号|「主人是一个还是好几个？撇号放哪里？」
Which sentence|哪一句的撇号用对了|「每个撇号：是省了字母，还是说东西是谁的？只是“好几个”的，要不要撇号？」
**fits in the gap|空着的地方填哪个？看撇号|「后面的东西是他的吗？主人是一个还是好几个？还是只在说“好几个”？」`,
    mt_HdI1y5KsBl: `
The missing word is short for “*”|写出“{1}”缩短以后的写法|「哪几个字母不见了？撇号就放在那里。」
**Type “*” so that it shows the owner|把题目里引号中的词变一变，说明东西是它的。看撇号|「主人是一个还是好几个？撇号放哪里？」
Which sentence|哪一句的撇号用对了|「主人是一个还是好几个？撇号在 s 前面还是后面？」
|东西是好几个主人的，撇号放在哪里|「主人是一个还是好几个？哪个词告诉你？那撇号放 s 前面还是后面？」`,
    mt_wtbCz5hBdw: `
Which one is a whole|哪一个是完整的一句话|「有没有说谁？有没有说做了什么？」
Which one is written|哪一个写得对？两句话不能只用逗号接起来|「读出声，这里是一句还是两句？第一句到哪里说完？」`,
    mt_ntqNLHsj5n: `
Which sentence|哪一句的逗号放对了|「一共说了几样东西？每两样中间有什么隔开？最后两样中间呢？」`,
    mt_own_speech: `
Which sentence|哪一句的引号和标点放对了|「哪几个字是他嘴里说出来的？引号有没有正好包住？」
Which one fits|故事里空着的地方，哪个的引号和标点对|「哪几个字是他嘴里说出来的？逗号在引号里面还是外面？」`,
    mt_YXVQaufkKO: `
Which word|用哪个词把两样连起来|「这两样是都要，是选一个，还是前后相反？」`,
    'mt_wq-1OJ_8s5': `
Which one has its comma|哪一句的逗号放对了|「先说的那半句到哪里停？主要的话从哪里开始？」
Which word|用哪个词把两半句连起来|「后半句是原因、转折，还是时间？」`,
    mt_RioBUxHz1X: `
Type “a” or “an”|空着的地方写 a 还是 an|「后面那个词开口是什么音？」
Which word|空着的地方，填哪个词对|「后面说的是一个还是好几个？它开口是什么音？」`,
    mt_own_comparing: `
Type “*” so|把“{1}”变一变，放进空格|「是两个比，还是三个以上比？后面有没有 than？」
What fits|空着的地方，用比较的哪一种写法|「是两个比，还是三个以上比？后面有没有 than？」`,
    mt_nFBLNoChD0: `
Which word|空着的地方，填哪个词对？看一个还是好几个|「这里说的是一个还是好几个？好几个的时候，这个词怎么变？」
Type the word for more than one “*”|写出“{1}”好几个时的写法|「一个是“{1}”，好几个怎么说？念给我听。」`,
    mt_own_same: `
Type (a|the) word that means the same as “*”|写一个和“{2}”意思差不多的词，说得通就算对|「换一个词说同一件事，你会怎么说？」
Which means nearly|哪个词和画线的词意思差不多|「换成这个词再读一遍，意思变了吗？」`,
    mt_oL9s_bufDp: `
Type a word that means the opposite of “*”|写一个和“{1}”意思相反的词，说得通就算对|「不是这样，那是怎样？」
Type the opposite of “*”|写出和“{1}”意思相反的词|「不是这样，那是怎样？」
Which is the opposite|哪个词和画线的词意思相反|「不是这样，那是怎样？」`,
    mt_aw0PldeT_L: `
Type one word that means “*”. It (ends|begins) with “*”|用词头或词尾造一个词，意思是“{1}”|「先找中间那个小词，再加上 {3}。」
What does the word|画线的词是什么意思？看词头和词尾|「把头尾盖住，中间是哪个你认识的词？加上头尾，意思怎么变？」
Which word|空着的地方，用这个词的哪一种样子|「这里说的是人、动作，还是样子？」`,
    mt_HrgDjxcWvf: `
Type one word that means “*”. It (ends|begins) with “*”|用词头或词尾造一个词，意思是“{1}”|「先找中间那个小词，再加上 {3}。」
What does the word|画线的词是什么意思？看词头和词尾|「把头尾盖住，中间剩下哪个你认识的词？加上头尾，意思怎么变？」
Which word|空着的地方，用这个词的哪一种样子|「这里说的是样子，还是怎样做的？」`,
    mt_70Ys4i1AB1: `
What goes after “*”|“{1}”后面接哪个词，合成对的词|「一个一个接上去念，哪个是真的词？意思对得上吗？」
Tap the word that is made|点出由两个小词合成的词|「哪个词能从中间切开，两边都是你认识的词？」
Which word|句子说的是哪个合成的词|「两个小词各是什么意思？合起来是不是句子说的？」`,
    mt__3hJj0H4HF: `
Which word fits in both|哪个词放进两句都对？它有两个意思|「把每个词两句都放一放，哪个两句都说得通？在两句里各是什么意思？」
What does “*” mean|“{1}”有好几个意思，在这句里是哪一个|「把每个意思放回句子里，哪个说得通？哪个词告诉你？」`,
    'mt_6-MYToNZ39': `
You have met this word before. What does “*” mean|前几天学过的“{1}”，换了一句话，是什么意思|「上次在哪句话里见过？这一句里哪几个字帮你想起来？」
Look for clues. What does “*” mean|从前后的话猜“{1}”是什么意思|「盖住这个词，你会填什么？前后哪句话告诉你的？」`,
    mt_VLu59hpQ4T: `
These go from|这些词从弱到强排好了，中间缺哪个|「两头的词哪个更厉害？中间的要比第一个强、比最后一个弱。」
Which word|几个意思差不多、轻重不同的词，哪个最合适|「句子里说得很厉害，还是一点点？哪个词的力气正好？」
|程度不同的词，哪个最合适|「哪个最轻？哪个最重？句子里要的是哪一种？」`,
    mt_own_abc: `
Put **in ABC order. Tap the one that comes (first|last)|按字母顺序排，点出排在{2}的词|「先看第一个字母。一样的话，看第二个？」
**in ABC order. Which one|词按字母顺序排好了，中间缺哪个|「看两头的词：第一个字母一样吗？一样就看第二个、第三个。」`,
  };

  // Round six: other stories and diagrams. A line for every one of these points that no line above fits yet
  const LAST = {
    'mt_AR-K72OIIO': '又乘又加的应用题：先算出每份一样多的，再加上另外的|「哪一部分是几个一样多的？哪一部分是另外加的？」',
    'mt_p-nbe0w_lf': '两三步的应用题：先想最后问什么，再一步一步算|「题目最后问什么？你分几步？每一步算的是什么？」',
    'mt_hyvHv2BCwb': '分得越多，每一份越小：同一个东西切的份数不同，一份的大小也不同|「同一块比萨，分给 4 个人和分给 2 个人，谁的那块大？」',
    'mt_-hTTat0mBR': '什么是一半：两份要一样大|「这两份一样大吗？不一样大，能不能叫一半？」',
    'mt_VAWV_l7J0D': '20 以内的故事题：先看是变多了还是变少了|「故事里是变多了还是变少了？那是加还是减？」',
    'mt_Zdv-b-iW5K': '乘除的故事题：几个一样多的组，求总数或每组几个|「一共几组？每组几个？要找的是总数，还是每组几个？」',
    'mt_Mnodea7mG_': '立体图形的面、棱和角：看着图一个一个数|「拿个盒子来数：几个面？几条棱？几个尖角？」',
    'mt_8OAGVdeTJ_': '角的大小：看两边张得多开，不看边画得多长|「哪个张得更开？边画得长，角会变大吗？」',
    'mt_CDa5AVakLE': '两步加减的故事题：先算第一步，再用得数算第二步|「先算什么？为什么先算它？」',
    'mt_yTWxkzzoOZ': '加减应用题：一件事接着一件事，先算哪一步|「先发生了什么？然后又发生了什么？先算哪一步？」',
    'mt_hR2Y7NhMSY': '补全对称的另一半：离折线几格，另一边也几格|「这一点离中间的线几格？另一边也要几格？」',
    'mt_g3W0mdADVu': '一半和四分之一：把它们和整份的分法对上|「12 个分成 4 份一样多的，一份几个？」',
    'mt_fEuoBYw6bU': '给图形分类：看边的数目、平的面和弯的面|「你是按什么分的？边数，还是平的和弯的？」',
    'mt_MFfYcnv6Tv': '直角和转直角：拿纸的角去比一比|「拿纸角去比，正好一样，还是大一点、小一点？」',
    'mt_M5PPDJStGm': '顺着数和倒着数：一个一个地数|「从这个数接着往后数 5 个，再往回数 5 个。」',
    'mt_h0CVtqI2xo': '锐角和钝角：比直角小还是比直角大|「比直角小还是大？」',
    'mt_YzM5goBctT': '十分之一：把一条平均分成 10 份|「一条平均分成 10 份，一份叫什么？」',
    'mt_u23IGDxOpk': '平行和垂直：两条线是不是一直一样远|「这两条线一直画下去，会不会碰到？」',
    'mt_0XxyaQLRhn': '看钟读时间：短针看几点，长针看几分|「短针指在哪两个数中间？长针指 6 是什么意思？」',
    'mt_ezc2m_0dzN': '减法就是还差几：缺的数用加法倒回去找|「10 减 8，你想想 8 再加几是 10？」',
    'mt_PZ909yPrEC': '乘法是几个一样多的加起来：数一数有几组、每组几个|「有几组？每组几个？写成加法是什么？」',
    'mt_U0waNfD8PB': '比大小：先比最大的那一位|「你怎么比这几个数？先看哪一位，再看哪一位？」',
    'mt_19j_5AuuQI': '在数轴上找数：先看两头和每一小格|「这条线从几到几？一小格是多少？」',
    'mt_-P1kdZhHbL': '比轻重：中间那个比来比去|「哪边低？低的那边是重还是轻？」',
    'mt_8gy7uxRlF6': '10 个十是 100：几个十合起来是多少|「10 个十合起来是多少？那 12 个十呢？」',
    'mt_EXlmTURK_o': '时间单位：几天前、几天后，一个星期有几天|「从今天往后数还是往前数？一个星期是几天？」',
  };
  for (const [id, line] of Object.entries(LAST)) LINES[id] = `${LINES[id] ?? ''}\n**Which sentence says why?|这一题问哪一句说出了为什么|「先看题里谁和谁比，再一句一句看哪句在讲道理。」\n**|${line}`;

  const ESC = { '?': '\\?', '.': '\\.', '+': '\\+', '$': '\\$', '[': '\\[', '/': '\\/' }, NUM = '(\\$?\\d(?:[\\d ,.:/]*\\d)?c?)';
  const read = text => text.trim().split('\n').map(l => {
    const cut = l.lastIndexOf('|'), mid = l.lastIndexOf('|', cut - 1), english = l.slice(0, mid);
    return { english, zh: l.slice(mid + 1, cut), ask: l.slice(cut + 1), like: new RegExp('^' + english.replace(/\(\*\)/g, '*').replace(/s\?/g, '\u0001').replace(/[?.+$[/]/g, c => ESC[c]).replace(/\u0001/g, 's?').replace(/《\*》/g, '\u0002').replace(/\*\*/g, '(.{0,240}?)').replace(/\*/g, '([^.?!]{0,90}?)').replace(/#/g, NUM).replace(/\u0002/g, '《([^》]*)》')) };
  });
  const LISTS = Object.fromEntries(Object.entries(LINES).map(([k, v]) => [k, read(v)]));
  const fill = (text, got) => text.replace(/\{(\d)\}/g, (_, n) => { const x = (got[n] ?? '').trim(); return TELL[x] ?? TELL[x.replace(/^one /, '')] ?? x; });
  // What the page says about one question. known: there is a line for it
  function of(topic, ask) {
    const t = String(ask ?? '').replace(/\s+/g, ' ').trim();
    for (const l of [...(Object.hasOwn(LISTS, topic) ? LISTS[topic] : []), ...LISTS.any]) { const got = l.like.exec(t); if (got) return { zh: fill(l.zh, got), ask: fill(l.ask, got), known: true }; }
    return { zh: '', ask: '「题目问的是什么？你第一步先看哪里？」', known: false };
  }
  return { of, LISTS };
})();

if (typeof module !== 'undefined') module.exports = QUESTION_WORDS;
