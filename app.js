'use strict';
/* Game engine. All the words live in story.js. */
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

let found=load('somewhere2027-keepsakes',[]);if(!Array.isArray(found))found=[];found=found.filter(k=>KEEPSAKES[k]);
let memories=load('somewhere2027-memories',[]);if(!Array.isArray(memories))memories=[];
let visited=load('somewhere2027-visited',[]);if(!Array.isArray(visited))visited=[];
function persist(){return store('somewhere2027-memories',memories)}
function collect(id){if(found.includes(id))return;found.push(id);store('somewhere2027-keepsakes',found);updateKeep();const k=KEEPSAKES[id];toast(k.sym+'  '+k.name+' added to your keepsakes');$('#satchel').classList.add('bump');if(found.length===6)setTimeout(()=>toast(ALL_FOUND),2700);setTimeout(()=>$('#satchel').classList.remove('bump'),700)}
function updateKeep(){$('#keepCount').textContent=found.length+'/6'}

const byId=id=>OBJECTS.find(o=>o.id===id);
let adv=Math.floor(Math.random()*ADVENTURES.length);
let sleepI=Math.floor(Math.random()*SLEEP_SHOWS.length);
function sleepShow(){sleepI=(sleepI+1)%SLEEP_SHOWS.length;say('Tonight',[SLEEP_SHOWS[sleepI]],[{label:'Something else',fn:sleepShow},BYE])}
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
  if(o.exit&&!o.talk){go(o.exit);return}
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
  const h=el('h3','About this project','about-h');content.append(h);ABOUT.forEach(p=>content.append(el('p',p)));
  content.append(el('p','Made by Zoe for the Handshake "Create Your 2027 Vision Board" challenge.','small'));
}

/* ---------- Camera ---------- */
let room='hub',pan={x:0,y:0},cam={s:1,tx:0,ty:0,bw:0,bh:0};
const HOME='assets/home.png',HOME_AR=1672/941,ROOM_AR=836/470;let curImg=HOME;

function layout(animate=true){
  const W=scene.clientWidth,H=scene.clientHeight,R=ROOMS[room],AR=curImg===HOME?HOME_AR:ROOM_AR;
  // base size: the whole illustration fitted inside the window
  const bw=Math.min(W,H*AR),bh=bw/AR,tall=W/H<1.1;
  const cover=Math.max(W/bw,H/bh);
  const s=(room==='hub'||R.img)&&!tall?(R.img?cover:1):cover*(tall?R.zp:R.z);
  const sw=bw*s,sh=bh*s,[cx,cy]=R.c;
  let tx=W/2-cx/100*sw+pan.x,ty=H/2-cy/100*sh+pan.y;
  tx=sw>W?Math.min(0,Math.max(W-sw,tx)):(W-sw)/2;
  ty=sh>H?Math.min(0,Math.max(H-sh,ty)):(H-sh)/2;
  cam={s,tx,ty,sw,sh};
  camera.style.transition=animate==='slow'?'transform 6s cubic-bezier(.45,0,.2,1)':animate?'':'none';
  camera.style.width=bw+'px';camera.style.height=bh+'px';
  camera.style.transform=`translate(${tx}px,${ty}px) scale(${s})`;
  document.documentElement.style.setProperty('--zoom',s);
  if(!animate){void camera.offsetWidth;camera.style.transition=''}
  placeDoors();
}
function placeDoors(){
  const box=$('#doorSigns');box.replaceChildren();
  if(room!=='hub'||world.classList.contains('intro')||world.classList.contains('ending'))return;
  OBJECTS.filter(o=>o.exit).forEach(o=>{const x=cam.tx+o.x/100*cam.sw,y=cam.ty+(o.y-o.h/2+4)/100*cam.sh;if(x<20||x>scene.clientWidth-20)return;
    const b=el('button','','door-sign');b.type='button';b.append(el('span',ROOMS[o.exit].name),el('small',ROOMS[o.exit].sub));b.style.top=Math.max(y,70)+'px';b.onclick=()=>go(o.exit);box.append(b);const half=b.offsetWidth/2+10;b.style.left=Math.min(Math.max(x,half),scene.clientWidth-half)+'px'});
}

