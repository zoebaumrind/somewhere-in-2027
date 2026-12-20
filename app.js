'use strict';
/* Somewhere in 2027 — a point-and-click walk through the life I'm building.
   One illustration, a camera that travels between six rooms, and a narrator (me). */

const $=s=>document.querySelector(s);
const world=$('#world'),scene=$('#scene'),camera=$('#camera'),panel=$('#panel'),content=$('#panelContent'),piano=$('#piano');
const el=(tag,text='',cls='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
function button(txt,fn,cls='outline'){const b=el('button',txt,cls);b.type='button';b.onclick=fn;return b}
function title(t,description=''){const h=el('h2',t);h.id='panelTitle';content.append(h);if(description)content.append(el('p',description))}
function paper(text){const n=el('div','','paper');n.append(el('p',text));content.append(n)}
let toastTimer;function toast(t){const n=$('#toast');n.textContent=t;n.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.classList.remove('show'),2400)}
function load(key,fallback){try{const v=JSON.parse(localStorage.getItem(key));return v??fallback}catch{return fallback}}
function store(key,v){try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}}

/* ---------- Rooms: [x, y, w, h] in % of the illustration ---------- */
const ROOMS={
  // c: the point the camera looks at (% of the illustration); z: zoom on wide screens; zp: zoom on tall phone screens
  hub:{name:'The living room',sub:'Look around',c:[50,50],z:1,zp:1},
  movement:{name:'The Movement Studio',sub:'Vitality',c:[9,36],z:3.2,zp:1.25,left:null,right:'cinema'},
  cinema:{name:'The Curiosity Cinema',sub:'Discovery',c:[28,33],z:2.5,zp:1.3,left:'movement',right:'studio'},
  studio:{name:'The Studio',sub:'Purpose',c:[54,30],z:1.75,zp:1.05,left:'cinema',right:'terrace'},
  terrace:{name:'The Terrace',sub:'Connection & adventure',c:[78,30],z:2.5,zp:1.3,left:'studio',right:'sanctuary'},
  sanctuary:{name:'The Sanctuary',sub:'Peace & self-trust',c:[93,38],z:3.1,zp:1.5,left:'terrace',right:'workshop'},
  workshop:{name:'The Workshop',sub:'Play & creation',c:[83,78],z:2.3,zp:1.3,left:'sanctuary',right:null}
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
let found=load('somewhere2027-keepsakes',[]);if(!Array.isArray(found))found=[];
let memories=load('somewhere2027-memories',[]);if(!Array.isArray(memories))memories=[];
let visited=load('somewhere2027-visited',[]);if(!Array.isArray(visited))visited=[];
function persist(){return store('somewhere2027-memories',memories)}
function collect(id){if(found.includes(id))return;found.push(id);store('somewhere2027-keepsakes',found);updateKeep();const k=KEEPSAKES[id];toast(k.sym+'  '+k.name+' added to your keepsakes');$('#satchel').classList.add('bump');setTimeout(()=>$('#satchel').classList.remove('bump'),700)}
function updateKeep(){$('#keepCount').textContent=found.length+'/6'}

/* ---------- Objects ---------- */
const BYE={label:'Keep exploring',fn:()=>endDialog()};
const OBJECTS=[
 // Living room (hub): doorways into each room, plus the garden and the couch
 {id:'go-movement',room:'hub',exit:'movement',x:10,y:36,w:18,h:34},
 {id:'go-cinema',room:'hub',exit:'cinema',x:27,y:30,w:14,h:36},
 {id:'go-studio',room:'hub',exit:'studio',x:54,y:30,w:28,h:34},
 {id:'go-terrace',room:'hub',exit:'terrace',x:79,y:34,w:12,h:44},
 {id:'go-sanctuary',room:'hub',exit:'sanctuary',x:95,y:38,w:9,h:30},
 {id:'go-workshop',room:'hub',exit:'workshop',x:84,y:80,w:26,h:30},
 {id:'garden',room:'hub',name:'The monstera',x:12,y:75,w:14,h:24,talk:()=>{const n=found.length+memories.length;return[n?`It's grown ${n} new ${n===1?'leaf':'leaves'}. One for every keepsake and memory I've collected.`:'It grows a little every time I collect a keepsake or write down something that actually happened.']},choices:[{label:'Write something down',fn:()=>{endDialog();openJournal(true)}},BYE]},
 {id:'couch',room:'hub',name:'The couch',x:36,y:60,w:22,h:22,talk:['The most important piece of furniture I will ever own.','Rule of this apartment: nobody has to be productive on the couch.'],choices:[BYE]},
 {id:'table',room:'hub',name:'The coffee table',x:56,y:61,w:12,h:12,talk:['A bowl of peaches, a candle, and a stack of books I am definitely going to finish.'],choices:[BYE]},

 // The Studio — purpose (the window and the city)
 {id:'city',room:'studio',name:'The city',x:56,y:24,w:12,h:20,talk:['Somewhere out there is a job in entertainment that keeps me busy but happy.'],choices:[
   {label:'What do I want from it?',fn:()=>say('The city',['People I can learn from. Work I get excited about.','And enough room left over to keep making my own things.'],[{label:'Imagine the first day',fn:()=>{say('The city',['Badge clipped on. Too early. Way too excited about the coffee machine.'],[BYE]);collect('badge')}},BYE])},
   {label:'What kind of work?',fn:()=>say('The city',['Figuring out why people care about things: audiences, fandoms, culture.','And somewhere creative ideas, research and actually making things happen all meet.'],[BYE])},BYE]},
 {id:'dome',room:'studio',name:'The glass dome',x:39,y:28,w:9,h:10,talk:['A building full of people way more experienced than me.','In a good way. I want to be the one asking too many questions.'],choices:[BYE]},
 {id:'bridge',room:'studio',name:'The bridge',x:63,y:35,w:12,h:6,talk:['Getting from here to there: one application, one coffee chat, one project at a time.'],choices:[BYE]},
 {id:'sky',room:'studio',name:'The sky',x:50,y:12,w:24,h:9,talk:['I could watch it change all day.'],choices:[{label:'Watch the light change',fn:()=>{cycleTime();say('The sky',['Look at that.'],[{label:'Again',fn:()=>{cycleTime()}},BYE])}},BYE]},
 {id:'telescope',room:'studio',name:'The telescope',x:66,y:40,w:7,h:17,talk:()=>found.length>=6?['Everything I collected is in the satchel. The lens is clear for the first time.','The world is my oyster.']:[TELESCOPE[Math.floor(Math.random()*TELESCOPE.length)],`(The lens is a little foggy. ${6-found.length} keepsake${6-found.length===1?'':'s'} still out there.)`],choices:[{label:'Look again',fn:()=>openObject(byId('telescope'))},BYE]},

 // The Curiosity Cinema — discovery
 {id:'books',room:'cinema',name:'The bookshelf',x:27,y:22,w:12,h:10,talk:['Every rabbit hole I am currently down, in book form.'],choices:[{label:'Pull a book off the shelf',fn:()=>experience('The bookshelf',bookExperience)},BYE]},
 {id:'record',room:'cinema',name:'The record player',x:26,y:36,w:8,h:6,talk:()=>[piano.paused?'Soft piano. The right soundtrack for doing nothing in particular.':'It is already playing. Still a good song.'],choices:()=>[{label:piano.paused?'Drop the needle':'Lift the needle',fn:async()=>{await toggleSound();endDialog()}},BYE]},
 {id:'vinyl',room:'cinema',name:'The record collection',x:25,y:45,w:8,h:7,talk:['Every one of these has a scene I can picture when I hear it.'],choices:[{label:'Pull one out',fn:()=>{say('The records',['Tucked between two sleeves: a little film reel.','Things to notice next time I watch something: the sound, what the camera is saying, the colors that keep repeating, the smallest choices an actor makes.'],[BYE]);collect('reel')}},BYE]},
 {id:'poster',room:'cinema',name:'The little poster',x:31.5,y:46,w:5,h:7,talk:['It is a projector, if you know where to press.'],choices:[{label:'Switch on the projector',fn:()=>experience('The projector',cinemaExperience)},BYE]},
 {id:'crystal',room:'cinema',name:'The salt lamp',x:31,y:35,w:4,h:7,talk:['Glows like it knows something.'],choices:[BYE]},

 // The Movement Studio — vitality
 {id:'mat',room:'movement',name:'The yoga mat',x:11,y:47,w:12,h:6,talk:['I want to feel strong, flexible and at home in my body.','Moving because I like what it can do, not to fix anything.'],choices:[
   {label:'Stretch',fn:()=>say('The yoga mat',['Slow down. Breathe. Get a little more comfortable every time.'],[BYE])},
   {label:'Lift something heavy',fn:()=>say('The yoga mat',['Keep showing up for the lifts. Celebrate feeling capable.'],[BYE])},BYE]},
 {id:'painting',room:'movement',name:'The painting',x:3.5,y:32,w:6,h:12,talk:['It looks like someone mid-spin. I would like to be that someone.'],choices:[{label:'Sign up for a dance class',fn:()=>{say('The painting',['Be terrible at it. Have fun anyway. Go back next week.'],[BYE]);collect('shoes')}},BYE]},
 {id:'outside',room:'movement',name:'The garden windows',x:15,y:28,w:8,h:16,talk:['There is a whole route out there I have never walked.'],choices:[{label:'Go for a walk',fn:()=>say('The garden windows',['New route. Fresh air. No destination.'],[BYE])},BYE]},
 {id:'lantern',room:'movement',name:'The paper lantern',x:9,y:17,w:5,h:9,talk:['Soft light for stretching at the end of a long day.'],choices:[BYE]},

 // The Terrace — connection & adventure
 {id:'table-t',room:'terrace',name:'The side table',x:81,y:48,w:6,h:6,talk:['Someone left something under the glass.'],choices:[{label:'Look closer',fn:()=>{ticket();collect('ticket')}},BYE]},
 {id:'chair',room:'terrace',name:'The wicker chair',x:84,y:40,w:7,h:10,talk:['The best seat for a long conversation that was supposed to be quick.'],choices:[{label:'Who should I invite?',fn:()=>ticket()},BYE]},
 {id:'wisteria',room:'terrace',name:'The wisteria',x:76,y:10,w:9,h:15,talk:['Every friendship I have now started with someone saying "want to come?"'],choices:[BYE]},
 {id:'view',room:'terrace',name:'The far city',x:73,y:27,w:8,h:10,talk:['Day trips I have not taken yet. No complicated itinerary required.'],choices:[BYE]},

 // The Sanctuary — peace & self-trust
 {id:'bed',room:'sanctuary',name:'The bed',x:95,y:43,w:9,h:12,talk:['A ridiculously comfortable bed.','Excited to go to sleep. Happy to wake up as myself.'],choices:[{label:'Get in',fn:()=>{say('The bed',['Phone down. A few pages. Nothing else needs doing right now.'],[BYE]);collect('mask')}},BYE]},
 {id:'lamp',room:'sanctuary',name:'The bedside lamp',x:92.5,y:37,w:3,h:5,talk:()=>[world.classList.contains('lamp')?'Lights low. It is nighttime in here now.':'One click and the whole place goes soft.'],choices:()=>[{label:world.classList.contains('lamp')?'Turn the lights back up':'Dim the lights',fn:()=>{world.classList.toggle('lamp');endDialog()}},BYE]},
 {id:'mirror',room:'sanctuary',name:'The round mirror',x:98,y:25,w:4,h:9,talk:['I am happy to be myself. I want to actually believe that.'],choices:[{label:'Look in the mirror',fn:()=>experience('The mirror',mirrorExperience)},BYE]},
 {id:'chair-s',room:'sanctuary',name:'The journal on the chair',x:88,y:38,w:5,h:8,talk:['My 2027 journal. Things that actually happened.'],choices:[{label:'Open it',fn:()=>{endDialog();openJournal()}},BYE]},

 // The Workshop — play & creation
 {id:'sketchbook',room:'workshop',name:'The sketchbook',x:83,y:82,w:16,h:12,talk:['A place for making things that never need to go on my portfolio.'],choices:[{label:'Open the scrapbook',fn:()=>experience('The sketchbook',scrapbookExperience)},BYE]},
 {id:'brushes',room:'workshop',name:'The pencil cups',x:80,y:72,w:8,h:10,talk:['What would I make today?'],choices:[
   {label:'Build something pointless',fn:()=>{say('The pencil cups',['A LEGO brick, rolling around between the brushes. Perfect.'],[BYE]);collect('brick')}},
   {label:'Cut up a magazine',fn:()=>say('The pencil cups',['Cut, layer, combine. Keep whatever feels like me.'],[BYE])},
   {label:'Start the weird idea',fn:()=>say('The pencil cups',['The one I keep thinking about. Today, badly, on purpose.'],[BYE])},BYE]},
 {id:'paints',room:'workshop',name:'The watercolors',x:77,y:91,w:10,h:6,talk:['Twelve colors. Zero pressure to be good at this.'],choices:[{label:'Paint something',fn:()=>experience('The sketchbook',scrapbookExperience)},BYE]},
 {id:'desklamp',room:'workshop',name:'The desk lamp',x:97,y:59,w:6,h:12,talk:['The light that stays on when I lose track of time making something.'],choices:[BYE]}
];
const byId=id=>OBJECTS.find(o=>o.id===id);
const TELESCOPE=['Leave a little room for the things you do not know you are going to love yet.','There is a version of this year you have not imagined. That is a good thing.','Zoom out. It is bigger than it looks from in here.','Something good is closer than the horizon.'];
const ADVENTURES=['Try a new class with a friend.','A movie screening, then talking about it for hours.','A dinner where everyone brings something.','A museum or gallery I have never been to.','Live music somewhere new.','A day trip with no complicated itinerary.','Go even if I do not know anyone there.'];
let adv=Math.floor(Math.random()*ADVENTURES.length);
function ticket(){adv=(adv+1)%ADVENTURES.length;say('Admit one',[ADVENTURES[adv]],[{label:'Another one',fn:()=>ticket()},BYE],{ticket:true})}

/* ---------- Dialogue ---------- */
const dlg=$('#dialog'),dText=$('#dialogText'),dChoices=$('#choices');
let queue=[],pending=[],typing=null,full='';
function say(name,lines,choices=[BYE],opt={}){
  $('#dialogName').textContent=name;dlg.classList.toggle('ticket',!!opt.ticket);
  queue=lines.slice();pending=choices;dlg.hidden=false;world.classList.add('talking');nextLine();
}
function nextLine(){
  dChoices.replaceChildren();clearInterval(typing);
  full=queue.shift()||'';let i=0;dText.textContent='';
  const reduce=world.classList.contains('motion-paused');
  if(reduce){dText.textContent=full;afterLine();return}
  typing=setInterval(()=>{i+=2;dText.textContent=full.slice(0,i);if(i>=full.length){clearInterval(typing);typing=null;afterLine()}},18);
}
function afterLine(){
  if(queue.length){$('#dialogSkip').hidden=false;return}
  $('#dialogSkip').hidden=true;
  pending.forEach((c,i)=>{const b=button(c.label,c.fn,'choice');if(i===0)setTimeout(()=>b.focus({preventScroll:true}),0);dChoices.append(b)});
}
function advance(){if(typing){clearInterval(typing);typing=null;dText.textContent=full;afterLine();return}if(queue.length)nextLine()}
$('#dialogSkip').onclick=advance;dText.onclick=advance;
function endDialog(){clearInterval(typing);typing=null;dlg.hidden=true;world.classList.remove('talking');document.querySelectorAll('.hotspot.selected').forEach(n=>n.classList.remove('selected'))}

function openObject(o){
  if(!o)return;
  if(o.exit){go(o.exit);return}
  if(!visited.includes(o.id)){visited.push(o.id);store('somewhere2027-visited',visited);markHotspots()}
  document.querySelectorAll('.hotspot').forEach(n=>n.classList.toggle('selected',n.dataset.id===o.id));
  const lines=typeof o.talk==='function'?o.talk():o.talk,choices=typeof o.choices==='function'?o.choices():o.choices;
  say(o.name,lines,choices);
}

/* ---------- Close-ups (books, mirror, projector, scrapbook) ---------- */
function experience(name,build){endDialog();openPanel(true);build()}
function openPanel(dark){stopObjectActivity?.();content.replaceChildren();panel.classList.toggle('experience',!!dark);panel.hidden=false;world.classList.add('panel-open');panel.scrollTop=0;requestAnimationFrame(()=>{const h=$('#panelTitle');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}})}
function closePanel(){if(typeof stopObjectActivity==='function')stopObjectActivity();panel.hidden=true;world.classList.remove('panel-open')}
$('#back').onclick=closePanel;$('#close').onclick=closePanel;

