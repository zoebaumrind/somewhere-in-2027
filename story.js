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
  badge:{name:'A first-day badge',sym:'✦',room:'studio',note:'For the first morning on a team doing something bigger than me.'},
  reel:{name:'A reel of Shutter Island',sym:'◉',room:'cinema',note:'I know the twist. I would still watch it again.'},
  shoes:{name:'Running shoes',sym:'➶',room:'movement',note:'For the run I almost talked myself out of.'},
  ticket:{name:'A concert ticket',sym:'✧',room:'terrace',note:'For Eminem or Lana Del Rey. Whoever comes first.'},
  brick:{name:'A LEGO brick',sym:'▦',room:'workshop',note:'For making something with no reason at all.'},
  plush:{name:'A weighted stuffed animal',sym:'♡',room:'sanctuary',note:'For low lights, a good show and being maximum cuddly.'}
};

/* ---------- Objects ---------- */
const BYE={label:'Keep exploring',fn:()=>endDialog()};
const OBJECTS=[
 // Living room (hub): doorways into each room, plus the garden, the couch and the telescope
 {id:'go-movement',room:'hub',exit:'movement',x:10,y:36,w:18,h:34},
 {id:'go-cinema',room:'hub',exit:'cinema',x:27,y:30,w:14,h:36},
 {id:'go-studio',room:'hub',exit:'studio',name:'The view',x:50,y:30,w:20,h:26,talk:['That is the city I want to help build.','The Studio is where I get to work on it.'],choices:[{label:'Go to the Studio',fn:()=>go('studio')},BYE]},
 {id:'go-terrace',room:'hub',exit:'terrace',x:79,y:34,w:12,h:44},
 {id:'go-sanctuary',room:'hub',exit:'sanctuary',x:95,y:38,w:9,h:30},
 {id:'go-workshop',room:'hub',exit:'workshop',x:84,y:80,w:26,h:30},
 {id:'telescope',room:'hub',name:'The telescope',x:66,y:40,w:7,h:17,talk:()=>found.length>=6?['Everything I collected is in the satchel.','The lens is clear for the first time.']:[TELESCOPE[Math.floor(Math.random()*TELESCOPE.length)],`(The lens is a little foggy. ${6-found.length} keepsake${6-found.length===1?'':'s'} still out there.)`],choices:()=>found.length>=6?[{label:'Look through it',fn:()=>ending()},BYE]:[{label:'Look again',fn:()=>openObject(byId('telescope'))},BYE]},
 {id:'garden',room:'hub',name:'The monstera',x:12,y:75,w:14,h:24,talk:()=>{const n=found.length+memories.length;return[n?`It's grown ${n} new ${n===1?'leaf':'leaves'}. One for every keepsake and memory I've collected.`:'It grows a little every time I collect a keepsake or write down something that actually happened.']},choices:[{label:'Write something down',fn:()=>{endDialog();openJournal(true)}},BYE]},
 {id:'couch',room:'hub',name:'The couch',x:34,y:61,w:19,h:20,talk:['The most important piece of furniture I will ever own.','Rule of this apartment: nobody has to be productive on the couch.'],choices:[BYE]},
 {id:'table',room:'hub',name:'The coffee table',x:53,y:61,w:12,h:12,talk:['A bowl of peaches, a candle, and a stack of books I am definitely going to finish.'],choices:[BYE]},
 {id:'sky',room:'hub',name:'The sky',x:56,y:11,w:22,h:8,talk:['I could watch it change all day.'],choices:[{label:'Watch the light change',fn:()=>{cycleTime();say('The sky',['Look at that.'],[{label:'Again',fn:()=>{cycleTime()}},BYE])}},BYE]},

 // The Studio — purpose
 {id:'laptop',room:'studio',name:'The laptop',x:28,y:65,w:22,h:32,talk:['An edit timeline open on the screen.','Whatever this project is, it is bigger than me. That is the point.'],choices:[
   {label:'Imagine the first day',fn:()=>{say('The laptop',['Badge clipped on. Too early. Way too excited about the coffee machine.','Somewhere in the inbox: my first real project.'],[BYE]);collect('badge')}},
   {label:'What kind of work?',fn:()=>say('The laptop',['Figuring out why people care about things: audiences, fandoms, culture.','Where creative ideas, research and actually making things happen all meet.'],[BYE])},BYE]},
 {id:'screening',room:'studio',name:'The screening room',x:88,y:36,w:24,h:28,talk:['A screening room down the hall, where the whole team sees the thing we made together.'],choices:[{label:'Take a seat',fn:()=>say('The screening room',['I want to feel like I am contributing to something bigger than myself.','And to learn from people who are really good at this.'],[BYE])},BYE]},
 {id:'storyboards',room:'studio',name:'The storyboards',x:72,y:85,w:30,h:20,talk:['A project notebook full of ideas that are not finished yet. Good.'],choices:[BYE]},
 {id:'camera',room:'studio',name:'The camera',x:95,y:71,w:9,h:11,talk:['For the behind-the-scenes. I always want to see how things are made.'],choices:[BYE]},
 {id:'city',room:'studio',name:'The city',x:40,y:24,w:40,h:34,talk:['A building full of people way more experienced than me.','In a good way. I want to be the one asking too many questions.'],choices:[BYE]},
 {id:'mug',room:'studio',name:'The coffee',x:50,y:70,w:7,h:9,talk:['Second cup. It is that kind of good day.'],choices:[BYE]},

 // The Terrace — connection & adventure
 {id:'dinner',room:'terrace',name:'The dinner table',x:52,y:77,w:50,h:30,talk:['Honestly? I eat the same few things almost every day.','Yogurt, black cold brew, ground beef, gold potatoes, my own ground turkey tacos, and my special eggs with chia seeds on sourdough.'],choices:[{label:'What about abroad?',fn:()=>say('The dinner table',['Abroad, we ate out constantly. In Barcelona you could get 1 euro tacos, and everything was still fresh and delicious.','I am not normally a food person, but it is hard not to get pulled into every cultural specialty. I felt so lucky to be trying so many new things.'],[{label:'See what I ate',fn:()=>experience('What I ate abroad',()=>galleryExperience('What I ate abroad',ABROAD_FOOD))},BYE])},BYE]},
 {id:'friends',room:'terrace',name:'The friends at the railing',x:30,y:49,w:18,h:15,talk:['Some of my favorite nights have been concerts.','Six shows so far. Two on the dream list.'],choices:[{label:'See my ticket stubs',fn:()=>{collect('ticket');experience('Ticket stubs',concertsExperience)}},{label:'The people I met abroad',fn:()=>say('The friends',['Abroad, I kept meeting friendly people from all over the world and trading stories about where we grew up.','Even people from the Midwest felt like they lived in a different US than me. The tri-state area can be a bubble.'],[BYE])},BYE]},
 {id:'lights',room:'terrace',name:'The string lights',x:58,y:9,w:60,h:14,talk:['Spontaneous plans look better under string lights.'],choices:[BYE]},
 {id:'farcity',room:'terrace',name:'The far city',x:82,y:40,w:30,h:26,talk:['I spent six months living in Barcelona, and traveled everywhere I could.','I felt true awe more times than I can count. I came home with a lot of postcards, and a longer list of places to see next.'],choices:[{label:'Look through the postcards',fn:()=>experience('Postcards',postcardsExperience)},BYE]},
 {id:'lantern',room:'terrace',name:'The lantern',x:6,y:60,w:8,h:12,talk:['Still lit. The conversation is still going.'],choices:[BYE]},

 // The Movement Studio — vitality
 {id:'mat',room:'movement',name:'The mat and the weights',x:45,y:83,w:58,h:26,talk:['Strength days and yoga days.','Moving because I like what my body can do, not to fix anything.'],choices:[
   {label:'Lift',fn:()=>say('The weights',['Keep showing up for strength training. Celebrate feeling capable.'],[BYE])},
   {label:'Yoga',fn:()=>say('The mat',['Slow down. Breathe. Get a little more flexible every time.'],[BYE])},BYE]},
 {id:'barre',room:'movement',name:'The stretching barre',x:84,y:38,w:32,h:34,talk:['Flexibility is the goal I keep forgetting about. Not this year.'],choices:[{label:'Stretch it out',fn:()=>say('The barre',['A little deeper than last week. Progress.'],[BYE])},BYE]},
 {id:'bottle',room:'movement',name:'The water bottle',x:24,y:74,w:6,h:24,talk:['A big water bottle. Non-negotiable.'],choices:[BYE]},
 {id:'outside',room:'movement',name:'The garden windows',x:38,y:25,w:46,h:42,talk:['Long walks. New routes. And running, which I am trying.'],choices:[{label:'Go for a walk',fn:()=>say('The garden windows',['New route. Fresh air. No destination.'],[BYE])},{label:'Try a run',fn:()=>{say('The garden windows',['Trying counts. Running shoes, laced.'],[BYE]);collect('shoes')}},BYE]},

 // The Sanctuary — peace & self-trust
 {id:'bed',room:'sanctuary',name:'The bed',x:20,y:66,w:38,h:34,talk:['Low lights. A show playing quietly. My weighted stuffed animal.','Maximum cuddly.'],choices:[{label:'Get in',fn:()=>{say('The bed',['Phone down. Nothing else needs doing right now.'],[BYE]);collect('plush')}},{label:'Pick a show to fall asleep to',fn:()=>sleepShow()},BYE]},
 {id:'lamp',room:'sanctuary',name:'The bedside lamp',x:31,y:30,w:17,h:18,talk:()=>[world.classList.contains('lamp')?'Lights low. Exactly how I like it.':'Low lights only after dark. House rule.'],choices:()=>[{label:world.classList.contains('lamp')?'Turn the lights back up':'Dim the lights',fn:()=>{world.classList.toggle('lamp');endDialog()}},BYE]},
 {id:'reflection',room:'sanctuary',name:'My reflection in the window',x:70,y:22,w:52,h:38,talk:['I am happy to be myself. I want to actually believe that.'],choices:[{label:'Write on the glass',fn:()=>experience('The mirror',mirrorExperience)},BYE]},
 {id:'journal',room:'sanctuary',name:'The journal',x:63,y:83,w:42,h:24,talk:['My 2027 journal. Things that actually happened.'],choices:[{label:'Open it',fn:()=>{endDialog();openJournal()}},BYE]},
 {id:'bookstack',room:'sanctuary',name:'The bedside pile',x:37,y:75,w:16,h:14,talk:['A big water bottle and a book I will read two pages of before the show wins.'],choices:[BYE]},

 // The Curiosity Cinema — discovery
 {id:'books',room:'cinema',name:'The bookshelf',x:9,y:28,w:18,h:30,talk:['Panem on one shelf, Shutter Island on the next. Every rabbit hole I am down, in book form.'],choices:[{label:'Pull a book off the shelf',fn:()=>experience('The bookshelf',bookExperience)},BYE]},
 {id:'record',room:'cinema',name:'The record player',x:10,y:52,w:15,h:9,talk:()=>[!soundOn?'Soft piano. The right soundtrack for doing nothing in particular.':'It is already playing. Still a good song.'],choices:()=>[{label:!soundOn?'Drop the needle':'Lift the needle',fn:async()=>{await toggleSound();endDialog()}},BYE]},
 {id:'vinyl',room:'cinema',name:'The record collection',x:8,y:70,w:13,h:19,talk:['Pierce the Veil next to Lana Del Rey next to Eminem. No notes.'],choices:[BYE]},
 {id:'posters',room:'cinema',name:'The framed prints',x:32,y:24,w:6,h:20,talk:['There is a spot on this wall saved for a Banksy.','A print. Let us be realistic.'],choices:[{label:'Why Banksy?',fn:()=>say('The framed prints',['Art that shows up overnight, says something, and gets everyone talking.','Nobody even knows who made it. The work does all the talking.'],[BYE])},BYE]},
 {id:'projector',room:'cinema',name:'The projector',x:39,y:44,w:9,h:22,talk:['It is loaded. Something short and sweet.'],choices:[{label:'Switch it on',fn:()=>experience('The projector',cinemaExperience)},BYE]},
 {id:'lamp-c',room:'cinema',name:'The little lamp',x:31,y:51,w:6,h:10,talk:['Just enough light to read the margins.'],choices:[BYE]},
 {id:'hungergames',room:'cinema',name:'The Hunger Games',x:41,y:79,w:17,h:16,talk:['My current rabbit hole. Open to the part where all of Panem is watching.'],choices:[
   {label:'Why can I not stop reading?',fn:()=>say('The Hunger Games',['It is a story about an audience. Sponsors, ratings, costumes, a love story played for the cameras.','Which is basically marketing. Which is basically my major.'],[{label:'Follow the rabbit hole',fn:()=>say('The rabbit hole',['The Hunger Games, then reality TV, then spectacle and celebrity, then modern fandom.','Cinna understood branding better than anyone in the Capitol.'],[BYE])},BYE])},BYE]},
 {id:'reels',room:'cinema',name:'The film reels',x:60,y:85,w:15,h:20,talk:['Film canisters, and a strip of film unspooling across the rug.','One of them is labeled Shutter Island.'],choices:[{label:'Pick it up',fn:()=>{say('The film reels',['I already know the twist. I would still watch it again.','How does Scorsese build that much dread?'],[BYE]);collect('reel')}},BYE]},
 {id:'window-c',room:'cinema',name:'The window',x:66,y:34,w:30,h:56,talk:['Glass towers covered in flowers. It looks like the opening shot of something.'],choices:[BYE]},
 {id:'screen',room:'cinema',name:'The screen',x:94,y:36,w:12,h:55,talk:['Queued up next: Entourage.','Research, obviously. Somebody has to understand how Ari Gold thinks.'],choices:[{label:'See what else is queued up',fn:()=>experience('Now showing',nowShowingExperience)},{label:'Start the film instead',fn:()=>experience('The projector',cinemaExperience)},BYE]},

 // The Workshop — play & creation
 {id:'shelf',room:'workshop',name:'The shelf of jars',x:16,y:13,w:30,h:22,talk:['Jars of little things I have collected over the years. Ticket stubs, notes, tiny souvenirs.'],choices:[{label:'Start the memories box',fn:()=>say('The shelf of jars',['A box, or a journal, that goes back over all the fun memories.','With the little things glued right in.'],[{label:'Open the memories journal',fn:()=>experience('My memories journal',scrapbookExperience)},BYE])},BYE]},
 {id:'corkboard',room:'workshop',name:'The corkboard',x:12,y:46,w:24,h:33,talk:['Drawings, pressed leaves, and ideas I have not started yet.'],choices:[{label:'Draw something',fn:()=>experience('My memories journal',scrapbookExperience)},BYE]},
 {id:'brushes',room:'workshop',name:'The brush jars',x:43,y:52,w:11,h:17,talk:['I like to draw. No one has to see it.'],choices:[{label:'Draw something',fn:()=>experience('My memories journal',scrapbookExperience)},BYE]},
 {id:'lego',room:'workshop',name:'The LEGO pile',x:33,y:63,w:14,h:11,talk:['LEGO and puzzles. Give me a thousand pieces and an afternoon.'],choices:[{label:'Build something',fn:()=>{say('The LEGO pile',['A tiny tower, slightly crooked. Perfect.','One brick goes in my pocket.'],[BYE]);collect('brick')}},BYE]},
 {id:'sketchbook',room:'workshop',name:'The memories journal',x:49,y:67,w:17,h:11,talk:['My memories journal: photos, notes and little things I have collected.'],choices:[{label:'Open it',fn:()=>experience('My memories journal',scrapbookExperience)},BYE]},
 {id:'paints',room:'workshop',name:'The watercolors',x:62,y:69,w:12,h:10,talk:['Six colors. Zero pressure to be good at this.'],choices:[{label:'Paint something',fn:()=>experience('My memories journal',scrapbookExperience)},BYE]},
 {id:'clippings',room:'workshop',name:'The scissors and fabric scraps',x:80,y:80,w:25,h:16,talk:['I want to learn to sew. Or at least hem my own clothes.'],choices:[{label:'Try a hem',fn:()=>say('The scissors',['Crooked first try. Fine. That is what the second try is for.'],[BYE])},BYE]},
 {id:'window-w',room:'workshop',name:'The window',x:64,y:28,w:36,h:44,talk:['Green towers and wind turbines. Good puzzle-thinking view.'],choices:[BYE]},
 {id:'desklamp',room:'workshop',name:'The desk lamp',x:86,y:50,w:12,h:30,talk:['The light that stays on when I lose track of time making something.'],choices:[BYE]}
];
const SLEEP_SHOWS=['The Office. Every episode, forever.','Family Guy, quietly.','Friends. I know it by heart, which is the point.','Glee. Do not judge me.'];
const TELESCOPE=['Leave a little room for the things you do not know you are going to love yet.','There is a version of this year you have not imagined. That is a good thing.','Zoom out. It is bigger than it looks from in here.','Something good is closer than the horizon.'];
const ADVENTURES=['A concert where I know every single word.','A trip somewhere I have never been.','A food I cannot pronounce yet.','Something I have never done before.','Whatever adventure shows up. Yes.','A night that turns into a story we tell for years.'];