let capT;
function roomCaption(text,tip){const c=$('#roomCaption');c.replaceChildren(el('p',text));if(tip){c.append(el('small',tip));visited.push('tip-drag');store('somewhere2027-visited',visited)}c.classList.add('on');clearTimeout(capT);capT=setTimeout(()=>c.classList.remove('on'),tip?6500:5200)}
function go(r){
  endDialog();$('#roomCaption').classList.remove('on');tag.classList.remove('on');closePanel();room=r;pan={x:0,y:0};world.dataset.room=r;setRoomSound(r);
  const img=ROOMS[r].img||HOME;
  if(img!==curImg){scene.classList.add('cut');setTimeout(()=>{const art=$('#art');art.src=img;curImg=img;world.classList.toggle('alt-art',img!==HOME);art.alt=ROOMS[r].name;const done=()=>{layout(false);scene.classList.remove('cut')};art.decode?art.decode().then(done,done):done()},380)}
  const R=ROOMS[r];$('#roomName').innerHTML='';$('#roomName').append(el('b',R.name),el('span',R.sub));
  if(img===curImg)layout(true);drawExits();markHotspots();
  if(r!=='hub'&&!visited.includes('room-'+r)){visited.push('room-'+r);store('somewhere2027-visited',visited);setTimeout(()=>{if(room===r)roomCaption(INTRO[r],matchMedia('(max-width:650px)').matches&&!visited.includes('tip-drag')?'Drag to look around.':'')},700)}
}
function drawExits(){
  const nav=$('#exits');nav.replaceChildren();
  if(room==='hub')return;
  const R=ROOMS[room],i=ORDER.indexOf(room);
  const mk=(target,cls,arrow,name)=>{const b=el('button','','exit '+cls);b.type='button';b.append(el('span',arrow,'arr'),el('span',name,'ex-lbl'));b.setAttribute('aria-label','Go to '+ROOMS[target].name);b.title=ROOMS[target].name;b.onclick=()=>go(target);nav.append(b)};
  if(R.left)mk(R.left,'left','‹',ROOMS[R.left].name);else nav.append(el('span','','exit-gap'));
  mk('hub','home','⌂',(i+1)+' of '+ORDER.length);
  if(R.right)mk(R.right,'right','›',ROOMS[R.right].name);else nav.append(el('span','','exit-gap'));
}

/* ---------- Hotspots ---------- */
const hs=$('#hotspots'),tag=$('#hoverTag');
OBJECTS.forEach((o,i)=>{
  const door=o.exit&&!o.talk;const b=el('button','','hotspot'+(door?' door':''));b.type='button';b.dataset.id=o.id;b.dataset.room=o.room;
  b.style.cssText=`--x:${o.x}%;--y:${o.y}%;--w:${o.w}%;--h:${o.h}%;--delay:${-i*.37}s`;
  b.dataset.label=door?'Go to '+ROOMS[o.exit].name:o.name;b.setAttribute('aria-label',b.dataset.label);
  b.append(el('span','','glint'));
  b.onclick=e=>{if(dragged)return;openObject(o)};
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){tag.textContent=b.dataset.label;tag.classList.add('on')}});
  b.addEventListener('pointerleave',()=>tag.classList.remove('on'));
  b.addEventListener('focus',()=>{const r=b.getBoundingClientRect();tag.textContent=b.dataset.label;tag.style.transform=`translate(${r.left+r.width/2}px,${r.top}px)`;tag.classList.add('on')});
  b.addEventListener('blur',()=>tag.classList.remove('on'));
  hs.append(b);
});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')tag.style.transform=`translate(${e.clientX}px,${e.clientY-14}px)`});
const spineLayer=el('div','','spines');spineLayer.setAttribute('aria-hidden','true');camera.append(spineLayer);
SPINES.forEach(([t,x,top,bot,w,dark])=>{const n=el('span',t,'spine-title'+(dark?' dark':''));const h=bot-top;
  // fit the title inside the spine: font size in container height units
  const f=Math.min(h/(t.length*.56),w*(836/470)*.78);n.style.cssText=`left:${x}%;top:${top+h/2}%;font-size:${f.toFixed(3)}cqh`;spineLayer.append(n)});
{const pt=el('span','THE HUNGER GAMES','page-title');spineLayer.append(pt)}
function markHotspots(){world.classList.toggle('in-cinema',room==='cinema');document.querySelectorAll('.hotspot').forEach(b=>{const on=b.dataset.room===room;b.hidden=!on;b.classList.toggle('new',!visited.includes(b.dataset.id)&&!b.classList.contains('door'))})}
let hintT;
function revealAll(){
  world.classList.add('reveal');const box=$('#hintLabels');box.replaceChildren();
  document.querySelectorAll('.hotspot:not([hidden]):not(.door)').forEach(b=>{const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;if(cx<0||cx>innerWidth||cy<0||cy>innerHeight)return;const t=el('span',b.dataset.label,'hint-label');t.style.left=Math.min(Math.max(cx,70),innerWidth-70)+'px';t.style.top=Math.min(Math.max(cy,90),innerHeight-90)+'px';box.append(t)});
  clearTimeout(hintT);hintT=setTimeout(()=>{world.classList.remove('reveal');box.replaceChildren()},3400);
}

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
function soundState(){const on=soundOn;$('#sound').setAttribute('aria-pressed',String(on));$('#soundLabel').textContent=on?'Sound on':'Sound';$('#sound').setAttribute('aria-label',on?'Turn sound off':'Turn on music and room sounds')}
$('#sound').onclick=toggleSound;
const motionBtn=$('#motion');let motionPaused=matchMedia('(prefers-reduced-motion:reduce)').matches;
{const saved=load('somewhere2027-motion',null);if(saved!==null)motionPaused=saved==='off'}
function setMotion(){world.classList.toggle('motion-paused',motionPaused);motionBtn.textContent=motionPaused?'▷':'Ⅱ';motionBtn.setAttribute('aria-pressed',String(motionPaused));motionBtn.setAttribute('aria-label',motionPaused?'Resume ambient animation':'Pause ambient animation')}
setMotion();motionBtn.onclick=()=>{motionPaused=!motionPaused;store('somewhere2027-motion',motionPaused?'off':'on');setMotion()};

