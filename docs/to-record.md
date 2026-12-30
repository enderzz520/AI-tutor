# 还没有录音的词和短文

这份清单由 `node tools/to-record.js` 写出来，改了词或短文就再跑一次，不要手改。
现在这些都由 iPad 自带的声音念（先找澳洲英语）。家长同意以后再录。录好的词，要在 `spelling.js` 的 `recorded` 里登记，网页才会放录音。

- 词：541 个，每个念「词、句子」。
- 短文：83 段，按句子分成 964 个文件。
- 朗读示范：36 段，319 行。
- 听写：80 句，按听写的速度慢慢念。
- 旧的 100 个词和 40 句听写都有录音，没有改过。

## 家长同意以后怎么录朗读和听力

台词在 `tools/listen-lines.js`，由题库自动排出来，格式和六组小课台词一样：文件名对一句话。录音用 `tools/make-edge-audio.py`（免费的 edge-tts，见 docs/audio.md）。

1. 在 `tools/make-edge-audio.py` 的文本来源里加上 `LISTEN_LINES`（现在只有词、听写句和六组小课台词）。
2. 运行 `python3 tools/make-edge-audio.py`（先用 `--sample 10` 试听，写到 `audio-samples/`）。
3. 在 `test/audio.test.js` 的 `LINES` 里加上 `LISTEN_LINES`，并放宽 16 MB 的上限。这些一共大约 63 分钟，48 kbit/s 时约 23 MB，要先想好 iPad 离线时存不存。
4. 网页现在还是用 iPad 自带的声音念，要另外改成放录音。

## 词

### sh, ch, th

| 词 | 句子 |
|---|---|
| ship | The pirates sailed away on their big ship. |
| shop | A baker sells bread in a bread shop. |
| fish | A fish swims with its fins and tail. |
| chin | Milk ran down from his lips to his chin. |
| lunch | At noon I eat my sandwich for lunch. |
| bath | The muddy dog had a bath with bubbles. |
| thin | The fat book is heavy, and the thin book is light. |

### ck, k

| 词 | 句子 |
|---|---|
| duck | The duck said quack and swam on the pond. |
| sock | There is a hole in my woolly sock, so my toe sticks out of my shoe. |
| kick | In soccer you kick the ball with your foot. |
| black | A zebra has black and white stripes. |
| milk | The kitten drinks milk from a bowl. |
| desk | The teacher sits at her desk to mark our work. |
| truck | The big truck carried ten tonnes of sand. |

### ng, nk

| 词 | 句子 |
|---|---|
| king | The king wore a gold crown on his head. |
| sing | The choir will sing us a song. |
| long | A giraffe has a very long neck. |
| pink | Mix red and white paint to make pink. |
| drink | I was thirsty, so I had a drink of water. |
| bank | Dad keeps his money in the bank. |
| swing | Two chains hold up the seat of a swing. I go higher and higher! |

### ff, ll, ss, zz

| 词 | 句子 |
|---|---|
| off | Please turn the TV off and go to bed. |
| hill | Jack rolled all the way down the grassy hill. |
| bell | Ding dong! The school bell rang. |
| dress | Ruby wore a red dress to the party. |
| grass | Cows and sheep eat green grass. |
| buzz | A cat says meow, and a bee says buzz. |
| sniff | I have a runny nose, so I sniff all day. Get me a tissue! |

### two sounds at the start

| 词 | 句子 |
|---|---|
| frog | The green frog went ribbit and jumped into the pond. |
| crab | A crab walks sideways and can pinch your toe. |
| plug | Pull the plug and the bath water runs out. |
| flag | The Australian flag has stars on it. |
| swim | Ducks can swim, but chickens cannot. |
| drum | Hit the drum with two sticks. Bang, bang! |
| grin | A big grin was on his happy face. |

### two sounds at the end

| 词 | 句子 |
|---|---|
| hand | You have five fingers on each hand. |
| jump | A kangaroo can jump over a fence. |
| tent | We slept in a tent when we went camping. |
| nest | The bird laid three eggs in her nest. |
| lost | I looked everywhere for my hat, but it was lost. |
| gift | A present is also called a gift. |
| help | The box was too heavy, so I asked Dad for help. |

### wh, qu

| 词 | 句子 |
|---|---|
| when | Tell me when it is time to go. |
| which | Here are two hats. Tell me which one you like best. |
| wheel | A unicycle has only one wheel. |
| whale | The blue whale is the biggest animal in the sea. |
| quick | Be quick or we will be late for the bus! |
| queen | The king and the queen sat on two thrones. |
| whisper | In the library we whisper so nobody can hear. |

### words we see every day

| 词 | 句子 |
|---|---|
| was | Yesterday it was raining, but today it is sunny. |
| they | My cousins said they will visit us on Sunday. |
| have | Spiders have eight legs. |
| come | I called my dog to come back to me. |
| some | I ate some of the grapes, but not all of them. |
| said | “I am hungry,” said the bear. |
| one | A unicorn has only one horn. |

### ai, ay

| 词 | 句子 |
|---|---|
| paint | Dip your brush in the blue paint. |
| snail | A snail carries its shell on its back. |
| chain | The bike chain was oily and black. |
| wait | You must wait for your turn on the slide. |
| stay | Please do not go. I want you to stay with me. |
| spray | A skunk will spray you with something very smelly. |
| birthday | I blew out seven candles on my birthday. |

### a_e

| 词 | 句子 |
|---|---|
| game | Chess is a board game for two players. |
| shade | Your shadow is dark, and under a tree it is cool in the shade. |
| brave | The brave firefighter ran into the smoke. |
| space | The rocket flew into space, past the moon. |
| shake | Wet dogs shake to get the water off. |
| mistake | I spelt a word wrong, but I fixed my mistake. |
| awake | I could not sleep. I was awake all night. |

### ee

| 词 | 句子 |
|---|---|
| tree | The possum climbed up the tall gum tree. |
| week | There are seven days in a week. |
| sweet | Honey tastes sweet and sticky. |
| street | There are ten houses on our side of the street. |
| cheese | Mice love a yellow piece of cheese. |
| asleep | Shh! The baby is asleep in her cot. |
| between | The ham goes between two slices of bread. |

### ea

| 词 | 句子 |
|---|---|
| dream | Last night I had a dream that I could fly. |
| team | Our soccer team has eleven players. |
| peach | A peach is a soft fruit with fuzzy skin and a stone. |
| seat | Please sit in your seat and put on the belt. |
| leaf | One brown leaf fell off the tree. |
| speak | Your lips and your tongue help you to speak words. |
| teacher | Our teacher reads to the class every day. |

### igh

| 词 | 句子 |
|---|---|
| high | The kite flew so high that it looked tiny. |
| fight | The two dogs had a fight over a bone. |
| bright | The sun is so bright that I need sunglasses. |
| might | Perhaps it will rain, and perhaps not. It might. |
| tonight | The sun has gone down, so tonight we will look at the stars. |
| midnight | The clock strikes twelve in the middle of the night. It is midnight. |
| flight | Our plane was late, so the flight left at noon. |

### i_e, ie

| 词 | 句子 |
|---|---|
| time | The clock tells us the time. |
| prize | Emma won the race and got a gold cup as her prize. |
| slide | Climb the ladder and whoosh down the slide. |
| shine | The lamp is on, so its light will shine on my book. |
| beside | By my side means the same as beside me. |
| outside | The opposite of inside is outside. |
| pie | Grandma baked an apple pie with a crust on top. |

### y at the end

| 词 | 句子 |
|---|---|
| sky | There was not one cloud in the blue sky. |
| why | I asked my sister why she was crying. |
| spy | The spy wore dark glasses and followed him in secret. |
| funny | The clown was so funny that we laughed. |
| muddy | Take off your muddy boots before you come in. |
| party | We played games and ate cake at the birthday party. |
| lucky | He found ten dollars! He was so lucky. |

### oa, ow

| 词 | 句子 |
|---|---|
| goat | The goat has horns, and it ate my hat. |
| soap | Wash your hands with soap and water. |
| toast | I like butter and jam on my toast. |
| float | A stone will sink, but a cork will float. |
| throw | Catch and throw the ball with your friend. |
| window | Open the window and let some fresh air in. |
| elbow | Your arm bends at the elbow. |

### o_e

| 词 | 句子 |
|---|---|
| joke | Sam told a joke and everybody laughed. |
| rope | The cowboy tied his horse up with a rope. |
| bone | The dog buried his bone in the garden. |
| broke | I dropped the cup and it broke into bits. |
| globe | A globe is a round map of the world. |
| phone | Mum’s phone is ringing. Please answer it. |
| alone | Everyone had gone, and he was all alone. |

### oo as in zoo

| 词 | 句子 |
|---|---|
| zoo | We saw lions and monkeys at the zoo. |
| tooth | One tooth fell out, so there is a gap in my smile. |
| broom | A witch rides through the sky on her broom. |
| school | We learn to read and write at school. |
| roof | Santa landed his sleigh on the roof of the house. |
| balloon | The balloon went pop when I sat on it. |
| kangaroo | A kangaroo hops on two big back legs. |

### oo, oul

| 词 | 句子 |
|---|---|
| good | A hero is good, and a baddie is bad. |
| foot | He hopped on one foot. |
| wood | The table is made of wood from an old tree. |
| cook | Dad will cook the sausages on the barbecue. |
| could | I wish I could fly like a bird. |
| would | Mum asked, “What would you like to eat?” |
| should | You should always wear a helmet on your bike. |

### ew, ue

| 词 | 句子 |
|---|---|
| chew | You chew gum for a long time, but you do not swallow it. |
| blue | Mix blue and yellow paint to make green. |
| glue | Stick the paper down with glue. |
| true | Is that story true or did you make it up? |
| threw | Today I throw the ball. Yesterday I threw it. |
| clue | The detective found a clue: a muddy footprint. |

### u_e, ew, ue: yoo

| 词 | 句子 |
|---|---|
| use | You can use a towel to dry your hair. |
| cute | The baby penguin is so cute that everyone says aww. |
| huge | The elephant was so huge that it filled the garage. |
| excuse | Say excuse me when you want to get past. |
| few | There were not many cakes, only a few. |
| new | My old shoes were too small, so I got new ones. |
| rescue | The lifeguard swam out to rescue the boy. |

### ou

| 词 | 句子 |
|---|---|
| loud | The music was so loud that I covered my ears. |
| mouth | Open your mouth wide so the dentist can see. |
| shout | If you whisper I cannot hear you, but if you shout you hurt my ears. |
| ground | The rocket took off from the ground and went up into the air. |
| round | A ball is round, and a box is square. |
| found | I lost my key, but Dad found it in the car. |
| mountain | Mount Everest is the tallest mountain in the world. |

### ow as in cow

| 词 | 句子 |
|---|---|
| cow | A cow says moo and gives us milk. |
| down | What goes up must come down. |
| town | Our town has one school and three shops. |
| crown | The king has a gold crown with jewels. |
| flower | A bee landed on the yellow flower. |
| shower | I sing in the shower while I wash my hair. |
| towel | Dry yourself with a towel after your swim. |

### oi, oy

| 词 | 句子 |
|---|---|
| boil | Is the water hot enough for tea? Wait for it to boil. |
| point | I put up one finger to point at the moon. |
| noise | The drums make a lot of noise. |
| join | Would you like to join our club? |
| spoil | Food will go bad and spoil if it is not in the fridge. |
| toy | My little brother broke his toy car. |
| annoy | Flies annoy the horse, so it flicks its tail. |

### ar

| 词 | 句子 |
|---|---|
| star | I saw a star twinkle in the night sky. |
| park | A playground is often in a big, green park. |
| start | Ready, set, go! That is how we start a race. |
| sharp | Be careful, because the knife is very sharp. |
| dark | Turn on a torch when it is dark. |
| market | We buy fruit and fish at the market. |
| carpet | The carpet on the floor is soft and thick. |

### or, ore

| 词 | 句子 |
|---|---|
| fork | Eat your peas with a knife and fork. |
| horse | The cowboy rode a brown horse. |
| north | The opposite of south is north. |
| corner | A square has a point at each corner. |
| more | One biscuit is not enough. May I have one more? |
| before | Wash your hands before you eat, not after. |
| score | The final score was three goals to two. |

### aw, au

| 词 | 句子 |
|---|---|
| saw | I see a snake now, and last week I saw one too. |
| draw | Get your pencils and draw a picture of a cat. |
| straw | Sip your juice through a straw. |
| claw | A crab has a big claw on each front leg. |
| yawn | I opened my mouth in a big yawn, because I was sleepy. |
| lawn | Dad mows the lawn when the grass gets long. |
| astronaut | The astronaut went to the moon in a rocket. |

### air, are, ear

| 词 | 句子 |
|---|---|
| chair | A chair has four legs and a back, and one person can sit on it. |
| hair | I brush my hair in the morning. |
| stairs | Go up the stairs, one step at a time, to the top floor. |
| square | A square has four equal sides. |
| share | Break the cookie in two and share it with me. |
| bear | The brown bear slept all winter in its cave. |
| wear | You must wear a hat in the sun. |

### er at the end

| 词 | 句子 |
|---|---|
| sister | My sister is a girl in Year 5. |
| winter | It is cold in winter, so we light the fire. |
| spider | The spider made a web in the corner. |
| finger | She wears a ring on her finger. |
| river | Water runs down from the hills in a long river to the sea. |
| butter | Spread some butter on your bread. |
| ladder | Dad climbed the ladder to fix the roof. |

### ir, ur

| 词 | 句子 |
|---|---|
| girl | Ruby is the only girl in a family of boys. |
| shirt | He did up the buttons on his shirt. |
| third | She came after first and second, so she was third. |
| dirty | My hands are dirty from the mud. |
| burn | Do not touch the hot stove or you will burn your hand. |
| hurt | Ouch! That really hurt. |
| purple | Mix red and blue paint to make purple. |

### ear, eer

| 词 | 句子 |
|---|---|
| near | Far is the opposite of near. |
| fear | He is afraid of nothing. He knows no fear at all. |
| year | There are twelve months in a year. |
| clear | You cannot see through mud, but you can see through clear glass. |
| beard | Santa has a long white beard. |
| cheer | The crowd gave a loud cheer when we won. |
| deer | A deer has long legs, and some have antlers. |

### all, al

| 词 | 句子 |
|---|---|
| ball | Kick the round ball into the net. |
| small | An ant is small, and an elephant is big. |
| wall | Humpty Dumpty sat on a wall. |
| fall | Hold on tight so you do not fall. |
| always | I brush my teeth every single night. I always do it. |
| also | I play soccer, and I also play cricket. |
| almost | I nearly won. I was almost first. |

### wa

| 词 | 句子 |
|---|---|
| want | I am full, so I do not want any more food. |
| wash | Use soap when you wash your hands. |
| swan | A swan is a big white bird with a long neck. |
| wasp | A wasp looks like a bee, and it stings. |
| swap | I will swap my apple for your banana. |
| wallet | Dad keeps his cards and money in his wallet. |
| swallow | Chew your food well, then swallow it. |

### o that says u

| 词 | 句子 |
|---|---|
| love | I love my dog so much that I hug him every day. |
| mother | My mum is my mother, and my dad is my father. |
| brother | My brother is a boy who is older than me. |
| another | That biscuit was yummy. May I have another one? |
| money | We need money to pay for the tickets. |
| monkey | The monkey ate a banana and swung by its tail. |
| nothing | The box was empty. There was nothing in it. |

### es

| 词 | 句子 |
|---|---|
| boxes | The toys are packed in cardboard boxes. |
| foxes | Two red foxes ran after the chickens. |
| buses | Three school buses were parked at the stop. |
| dishes | After dinner I wash the dirty dishes. |
| wishes | The genie gave him three wishes. |
| lunches | Mum packs one lunch for me and one for my sister. She packs two lunches. |
| glasses | Grandpa cannot read without his glasses. |

### double, then ing or ed

| 词 | 句子 |
|---|---|
| sitting | I stand up when I am tired of sitting. |
| swimming | We went swimming in the pool. |
| clapping | Everyone was clapping their hands after the show. |
| digging | The dog is digging a hole in the sand. |
| stopped | Yesterday the bus stopped at the red light. |
| hugged | Mum gave me a hug. She hugged me with both arms. |
| dropped | Oh no! I dropped my ice cream on the ground. |

### drop the e

| 词 | 句子 |
|---|---|
| riding | Emma is riding her horse. |
| smiling | She is happy, and her mouth is smiling. |
| hoping | I hope to win. I am hoping for first prize. |
| writing | I am writing a letter with my new pen. |
| danced | The band played and we danced to the music. |
| baked | Yesterday Dad baked bread in the oven. |
| chased | Yesterday the dog chased the cat up a tree. |

### y to i

| 词 | 句子 |
|---|---|
| carried | The bag was heavy, so Dad carried it for me yesterday. |
| tried | I tried on five hats before I found one that fits. |
| copied | Yesterday he copied my drawing. He did one just the same. |
| hurried | We were late, so we hurried to school. |
| flies | A fish swims, a horse runs, and a bird flies in the air. |
| puppies | One puppy is cute, but six puppies are a lot of work. |
| parties | I went to two birthday parties on Saturday. |

### double in the middle

| 词 | 句子 |
|---|---|
| dinner | We eat dinner at six in the evening. |
| kitten | A baby cat is called a kitten. |
| pillow | I rest my head on a pillow in bed. |
| jelly | The red jelly wobbled on the plate. |
| carrot | A carrot is orange, and rabbits like it. |
| hippo | The word hippopotamus is so long that we just say hippo. |
| bubble | I blew one big soapy bubble. |

### le

| 词 | 句子 |
|---|---|
| apple | A red apple fell on his head. |
| table | Put the plates on the table for dinner. |
| candle | I put a match to the candle, and the wax melted. |
| bottle | The baby drinks milk from a bottle. |
| puddle | After the rain I splashed in a puddle on the path. |
| jungle | Tigers and monkeys live in the jungle. |
| turtle | A turtle has a hard shell and swims in the sea. |

### kn, wr, mb

| 词 | 句子 |
|---|---|
| knife | Cut the bread with a sharp knife. |
| knock | Please knock on the door before you come in. |
| knot | There is a knot in my shoelace and I cannot undo it. |
| wrong | Two plus two is five? No, that is wrong. |
| wrist | I wear my watch on my wrist. |
| thumb | You have four fingers and a thumb on each hand. |
| climb | Monkeys can climb to the top of a tree. |

### two words in one

| 词 | 句子 |
|---|---|
| football | Which ball do you kick with your foot? A football! |
| sunset | In the morning there is a sunrise, and in the evening there is a sunset. |
| rainbow | After the rain we saw a rainbow with seven colours. |
| cupcake | A cupcake is a little cake in a paper cup. |
| bedroom | My bed and my toys are in my bedroom. |
| sandcastle | We built a sandcastle on the beach. |
| seaweed | A slimy green plant that grows in the sea is called seaweed. |

### short words with ’

| 词 | 句子 |
|---|---|
| can't | A fish can swim, but it can't walk. |
| don't | Please don't touch that! It is hot. |
| didn't | Did you eat my cake? No, I didn't eat it! |
| isn't | This sock isn't mine. It is yours. |
| it's | Take an umbrella, because it's raining. |
| we're | Hurry up! We are late, and we're going to miss the bus. |
| couldn't | The box was so heavy that he couldn't lift it. |

### odd words 1

| 词 | 句子 |
|---|---|
| friend | My best friend Max sits next to me. |
| again | That was fun! Let us do it again. |
| water | Fish live in water. |
| every | I clean my teeth every single day. |
| only | I have only one cookie left. |
| does | My cat purrs, but what noise does yours make? |
| very | An elephant is not just big. It is very big. |

### number words

| 词 | 句子 |
|---|---|
| four | A dog has four legs. |
| eleven | The number after ten is eleven. |
| twelve | There are twelve eggs in a dozen. |
| fifteen | Ten plus five is fifteen. |
| twenty | You have ten fingers and ten toes, and that makes twenty. |
| forty | Four tens are forty. |
| hundred | Ten tens are one hundred. |

### time words

| 词 | 句子 |
|---|---|
| today | Yesterday was Monday, so today is Tuesday. |
| tomorrow | Go to sleep now, because tomorrow is a school day. |
| yesterday | My birthday was yesterday, so today I have no cake left. |
| morning | The sun comes up in the morning. |
| minute | There are sixty seconds in one minute. |
| month | January is the first month of the year. |
| hour | There are sixty minutes in one hour. |

### same sound 1

| 词 | 句子 |
|---|---|
| there | Put the box over there, next to the door. |
| their | We love our puppy, and they love their kitten. |
| they're | My friends can't come, because they're both sick. |
| two | A bicycle has two wheels. |
| too | This hat is too big. It falls over my eyes. |
| here | Come over here and sit next to me. |
| hear | Dogs can hear sounds with their ears that we cannot. |