const INTRO={
  movement:'Strength training, yoga, walks. And running, which I am trying.',
  cinema:'Panem, Shutter Island, Entourage, Banksy. The rabbit holes live in here.',
  studio:'I want to feel like I am contributing to something bigger than myself.',
  terrace:'Six months in Barcelona, a lot of trips, six concerts, and a long list of places I want to see next.',
  sanctuary:'Low lights, a show to fall asleep to, and being maximum cuddly.',
  workshop:'LEGO, puzzles, drawing, and finally learning to sew.'
};

/* ---------- Arriving, and the ending ---------- */
const ARRIVE=['Okay. This is the place I am building, one year at a time.','Click anything. The doorways lead to the rest of my life.'];
const RETURN=['Back again. Good.'];
const ALL_FOUND='That is all six. Go look through the telescope in the Studio.';
const ENDING=['Contributing to something bigger than myself.','Concerts, trips, new food. Any adventure.','Strong, flexible, maybe even a runner.','LEGO, puzzles, a box full of memories.','Rabbit holes all the way down.','Low lights, a good show, happy to be me.'];
const ENDING_LAST='The world is my oyster.';

/* ---------- The projector film: one scene per room ---------- */
const FILM=[
  {room:'studio',caption:'Part of something bigger than me.'},
  {room:'terrace',caption:'Concerts, trips, and getting out of my shell.'},
  {room:'movement',caption:'Strong, flexible, still trying the running thing.'},
  {room:'workshop',caption:'LEGO, puzzles and a box full of memories.'},
  {room:'cinema',caption:'Follow every rabbit hole.'},
  {room:'sanctuary',caption:'Low lights. A good show. Happy to be me.'}
];

