/* Blend & Read: Word lists, stories and stickers. Edit these to add your own words and books. */
'use strict';

/* ---------- Word lists ---------- */
// Phase 2 style CVC words (mostly 3 letters). Each picture is unique so matching games stay fair.
const CVC = [
  ['cat','🐱'],['dog','🐶'],['pig','🐷'],['hen','🐔'],['fox','🦊'],['bat','🦇'],['bus','🚌'],['sun','☀️'],
  ['hat','🎩'],['bed','🛏️'],['cup','🥤'],['mug','☕'],['pen','🖊️'],['map','🗺️'],['van','🚐'],['box','📦'],
  ['bug','🐛'],['rat','🐀'],['net','🥅'],['web','🕸️'],['pin','📌'],['log','🪵'],['ant','🐜'],['jet','✈️'],
  ['leg','🦵'],['lip','👄'],['nut','🥜'],['ram','🐏'],['ten','🔟'],['six','6️⃣'],['tap','🚰'],['zip','🤐'],
  ['hut','🛖'],['kid','🧒'],['man','👨'],['mum','👩'],['dad','🧔'],['bin','🗑️'],['cap','🧢'],['can','🥫'],
  ['ham','🍖'],['dig','⛏️'],['run','🏃'],['nap','😴'],['hug','🤗'],['wet','💦'],['hot','🔥'],['red','🔴'],
  ['sad','😢'],['pup','🐕'],['cub','🐻'],['yak','🐃'],['rod','🎣'],['pan','🍳'],['bag','👜'],['tub','🛁'],
  ['pot','🍯'],['gem','💎'],['cog','⚙️'],['mop','🧹'],['bud','🌱'],['zap','⚡'],['yes','✅'],['egg','🥚']
].map(([w,e]) => ({ w, e, set: 'cvc' }));

// Phase 3 style words with digraphs (two or three letters making one sound).
const DIGRAPH = [
  ['duck','🦆'],['sock','🧦'],['rock','🪨'],['bell','🔔'],['doll','🪆'],['hill','⛰️'],['kiss','💋'],['fish','🐟'],
  ['ship','🚢'],['shop','🏪'],['shell','🐚'],['chip','🍟'],['chick','🐥'],['bath','🛀'],['ring','💍'],['king','🤴'],
  ['bee','🐝'],['tree','🌳'],['feet','🦶'],['moon','🌙'],['book','📖'],['boat','⛵'],['goat','🐐'],['rain','🌧️'],
  ['coin','🪙'],['cow','🐄'],['owl','🦉'],['car','🚗'],['star','⭐'],['farm','🚜'],['fork','🍴'],['corn','🌽'],
  ['horn','📯'],['night','🌃'],['light','💡'],['queen','👸'],['shark','🦈'],['torch','🔦'],['sheep','🐑'],['teeth','🦷'],
  ['chair','🪑'],['ear','👂'],['chain','⛓️'],['soap','🧼'],['toad','🐸'],['boot','👢'],['spoon','🥄'],['nail','💅'],
  ['snail','🐌'],['train','🚂'],['coat','🧥']
].map(([w,e]) => ({ w, e, set: 'dig' }));

const ALIEN = {
  cvc: ['zop','vap','tig','mip','dut','fip','lom','sib','pab','jat','nid','reb','hux','gan','bim','kep','wug','fot','dem','lut','vot','yeb'],
  dig: ['chom','shep','thib','zook','feeb','moak','shoon','chab','quom','roip','narb','veck','jair','thog','sheb','mook']
};

// Tricky words: you can't sound these out the usual way, so we just say them.
const TRICKY = new Set(['the','to','i','no','go','into','he','she','we','me','be','was','you','they','all','are','my','her',
  'said','so','have','like','some','come','were','there','little','one','do','when','out','what','put','push','pull','full',
  'of','is','his','has','as','a','look','good','see','oh']);

