'use strict';
/* Einrichtung mit der eigenen Gitarre (Pegel, Saiten, Verzögerung je Eingang) und freihändiges Üben */
/* ---- Messwerte je Eingang, nur auf diesem Gerät ---- */
const KL={k:'sw_klang',d:{},lade(){try{this.d=JSON.parse(localStorage.getItem(this.k)||'{}')||{}}catch(e){this.d={}}},sichere(){try{localStorage.setItem(this.k,JSON.stringify(this.d))}catch(e){}},
 ein(){return this.d.ein||{}},jetzt(){return this.ein()[MIC.name]||null}};
KL.lade();
MIC.kal=()=>{const k=KL.jetzt();return k&&k.gain>0?k.gain:1};
document.addEventListener('mic',()=>{if(!MIC.on||ER.lauf)return;const k=KL.jetzt();if(k&&k.lat!=null&&KL.d.letzt!==MIC.name){SET.lat=k.lat;KL.d.letzt=MIC.name;KL.sichere();save()}});
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[b.length>>1]:0};
/* ---- Einrichtung ---- */
const ER={lauf:0,st:'start'};
const erBox=h=>{const e=$('#er');if(e)e.innerHTML=h};
const erTon=(t,ok)=>{const e=$('#et');if(e){e.textContent=t;e.className='ksay'+(ok?' ok':'')}};
const erKopf=(n,h,t)=>`<div><small class="dim">Schritt ${n} von 4</small><h2 style="font-size:26px;margin:2px 0 8px">${h}</h2><p>${t}</p></div>`;
V.einrichten=()=>`<div class="wrap">${topBar('Gitarre einrichten')}<div id="er" style="display:grid;gap:14px;max-width:720px"></div></div>`;
V.einrichten.init=()=>{ER.lauf=0;erStart();cur.off=()=>{ER.lauf=0;if(ER.sub)MIC.subs.delete(ER.sub);ER.sub=null;if(AU.ctx)AU.stopAll();MIC.setGain(MIC.kal())}};
function erStart(){const k=MIC.on&&KL.jetzt();erBox(`<p style="font-size:19px">In zwei Minuten stellt sich die App auf deine Gitarre ein: auf Lautstärke, jede Saite und die Verzögerung deines Geräts. Danach erkennt sie dich zuverlässiger.</p><ol class="steps"><li><span><b>Mit Verstärker:</b> normale Übungslautstärke, Handy oder Tablet etwa 30 cm davor.</span></li><li><span><b>Mit Kabel:</b> erst anschließen, dann starten. Die App misst Kabel und Mikrofon getrennt.</span></li><li><span>Klarer Klang ohne Verzerrung, Volume an der Gitarre ganz auf. Vorher <button data-go="stimmen" style="color:var(--blue);font-weight:650;text-decoration:underline">stimmen</button>.</span></li></ol>${k?`<div class="note" style="margin:0">Dieser Eingang ist seit ${new Date(k.am).toLocaleDateString('de-DE',{day:'numeric',month:'long'})} eingerichtet. Neuer Verstärker oder anderer Platz? Dann einfach neu messen.</div>`:''}<div class="row"><button class="btn p" data-act="ergo">${IC.play}Los geht’s</button></div>`)}
const warte=ms=>new Promise(r=>setTimeout(r,ms));
// Mithören, bis f etwas liefert, die Zeit um ist oder die Seite verlassen wurde
function erHoer(f,ms){return new Promise(r=>{const id=ER.lauf,t0=performance.now();let fertig=false;const zu=v=>{if(fertig)return;fertig=true;clearInterval(iv);MIC.subs.delete(sub);ER.zu=null;r(v)};const sub=m=>{if(ER.lauf!==id)return zu(null);const v=f(m,performance.now()/1000);if(v!==undefined)zu(v)};const iv=setInterval(()=>{if(ER.lauf!==id||performance.now()-t0>ms||!MIC.on)zu(null)},100);ER.zu=zu;ER.sub=sub;MIC.subs.add(sub)})}
ACT.erskip=()=>ER.zu&&ER.zu(false);
ACT.ergo=async()=>{RH.stop();if(MIC.amp)MIC.ampOff();if(!MIC.on){await toggleMic();if(!MIC.on)return}if(cur.v!=='einrichten')return;const id=ER.lauf=Math.random()+1,da=()=>ER.lauf===id&&MIC.on&&cur.v==='einrichten';const E={name:MIC.name,usb:MIC.usb,saiten:{},cent:{},clip:0};
 MIC.setGain(1);AU.stopAll();
 // 1. Ruhe
 erBox(erKopf(1,'Kurz ganz still','Leg die flache Hand auf die Saiten. Ich höre, wie laut es bei dir im Raum ist.')+'<div class="lvl"><i id="vl"></i></div><p class="ksay" id="et">Pst …</p>');await warte(700);if(!da())return erAb();
 const ru=[];await erHoer((m,t)=>{ru.push(m.level);$('#vl').style.width=Math.min(100,ru.length/1.4)+'%'},2600);if(!da())return erAb();E.rausch=Math.max(1e-6,ru.sort((a,b)=>a-b)[Math.floor(ru.length*.8)]||1e-6);
 const g0=Math.max(1,Math.min(20,.0012/E.rausch));MIC.setGain(g0);
 // 2. Jede Saite
 for(let s=6;s>0;s--){const ok=Object.keys(E.saiten).filter(k=>E.saiten[k]>0).map(Number);erBox(erKopf(2,`Zupfe zweimal die ${sName(s)}`,`${s===6?'Das ist die dickste.':s===1?'Das ist die dünnste.':`Das ist Saite ${s}.`} So kräftig wie beim normalen Spielen, und lass sie klingen.`)+`<div class="kbild">${saitSvg(s,ok)}</div><p class="ksay" id="et" aria-live="polite">Ich höre …</p><div class="row"><button class="btn" data-act="erskip">Saite überspringen</button></div>`);
  const L=[],C=[];let on=performance.now()/1000+.35,pk=0,x=null,neu=0,fehl=0;const seit=performance.now()/1000;let still=false;
  await erHoer((m,t)=>{for(let i=m.big.length-700;i<m.big.length;i++)if(Math.abs(m.big[i])/m.gain>.985){E.clip++;break}
   if(m.onset>on+.05){on=m.onset;pk=0;x=null;neu=1}
   if(neu){pk=Math.max(pk,m.level/m.gain);const d=t-on;if(d>.09&&m.f&&m.clar>.8)x=f2m(m.f);if(d>.32){neu=0;if(x==null)return;const n=nahS(x);if(n===s){L.push(pk);C.push(Math.round((x-OPEN[s-1])*100));still=true;erTon(L.length>1?'Gut!':'Gehört. Noch einmal.',1);if(L.length>1)return true}else if(n&&++fehl)erTon(`Das klang nach der ${sName(n)}. Gesucht ist die ${sName(s)}.`)}}
   else if(!still&&t-seit>7){still=true;erTon('Ich höre sie noch nicht. Etwas kräftiger, oder rück das Gerät näher an den Verstärker.')}},25000);
  if(!da())return erAb();E.saiten[s]=L.length?med(L):0;if(C.length)E.cent[s]=med(C);await warte(250)}
 const da6=Object.values(E.saiten).filter(v=>v>0);
 if(da6.length<3){MIC.setGain(MIC.kal());ER.lauf=0;return erBox(`<h2>Ich höre dich zu schlecht</h2><p>Nur ${da6.length} von 6 Saiten kamen an. Es wurde nichts verstellt.</p><ol class="steps"><li><span>${E.usb?'Sitzt das Kabel, und ist der Regler am Interface aufgedreht?':'Rück das Gerät näher an den Verstärker, etwa 30 cm vor den Lautsprecher.'}</span></li><li><span>Volume an der Gitarre ganz aufdrehen.</span></li><li><span>Eine Hülle über dem Mikrofon abnehmen.</span></li></ol><div class="row"><button class="btn p" data-act="ergo">Noch einmal</button></div>`)}
 // 3. Kräftig, um Übersteuern zu erkennen
 erBox(erKopf(3,'Jetzt dreimal kräftig','Schlag alle Saiten dreimal so kräftig an, wie du es höchstens tun würdest. Greifen musst du nichts.')+'<p class="ksay" id="et" aria-live="polite">Ich höre …</p><div class="row"><button class="btn" data-act="erskip">Überspringen</button></div>');
 {let n=0,on=performance.now()/1000+.3,cl=new Set();const th=med(da6)*.7;await erHoer(m=>{for(let i=m.big.length-1400;i<m.big.length;i++)if(Math.abs(m.big[i])/m.gain>.985){cl.add(n);break}if(m.onset>on+.25&&m.level/m.gain>th){on=m.onset;n++;erTon(n+' von 3',1);if(n>=3)return true}},15000);if(!da())return erAb();await warte(400);E.stark=cl.size}
 // Verstärkung: Saiten auf Arbeitspegel, ohne das Rauschen zur Störung zu machen
 E.gain=Math.max(.4,Math.min(20,.003/E.rausch,.05/med(da6)));MIC.setGain(E.gain);await warte(300);
 // 4. Verzögerung
 E.lat=null;if(!E.usb&&!SET.hp){erBox(erKopf(4,'Hand auf die Saiten','Das Gerät spielt acht Klicks und hört sich dabei selbst zu. Medienlautstärke bitte mindestens auf die Hälfte. Hängt ein Bluetooth-Lautsprecher dran, trenne ihn.')+'<p class="ksay" id="et">Gleich …</p>');await warte(1800);if(!da())return erAb();E.lat=await erKlicks(id,false);if(!da())return erAb()}
 if(E.lat==null)for(let v=0;v<2&&E.lat==null;v++){erBox(erKopf(4,'Zupfe genau mit dem Klick',`${v?'Noch ein Versuch. ':''}Vier Klicks zählen vor, dann zupfst du achtmal die tiefe E-Saite genau auf den Klick.`)+'<p class="ksay" id="et">Gleich …</p><div class="row"><button class="btn" data-act="erskip">Überspringen</button></div>');await warte(1800);if(!da())return erAb();const r=await erKlicks(id,true);if(!da())return erAb();if(r===false)break;E.lat=r}
 // Ergebnis
 E.am=Date.now();const alt=KL.jetzt();const K={gain:E.gain,rausch:E.rausch,lat:E.lat!=null?E.lat:alt?alt.lat:null,am:E.am,usb:E.usb,saiten:E.saiten,cent:E.cent,stark:E.stark};KL.d.ein={...KL.ein(),[E.name]:K};KL.d.letzt=E.name;KL.sichere();if(K.lat!=null)SET.lat=K.lat;save();ER.lauf=0;MIC.noise=.001;MIC.peak=.02;
 const M=med(da6),snr=20*Math.log10(M/E.rausch),ver=[6,5,4,3,2,1].filter(s=>E.cent[s]!=null&&Math.abs(E.cent[s])>12),fehlt=[6,5,4,3,2,1].filter(s=>!E.saiten[s]),leise=[6,5,4,3,2,1].filter(s=>E.saiten[s]&&E.saiten[s]<M*.25);
 const Z=[[!fehlt.length,'Saiten',fehlt.length?`Nicht gehört: ${fehlt.map(sName).join(', ')}`:leise.length?`Alle erkannt, leiser: ${leise.map(sName).join(', ')}`:'Alle sechs erkannt'],[snr>18,'Umgebung',snr>18?'Ruhig genug':'Recht laut. Näher an den Verstärker oder leiserer Raum hilft.'],[E.stark<2,'Pegel',E.stark<2?'Passt':E.usb?'Übersteuert. Regler am Interface etwas zurückdrehen, dann neu messen.':'Übersteuert. Verstärker etwas leiser oder mehr Abstand, dann neu messen.'],[E.lat!=null,'Verzögerung',E.lat!=null?`${Math.round(E.lat*1000)} Millisekunden, wird ausgeglichen`:'Nicht messbar. Die App lernt sie beim Spielen.'],[!ver.length,'Stimmung',ver.length?`Nachstimmen: ${ver.map(sName).join(', ')}`:'Stimmt']];
 ER.text='Saitenweg '+VERSION+' Einrichtung\n'+JSON.stringify({eingang:E.name,usb:E.usb,rate:AU.ctx.sampleRate,...erKurz(K)});const gut=Z.every(z=>z[0]);
 erBox(`<h2 style="font-size:26px">${gut?'Alles bestens eingestellt':'Fertig, mit Hinweisen'}</h2><div class="list">${Z.map(([o,a,b])=>`<div><span class="num ${o?'ok':''}" ${o?'':'style="background:var(--hot);color:var(--bg)"'}>${o?'✓':'!'}</span><span class="grow"><b>${a}</b><small>${esc(b)}</small></span></div>`).join('')}</div><div class="row"><button class="btn p" data-go="heute">Fertig</button>${ver.length?'<button class="btn" data-go="stimmen">Stimmen</button>':''}<button class="btn" data-act="ergo">Neu messen</button><button class="btn" data-act="erkop">Messwerte kopieren</button></div>`);if(gut)confetti()};
