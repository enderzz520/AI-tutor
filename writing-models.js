// The same topic written three times: good, better, best. One set for a story and one for an opinion, all written by us.
// A child opens them at the end of step 4, after the own text. Grown-ups open them on the parent page, with a line of Chinese for every note.
// To change a text: [aspect|words] gives these words the colour of the aspect. Every aspect that has a note needs its words in the text, and the other way round.
//   The aspects are what the national writing test looks at, in our own words. next: what the text after it does better

const MODEL_ASPECTS = { ideas: ['Ideas', '想法'], structure: ['Order', '结构'], words: ['Words', '用词'], sentences: ['Sentences', '句子'], marks: ['Marks', '标点'], spelling: ['Spelling', '拼写'] };
const MODEL_LEVELS = [['Good', '中等'], ['Better', '好'], ['Best', '最高档']];
const WRITING_MODELS = {
  story: { ask: 'One day, something strange falls from the sky. Write the story.', texts: [
    { paras: [
      '[structure|One day, Ruby was at home.] She looked out of the window. [ideas|It was raining socks!] There were red socks and blue socks.',
      'Ruby went outside with her brother Tom. The socks were everywhere. [structure|They could not find the path.]',
      'They got some bags and picked up the socks. [structure|Then the rain stopped.] [marks|They gave the socks to their friends. Ruby was happy.]',
    ], notes: {
      ideas: ['Raining socks is a fun idea.', '下袜子雨，这个想法有趣。'],
      structure: ['It has a beginning, a problem and an end.', '有开头，有麻烦，有结尾。'],
      marks: ['Every sentence has a capital letter and a full stop.', '每句都有大写和句号。'],
    }, next: ['The next one shows us more and lets people talk.', '下一篇写得更细，人物也开口说话。'] },
    { paras: [
      'On Saturday morning, Ruby heard a soft thud on the roof. [sentences|When she looked out of the window, it was raining socks!]',
      'Ruby and Tom ran outside. [words|Stripy socks and woolly socks] were falling on the grass. [marks|“This is fun!” said Tom.]',
      '[structure|But then] [ideas|the socks covered the path, the letterbox and Dad’s car.] Nobody could drive down the street.',
      '[structure|First,] they pushed the socks away with a broom, but more came down. Then Ruby had an idea. “Let’s ask our whole street to help,” she said. Soon, twenty people were filling bags.',
      '[structure|At last,] the sun came out and the socks stopped. Ruby put on a warm pair, because her feet were very wet.',
    ], notes: {
      ideas: ['The problem gets bigger and bigger.', '麻烦越来越大。'],
      structure: ['These words show us each new part.', '这些词告诉我们，新的一段开始了。'],
      words: ['We can see these socks.', '用词具体，看得见是什么袜子。'],
      sentences: ['“When” joins two ideas in one sentence.', '用 when 把两个意思连成一句。'],
      marks: ['Talking marks go around the words that Tom says.', 'Tom 说的话放在引号里。'],
    }, next: ['The next one has a surprise and stronger words.', '下一篇有意外，用词也更有力。'] },
    { paras: [
      '[sentences|Thud. Something soft landed on the roof.] Ruby raced to the window and [words|pressed her nose against the cold glass]. Socks were tumbling out of the clouds!',
      'Tom was already outside, leaping about in a stripy pile. At first, it was the best morning ever. They even built a sock snowman with a crooked smile.',
      '[structure|But the socks kept falling.] They buried the letterbox. They [words|swallowed] Dad’s car. By lunchtime, nobody could see the front door.',
      '[marks|“We have to stop it,” whispered Tom, “before our whole street disappears!”]',
      'Ruby picked up a sock and looked closely. It had a hole in the toe. So did the next one, and the next.',
      '“They’re all broken!” she gasped. [ideas|“The cloud wants somebody to mend them.”]',
      'All afternoon, the [spelling|neighbours] sat together and sewed. Then Ruby tied the mended socks to her kite, and the wind pulled them up, up, up.',
      '[structure|The last sock vanished,] and the sky turned a [spelling|brilliant] blue. A tiny note landed in Ruby’s hand. It said, “Thank you. Our toes are warm again.”',
    ], notes: {
      ideas: ['There is a reason for the strange rain. What a surprise!', '怪雨原来有原因，让人意外。'],
      structure: ['The problem grows, and the end solves it.', '麻烦变大，结尾把它解决了。'],
      words: ['Strong words make a picture in your head.', '动词有力，读着就有画面。'],
      sentences: ['One word can be a sentence. The next one is longer.', '一个词也能成句，后面接一个长句。'],
      marks: ['The talking marks stop and start again.', '一句话中间断开，引号也用对了。'],
      spelling: ['These are hard words, and they are right.', '难词也拼对了。'],
    } },
  ] },
  opinion: { ask: 'Should children learn to cook at school?', texts: [
    { paras: [
      '[structure|I think children should learn to cook at school.] [ideas|Cooking is fun because you can eat the food.] You can make soup and bread.',
      '[marks|Another reason is that you can help at home. You can cook dinner for your family.]',
      'You also learn maths when you measure things. [structure|So I think we should cook at school.]',
    ], notes: {
      ideas: ['It gives a reason with “because”.', '用 because 说出了理由。'],
      structure: ['The idea comes first, and it comes again at the end.', '开头说看法，结尾再说一遍。'],
      marks: ['Every sentence has a capital letter and a full stop.', '每句都有大写和句号。'],
    }, next: ['The next one gives an example to help a reason.', '下一篇给理由配了例子。'] },
    { paras: [
      'Children should learn to cook at school. It is useful, it is fun and it helps us eat well.',
      '[structure|First,] cooking is something we need all our lives. [sentences|If we learn now, we will be ready when we grow up.]',
      '[structure|Second,] children eat more vegetables when they cook them. [ideas|For example, my friend Sam never liked pumpkin. Then he made pumpkin soup with his nan, and he had three bowls!]',
      'Some people say that kitchens are [words|dangerous]. However, a teacher can show us how to use a knife [words|safely].',
      '[structure|Please] let us cook once a week. [marks|We will even wash the dishes!]',
    ], notes: {
      ideas: ['A real example helps us believe it.', '有真实的例子，让人相信。'],
      structure: ['These words show us each new part.', '这些词告诉我们，新的一段开始了。'],
      words: ['These words say just what the writer means.', '用词准确。'],
      sentences: ['“If” and “when” join three ideas in one sentence.', '用 if 和 when，把三个意思连成一句。'],
      marks: ['The ! makes the end sound happy.', '感叹号让结尾更有精神。'],
    }, next: ['The next one talks to you and makes you think.', '下一篇像在对您说话，让人边读边想。'] },
    { paras: [
      '[ideas|Imagine the smell of warm bread floating down the hall at your school.] Now imagine that you baked it yourself. Every school should teach children to cook.',
      '[structure|The most important reason] is that you will need to cook for your whole life. [sentences|We learn to read because we will always need words. We should learn to cook because we will always need dinner!]',
      '[structure|Cooking also] helps us with other lessons. When we [spelling|measure] flour, we are doing maths. When we watch dough rise, we are doing [spelling|science]. [marks|How many lessons can do all that before lunch?]',
      '[ideas|I know that some parents worry about hot stoves and sharp knives.] That is a [words|sensible] worry. However, we will be much safer if a teacher shows us what to do.',
      '[structure|So let’s] [words|swap one worksheet a week for a wooden spoon]. Talk to your teacher, find an old apron and help us get cooking. Our tummies will thank you!',
    ], notes: {
      ideas: ['It makes us smell the bread. It also answers people who do not agree.', '让人闻到面包香，也回应了不同意的人。'],
      structure: ['Each part does one job, and the end asks us to act.', '每段只做一件事，结尾请人行动。'],
      words: ['The words are exact, and some are playful.', '用词准，还有点俏皮。'],
      sentences: ['Two sentences with the same shape sound strong.', '两句一样的句式，读起来有力。'],
      marks: ['A question makes the reader think.', '用问句让读者想一想。'],
      spelling: ['These are hard words, and they are right.', '难词也拼对了。'],
    } },
  ] },
};
const modelText = (kind, n) => WRITING_MODELS[kind].texts[n].paras.join('\n\n').replace(/\[\w+\|([^\]]+)\]/g, '$1');