### same sound 2

| 词 | 句子 |
|---|---|
| sea | Ships sail across the deep blue sea. |
| see | I shut my eyes so I could not see a thing. |
| sun | The sun is hot and shines all day. |
| son | The king and queen had a daughter and a son. |
| meat | Lions eat meat, not grass. |
| meet | I will meet you at the gate after school. |
| tail | The dog is happy and wags its tail. |

### same sound 3

| 词 | 句子 |
|---|---|
| blew | Yesterday the wind blew so hard that my hat flew off. |
| knew | He was sure of the answer. He knew it was ten. |
| hole | The rabbit ran down a hole in the ground. |
| whole | He ate the whole pizza, every bit of it. |
| flour | We need flour, eggs and milk to bake a cake. |
| pear | A pear is a green fruit with a round bottom. |
| pair | I bought a pair of shoes. |

### ph, gh

| 词 | 句子 |
|---|---|
| elephant | An elephant has a long trunk and big ears. |
| dolphin | The dolphin jumped out of the sea and clicked at us. |
| photo | A photograph is called a photo for short. |
| alphabet | There are 26 letters in the alphabet. |
| laugh | The funny joke made us laugh. |
| rough | The bark felt rough, not smooth. |
| cough | Cover your mouth when you cough or sneeze. |

### ge, dge

| 词 | 句子 |
|---|---|
| page | Turn to the next page of your book. |
| cage | The bird got out of its cage and flew away. |
| large | The shirts come in small, medium and large. |
| orange | An orange is a round fruit, and you can make juice from it. |
| hedge | Dad cut the green hedge along our fence. |
| fridge | Put the milk back in the fridge to keep it cold. |
| judge | In court, the judge wears a black robe and says who is right. |

### ce, ci, cy

| 词 | 句子 |
|---|---|
| face | Wash your face, because you have jam on your nose. |
| ice | Water turns into ice when it freezes. |
| mice | The cat ran after three little mice. |
| fence | The sheep got out through a gap in the fence. |
| prince | The king’s son is a prince. |
| cereal | Cornflakes are a kind of breakfast cereal. |
| bicycle | A tricycle has three wheels, and a bicycle has two. |

### ch as in school

| 词 | 句子 |
|---|---|
| echo | I shouted in the cave and heard my echo. |
| stomach | I ate too much and now my stomach hurts. |
| chemist | We buy medicine at the chemist. |
| anchor | The sailors dropped the anchor to stop the ship. |
| chef | A cook in a restaurant is called a chef. |
| machine | The washing machine is full of dirty clothes. |
| parachute | She jumped out of the plane with a parachute. |

### ei, eigh

| 词 | 句子 |
|---|---|
| weigh | Stand on the scales to weigh yourself. |
| weight | An elephant has a weight of about five tonnes. |
| sleigh | Jingle bells! Santa sits in his sleigh behind the reindeer. |
| eighty | Eight tens are eighty. |
| neigh | The horse gave a loud neigh. |
| reindeer | Rudolph is a reindeer with a red nose. |
| veil | The bride wore a white veil over her face. |

### ie, ei

| 词 | 句子 |
|---|---|
| field | The cows stood in a grassy field. |
| piece | May I have a piece of cake? |
| thief | The police caught the thief who stole the ring. |
| chief | The boss of the fire station is called the fire chief. |
| shield | The knight had a sword and a shield. |
| ceiling | A fly is walking upside down on the ceiling. |
| receive | I hope to receive a letter from Grandma in the mail. |

### ought, aught

| 词 | 句子 |
|---|---|
| bought | Mum paid for the shoes that she bought. |
| brought | He brought his pet lizard to school today. |
| fought | Long ago, the knight fought a dragon with his sword. |
| caught | He threw the ball and I caught it. |
| taught | A teacher is a person who teaches. Last year mine taught me to read. |

### tion, sion

| 词 | 句子 |
|---|---|
| fraction | One half is a fraction. |
| direction | We are lost. We went in the wrong direction. |
| addition | Three plus four is an addition problem. |
| invention | An inventor makes something new, and we call it an invention. |
| competition | A contest that you can win is also called a competition. |
| celebration | We had cake and balloons at the birthday celebration. |
| television | TV is short for television. |

### ture, sure

| 词 | 句子 |
|---|---|
| furniture | Tables, chairs and beds are furniture. |
| adventure | The pirates sailed off on an exciting adventure. |
| creature | A strange creature with six eyes came out of the spaceship. |
| mixture | Mix the eggs with flour. Now pour the cake mixture into a pan. |
| future | The time machine took us a hundred years into the future. |
| treasure | The pirates dug up a chest of treasure. |
| measure | Use a ruler to measure how long the line is. |

### ous

| 词 | 句子 |
|---|---|
| famous | A star that everybody in the world knows is famous. |
| nervous | I felt nervous before my first swimming race. |
| dangerous | Do not play on the road. It is dangerous. |
| enormous | The dinosaur was enormous, as big as a house. |
| curious | The curious cat looked inside every box. |
| delicious | Yum! This pizza is delicious. |
| jealous | He was jealous, because his sister got a puppy and he did not. |

### un, dis, mis

| 词 | 句子 |
|---|---|
| unlock | Use this key to unlock the door. |
| unfair | He got two lollies and I got none. That is unfair! |
| unkind | It is unkind to laugh at someone who is sad. |
| dislike | I like carrots. The opposite of like is dislike. |
| disappear | The magician made the rabbit disappear. |
| dishonest | Telling lies is dishonest. |
| misbehave | Behave means to be good, and misbehave means to be naughty. |

### re, pre

| 词 | 句子 |
|---|---|
| refill | My cup is empty. Please refill it. |
| reuse | Use the jar once, wash it, and then reuse it. |
| rewrite | You write a story once. If it is messy, you rewrite it. |
| remove | Please remove your muddy shoes at the door. |
| remember | I will never forget. I will always remember. |
| preschool | My little sister is four, so she is still too young for school and goes to preschool. |
| pretend | Let us pretend that we are pirates. |

### ful, less, ness

| 词 | 句子 |
|---|---|
| colourful | A parrot has red, blue and green feathers. It is colourful. |
| beautiful | The princess was the most beautiful girl in the land. |
| painful | I stood on a nail, and it was very painful. |
| careless | Someone who takes no care at all is careless. |
| fearless | The fearless girl held the snake. She was not scared at all. |
| darkness | Light is the opposite of darkness. |
| kindness | Thank you for your help and your kindness. |

### ly

| 词 | 句子 |
|---|---|
| suddenly | It was quiet. Then suddenly there was a loud bang! |
| loudly | He snored so loudly that he woke up the dog. |
| finally | We waited for two hours, and finally the bus came. |
| really | Is that a real spider? Is it really alive? |
| gently | Pat the baby chick very gently. |
| happily | They lived happily ever after. |
| angrily | A happy man sings happily, and an angry man shouts angrily. |

### able, ible

| 词 | 句子 |
|---|---|
| enjoyable | I enjoy the zoo. A day there is enjoyable. |
| breakable | You can break an egg easily. It is very breakable. |
| comfortable | This chair hurts my back, but my bed is comfortable. |
| terrible | The food was so terrible that we could not eat it. |
| horrible | The rotten eggs had a horrible smell. |
| possible | Come as soon as possible! |
| invisible | Nobody could see the invisible man. |

### odd plurals

| 词 | 句子 |
|---|---|
| knives | Put the knives and forks on the table. |
| shelves | The library has shelves full of books. |
| loaves | The baker baked ten loaves of bread. |
| teeth | Brush your teeth before you go to bed. |
| feet | I have shoes on my feet. |
| geese | Ducks and geese swam on the lake. |
| children | Twenty children are in my class at school. |

### letters we hardly say

| 词 | 句子 |
|---|---|
| chocolate | My ice cream is brown, because it is chocolate. |
| vegetable | A carrot is not a fruit. It is a vegetable. |
| family | There are five people in my family. |
| camera | Take a photo with your camera. |
| interesting | The book about bugs was so interesting that I read it twice. |
| several | More than two, but not very many, is called several. |
| temperature | The temperature today is 30 degrees. |

### or that says er

| 词 | 句子 |
|---|---|
| word | Look up each new word in the dictionary. |
| work | Mum drives to work at the hospital. |
| worm | The bird pulled a long pink worm out of the ground. |
| world | She sailed all the way around the world. |
| earth | The moon goes around the earth. |
| learn | At school we learn to read and write. |
| early | I woke up early, before the sun came up. |

### silent t, u, n, h

| 词 | 句子 |
|---|---|
| castle | The king lives in a stone castle. |
| listen | Be quiet and listen to the music. |
| whistle | The referee blew his whistle to stop the game. |
| island | An island has water all around it. |
| guess | I will not tell you the answer. You have to guess. |
| guitar | He plays the guitar, and it has six strings. |
| autumn | After summer comes autumn. |

### Aussie spelling 2

| 词 | 句子 |
|---|---|
| flavour | Which ice cream flavour do you like, mint or vanilla? |
| harbour | The boats are safe in the harbour. |
| centre | The bullseye is in the centre of the target. |
| theatre | We watched a play at the theatre. |
| litre | I bought a one litre carton of milk. |
| tyre | My bike has a flat tyre. |
| pyjamas | I put on my pyjamas and got into bed. |

### odd words 2

| 词 | 句子 |
|---|---|
| build | Birds build a nest out of sticks. |
| answer | I know the question, but not the answer. |
| busy | Mum has no time to play, because she is very busy. |
| sugar | Lollies are sweet, because they have sugar in them. |
| surprise | Jump out and yell when she opens the door. It is a surprise party! |
| heart | Your heart pumps blood around your body. |
| minus | Ten minus four is six. |
| through | The train went through the tunnel. |

### two parts in time

| 词 | 句子 |
|---|---|
| already | I am too late. The bus has already left. |
| sometimes | I often walk to school, but sometimes I ride my bike. |
| together | One plus one makes two. Add them together. |
| until | Wait here until I come back. |
| during | Please do not talk during the film. |
| however | I like dogs. However, I do not like their smell. |
| instead | There was no milk, so I drank water instead. |
| although | She played well, although she was tired. |

### er, or, ar: people

| 词 | 句子 |
|---|---|
| farmer | The farmer drives a tractor and keeps cows. |
| baker | A person who makes bread is a baker. |
| dancer | The dancer spun around on her toes. |
| doctor | I had a sore ear, so Mum took me to the doctor. |
| actor | The actor plays a pirate in the film. |
| sailor | The sailor lives on a ship. |
| visitor | We have a visitor from Japan at our house. |

### x, ex

| 词 | 句子 |
|---|---|
| extra | I was hungry, so I asked for an extra slice. |
| exit | The way out is through the door marked exit. |
| expect | The sky is black, so I expect that it will rain. |
| explain | I do not understand. Can you explain it to me? |
| explore | An explorer is a person who likes to explore new places. |
| excited | The dog was so excited that he ran in circles. |
| excellent | Ten out of ten! That is excellent work. |

### ary, ory, ery

| 词 | 句子 |
|---|---|
| library | I borrowed three books from the library. |
| dictionary | Look up what the word means in a dictionary. |
| history | In history we learn about people who lived long ago. |
| factory | Dad works in a factory where cars are made. |
| memory | An elephant never forgets, because it has a good memory. |
| bakery | A baker works in a bakery. |
| battery | My torch does not work, because the battery is flat. |

### sc

| 词 | 句子 |
|---|---|
| science | We did an experiment with a magnet in science. |
| scissors | Cut the paper with scissors. |
| scent | A nice smell, like the smell of a rose, is called a scent. |
| muscle | When you bend your arm, a muscle goes hard and round. |
| ascend | To ascend a mountain is to climb up it. |

### long words with double letters

| 词 | 句子 |
|---|---|
| address | Write the name, street and town. That is the address. |
| difficult | This puzzle is not easy. It is very difficult. |
| beginning | Start reading at the beginning, not at the end. |
| opposite | Up is the opposite of down. |
| success | We sold every cake. The stall was a big success. |
| accident | I did not mean to break it. It was an accident. |
| disappoint | I promised to come, and I do not want to disappoint you. |

### words people get wrong

| 词 | 句子 |
|---|---|
| separate | Keep the red socks separate from the white ones. |
| necessary | Something that you really need is necessary. |
| knowledge | She has read many books and has a lot of knowledge. |
| definitely | I am a hundred per cent sure. It is definitely him. |
| experiment | In our science experiment, the volcano fizzed over. |
| government | The government makes the laws of the country. |
| environment | Land, air, water, plants and animals are all part of the environment. |

### cial, tial, cian

| 词 | 句子 |
|---|---|
| musician | A person who plays the violin is a musician. |
| magician | A person who does magic tricks is a magician. |
| ancient | The ancient pyramids are thousands of years old. |
| ocean | Whales swim in the deep ocean. |
| patient | A person who is sick in hospital is a patient. |

## 听写

| 编号 | 句子 |
|---|---|
| a15 | The cat is in the box. |
| a16 | I can see a green frog. |
| a17 | Max has a red kite. |
| a18 | The dog dug a deep hole. |
| a19 | We had fish and chips. |
| a20 | My sock has a hole in it. |
| a21 | Grace can jump very high. |
| a22 | The bus is late again. |
| a23 | I left my hat on the train. |
| a24 | A snail sat on my foot. |
| a25 | The duck swam to the bank. |
| a26 | Ben will feed the goat. |
| a27 | The moon is big tonight. |
| a28 | I like toast with jam. |
| a29 | Ruby made a mud pie. |
| a30 | The sheep ran up the road. |
| a31 | My tooth fell out today. |
| a32 | We sang a silly song. |
| a33 | Tom has sand in his ear. |
| a34 | The wind blew my hat off. |
| a35 | I can hear the rain. |
| a36 | Emma sat next to me. |
| a37 | The soup is too hot. |
| a38 | The bee sat on a red hat. |
| a39 | I will help you look. |
| a40 | We ran to the park. |
| b14 | Did Max hear that loud noise? |
| b15 | We saw a whale near Perth. |
| b16 | Can Emma stay for lunch? |
| b17 | I packed socks, shoes and a jumper. |
| b18 | It rained every day in June. |
| b19 | Did Tom eat the last biscuit? |
| b20 | Mum bought pears, plums and grapes. |
| b21 | On Tuesday we have swimming. |
| b22 | Why is Grace crying? |
| b23 | The shop sells bread, cheese and honey. |
| b24 | My uncle drives a truck to Darwin. |
| b25 | Did Ruby find her other glove? |
| b26 | Grandma is coming in August. |
| b27 | We need string, glue and tape. |
| b28 | Which bus goes to Hobart? |
| b29 | Sam writes to his friend in Japan. |
| b30 | Are there any shops open on Monday? |
| b31 | The zoo has tigers, snakes and a hippo. |
| b32 | Dad burnt the toast on Sunday. |
| b33 | How many people live in Sydney? |
| b34 | Jack and Grace swam at Bondi Beach. |
| b35 | Will the shop open on Saturday? |
| b36 | I drew a cat, a dragon and a queen. |
| b37 | The school fair is in October. |
| b38 | Could we make a cake for Tom? |
| b39 | Our possum is called Max. |
| b40 | Have you ever seen snow in July? |
| c14 | I can’t reach the top shelf. |
| c15 | “Who left the gate open?” asked Tom. |
| c16 | We’ve lost the other shoe. |
| c17 | “That tickles,” giggled Grace. |
| c18 | Tom isn’t allowed to climb the tree. |
| c19 | Mum said, “Please wash your hands.” |
| c20 | He’s hiding behind the curtain. |
| c21 | “Don’t wake the baby,” whispered Ruby. |
| c22 | I’ll carry the heavy bag. |
| c23 | Ruby asked, “Where are my glasses?” |
| c24 | There’s a spider in the bath. |
| c25 | “I’ve finished my work,” said Max. |
| c26 | The dog wouldn’t get out of the car. |
| c27 | Emma yelled, “Wait for me!” |
| c28 | What’s inside that enormous box? |
| c29 | “Let’s build a cubby,” said Sam. |
| c30 | You shouldn’t run near the pool. |
| c31 | “My ice cream is melting!” cried Ben. |
| c32 | They haven’t fed the chickens yet. |
| c33 | Grandpa said, “I caught a huge fish.” |
| c34 | She’s the fastest runner in our class. |
| c35 | “Is it time to go?” asked Ruby. |
| c36 | I wasn’t scared of the thunder. |
| c37 | Jack shouted, “Look at that rainbow!” |
| c38 | We couldn’t hear the teacher. |
| c39 | “These boots are too small,” said Emma. |
| c40 | It doesn’t matter if we are late. |

## 听一小段

### Emma’s lunch box（lunchbox）

Emma opened her lunch box at school. There was no sandwich in it. There was a hammer, two nails and a tape measure. She had picked up Dad’s tool box! At noon Dad came to the school gate. He was holding a cheese sandwich and laughing.

### The deep puddle（puddle）

Sam saw a puddle on the way home. “It is only small,” he said. He jumped in with both feet. The water came right up to his knees! One boot stayed at the bottom. Sam had to hop home on one foot. His sock was full of mud.

### Who is at the door?（parrot）

Knock, knock! Grace ran to the front door. Nobody was there. She sat down again. Knock, knock! She ran to the back door. Nobody was there. Then she heard a laugh. It was Pepper, her green parrot. Pepper had learned a new sound.

### Grandpa’s hat（hat）

Grandpa could not find his hat. He looked under the bed. He looked behind the couch. He even looked in the fridge. “Ruby, have you seen my hat?” he asked. Ruby started to giggle. “Grandpa,” she said, “touch the top of your head.”

### At the pool（pool）

Good morning, everyone. The big pool is open today. The small pool is closed, because a duck has made her nest beside it. Please walk around the nest and do not feed the duck. The water slide opens at ten o’clock. Have a good swim!

### The flying pancake（pancake）

Ben and Mum made pancakes. Mum threw hers up and caught it in the pan. “My turn!” said Ben. He threw his pancake up very hard. It did not come down. They both looked up. The pancake was stuck to the light!

### A slow race（snails）

Tom and Max had a snail race. Tom’s snail was called Rocket. Max’s snail was called Turtle. Rocket went to sleep in his shell. Turtle stopped to eat a leaf. After one hour, an ant walked past them both and won.

### How to plant a bean（plant）

Here is how to plant a bean. First, fill a cup with soil. Next, push the bean in with your finger. Then pour on a little water. Put the cup near a window, because plants need light. In about a week, a green shoot will pop up.

### Make a banana sandwich（sandwich）

Here is how to make a banana sandwich. First, get two slices of bread. Peel the banana and squash it with a fork. Spread it on one slice. Put the other slice on top. Now cut the sandwich in half and give one half to me!

### One shoe（oneshoe）

“Hurry up, Sam,” said Dad. “I can’t,” said Sam. “I have only one shoe.” “Where is the other one?” asked Dad. Sam looked at Pickle the dog. Pickle was under the table. He was chewing something blue. “I think Pickle wants to come to school too,” said Sam.

### The library is closing（closing）

The library is closing in ten minutes. Please bring your books to the front desk. Please look around you, too, and take all your things home. Yesterday somebody left an egg sandwich in a beanbag. We found it this morning with our noses.

### A hungry caterpillar（greenlunch）

A green caterpillar sat on a leaf. “I am hungry,” she said. So she ate the leaf that she was sitting on. Crunch, crunch, crunch. Soon there was no leaf left. Plop! She fell into Grace’s lunch box. “Oh good,” said the caterpillar. “Salad!”

### Why ducks stay dry（dryduck）

Ducks swim all day, but their feathers do not get soggy. A duck has oil near its tail. It rubs the oil onto its feathers with its beak. Water cannot get through the oil. It just rolls off in little drops.

### Stand up, please（wakeup）

Put down your pencils, please. Stand behind your chair. Now put one hand on your head. Put your other hand on your nose. Hop on the spot three times. Very good! Now sit down again. That was just to wake you up.

### At the lemonade stall（lemonade）

“One lemonade, please,” said Mr Lee. “That is two dollars,” said Ruby. Mr Lee took a big sip. His eyes went round and his mouth went small. “Did you put sugar in this?” he asked. “Oh,” said Ruby. “I knew that I forgot something.”

### The weather today（kiteday）

Good morning! Here is the weather for today. It will be sunny, with no wind, until lunch time. After lunch it will get windy, so hold on to your hat. In the evening it will pour with rain. If you want to fly a kite, pick the right time!

### A good place to hide（cupboard）

Max wanted to jump out and scare his sister. He hid in the big cupboard and waited. He waited and waited. It was warm and dark in there. At six o’clock Mum opened the cupboard to get a towel. She heard a loud snore.