const erAb=()=>{ER.lauf=0;MIC.setGain(MIC.kal());if(cur.v==='einrichten'&&!MIC.on)erBox('<h2>Das Mikrofon wurde ausgeschaltet</h2><p>Es wurde nichts verstellt.</p><div class="row"><button class="btn p" data-act="ergo">Noch einmal</button></div>')};
const db=x=>Math.round(20*Math.log10(Math.max(1e-6,x)));
const erKurz=k=>({verstaerkung:Math.round(k.gain*10)/10,rauschen_db:db(k.rausch),saiten_db:[6,5,4,3,2,1].map(s=>k.saiten[s]?db(k.saiten[s]):null),cent:[6,5,4,3,2,1].map(s=>k.cent[s]??null),uebersteuert:k.stark,verzoegerung_ms:k.lat==null?null:Math.round(k.lat*1000)});
ACT.erkop=async()=>{if(NATIVE&&NATIVE.kopieren)NATIVE.kopieren(ER.text);else try{await navigator.clipboard.writeText(ER.text)}catch(e){}toast('Messwerte kopiert')};
// Klicks spielen und die Zeit bis zum gehörten Anschlag messen
async function erKlicks(id,mit){await AU.on();const c=AU.ctx,sp=mit?.75:.5,vor=mit?4:0,t0=c.currentTime+.4,T=[];for(let i=0;i<vor+8;i++){const t=t0+i*sp;AU.click(t,mit&&i%4===0);if(i>=vor)T.push(t)}const O=[],U=[];let lo=performance.now()/1000;
 const r=await erHoer((m,t)=>{U.push(t-c.currentTime);if(m.onset>lo){lo=m.onset;O.push(lo)}const k=Math.floor((c.currentTime-t0)/sp);erTon(k<0?'Gleich …':mit?k<vor?'Zähl mit: '+(k+1):'Zupf! '+Math.min(8,k-vor+1):`Klick ${Math.min(8,k+1)} von 8`);if(c.currentTime>T[7]+.5)return true},16000);if(r===false)return false;if(!r)return null;
 const u=med(U),on=O.map(x=>x-u);let best=[];for(let o=mit?-.12:0;o<=.45;o+=.005){const d=T.map(t=>on.map(x=>x-t).filter(x=>Math.abs(x-o)<(mit?.07:.022)).sort((a,b)=>Math.abs(a-o)-Math.abs(b-o))[0]).filter(x=>x!=null);if(d.length>best.length)best=d}
 if(best.length<5)return null;return Math.max(0,Math.min(.4,med(best)-AU.lag))}
