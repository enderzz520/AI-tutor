// Two short texts about the same question, both written by us: one that still needs help, and one that does one thing well. See writing-better.js.
// Every topic of every unit has one pair, in the order of its topics. A pair is about one thing only, so a child looks for one thing only:
//   what    'why' does a reason say why? 'detail' an example, or something we can see and hear. 'end' does it finish the job?
//   weak, strong: about the same length. *…* in the strong one is the part that does it
// The rules for the words are those of writing-data.js. test/writing-better.test.js checks the shape.
const WRITING_PAIRS = {
  snail: [
    { what: 'why', weak: 'We should eat lunch outside. It is good. Eating outside is a good idea.', strong: 'We should eat lunch outside *because then nobody has to sweep the floor*. The ants can have our crumbs.' },
    { what: 'why', weak: 'We should play outside when it rains. I like rain. Rain is the best.', strong: 'We should play outside when it rains *because worms come up to say hello*. You hardly ever see them on a dry day.' },
  ],
  boot: [{ what: 'detail', weak: 'One day Grace lost her hat. She looked for it. She found it.', strong: 'One day Grace lost her hat. She looked *in the freezer, behind the peas*. There it was, *stiff and cold*!' }],
  cushions: [
    { what: 'detail', weak: 'Our class should keep chickens. They are useful. They help people a lot.', strong: 'Our class should keep chickens. They are useful. *My uncle’s chickens ate every snail in his garden.*' },
    { what: 'detail', weak: 'We should bring toys on Fridays. We could share. Sharing is good for everyone.', strong: 'We should bring toys on Fridays. We could share. *Last week, Ben let me drive his toy crane, and now we are friends.*' },
  ],
  cake: [{ what: 'end', weak: 'Ruby opened the parcel, and a hundred frogs jumped out. They hopped all over the school. Frogs are green.', strong: 'Ruby opened the parcel, and a hundred frogs jumped out. She played a slow song on her flute. *One by one, they hopped back in and fell asleep.*' }],
  tree: [
    { what: 'end', weak: 'Children should help to plan the playground. We know what is fun. We play every day. The slide is green.', strong: 'Children should help to plan the playground. We know what is fun. We play every day. *So please ask us before you buy a single swing!*' },
    { what: 'end', weak: 'Reading should be our only homework. It takes us to new places. It is quiet. I have a lamp.', strong: 'Reading should be our only homework. It takes us to new places. It is quiet. *Give us a book tonight, and we will tell you about it tomorrow.*' },
  ],
  goat: [{ what: 'detail', weak: 'Jack walked into the strange town. It was very strange. Everything was strange there.', strong: 'Jack walked into the strange town. *The houses hung from the clouds on ropes, and the rain fell up.*' }],
  pyjamas: [
    { what: 'why', weak: 'Every classroom needs a quiet corner. A quiet corner is nice. It would be really nice to have one.', strong: 'Every classroom needs a quiet corner *because some days are too loud*. Five minutes there can help you feel calm again.' },
    { what: 'why', weak: 'Children should choose dinner. It would be great. I would like that very much.', strong: 'Children should choose dinner *because we eat what we choose*. Nobody would hide peas under a plate again.' },
  ],
  kite: [{ what: 'end', weak: 'The lift would not stop. Up it went, past the roof and into the clouds. Emma pressed every button. She had a blue bag.', strong: 'The lift would not stop. Up it went, past the roof and into the clouds. Emma said, “Please.” *The lift gave a sigh and took her home.*' }],
  bikes: [
    { what: 'detail', weak: 'We need a longer lunch break. We do not have much time. Our break is too short.', strong: 'We need a longer lunch break. *Yesterday I had just found the ball when the bell rang.* Our break is too short.' },
    { what: 'detail', weak: 'A dog is the better pet. Dogs are clever. They can do lots of things.', strong: 'A dog is the better pet. Dogs are clever. *Last night my nan’s dog brought Nan her slippers, one at a time.*' },
  ],
  thief: [{ what: 'detail', weak: 'Somebody had been in the kitchen. Tom could tell. He looked at the floor and saw something.', strong: 'Somebody had been in the kitchen. Tom could tell. *Small blue footprints went across the floor and up the wall.*' }],
  season: [{ what: 'end', weak: 'I like autumn best. The leaves turn red, and we jump in them. The air is cool. I have a red coat.', strong: 'I like autumn best. The leaves turn red, and we jump in them. The air is cool. *Go outside this autumn, and you will love it too.*' }],
  parcel: [{ what: 'end', weak: 'The box shook and squeaked. I lifted the lid. A baby penguin looked up at me. We have a big door.', strong: 'The box shook and squeaked. I lifted the lid. A baby penguin looked up at me. *Now he sleeps in our bath, and we wash in the sink.*' }],
  jobs: [{ what: 'why', weak: 'Children should have a job at home. Jobs are important. Everyone knows that jobs are important.', strong: 'Children should have a job at home *because it is not fair if one person does it all*. A home belongs to everyone.' }],
  lost: [{ what: 'detail', weak: 'Max was lost in the market. He was scared. He was very, very scared.', strong: 'Max was lost in the market. *All around him were coats, and every one looked like Mum’s.* He was scared.' }],
  city: [{ what: 'detail', weak: 'The city is a better place to live. There is lots to do. You can always do something.', strong: 'The city is a better place to live. There is lots to do. *On Sunday we saw a play, a robot and a man with a parrot.*' }],
  tiny: [{ what: 'end', weak: 'I was as small as an ant. A beetle gave me a ride across the garden. Beetles have six legs.', strong: 'I was as small as an ant. A beetle gave me a ride across the garden. *At the gate I grew big again, and I waved goodbye to him.*' }],
  town: [{ what: 'end', weak: 'Every town should have a free swimming pool. Everyone could cool down. Children could learn to swim. Water is wet.', strong: 'Every town should have a free swimming pool. Everyone could cool down. Children could learn to swim. *Let’s ask the town to start building!*' }],
  key: [{ what: 'detail', weak: 'Emma found a key. It was a nice key. She put it in the door, and the door opened.', strong: 'Emma found a key. *It was warm, and it hummed like a bee.* She put it in the door, and the door opened.' }],
  film: [{ what: 'why', weak: 'Films are better than books. I love films. Films are my favourite thing.', strong: 'Films are better than books *because we can all watch together*. When my dad laughs, I laugh even more.' }],
  door: [{ what: 'end', weak: 'Ben crept through the little door. A family of mice was having a party. The cheese was yellow.', strong: 'Ben crept through the little door. A family of mice was having a party. *They gave him a tiny hat, and he danced until dark.*' }],
  zoo: [{ what: 'detail', weak: 'Animals should not live in zoos. They need more space. Zoos do not have enough space for them.', strong: 'Animals should not live in zoos. They need more space. *I saw a tiger walk up and down the same path all day.*' }],
  crash: [{ what: 'detail', weak: 'Sam heard a noise and ran to the kitchen. He looked in. There was a big mess.', strong: 'Sam heard a noise and ran to the kitchen. He looked in. *Flour was falling like snow, and the dog had turned white.*' }],
  land: [{ what: 'end', weak: 'We should build a skate park here. Big kids and little kids could use it. It would keep us fit. My board is red.', strong: 'We should build a skate park here. Big kids and little kids could use it. It would keep us fit. *Say yes, and we will help to paint it!*' }],
  prints: [{ what: 'end', weak: 'Ruby followed the footprints along the beach. They stopped at a rock. A crab in big boots sat there. The sea was blue.', strong: 'Ruby followed the footprints along the beach. They stopped at a rock. A crab in big boots sat there. *“I only wanted to look tall,” he said, and they both laughed.*' }],
};
// One text, one thing to get better at. The practice before the text, the two samples, the sentence that is written again and the one question for grown-ups are all about it.
//   drill: the practice in writing-drills.js. ask: what to look for in the two samples. next: the step after the pick, [more like the weak one, more like the strong one]. For why and detail it is in writing-better.js (NEXT)
//   grown: for the parent page: [what to look at, a right one, a wrong one]. say: [praise, what to do next], each in English and Chinese. pairs: used when the text has no pair of its own about this
//   best: read before the writing, for each kind [a part of one of the best texts, with the good place in stars, what is good there]
const WRITING_MOVES = {
  why: {
    name: 'Say all of your reason', zh: '把理由说完整', drill: 'example', ask: 'Does the reason say why?',
    grown: ['请孩子指出一个理由。读完以后，知道「为什么」了吗？', 'We should get a dog because dogs make us go for walks.', 'We should get a dog. Dogs are good.'],
    say: [['You told me why. Now I understand it.', '你说出了为什么，我听懂了。'], ['Can you finish it with “because”? Tell me first.', '用 because 把它说完，好吗？先讲给我听。']],
    best: { opinion: [
      ['Every classroom should have a worm farm. Worms turn our apple cores into soil, *so we would throw away less and grow more*.', 'The yellow part says what will happen. That is a whole reason.'],
      ['We need a quiet corner in the playground. *Some children feel tired at lunch because the oval is so loud*, and they have nowhere to sit and read.', 'It tells us who needs it, and why.']] },
    pairs: { opinion: [
      { weak: 'We should have a fish tank. Fish are good. I want one.', strong: 'We should have a fish tank *because watching fish makes everybody calm*.' },
      { weak: 'Our school needs more bins. We need them. Bins are useful.', strong: 'Our school needs more bins *because the wind blows our rubbish into the creek*.' },
      { weak: 'We should start a bike club. Bikes are cool. It would be good.', strong: 'We should start a bike club *because then nobody has to ride alone*.' }] },
  },
  detail: {
    name: 'Add one real detail', zh: '加一个具体的细节', drill: 'detail', ask: 'Can you see it or hear it?',
    grown: ['请孩子指出最好的一句。闭上眼睛听，能「看见」或「听见」吗？', 'The dog shook mud all over Grandpa’s clean shirt.', 'The dog was dirty.'],
    say: [['I can see it when you read it to me.', '你念的时候，我好像看见了。'], ['What did it look like? What did it sound like?', '它是什么样子？有什么声音？']],
    best: {
      story: [
        ['Grace lifted the lid. *Inside sat a frog with a gold button in its mouth.* It blinked at her slowly, as if she was the one who was late.', 'We can see this frog. “Something was in there” would not show us.'],
        ['Jack stepped into the old shed. *It smelled of wet dog and old paint, and something was tapping under the floor.*', 'We can smell it and hear it, too.']],
      opinion: [
        ['Our crossing is not safe. *On Tuesday, a truck went past so fast that Ben’s hat blew off.* We need a red light there.', 'One real thing that happened says more than “It is very bad”.'],
        ['Please do not cut down the old fig tree. *Twenty children can sit in its shade, and two magpies nest at the top.*', 'It gives us a number and a picture. Now we can see the tree.']] },
    pairs: {
      story: [
        { weak: 'Max opened the old box. There was something in it. He was surprised.', strong: 'Max opened the old box. *Two green eyes blinked at him from under a sock.*' },
        { weak: 'It was a stormy night. The house was noisy. Ruby did not like it.', strong: 'It was a stormy night. *The windows rattled, and the wind howled down the chimney.* Ruby hid under her blanket.' },
        { weak: 'Ben had a sandwich. It was not nice. He did not eat it.', strong: 'Ben had a sandwich. *It was grey, and something in it moved.* He did not eat it.' }],
      opinion: [
        { weak: 'We need a new bus shelter. The old one is bad. People do not like it.', strong: 'We need a new bus shelter. *Last Monday, eleven of us stood in the rain under one small umbrella.*' },
        { weak: 'Our library is a good place. You can do things there. It is nice.', strong: 'Our library is a good place. *On Saturdays, a man with a puppet reads to thirty children on the floor.*' },
        { weak: 'We should plant flowers at the gate. It looks bad there. Flowers are nice.', strong: 'We should plant flowers at the gate. *Now there is only dry dirt and one old tyre.*' }] },
  },
  open: {
    name: 'A first sentence that pulls us in', zh: '开头一句抓住人', drill: 'open', ask: 'Does the first sentence make you want to read on?',
    next: ['Write your first sentence again. Begin with a sound, a question or a surprise.', 'Yours does it, too? Make your first sentence shorter or stranger.'],
    grown: ['只念第一句。您想不想接着听？', 'My lunch was running away.', 'I am going to tell you about my lunch.'],
    say: [['Your first sentence makes me want to hear more.', '你的第一句让我想接着听。'], ['Can you begin with a sound, a question or a surprise?', '开头用一个声音、一个问题，或一件怪事，好吗？']],
    best: {
      story: [
        ['*The bus drove straight past our school and kept on going.* At first we cheered. Then Emma looked at the driver’s seat. It was empty.', 'The first sentence is a surprise. We want to know why.'],
        ['*“Whatever you do, do not feed it,” said Nan.* Then she shut the door, and Max was alone with the box.', 'It begins with somebody talking. What is in the box?']],
      opinion: [
        ['*What would you do if your shoes were wet all day?* That is how we feel every winter, because our path turns into a river.', 'It asks you a question. Now you are thinking about it, too.'],
        ['*There are forty bikes at our school and only ten places to lock them.* That is why we need a bigger bike rack.', 'It begins with two numbers. We see the problem at once.']] },
    pairs: {
      story: [
        { weak: 'This story is about a boy and a shark. The shark was in the pool.', strong: '*There was a shark in the school pool, and nobody believed Sam.*' },
        { weak: 'One day Emma was at home. Then she heard a noise.', strong: '*Thump! Something heavy landed on Emma’s roof.* She did not dare to move.' },
        { weak: 'I will write about a goat that was in our kitchen.', strong: '*The goat was wearing Mum’s hat when we found it.*' }],
      opinion: [
        { weak: 'I am going to write about school lunch. I think it should be longer.', strong: '*Have you ever tried to eat a whole apple in two minutes?* We need a longer lunch.' },
        { weak: 'This is about our park. I think that it needs a tap.', strong: '*Our park has nine swings and not one tap.* It needs one now.' },
        { weak: 'I will tell you what I think about plastic bags. They are bad.', strong: '*A plastic bag can look just like dinner to a turtle.* Let us stop using them.' }] },
  },
  verb: {
    name: 'A stronger doing word', zh: '换一个更有力的动词', drill: 'words', ask: 'Does the doing word show us how?',
    next: ['Find went, said, got or looked. Write that sentence again with a stronger word.', 'Yours does it, too? Swap one more plain doing word.'],
    grown: ['请孩子指出一个「做什么」的词。光看这个词，知道是「怎么做」的吗？', 'Jack crept down the stairs.', 'Jack went down the stairs.'],
    say: [['That word shows me just how it happened.', '这个词让我知道是怎么做的。'], ['How did they move? Show me. What is the word for that?', '是怎么走的？做给我看。那个动作用哪个词？']],
    best: {
      story: [
        ['The gate *creaked* open. Ruby *tiptoed* past the sleeping goat, *snatched* her ball and *bolted* for the fence.', 'Every yellow word shows us how.'],
        ['The wave *lifted* Sam’s little boat and *hurled* it at the rocks. He *clung* to the side and shouted for help.', 'We can feel how strong the sea is.']],
      opinion: [
        ['Plastic bags *drift* down our creek and *tangle* around the ducks. If we all *grab* one bag on the way home, the ducks will be safe.', 'The yellow words show us what the bags do.'],
        ['Every afternoon, cars *crawl* past our gate and *honk* at each other. If more of us *pedal* to school, the street will be quiet again.', 'We can hear this street. “There are many cars” would not do that.']] },
    pairs: {
      story: [
        { weak: 'The cat went up the curtain. “Get down!” said Dad.', strong: 'The cat *scrambled* up the curtain. “Get down!” *yelled* Dad.' },
        { weak: 'Tom went across the ice. The dog went after him.', strong: 'Tom *slid* across the ice. The dog *galloped* after him.' },
        { weak: 'The ship went onto the rocks. Water got in.', strong: 'The ship *crashed* onto the rocks. Water *poured* in.' }],
      opinion: [
        { weak: 'Cars go past our school. Small children have to go across the road.', strong: 'Cars *race* past our school. Small children have to *dash* across the road.' },
        { weak: 'If we get a slide, everybody will go to the playground.', strong: 'If we *build* a slide, everybody will *rush* to the playground.' },
        { weak: 'When it is hot, we go under the only tree. We need more shade.', strong: 'When it is hot, we *squeeze* under the only tree. We need more shade.' }] },
  },
};

if (typeof module !== 'undefined') module.exports = { WRITING_PAIRS, WRITING_MOVES };
