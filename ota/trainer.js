'use strict';
/* Der Trainer lernt aus jedem Durchgang und passt Plan, Tempo und Dauer an. Alles bleibt im Spielstand (S.tr).
   Schlüssel: c:Akkord  w:Wechsel  n:Ton  b:Lied:Takt  e:Übung. Wert: s = Können 0..1, n = Anzahl, at = Tag, iv = Abstand in Tagen */
const TR={
 get d(){const t=S.tr;for(const k of['k','r'])t[k]=t[k]||{};for(const k of['ses','log'])t[k]=t[k]||[];return t},
 get on(){return S.tr.off!==1},
 see(key,q){const K=this.d.k,x=K[key]||{s:.5,n:0,iv:0},t=dnum(),a=x.n<3?.5:.3;x.s=Math.round((x.s*(1-a)+q*a)*1000)/1000;
  // Abstand wächst nur an einem neuen Tag, sonst zählt stures Wiederholen als Können
  if(q<.6)x.iv=0;else if(q>=.85&&x.at!==t)x.iv=Math.min(45,x.iv?x.iv*2.2:1);else if(!x.iv)x.iv=1;x.n++;x.at=t;K[key]=x},
 due(key){const x=this.d.k[key];return x?dnum()-x.at-x.iv:0},
 need(key){const x=this.d.k[key];if(!x)return 0;const o=this.due(key);return(1-x.s)+(o>=0?Math.min(.6,.15+o*.03):-.35)},
 list(p){return Object.keys(this.d.k).filter(k=>k.startsWith(p))},
 // Ein Durchgang: hits aus dem Player, nur Takte [a,z)
 take(P,a=0,z=1e9){const c=P.c,sid=P.S.id;let H=0,T=0;const mark=[];
  if(P.opt.chords){let pv=null;for(const x of c.ch){if(x.b<a-.01||x.b>=z-.01){pv=null;continue}const h=P.hits.get('c'+x.b)?1:0;T++;H+=h;mark.push(['c:'+x.c,h]);if(EASYON)mark.pop();if(pv&&pv.c!==x.c&&pv.h&&!EASYON)mark.push(['w:'+[pv.c,x.c].sort().join('-'),h]);pv={c:x.c,h}}}
  else for(const n of c.notes){if(n.r||n.t<a-.01||n.t>=z-.01)continue;const h=P.hits.get(n.i)?1:0;T++;H+=h;if(n.p.length===1)mark.push(['n:'+n.p[0].m,h])}
  // Fast nichts gehört heißt Technikproblem, nicht Spielfehler
  if(T<2||H/T<.12)return false;const g={};for(const[k,h]of mark){(g[k]=g[k]||[0,0])[0]+=h;g[k][1]++}for(const k in g)this.see(k,g[k][0]/g[k][1]);
  if(!P.S.ex)c.bars.forEach((b,i)=>{if(b.b<a-.01||b.b>=z-.01)return;const q=P.opt.chords?P.partC(b):P.part([b.b,b.e]);if(!q.t)return;const k=`b:${sid}:${i}`,v=q.h/q.t;if(v<.85||this.d.k[k])this.see(k,v)});else this.see('e:'+sid,H/T);this.trim();return true},
 trim(){const K=this.d.k,b=this.list('b:');for(const k of b)if(K[k].s>.93&&K[k].iv>20)delete K[k];const L=Object.keys(K);if(L.length>700)L.sort((x,y)=>K[x].at-K[y].at).slice(0,L.length-700).forEach(k=>delete K[k])},
 // Nächstes Tempo je Stück
 tempo(s,rate,acc){const v=acc>=.9?rate+.07:acc>=.7?rate:rate-.1;this.d.r[s.id]=Math.round(Math.max(.4,Math.min(s.ex?2.5:1.1,v))*100)/100;const o=this.d.fa;this.d.fa=o==null?acc:o*.8+acc*.2},
 rate(s){if(!this.on)return null;const r=this.d.r[s.id];if(r)return r;const a=this.d.fa;if(a==null||s.ex)return null;return a>.92?.8:a<.7?.55:null},
 // Dauer: abgebrochene Einheiten kürzen, mühelos geschaffte verlängern
 min(){if(!this.on)return SET.min;const L=this.d.ses.filter(x=>x.d<day()).slice(-5);if(L.length<4)return SET.min;const ok=L.filter(x=>x.ok).length;if(ok<=1)return Math.max(5,SET.min-5);if(L.length===5&&ok===5&&L.every(x=>x.s>x.m*66))return SET.min+5;return SET.min},
 spot(){const by={};for(const k of this.list('b:')){const[,id,i]=k.split(':'),s=byId[id],x=this.d.k[k];if(!s||x.s>.82||x.n<1)continue;const v=this.need(k);const nx=this.d.k[`b:${id}:${+i+1}`];const w=v+(nx?Math.max(0,this.need(`b:${id}:${+i+1}`))*.4:0);if(!by.w||w>by.w)Object.assign(by,{w,id,i:+i})}return by.w>.25?by:null},
 pair(){const c=this.list('w:').filter(k=>k.slice(2).split('-').every(x=>CHORDS[x])).map(k=>[this.need(k),k.slice(2)]).sort((a,b)=>b[0]-a[0])[0];return c&&c[0]>.3?c[1].split('-'):null},
 ex(){const l=songLv();const e=EX.filter(x=>x.lv<=l);if(!this.on)return null;const seen=e.filter(x=>this.d.k['e:'+x.id]);const nu=e.filter(x=>!this.d.k['e:'+x.id]);if(nu.length&&(dnum()%2||!seen.length))return nu[0];return seen.sort((a,b)=>this.need('e:'+b.id)-this.need('e:'+a.id))[0]||null},
 // Festigen statt Neues, wenn gerade viel wackelt
 shaky(){const K=this.d.k,r=Object.values(K).filter(x=>dnum()-x.at<=7&&x.n>1);return r.length>=8&&r.filter(x=>x.s<.6).length/r.length>.45},
 song(){if(!this.on)return null;const l=songLv(),x12=new Date().getMonth()===11;const c=songs().filter(s=>(s.own||s.lv<=l)&&(x12||s.g!=='Weihnachten')&&S.song[s.id]);const d=dnum();if(d%4===0){const j=c.filter(s=>S.song[s.id].s>=2);if(j.length)return j[d%j.length]}
  const w=c.filter(s=>S.song[s.id].s<3).map(s=>{const r=S.song[s.id],age=(Date.now()-r.at)/864e5;return[(r.s===2?.6:r.s*.35)+Math.min(.5,age*.06)-(r.n>12&&r.s<2?.4:0)+(s.own?.15:0),s]}).sort((a,b)=>b[0]-a[0]);return w.length&&(w.length>2||d%3)?w[0][1]:null},
 say(t){const L=this.d.log;if(L.length&&L[L.length-1].t===t)return;L.push({d:day(),t});if(L.length>40)L.splice(0,L.length-40)},
 name(k){const[a,b,c]=k.split(':');return a==='c'?'Akkord '+dispCh(b):a==='w'?'Wechsel '+b.split('-').map(dispCh).join(' und '):a==='n'?`Ton ${dispNote(+b)} (Saite ${place(+b).s}, Bund ${place(+b).f})`:a==='e'?byId[b]?.t:`${byId[b]?.t}, Takt ${+c+1}`}};