/* ---- Freihändig ---- */
const frei=()=>SET.frei!==false&&MIC.on&&!$('#player').hidden&&!!P;
const FH={t:0,key:'',seit:0,w:0,al:null,n:0,i:-1,pos:0,treff:0,zahl:0,war:false};
// Welcher Knopf ist als Nächstes dran?
function fhZiel(){const s=$('.sheet');if(!s)return P.play?null:$('#player .play');const b=k=>$(`[data-act=${k}]`,s);if(b('kback'))return b('kback');if(b('next')&&(!b('weak')||FH.w))return b('next');return b('weak')||b('flow')||b('fast')||b('again')}
function fhLos(b){if(b.dataset.act==='weak')FH.w=1;b.click()}
// Zweimal die leere tiefe E-Saite: im Lied kommt das so gut wie nie von selbst vor, wenn die Musik steht
{let lo=0,letzte=0;MIC.subs.add(m=>{if(!frei()||P.play){letzte=0;lo=m.onset;return}const t=performance.now()/1000;if(m.onset<=lo||t-m.onset<.1||m.onset<FH.seit+1){if(m.onset<FH.seit+1)lo=Math.max(lo,m.onset);return}if(!m.f||m.clar<.85){if(t-m.onset>.3){lo=m.onset;letzte=0}return}
 lo=m.onset;const x=f2m(m.f),e=OPEN[5]+TU[tun][5];if(Math.min(Math.abs(x-e),Math.abs(x-e-(P.S.capo||0)))>.75){letzte=0;return}if(letzte&&lo-letzte>.18&&lo-letzte<1.6){letzte=0;const b=fhZiel();if(b)fhLos(b)}else letzte=lo})}
