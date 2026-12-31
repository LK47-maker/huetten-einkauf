/* ========== Kronensplitter: Spieler, Figuren freischalten, Beute, Sterben, Blätter ==========
   Ersetzt heim.js, held.js, aktiv.js und die Ausrüstung aus Crownless. Burgbau und Heer gibt es hier nicht. */
let D=null,AUSW=null,BLATT='',PROBE=null,ohne={};const BAU={d:null,alt:null,fx:0,fz:0,ok:''},AKT_H=0,AKT_F=0;
const gebL=()=>3,gebN=()=>0,lager=()=>0,nahG_=()=>null;
function heimTakt(){}function heimHud(){}function heimTags(){}function geistMalen(){}function bauAb(){}function bauHin(){}function bauJa(){}function nav(){}function waehleBei(){}function nahGebaeude(){}function picSuch(){}function garnison(){}function einquartieren(){}function zugFuellen(){}function draussen_(){}
const tauschListe=()=>[],heldReihe=()=>[],aktHelden=()=>[],aktFz=()=>[],anS=()=>0,meineKraft=()=>1;
const zahl=n=>{n=Math.floor(n);return n>=1e5?Math.round(n/1000)+'k':n.toString().replace(/\B(?=(\d{3})+$)/g,'\u202f')};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const SPL='<svg class="spl" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0l4 6-4 10L4 6z" fill="#ffd23a"/><path d="M8 0l4 6H8z" fill="#fff0a8"/><path d="M8 0v6H4z" fill="#ffe27a"/><path d="M8 6v10L4 6z" fill="#e0a21c"/></svg>';

/* ---------- Die Figuren: Reihenfolge zum Freischalten ---------- */
Object.assign(HELD,{robo:{n:'Laserkarabiner',t:'',slot:'gewehr',hp:.9,spd:5.8},schwer:{n:'Schnellfeuerkanone',t:'',slot:'mgfeuer',hp:1.7,spd:4.4}});
SP.mgfeuer={n:'Dauerfeuer',t:'Halten feuert die Schnellfeuerkanone aus der Hüfte, nach 80 Schuss kommt eine neue Trommel',cd:0,rng:0,hold:1};IC.mgfeuer=IC.gatling;
HOLD.mgfeuer={on:(...a)=>HOLD.gewehr.on(...a),off(){},upd(C,T,dt,s){const u=C.u;HOLD.gewehr.upd(C,T,dt,s);if(u.an&&u.an.n==='g_schuss'){u.an.n='m_schuss';u.clip(null,'m_schuss')}}};
/* Zahl = so viele aus der Gruppe davor muss man haben, um hier mit Splittern zu kaufen. Besiegen geht immer */
const GRP=[['ritter','Ritter','#4f8bff',0],['soldaten','Soldaten','#8fb04a',2],['zauber','Zauberwesen','#a873ff',2],['super','Superhelden','#ffb52e',3],['monster','Monster','#6fd83a',3],['zukunft','Zukunft','#2ed8ee',2],['titanen','Titanen','#ff6a3c',3]];
const FIG=[
  {g:'ritter',k:'schwert',sl:['hieb','block','wirbel','messer'],p:0},{g:'ritter',k:'spiess',sl:['hieb','wirbel','messer','welle'],p:40},{g:'ritter',k:'bogen',sl:['bogen','hagel','brand','wind'],p:60},{g:'ritter',k:'ritter',sl:['hieb','block','wirbel','welle'],p:90},
  {g:'soldaten',k:'gewehr',sl:['dauer','granate','heil','luft'],p:140},{g:'soldaten',k:'pzf',sl:['rohr','werfer','granate','schild'],p:180},{g:'soldaten',k:'scharf',sl:['einzel','tarn','granate','heil'],p:220},
  ...[['distel_',0],['magier',260],['hexe',300],['meer',320],['medusa',340],['golem',360],['feuer',380],['schatten',400],['teufel',440],['phoenix',460],['drache',520]].filter(e=>BE[e[0]]).map(([k,p])=>({g:'zauber',k,p})),
  ...[['komet',420],['distel',440],['prisma',460],['sand',480],['puppe',500],['voltara',520],['titanus',540],['firn',560],['donner',600],['gravion',640]].map(([k,p])=>({g:'super',k,p})),
  ...MONSTER.K.KEYS.map((k,i)=>({g:'monster',k,p:560+i*40})),
  {g:'zukunft',k:'robo',sl:['gewehr','granate','emp','schild'],p:600},{g:'zukunft',k:'schwer',sl:['mgfeuer','werfer','emp','schild'],p:720},{g:'zukunft',k:'sniper',sl:['rail','tarn','drohnen','werfer'],p:760},{g:'zukunft',k:'jet',sl:['gewehr','granate','werfer','orbital'],t:'Fliegt mit dem Rucksack über Mauern und feuert von oben.',p:820},
  {g:'titanen',k:'ronin',p:1000},{g:'titanen',k:'jaeger',p:1100},{g:'titanen',k:'atlas',p:1200},{g:'titanen',k:'cydra',p:1300}];
