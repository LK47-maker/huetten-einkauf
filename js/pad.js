/* ========== PS5-Controller und andere Gamepads (aus „Quellensturm“) ========== */
/* ---------- PS5-Controller (Gamepad-Schnittstelle) ----------
   padPoll() läuft einmal je Bild, auch in Auswahl und Menü. steuern() holt sich die Sticks aus GP. */
const PKN=['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3','Kreuz ↑','Kreuz ↓','Kreuz ←','Kreuz →','PS','Touchpad'];
const PAKT=[['s1','Fertigkeit 1'],['aim','Genau zielen'],['s2','Fertigkeit 2'],['s3','Fertigkeit 3'],['s4','Fertigkeit 4'],['up','Springen, steigen'],['dn','Sinken, landen'],['run','Rennen'],['pferd','Pferd oder Motorrad'],['lock','Ziel erfassen'],['tausch','Figur wechseln'],['cam','Kameraabstand'],['gott','Figuren ansehen'],['fz','Öffnen, reden, Rufturm'],['hud','Hierher! (Markierung)'],['karte','Karte auf und zu'],['leg','Belegung zeigen'],['menu','Menü']];
const PB0={s1:7,aim:6,s2:5,s3:4,s4:1,up:0,dn:13,run:10,pferd:11,lock:11,tausch:15,cam:14,gott:2,fz:3,hud:12,karte:17,leg:8,menu:9};
const PPR={std:{n:'Standard',t:'R2 schlägt oder feuert, L2 zielt, der Rest auf R1, L1 und ○',b:PB0},
  schulter:{n:'Schulter',t:'R1 schlägt oder feuert, L1 zielt, der Rest auf R2, L2 und ○',b:{...PB0,s1:5,aim:4,s2:7,s3:6}},
  left:{n:'Linkshänder',t:'Sticks getauscht: rechts laufen, links umsehen',b:{...PB0,run:11,pferd:10,lock:10},sw:true}};
const PDEF=()=>({pre:'std',b:{...PB0},sw:false,sx:100,sy:100,dz:12,vs:100,inv:false,ass:true,hud:0,seen:false});
let PK=PDEF();try{const s=JSON.parse(localStorage.getItem('kronensplitter-pad')||'null');if(s&&s.b){PK=Object.assign(PDEF(),s);const alt=s.b.karte===undefined;PK.b={...PB0,...s.b};
  /* Alte Stände: Belegung lag auf dem Touchpad, dort ist jetzt die Karte */if(alt){if(s.b.leg===17)PK.b.leg=Object.values(s.b).includes(8)?15:8;else if(Object.values(s.b).includes(17))PK.b.karte=8}
  /* Neue Tasten: Reittier teilt sich die Taste mit dem Zielen, der Wechsel nimmt Kreuz rechts oder die nächste freie */if(s.b.pferd===undefined)PK.b.pferd=PK.b.lock;if(s.b.tausch===undefined){const V=Object.entries(PK.b).filter(e=>e[0]!=='tausch').map(e=>e[1]);PK.b.tausch=[15,8,17,14,13].find(i=>!V.includes(i))??16}
  if(alt||s.b.tausch===undefined){try{localStorage.setItem('kronensplitter-pad',JSON.stringify(PK))}catch(e){}}}}catch(e){}
const pkSave=()=>{try{localStorage.setItem('kronensplitter-pad',JSON.stringify(PK))}catch(e){}};
const GP={g:null,idx:-1,prev:{},cur:{},da:false,zu:false,block:false,cap:null,x:0,y:0,ax:0,ay:0,up:0,run:false,sp:[0,0,0,0],lock:null,flick:false,gk:null,el:null,sig:'',nav:'',nd:'',nt:0,nn:0,used:0,vt:0,at:0,rE:0,rS:0,wl:null,kn:0,zT:-1e9};

