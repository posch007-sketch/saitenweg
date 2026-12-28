'use strict';
/* Ton: Klangerzeugung, Zuhören (Tonhöhe, Anschlag, Akkord) und Verstärker */
const m2f=m=>440*Math.pow(2,(m-69)/12), f2m=f=>69+12*Math.log2(f/440);

/* ---- reine Rechenfunktionen (ohne Browser testbar) ---- */
// Tonhöhe nach McLeod (normierte Differenz), 65–1100 Hz
function pitch(buf,sr,min=65,max=1100){
 const N=buf.length;let e=0;for(let i=0;i<N;i++)e+=buf[i]*buf[i];const rms=Math.sqrt(e/N);
 if(rms<.0018)return{f:0,c:0,rms};
 const lo=Math.max(2,Math.floor(sr/max)),hi=Math.min(N-2,Math.ceil(sr/min)+2),W=N-hi>300?N-hi:Math.floor(N/2);
 const d=pitch.b&&pitch.b.length>hi?pitch.b:(pitch.b=new Float32Array(hi+400));
 let e1=0;for(let i=0;i<W;i++)e1+=buf[i]*buf[i];
 const T=Math.min(hi,N-W-1);let e2=0;for(let i=lo-1;i<lo-1+W;i++)e2+=buf[i]*buf[i];
 for(let t=lo-1;t<=T;t++){let r=0;for(let i=0;i<W;i++)r+=buf[i]*buf[i+t];d[t]=2*r/(e1+e2+1e-12);e2+=buf[t+W]*buf[t+W]-buf[t]*buf[t]}
 let best=0,pk=[];for(let t=lo;t<T;t++)if(d[t]>.3&&d[t]>=d[t-1]&&d[t]>d[t+1]){pk.push(t);if(d[t]>best)best=d[t]}
 if(best<.72)return{f:0,c:best,rms};
 // lo liegt evtl. noch auf der Flanke des Nullmaximums; Gipfelsuche schließt sie aus
 for(const t of pk)if(d[t]>=best*.92){const a=d[t-1],b=d[t],c=d[t+1],k=(a-c)/(2*(a-2*b+c)||1);return{f:sr/(t+k),c:b,rms}}
 return{f:0,c:best,rms}}
// Tonklassen-Verteilung per Goertzel (C3..E5)
let _hw=null;
function chroma(buf,sr){const N=buf.length;if(!_hw||_hw.length!==N){_hw=new Float32Array(N);for(let i=0;i<N;i++)_hw[i]=.5-.5*Math.cos(2*Math.PI*i/(N-1))}
 const c=new Float32Array(12);for(let m=48;m<=76;m++){const w=2*Math.cos(2*Math.PI*m2f(m)/sr);let a=0,b=0;for(let i=0;i<N;i++){const s=buf[i]*_hw[i]+w*a-b;b=a;a=s}
  c[m%12]+=Math.sqrt(Math.max(0,a*a+b*b-w*a*b))/N}
 return c}
const TPL=(()=>{const r=[];for(let k=0;k<12;k++){r.push([k,(k+4)%12,(k+7)%12],[k,(k+3)%12,(k+7)%12])}return r})();
const fit=(c,p)=>{let s=0,e=0;for(let i=0;i<12;i++)e+=c[i]*c[i];for(const x of p)s+=c[x];return s/Math.sqrt((e||1)*p.length)};
function chordScore(c,pcs){let o=0;for(const t of TPL){if(t.every(x=>pcs.includes(x)))continue;if(pcs.every(x=>t.includes(x)))continue;const f=fit(c,t);if(f>o)o=f}
 const f=fit(c,pcs);return{f,o,ok:f>.7&&f>=o*.985}}
// Gezupfte Saite (Karplus-Strong), Dauer in s
function pluck(m,sr,sec=2.2,bright=.55){const f=m2f(m),P=sr/f,n=Math.floor(P-.5),fr=P-.5-n,N=Math.floor(sr*sec),o=new Float32Array(N),d=new Float32Array(n+2);
 let l=0;for(let i=0;i<n+1;i++){l+=bright*((Math.random()*2-1)-l);d[i]=l}const q=Math.max(1,Math.floor(n*.18)),d0=d.slice();for(let i=0;i<=n;i++)d[i]=d0[i]-.8*d0[(i-q+n+1)%(n+1)];
 let y1=0,x1=0,k=0;const L=n+1,dk=Math.pow(.001,1/(f*(m<52?6:3.6)));
 const ap=(1-fr)/(1+fr);let px=0,py=0;
 for(let i=0;i<N;i++){const x=d[k];const lp=.5*(x+x1);x1=x;const v=lp*dk;const a=ap*v+px-ap*py;px=v;py=a;d[k]=a;k=(k+1)%n;o[i]=x}
 let mx=0;for(let i=0;i<N;i++)mx=Math.max(mx,Math.abs(o[i]));const fo=Math.floor(sr*.08);for(let i=0;i<N;i++){o[i]*=.8/(mx||1);if(i>N-fo)o[i]*=(N-i)/fo}return o}