const FNR={};FIG.forEach((f,i)=>{FNR[f.k]=i;f.i=i;f.w=BE[f.k]&&!ART[f.k]?BE[f.k]:BE[f.k]&&f.g!=='ritter'&&f.g!=='soldaten'&&f.g!=='zukunft'?BE[f.k]:null;f.n=f.w?f.w.n:ART[f.k].n;f.gi=GRP.findIndex(g=>g[0]===f.g);f.t=f.t||(f.w?f.w.t:(TD[f.k]||{}).t)||'';f.sl=f.sl||f.w.slots});
const hatN=g=>FIG.filter(f=>f.gi===g&&D.frei[f.k]).length,grpOffen=g=>g===0||hatN(g-1)>=GRP[g][3]&&grpOffen(g-1),frei=k=>!!D.frei[k];
/* Wo wohnt eine Figur als Boss? Verstecke, Nester, Absturzstellen */
const BOSSORT={};for(const o of[VERSTO,TITORT])for(const k in o)BOSSORT[o[k]]=k;for(const k in NESTER)BOSSORT[NESTER[k]]=BOSSORT[NESTER[k]]||k;

/* ---------- Spielstand je Spieler ---------- */
let SKEY='kronensplitter-1-0';
let neuerStand=()=>({v:1,neu:1,fig:'schwert',frei:{schwert:1},bank:0,bei:0,xp:{},weg:0,rang:0,kills:0,pk:0,boss:{},st:0,bund:[true,true,true],t:Date.now(),mood:'ow',
  ow:{wv:2,entd:{[HEIM.join()]:1},leer:{},tr:{},q:[],an:{},verw:{},pos:null,wp:null,tag:.36,dorf:{},ar:0,inv:[]},
  burg:1,mauer:2,geb:[],tr:{},held:{},q:{},krieg:[],welle:0,res:{g:0,s:0,e:0,k:0},ch:{l:1,xp:0,w:'schwert',at:{kraft:0,leben:0,tempo:0,magie:0},vz:{},wa:{},sl:[]}});
let NACHF=[];function ladeStand(nr){SKEY='kronensplitter-1-'+nr;let d=null;try{d=JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){}const n=neuerStand();D=d&&d.v===1?{...n,...d,ow:{...n.ow,...d.ow},ch:n.ch,krieg:[],held:{},tr:{},q:{}}:n;for(const k in D.frei)if(FNR[k]===undefined){/* Figur gibt es nicht mehr: Preis zurück */D.bank+={reiter:120,soldat:650,klinge:680,biker:860}[k]||0;delete D.frei[k]}/* Schon besiegt, aber früher wegen der Gruppe nur ein Siegel bekommen: jetzt nachreichen */NACHF=[...new Set([...Object.keys(D.siegel||{}),...Object.keys(D.boss)])].filter(k=>FNR[k]!==undefined&&!D.frei[k]);for(const k of NACHF)D.frei[k]=1;delete D.siegel;if(!D.xp||typeof D.xp!=='object')D.xp={};D.weg=+D.weg||0;if(Array.isArray(D.zul))D.zul=D.zul.filter(k=>D.frei[k]);D.frei.schwert=1;if(!D.frei[D.fig])D.fig='schwert';if(!Array.isArray(D.bund)||D.bund.length!==3)D.bund=[true,true,true];KO.bund=D.bund.slice();rangRechne()}
let spT=0;function speichern(w){if(!D||!P1&&!w)return;if(OW.feld&&!OW.reist&&!OW.gruft&&P1&&P1.alive)D.ow.pos=[OW.i,OW.j,Math.round(P1.p.x),Math.round(P1.p.z)];const n=performance.now();if(!w&&n-spT<4000)return;spT=n;D.t=Date.now();try{localStorage.setItem(SKEY,JSON.stringify(D))}catch(e){}try{localStorage.setItem('kronensplitter-opt',JSON.stringify({q:S.q,snd:S.snd,emp:S.emp,lvl:S.lvl}))}catch(e){}}
try{const o=JSON.parse(localStorage.getItem('kronensplitter-opt')||'{}');if(['auto','hoch','mittel','niedrig'].includes(o.q))S.q=o.q;if(typeof o.snd==='boolean')S.snd=SND.on=o.snd;if(o.emp>0&&o.emp<3)S.emp=o.emp;if([0,1,2].includes(o.lvl))S.lvl=o.lvl}catch(e){}
function rangRechne(){let r=0;for(let g=1;g<GRP.length;g++)if(grpOffen(g))r=g;const neu=r>D.rang;D.rang=r;D.ch.l=1+r*2+Math.min(3,Object.keys(D.frei).length/6|0);return neu}

