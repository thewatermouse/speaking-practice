{const $=i=>document.getElementById(i),body=document.body,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('speak.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('speak.'+k,JSON.stringify(v))}catch{}}};
const SIZE=['Empty','A few','Half full','Full'],CSIZE=['One person','Three','Eight','Fifteen'],MOOD={warm:'Friendly',neutral:'Neutral',restless:'Distracted'};
const NAMES=['Maya','Tom','Priya','Luis','Hannah','Kofi','Yuki','Elena','Sam','Nadia','Ben','Aisha','Marco','Ines','Jo'];
const TOPICS=['Your favorite meal\n\n• What it is and where you first had it\n• How it is made\n• Who you would cook it for','A place you would go back to\n\n• Where it is\n• One thing you saw there\n• Why it stayed with you','Something you are good at\n\n• How you got started\n• The part people get wrong\n• One tip for a beginner','What you do for a living, explained to a ten-year-old\n\n• What you do all day\n• Who it helps\n• The best bit','A small thing that makes your day better\n\n• What it is\n• When you started\n• Why others should try it','A film or book you recommend\n\n• What it is about, without spoilers\n• Your favorite moment\n• Who would love it'];
const QS={classroom:['Can you give us an example?','What was the hardest part for you?','How did you get interested in this?','Could you explain that last bit again?'],
 press:['What is the one thing you want people to take away from this?','Why now?','What happens next?','What would you say to people who disagree with you?'],
 theater:['What inspired you to talk about this?','What surprised you most along the way?','Where should someone start if they want to learn more?'],
};
// Kinds of video call. first: asked as soon as the call starts.
const KINDS={
 meeting:{name:'Team meeting',done:'in the team meeting',qs:['Sorry, could you go over that last point once more?','How would this work in practice?','What do you need from us?','What would you do first?']},
 interview:{name:'Job interview',done:'in the job interview',first:'Thanks for joining. Could you start by telling us about yourself?',qs:['Why are you interested in this job?','Can you tell us about a time something went wrong at work?','What are you most proud of?','How do you like to work with other people?','What would you want to do in your first month?'],last:'Do you have any questions for us?'},
 class:{name:'Class talk',done:'in front of the class',qs:['Can you give us an example?','Where did you find that information?','Could you explain that last bit again?','What was the hardest part?','What would you look into next?']},
 press:{name:'Press briefing',done:'at the press briefing',who:', reporter,',qs:['What is the one thing you want people to take away from this?','Why now?','What happens next?','What would you say to people who disagree with you?','When will people see a difference?']}};
let S={room:'call',size:1,mood:'warm',min:2,notes:'',mic:false,cam:false,before:5,odd:false,kind:'meeting',...store.get('setup',{})};if(!ROOMS[S.room])S.room='call';if(!KINDS[S.kind])S.kind='meeting';
let log=store.get('rounds',[]),view='setup',R=null,tele=null,xr=null,round=null,tts=null,video=null;
const save=()=>store.set('setup',S),mmss=s=>(s/60|0)+':'+String(s%60|0).padStart(2,'0'),sizes=()=>S.room=='call'?CSIZE:SIZE;

// ---------- renderer
let gl;try{gl=new THREE.WebGLRenderer({canvas:$('c'),antialias:true})}catch{$('load').textContent='This browser cannot show 3D. Try a recent Chrome, Edge, Safari or the browser in your headset.';throw 0}
gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.toneMapping=THREE.ACESFilmicToneMapping;gl.xr.enabled=true;gl.xr.setReferenceSpaceType('local-floor');
let ratio=Math.min(devicePixelRatio||1,1.75);gl.setPixelRatio(ratio);
const scene=new THREE.Scene(),rig=new THREE.Group(),cam=new THREE.PerspectiveCamera(52,1,.05,80),tcam=new THREE.PerspectiveCamera(37,1.6,.05,12),eye=new THREE.Vector3();rig.add(cam);scene.add(rig);cam.rotation.order='YXZ';
const stage=$('stage');let W=0,H=0,look={x:0,y:-.07,tx:0,ty:-.07},tiles=[];
function size(){W=stage.clientWidth;H=stage.clientHeight;if(!gl.xr.isPresenting)gl.setSize(W,H,false);cam.aspect=W/H;cam.fov=W/H<.8?66:52;cam.updateProjectionMatrix();layout()}
const ro=new ResizeObserver(size);ro.observe(stage);

function open(id){body.dataset.room=id;if(R)R.dispose();R=Rooms.load(scene,id);R.id=id;R.cap=R.def.sizes.map(n=>Math.min(n,Math.round(R.seats.length*.97)));gl.toneMappingExposure=R.exposure;Sound.room(R.def.reverb);gl.shadowMap.needsUpdate=true;apply();R.crowd.setPhase('listen');place(1);$('load').hidden=true}
function apply(){R.crowd.setCount(R.cap[S.size]);R.crowd.setMood(S.mood);
  if(R.def.call)R.crowd.people.forEach(p=>p.off=S.mood=='restless'&&p.rank%4==2||S.mood=='neutral'&&p.rank%7==5);makeTiles()}
function place(k){ // k runs 0 to 1 from the door to the lectern
  const[a,b]=[R.from,R.eye],e=k*k*(3-2*k);cam.position.set(a[0]+(b[0]-a[0])*e,a[1]+(k<1&&k>0?Math.abs(Math.sin(k*13))*.028:0),a[2]+(b[2]-a[2])*e);look.walk=(1-Math.min(1,Math.max(0,(k-.45)/.55)))*(k<1?1:0)}

// ---------- the call grid
function makeTiles(){const T=$('tiles');T.textContent='';tiles=[];if(!R.def.call){if(video)video.remove();return}
  if(cast().length){const list=cast().slice(0,R.cap[S.size]);R.crowd.setCount(0);list.forEach((c,i)=>{const d=document.createElement('div'),s=document.createElement('span'),v=document.createElement('video');d.className='tile real';s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM6 11a6 6 0 0 0 12 0M12 17v4M4 3l16 18"/></svg><u><i></i><i></i><i></i></u>';s.append(c.name);const ini=document.createElement('b');ini.textContent=c.name.slice(0,2);d.append(ini);v.muted=v.loop=v.playsInline=v.autoplay=true;v.preload='auto';v.src='clips/'+c.f;v.style.objectPosition=(c.x??50)+'% 30%';v.addEventListener('loadedmetadata',()=>{v.currentTime=Math.random()*v.duration*.8;v.play().catch(()=>{})},{once:true});d.append(v,s);T.append(d);tiles.push({d,i,real:c})});self_(T);return}
  const ps=R.crowd.people.map((p,i)=>({p,i})).filter(o=>o.p.here).sort((a,b)=>a.p.rank-b.p.rank);
  for(const{p,i}of ps){const d=document.createElement('div'),s=document.createElement('span');d.className='tile'+(p.off?' off':'');s.textContent=NAMES[i];if(p.off){const b=document.createElement('b');b.textContent=NAMES[i].slice(0,2);d.append(b)}d.append(s);T.append(d);tiles.push({d,i,p})}
  self_(T)}
const cast=()=>{if(!R.def.call)return[];const fits=c=>!c.moods||c.moods.includes(S.mood);return[...CLIPS.filter(fits),...CLIPS.filter(c=>!fits(c))]};
const heads=()=>R.def.call&&cast().length?Math.min(cast().length,R.cap[S.size]):R.crowd.count; // how many people are here
function self_(T){const me=document.createElement('div'),s=document.createElement('span');me.className='tile me';s.textContent='You';if(video)me.append(video);else{const b=document.createElement('b');b.textContent='You';me.append(b)}me.append(s);T.append(me);if(video)video.play().catch(()=>{});tiles.push({d:me,me:true});layout()}
function layout(){if(!R||!R.def.call||!W)return;const live=view=='live',n=tiles.length,g=8,side=live&&W>760&&!$('card').hidden||live&&W>760&&!$('question').hidden?330:0,low=live&&W<=760&&!($('card').hidden&&$('question').hidden)?H*.25:0,top=live?58:12,bot=(live?(W<520?124:76):12)+low,aw=W-20-side,full=H-top-bot,ah=live&&deck.on?Math.max(84,full*(n>9?.3:.24)):full;let best={a:0};
  $('deck').hidden=!(live&&deck.on);if(live&&deck.on)Object.assign($('deck').style,{left:'10px',top:top+ah+10+'px',width:aw+'px',height:full-ah-10+'px'});
  for(let c=1;c<=n;c++){const r=Math.ceil(n/c);let w=(aw-g*(c-1))/c,h=(ah-g*(r-1))/r;const q=Math.min(1.78,Math.max(W<520?.8:1.25,w/h));if(w/h>q)w=h*q;else h=w/q;if(w*h>best.a)best={a:w*h,c,r,w,h}}
  $('tiles').classList.toggle('mini',best.w<118);
  const{c,r,w,h}=best,y0=top+(ah-(h*r+g*(r-1)))/2;
  tiles.forEach((t,i)=>{const row=i/c|0,inRow=row==r-1?n-c*(r-1):c,x0=(W-side-(w*inRow+g*(inRow-1)))/2;t.x=x0+(i%c)*(w+g);t.y=y0+row*(h+g);t.w=w;t.h=h;Object.assign(t.d.style,{left:t.x+'px',top:t.y+'px',width:w+'px',height:h+'px'})})}

// ---------- your slides: pictures you pick, or a window you share. Both stay in this browser
const deck={on:false,pics:[],i:0,stream:null};
function slide(k){if(!deck.pics.length)return;deck.i=Math.max(0,Math.min(deck.pics.length-1,k));const im=$('deckPic');im.src=deck.pics[deck.i].url;im.alt='Your slide '+(deck.i+1);$('deckN').textContent=`${deck.i+1} of ${deck.pics.length}`;$('deckPrev').disabled=!deck.i;$('deckNext').disabled=deck.i==deck.pics.length-1}
function share(on){deck.on=on;const pic=!deck.stream;$('deckPic').hidden=$('deckNav').hidden=!pic;$('deckVid').hidden=pic;if(!on){deck.stream?.getTracks().forEach(t=>t.stop());deck.stream=null;$('deckVid').srcObject=null}shareBtn();layout()}
const canShare=()=>!!navigator.mediaDevices?.getDisplayMedia&&!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
function shareBtn(){$('bShare').hidden=!R?.def.call||!(deck.pics.length||canShare());$('bShare').textContent=deck.on?'Stop sharing':deck.pics.length?'Show slides':'Share a window';$('bShare').setAttribute('aria-pressed',deck.on)}
async function toggleShare(){if(deck.on)return share(false);if(deck.pics.length){slide(deck.i);return share(true)}
  const here=round;try{const st=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false,selfBrowserSurface:'exclude'});if(round!=here||!round){st.getTracks().forEach(t=>t.stop());return}
    deck.stream=st;$('deckVid').srcObject=st;$('deckVid').play().catch(()=>{});st.getVideoTracks()[0].onended=()=>{if(deck.stream==st)share(false)};share(true)}
  catch(e){if(round)hint(e.name=='NotAllowedError'?'Nothing was shared. You can try again any time.':'This browser can\'t share a window here. Add pictures of your slides in the setup instead.',5)}}
function pickSlides(files){const l=[...files].filter(f=>f.type.startsWith('image/')).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));if(l.length){deck.pics.forEach(p=>URL.revokeObjectURL(p.url));deck.pics=l.map(f=>({url:URL.createObjectURL(f)}));deck.i=0}slideNote(files.length&&!l.length)}
function slideNote(bad){const n=deck.pics.length;$('slidesNote').textContent=bad?'Those files are not pictures. Save your slides as PNG or JPG first.':n?`${n} slide${n>1?'s':''} ready. Press "Show slides" during the call.`:canShare()?'Or press "Share a window" during the call to show any window, such as PowerPoint.':'Save your slides as pictures first.';$('slidesDrop').hidden=!n;$('slidesAdd').textContent=n?'Pick other pictures':'Add pictures of your slides'}

// ---------- one frame
let last=0,slow=0,frames=0,shT=0;
gl.setAnimationLoop(ms=>{if(!R||!W)return;const dt=Math.min(.1,(ms-last)/1000||.016),t=ms/1000;last=ms;const inXR=gl.xr.isPresenting;
  if(!inXR&&!document.hidden&&frames++>40&&(slow+=(dt-slow)*.03)>.04&&ratio>.8){ratio=Math.max(.8,ratio*.75);gl.setPixelRatio(ratio);size();slow=0;frames=0}
  flow(dt);
  look.x+=(look.tx-look.x)*(1-Math.exp(-dt*10));look.y+=(look.ty-look.y)*(1-Math.exp(-dt*10));
  if(!inXR){const sway=view=='live'||calm?0:Math.sin(t*.16)*.1;cam.rotation.set(look.y,look.x+sway+(look.walk||0)*1.15*Math.sign(R.from[0]),0)}
  else vrFrame(dt);
  cam.getWorldPosition(eye);R.crowd.update(dt,t,eye);
  R.update?.(t,dt,{crowd:R.crowd,flash:!calm&&R.crowd.count>0&&(view!='live'||round?.state=='talk'),onFlash(){if(view=='live')Sound.shutter()}});Sound.update(dt);
  // shadows barely move, so refresh them a few times a second
  gl.shadowMap.autoUpdate=false;if((shT-=dt)<0){gl.shadowMap.needsUpdate=true;shT=inXR?.25:.08}
  if(R.def.call){gl.setScissorTest(false);gl.setViewport(0,0,W,H);gl.setClearColor('#16202e');gl.clear();const bg=scene.background;scene.background=null;gl.setScissorTest(true);
    for(const q of tiles)if(!q.me&&!q.real&&!q.p.off){const y=H-q.y-q.h;gl.setViewport(q.x,y,q.w,q.h);gl.setScissor(q.x,y,q.w,q.h);tcam.aspect=q.w/q.h;tcam.fov=q.w/q.h<1.2?42:36;tcam.updateProjectionMatrix();tcam.position.copy(R.cams[q.i]);tcam.rotation.set(-.03,0,0);gl.render(scene,tcam)}
    gl.setScissorTest(false);scene.background=bg}
  else{gl.setViewport(0,0,W,H);gl.render(scene,cam)}});

// ---------- small signs of life on the call
const real=()=>R.def.call&&cast().length>0,tile=i=>tiles.find(t=>t.i===i),who=i=>cast()[i].name;
function arrive(){if(!real())return;const ts=tiles.filter(t=>t.real),here=round;ts.forEach((t,n)=>{t.d.classList.add('away');setTimeout(()=>{t.d.classList.remove('away');if(round==here&&round.state=='enter'){hint(who(t.i)+' joined',2);if(n<4)Sound.join()}},500+n*Math.min(620,2100/ts.length))})}
function emoji(i,e){const t=tile(i);if(!t||t.d.classList.contains('away'))return;t.d.querySelector('em')?.remove();const m=document.createElement('em');m.textContent=e;m.setAttribute('aria-hidden','true');t.d.append(m);setTimeout(()=>m.remove(),3200)}
function someone(talker){ // a person who can ask or react; people whose clip shows them speaking ask more often
  const l=tiles.filter(t=>t.real&&!t.d.classList.contains('away')&&t.i!==round?.lastAsk),p=l.length?l:tiles.filter(t=>t.real),w=talker?p.flatMap(t=>t.real.talks?[t,t,t]:S.mood=='warm'||!t.real.moods.includes('restless')?[t]:[]):p;return pick(w.length?w:p).i}
function react(){const n=heads(),few=(k,set)=>{const done=new Set;for(let j=0;j<k;j++){const i=someone();if(!done.has(i)){done.add(i);setTimeout(()=>round?.state=='talk'&&emoji(i,pick(set)),j*rand(350,800))}}};
  if(S.mood=='warm')few(Math.min(n,1+Math.random()*3|0),['👍','❤️','😊','👏','👍']);
  else if(S.mood=='neutral'){if(Math.random()<.5)few(1,['👍'])}
  else if(n>2){const t=tile(someone());if(t&&t.i!==round.hand){t.d.classList.add('away');setTimeout(()=>t.d.classList.remove('away'),rand(5000,9000))}}}
function life(dt,talk){const r=round;r.nextHand??=Math.min(rand(22,34),S.min*60*.55);r.nextReact??=rand(12,20);
  const open=!$('question').hidden||r.q;
  if(Mic.live){if(talk){r.spoke=(r.spoke||0)+dt;r.gap=0}else{r.gap=(r.gap||0)+dt;if(r.gap>.9&&r.spoke>6){r.spoke=0;react()}}}
  else if((r.nextReact-=dt)<0){r.nextReact=rand(13,26);react()}
  if(S.odd){r.slipT??=Math.min(rand(16,26),S.min*60*.4);if((r.slipT-=dt)<0&&!open)slip()}
  if(!open&&r.hand==null&&(r.nextHand-=dt)<0){const i=someone(true);r.hand=i;tile(i)?.d.classList.add('hand');$('bAsk').textContent=who(i)+' has a question';Sound.join(.5)}}
function lowerHand(){if(round){round.hand=null;round.nextHand=rand(S.mood=='restless'?30:20,45)}tiles.forEach(t=>t.d.classList.remove('hand'));$('bAsk').textContent='Take a question'}
// optional: things that go wrong on real calls. Each one passes by itself.
const SLIP=[
 {cut:1,say:['Sorry, you cut out for a second. Could you repeat that?','Sorry to jump in. Can you go back one step?','Sorry, I have to stop you there. Can we have the short version?']},
 {noise:1,say:['Oops, sorry, that was me. Go on.','Sorry, I thought I was on mute.']},
 {phone:1,say:['Yes, hi. No, I am in a meeting. I will call you back.','Did you feed the dog? Oh. Sorry, everyone.']},
 {drop:1},{freeze:1}];
function speakUp(i,text,sec){const t=tile(i);if(!t)return;t.d.classList.add('talk');hint(who(i)+': '+text,sec);say(text,i);const here=round;setTimeout(()=>{if(round==here&&!round?.q)t.d.classList.remove('talk','say')},sec*1000)}
function slip(){const r=round,l=SLIP.filter(s=>!(r.slips||=[]).includes(s)&&!(s.drop&&heads()<2)),s=pick(l.length?l:SLIP.filter(s=>!s.drop));r.slips.push(s);const i=someone(true),n=who(i),ok=f=>()=>{if(round==r&&r.state=='talk')f()};
  body.dataset.slip=Object.keys(s)[0];
  if(s.drop){tile(i).d.classList.add('away');hint(n+' left the call',4);setTimeout(()=>{if(round!=r)return;tile(i)?.d.classList.remove('away');ok(()=>{hint(n+' is back',3);Sound.join()})()},9000)}
  else if(s.freeze){const v=[...$('tiles').querySelectorAll('.real video')];v.forEach(x=>x.pause());$('tiles').classList.add('frozen');hint('Your connection is unstable',5);setTimeout(()=>{$('tiles').classList.remove('frozen');v.forEach(x=>x.isConnected&&x.play().catch(()=>{}));ok(()=>hint('You are back. Carry on where you were.',4))()},5200)}
  else if(s.noise){const t=tile(i).d;t.classList.add('talk','say');Sound.typing(3.4);setTimeout(ok(()=>{if(!r.q)speakUp(i,pick(s.say),4)}),3600)}
  else speakUp(i,pick(s.say),6);
  r.slipT=rand(32,55)}
const WAIT=['Take your time.','No rush, we are listening.','Whenever you are ready.'];

// ---------- a round of practice
const hint=(s,sec=4)=>{$('hint').textContent=s;$('hint').classList.toggle('on',!!s);clearTimeout(hint.t);if(s)hint.t=setTimeout(()=>$('hint').classList.remove('on'),sec*1000)};
const setView=v=>{view=v;body.dataset.view=v;$('setup').hidden=v!='setup';$('done').hidden=v!='done';size()};
async function devices(){ // asked for only after a click; the round goes on without them
  const no=[];if(S.mic&&!Mic.live)try{await Mic.open()}catch{no.push('microphone')}
  if(S.room=='call'&&S.cam&&!video)try{const st=await navigator.mediaDevices.getUserMedia({video:{width:640}});video=document.createElement('video');video.muted=video.playsInline=true;video.srcObject=st;makeTiles()}catch{no.push('camera')}
  $('permNote').textContent=no.length?`The ${no.join(' and ')} isn't available here. You can practice without it.`:'';return no}
function closeDevices(){Mic.close();if(video){video.srcObject.getTracks().forEach(t=>t.stop());video.remove();video=null}}
async function start(vr){start.vr=!!vr;save();Sound.start();
  let session=null;if(vr)try{session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor','hand-tracking']})}catch{$('permNote').textContent='The headset did not start. Put it on and try again.';return}
  $('enter').disabled=true;await devices();$('enter').disabled=false;
  round={state:'enter',t:0,walk:0,quiet:0,steps:0,asked:[],before:S.before,over:false};$('card').textContent=S.notes;$('goal').textContent=mmss(S.min*60);$('clock').textContent='0:00';$('bar').firstElementChild.style.width=0;
  $('question').hidden=true;$('breath').hidden=true;look.tx=0;look.ty=-.07;apply();lowerHand();round.nextHand=null;R.crowd.lower();R.crowd.setPhase('chat');$('bAsk').hidden=!heads();
  setView('live');notes();if(session)await beginVR(session);else if(calm||R.def.call)round.walk=R.def.call&&real()?.1:.6;arrive();share(false);deck.i=0;
  Sound.murmur(heads()?Math.min(.5,(R.def.call?.06:.13)+heads()*.004):0);hint(R.def.call&&heads()?'People are joining…':'',3)}
const notes=()=>{$('card').hidden=$('bNotes').getAttribute('aria-pressed')!='true'||!S.notes.trim()||round?.state=='enter';layout()};
function flow(dt){if(!round||view!='live')return;const r=round;if(body.dataset.state!=r.state)body.dataset.state=r.state;
  if(r.state=='enter'){r.walk+=dt/(R.def.call||xr?3:5);const k=Math.min(1,r.walk);if(!R.def.call&&!xr)place(calm?1:k);
    if(!R.def.call&&!xr&&!calm&&k<.95&&Math.floor(k*9)>r.steps){r.steps++;Sound.step()}
    if(k>.72&&!r.hush){r.hush=1;R.crowd.setPhase('listen');Sound.murmur(0)}
    if(r.walk>1.18){r.state='talk';place(1);notes();hint(heads()?'Take your time. Start when you are ready.':'The room is all yours. Start when you are ready.');const f=R.def.call&&heads()&&KINDS[S.kind].first;if(f){const here=r;setTimeout(()=>{if(round==here){hint('');ask(f)}},1400)}}return}
  if(r.state=='bow'){if((r.bow-=dt)<0)finish();return}
  if(r.state!='talk')return;
  r.t+=dt;$('clock').textContent=mmss(r.t);$('bar').firstElementChild.style.width=Math.min(100,r.t/(S.min*60)*100)+'%';
  if(r.t>S.min*60&&!r.over){r.over=true;hint('That is your time. Finish whenever you like.',6)}
  let talk=false;if(Mic.live){Mic.read();talk=Mic.talking();tiles.at(-1)?.d.classList.toggle('talk',talk&&R.def.call);
    if(talk){if(r.quiet>2.5&&S.mood!='restless')R.crowd.people.forEach(p=>{if(Math.random()<.5){p.look='you';p.next=rand(2,6)}});r.quiet=0}else if((r.quiet+=dt)>9&&!$('hint').classList.contains('on')&&$('question').hidden){r.quiet=-16;const i=real()&&S.mood!='restless'?someone():null;hint(i==null?'A pause is fine. Pick it up wherever you like.':`${who(i)}: ${pick(WAIT)}`);if(i!=null&&S.mood=='warm')emoji(i,'🙂')}}
  if(real())life(dt,talk);
  if((r.noise=(r.noise??6)-dt)<0){r.noise=S.mood=='restless'?rand(3,9):rand(9,22);if(heads()>2&&!R.def.call)Math.random()<.5?Sound.cough():Sound.creak()}
  if(r.lastM!==S.mood){r.lastM=S.mood;Sound.murmur(S.mood=='restless'&&!R.def.call&&heads()>5?.07:0)}}
function ask(first){if(!round||round.state!='talk'||!$('question').hidden)return;let i;if(real()){i=round.hand??someone(true);round.lastAsk=i;lowerHand()}else{if(!R.crowd.raise())return;i=R.crowd.asker}
  if(!cast().length&&R.crowd.people[i].off){const v=R.crowd.people.findIndex(p=>p.here&&!p.off);R.crowd.asker=i=v}
  const all=R.def.call?KINDS[S.kind].qs:QS[R.id],left=all.filter(q=>!round.asked.includes(q)),q=typeof first=='string'?first:!left.length&&R.def.call&&KINDS[S.kind].last&&!round.asked.includes(KINDS[S.kind].last)?KINDS[S.kind].last:pick(left.length?left:all);round.asked.push(q);round.q=q;
  const here=round;setTimeout(()=>{if(round!=here||round.state!='talk')return;$('qwho').textContent=R.def.call?(cast()[i]?.name||NAMES[i])+(KINDS[S.kind].who||'')+' asks':R.id=='press'?'A reporter asks':'Someone asks';$('qtext').textContent=q;$('question').hidden=false;layout();tiles.find(t=>t.i==i)?.d.classList.add('talk');drawDesk();say(q,real()?i:null)},R.def.call?500:1300)}
// The device's own voices. Each person on the call keeps the same one, matched to them where the voice's name tells us.
const FEM=/female|zira|aria|jenny|michelle|ana\b|ava|emma|libby|sonia|maisie|natasha|clara|neerja|samantha|victoria|karen|moira|tessa|fiona|susan|hazel|heera|allison|serena|kate|google us english/i,MAS=/\bmale|david|mark|guy|eric|roger|steffan|andrew|brian|christopher|ryan|thomas|william|liam|prabhat|daniel|alex|fred|george|james|ravi|sean|arthur|oliver|aaron|rishi/i;
function voice(i){const all=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)),c=cast()[i],fit=all.filter(v=>c.v=='f'?FEM.test(v.name)&&!/\bmale/i.test(v.name):MAS.test(v.name)&&!/female/i.test(v.name)),nice=fit.filter(v=>/natural|online|premium|enhanced|google/i.test(v.name)),l=nice.length?nice:fit.length?fit:all,k=CLIPS.indexOf(c);
  return{v:l[k%(l.length||1)],pitch:fit.length?.94+k%5*.04:c.v=='f'?1.15:.8}}