function openJournal(write){
  openPanel(false);title('My 2027 journal','Things that actually happened this year. Private, saved in this browser.');
  const wrap=el('div','','journal-form'),label=el('label','Something to remember'),input=el('textarea');label.htmlFor='entry';input.id='entry';input.placeholder='A thought, an idea, or something that actually happened…';
  wrap.append(label,input,button('Save to journal',()=>{const t=input.value.trim();if(!t){input.focus();return}memories.push({id:Date.now(),theme:ROOMS[room].name,text:t,date:new Date().toLocaleDateString()});const ok=persist();toast(ok?'Saved. The monstera grew a leaf.':'Saved for this session only');openJournal()},'primary'));
  content.append(wrap);if(write)setTimeout(()=>input.focus(),50);
  if(!memories.length)content.append(el('p','No entries yet. There is a whole year ahead.','small'));
  memories.slice().reverse().forEach(m=>{const n=el('div','','memory');n.append(el('small',m.theme+' · '+m.date),el('div',m.text),button('Remove',()=>{memories=memories.filter(v=>v.id!==m.id);persist();openJournal()},'plain'));content.append(n)});
}
function openSatchel(){
  openPanel(false);title('Keepsakes',found.length>=6?'All six. The telescope in the Studio has something to show you.':'One is hidden in every room. Click around and say yes to things.');
  const grid=el('div','','keep-grid');
  Object.entries(KEEPSAKES).forEach(([id,k])=>{const has=found.includes(id),c=el('div','','keep'+(has?' has':''));c.append(el('span',has?k.sym:'?','keep-sym'),el('b',has?k.name:'Not found yet'),el('small',has?k.note:'Somewhere in '+ROOMS[k.room].name));grid.append(c)});
  content.append(grid);
}
function openMap(){
  openPanel(false);title('Rooms','Jump anywhere. Or walk, using the arrows at the edges of each room.');
  [['hub'],...ORDER.map(r=>[r])].forEach(([r])=>{const R=ROOMS[r],b=el('button','','list-btn');b.type='button';const left=el('div');left.append(el('b',R.name),el('span',' '+R.sub));b.append(left,el('span',r===room?'You are here':'Go ›'));b.onclick=()=>{closePanel();go(r)};content.append(b)});
}
function openHelp(){
  openPanel(false);title('How to play');
  paper('Click anything that catches your eye. I will tell you what I think about it.');
  content.append(el('p','Use the arrows at the edges to walk between rooms, or Rooms to jump. Each room hides one keepsake. Collect all six and look through the telescope.'),el('p','Drag to look around when the room is bigger than your screen. Press Tab to step through objects with the keyboard. Notes stay in this browser.','small'));
  content.append(button('Show me what I can click',()=>{closePanel();revealAll()},'primary'));
}