if (typeof module !== 'undefined') module.exports = { WRITING_MODELS, MODEL_ASPECTS, MODEL_LEVELS, modelText };
else {
  // One of the three at a time, with its notes in the same colours. It is a kind of desk (writing.js), so reading here adds no practice time
  globalThis.openModels = ({ kind }) => { desk = { what: 'models', from: screen, kind, at: 0 }; screen = 'desk'; };
  globalThis.modelsView = ({ kind, at, from }) => {
    const { ask, texts } = WRITING_MODELS[kind], { paras, notes, next } = texts[at], grown = from === 'parent', zh = line => grown ? `<span class="zh" lang="zh-CN">${line}</span>` : '';
    writerHeard = tidy(modelText(kind, at));
    return `<div class="writer desk models" lang="en"><header class="bar"><button data-do="closeDesk">${grown ? '返回' : 'Go back'}</button>
      <div class="which">${MODEL_LEVELS.map(([name, say], i) => `<button data-do="model" data-n="${i}" aria-pressed="${i === at}">${name}${grown ? ` ${say}` : ''}</button>`).join('')}</div>${voice() ? hearHtml(writerHeard) : ''}</header>
      <div class="three-ways"><section class="whole-text"><h1>${ask}</h1>${paras.map(t => `<p>${t.replace(/\[(\w+)\|([^\]]+)\]/g, '<mark class="$1">$2</mark>')}</p>`).join('')}</section>
      <aside><p class="ask">What is good here?${zh('好在哪里')}</p><ul>${Object.entries(notes).map(([k, [en, line]]) => `<li class="${k}"><b>${MODEL_ASPECTS[k][0]}</b> ${en}${zh(`${MODEL_ASPECTS[k][1]}：${line}`)}</li>`).join('')}</ul>${next ? `<p class="how">${next[0]}${zh(next[1])}</p>` : ''}</aside></div></div>`;
  };
  Object.assign(writingActions, { models: openModels });
  Object.assign(deskActions, { model({ n }) { hush(); desk.at = Number(n); }, hear: writingActions.hear });
}
