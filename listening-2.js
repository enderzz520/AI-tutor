// 36 more pieces to listen to, after the 24 of listening.js, in the same form. The last question of each needs one step of thinking: the answer was not said.
// Five sorts, so that it does not always sound the same: tell (how to do something), talk (two people), news (loudspeaker, radio, a message), story, fact.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./listening.js'));
const MORE_LISTENING = [
  // ---------- Level 1 ----------
  { id: 'sandwich', level: 1, sort: 'tell', title: 'Make a banana sandwich', text: 'Here is how to make a banana sandwich. First, get two slices of bread. Peel the banana and squash it with a fork. Spread it on one slice. Put the other slice on top. Now cut the sandwich in half and give one half to me!', ask: [
    ['What do you squash the banana with?', 'A fork', ['A spoon', 'Your hands', 'A slice of bread'], 'You peel the banana and squash it with a fork.'],
    ['What do you do first?', 'Get the bread', ['Peel the banana', 'Cut it in half', 'Find a plate'], 'First, you get two slices of bread.'],
    ['How much of the sandwich is left for you?', 'One half', ['All of it', 'Nothing', 'Two halves'], 'You cut it in half and give one half away. So one half is yours.']] },
  { id: 'oneshoe', level: 1, sort: 'talk', title: 'One shoe', text: '“Hurry up, Sam,” said Dad. “I can’t,” said Sam. “I have only one shoe.” “Where is the other one?” asked Dad. Sam looked at Pickle the dog. Pickle was under the table. He was chewing something blue. “I think Pickle wants to come to school too,” said Sam.', ask: [
    ['Where was Pickle?', 'Under the table', ['In the garden', 'On the bed', 'At school'], 'Pickle the dog was under the table.'],
    ['Who told Sam to hurry?', 'Dad', ['Mum', 'The teacher', 'His sister'], 'Dad said, “Hurry up, Sam.”'],
    ['What was Pickle chewing?', 'Sam’s shoe', ['A blue ball', 'A bone', 'Sam’s lunch'], 'One shoe was missing, and Pickle was chewing something blue. That was the shoe.']] },
  { id: 'closing', level: 1, sort: 'news', title: 'The library is closing', text: 'The library is closing in ten minutes. Please bring your books to the front desk. Please look around you, too, and take all your things home. Yesterday somebody left an egg sandwich in a beanbag. We found it this morning with our noses.', ask: [
    ['When does the library close?', 'In ten minutes', ['In one hour', 'At ten o’clock', 'In the morning'], 'The library is closing in ten minutes.'],
    ['Where do the books go?', 'To the front desk', ['Into a beanbag', 'To the back door', 'Under a chair'], 'You bring your books to the front desk.'],
    ['How did they find the sandwich?', 'It was smelly', ['It was very big', 'Somebody sat on it', 'It fell on the floor'], 'They found it with their noses. That means they could smell it.']] },
  { id: 'greenlunch', level: 1, sort: 'story', title: 'A hungry caterpillar', text: 'A green caterpillar sat on a leaf. “I am hungry,” she said. So she ate the leaf that she was sitting on. Crunch, crunch, crunch. Soon there was no leaf left. Plop! She fell into Grace’s lunch box. “Oh good,” said the caterpillar. “Salad!”', ask: [
    ['What did the caterpillar eat first?', 'A leaf', ['A salad', 'A sandwich', 'An apple'], 'She ate the leaf that she was sitting on.'],
    ['Where did she land?', 'In a lunch box', ['On the grass', 'On another leaf', 'In Grace’s hair'], 'Plop! She fell into Grace’s lunch box.'],
    ['Why did she fall?', 'She ate her own seat', ['A bird pushed her', 'The wind blew', 'She was asleep'], 'She sat on the leaf and ate it. Then there was nothing under her.']] },
  { id: 'dryduck', level: 1, sort: 'fact', title: 'Why ducks stay dry', text: 'Ducks swim all day, but their feathers do not get soggy. A duck has oil near its tail. It rubs the oil onto its feathers with its beak. Water cannot get through the oil. It just rolls off in little drops.', ask: [
    ['Where does a duck get the oil?', 'Near its tail', ['From the pond', 'From its feet', 'From a fish'], 'A duck has oil near its tail.'],
    ['What does the duck rub the oil on with?', 'Its beak', ['Its feet', 'Its tail', 'Its wings'], 'It rubs the oil onto its feathers with its beak.'],
    ['What would happen to a duck without oil?', 'It would get soggy', ['It would stay dry', 'It would swim faster', 'It would lose its beak'], 'The oil keeps the water out. Without it, the water would get into the feathers.']] },
  { id: 'wakeup', level: 1, sort: 'tell', title: 'Stand up, please', text: 'Put down your pencils, please. Stand behind your chair. Now put one hand on your head. Put your other hand on your nose. Hop on the spot three times. Very good! Now sit down again. That was just to wake you up.', ask: [
    ['How many times do you hop?', 'Three times', ['One time', 'Two times', 'Ten times'], 'The teacher said, “Hop on the spot three times.”'],
    ['Where do you stand?', 'Behind your chair', ['On your chair', 'At the door', 'Next to the teacher'], 'You stand behind your chair.'],
    ['How many hands are free while you hop?', 'None', ['One', 'Two', 'Three'], 'One hand is on your head and the other one is on your nose.']] },
  { id: 'lemonade', level: 1, sort: 'talk', title: 'At the lemonade stall', text: '“One lemonade, please,” said Mr Lee. “That is two dollars,” said Ruby. Mr Lee took a big sip. His eyes went round and his mouth went small. “Did you put sugar in this?” he asked. “Oh,” said Ruby. “I knew that I forgot something.”', ask: [
    ['How much was the lemonade?', 'Two dollars', ['One dollar', 'Five dollars', 'Ten dollars'], 'Ruby said, “That is two dollars.”'],
    ['What did Ruby forget?', 'The sugar', ['The lemons', 'The cup', 'The money'], 'Mr Lee asked about the sugar, and then Ruby remembered it.'],
    ['How did the lemonade taste?', 'Very sour', ['Very sweet', 'Salty', 'Like water'], 'Lemons with no sugar are sour. That is why his mouth went small.']] },
  { id: 'kiteday', level: 1, sort: 'news', title: 'The weather today', text: 'Good morning! Here is the weather for today. It will be sunny, with no wind, until lunch time. After lunch it will get windy, so hold on to your hat. In the evening it will pour with rain. If you want to fly a kite, pick the right time!', ask: [
    ['What will the morning be like?', 'Sunny', ['Windy', 'Rainy', 'Cold'], 'It will be sunny, with no wind, until lunch time.'],
    ['When will it rain?', 'In the evening', ['Before lunch', 'At lunch time', 'Tomorrow'], 'In the evening it will pour with rain.'],
    ['When should you fly a kite?', 'After lunch', ['Before lunch', 'In the evening', 'At breakfast'], 'A kite needs wind. The wind comes after lunch.']] },
  { id: 'cupboard', level: 1, sort: 'story', title: 'A good place to hide', text: 'Max wanted to jump out and scare his sister. He hid in the big cupboard and waited. He waited and waited. It was warm and dark in there. At six o’clock Mum opened the cupboard to get a towel. She heard a loud snore.', ask: [
    ['Where did Max hide?', 'In the cupboard', ['Under the bed', 'Behind the door', 'In the garden'], 'He hid in the big cupboard.'],
    ['What did Mum want?', 'A towel', ['A coat', 'A biscuit', 'Her shoes'], 'Mum opened the cupboard to get a towel.'],
    ['What was Max doing when Mum came?', 'Sleeping', ['Laughing', 'Eating', 'Crying'], 'Mum heard a snore. It was warm and dark, and Max had gone to sleep.']] },
  { id: 'seastar', level: 1, sort: 'fact', title: 'Arms that grow back', text: 'A sea star has no brain and no blood. Most sea stars have five arms. If a crab bites one off, the sea star can grow a new arm. That can take a whole year. It has a tiny eye at the end of every arm.', ask: [
    ['How many arms do most sea stars have?', 'Five', ['Four', 'Six', 'Eight'], 'Most sea stars have five arms.'],
    ['Where are the eyes?', 'At the ends of the arms', ['On its back', 'Next to its mouth', 'It has no eyes'], 'There is a tiny eye at the end of every arm.'],
    ['One arm is much shorter than the others. Why?', 'It is a new one', ['It is an old one', 'The sea star is tired', 'It has no eye'], 'A lost arm grows back slowly. So a short arm is a new one.']] },
  { id: 'tummytooth', level: 1, sort: 'talk', title: 'The lost tooth', text: '“Hello, Grandma,” said Ben. “I lost a tooth!” “Well done,” said Grandma. “Did you put it under your pillow?” “I can’t,” said Ben. “It came out when I bit a carrot. The carrot is gone, and the tooth is gone too.” Grandma laughed and laughed.', ask: [
    ['Who did Ben call?', 'Grandma', ['Mum', 'A friend', 'The dentist'], 'Ben said, “Hello, Grandma.”'],
    ['What was Ben eating?', 'A carrot', ['An apple', 'Some toast', 'A biscuit'], 'The tooth came out when he bit a carrot.'],
    ['Where is the tooth now?', 'In Ben’s tummy', ['Under his pillow', 'On the floor', 'In Grandma’s bag'], 'The carrot is gone, because Ben ate it. The tooth went down with it.']] },
  { id: 'blanket', level: 1, sort: 'story', title: 'No grown-ups', text: 'Emma and Jack built a cubby from two chairs and a blanket. “No grown-ups,” said Jack. Then it got dark outside. Something went scratch, scratch at the window. “Maybe one grown-up,” said Emma in a small voice. “A big one.”', ask: [
    ['What did they build?', 'A cubby', ['A boat', 'A bed', 'A tower'], 'They built a cubby from two chairs and a blanket.'],
    ['Where was the scratching?', 'At the window', ['At the door', 'Under the blanket', 'On the roof'], 'Something went scratch, scratch at the window.'],
    ['Why did Emma want a grown-up now?', 'She was scared', ['She was hungry', 'She was bored', 'The cubby fell down'], 'It was dark, something was scratching, and she had a small voice.']] },
  // ---------- Level 2 ----------
  { id: 'lambs', level: 2, sort: 'tell', title: 'How to feed a lamb', text: 'Welcome to the farm, everybody. Hold the milk bottle with two hands. Keep it up high, so the lamb does not suck in air. The lambs will push, so stand with your feet apart. When the bottle is empty, step back. The lamb will still be hungry, and your jumper looks tasty.', ask: [
    ['How do you hold the bottle?', 'With two hands', ['With one hand', 'Down low', 'Under your arm'], 'You hold the bottle with two hands and keep it up high.'],
    ['Why do you stand with your feet apart?', 'The lambs push', ['The bottle is heavy', 'The ground is wet', 'The lambs are tall'], 'The lambs will push, so you have to stand well.'],
    ['What may the lamb do when the milk is gone?', 'Chew your jumper', ['Go to sleep', 'Bring you the bottle', 'Run away from you'], 'It will still be hungry, and your jumper looks tasty.']] },
  { id: 'umbrella', level: 2, sort: 'talk', title: 'Take your umbrella', text: '“Take your umbrella, Tom,” said Mum. “But it is sunny!” said Tom. “The radio said rain,” said Mum. “The radio is always wrong,” said Tom, and he left without it. At three o’clock he came home. His hair was dripping and his shoes went squelch. “Not always, then,” said Mum.', ask: [
    ['What did Tom leave at home?', 'His umbrella', ['His shoes', 'His lunch', 'The radio'], 'Mum told him to take his umbrella, but he left without it.'],
    ['When did Tom come home?', 'At three o’clock', ['At two o’clock', 'At noon', 'At six o’clock'], 'At three o’clock he came home.'],
    ['Who was right about the weather?', 'The radio', ['Tom', 'Nobody', 'Tom’s teacher'], 'The radio said rain. Tom was dripping wet, so it did rain.']] },
  { id: 'captain', level: 2, sort: 'news', title: 'A lost boy', text: 'Attention, please. We have found a little boy at the gate of the show. He is wearing a dinosaur hat. He says that his name is Captain Thunder and that his mum is a pirate. Would the pirate please come to the gate? Captain Thunder has eaten all our biscuits.', ask: [
    ['Where is the little boy?', 'At the gate', ['On a ship', 'In the car park', 'At the biscuit shop'], 'They found him at the gate of the show.'],
    ['What is on his head?', 'A dinosaur hat', ['A pirate hat', 'A crown', 'A biscuit tin'], 'He is wearing a dinosaur hat.'],
    ['Who do they really want to come?', 'The boy’s mum', ['A real pirate', 'The captain of a ship', 'A biscuit baker'], 'The boy says that his mum is a pirate. So they call for the pirate.']] },
  { id: 'seahorse', level: 2, sort: 'fact', title: 'The sea horse', text: 'A sea horse is a fish, but it swims standing up. It is a very bad swimmer, so it holds on to the sea grass with its tail. The dad carries the eggs, not the mum. He keeps them in a pouch on his tummy. One day, hundreds of tiny babies shoot out.', ask: [
    ['What is a sea horse?', 'A fish', ['A horse', 'A plant', 'A crab'], 'A sea horse is a fish.'],
    ['Who carries the eggs?', 'The dad', ['The mum', 'Both of them', 'Nobody'], 'The dad keeps the eggs in a pouch on his tummy.'],
    ['What would happen if it let go of the grass?', 'The water would carry it off', ['It would swim home fast', 'It would sink like a stone', 'The eggs would break'], 'It is a very bad swimmer. That is why it holds on.']] },
  { id: 'goalie', level: 2, sort: 'story', title: 'The best save', text: 'It was the last minute of the game. The ball flew at Ruby. She could not see it, because her hat had slipped over her eyes. She sneezed and fell over. The ball hit her on the bottom and bounced away. Everybody cheered. “I meant to do that,” said Ruby.', ask: [
    ['Why could Ruby not see the ball?', 'Her hat was in the way', ['It was dark', 'She had shut her eyes', 'The sun was too bright'], 'Her hat had slipped over her eyes.'],
    ['What did the ball hit?', 'Her bottom', ['Her hat', 'Her hands', 'Her nose'], 'The ball hit her on the bottom and bounced away.'],
    ['How did Ruby really stop the ball?', 'By luck', ['With a clever plan', 'By jumping high', 'With both hands'], 'She could not even see it. She just fell over at the right time.']] },
  { id: 'treasure', level: 2, sort: 'tell', title: 'Find the treasure', text: 'Start at the back door. Take ten big steps to the lemon tree. Look for the blue stone. Do not dig there! That is where the cat sleeps. Turn left and walk to the shed. You will see a lot of old boots. The treasure is in the boot with no laces.', ask: [
    ['Where do you start?', 'At the back door', ['At the shed', 'At the lemon tree', 'At the front gate'], 'You start at the back door.'],
    ['Why must you not dig at the blue stone?', 'The cat sleeps there', ['It is too hard', 'The treasure is under it', 'There are bees'], 'That is where the cat sleeps.'],
    ['Every boot you see has laces. What do you do?', 'Keep looking', ['Dig under them', 'Take the biggest boot', 'Go to the blue stone'], 'The treasure is in a boot with no laces. You have not found it yet.']] },
  { id: 'blackpot', level: 2, sort: 'talk', title: 'What is for dinner?', text: '“What is for dinner, Dad?” asked Grace. “It is a surprise,” said Dad. The kitchen was full of smoke. The pot was black. Dad opened all the windows. Then he picked up the phone. “Hello,” he said. “Two big pizzas, please.” “I love surprises,” said Grace.', ask: [
    ['What did Dad open?', 'The windows', ['The oven', 'A tin', 'The front door'], 'The kitchen was full of smoke, so Dad opened all the windows.'],
    ['How many pizzas did Dad ask for?', 'Two', ['One', 'Three', 'Four'], 'He said, “Two big pizzas, please.”'],
    ['What had happened to the first dinner?', 'It was burnt', ['The dog ate it', 'It was too cold', 'Grace did not like it'], 'There was smoke, and the pot was black.']] },
  { id: 'cowtrain', level: 2, sort: 'news', title: 'The late train', text: 'The train to the beach is late today. A cow is standing on the train line near Hill Town. The driver has asked her nicely to move. She is still thinking about it. The train will come in about twenty minutes. Please wait on platform two, not on platform one.', ask: [
    ['Where should people wait?', 'On platform two', ['On platform one', 'On the train line', 'At Hill Town'], 'Please wait on platform two, not on platform one.'],
    ['Where is the train going?', 'To the beach', ['To the farm', 'To the zoo', 'To the city'], 'It is the train to the beach.'],
    ['What has to happen before the train can go on?', 'The cow has to move', ['The driver has to eat', 'The rain has to stop', 'More people have to come'], 'The cow is standing on the train line, so the train cannot pass.']] },
  { id: 'web', level: 2, sort: 'fact', title: 'Sticky and not sticky', text: 'A garden spider makes two sorts of thread. One sort is sticky, and it catches flies. The other sort is not sticky at all. When the spider runs across its web, it steps on the dry threads. If a fly lands and shakes the web, the spider feels it with its feet.', ask: [
    ['What does the sticky thread do?', 'It catches flies', ['It keeps rain out', 'It keeps the eggs warm', 'It holds the spider'], 'One sort of thread is sticky, and it catches flies.'],
    ['How does the spider know that a fly has come?', 'It feels the web shake', ['It hears a buzz', 'It smells the fly', 'It sees the fly'], 'The fly shakes the web, and the spider feels it with its feet.'],
    ['Why does the spider step on the dry threads?', 'So it does not get stuck', ['They are the longest', 'They are warmer', 'So the fly can get away'], 'The other threads are sticky. A spider does not want to catch itself.']] },
  { id: 'statue', level: 2, sort: 'story', title: 'The new statue', text: 'Jack stood very still in the park. He had painted his face grey. People stopped to look. “What a good statue,” said a lady. A pigeon sat down on his head. Jack did not move. Then the pigeon did a poo. “Yuck!” said the statue, and the lady dropped her ice cream.', ask: [
    ['What colour was Jack’s face?', 'Grey', ['White', 'Green', 'Pink'], 'He had painted his face grey.'],
    ['What sat down on his head?', 'A pigeon', ['A magpie', 'A fly', 'A cat'], 'A pigeon sat down on his head.'],
    ['Why did the lady drop her ice cream?', 'She got a big surprise', ['The pigeon took it', 'It was too cold', 'She did not like it'], 'She thought that Jack was a statue, and statues do not talk.']] },
  { id: 'zoom', level: 2, sort: 'talk', title: 'Show and tell', text: '“What is in your box, Max?” asked Miss Hill. “It is my snail, Zoom,” said Max. He lifted the lid. The box was empty. “Oh no,” said Max. “He was here at breakfast.” Then Miss Hill felt something cold and wet on the back of her neck.', ask: [
    ['What should have been in the box?', 'A snail', ['A frog', 'His breakfast', 'A toy'], 'Max said, “It is my snail, Zoom.”'],
    ['When did Max see Zoom last?', 'At breakfast', ['At bedtime', 'On the bus', 'At lunch'], 'Max said, “He was here at breakfast.”'],
    ['Where was Zoom?', 'On Miss Hill', ['Under the lid', 'In Max’s bag', 'At home'], 'A snail is cold and wet. That is what Miss Hill felt on her neck.']] },
  { id: 'petsitter', level: 2, sort: 'news', title: 'A message for Emma', text: 'Hi, Emma. Thank you for looking after our pets. Give the fish one pinch of food in the morning. The cat eats at six o’clock. At five o’clock she will tell you that she is starving. Do not believe her! And please keep the lid on the fish tank.', ask: [
    ['How much food do the fish get?', 'One pinch', ['One cup', 'Two spoons', 'A whole tin'], 'You give the fish one pinch of food.'],
    ['When does the cat eat?', 'At six o’clock', ['At five o’clock', 'In the morning', 'When she is loud'], 'The cat eats at six o’clock. At five she only says that she is starving.'],
    ['Why must the lid stay on the fish tank?', 'The cat likes fish', ['The fish are loud', 'The water is hot', 'The fish get cold'], 'There is a hungry cat in the house.']] },
  // ---------- Level 3 ----------
  { id: 'mirror', level: 3, sort: 'story', title: 'The other boy', text: 'Ben’s baby brother saw a boy in the big mirror. He waved, and the boy waved back. He held out a biscuit, and the boy held one out too. How kind! So he walked around behind the mirror to say thank you. Nobody was there. He came back, and there was the boy again, with crumbs on his chin.', ask: [
    ['What did the baby brother hold out?', 'A biscuit', ['A toy', 'A cup', 'A mirror'], 'He held out a biscuit, and the boy held one out too.'],
    ['Why did he walk behind the mirror?', 'To say thank you', ['To hide from Ben', 'To find his biscuit', 'To clean it'], 'He thought that the boy was kind, so he wanted to thank him.'],
    ['Who was the boy in the mirror?', 'The baby brother himself', ['Ben', 'A friend', 'The boy next door'], 'A mirror shows you yourself. The crumbs were from his own biscuit.']] },
  { id: 'jellytruck', level: 3, sort: 'news', title: 'Traffic news', text: 'Here is the traffic news. The long bridge is closed until four o’clock, because a truck has tipped over. Nobody is hurt, but the truck was full of jelly. If you are driving, please take Park Street. If you are walking, please do not stop and taste it. The seagulls have started already.', ask: [
    ['Why is the bridge closed?', 'A truck tipped over', ['There are seagulls on it', 'It is being painted', 'It is too windy'], 'The bridge is closed because a truck has tipped over.'],
    ['Which way should the cars go?', 'Along Park Street', ['Over the bridge', 'Past the beach', 'Behind the truck'], 'If you are driving, you should take Park Street.'],
    ['What are the seagulls doing?', 'Eating jelly', ['Sleeping on the truck', 'Waiting for four o’clock', 'Flying to Park Street'], 'People should not taste the jelly. The seagulls have started already, so they are eating it.']] },
  { id: 'bower', level: 3, sort: 'fact', title: 'A bird that loves blue', text: 'The satin bowerbird builds two little walls out of sticks. Then he looks for blue things: feathers, berries, bottle tops and even pegs. He puts them down in front of the walls. It is not a nest. He is showing off. He hopes that a female will come and stay to watch him dance.', ask: [
    ['What are the walls made of?', 'Sticks', ['Mud', 'Pegs', 'Feathers'], 'He builds two little walls out of sticks.'],
    ['Why does he do all this work?', 'So a female will come', ['To keep his eggs safe', 'To hide from the rain', 'To store his food'], 'It is not a nest. He hopes that a female will come and watch him.'],
    ['Which present would he like best?', 'A blue straw', ['A red berry', 'A green leaf', 'A yellow peg'], 'He looks for blue things. A straw is not on the list, but it is blue.']] },
  { id: 'floategg', level: 3, sort: 'tell', title: 'The egg that floats', text: 'Here is a trick for your friends. Fill two glasses with water. Stir six big spoons of salt into one of them. Now put an egg into each glass. In the plain water the egg sinks to the bottom. In the salty water it floats. Do not tell your friends which glass has the salt.', ask: [
    ['How many glasses do you need?', 'Two', ['One', 'Three', 'Six'], 'Fill two glasses with water. The six is for the spoons of salt.'],
    ['What does the egg do in plain water?', 'It sinks', ['It floats', 'It breaks', 'It spins'], 'In the plain water the egg sinks to the bottom.'],
    ['You see an egg that floats. What do you know?', 'That glass has salt in it', ['That egg is broken', 'That glass is too full', 'That water is plain'], 'The egg only floats in the salty water.']] },
  { id: 'nocake', level: 3, sort: 'talk', title: 'Ruby keeps a secret', text: '“Do not tell Dad about the cake,” whispered Mum. “I won’t,” said Ruby. Dad came in. “What is new?” he asked. “Nothing,” said Ruby. “There is no cake behind the rice, and nobody is coming on Saturday.” Dad smiled. “Thank you, Ruby,” he said. “I will try to look surprised.”', ask: [
    ['Where is the cake?', 'Behind the rice', ['In the fridge', 'Under the bed', 'In the oven'], 'Ruby said that there was no cake behind the rice. That is just where it is.'],
    ['Who wanted to keep the cake a secret?', 'Mum', ['Dad', 'Ruby’s friend', 'Nobody'], 'Mum whispered, “Do not tell Dad about the cake.”'],
    ['What does Dad know now?', 'There will be a party', ['Ruby has eaten the cake', 'Saturday will be boring', 'The rice is all gone'], 'There is a secret cake, and people are coming on Saturday. That sounds like a party.']] },
  { id: 'marshmallow', level: 3, sort: 'story', title: 'Who ate the marshmallows?', text: 'There were ten marshmallows in the bag when we went to bed. In the morning the bag was empty. Sam blamed Tom, and Tom blamed Sam. Then we saw tiny footprints in the sand. They went from the bag to a tree. High up in the tree sat a very round possum with a sticky, pink nose.', ask: [
    ['How many marshmallows were in the bag at bedtime?', 'Ten', ['None', 'Two', 'Twenty'], 'There were ten marshmallows in the bag.'],
    ['Where did the footprints go?', 'To a tree', ['To the tent', 'To the sea', 'To Tom’s bed'], 'They went from the bag to a tree.'],
    ['Who should say sorry to whom?', 'Sam and Tom to each other', ['Tom to the possum', 'Only Sam to Tom', 'Nobody to anybody'], 'They blamed each other, but the possum had eaten the marshmallows.']] },
  { id: 'gerald', level: 3, sort: 'talk', title: 'Ask the zookeeper', text: '“What is the hardest part of your job?” asked Grace. “Giving Gerald a bath,” said the zookeeper. “He weighs four tonnes. He fills his trunk with water and aims at me. So I always wear a raincoat.” “Does it help?” asked Grace. “No,” said the zookeeper. “He aims at my neck.”', ask: [
    ['What does the zookeeper wear?', 'A raincoat', ['A big hat', 'Swimmers', 'A scarf'], 'The zookeeper always wears a raincoat.'],
    ['Why does it not help?', 'Gerald aims at the neck', ['It has a hole in it', 'It is much too small', 'Gerald pulls it off'], 'The water goes in at the neck.'],
    ['What sort of animal is Gerald?', 'An elephant', ['A hippo', 'A giraffe', 'A seal'], 'He has a trunk, and he weighs four tonnes.']] },
  { id: 'dragontail', level: 3, sort: 'news', title: 'The school concert', text: 'The school concert starts at six o’clock. Singers, please be in the music room at half past five. Dancers, meet in the gym at the same time. Parents, please sit behind the yellow line. Last year the dragon’s tail knocked off two hats and a wig. This year the tail is even longer.', ask: [
    ['Where do the singers meet?', 'In the music room', ['In the gym', 'Behind the yellow line', 'At the front gate'], 'The singers have to be in the music room.'],
    ['When do the dancers meet?', 'At half past five', ['At six o’clock', 'At five o’clock', 'At half past six'], 'The dancers meet at the same time as the singers, and that is half past five.'],
    ['What is the yellow line for?', 'To keep parents safe', ['To show where to dance', 'To make the hall pretty', 'To stop the singers'], 'The dragon’s tail swings around and knocks things off. Behind the line it cannot reach you.']] },
  { id: 'glowworm', level: 3, sort: 'fact', title: 'Stars in a cave', text: 'A glow-worm is not a worm. It is a young fly, and it lives in dark, wet caves. It lights up its tail and hangs down sticky threads. Little insects think that the lights are stars. They fly up to them and get caught. When a glow-worm is hungry, it shines even brighter.', ask: [
    ['What is a glow-worm?', 'A young fly', ['A worm', 'A star', 'A snake'], 'It is not a worm. It is a young fly.'],
    ['What do the insects think that they see?', 'Stars', ['Threads', 'Flowers', 'Drops of water'], 'Little insects think that the lights are stars.'],
    ['Why does a hungry glow-worm shine brighter?', 'To catch more insects', ['To find its way out', 'To keep warm', 'To frighten the insects'], 'The light brings the insects up to the sticky threads. More light brings more food.']] },
  { id: 'chain', level: 3, sort: 'tell', title: 'When the chain comes off', text: 'Has the chain come off your bike? It is easy to fix. First, turn the bike upside down, so that it stands on its seat. Hook the chain over the small wheel with teeth. Then turn the pedal slowly with your hand, and the chain climbs back on. Your fingers are black now. Do not scratch your nose!', ask: [
    ['What do you do first?', 'Turn the bike over', ['Turn the pedal', 'Hook on the chain', 'Clean the seat'], 'First, you turn the bike upside down.'],
    ['How do you turn the pedal?', 'Slowly, with your hand', ['Fast, with your foot', 'With a big stick', 'You do not touch it'], 'You turn the pedal slowly with your hand.'],
    ['What happens if you scratch your nose now?', 'It gets black', ['It starts to bleed', 'The chain falls off', 'You sneeze'], 'Your fingers are black from the chain, and the black comes off on your nose.']] },
  { id: 'twins', level: 3, sort: 'story', title: 'The wrong twin', text: 'Emma and Lily are twins. One day they swapped jumpers and sat in each other’s places. Miss Hill did not notice. “Emma, please read to us,” she said. So Lily read, and she read very well. “Wonderful,” said Miss Hill. “Now, Lily, please clean out the rabbit cage.” Emma stopped smiling.', ask: [
    ['What did the twins swap?', 'Their jumpers', ['Their shoes', 'Their books', 'Their rabbits'], 'They swapped jumpers and sat in each other’s places.'],
    ['What did Miss Hill say about the reading?', 'It was wonderful', ['It was too quiet', 'It was too fast', 'It was funny'], 'Lily read very well, and Miss Hill said, “Wonderful.”'],
    ['Who had to clean the rabbit cage?', 'Emma', ['Lily', 'Miss Hill', 'Both twins'], 'Miss Hill thought that Emma was Lily. So the real Emma had to do it.']] },
  { id: 'goatvet', level: 3, sort: 'news', title: 'A message from the vet', text: 'Hello, Mr Brown. This is the vet. Your goat is much better today, and we know now why she was sick. In her tummy we found a sock, a bus ticket and half a hat. You can pick her up after two o’clock. Please keep your wardrobe shut from now on.', ask: [
    ['Which animal was sick?', 'A goat', ['A dog', 'A cow', 'A rabbit'], 'The vet said, “Your goat is much better today.”'],
    ['When can Mr Brown pick her up?', 'After two o’clock', ['Before two o’clock', 'In the evening', 'Tomorrow'], 'He can pick her up after two o’clock.'],
    ['Where did the sock probably come from?', 'The wardrobe', ['The bus', 'The vet’s table', 'The garden shed'], 'The vet told him to keep the wardrobe shut. That is where the clothes are.']] },
];
LISTENING.push(...MORE_LISTENING);
LISTENING.sort((a, b) => a.level - b.level); // the ones of a level stay in their order

if (typeof module !== 'undefined') module.exports = { MORE_LISTENING };