/* ---------- Figur hinstellen und wechseln ---------- */
function figur(k,x,z,h){const f=FIG[FNR[k]];let u;KO.still++;try{if(f.w){u=heldHin(k,S.team,x,z,3);u.ct.k=1.15;u.wct=u.ct;freeUp(u)}else{const l=1+Math.min(4,f.gi===0?D.rang*.6:D.rang*.4);u=neuHeld(k,x,z,h,{hp:520+D.rang*40,dmg:1.4+D.rang*.08,spd:1,lv:2});u.sl=f.sl;u.kl=k;u.st={k:0};u.ct={team:S.team,by:u,k:1.25};u.wct={team:S.team,by:u,wf:null,wl:0}}}finally{KO.still--}
  u.sl=f.sl||u.D.slots;u.kl=k;u.name=SPIELER[NETZ.nr]?SPIELER[NETZ.nr].n:'Du';u.bot=null;u.mein=1;u.ich=1;u.h=u.yawT=h;return u}
neuIch=function(x,z,h){const u=figur(D.fig,x,z,h);u.schutz=2;ICH=u;return u};
/* Wird die Figur gerade geschleudert oder festgehalten? Bei Menschen steht das in .b, bei allen anderen sind .b die Gelenke und der Körper heißt .kb */
const fliegtWeg=u=>u.art==='mann'?!!u.b:!!(u.kb&&u.kb.held);
let wechT=0;function wechsle(k){if(!frei(k)||!P1||laedt||OW.reist)return;if(k===D.fig)return;if(!P1.alive||fliegtWeg(P1)||P1.asche>0||P1.liegt>0||P1.klet||P1.steig){toast('Gerade nicht',1);return}if(time<wechT){toast('Noch '+Math.ceil(wechT-time)+' s',1);return}const o=P1,q=o.hp/o.max,ross=!!(o.A&&o.A.ross&&!ART[o.typ].ross),p=o.p.clone(),h=AU.y,m=MANA.v/MANA.max;loslassen();if(o.drin)aussteigen(o);P1=null;weg(o);D.fig=k;const u=neuIch(p.x,p.z,h);u.p.y=Math.max(p.y,surfH(p.x,p.z));freeUp(u);u.hp=Math.max(1,u.max*q);u.schutz=.6;P1=null;PF=null;uebernimm(u,true);AU.y=h;OW.auf=false;if(ross&&u.art==='mann'&&!u.A.ross&&!OW.gruft)reiten(true,1);manaNeu();MANA.v=MANA.max*Math.max(.25,m);wechT=time+(OW.kampf?6:1.5);raster();const c=lin(GRP[FIG[FNR[k]].gi][2]).toArray().map(v=>v*1.8);ring(u.p,c,6,.6);SND.ton(420,840,.18,.07);toast(KLN(k),1.2);D.zul=[k,...(D.zul||[]).filter(e=>e!==k)].slice(0,5);if(BK.an&&BK.u&&BK.art==='gegen')bossLeben(u);speichern(1);leuteHud(1)}
/* Kreuz rechts: durch die zuletzt benutzten Figuren */
function tausch(){const L=FIG.filter(f=>D.frei[f.k]).map(f=>f.k);if(L.length<2){figBlatt();return}const Z=(D.zul||[]).filter(frei),A=Z.length>1?Z:L,i=A.indexOf(D.fig);let n=A[(i+1)%A.length];if(n===D.fig)n=L[(L.indexOf(D.fig)+1)%L.length];wechsle(n)}
/* Wer besiegt ist, gehört dir sofort, auch wenn die Gruppe noch zu ist. Nur fürs Kaufen mit Splittern muss sie offen sein (figKopf) */
function freischalten(k,wie,warte=0){if(D.frei[k]||FNR[k]===undefined)return;const f=FIG[FNR[k]];
  D.frei[k]=1;const neu=rangRechne(),r=D.rang;speichern(1);const m=()=>{gross_({t:f.n,k,s:wie||'Ab jetzt spielbar. Wechseln unter Figuren.'});if(neu)gross_({t:GRP[r][1]+' offen',s:'Neue Gruppe im Figuren-Blatt'})};warte?setTimeout(m,warte):m();pT=0;leuteHud(1)}
