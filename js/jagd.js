/* ========== Jagd: schlafen, wittern, hetzen, aufgeben ==========
   Gegner im Freien bewachen ihr Revier. Wer einen Bogen macht, wird nicht bemerkt, und wer flieht, wird sie wieder los.
   Wer aufgibt, verschwindet nicht: Er läuft auf seiner eigenen Spur zurück, auch über die Grenze eines Feldes hinweg.
   jagdH() sagt, wie zäh sie dranbleiben: 0 in leichten Gegenden, 1 in den gefährlichsten oder mit sehr hohem Figuren-Level. */
const JG={h:0,t:0,wt:{},rt:0};
const jagdH=()=>JG.h;
function jagdStufe(){const st=OW.da?OW.da.st:0;let l=lvVon(D.fig);for(const v of KO.av.values())if(v.u)l=Math.max(l,v.lv||1);JG.h=clamp(Math.max((st-7)/7,(l-14)/14),0,1)}
const draussen_J=()=>OW.feld&&!OW.gruft&&!BK.an;
/* Flieht o vor u? Läuft eine Weile von ihm weg, nicht nur einen Schritt zur Seite */
function flieht(u,o,dt){if(!draussen_J()||!u.g||!o||!o.alive||u.team===S.team)return false;const dx=o.p.x-u.p.x,dz=o.p.z-u.p.z,d=Math.hypot(dx,dz)||1,v=Math.hypot(o.vx||0,o.vz||0),weg_=((o.vx||0)*dx+(o.vz||0)*dz)/d;
  u.flT=clamp((u.flT||0)+(v>4.2&&weg_>v*.55&&d>5?dt*1.6:-dt*1.1),0,1);if(u.flT<.5){u.flA=0;return false}if(!u.flA){u.flA=1;u.flN=Math.max(u.flN||0,time+lerp(1.4,0,JG.h))}return true}
/* Tempo bei der Verfolgung: In leichten Gegenden etwas langsamer als du, ganz oben schneller als sonst */
function jagdTempo(u,o,norm,dt){if(!flieht(u,o,dt))return 1;const v=Math.hypot(o.vx||0,o.vz||0);return clamp(lerp(Math.min(norm,v*.86),clamp(v*1.03,norm,norm*1.6),JG.h)/norm,.35,1.6)}
/* Sprünge und Fernangriffe auf Fliehende nur ab und zu, sonst holt dich jeder Satz wieder ein */
const jagdDarf=u=>!u.flA||(u.flN||0)<=time,jagdTat=u=>{if(u.flA)u.flN=time+lerp(8,2.2,JG.h)*R(.9,1.2)};
/* Wie lange du nach einem Wurf nicht gleich wieder umfällst */
const jagdWurf=()=>draussen_J()&&CT.by&&(CT.by.g||CT.by.fern)?lerp(7,2.6,JG.h):2.6;

/* ---------- Bemerken ---------- */
const bestie=g=>!!(g.U[0]&&g.U[0].gross_);
function sichtet(g,L){if(OW.gruft)return spielerNah(L,g.sicht);const ruhe=g.heim>time,r=g.sicht*(ruhe?.45:bestie(g)?1:lerp(.8,1,JG.h));if(!spielerNah(L,r)){g.wit=Math.max(0,(g.wit||0)-.25);return false}
  if(!bestie(g))return true;/* Große Monster wittern erst. Am Rand ihres Reviers bleibt Zeit, wieder zu verschwinden */if(spielerNah(L,r*.62))return true;return(g.wit=(g.wit||0)+.25)>lerp(2.5,.3,JG.h)}
const wundNeu=u=>u.hp<Math.min(u.max,u.hpS??u.max)*.995;
/* Hinweis auf jedem Gerät für sich */
function witterHinweis(){if(time<JG.rt||!P1||!P1.alive)return;for(const u of units){if(!u.gross_||!u.schlaf||!u.alive||u.heim)continue;const d=Math.hypot(u.p.x-P1.p.x,u.p.z-P1.p.z),k=u.bname||u.kind;if(d>72||JG.wt[k]>time)continue;JG.wt[k]=time+90;JG.rt=time+8;SND.ton(150,60,1,.13,'sawtooth');SND.ton(95,48,1.3,.1,'sawtooth',.15);rumble(.3,.5,260);hint((u.bname||KLN(u.kind))+' ist in der Nähe. Mach einen Bogen, wenn du nicht kämpfen willst.',4.5);return}}

