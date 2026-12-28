'use strict';
/* Geräteabgleich über ein privates GitHub-Repository des Nutzers.
   Der Zugangsschlüssel liegt nur auf diesem Gerät (localStorage sw_abgleich), nie im Spielstand, im Bericht oder im Übertragungscode. */
const AG={k:'sw_abgleich',api:'https://api.github.com',datei:'saitenweg-stand.json',repo:'saitenweg-daten',lauf:false,geprueft:false,zuletzt:0,z:null,st:'',
 lade(){try{this.z=JSON.parse(localStorage.getItem(this.k)||'null')}catch(e){this.z=null}},
 sichere(){try{this.z?localStorage.setItem(this.k,JSON.stringify(this.z)):localStorage.removeItem(this.k)}catch(e){}},
 an(){return!!(this.z&&this.z.t)}};
AG.lade();
/* Zweiter Weg ohne Einrichten: die App-Zentrale zu Hause (nur Android, ab Hülle 4). Merker je Gerät in localStorage sw_heim. */
const HM={k:'sw_heim',kann:!!(NATIVE&&NATIVE.heim),an:false,lauf:false,zuletzt:0,nr:0,wart:{},z:{}};
try{HM.z=JSON.parse(localStorage.getItem(HM.k)||'{}')||{}}catch(e){}HM.an=HM.kann&&!!HM.z.verb;
const hmSichere=()=>{try{localStorage.setItem(HM.k,JSON.stringify(HM.z))}catch(e){}};
App.heim=(nr,status,text)=>{const f=HM.wart[nr];delete HM.wart[nr];if(f)f({status,text})};
const hmRuf=body=>new Promise(r=>{const nr=++HM.nr;HM.wart[nr]=r;NATIVE.heim(nr,body||'');setTimeout(()=>App.heim(nr,0,''),25000)});
const AGSET=['lat','hp','rem','look'],AGDEV=['seen','err']; // bleibt je Gerät
const agSort=x=>Array.isArray(x)?x.map(agSort):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>x[k]!==undefined).map(k=>[k,agSort(x[k])])):x;
// Lieder geprüft übernehmen; ein beschädigtes Lied hält den Rest nicht auf
function agLieder(o){const r={};for(const i in o||{})try{const s=o[i];r[i]={...checkSong(s),id:i,ed:+s.ed||0};if(Array.isArray(s.beats))r[i].beats=s.beats.map(Number)}catch(e){}return r}
// Was hochgeladen wird: ohne Geräte-Eigenes
function agRein(s){const r=JSON.parse(JSON.stringify(s));for(const k of AGDEV)delete r[k];r.set={...r.set};for(const k of AGSET)delete r.set[k];r.own=agLieder(r.own);return agSort(r)}
const agKern=s=>{const r={...s};delete r.at;return JSON.stringify(r)};
const agText=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
class AgFehler extends Error{constructor(c,t){super(t);this.c=c}}
async function agRuf(p,o={},t=AG.z.t){let r;const ab=new AbortController(),u=setTimeout(()=>ab.abort(),20000);
 try{r=await fetch(AG.api+p,{...o,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ab.signal,headers:{Accept:o.roh?'application/vnd.github.raw+json':'application/vnd.github+json',Authorization:'Bearer '+t,...(o.body?{'Content-Type':'application/json'}:{})}});
  if(r.ok)return o.roh?await r.text():await r.json()}catch(e){throw new AgFehler(0,'Keine Verbindung. Der Abgleich wird nachgeholt.')}finally{clearTimeout(u)}
 if(r.status===401)throw new AgFehler(401,'Der Zugangsschlüssel gilt nicht mehr. Bitte einen neuen eintragen.');
 if(r.status===404)throw new AgFehler(404,`Der Schlüssel findet das Repository „${AG.repo}“ nicht. Gibt es das Repository, und ist es beim Schlüssel ausgewählt?`);
 if(r.status===409||r.status===422)throw new AgFehler(409,'Ein anderes Gerät war gerade schneller.');
 if(r.status===429||r.status===403&&r.headers.get('x-ratelimit-remaining')==='0')throw new AgFehler(0,'GitHub ist gerade ausgelastet. Der Abgleich wird nachgeholt.');
 if(r.status===403)throw new AgFehler(403,'Dem Schlüssel fehlt das Schreibrecht: „Contents“ muss auf „Read and write“ stehen.');
 throw new AgFehler(0,'GitHub antwortet gerade nicht. Der Abgleich wird nachgeholt.')}