/* Knopfzeichen wie auf dem Controller */
const PSY=[['#7db4ff','M4 4l10 10M14 4L4 14'],['#ff7a72','M9 3.200a5.800 5.800 0 1 0 .01 0z'],['#f09ad6','M4 4h10v10H4z'],['#4fe0a4','M9 3.200L15 14H3z']],PPF=['M9 15V4M4.500 8.500L9 4l4.500 4.500','M9 3v11M4.500 9.500L9 14l4.500-4.500','M15 9H4M8.500 4.500L4 9l4.500 4.500','M3 9h11M9.500 4.500L14 9l-4.500 4.500'];
const gl=n=>n<4?`<i class="gl r"><svg viewBox="0 0 18 18"><path d="${PSY[n][1]}" style="stroke:${PSY[n][0]}"/></svg></i>`:n>11&&n<16?`<i class="gl"><svg viewBox="0 0 18 18"><path d="${PPF[n-12]}"/></svg></i>`:`<i class="gl">${PKN[n]||'Knopf '+n}</i>`;
/* Die Klickfläche kommt nicht auf jedem Gerät als Knopf an (Android macht daraus eine Maus). Solange die Karte dort liegt,
   öffnet deshalb auch der Knopf der Belegung sie: kurz drücken Karte, halten Belegung */
const kaKurz=()=>PK.b.karte===17||PK.b.karte===PK.b.leg,kaTP=()=>!!GP.g&&GP.g.buttons.length>17,kaZu=ed=>ed(PK.b.karte)||kaKurz()&&ed(PK.b.leg);
const gla=k=>k==='karte'&&PK.b.karte===17?gl(PK.b.leg)+(kaTP()?gl(17):''):gl(PK.b[k]),stk=l=>`<i class="gl">${(l==='l')!==PK.sw?'L':'R'}-Stick</i>`;

/* Rohe DualSense-Meldung (ohne „standard“) geradeziehen */
function padNorm(g){if(g.mapping==='standard'||g.axes.length<6||g.buttons.length<13||/Android/i.test(navigator.userAgent)||!/054c|dualsense|dualshock|wireless controller/i.test(g.id))return g;
  const M=[1,2,0,3,4,5,6,7,8,9,10,11,-1,-1,-1,-1,12,13],h=g.axes[9],d=h===undefined||h>1.1?-1:Math.round((h+1)*3.5),D=[d===7||d===0||d===1,d>=3&&d<=5,d>=5&&d<=7,d>=1&&d<=3];
  return{index:g.index,id:g.id,mapping:'standard',buttons:M.map((m,i)=>m<0?{pressed:D[i-12],value:+D[i-12]}:g.buttons[m]||{pressed:false,value:0}),axes:[g.axes[0],g.axes[1],g.axes[2],g.axes[5]],vibrationActuator:g.vibrationActuator}}
const padWert=n=>{const b=GP.g&&GP.g.buttons[n];return!!b&&(b.pressed||b.value>.3)},padIrg=()=>GP.g.buttons.some(b=>b.pressed||b.value>.3);
function padStick(i){const a=GP.g.axes,x=a[i]||0,y=a[i+1]||0,l=Math.hypot(x,y),d=PK.dz/100;if(l<d)return[0,0];const k=Math.min(1,(l-d)/(.96-d))/l;return[x*k,y*k]}

/* Vibration */
function rumble(s,w,ms){const a=GP.g&&GP.g.vibrationActuator,n=performance.now(),k=PK.vs/100;if(!inp.pad||!k||!a||!a.playEffect||(n<GP.rE&&s+w<GP.rS))return;GP.rE=n+ms;GP.rS=s+w;try{const p=a.playEffect('dual-rumble',{startDelay:0,duration:ms,weakMagnitude:clamp(w*k,0,1),strongMagnitude:clamp(s*k,0,1)});if(p&&p.catch)p.catch(()=>{})}catch(e){}}
const RUM={heil:[.2,.6,260],tele:[.3,.5,140],arkan:[.15,.6,160],welle:[.9,.6,220],blink:[.2,.7,90],schild:[.2,.5,250],blitz:[.7,.9,130],kette:[.4,1,220],sturm:[.5,.4,350],wind:[.3,.7,300],feuerball:[.6,.4,140],tornado:[.5,.6,450],meteor:[.9,.5,450],flut:[.7,.5,500],geysir:[.7,.5,250],eis:[.2,.9,200],fels:[.8,.3,220],spalte:[.9,.4,320],beben:[1,.7,800],satz:[.5,.4,160],loch:[.8,.8,600],ruf:[.6,.6,300],rufd:[.6,.6,350]};
const rumSp=id=>{const r=RUM[id];if(r)rumble(...r)};