/* Große Meldung mit Bild */
let grQ=[],grAn=false;function gross_(o){grQ.push(o);if(!grAn)grossZeig()}
function grossZeig(){const o=grQ.shift(),e=$('gross');if(!o){grAn=false;e.classList.remove('on');return}grAn=true;e.innerHTML=(o.k?`<img alt="" src="${bildVon(o.k)}">`:'')+`<div><b>${esc(o.t)}</b><span>${esc(o.s||'')}</span></div>`;e.classList.add('on');SND.ton(523,784,.18,.08);SND.ton(784,1047,.3,.08,'sine',.16);setTimeout(()=>{e.classList.remove('on');setTimeout(grossZeig,300)},2900)}

/* ---------- Beute: getragene Splitter sind unsicher, gesicherte bleiben ---------- */
const WERTE={goblin:1,skelett:2,skelettb:2,wolf:1,grauwolf:1,baer:4,ork:3,schwert:2,spiess:2,bogen:2,ritter:3,reiter:3,gewehr:3,pzf:4,scharf:4,robo:3,soldat:4,klinge:4,schwer:6,sniper:5,jet:5,biker:5};
const wertG_=o=>{const s=OW.da?OW.da.st:4;if(o.wert)return o.wert;const b=o.art==='panzer'?12:o.art==='wesen'?26:WERTE[o.typ]||2;return Math.round(b*(1+s*.05)*(o.gross_?2:1))};
function nimmB(n,x,z,y){D.bei+=n;if(x!==undefined)for(let i=0;i<Math.min(9,2+n/3);i++){const a=new V3(x+R(-.6,.6),(y??surfH(x,z))+R(.6,1.6),z+R(-.6,.6));beutF.push({a,t:-i*.04})}beuteHud(n)}
const beutF=[];function beutTakt(dt){for(let i=beutF.length-1;i>=0;i--){const q=beutF[i];q.t+=dt*1.7;if(q.t<0)continue;if(q.t>=1||!P1){beutF.splice(i,1);continue}const c=cen(P1,T1),k=q.t*q.t;gl2(lerp(q.a.x,c.x,k),lerp(q.a.y,c.y,k)+Math.sin(q.t*3.14)*1.6,lerp(q.a.z,c.z,k),[6,4.4,.9],.16,.12,[0,0,0])}}
/* Wer nah genug war, bekommt seinen Anteil. Im Bündnis bekommt jeder den vollen Betrag */
function beuteKill(w,k,x,z,boss,y){if(!P1||!P1.alive&&!boss)return;const d=Math.hypot(x-P1.p.x,z-P1.p.z);if(boss){if(d<220){nimmB(w,x,z,y);D.boss[boss]=(D.boss[boss]||0)+1;freischalten(boss,'Besiegt. Ab jetzt gehört die Figur dir.',1200)}return}if(k===NETZ.nr||d<95&&(k<0||freund(k)))nimmB(w,x,z,y)}
let pluT=0,pluN=0;function beuteHud(n){if(n){pluN=pluT>0?pluN+n:n;pluT=1.6;$('spP').textContent='+'+pluN;$('spP').classList.add('on')}$('spB').textContent=zahl(D.bei);$('spS').textContent=zahl(D.bank);$('spl').classList.toggle('voll',D.bei>=60)}
function sichern(wo){if(D.bei<=0)return;const n=D.bei;D.bank+=n;D.bei=0;beuteHud();toast(n+' Splitter gesichert',2.2);SND.ton(660,990,.2,.08);SND.ton(990,1320,.3,.08,'sine',.14);speichern(1);const L=FIG.filter(f=>!D.frei[f.k]&&grpOffen(f.gi)&&D.bank>=f.p);if(L.length)later(2.4,()=>hint('Du kannst jemanden freischalten: '+(inp.pad?'Quadrat-Taste':'Knopf Figuren')+'.',5));pT=0;storyPruef()}
/* Beutel: liegt da, wo jemand gefallen ist. Weltweite Koordinaten, darum unabhängig vom Anker */
const BEUTEL=new Map();
function beutelHin(id,rl,x,z,n,von){if(BEUTEL.size>40)return;BEUTEL.set(id,{id,rl,x,z,n,von,t:performance.now()})}
function beutelTakt(dt){const jetzt=performance.now();for(const[id,b]of BEUTEL){if(jetzt-b.t>6e5){BEUTEL.delete(id);continue}if(b.rl!==realm()||!P1)continue;const x=b.x-X0(),z=b.z-Z0(),d=Math.hypot(x-P1.p.x,z-P1.p.z);if(d<140&&Math.random()<dt*26){const y=surfH(x,z);gl2(x+R(-.5,.5),y+R(0,5),z+R(-.5,.5),b.von===NETZ.nr?[6,4.4,.9]:[6,2.2,5],R(.1,.26),R(.5,1),[0,R(1,3),0])}
    if(d<2.4&&P1.alive&&Math.abs(P1.p.y-surfH(x,z))<5&&!laedt){BEUTEL.delete(id);if(MP())NETZ.sende('bw',[id]);nimmB(b.n,x,z);toast(b.von===NETZ.nr?'Deine Splitter wieder da':b.n+' Splitter von '+SPIELER[b.von].n,2.2)}}}
