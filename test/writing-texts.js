// Made-up texts, written the way children of seven and eight write. For test/writing-check.test.js.
// Each: [the text, every thing that the page may say about it]. An empty list: nothing at all is wrong, and the page must not say so.
const p = (...parts) => parts.join('\n\n');
module.exports = [
  // Nothing wrong
  ['I think dogs are the best pets because they are always happy to see you. My dog Biscuit waits at the gate every day. When I get home, he jumps up and licks my face. You should get a dog too!', []],
  ['One day a small robot fell out of the sky. It landed in our pool with a big splash! Dad ran outside in his socks. “Who are you?” he asked. The robot blinked and said, “I am Pip.”', []],
  ['The Lost Hat\nTom lost his hat at the beach. He looked in the bin, under the towels and in the sand. A seagull was wearing it! Tom laughed so much that he forgot to be cross.', []],
  ['"Stop!" yelled Mum. "That cake is for Nan!" I put the spoon down. There was icing on my nose, so she knew what I had done.', []],
  ['"What is that?" he whispered. It was a light under the door. We held our breath. "Go on, open it," said Emma.', []],
  ['Bang! went the door. Everyone jumped. It was only the wind, but Sam hid under the table until dinner.', []],
  ['We waited and waited ... then the lights came on. Surprise! All my friends were there with balloons.', []],
  ['We waited … and waited. Nothing came out of the hole. Then a tiny nose popped up, and two black eyes looked at us.', []],
  ['Mr. Brown has a very old car. It goes bang, bang, bang all the way up the hill. Dr. Lee says it needs a doctor.', []],
  ['School should start at 10 a.m. because children need sleep. If we are tired, we cannot learn. Please think about it.', []],
  [p('I believe our park needs a water tap.', 'First, people get thirsty when they run. Last week my brother had to go home early because his bottle was empty.', 'Second, dogs need water too. They cannot tell us when they are thirsty.', 'Please put in a tap before summer comes!'), []],
  [p('Once upon a time there was a dragon who was scared of fire.', 'He ate cold soup and he slept in the snow. All the other dragons laughed at him.', 'One night, the village was dark and cold. “Can you help us?” asked a little girl. The dragon shut his eyes and blew. The biggest, warmest fire in the world came out.', 'After that, nobody laughed.'), []],
  ['Cats are clean. They wash all day. My cat even washes me! I like that because it tickles.', []],
  ['My favourite place is the beach. The sand is hot and the water is cold. Seagulls try to steal my chips, but I am faster.', []],
  ['Ha! ha! ha! The clown fell into the bucket. We laughed so hard that my tummy hurt.', []],
  ['What a mess! thought Ruby. There was paint on the cat, the wall and the ceiling. She found a cloth and began to scrub.', []],
  ['iPads are good for learning, but we should not use them all day. Our eyes need a rest. We need to run around too.', []],
  ['iPad games are fun. My mum says I can play for ten minutes. Then I have to go outside.', []],
  ['Should we have homework? I say no. We work hard at school all day, and at home we need to play and rest.', []],
  ['Splash! The frog was gone. Jack leaned over the pond to look for it. Splash! Now Jack was in the pond too.', []],
  ['Dear Mr Hill,\n\nPlease can we have more balls at lunch? We only have two, so we have to wait a long time.\n\nFrom Emma', []],
  ['Dear Nan, thank you for the jumper. It is very warm. I wore it to the park and everybody liked it.\nLove from Max', []],
  ['The giant was as tall as a tree. His voice was as loud as thunder. “Who took my sock?” he roared. A mouse put up its paw.', []],
  ['Three reasons why we need trees. Birds live in them. They give us shade. We can climb them when we are bored.', []],
  ['1. Get a bowl. 2. Put in the flour. 3. Mix it with milk. That is how you make pancakes, but ask a grown-up to help.', []],
  ['The shop sign said "Skool Stuff". Ben laughed because it was spelled wrong. He told the lady and she gave him a pencil.', []],
  ['"I\'m hungry," said the bear. "So am I," said the wolf. They looked at the picnic basket. It was empty!', []],
  ['"Run!" Sam shouted. The bull was coming. We jumped over the fence just in time.', []],
  ['Emma opened the box. Inside was a key, a map and a note that said: go to the old tree. She ran all the way there.', []],
  ['It was dark. It was cold. It was the middle of the night. Then I heard a noise.', ['same:it']],
  ['I like the zoo. There are lions, tigers and bears. We went to the big cats first, then we went to see the penguins. A penguin splashed my dad!', []],
  ['Our class should get a hamster. It would teach us to care for something small. We could take turns to feed it. On weekends it could come home with one of us.', []],
  ['As much as I could of the cake, I ate. Mum was not happy. She sent me to my room, and I did not mind because I was full.', []],
  ['The place I went to to play had a big slide. All I had had for lunch was an apple, so I was hungry.', []],
  ['Grandpa\'s boat is old and blue. Its name is Betty. Every Sunday we take it out on the lake and catch nothing at all.', []],
  ['Have you ever seen a cow on a roof? I have. It was at my uncle’s farm after the big flood. The cow did not look worried at all.', []],
  ['Do you know what? I think bedtime should be later. In summer it is still light at eight o’clock. How can we sleep when the sun is awake?', []],
  ['The ants marched in a line. Left, right, left, right. Their leader had a tiny flag. “To the jam!” she cried.', []],
  ['My sister and I built a cubby from sheets. It fell down. We built it again with chairs, and this time it stayed up all night.', []],
  ['Once there was a girl called Grace. She had a hen that laid square eggs. Nobody would buy them because they did not fit in the box. So Grace made a square box. The End', []],
  [p('MY BEST DAY', 'I rode a horse called Pepper. She was brown with a white nose. When she trotted, I bounced up and down like a ball.'), []],
  ['Everybody should learn to swim. Australia has lots of beaches, and most of us live near the water. If you can swim, you can have fun and stay safe.', []],
  ['The bus was late, the rain was cold and my shoes were wet. Even so, it was a good day. My team won!', []],
  ['“Mum lets me stay up late,” said Tom. “Well, my mum doesn’t,” said Sam. They both laughed.', []],
  ['The old lady went up to the door. She knocked three times. No answer. She went around the back and looked in the window. A pig was asleep on the couch!', []],
  // Found by a teacher who tried to make the page say something untrue. All of these are right, or right enough
  ...String.raw`I asked Mum. She said no. I was sad.
We had cake, chips, etc. I was full. We slept.
We swam at 2 p.m. I got cold. We left.
“Come on!” We all went. It was fun.
“Stop!” Everyone laughed. We sat down.
“Boo!” Dad came in. He fell.
“Surprise!” They all came out. I cried.
I saw a dog⏎He ran.⏎I ran.
It was dark.I ran.I hid.
The cow lay down. She chewed her cud. I drew her.
The rule is i before e. I forgot it. I spelled friend wrong.
There is an i in pig. There is a u in bug. I can spell.
My name begins with i and ends with a. It is short. Can you guess it?
“Nite nite,” said Mum. I went to bed. I slept.
My friend Im is from Korea. She is nice. Im likes dogs.
We played Guess Who? and Uno. Dad lost. He was cross.
We watched Oh No, Goat! and ate popcorn. It was loud. Mum sang.
Is it red? blue? green? Nobody knew. We opened it.
Where am I? my very best friend Lily asked. Nobody knew. We walked on.
I live in the U.K. now. It is cold. I miss Australia.
We had K.F.C. for tea. It was hot. I got salt on my nose.
I live on Elm Rd. near the shop. It is loud. I like it.
The worm was 30 cm. long. I held it. It was cold.
We went to Jones ＆ Co. in the city. It was big. I got lost.
I love you Nan. You are the best. Please come soon.⏎Love from your best friend Ruby
A dog ran off with my shoe. I got it back. It was wet.⏎Written by Ruby and Sam Lee
I use and and but. They join words. I like them.
Why do birds sing is my favourite book. I read it a lot. It is funny.
Could you please give us more lunch time. We eat slowly. We would say thank you.
Down in the sea⏎where the big whales play⏎the water is blue⏎at the end of the day⏎the little fish hide⏎in the green and the grey⏎and the crabs on the sand⏎all dance and sway⏎and the moon comes up⏎on the top of the bay⏎and the stars look down⏎and they never go away
We need a dog because⏎1. they play⏎2. they are soft⏎3. they love you
The sign said "Keep out!" We did not go in. We went home for lunch.`.split('\n').map(x => [x.replaceAll('⏎', '\n'), []]),
  ['I love my dog. He is brown and he digs big holes. Dad fell in one. By Max', []],
  ['I love my dog. He is brown and he digs big holes. Dad fell in one. Love from Max', []],
  ['I love my dog. He is brown and he digs big holes. Dad fell in one. To be continued', []],
  // Something is wrong, and only that may be said
  ['my dog is funny. He chases his tail. When he catches it he falls over.', ['capital']],
  ['I like the park. there is a big slide. It is fun because it goes very fast.', ['capital']],
  ['We should have a class pet because pets are fun', ['end', 'short']],
  ['I like cake becuase it is sweet. My mum makes the best cake in the world.', ['typo:becuase']],
  ['On monday i went to the zoo. We saw a elephant. It sprayed water on my dad!', ['i', 'name:monday', 'an:elephant']],
  ['Once there was a boy called Max. He had a freind who was a frog. They dont like rain, but thay like mud.', ['typo:freind', 'typo:dont', 'typo:thay']],
  ['I think we should of won the game. The other team was good, but we were better. Next time we will try hard.', ['of:should of won']],
  ['We should of gone home. It was too late and too dark. Mum was cross when we got back.', ['of:should of gone']],
  ['Their is a monster under my bed. It eats my socks. Every morning I can only find one.', ['their:is']],
  ['The the cat sat on my homework. I told my teacher, but she did not believe me. Now I have a photo.', []],
  ['The cat sat on the the mat. It would not move. Dad had to lift it up with two hands.', ['twice:the']],
  ['I got a bike. I rode it fast. I fell off. I did not cry.', ['same:i']],
  ['Then we went to the shop. Then we went to the park. Then we went home. It was a long day but I liked it.', ['same:then', 'tired:went']],
  ['We had a nice day at the beach. The water was nice and the lunch was nice. Dad fell asleep, so we put sand on his legs.', ['tired:nice']],
  ['Why do we have to wear hats. The sun is hot and it can burn us. Hats keep our faces cool. That is why I always wear mine.', ['ask']],
  ['Have you ever been to the moon. I have not. I want to go there when I am big. I will jump very high.', ['ask', 'same:i']],
  ['My favorite color is blue. The sky is blue and so is the sea. Even my bike is blue.', ['typo:favorite', 'typo:color']],
  ['One day a wizard lost his wand and he looked in the kitchen and he looked in the garden and then he looked in the bath and a duck had it and the duck was turning all the bubbles into fish and the wizard said give it back please', ['long', 'end']],
  ['The ship sailed over the sea. The captain saw an island. A parrot sat on the sail. The crew found a map. Everybody dug in the sand. They found gold.', ['join']],
  [p('My sister is a good singer. She sings in the shower. She sings at dinner. She sings in the car. Dad puts on his big headphones.', 'I wish she had a button to turn her off.'), ['same:she', 'join']],
  ['I woke up and the house was very quiet. I looked in the kitchen, but Mum was not there. I looked in the garden, but Dad was not there. The dog was gone too. I was a bit scared, so I got my torch and my raincoat and I went next door. Mrs Lee opened the door. She was wearing a party hat. Behind her was my whole family with a huge cake. I had forgotten my own birthday! Everybody sang to me, and even the dog had a hat on. It was the best birthday ever, and I ate three pieces of cake.', ['para', 'same:i']],
  ['im seven and i can cook eggs. You need a pan and some butter. Dont touch the pan because it is hot.', ['capital', 'typo:im', 'i', 'typo:dont']],
  ['It was christmas and we had lunch outside. It was so hot that the chocolate melted. We drank it with a straw!', ['name:christmas']],
  ['The robot said hello. it had green eyes. "Do you like jam?" it asked. I gave it alot of jam.', ['capital', 'typo:alot']],
  ['Dogs are fun. Cats are fun.', ['short']],
  ['I saw an owl last night. It was sitting on a old fence, and it turned its head right around. It looked at me for a long time.', ['an:old']],
  ['When the bell rang, everybody ran outside, but Emma stayed in her chair because she could hear a tiny voice, and it was coming from inside her pencil case,', ['end']],
];