/* Umschalten zwischen Touch und Controller */
const navTaste=()=>{$('nS').innerHTML=gla('menu')+'Auswahl'};
function padUI(on){navTaste();on=on&&GP.da;const ch=inp.pad!==on;inp.pad=on;const B=document.body.classList;B.toggle('pad',on);B.toggle('hk',on&&PK.hud===1);B.toggle('ha',on&&PK.hud===2);if(!on){$('pl').classList.remove('on');GP.run=false;if(GP.el)fokus(null)}else if(ch&&document.activeElement)document.activeElement.blur();if(ch){if(P1)mkSlots();roBild();wach(on);if(on&&!wahl&&P1)padTipp()}}
async function wach(on){try{if(on&&!GP.wl&&navigator.wakeLock){GP.wl=1;const w=GP.wl=await navigator.wakeLock.request('screen');w.addEventListener('release',()=>GP.wl=null)}else if(!on&&GP.wl&&GP.wl.release)await GP.wl.release()}catch(e){GP.wl=null}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&inp.pad)wach(true)});
const stumm=()=>S.snd&&(!SND.ac||SND.ac.state==='suspended');
addEventListener('pointerdown',e=>{const s=stumm();if(s&&SND.ac)SND.ac.resume().catch(()=>{});if(inp.pad&&!s&&e.pointerType!=='mouse'&&!padOben()&&performance.now()-GP.used>900){padLos();padUI(false)}},{capture:true});

/* Android: ein Klick auf die Klickfläche kommt als Mausklick. Mit Controller in der Hand heißt das Karte auf oder zu, nicht zuschlagen */
let tpT=-1e9;for(const t of['pointerdown','mousedown','click'])addEventListener(t,e=>{const n=performance.now();if(t!=='pointerdown'){if(n-tpT<600){e.preventDefault();e.stopImmediatePropagation()}return}
  if(e.pointerType!=='mouse'||!inp.pad||!/Android/i.test(navigator.userAgent)||PK.b.karte!==17||kaTP()||laedt||!P1)return;const o=padOben();if(o&&!(o==='blatt'&&BLATT==='karte'))return;
  e.preventDefault();e.stopImmediatePropagation();tpT=n;padLos();SND.init();SND.click();if(o)zuBlatt();else{$('pl').classList.remove('on');bauAb();bKarte()}},{capture:true});

/* Hinweise und Belegung */
function hintH(h,s=6){$('hint').innerHTML=h;$('hint').classList.add('on');htT=s}
function padTipp(){const F=P1.D.fly;hintH(`${stk('l')} ${F?'fliegen':'bewegen'} · ${stk('r')} umsehen · ${gla('s1')} ${slotN(0)}<br>${gla('fz')} öffnen · ${gla('gott')} Figuren · ${gla('tausch')} wechseln · ${gla('pferd')} Pferd<br>${gla('hud')} Hierher! · ${gla('karte')} Karte · ${gla('menu')} Menü`,9)}
function drawLeg(){const F=P1.D.fly,z=(g,t)=>`<p><span>${g}</span>${t}</p>`,a=(k,t)=>z(gla(k),t);$('pl').innerHTML=`<h2>${KLN(P1.kl)}</h2><div>`+z(stk('l'),F?'Fliegen':'Bewegen')+z(stk('r'),'Umsehen')+slots().map((k,i)=>a('s'+(i+1),slotN(i)+(SP[k].hold?' (halten)':''))).join('')+a('aim','Genau zielen')+a('up',F?'Steigen':'Springen')+(F?a('dn','Sinken, landen'):'')+a('run','Rennen')+(PK.b.lock===PK.b.pferd?a('pferd','Pferd, halten: Ziel erfassen'):a('pferd','Pferd')+a('lock','Ziel erfassen'))+a('fz','Öffnen, reden, Rufturm')+a('gott','Figuren')+a('tausch','Nächste Figur')+a('hud','Hierher! für die anderen')+a('cam','Kameraabstand')+z(gl(10)+gl(11),'Zusammen: Gegner sehen')+a('karte','Karte')+a('menu','Menü, Mitspieler')+'</div>'}

