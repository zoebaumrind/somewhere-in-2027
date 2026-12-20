'use strict';
/* ================================================================
   STORY — every word in the game lives in this file.
   Edit anything in quotes to make it sound like you.
   - talk:    the lines shown when you click an object (one box per line)
   - label:   the text on a choice button
   - say(name, [lines], [choices])  shows more lines after a choice
   - collect('id')  gives the player a keepsake
   Keep the quotes and commas; everything else is safe to rewrite.
   ================================================================ */

/* ---------- Rooms ----------
   img: the room's own painting (rooms without one zoom into the living room art)
   c: where the camera looks (%), z: zoom on wide screens, zp: zoom on phones */
const ROOMS={
  hub:{name:'The living room',sub:'Look around',c:[50,50],z:1,zp:1},
  movement:{name:'The Movement Studio',sub:'Vitality',img:'assets/rooms/movement.jpg',c:[45,60],z:1,zp:1,left:null,right:'cinema'},
  cinema:{name:'The Curiosity Cinema',sub:'Discovery',img:'assets/rooms/cinema.jpg',c:[35,55],z:1,zp:1,left:'movement',right:'studio'},
  studio:{name:'The Studio',sub:'Purpose',img:'assets/rooms/studio.jpg',c:[35,60],z:1,zp:1,left:'cinema',right:'terrace'},
  terrace:{name:'The Terrace',sub:'Connection & adventure',img:'assets/rooms/terrace.jpg',c:[50,60],z:1,zp:1,left:'studio',right:'sanctuary'},
  sanctuary:{name:'The Sanctuary',sub:'Peace & self-trust',img:'assets/rooms/sanctuary.jpg',c:[45,60],z:1,zp:1,left:'terrace',right:'workshop'},
  workshop:{name:'The Workshop',sub:'Play & creation',img:'assets/rooms/workshop.jpg',c:[40,62],z:1,zp:1,left:'sanctuary',right:null},
  // camera-only views of the living room art
  horizon:{c:[54,30],z:1.75,zp:1.05},
  end:{c:[62,24],z:4,zp:2.4}
};
const ORDER=['movement','cinema','studio','terrace','sanctuary','workshop'];

/* ---------- Keepsakes: one hidden in every room ---------- */
const KEEPSAKES={
  badge:{name:'A first-day badge',sym:'✦',room:'studio',note:'For the first morning at a job I actually wanted.'},
  reel:{name:'A film reel',sym:'◉',room:'cinema',note:'For every rabbit hole that started with one movie.'},
  shoes:{name:'Dance shoes',sym:'♪',room:'movement',note:'For the class I was terrible at and went back to anyway.'},
  ticket:{name:'A concert ticket',sym:'✧',room:'terrace',note:'For the night I said yes without overthinking it.'},
  brick:{name:'A LEGO brick',sym:'▦',room:'workshop',note:'For making something with no reason at all.'},
  mask:{name:'A sleep mask',sym:'☾',room:'sanctuary',note:'For slow mornings and waking up happy to be me.'}
};