/* ---------- About (for anyone visiting from my portfolio) ---------- */
const ABOUT=['Somewhere in 2027 is my vision board for the year after graduation, built as a point-and-click game instead of a collage.','Six rooms stand for the six parts of the life I want: purpose, connection, vitality, play, discovery and rest. Every object says something I actually want from 2027.','Built with plain HTML, CSS and JavaScript: a camera that moves through one illustration, an adventure-game dialogue system, keepsakes, a journal that stays in your browser, and ambient sound made live in the browser.'];

/* ---------- Real titles on the Cinema bookshelf spines (x, top, bottom, width in % of the painting) ---------- */
const SPINES=[
  ['The Hunger Games',2.4,30.6,40,1.1],['Catching Fire',3.9,30.4,40,1.1],['Mockingjay',5.3,31,40,1.1,'dark'],['Songbirds & Snakes',6.65,31,40,1],['Sunrise on the Reaping',7.95,31.5,40,1],
  ['Shutter Island',9.4,17,24.5,1.1],['Coraline',10.6,18,25,.9],['Wall and Piece',11.7,18.5,25,.9],['The Virgin Suicides',12.85,19,25.5,.8],['Fight Club',13.85,19,25.5,.8],['Speak',14.9,19,25.5,.8]
];

/* ---------- Now showing: the screen's marquee ----------
   Built from my Letterboxd and Goodreads (Dec 2026). Add, remove or rewrite anything.
   Each item: [title, a note in my words]. "Up next" items can be punched as done. */