/* ---------- Camera ---------- */
let room='hub',pan={x:0,y:0},cam={s:1,tx:0,ty:0,bw:0,bh:0};
const AR=1672/941;
function layout(animate=true){
  const W=scene.clientWidth,H=scene.clientHeight,R=ROOMS[room];
  // base size: the whole illustration fitted inside the window
  const bw=Math.min(W,H*AR),bh=bw/AR,tall=W/H<1.1;
  const cover=Math.max(W/bw,H/bh);
  const s=room==='hub'&&!tall?1:cover*(tall?R.zp:R.z);
  const sw=bw*s,sh=bh*s,[cx,cy]=R.c;
  let tx=W/2-cx/100*sw+pan.x,ty=H/2-cy/100*sh+pan.y;
  tx=sw>W?Math.min(0,Math.max(W-sw,tx)):(W-sw)/2;
  ty=sh>H?Math.min(0,Math.max(H-sh,ty)):(H-sh)/2;
  cam={s,tx,ty,sw,sh};
  camera.style.transition=animate?'':'none';
  camera.style.width=bw+'px';camera.style.height=bh+'px';
  camera.style.transform=`translate(${tx}px,${ty}px) scale(${s})`;
  document.documentElement.style.setProperty('--zoom',s);
  if(!animate){void camera.offsetWidth;camera.style.transition=''}
}
function go(r){
  endDialog();tag.classList.remove('on');closePanel();room=r;pan={x:0,y:0};world.dataset.room=r;
  const R=ROOMS[r];$('#roomName').innerHTML='';$('#roomName').append(el('b',R.name),el('span',R.sub));
  layout(true);drawExits();markHotspots();
  if(r!=='hub'&&!visited.includes('room-'+r)){visited.push('room-'+r);store('somewhere2027-visited',visited);setTimeout(()=>{if(room===r&&dlg.hidden)say(R.name,[INTRO[r]],[BYE])},800)}
}
const INTRO={
  movement:'Feeling strong, flexible, energized. At home in my body.',
  cinema:'History, cinema, music, symbolism. The rabbit holes live in here.',
  studio:'A career in entertainment that challenges me and surrounds me with inspiring people.',
  terrace:'New friends, spontaneous plans, things I have not discovered yet.',
  sanctuary:'Slow mornings. Restful evenings. Self-talk I actually believe.',
  workshop:'Making things, being bad at something new. Creativity outside of work.'
};
function drawExits(){
  const nav=$('#exits');nav.replaceChildren();
  if(room==='hub')return;
  const R=ROOMS[room];
  const mk=(target,cls,arrow)=>{const b=el('button','','exit '+cls);b.type='button';b.append(el('span',arrow,'arr'),el('span',ROOMS[target].name,'ex-lbl'));b.setAttribute('aria-label','Go to '+ROOMS[target].name);b.onclick=()=>go(target);nav.append(b)};
  if(R.left)mk(R.left,'left','‹');
  if(R.right)mk(R.right,'right','›');
  mk('hub','down','⌄');
}