// Each page is [setting, pictures (space separated), words]. Settings are drawn in js/scenes.js.
const STORIES = [
  { id:'catrat', title:'The Cat and the Rat', icon:'🐈', set:'cvc', pages:[
    ['home','🐈','A cat sat on a mat.'],
    ['home','🐀','A rat ran to the mat.'],
    ['home','🐈 🐀','The cat got up. Run, rat, run!'],
    ['home','📦 🐀','The rat hid in a big box.'],
    ['home','😿 📦','The cat is sad. No rat!']],
    q:{ text:'Where did the rat hide?', options:['📦','🛏️','🎩'], answer:0 } },
  { id:'bus', title:'The Big Red Bus', icon:'🚌', set:'cvc', pages:[
    ['town','👩 🧔 🚌','Mum and Dad get on the bus.'],
    ['town','🚌','The bus is big and red.'],
    ['town','🐕 🚌','A dog hops on. Yap, yap!'],
    ['park','🚌 ☀️','The bus gets to the top of the hill.'],
    ['park','👩 🚌 🧔','It is fun on the bus!']],
    q:{ text:'What got on the bus?', options:['🐱','🐶','🐷'], answer:1 } },
  { id:'pip', title:'Pip the Pup', icon:'🐕', set:'cvc', pages:[
    ['park','🐕','Pip is a pup.'],
    ['park','🐕 🪨','Pip digs in the mud.'],
    ['park','🐕 💦','Pip is a mud pup!'],
    ['home','🐕 🛁','Pip gets in the tub.'],
    ['home','🛁 🧼','Rub a dub dub! Pip is not a mud pup.'],
    ['home','🐕 💤','Pip naps on the rug.']],
    q:{ text:'Where did Pip get clean?', options:['🛏️','🚌','🛁'], answer:2 } },
  { id:'hen', title:'The Hen and the Egg', icon:'🐔', set:'cvc', pages:[
    ['farm','🐔 🥚','A hen sat on an egg.'],
    ['farm','🥚','The egg went tap, tap, tap.'],
    ['farm','🐣','Pop! A chick got out.'],
    ['farm','🐔 🐥','The hen is glad.'],
    ['farm','🐔 ❤️ 🐥','Hug, hug, hug!']],
    q:{ text:'What came out of the egg?', options:['🐶','🐥','🐛'], answer:1 } },
  { id:'sun', title:'Fun in the Sun', icon:'☀️', set:'cvc', pages:[
    ['beach','👦 👧 ☀️','Sam and Meg run to the sand.'],
    ['beach','👦 ⛏️','Sam digs a big pit.'],
    ['beach','👧 🪣','Meg has a red bucket.'],
    ['sea','👦 💦','Splash! Sam gets wet.'],
    ['beach','👦 💤 👧 ☀️','The sun is hot. Sam and Meg nap.']],
    q:{ text:'Who got wet?', options:['👦','👧','🐶'], answer:0 } },
  { id:'fox', title:'Fox in a Box', icon:'🦊', set:'cvc', pages:[
    ['forest','🦊 📦','A fox got in a box.'],
    ['forest','📦','The box had a lid.'],
    ['forest','📦 ❓','Tap, tap! Is the fox in the box?'],
    ['forest','🦊 📦','Yes! The fox pops up.'],
    ['forest','🦊 😂','Ha, ha, ha!']],
    q:{ text:'What was in the box?', options:['🐀','🐔','🦊'], answer:2 } },
  { id:'bug', title:'The Bug on the Log', icon:'🐛', set:'cvc', pages:[
    ['forest','🐛 🪵','A bug sat on a log.'],
    ['park','🐛 ☀️','It got hot in the sun.'],
    ['park','🐔 🐛','A big hen ran up. Peck, peck!'],
    ['park','🍯 🐛','The bug hid in a pot.'],
    ['park','🐔 ❓','The hen did not get the bug!']],
    q:{ text:'Where did the bug hide?', options:['🍯','📦','🎩'], answer:0 } },
  { id:'chips', title:'Fish and Chips', icon:'🍟', set:'dig', pages:[
    ['town','🧔 🧒 🏪','Dad and I go to the shop.'],
    ['town','🐟 🍟','We get fish and chips.'],
    ['park','🧒 🪑','I sit on a bench.'],
    ['park','🍟 🔥','The chips are hot!'],
    ['park','🧒 😋','Yum! I am full.']],
    q:{ text:'What did they get at the shop?', options:['🍦','🍟','🍕'], answer:1 } },
  { id:'ship', title:'Ten Men on a Ship', icon:'🚢', set:'dig', pages:[
    ['sea','🚢','Ten men on a ship.'],
    ['sea','🔔','Ring the bell! Ding, dong!'],
    ['sea','🐟 💦','A big fish! Splash!'],
    ['beach','🚢 ⚓','The ship gets to the dock.'],
    ['beach','🏃 🏃 🏃','The men jump off.']],
    q:{ text:'What did the men ring?', options:['🔔','📞','💍'], answer:0 } },
  { id:'moon', title:'Good Night, Moon', icon:'🌙', set:'dig', pages:[
    ['night','🏠','It is night.'],
    ['night','🧒','I look up.'],
    ['night','🧒 🌙','I see the moon.'],
    ['night','⭐ ✨ ⭐ 🧒','I see a lot of stars.'],
    ['night','😴 🌙','Good night!']],
    q:{ text:'What did they see?', options:['☀️','🌧️','🌙'], answer:2 } }
];

const STICKERS = ['🦁','🐯','🐵','🐸','🐙','🦄','🐢','🦖','🐳','🦋','🐞','🦒','🐼','🐨','🦕','🐬','🦜','🐧','🦩','🦔','🐲','🚀','🌈','🍦','🍩','🎈','🏆','🌟','🍉','👑'];
const STARS_PER_STICKER = 5;