### Arms that grow back（seastar）

A sea star has no brain and no blood. Most sea stars have five arms. If a crab bites one off, the sea star can grow a new arm. That can take a whole year. It has a tiny eye at the end of every arm.

### The lost tooth（tummytooth）

“Hello, Grandma,” said Ben. “I lost a tooth!” “Well done,” said Grandma. “Did you put it under your pillow?” “I can’t,” said Ben. “It came out when I bit a carrot. The carrot is gone, and the tooth is gone too.” Grandma laughed and laughed.

### No grown-ups（blanket）

Emma and Jack built a cubby from two chairs and a blanket. “No grown-ups,” said Jack. Then it got dark outside. Something went scratch, scratch at the window. “Maybe one grown-up,” said Emma in a small voice. “A big one.”

### The wobbly tooth（tooth）

Jack’s tooth had been wobbly for a week. He tried pulling it. He tried biting an apple. It would not come out. On Friday his little sister told him a joke about a cow. Jack laughed so hard that he sneezed, and the tooth flew across the kitchen into the dog’s water bowl.

### Change of plan（busstop）

Listen carefully, Year 2. We were going to the zoo by bus, but the bus has a flat tyre. We will go by train instead. Please line up with your partner at the front gate. Take your hat and your lunch. Leave your school bag on its hook.

### The clever octopus（octopus）

An octopus has no bones at all. That is why it can squeeze through a hole as small as a coin. It hides from sharks in tiny cracks. If a shark still finds it, the octopus squirts black ink into the water. While the shark cannot see, the octopus swims away.

### The best sandcastle（sandcastle）

Ruby worked on her sandcastle all morning. It had four towers and a deep moat. “Move it back,” said Dad. “The sea is coming in.” Ruby did not listen. She went to buy an ice cream. When she came back, there was only a small, wet lump with a flag in it.

### A message for Mum（message）

Hello, this is Tina from the pet shop. I have a message for Mrs Green. The goldfish food you wanted is here. You can pick it up until five o’clock today. We are closed tomorrow. Oh, and please bring back our blue bucket. The turtle misses it!

### The shiny thief（magpie）

Things kept going missing from the picnic table. First it was a spoon. Then it was a silver button. Sam put a shiny coin on the table and hid behind a tree. Down flew a bowerbird. It took the coin and carried it to its little house of sticks. The whole house was sparkling in the sun.

### Robot, make my bed!（robot）

Max built a robot out of boxes. “Robot, make my bed,” he said. The robot did not move. “It needs a battery,” said Grace. Max had no battery, so he climbed inside the boxes and made the bed himself. Mum looked in. “What a wonderful robot!” she said.

### A wombat’s day（wombat）

A wombat sleeps in a burrow under the ground. It sleeps in the day, when it is hot. At night it comes out to eat grass and roots. A wombat looks slow, but it can run faster than you. If a dingo comes, the wombat dives into its burrow and blocks the hole with its hard bottom.

### How to feed a lamb（lambs）

Welcome to the farm, everybody. Hold the milk bottle with two hands. Keep it up high, so the lamb does not suck in air. The lambs will push, so stand with your feet apart. When the bottle is empty, step back. The lamb will still be hungry, and your jumper looks tasty.

### Take your umbrella（umbrella）

“Take your umbrella, Tom,” said Mum. “But it is sunny!” said Tom. “The radio said rain,” said Mum. “The radio is always wrong,” said Tom, and he left without it. At three o’clock he came home. His hair was dripping and his shoes went squelch. “Not always, then,” said Mum.

### A lost boy（captain）

Attention, please. We have found a little boy at the gate of the show. He is wearing a dinosaur hat. He says that his name is Captain Thunder and that his mum is a pirate. Would the pirate please come to the gate? Captain Thunder has eaten all our biscuits.

### The sea horse（seahorse）

A sea horse is a fish, but it swims standing up. It is a very bad swimmer, so it holds on to the sea grass with its tail. The dad carries the eggs, not the mum. He keeps them in a pouch on his tummy. One day, hundreds of tiny babies shoot out.

### The best save（goalie）

It was the last minute of the game. The ball flew at Ruby. She could not see it, because her hat had slipped over her eyes. She sneezed and fell over. The ball hit her on the bottom and bounced away. Everybody cheered. “I meant to do that,” said Ruby.

### Find the treasure（treasure）

Start at the back door. Take ten big steps to the lemon tree. Look for the blue stone. Do not dig there! That is where the cat sleeps. Turn left and walk to the shed. You will see a lot of old boots. The treasure is in the boot with no laces.

### What is for dinner?（blackpot）

“What is for dinner, Dad?” asked Grace. “It is a surprise,” said Dad. The kitchen was full of smoke. The pot was black. Dad opened all the windows. Then he picked up the phone. “Hello,” he said. “Two big pizzas, please.” “I love surprises,” said Grace.

### The late train（cowtrain）

The train to the beach is late today. A cow is standing on the train line near Hill Town. The driver has asked her nicely to move. She is still thinking about it. The train will come in about twenty minutes. Please wait on platform two, not on platform one.

### Sticky and not sticky（web）

A garden spider makes two sorts of thread. One sort is sticky, and it catches flies. The other sort is not sticky at all. When the spider runs across its web, it steps on the dry threads. If a fly lands and shakes the web, the spider feels it with its feet.

### The new statue（statue）

Jack stood very still in the park. He had painted his face grey. People stopped to look. “What a good statue,” said a lady. A pigeon sat down on his head. Jack did not move. Then the pigeon did a poo. “Yuck!” said the statue, and the lady dropped her ice cream.

### Show and tell（zoom）

“What is in your box, Max?” asked Miss Hill. “It is my snail, Zoom,” said Max. He lifted the lid. The box was empty. “Oh no,” said Max. “He was here at breakfast.” Then Miss Hill felt something cold and wet on the back of her neck.

### A message for Emma（petsitter）

Hi, Emma. Thank you for looking after our pets. Give the fish one pinch of food in the morning. The cat eats at six o’clock. At five o’clock she will tell you that she is starving. Do not believe her! And please keep the lid on the fish tank.

### The wrong order（cafe）

Emma’s family stopped at a cafe. Mum wanted soup, Emma wanted a toasted sandwich, and her brother Tom wanted only chips. The waiter wrote it all down, but it was very noisy. He came back with a toy ship, a sand bucket and a bowl of soap bubbles. “At least they sound a bit the same,” said Mum.

### Have you seen Biscuit?（lostdog）

Good evening, listeners. A dog called Biscuit is lost near Hill Street. He is small and brown, with one white ear. He is wearing a red collar. Biscuit is friendly, but he is afraid of loud noises, so please do not shout. If you see him, sit down and rattle a bag of chips.

### What is in the hump?（camel）

Many people think that a camel keeps water in its hump. That is not true. The hump is full of fat. When there is nothing to eat, the camel lives on that fat, and the hump gets small and floppy. When a thirsty camel does find water, it can drink a bathtub full in fifteen minutes.

### The password（treehouse）

Nobody could enter the tree house without the password. Jack knew it, because he had made it up. On Monday he climbed the ladder. “Password?” said Ruby from inside. Jack opened his mouth, but nothing came out. He had forgotten it! He had to sit under the tree and eat his biscuits alone until he remembered: it was “biscuits”.

### Make a rain stick（rainmaker）

You can make the sound of rain. Take a long paper tube and close one end with tape. Push toothpicks through the sides, all the way down. An adult should help you, because they are sharp. Pour in a cup of rice and close the other end. Now tip the tube slowly. The rice hits them and sounds like rain.

### The noise in the kitchen（nightnoise）

Crunch, crunch, crunch. Grace woke up at midnight. Something was in the kitchen. She picked up her torch and crept down the hall. The noise got louder. She pushed the door open and turned on the torch. There sat Dad in his pyjamas, with a carrot in each hand. “I was hungry,” he whispered. “Do not tell the rabbit.”

### Sports day（sportsday）

Here are the results of the egg and spoon race. Ben was in front until his egg rolled off and a dog ate it. Emma dropped her egg twice, but she picked it up and finished second. The winner is Sam, who walked slowly the whole way. The judges have checked, and there was no glue on his spoon.

### Footprints on the moon（moon）

People have walked on the moon, and their footprints are still there. On Earth, wind and rain would soon wipe a footprint away. The moon has no wind and no rain. That means the footprints could stay for millions of years. If you ever go there, step carefully. Everyone after you will see where you fell over!

### The other boy（mirror）

Ben’s baby brother saw a boy in the big mirror. He waved, and the boy waved back. He held out a biscuit, and the boy held one out too. How kind! So he walked around behind the mirror to say thank you. Nobody was there. He came back, and there was the boy again, with crumbs on his chin.

### Traffic news（jellytruck）

Here is the traffic news. The long bridge is closed until four o’clock, because a truck has tipped over. Nobody is hurt, but the truck was full of jelly. If you are driving, please take Park Street. If you are walking, please do not stop and taste it. The seagulls have started already.

### A bird that loves blue（bower）

The satin bowerbird builds two little walls out of sticks. Then he looks for blue things: feathers, berries, bottle tops and even pegs. He puts them down in front of the walls. It is not a nest. He is showing off. He hopes that a female will come and stay to watch him dance.

### The egg that floats（floategg）

Here is a trick for your friends. Fill two glasses with water. Stir six big spoons of salt into one of them. Now put an egg into each glass. In the plain water the egg sinks to the bottom. In the salty water it floats. Do not tell your friends which glass has the salt.

### Ruby keeps a secret（nocake）

“Do not tell Dad about the cake,” whispered Mum. “I won’t,” said Ruby. Dad came in. “What is new?” he asked. “Nothing,” said Ruby. “There is no cake behind the rice, and nobody is coming on Saturday.” Dad smiled. “Thank you, Ruby,” he said. “I will try to look surprised.”

### Who ate the marshmallows?（marshmallow）

There were ten marshmallows in the bag when we went to bed. In the morning the bag was empty. Sam blamed Tom, and Tom blamed Sam. Then we saw tiny footprints in the sand. They went from the bag to a tree. High up in the tree sat a very round possum with a sticky, pink nose.

### Ask the zookeeper（gerald）

“What is the hardest part of your job?” asked Grace. “Giving Gerald a bath,” said the zookeeper. “He weighs four tonnes. He fills his trunk with water and aims at me. So I always wear a raincoat.” “Does it help?” asked Grace. “No,” said the zookeeper. “He aims at my neck.”

### The school concert（dragontail）

The school concert starts at six o’clock. Singers, please be in the music room at half past five. Dancers, meet in the gym at the same time. Parents, please sit behind the yellow line. Last year the dragon’s tail knocked off two hats and a wig. This year the tail is even longer.

### Stars in a cave（glowworm）

A glow-worm is not a worm. It is a young fly, and it lives in dark, wet caves. It lights up its tail and hangs down sticky threads. Little insects think that the lights are stars. They fly up to them and get caught. When a glow-worm is hungry, it shines even brighter.

### When the chain comes off（chain）

Has the chain come off your bike? It is easy to fix. First, turn the bike upside down, so that it stands on its seat. Hook the chain over the small wheel with teeth. Then turn the pedal slowly with your hand, and the chain climbs back on. Your fingers are black now. Do not scratch your nose!

### The wrong twin（twins）

Emma and Lily are twins. One day they swapped jumpers and sat in each other’s places. Miss Hill did not notice. “Emma, please read to us,” she said. So Lily read, and she read very well. “Wonderful,” said Miss Hill. “Now, Lily, please clean out the rabbit cage.” Emma stopped smiling.

### A message from the vet（goatvet）

Hello, Mr Brown. This is the vet. Your goat is much better today, and we know now why she was sick. In her tummy we found a sock, a bus ticket and half a hat. You can pick her up after two o’clock. Please keep your wardrobe shut from now on.

### A message about camp（campnotice）

Hello, Year 3 children and families. This is a message about our school camp. Please listen to the end, because one thing has changed. We leave on Thursday, not on Wednesday. The bus will wait at the side gate, next to the bike shed. It goes at eight o’clock sharp. Last year we waited twenty minutes for one family. Then we found out that they were sitting on the wrong bus. That bus was going to the airport. Each child may bring one bag. You must be able to carry it yourself, all the way up the hill to the cabins. Pack a warm jumper, a raincoat, a torch and two pairs of shoes. One pair will get wet. We promise. Please do not bring any lollies. The possums at the camp can open zips, and they have very good noses. There are six children in each cabin. Children, write down the names of two friends, and we will put you with at least one of them. Give your list to Miss Hill by Monday. On the first night we will cook dinner on a fire. If there is a food that you cannot eat, please tell us now, and not when the sausages are ready. Phones stay at home. If you feel a bit homesick at night, that is fine. Come and knock on the door of the teachers’ cabin. We have warm milk, a pack of cards and a very old teddy called Kevin. He has been to camp more often than anybody else. We will be back on Saturday at three o’clock. Parents, please put an old towel on the car seat before you pick up your child. You will soon see why.

### Two guests for the weekend（guineapigs）

Thank you for taking our class guinea pigs home for the weekend. Their names are Salt and Button. Salt is white. Button is brown, and she is the one who bites shoelaces. Here is what you need to do. First, find a quiet place for the cage. Keep it out of the sun, and keep it away from the television. Guinea pigs have very good ears, and they do not like football. Every morning, give them a lot of hay. They need hay all day, because their teeth never stop growing. Chewing keeps the teeth short. Then wash the water bottle and fill it up again. Check that water comes out. Last month somebody looked at the bottle and said, “Look, it is still full.” It was still full because it was blocked. In the evening they get vegetables. Each of them can have a slice of capsicum and a few green leaves. Never give them potato or chocolate. That can make them very sick. You may take them out, but sit down on the floor first. Put one hand under the chest and the other hand under the bottom. If you stand up and they wriggle, it is a long way down. When guinea pigs are happy, they jump straight up into the air and twist around. It looks strange, but nobody needs to call the vet. If one of them stops eating, that is different. Then you do need to call the vet, and you need to do it on the same day. The number is on the lid. On Monday, please bring back two guinea pigs. In March a boy brought back five. It was not his fault. It was a surprise for all of us, and most of all for Button.

### A little bit late（oldbook）

Max was helping Grandpa to clean out the shed. Behind a box of rusty nails he found a library book about sharks. A spider was living on page ten. “Oh dear,” said Grandpa. He opened the cover and looked at the date inside. “I borrowed this when I was nine.” “How old are you now?” asked Max. “Sixty-nine,” said Grandpa quietly. Max worked it out. Then he worked it out again, because he did not like the answer. “What do you have to pay when a book is late?” he asked. “Two cents a day,” said Grandpa, and he sat down on a bucket. They did the sum on the wall of the shed with a piece of chalk. It came to more than four hundred dollars. “We could put it back behind the nails,” said Grandpa. “No,” said Max. “We are going to be brave.” So on Saturday they put on clean shirts and walked to the library. Grandpa carried the book. Max carried his money box, just in case. There was a long line, and Grandpa let everybody go in front of him. At last there was nobody left. Grandpa put the book on the desk. “I am a little bit late,” he said. The librarian looked at the date. Her eyebrows went up and up. She called two other people, and they looked at it, too. Grandpa went as red as a tomato. “You do not have to pay,” said the librarian. “We stopped doing that years ago. But there is one thing that I would like to know.” “Yes?” said Grandpa. “Was it a good book?” Grandpa smiled for the first time that day. “I never finished it,” he said. “Could I borrow it for two more weeks?”

### Tree Number Three（treethree）

Everybody wanted to be the dragon in the school play. Emma wanted it most of all. She had learned all the dragon’s words, and she had practised her roar in the bath for a week. But when Miss Hill read out the list, Ben was the dragon. Emma was Tree Number Three. “A tree does not even say anything,” she told Dad that night. “Then be the best tree that they have ever seen,” said Dad. So Emma practised. She stood still while she brushed her teeth. She stood still at the bus stop, until a dog got much too interested in her leg. By Friday she could stand still for nine minutes. On the night of the play the hall was full. The dragon stamped onto the stage, and the little ones in the front row squealed. Then Ben stopped. His mouth was open, but nothing came out. He had forgotten his words. It was so quiet that Emma could hear the clock. She knew what the dragon had to say. But trees cannot talk. Or can they? “Dragon!” said Emma in a deep, slow, leafy voice. “I am an old tree, and I hear everything. Did you not say that you were looking for the king?” Ben blinked. “Yes!” he roared. “I am looking for the king, and I am hungry!” The play went on, and nobody in the hall knew that anything had gone wrong. At the end the dragon got a very big clap. Ben took off his dragon head. He walked to the back of the stage and pulled Tree Number Three to the front. “A talking tree! What a clever idea,” said the lady next to Dad. “Who thought of that?” Dad smiled. “I think it just grew,” he said.

### Asleep upside down（bats）

If you slept upside down, your family would worry about you. For a bat it is the most normal thing in the world. Let’s find out why. A bat has big, thin wings, but its legs are small and weak. A bird can jump up from the ground and fly away. For most bats that is very hard. So a bat climbs up high and hangs there. When it wants to leave, it just lets go. It drops, it opens its wings, and off it flies. But doesn’t it get tired? If you hang from a bar, your hands soon begin to hurt. A bat’s feet work in a different way. Its own weight pulls its toes shut, and they lock like a hook. That is why a bat can sleep up there and not fall down. The biggest bats in Australia are called flying foxes. They are not foxes, but their furry faces do look a bit like a fox’s face. During the day, thousands of them can hang in the same group of trees. It is noisy, it is smelly, and they squabble over the best branch. When the sun goes down, they fly out to find food. A flying fox can travel fifty kilometres in one night. It eats fruit, and it drinks the sweet juice in flowers. While it drinks, it gets yellow dust all over its face. It carries this dust to the flowers of the next tree, and then that tree can make seeds. So the forest needs its bats. And how does a flying fox go to the toilet? That is a very good question. It turns the right way up, holds on with its thumbs, and turns back when it is finished. Never touch a bat, even if it looks sad or hurt. If you find one on the ground, tell a grown-up. There are people who know how to help it.

### The voice under the bridge（echo）

Sam and Grace rode their bikes along the creek. The path went under a wide stone bridge. Sam rang the bell on his bike. Ding! A moment later, they heard it again. Ding! “Somebody is down there,” said Grace. “Hello!” she called. “Hello!” said the voice. “Who are you?” called Sam. “Who are you?” said the voice. Sam was a bit cross. “Stop copying us!” he shouted. You can guess what the voice said. Grace began to laugh. She clapped two times, and waited. Two claps came back. “I know who it is,” she said. “It is you, Sam, and it is me, too. Let’s teach it a song.”

### Make orange ice blocks（iceblocks）

Would you like to make ice blocks? You need orange juice, four small cups and four sticks. First, pour the juice into the cups. Do not fill them right up to the top. Juice needs more room when it turns to ice. Next, put the cups in the freezer for one hour. The juice will be thick and slushy, but not hard yet. That is the right time for the sticks. Push one into the middle of each cup. It will stand up by itself. Then put the cups back and leave them there all night. In the morning, hold a cup in your warm hands for a minute. Now pull the stick gently.

### Where is the library book?（fishbook）

“Mum, I can’t find my library book,” said Max. “It has to go back today.” “Where did you read it last?” asked Mum. “In bed, on Monday. It isn’t there. I looked under the bed, too.” “And on Tuesday?” “On Tuesday I read it in the car, on the way to swimming. But it isn’t in the car.” Mum thought for a moment. “It rained when we came out of the pool,” she said. “You ran to the car with something over your head.” Max went red. He ran to the laundry and opened his swimming bag. There was a wet towel. There was something flat and wet under it, too. “Oh no,” said Max. “It was a book about fish. Now it has been swimming as well.”

### A message from the pool（poolnews）

Good morning, swimmers! Here are three things to know today. The big pool is open, but the small pool is closed until lunchtime. Somebody dropped a glass bottle next to it, and we are still looking for the last pieces. The water slide opens at ten o’clock. You must be as tall as the blue dolphin on the wall to go down it. If you are not, please do not stand on your toes. The dolphin can tell. Last, we have found a pair of glasses, one green thong and a set of false teeth. The teeth are in a cup at the front desk. We hope that their owner comes before lunch.

### How ants find the jam（antpath）

One ant finds a drop of jam on your kitchen floor. An hour later there are fifty. How did the others know? Ants cannot talk, but they can smell very well. When an ant has found food, it walks home and leaves a thin line of smell on the ground. The next ant follows the line with its feelers, finds the jam and walks back the same way. Now the smell is stronger, and more ants come. When the jam is gone, the ants leave no more smell, and the line fades away. So if you wipe the floor only where the jam was, the ants may still come. Wipe the path, too.