function say(q,i){const t=i==null?null:tile(i)?.d,quiet=()=>t?.classList.remove('say');t?.classList.add('say');clearTimeout(say.t);if(!Sound.on){say.t=setTimeout(quiet,2600);return}
  if(tts){say.t=setTimeout(quiet,1200+q.length*65);tts.speak(q,{language:'en',voice:['airy','buttery','glassy','rounded'][i==null?Math.random()*4|0:i%4]}).catch(()=>{});return}
  say.t=setTimeout(quiet,1500+q.length*80);
  try{const u=say.u=new SpeechSynthesisUtterance(q);u.lang='en-US';if(i!=null){const o=voice(i);if(o.v){u.voice=o.v;u.lang=o.v.lang}u.pitch=o.pitch;u.rate=.97}u.onend=quiet;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}
try{speechSynthesis.getVoices()}catch{}
const hush=()=>{try{tts?.stop();speechSynthesis.cancel()}catch{}};
function answered(){$('question').hidden=true;layout();if(round)round.q=null;hush();R.crowd.lower();tiles.forEach(t=>t.d.classList.remove('talk','say'));drawDesk()}
function pause(){if(round?.state!='talk')return;round.state='pause';$('breath').hidden=false;hush();drawDesk();const ring=$('ring');let inn=true;const go=()=>{$('btext').textContent=inn?'Breathe in':'Breathe out';if(!calm)ring.animate([{transform:`scale(${inn?.6:1.15})`},{transform:`scale(${inn?1.15:.6})`}],{duration:inn?4000:6000,easing:'ease-in-out',fill:'forwards'});pause.t=setTimeout(()=>{inn=!inn;go()},inn?4000:6000)};go();if(!xr)$('bBack').focus()}
function resume(){clearTimeout(pause.t);$('breath').hidden=true;if(round)round.state='talk';drawDesk()}
function end(){if(!round||round.state!='talk')return;answered();lowerHand();share(false);round.state='bow';const n=heads();round.bow=n?4.6:.6;$('card').hidden=true;layout();hint(n?'':'Done.');Sound.murmur(0);R.crowd.setPhase('clap');
  if(R.def.call){Sound.clap(Math.min(n,3),.8);if(!calm)for(let i=0;i<Math.min(16,4+n);i++)setTimeout(()=>{const s=document.createElement('span');s.textContent=pick(['👏','👏','❤️','👍']);s.style.left=rand(12,84)+'%';$('react').append(s);setTimeout(()=>s.remove(),3500)},i*170)}
  else Sound.clap(n,S.mood=='restless'?.75:1);drawDesk()}
function finish(){const r=round;round=null;if(xr)xr.end().catch(()=>{});closeDevices();R.crowd.setPhase('listen');
  const e={at:Date.now(),room:R.id,kind:R.def.call?S.kind:undefined,size:S.size,mood:S.mood,sec:Math.round(r.t),before:r.before,after:r.before};log.push(e);store.set('rounds',log);const inPlan=counts(e);plan();
  const here=log.filter(x=>x.room==R.id&&(!R.def.call||(x.kind||'meeting')==S.kind)).length;$('doneT').textContent=log.length==1?'You did it':`That's ${log.length} rounds`;
  $('doneP').textContent=`You spoke for ${mmss(e.sec)} ${{call:KINDS[S.kind].done,classroom:'to the classroom',theater:'on the stage',press:'at the press conference'}[R.id]}${here>1?`, your ${here}${[,'st','nd','rd'][here%100>10&&here%100<14?0:here%10]||'th'} time there`:''}.`;
  if(inPlan)$('doneP').textContent+=` That was round ${talk.done} of ${talk.steps.length} in your plan.`;$('after').value=e.after;$('change').textContent='Change the setup';setView('done');makeTiles();panelTop();after()}
const panelTop=()=>$('panel').scrollTop=0;
function leave(){clearTimeout(pause.t);$('breath').hidden=true;answered();lowerHand();share(false);round=null;if(xr)xr.end().catch(()=>{});closeDevices();Sound.murmur(0);R.crowd.setPhase('chat');setView('setup');makeTiles()}
function suggestion(e){ // one gentle change at a time
  const s={size:S.size,mood:S.mood},M=Object.keys(MOOD),m=M.indexOf(S.mood);
  if(e.after>=7){if(m>0)return{t:`Easier: ${MOOD[M[m-1]].toLowerCase()} faces`,...s,mood:M[m-1]};if(S.size>0)return{t:`Easier: ${sizes()[S.size-1].toLowerCase()}`,...s,size:S.size-1};return null}
  if(S.size<3)return{t:`One step up: ${sizes()[S.size+1].toLowerCase()}${S.room=='call'?' people':''}`,...s,size:S.size+1};if(m<2)return{t:`One step up: ${MOOD[M[m+1]].toLowerCase()} faces`,...s,mood:M[m+1]};return null}
function after(){const e=log.at(-1);e.after=+$('after').value;S.before=e.after;save();store.set('rounds',log);$('afterV').textContent=e.after;const p=e.after<7&&nextStep(),s=p?{...p,t:`Next in your plan: ${stepText(p).toLowerCase()}`}:suggestion(e);$('step').hidden=!s;if(s){$('step').textContent=s.t;$('step').onclick=()=>{if(p)use(s);else{S.size=s.size;S.mood=s.mood;sync()}start(start.vr)}}draw()}
// ---------- rounds so far
const pname=e=>KINDS[e.kind]?.name||ROOMS[e.room]?.name,psize=e=>(e.room=='call'?CSIZE:SIZE)[e.size];
function draw(){$('hist').hidden=!log.length;if(!log.length)return;
  $('log').innerHTML=log.slice(-8).reverse().map(e=>`<div class="rd"><b>${pname(e)}</b><span>${psize(e)}, ${MOOD[e.mood].toLowerCase()}, ${mmss(e.sec)}</span><strong>${+e.before} to ${+e.after}</strong></div>`).join('');
  const l=log.slice(-12),n=l.length,f=l[0],z=l[n-1],avg=l.reduce((s,e)=>s+e.before-e.after,0)/n;
  $('chartBox').hidden=n<2;$('trend').hidden=n<2;if(n<2)return;
  const from=log.length>12?'twelve rounds ago':'the first time';
  $('trend').textContent=(z.before<f.before?`You started at ${+f.before} ${from}, and at ${+z.before} last time.`:z.before==f.before?`You started at ${+z.before} last time, the same as ${from}.`:`You started at ${+z.before} last time, and at ${+f.before} ${from}. Ups and downs are normal.`)+(avg>=.5?` On average, you end a round about ${Math.round(avg)||1} lower than you start it.`:'');
  const W=340,H=170,L=26,T=10,B=22,w=(W-L-6)/n,x=i=>L+w*(i+.5),y=v=>T+(10-v)*(H-T-B)/10;
  $('chart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Nerves before and after each of your last ${n} rounds">`+[0,5,10].map(v=>`<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="gr"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')
   +l.map((e,i)=>`<g class="pt" data-i="${i}" tabindex="0" role="img" aria-label="Round ${log.length-n+1+i}: before ${+e.before}, after ${+e.after}"><rect x="${L+w*i}" y="0" width="${w}" height="${H}"/><line x1="${x(i)}" x2="${x(i)}" y1="${y(e.before)}" y2="${y(e.after)}"/><circle class="be" cx="${x(i)}" cy="${y(e.before)}" r="7"/><circle class="af" cx="${x(i)}" cy="${y(e.after)}" r="4.5"/></g>`).join('')
   +`<text x="${x(0)}" y="${H-4}" text-anchor="middle">${log.length-n+1}</text><text x="${x(n-1)}" y="${H-4}" text-anchor="middle">${log.length}</text>`+'</svg>';
  const read=i=>{const e=l[i];$('read').textContent=`Round ${log.length-n+1+i}: ${pname(e).toLowerCase()}, ${psize(e).toLowerCase()}, ${MOOD[e.mood].toLowerCase()}. Before ${+e.before}, after ${+e.after}.`;$('chart').querySelectorAll('.pt').forEach((g,k)=>g.classList.toggle('on',k==i))};
  $('chart').querySelectorAll('.pt').forEach((g,i)=>{g.onpointerenter=g.onfocus=g.onclick=()=>read(i)});read(n-1)}

// ---------- the real talk: a countdown and a few rounds that build up to it
let talk=store.get('talk',null);const ORDER=Object.keys(MOOD);
const day=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())},left=()=>Math.round((day(talk.date)-today())/864e5);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,nice=n=>{const d=today();d.setDate(d.getDate()+n);return n==0?'today':n==1?'tomorrow':d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})};
function makePlan(){const T=S.room=='call'?S.size:Math.max(1,S.size),l=[],add=(size,mood,min)=>l.push({size,mood,min});
  add(0,'warm',1);if(T>0)add(1,'warm',Math.min(2,S.min));if(T>1)add(T,'warm',S.min);add(T,'neutral',S.min);add(T,'restless',S.min);add(T,'neutral',S.min);return l}