const fhTeil=(a,z)=>{let h=0,t=0;for(let i=a;i<=z;i++){const b=P.c.bars[i],p=P.opt.chords?P.partC(b):P.part([b.b,b.e]);h+=p.h;t+=p.t}return{h,t}};
// Die letzten drei Töne alle ausgelassen: eher aufgehört als verspielt
const fhWeg=(a,z)=>{const x=P.c.bars[a].b-.001,y=P.c.bars[z].e-.001,L=P.opt.chords?P.c.ch.filter(c=>c.b>=x&&c.b<y).map(c=>P.hits.get('c'+c.b)):P.c.notes.filter(n=>!n.r&&n.t>=x&&n.t<y).map(n=>P.hits.get(n.i));return L.slice(P.opt.chords?-2:-3).every(v=>!v)};
const fhLeer=ab=>{for(const k of[...P.hits.keys()]){const b=typeof k==='string'?+k.slice(1):P.c.notes[k].t;if(b>=ab-.001)P.hits.delete(k)}};
// Schwierige Stelle von selbst wiederholen, danach weiter
function fhSchleife(a,z,ganz){const A=FH.al={P,a,z,ganz,rate:P.rate,hits:new Map(P.hits),st:P.st.slice(),off:P.off.slice(),alt:P.onLoop,gut:0,run:0};P.setRate(Math.max(.35,Math.round((P.rate-.15)*100)/100));setLoop(a,z);const L=P.opt.loop;A.L=L;FH.treff=performance.now()/1000+3;
 P.onLoop=x=>{if(FH.al!==A)return;if(x.h)TR.take(P,...L);A.run++;if(x.t&&x.h>=x.t*.8)A.gut++;if(A.gut>=2||A.run>=5)setTimeout(()=>fhWeiter(A),0);else toast(x.h>=x.t*.8?'Sauber. Noch einmal, dann weiter.':`${x.h} von ${x.t}. Gleich noch einmal.`)};
 toast(`${z>a?`Takt ${a+1} bis ${z+1}`:`Takt ${a+1}`} üben wir langsamer.`)}