const NOW_SHOWING={
  intro:'302 films logged. 15 got five stars. Here is the wall of fame, and everything queued up for 2027.',
  pattern:'What my five stars have in common: someone quietly coming apart, usually with a twist. Plus a little chaos, and Coraline forever.',
  fiveStars:[
    ['Black Swan','The blueprint.'],
    ['Gone Girl','Read it, watched it, still not over it.'],
    ['The Virgin Suicides','Dreamy and devastating.'],
    ['Hereditary','On my GOATs list.'],
    ['Midsommar','The other GOAT.'],
    ['I, Tonya','Villain, victim, both.'],
    ['Annihilation','Beautiful and terrifying.'],
    ['The Shining','Classic for a reason.'],
    ['Get Out','Every detail matters.'],
    ['The Sixth Sense','A twist that still holds up.'],
    ['Bodies Bodies Bodies','Chaos, perfectly cast.'],
    ['Ma','Need Ma 2 ASAP.'],
    ['Cyberbully','No notes.'],
    ['Anastasia','YESSSSS.'],
    ['Coraline','My comfort movie, always.']
  ],
  queue:{
    films:{label:'Films',items:[
      ['Perfect Blue','The anime Black Swan borrowed from.'],
      ['Ex Machina','Same director as Annihilation.'],
      ['The Others','For anyone who loved The Sixth Sense.'],
      ['Nope','Get Out got five stars. Us got four and a half. Next.'],
      ['Weapons','Grounded horror, already on my watchlist.'],
      ['Spencer','A slow unraveling. Black Swan meets I, Tonya.'],
      ['Beau Is Afraid','Ari Aster, obviously.'],
      ['Fresh','For the Ma side of me.'],
      ['Memento','Another one where I want to be fooled.'],
      ['Pulp Fiction','Rewatch. I forgot what it is about.']
    ]},
    books:{label:'Books',items:[
      ['Mockingjay','Two books in, both 4.75 stars.'],
      ['Sunrise on the Reaping','Then the prequel the movie came from.'],
      ['Bunny','Mona Awad, her fastest and funniest.'],
      ['The Eyes Are the Best Part','Shelved it twice. Time to read it.'],
      ['The Virgin Suicides','A five-star movie. Now the book.'],
      ['Sharp Objects','Gillian Flynn before Gone Girl.'],
      ['We Have Always Lived in the Castle','Short, strange, unreliable.'],
      ['The Last House on Needless Street','For a twist I will not see coming.'],
      ['My Year of Rest and Relaxation','Been on the list forever.']
    ]},
    shows:{label:'Shows',items:[
      ['Entourage','Currently watching. Love it.'],
      ['Abbott Elementary','The Office was perfect. This is next.'],
      ['Yellowjackets','Teen girls, survival, a 90s soundtrack.'],
      ['Severance','Black Mirror, but a long story.'],
      ['Succession','Everyone says so.'],
      ['Mad Men','Marketing major homework.'],
      ['30 Rock','Comedy after The Office.'],
      ['Fleabag','Short, funny, devastating.']
    ]},
    games:{label:'Games',items:[
      ['Immortality','A mystery told through old film footage.'],
      ['Oxenfree','Life Is Strange energy.'],
      ['Signalis','For the SOMA in me.'],
      ['Inscryption','Stanley Parable-level weird.'],
      ['Doki Doki Literature Club','Go in knowing nothing.'],
      ['Heavy Rain','On the watch list for ages.'],
      ['The Forgotten City','A time loop mystery.'],
      ['BioShock','The classic I have never played.']
    ]}
  },
  done:'Punch a ticket when it is done. Your punches stay in this browser.'
};