const stepText=s=>(talk.room!='call'&&!s.size?'Empty room':(talk.room=='call'?CSIZE[s.size]+(s.size?' people':''):SIZE[s.size])+', '+MOOD[s.mood].toLowerCase())+`, ${s.min} min`;
const nextStep=()=>talk&&left()>=0?talk.steps[talk.done]||null:null;
function plan(){const on=!!talk;$('plan').hidden=!on;$('talkAdd').hidden=on||!$('talkForm').hidden;if(!on)return;
  const d=left(),n=talk.steps.length,s=nextStep(),rest=n-talk.done,spoke=log.length&&iso(new Date(log.at(-1).at))==iso(new Date()),lag=spoke&&d>rest?1:0,due=i=>Math.floor(lag+i*Math.max(1,d-lag)/rest);
  $('planName').textContent=talk.name||'Your real talk';
  $('planWhen').textContent=d<0?'Done':d==0?'Today':d==1?'Tomorrow':`${d} days to go`;
  $('planNow').textContent=d<0?`It was on ${nice(d)}. You showed up, and that counts.`:!s?`All ${n} rounds done. Repeat any of them as often as you like.`:d==0?'One easy round to warm up, then go.':`Round ${talk.done+1} of ${n}, ${nice(due(0))}: ${stepText(s).toLowerCase()}.`;
  $('planGo').textContent=d<0?'Plan another talk':d==0?'Set up a warm-up':s?'Set up this round':'Set up the full rehearsal';
  $('planAll').hidden=d<0;$('planList').textContent='';talk.steps.forEach((t,i)=>{const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('small');li.className=i<talk.done?'ok':i==talk.done?'now':'';a.textContent=stepText(t)+(i==n-1?' (full rehearsal)':'');b.textContent=i<talk.done?'Done':d<1?'':nice(due(i-talk.done));li.append(b,a);$('planList').append(li)})}