/* ---------- Objects ---------- */
const BYE={label:'Keep exploring',fn:()=>endDialog()};
const OBJECTS=[
 // Living room (hub): doorways into each room, plus the garden, the couch and the telescope
 {id:'go-movement',room:'hub',exit:'movement',x:10,y:36,w:18,h:34},
 {id:'go-cinema',room:'hub',exit:'cinema',x:27,y:30,w:14,h:36},
 {id:'go-studio',room:'hub',exit:'studio',x:50,y:28,w:20,h:30},
 {id:'go-terrace',room:'hub',exit:'terrace',x:79,y:34,w:12,h:44},
 {id:'go-sanctuary',room:'hub',exit:'sanctuary',x:95,y:38,w:9,h:30},
 {id:'go-workshop',room:'hub',exit:'workshop',x:84,y:80,w:26,h:30},
 {id:'telescope',room:'hub',name:'The telescope',x:66,y:40,w:7,h:17,talk:()=>found.length>=6?['Everything I collected is in the satchel.','The lens is clear for the first time.']:[TELESCOPE[Math.floor(Math.random()*TELESCOPE.length)],`(The lens is a little foggy. ${6-found.length} keepsake${6-found.length===1?'':'s'} still out there.)`],choices:()=>found.length>=6?[{label:'Look through it',fn:()=>ending()},BYE]:[{label:'Look again',fn:()=>openObject(byId('telescope'))},BYE]},
 {id:'garden',room:'hub',name:'The monstera',x:12,y:75,w:14,h:24,talk:()=>{const n=found.length+memories.length;return[n?`It's grown ${n} new ${n===1?'leaf':'leaves'}. One for every keepsake and memory I've collected.`:'It grows a little every time I collect a keepsake or write down something that actually happened.']},choices:[{label:'Write something down',fn:()=>{endDialog();openJournal(true)}},BYE]},
 {id:'couch',room:'hub',name:'The couch',x:36,y:60,w:22,h:22,talk:['The most important piece of furniture I will ever own.','Rule of this apartment: nobody has to be productive on the couch.'],choices:[BYE]},
 {id:'table',room:'hub',name:'The coffee table',x:53,y:61,w:12,h:12,talk:['A bowl of peaches, a candle, and a stack of books I am definitely going to finish.'],choices:[BYE]},
 {id:'sky',room:'hub',name:'The sky',x:56,y:14,w:22,h:10,talk:['I could watch it change all day.'],choices:[{label:'Watch the light change',fn:()=>{cycleTime();say('The sky',['Look at that.'],[{label:'Again',fn:()=>{cycleTime()}},BYE])}},BYE]},

 // The Studio — purpose
 {id:'laptop',room:'studio',name:'The laptop',x:28,y:65,w:22,h:32,talk:['An edit timeline open on the screen. Something I am actually excited to be working on.'],choices:[
   {label:'Imagine the first day',fn:()=>{say('The laptop',['Badge clipped on. Too early. Way too excited about the coffee machine.','Somewhere in the inbox: my first real project.'],[BYE]);collect('badge')}},
   {label:'What kind of work?',fn:()=>say('The laptop',['Figuring out why people care about things: audiences, fandoms, culture.','Where creative ideas, research and actually making things happen all meet.'],[BYE])},BYE]},
 {id:'screening',room:'studio',name:'The screening room',x:88,y:36,w:24,h:28,talk:['A screening room down the hall. A job in entertainment that keeps me busy but happy.'],choices:[{label:'Take a seat',fn:()=>say('The screening room',['People I can learn from. Work I get excited about.','And enough room left over to keep making my own things.'],[BYE])},BYE]},
 {id:'storyboards',room:'studio',name:'The storyboards',x:76,y:83,w:40,h:22,talk:['A project notebook full of ideas that are not finished yet. Good.'],choices:[BYE]},
 {id:'camera',room:'studio',name:'The camera',x:95,y:71,w:9,h:11,talk:['For the behind-the-scenes. I always want to see how things are made.'],choices:[BYE]},
 {id:'city',room:'studio',name:'The city',x:40,y:24,w:40,h:34,talk:['A building full of people way more experienced than me.','In a good way. I want to be the one asking too many questions.'],choices:[BYE]},
 {id:'mug',room:'studio',name:'The coffee',x:50,y:72,w:7,h:9,talk:['Second cup. It is that kind of good day.'],choices:[BYE]},

 // The Terrace — connection & adventure
 {id:'dinner',room:'terrace',name:'The dinner table',x:52,y:77,w:50,h:30,talk:['A dinner where everyone brings something and nobody leaves on time.'],choices:[{label:'Look under the plates',fn:()=>{ticket();collect('ticket')}},{label:'Who should I invite?',fn:()=>ticket()},BYE]},
 {id:'friends',room:'terrace',name:'The friends at the railing',x:30,y:49,w:18,h:15,talk:['Every friendship I have now started with someone saying "want to come?"'],choices:[{label:'Say yes',fn:()=>say('The friends',['Go even if I do not know anyone there.','Especially then.'],[BYE])},BYE]},
 {id:'lights',room:'terrace',name:'The string lights',x:58,y:9,w:60,h:14,talk:['Spontaneous plans look better under string lights.'],choices:[BYE]},
 {id:'farcity',room:'terrace',name:'The far city',x:82,y:40,w:30,h:26,talk:['Day trips I have not taken yet. No complicated itinerary required.'],choices:[BYE]},
 {id:'lantern',room:'terrace',name:'The lantern',x:6,y:60,w:8,h:12,talk:['Still lit. The conversation is still going.'],choices:[BYE]},

 // The Movement Studio — vitality
 {id:'mat',room:'movement',name:'The mat and the weights',x:45,y:83,w:58,h:26,talk:['I want to feel strong, flexible and at home in my body.','Moving because I like what it can do, not to fix anything.'],choices:[
   {label:'Stretch',fn:()=>say('The mat',['Slow down. Breathe. Get a little more comfortable every time.'],[BYE])},
   {label:'Pick up the weights',fn:()=>say('The weights',['Keep showing up for the lifts. Celebrate feeling capable.'],[BYE])},BYE]},
 {id:'barre',room:'movement',name:'The barre',x:84,y:38,w:32,h:34,talk:['A ballet barre and a wall of mirrors. I would like to be someone who dances.'],choices:[{label:'Sign up for a dance class',fn:()=>{say('The barre',['Be terrible at it. Have fun anyway. Go back next week.'],[BYE]);collect('shoes')}},BYE]},
 {id:'bottle',room:'movement',name:'The water bottle',x:24,y:74,w:6,h:24,talk:['Hydrated and slightly smug about it.'],choices:[BYE]},
 {id:'outside',room:'movement',name:'The garden windows',x:38,y:25,w:46,h:42,talk:['There is a whole route out there I have never walked.'],choices:[{label:'Go for a walk',fn:()=>say('The garden windows',['New route. Fresh air. No destination.'],[BYE])},BYE]},

 // The Sanctuary — peace & self-trust
 {id:'bed',room:'sanctuary',name:'The bed',x:20,y:66,w:38,h:34,talk:['A ridiculously comfortable bed.','Excited to go to sleep. Happy to wake up as myself.'],choices:[{label:'Get in',fn:()=>{say('The bed',['Phone down. A few pages. Nothing else needs doing right now.'],[BYE]);collect('mask')}},BYE]},
 {id:'lamp',room:'sanctuary',name:'The bedside lamp',x:31,y:30,w:17,h:18,talk:()=>[world.classList.contains('lamp')?'Lights low. It is nighttime in here now.':'One click and the whole place goes soft.'],choices:()=>[{label:world.classList.contains('lamp')?'Turn the lights back up':'Dim the lights',fn:()=>{world.classList.toggle('lamp');endDialog()}},BYE]},
 {id:'reflection',room:'sanctuary',name:'My reflection in the window',x:70,y:22,w:52,h:38,talk:['I am happy to be myself. I want to actually believe that.'],choices:[{label:'Write on the glass',fn:()=>experience('The mirror',mirrorExperience)},BYE]},
 {id:'journal',room:'sanctuary',name:'The journal',x:63,y:83,w:42,h:24,talk:['My 2027 journal. Things that actually happened.'],choices:[{label:'Open it',fn:()=>{endDialog();openJournal()}},BYE]},
 {id:'bookstack',room:'sanctuary',name:'The books on the bed',x:37,y:75,w:16,h:14,talk:['Three books. I will finish at least one. Probably.'],choices:[BYE]},

 // The Curiosity Cinema — discovery
 {id:'books',room:'cinema',name:'The bookshelf',x:9,y:20,w:18,h:38,talk:['Every rabbit hole I am currently down, in book form.'],choices:[{label:'Pull a book off the shelf',fn:()=>experience('The bookshelf',bookExperience)},BYE]},
 {id:'record',room:'cinema',name:'The record player',x:10,y:52,w:15,h:9,talk:()=>[!soundOn?'Soft piano. The right soundtrack for doing nothing in particular.':'It is already playing. Still a good song.'],choices:()=>[{label:!soundOn?'Drop the needle':'Lift the needle',fn:async()=>{await toggleSound();endDialog()}},BYE]},
 {id:'vinyl',room:'cinema',name:'The record collection',x:8,y:70,w:13,h:19,talk:['Every one of these has a scene I can picture when I hear it.'],choices:[BYE]},
 {id:'posters',room:'cinema',name:'The framed posters',x:32,y:26,w:6,h:24,talk:['Old film posters. Somebody designed every one of these to make a stranger care.'],choices:[BYE]},
 {id:'projector',room:'cinema',name:'The projector',x:38,y:43,w:11,h:25,talk:['It is loaded. Something short and sweet.'],choices:[{label:'Switch it on',fn:()=>experience('The projector',cinemaExperience)},BYE]},
 {id:'lamp-c',room:'cinema',name:'The little lamp',x:31,y:51,w:6,h:10,talk:['Just enough light to read the margins.'],choices:[BYE]},
 {id:'screenplay',room:'cinema',name:'The annotated screenplay',x:41,y:79,w:17,h:16,talk:['Margins full of notes. What the camera is saying that the dialogue is not.'],choices:[{label:'Read my notes',fn:()=>say('The screenplay',['The music under the scene. The colors that keep coming back. The smallest choice an actor makes.','And one question underlined twice: how does Scorsese build that much dread?'],[BYE])},BYE]},
 {id:'reels',room:'cinema',name:'The film reels',x:60,y:85,w:15,h:20,talk:['Film canisters, and a strip of film unspooling across the rug.'],choices:[{label:'Pick one up',fn:()=>{say('The film reels',['This one fits in my pocket.','For every rabbit hole that started with one movie.'],[BYE]);collect('reel')}},BYE]},
 {id:'window-c',room:'cinema',name:'The window',x:66,y:34,w:30,h:56,talk:['Glass towers covered in flowers. It looks like the opening shot of something.'],choices:[BYE]},
 {id:'screen',room:'cinema',name:'The screen',x:94,y:36,w:12,h:55,talk:['The projector is pointed right at it.'],choices:[{label:'Start the film',fn:()=>experience('The projector',cinemaExperience)},BYE]},

 // The Workshop — play & creation
 {id:'shelf',room:'workshop',name:'The shelf',x:16,y:13,w:30,h:22,talk:['Little jars, old pots and the books I reach for when I want to start something.'],choices:[BYE]},
 {id:'corkboard',room:'workshop',name:'The corkboard',x:12,y:46,w:24,h:33,talk:['Unfinished projects, pinned up so I remember they exist.'],choices:[{label:'Start the weird idea',fn:()=>say('The corkboard',['The one I keep thinking about. Today, badly, on purpose.'],[BYE])},BYE]},
 {id:'brushes',room:'workshop',name:'The brush jars',x:43,y:52,w:11,h:17,talk:['What would I make today?'],choices:[{label:'Paint something',fn:()=>experience('The sketchbook',scrapbookExperience)},BYE]},
 {id:'lego',room:'workshop',name:'The LEGO pile',x:34,y:63,w:18,h:12,talk:['A pile of bricks with no instructions. Even better.'],choices:[{label:'Build something pointless',fn:()=>{say('The LEGO pile',['A tiny tower, slightly crooked. Perfect.','One brick goes in my pocket.'],[BYE]);collect('brick')}},BYE]},
 {id:'sketchbook',room:'workshop',name:'The sketchbook',x:47,y:67,w:22,h:12,talk:['A place for making things that never need to go on my portfolio.'],choices:[{label:'Open the scrapbook',fn:()=>experience('The sketchbook',scrapbookExperience)},BYE]},
 {id:'paints',room:'workshop',name:'The watercolors',x:62,y:69,w:12,h:10,talk:['Six colors. Zero pressure to be good at this.'],choices:[{label:'Paint something',fn:()=>experience('The sketchbook',scrapbookExperience)},BYE]},
 {id:'clippings',room:'workshop',name:'The scissors and clippings',x:77,y:78,w:30,h:18,talk:['Old postcards, pressed leaves, magazine pages.'],choices:[{label:'Make a collage',fn:()=>say('The clippings',['Cut, layer, combine. Keep whatever feels like me.'],[BYE])},BYE]},
 {id:'window-w',room:'workshop',name:'The window',x:64,y:28,w:36,h:44,talk:['Green towers and wind turbines. Good thinking view.'],choices:[BYE]},
 {id:'desklamp',room:'workshop',name:'The desk lamp',x:86,y:50,w:12,h:30,talk:['The light that stays on when I lose track of time making something.'],choices:[BYE]}
];
const TELESCOPE=['Leave a little room for the things you do not know you are going to love yet.','There is a version of this year you have not imagined. That is a good thing.','Zoom out. It is bigger than it looks from in here.','Something good is closer than the horizon.'];
const ADVENTURES=['Try a new class with a friend.','A movie screening, then talking about it for hours.','A dinner where everyone brings something.','A museum or gallery I have never been to.','Live music somewhere new.','A day trip with no complicated itinerary.','Go even if I do not know anyone there.'];

