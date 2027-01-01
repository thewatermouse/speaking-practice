// Every sound is made here in the browser: no recordings.
const Sound={ctx:null,on:true,voices:[],
 start(){if(this.ctx){this.ctx.resume();return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.ctx=new A();
  this.out=c.createGain();this.out.gain.value=this.on?1:0;this.out.connect(c.destination);
  this.dry=c.createGain();this.dry.connect(this.out);this.rev=c.createConvolver();this.wet=c.createGain();this.wet.gain.value=.5;this.dry.connect(this.rev);this.rev.connect(this.wet);this.wet.connect(this.out);
  const n=this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const air=this.src(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;const ag=c.createGain();ag.gain.value=.022;air.connect(lp).connect(ag).connect(this.out);
  this.murmurG=c.createGain();this.murmurG.gain.value=0;this.murmurG.connect(this.dry);
  for(let i=0;i<12;i++){const s=this.src(),f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():c.createGain();
   f1.type=f2.type='bandpass';f1.frequency.value=rand(220,620);f1.Q.value=3.5;f2.frequency.value=rand(300,900);f2.Q.value=.8;g.gain.value=0;if(p.pan)p.pan.value=rand(-.9,.9);s.connect(f1).connect(f2).connect(g).connect(p).connect(this.murmurG);this.voices.push({g,f1,base:f1.frequency.value,talk:Math.random()<.5,left:rand(1,4)})}
  this.room(this.sec||.6)},
 src(){const s=this.ctx.createBufferSource();s.buffer=this.noise;s.loop=true;s.start(0,Math.random()*2);return s},
 room(sec){this.sec=sec;if(!this.ctx)return;const c=this.ctx,b=c.createBuffer(2,c.sampleRate*sec,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)}this.rev.buffer=b;this.wet.gain.value=sec>1?.55:.3},
 murmur(v){if(this.ctx)this.murmurG.gain.setTargetAtTime(v,this.ctx.currentTime,.7)},
 update(dt){if(!this.ctx)return;this.acc=(this.acc||0)+dt;if(this.acc<.13)return;const t=this.ctx.currentTime;
  for(const v of this.voices){if((v.left-=this.acc)<0){v.talk=!v.talk;v.left=rand(.8,4)}v.g.gain.setTargetAtTime(v.talk&&Math.random()<.78?rand(.3,1):0,t,.035);v.f1.frequency.setTargetAtTime(v.base*rand(.8,1.35),t,.05)}this.acc=0},
 burst(f,q,gain,len,when=0,pan=rand(-.7,.7)){if(!this.ctx)return;const c=this.ctx,t=c.currentTime+when,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(b).connect(g);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p).connect(this.dry)}else g.connect(this.dry);s.start(t,Math.random()*2);s.stop(t+len+.05)},
 join(v=1){if(!this.ctx)return;const c=this.ctx,t=c.currentTime;[[660,0],[880,.09]].forEach(([f,d])=>{const q=c.createOscillator(),g=c.createGain();q.type='sine';q.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.045*v,t+d+.01);g.gain.exponentialRampToValueAtTime(.0003,t+d+.22);q.connect(g).connect(this.out);q.start(t+d);q.stop(t+d+.25)})},
 step(){this.burst(130,1.2,.5,.11,0,0);this.burst(900,1,.05,.05,.01,0)},
 cough(){const p=rand(-.8,.8);this.burst(620,1.4,.16,.16,0,p);this.burst(500,1.4,.12,.2,.26,p)},
 typing(sec){const p=rand(-.5,.5);for(let t=0;t<sec;t+=rand(.07,.24))this.burst(rand(1700,3000),2,rand(.06,.12),.035,t,p)},
 creak(){const p=rand(-.8,.8);for(let i=0;i<4;i++)this.burst(rand(300,520),9,.07,.06,i*.06,p)},
 shutter(){const p=rand(-.5,.5);this.burst(3200,1.5,.05,.03,0,p);this.burst(2300,1.5,.04,.03,.07,p)},
 clap(people,strong){if(!this.ctx||!people)return;const c=this.ctx,sr=c.sampleRate,len=5.5,b=c.createBuffer(2,sr*len,sr),n=Math.min(people,70);
  for(let p=0;p<n;p++){const pan=Math.random(),rate=rand(3.3,5),amp=rand(.25,.8)/Math.pow(n,.55),L=b.getChannelData(0),R=b.getChannelData(1),tone=rand(.25,.6),end=rand(3.2,5.2)*strong;
   for(let t=rand(0,.7);t<end;t+=1/rate*rand(.9,1.1)){const i0=t*sr|0,a=amp*Math.min(1,(end-t)/1.2);let y=0;for(let i=0;i<sr*.022&&i0+i<L.length;i++){y+=tone*((Math.random()*2-1)-y);const v=y*a*Math.exp(-i/(sr*.0045));L[i0+i]+=v*(1-pan*.7);R[i0+i]+=v*(.3+pan*.7)}}}
  const s=c.createBufferSource();s.buffer=b;s.connect(this.dry);s.start();this.applause=s},
 mute(m){this.on=!m;if(this.ctx)this.out.gain.setTargetAtTime(m?0:1,this.ctx.currentTime,.05)}};

// Microphone: only loudness is read, nothing is recorded or sent.
const Mic={level:0,floor:.01,live:false,stream:null,
 async open(){this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});Sound.start();const c=Sound.ctx;this.an=c.createAnalyser();this.an.fftSize=1024;this.buf=new Float32Array(1024);this.node=c.createMediaStreamSource(this.stream);this.node.connect(this.an);this.live=true;this.floor=.01},
 read(){if(!this.live)return 0;this.an.getFloatTimeDomainData(this.buf);let s=0;for(const v of this.buf)s+=v*v;const r=Math.sqrt(s/this.buf.length);this.floor+=(r-this.floor)*(r<this.floor?.05:.0006);this.level+=(r-this.level)*.25;return this.level},
 talking(){return this.level>Math.max(.008,this.floor*2.4)},
 close(){this.stream?.getTracks().forEach(t=>t.stop());this.node?.disconnect();this.stream=null;this.live=false;this.level=0}};