/* Menüs: Fokus wandert mit Steuerkreuz oder linkem Stick */
const padOben=()=>$('pm').classList.contains('on')?'pm':paused?'menu':$('ende').classList.contains('on')?'ende':BLATT?'blatt':wahl?'titel':null;
const fSig=e=>e.id||(e.parentElement.id+'|'+JSON.stringify(e.dataset));
const fList=id=>[...$(id).querySelectorAll('button,input')].filter(e=>e.offsetParent&&!e.disabled);
function fokus(e){if(GP.el&&GP.el!==e)GP.el.classList.remove('gf');GP.el=e;if(!e)return;e.classList.add('gf');GP.sig=fSig(e);e.scrollIntoView({block:'nearest',inline:'nearest'});const b=$({pm:'ps',menu:'sheet',ende:'eb',blatt:'bI',titel:'titel'}[padOben()]||'wu'),h=b.querySelector('header')||b.firstElementChild,r=e.getBoundingClientRect(),o=h.getBoundingClientRect().bottom+6;if(b.contains(e)&&!h.contains(e)&&r.top<o)b.scrollTop-=o-r.top;const u=b.getBoundingClientRect().bottom-12;if(b.contains(e)&&r.bottom>u)b.scrollTop+=r.bottom-u}
const fErst=id=>id==='titel'?$('titel').querySelector('.wer .an:not(:disabled)')||$('titel').querySelector('.wer button:not(:disabled)')||$('rP'):id==='blatt'?$('bI').querySelector('button:not(:disabled)')||$('bX'):id==='ende'?$('eNoch'):id==='menu'?$('mFig'):$('ppr').querySelector('.on')||$('ppr').firstElementChild;
let wT=0;function fZug(id,d,n){const c=GP.el;if(!c)return fokus(fErst(id));if(c.type==='range'&&(d==='l'||d==='r')){const s=n>25?4:n>10?2:1;d==='l'?c.stepDown(s):c.stepUp(s);c.dispatchEvent(new Event('input'));return}
  const r=c.getBoundingClientRect(),v=d==='u'||d==='d';let b=null,bd=1e9;for(const e of fList(id)){if(e===c)continue;const q=e.getBoundingClientRect(),x=(q.left+q.right-r.left-r.right)/2,y=(q.top+q.bottom-r.top-r.bottom)/2,ov=v?Math.max(0,q.left-r.right,r.left-q.right):Math.max(0,q.top-r.bottom,r.top-q.bottom),f=d==='u'?-y:d==='d'?y:d==='l'?-x:x;if(f<6||(!v&&(ov>0||e.parentElement!==c.parentElement&&c.closest('.kr'))))continue;const s=f+ov*1.2+Math.abs(v?x:y)*.25;if(s<bd){bd=s;b=e}}
  if(!b)return;const auf=v&&b.parentElement!==c.parentElement&&b.closest('.kr,.sg')?b.parentElement.querySelector('.on'):null;fokus(auf||b);SND.click();}
function fBereich(id,d){const L=[];for(const e of fList(id)){if(e.closest('header'))continue;const p=e.closest('.kr,.zs,.sg,.pb,.br')||e;if(!L.some(q=>q[0]===p))L.push([p,p.querySelector?.('.on')||e])}const i=L.findIndex(q=>q[0]===GP.el||q[0].contains(GP.el));fokus(L[clamp(i+d,0,L.length-1)][1]);SND.click()}
function padMenue(id,ed,dt){if(GP.nav!==id){GP.nav=id;GP.block=true;GP.nd='';fokus(GP.zur&&GP.zur.offsetParent&&$(id).contains(GP.zur)?GP.zur:fErst(id));if(id!=='pm')GP.zur=null}if(GP.block){if(padIrg())return;GP.block=false}
  if(!GP.el||!GP.el.isConnected||!GP.el.offsetParent||GP.el.disabled){const s=GP.sig;GP.el=null;fokus(fList(id).find(e=>fSig(e)===s)||fErst(id))}if(!GP.el.classList.contains('gf'))GP.el.classList.add('gf');
  const[x,y]=padStick(0),n=performance.now(),d=padWert(12)||y<-.55?'u':padWert(13)||y>.55?'d':padWert(14)||x<-.55?'l':padWert(15)||x>.55?'r':'';if(d!==GP.nd){GP.nd=d;GP.nt=n+360;GP.nn=0;if(d)fZug(id,d,0)}else if(d&&n>GP.nt){GP.nt=n+95;fZug(id,d,++GP.nn)}
  {const s=padStick(2)[1];if(s)$(id==='pm'?'ps':id==='ende'?'eb':id==='blatt'?'bI':'sheet').scrollTop+=s*900*dt;if(ed(4))return fBereich(id,-1);if(ed(5))return fBereich(id,1)}
  if(ed(0)){const e=GP.el;SND.init();GP.block=true;if(e.type==='range')return;e.click();}
  else if(ed(1)){GP.block=true;if(id==='pm')padMenuZu();else if(id==='menu'){menu(false)}else if(id==='blatt')zuBlatt();else fokus(fErst(id))}
  else if(id==='blatt'&&BLATT==='karte'&&kaZu(ed)){GP.block=true;SND.click();zuBlatt()}
  else if(ed(PK.b.menu)){GP.block=true;SND.init();if(id==='pm')padMenuZu();else if(id==='menu')menu(false);else if(id==='blatt')zuBlatt();else if(id==='titel')GP.el&&GP.el.click()}}