### The jumper with three arms（threearms）

Grandma was knitting a jumper for Jack. She knitted while she watched the football. Her team was winning, and she did not look at her hands at all. At half time she had the back and the front. At the end of the match she had the arms. “Come and try it on!” she called. Jack pulled it over his head. One arm went in on the left. One arm went in on the right. Then he looked down. There was another arm in the middle of his tummy. Grandma looked at it for a long time. “What a match that was,” she said. Jack put his apple in the third arm. “Don’t change it,” he said. “It is the best jumper in the world.”

### The cat that went to school（schoolcat）

Every morning, Ruby’s cat walked with her to the school gate. Then Pepper turned around and went home. At least, that is what Ruby thought. One Friday, Ruby forgot her reading folder. She ran back to the classroom at four o’clock to get it. On the wall there was a new photo of all the teachers. In the front row, on her own little chair, sat a grey cat with one white ear. Ruby looked twice. “That is Pepper!” she said. “No, that is Monday,” said the cleaner. “We call her that because she came on a Monday. She sleeps next to the printer. At lunch she gets the ham from the teachers’ sandwiches.” Now Ruby understood a lot of things. She knew why Pepper was never hungry at dinner. She knew why Pepper always smelled of paper. On Saturday morning, Pepper sat at the front door and meowed. “Not today,” said Ruby. “It is the weekend.” Pepper looked very sad.

### How to wash a dog（washdog）

Washing a dog is easy if you get ready first. You need a tub, warm water, dog shampoo and three old towels. Do not use your own shampoo. It smells lovely, but it can make a dog’s skin itch. Take the dog for a long walk before you start. A tired dog stands still. Put one towel in the bottom of the tub, so that the dog does not slip. Now wet the dog, but begin at the back and leave the head until last. As soon as its head is wet, a dog wants to shake. Rub in the shampoo, and wash all of it out again. When you have finished, take two big steps back. Wait. Now you know what the second towel is for. The third one is for the dog. Keep the dog inside until it is dry. A clean, wet dog loves nothing more than a heap of dirt.

### A night in the tent（tentnight）

“Tonight we sleep in the tent,” said Emma. “All night. Promise?” “Promise,” said Tom. “I’m not scared of anything.” At eight o’clock it was dark in the garden. “What was that?” asked Tom. “That was the neighbour’s gate,” said Emma. “And that?” “That is the tree. It is windy.” “Something is breathing,” said Tom. Emma listened. Something was breathing, and it was very near. It pushed against the side of the tent. It had a wet nose. “It is only Biscuit,” said Emma. “He wants to come in.” Biscuit lay down on Tom’s feet, and Tom felt much better. “Are you warm enough?” asked Emma after a while. “Yes,” said Tom. “But Biscuit is scared. He told me. I think that he wants to sleep in the house.” “Poor Biscuit,” said Emma. “You had better take him in, then.” “Will you be all right by yourself?” asked Tom. Emma picked up her pillow. “Somebody has to carry the torch,” she said.

### The school radio（schoolradio）

Good morning! This is the school radio, with Sam and Grace. First, the weather. It is hot today, so please wear a hat and fill your bottle. Now the news. A magpie has made its nest in the tall tree next to the bike shed. It may fly at people who come too close to its eggs. Until the babies have grown up, please put your bikes behind the hall. Next, the lost things. On the table at the office there are nine jumpers, four lunch boxes and one shoe. We would like to know how somebody went home with only one shoe. Last, sport. Yesterday our team played against the teachers. After ten minutes, Mr Brown asked for a break, and then for another one. We won by six goals. Mr Brown says that the ball was too small. That is all for today. Tomorrow we have a special guest. It is Mr Brown. He wants to talk about the ball.

### The animal that is never in a hurry（sloth）

A sloth lives high up in the rainforest, and it does nothing fast. In a whole day it may move only about forty metres. You can walk that far in half a minute. A sloth hangs upside down from a branch by its long claws. It can even sleep like that. It eats leaves, and leaves do not give it much energy, so it has to save what it has. Being slow has another good side. Tiny green plants grow in the sloth’s fur. They would never grow on an animal that runs around. An eagle that is looking for its lunch sees only a tree. About once a week, the sloth climbs all the way down to the ground. It goes to the toilet there, and then it climbs up again. On the ground, a hungry animal could catch it. But there is one surprise. When a sloth falls into a river, it can swim well. In the water it is much faster than on the ground.

### Who took the biscuits?（jambiscuits）

On Saturday, Max and Tom made eight jam biscuits. Then Tom went home. Max put the biscuits on a plate and covered them with a cloth. “They’re for Grandma’s birthday,” he said. “Nobody is allowed to touch them.” After lunch he lifted the cloth. There were only five. Max wanted to find out who it was. He wrote a list. Dad had been in the garden all the time. Mum did not like jam. Ruby had been in her room with a book. Then Max had an idea. He went to each of them and asked, “How was the strawberry jam?” “What jam? I was in the garden,” said Dad. “You know that I don’t eat jam,” said Mum. “Strawberry?” said Ruby. “But it was apricot!” Then she put her hand over her mouth. Max did not get cross. “We need three more before four o’clock,” he said. “You are going to help me, and you will wash the bowl.” So Grandma got eight biscuits. “These three are the best,” she said, and Ruby smiled.

### The note in the green bottle（greenbottle）

Jack and Ben found a green bottle on the beach. There was a piece of paper in it. The paper was yellow and thin, but they could still read it. “Go to the old jetty,” it said. “Walk twenty steps to the big rock. Dig where its shadow ends at noon.” “Treasure!” said Ben. They ran home for a spade, and came back at four o’clock. Jack counted the steps. They found the rock, and they dug where its shadow ended. They dug and dug until their arms were tired. There was nothing in it but sand and one angry crab. “It is only a silly joke,” said Ben. Jack sat down on the rock to think. He looked at the shadow. It was even longer than before. “Ben,” he said slowly, “noon is in the middle of the day.” The next day they came back at twelve o’clock. Now the shadow was short, and it ended close to the rock. This time they dug only for a minute. The spade hit something hard. It was a tin. In the tin there were six old marbles, a toy car and another piece of paper. “Well done!” it said. “I was eight when I hid this. Now it is your turn.” That evening, Ben and Jack looked for a tin with a good lid. They already had a bottle.

### The trip to the museum（museumtrip）

Hello, families of Year 2. This is a message about our excursion to the museum on Wednesday. We meet in the hall at half past eight, not in the classroom. The bus leaves at nine, and it cannot wait. Everybody needs a hat, a bottle of water and a lunch. There is no kitchen for us at the museum, so nobody can warm up any food. Please do not bring any money. There is a shop, but last year we spent a whole hour in it, and only ten minutes with the dinosaurs. Now something about those dinosaurs. The biggest one moves its head and roars every fifteen minutes. It is only a machine. Some children love it, and some do not. If your child is not so sure, please tell the teacher. We know a quiet way around it. We need four more grown-ups to come with us. You do not have to know anything about dinosaurs. You only have to be able to count to twenty, again and again. The bus will be back at three o’clock. Last of all, please look in your child’s bag on Wednesday night. Last year, somebody took home a bone. It was made of plastic, but the museum would still like to have it back.

### An egg on two feet（eggonfeet）

It is winter in Antarctica. It is dark nearly all day, and the wind is terribly cold. Most animals have gone away to the sea. But the emperor penguins are standing on the ice. The mother has laid one big egg. She is very hungry now, so she walks to the sea to catch fish. It can be more than fifty kilometres away, and she does not come back for about two months. The father stays with the egg. There is nothing here to build a nest with. So he carries the egg on his feet. A warm fold of skin hangs down over it like a blanket. If the egg rolled onto the ice, it would freeze very quickly. All this time the father eats nothing at all. He lives on the fat under his skin. Hundreds of fathers stand close together in one big crowd. In the middle it is warm. On the outside the wind bites. But nobody has to stay outside forever. The whole crowd moves with tiny steps, and everybody gets a turn in the middle. At last the mother comes home. She cannot find her family by looking, because all the fathers look the same. So she calls, and he calls back. Then it is his turn to go fishing.

### Grandpa on the phone（grandpacall）

“Hello, Grandpa! It’s Emma. Can you hear me?” “I can hear you, but I can’t see you,” said Grandpa. “Where is your face?” “You have to press the green button,” said Emma. “Oh,” said Grandpa. “Now I can see a ceiling.” “That’s your ceiling, Grandpa! Turn the phone around.” “Ah, there you are! You have grown,” said Grandpa. “What is new?” “I lost a tooth,” said Emma, “and I can ride my bike without the training wheels.” “Both on the same day?” asked Grandpa. “It was the same minute, really,” said Emma. “Oh dear,” said Grandpa. “Did it hurt?” “Only my knee,” said Emma. “The tooth was loose anyway. We were in your garden while you were at the shops. Dad looked for it in the grass for an hour.” “Did he find it?” asked Grandpa. “No, but he found your watch! You said that a magpie had taken it. It was under the apple tree. Did you climb that tree again, Grandpa?” It was quiet for a moment. “Is your mother in the room?” asked Grandpa. “She is standing right behind me,” said Emma. “Then the answer is no,” said Grandpa. “Of course I didn’t. I am seventy-three years old.” Mum laughed. “I will bring you the watch tomorrow,” she said, “and I am taking your ladder home with me.”

### How to make a treasure hunt（treasurehunt）

A treasure hunt is fun to play, but it is even more fun to make. First, choose a treasure. It can be small, like a bag of marbles. Hide it well, but not too high. Now you need six notes. Every note tells the players where the next one is. Here is the trick. Do not begin with the first note. Begin at the treasure and work backwards. Write the last note, and put it in its place. Then write the one before it. That way, you will not get mixed up. Do not write, “Look in the bath.” That is too easy. Write, “I am cold inside, and my light comes on when you open the door.” Then they have to think. If small children play too, draw a picture next to the words. Check the weather before you hide a note outside, or put it in a little plastic bag. Keep the first note in your pocket until everybody is ready. One more thing. Make a list of all the places where you hid a note. Ben did not do that. That was in March. In June, his father put on his gumboots, and there was something in the left one. “Look where the bread gets brown,” it said.

### The smallest player（yellowshirt）

Grace was the smallest player in the team. She never got the ball, because nobody could see her behind the others. At every match she ran up and down and hoped. On Saturday it rained hard. The field was full of puddles, and it got muddier and muddier. After half an hour the players were covered in mud. The children could not tell any more who was in which team. Tom passed the ball to a girl from the other side. Max said sorry to a goalpost. The coach took off his glasses, but it did not help. Only one player still had a clean shirt. Grace was so quick and so light that she ran over the mud and did not fall once. Her yellow shirt shone like a lamp. “Pass it to the yellow one!” shouted Tom. “That one is ours!” All at once, the ball came to Grace again and again. She kicked it into the goal three times. After the match, the coach wanted to take a photo of the team. “Smile!” he said. When the photo came, there were nine muddy children in it, and you could not tell who was who. In the middle stood Grace. This time, nobody had to look for her.

## 朗读示范，一行一个文件