/* ---------- Dranbleiben oder aufgeben ---------- */
const jagdNah=L=>{let r=0;for(const u of L)r=Math.max(r,u.art==='panzer'?70:u.art==='mann'?(u.A.fern?Math.min(60,u.A.fern)+8:16):(u.D.nah||NAH_[u.kind]||(u.D.big?12:20))+13);return r};
function aufgeben(g,L,d){g.wach=false;g.L_=undefined;g.wit=0;g.mt=g.ft=0;if(g.sicht>=99)g.sicht=44;
  if(g.ziel){/* Streuner: dorthin zurück, wo sie aufgetaucht sind */g.ziel=null;g.streu=1;if(g.wo){g.x=g.wo.x-X0();g.z=g.wo.z-Z0();L.forEach((u,i)=>{const a=i*2.4,r=Math.sqrt(i)*1.7;u.platz={x:g.x+Math.sin(a)*r,z:g.z+Math.cos(a)*r,h:a}})}else for(const u of L)u.platz={x:u.p.x,z:u.p.z,h:u.h}}
  let w=0;for(const u of L)w=Math.max(w,Math.hypot(u.p.x-u.platz.x,u.p.z-u.platz.z));g.heim=time+Math.max(30,w/4);g.hz=time+Math.max(60,w/2);
  for(const u of L){if(u.art==='wesen'){botLos(u);u.hold=false}if(u.bot)u.bot.o=null;u.schlaf=1;u.wach=0;u.lauf=false;u.tg=null;u.zf=null;u.heim=time;u.hk=null;u.flA=u.flT=0;u.hpS=u.hp}
  if(d<140){const n=bestie(g)?g.U[0].bname||g.n:g.n;if(bestie(g)||L.length>2){if(MP())NETZ.sende('jx',[realm(),n]);entkommen(n)}}}
const entkommen=n=>{toast('Entkommen! '+n,2.2);SND.ton(392,587,.16,.06);SND.ton(587,784,.22,.06,'sine',.12)};
NETZ.hoer.jx=(p,a)=>{if(a[0]===realm()&&typeof a[1]==='string'&&P1&&!laedt&&!KO.herr)entkommen(a[1].slice(0,30))};
function jagdTakt(dt){if((JG.t-=dt)>0)return;JG.t=.25;if(!D||!P1||OW.reist||laedt)return;jagdStufe();if(!draussen_J())return;witterHinweis();const T=[];if(P1.alive)T.push(P1.p);for(const v of KO.av.values())if(v.u&&v.u.alive)T.push(v.u.p);mitTakt();
  for(const g of TRUPPS.slice()){const L=g.U.filter(u=>u.alive&&!u.weg&&!u.fern);if(!L.length)continue;
    if(!g.wach){/* zu Hause heilen die Wunden nach und nach */if(g.heim)for(const u of L){if(u.hpS!==undefined){u.hp=Math.min(u.max,u.hp+u.max*.015);u.hpS=u.hp>=u.max?undefined:u.hp}if(u.heim&&Math.hypot(u.p.x-u.platz.x,u.p.z-u.platz.z)<heimR(u)){u.heim=0;u.wegS=null}}heimwegTakt(g,L);continue}
    for(const u of L)spurMerken(u);
    if(g.sicht>=99&&g.L.length)continue;/* Angriff auf den Rufturm: die geben nicht auf */
    let d=1e9,h=0,hp=0;for(const u of L){hp+=u.hp;h+=Math.hypot(u.p.x-u.platz.x,u.p.z-u.platz.z)/L.length;for(const p of T)d=Math.min(d,Math.hypot(p.x-u.p.x,p.z-u.p.z))}
    if(g.hpA!==undefined&&hp<g.hpA-.5)g.tr=time;g.hpA=hp;if(time-(g.tr||-99)<4){g.mt=0;continue}/* wer sich wehrt, wird nicht losgelassen */
    /* holt er auf, zählt die Zeit nicht */const holt=g.dA!==undefined&&d<g.dA-.9;g.dA=d;if(d<=jagdNah(L))g.mt=Math.max(0,(g.mt||0)-.5);else if(!holt)g.mt=(g.mt||0)+.25;const weit=lerp(75,170,JG.h),fern_=!g.ziel&&h>weit&&d>6;
    if(g.mt>lerp(3.5,10,JG.h)||fern_&&(g.ft=(g.ft||0)+.25)>lerp(1,3,JG.h)){g.ft=0;aufgeben(g,L,d)}else if(!fern_)g.ft=0}}
{const a=owTakt;owTakt=function(dt){a(dt);jagdTakt(dt)}}