/* Ziel erfassen */
const zT=new V3(),zWi=o=>{cen(o,zT);const dx=zT.x-cam.position.x,dy=zT.y-cam.position.y,dz=zT.z-cam.position.z,h=Math.hypot(dx,dz);return[wrap(Math.atan2(dx,dz)-AU.y),Math.atan2(dy,h)+.12*(1-ADS.k)-AU.e,Math.hypot(zT.x-P1.p.x,zT.z-P1.p.z)]};
/* Der Controller wird vor dem Spielbild gelesen, da gilt noch kein Zauberer: ohne P1.ct zählte auch der Mitspieler als Gegner */
function zSuch(side,max=.62){let b=null,bs=1e9;for(const o of mit(P1.ct,()=>units.filter(u=>u.foe&&u!==P1))){if(!o.alive||o===GP.lock)continue;const[a,e,d]=zWi(o);if(d>110||d<1.5||(side&&-a*side<.02))continue;const n=Math.hypot(a,e*.6);if(n>(side?1.3:max))continue;const s=n+d*.004;if(s<bs){bs=s;b=o}}return b}
function zFest(){if(GP.lock){GP.lock=null;SND.ton(420,380,.07,.05);return}const o=zSuch(0);if(o){GP.lock=o;GP.flick=true;SND.ton(700,900,.08,.06);rumble(.1,.4,60)}else{AU.y=P1.h;AU.e=-.05}}
function zFolge(dt,sx){const o=GP.lock;if(!o.alive||o.gone||o.weg||o.team===P1.team){GP.lock=PK.ass?zSuch(0,.5):null;return}if(Math.abs(sx)<.35)GP.flick=false;else if(!GP.flick&&Math.abs(sx)>.7){GP.flick=true;const n=zSuch(Math.sign(sx));if(n){GP.lock=n;SND.ton(760,760,.05,.05)}return}
  const[a,e,d]=zWi(o);if(d>130){GP.lock=null;return}if(d<2.5)return;const k=1-Math.exp(-dt*11);AU.y=wrap(AU.y+a*k);AU.e=clamp(AU.e+e*k,-1.2,1.15)}

