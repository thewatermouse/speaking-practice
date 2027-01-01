// The three rooms. You stand at x=0, z=0 and look towards -z.
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o});
function box(g,w,h,d,m,x,y,z,o={}){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m.isMaterial?m:mat(m));b.position.set(x,y,z);b.castShadow=o.cast!==false;b.receiveShadow=true;if(o.ry)b.rotation.y=o.ry;if(o.rx)b.rotation.x=o.rx;g.add(b);return b}
function canvasTex(w,h,draw,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rx){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry)}return t}
const wood=(a,b,rx,ry)=>canvasTex(512,512,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?a:b;c.fillRect(0,i*64,w,64);for(let k=0;k<26;k++){c.fillStyle=`rgba(40,20,5,${Math.random()*.07})`;c.fillRect(Math.random()*w,i*64+Math.random()*62,80+Math.random()*260,1+Math.random()*2)}c.fillStyle='rgba(20,10,0,.35)';c.fillRect(0,i*64,w,1.5);c.fillRect((i*197)%512,i*64,1.5,64)}},rx,ry);
const speck=(a,b,rx,ry)=>canvasTex(256,256,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;for(let i=0;i<2600;i++){c.globalAlpha=Math.random()*.35;c.fillRect(Math.random()*w,Math.random()*h,2,2)}},rx,ry);
const glowTex=()=>canvasTex(256,256,(c)=>{const g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,244,224,.75)');g.addColorStop(.4,'rgba(255,220,180,.16)');g.addColorStop(1,'rgba(255,200,150,0)');c.fillStyle=g;c.fillRect(0,0,256,256)});
const sprite=(g,tex,s,x,y,z,op=1)=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));p.scale.setScalar(s);p.position.set(x,y,z);g.add(p);return p};
function inst(g,geo,m,list){const im=new THREE.InstancedMesh(geo,m,list.length),o=new THREE.Object3D();list.forEach((s,i)=>{o.position.set(s.x,s.y||0,s.z);o.rotation.set(0,s.ry||0,0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im);return im}
const B=(w,h,d,x,y,z,c)=>[new THREE.BoxGeometry(w,h,d).translate(x,y,z),c];
function lectern(g,y,col){g.userData.lectern=y;const m=mat(col,{roughness:.55});box(g,.62,1.02,.42,m,0,y+.51,-.62);const top=box(g,.72,.04,.5,m,0,y+1.07,-.6,{rx:.28});
  box(g,.21,.004,.29,'#fbfaf6',-.115,y+1.096,-.6,{rx:.28});box(g,.21,.004,.29,'#f6f4ee',.115,y+1.096,-.6,{rx:.28});return top}

const ROOMS={
call:{name:'Video call',call:true,sizes:[1,3,8,15],reverb:.25,style:{jacket:.16,grey:.18,tops:['#35506b','#a8483b','#e6e1d6','#4d5a50','#2b303a','#c9974a','#7b5068','#8fa9b8','#5d4436'],pants:['#222']},
 build(){const g=new THREE.Group(),seats=[],cams=[];
  const walls=['#d9cbb6','#8fa6a3','#e7e2d8','#54677c','#c9a08a','#b9c3ca','#6f7f6a','#e0d3c4','#3f4a5a','#cdbfa9','#9fb0bd','#b98f78','#dcd8cf','#7d8a94','#c7b7a5'];
  for(let i=0;i<15;i++){const x=i*9,k=i%5;cams.push(new THREE.Vector3(x+rand(-.06,.06),1.24+rand(-.05,.07),1.12+rand(-.05,.12)));
   seats.push({x:x+rand(-.05,.05),y:0,z:0,ry:rand(-.12,.12),eye:cams[i]});
   box(g,5,3.4,.05,walls[i],x,1.6,-1.5);
   if(k==0){for(let r=0;r<3;r++){box(g,1.5,.035,.24,'#8a5a36',x-.55,.95+r*.36,-1.34);for(let b=0;b<22;b++)if(Math.random()<.85)box(g,.04,rand(.19,.28),.16,pick(['#a8483b','#35506b','#d8b25c','#5f7f66','#ece6da','#5b4057']),x-1.22+b*.062,1.08+r*.36,-1.34)}}
   if(k==1){box(g,.62,.8,.03,'#fff',x+.5,1.55,-1.45);box(g,.5,.68,.03,pick(['#e0785a','#3d6f8c','#e2b04a']),x+.5,1.55,-1.43);const s=new THREE.Mesh(new THREE.CircleGeometry(.17,32),mat('#f7f0e2'));s.position.set(x+.5,1.62,-1.41);g.add(s)}
   if(k==2){box(g,1.15,1.3,.04,'#fff',x-.55,1.7,-1.46);box(g,1.03,1.18,.04,mat('#fff',{emissive:'#dcefff',emissiveIntensity:.9}),x-.55,1.7,-1.45);box(g,.04,1.2,.05,'#fff',x-.55,1.7,-1.43);box(g,1.1,.04,.05,'#fff',x-.55,1.7,-1.43)}
   if(k==3||k==0){const px=x+.66;const pot=new THREE.Mesh(new THREE.CylinderGeometry(.12,.09,.22,16),mat('#d8cfc0'));pot.position.set(px,.88,-1.1);g.add(pot);for(let l=0;l<13;l++){const f=new THREE.Mesh(new THREE.SphereGeometry(1,8,6).scale(.045,.19,.012),mat(pick(['#4f7f52','#3d6b45','#6a9460'])));f.geometry.translate(0,.2,0);f.position.set(px,.98,-1.1);f.rotation.set(rand(-.7,.7),rand(0,6),rand(-.9,.9));g.add(f)}}
   if(k==4){const lx=x-.7;box(g,.03,1.3,.03,'#33363d',lx,.8,-1.15);const sh=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,.26,20,1,true),mat('#ffe7bd',{emissive:'#ffc878',emissiveIntensity:.9,side:2}));sh.position.set(lx,1.5,-1.15);g.add(sh);sprite(g,Rooms.glow,1.3,lx,1.5,-1.1,.35)}
   if(Math.random()<.6){{const c=new THREE.Mesh(new THREE.CapsuleGeometry(.2,.3,6,20).scale(1.15,1,.16),mat('#56616f'));c.position.set(seats[i].x,.93,-.27);g.add(c)}}}
  g.add(new THREE.HemisphereLight('#fff6ea','#8a8078',1.55));
  const k=new THREE.DirectionalLight('#fff1de',1.7);k.position.set(-2,2.2,3);g.add(k);const f=new THREE.DirectionalLight('#cfe2ff',.6);f.position.set(3,1,2);g.add(f);
  return{g,seats,cams,eye:[0,1.24,1],from:[0,1.24,1],bg:'#16202e',exposure:.86}}},
classroom:{name:'Classroom',sizes:[0,7,16,30],reverb:.5,style:{scale:.96,jacket:.06,grey:0,tops:['#c9503c','#2f5d8a','#e0a63a','#4b4f58','#e8e4da','#4e7d63','#7a4b6e','#8fb4cf','#1f2a3c','#d98b73'],pants:['#33415c','#1f2530','#5b6270','#7a6a55']},
 build(){const g=new THREE.Group(),seats=[];
  const wall=mat('#efe9dc'),floor=new THREE.Mesh(new THREE.PlaneGeometry(10,14),mat('#fff',{map:wood('#c89a66','#bd8d59',3,4),roughness:.5}));floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-4.6);floor.receiveShadow=true;g.add(floor);
  box(g,10,3.3,.1,wall,0,1.65,-11.3);box(g,.1,3.3,14,wall,5,1.65,-4.6);box(g,10,3.3,.1,wall,0,1.65,2.3);
  const ceil=box(g,10,.1,14,mat('#f7f5ef',{emissive:'#f1e6d4',emissiveIntensity:.55}),0,3.3,-4.6,{cast:false});
  box(g,9.9,.95,.02,'#7ea0a3',0,.48,-11.24);box(g,.02,.95,13.9,'#7ea0a3',4.94,.48,-4.6);
  // windows along one side
  box(g,.12,.9,14,'#e8e1d2',-5,.45,-4.6);box(g,.12,.55,14,wall,-5,3.05,-4.6);
  for(let i=0;i<6;i++){const z=1.6-i*2.5;box(g,.14,1.9,.34,wall,-5,1.85,z);if(i<5){box(g,.06,.05,2.2,'#fff',-5,1.85,z-1.25);box(g,.06,1.9,.05,'#fff',-5,1.85,z-1.25)}}
  box(g,.34,.05,13.6,'#fffdf7',-4.85,.92,-4.6);
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(40,9),new THREE.MeshBasicMaterial({fog:false,map:canvasTex(1024,256,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#8ec5ea');q.addColorStop(.75,'#e4f2f7');c.fillStyle=q;c.fillRect(0,0,w,h);for(let i=0;i<90;i++){c.fillStyle=pick(['#5f8f57','#719f5c','#4f7d50','#86ad66']);c.beginPath();c.arc(Math.random()*w,h*.86+Math.random()*26,18+Math.random()*30,0,7);c.fill()}})}));
  sky.rotation.y=Math.PI/2;sky.position.set(-9,2.4,-5);g.add(sky);
  // back wall: clock, pinboard, shelves, door
  const clock=canvasTex(256,256,c=>{const d=new Date();c.fillStyle='#fff';c.beginPath();c.arc(128,128,126,0,7);c.fill();c.lineWidth=12;c.strokeStyle='#2b3038';c.stroke();c.translate(128,128);for(let i=0;i<12;i++){c.fillStyle='#2b3038';c.fillRect(-3,-106,6,i%3?12:22);c.rotate(Math.PI/6)}const hand=(a,l,w)=>{c.save();c.rotate(a);c.fillRect(-w/2,-l,w,l+12);c.restore()};hand((d.getHours()%12+d.getMinutes()/60)*Math.PI/6,62,10);hand(d.getMinutes()*Math.PI/30,92,6)});
  const ck=new THREE.Mesh(new THREE.CircleGeometry(.24,40),mat('#fff',{map:clock}));ck.position.set(0,2.75,-11.23);g.add(ck);
  box(g,3.6,1.25,.05,'#a9713f',-1.6,1.85,-11.2);box(g,3.45,1.1,.03,'#cf9f68',-1.6,1.85,-11.17);
  ['#f4f1e8','#f2c14e','#e4664b','#5c95b8','#fff','#7fb08a','#f4f1e8','#e9a0a0'].forEach((c,i)=>box(g,.36+i%3*.08,.42-i%2*.1,.01,c,-3.05+i*.42,1.85+(i%3-1)*.16,-11.14,{cast:false}));
  box(g,1,2.15,.06,'#b5794a',3.7,1.08,-11.2);box(g,.3,.5,.02,'#dcebf0',3.7,1.65,-11.16);box(g,.04,.04,.1,'#ddd',3.32,1.02,-11.14);
  box(g,1.8,.9,.35,'#d8b483',1.7,.45,-11.05);for(let i=0;i<20;i++)box(g,.05,.22+i%4*.03,.2,pick(['#b9483a','#345f86','#e0aa44','#4f7f66','#ece7da','#6c4a66']),.95+i*.075,1.02+i%4*.015,-11.02);
  box(g,.03,1.25,2.4,'#fff',4.93,1.9,-4,{cast:false});[['#e4664b',-3.2],['#f2c14e',-4],['#5c95b8',-4.8]].forEach(([c,z])=>box(g,.02,.9,.6,c,4.9,1.9,z,{cast:false}));
  box(g,4.6,1.3,.05,'#2f4a42',0,1.75,2.22);box(g,4.75,.08,.1,'#a9713f',0,1.06,2.18);
  for(const z of[-1.5,-5,-8.5])for(const x of[-2.2,2.2])box(g,.3,.05,1.9,mat('#fff',{emissive:'#fff8ea',emissiveIntensity:1.1}),x,3.22,z,{cast:false});
  const desks=[];for(let r=0;r<5;r++)for(let c=0;c<6;c++){const x=(c-2.5)*1.32+(c<2?-.18:c>3?.18:0),z=-3.5-r*1.5;seats.push({x,y:0,z,ry:0,desk:true});desks.push({x,z})}
  const metal='#8c929a';inst(g,merge([B(.78,.035,.5,0,.72,.5,'#dcb684'),B(.03,.7,.03,-.34,.35,.3,metal),B(.03,.7,.03,.34,.35,.3,metal),B(.03,.7,.03,-.34,.35,.7,metal),B(.03,.7,.03,.34,.35,.7,metal),
    B(.42,.04,.4,0,.41,.02,'#4a7f9c'),B(.42,.34,.03,0,.72,-.2,'#4a7f9c'),B(.025,.9,.025,-.19,.44,-.2,metal),B(.025,.9,.025,.19,.44,-.2,metal),B(.025,.4,.025,-.19,.2,.18,metal),B(.025,.4,.025,.19,.2,.18,metal)]),mat('#fff',{vertexColors:true,roughness:.6}),desks);
  const nb=new THREE.BoxGeometry(.2,.015,.27);['#fbf8ee','#e9e4d2'].forEach((c,k)=>inst(g,nb,mat(c),desks.filter((d,i)=>i%2==k).map(d=>({x:d.x+.03,y:.746,z:d.z+.5,ry:rand(-.3,.3)}))));
  lectern(g,0,'#b98351');
  g.add(new THREE.HemisphereLight('#fdf6e8','#b08a62',1.5));
  const sun=new THREE.DirectionalLight('#ffe3b4',3);sun.position.set(-9,6.2,-1);sun.target.position.set(1,0,-5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:7,bottom:-7,near:1,far:24});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;g.add(sun,sun.target);
  const fill=new THREE.DirectionalLight('#dfeaff',.75);fill.position.set(2,3,5);g.add(fill);ceil.castShadow=false;
  return{g,seats,eye:[0,1.66,0],from:[3.9,1.66,.7],bg:'#dfeaf0',exposure:.86}}},

theater:{name:'Theater',sizes:[0,26,80,999],reverb:2.2,style:{jacket:.5,grey:.3,tops:['#23262f','#3a2f3b','#5a2a33','#31465a','#6b6f78','#b9a88f','#2f3d37','#803c3c','#d8d2c6'],pants:['#1d2027','#2b2f3a','#3a332f']},
 build(){const g=new THREE.Group(),seats=[],H=1.05;
  const plum='#4a1a22',gold=mat('#c89b53',{roughness:.4,metalness:.5});
  box(g,15,H,4.4,mat('#fff',{map:wood('#7a4c2e','#6c4227',5,2),roughness:.38}),0,H/2,.6);box(g,15,.1,.08,gold,0,H-.05,-1.63);
  for(let i=-6;i<=6;i++){box(g,.34,.1,.14,'#1a1414',i*1.05,H+.05,-1.45);}
  const R0=8.2,cz=3.4,fl=mat('#3a1519');
  for(let r=0;r<9;r++){const R=R0+r*1.02,y=r*.2+Math.max(0,r-3)*.07;
    const sh=new THREE.Shape();sh.absarc(0,0,R+.62,-Math.PI/2-.95,-Math.PI/2+.95,false);sh.absarc(0,0,R-.42,-Math.PI/2+.95,-Math.PI/2-.95,true);
    const st=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:y+.02,bevelEnabled:false,curveSegments:40}),fl);st.material.side=2;st.position.set(0,y+.02,cz);st.rotation.x=Math.PI/2;st.receiveShadow=true;g.add(st);
    const step=.66/R,n=Math.floor(.64/step);
    for(let k=-n;k<=n;k++){const a=(k+(r%2?.5:0))*step;if(Math.abs(Math.abs(a)-.235)<.03||Math.abs(a)>.64)continue;
      seats.push({x:Math.sin(a)*R,y:y+.02,z:cz-Math.cos(a)*R,ry:-a})}
    for(const a of[-.235,.235])box(g,.16,.02,.03,mat('#ffd9a0',{emissive:'#ffb95e',emissiveIntensity:2}),Math.sin(a)*(R-.4),y+.03,cz-Math.cos(a)*(R-.4),{cast:false,ry:-a})}
  const red='#a3202f',dk='#7c1724';
  inst(g,merge([B(.54,.1,.44,0,.4,.06,red),[new THREE.CapsuleGeometry(.1,.34,3,10).rotateZ(Math.PI/2).scale(1,1,.5).translate(0,.95,-.2),red],B(.54,.62,.09,0,.66,-.21,red),B(.06,.06,.42,-.3,.62,.03,'#4a2a1a'),B(.06,.06,.42,.3,.62,.03,'#4a2a1a'),B(.05,.6,.36,-.3,.3,.02,dk),B(.05,.6,.36,.3,.3,.02,dk)]),mat('#fff',{vertexColors:true,roughness:.75}),seats);
  // house walls, boxes, balcony
  const wl=mat(plum);for(const s of[-1,1]){box(g,.3,11,20,wl,s*9.6,5.5,-9,{ry:s*-.16});
    for(let i=0;i<3;i++){const z=-3.6-i*4,x=s*(9-i*.5+.3);box(g,1.3,.9,2.5,mat('#6a2430'),x,4,z);box(g,1.36,.1,2.6,gold,x,4.48,z);box(g,1.36,.07,2.6,gold,x,3.58,z);box(g,.1,2.3,2.2,mat('#1c0a0e'),x+s*.45,5.6,z,{cast:false});
      const b=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),new THREE.MeshBasicMaterial({color:'#ffdca6'}));b.position.set(x-s*.75,3.1,z-1.9);g.add(b);sprite(g,Rooms.glow,1.5,x-s*.8,3.1,z-1.9,.5)}}
  const bal=(R,y,h,m)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(R,R,h,64,1,true,Math.PI-.8,1.6),m);c.material.side=2;c.position.set(0,y,cz);g.add(c)};
  bal(16.9,5.1,1.1,mat('#6a2430'));bal(16.86,5.62,.12,gold.clone());bal(16.86,4.6,.1,gold.clone());bal(19.5,4.5,9.5,mat('#2a1016'));
  for(let i=-5;i<=5;i++){const a=i*.13,x=Math.sin(a)*16.75,z=cz-Math.cos(a)*16.75;const b=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:'#ffe2b4'}));b.position.set(x,5.1,z);g.add(b);sprite(g,Rooms.glow,.9,x,5.1,z+.1,.45)}
  const under=new THREE.Mesh(new THREE.RingGeometry(16.9,19.6,48,1,Math.PI/2-.8,1.6),mat('#1d0b10',{side:2}));under.rotation.x=-Math.PI/2;under.position.set(0,4.55,cz);g.add(under);
  box(g,22,.2,24,'#1b0b10',0,10.4,-8,{cast:false});box(g,22,11,.3,'#120709',0,5.5,3.2);
  // curtains either side of you
  const cur=canvasTex(512,64,(c,w,h)=>{for(let x=0;x<w;x++){const k=.5+.5*Math.sin(x/512*Math.PI*2*9);c.fillStyle=`rgb(${60+k*110},${8+k*16},${18+k*22})`;c.fillRect(x,0,1,h)}});
  for(const s of[-1,1]){const c=new THREE.Mesh(new THREE.PlaneGeometry(4.2,9,36,1),mat('#fff',{map:cur,side:2,roughness:.7}));const p=c.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*13.5)*.12);c.geometry.computeVertexNormals();c.position.set(s*6.4,5.4,-1.1);c.rotation.y=-s*.5;g.add(c)}
  lectern(g,H,'#3a2318');
  const spots=[[-4.5,8.3,-11.5],[0,8.8,-12.5],[4.5,8.3,-11.5]].map(([x,y,z])=>{box(g,.4,.5,.6,'#111',x,y,z-.3);sprite(g,Rooms.glow,1.5,x,y,z+.3,1);return sprite(g,Rooms.glow,6.5,x,y,z+.4,.5)});
  g.add(new THREE.HemisphereLight('#ffd9bf','#8a4a48',2.1));
  const key=new THREE.DirectionalLight('#ffe3c4',2.6);key.position.set(3,8,6);key.target.position.set(0,0,-8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-8,near:1,far:28});key.shadow.bias=-.0005;key.shadow.normalBias=.03;g.add(key,key.target);
  const rim=new THREE.DirectionalLight('#ff8f6b',1.2);rim.position.set(-6,7,-20);g.add(rim);
  const st=new THREE.SpotLight('#fff0d8',120,16,.5,.6);st.position.set(0,8.5,-6);st.target.position.set(0,1,-.3);g.add(st,st.target);
  return{g,seats,eye:[0,H+1.66,0],from:[5.6,H+1.66,.6],bg:'#150809',fog:['#1f0e12',16,46],exposure:1.05,update(t){spots.forEach((s,i)=>s.material.opacity=.46+Math.sin(t*.7+i)*.03)}}}},