const agPfad=()=>`/repos/${encodeURIComponent(AG.z.l)}/${AG.repo}`;
async function agPrivat(){const r=await agRuf(agPfad());if(r.private!==true)throw new AgFehler(1,'Das Repository ist öffentlich. Stell es bei GitHub auf „Private“, vorher wird nichts hochgeladen.');AG.geprueft=true}
async function agHole(){let j;try{j=await agRuf(`${agPfad()}/contents/${AG.datei}`)}catch(e){if(e.c===404)return null;throw e}
 const t=j.content&&j.encoding==='base64'?new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g,'')),c=>c.charCodeAt(0))):await agRuf(`${agPfad()}/contents/${AG.datei}`,{roh:1});
 let d;try{d=JSON.parse(t);if(d.v!==1||typeof d.days!=='object'||!d.days||typeof d.set!=='object')throw 0}catch(e){throw new AgFehler(2,'Der Stand bei GitHub ist beschädigt. Es wurde nichts überschrieben.')}
 return{sha:j.sha,d}}
const agStoert=()=>document.body.classList.contains('bue')||!$('#player').hidden||!!$('.sheet')||!!ses||RH.on||MIC.on||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName);
function agUebernimm(d,erst){const alt=S,fern={...d,own:agLieder(d.own)},vor=agKern(agRein(S));
 // Bei Gleichstand gilt der Stand bei GitHub. Ein frisch verbundenes Gerät übernimmt die Einstellungen der anderen.
 const n=merge(fern,erst?{...S,at:0}:S);n.at=Math.max(n.at,erst?0:S.at);for(const k of AGDEV)if(alt[k]!==undefined)n[k]=alt[k];else delete n[k];for(const k of AGSET)if(alt.set[k]!==undefined)n.set[k]=alt.set[k];
 const neu=agKern(agRein(n))!==vor;S=n;SET=S.set;for(const i in S.del)delete byId[i];regOwn();try{localStorage.setItem('saitenweg',JSON.stringify(S))}catch(e){}
 if(neu){look();if(['heute','fortschritt','lieder','mehr'].includes(cur.v)&&$('#player').hidden&&!$('.sheet'))render()}return neu}
async function abgleich(hand){if(!AG.an()||AG.lauf||!S.ready&&!hand)return;if(!hand&&agStoert())return;AG.lauf=true;agZeig();let neu=false;
 try{if(!AG.geprueft)await agPrivat();
  for(let v=0;;v++){const f=await agHole();if(!AG.an())return;
   // Während des Ladens hat das Üben begonnen: später weiter
   if(!hand&&agStoert()){AG.lauf=false;return}
   if(f)neu=agUebernimm(f.d,!AG.z.verb)||neu;AG.z.verb=1;const r=agRein(S),kern=agKern(r);
   if(f&&agKern(agRein({...f.d,set:f.d.set||{}}))===kern)AG.z.kern=agKurz(kern);
   else{try{await agRuf(`${agPfad()}/contents/${AG.datei}`,{method:'PUT',body:JSON.stringify({message:'Lernstand '+day(),content:agText(new TextEncoder().encode(JSON.stringify(r))),...(f?{sha:f.sha}:{})})});AG.z.kern=agKurz(kern)}
    catch(e){if(e.c===409&&v<4){await new Promise(z=>setTimeout(z,300+Math.random()*900));continue}throw e}}
   break}
  AG.z.am=Date.now();AG.z.f='';AG.z.fc=0;if(hand||neu&&cur.v==='heute')toast(neu?'Lernstand von deinem anderen Gerät übernommen':'Lernstand ist abgeglichen')}
 catch(e){if(AG.z){const c=e.c||0;if(c&&AG.z.f!==e.message&&!hand)toast('Geräteabgleich: '+e.message);AG.z.f=e instanceof AgFehler?e.message:'Unerwarteter Fehler beim Abgleich.';AG.z.fc=c}}
 AG.lauf=false;AG.zuletzt=Date.now();AG.sichere();agZeig()}
