'use strict';
// Standalone, object-specific experiences. All personal additions remain on this device.
let objectCleanup=()=>{};
function stopObjectActivity(){objectCleanup();objectCleanup=()=>{}}
function experienceHead(name){content.replaceChildren();title(name)}
function storageGet(key,fallback){try{const v=JSON.parse(localStorage.getItem(key));return v??fallback}catch{return fallback}}
function storageSet(key,v){try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}}
const libraryBooks=[
 {name:'The Hunger Games',color:'#9a5b4f',height:220,tilt:-3,pages:[['My current rabbit hole','I cannot stop thinking about it. Panem is a whole country that runs on an audience.'],['Everyone is watching','Sponsors, ratings, costumes, a love story played for the cameras. The arena is a TV show, and the Capitol is the network.'],['The marketing of it all','Cinna turns Katniss into a brand. The Mockingjay becomes a campaign. Propaganda on both sides. It is basically a case study.'],['Where it leads','The Hunger Games, then reality TV, then spectacle and celebrity, then modern fandom. Next stop: why we love watching people compete.']]},
 {name:'Film movements',color:'#886c86',height:196,tilt:2,pages:[['A different way to see','Why can the same kind of story feel completely different depending on who films it? Explore the relationship between film form, art history and culture.'],['Expressionism & realism','How does a distorted set, dramatic shadow or stylized performance communicate a character’s inner world? What changes when the camera is trying to feel observational?'],['An investigation','Watch two contrasting films. Notice the framing, lighting, performances and the way the environment tells part of the story.'],['Rabbit hole','Where do movements cross over? Which later filmmakers seem to borrow from them? Make your own map of connections.']]},
 {name:'Creative circles',color:'#8b9273',height:215,tilt:-2,pages:[['A familiar face','Scorsese, Tarantino, Spielberg, Kubrick. The great visionaries of the last century kept coming back to the same faces to bring their visions to life.'],['Find a pattern','Scorsese had De Niro, then DiCaprio. Shutter Island was their fourth film together.'],['Look closer','Do the actors play similar roles each time? Do the films share an atmosphere? What changes as the collaborators grow and try different things?'],['A network of connections','Trace a person into another director’s world. What unexpected connections emerge when you follow the credits rather than the plot?']]},
 {name:'Banksy',color:'#5f6b73',height:190,tilt:3,pages:[['Wall and Piece','Art that shows up overnight, on a wall nobody asked about, and gets the whole world talking.'],['The anonymous artist','No face, no name, and still one of the most recognizable artists alive. The work does all the talking.'],['Art as a stunt','A painting that shreds itself the second it sells. Is that art, marketing, or both? That question is the fun part.'],['Rabbit hole','Exit Through the Gift Shop, then street art, then how a stunt becomes a story everyone shares.']]},
 {name:'Internet archaeology',color:'#b77e79',height:185,tilt:-3,pages:[['Old internet','The websites, communities and habits that came before the platforms we use today. What was lost? What keeps resurfacing?'],['Follow an artifact','Pick an old interface, forum, meme or digital trend. Track its context, who made it meaningful, and how its use changed.'],['Culture in the archive','A screenshot can reveal what people cared about, how they talked, and what technology allowed them to do. What is missing from the archive?'],['A new rabbit hole','Save an old web artifact or trace a cultural reference back to its origins. Let one question lead naturally to the next.']]}
];
function bookExperience(){
 function shelf(){experienceHead('The bookshelf');const shelf=el('div','','book-shelf');libraryBooks.forEach(b=>{const spine=el('button','','spine');spine.style.cssText='--book:'+b.color+';--h:'+b.height+'px;--tilt:'+b.tilt+'deg';spine.setAttribute('aria-label','Open '+b.name);spine.append(el('span','✧','book-mark'),el('span',b.name,'book-name'));spine.onclick=()=>openBook(b,0);shelf.append(spine)});content.append(shelf)}
 function openBook(b,index){experienceHead(b.name);const spread=el('div','','spread page-flip');for(let n=index;n<index+2;n++){const leaf=el('article','','page');const [heading,body]=b.pages[n];const text=el('div');text.append(el('h3',heading),el('p',body));leaf.append(text,el('span',String(n+1),'page-number'));spread.append(leaf)}content.append(spread);const nav=el('div','','object-tools book-nav');const prev=button('‹ Previous pages',()=>openBook(b,index-2)),next=button('Next pages ›',()=>openBook(b,index+2));prev.disabled=index===0;next.disabled=index+2>=b.pages.length;nav.append(prev,button('Back to bookshelf',shelf),next);content.append(nav)}
 shelf()
}

