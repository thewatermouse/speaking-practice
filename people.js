// The audience. Every body part is one InstancedMesh, posed per person each frame.
const SKIN=['#f2cdb0','#e5b48f','#d39a72','#b87a50','#935b38','#6e4229','#4d2e1e'];
const HAIR=['#1b1512','#2b1d15','#4a2f1e','#7a5230','#b98a4e','#8a3f22','#9a9690','#d9d6d0'];
const rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

function merge(list){ // [geometry, colour?] -> one geometry with vertex colours
  const P=[],N=[],C=[],c=new THREE.Color();
  for(const [g0,col] of list){const g=g0.index?g0.toNonIndexed():g0;c.set(col||'#fff');
    P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);
    for(let i=0;i<g.attributes.position.count;i++)C.push(c.r,c.g,c.b)}
  const o=new THREE.BufferGeometry();
  o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
  o.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return o}
const sph=(sx,sy,sz,x=0,y=0,z=0,w=12,h=9)=>new THREE.SphereGeometry(1,w,h).scale(sx,sy,sz).translate(x,y,z);

const GEO=(()=>{
  const G={},v=p=>p.map(([x,y])=>new THREE.Vector2(x,y));
  const body=v([[.001,-.06],[.15,-.05],[.165,.04],[.155,.16],[.172,.32],[.185,.42],[.165,.5],[.1,.555],[.055,.585]]);
  G.torso=new THREE.LatheGeometry(body,18).scale(1.16,1,.72);
  // open jacket: a V of shirt on the chest
  const s=new THREE.LatheGeometry(body.slice(4),6,-.5,1).scale(1.18,1,.755),sp=s.attributes.position;
  for(let i=0;i<sp.count;i++){const y=sp.getY(i),w=.056*clamp((y-.3)/.2,0,1);sp.setX(i,Math.sign(sp.getX(i))*Math.min(1,Math.abs(s.attributes.uv.getX(i)*2-1))*w)}
  G.shirt=s;
  const head=new THREE.SphereGeometry(1,20,16),hp=head.attributes.position;
  for(let i=0;i<hp.count;i++){const y=hp.getY(i);if(y<0){const k=1-.24*Math.pow(-y,1.4);hp.setX(i,hp.getX(i)*k);hp.setZ(i,hp.getZ(i)*(1-.1*-y))}}
  head.scale(.094,.126,.108);head.computeVertexNormals();
  G.head=merge([[head],[sph(.013,.022,.016,0,-.012,.106,8,6)],[sph(.012,.026,.018,.094,-.005,-.005,8,6)],[sph(.012,.026,.018,-.094,-.005,-.005,8,6)],
    [new THREE.CylinderGeometry(.045,.054,.15,10,1,true).translate(0,-.155,-.012)]]);
  const eye=x=>[[sph(.0165,.0105,.008,x,0,.093,10,8),'#f4f1ec'],[sph(.0085,.0092,.006,x*.97,0,.0985,8,6),'#241610']];
  G.eyes=merge([...eye(.037),...eye(-.037)]);
  const arc=(h,w,z,r)=>new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w,0,z-.006),new THREE.Vector3(0,h,z+.006),new THREE.Vector3(w,0,z-.006)),8,r,5);
  G.brows=merge([[arc(.01,.019,.095,.0036).translate(.037,0,0)],[arc(.01,.019,.095,.0036).translate(-.037,0,0)]]);
  G.mouth=arc(-.026,.029,.0925,.0042);
  const cap=(t=1.72,tilt=-.5,k=1.09)=>new THREE.SphereGeometry(1,18,12,0,Math.PI*2,0,t).rotateX(tilt).scale(.096*k,.128*k,.112*k).translate(0,.006,-.004);
  G.hair0=cap();
  G.hair1=merge([[cap(1.8,-.52,1.13)],[sph(.108,.17,.06,0,-.09,-.07)],[sph(.026,.13,.045,.094,-.07,-.018)],[sph(.026,.13,.045,-.094,-.07,-.018)]]);
  G.hair2=merge([[cap(1.75,-.5,1.08)],[sph(.05,.046,.05,0,.1,-.1)]]);
  G.hair3=merge([[cap(1.7,-.5,1.2)],[sph(.145,.13,.12,0,.06,-.045)]]);
  G.hair4=merge([[cap(1.8,-.52,1.13)],[sph(.11,.085,.07,0,-.035,-.055)],[sph(.022,.075,.055,.094,-.03,-.008)],[sph(.022,.075,.055,-.094,-.03,-.008)]]);
  G.hair5=merge([[new THREE.SphereGeometry(1,20,12,0,Math.PI*2,.78,Math.PI-.78).rotateX(Math.PI/2).scale(.112,.142,.126)],
    [new THREE.CylinderGeometry(.07,.15,.15,16,1,true).scale(1,1,.8).translate(0,-.175,-.01)]]);
  const ring=x=>new THREE.TorusGeometry(.0235,.0028,5,16).translate(x,0,.108);
  G.glasses=merge([[ring(.037)],[ring(-.037)],[new THREE.BoxGeometry(.022,.004,.004).translate(0,.004,.11)],
    [new THREE.BoxGeometry(.003,.005,.1).translate(.088,.003,.055)],[new THREE.BoxGeometry(.003,.005,.1).translate(-.088,.003,.055)]]);
  const leg=x=>[[new THREE.CapsuleGeometry(.075,.34,3,8).rotateX(Math.PI/2).translate(x,.47,.22)],[new THREE.CapsuleGeometry(.055,.34,3,8).translate(x,.24,.43)],[sph(.05,.04,.11,x,.04,.48,8,6),'#333']];
  G.legsSit=merge([...leg(.095),...leg(-.095)]);
  const st=x=>[[new THREE.CapsuleGeometry(.075,.72,3,8).translate(x,.46,0)],[sph(.05,.04,.11,x,.04,.05,8,6),'#333']];
  G.legsStand=merge([...st(.09),...st(-.09)]);
  G.limb=new THREE.CylinderGeometry(1,1,1,8);
  G.joint=new THREE.SphereGeometry(1,8,6);
  G.hand=sph(.036,.036,.05,0,0,0,8,6);
  G.phone=merge([[new THREE.BoxGeometry(.075,.008,.15),'#15171c'],[new THREE.BoxGeometry(.066,.002,.135).translate(0,.006,0),'#dff0ff']]);
  return G})();