const agKurz=t=>{let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=a*33^c;b=b*31^c}return(a>>>0).toString(36)+(b>>>0).toString(36)+t.length};
// Auf einem neuen Gerät darf der vorhandene Stand die Begrüßung ablösen
const hmStoert=()=>S.ready&&agStoert();
async function heimAbgleich(hand){if(!HM.kann||HM.lauf||AG.lauf||!hand&&hmStoert())return;const erst=!HM.z.verb;HM.lauf=true;agZeig();let neu=false,ok=false;
 try{for(let v=0;v<5;v++){const f=await hmRuf();if(f.status!==200)break;const a=JSON.parse(f.text),d=a.daten;if(!hand&&hmStoert())break;
   if(d){if(d.v!==1||typeof d.days!=='object'||!d.days||typeof d.set!=='object')break;neu=agUebernimm(d,!HM.z.verb)||neu}
   else if(!S.ready)break; // noch nichts zu teilen
   HM.z.verb=1;const r=agRein(S),kern=agKern(r);
   if(!d||agKern(agRein({...d,set:d.set||{}}))!==kern){const p=await hmRuf(JSON.stringify({rev:a.rev,daten:r}));if(p.status===409)continue;if(p.status!==200)break}
   HM.z.kern=agKurz(kern);ok=true;break}}catch(e){}
 if(ok){HM.an=true;HM.z.am=Date.now();
  if(erst&&S.ready&&$('.sheet')&&/Willkommen bei/.test($('.sheet').textContent)){closeSheet();render()}
  if(hand||neu&&cur.v==='heute')toast(neu?'Lernstand von deinem anderen Gerät übernommen':'Lernstand ist abgeglichen')}
 else if(hand)toast('App-Zentrale gerade nicht erreichbar. Wird nachgeholt.');
 HM.lauf=false;HM.zuletzt=Date.now();hmSichere();agZeig()}