| 文件名 | 台词 |
|---|---|
| listen-read-frog-1 | A frog sat on a log. |
| listen-read-frog-2 | “Is this your log?” said a duck. |
| listen-read-frog-3 | “Yes,” said the frog. |
| listen-read-frog-4 | “Can I sit on it too?” |
| listen-read-frog-5 | “Yes, but do not hop.” |
| listen-read-frog-6 | The duck sat down. |
| listen-read-frog-7 | The log went plop! |
| listen-read-frog-8 | “Now it is a boat,” said the duck. |
| listen-read-wetdog-1 | Get the dog in the tub. |
| listen-read-wetdog-2 | Rub, rub, rub! |
| listen-read-wetdog-3 | Get the mud off his back. |
| listen-read-wetdog-4 | Scrub, scrub, scrub! |
| listen-read-wetdog-5 | Get the soap off his ears. |
| listen-read-wetdog-6 | Splash, splash, splash! |
| listen-read-wetdog-7 | Now the dog is clean and dry. |
| listen-read-wetdog-8 | Oh no! Here comes the mud. |
| listen-read-wetdog-9 | Dash, dash, dash! |
| listen-read-whohat-1 | “Who has my hat?” said Tom. |
| listen-read-whohat-2 | “Not me,” said the cat. |
| listen-read-whohat-3 | “Not me,” said the hen. |
| listen-read-whohat-4 | “Not me,” said the pig. |
| listen-read-whohat-5 | “Then what is that on your head?” |
| listen-read-whohat-6 | “This?” said the pig. |
| listen-read-whohat-7 | “This is my hat. Yours was my lunch.” |
| listen-read-bigred-1 | Here is the big red bus. |
| listen-read-bigred-2 | Beep, beep! |
| listen-read-bigred-3 | Ten kids get on. |
| listen-read-bigred-4 | Off we go, up the hill. |
| listen-read-bigred-5 | Bump, bump, bump! |
| listen-read-bigred-6 | Stop at the shop. |
| listen-read-bigred-7 | Stop at the park. |
| listen-read-bigred-8 | “Is this my stop?” said Sam. |
| listen-read-bigred-9 | “Yes, it is. Run, Sam, run!” |
| listen-read-moonnight-1 | I can see the moon tonight. |
| listen-read-moonnight-2 | Is there a man up there? |
| listen-read-moonnight-3 | Does he have a bed? |
| listen-read-moonnight-4 | Does he have a lamp? |
| listen-read-moonnight-5 | Does he brush his teeth? |
| listen-read-moonnight-6 | I wave at him. |
| listen-read-moonnight-7 | I think he waves back. |
| listen-read-moonnight-8 | “Go to sleep,” says Mum. |
| listen-read-moonnight-9 | “Both of you!” |
| listen-read-stuckjar-1 | Ruby put her hand in the jar. |
| listen-read-stuckjar-2 | She got one big lolly. |
| listen-read-stuckjar-3 | But her hand was stuck! |
| listen-read-stuckjar-4 | She pulled and pulled. |
| listen-read-stuckjar-5 | “Let go of the lolly,” said Mum. |
| listen-read-stuckjar-6 | “But I want it!” said Ruby. |
| listen-read-stuckjar-7 | “Then keep the jar,” said Mum. |
| listen-read-stuckjar-8 | Ruby let go. |
| listen-read-raindrop-1 | Drip, drop, on the shed. |
| listen-read-raindrop-2 | Drip, drop, on my head. |
| listen-read-raindrop-3 | Rain on the roof and rain on the road. |
| listen-read-raindrop-4 | Rain on the back of a big green toad. |
| listen-read-raindrop-5 | Do I want to go in? |
| listen-read-raindrop-6 | No, not yet! |
| listen-read-raindrop-7 | I like the rain, and I like to get wet. |
| listen-read-shopegg-1 | “Can you go to the shop, Ben?” |
| listen-read-shopegg-2 | “Yes, Mum. What do we need?” |
| listen-read-shopegg-3 | “Six eggs. Do not run!” |
| listen-read-shopegg-4 | Ben did not run. |
| listen-read-shopegg-5 | But he did skip. |
| listen-read-shopegg-6 | And he did hop. |
| listen-read-shopegg-7 | Crack! |
| listen-read-shopegg-8 | “How many eggs do we have?” said Mum. |
| listen-read-shopegg-9 | “Do you like flat eggs?” said Ben. |
| listen-read-bugrug-1 | A bug sat on a rug. |
| listen-read-bugrug-2 | He had a red hat and a red bag. |
| listen-read-bugrug-3 | “Where are you going?” said the ant. |
| listen-read-bugrug-4 | “To the end of the rug,” said the bug. |
| listen-read-bugrug-5 | “Is it far?” |
| listen-read-bugrug-6 | “Yes. It will take all day. |
| listen-read-bugrug-7 | I have packed a cake.” |
| listen-read-babysleep-1 | Shh! The baby is asleep. |
| listen-read-babysleep-2 | Do not jump. |
| listen-read-babysleep-3 | Do not sing. |
| listen-read-babysleep-4 | Do not let the dog in. |
| listen-read-babysleep-5 | Tiptoe, tiptoe. |
| listen-read-babysleep-6 | I went past the cot. |
| listen-read-babysleep-7 | Then I sat on the toy duck. |
| listen-read-babysleep-8 | Quack! |
| listen-read-babysleep-9 | “Waaa!” said the baby. |
| listen-read-babysleep-10 | It was not me. It was the duck. |
| listen-read-fishwish-1 | A small fish had a wish. |
| listen-read-fishwish-2 | “I wish I had legs,” said the fish. |
| listen-read-fishwish-3 | “What for?” said the crab. |
| listen-read-fishwish-4 | “To run and to kick a ball.” |
| listen-read-fishwish-5 | “I have ten legs,” said the crab. |
| listen-read-fishwish-6 | “Do you kick a ball?” |
| listen-read-fishwish-7 | “No. I just trip a lot.” |
| listen-read-snailmail-1 | “I am late, late, late!” said the snail. |
| listen-read-snailmail-2 | “What are you late for?” said the bee. |
| listen-read-snailmail-3 | “Lunch,” said the snail. |
| listen-read-snailmail-4 | “But it is time for bed!” |
| listen-read-snailmail-5 | “Oh,” said the snail. |
| listen-read-snailmail-6 | “Then I am not late. |
| listen-read-snailmail-7 | I am very, very early for the next one.” |
| listen-read-pirate-1 | “All aboard!” shouted Captain Grace. |
| listen-read-pirate-2 | “Where are we going?” asked Max. |
| listen-read-pirate-3 | “To Biscuit Island, of course. |
| listen-read-pirate-4 | Pull up the anchor! Hold on to your hats!” |
| listen-read-pirate-5 | The wind blew and the waves went splash. |
| listen-read-pirate-6 | “Captain, I can see land!” called Max. |
| listen-read-pirate-7 | “Is it made of biscuits?” |
| listen-read-pirate-8 | “No, Captain. It is made of carpet.” |
| listen-read-pirate-9 | Dad put his head around the door. |
| listen-read-pirate-10 | “Pirates,” he said, “please get off the couch. |
| listen-read-pirate-11 | It is time to brush your teeth.” |
| listen-read-dragoncold-1 | A dragon had a very bad cold. |
| listen-read-dragoncold-2 | “Ah … ah … ah … choo!” |
| listen-read-dragoncold-3 | Out came a big puff of fire, and it burnt the curtains. |
| listen-read-dragoncold-4 | “Bless you,” said the knight. “Do you need a tissue?” |
| listen-read-dragoncold-5 | “I had one,” said the dragon sadly. “It is ash now.” |
| listen-read-dragoncold-6 | “What about some hot soup?” |
| listen-read-dragoncold-7 | “Soup would be lovely. Shall I warm it up?” |
| listen-read-dragoncold-8 | “No!” said the knight quickly. |
| listen-read-dragoncold-9 | “Please just sit still and point your nose at the window.” |
| listen-read-trainbeat-1 | Clickety clack, clickety clack, |
| listen-read-trainbeat-2 | the long night train goes down the track. |
| listen-read-trainbeat-3 | Past the farm and past the mill, |
| listen-read-trainbeat-4 | over the river and round the hill. |
| listen-read-trainbeat-5 | Who is awake? Who can it be? |
| listen-read-trainbeat-6 | Only the driver, the moon and me. |
| listen-read-trainbeat-7 | The cows are asleep and so are the sheep. |
| listen-read-trainbeat-8 | The driver goes toot, and there isn’t a peep. |
| listen-read-trainbeat-9 | Clickety clack, now the sky is red. |
| listen-read-trainbeat-10 | Hello, Grandma! Where is my bed? |
| listen-read-homework-1 | “Where is your homework, Sam?” asked Miss Hill. |
| listen-read-homework-2 | “You will not believe me,” said Sam. |
| listen-read-homework-3 | “Did the dog eat it?” |
| listen-read-homework-4 | “No, Miss Hill. My dog is very clever. He did it for me.” |
| listen-read-homework-5 | “Really? May I see it?” |
| listen-read-homework-6 | Sam held up a page. |
| listen-read-homework-7 | There were three muddy paw prints on it, and one corner was missing. |
| listen-read-homework-8 | “Well,” said Miss Hill, “his spelling is not very good. |
| listen-read-homework-9 | But I must say that his drawing is wonderful.” |
| listen-read-kookaburra-1 | Early in the morning, somebody laughs in the gum tree. |
| listen-read-kookaburra-2 | Koo-koo-koo-ka-ka-ka! |
| listen-read-kookaburra-3 | Is it a joke? No, it is a kookaburra. |
| listen-read-kookaburra-4 | It is telling the other birds, “This is my tree. Keep out!” |
| listen-read-kookaburra-5 | The whole family joins in, and it gets louder and louder. |
| listen-read-kookaburra-6 | A kookaburra eats insects, lizards and even small snakes. |
| listen-read-kookaburra-7 | It sits very still, looks down and then drops like a stone. |
| listen-read-kookaburra-8 | So why does it sound so happy? |
| listen-read-kookaburra-9 | Maybe it knows what is for breakfast. |
| listen-read-shoelace-1 | Are you ready? Then look at your shoe. |
| listen-read-shoelace-2 | Take a lace in each hand. |
| listen-read-shoelace-3 | Cross them over, tuck one under and pull it tight. |
| listen-read-shoelace-4 | Now make a loop. It looks like a bunny ear. |
| listen-read-shoelace-5 | Take the other lace around the ear, push it through the hole and pull. |
| listen-read-shoelace-6 | Did it work? |
| listen-read-shoelace-7 | If it did, stand up and take a bow. |
| listen-read-shoelace-8 | If it did not, do not worry. |
| listen-read-shoelace-9 | Everybody ties their shoe to the chair the first time. |
| listen-read-lostsock-1 | Two socks went into the wash, but only one came out. |
| listen-read-lostsock-2 | “Where is my brother?” cried the left sock. |
| listen-read-lostsock-3 | “He was right behind me!” |
| listen-read-lostsock-4 | They looked in the machine. They looked under the bed. |
| listen-read-lostsock-5 | They asked the pyjamas, but the pyjamas had seen nothing. |
| listen-read-lostsock-6 | A week later, a letter came. |
| listen-read-lostsock-7 | “Dear Lefty, I am at the beach. |
| listen-read-lostsock-8 | There is sand between my toes, and I do not have to smell feet. |
| listen-read-lostsock-9 | Come and see me soon! |
| listen-read-lostsock-10 | Love, Righty.” |
| listen-read-tenmore-1 | “Time to go home!” called Dad. |
| listen-read-tenmore-2 | “Five more minutes!” called Emma. |
| listen-read-tenmore-3 | “You said that five minutes ago.” |
| listen-read-tenmore-4 | “That was a different five.” |
| listen-read-tenmore-5 | “How many fives do you have, Emma?” |
| listen-read-tenmore-6 | “Lots! I keep them in my pocket.” |
| listen-read-tenmore-7 | “Can I have one?” asked Dad. |
| listen-read-tenmore-8 | “What do you want it for?” |
| listen-read-tenmore-9 | “I would like to sit down on this bench.” |
| listen-read-tenmore-10 | So Emma gave Dad five minutes, and she sat down next to him. |
| listen-read-tenmore-11 | They watched the ducks until the sun went down. |
| listen-read-bouncy-1 | One hop, two hops, look at me go! |
| listen-read-bouncy-2 | Nobody told me to take it slow. |
| listen-read-bouncy-3 | Over the log and over the creek, |
| listen-read-bouncy-4 | I could keep hopping for more than a week. |
| listen-read-bouncy-5 | My tail goes thump and my feet go thud. |
| listen-read-bouncy-6 | Watch out, wombat! Watch out for the mud! |
| listen-read-bouncy-7 | Can you go backwards? No, not me! |
| listen-read-bouncy-8 | Can you stop quickly? Wait and see! |
| listen-read-bouncy-9 | One hop, two hops, down comes the sun. |
| listen-read-bouncy-10 | Where did I start from? I will have to run! |
| listen-read-newkid-1 | Jack stood at the gate. It was his first day at the new school. |
| listen-read-newkid-2 | “Hello,” said a girl with a red bag. “Are you lost?” |
| listen-read-newkid-3 | “A bit,” said Jack. |
| listen-read-newkid-4 | “I got lost when I was new. |
| listen-read-newkid-5 | I went into the wrong room and did maths with the big kids.” |
| listen-read-newkid-6 | “Was it scary?” |
| listen-read-newkid-7 | “No, they gave me a sticker! Come on, I will show you where the good trees are.” |
| listen-read-newkid-8 | Jack smiled. It was not such a bad day after all. |
| listen-read-cloudshapes-1 | “Look up,” said Ruby. “That cloud is a sheep.” |
| listen-read-cloudshapes-2 | “No, it is a bowl of ice cream,” said Ben. |
| listen-read-cloudshapes-3 | “How can it be ice cream? It has legs!” |
| listen-read-cloudshapes-4 | “Those are spoons,” said Ben. |
| listen-read-cloudshapes-5 | The wind blew, and the cloud got longer and longer. |
| listen-read-cloudshapes-6 | “Now it is a crocodile,” said Ruby. |
| listen-read-cloudshapes-7 | “It is eating my ice cream!” cried Ben. |
| listen-read-cloudshapes-8 | Just then a big, cold drop fell on his nose. |
| listen-read-cloudshapes-9 | “What do you see now?” asked Ruby. |
| listen-read-cloudshapes-10 | “Rain,” said Ben. “Run!” |
| listen-read-robotcook-1 | “Good morning. I am your new robot. What would you like for breakfast?” |
| listen-read-robotcook-2 | “Toast, please,” said Grace. |
| listen-read-robotcook-3 | “One toast. Do you want it hot?” |
| listen-read-robotcook-4 | “Yes, please.” |
| listen-read-robotcook-5 | “Do you want it flat or round?” |
| listen-read-robotcook-6 | “Flat, please.” |
| listen-read-robotcook-7 | “Do you want socks on it?” |
| listen-read-robotcook-8 | “What? No! Who puts socks on toast?” |
| listen-read-robotcook-9 | “Sorry,” said the robot. “I have mixed up my lists. |
| listen-read-robotcook-10 | One moment, please.” |
| listen-read-robotcook-11 | “Why?” asked Grace. |
| listen-read-robotcook-12 | “I have just put butter in your shoes.” |
| listen-read-stormnight-1 | Boom! The thunder shook the windows, and Emma hid under the blanket. |
| listen-read-stormnight-2 | “Count with me,” said Grandpa. “Start when you see the lightning.” |
| listen-read-stormnight-3 | Flash! “One, two, three, four, five, six,” whispered Emma. Boom! |
| listen-read-stormnight-4 | “Six seconds,” said Grandpa. “That storm is about two kilometres away.” |
| listen-read-stormnight-5 | They counted again. This time they got to nine. |
| listen-read-stormnight-6 | “Is it getting closer?” asked Emma. |
| listen-read-stormnight-7 | “What do you think?” |
| listen-read-stormnight-8 | “No,” said Emma, and she smiled. “It is going to somebody else’s house.” |
| listen-read-fussyking-1 | Once there was a king who hated peas. |
| listen-read-fussyking-2 | “Take them away!” he roared. “They are green, they are round, and they roll off my fork.” |
| listen-read-fussyking-3 | The cook hid them in a pie, but the king found every one. |
| listen-read-fussyking-4 | She hid them in a cake, and he found them, too. |
| listen-read-fussyking-5 | At last she put one single pea on a golden plate. |
| listen-read-fussyking-6 | “This is too good for you, Your Majesty,” she said. |
| listen-read-fussyking-7 | “What?” cried the king. “Give it to me at once!” |
| listen-read-echidna-1 | What has spikes like a hedgehog, a pouch like a kangaroo, and lays eggs like a chicken? |
| listen-read-echidna-2 | It is the echidna. |
| listen-read-echidna-3 | An echidna has no teeth at all. |
| listen-read-echidna-4 | It pushes its long nose into an ant nest, and then out shoots its sticky tongue. |
| listen-read-echidna-5 | Slurp! Hundreds of ants are gone. |
| listen-read-echidna-6 | And what if a dog comes too close? |
| listen-read-echidna-7 | The echidna does not run. It digs straight down until only the spikes are left. |
| listen-read-echidna-8 | Would you want to bite that? |
| listen-read-lasttwo-1 | There was one biscuit left, and there were two of us. |
| listen-read-lasttwo-2 | “You have it,” said my brother politely. |
| listen-read-lasttwo-3 | He is never polite. |
| listen-read-lasttwo-4 | “No, you have it,” I said, and I watched his face. |
| listen-read-lasttwo-5 | “Please, I insist!” he said. |
| listen-read-lasttwo-6 | I picked up the biscuit and turned it over slowly. |
| listen-read-lasttwo-7 | On the other side there was a very neat line of toothpaste. |
| listen-read-lasttwo-8 | “Mum!” I called. “Would you like a biscuit?” |
| listen-read-lasttwo-9 | I have never seen my brother run so fast. |
| listen-read-seachant-1 | Up with the anchor and up with the sail! |
| listen-read-seachant-2 | Pull, sailors, pull! |
| listen-read-seachant-3 | We’re off to go looking for Wally the whale. |
| listen-read-seachant-4 | Pull, sailors, pull! |
| listen-read-seachant-5 | The captain is snoring, the cook has the flu, |
| listen-read-seachant-6 | the parrot is steering, he hasn’t a clue. |
| listen-read-seachant-7 | What is that shadow? What is that sound? |
| listen-read-seachant-8 | Is Wally below us and swimming around? |
| listen-read-seachant-9 | Hold on to your hats! He is under us now! |
| listen-read-seachant-10 | Look at him, sailors. Wow! |
| listen-read-timecapsule-1 | Dear person of the future, |
| listen-read-timecapsule-2 | My name is Max, and I am eight years old. |
| listen-read-timecapsule-3 | This letter is in a tin under the lemon tree. |
| listen-read-timecapsule-4 | Do you still have dogs? I hope so. |
| listen-read-timecapsule-5 | Do you still have homework? I hope not. |
| listen-read-timecapsule-6 | We ride bikes, we lose our jumpers, and we argue about who sits in the front. |
| listen-read-timecapsule-7 | I have also put in my second-best marble. |
| listen-read-timecapsule-8 | If you are me, only older, did we ever get a dog? |
| listen-read-umpire-1 | Good afternoon, and welcome to the backyard final! |
| listen-read-umpire-2 | Grace has the bat, and her little brother has the ball. |
| listen-read-umpire-3 | He runs in. He trips over the dog. What a player! |
| listen-read-umpire-4 | Here comes the ball. Crack! It goes up, up, up, over the shed! |
| listen-read-umpire-5 | Will it be a six? Will it be a broken window? |
| listen-read-umpire-6 | The crowd is Grandma, and she holds her breath. |
| listen-read-umpire-7 | Thump! It lands in the washing basket. |
| listen-read-umpire-8 | “Out!” shouts Grandma. |
| listen-read-umpire-9 | “And whoever hit that folds the towels.” |
| listen-read-invisible-1 | “This is Trevor,” said Tom, and he pointed at an empty cage. |
| listen-read-invisible-2 | “I can’t see anything,” I said. |
| listen-read-invisible-3 | “Of course you can’t. He is invisible.” |
| listen-read-invisible-4 | I looked closer. The water bowl was half empty. |
| listen-read-invisible-5 | There was a little dent in the straw. |
| listen-read-invisible-6 | “What does he eat?” I asked. |
| listen-read-invisible-7 | “Mostly homework,” said Tom, “and sometimes one sock.” |
| listen-read-invisible-8 | I laughed and put my finger through the bars. |
| listen-read-invisible-9 | Something warm and wet licked it. |
| listen-read-invisible-10 | “See?” said Tom. “He likes you.” |
| listen-read-volcanocake-1 | “Stand back, everybody,” said Ben. “This is science.” |
| listen-read-volcanocake-2 | He had built a mountain out of clay, with a hole at the top. |
| listen-read-volcanocake-3 | He put in white powder, red colour and one squirt of soap. |
| listen-read-volcanocake-4 | “And now for the secret,” he said. “Vinegar!” |
| listen-read-volcanocake-5 | For one second, nothing happened. |
| listen-read-volcanocake-6 | “Is it broken?” asked Ruby, and she leaned over to look. |
| listen-read-volcanocake-7 | Whoosh! Red foam shot up, ran down the bench and dripped onto the floor. |
| listen-read-volcanocake-8 | “No,” said Ben happily. “It is perfect.” |
| listen-read-lighthouse-1 | High on a rock stands a lighthouse, tall and white. |
| listen-read-lighthouse-2 | Long ago a keeper lived there with his cat. |
| listen-read-lighthouse-3 | Every evening he climbed a hundred steps to light the lamp. |
| listen-read-lighthouse-4 | “Are you coming?” he asked the cat. The cat never came. |
| listen-read-lighthouse-5 | Then, one foggy night, the keeper fell asleep. |
| listen-read-lighthouse-6 | Out at sea, a boat was looking for the light. |
| listen-read-lighthouse-7 | Who climbed the hundred steps? |
| listen-read-lighthouse-8 | Who sat on the keeper’s chest and yelled in his ear? |
| listen-read-lighthouse-9 | Good cat. Very good cat. |
| listen-read-argue-1 | “I go first,” said Left Foot. |
| listen-read-argue-2 | “You always do,” said Right Foot. “It is my turn!” |
| listen-read-argue-3 | “All right, then. Let’s both go first.” |
| listen-read-argue-4 | They jumped. That was fun, but it was very slow. |
| listen-read-argue-5 | “What if nobody goes first?” said Right Foot. |
| listen-read-argue-6 | They stood still. It began to rain. |
| listen-read-argue-7 | “This is silly,” said Left Foot. |
| listen-read-argue-8 | “After you, then,” said Right Foot kindly. |
| listen-read-argue-9 | “No, no. After you.” |
| listen-read-argue-10 | High above them, a voice said, “Why am I still standing here?” |
| listen-read-snorkel-1 | Put on your mask and snorkel, and look down. |
| listen-read-snorkel-2 | All you hear is your own breathing: in, out, in, out. |
| listen-read-snorkel-3 | A yellow fish swims past, and then a hundred more follow it. |
| listen-read-snorkel-4 | What is that on the sand? Is it a rock? |
| listen-read-snorkel-5 | The rock opens one eye and looks at you. |
| listen-read-snorkel-6 | It is a ray, and it is almost as wide as your bed. |
| listen-read-snorkel-7 | Slowly, it lifts its wings and flies away. |
| listen-read-snorkel-8 | You want to shout, but you can’t. |

## 听一小段，一句一个文件