if(typeof module!=='undefined')module.exports={pitch,chroma,chordScore,fit,pluck,m2f,f2m};

/* ---- Audio-Ausgabe ---- */
const AU={ctx:null,cache:{},vol:{mel:.8,beg:.55,dr:.6,ba:.6,kl:1},K:null,laedt:false,split:false,
 async on(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;this.ctx=new C({latencyHint:'interactive'});const c=this.ctx;
   this.out=c.createDynamicsCompressor();this.out.threshold.value=-10;this.out.connect(c.destination);
   this.mp=c.createStereoPanner();this.kp=c.createStereoPanner();this.mg=c.createGain();this.mp.connect(this.mg).connect(this.out);this.kp.connect(this.mg);this.teile();for(const k of['mel','beg','dr','ba','kl']){this[k]=c.createGain();this[k].gain.value=this.vol[k];this[k].connect(k==='kl'?this.kp:this.mp)}
   const nb=c.createBuffer(1,c.sampleRate*.4,c.sampleRate),x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;this.noise=nb;this.lade()}
  if(this.ctx.state!=='running'){try{await Promise.race([this.ctx.resume(),new Promise(r=>setTimeout(r,800))])}catch(e){}}return this.ctx},
 teile(){if(this.mp){this.mp.pan.value=this.split?1:0;this.kp.pan.value=this.split?-1:0;this.mg.gain.value=this.split?1:Math.SQRT2}},
 set(k,v){this.vol[k]=v;if(this[k])this[k].gain.setTargetAtTime(v,this.ctx.currentTime,.02)},
 // Echte Aufnahmen nachladen; bis dahin (oder wenn es scheitert) spielt der einfache Klang
 async lade(){if(this.K||this.laedt)return;this.laedt=true;try{if(!window.KLANG)await new Promise((r,j)=>{const s=document.createElement('script');s.src='klang.js';s.onload=r;s.onerror=j;document.head.append(s)});
   const K={},c=this.ctx;for(const g in KLANG){K[g]={};for(const n in KLANG[g]){const u=Uint8Array.from(atob(KLANG[g][n]),x=>x.charCodeAt(0)),b=await new Promise((r,j)=>{const p=c.decodeAudioData(u.buffer,r,j);if(p&&p.catch)p.catch(j)}),x=b.getChannelData(0);
     // Vorlauf der Datei überspringen, Lautheit angleichen
     let p=0;for(let i=0;i<x.length;i++){const a=Math.abs(x[i]);if(a>p)p=a}let on=0;while(on<x.length&&Math.abs(x[on])<p*.05)on++;const N=Math.min(x.length-on,Math.floor(b.sampleRate*.3));let e=0;for(let i=on;i<on+N;i++)e+=x[i]*x[i];K[g][n]={b,off:Math.max(0,on/b.sampleRate-.002),g:g==='d'?.9/p:.15/Math.sqrt(e/N||1)}}}
   for(const g of'eab')K[g].l=Object.keys(K[g]).map(Number).sort((a,b)=>a-b);this.K=K;window.KLANG=null}catch(e){this.laedt=false}},
 art:'e',
 _k(g,m){const l=this.K[g].l;let n=l[0];for(const x of l)if(Math.abs(x-m)<=Math.abs(n-m))n=x;return[this.K[g][n],Math.pow(2,(m-n)/12)]},
 get lag(){const c=this.ctx;return c?Math.min(.3,(c.outputLatency||c.baseLatency||.02)):0},
 buf(m){if(!this.cache[m]){const d=pluck(m,this.ctx.sampleRate),b=this.ctx.createBuffer(1,d.length,this.ctx.sampleRate);b.copyToChannel(d,0);this.cache[m]=b}return this.cache[m]},
 live:new Set(),
 _s(src,t,dur){this.live.add(src);src.onended=()=>this.live.delete(src);src.start(t);if(dur)src.stop(t+dur)},
 stopAll(){for(const s of this.live){try{s.stop()}catch(e){}}this.live.clear()},
 note(m,t,d=1.5,v=.7,bus='mel',rate=1){const c=this.ctx,s=c.createBufferSource(),g=c.createGain();t=Math.max(t||0,c.currentTime);let k=null;if(this.K&&this.art!=='s'){let q;[k,q]=this._k(bus==='ba'?'b':this.art==='a'||bus==='beg'?'a':'e',m);s.buffer=k.b;rate*=q;v*=k.g}else s.buffer=this.buf(m);s.playbackRate.value=rate;
  g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+Math.max(.05,d-.05));g.gain.linearRampToValueAtTime(0,t+d+.06);s.connect(g).connect(this[bus]);if(k){this.live.add(s);s.onended=()=>this.live.delete(s);s.start(t,k.off);s.stop(t+d+.1)}else this._s(s,t,d+.1)},
 probe(n,t,v){const k=this.K.d[n],c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=k.b;g.gain.value=v*k.g;s.connect(g).connect(this.dr);this.live.add(s);s.onended=()=>this.live.delete(s);s.start(Math.max(t,c.currentTime),k.off)},
 get echt(){return this.K&&this.art!=='s'},
 // Basston zu Schlag i eines Rhythmus: Halbtöne über dem Grundton oder null; n = Taktnummer
 bassTon(r,i,ch,n){const q=i/r.res,m=/m(?!aj)/.test(ch)?3:4,f5=/5$/.test(ch),k=r.k[i]==='x';if(r.id==='rnr'||r.id==='blues')return i%r.res?null:[0,f5?7:m,7,f5?12:9][q];if(r.beats===3)return i?null:n%2?7:0;if(r.id==='country')return q===0?0:q===2?7:null;return k?(q>=2&&n%2&&i===r.k.lastIndexOf('x')?7:0):null},
 bass(ch,h,t,d,v=.8,cap=0){let b=28+(((SHARP.indexOf(/^[A-G]#?/.exec(ch)[0])-4)%12)+12)%12;this.note(b+h+cap-(b+h+cap>45?12:0),t,Math.min(2.2,d),v,'ba')},
 strum(ch,t,dir='D',d=1.2,v=.32,bus='beg',cap=0){let N=chordNotes(ch,true);if(dir==='U')N=N.slice(-3).reverse();N.forEach((n,i)=>this.note(n.m+cap,t+i*.011,d,v,bus))},
 kick(t,v=1){if(this.echt)return this.probe('kick',t,v*1.1);const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.11);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(this.dr);this._s(o,t,.24)},
 hiss(t,v,fr,len,type='highpass'){const c=this.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;f.type=type;f.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(this.dr);this._s(s,t,len+.02)},
 snare(t,v=.7){if(this.echt)return this.probe(v<.3?'ghost':'snare',t,v<.3?v*2.4:v*1.1);this.hiss(t,v,1800,.16);const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=190;g.gain.setValueAtTime(v*.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g).connect(this.dr);this._s(o,t,.1)},
 hat(t,v=.22){if(this.echt)return this.probe('hat',t,v*2);this.hiss(t,v,7500,.045)},
 click(t,hi){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=hi?1760:1175;g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g).connect(this.kl);this._s(o,t,.06)},
 ding(){const c=this.ctx;if(!c)return;const t=c.currentTime;[76,80,83,88].forEach((m,i)=>this.note(m,t+i*.09,.9,.4))},
 drums(r,i,t){const a=r.k[i],s=r.s[i],h=r.h[i];if(a==='x')this.kick(t,.9);if(s==='x')this.snare(t,.6);else if(s==='o')this.snare(t,.16);if(h==='x')this.hat(t,i%r.res?.14:.24)}};

/* ---- Zuhören ---- */
const MIC={on:false,want:false,usb:false,name:'',level:0,f:0,midi:null,cents:0,clar:0,onset:0,noise:.001,peak:.02,subs:new Set(),err:'',
 async start(id){
  this.err='';if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){this.err='Dieser Browser gibt das Mikrofon nicht frei.';this.say();return false}
  await AU.on();this.stop(true);
  const base={echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1};
  try{this.st=await navigator.mediaDevices.getUserMedia({audio:id?{...base,deviceId:{exact:id}}:base})}
  catch(e){if(id)return this.start();this.err=e.name==='NotFoundError'?'Kein Mikrofon gefunden.':'Das Mikrofon ist nicht freigegeben. Erlaube es für diese App bzw. Seite und tippe erneut.';this.say();return false}
  if(!id){const u=await this.find();const cur=this.st.getAudioTracks()[0].getSettings().deviceId;if(u&&u.deviceId!==cur){this.st.getTracks().forEach(t=>t.stop());return this.start(u.deviceId)}}
  const tr=this.st.getAudioTracks()[0];this.name=tr.label||'Mikrofon';this.usb=this.isUsb(this.name);
  const c=AU.ctx;this.src=c.createMediaStreamSource(this.st);this.an=c.createAnalyser();this.an.fftSize=8192;this.vg=c.createGain();this.src.connect(this.vg).connect(this.an);this.setGain(this.kal?this.kal():1);
  this.big=new Float32Array(8192);this.on=true;this.want=true;tr.onended=()=>{if(this.on){this.stop();if(this.want)setTimeout(()=>this.want&&this.start(),600)}};
  this.say();if(!this.tick)this.loop();return true},
 gain:1,setGain(g){this.gain=g;if(this.vg)this.vg.gain.value=g},
 isUsb:l=>/usb|interface|irig|scarlett|focusrite|rocksmith|guitar|gitarre|line.?in|behringer|steinberg|yamaha|audient|motu|presonus|boss|zoom|headset|kopfh/i.test(l)&&!/webcam|camera/i.test(l),
 async find(){try{const d=(await navigator.mediaDevices.enumerateDevices()).filter(x=>x.kind==='audioinput'&&x.deviceId!=='default'&&x.deviceId!=='communications');return d.find(x=>this.isUsb(x.label)&&!/headset|kopfh/i.test(x.label))||null}catch(e){return null}},
 stop(keep){if(this.amp)this.ampOff();if(this.st)this.st.getTracks().forEach(t=>{t.onended=null;t.stop()});if(this.src)try{this.src.disconnect()}catch(e){}this.st=null;this.on=false;this.midi=null;this.level=0;if(!keep){this.want=false;this.say()}},
 say(){document.dispatchEvent(new Event('mic'))},
 loop(){this.tick=true;const f=()=>{if(this.on){this.an.getFloatTimeDomainData(this.big);this.read(this.big,AU.ctx.sampleRate,performance.now()/1000);for(const s of this.subs)s(this)}requestAnimationFrame(f)};requestAnimationFrame(f)},
 // Auswertung eines Fensters; neueste Werte stehen am Ende
 read(b,sr,now){const n=b.length,w=b.subarray(n-Math.round(sr*.062)),p=pitch(w,sr);this.level=p.rms;this.f=p.f;
  // Grundrauschen und Spitzenpegel mitführen, Schwelle passt sich dem Raum an
  this.noise=p.rms<this.noise?this.noise*.9+p.rms*.1:Math.min(.004,this.noise*1.001);this.peak=Math.max(p.rms,this.peak*.9995);const thr=Math.max(.0025,Math.min(this.noise*2,this.peak*.12));this.clar=p.c;
  if(p.f){const x=f2m(p.f);this.midi=Math.round(x);this.cents=Math.round((x-this.midi)*100)}else this.midi=null;
  // Anschlag: Energie der Differenz (Höhen) springt an
  const s=Math.round(sr*.012);let a=0,o=0;for(let i=n-s;i<n;i++){const d=b[i]-b[i-1];a+=d*d}for(let i=n-5*s;i<n-2*s;i++){const d=b[i]-b[i-1];o+=d*d}
  a/=s;o/=3*s;if(a>2.2*o+2e-8&&p.rms>thr&&now-this.onset>.09)this.onset=now},
 chord(){return chroma(this.big,AU.ctx.sampleRate)},
 /* Verstärker-Klang */
 ampOn(kind){this.ampOff();const c=AU.ctx,P={clean:[1.4,1,6500,.12],crunch:[5,3,4800,.1],lead:[16,8,4200,.24],weite:[1.6,1.2,5600,.5]}[kind];
  const hp=c.createBiquadFilter(),g=c.createGain(),ws=c.createWaveShaper(),lp=c.createBiquadFilter(),o=c.createGain(),dl=c.createDelay(1),fb=c.createGain(),wet=c.createGain();
  hp.type='highpass';hp.frequency.value=85;g.gain.value=P[0];const cv=new Float32Array(2048);for(let i=0;i<2048;i++){const x=i/1023.5-1;cv[i]=Math.tanh(x*P[1])/Math.tanh(P[1])}ws.curve=cv;ws.oversample='4x';
  lp.type='lowpass';lp.frequency.value=P[2];o.gain.value=kind==='lead'?.32:kind==='crunch'?.5:.9;dl.delayTime.value=kind==='weite'?.38:.29;fb.gain.value=P[3]*.8;wet.gain.value=P[3];
  this.src.connect(hp).connect(g).connect(ws).connect(lp).connect(o).connect(AU.out);lp.connect(dl).connect(wet).connect(AU.out);dl.connect(fb).connect(dl);this.amp=[hp,g,ws,lp,o,dl,fb,wet];this.ampKind=kind},
 ampOff(){if(this.amp){try{this.src.disconnect(this.amp[0])}catch(e){}this.amp.forEach(x=>{try{x.disconnect()}catch(e){}});this.amp=null;this.ampKind=null}}};
if(typeof navigator!=='undefined'&&navigator.mediaDevices&&navigator.mediaDevices.addEventListener)navigator.mediaDevices.addEventListener('devicechange',async()=>{if(!MIC.want)return;const u=await MIC.find();if(u&&!MIC.usb){await MIC.start(u.deviceId);document.dispatchEvent(new Event('usb'))}else if(!u&&MIC.usb&&!MIC.on)MIC.start()});