const hmOffen=()=>HM.an&&HM.z.kern!==agKurz(agKern(agRein(S)));
const agOffen=()=>AG.an()&&AG.z.kern!==agKurz(agKern(agRein(S)));
// Speichern ohne echte Änderung macht den Stand nicht „neuer“
{const save0=save;let kern='';save=function(){if(!AG.an()&&!HM.kann)return save0();const at=S.at,k=agKern(agRein(S));if(!kern)kern=k;save0();if(k===kern&&at&&(AG.an()?AG.z.verb&&AG.z.kern===agKurz(k):HM.z.verb&&HM.z.kern===agKurz(k))){S.at=at;try{localStorage.setItem('saitenweg',JSON.stringify(S))}catch(e){}}else{clearTimeout(AG.tm);AG.tm=setTimeout(agAlle,12000)}kern=k}}
async function agAlle(){await abgleich();await heimAbgleich()}
/* ---- Oberfläche ---- */
const agWann=(am=AG.z&&AG.z.am)=>{if(!am)return'noch nie';const d=new Date(am),t=d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});return(day(d)===day()?'heute':d.toLocaleDateString('de-DE',{day:'numeric',month:'long'}))+' um '+t+' Uhr'};
const agStatus=()=>!AG.an()?HM.lauf?'Wird abgeglichen …':HM.an?'Über deine App-Zentrale, zuletzt '+agWann(HM.z.am):'Handy und Tablet auf demselben Lernstand':AG.lauf?'Wird abgeglichen …':AG.z.f||'Zuletzt '+agWann();
function agZeig(){$$('[data-ag]').forEach(e=>{e.textContent=agStatus();e.style.color=AG.an()&&AG.z.f&&!AG.lauf&&AG.z.fc?'var(--hot)':''})}
const agLink=(u,t)=>`<button class="btn" data-act="agl" data-a="${u}">${t}</button>`;
const AGNEU='https://github.com/new?name='+AG.repo+'&description=Lernstand+Saitenweg&visibility=private',AGTOK='https://github.com/settings/personal-access-tokens/new?name=Saitenweg&description=Lernstand+abgleichen&expires_in=366&contents=write';
ACT.agl=u=>{if(NATIVE&&NATIVE.oeffnen)NATIVE.oeffnen(u);else open(u,'_blank','noopener')};
const agEin=()=>`<label for="agt" style="font-weight:650;display:block;margin-bottom:6px">Zugangsschlüssel</label><input class="f" id="agt" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…" style="width:100%"><p id="agm" role="status" style="min-height:26px;margin:8px 0;font-weight:650"></p><button class="btn p" data-act="agv" id="agb">Verbinden</button>`;
V.abgleich=()=>window.claude&&!NATIVE?`<div class="wrap">${topBar('Geräte abgleichen')}<p>Im Browser gleicht Saitenweg deinen Lernstand schon über dein Claude-Konto ab. Den Stand aus der Android-App holst du mit dem Übertragungscode in den Einstellungen.</p></div>`:HM.an&&!AG.an()?`<div class="wrap">${topBar('Geräte abgleichen')}<div class="note" style="margin-top:0"><b>Läuft von selbst</b><br><span data-ag>${esc(agStatus())}</span></div><div class="row"><button class="btn p" data-act="hmj">Jetzt abgleichen</button></div><p style="margin-top:22px">Übungstage, Kurs, Lektionen, Sterne, eigene Lieder und Wünsche sind auf allen Geräten gleich. Abgeglichen wird, sobald du zu Hause oder mit Tailscale verbunden bist.</p><p>Auf jedem Gerät getrennt bleiben Mikrofon-Einstellung, Erinnerung und Darstellung.</p></div>`:AG.an()?`<div class="wrap">${topBar('Geräte abgleichen')}<div class="note" style="margin-top:0"><b>Verbunden mit ${esc(AG.z.l)}/${AG.repo}</b><br><span data-ag>${esc(agStatus())}</span></div><div class="row"><button class="btn p" data-act="agj">Jetzt abgleichen</button><button class="btn" data-act="agx">Verbindung trennen</button></div><p style="margin-top:22px">Abgeglichen werden Übungstage, Kurs, Lektionen, Sterne, eigene Lieder, Wünsche und Trainerdaten. Das passiert beim Öffnen und kurz nach dem Üben.</p><p>Auf jedem Gerät getrennt bleiben Mikrofon-Einstellung, Erinnerung und Darstellung. Tonaufnahmen zu importierten Liedern bleiben auf dem Gerät, auf dem du sie importiert hast.</p>${AG.z.fc?`<h2 style="margin:26px 0 10px">Neuen Schlüssel eintragen</h2><div class="row" style="margin-bottom:14px">${agLink(AGTOK,'Schlüssel erstellen')}</div>${agEin()}`:''}</div>`:
`<div class="wrap">${topBar('Geräte abgleichen')}<p>Dein Lernstand liegt dann in deinem eigenen, privaten GitHub-Bereich. Einmal einrichten, danach läuft es von selbst.</p><ol class="steps" style="margin:20px 0"><li><div><b>Privaten Speicher anlegen</b><br>Nur beim ersten Gerät. Prüfe, dass „Private“ ausgewählt ist, dann unten auf „Create repository“.<div style="margin-top:10px">${agLink(AGNEU,'Speicher anlegen')}</div></div></li><li><div><b>Schlüssel erstellen</b><br>Bei „Repository access“ wähle <b>„Only select repositories“</b> und dann <b>${AG.repo}</b>. Unten auf „Generate token“ tippen und den Schlüssel kopieren.<div style="margin-top:10px">${agLink(AGTOK,'Schlüssel erstellen')}</div></div></li><li><div style="flex:1"><b>Hier einfügen</b><div style="margin-top:10px">${agEin()}</div></div></li></ol><div class="note">Der Schlüssel bleibt auf diesem Gerät. Gib ihn nicht weiter und erstelle für jedes Gerät einen eigenen. Er gilt ein Jahr, danach erinnert dich die App.</div></div>`;
ACT.agv=async()=>{const i=$('#agt'),t=i.value.trim(),m=$('#agm'),b=$('#agb');const s=x=>{if(m.isConnected){m.textContent=x;m.style.color='var(--hot)'}};if(/^gh[a-z]_/.test(t))return s('Das ist ein Schlüssel für dein ganzes Konto. Erstelle bitte einen über den Knopf in Schritt 2.');if(!/^github_pat_\w{20,}$/.test(t))return s('Das ist kein vollständiger Schlüssel. Er beginnt mit github_pat_');b.disabled=true;m.style.color='';m.textContent='Ich prüfe die Verbindung …';const vor=AG.z;
 try{const u=await agRuf('/user',{},t);AG.z={t,l:u.login};await agPrivat();AG.sichere();i.value='';i.blur();if(!S.ready){S.ready=true}await abgleich(true);if(AG.z.f)throw new AgFehler(AG.z.fc,AG.z.f);if(cur.v==='abgleich')render();confetti()}
 catch(e){AG.z=vor;AG.geprueft=false;AG.sichere();s(e.message==='Keine Verbindung. Der Abgleich wird nachgeholt.'?'Keine Verbindung zu GitHub. Bist du online?':e.c===401?'GitHub kennt diesen Schlüssel nicht. Ist er vollständig kopiert?':e.message);b.disabled=false}};
