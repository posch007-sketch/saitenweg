'use strict';
/* Mitlaufende Noten, Tabulatur und Text. Der Spielpunkt steht fest, die Musik läuft vorbei. */
const KEYS={C:[],G:['F'],D:['F','C'],A:['F','C','G'],Em:['F'],Am:[],E:['F','C','G','D'],Bm:['F','C'],'F#m':['F','C','G']};
const STEP={C:0,D:1,E:2,F:3,G:4,A:5,B:6};
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const dispCh=c=>c.replace(/^(A#|D#|G#|B)/,x=>({'A#':SET.h?'B':'Bb','D#':'Eb','G#':'Ab',B:SET.h?'H':'B'})[x]);
const dispNote=(m,o)=>{let s=SHARP[m%12];if(SET.h&&s==='B')s='H';if(SET.h&&s==='A#')s='B';s=s.replace('#','♯');return o?s+(Math.floor(m/12)-1):s};
const GL={clef:'\uE052',b:'\uE0A4',h:'\uE0A3',w:'\uE0A2',f8u:'\uE240',f8d:'\uE241',f16u:'\uE242',f16d:'\uE243',sh:'\uE262',nat:'\uE261',r:{4:'\uE4E3',2:'\uE4E4',1:'\uE4E5',.5:'\uE4E6',.25:'\uE4E7'}};

function layout(S){const c=compile(S);if(c.L)return c.L;
 const sig=KEYS[S.key]||[],out=[],grp=S.comp?1.5:1;
 for(const bar of c.bars){const st={};let g=[],gi=-1;const flush=()=>{if(g.length>1){const av=g.reduce((a,n)=>a+n.y0,0)/g.length,up=av<4;g.forEach((n,i)=>{n.up=up;n.bm=g;n.bi=i})}g=[]};
  for(const n of c.notes){if(n.b<bar.b-.001||n.b>=bar.e-.001)continue;const o={n,x:n.t,d:n.r?n.d:[4,3,2,1.5,1,.75,.5,1/3,.25].find(v=>v<=n.d+.02)||.25,r:n.r};
   if(!n.r){const top=n.p.reduce((a,p)=>p.m>a.m?p:a);o.h=n.p.slice().sort((a,b)=>a.m-b.m).map(p=>{const nm=SHARP[p.m%12],L=nm[0],oc=Math.floor(p.m/12)-1+1,y=STEP[L]+7*oc-(2+7*4); // y: 0 = unterste Linie (E4 notiert)
      let ac='';const cur=st[y]??(sig.includes(L)?'#':'');const want=nm[1]||'';if(cur!==want){ac=want?GL.sh:GL.nat;st[y]=want}return{y,ac}});
     o.y0=o.h.reduce((a,h)=>a+h.y,0)/o.h.length;o.up=o.y0<4;const G=Math.floor((n.b-bar.b)/grp+1e-4);
     if(n.d<1){if(G!==gi)flush();gi=G;g.push(o)}else flush()}else flush();
   out.push(o)}flush()}
 return c.L=out}

class Player{
 constructor(cv){this.cv=cv;this.g=cv.getContext('2d');this.pos=0;this.play=false;this.hits=new Map();this.rate=1;this.opt={wait:false,chords:false,loop:null,count:true};this.vis=0;this.raf=0;this.cc=0;
  let sx=0,sp=0,mv=false;cv.addEventListener('pointerdown',e=>{sx=e.clientX;sp=this.pos;mv=false;this.dr=true;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!this.dr)return;const dx=e.clientX-sx;if(Math.abs(dx)>8&&!mv){mv=true;this.pause()}if(mv){this.pos=this.clamp(sp-dx/this.ppb);this.redraw()}});
  const up=()=>{if(this.dr&&!mv&&this.onTap)this.onTap();this.dr=false};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>this.dr=false);
  this.ro=new ResizeObserver(()=>{this.size();this.redraw()});this.ro.observe(cv.parentElement)}
 clamp(p){return Math.max(0,Math.min(this.c.len,p))}
 load(S,el){this.pause();this.el=el||null;this.S=S;this.c=compile(S);this.L=layout(S);this.pos=0;this.hits.clear();this.opt.loop=null;this.off=[];this.st=[];this.size();this.redraw()}
 size(){const b=this.cv.parentElement.getBoundingClientRect(),d=Math.min(2.5,window.devicePixelRatio||1);if(!b.width||!this.c)return;this.W=b.width;this.H=b.height;this.cv.width=b.width*d;this.cv.height=b.height*d;this.cv.style.width=b.width+'px';this.cv.style.height=b.height+'px';this.d=d;
  const k=Math.min(1.5,Math.max(.62,Math.min(this.H/390,this.W/375)));this.k=k;const g=this.g;g.font=`600 ${this.fs()}px Archivo,sans-serif`;
  let need=36*k/this.c.min;need=Math.min(need,190*k);for(const n of this.c.notes){if(n.l&&n.l!=='_'){let j=n.i+1;const nx=this.c.notes.slice(n.i+1).find(x=>x.l&&x.l!=='_');const gap=(nx?nx.t:n.te)-n.t;need=Math.max(need,(g.measureText(n.l.replace('-','')).width+12*k)/gap)}}
  for(let i=0;i<this.c.txt.length;i++){const a=this.c.txt[i],b=this.c.txt[i+1];if(b)need=Math.max(need,Math.min(200*k,(g.measureText(a.l).width+10*k)/(b.t-a.t)))}
  if(this.opt.chords)for(let i=0;i+1<this.c.ch.length;i++)need=Math.max(need,74*k/(this.c.ch[i+1].b-this.c.ch[i].b));
  this.ppb=Math.max(52*k,Math.min(need,260*k));this.x0=Math.max(96*k,Math.min(this.W*.3,300))}
 fs(){return Math.round(20*(this.k||1))}
 get bpm(){return this.S.bpm*this.rate}
 now(){return AU.ctx.currentTime}
 b2s(b){const B=this.S.beats,i=Math.max(0,Math.min(B.length-2,Math.floor(b)));return B[i]+(b-i)*(B[i+1]-B[i])}
 s2b(s){const B=this.S.beats;let a=0,z=B.length-2;while(a<z){const m=(a+z+1)>>1;if(B[m]<=s)a=m;else z=m-1}return a+(s-B[a])/(B[a+1]-B[a])}
 async start(){await AU.on();if(this.pos>=this.c.len-.01||(this.pos===0)){this.pos=this.opt.loop?this.opt.loop[0]:0;this.hits.clear();this.off=[];this.st=[]}
  if(this.opt.loop&&(this.pos<this.opt.loop[0]||this.pos>=this.opt.loop[1]-.01)){this.pos=this.opt.loop[0]}
  this.play=true;this.run=0;const w=this.opt.wait;
  if(this.S.beats&&this.el){this.p0=this.pos;this.el.playbackRate=this.rate;this.el.currentTime=Math.max(0,this.b2s(this.pos));this.ar=null;this.cnt=0;this.ji=0;try{await this.el.play()}catch(e){this.play=false;return}}
  else if(w){this.wi=this.c.notes.findIndex(n=>!n.r&&n.t>=this.pos-.01);this.wt=performance.now()/1000;this.last=performance.now()}
  else{const cb=this.opt.count?this.S.ts<2?2:Math.round(this.S.ts):0;const spb=60/this.bpm;this.t0=this.now()+.12+cb*spb;this.p0=this.pos;for(let i=0;i<cb;i++)AU.click(this.t0-(cb-i)*spb,i===0);this.cnt=cb;this.seek()}
  this.loopF();this.onState&&this.onState()}
 seek(){const p=this.p0-1e-4;this.ni=this.c.notes.findIndex(n=>n.t>=p);if(this.ni<0)this.ni=1e9;this.si=Math.ceil(p*this.R().res-1e-6);this.ji=this.c.notes.findIndex(n=>n.te>p)}
 // Schlagzeichen; bei leichten Griffen nur ruhige Abschläge
 sa(R,i){const L=R.beats*R.res,k=((i%L)+L)%L;if(!EASYON||!this.opt.chords)return R.st[k];return k%(R.res*2)===0&&(R.beats!==3||k===0)?'D':'.'}
 R(){return RHYTHMS.find(r=>r.id===this.S.st)}
 pause(){if(!this.play)return;this.play=false;if(this.el)this.el.pause();AU.stopAll();cancelAnimationFrame(this.raf);this.redraw();this.onState&&this.onState()}
 setRate(r){if(this.el){this.rate=r;this.el.playbackRate=r;this.ar=null;return}if(this.play&&!this.opt.wait){const p=this.time();this.p0=p;this.rate=r;this.t0=this.now();AU.stopAll();this.seek()}this.rate=r}
 time(){if(this.el){const n=performance.now()/1000,c=this.el.currentTime;let v=this.ar?this.ar[1]+(n-this.ar[0])*this.rate:c;if(!this.ar||Math.abs(v-c)>.09){this.ar=[n,c];v=c}return this.s2b(v)}return this.p0+(this.now()-this.t0)*this.bpm/60}
 chordAt(b){let r=null;for(const c of this.c.ch){if(c.b<=b+.01)r=c;else break}return r}
 sched(){if(this.el)return;const spb=60/this.bpm,ah=this.time()+.16/spb,end=this.opt.loop?this.opt.loop[1]:this.c.len,T=b=>this.t0+(b-this.p0)*spb;const N=this.c.notes,R=this.R();
  for(;this.ni<N.length&&N[this.ni].t<Math.min(ah,end-.001);this.ni++){const n=N[this.ni];if(n.r)continue;for(const p of n.p)AU.note(p.m,T(n.t),Math.min(3,(n.te-n.t)*spb*1.05),n.p.length>1?.5:.75)}
  const same=Math.abs(R.beats-this.S.ts)<.01||this.S.ex;
  for(;this.si/R.res<Math.min(ah,end-.001);this.si++){const i=((this.si%(R.beats*R.res))+R.beats*R.res)%(R.beats*R.res),b=this.si/R.res,t=T(b);if(same&&!this.S.nod)AU.drums(R,i,t);else if(!same&&this.si%R.res===0)AU.hat(t,.2);this.bass(R,i,b,t,spb,same,end);
   const d=this.sa(R,i);const c=this.chordAt(b);if(c&&!this.S.ex&&!this.S.arp&&!this.S.boogie&&!this.S.rom&&same){if(d==='D'||d==='U')AU.strum(c.c,t,d,.9*spb,.28,'beg',this.S.capo||0)}}}
 // Bass: im passenden Takt nach dem Rhythmus, sonst auf jedem Akkordwechsel
 bass(R,i,b,t,spb,same,end){const S=this.S;if(S.ex||S.arp||S.boogie||S.rom)return;const c=this.chordAt(b);if(!c||b<c.b-.01)return;let h=null;if(same&&!S.nod){h=AU.bassTon(R,i,c.c,Math.floor(b/S.ts+1e-4));if(Math.abs(c.b-b)<.01&&i%R.res===0)h=0}else if(Math.abs(c.b-b)<.01)h=0;if(h==null)return;let d=.12;const L=R.beats*R.res;for(let j=1;j<=R.res*4;j++){const q=b+j/R.res;if(q>=Math.min(end,c.e)-.01||same&&!S.nod&&AU.bassTon(R,(i+j)%L,c.c,Math.floor(q/S.ts+1e-4))!=null)break;d=(j+1)/R.res}AU.bass(c.c,h,t,Math.max(.25,d)*spb*.95,.8,S.capo||0)}
 loopF(){const f=()=>{if(!this.play)return;if(this.opt.wait&&!this.el)this.stepWait();else{const end=this.opt.loop?this.opt.loop[1]:this.c.len;this.sched();this.pos=this.time()-AU.lag*this.bpm/60;if(this.pos<this.p0&&this.run===0)this.pos=this.p0-(this.p0-this.pos);this.judge();
    if(this.pos>=end){if(this.opt.loop){this.run++;this.onLoop&&this.onLoop(this.partL());if(this.el){this.el.currentTime=Math.max(0,this.b2s(this.opt.loop[0]));this.ar=null}this.t0+=(this.opt.loop[1]-this.p0)*60/this.bpm;this.p0=this.opt.loop[0];for(const n of this.c.notes)if(n.t>=this.p0-.001&&n.t<end)this.hits.delete(n.i);if(this.opt.chords)for(const c of this.c.ch)this.hits.delete('c'+c.b);this.seek()}else{this.finish();return}}}
   this.draw();this.raf=requestAnimationFrame(f)};cancelAnimationFrame(this.raf);this.raf=requestAnimationFrame(f)}
 finish(){this.play=false;if(this.el)this.el.pause();this.pos=this.c.len;this.draw();this.onState&&this.onState();this.onEnd&&this.onEnd(this.stats())}
 match(n){const pcs=[...new Set(n.p.map(p=>p.m%12))];if(n.p.length>1){if(MIC.midi!=null&&!n.p.some(p=>(p.m-MIC.midi)%12===0))return false;return fit(MIC.chord(),pcs)>.62}
  return MIC.midi!=null&&MIC.clar>.8&&Math.abs(MIC.cents)<=50&&(MIC.midi===n.p[0].m||MIC.midi===n.p[0].m+12)}
 // Wartemodus: Musik steht, bis der richtige Ton neu angeschlagen wurde
 stepWait(){const N=this.c.notes,end=this.opt.loop?this.opt.loop[1]:this.c.len;const t=performance.now(),dt=Math.min(.05,(t-this.last)/1000);this.last=t;let n=N[this.wi];
  if(!n||n.t>=end-.001){this.pos+=dt*this.bpm/60*1.2;if(this.pos>=end){if(this.opt.loop){this.onLoop&&this.onLoop(this.partL());this.pos=this.opt.loop[0];for(const x of N)if(x.t>=this.pos-.001&&x.t<end)this.hits.delete(x.i);this.wi=N.findIndex(x=>!x.r&&x.t>=this.pos-.01)}else this.finish()}return}
  if(this.pos<n.t){this.pos=Math.min(n.t,this.pos+Math.max(dt*this.bpm/60*1.4,(n.t-this.pos)*.16))}
  if(n.t-this.pos<.35){this.waitN=n;if(MIC.on&&MIC.onset>this.wt+.02&&performance.now()/1000-MIC.onset>.03&&this.match(n)){this.hit(n)}
   else if(MIC.on&&MIC.onset>this.wt+.02&&performance.now()/1000-MIC.onset>.25&&MIC.midi!=null&&!this.match(n)){this.wrong=MIC.midi;this.wrT=performance.now();if(this.wo!==MIC.onset){this.wo=MIC.onset;this.wc=(this.wc||0)+1;this.miss=(this.miss||0)+1}}}}
 hit(n){this.hits.set(n.i,this.wc>1?0:1);this.wc=0;this.wrong=null;this.wt=performance.now()/1000;this.pos=Math.max(this.pos,n.t);do this.wi++;while(this.c.notes[this.wi]&&this.c.notes[this.wi].r);this.onHit&&this.onHit()}
 manual(){const n=this.c.notes[this.wi];if(this.play&&this.opt.wait&&n){n.p.forEach(p=>AU.note(p.m,0,.8,.5));this.hit(n)}}
 // Mitspielmodus: Treffer im Zeitfenster
 judge(){if(!MIC.on||this.mute)return;const lat=SET.lat*this.bpm/60,sp=this.bpm/60,b=this.pos-lat;if(this.opt.chords&&MIC.onset!==this.lo){this.lo=MIC.onset;const o=this.pos-(performance.now()/1000-MIC.onset)*sp;if(o>this.p0-.2)this.st.push(o/sp)}
  if(this.opt.chords){const c=this.chordAt(b);if(c&&b>c.b+.35*sp){const k='c'+c.b;if(!this.hits.get(k)){const ok=MIC.level>.004&&(q=>[false,true].some(full=>chordScore(q,chordPcs(c.c,full).map(p=>(p+(this.S.capo||0))%12)).ok))(MIC.chord());this.hits.set(k,ok?1:0)}}
   return}
  const N=this.c.notes;if(this.ji<0)return;while(this.ji<N.length&&(N[this.ji].r||b>Math.max(N[this.ji].t+.18*sp,N[this.ji].te-.02))){const n=N[this.ji];if(!n.r&&!this.hits.has(n.i))this.hits.set(n.i,0);this.ji++}
  for(let j=this.ji;j<N.length&&j<this.ji+3;j++){const n=N[j];if(n.r||this.hits.get(n.i))continue;if(b<n.t-.16*sp)break;if(this.match(n)){const same=j>0&&N[j-1].p&&N[j-1].p[0].m===n.p[0].m;const on=this.pos-(performance.now()/1000-MIC.onset)*sp;if(same&&on-lat<n.t-.2*sp)continue;this.hits.set(n.i,1);if(Math.abs(on-n.t)<.45*sp)this.off.push((on-n.t)/sp);this.onHit&&this.onHit();break}}}
 part([a,z]){let h=0,t=0;for(const n of this.c.notes)if(!n.r&&n.t>=a-.001&&n.t<z-.001){t++;if(this.hits.get(n.i))h++}return{h,t}}
 rhythm(){const R=this.R(),L=R.beats*R.res,sp=this.bpm/60;if(!this.opt.chords||this.st.length<8)return null;const near=t=>{const x=t*sp,i=Math.round(x*R.res);let b=9;for(let j=i-R.res;j<=i+R.res;j++){if(j<0)continue;const d=this.sa(R,j);if(d==='D'||d==='U'||j%R.res===0){const e=t-j/R.res/sp;if(Math.abs(e)<Math.abs(b))b=e}}return b};
  // eigene Verzögerung herausrechnen: der Versatz mit den meisten Treffern
  let best=0;for(let s=0;s<=.3;s+=.01){const n=this.st.filter(t=>Math.abs(near(t-s))<.07).length;if(n>best)best=n}return best/this.st.length}
 stats(){const rh=this.rhythm();const bars=this.c.bars.map((b,i)=>({i,...this.opt.chords?this.partC(b):this.part([b.b,b.e])}));const h=bars.reduce((a,b)=>a+b.h,0),t=bars.reduce((a,b)=>a+b.t,0);const o=this.off.slice().sort((a,b)=>a-b);return{rh,acc:t?h/t:0,h,t,bars,judged:MIC.on&&!this.mute||this.opt.wait,off:o.length>5?o[o.length>>1]:null}}
 partL(){const[a,z]=this.opt.loop;if(!this.opt.chords)return this.part([a,z]);let h=0,t=0;for(const c of this.c.ch)if(c.b>=a-.001&&c.b<z-.001){t++;if(this.hits.get('c'+c.b))h++}return{h,t}}
 partC(b){let h=0,t=0;for(const c of this.c.ch)if(c.b>=b.b-.001&&c.b<b.e-.001){t++;if(this.hits.get('c'+c.b))h++}return{h,t}}
 redraw(){if(this.c&&!this.play)requestAnimationFrame(()=>this.draw())}
 draw(){const g=this.g,{W,H,k,ppb,x0,c,S}=this;if(!W)return;g.setTransform(this.d,0,0,this.d,0,0);const C=this.col||(this.col={bg:css('--sheet'),ink:css('--ink'),dim:css('--dim'),line:css('--line'),blue:css('--blue'),hot:css('--hot'),ok:css('--ok'),soft:css('--soft')});
  g.fillStyle=C.bg;g.fillRect(0,0,W,H);const X=b=>x0+(b-this.pos)*ppb;const ch=this.opt.chords,sp=9*k; // sp = Linienabstand
  const yCh=(ch?92:26)*k,yS=yCh+(ch?34:44)*k,yT=c.nomel?yCh+44*k:yS+4*sp+(S.ex||!c.notes.some(n=>n.l)?46:40)*k,ts=13.5*k,yL=Math.min(H-14*k,yT+5*ts+38*k);
  const lo=this.pos-x0/ppb-2,hi=this.pos+(W-x0)/ppb+1;
  if(this.opt.loop){g.fillStyle=C.soft;g.fillRect(X(this.opt.loop[0])-10*k,0,(this.opt.loop[1]-this.opt.loop[0])*ppb,H)}
  // aktueller Ton: Säule am festen Spielpunkt
  g.fillStyle=C.soft;g.fillRect(x0-15*k,yCh-(ch?84:0)*k,30*k,yL+12*k-yCh+(ch?84:0)*k);
  g.strokeStyle=C.line;g.lineWidth=1;g.beginPath();for(let i=0;i<5&&!c.nomel;i++){const y=Math.round(yS+i*sp)+.5;g.moveTo(0,y);g.lineTo(W,y)}for(let i=0;i<6;i++){const y=Math.round(yT+i*ts)+.5;g.moveTo(0,y);g.lineTo(W,y)}g.stroke();
  g.textBaseline='alphabetic';g.textAlign='center';
  for(const[i,b]of c.bars.entries()){if(b.e<lo||b.b>hi)continue;const x=X(b.e)-14*k;g.strokeStyle=C.dim;g.beginPath();if(!c.nomel){g.moveTo(x,yS);g.lineTo(x,yS+4*sp)}g.moveTo(x,yT);g.lineTo(x,yT+5*ts);g.stroke();g.fillStyle=C.dim;g.font=`500 ${11*k}px Archivo,sans-serif`;if(!b.pick&&!ch)g.fillText(i+(c.bars[0].pick?0:1),X(b.b)-14*k,yS-26*k)}
  // Akkorde
  for(const[i,a]of c.ch.entries()){if(a.e<lo||a.b>hi)continue;let x=X(a.b);const cur=this.pos>=a.b-.01&&this.pos<a.e;if(ch&&cur){const nx=c.ch[i+1]?X(c.ch[i+1].b)-76*k:1e9;x=Math.min(Math.max(x,x0),Math.max(nx,X(a.b)))}
   const hv=this.hits.get('c'+a.b);g.fillStyle=hv===1?C.ok:cur?C.hot:C.blue;g.font=`750 ${(ch?25:18)*k}px Archivo,sans-serif`;
   if(ch){g.textAlign='center';this.dia(a.c,x-23*k,yCh-60*k,46*k,cur?C.ink:C.dim,cur?C.hot:C.blue);g.fillStyle=hv===1?C.ok:cur?C.hot:C.blue;g.fillText(dispCh(a.c),x,yCh+14*k)}else{g.fillText(dispCh(a.c),x,yCh-4*k)}}
  // Schlagmuster
  if(ch){const R=this.R(),L=R.beats*R.res;for(let s=Math.max(0,Math.floor(lo*R.res));s<Math.min(hi,c.len)*R.res;s++){const d=this.sa(R,s);if(d!=='D'&&d!=='U')continue;const x=X(s/R.res),near=Math.abs(s/R.res-this.pos)<.12;g.strokeStyle=g.fillStyle=near?C.hot:C.blue;g.lineWidth=3*k;const a=yT+ts*.4,z=yT+4.6*ts,y1=d==='D'?a:z,y2=d==='D'?z:a,q=d==='D'?-8*k:8*k;g.beginPath();g.moveTo(x,y1);g.lineTo(x,y2+q*.6);g.stroke();g.beginPath();g.moveTo(x,y2);g.lineTo(x-7*k,y2+q);g.lineTo(x+7*k,y2+q);g.fill()}}
  // Noten
  const nf=`${sp*4}px Noten`,yy=y=>yS+(8-y)*sp/2;const fade=ch?.5:1;
  for(const o of this.L){const n=o.n,x=X(n.t);if(x<-60||x>W+60)continue;const hv=this.hits.get(n.i),cur=this.opt.wait&&this.play?this.waitN===n&&!hv&&n===c.notes[this.wi]:this.pos>=n.t-.02&&this.pos<n.te-.02;const col=hv===1?C.ok:hv===0&&!cur?C.hot:cur?C.hot:C.ink;
   g.globalAlpha=fade;g.fillStyle=g.strokeStyle=o.r?C.dim:col;g.font=nf;g.textAlign='center';
   if(o.r){const base=[4,2,1,.5,.25].find(v=>v<=o.d+.001)||.25;const full=Math.abs(o.d-S.ts)<.01;const gl=full?GL.r[4]:GL.r[base];const xr=full?x+(o.d*ppb)/2-10*k:x;g.fillText(gl,xr,yS+(gl===GL.r[4]?1:2)*sp);if(!full&&o.d>base*1.4){g.beginPath();g.arc(xr+9*k,yS+1.5*sp,1.7*k,0,7);g.fill()}g.globalAlpha=1;continue}
   const tri=Math.abs(o.d*3-Math.round(o.d*3))<.01&&Math.abs(o.d*4-Math.round(o.d*4))>.01;const hd=o.d>=4?GL.w:o.d>=2?GL.h:GL.b;
   for(const h of o.h){const y=yy(h.y);g.fillText(hd,x,y);if(h.ac){g.textAlign='right';g.fillText(h.ac,x-7.5*k,y);g.textAlign='center'}g.lineWidth=1.3*k;g.beginPath();for(let l=-2;l>=h.y;l-=2){g.moveTo(x-9*k,yy(l));g.lineTo(x+9*k,yy(l))}for(let l=10;l<=h.y;l+=2){g.moveTo(x-9*k,yy(l));g.lineTo(x+9*k,yy(l))}g.stroke();
     const v=[3,1.5,.75].some(z=>Math.abs(z-o.d)<.01);if(v){g.beginPath();g.arc(x+10*k,yy(h.y%2===0?h.y+1:h.y),1.9*k,0,7);g.fill()}}
   if(o.d<4){const ys=o.h.map(h=>yy(h.y)),up=o.up,sx=x+(up?5.2:-5.2)*k,ya=up?Math.max(...ys):Math.min(...ys);let ye=(up?Math.min(...ys):Math.max(...ys))+(up?-1:1)*3.4*sp;
     if(o.bm){const all=o.bm.flatMap(q=>q.h.map(h=>yy(h.y)));ye=(up?Math.min(...all):Math.max(...all))+(up?-1:1)*3*sp}
     g.lineWidth=1.4*k;g.beginPath();g.moveTo(sx,ya);g.lineTo(sx,ye);g.stroke();
     if(o.bm){const nx=o.bm[o.bi+1],q=(up?1:-1);if(nx){const x2=X(nx.n.t)+(up?5.2:-5.2)*k;g.fillRect(sx-.7*k,up?ye:ye-4*k,x2-sx+1.4*k,4*k);if(o.d<=.26&&nx.d<=.26)g.fillRect(sx-.7*k,ye+q*7*k-(up?0:4*k),x2-sx+1.4*k,4*k)}
       if(o.d<=.26&&!(nx&&nx.d<=.26)){const pv=o.bm[o.bi-1];if(!(pv&&pv.d<=.26))g.fillRect(pv?sx-9*k:sx,ye+q*7*k-(up?0:4*k),9*k,4*k)}
       if(tri&&o.bi===1){g.font=`600 ${11*k}px Archivo,sans-serif`;g.fillText('3',sx,up?ye-5*k:ye+13*k)}}
     else if(o.d<.9){g.textAlign='left';g.fillText(o.d<.3?(up?GL.f16u:GL.f16d):(up?GL.f8u:GL.f8d),sx-.7*k,ye);g.textAlign='center'}}
   g.globalAlpha=1;
   if(!ch)for(const p of n.p){const y=yT+(p.s-1)*ts,t=String(p.f),r=(t.length>1?11:9)*k;g.fillStyle=hv===1?C.ok:cur?C.hot:hv===0?C.bg:C.bg;g.beginPath();g.arc(x,y,r,0,7);g.fill();const on=hv===1||cur;g.fillStyle=on?C.bg:hv===0?C.hot:C.ink;g.font=`750 ${15*k}px Archivo,sans-serif`;g.fillText(t,x,y+5.3*k)}
   if(n.l&&n.l!=='_'){const act=this.pos>=n.t-.02&&this.pos<n.te-.02;g.font=`${act?750:600} ${this.fs()}px Archivo,sans-serif`;g.fillStyle=act?C.hot:this.pos>=n.te?C.dim:C.ink;g.fillText(n.l.replace(/-$/,''),x,yL);if(n.l.endsWith('-')){const nx=c.notes.slice(n.i+1).find(z=>z.l&&z.l!=='_');if(nx){const w=g.measureText(n.l.slice(0,-1)).width/2,m=(x+w+X(nx.t)-g.measureText(nx.l.replace(/-$/,'')).width/2)/2;g.fillRect(m-3*k,yL-6*k,6*k,1.8*k)}}}}
  for(const n of c.txt){const x=X(n.t);if(x<-300||x>W+100)continue;const act=this.pos>=n.t-.02&&this.pos<n.te;g.textAlign='left';g.font=`${act?750:600} ${this.fs()}px Archivo,sans-serif`;g.fillStyle=act?C.hot:this.pos>=n.te?C.dim:C.ink;g.fillText(n.l,x-8*k,yL)}
  // fester Kopf links: Schlüssel, Saitennamen
  const hw=(50+(KEYS[S.key]||[]).length*8)*k;const gr=g.createLinearGradient(hw-14*k,0,hw+4*k,0);gr.addColorStop(0,C.bg);gr.addColorStop(1,C.bg+'00');g.fillStyle=gr;g.fillRect(0,0,hw+4*k,H);
  g.strokeStyle=C.line;g.lineWidth=1;g.beginPath();for(let i=0;i<5&&!c.nomel;i++){const y=Math.round(yS+i*sp)+.5;g.moveTo(0,y);g.lineTo(hw,y)}for(let i=0;i<6;i++){const y=Math.round(yT+i*ts)+.5;g.moveTo(18*k,y);g.lineTo(hw,y)}g.stroke();
  g.fillStyle=C.ink;g.font=nf;g.textAlign='left';if(!c.nomel){g.fillText(GL.clef,8*k,yS+3*sp);(KEYS[S.key]||[]).forEach((n,i)=>g.fillText(GL.sh,(35+i*8.5)*k,yy({F:8,C:5,G:9,D:6}[n])))}
  g.textAlign='center';g.font=`650 ${12*k}px Archivo,sans-serif`;g.fillStyle=C.dim;['E',SET.h?'H':'B','G','D','A','E'].forEach((t,i)=>g.fillText(t,9*k,yT+i*ts+4*k));
  if(H-yL>150*k)this.board(yL+34*k,Math.min(H-yL-46*k,210*k));
  // Vorzähler
  if(this.play&&!this.opt.wait&&this.pos<this.p0-.02&&this.run===0){const n=Math.min(this.cnt,Math.ceil(this.p0-this.pos-.02));g.fillStyle=C.hot;g.font=`800 ${76*k}px Archivo,sans-serif`;g.fillText(this.cnt-n+1,W*.62,yS+3.6*sp)}
  if(this.opt.wait&&this.play&&this.wrong!=null&&performance.now()-this.wrT<900){g.font=`700 ${15*k}px Archivo,sans-serif`;g.fillStyle=C.hot;g.textAlign='left';const wn=this.waitN;g.fillText('Du spielst '+dispNote(this.wrong)+', gesucht: '+(wn?dispNote(wn.p[0].m):''),x0+24*k,16*k)}
 }
 // Griffbrett: jetzt gefüllt, gleich als Ring
 board(y,h){const g=this.g,{W,k,c}=this,C=this.col,ch=this.opt.chords;let now=[],nxt=[];if(ch){const a=this.chordAt(this.pos),i=c.ch.indexOf(a);if(a)now=chordNotes(a.c);if(c.ch[i+1]&&c.ch[i+1].b-this.pos<2)nxt=chordNotes(c.ch[i+1].c)}else{const N=c.notes;let i=N.findIndex(n=>!n.r&&this.pos<n.te-.02);if(i>=0){const n=N[i];if(this.pos>=n.t-.02){now=n.p;const j=N.slice(i+1).find(x=>!x.r);if(j)nxt=j.p}else nxt=n.p}}
  const all=[...now,...nxt].map(p=>p.f).filter(f=>f>0),mx=Math.max(4,...all),lo=mx>6?Math.max(1,Math.min(...all)):1,n=Math.max(5,mx-lo+1),x0=42*k,w=Math.min(W-x0-14*k,620*k),x1=x0+(W>900?(W-x0-w)/2:0),fw=w/n,sh=h/5.6,Y=s=>y+sh*.3+(s-1)*sh;
  g.strokeStyle=C.line;g.lineWidth=1.5*k;g.beginPath();for(let i=0;i<=n;i++){g.moveTo(x1+i*fw,Y(1));g.lineTo(x1+i*fw,Y(6))}g.stroke();if(lo===1){g.fillStyle=C.ink;g.fillRect(x1-3*k,Y(1),4*k,Y(6)-Y(1))}for(let s=1;s<=6;s++){g.strokeStyle=C.dim;g.lineWidth=(.7+s*.28)*k;g.beginPath();g.moveTo(x1,Y(s));g.lineTo(x1+w,Y(s));g.stroke()}
  g.font=`600 ${12*k}px Archivo,sans-serif`;g.textAlign='center';g.fillStyle=C.dim;for(let i=0;i<n;i++)if([3,5,7,9,12].includes(lo+i))g.fillText(lo+i,x1+(i+.5)*fw,Y(6)+sh*.75);
  const at=p=>p.f?x1+(p.f-lo+.5)*fw:x1-17*k,r=Math.min(sh*.44,14*k);for(const p of nxt){g.fillStyle=C.bg;g.strokeStyle=C.blue;g.lineWidth=2.4*k;g.beginPath();g.arc(at(p),Y(p.s),r,0,7);g.fill();g.stroke()}
  for(const p of now){g.fillStyle=C.hot;g.beginPath();g.arc(at(p),Y(p.s),r,0,7);g.fill();if(!ch){g.fillStyle=C.bg;g.font=`750 ${12*k}px Archivo,sans-serif`;g.fillText(dispNote(p.m),at(p),Y(p.s)+4.2*k)}}}
 dia(c,x,y,w,ink,dot){const g=this.g,f=shape(c)[0],fr=[...f].map(v=>v==='x'?-1:+v),mn=Math.min(...fr.filter(v=>v>0)),b=Math.max(...fr)>4?mn:1,s=w/5,h=w*1.02/4;g.strokeStyle=ink;g.lineWidth=1;g.beginPath();for(let i=0;i<6;i++){g.moveTo(x+i*s,y);g.lineTo(x+i*s,y+4*h)}for(let i=0;i<=4;i++){g.moveTo(x,y+i*h);g.lineTo(x+w,y+i*h)}g.stroke();if(b===1)g.fillStyle=ink,g.fillRect(x-.5,y-2.5,w+1,3);else{g.fillStyle=ink;g.font=`600 ${w*.24}px Archivo`;g.fillText(b,x-w*.2,y+h*.8)}
  g.lineWidth=1.3;fr.forEach((v,i)=>{const X=x+i*s;if(v>0){g.fillStyle=dot;g.beginPath();g.arc(X,y+(v-b+.5)*h,s*.42,0,7);g.fill()}else{g.strokeStyle=ink;g.beginPath();const q=s*.24,Y=y-7;if(v<0){g.moveTo(X-q,Y-q);g.lineTo(X+q,Y+q);g.moveTo(X+q,Y-q);g.lineTo(X-q,Y+q)}else g.arc(X,Y,q,0,7);g.stroke()}})}
}
