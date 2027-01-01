// Sentences for the typed check. For test/writing-better.test.js.
// WRONG: [what a child writes, the rule that has to find it]. All of them were missed before.
// RIGHT: sentences that look like a mistake and are not one. Not one of them may be called wrong.
const WRONG = [
  ['We seen a big shark.', 'verb'], ['I seen him at the shop.', 'verb'], ['Mum and I seen a frog.', 'verb'], ['I went to the beach and we seen a crab.', 'verb'], ['They seen the bus go.', 'verb'],
  ['I done my homework.', 'verb'], ['We done it all day.', 'verb'], ['He done a flip.', 'verb'], ['She was happy because I done the dishes.', 'verb'],
  ['We was at the park.', 'verb'], ['They was very loud.', 'verb'], ['It rained and we was wet.', 'verb'], ['When we was small, we had a cat.', 'verb'], ['You was late.', 'verb'], ['Dad laughed because you was asleep.', 'verb'],
  ['He have a red hat.', 'verb'], ['She have two dogs.', 'verb'], ['I like Tom because he have a trampoline.', 'verb'], ['I has a cold.', 'verb'], ['They has a pool.', 'verb'],
  ['Were going home.', 'were'], ['Were going to the zoo on Friday.', 'were'], ['I am happy because were having cake.', 'were'],
  ['Its raining.', 'its'], ['Its a big dog.', 'its'], ['I like it because its the best.', 'its'], ['Its fun to swim.', 'its'], ['Its cold outside.', 'its'], ['We ran because its going to rain.', 'its'], ['Its hot.', 'its'],
  ['My dogs tail is long.', 'owner'], ['The cats whiskers are white.', 'owner'], ['We went in my mums car.', 'owner'], ['It was my brothers birthday.', 'owner'], ['I trod on the dogs tail.', 'owner'],
  ['He wagged it’s tail.', 'itis'], ["The dog wagged it's tail.", 'itis'], ['The bird sat in it’s nest.', 'itis'], ['The cat hurt it’s paw.', 'itis'], ['It has a room of it’s own.', 'itis'],
  ['I dont like peas.', 'typo:dont'], ['Dont go in there.', 'typo:dont'], ['I cant see.', 'typo:cant'], ['He cant swim.', 'typo:cant'], ['The bird ate the crums.', 'typo:crums'],
  ['My dog is big, he likes to run, he eats shoes.', 'comma'], ['My dog is big, he likes to run, he eats shoes, I love him.', 'comma'], ['I like my dog, he is funny.', 'comma'], ['My dog is big, he ran to the gate because he saw a cat.', 'comma'], ['We went to the zoo, it was fun all day.', 'comma'], ['The cat was wet, she ran inside.', 'comma'],
  ['I got up and I had toast and we got in the car and we drove and then we saw a farm.', 'ands'], ['We ran and then we fell and then we cried and then we laughed and then we went home.', 'ands'],
  // Round four: the past, sentences that run on, words that sound the same, one or more, endings
  ["Yesterday I go to the beach. We swim. Then we eat.", 'past:go'],
  ["Yesterday I go to the beach. We swim. Then we eat.", 'past:swim'],
  ["Last week my dad take me to the zoo.", 'past:take'],
  ["One day we see a whale. It was huge.", 'past:see'],
  ["Last night I went to bed. Then I hear a noise. Then we run away.", 'past:run'],
  ["i went to the park with my dad we played on the slide it was fun we ate some lunch then we went home i was happy", 'run'],
  ["I have a dog he is big we play with him all day in the park.", 'run'],
  ["I like dogs because they play with you Also they are cute.", 'nostop'],
  ["We went home Then we had cake.", 'nostop'],
  ["I love my dog but there dog is to big.", 'there'],
  ["I love my dog but there dog is to big.", 'to'],
  ["They’re dog is brown.", 'there'],
  ["Their is a monster.", 'their'],
  ["We went too the shop.", 'to'],
  ["I want too go home.", 'to'],
  ["I have to cats.", 'to'],
  ["We road our bikes.", 'rode'],
  ["Your going to win.", 'your'],
  ["You’re dog is cute.", 'your'],
  ["Its so funny.", 'its'],
  ["We where late.", 'where'],
  ["Were is my hat?", 'where'],
  ["I fell of the slide.", 'off'],
  ["We got of the bus.", 'off'],
  ["He is afraid off dogs.", 'off'],
  ["I got up. Than we went home.", 'then'],
  ["I could of went home.", 'haveof'],
  ["We should of played.", 'haveof'],
  ["I have two dog.", 'many'],
  ["Three cat sat on the wall.", 'many'],
  ["The wombat go to the shop.", 'agree'],
  ["My cat sleep on my bed.", 'agree'],
  ["The dogs bone is big.", 'owner'],
  ["We playd it.", 'typo:playd'],
  ["We maked it.", 'typo:maked'],
  ["We casel it.", 'typo:casel'],
  ["We lookd it.", 'typo:lookd'],
  ["We finded it.", 'typo:finded'],
  ["We losed it.", 'typo:losed'],
  ["We gived it.", 'typo:gived'],
  ["We taked it.", 'typo:taked'],
  ["We buyed it.", 'typo:buyed'],
  ["We drawed it.", 'typo:drawed'],
  // Round seven: then and than, there and their, to and too, went and gone
  ['I think reading a book is better then watching a film.', 'than'],
  ['Cats are faster then dogs.', 'than'],
  ['I would rather then play outside.', 'than'],
  ['I have went to the shop with Mum.', 'gone'],
  ['We have saw a big whale.', 'gone'],
  ['She has ate all of the cake.', 'gone'],
  ['We put on there shoes and ran.', 'there'],
  ['I saw my friend there dog.', 'there'],
  ['The boy said it was to hard.', 'to'],
  ['My bag is to heavy for me.', 'to'],
];
const RIGHT = String.raw`Have we seen this film?
One day my dog is lost. I look for him. He is under the bed.
The cat licked its really long tail.
The dog scared off the robber.
Is there dog food at home?
Over there house lights shine.
I like it because We play games.
I went home And ate lunch.
She laughed at the joke but He did not.
Have you and I seen that dog before?
I have never seen a whale.
We’ve seen three owls.
They had done it all before lunch.
What has he done now?
The work was done by noon.
I’ve got a song and she has done the words.
Neither he nor she had seen it.
The cake we had seen was gone.
Mum hadn’t seen us.
If I were a bird, I would fly to school.
He acted as if he were a king.
What we saw was a snake.
The boy next to you was asleep.
A gift for Tom and you was on the table.
Nobody but you was there.
The one who saw you was Ben.
Did he have a hat?
Did Tom and he have lunch?
Does she have a bike?
What will he have for tea?
Would she have liked the soup?
Can he have a turn?
Should Dad or she have the last one?
Why does he have my shoe?
He may have it.
They have a pool.
Everyone but us has a tent.
Were you going home?
Were going home and staying here both allowed?
Were nothing else left, I would eat the peas.
The dogs were barking and were running in circles.
The rain and the wind were coming.
Were the ducks swimming?
We were going home.
The dog shook its wet fur.
Its roaring engine woke the baby.
Its tail was as long as a rope.
The bird hurt its wing.
Its cold nose touched my hand.
Its big eyes looked at us.
The tree has lost its leaves.
A crab carries its home on its back.
The robot shut its eyes and its mouth.
Its hot breath smelled of fish.
The kite flew away on its own.
It’s raining.
It’s my dad.
I think it’s back.
I think it’s Mum at the door.
I hope it’s food.
It’s name day at my school.
It’s got a long tail.
It’s time for bed.
I know it’s hers.
Look at the box, because it’s open.
My dogs tail the postman down our street.
The dogs bark at the moon.
My friends bike to school.
The boys bowl first.
The birds nest in our roof.
My friends name their dogs after food.
The cats back away from the hose.
The girls head for the gate.
I gave my dogs hats.
Dad made the cats baskets.
We bought the girls hats.
My dog’s tail is long.
The dogs’ tails were all wagging.
My mum’s car is red.
My brothers fight about the front seat.
The cats sleep on my bed.
Mum said I can’t go.
The word cannot has two parts.
When I got home, he jumped on me.
If it rains, we play inside.
On Monday, we went to the pool.
First, we mix the eggs.
After lunch, it was my turn.
Yes, it is.
No, he did not.
Mum, it is my turn.
Every night, she reads to us.
In the morning, we feed the hens.
Suddenly, it was dark.
My brother, he says, is a clown.
Last week, he lost a tooth.
At last, they found the key.
He ran, jumped, rolled and fell.
We ate cake, chips, grapes and jelly.
The dog was big, brown and very wet.
My dog is big, but he is scared of mice.
My dog is big, and he likes to run.
The bigger it is, the more it eats.
She was tired, so she went to bed.
Ben, who is six, can swim.
I like cats, dogs, fish and birds.
Grace, my cousin, is ten.
The moon was round, white and bright.
He was cold, wet and hungry.
We saw a lion, a bear and a seal.
My hat, my coat and my bag were gone.
I looked up, and there it was.
It was late, too late for games.
“We seen it,” said the crab.
“He have my hat!” yelled the pirate.
We ran and jumped and laughed.
Mum and Dad and Nan and I sat on the rug.
We had eggs and ham and peas and corn.
I ran and he ran and Dad ran.
We packed the tent, and then we drove to the beach.
The king and his men and their dogs marched on and on.
He has a boat, a net and a hat.
I was glad you were there.
You were late.
They were happy because we were there.
We were as quiet as mice.
I think reading a book is better than watching a film.
We have gone to the shop with Mum.
We have seen a big whale.
Their shoes are by the door.
There are shoes by the door.
It was too hard for me.
I would rather play outside.
I packed my bag to go to school.
Has he seen my sock?
Hasn’t she done well?
Tom has seen it, and so have I.
Who has seen my hat?
I saw what he had done.
She did it by herself.
I did my homework before dinner.
When he was done, he had a nap.
I have to go because we are having cake.
We’re going home.
We’re having fish for tea.
Is it raining?
Its owner was a tall man.
A snail can hide in its shell.
The dragon lost its fire.
The best thing about the park is its slide.
My friend’s bedroom is blue.
His sister’s hat blew off.
We can’t wait.
I won’t eat it.
It cannot fly.
Our school has a big hall, a pool and a farm.
Up went the kite, up and up and up.
Down the hill they went, faster and faster.
The rain came down, drip, drip, drip.
I love summer, the beach and ice blocks.
The dog was happy because, when it rained, he had a new friend.
Mum was glad that, after all that, we were safe at home.
The frog that I like, he is told, is green.
Dad, can we go now?
Tom said he was sorry.
The cat, the dog and the hen ate lunch together.
What a day it was, the best day of my life!
It took an hour, maybe more.
There he was, asleep in the bath.
All day long, it rained.
A frog sat on a log, a very wet log.
Here it is, the last piece of cake.
Look, my tooth is loose!
We need trees because they give us shade, food and clean air.
Kangaroos hop, wombats dig and emus run.
My little sister can count to ten, but she skips seven.
Nan’s cake was gone, and so was the dog.
Under the bed, he found a sandwich.
Without a map, they got lost.
With one big jump, she was over the fence.
Before school, I feed the fish.
In my bag, I have a hat, a book and an apple.
For example, we could plant beans.
Also, it is good for us.
Second, they are easy to feed.
So please, let us have a pool.
In the end, we all went home.
“It’s mine,” he said, “and you can’t have it.”
Is there room for me?
There is a dog over there.
Look over there! Dogs are running.
In there dogs are not allowed.
We went to the shop and bought two dog biscuits.
Both dog and cat were asleep.
I have two big dogs.
Page two dog pictures are the best.
One day I will go to space.
One day I want to see a whale.
One day we might go to Darwin.
Last night we stayed home because it was wet.
Yesterday I fell off my bike. I ride it to school every day.
Yesterday was hot. We always swim when it is hot.
Yesterday I got a kitten. She is black and white. She has a pink nose.
Last week we saw a play. The play is about a lost king.
Yesterday the bus stop was full of ducks.
Last year I was six. Now I am seven.
Yesterday we made a cake. You can have a piece.
Once upon a time there was a king who had no socks.
One day a frog came to school.
Last summer we camped by a lake. My dad says it was the best holiday.
After lunch we went to the beach and at night we saw the stars.
The game we played was the best thing we did all day.
I think we should go before it gets dark because we have no torch.
The day we moved house it rained and the boxes got wet.
When we got home we saw that the door was open and we were scared.
He said he was sorry and I told him it was fine.
I know they are brave because they saved the cat we found in the drain.
The people we met were kind and the food they gave us was hot.
My dog likes the bone I gave him and the ball we found.
Every time we go there we have an ice cream and we feed the ducks.
In the morning we packed our bags and after lunch we drove to the farm.
This is the book I got for my birthday and it is the one I like best.
The shop is next to the school.
This letter is to my nan.
I want to go too.
We have two cats and I like to feed them.
My brother came too.
She ran two laps and then she sat down.
I need two eggs to make a cake.
He is too big to fit in the box.
Your own dog can come.
Your best friend is a good person to ask.
Is that your hat?
You’re going to love it.
If you’re mum to a puppy, you get no sleep.
Its nose is pink and its ears are soft.
The dog lost its ball.
We know where the key is.
That is where they hide.
Where were you?
Were they at home?
I took a photo of the dog.
The photo he took of the sunset was the best one.
We got off the bus and ran.
A cup of milk fell off the table.
The top of the hill is a good place for a kite.
I am scared of the dark.
Take the lid off the jar and take out the jam.
We took the front off the box.
He is taller than the door.
She is faster than me and older than my brother.
Then we went home.
The road to the farm is long.
They road-tested the new bike.
The dogs ate the bone.
My dogs like the park.
The boys at the gate had a map.
The girls nose around in the shed.
The horses paw at the ground.
Let the dog go to the park.
I saw the wombat go into its hole.
Did the dog eat my lunch?
We made the robot say hello.
The dog that lives next door barks all night.
We could have gone home.
I am fond of cake, of course.
We could, of course, stay here.
We read a book called The Dog and The Bone.
We watched Finding the Lost Boot with Emma and Jack.
On Monday I played with Sam and Grace.
My favourite film is about a bear called Mr Big.
Dad and I were late.
At school We Can Do It is our song.
It was dark there and we were cold.
I like the way he sings and the way she claps.
Mum said we could stay up late, so we watched a film.
“Yesterday I go to beach,” said the robot, and we laughed.
We watched the ball roll down the hill and into the lake.`.split('\n');
module.exports = { WRONG, RIGHT };
