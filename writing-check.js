// Reads a typed text by fixed rules, on this iPad, without any AI. And the table that a grown-up fills in for a text. The screens are in writing.js.
// The most important rule: never tell a child that something is wrong when it is right. When a rule cannot be sure, it says nothing.
// test/writing-check.test.js runs it over more than 60 made-up texts. Add a text there before changing a rule here.
if (typeof module !== 'undefined') for (const f of ['./writing-data.js', './writing-drills.js', './writing-pairs.js', './writing-models.js', './words.js', './words-2.js']) Object.assign(globalThis, require(f));
const SPEECH_WORDS = 'said|asked|yelled|shouted|cried|whispered|called|replied|answered|laughed|screamed|roared|thought|wondered|muttered|sang|begged|growled|sighed|went|says|goes|squeaked|gasped|groaned|moaned|snapped|explained|added|told|exclaimed|giggled|hissed|barked|croaked|hooted|boomed|came';
const SAYS = 'said|asked|yelled|shouted|cried|whispered|called|replied|answered|screamed|muttered|exclaimed|says';
const TYPOS = Object.assign(Object.create(null), Object.fromEntries(`becuase because|becasue because|becouse because|becos because|becoz because|becaus because|beacause because|beacuse because|becase because|bcause because|wos was|wuz was|woz was|sed said|siad said|sayed said|whent went|wich which|wiht with|whith with|thay they|thier their|freind friend|frend friend|freinds friends|frends friends|peple people|peopel people|pepole people|poeple people|skool school|shcool school|scholl school|scool school|littel little|litle little|favrite favourite|favourit favourite|favorite favourite|faverite favourite|realy really|reely really|relly really|verry very|agen again|untill until|befor before|alot |shoud should|shud should|coud could|woud would|wud would|thort thought|thougt thought|brang brought|brort brought|cort caught|beutiful beautiful|beatiful beautiful|butiful beautiful|tommorow tomorrow|tomorow tomorrow|tommorrow tomorrow|yesturday yesterday|yestoday yesterday|suprise surprise|suprised surprised|diffrent different|difrent different|intresting interesting|intrested interested|animel animal|animels animals|evry every|evrybody everybody|evryone everyone|evrything everything|sumthing something|somthing something|sombody somebody|sumone someone|enuff enough|enuf enough|definately definitely|exited |exsited excited|exiting |docter doctor|teecher teacher|techer teacher|pepper |color colour|colors colours|coloring colouring|arnt aren’t|dont don’t|didnt didn’t|doesnt doesn’t|isnt isn’t|wasnt wasn’t|couldnt couldn’t|wouldnt wouldn’t|shouldnt shouldn’t|havent haven’t|hasnt hasn’t|hadnt hadn’t|werent weren’t|cant can’t|wont won’t|ive I’ve|im I’m|theyre they’re|youre you’re|thats that’s|scard scared|jumpt jumped|runing running|swiming swimming|comming coming|writting writing|stoped stopped|triped tripped|hoping |happend happened|cryed cried|tryed tried|eated ate|runned ran|goed went|catched caught|throwed threw|hungrey hungry|birday birthday|brithday birthday|chrismas Christmas|chrissmas Christmas|elefant elephant|libary library|libery library|sandwhich sandwich|allways always|awsome awesome|sudenly suddenly|suddenley suddenly|finaly finally|firends friends|firend friend|crums crumbs`.split('|').map(x => { const [bad, ...good] = x.split(' '); return [bad, good.join(' ')]; }).filter(([, good]) => good)));
TYPOS.alot = 'a lot';
// Endings and letters that are left out or put in at this age: every wrong form that is no word itself
for (const [right, wrong] of Object.entries({
  played: 'playd plaied', looked: 'lookd lookt', walked: 'walkd walkt', jumped: 'jumpd', helped: 'helpd helpt', asked: 'askd askt', wanted: 'wantid wantd', shouted: 'shoutid shoutd', started: 'startid startd', climbed: 'climed climd climbd', called: 'calld', pulled: 'pulld', opened: 'opend', happened: 'hapend hapened happend', kicked: 'kickd kickt', laughed: 'laughd laffed lafed', stayed: 'stayd staied', enjoyed: 'enjoyd enjoied', tried: 'tryd', cried: 'cryd', carried: 'carryed carryd', hurried: 'hurryed', worried: 'worryed', dropped: 'droped', grabbed: 'grabed', clapped: 'claped', hugged: 'huged', skipped: 'skiped', slipped: 'sliped', shopped: 'shoped',
  made: 'maked', found: 'finded', lost: 'losed', came: 'comed', fell: 'falled felled', gave: 'gived', took: 'taked tooked', swam: 'swimmed swimed', bought: 'buyed bort', brought: 'bringed', thought: 'thinked', taught: 'teached', drew: 'drawed', grew: 'growed', knew: 'knowed', flew: 'flyed', slept: 'sleeped', won: 'winned', hurt: 'hurted', broke: 'breaked', drove: 'drived', rode: 'rided', wrote: 'writed', felt: 'feeled', kept: 'keeped', sold: 'selled', sent: 'sended', stood: 'standed', told: 'telled', went: 'wented', left: 'leaved', built: 'builded', heard: 'heared', met: 'meeted', hid: 'hided', bit: 'bited', dug: 'digged', sat: 'sitted', woke: 'waked', began: 'beginned', said: 'sayd',
  making: 'makeing', taking: 'takeing', riding: 'rideing', having: 'haveing', coming: 'comeing', writing: 'writeing', living: 'liveing', giving: 'giveing', driving: 'driveing', hiding: 'hideing', smiling: 'smileing', dancing: 'danceing', using: 'useing', stopping: 'stoping', getting: 'geting', putting: 'puting', sitting: 'siting', hitting: 'hiting', digging: 'diging', cutting: 'cuting', shopping: 'shoping', swimming: 'swimeing', running: 'runing', playing: 'playng', going: 'goin', eating: 'eatting', jumping: 'jumpping',
  castle: 'casel cassel castel casle', listen: 'lisen lissen', watch: 'woch', kitchen: 'kichen kitchin', answer: 'anser', whisper: 'wisper', bridge: 'brige', table: 'tabel', apple: 'appel', bottle: 'botel bottel', middle: 'middel midle', purple: 'purpel', uncle: 'uncel', turtle: 'turtel', puddle: 'puddel', happy: 'hapy', funny: 'funy', summer: 'sumer', rabbit: 'rabit', kitten: 'kiten', letter: 'leter', better: 'beter', dinner: 'dinna', bigger: 'biger', finish: 'finsh', window: 'windo', yellow: 'yelow', follow: 'folow', chicken: 'chiken', chocolate: 'choclate choclat', vegetable: 'vegtable', family: 'famly', balloon: 'baloon', holiday: 'holaday holliday', accident: 'acident', remember: 'rember remeber', together: 'togeter togther', many: 'meny', any: 'eny', what: 'wot', breakfast: 'brekfast breckfast brakfast', morning: 'moning', evening: 'evning', garden: 'gardin', monster: 'monstar monstr', dragon: 'dragan', teacher: 'teachr', brother: 'bruther brothr', sister: 'sistr', mother: 'muther', water: 'warter', school: 'schol', house: 'howse', tomorrow: 'tomoro', about: 'abowt', scared: 'scaird',
  // Round five: more of the words of Year 2 and 3
  lizard: 'lizerd lizzerd lizzard lizad', cool: 'kool', coloured: 'colerd', colour: 'coler colur', kangaroo: 'kangeroo kangroo kangaru kangerroo', butterfly: 'buterfly butterfli buterfli', house: 'hous', birthday: 'birfday berthday birtday brithday', because: 'becaues becuse becuas beacuase becuz bekos bekause becuase', could: 'culd cood', would: 'wuld', should: 'shuld shood', quick: 'quik kwik qwick', quickly: 'quikly quickley qickly',
  crocodile: 'crocadile crocodil crockodile', dinosaur: 'dinosor dinasaur dinosour dinosaw dinasor', dinosaurs: 'dinosors dinasaurs dinosours', spider: 'spidar spyder', elephant: 'elephent eliphant elefent', monkey: 'munkey monky', giraffe: 'girafe jiraffe', penguin: 'pengwin penguine', dolphin: 'dolfin', octopus: 'octapus', hospital: 'hospitle hospitel', present: 'presant prezent', presents: 'presants prezents', cousin: 'cuzin cusin couzin', neighbour: 'nabour naybour neihbour', grandma: 'granma', grandpa: 'granpa', children: 'childern childrin chidren', pencil: 'pensil pencel', sandwich: 'samwich sanwich sandwitch', banana: 'bananna bannana', strawberry: 'strawbery strawbry', orange: 'oringe ornge', black: 'blak', white: 'wite', brown: 'broun', money: 'muny mony munny', music: 'musik', bicycle: 'bycicle bicicle', treasure: 'tresure trezure', machine: 'mashine', trouble: 'truble',
  when: 'wen', were: 'wer', have: 'hav', there: 'thare', good: 'gud', like: 'lyk', very: 'verey', first: 'frist furst', second: 'secont', next: 'nekst', behind: 'behinde bhind', between: 'betwen beetween', above: 'abuv', across: 'acros accross', around: 'arownd arond', against: 'aganst', people: 'peeple peaple', girl: 'gril gurl', friendly: 'frendly', best: 'bestest', piece: 'peice', through: 'throo thruogh', though: 'thogh', tough: 'tuff', laugh: 'laff', laughing: 'laffing lafing', frightened: 'fritened frightend', suddenly: 'sudinly suddnly', slowly: 'slowley sloly', finally: 'finnaly finily', really: 'realey', actually: 'acually actualy', probably: 'probly probaly', usually: 'usualy', always: 'orlways', sometimes: 'sometims somtimes sumtimes', important: 'importent inportant', different: 'differnt', excellent: 'exellent', example: 'exsample exampel', exercise: 'exersise', reason: 'reeson resen', problem: 'problum probblem', question: 'qestion queston', dangerous: 'dangeros dangrous', delicious: 'delishous delicous', special: 'speshal speical', nobody: 'nobuddy', everywhere: 'evrywhere everywere', everyone: 'evreyone everyon', every: 'evrey', wednesday: 'wensday wenesday wendsday', tuesday: 'tusday', thursday: 'thersday', saturday: 'saterday', february: 'febuary',
  blew: 'blowed', chose: 'choosed', cut: 'cutted', hit: 'hitted', let: 'letted', drank: 'drinked', spoke: 'speaked', stole: 'stealed', shook: 'shaked', shot: 'shooted', swung: 'swinged', froze: 'freezed', understood: 'understanded', forgot: 'forgetted', feet: 'feets', sheep: 'sheeps', chasing: 'chaseing', sleeping: 'sleping sleepping', walking: 'walkin wallking', looking: 'lookin', trying: 'tring', barking: 'barkin', skipping: 'skiping', clapping: 'claping', hoping: 'hopeing', climbing: 'climing climeing', chased: 'chasd', finished: 'finishd finisht', turned: 'turnd', splashed: 'splashd splasht', screamed: 'screemed screamd', stopped: 'stopt stopd',
})) for (const w of wrong.split(' ')) TYPOS[w] ??= right;
for (const w of ['wensday', 'wenesday', 'wendsday', 'tusday', 'thersday', 'saterday', 'febuary']) TYPOS[w] = TYPOS[w][0].toUpperCase() + TYPOS[w].slice(1);
const NAMES_OF_DAYS = Object.fromEntries(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'january', 'february', 'april', 'june', 'july', 'september', 'october', 'november', 'december', 'christmas', 'easter', 'halloween', 'australia', 'australian', 'english',
  // Places, and first names that are no other word. “jack”, “march” and “china” are words, too: see MAYBE_NAMES
  'sydney', 'melbourne', 'brisbane', 'perth', 'adelaide', 'hobart', 'canberra', 'darwin', 'queensland', 'tasmania', 'victoria', 'geelong', 'ballarat', 'bendigo', 'uluru', 'england', 'america', 'africa', 'japan', 'india', 'france', 'italy', 'germany', 'london', 'paris', 'fiji', 'bali',
  'tom', 'ben', 'sam', 'emma', 'lucy', 'noah', 'liam', 'olivia', 'amelia', 'ethan', 'lachlan', 'harry', 'henry', 'oliver', 'thomas', 'sarah', 'hannah', 'chloe', 'sophie', 'emily', 'jessica', 'daniel', 'david', 'luke', 'ryan', 'josh', 'joshua', 'alex', 'kate', 'katie', 'lauren', 'matilda', 'molly', 'charlie', 'william', 'benjamin', 'samuel', 'jackson'].map(x => [x, x[0].toUpperCase() + x.slice(1)]));