/* Alles loslassen, wenn ein Menü aufgeht, das Wesen wechselt oder die Verbindung abreißt */
function padLos(){GP.rT=GP.kT=0;for(let i=0;i<4;i++){if(GP.sp[i]===2)slotAus(i,true);GP.sp[i]=0};padLass();GP.x=GP.y=GP.ax=GP.ay=GP.up=0;GP.run=false;GP.lock=null;$('x').classList.remove('fest')}
const KAM=[[.7,'nah'],[1,'normal'],[1.45,'weiter weg'],[2.1,'weit weg']];
function padPoll(dt){let L=[];try{L=[...(navigator.getGamepads?.()||[])]}catch(e){GP.zu=true}
  const ok=q=>q&&q.connected&&(q.buttons.length>5||q.axes.length>3),akt=q=>ok(q)&&q.buttons.some(b=>b.pressed),jetzt=performance.now(),mein=L.find(q=>ok(q)&&q.index===GP.idx),neu=L.find(q=>q!==mein&&akt(q)),
    /* Zwei Controller an einem Gerät: wer spielt, behält die Steuerung. Erst nach 30 Sekunden Ruhe darf der andere übernehmen */
    fest=!!mein&&GP.kn>0&&jetzt-GP.used<30000,raw=mein&&(akt(mein)||fest||!neu)?mein:neu||L.find(ok)||null,g=GP.g=raw?padNorm(raw):null;
  if(!g){if(GP.da){const u=inp.pad;GP.da=false;GP.cap=null;GP.nav='';if(P1)padLos();padUI(false);padSt();if(u&&!pausiert()){toast('Controller getrennt',2.4);padSt()}}return}
  if(fest&&neu&&!akt(mein)&&!wahl&&jetzt-GP.zT>60000){GP.zT=jetzt;toast('Zweiter Controller: bitte mit dem anderen Handy koppeln',3)}
  if(akt(raw))GP.kn=jetzt;
  if(!GP.da||GP.idx!==g.index){if(GP.da&&P1)padLos();GP.kn=akt(raw)?jetzt:0;GP.da=true;GP.idx=g.index;GP.prev={};GP.block=true;padSt();if(!wahl)toast('Controller verbunden',1.6)}
  const prev=GP.prev,cur={};for(let i=0;i<g.buttons.length;i++)cur[i]=padWert(i);const ed=n=>!!cur[n]&&!prev[n];GP.prev=cur;
  const li=PK.sw?2:0,[mx,my]=padStick(li),[sx,sy]=padStick(2-li);if(mx||my||sx||sy||padIrg()){GP.used=performance.now();if(!inp.pad)padUI(true)}
  if($('pm').classList.contains('on'))padBild();if(GP.cap)return padFang();if(!P1&&!wahl)return;
  const ob=padOben();if(laedt)return;if(ob){if(P1)padLos();$('pl').classList.remove('on');if(inp.pad)padMenue(ob,ed,dt);return}
  if(GP.nav){GP.nav='';fokus(null);GP.block=true}if(!inp.pad)return;if(GP.block){if(padIrg())return;GP.block=false;if(!PK.seen){PK.seen=true;pkSave();drawLeg();$('pl').classList.add('on')}}
  const B=PK.b,zw=zlPad(cur,ed),hit=k=>B[k]===10||B[k]===11?zw[B[k]]:ed(B[k]),hold=k=>!!cur[B[k]];
  if(hit('menu')){padLos();SND.click();menu(true);return}if(!wahl&&padIrg())eingabe=1;
  const pl=$('pl').classList;let ka=B.karte!==B.leg&&hit('karte');if(kaKurz()){const n=performance.now();if(ed(B.leg)){GP.kT=n;if(pl.contains('on')){pl.remove('on');GP.kT=0}}else if(GP.kT&&!cur[B.leg]){GP.kT=0;ka=true}else if(GP.kT&&n-GP.kT>380){GP.kT=0;drawLeg();pl.add('on')}else if(pl.contains('on')&&Object.keys(cur).some(ed))pl.remove('on')}else if(hit('leg')){if(pl.toggle('on'))drawLeg()}else if(pl.contains('on')&&Object.keys(cur).some(ed))pl.remove('on');
  if(hit('hud')&&!wahl)ruf_();
  if(ka){padLos();SND.click();bauAb();bKarte();return}
  if(hit('tausch')){padLos();tausch();return}
  if(hit('gott')){padLos();figBlatt();return}
  if(hit('fz'))geraeteTaste();if(hold('aim')!==!!GP.aim){GP.aim=hold('aim');zielAn(GP.aim)}
  if((GP.vt-=dt)<=0){GP.vt=.12;const h=HS.find(q=>q&&SP[q.id].hold),id=h?h.id:'';if(id==='hieb'||id==='block'||id==='bogen'||/^k\d/.test(id)){}else if(id==='tele'){if(!h||h.st.b)rumble(.05,.22,140)}else if(id)rumble(.3,.45,140);if(shake>.12)rumble(Math.min(1,shake*.8),Math.min(1,shake*.5+.1),130)}
  if(!P1.alive){padLos();return}
  if(hit('cam')){const i=KAM.findIndex(q=>q[0]>zoomK+.02),n=KAM[i<0?0:i];zoomK=n[0];toast('Kamera '+n[1],1)}
  GP.x=mx;GP.y=my;if(hit('run'))GP.run=!GP.run;if(Math.hypot(mx,my)<.2)GP.run=false;GP.up=(hold('up')?1:0)-(hold('dn')?1:0);
  /* Rechter Stick: kurz drücken sitzt auf oder ab, halten erfasst ein Ziel */let zf=false;if(B.lock===B.pferd){const i=B.pferd,n=performance.now();if(ed(i))GP.rT=n;if(cur[10]&&cur[11])GP.rT=0;if(GP.rT&&cur[i]&&n-GP.rT>380){GP.rT=0;zf=true}else if(GP.rT&&!cur[i]){GP.rT=0;pferdTaste()}}else{zf=hit('lock');if(hit('pferd'))pferdTaste()}
  if(zf)zFest();if(GP.lock)zFolge(dt,sx);else{const m=Math.hypot(sx,sy);if(m){const q=(.3+.7*m*m)*(PK.ass&&aimT.o?.55:1)*lupe();AU.y=wrap(AU.y-sx*q*2.9*PK.sx/100*dt);AU.e=clamp(AU.e-sy*q*1.8*PK.sy/100*(PK.inv?-1:1)*dt,-1.2,1.15)}}
  $('x').classList.toggle('fest',!!GP.lock);
  /* Zauber: sofort beim Drücken, gehalten wiederholt er nach der Abklingzeit */
  const E=$('sp').children;for(let i=0;i<4;i++){if(!slots()[i]){GP.sp[i]=0;continue}const k='s'+(i+1),d=hold(k),h=SP[slots()[i]].hold;if(E[i])E[i].classList.toggle('on',d);if(d){if(GP.sp[i]===2)continue;if(hit(k)&&CD[i]>.25)SND.ton(200,170,.07,.04);if(CD[i]<=0&&(hit(k)||GP.sp[i]===1)){slotAn(i);if(h)GP.sp[i]=HS[i]?2:1;else{if(HS[i])slotAus(i);GP.sp[i]=1}}else GP.sp[i]=1}else if(GP.sp[i]){if(GP.sp[i]===2)slotAus(i);GP.sp[i]=0}}}