function fhWeiter(A){if(FH.al!==A||A.P!==P||P.opt.loop!==A.L)return;FH.al=null;P.pause();P.onLoop=A.alt;P.opt.loop=null;P.setRate(A.rate);P.hits=A.hits;P.st=A.st;P.off=A.off;const b=A.ganz?0:P.c.bars[A.a].b;fhLeer(b);P.pos=b;FH.i=A.ganz?-1:A.z;FH.zahl=0;FH.treff=performance.now()/1000+3;P.redraw();pui();save();toast(A.gut>1?(A.ganz?'Sitzt! Jetzt das ganze Lied.':'Sitzt! Weiter im Lied.'):'Gut geübt. Weiter geht’s.');P.start()}
{const w0=ACT.weak;ACT.weak=a=>{if(!frei()||P.opt.wait||P.el)return w0(a);closeSheet();const[x,y]=a.split(',').map(Number);P.hits.clear();fhSchleife(x,y,true);P.start()}}
{const o0=openPlayer;openPlayer=async function(...a){FH.al=null;FH.w=0;FH.n=0;FH.i=-1;FH.zahl=0;const r=await o0.apply(this,a);const c=$('#player .cv');if(c&&!$('#fh')){const d=document.createElement('div');d.id='fh';d.hidden=true;c.append(d)}return r}}
function fhTakt(){const h=$('#fh'),an=!!P&&frei(),s=$('.sheet');const key=an?(P.play?'s':'p')+(s?s.textContent.length:0):'';if(key!==FH.key){FH.key=key;FH.seit=performance.now()/1000}
 if(h)h.hidden=!(an&&!P.play&&!s);if(h&&!h.hidden)h.textContent=(P.pos>.01&&P.pos<P.c.len-.01?'Weiter':'Start')+': tiefe E-Saite zweimal zupfen';
 if(an&&s&&!$('[data-fh]',s)){const b=fhZiel();if(b){const p=document.createElement('p');p.className='dim';p.dataset.fh=1;p.style.marginTop='14px';p.textContent=`Freihändig: tiefe E-Saite zweimal zupfen für „${b.textContent.trim()}“.`;s.firstElementChild.append(p)}}
 if(FH.al&&(FH.al.P!==P||P.opt.loop!==FH.al.L)){if(FH.al.P===P)P.onLoop=FH.al.alt;FH.al=null}
 if(!an||!P.play||P.opt.wait||P.mute||P.el){FH.war=false;return}
 const T=[...P.hits.values()].filter(v=>v).length,jetzt=performance.now()/1000;if(!FH.war||P.pos<FH.pos-.5&&!P.opt.loop){if(P.pos<1){FH.n=0;FH.i=-1;FH.zahl=0}FH.war=true;FH.treff=jetzt;FH.von=P.pos}FH.pos=P.pos;if(T!==FH.zahl){if(T>FH.zahl){FH.treff=jetzt;FH.von=P.pos}FH.zahl=T}
 const B=P.c.bars,spb=60/P.bpm;
 // Lange nichts getroffen, obwohl Töne dran waren: anhalten statt davonlaufen
 const dran=P.opt.chords?P.c.ch.filter(c=>c.b>FH.von&&c.b<P.pos-1).length>=2:P.c.notes.filter(n=>!n.r&&n.t>FH.von&&n.t<P.pos-.5).length>=4;
 if(FH.al&&jetzt-FH.treff>Math.max(9,2*P.S.ts*spb)){const A=FH.al;FH.al=null;P.pause();P.onLoop=A.alt;P.opt.loop=null;P.setRate(A.rate);P.hits=A.hits;P.st=A.st;P.off=A.off;fhLeer(B[A.a].b);P.pos=B[A.a].b;P.redraw();pui();toast('Pause. Ich habe dich nicht mehr gehört.');return}
 if(T>=2&&!FH.al&&dran&&jetzt-FH.treff>Math.max(9,2*P.S.ts*spb)){const i=Math.max(P.opt.loop?B.findIndex(b=>b.b>=P.opt.loop[0]-.01):0,B.findIndex(b=>FH.von<b.e-.01));P.pause();fhLeer(B[i].b);P.pos=B[i].b;P.redraw();toast('Pause. Ich habe dich nicht mehr gehört.');return}
 if(P.opt.loop||FH.n>=2)return;
 const lat=(SET.lat+.35)*P.bpm/60;let i=-1;for(let k=0;k<B.length&&B[k].e+lat<P.pos;k++)i=k;if(i<=FH.i)return;const w=P.opt.chords?4:P.S.ts<2?4:2,a=Math.max(FH.al0||0,i-w+1);if(i-a+1<w){return}FH.i=i;const q=fhTeil(a,i);if(q.t>=(P.opt.chords?3:4)&&q.h>=1&&q.h/q.t<.5&&i<B.length-1&&!fhWeg(a,i)){FH.n++;fhSchleife(a,i,false)}}