press:{name:'Press conference',sizes:[0,15,27,999],reverb:.7,style:{jacket:.72,grey:.25,tops:['#232a38','#3b4252','#5b6472','#1d3550','#7d3b3b','#8d8472','#41584f','#c8c2b6','#2c2c31'],pants:['#1e222b','#2e3440','#4a4640']},
 build(){const g=new THREE.Group(),seats=[],H=.3;
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(13,16),mat('#fff',{map:speck('#3c5470','#1d3048',8,10)}));floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-5.5);floor.receiveShadow=true;g.add(floor);
  box(g,5,H,2.8,'#26364b',0,H/2,.4);
  const wl=mat('#dbe1e6'),pn=mat('#a9774c',{roughness:.5});
  box(g,13,3.9,.1,wl,0,1.95,-12.6);for(const s of[-1,1]){box(g,.1,3.9,16,wl,s*6.4,1.95,-5.5);for(let i=0;i<6;i++)box(g,.06,2.5,1.9,pn,s*6.33,1.6,1.2-i*2.3)}
  box(g,13,3.9,.1,'#1f4468',0,1.95,2);box(g,13,.1,16,mat('#eef1f3',{emissive:'#dfe6ec',emissiveIntensity:.5}),0,3.9,-5.5,{cast:false});
  box(g,2,2.2,.06,'#8b5f3b',3.9,1.1,-12.52);box(g,.03,2.1,.02,'#4b3320',3.9,1.1,-12.48);
  box(g,.55,.2,.03,mat('#1d8a4e',{emissive:'#26b566',emissiveIntensity:.8}),3.9,2.45,-12.5,{cast:false});
  for(let i=0;i<4;i++)for(const x of[-3.6,0,3.6])box(g,1.5,.04,.7,mat('#fff',{emissive:'#f4f8ff',emissiveIntensity:1.5}),x,3.84,-1.2-i*3,{cast:false});
  for(let r=0;r<5;r++)for(let c=0;c<8;c++){const x=(c-3.5)*.84+(c<4?-.42:.42);seats.push({x,y:0,z:-3.3-r*1.22,ry:-Math.atan2(x,9)*.5})}
  const chairs=seats.slice(),met='#aab2ba';
  inst(g,merge([B(.46,.05,.44,0,.43,.03,'#20262f'),B(.46,.44,.04,0,.76,-.2,'#20262f'),B(.025,.44,.025,-.22,.22,.22,met),B(.025,.44,.025,.22,.22,.22,met),B(.025,.98,.025,-.22,.49,-.22,met),B(.025,.98,.025,.22,.49,-.22,met)]),mat('#fff',{vertexColors:true,roughness:.5}),chairs);
  // camera crews on a riser at the back
  box(g,9.6,.5,2,'#2b3340',-.6,.25,-11);const cams=[-4.6,-3,-1.4,.2,1.8,3.3].map(x=>({x,y:.5,z:-10.45}));
  const leg=(a)=>[new THREE.CylinderGeometry(.014,.018,1.5,6).rotateX(.24).translate(0,.68,.17).rotateY(a),'#16181d'];
  inst(g,merge([leg(0),leg(2.1),leg(4.2),B(.17,.2,.42,0,1.54,0,'#1b1e24'),[new THREE.CylinderGeometry(.075,.085,.22,16).rotateX(Math.PI/2).translate(0,1.54,.3),'#0c0d10'],[new THREE.CylinderGeometry(.06,.06,.01,16).rotateX(Math.PI/2).translate(0,1.54,.412),'#4a6c94'],B(.05,.05,.3,0,1.7,0,'#1b1e24'),B(.1,.06,.02,.12,1.62,-.05,'#5b6472')]),mat('#fff',{vertexColors:true,roughness:.4}),cams);
  cams.forEach(c=>{seats.push({x:c.x+.3,y:.5,z:c.z-.42,ry:0,stand:true});const l=new THREE.Mesh(new THREE.SphereGeometry(.016,8,6),new THREE.MeshBasicMaterial({color:'#ff3b30'}));l.position.set(c.x+.06,2.17,c.z+.2);g.add(l)});
  for(const s of[-1,1]){box(g,.05,2.7,.05,'#16181d',s*5.4,1.35,-8.5);box(g,.75,.75,.16,'#16181d',s*5.4,2.8,-8.5,{ry:-s*.5});box(g,.66,.66,.02,mat('#fff',{emissive:'#fff',emissiveIntensity:2}),s*5.36,2.8,-8.4,{ry:-s*.5,cast:false});sprite(g,Rooms.glow,2.2,s*5.3,2.8,-8.2,.45)}
  // the lectern and its cluster of microphones
  lectern(g,H,'#1f3f60');
  [['#d9432f',-.3,.02,.3],['#2b2e34',-.2,-.05,.38],['#3f8fd0',-.1,.03,.32],['#e7b33b',.02,-.06,.4],['#2b2e34',.1,.03,.31],['#f0f0ee',.2,-.04,.37],['#4a9a72',.31,.02,.3]].forEach(([c,x,z,h],i)=>{
    const a=new THREE.Vector3(x*.55,H+1.05,-.8),b=new THREE.Vector3(x,H+1.0+h*.72,-.66+z);
    const rod=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,new THREE.Vector3(x,H+1.1+h*.5,-.84),b),10,.007,6),mat('#15171b'));g.add(rod);
    const m=new THREE.Mesh(new THREE.CapsuleGeometry(.024,.045,4,12),mat(c,{roughness:1}));m.position.copy(b);m.rotation.x=.9;m.castShadow=true;g.add(m);
    if(i%2==0)box(g,.05,.05,.05,c,x,b.y-.045,b.z-.045,{rx:.7})});
  g.add(new THREE.HemisphereLight('#f3f7ff','#5d6a7c',1.7));
  const key=new THREE.DirectionalLight('#fff',1.7);key.position.set(3.5,7,4);key.target.position.set(0,0,-6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-8,right:8,top:9,bottom:-7,near:1,far:22});key.shadow.bias=-.0004;key.shadow.normalBias=.03;g.add(key,key.target);
  const flash=[0,1,2].map(()=>sprite(g,Rooms.glow,1.7,0,0,0,0));let next=3,k=0;
  return{g,seats,eye:[0,H+1.66,0],from:[3.6,H+1.66,.7],bg:'#c9d2da',exposure:.8,
    update(t,dt,o){for(const f of flash)f.material.opacity*=Math.exp(-dt*11);
      if(o.flash&&(next-=dt)<0){next=rand(1.4,5);const p=pick(o.crowd.people.filter(p=>p.here));if(p){const f=flash[k++%3];f.position.set(p.s.x+rand(-.2,.2),p.s.y+1.15,p.s.z+.4);f.material.opacity=.75;o.onFlash()}}}}}}
};
const Rooms={glow:null,
  load(scene,id){if(!Rooms.glow)Rooms.glow=glowTex();const d=ROOMS[id],r=d.build();scene.add(r.g);scene.background=new THREE.Color(r.bg);scene.fog=r.fog?new THREE.Fog(...r.fog):null;r.crowd=new Crowd(scene,r.seats,d.style);r.def=d;
    r.dispose=()=>{r.crowd.dispose();r.g.removeFromParent();r.g.traverse(o=>{if(o.isSprite){o.material.dispose();return}o.geometry?.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}})};return r}};