/* Knopf neu belegen: der alte Platz tauscht */
function padFang(){const c=GP.cap,n=performance.now();if(n>c.t){GP.cap=null;GP.block=true;drawPad();return}if(!c.frei){if(!padIrg())c.frei=true;return}const i=GP.g.buttons.findIndex(b=>b.pressed||b.value>.5);if(i<0)return;const alt=PK.b[c.k];for(const k in PK.b)if(k!==c.k&&PK.b[k]===i)PK.b[k]=alt;PK.b[c.k]=i;PK.pre='';GP.cap=null;GP.block=true;pkSave();drawPad();mkSlots();SND.ton(880,900,.08,.06)}

/* Einstellungen */
{const k=(i,x,y,w,h,r,t)=>`<rect class="k" data-i="${i}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`+(t?`<text x="${x+w/2}" y="${y+h/2+4}">${t}</text>`:''),s=(n,x,y)=>`<path class="s" transform="translate(${x+4} ${y+4}) scale(.78)" d="${PSY[n][1]}" stroke="${PSY[n][0]}"/>`;
 $('pv').innerHTML='<path d="M62 46H238Q262 46 270 76L288 146Q288 168 268 166 254 164 244 142L232 126H68L56 142Q46 164 32 166 12 168 12 146L30 76Q38 46 62 46Z" fill="#d9dad6"/>'+k(6,40,2,46,18,7,'L2')+k(4,40,23,46,17,7,'L1')+k(7,214,2,46,18,7,'R2')+k(5,214,23,46,17,7,'R1')+k(17,112,52,76,34,6)+k(8,92,52,11,18,5)+k(9,197,52,11,18,5)+k(12,58,58,14,16,3)+k(13,58,88,14,16,3)+k(14,42,74,16,14,3)+k(15,72,74,16,14,3)+k(3,225,54,22,22,11)+k(1,244,72,22,22,11)+k(0,225,90,22,22,11)+k(2,206,72,22,22,11)+s(3,225,54)+s(1,244,72)+s(0,225,90)+s(2,206,72)+k(10,86,96,36,36,18)+k(11,178,96,36,36,18)+k(16,142,104,16,12,5)+'<circle id="pvl" r="10" fill="#101211"/><circle id="pvr" r="10" fill="#101211"/>'}