/* Tagesplan mit dem Gelernten */
const plan0=plan;
plan=function(){const base=SET.min,m=TR.min();if(!TR.on)return plan0();SET.min=m;let r;try{r=plan0()}finally{SET.min=base}
 const e=TR.ex(),i=r.findIndex(x=>x.k==='p');if(e&&i>=0){r[i].a=e.id;r[i].d=e.t}
 const w=r.find(x=>x.k==='sw'),pr=TR.pair();if(w&&pr){w.a=pr.join('-');w.d=pr.map(dispCh).join(' und ')}
 const sg=TR.song(),L=r[r.length-1];if(sg&&L.t==='Lied spielen'){L.a=sg.id;L.d=sg.t}
 const sp=TR.spot();if(sp){const n=byId[sp.id],min=Math.max(2,Math.round(m*.2)),step={k:'k',a:`${sp.id}:${sp.i}`,t:'Knackstelle lösen',d:`${n.t}, Takt ${sp.i+1}`,m:min};const li=r.findIndex(x=>x.k==='l');if(li>=0&&TR.shaky()){r[li]=step}else{if(L.m-min>=2)L.m-=min;else if(li>=0)r.splice(li,1);r.splice(r.length-1,0,step)}}
 return r};
const runStep0=runStep;
runStep=function(){const p=ses.p[ses.i];const D=TR.d.ses,l=D[D.length-1];if(l&&l.d===day())l.i=ses.i;if(p.k!=='k')return runStep0();ses.t0=S.days[day()]||0;if(!$('#player').hidden)closePlayer(true);const[id,i]=p.a.split(':');go('heute',null,true);spotGo(id,+i)};
async function spotGo(id,i){await openPlayer(id,{rate:Math.max(.45,(TR.d.r[id]||.7)-.1)});if(P.S.id!==id)return;setLoop(Math.max(0,i-(i===P.c.bars.length-1?1:0)),Math.min(P.c.bars.length-1,i+1));toast('Diese Takte haken noch. Langsam, dreimal sauber, dann schneller.')}
ACT.spot=a=>{const[id,i]=a.split(':');closeSheet();spotGo(id,+i)};
const ses0=ACT.ses;ACT.ses=()=>{const D=TR.d.ses,k=day();if(!D.length||D[D.length-1].d!==k)D.push({d:k,ok:0,s:0,m:TR.min(),i:0});if(D.length>60)D.splice(0,D.length-60);save();ses0()};
const next0=ACT.next;ACT.next=()=>{const fin=ses&&ses.i+1>=ses.p.length;if(fin){const D=TR.d.ses,l=D[D.length-1];if(l&&l.d===day()){l.ok=1;l.s=Math.max(l.s,(S.days[day()]||0)-ses.s0)}daily()}next0()};
/* Einmal am Tag: Anpassungen festhalten, die man auch merkt */
function daily(){if(!TR.on)return;const m=TR.min();if(m!==(TR.d.lm||SET.min)){TR.say(m<SET.min?`Einheit auf ${m} Minuten gekürzt, weil zuletzt mehrere offen blieben.`:m>SET.min?`Einheit auf ${m} Minuten verlängert, weil du immer weitergespielt hast.`:`Einheit wieder bei ${m} Minuten.`)}TR.d.lm=m;if(TR.shaky())TR.say('Festigen vor Neuem: Mehr Wiederholung, bis das Aktuelle sitzt.');const s=TR.spot();if(s)TR.say(`Knackstelle eingeplant: ${byId[s.id].t}, Takt ${s.i+1}.`);save()}
/* Wünsche, Fehler, Bericht für die Pflege */
const wishes=()=>{const done=new Set(NEWS.flatMap(n=>n.w||[]));return(S.wish||[]).filter(w=>!done.has(w.id))};
function weak(n=6){const f=p=>TR.list(p).map(k=>[TR.need(k),k]).filter(x=>TR.d.k[x[1]].s<.8&&(x[1][0]!=='b'||byId[x[1].split(':')[1]])).sort((a,b)=>b[0]-a[0]);return[...f('b:').slice(0,2),...f('w:').slice(0,2),...f('c:').slice(0,1),...f('n:').slice(0,2),...f('e:').slice(0,1)].sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1])}
const report=()=>({v:VERSION,ausgabe:NATIVE?'Android':'Browser',stand:day(),stufe:stage()+1,min:TR.min(),tage7:[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return Math.round((S.days[day(d)]||0)/60)}),schwach:weak(10).map(k=>`${TR.name(k)} (${Math.round(TR.d.k[k].s*100)} %)`),lieder:Object.entries(S.song).map(([id,x])=>[id,x.s,x.n]),trefferquote:TR.d.fa==null?null:Math.round(TR.d.fa*100),verzoegerung:Math.round(SET.lat*1000),wuensche:wishes(),fehler:S.err||[],einrichtung:Object.values(KL.ein()).map(k=>({kabel:!!k.usb,...erKurz(k)}))});
let repT=0;function sendReport(){if(!cloudDb)return;clearTimeout(repT);repT=setTimeout(()=>cloudDb.doc('pflege/bericht').set(JSON.parse(JSON.stringify(report()))).catch(()=>{}),4000)}
function oops(m){m=String(m||'').slice(0,220);if(!m||/ResizeObserver|NotAllowed|AbortError|Script error/.test(m))return;S.err=S.err||[];const x=S.err.find(e=>e.m===m&&e.v===VERSION);if(x){x.n++;x.d=day()}else{S.err.push({m,n:1,d:day(),v:VERSION,wo:cur.v});if(S.err.length>12)S.err.shift()}save()}
addEventListener('error',e=>oops(e.message+(e.filename?' @'+e.filename.split('/').pop()+':'+e.lineno:'')));addEventListener('unhandledrejection',e=>oops(e.reason&&(e.reason.message||e.reason.code)||e.reason));
V.trainer=()=>{const w=weak(),K=TR.d.k,st=Object.keys(K).filter(k=>k[0]!=='b'&&K[k].s>=.88&&K[k].n>2).sort((a,b)=>K[b].s-K[a].s).slice(0,6),lg=TR.d.log.slice(-6).reverse(),o=wishes();const act=k=>{const[a,b,c]=k.split(':');return a==='b'?`data-act="spot" data-a="${b}:${c}"`:a==='w'?`data-go="wechsel" data-a="${b}"`:a==='c'?`data-go="akkord" data-a="${b}"`:a==='e'?`data-play="${b}"`:`data-go="griffbrett" data-a="${place(+b).s}"`};
 return`<div class="wrap">${topBar('Dein Trainer')}<p>Nach jedem Durchgang mit eingeschaltetem Zuhören lernt die App dazu. Sie wiederholt, was hakt, und lässt ruhen, was sitzt.</p><div class="two" style="margin-top:20px"><div><h2>Daran arbeiten wir</h2>${w.length?`<div class="list">${w.map(k=>`<button ${act(k)}><span class="grow"><b>${esc(TR.name(k))}</b><small>sitzt zu ${Math.round(K[k].s*100)} %</small></span><span class="dim">${IC.go}</span></button>`).join('')}</div>`:'<p class="dim" style="margin-top:6px">Noch keine Schwachstelle bekannt. Spiel ein Lied mit eingeschaltetem Zuhören.</p>'}<h2 style="margin-top:26px">Das sitzt</h2><p style="margin-top:6px" class="${st.length?'':'dim'}">${st.length?esc(st.map(k=>TR.name(k)).join(', ')):'Hier erscheint, was du sicher kannst.'}</p></div>
 <div><h2>Zuletzt angepasst</h2>${lg.length?`<div class="list">${lg.map(x=>`<div><span class="grow">${esc(x.t)}<small>${x.d.split('-').reverse().join('.')}</small></span></div>`).join('')}</div>`:'<p class="dim" style="margin-top:6px">Noch nichts. Das füllt sich nach den ersten Einheiten.</p>'}<div class="list" style="margin-top:10px"><div><span class="grow"><b>Automatisch anpassen</b><small>Plan, Tempo und Dauer</small></span><button class="sw" role="switch" aria-checked="${TR.on}" aria-label="Automatisch anpassen" data-act="troff"></button></div></div>
 <h2 style="margin-top:26px">Wunsch oder Problem</h2><textarea id="wi" rows="3" style="margin:8px 0" placeholder="Was fehlt dir, was stört dich?" aria-label="Wunsch oder Problem"></textarea><div class="row"><button class="btn p" data-act="wish">Notieren</button>${NATIVE?'<button class="btn" data-act="rep">Bericht kopieren</button>':''}</div><p class="dim" style="margin-top:8px">${NATIVE?'Füge den Bericht in Claude ein, dann fließt er ins nächste Update ein.':'Die wöchentliche Pflege liest deine Notizen und verbessert die App.'}</p>${o.length?`<div class="list">${o.map(x=>`<div><span class="grow">${esc(x.t)}<small>offen seit ${x.d.split('-').reverse().join('.')}</small></span><button class="btn" data-act="wdel" data-a="${x.id}">Entfernen</button></div>`).join('')}</div>`:''}</div></div></div>`};