function use(s){const room=S.room;Object.assign(S,{size:s.size,mood:s.mood,min:s.min});if(talk){S.room=talk.room;S.kind=talk.kind}save();sync();if(S.room!=room)open(S.room);else apply()}
function counts(e){const s=nextStep();if(!s||e.room!=talk.room||(e.room=='call'&&e.kind!=talk.kind)||e.size<s.size||e.size&&ORDER.indexOf(e.mood)<ORDER.indexOf(s.mood)||e.sec<Math.min(30,s.min*30))return false;talk.done++;store.set('talk',talk);return true}
function talkForm(show){$('talkForm').hidden=!show;$('talkAdd').hidden=show||!!talk;$('tDrop').hidden=!talk;if(show){$('tName').value=talk?.name||'';$('tDate').min=iso(today());$('tDate').value=talk&&left()>=0?talk.date:'';$('tNote').textContent='';$('tName').focus()}}

// ---------- headset: notes, clock and buttons live on the lectern
const desk={};{const c=desk.c=document.createElement('canvas');c.width=1024;c.height=640;desk.x=c.getContext('2d');desk.tex=new THREE.CanvasTexture(c);desk.tex.colorSpace=THREE.SRGBColorSpace;
  desk.mesh=new THREE.Mesh(new THREE.PlaneGeometry(.64,.4),new THREE.MeshBasicMaterial({map:desk.tex,toneMapped:false}));desk.mesh.visible=false;scene.add(desk.mesh);
  desk.veil=new THREE.Mesh(new THREE.SphereGeometry(.3,16,12),new THREE.MeshBasicMaterial({color:'#05070a',side:1,transparent:true,depthTest:false,fog:false}));desk.veil.renderOrder=99;desk.veil.visible=false;cam.add(desk.veil)}