const SCRAP_KEY='somewhere2027-scrapbook-v1';
let collage=storageGet(SCRAP_KEY,[{id:'starter1',kind:'note',text:'Make things just because.',x:24,y:31,angle:-7,color:'#efd6d7'},{id:'starter2',kind:'note',text:'Try LEGO, drawing, and collages.',x:68,y:45,angle:6,color:'#efe2b6'},{id:'starter3',kind:'note',text:'A little room for unfinished ideas.',x:48,y:73,angle:-3,color:'#cfdfbf'}]);
if(!Array.isArray(collage))collage=[];
function scrapbookExperience(){
 experienceHead('The sketchbook');
 let selected=null,drag=null;
 const toolbar=el('div','','object-tools'),board=el('div','','cork');board.setAttribute('aria-label','Editable scrapbook');
 const noteBox=el('div','','scrap-input');noteBox.hidden=true;
 const note=el('textarea');note.placeholder='An idea, a thought, a little fragment…';note.maxLength=300;
 const editor=el('div'),file=el('input');file.type='file';file.accept='image/*';file.hidden=true;file.setAttribute('aria-label','Add a photograph');
 const count=el('span','Drag to move · select to remove'),remove=button('Remove selected',()=>{if(!selected)return;collage=collage.filter(x=>x.id!==selected);selected=null;save();render()});remove.disabled=true;
 const addText=button('+ Note',()=>{noteBox.hidden=false;note.focus()});const addPhoto=button('+ Photo',()=>file.click());const draw=button('+ Draw',drawing);
 toolbar.append(addText,addPhoto,draw,remove,count);noteBox.append(note,button('Pin note',()=>{let value=note.value.trim();if(!value)return;add({kind:'note',text:value,color:['#efd6d7','#f3e5b6','#ccdebe'][collage.length%3]});note.value='';noteBox.hidden=true},'primary'),button('Cancel',()=>noteBox.hidden=true));
 content.append(toolbar,board,noteBox,file,editor);
 function save(){if(!storageSet(SCRAP_KEY,collage))toast('Browser storage is full. Your changes are only saved for this session.')}
 function position(node,piece){node.style.left=piece.x+'%';node.style.top=piece.y+'%'}
 function select(id){selected=id;remove.disabled=!id;board.querySelectorAll('.scrap').forEach(n=>{const on=n.dataset.id===id;n.classList.toggle('selected',on);n.setAttribute('aria-pressed',String(on))})}
 function render(){board.replaceChildren();collage.forEach(piece=>{const n=el('button','','scrap '+piece.kind);n.dataset.id=piece.id;n.style.cssText='--angle:'+(piece.angle||0)+'deg;--paper:'+(piece.color||'#f8e5d6')+';--piece-width:'+(piece.kind==='note'?25:28)+'%';position(n,piece);if(piece.kind==='note'){n.textContent=piece.text}else{const img=el('img');img.src=piece.src;img.alt=piece.kind==='drawing'?'Your drawing':'Your photograph';img.draggable=false;n.append(img)}n.setAttribute('aria-label',(piece.kind==='note'?piece.text:piece.kind)+'; use arrow keys to move');n.setAttribute('aria-pressed',String(piece.id===selected));
 n.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;e.preventDefault();select(piece.id);n.focus({preventScroll:true});const r=board.getBoundingClientRect();drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:piece.x,y:piece.y,w:r.width,h:r.height};n.setPointerCapture(e.pointerId);n.classList.add('dragging')});
 n.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;piece.x=Math.max(12,Math.min(88,drag.x+(e.clientX-drag.startX)*100/drag.w));piece.y=Math.max(14,Math.min(86,drag.y+(e.clientY-drag.startY)*100/drag.h));position(n,piece)});
 const finish=()=>{if(drag){drag=null;save()}n.classList.remove('dragging')};n.addEventListener('pointerup',finish);n.addEventListener('pointercancel',finish);
 n.onclick=()=>select(piece.id);n.onkeydown=e=>{const delta={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];if(delta){e.preventDefault();piece.x=Math.max(12,Math.min(88,piece.x+delta[0]));piece.y=Math.max(14,Math.min(86,piece.y+delta[1]));position(n,piece);select(piece.id);save()}};
 board.append(n)});select(selected)}
 function add(piece){if(collage.length>=40){toast('This scrapbook is full. Remove an item first.');return}const n=collage.length;Object.assign(piece,{id:'piece-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),x:24+(n%3)*26,y:26+(Math.floor(n/3)%3)*24,angle:(n%2?-4:4)});collage.push(piece);selected=piece.id;save();render()}
 file.onchange=()=>{const f=file.files?.[0];if(!f)return;if(f.size>20*1024*1024){toast('Choose a photo under 20 MB.');file.value='';return}const url=URL.createObjectURL(f),img=new Image();img.onload=()=>{const c=document.createElement('canvas'),scale=Math.min(1,640/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff5e6';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);const src=c.toDataURL('image/jpeg',.78);URL.revokeObjectURL(url);if(board.isConnected)add({kind:'photo',src});file.value=''};img.onerror=()=>{URL.revokeObjectURL(url);toast('This image could not be loaded.');file.value=''};img.src=url};
 function drawing(){editor.replaceChildren();const pad=el('div','','drawing-pad'),canvas=el('canvas');canvas.width=560;canvas.height=300;canvas.setAttribute('aria-label','Draw with a mouse or touch');const ctx=canvas.getContext('2d');ctx.lineWidth=4;ctx.strokeStyle='#8c516d';ctx.lineCap='round';ctx.lineJoin='round';let down=false,hasDrawing=false;
 function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]}
 canvas.onpointerdown=e=>{e.preventDefault();down=true;hasDrawing=true;canvas.setPointerCapture(e.pointerId);const [x,y]=point(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke()};canvas.onpointermove=e=>{if(!down)return;ctx.lineTo(...point(e));ctx.stroke()};canvas.onpointerup=canvas.onpointercancel=()=>{down=false};
 const tools=el('div','','object-tools'),color=el('input');color.type='color';color.value='#8c516d';color.setAttribute('aria-label','Drawing color');color.oninput=()=>ctx.strokeStyle=color.value;tools.append(color,button('Clear',()=>{ctx.clearRect(0,0,canvas.width,canvas.height);hasDrawing=false}),button('Pin drawing',()=>{if(!hasDrawing){toast('Draw something first.');return}add({kind:'drawing',src:canvas.toDataURL('image/png')});editor.replaceChildren()},'primary'),button('Cancel',()=>editor.replaceChildren()));pad.append(canvas,tools);editor.append(pad)}
 render()
}

const MIRROR_KEY='somewhere2027-mirror-v1';
let affirmations=storageGet(MIRROR_KEY,[]);if(!Array.isArray(affirmations))affirmations=[];
function mirrorExperience(){experienceHead('The mirror');const wrap=el('div','','mirror-wrap'),glass=el('div','','mirror-glass'),display=el('div','','written'),form=el('div'),input=el('textarea','','mirror-input'),list=el('div','','mirror-list');input.placeholder='Something I want to believe about myself…';input.maxLength=180;input.setAttribute('aria-label','Write your own affirmation');let selected=0;
 function show(){display.textContent=affirmations[selected]||'A place for your own words.';display.className=affirmations.length?'written':'empty-reflection';list.replaceChildren();affirmations.forEach((a,i)=>{const row=el('div','','mirror-line');row.append(button(a,()=>{selected=i;show()}),button('×',()=>{affirmations.splice(i,1);selected=Math.max(0,Math.min(selected,affirmations.length-1));persist();show()},'plain'));list.append(row)})}
 function persist(){if(!storageSet(MIRROR_KEY,affirmations))toast('Saved for this session only.')}
 glass.append(display);form.append(el('p','Write something in your own words. What would you like to tell yourself?'),input,button('Write on the mirror',()=>{const a=input.value.trim();if(!a)return;affirmations.push(a);selected=affirmations.length-1;input.value='';persist();show()},'primary'),button('Another affirmation ↻',()=>{if(affirmations.length){selected=(selected+1)%affirmations.length;show()}}),list);wrap.append(glass,form);content.append(wrap);show()}

function cinemaExperience(){experienceHead('The projector');const cinema=el('div','','cinema'),screen=el('div','','film-screen'),shot=el('div','','film-shot'),caption=el('div','','film-caption'),indicator=el('div','','projector-light'),lamp=el('i'),status=el('span','Projector off'),controls=el('div','','cinema-controls');screen.append(shot,caption);indicator.append(lamp,status);cinema.append(screen,indicator,controls);content.append(cinema);
 const scenes=FILM.map(f=>{const R=ROOMS[f.room];if(R.img)return{img:R.img,size:'cover',pos:'50% 55%',caption:f.caption};const z=Math.max(2,R.z),p=c=>Math.min(100,Math.max(0,(c*z/100-.5)/(z-1)*100));return{img:'assets/home.png',size:z*100+'% auto',pos:p(R.c[0])+'% '+p(R.c[1])+'%',caption:f.caption}});
 let i=0,playing=false,timer=null,remaining=6600,start=0,ended=false;
 function clear(){clearTimeout(timer);timer=null}
 const play=button('▶ Turn on projector',()=>{if(playing){remaining=Math.max(100,remaining-(performance.now()-start));playing=false;clear();screen.className='film-screen paused';status.textContent='Paused';play.textContent='▶ Resume'}else{if(ended||!screen.classList.contains('paused'))show(i);ended=false;playing=true;screen.className='film-screen running';lamp.classList.add('on');status.textContent='Scene '+(i+1)+' of '+scenes.length;play.textContent='Ⅱ Pause';schedule()}},'primary');
 const next=button('Next scene ›',()=>{i=(i+1)%scenes.length;ended=false;show(i);screen.className='film-screen '+(playing?'running':'paused');lamp.classList.add('on');if(playing)schedule();else{status.textContent='Scene '+(i+1)+' of '+scenes.length;play.textContent='▶ Resume'}});
 const stop=button('■ Turn off',()=>{clear();playing=false;ended=false;i=0;remaining=6600;screen.className='film-screen';shot.style.opacity='0';caption.textContent='';lamp.classList.remove('on');status.textContent='Projector off';play.textContent='▶ Turn on projector'});
 function show(n){clear();shot.style.opacity='';shot.style.backgroundImage='url('+scenes[n].img+')';shot.style.backgroundSize=scenes[n].size;shot.style.backgroundPosition=scenes[n].pos;shot.style.animation='none';void shot.offsetWidth;shot.style.animation='';caption.textContent=scenes[n].caption;remaining=6600;status.textContent='Scene '+(n+1)+' of '+scenes.length}
 function schedule(){clear();start=performance.now();timer=setTimeout(()=>{if(!playing)return;if(i===scenes.length-1){playing=false;screen.className='film-screen paused';status.textContent='End of film';play.textContent='▶ Replay';ended=true;i=0;remaining=6600;return}i++;show(i);schedule()},remaining)}
 controls.append(play,next,stop);objectCleanup=()=>{clear();playing=false};
}

const QUEUE_KEY='somewhere2027-queue-v1';
let punched=storageGet(QUEUE_KEY,{});if(!punched||typeof punched!=='object'||Array.isArray(punched))punched={};
function nowShowingExperience(){
 const N=NOW_SHOWING,tabs=[['stars','Five stars'],...Object.entries(N.queue).map(([k,v])=>[k,v.label])];let tab='stars';
 experienceHead('Now showing');
 const marquee=el('div','','marquee');marquee.append(el('span','Tonight · 2027','marquee-kicker'),el('p',N.intro,'marquee-line'));
 const bar=el('div','','marquee-tabs'),board=el('div'),foot=el('p','','small');bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Now showing');
 content.append(marquee,bar,board,foot);
 function count(k){const items=N.queue[k].items;return items.filter(([t])=>punched[k+':'+t]).length}
 function render(){
  bar.replaceChildren();tabs.forEach(([k,label])=>{const b=button(k==='stars'?label:label+' · '+count(k)+'/'+N.queue[k].items.length,()=>{tab=k;render()},'marquee-tab'+(k===tab?' on':''));b.setAttribute('role','tab');b.setAttribute('aria-selected',String(k===tab));bar.append(b)});
  board.replaceChildren();
  if(tab==='stars'){board.className='stub-grid';N.fiveStars.forEach(([t,note])=>{const s=el('article','','stub gold');s.append(el('span','★★★★★','stub-stars'),el('b',t),el('span',note,'stub-note'));board.append(s)});foot.textContent=N.pattern;return}
  board.className='stub-list';N.queue[tab].items.forEach(([t,note],i)=>{const key=tab+':'+t,on=!!punched[key];const s=el('button','','stub'+(on?' punched':''));s.type='button';s.setAttribute('aria-pressed',String(on));s.setAttribute('aria-label',t+(on?', done':', not done yet')+'. '+note);
   const num=el('span',String(i+1).padStart(2,'0'),'stub-num'),txt=el('span','','stub-text');txt.append(el('b',t),el('span',note,'stub-note'));s.append(num,txt,el('span','','stub-hole'));
   s.onclick=()=>{if(punched[key])delete punched[key];else punched[key]=true;if(!storageSet(QUEUE_KEY,punched))toast('Saved for this session only.');else if(punched[key])toast('Ticket punched: '+t);render();board.querySelectorAll('.stub')[i]?.focus({preventScroll:true})};board.append(s)});
  foot.textContent=N.done}
 render()
}

function postcardsExperience(startTab){
 experienceHead('Postcards');let tab=startTab||'been';
 const bar=el('div','','marquee-tabs'),rack=el('div','','postcard-rack'),foot=el('p','','small');bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Postcards');
 content.append(el('p','Flip a postcard to read the back.','small'),bar,rack,foot);
 const tabs=[['been','Where I\u2019ve been'],['next','Where I\u2019m going']];
 function render(){
  bar.replaceChildren();tabs.forEach(([k,l])=>{const b=button(l,()=>{tab=k;render()},'marquee-tab'+(k===tab?' on':''));b.setAttribute('role','tab');b.setAttribute('aria-selected',String(k===tab));bar.append(b)});
  rack.replaceChildren();
  POSTCARDS[tab].forEach((c,i)=>{
   const slot=el('div','','postcard-slot');
   const card=el('button','','postcard'+(tab==='next'?' wish':'')+(c.fav?' fav':''));card.type='button';card.setAttribute('aria-pressed','false');card.style.setProperty('--tilt',((i%3)-1)*1.4+'deg');
   const front=el('span','','pc-front');if(c.photo){const img=el('img');img.src=c.photo;img.alt='';img.loading='lazy';if(c.pos)img.style.objectPosition=c.pos;front.append(img,el('span','','pc-shade'))}
   front.append(el('span',c.kicker||(tab==='next'?'Someday':'Greetings from'),'pc-kicker'),el('b',c.place,'pc-place'));if(c.fav)front.append(el('span','\u2605 Favorite','pc-fav'));
   const backSide=el('span','','pc-back'+(c.back.length>80?' long':''));backSide.append(el('span',c.back,'pc-note'),el('span','','pc-stamp'));
   card.append(front,backSide);card.setAttribute('aria-label',c.place+(c.fav?', a favorite':'')+'. '+c.back);
   card.onclick=()=>{const on=card.classList.toggle('flipped');card.setAttribute('aria-pressed',String(on))};slot.append(card);
   if(c.photos?.length){const more=button('See photos \u00b7 '+c.photos.length,()=>galleryExperience(c.place,c.photos,()=>postcardsExperience(tab)),'pc-more');slot.append(more)}
   rack.append(slot)});
  foot.textContent=tab==='been'?'Studied abroad in Barcelona for six months, and traveled from there. Photos are mine.':'Somewhere technologically advanced, and more of the nature at home.'}
 render()
}

function galleryExperience(name,photos,back){
 experienceHead(name);let i=0;
 if(back){const b=button('\u2039 All postcards',back,'outline');b.classList.add('gallery-back');content.prepend(b)}
 const frame=el('figure','','gallery'),img=el('img'),cap=el('figcaption'),nav=el('div','','gallery-nav'),count=el('span','','gallery-count');
 img.decoding='async';frame.append(img,cap);
 const prev=button('\u2039',()=>show(i-1),'outline'),next=button('\u203a',()=>show(i+1),'outline');prev.setAttribute('aria-label','Previous photo');next.setAttribute('aria-label','Next photo');
 nav.append(prev,count,next);
 const thumbs=el('div','','gallery-thumbs');
 photos.forEach(([src,c],n)=>{const t=el('button','','gallery-thumb');t.type='button';t.setAttribute('aria-label','Photo '+(n+1)+': '+c);const ti=el('img');ti.src=src;ti.alt='';ti.loading='lazy';t.append(ti);t.onclick=()=>show(n);thumbs.append(t)});
 function show(n){i=(n+photos.length)%photos.length;const [src,c]=photos[i];img.src=src;img.alt=c;cap.textContent=c;count.textContent=(i+1)+' / '+photos.length;thumbs.querySelectorAll('.gallery-thumb').forEach((t,k)=>t.classList.toggle('on',k===i));const ok=photos.length>1;prev.hidden=next.hidden=!ok}
 frame.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)});frame.tabIndex=0;
 let sx=null;frame.addEventListener('pointerdown',e=>{sx=e.clientX});frame.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>40)show(i+(e.clientX<sx?1:-1));sx=null});
 content.append(frame,nav);if(photos.length>1)content.append(thumbs);show(0)
}

function concertsExperience(){
 experienceHead('Ticket stubs');
 content.append(el('p','Every show I have been to, and the two I am still waiting on.','small'));
 const list=el('div','','stub-list concerts');
 CONCERTS.seen.forEach(([artist,date,venue,note],i)=>{const s=el('article','','stub punched-in');const num=el('span',String(i+1).padStart(2,'0'),'stub-num'),txt=el('span','','stub-text');txt.append(el('b',artist),el('span',venue+(note?' \u00b7 '+note:''),'stub-note'));s.append(num,txt,el('span',date,'stub-date'));list.append(s)});
 const dream=el('div','','stub-list concerts');
 CONCERTS.dream.forEach(([artist])=>{const s=el('article','','stub dream');const txt=el('span','','stub-text');txt.append(el('b',artist),el('span','Admit one. Date to be announced.','stub-note'));s.append(el('span','\u2605','stub-num'),txt,el('span','Someday','stub-date'));dream.append(s)});
 content.append(list,el('h3','The dream list','stub-heading'),dream)
}