NETZ.hoer.bag=(p,a)=>{if(typeof a[0]!=='string'||typeof a[1]!=='string'||!zahlOk(a[2],a[3],a[4]))return;beutelHin(a[0].slice(0,20),a[1].slice(0,24),a[2],a[3],clamp(Math.round(a[4]),0,99999),p.nr);if(a[1]===realm())toast(SPIELER[p.nr].n+' ist gefallen und hat '+Math.round(a[4])+' Splitter verloren',3)};
NETZ.hoer.bw=(p,a)=>{BEUTEL.delete(a[0])};

/* ---------- Sterben und Wiederkommen ---------- */
let totT=0,totVon=null;
gefallen=function(o){if(o!==P1&&o!==ICH)return;loslassen();if(P1.fA)aufS_tot(P1);const by=CT.by;totVon=by&&by.nr!==undefined&&!by.gid?by.nr:null;SND.ton(300,70,1,.14,'sawtooth');if(D.bei>0){const id=NETZ.nr+'-'+(Date.now()%1e8),x=Math.round(X0()+o.p.x),z=Math.round(Z0()+o.p.z);beutelHin(id,realm(),x,z,D.bei,NETZ.nr);if(MP())NETZ.sende('bag',[id,realm(),x,z,D.bei]);D.bei=0;beuteHud()}if(totVon!==null&&MP())NETZ.sende('pk',[totVon]);totT=BK.an?7:5;$('tot').classList.add('on');$('totT').textContent=totVon!==null?SPIELER[totVon].n+' hat dich erwischt':'Du bist gefallen';speichern(1)};
NETZ.hoer.pk=(p,a)=>{if(a[0]===NETZ.nr){D.pk++;nimmB(25);toast(SPIELER[p.nr].n+' besiegt!',2)}};
wiederkehr=function(){};
function totTakt(dt){if(!P1||P1.alive||laedt||OW.reist){if(P1&&P1.alive&&totT){totT=0;$('tot').classList.remove('on')}return}if(P1.asche>0)return;totT-=dt;$('totS').textContent=totT>0?'Weiter in '+Math.ceil(totT):'';if(totT>0)return;
  if(BK.an&&BK.gast===undefined&&!orts().some(v=>v.f&1)){totT=99;return/* Niederlage regelt boss.js */}
  if(OW.gruft&&OW.gruft.vk){if(BK.an||orts().length){aufstehen(OW.gruft.start);return}}
  const s=naechster(OW.i,OW.j);totT=99;$('tot').classList.remove('on');reise(s,1)}
