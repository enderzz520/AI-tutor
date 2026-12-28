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
if (typeof module !== 'undefined') module.exports = { WRITING_PAIRS };