const INTRO={
  movement:'Feeling strong, flexible, energized. At home in my body.',
  cinema:'History, cinema, music, symbolism. The rabbit holes live in here.',
  studio:'A career in entertainment that challenges me and surrounds me with inspiring people.',
  terrace:'New friends, spontaneous plans, things I have not discovered yet.',
  sanctuary:'Slow mornings. Restful evenings. Self-talk I actually believe.',
  workshop:'Making things, being bad at something new. Creativity outside of work.'
};

/* ---------- Arriving, and the ending ---------- */
const ARRIVE=['Okay. This is the place I am building, one year at a time.','Click anything. The doorways lead to the rest of my life.'];
const RETURN=['Back again. Good.'];
const ALL_FOUND='That is all six. Go look through the telescope in the Studio.';
const ENDING=['A job that keeps me busy but happy.','Friends who say yes. Plans I did not see coming.','Strong, flexible, at home in my body.','Things I made just because.','Rabbit holes all the way down.','A comfy bed, and waking up happy to be me.'];
const ENDING_LAST='The world is my oyster.';

/* ---------- The projector film: one scene per room ---------- */
const FILM=[
  {room:'studio',caption:'A job that keeps me busy but happy.'},
  {room:'terrace',caption:'New experiences. New people. Amazing friends.'},
  {room:'movement',caption:'Move my body. Dance. Feel strong.'},
  {room:'workshop',caption:'Make things just because.'},
  {room:'cinema',caption:'Follow every rabbit hole.'},
  {room:'sanctuary',caption:'A comfy bed. Happy to wake up as myself.'}
];

/* ---------- About (for anyone visiting from my portfolio) ---------- */
const ABOUT=['Somewhere in 2027 is my vision board for the year after graduation, built as a point-and-click game instead of a collage.','Six rooms stand for the six parts of the life I want: purpose, connection, vitality, play, discovery and rest. Every object says something I actually want from 2027.','Built with plain HTML, CSS and JavaScript: a camera that moves through one illustration, an adventure-game dialogue system, keepsakes, a journal that stays in your browser, and ambient sound made live in the browser.'];