const BTN=[['pause',30],['ask',360],['end',690]],ray=new THREE.Raycaster(),hands=[0,1].map(i=>{const h=gl.xr.getController(i);const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-1)]),new THREE.LineBasicMaterial({color:'#fff',transparent:true,opacity:.7}));l.visible=false;h.add(l);h.line=l;rig.add(h);
  h.addEventListener('select',()=>{const b=hit(h);if(b)press(b)});return h});
function wrap(x,s,w){const out=[];for(const p of s.split('\n')){let l='';for(const q of p.split(' ')){if(x.measureText(l+q).width>w&&l){out.push(l);l=''}l+=q+' '}out.push(l)}return out}
function drawDesk(){if(!xr)return;const x=desk.x,r=round;x.fillStyle='#fff';x.fillRect(0,0,1024,640);x.fillStyle='#16202e';x.textBaseline='top';
  const p=r?.state=='pause',head=p?'Breathe in for 4, out for 6.':r?.q?r.q:null;x.font='600 34px Figtree,sans-serif';x.fillText(`${mmss(r?.t||0)} of ${mmss(S.min*60)}`,30,24);
  let y=84;if(head){x.font='700 44px Figtree,sans-serif';for(const l of wrap(x,head,960)){x.fillText(l,30,y);y+=54}y+=8}
  x.font='500 38px Figtree,sans-serif';for(const l of wrap(x,S.notes,960)){if(y>455)break;x.fillText(l,30,y);y+=l.trim()?48:20}
  for(const[k,bx]of BTN){if(k=='ask'&&!heads())continue;x.fillStyle=k==desk.hot?'#16202e':k=='end'?'#ff7355':'#e3e8ed';x.beginPath();x.roundRect(bx,520,304,96,16);x.fill();x.fillStyle=k==desk.hot?'#fff':'#16202e';x.font='600 36px Figtree,sans-serif';x.textAlign='center';x.fillText(k=='pause'?(p?'Carry on':'Take a breath'):k=='ask'?(r?.q?'Answered':'Question'):'Finish',bx+152,550);x.textAlign='left'}desk.tex.needsUpdate=true}