function padBild(){for(const r of $('pv').querySelectorAll('.k'))r.classList.toggle('an',padWert(+r.dataset.i));const a=GP.g?GP.g.axes:[];for(const[e,x,i]of[['pvl',104,0],['pvr',196,2]]){$(e).setAttribute('cx',x+(a[i]||0)*11);$(e).setAttribute('cy',114+(a[i+1]||0)*11)}}
function padSt(){for(const e of['mPad'])$(e).classList.toggle('an',GP.da);$('mPadT').textContent=GP.da?'Controller an':'Controller';$('pst').textContent=GP.zu?'Hier kommt der Controller nicht durch. Öffne das Spiel in Chrome.':!GP.da?'PS und Create halten, bis das Licht blinkt, dann in den Bluetooth-Einstellungen koppeln und hier einen Knopf drücken. Leuchtet nichts auf, öffne das Spiel in Chrome.':GP.g&&GP.g.mapping!=='standard'?'Verbunden, aber mit eigener Zählung. Ist etwas vertauscht, unten neu belegen.':'Verbunden. Gedrückte Knöpfe leuchten auf.'}
function drawPad(){padSt();navTaste();const c=GP.cap;$('ppr').innerHTML=Object.entries(PPR).map(([k,p])=>`<button data-k="${k}" class="${k===PK.pre?'on':''}">${p.n}</button>`).join('');$('ppt').textContent=PK.pre?PPR[PK.pre].t:'Eigene Belegung';for(const b of $('ppr').children)b.onclick=()=>{const p=PPR[b.dataset.k];PK.pre=b.dataset.k;PK.b={...p.b};PK.sw=!!p.sw;pkSave();drawPad();mkSlots();SND.click()};
  $('pbk').innerHTML=PAKT.map(([k,n])=>`<div>${n}${k==='lock'&&PK.b.lock===PK.b.pferd||k==='leg'&&kaKurz()?', halten':''}<button data-k="${k}" class="${c&&c.k===k?'hr':''}" aria-label="${n}: ${PKN[PK.b[k]]||PK.b[k]}">${c&&c.k===k?'Drücken …':gla(k)}</button></div>`).join('')+`<div>Zeitlupe, Gegner rot<span class="zlf">${gl(10)} ${gl(11)}</span></div>`;for(const b of $('pbk').querySelectorAll('button'))b.onclick=()=>{if(!GP.g){$('ps').scrollTop=0;return}GP.cap={k:b.dataset.k,t:performance.now()+7000};drawPad()};
  for(const k of['sx','sy','dz','vs']){$('i'+k).value=PK[k];$('r'+k).textContent=PK[k]+' %'}const o=(id,items,cur,fn)=>seg(id,items,cur,k=>{fn(+k);pkSave()});o('pin',[[0,'Normal'],[1,'Umgekehrt']],+PK.inv,k=>PK.inv=!!k);o('pas',[[1,'An'],[0,'Aus']],+PK.ass,k=>PK.ass=!!k);o('phu',[[0,'Voll'],[1,'Klein'],[2,'Aus']],PK.hud,k=>{PK.hud=k;padUI(inp.pad)});padBild()}
for(const k of['sx','sy','dz','vs'])$('i'+k).addEventListener('input',e=>{PK[k]=+e.target.value;$('r'+k).textContent=PK[k]+' %';pkSave();if(k==='vs')rumble(.8,.8,200)});
function padMenuAuf(){GP.cap=null;drawPad();$('pm').classList.add('on');$('ps').scrollTop=0;SND.click()}
function padMenuZu(){GP.cap=null;$('pm').classList.remove('on')}
for(const e of['mPad'])$(e).onclick=()=>{GP.zur=$(e);padMenuAuf()};$('pX').onclick=padMenuZu;$('pm').addEventListener('pointerdown',e=>{if(e.target===$('pm'))padMenuZu()});