$('#help').onclick=openHelp;$('#hint').onclick=revealAll;$('#journal').onclick=()=>openJournal();$('#satchel').onclick=openSatchel;$('#map').onclick=openMap;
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
room='horizon';layout(false);room='hub';
$('#stepIn').onclick=()=>{world.classList.remove('intro');world.dataset.room='hub';$('#opening').setAttribute('aria-hidden','true');go('hub');setTimeout(()=>{if(dlg.hidden&&room==='hub')say('Me',found.length?RETURN:ARRIVE,[BYE])},900)};
markHotspots();
let rz;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{if(world.classList.contains('intro')){room='horizon';layout(false);room='hub'}else layout(false)})});

/* ---------- The ending: out through the window ---------- */
function ending(){
  endDialog();closePanel();tag.classList.remove('on');
  if(curImg!==HOME){go('hub');setTimeout(ending,1300);return}
  world.classList.add('ending');room='end';$('#doorSigns').replaceChildren();layout('slow');
  const box=$('#ending'),lines=$('#endLines'),acts=$('#endActions'),fl=$('#floaters');
  box.hidden=false;lines.replaceChildren();acts.replaceChildren();fl.replaceChildren();
  Object.values(KEEPSAKES).forEach((k,i)=>{const f=el('span',k.sym,'floater');f.style.cssText=`left:${12+i*15}%;--d:${i*.9+1.5}s;--x:${(i%2?1:-1)*(10+i*4)}px`;fl.append(f)});
  const all=[...ENDING,ENDING_LAST],quick=world.classList.contains('motion-paused');
  all.forEach((t,i)=>setTimeout(()=>{if(!world.classList.contains('ending'))return;const p=el('p',t,i===all.length-1?'end-last':'');lines.replaceChildren(p)},quick?i*1400:3200+i*2600));
  setTimeout(()=>{if(!world.classList.contains('ending'))return;const y=el('div','2027','end-year');lines.append(y);
    acts.append(button('Back inside',()=>leaveEnding(),'step-in'),button('Play again',()=>{found=[];visited=[];store('somewhere2027-keepsakes',found);store('somewhere2027-visited',visited);updateKeep();leaveEnding()},'step-in ghost'))},quick?all.length*1400:3200+all.length*2600);
}
function leaveEnding(){world.classList.remove('ending');$('#ending').hidden=true;go('hub')}