setInterval(()=>{if(P&&!$('#player').hidden)fhTakt();else FH.key=''},150);
// Fußpedal (meldet sich als Tastatur): vor = Start, Pause oder Weiter, zurück = einen Takt zurück
function fhZurueck(){if(FH.al||$('.sheet'))return;const pl=P.play;P.pause();const B=P.c.bars,k=B.findIndex(b=>P.pos<b.e-.01),i=k<0?B.length-1:k,von=P.opt.loop?B.findIndex(b=>b.b>=P.opt.loop[0]-.01):0,j=Math.max(von,P.pos-B[i].b<1?i-1:i);fhLeer(B[j].b);P.pos=B[j].b;P.redraw();if(pl)P.start()}
document.addEventListener('keydown',e=>{if($('#player').hidden||!P||SET.frei===false||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName))return;const v=['PageDown','ArrowRight','ArrowDown'].includes(e.key),r=['PageUp','ArrowLeft','ArrowUp'].includes(e.key);if(!v&&!r)return;const s=$('.sheet');if(s&&!fhZiel())return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(r)return fhZurueck();if(s)fhLos(fhZiel());else ACT.pp()},true);
/* ---- Einbindung ---- */
ACT.frei=(a,t)=>{SET.frei=SET.frei===false;t.setAttribute('aria-checked',SET.frei);save()};
const erFehlt=()=>!Object.keys(KL.ein()).length;
const erZeile=()=>`<button data-go="einrichten"><span class="grow"><b>Gitarre einrichten</b><small>${erFehlt()?'Zwei Minuten, damit die App dich gut hört':'Eingestellt. Bei neuem Verstärker neu messen'}</small></span><span class="dim">${IC.go}</span></button>`;
{const m0=V.mehr;V.mehr=()=>m0().replace('<button data-go="verbinden">',()=>erZeile()+'<button data-go="verbinden">');
 const h0=V.heute,hi=h0.init;V.heute=()=>{const h=h0();return!erFehlt()||KL.d.weg?h:h.replace('<div class="plan">',()=>`<div class="note" style="margin:18px 0 24px;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center"><span style="flex:1 1 240px"><b>Gitarre einrichten</b><br>Zwei Minuten, dann hört dich die App deutlich besser.</span><span class="row"><button class="btn p" data-go="einrichten">Einrichten</button><button class="btn" data-act="erweg">Später</button></span></div><div class="plan">`)};V.heute.init=hi;
 const v0=V.verbinden,vi=v0.init;V.verbinden=()=>v0().replace('<h2>Eingang</h2>',()=>`<div class="list" style="margin-bottom:18px">${erZeile()}</div><h2>Eingang</h2>`);V.verbinden.init=vi;
 const e0=V.einstellungen,ei=e0.init;V.einstellungen=()=>e0().replace('<div><span class="grow"><b>Darstellung</b>',()=>`<div><span class="grow"><b>Freihändig üben</b><small>Tiefe E-Saite zweimal zupfen startet, schwere Stellen wiederholen sich, Fußpedal geht auch</small></span><button class="sw" role="switch" aria-checked="${SET.frei!==false}" aria-label="Freihändig üben" data-act="frei"></button></div><div><span class="grow"><b>Darstellung</b>`);V.einstellungen.init=ei}
ACT.erweg=()=>{KL.d.weg=1;KL.sichere();render();toast('Du findest es unter „Mehr“.')};