const MOODS={ // where people tend to look, how much they smile and nod
  warm:{you:.86,down:.11,side:.03,phone:0,smile:[.55,1.25],nod:.5},
  neutral:{you:.64,down:.24,side:.12,phone:0,smile:[-.15,.3],nod:.12},
  restless:{you:.32,down:.12,side:.26,phone:.3,smile:[-.45,0],nod:.02}};

class Crowd{
  constructor(scene,seats,style){
    this.seats=seats;this.n=seats.length;this.group=new THREE.Group();scene.add(this.group);
    this.m={};this.mood='neutral';this.phase='chat';this.count=0;this.quiet=0;this.asker=-1;this.tick=0;
    const n=this.n,mk=(name,geo,count,opt={})=>{
      const mat=new THREE.MeshStandardMaterial({roughness:.82,vertexColors:!!geo.attributes.color,side:opt.double?2:0,...opt.mat});
      const im=new THREE.InstancedMesh(geo,mat,count);im.frustumCulled=false;im.castShadow=!!opt.cast;im.receiveShadow=!!opt.recv;
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.group.add(im);return this.m[name]=im};
    mk('torso',GEO.torso,n,{cast:1,recv:1,double:1});mk('shirt',GEO.shirt,n,{double:1});mk('head',GEO.head,n,{cast:1,recv:1,mat:{roughness:.62}});
    mk('eyes',GEO.eyes,n,{mat:{roughness:.3}});mk('brows',GEO.brows,n);mk('mouth',GEO.mouth,n);
    for(let i=0;i<6;i++)mk('hair'+i,GEO['hair'+i],n,{cast:1,double:1});
    mk('glasses',GEO.glasses,n,{mat:{roughness:.3}});mk('legsSit',GEO.legsSit,n,{cast:1,recv:1});mk('legsStand',GEO.legsStand,n,{cast:1});
    mk('limb',GEO.limb,n*4,{cast:1,recv:1});mk('joint',GEO.joint,n*4);mk('hand',GEO.hand,n*2);mk('phone',GEO.phone,n,{mat:{emissive:'#9fc4e8',emissiveIntensity:.25}});
    // who sits down first: near the front and centre, loosely
    const order=seats.map((s,i)=>[i,s.stand?-1:Math.hypot(s.x*.7,s.z)+rand(0,9)]).sort((a,b)=>a[1]-b[1]);
    this.people=seats.map((s,i)=>this.make(s,style));order.forEach(([i],r)=>this.people[i].rank=r);
    this.paint();this.setCount(n)}
  make(s,style){
    const c=new THREE.Color(pick(style.tops)),skin=new THREE.Color(pick(SKIN)),h=Math.random();
    const grey=style.grey&&Math.random()<style.grey;
    return{s,skin,top:c,jacket:Math.random()<style.jacket,shirt:new THREE.Color(pick(['#f5f5f2','#e6ecf4','#dfe6df','#f0e3e0'])),
      pants:new THREE.Color(pick(style.pants)),hair:h<.33?0:h<.52?1:h<.64?2:h<.77?3:h<.91?4:h<.96?5:-1,
      hairC:new THREE.Color(grey?pick(HAIR.slice(6)):pick(HAIR.slice(0,6))),scarf:new THREE.Color(pick(['#3b5f7a','#8c4a5a','#c9b8a2','#3d4b45'])),
      glasses:Math.random()<.26,size:rand(.93,1.05)*(style.scale||1),wide:rand(.92,1.14),
      yaw:0,pitch:0,roll:0,lean:0,smile:0,look:'side',side:pick([-1,1]),next:rand(0,2),blink:rand(0,4),nodT:0,ph:rand(0,9),
      hL:new THREE.Vector3(-.1,.1,.34),hR:new THREE.Vector3(.1,.1,.34),phone:0,clap:0,rate:rand(3.2,4.8),warm:rand(0,1)}}
  paint(){const M=this.m,dark=new THREE.Color(),sk=new THREE.Color();
    this.people.forEach((p,i)=>{
      M.torso.setColorAt(i,p.top);M.shirt.setColorAt(i,p.shirt);M.head.setColorAt(i,p.skin);M.eyes.setColorAt(i,dark.set('#fff'));
      M.brows.setColorAt(i,dark.copy(p.hairC).multiplyScalar(.6));M.mouth.setColorAt(i,sk.copy(p.skin).lerp(dark.set('#7a2b2b'),.55));
      for(let k=0;k<6;k++)M['hair'+k].setColorAt(i,k==5?p.scarf:p.hairC);
      M.glasses.setColorAt(i,dark.set('#22252b'));M.legsSit.setColorAt(i,p.pants);M.legsStand.setColorAt(i,p.pants);M.phone.setColorAt(i,dark.set('#fff'));
      const bare=!p.jacket&&p.warm>.55;
      for(let k=0;k<4;k++){M.limb.setColorAt(i*4+k,k%2&&bare?p.skin:p.top);M.joint.setColorAt(i*4+k,k%2&&bare?p.skin:p.top)}
      M.hand.setColorAt(i*2,p.skin);M.hand.setColorAt(i*2+1,p.skin)})}
  setCount(k){this.count=k;this.people.forEach(p=>{p.here=p.rank<k});
    for(const im of Object.values(this.m)){im.instanceMatrix.array.fill(0);im.instanceMatrix.needsUpdate=true}this.dirty=true}
  setMood(m){this.mood=m;this.people.forEach(p=>p.next=rand(0,1.5))}
  setPhase(ph){this.phase=ph; // chat, listen, clap
    this.people.forEach(p=>{p.next=ph=='listen'?rand(0,1.2):rand(0,.6);p.hold=ph=='listen';p.clap=ph=='clap'?1+rand(0,.5):0})}
  raise(){ // someone who can be seen puts a hand up
    const c=this.people.map((p,i)=>i).filter(i=>this.people[i].here&&!this.people[i].s.stand&&(this.people[i].s.eye||Math.abs(this.people[i].s.x)<3.4)).sort((a,b)=>this.people[b].s.z-this.people[a].s.z).slice(0,14);
    this.asker=c.length?pick(c):-1;return this.asker>=0}
  lower(){this.asker=-1}
  choose(p){
    if(this.phase=='chat'){p.look=Math.random()<.6?'side':pick(['you','down','phone']);if(Math.random()<.4)p.side*=-1;p.next=rand(1.5,5);p.smileT=rand(-.1,.9);return}
    const m=MOODS[this.mood];p.smileT=rand(...m.smile);
    if(this.phase=='clap'||p.hold){p.look='you';p.hold=false;p.next=rand(3,6);return}
    let r=Math.random();p.look='you';
    for(const k of['down','side','phone']){if(r<m[k]){p.look=k;break}r-=m[k]}
    p.side=pick([-1,1]);p.next=p.look=='you'?rand(4,11):p.look=='phone'?rand(5,14):rand(1.5,4.5);
    if(p.look=='you'&&Math.random()<m.nod)p.nodT=rand(1,1.9)}
  update(dt,t,eye){
    const M=this.m,o=Crowd,far=this.tick++%2;
    const ease=1-Math.exp(-dt*4.2),slow=1-Math.exp(-dt*2);
    this.people.forEach((p,i)=>{
      if(!p.here)return;const s=p.s;
      if(this.n>90&&!this.dirty&&s.z<-9&&i%2!=far)return;
      const k=this.n>90&&s.z<-9?2:1;
      if((p.next-=dt*k)<0)this.choose(p);
      if((p.blink-=dt*k)<-.13)p.blink=rand(1.8,6);
      const ask=i==this.asker,look=ask?'you':p.look,stand=s.stand;
      // where the head points, relative to the seat
      const ey=s.eye||eye,dx=ey.x-s.x,dz=ey.z-s.z,dy=ey.y-(s.y+1.25);let ty=Math.atan2(dx,dz)-s.ry,tp=-Math.atan2(dy,Math.hypot(dx,dz)),tl=0;
      if(look=='side'){ty+=p.side*1.05;tp=.05}else if(look=='down'){tp=.52;ty*=.3;tl=.1}else if(look=='phone'){tp=.6;ty*=.2;tl=.06}
      if(look=='you'&&this.mood=='warm'&&this.phase=='listen')tl=.06;
      if(look=='you'&&this.mood=='restless')tl=-.1;
      ty=clamp(ty,-1.25,1.25);
      p.yaw+=(ty-p.yaw)*ease;p.pitch+=(tp-p.pitch)*ease;p.lean+=(tl-p.lean)*slow;
      p.roll+=((look=='you'?Math.sin(p.ph)*.07:0)-p.roll)*slow;p.smile+=((ask?.5:p.smileT||0)-p.smile)*slow;
      let nod=0;if(p.nodT>0){p.nodT-=dt*k;nod=Math.sin(p.nodT*9)*.075*Math.min(1,p.nodT*2)}
      const br=Math.sin(t*1.5+p.ph),hip=stand?.88:.47;
      // body
      o.e.set(0,s.ry,0);o.q.setFromEuler(o.e);o.v.set(s.x,s.y,s.z);o.sc.setScalar(p.size);o.B.compose(o.v,o.q,o.sc);
      (stand?M.legsStand:M.legsSit).setMatrixAt(i,o.B);
      o.e.set(p.lean+br*.006,p.yaw*.16,Math.sin(t*.23+p.ph)*.025);o.q.setFromEuler(o.e);o.v.set(0,hip,0);o.sc.set(1,1,1);o.A.compose(o.v,o.q,o.sc);o.U.multiplyMatrices(o.B,o.A);
      o.sc.set(p.wide,1+br*.004,p.wide);o.v.set(0,0,0);o.q.identity();o.A.compose(o.v,o.q,o.sc);o.T.multiplyMatrices(o.U,o.A);M.torso.setMatrixAt(i,o.T);
      if(p.jacket)M.shirt.setMatrixAt(i,o.T);
      // head and face
      o.e.set(p.pitch-p.lean+nod,p.yaw*.84,p.roll,'YXZ');o.q.setFromEuler(o.e);o.e.order='XYZ';o.v.set(0,.6,0);o.sc.set(1,1,1);o.A.compose(o.v,o.q,o.sc);o.H.multiplyMatrices(o.U,o.A);
      o.A.makeTranslation(0,.165,.012);o.H.multiply(o.A);M.head.setMatrixAt(i,o.H);
      const lid=p.blink<0?.12:look=='down'||look=='phone'?.45:1-clamp(p.smile,0,1)*.22;
      o.put(M.eyes,i,0,.017,0,1,lid,1);o.put(M.brows,i,0,.046+clamp(p.smile,-.4,1)*.004,0,1,1,1);
      o.put(M.mouth,i,0,-.056+clamp(p.smile,-.5,1.2)*.006,0,.86+Math.max(0,p.smile)*.22,p.smile||.01,1);
      if(p.hair>=0)M['hair'+p.hair].setMatrixAt(i,o.H);
      if(p.glasses)o.put(M.glasses,i,0,.014,0,1,1,1);
      // hands
      let ph=look=='phone'?1:0,L=o.l,R=o.r;
      if(ask){L.set(-.1,.12,.33);R.set(.24,.93+Math.sin(t*2)*.012,.1)}
      else if(p.clap&&this.phase=='clap'){const a=Math.abs(Math.sin(t*p.rate*Math.PI/1.6+p.ph));L.set(-.03-a*.09,.34,.34);R.set(.03+a*.09,.36,.34)}
      else if(ph){L.set(-.055,.24,.32);R.set(.055,.24,.32)}
      else if(stand){L.set(-.14,.34,.34);R.set(.14,.3,.34)}
      else if(s.desk){L.set(-.13,.3,.36);R.set(.13,.3,.36);if(look=='down'){R.x+=Math.sin(t*7+p.ph)*.012;R.z+=Math.sin(t*2.3+p.ph)*.02;R.x-=.06}}
      else if(p.warm<.35){L.set(.1,.27,.2);R.set(-.1,.24,.22)} // arms folded
      else{L.set(-.05,.1,.3);R.set(.05,.12,.3)}
      const fast=p.clap&&this.phase=='clap'?1-Math.exp(-dt*30):ease;
      p.hL.lerp(L,fast);p.hR.lerp(R,fast);p.phone+=(ph-p.phone)*ease;
      o.arm(M,i,0,-.19*p.wide,p.hL);o.arm(M,i,1,.19*p.wide,p.hR);
      if(p.phone>.5){o.e.set(.7,0,0);o.q.setFromEuler(o.e);o.v.set(0,.285,.345);o.sc.set(1,1,1);o.A.compose(o.v,o.q,o.sc);o.T.multiplyMatrices(o.U,o.A);M.phone.setMatrixAt(i,o.T)}
      else if(p.phone>.01){o.T.makeScale(0,0,0);M.phone.setMatrixAt(i,o.T)}
    });
    this.dirty=false;for(const im of Object.values(M))im.instanceMatrix.needsUpdate=true}
  dispose(){for(const im of Object.values(this.m)){im.material.dispose();im.dispose()}this.group.removeFromParent()}
}
{const o=Crowd,V=()=>new THREE.Vector3(),X=()=>new THREE.Matrix4();
Object.assign(o,{v:V(),sc:V(),l:V(),r:V(),a:V(),b:V(),c:V(),d:V(),pole:V(),q:new THREE.Quaternion(),e:new THREE.Euler(),A:X(),B:X(),U:X(),T:X(),H:X(),up:new THREE.Vector3(0,1,0)});
o.put=(im,i,x,y,z,sx,sy,sz)=>{o.q.identity();o.v.set(x,y,z);o.sc.set(sx,sy,sz);o.A.compose(o.v,o.q,o.sc);o.T.multiplyMatrices(o.H,o.A);im.setMatrixAt(i,o.T)};
o.bar=(im,i,a,b,r)=>{o.d.subVectors(b,a);const n=o.d.length()||1e-4;o.q.setFromUnitVectors(o.up,o.d.multiplyScalar(1/n));o.v.addVectors(a,b).multiplyScalar(.5);o.sc.set(r,n,r);o.A.compose(o.v,o.q,o.sc);o.T.multiplyMatrices(o.U,o.A);im.setMatrixAt(i,o.T)};
o.dot=(im,i,a,r)=>{o.q.identity();o.sc.setScalar(r);o.A.compose(a,o.q,o.sc);o.T.multiplyMatrices(o.U,o.A);im.setMatrixAt(i,o.T)};
o.arm=(M,i,side,sx,hand)=>{const S=o.a.set(sx,.47,0),u=.28,f=.27,E=o.b;
  E.subVectors(hand,S);let n=E.length();const d=clamp(n,.08,u+f-.005);E.multiplyScalar(1/n);
  const x=(u*u-f*f+d*d)/(2*d),h=Math.sqrt(Math.max(0,u*u-x*x));
  const pole=o.pole.set(Math.sign(sx)*.55,-1,-.35);pole.addScaledVector(E,-pole.dot(E)).normalize();
  E.multiplyScalar(x).addScaledVector(pole,h).add(S);
  const j=i*4+side*2;o.bar(M.limb,j,S,E,.046);o.bar(M.limb,j+1,E,hand,.036);o.dot(M.joint,j,S,.056);o.dot(M.joint,j+1,E,.044);o.dot(M.hand,i*2+side,hand,1)}}