/* ---------- Sound: soft piano + a different ambience in every room, made live in the browser ---------- */
let actx=null,soundOn=false,ambNow=null,noiseBuf=null;
function ctx(){if(!actx){actx=new (window.AudioContext||window.webkitAudioContext)();const n=actx.sampleRate*2;noiseBuf=actx.createBuffer(1,n,actx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}return actx}
function noise(dest,{type='lowpass',freq=800,q=.7,gain=.05,lfo=0,lfoDepth=0}={}){
  const a=ctx(),src=a.createBufferSource();src.buffer=noiseBuf;src.loop=true;
  const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=a.createGain();g.gain.value=gain;
  src.connect(f).connect(g).connect(dest);src.start();
  if(lfo){const o=a.createOscillator(),og=a.createGain();o.frequency.value=lfo;og.gain.value=lfoDepth;o.connect(og).connect(g.gain);o.start();return()=>{src.stop();o.stop()}}
  return()=>src.stop();
}
function blip(dest,{freq=2000,to=freq,dur=.08,gain=.05,type='sine',when=0}){
  const a=ctx(),t=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(40,to),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(dest);o.start(t);o.stop(t+dur+.05);
}
function every(ms,fn){fn();const id=setInterval(fn,ms);return()=>clearInterval(id)}
const AMBIENCE={
  hub:d=>[noise(d,{freq:300,gain:.012})],
  studio:d=>[noise(d,{freq:220,gain:.03}),every(1600,()=>{if(Math.random()<.5)for(let i=0;i<4+Math.random()*5|0;i++)blip(d,{freq:3200+Math.random()*800,dur:.03,gain:.012,type:'square',when:i*.09+Math.random()*.04})})],
  cinema:d=>[noise(d,{type:'bandpass',freq:140,q:1.2,gain:.05,lfo:18,lfoDepth:.025}),every(220,()=>{if(Math.random()<.35)blip(d,{freq:5000+Math.random()*3000,dur:.012,gain:.035,type:'square'})})],
  movement:d=>[noise(d,{freq:500,gain:.035,lfo:.12,lfoDepth:.025}),every(2600,()=>{if(Math.random()<.7){const p=[880,987.8,1174.7,1318.5,1568][Math.random()*5|0];blip(d,{freq:p,dur:2.4,gain:.03});blip(d,{freq:p*2.01,dur:1.4,gain:.008})}})],
  terrace:d=>[noise(d,{freq:420,gain:.03,lfo:.08,lfoDepth:.02}),every(1900,()=>{if(Math.random()<.65){const b=2400+Math.random()*1800;for(let i=0;i<2+Math.random()*3|0;i++)blip(d,{freq:b,to:b*1.5,dur:.09,gain:.025,when:i*.13})}})],
  sanctuary:d=>[noise(d,{type:'highpass',freq:900,gain:.03}),noise(d,{freq:1800,gain:.02,lfo:.2,lfoDepth:.01}),every(330,()=>{if(Math.random()<.5)blip(d,{freq:1400+Math.random()*900,to:600,dur:.05,gain:.012})})],
  workshop:d=>[noise(d,{freq:260,gain:.015}),every(1000,()=>blip(d,{freq:1900,to:1500,dur:.025,gain:.03,type:'triangle'}))]
};
function setRoomSound(r){
  if(!soundOn)return;const a=ctx();const key=AMBIENCE[r]?r:'hub';
  if(ambNow&&ambNow.key===key)return;
  if(ambNow){const old=ambNow;old.g.gain.setTargetAtTime(0,a.currentTime,.4);setTimeout(()=>old.stops.forEach(f=>f()),1800)}
  const g=a.createGain();g.gain.value=0;g.connect(a.destination);g.gain.setTargetAtTime(1,a.currentTime,.6);
  ambNow={key,g,stops:AMBIENCE[key](g)};
  piano.volume=key==='hub'?.5:.22;
}
async function toggleSound(){
  try{
    soundOn=!soundOn;
    if(soundOn){await ctx().resume();await piano.play();ambNow=null;setRoomSound(room==='end'||room==='horizon'?'hub':room)}
    else{piano.pause();if(ambNow){const old=ambNow;old.g.gain.setTargetAtTime(0,actx.currentTime,.2);setTimeout(()=>old.stops.forEach(f=>f()),600);ambNow=null}}
    soundState();
  }catch{soundOn=false;soundState();toast('The sound could not start. Try again.')}
}