/* ---------- Hotspots ---------- */
const hs=$('#hotspots'),tag=$('#hoverTag');
OBJECTS.forEach((o,i)=>{
  const b=el('button','','hotspot'+(o.exit?' door':''));b.type='button';b.dataset.id=o.id;b.dataset.room=o.room;
  b.style.cssText=`--x:${o.x}%;--y:${o.y}%;--w:${o.w}%;--h:${o.h}%;--delay:${-i*.37}s`;
  const label=o.exit?ROOMS[o.exit].name:o.name;b.dataset.label=o.exit?'Go to '+label:label;b.setAttribute('aria-label',b.dataset.label);
  b.append(el('span','','glint'));
  b.onclick=e=>{if(dragged)return;openObject(o)};
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){tag.textContent=b.dataset.label;tag.classList.add('on')}});
  b.addEventListener('pointerleave',()=>tag.classList.remove('on'));
  b.addEventListener('focus',()=>{const r=b.getBoundingClientRect();tag.textContent=b.dataset.label;tag.style.transform=`translate(${r.left+r.width/2}px,${r.top}px)`;tag.classList.add('on')});
  b.addEventListener('blur',()=>tag.classList.remove('on'));
  hs.append(b);
});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')tag.style.transform=`translate(${e.clientX}px,${e.clientY-14}px)`});
function markHotspots(){document.querySelectorAll('.hotspot').forEach(b=>{const on=b.dataset.room===room;b.hidden=!on;b.classList.toggle('new',!visited.includes(b.dataset.id)&&!b.classList.contains('door'))})}
function revealAll(){world.classList.add('reveal');setTimeout(()=>world.classList.remove('reveal'),2600)}

