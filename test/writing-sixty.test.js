// Sixty short texts, half of them right. Written before the rules of round five, to count what the typed check misses and what it calls wrong.
// Before those rules: 30 of 30 mistakes missed, nothing right called wrong. Add a text here before changing a rule in writing-check.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { sureOf, fixesOf, COULD_BE, sentencesOf, TYPOS } = require('../writing-check.js');

const WRONG = [ // [the text, the rule that has to find it]
  // The last sentence of a part, not of the whole text
  ['We went to the beach and I saw a crab\n\nThen we had lunch. It was hot.', 'end'],
  ['Dogs are the best pets. They play with you all day\n\nThey also keep you safe at night.', 'end'],
  ['The dragon was asleep at the back of the cave\nThe girl crept past him. He did not wake up.', 'end'],
  ['I think we need a pool. It is hot here\n\nMy second reason is that swimming is fun.\n\nSo please build one.', 'end'],
  // Spelling
  ['My lizerd is green.', 'typo:lizerd'], ['The slide is very kool.', 'typo:kool'], ['We saw a kangeroo at the zoo.', 'typo:kangeroo'], ['I like the coler blue.', 'typo:coler'],
  ['The buterfly sat on my hand.', 'typo:buterfly'], ['My grandma lives in a big hous.', 'typo:hous'], ['We had a birfday party.', 'typo:birfday'], ['I fell off my bike becaues it was wet.', 'typo:becaues'],
  ['He ran as fast as he culd.', 'typo:culd'], ['The rabbit was very quik.', 'typo:quik'],
  // Names
  ['I went to the shop with tom.', 'name:tom'], ['My friend emma has a scooter.', 'name:emma'], ['We went to sydney on a plane.', 'name:sydney'], ['My cousin lives in brisbane.', 'name:brisbane'], ['We go camping in april.', 'name:april'],
  ['It is always cold in july.', 'name:july'], ['My birthday is in march.', 'name:march'], ['We flew to queensland to see the reef.', 'name:queensland'], ['I played chess with jack.', 'name:jack'],
  // Most and more with -est and -er
  ['It was the most biggest dog in the park.', 'most'], ['This is the most scariest ride of all.', 'most'], ['My brother is more taller than me.', 'more'], ['The red car was more faster.', 'more'],
  // Me at the beginning
  ['My sister and me went to the park.', 'me'], ['Me and Tom built a cubby.', 'me'], ['Yesterday my dad and me made pancakes.', 'me'],
  // Added after the third reader of round five: both were missed before
  ['They would of liked the zoo.', 'haveof'], ['We might of been too late.', 'of:might of been'], ['me and sam went to the park.', 'me'], ['It was hot, so me and Ruby jumped in the pool.', 'me'],
];
const RIGHT = [
  'I could, of course, help you.', 'It must, of course, be blue.', 'He gave the ball to me and Sam.', 'Dad drove me and Ruby home.',
  'Our Trip\n\nWe went to the beach. I saw a crab.', 'The dog ate my homework\n\nIt was a wet day. I ran home from school.', 'Dear Tom\n\nThank you for the book. I love it.\n\nLove from Ben',
  'You need these things:\n\nTwo eggs\n\nSome milk\n\nMix them all in a bowl.', 'I went to the shop with Mum and\nDad. We got some bread.', '“Who is there?” asked Max.\n\n“It is only me,” said Ruby.',
  'I saw a lizard on a rock.', 'The pool is cool and deep.', 'The witch had a coal black cat.', 'We could hear the quick little mouse.',
  'My ring has a red ruby in it.', 'Mum put the jack under the car.', 'She danced with grace and speed.', 'We had to march up the hill.', 'You may go in May or in June.', 'The plates are made of china.', 'I will go if I can.',
  'It was the most fun I ever had.', 'Most best friends share their lunch.', 'She is the most honest girl I know.', 'We need more older kids in our team.', 'There were more bigger boxes in the shed.', 'I ate more than my brother did.', 'No more, faster than that is too fast.',
  'Mum took my sister and me to the park.', 'Dad made a cake for Tom and me.', 'Between my sister and me sat a very big dog.', 'My sister and I went to the park.', 'She saw Ben and me go up the slide.', 'It was cold, so my dad gave my brother and me his coat.',
];
const fits = (key, want) => key === want || key.startsWith(`${want}:`);
const missed = () => WRONG.filter(([t, want]) => !sureOf(t).some(f => fits(f.key, want)));
const blamed = list => list.flatMap(t => fixesOf(t, { least: 0 }).filter(f => !COULD_BE.test(f.key)).map(f => `${f.key} in: ${t}`));

test('sixty texts, half of them right: every mistake is found, and nothing right is called wrong', () => {
  assert.deepEqual([WRONG.length, RIGHT.length], [34, 34]);
  assert.deepEqual(missed(), []); assert.deepEqual(blamed(RIGHT), []);
});
module.exports = { WRONG, RIGHT };