/* ---------- Heimweg ----------
   Beim Jagen merkt sich jeder seine Spur in Weltmetern. Zurück geht es auf ihr, so bleibt niemand hinter einem Haus hängen */
const heimR=u=>u.art==='mann'?3:5;
function spurMerken(u){const x=X0()+u.p.x,z=Z0()+u.p.z,S=u.wegS||(u.wegS=[[X0()+u.platz.x,Z0()+u.platz.z]]),l=S[S.length-1];if((l[0]-x)**2+(l[1]-z)**2<25)return;/* Schleifen abschneiden */for(let i=0;i<S.length-1;i++)if((S[i][0]-x)**2+(S[i][1]-z)**2<25){S.length=i+1;return}S.push([x,z]);if(S.length>160)S.splice(1,1)}
const HZ_={x:0,z:0,d:0};
/* Richtung zum nächsten Punkt der Spur. Wer feststeckt, weicht kurz seitlich aus und nimmt dann den übernächsten */
function heimZiel(u,dt){const p=u.p,S=u.wegS,r=u.art==='mann'&&!u.A.ross?2.5:6;let x=u.platz.x,z=u.platz.z;const k=u.hk||(u.hk={t:0,x:p.x,z:p.z,a:0,s:1});
  if(S&&!u.fly&&Math.hypot(x-p.x,z-p.z)>8)while(S.length>1){const q=S[S.length-1],a=q[0]-X0(),b=q[1]-Z0();if(Math.hypot(a-p.x,b-p.z)<r){S.pop();continue}x=a;z=b;break}
  if((k.t+=dt)>1.4){if(Math.hypot(p.x-k.x,p.z-k.z)<.7){k.a=1.3;k.s=-k.s;if(S&&S.length>1)S.pop()}k.t=0;k.x=p.x;k.z=p.z}
  let dx=x-p.x,dz=z-p.z;if(k.a>0){k.a-=dt;const l=Math.hypot(dx,dz)||1,a=dx/l,b=dz/l;dx=(b*k.s+a*.35)*8;dz=(-a*k.s+b*.35)*8}HZ_.x=dx;HZ_.z=dz;HZ_.d=Math.hypot(dx,dz);return HZ_}
/* Sieht gerade niemand hin? Weit weg, oder hinter dem Rücken, wenn kein Mitspieler in der Gegend ist */
function ungesehen(x,z){for(const v of KO.av.values())if(v.rl===realm()&&Math.hypot(v.x-X0()-x,v.z-Z0()-z)<330)return false;const dx=x-cam.position.x,dz=z-cam.position.z,d=Math.hypot(dx,dz);if(d>330)return true;if(d<130)return false;cam.getWorldDirection(D0);return(dx*D0.x+dz*D0.z)/d<.1}
function truppWeg(g){for(const u of g.U.slice())if(!u.weg&&u.alive)weg(u);g.U.length=0;g.sieg=null;g.tot=true;const i=TRUPPS.indexOf(g);if(i>=0)TRUPPS.splice(i,1)}
function heimwegTakt(g,L){const da=!L.some(u=>u.heim),blind=u=>ungesehen(u.p.x,u.p.z);
  /* Streuner und Trupps aus einem anderen Feld gehen erst, wenn keiner mehr hinsieht */if(g.streu||g.mit){if(L.every(da||time>g.hz?blind:u=>ungesehen(u.p.x,u.p.z)&&Math.hypot(u.p.x-P1.p.x,u.p.z-P1.p.z)>330))truppWeg(g);return}
  /* Notnagel, falls doch einer hängt */if(!da&&time>g.hz)for(const u of L)if(u.heim&&blind(u)&&ungesehen(u.platz.x,u.platz.z)){if(u.place)u.place(u.platz.x,u.platz.z,u.platz.h);else{u.p.x=u.platz.x;u.p.z=u.platz.z;u.p.y=surfH(u.p.x,u.p.z)}u.heim=0;u.wegS=null}}