/* ---------- Drag to look around (only when the room is bigger than the window) ---------- */
let drag=null,dragged=false;
scene.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,px:pan.x,py:pan.y,id:e.pointerId};dragged=false});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!dragged&&Math.hypot(dx,dy)<7)return;if(!dragged){dragged=true;scene.classList.add('looking')}pan.x=drag.px+dx;pan.y=drag.py+dy;layout(false);
  // keep pan inside bounds so it does not build up past the edge
  const W=scene.clientWidth,H=scene.clientHeight,[cx,cy]=ROOMS[room].c;pan.x=cam.tx-(W/2-cx/100*cam.sw);pan.y=cam.ty-(H/2-cy/100*cam.sh)});
addEventListener('pointerup',()=>{if(!drag)return;drag=null;scene.classList.remove('looking');setTimeout(()=>dragged=false,0)});
scene.addEventListener('click',e=>{if(!e.target.closest('.hotspot')&&!dragged&&!dlg.hidden)endDialog()});

/* ---------- Light, sound, motion ---------- */
const TIMES=['sunset','night','morning'],TL=['Sunset','Night','Morning'],TS=['☀','☾','☼'];let step=0;
function cycleTime(){step=(step+1)%3;world.classList.remove(...TIMES,'lamp');world.classList.add(TIMES[step]);$('#timeLabel').textContent=TL[step];$('#time .sym').textContent=TS[step];$('#time').setAttribute('aria-label','Change the light. Current: '+TIMES[step])}
$('#time').onclick=cycleTime;
piano.volume=.55;
function soundState(){const on=!piano.paused;$('#sound').setAttribute('aria-pressed',String(on));$('#soundLabel').textContent=on?'Playing':'Music';$('#sound').setAttribute('aria-label',on?'Pause the piano':'Play soft piano')}
async function toggleSound(){try{if(piano.paused)await piano.play();else piano.pause();soundState()}catch{toast('The music could not start. Try again.')}}
$('#sound').onclick=toggleSound;piano.addEventListener('play',soundState);piano.addEventListener('pause',soundState);
const motionBtn=$('#motion');let motionPaused=matchMedia('(prefers-reduced-motion:reduce)').matches;
{const saved=load('somewhere2027-motion',null);if(saved!==null)motionPaused=saved==='off'}
function setMotion(){world.classList.toggle('motion-paused',motionPaused);motionBtn.textContent=motionPaused?'▷':'Ⅱ';motionBtn.setAttribute('aria-pressed',String(motionPaused));motionBtn.setAttribute('aria-label',motionPaused?'Resume ambient animation':'Pause ambient animation')}
setMotion();motionBtn.onclick=()=>{motionPaused=!motionPaused;store('somewhere2027-motion',motionPaused?'off':'on');setMotion()};

