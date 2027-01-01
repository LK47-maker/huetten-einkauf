/* ========== Jagd: schlafen, wittern, hetzen, aufgeben ==========
   Gegner im Freien bewachen ihr Revier. Wer einen Bogen macht, wird nicht bemerkt, und wer flieht, wird sie wieder los.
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
function aufgeben(g,L,d){g.wach=false;g.L_=undefined;g.wit=0;g.mt=0;g.heim=time+30;if(g.ziel){g.ziel=null;for(const u of L)u.platz={x:u.p.x,z:u.p.z,h:u.h}}
  for(const u of L){if(u.art==='wesen'){botLos(u);u.hold=false}if(u.bot)u.bot.o=null;u.schlaf=1;u.wach=0;u.lauf=false;u.tg=null;u.zf=null;u.heim=time+30;u.flA=u.flT=0;u.hpS=u.hp}
  if(d<140){const n=bestie(g)?g.U[0].bname||g.n:g.n;if(bestie(g)||L.length>2){if(MP())NETZ.sende('jx',[realm(),n]);entkommen(n)}}}
const entkommen=n=>{toast('Entkommen! '+n,2.2);SND.ton(392,587,.16,.06);SND.ton(587,784,.22,.06,'sine',.12)};
NETZ.hoer.jx=(p,a)=>{if(a[0]===realm()&&typeof a[1]==='string'&&P1&&!laedt&&!KO.herr)entkommen(a[1].slice(0,30))};
function jagdTakt(dt){if((JG.t-=dt)>0)return;JG.t=.25;if(!D||!P1||OW.reist||laedt)return;jagdStufe();if(!draussen_J())return;witterHinweis();const T=[];if(P1.alive)T.push(P1.p);for(const v of KO.av.values())if(v.u&&v.u.alive)T.push(v.u.p);
  for(const g of TRUPPS){const L=g.U.filter(u=>u.alive&&!u.weg&&!u.fern);if(!L.length)continue;
    if(!g.wach){/* zu Hause heilen die Wunden nach und nach */if(g.heim)for(const u of L){if(u.hpS===undefined)continue;u.hp=Math.min(u.max,u.hp+u.max*.015);u.hpS=u.hp>=u.max?undefined:u.hp;if(u.heim&&(time>u.heim||Math.hypot(u.p.x-u.platz.x,u.p.z-u.platz.z)<3)){if(time>u.heim&&!T.some(p=>p.distanceTo(u.p)<70)){u.p.x=u.platz.x;u.p.z=u.platz.z;u.p.y=surfH(u.p.x,u.p.z)}u.heim=0}}continue}
    if(g.sicht>=99&&g.L.length)continue;/* Angriff auf den Rufturm: die geben nicht auf */
    let d=1e9,h=0,hp=0;for(const u of L){hp+=u.hp;h+=Math.hypot(u.p.x-u.platz.x,u.p.z-u.platz.z)/L.length;for(const p of T)d=Math.min(d,Math.hypot(p.x-u.p.x,p.z-u.p.z))}
    if(g.hpA!==undefined&&hp<g.hpA-.5)g.tr=time;g.hpA=hp;if(time-(g.tr||-99)<4){g.mt=0;continue}/* wer sich wehrt, wird nicht losgelassen */
    /* holt er auf, zählt die Zeit nicht */const holt=g.dA!==undefined&&d<g.dA-.9;g.dA=d;if(d<=jagdNah(L))g.mt=Math.max(0,(g.mt||0)-.5);else if(!holt)g.mt=(g.mt||0)+.25;const weit=lerp(75,170,JG.h),fern_=!g.ziel&&h>weit&&d>6;
    if(g.mt>lerp(3.5,10,JG.h)||fern_&&(g.ft=(g.ft||0)+.25)>lerp(1,3,JG.h)){g.ft=0;aufgeben(g,L,d)}else if(!fern_)g.ft=0}}
{const a=owTakt;owTakt=function(dt){a(dt);jagdTakt(dt)}}
/* Schlafende Wesen schlafen wirklich, und wer aufgegeben hat, trottet nach Hause */
{const a=botW;botW=function(u,dt){if(!u.schlaf||!u.alive||u.fern||!u.g||!u.platz||u===P1||BK.an&&u===BK.u)return a(u,dt);CT=u.ct;if(u.bot){u.bot.o=null;if(u.bot.h)botLos(u)}
  const dx=u.platz.x-u.p.x,dz=u.platz.z-u.p.z,d=Math.hypot(dx,dz);if(d>2.5&&(u.heim||d>6)){const w=Math.atan2(dx,dz);u.yawT=wrap(u.yawT+clamp(wrap(w-u.yawT),-4*dt,4*dt));u.move(dt,1,0,0,u.heim?.95:.45)}else{if(u.fly&&u.D.fly){u.fly=false;u.onG=true}u.yawT=wrap(u.yawT+clamp(wrap((u.platz.h||0)-u.yawT),-2*dt,2*dt));u.move(dt,0,0,0)}}}