/* Jeder Trupp weiß, wo er hingehört */
{const a=trupp;trupp=function(o){const g=a(o);g.wo={x:X0()+o.x,z:Z0()+o.z};return g}}
/* Über die Feldgrenze: Verfolger und Heimkehrer bleiben da. Sind Mitspieler am alten Ort, übernehmen die sie wie bisher */
{const a=ankerNach;ankerNach=function(i,j){const di=(i-OW.i)*SG,dj=(j-OW.j)*SG,k0=OW.da&&OW.da.k,M=[];
  if(draussen_J()&&P1&&!orts().length)for(const g of TRUPPS){const L=g.U.filter(u=>u.alive&&!u.weg&&!u.fern&&!u.posten&&!u.arena);if(!L.length||!(g.wach||g.ziel||L.some(u=>u.heim))||!L.some(u=>Math.hypot(u.p.x-P1.p.x,u.p.z-P1.p.z)<200))continue;g.U=L;for(const u of L)u.mein=2;M.push(g)}
  a(i,j);for(const g of M){g.mit=g.mit||k0||'-';g.x-=di;g.z-=dj;if(g.sicht>=99)g.sicht=44;for(const u of g.U){u.mein=0;u.klet=u.wehr=u.leiter=null;u.hk=null;if(u.bot)u.bot.o=null;if(u.mg&&!BODY.includes(u.mg)){u.mg.tot=false;BODY.push(u.mg)}}TRUPPS.push(g)}}}
/* Wieder in ihrem Feld: Der mitgelaufene Trupp ersetzt den frisch aufgestellten */
function mitTakt(){for(const g of TRUPPS.slice()){if(!g.mit||!OW.da||OW.da.k!==g.mit||g.tot)continue;if(!KO.herr){if(!OW.bau&&orts().length)truppWeg(g);continue}
  const n=g.wo&&TRUPPS.find(o=>o!==g&&!o.mit&&o.wo&&Math.hypot(o.wo.x-g.wo.x,o.wo.z-g.wo.z)<4);if(n){g.sieg=n.sieg;truppWeg(n);g.mit=0}else if(!OW.bau)g.mit=0}}

/* Schlafende Wesen schlafen wirklich, und wer aufgegeben hat, trottet nach Hause */
{const a=botW;botW=function(u,dt){if(!u.schlaf||!u.alive||u.fern||!u.g||!u.platz||u===P1||BK.an&&u===BK.u)return a(u,dt);CT=u.ct;if(u.bot){u.bot.o=null;if(u.bot.h)botLos(u)}
  const d=Math.hypot(u.platz.x-u.p.x,u.platz.z-u.p.z);if(d>2.5&&(u.heim||d>6)){const q=heimZiel(u,dt),w=Math.atan2(q.x,q.z);u.yawT=wrap(u.yawT+clamp(wrap(w-u.yawT),-4*dt,4*dt));u.move(dt,1,0,0,u.heim?.95:.45)}else{if(u.fly&&u.D.fly){u.fly=false;u.onG=true}u.yawT=wrap(u.yawT+clamp(wrap((u.platz.h||0)-u.yawT),-2*dt,2*dt));u.move(dt,0,0,0)}}}
/* Soldaten laufen ihre Spur zurück */
{const a=lebtHier;lebtHier=function(u,dt){if(!u.schlaf||!u.heim||!u.g||!u.platz||u.npc||u.zug||u.fern||!u.alive||!draussen_J()||Math.hypot(u.platz.x-u.p.x,u.platz.z-u.p.z)<1.4)return a(u,dt);const q=heimZiel(u,dt);gehe(u,q.x,q.z,Math.min(6,u.A.spd),dt);laufe(u,dt);if(!u.A.ross)dreh(u,Math.atan2(u.vx,u.vz),dt,6);haltung(u,dt,false)}}
/* Panzer fahren zurück und warten dort, statt schlafend weiterzujagen */
{const a=botP;botP=function(u,dt){if(!u.schlaf||!u.g||!u.platz||u.fern||u.zug||u.frz>0||!draussen_J())return a(u,dt);if(u.bot)u.bot.o=null;const d=Math.hypot(u.platz.x-u.p.x,u.platz.z-u.p.z);let th=0,tn=0;
  if(d>(u.heim?4:9)){const q=heimZiel(u,dt),e=wrap(Math.atan2(q.x,q.z)-u.h);tn=clamp(-e*2,-1,1);th=Math.abs(e)>1.1?.15:clamp(d/12,.3,.7)}u.yawT=0;u.update(dt,th,tn);rammt(u,dt);spur(u);u.sp=Math.abs(u.v)}}