function hit(h){if(!desk.mesh.visible)return null;h.updateMatrixWorld();ray.ray.origin.setFromMatrixPosition(h.matrixWorld);ray.ray.direction.set(0,0,-1).transformDirection(h.matrixWorld);const q=ray.intersectObject(desk.mesh)[0];if(!q)return null;const u=q.uv.x*1024,v=(1-q.uv.y)*640;return v>500?BTN.find(([k,x])=>u>x&&u<x+304)?.[0]:null}
function press(b){if(b=='pause')round?.state=='pause'?resume():pause();if(b=='ask')round?.q?answered():ask();if(b=='end'){if(round?.state=='pause')resume();end()}drawDesk()}
async function beginVR(s){xr=s;desk.up=0;s.addEventListener('end',()=>{xr=null;desk.mesh.visible=desk.veil.visible=false;hands.forEach(h=>h.line.visible=false);rig.position.set(0,0,0);desk.tip=0;
    if(round){if(round.state=='bow'||round.t>5)finish();else leave()}cam.position.set(...R.eye);size()});
  await gl.xr.setSession(s);const y=R.g.userData.lectern;rig.position.set(0,y,0);cam.position.set(0,1.6,0);desk.mesh.position.set(0,y+1.2,-.66);desk.mesh.rotation.set(-.85,0,0);desk.mesh.visible=desk.veil.visible=true;desk.veil.material.opacity=1;place(1);drawDesk()}