/* ---------- The Terrace: postcards and ticket stubs ----------
   Each postcard: place, back (the note), and optional extras:
   fav:true (stars it), photo (the front), pos (where to center it), kicker (small line above the title),
   photos: [[file, caption], ...] adds a "See photos" button that opens a little gallery. */
const PC='assets/postcards/';
const POSTCARDS={
  been:[
    {place:'Barcelona',back:'Home for six months. My walk to class passed the Sagrada Família every day.',photo:PC+'barcelona-sagrada.jpg',pos:'center 30%',
     photos:[[PC+'barcelona-sagrada.jpg','The Sagrada Família, on my walk to class'],[PC+'barcelona-art.jpg','Barcelona is life'],[PC+'lego-sagrada.jpg','The LEGO store had one too'],[PC+'street-sunny.jpg','Walking everywhere'],[PC+'street-lights.jpg','Streets strung with lights'],[PC+'la-selva.jpg','La Selva']]},
    {place:'Switzerland',back:'Paragliding! I conquered my fear of heights, and it looked like a Mac wallpaper.',fav:true,photo:PC+'switzerland-paragliding.jpg',pos:'center 40%'},
    {place:'Morocco',back:'Four days on a bus, new food, and a desert that did not look real. I got out of my shell the most here.',fav:true,photo:PC+'morocco-desert.jpg',pos:'center 62%'},
    {place:'Prague',back:'My solo weekend. Very, very frightening. Very, very fun.'},
    {place:'Portugal',back:'Porto, Lisbon, colorful buildings and pastéis de nata.',photo:PC+'porto-bridge.jpg',pos:'center 60%',
     photos:[[PC+'porto-bridge.jpg','Porto'],[PC+'lisbon-pink-street.jpg','Pink Street in Lisbon'],[PC+'colorful-buildings.jpg','Colorful buildings'],[PC+'pasteis-de-nata.jpg','Pastéis de nata']]},
    {place:'London',back:'Big Ben at dusk, and a market full of chocolate-covered strawberries.',photo:PC+'london-big-ben.jpg',pos:'center 45%',
     photos:[[PC+'london-big-ben.jpg','Big Ben at dusk'],[PC+'market-strawberries.jpg','Chocolate-covered strawberries'],[PC+'takeaway-lunch.jpg','Lunch on the go in London']]},
    {place:'Milan',back:'Glass ceilings in Milan and a foggy day on Lake Como.',photo:PC+'milan-galleria.jpg',pos:'center 40%',
     photos:[[PC+'milan-galleria.jpg','The Galleria Vittorio Emanuele II'],[PC+'lake-fog.jpg','A foggy day on Lake Como']]},
    {place:'Valencia',back:'The City of Arts and Sciences looks like the future.',photo:PC+'valencia-arts-sciences.jpg',pos:'center 50%'},
    {place:'Art everywhere',kicker:'Every weekend',back:'Beautiful art wherever we went, and museums every weekend so I could nerd out.',photo:PC+'art-gallery-wall.jpg',pos:'center 40%',
     photos:[[PC+'art-gallery-wall.jpg','A gallery wall'],[PC+'barcelona-art.jpg','Barcelona is life'],[PC+'hope-mural.jpg','Hope'],[PC+'shutter-art.jpg','Even the shutters'],[PC+'kaws.jpg','KAWS, in Barcelona'],[PC+'record-wall.jpg','A wall of records']]},
    {place:'Museo Alien',kicker:'A favorite museum',back:'A museum all about the Alien films, run by one guy. My dad and I have seen them all. The detail was insane.'},
    {place:'And the rest',kicker:'More trips',back:'Ireland, Malta, Amsterdam and Madrid.'}
  ],
  next:[
    {place:'Japan',back:'Somewhere that feels like the future.'},
    {place:'South Korea',back:'Same reason. I want to see the technology up close.'},
    {place:'Canada',back:'So close, and I still have not been.'},
    {place:'Oregon',back:'More of the nature here at home.'},
    {place:'The Carolinas',back:'And honestly, everywhere else in the US too.'}
  ]
};
/* Photos from the dinner table: [file, caption] */
const ABROAD_FOOD=[[PC+'french-toast.jpg','French toast'],[PC+'pasteis-de-nata.jpg','Pastéis de nata in Portugal'],[PC+'eggs-on-toast.jpg','Eggs on toast'],[PC+'market-strawberries.jpg','Chocolate-covered strawberries in London'],[PC+'takeaway-lunch.jpg','Lunch on the go in London'],[PC+'la-selva.jpg','La Selva, in Barcelona']];
/* Concerts: [artist, date, venue, note]. Dream shows have no date yet. */
const CONCERTS={
  seen:[
    ['Billie Eilish','Feb 18, 2022','Madison Square Garden, NYC','Happier Than Ever Tour'],
    ['Dom Dolla','Aug 30, 2024','Forest Hills Stadium, Queens',''],
    ['Pierce the Veil','May 20, 2025','Madison Square Garden, NYC','I Can\u2019t Hear You Tour, with Sleeping With Sirens'],
    ['The Weeknd','Jun 7, 2025','MetLife Stadium, NJ','After Hours Til Dawn, with Playboi Carti'],
    ['Tame Impala','Apr 8, 2026','Passeig Ol\u00edmpic, Barcelona','While I was studying abroad'],
    ['R\u00dcF\u00dcS DU SOL','Apr 24, 2026','Passeig Ol\u00edmpic, Barcelona','While I was studying abroad']
  ],
  dream:[['Eminem'],['Lana Del Rey']]
};