$('#help').onclick=openHelp;$('#journal').onclick=()=>openJournal();$('#satchel').onclick=openSatchel;$('#map').onclick=openMap;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!panel.hidden)closePanel();else if(!dlg.hidden)endDialog();else if(room!=='hub'&&!world.classList.contains('intro'))go('hub');return}
  if(!dlg.hidden&&(e.key===' '||e.key==='Enter')&&(typing||queue.length)&&!e.target.closest('.choice')){e.preventDefault();advance()}
  if(e.key==='h'&&!e.target.closest('textarea,input'))revealAll();
});

/* ---------- Ambient life (anchored to real details in the art) ---------- */
[[42,30],[47,49],[61,52],[54,25],[67,65],[37,57]].forEach(([x,y],i)=>{const s=el('span','','star');s.style.cssText=`left:${x}%;top:${y}%;--dur:${13+i*1.7}s;animation-delay:${-i*2.4}s`;$('#stars').append(s)});
[[32,19],[38,14],[43,15],[54,17],[66,16],[76,15],[81,17],[84,21],[79,12],[85,15]].forEach(([x,y],i)=>{const s=el('span','','petal');s.style.cssText=`left:${x}%;top:${y}%;--dur:${11+(i%4)*2.8}s;--delay:${-i*3.7-3}s`;$('#outdoorLife').append(s)});
[[74,45],[77,39],[82,40],[84,47],[63,41],[66,44],[80,48]].forEach(([x,y],i)=>{const s=el('span','','firefly');s.style.cssText=`left:${x}%;top:${y}%;--dur:${8+i*1.4}s;--delay:${-i*2.9}s`;$('#outdoorLife').append(s)});
[[44.7,27.2],[45.1,26.8],[46.6,26.5],[47.7,27.9],[48.2,22.8],[48.1,24.4],[49.4,29.1],[51.9,30.8],[52.1,31.9],[59.7,31.1],[60.1,32.3],[61.5,30.6],[62.1,34.7],[65.5,37.2],[65.9,36.6],[79.2,29.6],[80,30.1],[84.4,30.5],[87.1,32.9]].forEach(([x,y],i)=>{const s=el('span','','city-light');s.style.cssText=`left:${x}%;top:${y}%;--glow:${.26+(i%4)*.11};--delay:${-i*1.31}s`;$('#cityLights').append(s)});
for(let i=0;i<4;i++){const b=el('span','','sky-bird');b.style.cssText=`--bird-y:${19+i*2.7}%;--bird-duration:${15+i*3}s;animation-delay:${-i*5}s`;b.append(el('i'),el('i'));$('#birds').append(b)}

/* ---------- Opening: the open window ---------- */
updateKeep();world.classList.add('intro');world.dataset.room='intro';
room='studio';layout(false);room='hub';
$('#stepIn').onclick=()=>{world.classList.remove('intro');world.dataset.room='hub';$('#opening').setAttribute('aria-hidden','true');go('hub');setTimeout(()=>{if(dlg.hidden&&room==='hub')say('Me',[found.length?'Back again. Good.':'Okay. This is the place I am building, one year at a time.','Click anything. The doorways lead to the rest of my life.'],[BYE])},900)};
markHotspots();
let rz;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{if(world.classList.contains('intro')){room='studio';layout(false);room='hub'}else layout(false)})});