function vrFrame(dt){const o=desk.veil.material;if(o.opacity>0){o.opacity=Math.max(0,1-(round?.walk||1)*1.3);desk.veil.visible=o.opacity>0}
  // someone sitting down is lifted to standing height, once, while the view is dark
  if(!desk.up&&round?.walk>.1){const h=cam.position.y;desk.up=1;if(h>.2&&h<1.4)rig.position.y+=1.6-h}
  let hot=null;hands.forEach(h=>{h.line.visible=h.visible&&!!round;const b=h.visible?hit(h):null;if(b)hot=b;h.line.scale.z=b?.7:1.4});
  if(hot!=desk.hot||(round?.t|0)!=desk.sec){desk.hot=hot;desk.sec=round?.t|0;drawDesk()}}
navigator.xr?.isSessionSupported?.('immersive-vr').then(ok=>{tele=ok;if(ok&&!store.get('setup')){S.room='classroom';sync();open('classroom')}roomNote()}).catch(()=>{});

// ---------- setup panel
const radios=(id,name,items,key,cb)=>{$(id).innerHTML=items.map(([v,t])=>`<label><input type="radio" name="${name}" id="${name}-${v}" value="${v}">${t}</label>`).join('');$(id).onchange=e=>{const v=e.target.value;S[key]=typeof S[key]=='number'?+v:v;save();cb?.()}};
function roomNote(){const call=S.room=='call';$('camRow').hidden=$('kindRow').hidden=$('slidesRow').hidden=$('oddRow').hidden=!call;$('enter').textContent=call?'Join the call':tele?'Walk in on this screen':'Walk in';$('enterVR').hidden=call||!tele;$('enter').classList.toggle('go',call||!tele);
  $('roomNote').textContent=call?'Made for a laptop or phone.':tele?'Your headset is ready.':'Made for a VR headset. Here you get a flat preview: drag to look around.'}