function aufstehen([x,z]){totT=0;$('tot').classList.remove('on');const alt=P1;P1=null;weg(alt);const u=neuIch(x,z,0);u.p.y=floorAt(x,z,surfH(x,z)+3);freeUp(u);u.schutz=3;uebernimm(u,true);manaNeu();if(BK.an)bossLeben(u);snapCam();toast('Zurück im Kampf',1.4)}
/* nächster entdeckter Ort mit Rufturm */
const TURMO='HSDF';function naechster(i,j){let b=sektor(...HEIM),bd=1e9;for(const k in D.ow.entd){if(D.ow.entd[k]!==1)continue;const[a,c]=k.split(',').map(Number);if(!TURMO.includes(kartT(a,c)))continue;const d=Math.hypot(a-i,c-j);if(d<bd){bd=d;b=sektor(a,c)}}return b}
/* Erholung: wer eine Weile nichts abbekommt, heilt */
function erholTakt(dt){const u=P1;if(!u||!u.alive)return;if(u.hp<(u.hp0??u.hp)-.01)u.ruhe=7;u.ruhe=(u.ruhe||0)-dt;if(u.ruhe<=0&&!BK.an)u.hp=Math.min(u.max,u.hp+u.max*.04*dt);u.hp0=u.hp}

/* ---------- Bilder ---------- */
const LEERB='data:image/gif;base64,R0lGODlhAQABAAAAACw=';const bildVon=k=>PIC[k]||(PIC[k]=bild(k,S.team));
const bildTag=k=>PIC[k]?`<img alt="" src="${PIC[k]}">`:`<img alt="" data-b="${k}" src="${LEERB}">`;
let bwT=0;function picWarte(){if(laedt||++bwT%2)return;const m=document.querySelector('#blatt img[data-b],#leute img[data-b]');if(!m)return;const k=m.dataset.b;let s;try{s=bildVon(k)}catch(e){s=LEERB}for(const q of document.querySelectorAll(`img[data-b="${k}"]`)){q.src=s;q.removeAttribute('data-b')}}

/* ---------- Blätter ---------- */
function blattAuf(n,titel,html,kopf=''){if(document.pointerLockElement)document.exitPointerLock();BLATT=n;blatt=true;loslassen();$('blatt').dataset.n=n;$('bT').textContent=titel;$('bK').innerHTML=kopf;$('bI').onclick=null;$('bI').innerHTML=html;$('bI').scrollTop=0;$('blatt').classList.add('on')}
function zuBlatt(){if(!BLATT)return;BLATT='';blatt=false;$('bI').onclick=null;$('blatt').classList.remove('on','stick');$('blatt').dataset.n='';tl=performance.now()}
$('bX').onclick=()=>{SND.click();zuBlatt()};$('blatt').addEventListener('pointerdown',e=>{if(e.target===$('blatt'))zuBlatt()});
const seit=o=>o.w?Math.round(o.w.hp*(o.w.big?2.7:2.5)*1.34):Math.round((520+D.rang*40)*HELD[o.k].hp);
let figW='';function figBlatt(k){if(laedt||!D)return;figW=k||figW||D.fig;const sc=BLATT==='fig'?$('bI').scrollTop:-1;
  const H=GRP.map((g,gi)=>{const auf=grpOffen(gi),L=FIG.filter(f=>f.gi===gi);return`<h3 style="color:${g[2]}">${g[1]} <small>${L.filter(f=>D.frei[f.k]).length} von ${L.length}${auf?'':` · öffnet mit ${g[3]} ${GRP[gi-1][1]}`}</small></h3><div class="figg ${auf?'':'gesp'}" style="--f:${g[2]}">${L.map(f=>{const d=D.frei[f.k],bo=BOSSORT[f.k];return`<button data-k="${f.k}" class="${d?'':'nz'} ${f.k===D.fig?'an':''} ${f.k===figW?'wahl':''}">${bildTag(f.k)}<span>${f.n}</span>${d?`<em class="lv">Lv ${lvVon(f.k)}</em>`:`<em>${SPL+f.p}</em>`}</button>`}).join('')}</div>`}).join('');
  blattAuf('fig','Figuren',H,`<div class="figk" id="figk"></div>`);figKopf();if(sc>=0)$('bI').scrollTop=sc;else{const e=$('bI').querySelector('.wahl');if(e)e.scrollIntoView({block:'center'})}
  for(const b of $('bI').querySelectorAll('[data-k]'))b.onclick=()=>{const k=b.dataset.k;if(k===figW&&k!==D.fig){if(D.frei[k]){zuBlatt();wechsle(k)}else if($('fK'))$('fK').click();return}SND.click();figW=k;for(const q of $('bI').querySelectorAll('.wahl'))q.classList.remove('wahl');b.classList.add('wahl');figKopf()}}