| 文件名 | 台词 |
|---|---|
| listen-story-lunchbox-1 | Emma opened her lunch box at school. |
| listen-story-lunchbox-2 | There was no sandwich in it. |
| listen-story-lunchbox-3 | There was a hammer, two nails and a tape measure. |
| listen-story-lunchbox-4 | She had picked up Dad's tool box! |
| listen-story-lunchbox-5 | At noon Dad came to the school gate. |
| listen-story-lunchbox-6 | He was holding a cheese sandwich and laughing. |
| listen-story-puddle-1 | Sam saw a puddle on the way home. |
| listen-story-puddle-2 | It is only small, he said. |
| listen-story-puddle-3 | He jumped in with both feet. |
| listen-story-puddle-4 | The water came right up to his knees! |
| listen-story-puddle-5 | One boot stayed at the bottom. |
| listen-story-puddle-6 | Sam had to hop home on one foot. |
| listen-story-puddle-7 | His sock was full of mud. |
| listen-story-parrot-1 | Knock, knock! |
| listen-story-parrot-2 | Grace ran to the front door. |
| listen-story-parrot-3 | Nobody was there. |
| listen-story-parrot-4 | She sat down again. |
| listen-story-parrot-5 | Knock, knock! |
| listen-story-parrot-6 | She ran to the back door. |
| listen-story-parrot-7 | Nobody was there. |
| listen-story-parrot-8 | Then she heard a laugh. |
| listen-story-parrot-9 | It was Pepper, her green parrot. |
| listen-story-parrot-10 | Pepper had learned a new sound. |
| listen-story-hat-1 | Grandpa could not find his hat. |
| listen-story-hat-2 | He looked under the bed. |
| listen-story-hat-3 | He looked behind the couch. |
| listen-story-hat-4 | He even looked in the fridge. |
| listen-story-hat-5 | Ruby, have you seen my hat? |
| listen-story-hat-6 | he asked. |
| listen-story-hat-7 | Ruby started to giggle. |
| listen-story-hat-8 | Grandpa, she said, touch the top of your head. |
| listen-story-pool-1 | Good morning, everyone. |
| listen-story-pool-2 | The big pool is open today. |
| listen-story-pool-3 | The small pool is closed, because a duck has made her nest beside it. |
| listen-story-pool-4 | Please walk around the nest and do not feed the duck. |
| listen-story-pool-5 | The water slide opens at ten o'clock. |
| listen-story-pool-6 | Have a good swim! |
| listen-story-pancake-1 | Ben and Mum made pancakes. |
| listen-story-pancake-2 | Mum threw hers up and caught it in the pan. |
| listen-story-pancake-3 | My turn! |
| listen-story-pancake-4 | said Ben. |
| listen-story-pancake-5 | He threw his pancake up very hard. |
| listen-story-pancake-6 | It did not come down. |
| listen-story-pancake-7 | They both looked up. |
| listen-story-pancake-8 | The pancake was stuck to the light! |
| listen-story-snails-1 | Tom and Max had a snail race. |
| listen-story-snails-2 | Tom's snail was called Rocket. |
| listen-story-snails-3 | Max's snail was called Turtle. |
| listen-story-snails-4 | Rocket went to sleep in his shell. |
| listen-story-snails-5 | Turtle stopped to eat a leaf. |
| listen-story-snails-6 | After one hour, an ant walked past them both and won. |
| listen-story-plant-1 | Here is how to plant a bean. |
| listen-story-plant-2 | First, fill a cup with soil. |
| listen-story-plant-3 | Next, push the bean in with your finger. |
| listen-story-plant-4 | Then pour on a little water. |
| listen-story-plant-5 | Put the cup near a window, because plants need light. |
| listen-story-plant-6 | In about a week, a green shoot will pop up. |
| listen-story-sandwich-1 | Here is how to make a banana sandwich. |
| listen-story-sandwich-2 | First, get two slices of bread. |
| listen-story-sandwich-3 | Peel the banana and squash it with a fork. |
| listen-story-sandwich-4 | Spread it on one slice. |
| listen-story-sandwich-5 | Put the other slice on top. |
| listen-story-sandwich-6 | Now cut the sandwich in half and give one half to me! |
| listen-story-oneshoe-1 | Hurry up, Sam, said Dad. |
| listen-story-oneshoe-2 | I can't, said Sam. |
| listen-story-oneshoe-3 | I have only one shoe. |
| listen-story-oneshoe-4 | Where is the other one? |
| listen-story-oneshoe-5 | asked Dad. |
| listen-story-oneshoe-6 | Sam looked at Pickle the dog. |
| listen-story-oneshoe-7 | Pickle was under the table. |
| listen-story-oneshoe-8 | He was chewing something blue. |
| listen-story-oneshoe-9 | I think Pickle wants to come to school too, said Sam. |
| listen-story-closing-1 | The library is closing in ten minutes. |
| listen-story-closing-2 | Please bring your books to the front desk. |
| listen-story-closing-3 | Please look around you, too, and take all your things home. |
| listen-story-closing-4 | Yesterday somebody left an egg sandwich in a beanbag. |
| listen-story-closing-5 | We found it this morning with our noses. |
| listen-story-greenlunch-1 | A green caterpillar sat on a leaf. |
| listen-story-greenlunch-2 | I am hungry, she said. |
| listen-story-greenlunch-3 | So she ate the leaf that she was sitting on. |
| listen-story-greenlunch-4 | Crunch, crunch, crunch. |
| listen-story-greenlunch-5 | Soon there was no leaf left. |
| listen-story-greenlunch-6 | Plop! |
| listen-story-greenlunch-7 | She fell into Grace's lunch box. |
| listen-story-greenlunch-8 | Oh good, said the caterpillar. |
| listen-story-greenlunch-9 | Salad! |
| listen-story-dryduck-1 | Ducks swim all day, but their feathers do not get soggy. |
| listen-story-dryduck-2 | A duck has oil near its tail. |
| listen-story-dryduck-3 | It rubs the oil onto its feathers with its beak. |
| listen-story-dryduck-4 | Water cannot get through the oil. |
| listen-story-dryduck-5 | It just rolls off in little drops. |
| listen-story-wakeup-1 | Put down your pencils, please. |
| listen-story-wakeup-2 | Stand behind your chair. |
| listen-story-wakeup-3 | Now put one hand on your head. |
| listen-story-wakeup-4 | Put your other hand on your nose. |
| listen-story-wakeup-5 | Hop on the spot three times. |
| listen-story-wakeup-6 | Very good! |
| listen-story-wakeup-7 | Now sit down again. |
| listen-story-wakeup-8 | That was just to wake you up. |
| listen-story-lemonade-1 | One lemonade, please, said Mr Lee. |
| listen-story-lemonade-2 | That is two dollars, said Ruby. |
| listen-story-lemonade-3 | Mr Lee took a big sip. |
| listen-story-lemonade-4 | His eyes went round and his mouth went small. |
| listen-story-lemonade-5 | Did you put sugar in this? |
| listen-story-lemonade-6 | he asked. |
| listen-story-lemonade-7 | Oh, said Ruby. |
| listen-story-lemonade-8 | I knew that I forgot something. |
| listen-story-kiteday-1 | Good morning! |
| listen-story-kiteday-2 | Here is the weather for today. |
| listen-story-kiteday-3 | It will be sunny, with no wind, until lunch time. |
| listen-story-kiteday-4 | After lunch it will get windy, so hold on to your hat. |
| listen-story-kiteday-5 | In the evening it will pour with rain. |
| listen-story-kiteday-6 | If you want to fly a kite, pick the right time! |
| listen-story-cupboard-1 | Max wanted to jump out and scare his sister. |
| listen-story-cupboard-2 | He hid in the big cupboard and waited. |
| listen-story-cupboard-3 | He waited and waited. |
| listen-story-cupboard-4 | It was warm and dark in there. |
| listen-story-cupboard-5 | At six o'clock Mum opened the cupboard to get a towel. |
| listen-story-cupboard-6 | She heard a loud snore. |
| listen-story-seastar-1 | A sea star has no brain and no blood. |
| listen-story-seastar-2 | Most sea stars have five arms. |
| listen-story-seastar-3 | If a crab bites one off, the sea star can grow a new arm. |
| listen-story-seastar-4 | That can take a whole year. |
| listen-story-seastar-5 | It has a tiny eye at the end of every arm. |
| listen-story-tummytooth-1 | Hello, Grandma, said Ben. |
| listen-story-tummytooth-2 | I lost a tooth! |
| listen-story-tummytooth-3 | Well done, said Grandma. |
| listen-story-tummytooth-4 | Did you put it under your pillow? |
| listen-story-tummytooth-5 | I can't, said Ben. |
| listen-story-tummytooth-6 | It came out when I bit a carrot. |
| listen-story-tummytooth-7 | The carrot is gone, and the tooth is gone too. |
| listen-story-tummytooth-8 | Grandma laughed and laughed. |
| listen-story-blanket-1 | Emma and Jack built a cubby from two chairs and a blanket. |
| listen-story-blanket-2 | No grown-ups, said Jack. |
| listen-story-blanket-3 | Then it got dark outside. |
| listen-story-blanket-4 | Something went scratch, scratch at the window. |
| listen-story-blanket-5 | Maybe one grown-up, said Emma in a small voice. |
| listen-story-blanket-6 | A big one. |
| listen-story-tooth-1 | Jack's tooth had been wobbly for a week. |
| listen-story-tooth-2 | He tried pulling it. |
| listen-story-tooth-3 | He tried biting an apple. |
| listen-story-tooth-4 | It would not come out. |
| listen-story-tooth-5 | On Friday his little sister told him a joke about a cow. |
| listen-story-tooth-6 | Jack laughed so hard that he sneezed, and the tooth flew across the kitchen into the dog's water bowl. |
| listen-story-busstop-1 | Listen carefully, Year 2. |
| listen-story-busstop-2 | We were going to the zoo by bus, but the bus has a flat tyre. |
| listen-story-busstop-3 | We will go by train instead. |
| listen-story-busstop-4 | Please line up with your partner at the front gate. |
| listen-story-busstop-5 | Take your hat and your lunch. |
| listen-story-busstop-6 | Leave your school bag on its hook. |
| listen-story-octopus-1 | An octopus has no bones at all. |
| listen-story-octopus-2 | That is why it can squeeze through a hole as small as a coin. |
| listen-story-octopus-3 | It hides from sharks in tiny cracks. |
| listen-story-octopus-4 | If a shark still finds it, the octopus squirts black ink into the water. |
| listen-story-octopus-5 | While the shark cannot see, the octopus swims away. |
| listen-story-sandcastle-1 | Ruby worked on her sandcastle all morning. |
| listen-story-sandcastle-2 | It had four towers and a deep moat. |
| listen-story-sandcastle-3 | Move it back, said Dad. |
| listen-story-sandcastle-4 | The sea is coming in. |
| listen-story-sandcastle-5 | Ruby did not listen. |
| listen-story-sandcastle-6 | She went to buy an ice cream. |
| listen-story-sandcastle-7 | When she came back, there was only a small, wet lump with a flag in it. |
| listen-story-message-1 | Hello, this is Tina from the pet shop. |
| listen-story-message-2 | I have a message for Mrs Green. |
| listen-story-message-3 | The goldfish food you wanted is here. |
| listen-story-message-4 | You can pick it up until five o'clock today. |
| listen-story-message-5 | We are closed tomorrow. |
| listen-story-message-6 | Oh, and please bring back our blue bucket. |
| listen-story-message-7 | The turtle misses it! |
| listen-story-magpie-1 | Things kept going missing from the picnic table. |
| listen-story-magpie-2 | First it was a spoon. |
| listen-story-magpie-3 | Then it was a silver button. |
| listen-story-magpie-4 | Sam put a shiny coin on the table and hid behind a tree. |
| listen-story-magpie-5 | Down flew a bowerbird. |
| listen-story-magpie-6 | It took the coin and carried it to its little house of sticks. |
| listen-story-magpie-7 | The whole house was sparkling in the sun. |
| listen-story-robot-1 | Max built a robot out of boxes. |
| listen-story-robot-2 | Robot, make my bed, he said. |
| listen-story-robot-3 | The robot did not move. |
| listen-story-robot-4 | It needs a battery, said Grace. |
| listen-story-robot-5 | Max had no battery, so he climbed inside the boxes and made the bed himself. |
| listen-story-robot-6 | Mum looked in. |
| listen-story-robot-7 | What a wonderful robot! |
| listen-story-robot-8 | she said. |
| listen-story-wombat-1 | A wombat sleeps in a burrow under the ground. |
| listen-story-wombat-2 | It sleeps in the day, when it is hot. |
| listen-story-wombat-3 | At night it comes out to eat grass and roots. |
| listen-story-wombat-4 | A wombat looks slow, but it can run faster than you. |
| listen-story-wombat-5 | If a dingo comes, the wombat dives into its burrow and blocks the hole with its hard bottom. |
| listen-story-lambs-1 | Welcome to the farm, everybody. |
| listen-story-lambs-2 | Hold the milk bottle with two hands. |
| listen-story-lambs-3 | Keep it up high, so the lamb does not suck in air. |
| listen-story-lambs-4 | The lambs will push, so stand with your feet apart. |
| listen-story-lambs-5 | When the bottle is empty, step back. |
| listen-story-lambs-6 | The lamb will still be hungry, and your jumper looks tasty. |
| listen-story-umbrella-1 | Take your umbrella, Tom, said Mum. |
| listen-story-umbrella-2 | But it is sunny! |
| listen-story-umbrella-3 | said Tom. |
| listen-story-umbrella-4 | The radio said rain, said Mum. |
| listen-story-umbrella-5 | The radio is always wrong, said Tom, and he left without it. |
| listen-story-umbrella-6 | At three o'clock he came home. |
| listen-story-umbrella-7 | His hair was dripping and his shoes went squelch. |
| listen-story-umbrella-8 | Not always, then, said Mum. |
| listen-story-captain-1 | Attention, please. |
| listen-story-captain-2 | We have found a little boy at the gate of the show. |
| listen-story-captain-3 | He is wearing a dinosaur hat. |
| listen-story-captain-4 | He says that his name is Captain Thunder and that his mum is a pirate. |
| listen-story-captain-5 | Would the pirate please come to the gate? |
| listen-story-captain-6 | Captain Thunder has eaten all our biscuits. |
| listen-story-seahorse-1 | A sea horse is a fish, but it swims standing up. |
| listen-story-seahorse-2 | It is a very bad swimmer, so it holds on to the sea grass with its tail. |
| listen-story-seahorse-3 | The dad carries the eggs, not the mum. |
| listen-story-seahorse-4 | He keeps them in a pouch on his tummy. |
| listen-story-seahorse-5 | One day, hundreds of tiny babies shoot out. |
| listen-story-goalie-1 | It was the last minute of the game. |
| listen-story-goalie-2 | The ball flew at Ruby. |
| listen-story-goalie-3 | She could not see it, because her hat had slipped over her eyes. |
| listen-story-goalie-4 | She sneezed and fell over. |
| listen-story-goalie-5 | The ball hit her on the bottom and bounced away. |
| listen-story-goalie-6 | Everybody cheered. |
| listen-story-goalie-7 | I meant to do that, said Ruby. |
| listen-story-treasure-1 | Start at the back door. |
| listen-story-treasure-2 | Take ten big steps to the lemon tree. |
| listen-story-treasure-3 | Look for the blue stone. |
| listen-story-treasure-4 | Do not dig there! |
| listen-story-treasure-5 | That is where the cat sleeps. |
| listen-story-treasure-6 | Turn left and walk to the shed. |
| listen-story-treasure-7 | You will see a lot of old boots. |
| listen-story-treasure-8 | The treasure is in the boot with no laces. |
| listen-story-blackpot-1 | What is for dinner, Dad? |
| listen-story-blackpot-2 | asked Grace. |
| listen-story-blackpot-3 | It is a surprise, said Dad. |
| listen-story-blackpot-4 | The kitchen was full of smoke. |
| listen-story-blackpot-5 | The pot was black. |
| listen-story-blackpot-6 | Dad opened all the windows. |
| listen-story-blackpot-7 | Then he picked up the phone. |
| listen-story-blackpot-8 | Hello, he said. |
| listen-story-blackpot-9 | Two big pizzas, please. |
| listen-story-blackpot-10 | I love surprises, said Grace. |
| listen-story-cowtrain-1 | The train to the beach is late today. |
| listen-story-cowtrain-2 | A cow is standing on the train line near Hill Town. |
| listen-story-cowtrain-3 | The driver has asked her nicely to move. |
| listen-story-cowtrain-4 | She is still thinking about it. |
| listen-story-cowtrain-5 | The train will come in about twenty minutes. |
| listen-story-cowtrain-6 | Please wait on platform two, not on platform one. |
| listen-story-web-1 | A garden spider makes two sorts of thread. |
| listen-story-web-2 | One sort is sticky, and it catches flies. |
| listen-story-web-3 | The other sort is not sticky at all. |
| listen-story-web-4 | When the spider runs across its web, it steps on the dry threads. |
| listen-story-web-5 | If a fly lands and shakes the web, the spider feels it with its feet. |
| listen-story-statue-1 | Jack stood very still in the park. |
| listen-story-statue-2 | He had painted his face grey. |
| listen-story-statue-3 | People stopped to look. |
| listen-story-statue-4 | What a good statue, said a lady. |
| listen-story-statue-5 | A pigeon sat down on his head. |
| listen-story-statue-6 | Jack did not move. |
| listen-story-statue-7 | Then the pigeon did a poo. |
| listen-story-statue-8 | Yuck! |
| listen-story-statue-9 | said the statue, and the lady dropped her ice cream. |
| listen-story-zoom-1 | What is in your box, Max? |
| listen-story-zoom-2 | asked Miss Hill. |
| listen-story-zoom-3 | It is my snail, Zoom, said Max. |
| listen-story-zoom-4 | He lifted the lid. |
| listen-story-zoom-5 | The box was empty. |
| listen-story-zoom-6 | Oh no, said Max. |
| listen-story-zoom-7 | He was here at breakfast. |
| listen-story-zoom-8 | Then Miss Hill felt something cold and wet on the back of her neck. |
| listen-story-petsitter-1 | Hi, Emma. |
| listen-story-petsitter-2 | Thank you for looking after our pets. |
| listen-story-petsitter-3 | Give the fish one pinch of food in the morning. |
| listen-story-petsitter-4 | The cat eats at six o'clock. |
| listen-story-petsitter-5 | At five o'clock she will tell you that she is starving. |
| listen-story-petsitter-6 | Do not believe her! |
| listen-story-petsitter-7 | And please keep the lid on the fish tank. |
| listen-story-cafe-1 | Emma's family stopped at a cafe. |
| listen-story-cafe-2 | Mum wanted soup, Emma wanted a toasted sandwich, and her brother Tom wanted only chips. |
| listen-story-cafe-3 | The waiter wrote it all down, but it was very noisy. |
| listen-story-cafe-4 | He came back with a toy ship, a sand bucket and a bowl of soap bubbles. |
| listen-story-cafe-5 | At least they sound a bit the same, said Mum. |
| listen-story-lostdog-1 | Good evening, listeners. |
| listen-story-lostdog-2 | A dog called Biscuit is lost near Hill Street. |
| listen-story-lostdog-3 | He is small and brown, with one white ear. |
| listen-story-lostdog-4 | He is wearing a red collar. |
| listen-story-lostdog-5 | Biscuit is friendly, but he is afraid of loud noises, so please do not shout. |
| listen-story-lostdog-6 | If you see him, sit down and rattle a bag of chips. |
| listen-story-camel-1 | Many people think that a camel keeps water in its hump. |
| listen-story-camel-2 | That is not true. |
| listen-story-camel-3 | The hump is full of fat. |
| listen-story-camel-4 | When there is nothing to eat, the camel lives on that fat, and the hump gets small and floppy. |
| listen-story-camel-5 | When a thirsty camel does find water, it can drink a bathtub full in fifteen minutes. |
| listen-story-treehouse-1 | Nobody could enter the tree house without the password. |
| listen-story-treehouse-2 | Jack knew it, because he had made it up. |
| listen-story-treehouse-3 | On Monday he climbed the ladder. |
| listen-story-treehouse-4 | Password? |
| listen-story-treehouse-5 | said Ruby from inside. |
| listen-story-treehouse-6 | Jack opened his mouth, but nothing came out. |
| listen-story-treehouse-7 | He had forgotten it! |
| listen-story-treehouse-8 | He had to sit under the tree and eat his biscuits alone until he remembered: it was biscuits. |
| listen-story-rainmaker-1 | You can make the sound of rain. |
| listen-story-rainmaker-2 | Take a long paper tube and close one end with tape. |
| listen-story-rainmaker-3 | Push toothpicks through the sides, all the way down. |
| listen-story-rainmaker-4 | An adult should help you, because they are sharp. |
| listen-story-rainmaker-5 | Pour in a cup of rice and close the other end. |
| listen-story-rainmaker-6 | Now tip the tube slowly. |
| listen-story-rainmaker-7 | The rice hits them and sounds like rain. |
| listen-story-nightnoise-1 | Crunch, crunch, crunch. |
| listen-story-nightnoise-2 | Grace woke up at midnight. |
| listen-story-nightnoise-3 | Something was in the kitchen. |
| listen-story-nightnoise-4 | She picked up her torch and crept down the hall. |
| listen-story-nightnoise-5 | The noise got louder. |
| listen-story-nightnoise-6 | She pushed the door open and turned on the torch. |
| listen-story-nightnoise-7 | There sat Dad in his pyjamas, with a carrot in each hand. |
| listen-story-nightnoise-8 | I was hungry, he whispered. |
| listen-story-nightnoise-9 | Do not tell the rabbit. |
| listen-story-sportsday-1 | Here are the results of the egg and spoon race. |
| listen-story-sportsday-2 | Ben was in front until his egg rolled off and a dog ate it. |
| listen-story-sportsday-3 | Emma dropped her egg twice, but she picked it up and finished second. |
| listen-story-sportsday-4 | The winner is Sam, who walked slowly the whole way. |
| listen-story-sportsday-5 | The judges have checked, and there was no glue on his spoon. |
| listen-story-moon-1 | People have walked on the moon, and their footprints are still there. |
| listen-story-moon-2 | On Earth, wind and rain would soon wipe a footprint away. |
| listen-story-moon-3 | The moon has no wind and no rain. |
| listen-story-moon-4 | That means the footprints could stay for millions of years. |
| listen-story-moon-5 | If you ever go there, step carefully. |
| listen-story-moon-6 | Everyone after you will see where you fell over! |
| listen-story-mirror-1 | Ben's baby brother saw a boy in the big mirror. |
| listen-story-mirror-2 | He waved, and the boy waved back. |
| listen-story-mirror-3 | He held out a biscuit, and the boy held one out too. |
| listen-story-mirror-4 | How kind! |
| listen-story-mirror-5 | So he walked around behind the mirror to say thank you. |
| listen-story-mirror-6 | Nobody was there. |
| listen-story-mirror-7 | He came back, and there was the boy again, with crumbs on his chin. |
| listen-story-jellytruck-1 | Here is the traffic news. |
| listen-story-jellytruck-2 | The long bridge is closed until four o'clock, because a truck has tipped over. |
| listen-story-jellytruck-3 | Nobody is hurt, but the truck was full of jelly. |
| listen-story-jellytruck-4 | If you are driving, please take Park Street. |
| listen-story-jellytruck-5 | If you are walking, please do not stop and taste it. |
| listen-story-jellytruck-6 | The seagulls have started already. |
| listen-story-bower-1 | The satin bowerbird builds two little walls out of sticks. |
| listen-story-bower-2 | Then he looks for blue things: feathers, berries, bottle tops and even pegs. |
| listen-story-bower-3 | He puts them down in front of the walls. |
| listen-story-bower-4 | It is not a nest. |
| listen-story-bower-5 | He is showing off. |
| listen-story-bower-6 | He hopes that a female will come and stay to watch him dance. |
| listen-story-floategg-1 | Here is a trick for your friends. |
| listen-story-floategg-2 | Fill two glasses with water. |
| listen-story-floategg-3 | Stir six big spoons of salt into one of them. |
| listen-story-floategg-4 | Now put an egg into each glass. |
| listen-story-floategg-5 | In the plain water the egg sinks to the bottom. |
| listen-story-floategg-6 | In the salty water it floats. |
| listen-story-floategg-7 | Do not tell your friends which glass has the salt. |
| listen-story-nocake-1 | Do not tell Dad about the cake, whispered Mum. |
| listen-story-nocake-2 | I won't, said Ruby. |
| listen-story-nocake-3 | Dad came in. |
| listen-story-nocake-4 | What is new? |
| listen-story-nocake-5 | he asked. |
| listen-story-nocake-6 | Nothing, said Ruby. |
| listen-story-nocake-7 | There is no cake behind the rice, and nobody is coming on Saturday. |
| listen-story-nocake-8 | Dad smiled. |
| listen-story-nocake-9 | Thank you, Ruby, he said. |
| listen-story-nocake-10 | I will try to look surprised. |
| listen-story-marshmallow-1 | There were ten marshmallows in the bag when we went to bed. |
| listen-story-marshmallow-2 | In the morning the bag was empty. |
| listen-story-marshmallow-3 | Sam blamed Tom, and Tom blamed Sam. |
| listen-story-marshmallow-4 | Then we saw tiny footprints in the sand. |
| listen-story-marshmallow-5 | They went from the bag to a tree. |
| listen-story-marshmallow-6 | High up in the tree sat a very round possum with a sticky, pink nose. |
| listen-story-gerald-1 | What is the hardest part of your job? |
| listen-story-gerald-2 | asked Grace. |
| listen-story-gerald-3 | Giving Gerald a bath, said the zookeeper. |
| listen-story-gerald-4 | He weighs four tonnes. |
| listen-story-gerald-5 | He fills his trunk with water and aims at me. |
| listen-story-gerald-6 | So I always wear a raincoat. |
| listen-story-gerald-7 | Does it help? |
| listen-story-gerald-8 | asked Grace. |
| listen-story-gerald-9 | No, said the zookeeper. |
| listen-story-gerald-10 | He aims at my neck. |
| listen-story-dragontail-1 | The school concert starts at six o'clock. |
| listen-story-dragontail-2 | Singers, please be in the music room at half past five. |
| listen-story-dragontail-3 | Dancers, meet in the gym at the same time. |
| listen-story-dragontail-4 | Parents, please sit behind the yellow line. |
| listen-story-dragontail-5 | Last year the dragon's tail knocked off two hats and a wig. |
| listen-story-dragontail-6 | This year the tail is even longer. |
| listen-story-glowworm-1 | A glow-worm is not a worm. |
| listen-story-glowworm-2 | It is a young fly, and it lives in dark, wet caves. |
| listen-story-glowworm-3 | It lights up its tail and hangs down sticky threads. |
| listen-story-glowworm-4 | Little insects think that the lights are stars. |
| listen-story-glowworm-5 | They fly up to them and get caught. |
| listen-story-glowworm-6 | When a glow-worm is hungry, it shines even brighter. |
| listen-story-chain-1 | Has the chain come off your bike? |
| listen-story-chain-2 | It is easy to fix. |
| listen-story-chain-3 | First, turn the bike upside down, so that it stands on its seat. |
| listen-story-chain-4 | Hook the chain over the small wheel with teeth. |
| listen-story-chain-5 | Then turn the pedal slowly with your hand, and the chain climbs back on. |
| listen-story-chain-6 | Your fingers are black now. |
| listen-story-chain-7 | Do not scratch your nose! |
| listen-story-twins-1 | Emma and Lily are twins. |
| listen-story-twins-2 | One day they swapped jumpers and sat in each other's places. |
| listen-story-twins-3 | Miss Hill did not notice. |
| listen-story-twins-4 | Emma, please read to us, she said. |
| listen-story-twins-5 | So Lily read, and she read very well. |
| listen-story-twins-6 | Wonderful, said Miss Hill. |
| listen-story-twins-7 | Now, Lily, please clean out the rabbit cage. |
| listen-story-twins-8 | Emma stopped smiling. |
| listen-story-goatvet-1 | Hello, Mr Brown. |
| listen-story-goatvet-2 | This is the vet. |
| listen-story-goatvet-3 | Your goat is much better today, and we know now why she was sick. |
| listen-story-goatvet-4 | In her tummy we found a sock, a bus ticket and half a hat. |
| listen-story-goatvet-5 | You can pick her up after two o'clock. |
| listen-story-goatvet-6 | Please keep your wardrobe shut from now on. |
| listen-story-campnotice-1 | Hello, Year 3 children and families. |
| listen-story-campnotice-2 | This is a message about our school camp. |
| listen-story-campnotice-3 | Please listen to the end, because one thing has changed. |
| listen-story-campnotice-4 | We leave on Thursday, not on Wednesday. |
| listen-story-campnotice-5 | The bus will wait at the side gate, next to the bike shed. |
| listen-story-campnotice-6 | It goes at eight o'clock sharp. |
| listen-story-campnotice-7 | Last year we waited twenty minutes for one family. |
| listen-story-campnotice-8 | Then we found out that they were sitting on the wrong bus. |
| listen-story-campnotice-9 | That bus was going to the airport. |
| listen-story-campnotice-10 | Each child may bring one bag. |
| listen-story-campnotice-11 | You must be able to carry it yourself, all the way up the hill to the cabins. |
| listen-story-campnotice-12 | Pack a warm jumper, a raincoat, a torch and two pairs of shoes. |
| listen-story-campnotice-13 | One pair will get wet. |
| listen-story-campnotice-14 | We promise. |
| listen-story-campnotice-15 | Please do not bring any lollies. |
| listen-story-campnotice-16 | The possums at the camp can open zips, and they have very good noses. |
| listen-story-campnotice-17 | There are six children in each cabin. |
| listen-story-campnotice-18 | Children, write down the names of two friends, and we will put you with at least one of them. |
| listen-story-campnotice-19 | Give your list to Miss Hill by Monday. |
| listen-story-campnotice-20 | On the first night we will cook dinner on a fire. |
| listen-story-campnotice-21 | If there is a food that you cannot eat, please tell us now, and not when the sausages are ready. |
| listen-story-campnotice-22 | Phones stay at home. |
| listen-story-campnotice-23 | If you feel a bit homesick at night, that is fine. |
| listen-story-campnotice-24 | Come and knock on the door of the teachers' cabin. |
| listen-story-campnotice-25 | We have warm milk, a pack of cards and a very old teddy called Kevin. |
| listen-story-campnotice-26 | He has been to camp more often than anybody else. |
| listen-story-campnotice-27 | We will be back on Saturday at three o'clock. |
| listen-story-campnotice-28 | Parents, please put an old towel on the car seat before you pick up your child. |
| listen-story-campnotice-29 | You will soon see why. |
| listen-story-guineapigs-1 | Thank you for taking our class guinea pigs home for the weekend. |
| listen-story-guineapigs-2 | Their names are Salt and Button. |
| listen-story-guineapigs-3 | Salt is white. |
| listen-story-guineapigs-4 | Button is brown, and she is the one who bites shoelaces. |
| listen-story-guineapigs-5 | Here is what you need to do. |
| listen-story-guineapigs-6 | First, find a quiet place for the cage. |
| listen-story-guineapigs-7 | Keep it out of the sun, and keep it away from the television. |
| listen-story-guineapigs-8 | Guinea pigs have very good ears, and they do not like football. |
| listen-story-guineapigs-9 | Every morning, give them a lot of hay. |
| listen-story-guineapigs-10 | They need hay all day, because their teeth never stop growing. |
| listen-story-guineapigs-11 | Chewing keeps the teeth short. |
| listen-story-guineapigs-12 | Then wash the water bottle and fill it up again. |
| listen-story-guineapigs-13 | Check that water comes out. |
| listen-story-guineapigs-14 | Last month somebody looked at the bottle and said, Look, it is still full. |
| listen-story-guineapigs-15 | It was still full because it was blocked. |
| listen-story-guineapigs-16 | In the evening they get vegetables. |
| listen-story-guineapigs-17 | Each of them can have a slice of capsicum and a few green leaves. |
| listen-story-guineapigs-18 | Never give them potato or chocolate. |
| listen-story-guineapigs-19 | That can make them very sick. |
| listen-story-guineapigs-20 | You may take them out, but sit down on the floor first. |
| listen-story-guineapigs-21 | Put one hand under the chest and the other hand under the bottom. |
| listen-story-guineapigs-22 | If you stand up and they wriggle, it is a long way down. |
| listen-story-guineapigs-23 | When guinea pigs are happy, they jump straight up into the air and twist around. |
| listen-story-guineapigs-24 | It looks strange, but nobody needs to call the vet. |
| listen-story-guineapigs-25 | If one of them stops eating, that is different. |
| listen-story-guineapigs-26 | Then you do need to call the vet, and you need to do it on the same day. |
| listen-story-guineapigs-27 | The number is on the lid. |
| listen-story-guineapigs-28 | On Monday, please bring back two guinea pigs. |
| listen-story-guineapigs-29 | In March a boy brought back five. |
| listen-story-guineapigs-30 | It was not his fault. |
| listen-story-guineapigs-31 | It was a surprise for all of us, and most of all for Button. |
| listen-story-oldbook-1 | Max was helping Grandpa to clean out the shed. |
| listen-story-oldbook-2 | Behind a box of rusty nails he found a library book about sharks. |
| listen-story-oldbook-3 | A spider was living on page ten. |
| listen-story-oldbook-4 | Oh dear, said Grandpa. |
| listen-story-oldbook-5 | He opened the cover and looked at the date inside. |
| listen-story-oldbook-6 | I borrowed this when I was nine. |
| listen-story-oldbook-7 | How old are you now? |
| listen-story-oldbook-8 | asked Max. |
| listen-story-oldbook-9 | Sixty-nine, said Grandpa quietly. |
| listen-story-oldbook-10 | Max worked it out. |
| listen-story-oldbook-11 | Then he worked it out again, because he did not like the answer. |
| listen-story-oldbook-12 | What do you have to pay when a book is late? |
| listen-story-oldbook-13 | he asked. |
| listen-story-oldbook-14 | Two cents a day, said Grandpa, and he sat down on a bucket. |
| listen-story-oldbook-15 | They did the sum on the wall of the shed with a piece of chalk. |
| listen-story-oldbook-16 | It came to more than four hundred dollars. |
| listen-story-oldbook-17 | We could put it back behind the nails, said Grandpa. |
| listen-story-oldbook-18 | No, said Max. |
| listen-story-oldbook-19 | We are going to be brave. |
| listen-story-oldbook-20 | So on Saturday they put on clean shirts and walked to the library. |
| listen-story-oldbook-21 | Grandpa carried the book. |
| listen-story-oldbook-22 | Max carried his money box, just in case. |
| listen-story-oldbook-23 | There was a long line, and Grandpa let everybody go in front of him. |
| listen-story-oldbook-24 | At last there was nobody left. |
| listen-story-oldbook-25 | Grandpa put the book on the desk. |
| listen-story-oldbook-26 | I am a little bit late, he said. |
| listen-story-oldbook-27 | The librarian looked at the date. |
| listen-story-oldbook-28 | Her eyebrows went up and up. |
| listen-story-oldbook-29 | She called two other people, and they looked at it, too. |
| listen-story-oldbook-30 | Grandpa went as red as a tomato. |
| listen-story-oldbook-31 | You do not have to pay, said the librarian. |
| listen-story-oldbook-32 | We stopped doing that years ago. |
| listen-story-oldbook-33 | But there is one thing that I would like to know. |
| listen-story-oldbook-34 | Yes? |
| listen-story-oldbook-35 | said Grandpa. |
| listen-story-oldbook-36 | Was it a good book? |
| listen-story-oldbook-37 | Grandpa smiled for the first time that day. |
| listen-story-oldbook-38 | I never finished it, he said. |
| listen-story-oldbook-39 | Could I borrow it for two more weeks? |
| listen-story-treethree-1 | Everybody wanted to be the dragon in the school play. |
| listen-story-treethree-2 | Emma wanted it most of all. |
| listen-story-treethree-3 | She had learned all the dragon's words, and she had practised her roar in the bath for a week. |
| listen-story-treethree-4 | But when Miss Hill read out the list, Ben was the dragon. |
| listen-story-treethree-5 | Emma was Tree Number Three. |
| listen-story-treethree-6 | A tree does not even say anything, she told Dad that night. |
| listen-story-treethree-7 | Then be the best tree that they have ever seen, said Dad. |
| listen-story-treethree-8 | So Emma practised. |
| listen-story-treethree-9 | She stood still while she brushed her teeth. |
| listen-story-treethree-10 | She stood still at the bus stop, until a dog got much too interested in her leg. |
| listen-story-treethree-11 | By Friday she could stand still for nine minutes. |
| listen-story-treethree-12 | On the night of the play the hall was full. |
| listen-story-treethree-13 | The dragon stamped onto the stage, and the little ones in the front row squealed. |
| listen-story-treethree-14 | Then Ben stopped. |
| listen-story-treethree-15 | His mouth was open, but nothing came out. |
| listen-story-treethree-16 | He had forgotten his words. |
| listen-story-treethree-17 | It was so quiet that Emma could hear the clock. |
| listen-story-treethree-18 | She knew what the dragon had to say. |
| listen-story-treethree-19 | But trees cannot talk. |
| listen-story-treethree-20 | Or can they? |
| listen-story-treethree-21 | Dragon! |
| listen-story-treethree-22 | said Emma in a deep, slow, leafy voice. |
| listen-story-treethree-23 | I am an old tree, and I hear everything. |
| listen-story-treethree-24 | Did you not say that you were looking for the king? |
| listen-story-treethree-25 | Ben blinked. |
| listen-story-treethree-26 | Yes! |
| listen-story-treethree-27 | he roared. |
| listen-story-treethree-28 | I am looking for the king, and I am hungry! |
| listen-story-treethree-29 | The play went on, and nobody in the hall knew that anything had gone wrong. |
| listen-story-treethree-30 | At the end the dragon got a very big clap. |
| listen-story-treethree-31 | Ben took off his dragon head. |
| listen-story-treethree-32 | He walked to the back of the stage and pulled Tree Number Three to the front. |
| listen-story-treethree-33 | A talking tree! |
| listen-story-treethree-34 | What a clever idea, said the lady next to Dad. |
| listen-story-treethree-35 | Who thought of that? |
| listen-story-treethree-36 | Dad smiled. |
| listen-story-treethree-37 | I think it just grew, he said. |
| listen-story-bats-1 | If you slept upside down, your family would worry about you. |
| listen-story-bats-2 | For a bat it is the most normal thing in the world. |
| listen-story-bats-3 | Let's find out why. |
| listen-story-bats-4 | A bat has big, thin wings, but its legs are small and weak. |
| listen-story-bats-5 | A bird can jump up from the ground and fly away. |
| listen-story-bats-6 | For most bats that is very hard. |
| listen-story-bats-7 | So a bat climbs up high and hangs there. |
| listen-story-bats-8 | When it wants to leave, it just lets go. |
| listen-story-bats-9 | It drops, it opens its wings, and off it flies. |
| listen-story-bats-10 | But doesn't it get tired? |
| listen-story-bats-11 | If you hang from a bar, your hands soon begin to hurt. |
| listen-story-bats-12 | A bat's feet work in a different way. |
| listen-story-bats-13 | Its own weight pulls its toes shut, and they lock like a hook. |
| listen-story-bats-14 | That is why a bat can sleep up there and not fall down. |
| listen-story-bats-15 | The biggest bats in Australia are called flying foxes. |
| listen-story-bats-16 | They are not foxes, but their furry faces do look a bit like a fox's face. |
| listen-story-bats-17 | During the day, thousands of them can hang in the same group of trees. |
| listen-story-bats-18 | It is noisy, it is smelly, and they squabble over the best branch. |
| listen-story-bats-19 | When the sun goes down, they fly out to find food. |
| listen-story-bats-20 | A flying fox can travel fifty kilometres in one night. |
| listen-story-bats-21 | It eats fruit, and it drinks the sweet juice in flowers. |
| listen-story-bats-22 | While it drinks, it gets yellow dust all over its face. |
| listen-story-bats-23 | It carries this dust to the flowers of the next tree, and then that tree can make seeds. |
| listen-story-bats-24 | So the forest needs its bats. |
| listen-story-bats-25 | And how does a flying fox go to the toilet? |
| listen-story-bats-26 | That is a very good question. |
| listen-story-bats-27 | It turns the right way up, holds on with its thumbs, and turns back when it is finished. |
| listen-story-bats-28 | Never touch a bat, even if it looks sad or hurt. |
| listen-story-bats-29 | If you find one on the ground, tell a grown-up. |
| listen-story-bats-30 | There are people who know how to help it. |
| listen-story-echo-1 | Sam and Grace rode their bikes along the creek. |
| listen-story-echo-2 | The path went under a wide stone bridge. |
| listen-story-echo-3 | Sam rang the bell on his bike. |
| listen-story-echo-4 | Ding! |
| listen-story-echo-5 | A moment later, they heard it again. |
| listen-story-echo-6 | Ding! |
| listen-story-echo-7 | Somebody is down there, said Grace. |
| listen-story-echo-8 | Hello! |
| listen-story-echo-9 | she called. |
| listen-story-echo-10 | Hello! |
| listen-story-echo-11 | said the voice. |
| listen-story-echo-12 | Who are you? |
| listen-story-echo-13 | called Sam. |
| listen-story-echo-14 | Who are you? |
| listen-story-echo-15 | said the voice. |
| listen-story-echo-16 | Sam was a bit cross. |
| listen-story-echo-17 | Stop copying us! |
| listen-story-echo-18 | he shouted. |
| listen-story-echo-19 | You can guess what the voice said. |
| listen-story-echo-20 | Grace began to laugh. |
| listen-story-echo-21 | She clapped two times, and waited. |
| listen-story-echo-22 | Two claps came back. |
| listen-story-echo-23 | I know who it is, she said. |
| listen-story-echo-24 | It is you, Sam, and it is me, too. |
| listen-story-echo-25 | Let's teach it a song. |
| listen-story-iceblocks-1 | Would you like to make ice blocks? |
| listen-story-iceblocks-2 | You need orange juice, four small cups and four sticks. |
| listen-story-iceblocks-3 | First, pour the juice into the cups. |
| listen-story-iceblocks-4 | Do not fill them right up to the top. |
| listen-story-iceblocks-5 | Juice needs more room when it turns to ice. |
| listen-story-iceblocks-6 | Next, put the cups in the freezer for one hour. |
| listen-story-iceblocks-7 | The juice will be thick and slushy, but not hard yet. |
| listen-story-iceblocks-8 | That is the right time for the sticks. |
| listen-story-iceblocks-9 | Push one into the middle of each cup. |
| listen-story-iceblocks-10 | It will stand up by itself. |
| listen-story-iceblocks-11 | Then put the cups back and leave them there all night. |
| listen-story-iceblocks-12 | In the morning, hold a cup in your warm hands for a minute. |
| listen-story-iceblocks-13 | Now pull the stick gently. |
| listen-story-fishbook-1 | Mum, I can't find my library book, said Max. |
| listen-story-fishbook-2 | It has to go back today. |
| listen-story-fishbook-3 | Where did you read it last? |
| listen-story-fishbook-4 | asked Mum. |
| listen-story-fishbook-5 | In bed, on Monday. |
| listen-story-fishbook-6 | It isn't there. |
| listen-story-fishbook-7 | I looked under the bed, too. |
| listen-story-fishbook-8 | And on Tuesday? |
| listen-story-fishbook-9 | On Tuesday I read it in the car, on the way to swimming. |
| listen-story-fishbook-10 | But it isn't in the car. |
| listen-story-fishbook-11 | Mum thought for a moment. |
| listen-story-fishbook-12 | It rained when we came out of the pool, she said. |
| listen-story-fishbook-13 | You ran to the car with something over your head. |
| listen-story-fishbook-14 | Max went red. |
| listen-story-fishbook-15 | He ran to the laundry and opened his swimming bag. |
| listen-story-fishbook-16 | There was a wet towel. |
| listen-story-fishbook-17 | There was something flat and wet under it, too. |
| listen-story-fishbook-18 | Oh no, said Max. |
| listen-story-fishbook-19 | It was a book about fish. |
| listen-story-fishbook-20 | Now it has been swimming as well. |
| listen-story-poolnews-1 | Good morning, swimmers! |
| listen-story-poolnews-2 | Here are three things to know today. |
| listen-story-poolnews-3 | The big pool is open, but the small pool is closed until lunchtime. |
| listen-story-poolnews-4 | Somebody dropped a glass bottle next to it, and we are still looking for the last pieces. |
| listen-story-poolnews-5 | The water slide opens at ten o'clock. |
| listen-story-poolnews-6 | You must be as tall as the blue dolphin on the wall to go down it. |
| listen-story-poolnews-7 | If you are not, please do not stand on your toes. |
| listen-story-poolnews-8 | The dolphin can tell. |
| listen-story-poolnews-9 | Last, we have found a pair of glasses, one green thong and a set of false teeth. |
| listen-story-poolnews-10 | The teeth are in a cup at the front desk. |
| listen-story-poolnews-11 | We hope that their owner comes before lunch. |
| listen-story-antpath-1 | One ant finds a drop of jam on your kitchen floor. |
| listen-story-antpath-2 | An hour later there are fifty. |
| listen-story-antpath-3 | How did the others know? |
| listen-story-antpath-4 | Ants cannot talk, but they can smell very well. |
| listen-story-antpath-5 | When an ant has found food, it walks home and leaves a thin line of smell on the ground. |
| listen-story-antpath-6 | The next ant follows the line with its feelers, finds the jam and walks back the same way. |
| listen-story-antpath-7 | Now the smell is stronger, and more ants come. |
| listen-story-antpath-8 | When the jam is gone, the ants leave no more smell, and the line fades away. |
| listen-story-antpath-9 | So if you wipe the floor only where the jam was, the ants may still come. |
| listen-story-antpath-10 | Wipe the path, too. |
| listen-story-threearms-1 | Grandma was knitting a jumper for Jack. |
| listen-story-threearms-2 | She knitted while she watched the football. |
| listen-story-threearms-3 | Her team was winning, and she did not look at her hands at all. |
| listen-story-threearms-4 | At half time she had the back and the front. |
| listen-story-threearms-5 | At the end of the match she had the arms. |
| listen-story-threearms-6 | Come and try it on! |
| listen-story-threearms-7 | she called. |
| listen-story-threearms-8 | Jack pulled it over his head. |
| listen-story-threearms-9 | One arm went in on the left. |
| listen-story-threearms-10 | One arm went in on the right. |
| listen-story-threearms-11 | Then he looked down. |
| listen-story-threearms-12 | There was another arm in the middle of his tummy. |
| listen-story-threearms-13 | Grandma looked at it for a long time. |
| listen-story-threearms-14 | What a match that was, she said. |
| listen-story-threearms-15 | Jack put his apple in the third arm. |
| listen-story-threearms-16 | Don't change it, he said. |
| listen-story-threearms-17 | It is the best jumper in the world. |
| listen-story-schoolcat-1 | Every morning, Ruby's cat walked with her to the school gate. |
| listen-story-schoolcat-2 | Then Pepper turned around and went home. |
| listen-story-schoolcat-3 | At least, that is what Ruby thought. |
| listen-story-schoolcat-4 | One Friday, Ruby forgot her reading folder. |
| listen-story-schoolcat-5 | She ran back to the classroom at four o'clock to get it. |
| listen-story-schoolcat-6 | On the wall there was a new photo of all the teachers. |
| listen-story-schoolcat-7 | In the front row, on her own little chair, sat a grey cat with one white ear. |
| listen-story-schoolcat-8 | Ruby looked twice. |
| listen-story-schoolcat-9 | That is Pepper! |
| listen-story-schoolcat-10 | she said. |
| listen-story-schoolcat-11 | No, that is Monday, said the cleaner. |
| listen-story-schoolcat-12 | We call her that because she came on a Monday. |
| listen-story-schoolcat-13 | She sleeps next to the printer. |
| listen-story-schoolcat-14 | At lunch she gets the ham from the teachers' sandwiches. |
| listen-story-schoolcat-15 | Now Ruby understood a lot of things. |
| listen-story-schoolcat-16 | She knew why Pepper was never hungry at dinner. |
| listen-story-schoolcat-17 | She knew why Pepper always smelled of paper. |
| listen-story-schoolcat-18 | On Saturday morning, Pepper sat at the front door and meowed. |
| listen-story-schoolcat-19 | Not today, said Ruby. |
| listen-story-schoolcat-20 | It is the weekend. |
| listen-story-schoolcat-21 | Pepper looked very sad. |
| listen-story-washdog-1 | Washing a dog is easy if you get ready first. |
| listen-story-washdog-2 | You need a tub, warm water, dog shampoo and three old towels. |
| listen-story-washdog-3 | Do not use your own shampoo. |
| listen-story-washdog-4 | It smells lovely, but it can make a dog's skin itch. |
| listen-story-washdog-5 | Take the dog for a long walk before you start. |
| listen-story-washdog-6 | A tired dog stands still. |
| listen-story-washdog-7 | Put one towel in the bottom of the tub, so that the dog does not slip. |
| listen-story-washdog-8 | Now wet the dog, but begin at the back and leave the head until last. |
| listen-story-washdog-9 | As soon as its head is wet, a dog wants to shake. |
| listen-story-washdog-10 | Rub in the shampoo, and wash all of it out again. |
| listen-story-washdog-11 | When you have finished, take two big steps back. |
| listen-story-washdog-12 | Wait. |
| listen-story-washdog-13 | Now you know what the second towel is for. |
| listen-story-washdog-14 | The third one is for the dog. |
| listen-story-washdog-15 | Keep the dog inside until it is dry. |
| listen-story-washdog-16 | A clean, wet dog loves nothing more than a heap of dirt. |
| listen-story-tentnight-1 | Tonight we sleep in the tent, said Emma. |
| listen-story-tentnight-2 | All night. |
| listen-story-tentnight-3 | Promise? |
| listen-story-tentnight-4 | Promise, said Tom. |
| listen-story-tentnight-5 | I'm not scared of anything. |
| listen-story-tentnight-6 | At eight o'clock it was dark in the garden. |
| listen-story-tentnight-7 | What was that? |
| listen-story-tentnight-8 | asked Tom. |
| listen-story-tentnight-9 | That was the neighbour's gate, said Emma. |
| listen-story-tentnight-10 | And that? |
| listen-story-tentnight-11 | That is the tree. |
| listen-story-tentnight-12 | It is windy. |
| listen-story-tentnight-13 | Something is breathing, said Tom. |
| listen-story-tentnight-14 | Emma listened. |
| listen-story-tentnight-15 | Something was breathing, and it was very near. |
| listen-story-tentnight-16 | It pushed against the side of the tent. |
| listen-story-tentnight-17 | It had a wet nose. |
| listen-story-tentnight-18 | It is only Biscuit, said Emma. |
| listen-story-tentnight-19 | He wants to come in. |
| listen-story-tentnight-20 | Biscuit lay down on Tom's feet, and Tom felt much better. |
| listen-story-tentnight-21 | Are you warm enough? |
| listen-story-tentnight-22 | asked Emma after a while. |
| listen-story-tentnight-23 | Yes, said Tom. |
| listen-story-tentnight-24 | But Biscuit is scared. |
| listen-story-tentnight-25 | He told me. |
| listen-story-tentnight-26 | I think that he wants to sleep in the house. |
| listen-story-tentnight-27 | Poor Biscuit, said Emma. |
| listen-story-tentnight-28 | You had better take him in, then. |
| listen-story-tentnight-29 | Will you be all right by yourself? |
| listen-story-tentnight-30 | asked Tom. |
| listen-story-tentnight-31 | Emma picked up her pillow. |
| listen-story-tentnight-32 | Somebody has to carry the torch, she said. |
| listen-story-schoolradio-1 | Good morning! |
| listen-story-schoolradio-2 | This is the school radio, with Sam and Grace. |
| listen-story-schoolradio-3 | First, the weather. |
| listen-story-schoolradio-4 | It is hot today, so please wear a hat and fill your bottle. |
| listen-story-schoolradio-5 | Now the news. |
| listen-story-schoolradio-6 | A magpie has made its nest in the tall tree next to the bike shed. |
| listen-story-schoolradio-7 | It may fly at people who come too close to its eggs. |
| listen-story-schoolradio-8 | Until the babies have grown up, please put your bikes behind the hall. |
| listen-story-schoolradio-9 | Next, the lost things. |
| listen-story-schoolradio-10 | On the table at the office there are nine jumpers, four lunch boxes and one shoe. |
| listen-story-schoolradio-11 | We would like to know how somebody went home with only one shoe. |
| listen-story-schoolradio-12 | Last, sport. |
| listen-story-schoolradio-13 | Yesterday our team played against the teachers. |
| listen-story-schoolradio-14 | After ten minutes, Mr Brown asked for a break, and then for another one. |
| listen-story-schoolradio-15 | We won by six goals. |
| listen-story-schoolradio-16 | Mr Brown says that the ball was too small. |
| listen-story-schoolradio-17 | That is all for today. |
| listen-story-schoolradio-18 | Tomorrow we have a special guest. |
| listen-story-schoolradio-19 | It is Mr Brown. |
| listen-story-schoolradio-20 | He wants to talk about the ball. |
| listen-story-sloth-1 | A sloth lives high up in the rainforest, and it does nothing fast. |
| listen-story-sloth-2 | In a whole day it may move only about forty metres. |
| listen-story-sloth-3 | You can walk that far in half a minute. |
| listen-story-sloth-4 | A sloth hangs upside down from a branch by its long claws. |
| listen-story-sloth-5 | It can even sleep like that. |
| listen-story-sloth-6 | It eats leaves, and leaves do not give it much energy, so it has to save what it has. |
| listen-story-sloth-7 | Being slow has another good side. |
| listen-story-sloth-8 | Tiny green plants grow in the sloth's fur. |
| listen-story-sloth-9 | They would never grow on an animal that runs around. |
| listen-story-sloth-10 | An eagle that is looking for its lunch sees only a tree. |
| listen-story-sloth-11 | About once a week, the sloth climbs all the way down to the ground. |
| listen-story-sloth-12 | It goes to the toilet there, and then it climbs up again. |
| listen-story-sloth-13 | On the ground, a hungry animal could catch it. |
| listen-story-sloth-14 | But there is one surprise. |
| listen-story-sloth-15 | When a sloth falls into a river, it can swim well. |
| listen-story-sloth-16 | In the water it is much faster than on the ground. |
| listen-story-jambiscuits-1 | On Saturday, Max and Tom made eight jam biscuits. |
| listen-story-jambiscuits-2 | Then Tom went home. |
| listen-story-jambiscuits-3 | Max put the biscuits on a plate and covered them with a cloth. |
| listen-story-jambiscuits-4 | They're for Grandma's birthday, he said. |
| listen-story-jambiscuits-5 | Nobody is allowed to touch them. |
| listen-story-jambiscuits-6 | After lunch he lifted the cloth. |
| listen-story-jambiscuits-7 | There were only five. |
| listen-story-jambiscuits-8 | Max wanted to find out who it was. |
| listen-story-jambiscuits-9 | He wrote a list. |
| listen-story-jambiscuits-10 | Dad had been in the garden all the time. |
| listen-story-jambiscuits-11 | Mum did not like jam. |
| listen-story-jambiscuits-12 | Ruby had been in her room with a book. |
| listen-story-jambiscuits-13 | Then Max had an idea. |
| listen-story-jambiscuits-14 | He went to each of them and asked, How was the strawberry jam? |
| listen-story-jambiscuits-15 | What jam? |
| listen-story-jambiscuits-16 | I was in the garden, said Dad. |
| listen-story-jambiscuits-17 | You know that I don't eat jam, said Mum. |
| listen-story-jambiscuits-18 | Strawberry? |
| listen-story-jambiscuits-19 | said Ruby. |
| listen-story-jambiscuits-20 | But it was apricot! |
| listen-story-jambiscuits-21 | Then she put her hand over her mouth. |
| listen-story-jambiscuits-22 | Max did not get cross. |
| listen-story-jambiscuits-23 | We need three more before four o'clock, he said. |
| listen-story-jambiscuits-24 | You are going to help me, and you will wash the bowl. |
| listen-story-jambiscuits-25 | So Grandma got eight biscuits. |
| listen-story-jambiscuits-26 | These three are the best, she said, and Ruby smiled. |
| listen-story-greenbottle-1 | Jack and Ben found a green bottle on the beach. |
| listen-story-greenbottle-2 | There was a piece of paper in it. |
| listen-story-greenbottle-3 | The paper was yellow and thin, but they could still read it. |
| listen-story-greenbottle-4 | Go to the old jetty, it said. |
| listen-story-greenbottle-5 | Walk twenty steps to the big rock. |
| listen-story-greenbottle-6 | Dig where its shadow ends at noon. |
| listen-story-greenbottle-7 | Treasure! |
| listen-story-greenbottle-8 | said Ben. |
| listen-story-greenbottle-9 | They ran home for a spade, and came back at four o'clock. |
| listen-story-greenbottle-10 | Jack counted the steps. |
| listen-story-greenbottle-11 | They found the rock, and they dug where its shadow ended. |
| listen-story-greenbottle-12 | They dug and dug until their arms were tired. |
| listen-story-greenbottle-13 | There was nothing in it but sand and one angry crab. |
| listen-story-greenbottle-14 | It is only a silly joke, said Ben. |
| listen-story-greenbottle-15 | Jack sat down on the rock to think. |
| listen-story-greenbottle-16 | He looked at the shadow. |
| listen-story-greenbottle-17 | It was even longer than before. |
| listen-story-greenbottle-18 | Ben, he said slowly, noon is in the middle of the day. |
| listen-story-greenbottle-19 | The next day they came back at twelve o'clock. |
| listen-story-greenbottle-20 | Now the shadow was short, and it ended close to the rock. |
| listen-story-greenbottle-21 | This time they dug only for a minute. |
| listen-story-greenbottle-22 | The spade hit something hard. |
| listen-story-greenbottle-23 | It was a tin. |
| listen-story-greenbottle-24 | In the tin there were six old marbles, a toy car and another piece of paper. |
| listen-story-greenbottle-25 | Well done! |
| listen-story-greenbottle-26 | it said. |
| listen-story-greenbottle-27 | I was eight when I hid this. |
| listen-story-greenbottle-28 | Now it is your turn. |
| listen-story-greenbottle-29 | That evening, Ben and Jack looked for a tin with a good lid. |
| listen-story-greenbottle-30 | They already had a bottle. |
| listen-story-museumtrip-1 | Hello, families of Year 2. |
| listen-story-museumtrip-2 | This is a message about our excursion to the museum on Wednesday. |
| listen-story-museumtrip-3 | We meet in the hall at half past eight, not in the classroom. |
| listen-story-museumtrip-4 | The bus leaves at nine, and it cannot wait. |
| listen-story-museumtrip-5 | Everybody needs a hat, a bottle of water and a lunch. |
| listen-story-museumtrip-6 | There is no kitchen for us at the museum, so nobody can warm up any food. |
| listen-story-museumtrip-7 | Please do not bring any money. |
| listen-story-museumtrip-8 | There is a shop, but last year we spent a whole hour in it, and only ten minutes with the dinosaurs. |
| listen-story-museumtrip-9 | Now something about those dinosaurs. |
| listen-story-museumtrip-10 | The biggest one moves its head and roars every fifteen minutes. |
| listen-story-museumtrip-11 | It is only a machine. |
| listen-story-museumtrip-12 | Some children love it, and some do not. |
| listen-story-museumtrip-13 | If your child is not so sure, please tell the teacher. |
| listen-story-museumtrip-14 | We know a quiet way around it. |
| listen-story-museumtrip-15 | We need four more grown-ups to come with us. |
| listen-story-museumtrip-16 | You do not have to know anything about dinosaurs. |
| listen-story-museumtrip-17 | You only have to be able to count to twenty, again and again. |
| listen-story-museumtrip-18 | The bus will be back at three o'clock. |
| listen-story-museumtrip-19 | Last of all, please look in your child's bag on Wednesday night. |
| listen-story-museumtrip-20 | Last year, somebody took home a bone. |
| listen-story-museumtrip-21 | It was made of plastic, but the museum would still like to have it back. |
| listen-story-eggonfeet-1 | It is winter in Antarctica. |
| listen-story-eggonfeet-2 | It is dark nearly all day, and the wind is terribly cold. |
| listen-story-eggonfeet-3 | Most animals have gone away to the sea. |
| listen-story-eggonfeet-4 | But the emperor penguins are standing on the ice. |
| listen-story-eggonfeet-5 | The mother has laid one big egg. |
| listen-story-eggonfeet-6 | She is very hungry now, so she walks to the sea to catch fish. |
| listen-story-eggonfeet-7 | It can be more than fifty kilometres away, and she does not come back for about two months. |
| listen-story-eggonfeet-8 | The father stays with the egg. |
| listen-story-eggonfeet-9 | There is nothing here to build a nest with. |
| listen-story-eggonfeet-10 | So he carries the egg on his feet. |
| listen-story-eggonfeet-11 | A warm fold of skin hangs down over it like a blanket. |
| listen-story-eggonfeet-12 | If the egg rolled onto the ice, it would freeze very quickly. |
| listen-story-eggonfeet-13 | All this time the father eats nothing at all. |
| listen-story-eggonfeet-14 | He lives on the fat under his skin. |
| listen-story-eggonfeet-15 | Hundreds of fathers stand close together in one big crowd. |
| listen-story-eggonfeet-16 | In the middle it is warm. |
| listen-story-eggonfeet-17 | On the outside the wind bites. |
| listen-story-eggonfeet-18 | But nobody has to stay outside forever. |
| listen-story-eggonfeet-19 | The whole crowd moves with tiny steps, and everybody gets a turn in the middle. |
| listen-story-eggonfeet-20 | At last the mother comes home. |
| listen-story-eggonfeet-21 | She cannot find her family by looking, because all the fathers look the same. |
| listen-story-eggonfeet-22 | So she calls, and he calls back. |
| listen-story-eggonfeet-23 | Then it is his turn to go fishing. |
| listen-story-grandpacall-1 | Hello, Grandpa! |
| listen-story-grandpacall-2 | It's Emma. |
| listen-story-grandpacall-3 | Can you hear me? |
| listen-story-grandpacall-4 | I can hear you, but I can't see you, said Grandpa. |
| listen-story-grandpacall-5 | Where is your face? |
| listen-story-grandpacall-6 | You have to press the green button, said Emma. |
| listen-story-grandpacall-7 | Oh, said Grandpa. |
| listen-story-grandpacall-8 | Now I can see a ceiling. |
| listen-story-grandpacall-9 | That's your ceiling, Grandpa! |
| listen-story-grandpacall-10 | Turn the phone around. |
| listen-story-grandpacall-11 | Ah, there you are! |
| listen-story-grandpacall-12 | You have grown, said Grandpa. |
| listen-story-grandpacall-13 | What is new? |
| listen-story-grandpacall-14 | I lost a tooth, said Emma, and I can ride my bike without the training wheels. |
| listen-story-grandpacall-15 | Both on the same day? |
| listen-story-grandpacall-16 | asked Grandpa. |
| listen-story-grandpacall-17 | It was the same minute, really, said Emma. |
| listen-story-grandpacall-18 | Oh dear, said Grandpa. |
| listen-story-grandpacall-19 | Did it hurt? |
| listen-story-grandpacall-20 | Only my knee, said Emma. |
| listen-story-grandpacall-21 | The tooth was loose anyway. |
| listen-story-grandpacall-22 | We were in your garden while you were at the shops. |
| listen-story-grandpacall-23 | Dad looked for it in the grass for an hour. |
| listen-story-grandpacall-24 | Did he find it? |
| listen-story-grandpacall-25 | asked Grandpa. |
| listen-story-grandpacall-26 | No, but he found your watch! |
| listen-story-grandpacall-27 | You said that a magpie had taken it. |
| listen-story-grandpacall-28 | It was under the apple tree. |
| listen-story-grandpacall-29 | Did you climb that tree again, Grandpa? |
| listen-story-grandpacall-30 | It was quiet for a moment. |
| listen-story-grandpacall-31 | Is your mother in the room? |
| listen-story-grandpacall-32 | asked Grandpa. |
| listen-story-grandpacall-33 | She is standing right behind me, said Emma. |
| listen-story-grandpacall-34 | Then the answer is no, said Grandpa. |
| listen-story-grandpacall-35 | Of course I didn't. |
| listen-story-grandpacall-36 | I am seventy-three years old. |
| listen-story-grandpacall-37 | Mum laughed. |
| listen-story-grandpacall-38 | I will bring you the watch tomorrow, she said, and I am taking your ladder home with me. |
| listen-story-treasurehunt-1 | A treasure hunt is fun to play, but it is even more fun to make. |
| listen-story-treasurehunt-2 | First, choose a treasure. |
| listen-story-treasurehunt-3 | It can be small, like a bag of marbles. |
| listen-story-treasurehunt-4 | Hide it well, but not too high. |
| listen-story-treasurehunt-5 | Now you need six notes. |
| listen-story-treasurehunt-6 | Every note tells the players where the next one is. |
| listen-story-treasurehunt-7 | Here is the trick. |
| listen-story-treasurehunt-8 | Do not begin with the first note. |
| listen-story-treasurehunt-9 | Begin at the treasure and work backwards. |
| listen-story-treasurehunt-10 | Write the last note, and put it in its place. |
| listen-story-treasurehunt-11 | Then write the one before it. |
| listen-story-treasurehunt-12 | That way, you will not get mixed up. |
| listen-story-treasurehunt-13 | Do not write, Look in the bath. |
| listen-story-treasurehunt-14 | That is too easy. |
| listen-story-treasurehunt-15 | Write, I am cold inside, and my light comes on when you open the door. |
| listen-story-treasurehunt-16 | Then they have to think. |
| listen-story-treasurehunt-17 | If small children play too, draw a picture next to the words. |
| listen-story-treasurehunt-18 | Check the weather before you hide a note outside, or put it in a little plastic bag. |
| listen-story-treasurehunt-19 | Keep the first note in your pocket until everybody is ready. |
| listen-story-treasurehunt-20 | One more thing. |
| listen-story-treasurehunt-21 | Make a list of all the places where you hid a note. |
| listen-story-treasurehunt-22 | Ben did not do that. |
| listen-story-treasurehunt-23 | That was in March. |
| listen-story-treasurehunt-24 | In June, his father put on his gumboots, and there was something in the left one. |
| listen-story-treasurehunt-25 | Look where the bread gets brown, it said. |
| listen-story-yellowshirt-1 | Grace was the smallest player in the team. |
| listen-story-yellowshirt-2 | She never got the ball, because nobody could see her behind the others. |
| listen-story-yellowshirt-3 | At every match she ran up and down and hoped. |
| listen-story-yellowshirt-4 | On Saturday it rained hard. |
| listen-story-yellowshirt-5 | The field was full of puddles, and it got muddier and muddier. |
| listen-story-yellowshirt-6 | After half an hour the players were covered in mud. |
| listen-story-yellowshirt-7 | The children could not tell any more who was in which team. |
| listen-story-yellowshirt-8 | Tom passed the ball to a girl from the other side. |
| listen-story-yellowshirt-9 | Max said sorry to a goalpost. |
| listen-story-yellowshirt-10 | The coach took off his glasses, but it did not help. |
| listen-story-yellowshirt-11 | Only one player still had a clean shirt. |
| listen-story-yellowshirt-12 | Grace was so quick and so light that she ran over the mud and did not fall once. |
| listen-story-yellowshirt-13 | Her yellow shirt shone like a lamp. |
| listen-story-yellowshirt-14 | Pass it to the yellow one! |
| listen-story-yellowshirt-15 | shouted Tom. |
| listen-story-yellowshirt-16 | That one is ours! |
| listen-story-yellowshirt-17 | All at once, the ball came to Grace again and again. |
| listen-story-yellowshirt-18 | She kicked it into the goal three times. |
| listen-story-yellowshirt-19 | After the match, the coach wanted to take a photo of the team. |
| listen-story-yellowshirt-20 | Smile! |
| listen-story-yellowshirt-21 | he said. |
| listen-story-yellowshirt-22 | When the photo came, there were nine muddy children in it, and you could not tell who was who. |
| listen-story-yellowshirt-23 | In the middle stood Grace. |
| listen-story-yellowshirt-24 | This time, nobody had to look for her. |