function sync(){radios('sizes','size',sizes().map((t,i)=>[i,t]),'size',apply);for(const[n,v]of[['room',S.room],['size',S.size],['mood',S.mood],['min',S.min],['kind',S.kind]])$(n+'-'+v).checked=true;
  $('notes').value=S.notes;$('useMic').checked=S.mic;$('useCam').checked=S.cam;$('useOdd').checked=S.odd;$('before').value=S.before;$('beforeV').textContent=S.before;roomNote()}
radios('rooms','room',Object.entries(ROOMS).map(([k,r])=>[k,r.name]),'room',()=>{sync();open(S.room)});
radios('kinds','kind',Object.entries(KINDS).map(([k,v])=>[k,v.name]),'kind');radios('moods','mood',Object.entries(MOOD),'mood',apply);radios('mins','min',[[1,'1 min'],[2,'2 min'],[5,'5 min'],[10,'10 min']],'min');
$('notes').oninput=e=>{S.notes=e.target.value;save()};$('before').oninput=e=>{S.before=+e.target.value;$('beforeV').textContent=S.before;save()};
$('topic').onclick=()=>{const l=TOPICS.filter(t=>t!=S.notes);if(S.notes.trim()&&!TOPICS.includes(S.notes)&&$('topic').dataset.sure!='1'){$('topic').dataset.sure='1';$('topic').textContent='This replaces what you wrote. Tap again to go ahead';return}$('topic').dataset.sure='';$('topic').textContent='Give me another topic';S.notes=pick(l);$('notes').value=S.notes;save()};
for(const[id,k]of[['useMic','mic'],['useCam','cam']])$(id).onchange=async e=>{S[k]=e.target.checked;save();if(!S[k]){$('permNote').textContent='';closeDevices();makeTiles();return}const no=await devices();if(no.includes(k=='mic'?'microphone':'camera'))setTimeout(()=>{S[k]=false;e.target.checked=false;save()},2500);Mic.close() // allowing may reload the page, so the choice is kept until then
};
$('setup').onsubmit=e=>{e.preventDefault();start()};$('enterVR').onclick=()=>start(true);
$('tShow').onclick=()=>talkForm(true);$('tDate').oninput=()=>$('tNote').textContent='';$('tCancel').onclick=()=>talkForm(false);$('planEdit').onclick=()=>{talkForm(true);$('talkForm').scrollIntoView({block:'center'})};
$('tDrop').onclick=()=>{talk=null;store.set('talk',null);talkForm(false);plan();panelTop()};
$('tSave').onclick=()=>{const v=$('tDate').value;if(!v||day(v)<today()){$('tNote').textContent=v?'Pick today or a later date.':'Pick the date of your talk first.';$('tDate').focus();return}
  const goal={room:S.room,kind:S.kind,size:S.size,min:S.min},same=talk&&left()>=0&&JSON.stringify(goal)==JSON.stringify(talk.goal);talk={name:$('tName').value.trim(),date:v,room:S.room,kind:S.kind,goal,steps:same?talk.steps:makePlan(),done:same?talk.done:0};store.set('talk',talk);talkForm(false);plan();panelTop()};
for(const id of['tName','tDate'])$(id).onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();$('tSave').click()}};
$('planGo').onclick=()=>{const d=left();if(d<0){talk=null;store.set('talk',null);plan();talkForm(true);$('talkForm').scrollIntoView({block:'center'});return}use(d==0?{size:talk.room=='call'?0:1,mood:'warm',min:1}:nextStep()||talk.steps.at(-1));$('enter').focus({preventScroll:true});$('permNote').textContent='Ready. Everything below is set for this round.'};
$('after').oninput=after;$('again').onclick=()=>start(start.vr);$('change').onclick=()=>{sync();R.crowd.setPhase('chat');setView('setup');panelTop()};
$('wipe').onclick=e=>{if(e.target.dataset.sure){log=[];store.set('rounds',log);e.target.dataset.sure='';e.target.textContent='Clear my rounds';draw()}else{e.target.dataset.sure='1';e.target.textContent='Tap again to clear them all'}};
$('bNotes').onclick=e=>{e.target.setAttribute('aria-pressed',e.target.getAttribute('aria-pressed')!='true');notes()};$('bMute').onclick=e=>{const m=Sound.on;Sound.mute(m);if(m)hush();e.target.setAttribute('aria-pressed',m)};
$('useOdd').onchange=e=>{S.odd=e.target.checked;save()};$('slidesAdd').onclick=()=>$('slidesIn').click();$('slidesIn').onchange=e=>{pickSlides(e.target.files);e.target.value=''};$('slidesDrop').onclick=()=>{deck.pics.forEach(p=>URL.revokeObjectURL(p.url));deck.pics=[];slideNote()};slideNote();
$('bShare').onclick=toggleShare;$('deckPrev').onclick=()=>slide(deck.i-1);$('deckNext').onclick=()=>slide(deck.i+1);$('deckPic').onclick=()=>slide(deck.i+1);
$('bPause').onclick=pause;$('bBack').onclick=resume;$('bLeave').onclick=leave;$('bAsk').onclick=()=>ask();$('qdone').onclick=answered;$('bEnd').onclick=end;
let drag=null;stage.addEventListener('pointerdown',e=>{if(e.target.closest('button,#deck,#card,#question,#breath'))return;drag=[e.clientX,e.clientY,look.tx,look.ty]});
addEventListener('pointermove',e=>{if(!drag)return;look.tx=Math.max(-1.7,Math.min(1.7,drag[2]+(e.clientX-drag[0])*.0035));look.ty=Math.max(-.7,Math.min(.5,drag[3]+(e.clientY-drag[1])*.0035))});addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);
addEventListener('keydown',e=>{if(view!='live'||xr)return;if(deck.on&&!deck.stream&&round?.state=='talk'){const k={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];if(k){e.preventDefault();slide(deck.i+k);return}}const d={ArrowLeft:[.2,0],ArrowRight:[-.2,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(d){look.tx=Math.max(-1.7,Math.min(1.7,look.tx+d[0]));look.ty=Math.max(-.7,Math.min(.5,look.ty+d[1]))}if(e.key=='Escape')round?.state=='pause'?resume():pause()});
window.claude?.use?.('tts').then(t=>tts=t).catch(()=>{});
sync();size();plan();draw();open(S.room);R.crowd.setPhase('listen');
}