function figKopf(){const f=FIG[FNR[figW]],d=D.frei[f.k],auf=grpOffen(f.gi),bo=BOSSORT[f.k],bs=bo&&sektor(...bo.split(',').map(Number)),be=bo&&D.ow.entd[bo];$('figk').innerHTML=`<div class="fb">${bildTag(f.k)}</div><div class="ft"><h4>${f.n}</h4><p>${esc(f.t)}</p>${lvBalken(f.k)}<div class="fs">${f.sl.map(s=>`<i title="${esc(SP[s].n)}">${ico(s)}<u>${SP[s].n}</u></i>`).join('')}</div></div><div class="fa"><span class="fg">${SPL}${zahl(D.bank)} gesichert</span>${d?f.k===D.fig?'<button disabled>Spielst du gerade</button>':'<button class="hot" id="fJ">Wechseln</button>':`<button class="hot ${auf&&D.bank>=f.p?'':'arm'}" id="fK">${auf?SPL+f.p+' Freischalten':'Gruppe noch zu'}</button>${bo?`<small>${be?`${auf?'oder':'Geht trotzdem:'} besiegen: <button id="fZ" class="klz">${bs.typ==='V'?'Versteck':'Boss'} zeigen</button>`:(auf?'oder ':'Geht trotzdem: ')+(bs.typ==='V'?'im geheimen Versteck besiegen':'als Boss besiegen')}</small>`:''}`}</div>`;
  if($('fJ'))$('fJ').onclick=()=>{SND.click();zuBlatt();wechsle(f.k)};if($('fZ'))$('fZ').onclick=()=>{SND.click();D.ow.wp=bo.split(',').map(Number);KV.zeig=bo;bKarte()};
  if($('fK'))$('fK').onclick=()=>{if(!auf){toast(`Erst ${GRP[f.gi][3]} aus ${GRP[f.gi-1][1]} freischalten${bo?' oder den Boss besiegen':''}`,2.6);SND.ton(200,170,.07,.04);return}if(D.bank<f.p){toast('Dir fehlen '+(f.p-D.bank)+' gesicherte Splitter',2.2);SND.ton(200,170,.07,.04);return}D.bank-=f.p;beuteHud();freischalten(f.k,'Freigeschaltet. Tippe auf Wechseln.');figBlatt(f.k);storyPruef()}}