ACT.hmj=()=>{heimAbgleich(true).then(()=>{if(cur.v==='abgleich')render()})};
ACT.agj=()=>{abgleich(true).then(()=>{if(cur.v==='abgleich')render()})};
ACT.agx=(a,t)=>{if(!t.dataset.s){t.dataset.s=1;t.textContent='Wirklich trennen?';return}AG.z=null;AG.geprueft=false;AG.sichere();clearTimeout(AG.tm);render();toast('Getrennt. Dein Lernstand bleibt auf diesem Gerät.')};
{const e0=V.einstellungen,i0=e0.init;V.einstellungen=()=>window.claude&&!NATIVE?e0():e0().replace('<h2 style="margin-top:28px">Fortschritt übertragen</h2>',()=>`<h2 style="margin-top:28px">Geräte abgleichen</h2><div class="list" style="margin-top:6px"><button data-go="abgleich"><span class="grow"><b>${AG.an()||HM.an?'Automatischer Abgleich ist an':'Automatisch abgleichen'}</b><small data-ag>${esc(agStatus())}</small></span><span class="dim">${IC.go}</span></button></div><h2 style="margin-top:28px">Fortschritt übertragen</h2>`);V.einstellungen.init=i0}
/* ---- Ablauf ---- */
if(!window.claude||NATIVE){setTimeout(agAlle,HM.kann&&!S.ready?300:1500);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-Math.max(AG.zuletzt,HM.zuletzt)>15000)setTimeout(agAlle,600);else if(document.hidden){clearTimeout(AG.tm);if(agOffen())abgleich();if(hmOffen())heimAbgleich()}});
 addEventListener('online',agAlle);
 // Nachholen, was beim Üben oder ohne Netz liegen blieb
 setInterval(()=>{if(!document.hidden&&AG.an()&&!AG.z.fc&&(agOffen()&&Date.now()-AG.zuletzt>20000||Date.now()-AG.zuletzt>300000))abgleich();if(!document.hidden&&HM.kann&&(hmOffen()&&Date.now()-HM.zuletzt>20000||Date.now()-HM.zuletzt>60000))heimAbgleich()},15000)}