ACT.troff=()=>{S.tr.off=TR.on?1:0;save();render()};
ACT.wish=()=>{const t=$('#wi').value.trim().slice(0,600);if(!t)return toast('Das Feld ist noch leer');S.wish=S.wish||[];S.wish.push({id:'w'+Date.now().toString(36),t,d:day()});save();render();toast('Notiert')};
ACT.wdel=id=>{const w=(S.wish||[]).find(x=>x.id===id);if(w)S.wdel={...S.wdel,[id]:1};S.wish=S.wish.filter(x=>x.id!==id);save();render()};
ACT.rep=async()=>{const t='Saitenweg-Bericht\n'+JSON.stringify(report());if(NATIVE&&NATIVE.kopieren)NATIVE.kopieren(t);else try{await navigator.clipboard.writeText(t)}catch(e){}toast('Bericht kopiert')};
function whatsNew(){const o=S.seen;S.seen=VERSION;if(!o||o===VERSION){if(!o)save();return}save();const i=NEWS.findIndex(n=>n.v===o),L=NEWS.slice(0,i<0?1:i);sheet(`<h1>Neu in Version ${VERSION}</h1><div class="list" style="margin:10px 0 18px">${L.flatMap(n=>n.t).slice(0,8).map(t=>`<div><span class="grow">${esc(t)}</span></div>`).join('')}</div><button class="btn p" data-close>Los geht’s</button>`)}
