// Eighty sentences, half of them right. Written before the rules of round six: subjects and verbs that do not go together, and one long string of “and”.
// Before those rules: 38 of 40 mistakes missed, nothing right called wrong. Add a sentence here before changing a rule in writing-check.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { fixesOf, sureOf, COULD_BE } = require('../writing-check.js');

const WRONG = [ // [the sentence, the rule that has to find it]
  // One thing, or something that cannot be counted, and a verb without its s
  ['Fresh air help us.', 'agree'], ['I think we should play outside because fresh air help us.', 'agree'], ['Fruit give you energy.', 'agree'], ['Good food make us strong.', 'agree'], ['Exercise keep your body strong.', 'agree'], ['Milk help your bones grow.', 'agree'], ['The sun give us light.', 'agree'],
  ['A pet need a lot of care.', 'agree'], ['My dog like to play with me.', 'agree'], ['The baby love her red blanket.', 'agree'], ['Our school need a new slide.', 'agree'], ['My sister play with me every day.', 'agree'], ['A dog help you feel safe.', 'agree'],
  // More than one, and a verb with an s
  ['They likes to swim.', 'agree'], ['We goes to the park on Sunday.', 'agree'], ['I likes my cat.', 'agree'], ['My friends plays with me at lunch.', 'agree'], ['Kids needs time to play.', 'agree'], ['Dogs makes people happy.', 'agree'], ['Cats is soft.', 'agree'], ['The birds sings to us.', 'agree'],
  // Was, were, have, do
  ['They was very happy.', 'verb'], ['We ran home, but they was too late.', 'verb'], ['I think they was scared.', 'verb'], ['We was at the beach.', 'verb'], ['Tom and I was cold.', 'verb'], ['Mum and Dad was in the car.', 'verb'], ['There was two dogs in the yard.', 'agree'], ['There is lots of kids at my school.', 'agree'],
  ['Everyone were happy.', 'agree'], ['Everybody have a hat.', 'agree'], ['He don’t like peas.', 'agree'], ['It don’t work.', 'agree'],
  // More than two “and” in one sentence
  ['I ran and I fell and I cried and I went home.', 'ands'], ['We went to the beach and we had a swim and then we had lunch and it was fun.', 'ands'], ['I got up and had breakfast and brushed my teeth and went to school.', 'ands'], ['Dogs are fun and they play with you and they keep you safe and I love them.', 'ands'],
  ['The dragon woke up and he saw the girl and he roared and she ran away.', 'ands'], ['We saw a lion and it was asleep and Dad took a photo and we laughed.', 'ands'], ['She opened the door and the cat ran out and it climbed the tree and got stuck.', 'ands'],
];
const RIGHT = [
  'Fresh air helps us.', 'Does fresh air help us?', 'Fruit and milk help us grow.', 'I let the fresh air help me.', 'Mum said that good food can make us strong.', 'Will the sun give us light?', 'Homework help is on Monday.', 'Dad made my dog like his bath.', 'We watched the baby play with her toes.', 'I saw my sister play with the ball.',
  'My friends and my dog like to play.', 'Tom and his dog run in the park.', 'The dog park is near our school.', 'The birds and the frog need water.', 'I hope the school will need a slide.', 'All the food and water make a big mess.', 'Our school needs a new slide.',
  'They like to swim.', 'The one who helps the kids needs a rest.', 'Playing with dogs makes me happy.', 'One of my friends plays the drums.', 'A box of books is by the door.', 'The man with the dogs has a hat.', 'Looking after cats is a big job.', 'What they need is a rest.',
  'They were very happy.', 'One of them was late.', 'I saw Tom and I was happy.', 'I like Tom and Mum was glad.', 'There was one dog in the yard.', 'There were lots of kids at my school.', 'Everyone was happy.', 'Did everybody have a hat?', 'He doesn’t like peas.',
  // Three “and” or more, and still one good sentence
  'We had eggs and ham and bread and milk.', 'Mum and Dad and I went to the shop and bought milk.', 'Tom and Sam and Ben and Max are in my team.', 'My flag is red and blue and green and gold.', 'I packed my hat and my towel and my book and my lunch.', 'We ran and jumped and laughed all day.',
];
// A second set, written after the rules and before a look at what they did with it: 25 of 29 mistakes were found, and one right sentence was asked about. What they missed is mended since
const LATER_WRONG = [
  'Clean water keep us healthy.', 'Too much sport make me tired, but sport help my heart.', 'I like fruit because fruit taste good.', 'My cat like to sleep on my bed.', 'The teacher help us with maths.',
  'Our dog need to go for a walk.', 'The little girl love her kitten.', 'Reading help you learn new words.', 'We needs a bigger playground.', 'You gets wet when it rains.', 'They plays soccer at lunch.',
  'Most kids likes ice blocks.', 'Dogs is good pets.', 'Birds has two legs.', 'My brothers was asleep.', 'We was late because we was lost.', 'When they was little they had a pony.', 'There was three frogs in the pond.',
  'There is many people at the beach.', 'Everybody were laughing.', 'She don’t want to go.', 'My dog don’t bite.', 'Ben and Max was hiding.', 'My mum and my dad is coming.', 'We don’t has a pool.',
  'I went to the zoo and I saw a bear and it was big and we went home.', 'We packed the car and we drove for hours and Dad got lost and it was dark.', 'The wind blew and the tree fell down and it hit our car and Mum was sad.',
  'I like cats and I like dogs and I like fish and I want a bird.',
], LATER_RIGHT = [
  'Clean water keeps us healthy.', 'Too much sport makes me tired.', 'A dog like this needs a big yard.', 'A boy like Tom needs a friend.', 'My sister and brother help me.', 'My cat likes to sleep on my bed.',
  'I heard the baby laugh.', 'We help the teacher when the kids need a rest.', 'Why does the dog need a bath?', 'Mum lets the dog play with me.', 'The school play with the songs was great.', 'Reading books helps you learn.',
  'Reading and writing help you learn.', 'The children who live there need a park.', 'My favourite pets are cats.', 'Looking at the birds makes me calm.', 'Everything about dogs is fun.', 'Having two dogs is fun.',
  'My friend with the two dogs is nice.', 'One of the kids was asleep.', 'None of the kids was asleep.', 'Each of the dogs has a name.', 'Cats is a film.', 'Tom and Jerry is my best show.', 'I went with Ben and Max was at home.',
  'I like the dog and the cat is nice.', 'Mum was sad and I was sad.', 'He said that they were late.', 'If they were lost, we would help.', 'The noise over there was some kids.', 'There was a lot of rain.',
  'There is some water in the cup.', 'There is one kid with two dogs.', 'Everyone in my class has a hat.', 'Everyone are you ready?', 'He and I were late.', 'What I need is a nap.', 'I do not think he can.',
  'Dad and I went to the shop and we bought eggs and milk.', 'We went up and down and round and round.', 'Ben and Sam and I like fish and chips.', 'I love my mum and dad and my dog and my cat.',
  'She ran and ran and ran until she fell.', 'It was hot, so we had a swim and an ice cream and a rest.', 'The red and blue and green balls rolled down the hill.', 'We need bread and butter and jam, and then we can eat.',
  'We saw lions and tigers and bears and monkeys and they were all asleep.', 'The girl and her dog walked and walked and came to a river.', 'I hope Mum and Dad get me a dog.', 'My mum says the sun and the wind dry our clothes.',
  'The food my mum makes is yummy.', 'The dog the kids love is old.', 'The more fruit you eat, the better you feel.', 'Let the sun warm you.', 'Did the phone ring?', 'Watching the baby play with the cat is funny.',
  'Don’t let your dog need a bath.', 'Please make the baby like it.', 'The dogs need water, and so does the cat.', 'You and I are friends.', 'Is it true that dogs need us?',
  'He got his bike and he rode to the park and he fell off.',
];
const fits = (key, want) => key.startsWith(`${want}:`);
const missed = () => WRONG.filter(([t, want]) => !fixesOf(t, { least: 0 }).some(f => fits(f.key, want))).map(x => x[0]);
const blamed = (list = RIGHT) => list.flatMap(t => fixesOf(t, { least: 0 }).filter(f => !COULD_BE.test(f.key)).map(f => `${f.key} in: ${t}`));

test('eighty sentences, half of them right: every mistake is found, and nothing right is called wrong', () => {
  assert.deepEqual([WRONG.length, RIGHT.length], [40, 40]);
  assert.deepEqual(missed(), []); assert.deepEqual(blamed(), []);
});
test('the second set: every mistake is found, and nothing right is called wrong', () => {
  assert.deepEqual([LATER_WRONG.length, LATER_RIGHT.length], [29, 62]);
  assert.deepEqual(LATER_WRONG.filter(t => !fixesOf(t, { least: 0 }).some(f => !COULD_BE.test(f.key))), []); assert.deepEqual(blamed(LATER_RIGHT), []);
});
test('many “and”: the page asks, and does not count it as a mistake for the grown-ups', () => {
  const [f] = fixesOf(WRONG.at(-1)[0], { least: 0 });
  assert.match(f.say, /^You used “and” 3 times in one sentence\. Can you make two sentences\?$/); assert.deepEqual(sureOf(WRONG.at(-1)[0]), []);
});
module.exports = { WRONG, RIGHT, missed, blamed };