/* ---------- Mitspieler-Leiste und Blatt ---------- */
let ltT=0;const LTX={sucht:'Suche Verbindung …',wartet:'Online, warte auf Freunde',direkt:'Direkt verbunden',vermittelt:'Verbunden über Vermittler',aus:'Offline',allein:'Allein unterwegs'};
function leuteHud(jetzt){const e=$('leute');if(!e||!D)return;if(!jetzt&&(ltT-=.016)>0)return;ltT=.4;const L=SPIELER.map((s,nr)=>{if(nr===NETZ.nr)return'';const v=KO.av.get(nr),da=NETZ.leute.has(nr);if(!da)return'';const d=v&&v.zeit?wegZu_(v):null,q=v?clamp(v.hp/v.max,0,1):1;return`<div class="lt_p ${freund(nr)?'':'fd'}" style="--f:${s.f}"><b>${s.n}</b><i><s style="width:${((v&&v.f&1)?q*100:0).toFixed(0)}%"></s></i><span>${!v?'…':v.lad?'lädt':v.f&1?(d===null?'':d===-1?'im Versteck':mT(d)):'gefallen'}</span></div>`}).join('');const h=L||`<div class="lt_p st"><span>${LTX[NETZ.stat]||''}</span></div>`;if(e._h!==h){e._h=h;e.innerHTML=h}}
const wegZu_=v=>v.rl===realm()?Math.hypot(v.x-X0()-P1.p.x,v.z-Z0()-P1.p.z):v.rl==='w'&&OW.gruft?-1:v.rl!=='w'?-1:null;
function leuteBlatt(){const z=SPIELER.map((s,nr)=>{if(nr===NETZ.nr)return`<div class="lz" style="--f:${s.f}"><div><b>${s.n}</b><span>Du · Rang ${GRP[D.rang][1]} · ${Object.keys(D.frei).length} Figuren<br>${FIG[FNR[D.fig]].n} Level ${lvVon(D.fig)} · ${(D.weg/1000).toFixed(1).replace('.',',')} km unterwegs</span></div></div>`;const v=KO.av.get(nr),da=NETZ.leute.has(nr),p=NETZ.leute.get(nr);return`<div class="lz ${da?'':'aus'}" style="--f:${s.f}"><div><b>${s.n}</b><span>${da?v?`${FIG[v.fig].n} Level ${v.lv||1} · Rang ${GRP[clamp(v.rg,0,6)][1]} · ${v.an} Figuren<br>trägt ${zahl(v.bei)} Splitter · ${p.r?'direkte Leitung':'über Vermittler'}`:'verbindet …':'nicht da'}</span></div>${da&&v?`<div class="lb"><button class="${KO.bund[nr]!==false?'hot':''}" data-b="${nr}">${KO.bund[nr]!==false?KO.ihr[nr]?'Verbündet':'Wartet auf '+s.n:'Gegner'}</button><button data-r="${nr}" ${v.rl==='w'&&!v.lad&&!OW.gruft&&!OW.kampf&&P1&&P1.alive?'':'disabled'}>Zu ${s.n}</button></div>`:''}</div>`}).join('');
  blattAuf('leute','Mitspieler',`<p class="lt_">${LTX[NETZ.stat]||''}. Verbündete können sich nicht verletzen und bekommen beide die volle Beute. Tippe auf „Verbündet“, um das Bündnis zu kündigen. Vier Sekunden später gilt es.</p>${z}${NETZ.imArtefakt()?`<h3>Ihr seid in „${esc(RAUM)}“</h3><p class="kl">Hier im Artefakt siehst du alle, die es gleichzeitig im selben Raum offen haben, bei Claude angemeldet sind und von dir als Mitwirkende eingeladen wurden. Ohne Anmeldung geht es über den Link auf GitHub: <a href="https://lk47-maker.github.io/huetten-einkauf/" target="_blank" rel="noopener">lk47-maker.github.io/huetten-einkauf</a></p>`:`<h3>Ihr seid in „${esc(RAUM)}“</h3><p class="kl">Wer mitspielen will, nimmt denselben Raum. Bis zu drei Leute passen hinein.</p>`}<div class="br">${NETZ.imArtefakt()?'':'<button id="lEin">Freunde einladen</button>'}<button id="lRau">Raum wechseln</button></div>`);if($('lEin'))$('lEin').onclick=()=>{SND.click();raumTeilen(t=>toast(t,1.8))};$('lRau').onclick=()=>$('mTit').click();for(const b of $('bI').querySelectorAll('[data-b]'))b.onclick=()=>{SND.click();const n=+b.dataset.b;bundSetz(n,KO.bund[n]===false);leuteBlatt()};for(const b of $('bI').querySelectorAll('[data-r]'))b.onclick=()=>{SND.click();zuFreund(+b.dataset.r)}}
function zuFreund(nr){const v=KO.av.get(nr);if(!v||v.rl!=='w'||OW.gruft)return;zuBlatt();const i=Math.floor((v.nx+200)/SG),j=Math.floor((v.nz+200)/SG);let x=v.nx-i*SG,z=v.nz-j*SG;const w=R(0,TAU);x=clamp(x+Math.sin(w)*7,-190,190);z=clamp(z+Math.cos(w)*7,-190,190);weltHin(i,j,x,z,{titel:'Auf dem Weg zu '+SPIELER[nr].n,h:0})}
/* „Hierher!“ */
function ruf_(){if(!P1)return;zielen();const p=aimT.p,x=Math.round(X0()+p.x),z=Math.round(Z0()+p.z);PING.push({x,z,rl:realm(),nr:NETZ.nr,t:time+9});SND.ton(880,1320,.16,.09);if(MP())NETZ.sende('ping',[realm(),x,z]);toast('Markiert',1)}
const PING=[];NETZ.hoer.ping=(p,a)=>{if(typeof a[0]!=='string'||!zahlOk(a[1],a[2]))return;PING.push({rl:a[0],x:a[1],z:a[2],nr:p.nr,t:time+9});if(PING.length>9)PING.shift();SND.ton(880,1320,.16,.1);SND.ton(880,1320,.16,.1,'sine',.2);if(a[0]===realm())toast(SPIELER[p.nr].n+': Hierher!',1.6)};