// Words that are a name only in some places. The last group is the name
const MAYBE_NAMES = [/\b(?:in|last|next) (may|march|august)(?=[.,!?]| (?:we|I|it|and we|when|because)\b|$)/g, /\b\d+(?:st|nd|rd|th) of (may|march|august)\b/g, /\b(?:friend|brother|sister|cousin|mate) (jack|max|grace|ruby)\b(?![’'-])/g, /\bwith (jack|max|ruby)(?=[.,!?]| and I\b|$)/g, /\b(?:in|to|from) (china|cairns|newcastle)(?=[.,!?]| (?:we|I|and|with|on|for|because)\b|$)/g, /\b(new zealand|gold coast)\b/g];
const AFTER_A = 'apple|egg|elephant|orange|umbrella|animal|ant|idea|island|octopus|owl|icecream|ice|angry|amazing|awesome|enormous|evil|alien|old|empty|ugly|interesting|insect|eagle|astronaut|adventure|easy|excited|engine|aeroplane|emu|oven|apron|arm|ear|eye|onion|igloo|invisible|unhappy';
// Small signs that the marks < > & would mean something to the page or to a backup. So the look-alikes are kept
const keepText = text => text.replace(/[<>&]/g, c => ({ '<': '‹', '>': '›', '&': '＆' })[c]).slice(0, 15000);
const wordsOf = text => text.match(/[\p{L}\p{N}]+(?:[’'‘-][\p{L}\p{N}]+)*/gu) ?? [];
const plainWord = w => w.toLowerCase().replace(/[‘']/g, '’');

// A part of the text that ends without a mark: a whole sentence with a verb, and the next line is a new beginning. After one Return only, the next word must be one that begins a sentence:
// “I went with Mum and / Dad” is one sentence on two lines. A heading, a list and a greeting are no sentences
const NEW_LINE = /^[“"]?(?:I|We|He|She|They|It|There|The|Then|After|When|My|Our|His|Her|One|First|Second|Next|Also|But|So|Another|Suddenly|At last|Finally|In the end|Yesterday|That|This|Some)\b/, UNFINISHED = /\b(?:and|or|but|so|because|with|the|a|an|my|your|his|her|our|their|to|of|in|on|at|for|from|by|is|are|was|were|than|that|if|when|like|very)$/i;
function partEnds(line, next, text) {
  if (isPoem(text) || !/[\p{L}\p{N}]$/u.test(line) || UNFINISHED.test(line) || SIGNED.test(line) || /^(?:dear|hi|hello|\d+[.)]|[-•*])/i.test(line)) return false;
  const gap = new RegExp(`${line.slice(-25).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\S\\n]*\\n\\s*\\n`).test(text), last = sentenceAtEnd(line);
  if (!(gap ? /^[“"]?\p{Lu}/u : NEW_LINE).test(next)) return false;
  if (gap && last !== line && wordsOf(last).length >= 4) return true; // after a whole sentence and before an empty line there is no heading
  return wordsOf(last).length >= 4 && new RegExp(`^(?:(?:and|but|so|then|also|because|when|if|after \\w+|one day|yesterday|first|second|next|at last|suddenly),? )?(?:(?:the|my|our|his|her|their|a|some|this|that) )?(?:[a-z’'-]+ ){1,4}?(?:${DOES})\\b`, 'i').test(last);
}
const sentenceAtEnd = line => line.split(/(?<=[.!?…][”"’')\]]*)\s+/).at(-1);

// The sentences of a text: { text, closed: has a mark at the end, quoted: the mark is inside talking marks }. A title and a name at the end are left out.
function sentencesOf(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean), ended = l => /[.!?…:][”"’')\]]*$/.test(l);
  if (lines.length > 1 && !ended(lines[0]) && wordsOf(lines[0]).length <= 8 && !/^[a-z]/.test(lines[1])) lines.shift();
  if (lines.length > 1 && !ended(lines.at(-1)) && wordsOf(lines.at(-1)).length <= 4 && ended(lines.at(-2))) lines.pop();
  const joined = lines.reduce((all, l) => { if (all.length && !ended(all.at(-1)) && !partEnds(all.at(-1), l, text)) all[all.length - 1] += ' ' + l; else all.push(l); return all; }, []), out = [];
  for (const line of joined) {
    let from = 0;
    for (const m of line.matchAll(/([.!?…]+)([”"’')\]]*)(\s+|$)/g)) {
      const before = line.slice(from, m.index), rest = line.slice(m.index + m[0].length), low = /^[a-z]/.test(rest), told = low ? new RegExp(`^(?:[\\p{L}’'-]+ ){0,3}(?:${SPEECH_WORDS})\\b`, 'u').test(rest) : new RegExp(`^(?:[\\p{L}’'-]+ ){1,2}(?:${SAYS})\\b`, 'u').test(rest);
      if (m[1] === '.' && (/\b(?:Mr|Mrs|Ms|Dr|St|vs|e\.g|i\.e|P\.S)$/.test(before) || /\bNo$/.test(before) && /^\d/.test(rest)
        || low && (/(?:^|[\s.])(?:\p{L}|[^aeiouy\W]{2,3}|etc|Co|Ave)$/iu.test(before)))) continue; // Mr. Hill, No. 7, 10 a.m. because, Elm Rd. near
      if (/(?:^|\s)\d+$/.test(before) && (low || /^\d+$/.test(before.trim()))) continue; // 1. in a list
      if (rest && (/^(?:…|\.{2,})$/.test(m[1]) && !/^[“"A-Z]/.test(rest) || m[2] && (low || told) || told && low && !m[1].endsWith('.'))) continue; // “Stop!” said Tom. Bang! went the door.
      out.push({ text: line.slice(from, m.index + m[1].length + m[2].length).trim(), closed: true, quoted: !!m[2] });
      from = m.index + m[0].length;
    }
    if (line.slice(from).trim()) out.push({ text: line.slice(from).trim(), closed: false, quoted: false });
  }
  return out.filter(s => wordsOf(s.text).length);
}
// A poem: short lines, most of them without a mark. Its lines need no full stops
const textLines = text => text.split('\n').map(l => l.trim()).filter(Boolean);
const isPoem = text => { const l = textLines(text); return l.length >= 4 && l.every(x => wordsOf(x).length <= 9) && l.filter(x => !/[.!?…][”"’']*$/.test(x)).length * 2 >= l.length; };
const SIGNED = /^(?:love|lots of love|from|written by|by|yours|your|with love|best wishes|thank you|thanks)\b/i;
const shorten = (text, most = 90) => text.length <= most ? text : text.slice(0, text.lastIndexOf(' ', most)) + ' …';
const firstWord = s => plainWord(wordsOf(s.text)[0]);
// Talk is not counted: what somebody says may be as short, long or strange as it likes
const noTalk = text => text.replace(/“[^”]*”|"[^"]*"/g, ' ');

// ---------- Verbs, apostrophes and sentences that run on ----------
// Every rule only knows a few patterns that are never right: [name, pattern, words that can make it right when they stand before it, what to look at, how to mend it]. m: what was found
const BEFORE = '(?:^|[,;] |\\b(?:and|because|so|when|then|if) )';
const PERFECT = /\b(?:have|has|had|having|word|words)\b|[’'](?:ve|d)\b|n[’']t\b/i, HELPERS = /\b(?:do|does|did|will|would|can|could|should|shall|may|might|must|word|words)\b|n[’']t\b/i; // before “we seen” or “he have” these can make it right
const PEOPLE = 'dog|cat|rabbit|bird|hamster|horse|mum|dad|brother|sister|friend|teacher|nan|pop|boy|girl|cousin|neighbour|dragon|wombat|pirate|giant|king', BELONGS = 'tail|tails|collar|kennel|basket|birthday|bedroom|car|hat|ears|eyes|legs|teeth|whiskers|fur|tummy|bone|bones|paws|food';
const VERB = 'is|are|was|were|has|had|have|likes?|liked|loves?|loved|wants?|wanted|eats?|ate|runs?|ran|goes|went|got|gets?|plays?|played|jumps?|jumped|can|will|looks?|looked|sleeps?|slept|barks?|barked|makes?|made|took|fell|chases?|chased|lives?|lived|needs?|needed|swims?|swam|found|saw|cried|laughed|smells?|smelled|digs?|dug|came|comes?';
const STRONG_WORDS = 'crept|raced|whispered|tiptoed|leapt|grabbed|stomped|dashed|slithered|zoomed|crawled|gobbled|yelled|screamed|sprinted|galloped|wobbled|tumbled|splashed|crashed|exploded|sneaked|snuck|glared|giggled|roared|howled|squeaked|bounced|climbed|chased|shivered|trembled|gulped|swooped|scrambled|peeked|peered|rushed|smashed|sparkled|stumbled|vanished|whizzed|growled|groaned|gasped|scampered|squeezed|twirled|munched';
const THINGS = 'dog|cat|rabbit|bird|hamster|horse|mum|dad|brother|sister|friend|teacher|nan|boy|girl|cousin|neighbour|dragon|baby|house|ball|car|tree|book|king|man|woman|monster|robot|snail|goat|frog|wombat|kangaroo|koala|possum|emu|lion|tiger|snake|shark|bear|pig|duck|mouse|spider|giant|pirate|witch|wizard|alien|turtle|crab|magpie', MANY = 'dogs|cats|rabbits|birds|horses|brothers|sisters|friends|teachers|boys|girls|kids|children|people|trees|books|monsters|robots|snails|goats|frogs|balls|cars|houses';
const BASE = 'sleep|eat|run|play|jump|like|love|want|go|live|look|make|need|swim|bark|chase|say|take|get|give|sit|smell|help|walk|sing|cry|dig|climb|hide|know|think';
const ALL_BUT = /\b(?:all|every\w*|no one|nobody|nothing|none|any\w*)\b.*\bbut $/i, HELP_BUT = new RegExp(`${HELPERS.source}|${ALL_BUT.source}`, 'i'); // “All but the frog were asleep.”
const more1 = w => ({ mouse: 'mice', man: 'men', woman: 'women', baby: 'babies', witch: 'witches' })[w] ?? w + 's';
const START = '(?:^|\\b(?:because|but|so|when) )', ownDoes = v => v === 'cry' ? 'cries' : v === 'go' ? 'goes' : v + 's';
const PAST = { go: 'went', see: 'saw', run: 'ran', eat: 'ate', play: 'played', find: 'found', take: 'took', make: 'made', get: 'got', come: 'came', swim: 'swam', buy: 'bought', walk: 'walked', jump: 'jumped', look: 'looked', say: 'said', ride: 'rode', drive: 'drove', fall: 'fell', climb: 'climbed', give: 'gave', sit: 'sat', wake: 'woke', meet: 'met', visit: 'visited', watch: 'watched', build: 'built', catch: 'caught', drink: 'drank', fly: 'flew', open: 'opened', start: 'started', stay: 'stayed', cook: 'cooked', bake: 'baked', have: 'had', is: 'was', are: 'were', am: 'was', has: 'had', goes: 'went', does: 'did' };
const NOW_WORDS = Object.fromEntries(Object.entries(PAST).flatMap(([v, p]) => [[v, p], ...(/^(?:is|are|am|has|have|goes|does)$/.test(v) ? [] : [[v === 'fly' ? 'flies' : v === 'go' ? 'goes' : v + (/(?:ch|sh|s)$/.test(v) ? 'es' : 's'), p]])]));
const WAS = new RegExp(`\\b(?:${[...new Set(Object.values(PAST))].join('|')})\\b`, 'i');
const LONG_AGO = /^(?:yesterday|last (?:night|week|month|year|weekend|summer|winter|spring|autumn|(?:mon|tues|wednes|thurs|fri|satur|sun)day)|one (?:(?:sunny|rainy|windy|hot|cold|dark|stormy|quiet) )?(?:day|night|morning|afternoon)|once upon a time|a long time ago|(?:two|three|a few|some) (?:days|weeks|years) ago)\b/i;
// The place of a verb that should be in the past: [from, to, the verb], or null. Only right after I, we, he …, and not when the sentence tells what may happen or always happens
const NOT_PAST = /\b(?:will|would|could|can|might|may|must|should|want|hope|wish|if|every|always|usually|often|sometimes|never|now|today|still|when|whenever|each|like|love|a lot|did|didn[’']t|don[’']t|doesn[’']t|let|please|tomorrow|days)\b|[’']ll\b|\?$/i;
function notPast(t) {
  const m = /^((?:[^,.]*?,? ?)??)\b(I|we|he|she|they|it|(?:my|our|the) [a-z]+) (?:all |both |then |also )?([a-z]+)\b/i.exec(t);
  const verb = m?.[3].toLowerCase();
  if (!m || !Object.hasOwn(NOW_WORDS, verb)) return null;
  if (/ /.test(m[2]) && !new RegExp(` (?:${THINGS}|${MANY})$`, 'i').test(m[2])) return null; // “the bus stop”, “the play is”: not sure what is what
  return { verb, who: m[2], at: m.index + m[0].length - verb.length, past: verb === 'are' || verb === 'is' && /^they|^we/i.test(m[2]) ? 'were' : NOW_WORDS[verb] };
}
// A new sentence that begins without a stop: “… with my dad we played …”. How often, and the first place. A word before it that can go on with “we played” (that, when, think, the thing we …) does not count
const GOES_ON = /^(?:and|but|or|so|yet|because|becuase|cause|when|whenever|if|as|after|before|since|until|till|although|though|even|unless|that|which|who|whom|what|where|why|how|once|than|like|while|wherever|whether|except|whatever|now|maybe|perhaps|sometimes|then|time|day|way|place|thing|things|one|ones|first|last|everything|all|anything|something|nothing|everyone|only|just|reason|moment|minute|night|morning|think|thinks|thought|know|knows|knew|say|says|said|hope|hoped|wish|wished|believe|guess|guessed|bet|see|saw|feel|felt|sure|glad|sorry|sad|happy|afraid|scared|told|tell|find|found|show|showed|imagine|pretend|pretended|dream|dreamed|dreamt|decided|noticed|remember|remembered|forgot|heard|hear|not|never|always|is|are|was|were|am|do|does|did|can|could|will|would|shall|should|may|might|must|had|has|have|the|a|an|my|your|his|her|our|their|its|to|of|in|on|at|with|for|from|by|about|into|or|best|most|more|much|many|every|each|no|yes|nor|neither|both|lots|i|we|he|she|they|it|you)$/i;
// The part before it has to be a whole sentence, with a verb: “After lunch we played” is one sentence.
const DOES = `(?:${VERB}|${STRONG_WORDS}|said|thought|did|put|gave|told|heard|climbed|walked|opened|started|tried|helped|am|play|love|don[’']t|didn[’']t|couldn[’']t|can[’']t)`;
const JOINT = new RegExp(`([A-Za-z’']+) ((?:then |also |so )?(?:we|he|she|they|I|i|it|there) ${DOES})\\b`, 'g'), CLAUSE = new RegExp(`\\b${DOES}\\b`, 'i');
function joints(text) {
  const t = noTalk(text), out = [];
  let from = 0; // where the part before it begins
  for (const m of t.matchAll(JOINT)) {
    const part = t.slice(from, m.index + m[1].length).split(/[,;:()–—] ?|\b(?:and|but|so|because|then|when|if) /i).at(-1);
    if (GOES_ON.test(m[1]) || !CLAUSE.test(part) || / (?:it|there) /.test(` ${m[2]} `) && /(?:ed|ing)$/.test(m[1])) continue;
    out.push({ before: m[1], next: m[2] }); from = m.index + m[1].length + 1;
  }
  return out;
}
// A small word, and then a new sentence with its capital letter, but no stop: “… with you Also they are cute.”
const NO_STOP = /(?<=^|[\s“"])(?!(?:and|but|so|because|or|when|if|that|then|while|as) )([a-z][a-z’']*) ((?:Also|Then|We|He|She|They|There|It|When|After|Next|This|Suddenly|Now)) (?=[a-z])/;
const TITLES = /\b(?:called|named|film|movie|book|song|game|show|poem|titled|word|words)\b/i;
const wroteNo = (bad, right, say, zh) => [m => `Look at “${bad(m)}”. ${say}`, m => `Write “${right(m)}”.`, m => `${zh}，写成 ${right(m)}`];
const OWN = 'dog|cat|house|car|room|bed|bag|hat|ball|name|birthday|rabbit|bike|garden|tent|boat|kitchen|classroom|lunch|homework|books?|pencils?|shoes?|coats?|toys?|friends?|teachers?|parents?|names?|bikes?|beds?|rooms?|balls?|houses?|hats?', HOW = 'big|small|hot|cold|loud|late|short|tall|scary|heavy|tired|hungry|scared|sad|noisy|dark|high|cute|funny|expensive|dangerous|slippery|hard|soft|easy|warm|fast|slow|quick|old|young|long|deep|sweet|bright|quiet|clean|dirty|full|empty|silly|bad';
const GOING = 'go|goes|going|went|walk|walks|walked|run|runs|ran|come|came|drive|drove|ride|rode|race|raced|back|talk|talked|get|got|next|listen|listened';
// big: bigger, biggest. For “most biggest” and “more bigger”
const BASES = 'big hot sad fast slow tall small short long loud old young new strong hard soft kind nice cold warm cool cute safe brave high low deep quick quiet clever great smart dark light rich poor thick thin sweet wet fat late happy funny scary silly pretty tasty easy heavy noisy angry hungry lucky lazy busy dirty early ugly smelly tiny yummy spooky crazy shiny steep bright wide tight tough neat fierce calm sticky fluffy hairy healthy greedy grumpy naughty muddy windy sunny'.split(' ');
const endingOn = end => BASES.map(w => /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'i' + end : /e$/.test(w) ? w + end.slice(1) : /^(?:big|hot|sad|wet|fat|thin)$/.test(w) ? w + w.at(-1) + end : w + end), ER = `${endingOn('er').join('|')}|better|worse|older`, EST = `${endingOn('est').join('|')}|best|worst`;
const ME_FROM = '(?:^(?:(?:And|Then|So|But|Today|Yesterday|One day|After that|After lunch|After school|Last \\w+|On \\w+),? )?|, (?:and|so|but|then) )', AND_ME = `went|go|are|were|was|is|like|love|play|played|ran|run|had|have|saw|got|made|make|want|wanted|built|found|walked|swam|ate|jumped|looked|took|did|climbed|tried|can|will|started|decided|bought|watched|came|raced|laughed|fell|rode|baked|drove|sat|wrote|sang|won|lost|gave|told|said|heard|held|put|[a-z]{2,}ed`, SOMEBODY = `(?:my|our) (?:(?:big|little|best|baby|older|younger) )?[a-z]+|[Mm]um|[Dd]ad|[Nn]an|[Pp]op|[A-Z][a-z]+`;
// One thing or more than one, and the verb behind it. The part has to begin right before these words, so “Mum let the dog play” and “fruit and milk help” say nothing
const FROM = '(?:^(?:(?:And|But|So|Also|Then|First|Second),? )?|\\b(?:because|but|so|when|if|think|believe) )', LIKE_THAT = `(?:${BASES.join('|')}|little|best|baby|fresh|good|clean|healthy) `;
const NO_NUMBER = 'air|water|food|milk|fruit|exercise|sunshine|rain|music|reading|swimming|sport|money', ONES = `${THINGS}|pet|animal|child|sun|school|park|zoo|library|computer|phone|game|garden`;
const TO_WHOM = '(?= (?:us|you|me|them|him|it|people|kids|children|everyone|your|our|my|his|her|the|a|an|lots|more|some)\\b)', AFTER_VERB = `(?:(?:help|keep|give|need|make|love|get|bring|stop)${TO_WHOM}|like(?= to\\b)|(?<!school )play(?= with\\b)|need(?= to\\b)|(?:taste|smell|feel|look)(?= (?:good|nice|bad|yummy|great|happy|sad|safe|funny|like|so|very)\\b))`;
const WITH_S = 'likes|loves|wants|needs|goes|plays|eats|runs|makes|helps|looks|gets|comes|says|keeps|gives|lives|sleeps|sings|jumps|chases', noS = v => v === 'goes' ? 'go' : v.slice(0, -1), SOME = `${MANY}|pets|animals|parents|ducks|snakes|bees|flowers|plants|pirates|dragons`;
const FIRST_NAMES = 'Mum|Dad|Nan|Pop|Grandma|Grandpa|Ben|Tom|Sam|Max|Emma|Jack|Grace|Ruby', ONE_OF_TWO = `(?:${FIRST_NAMES}|(?:[Mm]y|[Tt]he|[Oo]ur) (?:${THINGS}))`, FOR_MORE = { was: 'were', is: 'are', has: 'have' }, FOR_ONE = { were: 'was', are: 'is', have: 'has' };
const NOW_OR_PAST = right => `Is it now? Write “${right}”. Is it the past? Use the past word, like went or played.`, SOUND = m => `Look at “${m[1]} ${m[2]}”. Does that sound right?`;
const PATTERNS = [
  ['agree', new RegExp(`${FROM}((?:(?:the|my|our|your|some|this) )?(?:${LIKE_THAT})?(?:${NO_NUMBER})) (${AFTER_VERB})`, 'i'), ALL_BUT, SOUND, m => NOW_OR_PAST(`${m[1]} ${ownDoes(m[2].toLowerCase())}`), m => `${m[1]} 算一样东西，动词要加 s，写成 ${m[1]} ${ownDoes(m[2].toLowerCase())}（说过去的事要用过去式）`],
  ['agree', new RegExp(`${FROM}((?:the|my|our|his|her|your|their|this|that|a|an) (?:${LIKE_THAT})?(?:${ONES})) (${AFTER_VERB})`, 'i'), ALL_BUT, SOUND, m => NOW_OR_PAST(`${m[1]} ${ownDoes(m[2].toLowerCase())}`), m => `只有一个，动词要加 s，写成 ${m[1]} ${ownDoes(m[2].toLowerCase())}（说过去的事要用过去式）`],
  ['agree', new RegExp(`(?:^|[,;] |\\b(?:and|because|but|so|when|if|then|think|that) )(I|we|they|you) (${WITH_S})\\b`, 'i'), null, SOUND, m => `Write “${m[1]} ${noS(m[2].toLowerCase())}”.`, m => `${m[1]} 后面的动词不加 s，写成 ${m[1]} ${noS(m[2].toLowerCase())}`],
  ['agree', new RegExp(`${FROM}((?:(?:the|my|our|his|her|your|their|these|those|some|many|most) )?(?:${LIKE_THAT})?(?:${SOME})) ((?:likes|loves|wants|goes|eats|gets|says|gives|makes|sings|comes|keeps)\\b|(?:${WITH_S})(?=[.!]|$| (?:us|you|me|them|him|it|people|kids|everyone|your|our|my|his|her|the|a|an|lots|more|some|to|with|in|on|at|up|down|fast|time|very|so)\\b))`, 'i'), ALL_BUT, SOUND, m => `For more than one, write “${m[1]} ${noS(m[2].toLowerCase())}”.`, m => `不止一个，动词不加 s，写成 ${m[1]} ${noS(m[2].toLowerCase())}`],
  ['agree', new RegExp(`${FROM}((?:${LIKE_THAT})?(?:${SOME})) (is|was|has)(?= (?:very |so |really |too )?(?:${BASES.join('|')}|fun|good|bad|clever|better|tired|fluffy|been|got|lots|four|two)\\b)`, 'i'), ALL_BUT, m => `Look at “${m[1]} ${m[2]}”. Is it one or more than one?`, m => `For more than one, write “${m[1]} ${FOR_MORE[m[2].toLowerCase()]}”.`, m => `不止一个，后面用 ${FOR_MORE[m[2].toLowerCase()]}，写成 ${m[1]} ${FOR_MORE[m[2].toLowerCase()]}`],
  ['verb', new RegExp(`${FROM}(${ONE_OF_TWO} and (?:${ONE_OF_TWO}|I)) (was|is|has)\\b(?! (?:my|our|a|an|the|by)\\b)`), ALL_BUT, m => `Look at “${m[1]} ${m[2]}”. Is it one or more than one?`, m => `For two, write “${m[1]} ${FOR_MORE[m[2]]}”.`, m => `说的是两个，后面用 ${FOR_MORE[m[2]]}，写成 ${m[1]} ${FOR_MORE[m[2]]}`],
  ['agree', new RegExp(`(?<!\\b(?:over|in|out|up|down|from|near) )\\b(there) (was|is) (?=(?:two|three|four|five|six|seven|eight|nine|ten|many|some|lots of|a lot of|[2-9]) (?:${LIKE_THAT})?(?:${SOME})\\b(?![’'-]))`, 'i'), null, m => `Look at “${m[1]} ${m[2]}”. Is it one or more than one?`, m => `For more than one, write “${m[1]} ${FOR_MORE[m[2].toLowerCase()]}”.`, m => `不止一个，写成 ${m[1]} ${FOR_MORE[m[2].toLowerCase()]}`],
  ['agree', new RegExp(`${FROM}(everyone|everybody|nobody|somebody|someone) (were|are|have)\\b(?! (?:you|we|they)\\b)`, 'i'), ALL_BUT, SOUND, m => `Write “${m[1]} ${FOR_ONE[m[2].toLowerCase()]}”.`, m => `${m[1]} 后面当一个人算，写成 ${m[1]} ${FOR_ONE[m[2].toLowerCase()]}`],
  ['agree', new RegExp(`(?:^|[,;] |\\b(?:and|because|but|so|when|if|think|that) )(he|she|it|(?:my|the|our|his|her|your) (?:${ONES})) (don[’']t)(?![\\p{L}])`, 'iu'), null, SOUND, m => `Write “${m[1]} doesn’t”.`, m => `${m[1]} 后面用 doesn’t，写成 ${m[1]} doesn’t`],
  ['agree', /\b(don[’']t|doesn[’']t|didn[’']t) (has)\b/i, null, SOUND, m => `Write “${m[1]} have”.`, m => `${m[1]} 后面用 have，写成 ${m[1]} have`],
  ['agree', /(?:^|[,;] |\b(?:and|because|but|so|when|if|think|that) )(I|we|they|you) (doesn[’']t)(?![\p{L}])/iu, null, SOUND, m => `Write “${m[1]} don’t”.`, m => `${m[1]} 后面用 don’t，写成 ${m[1]} don’t`],
  ['most', new RegExp(`\\b(?:the|my|our|his|her|their) (most) (${EST})\\b`, 'i'), null, m => `Look at “${m[1]} ${m[2]}”. Is there one word too many?`, m => `“${m[2]}” is enough. Take “most” away.`, m => `-est 已经是「最」，去掉 most，写成 ${m[2]}`],
  ['more', new RegExp(`\\b(more) (${ER})(?= than\\b| now\\b| because\\b| every day\\b|[.!?]|$)`, 'i'), /\b(?:no|any|some|once|many|there (?:is|are|was|were)|need|needs|want|wants|have|has|had) $/i, m => `Look at “${m[1]} ${m[2]}”. Is there one word too many?`, m => `“${m[2]}” is enough. Take “more” away.`, m => `-er 已经是「更」，去掉 more，写成 ${m[2]}`],
  ['me', new RegExp(`${ME_FROM}((?:[Mm]y|[Oo]ur) (?:(?:big|little|best|baby|older|younger) )?[a-z]+|[Mm]um|[Dd]ad|[Nn]an|[Pp]op|[A-Z][a-z]+) and me (${AND_ME})\\b`), null, m => `Take “${m[1]} and” away and read it. Does “me ${m[2]}” sound right?`, m => `Write “${m[1]} and I ${m[2]}”.`, m => `做事的人用 I，不用 me，写成 ${m[1]} and I`],
  ['me', new RegExp(`${ME_FROM}([Mm]e) and (${SOMEBODY}|(?!(?:him|her|them|you|then|the|a)\\b)[a-z]+) (${AND_ME})\\b`), null, m => `Take “and ${m[2]}” away and read it. Does “me ${m[3]}” sound right?`, m => `Write “${m[2][0].toUpperCase() + m[2].slice(1)} and I ${m[3]}”.`, m => `做事的人用 I，不用 me，写成 ${m[2]} and I`],
  ['haveof', /\b(could|should|would|might|must) of (went|ran|ate|fell|took|saw|came|gave|did|wrote|drove|flew|swam|broke|played|tried|helped|asked|stayed|run|left|found|lost|bought|fallen|kept|given|hurt|sat|thought|brought|[a-z]{2,}ed)\b/i, null, ...wroteNo(m => m[0], m => `${m[1]} have ${({ went: 'gone', ran: 'run', ate: 'eaten', fell: 'fallen', took: 'taken', saw: 'seen', came: 'come', gave: 'given', did: 'done', wrote: 'written', drove: 'driven', flew: 'flown', swam: 'swum', broke: 'broken' })[m[2].toLowerCase()] ?? m[2]}`, 'Of is not right here.', '听起来像 of，其实是 have')],
  ['there', new RegExp(`(?<!\\b(?:is|are|was|were|over|out|in|up|down) )\\b(there) (dogs?|cats?|houses?|cars?|bags?|hats?|balls?|rabbits?|bikes?|gardens?|tents?|boats?|kitchens?|classrooms?|birthdays?|books?|pencils?|shoes?|coats?|toys?|friends?|teachers?|parents?|names?|beds?|rooms?)\\b(?![’'-])`, 'i'), null, ...wroteNo(m => m[0], m => `${m[1][0] === 'T' ? 'Their' : 'their'} ${m[2]}`, 'Does it belong to them?', 'there 是「那里」，这里要说「他们的」')],
  ['there', new RegExp(`\\b(they[’']re) (${OWN})\\b(?![’'-])`, 'i'), null, ...wroteNo(m => m[0], m => `${m[1][0] === 'T' ? 'Their' : 'their'} ${m[2]}`, 'Does it belong to them?', 'they’re 是 they are，这里要说「他们的」')],
  ['to', new RegExp(`\\b(?:is|are|was|were|am|it[’']s|[’']re|I[’']m|he[’']s|she[’']s|felt|feels) (to) (${HOW})\\b(?![’'-])`, 'i'), null, ...wroteNo(m => `to ${m[2]}`, m => `too ${m[2]}`, 'Do you mean “more than we want”?', 'to 是「到、去」，这里要说「太」')],
  ['to', new RegExp(`\\b(?:${GOING}) (too|two) (the|my|our|his|her|their|(?<=too )(?:school|bed|a))\\b`, 'i'), null, ...wroteNo(m => `${m[1]} ${m[2]}`, m => `to ${m[2]}`, 'There are three of them: to, too and two.', '这里要说「到、去」')],
  ['to', /\b(?:want|wants|wanted|need|needs|needed|tried|love|loves|loved|like|likes|liked|have|had|started) (too|two) (go|see|eat|be|get|make|do|buy|find|(?<=too )(?:play|swim|run|have|help|sleep|watch))\b/i, null, ...wroteNo(m => `${m[1]} ${m[2]}`, m => `to ${m[2]}`, 'There are three of them: to, too and two.', '动词前面用 to')],
  ['to', new RegExp(`\\b(?:have|has|had|saw|got) (to|too) (${MANY})\\b`, 'i'), null, ...wroteNo(m => `${m[1]} ${m[2]}`, m => `two ${m[2]}`, 'Is it the number 2?', '说数字 2 用 two')],
  ['your', /\b(your) ((?:going|trying|coming) to|a|an|the|my|not|so|too|always|never)\b/i, null, ...wroteNo(m => m[0], m => `${m[1][0] === 'Y' ? 'You' : 'you'}’re ${m[2]}`, 'Do you mean “you are”?', 'your 是「你的」，这里要说 you are')],
  ['your', /\b(your) welcome(?=[.!]|$)/i, null, ...wroteNo(m => m[0], m => `${m[1][0] === 'Y' ? 'You' : 'you'}’re welcome`, 'Do you mean “you are”?', 'your 是「你的」，这里要说 you are')],
  ['your', new RegExp(`\\b(you[’']re) (${OWN}|mum|dad|teacher|friend|turn|hair|face|shoes)\\b(?![’'-])`, 'i'), /\bif $/i, ...wroteNo(m => m[0], m => `${m[1][0] === 'Y' ? 'Your' : 'your'} ${m[2]}`, 'Does it belong to you?', 'you’re 是 you are，这里要说「你的」')],
  ['its', /\b(its) (so|not|too|because)\b/i, null, ...wroteNo(m => m[0], m => `${m[1][0] === 'I' ? 'It' : 'it'}’s ${m[2]}`, 'Do you mean “it is”?', 'its 是「它的」，这里要说 it is')],
  ['where', /\b(we|they) (where) (?=[a-z])/i, null, ...wroteNo(m => `${m[1]} ${m[2]}`, m => `${m[1]} were`, '“Where” is about a place.', 'where 是「哪里」，这里要用 were')],
  ['where', /^(were) (is|are|did|do|does|was|can|will) /i, null, ...wroteNo(m => `${m[1]} ${m[2]}`, m => `Where ${m[2]}`, 'Do you ask about a place?', 'were 是 are 的过去式，问地方用 where')],
  ['off', /\b(?:fell|jumped|hopped|climbed) (of) (the|my|his|her|our|it|a|their)\b/i, null, ...wroteNo(m => m[0], m => m[0].replace(/ of /i, ' off '), 'Do you hear “off”?', 'of 是「……的」，这里要说「离开、下来」')],
  ['off', /\b(?:got|get|getting) (of) (?:the|my|his|her|our|a|their) (bus|train|bike|swing|couch|bed|chair|boat|horse|slide|roof|plane|tram)\b/i, null, ...wroteNo(m => m[0], m => m[0].replace(/ of /i, ' off '), 'Do you hear “off”?', 'of 是「……的」，这里要说「离开、下来」')],
  ['off', /\b(?:lots|full|because|afraid|instead|kind|out|think) (off) (the|my|his|her|our|it|a|them|him|us|water|people|dogs|food|milk|sand|toys|books)\b/i, /\b(?:the|came|took|take|fell|broke) $/i, ...wroteNo(m => m[0], m => m[0].replace(/ off /i, ' of '), 'Do you hear “of”?', 'off 是「离开、下来」，这里用 of')],
  ['then', /(?:^|\band )(than) (?:I|we|he|she|they|it|the|my) [a-z]+/i, /\bthan\b/i, ...wroteNo(m => m[1], m => m[1][0] === 'T' ? 'Then' : 'then', 'Than compares two things.', 'than 用来比较，「然后」是 then')],
  ['than', /\b(rather) (then)\b/i, null, ...wroteNo(m => m[0], m => `${m[1]} than`, 'Than compares two things.', 'rather than 是「而不是」，then 是「然后」')],
  ['gone', /\b(have|has|had|having|haven[’']t|hasn[’']t|hadn[’']t|[’']ve) (went|saw|ate|did|took|came|ran|wrote|drank|swam|rang|began|broke|spoke|chose|drove|rode|gave|knew|threw|froze|stole|woke)\b/i, null, ...wroteNo(m => m[0], m => `${m[1]} ${({ went: 'gone', saw: 'seen', ate: 'eaten', did: 'done', took: 'taken', came: 'come', ran: 'run', wrote: 'written', drank: 'drunk', swam: 'swum', rang: 'rung', began: 'begun', broke: 'broken', spoke: 'spoken', chose: 'chosen', drove: 'driven', rode: 'ridden', gave: 'given', knew: 'known', threw: 'thrown', froze: 'frozen', stole: 'stolen', woke: 'woken' })[m[2].toLowerCase()]}`, 'Use the -en word after have, has or had.', 'have/has/had 后面用过去分词')],
  ['rode', /\b(I|we|he|she|they) (road) (our|my|his|her|their|the|a|to|on|down|home|bikes)\b/i, null, ...wroteNo(m => `${m[1]} ${m[2]}`, m => `${m[1]} rode`, 'A road is a street.', 'road 是「路」，「骑」的过去式是 rode')],
  ['many', new RegExp(`(?<!\\b(?:number|chapter|page|part) )\\b(two|three|four|five|six|seven|eight|nine|ten|many|[2-9]) (${THINGS})(?=[.,!?]|$| (?:and (?:a|one|two|three|my)|in|on|at|are|were|ran|sat|slept|can|had|live|lived|that|who|with|came|because|but|so|then|went|from|under|near)\\b)`, 'i'), null, m => `Look at “${m[1]} ${m[2]}”. Is it one or more than one?`, m => `Write “${m[1]} ${more1(m[2].toLowerCase())}”.`, m => `不止一个，名词要用复数，写成 ${m[1]} ${more1(m[2].toLowerCase())}`],
  ['agree', new RegExp(`${START}((?:the|my|our|his|her|your|this|that|a) (?:${THINGS})) (go|eat|want|need|say|come|get|see|make|take|think|know|live|run|sleep)(?= (?:to|in|on|at|a|an|the|my|his|her|it|up|down|home|away|under|over|into|out|fast|all|every)\\b|[.!]|$)`, 'i'), HELP_BUT, m => `Look at “${m[1]} ${m[2]}”. We write a different word here.`, m => `Is it now? Write “${m[1]} ${ownDoes(m[2].toLowerCase())}”. Is it the past? Write “${m[1]} ${PAST[m[2].toLowerCase()] ?? ({ want: 'wanted', need: 'needed', think: 'thought', know: 'knew', live: 'lived', sleep: 'slept' })[m[2].toLowerCase()]}”.`, m => `只有一个，动词要加 s，写成 ${m[1]} ${ownDoes(m[2].toLowerCase())}（说过去的事要用过去式）`],
  ['know', /(?<!\b(?:has|have|had|is|are|was|were|there[’']?s) )\b(I|we|they) no (that|how|what|why|where|who|it|him|her|you|the answer|the way)\b/i, null, m => `Look at “${m[1]} no”. No is the opposite of yes.`, m => `Write “${m[1]} know”.`, m => `no 是「不」，这里要说「知道」，写成 ${m[1]} know`],
  ['theyre', /(?:^|\b(?:because|but|so|when|and) )(there|their) ((?:going|trying|coming) to)\b(?!.*\b(?:was|were|is|made)\b)/i, null, m => `Look at “${m[1]} ${m[2]}”. Do you mean “they are”?`, m => `Write “${/^T/.test(m[1]) ? 'They' : 'they'}’re ${m[2]}”.`, m => `${m[1]} 是${/^there$/i.test(m[1]) ? '「那里」' : '「他们的」'}，这里要说 they are，写成 ${/^T/.test(m[1]) ? 'They' : 'they'}’re ${m[2]}`],
  ['than', /\b(?:is|are|was|were|am|it[’']s|[’']re|I[’']m) (?:much |a lot |even |way |far )?(better|worse|bigger|smaller|taller|shorter|faster|slower|older|younger|stronger|louder|quieter|funnier|happier|nicer|cooler|hotter|colder|heavier|longer|more \w+) (then) (?:me|him|them|us|mine|yours|ever|[a-z]+ing(?: [a-z]+){0,3}|(?:(?:my|your|his|our|their|a|an|any|all|the) )(?!\w+(?:ed|ly)\b)(?!(?:end|day|next|other)\b)[a-z]+|(?!(?:was|is|this|always|has|does|its|yes|stops|slows|drops|starts|ends|goes|comes|falls|sometimes|perhaps|afterwards)\b)[a-z]+s)(?=[.!?]|$| because)/i, null, m => `Look at “${m[1]} then”. Then tells us when.`, m => `Write “${m[1]} than”. We use than to compare two things.`, m => `比较两样东西用 than，then 是「然后」，写成 ${m[1]} than`],
  ['agree', new RegExp(`${START}(he|she|it) (${BASE})\\b(?![’'-]| not\\b)`, 'i'), HELP_BUT, m => `Look at “${m[1]} ${m[2]}”. We write a different word here.`, m => `Is it now? Write “${m[1]} ${ownDoes(m[2].toLowerCase())}”. Is it the past? Use the past word, like went or played.`, m => `说现在的事，${m[1].toLowerCase()} 后面的动词要加 s，写成 ${m[1]} ${ownDoes(m[2].toLowerCase())}（说过去的事要用过去式）`],
  ['agree', new RegExp(`${START}((?:the|my|our|his|her|your|this|that) (?:${THINGS})) (are|were|have)\\b(?! been)`, 'i'), HELP_BUT, m => `Look at “${m[1]} ${m[2]}”. Is it one or more than one?`, m => `For one, write “${m[1]} ${({ are: 'is', were: 'was', have: 'has' })[m[2].toLowerCase()]}”.`, m => `只有一个，后面用 ${({ are: 'is', were: 'was', have: 'has' })[m[2].toLowerCase()]}，写成 ${m[1]} ${({ are: 'is', were: 'was', have: 'has' })[m[2].toLowerCase()]}`],
  ['agree', new RegExp(`${START}((?:the|my|our|his|her|your|these|those) (?:${MANY})) (is|was|has)\\b`, 'i'), ALL_BUT, m => `Look at “${m[1]} ${m[2]}”. Is it one or more than one?`, m => `For more than one, write “${m[1]} ${({ is: 'are', was: 'were', has: 'have' })[m[2].toLowerCase()]}”.`, m => `不止一个，后面用 ${({ is: 'are', was: 'were', has: 'have' })[m[2].toLowerCase()]}，写成 ${m[1]} ${({ is: 'are', was: 'were', has: 'have' })[m[2].toLowerCase()]}`],
  ['agree', new RegExp(`${START}(I|he|she|it) (were)\\b`, 'i'), ALL_BUT, m => `Look at “${m[1]} were”. We write a different word here.`, m => `Write “${m[1]} was”.`, m => `${m[1]} 后面用 was，不用 were，写成 ${m[1]} was`],
  ['verb', new RegExp(`\\b(I|we|he|she|they) (seen|done)\\b`, 'i'), PERFECT, m => `Look at “${m[1]} ${m[2]}”. We write a different word here.`, m => `Write “${m[1]} ${m[2].toLowerCase() === 'seen' ? 'saw' : 'did'}”.`, m => `seen 和 done 不能单独说过去的事，写成 ${m[1]} ${m[2].toLowerCase() === 'seen' ? 'saw' : 'did'}`],
  ['verb', new RegExp(`(?:^|[,;] |\\b(?:and|because|so|when|then|if|but|that|think|thought|while|after|before|until|where) )(we|they) was\\b`, 'i'), null, m => `Look at “${m[1]} was”. We write a different word here.`, m => `Write “${m[1]} were”.`, m => `${m[1]} 后面用 were，不用 was，写成 ${m[1]} were`],
  ['verb', new RegExp(`(?:^|\\b(?:because|when|if|so) )(you) was\\b`, 'i'), null, m => `Look at “${m[1]} was”. We write a different word here.`, m => `Write “${m[1]} were”.`, m => `${m[1]} 后面用 were，不用 was，写成 ${m[1]} were`],
  ['verb', new RegExp(`${BEFORE}(he|she) have\\b`, 'i'), HELPERS, m => `Look again. “${m[1]}” and “have” do not go together.`, m => `Write “${m[1]} has”.`, m => `${m[1]} 后面用 has，不用 have，写成 ${m[1]} has`],
  ['verb', new RegExp(`(?:^|\\b(?:because|so|when|but) )(I|we|they) has\\b`, 'i'), HELPERS, m => `Look again. “${m[1]}” and “has” do not go together.`, m => `Write “${m[1]} have”.`, m => `${m[1]} 后面用 have，不用 has，写成 ${m[1]} have`],
  ['were', /(?:^|\b(?:because|so) )(were) (?!(?:king|ring|string|thing|nothing|something|anything|everything|wing|spring|morning|evening)\b)([a-z]+ing)\b(?!.*\?)/i, null, m => `Look at “${m[1]}”. Do you mean “we are” or “we were”?`, m => `Is it now? Write ${m[1][0] === 'W' ? 'We' : 'we'}’re. Is it the past? Write ${m[1][0] === 'W' ? 'We' : 'we'} were.`, m => `少了 we 或撇号：说现在写成 ${m[1][0] === 'W' ? 'We' : 'we'}’re，说过去写成 ${m[1][0] === 'W' ? 'We' : 'we'} were`],
  ['its', /\b(its) (?:raining|snowing|pouring|getting|going|trying|coming|been|a|an|the|my|your|his|her|our|their|me|you|only a)\b/i, null, m => `Look at “${m[1]}”. Do you mean “it ${/been$/.test(m[0]) ? 'has' : 'is'}”?`, m => `Write ${m[1][0] === 'I' ? 'It' : 'it'}’s. The ’ is an apostrophe.`, m => `its 是「它的」，这里要说 it ${/been$/.test(m[0]) ? 'has' : 'is'}，写成 ${m[1][0] === 'I' ? 'It' : 'it'}’s`],
  ['its', /^(Its) (?:hot|cold|fun|good|great|big|nice|scary|yummy|funny|cool|sad|easy|hard|wet|dark)(?:[.!]|$| (?:today|outside|here|now|to|for|because|when)\b)/, null, () => 'Look at “Its”. Do you mean “it is”?', () => 'Write It’s. The ’ is an apostrophe.', () => 'its 是「它的」，这里要说 it is，写成 It’s'],
  ['itis', /\b(?:wagged|wags|lost|hurt|opened|shook|licked|chased|in|on|with|under|from|of|to|by|behind|over|into|inside) (it[’']s) (?:tail|tails|paws?|nose|mouth|ears?|eyes?|legs?|wings?|head|feet|teeth|claws|fur|beak|neck|back|tongue|owner|name|nest|bed|cage|bowl|own)\b/i, null, () => '“It’s” is short for “it is” or “it has”. Does that fit here?', () => 'When something belongs to it, write its, with no apostrophe.', () => 'it’s 是 it is 的缩写，这里要说「它的」，写成 its，不要撇号'],
  ['owner', new RegExp(`(?<!\\b(?:gave|give|gives|giving|bought|buy|made|make|got|get|sewed|drew|draw|painted|sent|feed|fed) )\\b(?:my|his|her|our|your|their|the|a) (${PEOPLE})s (${BELONGS})\\b(?! (?:the|a|an|my|him|her|them|us|me|each|every|pool|at|with|their|his|our|your)\\b)`, 'i'), null, m => `Whose ${m[2]} ${/s$|teeth/.test(m[2]) ? 'are they' : 'is it'}? What is missing in “${m[1]}s”?`, m => `Write ${m[1]}’s, with an apostrophe.${/^(?:tail|collar|birthday|hat|tummy)$/.test(m[2]) ? '' : ` Are there two or more ${m[1]}s? Then write ${m[1]}s’.`}`, m => `说「谁的」要加撇号，写成 ${m[1]}’s ${m[2]}${/^(?:tail|collar|birthday|hat|tummy)$/.test(m[2]) ? '' : `（不止一个时写 ${m[1]}s’ ${m[2]}）`}`],
];
// The end of one sentence and the start of the next with only a comma. A joining word before the second part: it says nothing
const JOINERS = /\b(?:and|but|or|nor|so|yet|because|when|whenever|if|while|as|after|before|since|until|till|although|though|even|unless|that|which|who|whose|what|where|whether|why|how|once|than|like a|let)\b|[“”":;?()–—…]/i;
function splice(text) {
  if (/\b(?:and|but|or)\b|[“”":;?()–—…]/i.test(text)) return null; // also a list of three, or talk
  const parts = text.split(', '), verb = new RegExp(`^(?:I|he|she|it|we|they) (?:${VERB}|${STRONG_WORDS}) \\S+`, 'i');
  if (parts.length < 2 || !new RegExp(`^(?:I|he|she|it|we|they|(?:my|the|our|his|her|a) [a-z]+|[A-Z][a-z]+) (?:${VERB}) \\S+`, 'i').test(parts[0])) return null;
  const i = parts.findIndex((x, i) => i && verb.test(x));
  return i > 0 && !JOINERS.test([...parts.slice(0, i), verb.exec(parts[i])[0]].join(', ')) ? { before: parts[i - 1].split(' ').at(-1), next: parts[i] } : null;
}
// Many parts on one string of “and”
// More than two, and three parts that could each be a sentence, or two with somebody new in them. A list, or “We ran and jumped and laughed”, says nothing. Two people at the beginning are one “we”
const AND_WHO = new RegExp(`\\band (?:then |so )?(?:I|we|he|she|it|they|there|(?:the|my|our|his|her|their|a) [a-z]+|${FIRST_NAMES}) (?:${DOES}|[a-z]{2,}ed)\\b`, 'g'), AND_DID = new RegExp(`\\band (?:then )?(?:${DOES}|[a-z]{2,}ed) (?!and\\b)[a-z]`, 'g');
const andParts = t => { const s = t.replace(new RegExp(`^(?:${ONE_OF_TWO},? and )+(?:${ONE_OF_TWO}|I)\\b`), 'We'), who = (s.match(AND_WHO) ?? []).length; return who > 1 || who + (s.match(AND_DID) ?? []).length > 2; };
const manyAnds = text => { const t = noTalk(text), n = (t.match(/\band\b/gi) ?? []).length; return !t.includes(':') && (n === 3 && andParts(t) || n >= 4 && (t.match(/\band (?:then |so )?(?:I|we|he|she|it|they|my|the|a|then)\b/gi) ?? []).length >= 3) ? n : 0; };

// Everything that is surely wrong or surely worth a look, the most important first: { key, quote, say, help }. say: two short sentences or fewer. help: behind the button Show me.
// zh: one line for grown-ups, what is wrong, why and how to write it. Only what is surely wrong has one. places: [from, to] in the text, every time it is there
function fixesOf(text, { least = 3, ask = '' } = {}) {
  const all = sentencesOf(text), out = [], words = wordsOf(text), poem = isPoem(text), lastLine = textLines(text).at(-1) ?? '', add = (key, quote, say, help, zh, from = -1, part = '') => {
    key = key.slice(0, 100);
    let f = out.find(f => f.key === key);
    if (!f) out.push(f = { key, quote: shorten(quote), say, help, ...(zh && { zh, places: [] }) });
    if (zh && from >= 0 && !f.places.some(x => x[0] === from)) f.places.push([from, from + part.length]);
  };
  let seen = 0; // where every sentence begins in the text. One that goes over two lines is not found
  for (const s of all) { s.from = text.indexOf(s.text, seen); if (s.from >= 0) seen = s.from + s.text.length; }
  const name = (w, from) => { const big = w.replace(/\b[a-z]/g, x => x.toUpperCase()); add(`name:${w}`, nearby(text, from), 'One name here needs a capital letter.', `Write it like this: ${big}.`, `人名、地名、星期、月份和节日的名字要大写，写成 ${big}`, from, w); };
  const inside = (s, part) => s.from < 0 ? -1 : text.indexOf(part, s.from);
  if (!all.length) return out;
  if (strangeWords(text)) add('read', '', 'I do not know many of these words. Read them out loud.', 'Are they names or special words? Then leave them. If not, check the spelling.');
  // Too little for what was asked
  if (!poem && (text.match(/[.!?]+/g) ?? []).length + textLines(text).length - 1 < least && words.length < least * 5) add('short', '', `Can you tell us more? ${ask}`, 'What happened next? Or why do you think so?');
  // Two sentences or more without any mark
  for (const s of all) { const n = wordsOf(noTalk(s.text)).length, ands = poem ? 0 : manyAnds(s.text); if (ands) add(`ands:${shorten(s.text, 40)}`, s.text, `You used “and” ${ands} times in one sentence. Can you make two sentences?`, 'Take out one “and” and put a full stop there. Begin the next word with a capital letter.'); else if (n > 45 && !poem && !s.text.includes(':')) add(`long:${shorten(s.text, 40)}`, s.text, `This part has ${n} words and no stop. Where does your voice stop?`, 'Put a full stop there. Then begin the next word with a capital letter.'); }
  if (!poem) for (const s of all) {
    const x = splice(s.text); if (!x) continue;
    const next = x.next.split(' ')[0], big = next[0].toUpperCase() + next.slice(1);
    add(`comma:${shorten(s.text, 40)}`, s.text, 'A comma cannot join two sentences. Where does your voice stop?', `Put a full stop after “${x.before}”. Then write “${big}”. Or keep the comma and add and, but or so.`, `逗号不能连接两个完整的句子，把 ${x.before} 后面的逗号改成句号，再写 ${big}`, inside(s, `${x.before}, ${x.next}`), `${x.before}, ${next}`);
  }
  // Sentences that run on without a stop: three new beginnings, or two in a long one, are more than chance. And a capital letter in the middle
  if (!poem) for (const s of all) {
    const clash = NO_STOP.exec(noTalk(s.text)), run = joints(s.text), n = wordsOf(noTalk(s.text)).length;
    if (clash && !TITLES.test(s.text)) add(`nostop:${clash[1]} ${clash[2]}`.toLowerCase(), s.text, `Look at “${clash[1]} ${clash[2]}”. Where does your voice stop?`, `Is “${clash[2]}” the start of a new sentence? Put a full stop after “${clash[1]}”. If not, use a small letter.`, `这里是两句话，中间少了句号，在 ${clash[1]} 后面加上 .`, inside(s, `${clash[1]} ${clash[2]}`), `${clash[1]} ${clash[2]}`);
    else if (run.length >= 3 || run.length === 2 && n >= 14) { const { before, next } = run[0], [w] = next.split(' '); add(`run:${shorten(s.text, 40)}`, s.text, 'There is more than one sentence here. Where does your voice stop?', `Try a full stop after “${before}”. Then write “${w[0].toUpperCase()}${w.slice(1)}”.`, `好几句连在一起，中间没有断开。比如在 ${before} 后面加句号，再写 ${w[0].toUpperCase()}${w.slice(1)}`, inside(s, `${before} ${next}`), `${before} ${next}`); }
  }
  // It happened in the past, but the verb says now. The first sentence with a word like “Yesterday” counts, and what comes “Then”. With one of these, the short ones between them count too
  const ago = all.findIndex(s => LONG_AGO.test(s.text) && !/[“”"]/.test(s.text));
  if (ago >= 0 && (!/^one /i.test(all[ago].text) || WAS.test(noTalk(text)))) { // “One day my dog is lost. I look for him.”: a whole story may be told like that
    const hits = all.slice(ago).map((s, i) => { const t = s.text, x = /[“”"]/.test(t) || NOT_PAST.test(t.replace(LONG_AGO, '')) ? null : notPast(t.replace(LONG_AGO, x => 'x'.repeat(x.length))); return x && { s, ...x, sure: !i || /^(?:then|next|after that|suddenly|at last|first)\b/i.test(t) }; }).filter(Boolean);
    if (hits.some(h => h.sure)) for (const h of hits) add(`past:${h.verb}`, h.s.text, `When did this happen? Look at “${h.verb}”.`, `If it is over now, write “${h.past}”. If it is still true, leave it.`, `说的是过去的事，动词要用过去式，写成 ${h.past}`, h.s.from < 0 ? -1 : h.s.from + h.at, h.verb);
  }
  // A small letter at the beginning
  all.forEach((s, i) => {
    const first = wordsOf(s.text)[0], before = all[i - 1];
    if (!/^[a-z]/.test(s.text) || /^[a-z][A-Z]/.test(s.text) || before && (before.quoted || !before.text.endsWith('.') || /…$|\.\.$/.test(before.text) || wordsOf(before.text).length <= 2 || firstWord(before) === plainWord(first))) return;
    add(`capital:${shorten(s.text, 40)}`, s.text, 'Look at the first letter of this sentence.', `A sentence begins with a capital letter: ${first[0].toUpperCase() + first.slice(1)}.`, `句子的第一个字母要大写，写成 ${first[0].toUpperCase() + first.slice(1)}`, s.from, first);
  });
  const end = text.trim();
  const last = all.at(-1);
  if (/[\p{L}\p{N},]$/u.test(end) && end.endsWith(last.text) && !poem && !/(?:the end|to be continued)$/i.test(end) && !SIGNED.test(lastLine) && !SIGNED.test(last.text) && !/^(?:\d+[.)]|[-•*])/.test(lastLine)) add('end', last.text.split(' ').slice(-8).join(' '), 'Look at the end of your last sentence.', 'It needs a mark: . or ? or !', '最后一句没有句末标点，在最后加上 . 或 ? 或 !', end.lastIndexOf(wordsOf(last.text).at(-1)) + text.indexOf(end), wordsOf(last.text).at(-1));
  // The last sentence of every other part. Not only that of the whole text
  if (!poem) all.slice(0, -1).forEach((s, i) => { if (!s.closed && all[i + 1].from > s.from && /\n/.test(text.slice(s.from + s.text.length, all[i + 1].from))) add(`end:${shorten(s.text, 40)}`, s.text.split(' ').slice(-8).join(' '), 'Look at the end of this part.', 'The last sentence needs a mark: . or ? or !', '这一段最后一句没有句末标点，加上 . 或 ? 或 !', s.from + s.text.lastIndexOf(wordsOf(s.text).at(-1)), wordsOf(s.text).at(-1)); });
  // i for I
  for (const small of text.matchAll(/(?:^|[\s“"])(i[’'](?:m|ll|ve|d)|i(?= (?:am|like|love|have|had|was|went|can|will|want|think|thought|saw|got|do|did|don[’']?t|could|would|should|said|ran|made|found|play|played|know|feel|felt|need|hope|wish|woke|took|put|ate|asked|told|looked|never|always|just|really|also)\b))(?=\s)/gu)) if (!/^i\b/.test(text)) add('i', nearby(text, small.index + small[0].length - small[1].length), 'One small word needs a capital letter here.', `The word I always has a capital letter: ${'I' + small[1].slice(1)}.`, 'I（我）在哪里都要大写', small.index + small[0].length - small[1].length, small[1]);
  // Spelling. A word alone in marks is meant to look like that
  for (const m of text.matchAll(/[A-Za-z]+(?:[’'][A-Za-z]+)*/g)) {
    const w = m[0], low = w.toLowerCase(), alone = /[“"'‘]/.test(text[m.index - 1] ?? '') && /[”"'’]/.test(text[m.index + w.length] ?? '');
    if (alone) continue;
    if (w !== low && !(w === w[0].toUpperCase() + low.slice(1) && all.some(s => s.text.replace(/^[“"']/, '').startsWith(w)))) continue;
    const right = TYPOS[low] && (w === low ? TYPOS[low] : TYPOS[low][0].toUpperCase() + TYPOS[low].slice(1)), american = ['color', 'colors', 'coloring', 'favorite'].includes(low);
    if (TYPOS[low] && !(w !== low && ['im', 'ive'].includes(low))) add(`typo:${low}`, nearby(text, m.index), american ? `One word here has the American spelling: ${w}` : TYPOS[low].includes('’') ? `Something is missing in this word: ${w}` : `One word here is not spelled right yet: ${w}`, american ? `In Australia we write ${TYPOS[low]}.` : `Write it like this: ${right}.`, american ? `这是美国的拼法，澳洲写成 ${right}` : low === 'alot' ? '这是两个词，写成 a lot' : TYPOS[low].includes('’') ? `缩写少了撇号，写成 ${right}` : `拼错了，写成 ${right}`, m.index, w);
    if (Object.hasOwn(NAMES_OF_DAYS, w) && text[m.index - 1] !== '.' && !out.some(f => f.key.startsWith('capital:') && f.places?.some(x => x[0] === m.index))) name(w, m.index);
  }
  for (const test of MAYBE_NAMES) for (const m of text.matchAll(test)) name(m[1], m.index + m[0].length - m[1].length);
  for (const m of text.matchAll(/\b(could|should|would|must|might) of (been|gone|done|had|made|won|got|seen|come|told|known|taken|eaten|said)\b/gi)) add(`of:${m[0].toLowerCase()}`, nearby(text, m.index), 'Read these words slowly. Which word is not right?', `We say “${m[1]} have ${m[2]}”.`, `听起来像 of，其实是 have，写成 ${m[1]} have ${m[2]}`, m.index, m[0]);
  for (const m of text.matchAll(/\btheir (is|are|was|were)(?= )/gi)) add(`their:${m[1]}`, nearby(text, m.index), 'Look at “their”. Does it mean “belongs to them” here?', `Write “${m[0][0] === 'T' ? 'There' : 'there'} ${m[1]}”.`, `their 是「他们的」，这里要说「有」，写成 there ${m[1]}`, m.index, `their ${m[1]}`);
  for (const m of text.matchAll(new RegExp(`(?<![\\p{L}’'-])a (${AFTER_A})(?![\\p{L}’'-])`, 'gu'))) add(`an:${m[1]}`, nearby(text, m.index), `Say “a ${m[1]}” out loud. Is it a or an?`, `Before a, e, i, o and u sounds we write an: an ${m[1]}.`, `${m[1]} 开头是元音，前面用 an，写成 an ${m[1]}`, m.index, m[0]);
  for (const s of all) for (const [name, test, unless, say, help, zh] of PATTERNS) {
    const t = noTalk(s.text), m = test.exec(t);
    if (m && !(name === 'agree' && / \p{Lu}/u.test(m[1])) && !(unless?.test(t.slice(0, m.index + m[0].indexOf(m[1]))))) add(`${name}:${m.slice(1).join(' ').toLowerCase()}`, s.text, say(m), help(m), zh(m), inside(s, m[0].trim()), m[0].trim());
  }
  for (const twice of text.matchAll(/(?<![\p{L}’'-])(the|a) \1(?![\p{L}’'-])/gu)) add(`twice:${twice[1]}`, nearby(text, twice.index), 'Read this slowly. Is there one word too many?', `“${twice[1]}” is there two times. Take one away.`, `${twice[1]} 多写了一个，去掉一个`, twice.index, twice[0]);
  for (const s of all) if (/^(?:Do|Did|Are|Have) you\b|^Why (?:do|does|did|is|are|don’t|don't|can’t|can't)\b/.test(s.text) && !(/^Why/.test(s.text) && /\S+ \S+ (?:is|was) /.test(s.text.slice(8))) && /[^.]\.$/.test(s.text) && !/[“”":;]/.test(s.text)) add(`ask:${shorten(s.text, 40)}`, s.text, 'Is this a question? Look at the mark at the end.', 'A question ends with a question mark: ?', '这是问句，句号要改成问号 ?', s.from < 0 ? -1 : s.from + s.text.lastIndexOf(wordsOf(s.text).at(-1)), `${wordsOf(s.text).at(-1)}.`);
  // From here on nothing is wrong. It could be better.
  const real = all.filter(s => wordsOf(s.text).length > 2).length;
  if (real >= 5 && words.length <= real * 7 && !saysWhy(text) && !/\b(because|but|so|when|if|while|until|although|after|before|since|as|that|which|who|then)\b/i.test(text)) add('join', '', 'I cannot find because, but, so or when in your writing.', 'Pick two short sentences and join them with one of these words.');
  const outside = all.map(s => ({ ...s, talk: /^[“"'‘]/.test(s.text) }));
  for (let i = 0; i + 2 < all.length; i++) {
    const three = outside.slice(i, i + 3), w = firstWord(three[0]);
    if (three.every(s => !s.talk && firstWord(s) === w && wordsOf(s.text).length >= 3)) { add(`same:${w}`, three.map(s => shorten(s.text, 34)).join(' / '), `Three sentences one after the other begin with “${wordsOf(three[0].text)[0]}”.`, 'Begin one of them in a new way. You could start with the time or the place.'); break; }
  }
  const mine = wordsOf(noTalk(text)).map(plainWord);
  for (const [w, ideas] of [['went', 'ran, crept, raced, climbed'], ['nice', 'kind, soft, tasty, sunny'], ['said', 'whispered, yelled, asked']]) { const n = mine.filter(x => x === w).length; if (n >= (w === 'said' ? 4 : 3)) add(`tired:${w}`, '', `You used “${w}” ${n} times.`, `Could one of them be a stronger word? Like: ${ideas}.`); }
  if (words.length >= 80 && all.length >= 6 && !text.trim().includes('\n')) add('para', '', 'Your writing is all in one part.', 'Find a new time, a new place or a new reason. Press return two times before it.');
  return out;
}
// What is surely wrong, for the page of the grown-ups, in the order of the text
const sureOf = text => fixesOf(text, { least: 0 }).filter(f => f.zh).sort((a, b) => (a.places[0]?.[0] ?? 1e9) - (b.places[0]?.[0] ?? 1e9));
// A few words around a place in the text
function nearby(text, at) {
  const line = text.slice(text.lastIndexOf('\n', at - 1) + 1).split('\n')[0], x = at - (text.lastIndexOf('\n', at - 1) + 1);
  let from = Math.max(0, x - 30), to = Math.min(line.length, x + 40);
  if (from) from = line.indexOf(' ', from) + 1;
  if (from > x) from = x;
  if (to < line.length) to = Math.max(line.lastIndexOf(' ', to), x + 1);
  return `${from ? '… ' : ''}${line.slice(from, to)}${to < line.length ? ' …' : ''}`;
}

// Is there anything in this sentence that the rules above can find? Then it is not held up as a good one
const COULD_BE = /^(?:read|short|join|same|tired|para)/; // these say what could be better, not what is wrong
const cleanSentence = s => s.closed && /^[“"'‘(]*(?:\p{Lu}|\d|i[A-Z])/u.test(s.text) && !/\bi\b/.test(s.text) && !fixesOf(s.text, { least: 0 }).some(f => !COULD_BE.test(f.key));
// What was done well: [{ quote, say }]. Only a sentence without a mistake that we can find, and only for a reason, a joining word or a clear detail.
// Is there no such sentence, then the list is empty and the page praises nothing
const SEEN = 'red|blue|green|yellow|purple|orange|pink|golden|silver|tiny|enormous|huge|gigantic|squeaky|sticky|slimy|fluffy|furry|muddy|soggy|crunchy|spiky|shiny|smelly|wobbly|prickly|icy|dusty|rusty|stripy|spotty|bumpy|slippery|creaky|wooden';
const WHO = 'I|we|he|she|it|they|you|the|my|our|his|her|their|there';
function praisesOf(text) {
  const all = sentencesOf(text), good = isPoem(text) ? [] : all.filter(s => !joints(s.text).length && wordsOf(s.text).length <= 30 && (s.text.match(/\band\b/gi) ?? []).length < 3 && cleanSentence(s)), out = [];
  const find = (test, say) => { for (const s of good) { const m = test.exec(s.text); if (m && !out.some(p => p.quote === shorten(s.text))) { out.push({ quote: shorten(s.text), say: typeof say === 'function' ? say(m) : say }); return; } } };
  if (!all.length || strangeWords(text)) return out;
  find(/\bfor example\b.{8,}/i, 'You gave an example. That helps us believe you.');
  find(/\S+ \S+ because (?!of )\S+ \S+/i, 'You used “because” to tell us why.');
  find(/\b(?:as (?:big|small|tall|loud|quiet|quick|fast|soft|hard|cold|hot|white|black|red|flat|slow|heavy|light|brave|shiny|bright|dark|round|thin|strong|tiny) as an? \w+)(?=[.,!?]|$| and | but )/i, m => `“${m[0]}” helps us imagine it.`);
  find(new RegExp(`(?<!\\b(?:a|an|the|my|his|her|our|their|very|is|was|were|are|got) )(?<![\\p{L}’'-])(?:${STRONG_WORDS})\\b`, 'u'), m => `“${m[0]}” is a strong word. It helps us imagine what happened.`);
  find(new RegExp(`^(?!.*\\b(?:sign|book|film|movie|song|called|note|label|like)\\b).*(?:[“"][^”"]*[,.!?][”"].*\\b(?:${SAYS})\\b|\\b(?:${SAYS}), [“"])`), 'You told us the words that somebody said.');
  find(new RegExp(`^(?:When|If) (?:${WHO}) [^,?]+, .*[.!]$|\\S+ \\S+ (?:when|if) (?:${WHO}) \\S+.*[.!]$`), m => `You used “${/\bwhen\b/i.test(m[0]) ? 'when' : 'if'}” to join two ideas.`);
  find(new RegExp(`\\S+ \\S+,? but (?:${WHO}) \\S+`), 'You used “but” to join two ideas.');
  find(new RegExp(`\\S+ \\S+, so (?:${WHO}) \\S+`), 'You used “so” to join two ideas.');
  find(new RegExp(`\\b(?:${SEEN}) (?!(?:and|or|but|so|to|in|on|at|for|when|because|with|like|then|than|now|too|one|ones)\\b)[a-z]{3,}\\b`), m => `“${m[0]}” helps us imagine it.`);
  return out;
}
// “because”, also when it is spelled wrong
const WHY_WORD = new RegExp(`\\b(?:because|${Object.keys(TYPOS).filter(w => TYPOS[w] === 'because').join('|')})\\b`, 'i'), saysWhy = text => WHY_WORD.exec(text)?.[0] ?? '';
// More than half of the words are not in any text of this website, not even with another ending. Then it is most likely not writing
let wordBook = null;
const knownWords = () => wordBook ??= new Set([...(JSON.stringify([WRITING_UNITS, DRILLS, WRITING_PAIRS, WRITING_MODELS, WORDS, SENTENCES, MORE_WORDS]) + ` ${SPEECH_WORDS} ${VERB} ${STRONG_WORDS} ${AFTER_A} ${PEOPLE} ${BELONGS} ${SEEN} ${THINGS} ${MANY}`).toLowerCase().matchAll(/[a-z]+/g)].map(m => m[0]).filter(w => w.length > 1).concat('a', 'i'));
// May the page say this word to the child again? Only when it is spelled right, and with its capital letter. Else ''
const quotable = w => { const low = plainWord(w); return Object.hasOwn(TYPOS, low) || !knownWords().has(low) ? '' : NAMES_OF_DAYS[low] ?? low; };
function strangeWords(text) {
  knownWords();
  const words = wordsOf(text).map((w, i) => i && /^\p{Lu}\p{Ll}/u.test(w) ? 'a' : plainWord(w).replace(/[’'].*$/, '')), known = w => wordBook.has(w) || Object.hasOwn(TYPOS, w) || /^\d+$/.test(w) || /(?:s|es|ed|ing|ly|er|est|y)$/.test(w) && ['s', 'es', 'ed', 'ing', 'ly', 'er', 'est', 'y'].some(e => w.endsWith(e) && [w.slice(0, -e.length), w.slice(0, -e.length) + 'e', w.slice(0, -e.length - 1)].some(x => x.length > 2 && wordBook.has(x)));
  return words.length >= 7 && words.filter(w => !known(w)).length * 2 > words.length;
}
// Only a few words, or the same ones again and again. A child who really wrote something is never stopped
const fewWords = text => new Set(wordsOf(text).map(plainWord)).size < 6;

// ---------- The table for grown-ups ----------
// Seven things that the national writing test also looks at, each in three steps, in our own words. of: what it looks like, in Chinese and as a line of English.
// best, good and next: what a grown-up can say to the child, when it is the best of the text at the third step, or at the second. drill: the little practice for it, by the kind of the next text
const TABLE_LEVELS = ['起步', '不错', '很好'];
const ASPECTS = [
  { id: 'ideas', name: '想法', drill: { opinion: 'example', story: 'detail' }, good: ['You have an idea, and I can follow it.', '你有自己的想法，我看得懂。'], best: ['Your ideas are great. I wanted to read more.', '你的想法很棒，我还想往下看。'], next: ['Next time, let’s tell the reader a bit more.', '下一篇，我们多讲一点细节或例子。'],
    opinion: ['看法后面有没有理由？理由有没有例子？', ['只说喜欢或不喜欢，没有理由', 'I like dogs. Dogs are good.'], ['有理由，但没有多讲', 'Dogs are good pets because they play with you.'], ['理由后面还有例子，能说服人', 'Dogs are good pets because they play with you. Ours plays ball with me until it is dark.']],
    story: ['有没有出一件麻烦事？读起来有没有画面？', ['一件接一件地记，没有麻烦事', 'We went to the park. We played. We went home.'], ['有麻烦事，但一下就过去了', 'We lost the ball. Then we found it.'], ['麻烦事清楚，写了怎么解决，有细节', 'The ball rolled into the drain. Sam lay on his tummy and hooked it with a stick.']] },
  { id: 'structure', name: '结构', drill: { opinion: 'close', story: 'close' }, good: ['I can find your beginning.', '我能找到你的开头。'], best: ['Your writing has a beginning, a middle and an end.', '你的文章有头、有中间、有结尾。'], next: ['Next time, let’s plan the beginning, the middle and the end.', '下一篇，我们先想好开头、中间和结尾。'],
    opinion: ['找一找：开头说看法，中间讲理由，最后有结尾。', ['想到哪写到哪，找不到开头和结尾', 'Dogs run fast. I have a hat. Dogs are fun.'], ['有看法和理由，但结尾突然停了', 'I think … First, … Also, …'], ['看法、理由、结尾都有', 'I think … First, … Also, … So please …']],
    story: ['找一找：谁和哪里，出了什么事，怎么办，最后怎样。', ['想到哪写到哪，看不出先后', 'He ran. There was a dragon. He had a dog.'], ['有开头和麻烦事，但结尾突然停了', 'One day … But then …'], ['开头、麻烦事、想办法、结尾都有', 'One day … But then … So he … At last …']] },
  { id: 'words', name: '用词', drill: { opinion: 'words', story: 'words' }, good: ['Some of your words are very clear.', '有几个词用得很具体。'], best: ['You used strong words.', '你用的词很有力。'], next: ['Next time, let’s swap one tired word.', '下一篇，我们换掉一个用腻了的词。'],
    both: ['看动词和形容词：是不是总用 went、said、nice、good？', ['总是那几个词', 'He went to the nice park. It was nice.'], ['有几个具体的词', 'He ran to the big green park.'], ['用词准，看得见、听得到', 'He raced to the park and splashed through the puddles.']] },
  { id: 'sentences', name: '句子', drill: { opinion: 'join', story: 'join' }, good: ['You joined some sentences well.', '有几句连得很好。'], best: ['Your sentences are good to read out loud.', '你的句子读起来很顺。'], next: ['Next time, let’s join two short sentences.', '下一篇，我们把两个短句连成一句。'],
    both: ['有没有用 because、but、so、when 连起来？长短一样吗？', ['都很短，或者用 and 一直连下去', 'I ran and I fell and I cried and I went home.'], ['有些句子连得好', 'I fell because I ran too fast.'], ['有长有短，开头也不一样', 'When the bell rang, I raced outside. Oh no! My hat was gone.']] },
  { id: 'paras', name: '分段', drill: { opinion: 'para', story: 'para' }, good: ['You made paragraphs.', '你分了段。'], best: ['I can see where every new part begins.', '每一段从哪里开始，看得很清楚。'], next: ['Next time, let’s begin a new paragraph for a new part.', '下一篇，换一个意思就另起一段。'],
    both: ['有没有分成几段？分的地方对不对？（¶ 表示另起一段）', ['从头到尾连在一起，或一句一行', 'We drove all day. We slept. The next day we swam.'], ['分了段，但有的地方该分没分', 'We drove all day.<br>We slept. The next day we swam.'], ['换了时间、地点或理由，就另起一段', 'We drove all day. We slept.<br>The next day, we swam.']] },
  { id: 'marks', name: '标点和大写', drill: { opinion: 'marks', story: 'marks' }, good: ['Most of your sentences have capital letters and full stops.', '大部分句子有大写和句号。'], best: ['Your capital letters and full stops are right.', '大写和句号都对。'], next: ['Next time, let’s check every capital letter and full stop.', '下一篇，我们检查每个大写和句号。'],
    both: ['每句开头是大写吗？每句最后有 . ? ! 吗？', ['很多句子没有大写或句号', 'we saw a frog it was green'], ['大部分句子有', 'We saw a frog. it was green.'], ['几乎都对，还用对了逗号、问号、引号里的一种', '“Is that a frog?” asked Mum.']] },
  { id: 'spelling', name: '拼写', drill: { opinion: 'spell', story: 'spell' }, good: ['You spelled the everyday words right.', '常见的词都拼对了。'], best: ['You spelled lots of words right.', '很多词都拼对了。'], next: ['Next time, let’s fix two tricky words.', '下一篇，我们改对两个难词。'],
    both: ['常见的词拼对了吗？看不准的，可以先跳到下一样再回来。', ['常见的词也常常错，要猜才懂', 'I wos hapy wen my frend came.'], ['常见的词对，难的词照声音拼', 'I was happy when my friend came. It was exsiting.'], ['常见的词都对，难的词大多也对', 'I was happy when my friend came. It was exciting.']] },
];
// What the table says when all is tapped. The first of the best and the first of the weakest count; the order of ASPECTS is the order of what helps most
function resultOf(marks, kind = 'opinion') {
  const own = ASPECTS.filter(a => marks[a.id] !== undefined), level = a => marks[a.id], top = Math.max(...own.map(level)), low = Math.min(...own.map(level));
  const best = top ? own.find(a => level(a) === top) : null, next = low < 2 ? own.find(a => level(a) === low && a !== best) : null; // never the same one for both
  return { best, say: best && (top === 2 ? best.best : best.good), next, drill: next?.drill[kind] ?? null };
}

if (typeof module !== 'undefined') module.exports = { isPoem, COULD_BE, sentencesOf, wordsOf, fixesOf, sureOf, praisesOf, fewWords, strangeWords, quotable, saysWhy, keepText, ASPECTS, TABLE_LEVELS, resultOf, TYPOS };
