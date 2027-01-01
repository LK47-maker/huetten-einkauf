/* ========== Die Heere: Wegsuche, Fußvolk, Bogenschützen, Reiterei, Pfeile, Leitern, Belagerungsgerät ========== */
const S={wes:'ritter',lvl:1,num:1,team:1,q:'auto',snd:true,wunder:0,kills:0,siege:0,emp:1};
let P1=null,shake=0,time=0,phase='titel',paused=false;const units=[],TIMER=[],aimT={p:new V3(),o:null,b:false,s:false};
const D0=new V3(),D1=new V3(),D2=new V3();const later=(t,f)=>TIMER.push([t,f,CT]);
const mit=(ct,f)=>{const o=CT;CT=ct;try{return f()}finally{CT=o}};
const GROESSE=[40,70,110,160],BEF={art:'sturm',x:0,z:0},R0={feld0:0,ich:0,max:[1,1],a:0,v:0,rest:[0,0],ab:[0,0],t:0,erob:0,offen:false,sieger:-1,horn:0,sturm:false,kill:[0,0]};   // Angreifer = Team 1, Verteidiger = Team 0

/* ---------- Wegenetz: 2-m-Zellen, zwei Abstandsfelder (zum Feind) ---------- */
const NG=RZN,SP_=new Uint8Array(NG*NG),NKO=new Uint8Array(NG*NG);           // 0 frei, 1 Mauer, 2 Tor
const zell=(x,z)=>clamp((x+HW)/2|0,0,NG-1)+NG*clamp((z+HW)/2|0,0,NG-1);
function sperr(x,z,g){const l=cellAt(x,z);if(!l)return 0;for(const i of l){if(C.st[i]!==0||C.y[i]-C.hy[i]>g+1.6||C.y[i]+C.hy[i]<g+.8)continue;const m=C.mat[i];if(m===M.GLAS||m===M.TUCH)continue;const b=BL[C.b[i]];if(b.art==='bruecke')continue;const dx=x-b.x,dz=z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;if(Math.abs(lx-C.lx[i])<C.hx[i]+.15&&Math.abs(lz-C.lz[i])<C.hz[i]+.15)return b.art==='tor'?2:1}return 0}
function pruefZ(a,b){const x=a*2+1-HW,z=b*2+1-HW,k=b*NG+a;if(!CG[k]){SP_[k]=OW.gruft&&groundH(x,z)>3?1:0;return}let n=0,t=0;for(const[i,j]of[[0,0],[.6,.6],[-.6,.6],[.6,-.6],[-.6,-.6]]){const s=sperr(x+i,z+j,groundH(x+i,z+j)+Math.min(1,rubH(x+i,z+j)));if(s===2)t++;if(s)n++}SP_[k]=t>=1&&n>=2?2:n>=2?1:0}
function navZelle(a,b){pruefZ(a,b);const x=a*2+1-HW,z=b*2+1-HW,h=groundH(x,z);const s=Math.hypot(groundH(x+1,z)-groundH(x-1,z),groundH(x,z+1)-groundH(x,z-1))/2;NKO[b*NG+a]=clamp(s*9,0,40)+(h<.1?12:0)}
function netz(){for(let b=0;b<NG;b++)for(let a=0;a<NG;a++)navZelle(a,b);for(const k of trees)if(!k.down)NKO[zell(k.x,k.z)]+=30}
function netzNeu(b){const r=b.r+3;for(let j=clamp((b.z-r+HW)/2|0,0,NG-1);j<=clamp((b.z+r+HW)/2|0,0,NG-1);j++)for(let i=clamp((b.x-r+HW)/2|0,0,NG-1);i<=clamp((b.x+r+HW)/2|0,0,NG-1);i++)pruefZ(i,j)}
const FELD=[0,1,2].map(()=>new Uint16Array(NG*NG).fill(65000)),BKT=Array.from({length:1024},()=>[]);let FB=new Uint16Array(NG*NG),fTeam=0,fOn=false,fD=0,fN=0;
const NB=[[1,0,10],[-1,0,10],[0,1,10],[0,-1,10],[1,1,14],[-1,1,14],[1,-1,14],[-1,-1,14]];
/* Feld für Team t: Abstand zu den nächsten Gegnern am Boden, für Angreifer zusätzlich zum Banner */
function feldStart(t){fTeam=t;FB.fill(65000);for(const b of BKT)b.length=0;fN=0;fD=0;const add=(k,d)=>{if(FB[k]>d){FB[k]=d;BKT[d&1023].push(k);fN++}};
  if(t===2){add(zell(BEF.x,BEF.z),0);fOn=true;return}
  for(const u of units)if(u.team===1-t&&u.alive&&!u.npc&&!u.schlaf&&(u!==P1||himmel||!R0.sturm||t===0)&&!u.wehr&&!u.posten&&u.p.y-groundH(u.p.x,u.p.z)<3&&!(u.tarn>0)&&!(t===1&&KU.an&&innen(u.p.x,1,u.p.z)))add(zell(u.p.x,u.p.z),0);if(t===1&&!KU.an&&(!owAn()||OW.sieg)){add(zell(BANNER.x,BANNER.z),0);}fOn=true}
function feldWeiter(n){while(fOn&&n>0){if(fN<=0){const o=FELD[fTeam];FELD[fTeam]=FB;FB=o;fOn=false;return}const B=BKT[fD&1023];if(!B.length){fD++;n-=.05;continue}const k=B.pop();fN--;if(FB[k]!==fD)continue;n--;const a=k%NG,b=k/NG|0;
    for(const[i,j,w]of NB){const x=a+i,y=b+j;if(x<0||y<0||x>=NG||y>=NG)continue;const q=y*NG+x;if(i&&j&&(SP_[b*NG+x]===1||SP_[y*NG+a]===1))continue;const d=fD+w+NKO[q]+(SP_[q]===1?620:SP_[q]===2?90:0);if(d<FB[q]&&d<60000){FB[q]=d;BKT[d&1023].push(q);fN++}}}}
const weit=(u)=>FELD[u.team][zell(u.p.x,u.p.z)];
const fO={x:0,z:0,s:0,d:0};
function feldRicht(u,F=FELD[u.team]){const a=(u.p.x+HW)/2|0,b=(u.p.z+HW)/2|0;let bd=F[b*NG+a],bx=0,bz=0,bs=0;for(const[i,j]of NB){const x=a+i,y=b+j;if(x<0||y<0||x>=NG||y>=NG)continue;const q=y*NG+x;if(i&&j&&(SP_[b*NG+x]===1||SP_[y*NG+a]===1))continue;const d=F[q];if(d<bd){bd=d;bx=x*2+1-HW-u.p.x;bz=y*2+1-HW-u.p.z;bs=SP_[q]}}const l=Math.hypot(bx,bz)||1;fO.x=bx/l;fO.z=bz/l;fO.s=bs;fO.d=bd;return fO}

/* ---------- Nachbarschaft: 4-m-Raster, jedes Bild neu ---------- */
const HK=HN/4,HA=new Int32Array(HK*HK),HX=new Int32Array(2048);const hz4=v=>clamp((v+HW)/4|0,0,HK-1);
function raster(){HA.fill(-1);for(let i=0;i<units.length;i++){const u=units[i],k=hz4(u.p.z)*HK+hz4(u.p.x);HX[i]=HA[k];HA[k]=i}}
function nah(x,z,r,fn){for(let b=hz4(z-r);b<=hz4(z+r);b++)for(let a=hz4(x-r);a<=hz4(x+r);a++)for(let i=HA[b*HK+a];i>=0;i=HX[i]){const u=units[i];if(u)fn(u)}}
/* Sichtlinie am Boden: keine Mauerzelle dazwischen */
function sichtF(a,b){const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),n=Math.ceil(l/1.3),e=zell(b.x,b.z),s=zell(a.x,a.z);for(let i=1;i<n;i++){const k=zell(a.x+dx*i/n,a.z+dz*i/n);if(k!==e&&k!==s&&SP_[k])return false}return true}
function naechst(u,r,pr){let q=null,bd=r*r;nah(u.p.x,u.p.z,r,o=>{if(o.team===u.team||!o.alive||o.weg||o.tarn>0)return;const dy=Math.abs(o.p.y-u.p.y);if(dy>2.6&&!pr)return;const dx=o.p.x-u.p.x,dz=o.p.z-u.p.z,d=dx*dx+dz*dz+dy*dy*4-(o.D.big?6:0)+(o.zahl||0)*2;if(d<bd&&(u.p.y>HOF+5||d<3.2||sichtF(u.p,o.p))){bd=d;q=o}});return q}

/* ---------- Truppenarten ---------- */
const ART={
  schwert:{n:'Schwertkämpfer',hp:135,spd:4.3,dmg:27,rw:1.75,cd:1.35,r:.36,h:1.85,m:1,sch:.42,pa:.85,st:'s',an:['s_hieb1','s_stich','s_hieb2']},
  spiess:{n:'Spießträger',hp:115,spd:4.1,dmg:30,rw:2.9,cd:1.75,r:.36,h:1.85,m:1,sch:.12,pa:1,st:'p',an:['p_stoss','p_stoss','p_hieb']},
  bogen:{n:'Bogenschütze',hp:78,spd:4.4,dmg:12,rw:1.6,cd:1.4,r:.34,h:1.8,m:.9,sch:.05,pa:1.15,st:'b',an:['s_hieb1'],fern:92},
  ritter:{n:'Ritter',hp:270,spd:4,dmg:46,rw:2.15,cd:1.55,r:.38,h:1.92,m:1.25,sch:.34,pa:.55,st:'z',an:['z_hieb1','z_hieb3','z_hieb2']},
  gewehr:{n:'Infanterist',hp:105,spd:4.6,dmg:13,rw:1.6,cd:1.4,r:.35,h:1.85,m:.9,sch:.02,pa:.95,st:'g',an:['g_hieb'],fern:74,kugel:'gw',salve:3,sd:.75,fcd:1.5},
  pzf:{n:'Raketenschütze',hp:115,spd:3.9,dmg:120,rw:1.6,cd:1.5,r:.36,h:1.85,m:1,sch:.02,pa:.95,st:'r',an:['r_schuss'],fern:82,kugel:'pzf',salve:1,sd:1.3,fcd:5.5},
  scharf:{n:'Scharfschütze',hp:80,spd:4.2,dmg:95,rw:1.6,cd:1.6,r:.35,h:1.85,m:.9,sch:.02,pa:1.05,st:'g',an:['g_hieb'],fern:120,kugel:'sg',salve:1,sd:1.1,fcd:3.6},
  reiter:{n:'Reiter',hp:290,spd:10.5,dmg:58,rw:3.1,cd:1.5,r:.85,h:2.6,m:2,sch:.2,pa:.65,st:'l',an:['l_stoss'],ross:1}};
/* Stufe einer Truppe: mehr Leben, mehr Wucht */
const ARTS={};function artStufe(typ,lv){const k=typ+lv;if(ARTS[k])return ARTS[k];const A=ART[typ];return ARTS[k]={...A,lv,hp:Math.round(A.hp*(1+.16*(lv-1))),dmg:A.dmg*(1+.13*(lv-1))}}
/* Was jede Seite ins Feld führt: Reserven, Stufen, Gerät */
const HEER=[0,1].map(()=>({lv:{},res:[],geraet:[],held:[]}));
const istS=n=>n.endsWith('schuss');
const SIEG=[];                                  // Belagerungsgerät
let uid=0;const TOTE=[];
class Mann{
  constructor(typ,team,x,z,h=0,lv){const A=artStufe(typ,lv??(HEER[team].lv[typ]||1));this.id=++uid;this.typ=typ;this.art='mann';this.team=team;this.A=A;this.D={r:A.r,h:A.h,big:0,jump:6.2,spd:A.spd};this.sz=1;this.cy=A.ross?1.55:1;this.hp=this.max=A.hp;this.p=new V3(x,surfH(x,z),z);this.h=this.yawT=h;this.ct={team,by:this};this.sd=Math.random()*.98+.01;
    Object.assign(this,{alive:true,vx:0,vz:0,vy:0,sp:0,lo:'steh',lt:Math.random(),up:A.st+'_steh',ut:Math.random(),pl:0,pu:0,bl:0,cd:R(0,1),tk:R(0,.5),tg:null,an:null,fl:0,frz:0,q:null,b:null,tot:0,wehr:null,zahl:0,el:0,onG:true,fly:false,st:{k:0},lod:2,stun:0,halt:0,posten:null,klet:null,rolle:0,schutz:0});this.gr=.96+Math.random()*.08}
  get foe(){return this.alive&&CT.team!==this.team&&!this.weg}
  clip(lo,up,schnell){if(lo&&lo!==this.lo||up&&up!==this.up){this.pl=cf(this.lo,this.lt);this.pu=cf(this.up,this.ut);this.bl=1;if(lo&&lo!==this.lo){this.lo=lo}if(up&&up!==this.up){this.up=up;if(!CLIP[up].loop)this.ut=0}}}
  schlag(ziel,n,dm=1){const A=this.A,f=!n&&A.an.length===3;if(f){this.kn=R0.t-(this.kz||-9)<1.6?((this.kn||0)+1)%3:0;if(this.kn===2)dm*=1.35}const a=n||(f?A.an[this.kn]:pick(A.an));this.an={n:a,t:0,d:a==='b_schuss'?1.5:istS(a)?A.sd||.9:.95,hit:a==='b_schuss'?.79:istS(a)?.4:.5,o:ziel,ok:false,dm};if(f){this.an.d=.8;this.an.k=this.kn+1}this.clip(null,a);this.ut=0}
  /* freier Flug durch Explosion, Zauber oder Sturz */
  flug(dt){const b=this.b,p=this.p;b.t+=dt;if(b.held){T0.copy(b.held).sub(b.c);const d=T0.length();T0.multiplyScalar(Math.min(6,24/Math.max(1,d)));b.v.lerp(T0,1-Math.exp(-dt*8))}else b.v.y-=13*dt;if(b.zug){b.v.addScaledVector(b.zug,dt);b.zug=null}
    const s=b.v.length();if(s>42)b.v.multiplyScalar(42/s);b.c.addScaledVector(b.v,dt);b.c.x=clamp(b.c.x,-LIM,LIM);b.c.z=clamp(b.c.z,-LIM,LIM);const w=b.w.length();if(w>.01){Q4.setFromAxisAngle(T1.copy(b.w).multiplyScalar(1/w),w*dt);b.q.premultiply(Q4).normalize()}
    if(!(b.held&&b.frei)&&chunkAt(b.c.x,b.c.y,b.c.z,.2)>=0){b.c.addScaledVector(b.v,-dt);if(s>11&&this.alive)mit(b.ct||CT0,()=>schaden(this,(s-8)*4));b.v.x*=-.25;b.v.z*=-.25}
    p.set(b.c.x,b.c.y-.95,b.c.z);const f=floorAt(p.x,p.z,p.y+.9);if(p.y<=f&&b.v.y<=0){const v=-b.v.y;p.y=f;b.c.y=f+.95;if(v>7){if(this.alive)mit(b.ct||CT0,()=>schaden(this,(v-6)*7));if(this.lod<2)puff(p.x,p.y+.2,p.z,'dust',.9)}b.v.y=v>4?v*.2:0;b.v.x*=Math.exp(-dt*7);b.v.z*=Math.exp(-dt*7);
      if(!b.held&&Math.hypot(b.v.x,b.v.z)<1.6&&v<4){this.b=null;this.q=null;b.on=false;this.wehr=null;this.klet=null;this.lo='tot1';this.up='tot_o1';this.lt=this.ut=this.alive?.98:1;this.pl=cf('tot1',.98);this.liegt=this.alive?this===P1?.5:.9:0;this.bl=0;this.vx=this.vz=0;if(this.A.ross&&this.alive){/* das Pferd fängt sich */this.liegt=.15;this.up=this.A.st+'_steh';this.sp0=0;if(this.gk){this.gk.land=1;this.gk.h0=null}}if(!this.alive)this.tot=Math.max(this.tot,1)}}}
}
Object.defineProperty(Mann.prototype,'yaw',{get(){return this.h}});
function neuM(typ,team,x,z,h,lv){const u=new Mann(typ,team,x,z,h,lv);units.push(u);return u}
function weg(u){const i=units.indexOf(u);if(i>=0)units.splice(i,1);u.alive=false;u.weg=true;if(u.dispose)u.dispose()}

/* ---------- Schaden ---------- */
function klirr(p,k){const d=cam.position.distanceToSquared(p);if(d>3600)return;const n=performance.now();if(n<(klirr.t||0))return;klirr.t=n+R(35,90);SND.klinge(p,k,d)}
/* Schwierigkeit [Leicht, Mittel, Hart]: SG_ICH = was du einsteckst, SG_AUS = was dein Held austeilt,
   SG_SCHWUNG = was beim zweiten, dritten, vierten Gegner eines Hiebs noch ankommt, SG_STUFE = wie stark Gegner mit deinem Level mitwachsen,
   SG_HALT = wie oft dein Treffer ihren Angriff abbricht, SG_WURF = wie viele der dritte Schlag umwirft */
const SG_ICH=[.52,.85,1.5],SG_AUS=[1.15,.85,.6],SG_SCHWUNG=[[1],[1,.75,.55,.4],[1,.6,.4,.3]],SG_STUFE=[0,.12,.25],SG_HALT=[1,.7,.35],SG_WURF=[99,3,1];
function schaden(o,n){if(!o.alive||n<=0||o.schutz>0)return;const by=CT.by;if(o.team===0&&KU.an&&gesperrt(o.p.x,o.p.y+1,o.p.z))return;if(CT.roh){}else if(CT.roh2)n*=1;else if(o===P1||o===ICH)n*=SG_ICH[S.lvl];else if(by===P1&&!himmel&&o.art==='mann')n*=by.fz?1.15:SG_AUS[S.lvl];else if(o.art==='mann'&&!CT.gott)n*=.52;else if(o.art!=='mann')n*=.8;if(!CT.roh){if(o.frz>0&&o.art==='mann')n*=1.4;if(o.shield>0)n*=.2;if(o.A)n*=CT.stich?1:Math.min(1,o.A.pa+.25)}o.hp-=n;o.fl=Math.min(1,.35+n*.012);
  if(o===P1){POST.dmg=Math.min(.85,POST.dmg+n*(o.fz?.003:.011));rumble(.3+Math.min(.6,n*.02),.5,140);if(by&&by!==P1)vonWo(by.p)}
  if(by===P1&&o!==P1){mark(o.hp<=0);SND.treff(o.hp<=0)}if(o.art==='mann'&&!o.tg&&by&&by.alive&&by.team!==o.team&&o.p.distanceToSquared(by.p)<200)o.tg=by;if(o.hp<=0)faellt(o,by);else if(CT.wf&&o!==by)verzaubert(o)}
function faellt(o,by){o.hp=0;if(o.stirbt){o.stirbt(by);meld(by,o);return}o.alive=false;if(o.team>=0){R0.kill[1-o.team]++}if(by&&by.st)by.st.k++;if(by===P1&&o!==P1){S.kills++;zeigPlus(1,o.A?o.A.n:o.name||'Gegner')}if(o===P1||o===ICH)gefallen(o);buche(o)
  if(o.art==='mann'&&o.frz>0&&o!==P1){/* gefroren und zerschlagen: zerspringt in Eisstücke */eisSplitter(o,26);o.frz=0;o.klet=null;o.b=null;o.unsicht=true;o.lo='tot1';o.tot=61;return}if(o.brn>0){o.verk=1;o.brn=0}if(o.art==='mann'){o.tot=0;o.an=null;const v=Math.random()<.5;if(!o.b){o.clip(v?'tot1':'tot2',v?'tot_o1':'tot_o2');o.lt=o.ut=0}o.klet=null;TOTE.push(o);if(TOTE.length>[50,90,130][S.q==='niedrig'?0:S.q==='mittel'?1:2]){const a=TOTE.shift();a.raus=1}if(o.lod<2)SND.schrei(o.p)}
  if(o===P1&&o.D.hov!==undefined)SND.whoosh(o.p.x,o.p.z,900,200,.6,.25)}

/* ---------- Pfeile ---------- */
const PFN=520,PFL=[];let pflI;for(let i=0;i<PFN;i++)PFL.push({l:0,x:0,y:-50,z:0,vx:0,vy:0,vz:1,s:0,ct:null,d:0,f:0});let pfi=0;
function initPfeile(){const m=new MB();m.kl(0,0,0,.045,.045,.84,0);m.kl(0,0,.46,.03,.12,.1,1);m.kl(0,0,.53,.03,.05,.06,1);m.kl(0,0,-.33,.012,.16,.18,2);m.kl(0,0,-.33,.16,.012,.18,2);
  const g=m.geo();pflI=new THREE.InstancedMesh(g,patch(new THREE.MeshStandardMaterial({roughness:.8}),'pfeil',s=>{s.vertexShader=rep(s.vertexShader,[['#include <common>','#include <common>\nattribute vec4 aM;varying float vm;'],['#include <begin_vertex>','#include <begin_vertex>\nvm=aM.x;']]);s.fragmentShader=rep(s.fragmentShader,[['#include <common>','#include <common>\nvarying float vm;'],['#include <map_fragment>','diffuseColor.rgb=vm>1.5?vec3(.92,.9,.82):vm>.5?vec3(.6,.66,.72):vec3(.4,.22,.08);']])}),PFN);pflI.frustumCulled=false;pflI.castShadow=true;scene.add(pflI)}
function pfeil(ct,o,d,v,dmg,feuer){const q=PFL[pfi];pfi=(pfi+1)%PFN;q.l=9;q.x=o.x;q.y=o.y;q.z=o.z;q.vx=d.x*v;q.vy=d.y*v;q.vz=d.z*v;q.s=0;q.ct=ct;q.d=dmg;q.f=feuer||0;q.u=null;return q}
/* Schuss im Bogen auf ein Ziel; er = Streuung */
function bogenSchuss(u,o,T,er,v=46,dmg=34,feuer){const dx=T.x-o.x,dz=T.z-o.z,d=Math.max(2,Math.hypot(dx,dz)),h=T.y-o.y,g=9.8,k=v**4-g*(g*d*d+2*h*v*v);let a=k>0?Math.atan((v*v-Math.sqrt(k))/(g*d)):.78;const y=Math.atan2(dx,dz)+R(-er,er);a+=R(-er,er)*.7;D1.set(Math.sin(y)*Math.cos(a),Math.sin(a),Math.cos(y)*Math.cos(a));return pfeil(u.ct,o,D1,v,dmg,feuer)}
function updPfeile(dt){for(const q of PFL){if(q.l<=0)continue;q.l-=dt;if(q.s){if(q.u){if(q.u.weg||q.u.b||q.u.lo[0]==='t'||q.l<6){q.l=0}else{q.x=q.u.p.x+q.ox;q.y=q.u.p.y+q.oy;q.z=q.u.p.z+q.oz}}if(q.f&&q.l>4&&Math.random()<.12)gl2(q.x,q.y+.1,q.z,[7,2.6,.5],R(.1,.2),R(.2,.4),[0,R(.6,1.4),0]);continue}
    if(KU.an&&q.ct.team===1&&innen(q.x,q.y,q.z)){kuppelTreffer(q.x,q.y,q.z,.4);q.l=0;continue}
    q.vy-=9.8*dt;const n=3,h=dt/n;if(q.f&&Math.random()<.6)part(q.x,q.y,q.z,{c:[.07,.05,.04],s0:.12,s1:.3,l:.3,a:.7,h:1.2,hd:1.2,v:[0,.6,0],d:1});
    for(let i=0;i<n&&!q.s&&q.l>0;i++){q.x+=q.vx*h;q.y+=q.vy*h;q.z+=q.vz*h;if(!drin(q.x,q.z,2)){q.l=0;break}let t=null;const tm=q.ct.team;nah(q.x,q.z,.9,o=>{if(t||o.team===tm||!o.alive||o.weg)return;const dy=q.y-o.p.y;if(dy<0||dy>o.D.h*o.sz)return;const dx=q.x-o.p.x,dz=q.z-o.p.z,r=o.D.r*o.sz+.08;if(dx*dx+dz*dz<r*r)t=o});
      if(t){const fr=Math.sin(t.h)*q.vx+Math.cos(t.h)*q.vz<0,bl=t.A&&fr&&Math.random()<(t.block?.92:t.A.sch*.9)||t===P1&&t.block&&fr;if(bl){klirr(t.p,0);q.l=t===P1?.05:3;q.s=1;q.u=t;q.ox=q.x-t.p.x;q.oy=q.y-t.p.y;q.oz=q.z-t.p.z}else{mit({...q.ct,stich:1},()=>schaden(t,q.d*(t.fz?.05:t.art==='ramme'||t.art==='tribok'?.1:t.D.big?.5:1)));q.l=0;if(q.f)mit(q.ct,()=>zuenden(t,3));if(q.f)feuerOrt(q.x,t.p.y+.2,q.z,2.5,.35)}break}
      const cl=cellAt(q.x,q.z);if(cl&&q.y<50&&chunkAt(q.x,q.y,q.z)>=0||q.y<surfH(q.x,q.z)){q.s=1;q.l=q.f?7:R(5,9);if(q.f){const c=chunkAt(q.x,q.y,q.z,.2);if(c>=0&&(C.mat[c]===M.HOLZ||C.mat[c]===M.TUCH||C.mat[c]===M.BALKEN)){feuerOrt(q.x,q.y,q.z,6,.5);mit(q.ct,()=>blast(q.x,q.y,q.z,1.2,16,.2))}else if(Math.random()<.35)feuerOrt(q.x,q.y,q.z,3,.35)}}}}}
function drawPfeile(){let n=0;for(const q of PFL){if(q.l<=0)continue;D0.set(q.vx,q.vy,q.vz).normalize();Q4.setFromUnitVectors(zAx,D0);M4.compose(P3.set(q.x,q.y,q.z),Q4,S3.set(1,1,Math.min(1,q.l*2)));pflI.setMatrixAt(n++,M4)}pflI.count=n;pflI.instanceMatrix.needsUpdate=true}

/* ---------- Wehrgang als Linie rund um die Burg (vom rechten zum linken Torturm) ---------- */
const WGL=[];let wgL=0,WGY=HOF+MH;function wehrgang(){WGL.length=0;wgL=0;WGY=HOF+MH;const Q=[...RING.slice(1),RING[0]];for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);WGL.push({a,b,L,s:wgL});wgL+=L}}
function wgPos(s,o){s=clamp(s,0,wgL-.01);const g=WGL.find(q=>s<q.s+q.L)||WGL[WGL.length-1],t=(s-g.s)/g.L;o.x=lerp(g.a[0],g.b[0],t);o.z=lerp(g.a[1],g.b[1],t);return g}
function wgS(x,z){let b=0,bd=1e9;for(const g of WGL){const dx=g.b[0]-g.a[0],dz=g.b[1]-g.a[1],t=clamp(((x-g.a[0])*dx+(z-g.a[1])*dz)/(g.L*g.L),0,1),d=Math.hypot(x-g.a[0]-dx*t,z-g.a[1]-dz*t);if(d<bd){bd=d;b=g.s+t*g.L}}return b}
/* Sturmleitern: feste Stellen an der Frontmauer */
const LEIT=[];let leitI;
function initLeitern(){const m=new MB();for(const s of[-1,1])m.kl(s*.3,.5,0,.12,1,.12);const g0=m.geo(),n=new MB();n.kl(0,0,0,.6,.09,.09);const mt=patch(new THREE.MeshStandardMaterial({color:'#a9743f',roughness:.95}),'leiter',()=>{});
  leitI=[new THREE.InstancedMesh(g0,mt,8),new THREE.InstancedMesh(n.geo(),mt,8*40)];for(const i of leitI){i.frustumCulled=false;i.castShadow=true;i.count=0;scene.add(i)}}
function leiterOrte(){LEIT.length=0;const N=RING.length;for(const i of[1,N-1]){const a=RING[i],b=RING[(i+1)%N],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.min(3,Math.floor((L-12)/8)));for(let k=0;k<n;k++){let f=(7+(L-14)*(k+.5)/n)/L;if(L>45&&Math.abs(f-.5)*L<6.5)f=.5+(f<.5?-7:7)/L;let nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;if(nz>0){nx=-nx;nz=-nz}
  const x=lerp(a[0],b[0],f),z=lerp(a[1],b[1],f),fx=x+nx*5.8,fz=z+nz*5.8;LEIT.push({x:fx,z:fz,y:groundH(fx,fz),tx:x+nx*2.9,tz:z+nz*2.9,ty:WGY+1.5,ix:x,iz:z,h:Math.atan2(-nx,-nz),da:0,w:0,nx:0,s:wgS(x,z),hp:200})}}}
function drawLeitern(){let a=0,b=0;for(const l of LEIT){if(l.da<=0)continue;const e=sstep(0,1,l.da);D0.set(l.x,l.y-.2,l.z);D1.set(l.tx,l.ty,l.tz).sub(D0);const L=D1.length();const fl=Math.atan2(D1.y,Math.hypot(D1.x,D1.z)),w=lerp(.12,fl,e);D1.set(Math.sin(l.h)*Math.cos(w),Math.sin(w),Math.cos(l.h)*Math.cos(w));Q4.setFromUnitVectors(UP,D1);Q5.setFromAxisAngle(UP,l.h);Q4.multiply(Q5);
    /* Sprossen waagerecht */const X=vv(Math.cos(l.h),0,-Math.sin(l.h)),Zz=X.clone().cross(D1);RM.makeBasis(X,D1,Zz);Q4.setFromRotationMatrix(RM);M4.compose(D0,Q4,S3.set(1,L,1));leitI[0].setMatrixAt(a++,M4);for(let i=1;i<38;i++){M4.compose(P3.copy(D0).addScaledVector(D1,L*i/38),Q4,S3.set(1,1,1));leitI[1].setMatrixAt(b++,M4)}}
  leitI[0].count=a;leitI[1].count=b;leitI[0].instanceMatrix.needsUpdate=leitI[1].instanceMatrix.needsUpdate=true}
function updLeitern(dt){for(const l of LEIT){const c=chunkAt(l.ix,WGY-.3,l.iz,.3)>=0;if(!c){l.da=0;l.zu=true;continue}if(l.da>0){l.da=Math.min(1,l.da+dt*.7);l.nx-=dt;if(l.hp<=0){l.da=0;l.w=0;l.hp=200;l.ruh=25;for(const u of units)if(u.klet&&u.klet.l===l)stoss(u,R(-3,3),2,-5)}}else if((l.ruh=(l.ruh||0)-dt)<=0&&l.w>=3&&phase!=='titel')l.da=.01;l.w=0}}
function stoss(u,x,y,z,sp=3){const b=lift(u);b.v.set(x,y,z);b.w.set(R(-1,1)*sp,R(-1,1)*sp,R(-1,1)*sp)}

/* ---------- Verhalten ---------- */
const BANNER={x:0,z:69,r:9,y:3};
function gehe(u,dx,dz,sp,dt){const l=Math.hypot(dx,dz);if(l>.01){dx/=l;dz/=l;const k=1-Math.exp(-dt*(u.A.ross?1.6:6));if(u.A.ross){/* Reiter lenken in Bögen */const w=wrap(Math.atan2(dx,dz)-u.h);u.om=lerp(u.om||0,clamp(w*3.5,-1.9,1.9),1-Math.exp(-dt*6));u.h=wrap(u.h+u.om*dt);const v=u.sp+(sp*(1-.55*Math.min(1,Math.abs(w)))-u.sp)*k;u.vx=Math.sin(u.h)*v;u.vz=Math.cos(u.h)*v}else{u.vx+=(dx*sp-u.vx)*k;u.vz+=(dz*sp-u.vz)*k}}else{const k=Math.exp(-dt*8);u.vx*=k;u.vz*=k}}
function dreh(u,h,dt,v=7){u.h=wrap(u.h+clamp(wrap(h-u.h),-v*dt,v*dt))}
function denk(u){const A=u.A;u.tk=R(.3,.55);if(u.tg&&(!u.tg.alive||u.tg.weg||u.tg.team===u.team))u.tg=null;const alt=u.tg;if(alt)alt.zahl=Math.max(0,(alt.zahl||0)-1);let r=A.kugel?3.4:u.wehr||u.klet?7:A.ross?16:11;u.tg=naechst(u,r)||null;
  if(!u.tg&&u.rolle===2)u.tg=null;if(u.tg)u.tg.zahl=(u.tg.zahl||0)+1;
  /* Fernziel für Schützen */if(A.fern&&!(u.tg&&u.tg.p.distanceToSquared(u.p)<9)){let b=null,bs=1e9;const hoch=u.p.y>HOF+4,zu=KU.an&&u.team===1;if(zu&&Math.random()<.45)for(const g of SIEG)if(g.art==='gen'&&g.alive){const d=Math.hypot(g.p.x-u.p.x,g.p.z-u.p.z);if(d<A.fern&&d<bs){bs=d;b=g}}if(!b)for(let i=0;i<14;i++){const o=units[Math.random()*units.length|0];if(!o||o.team===u.team||!o.alive||o.weg||o.tarn>0||zu&&innen(o.p.x,o.p.y+1,o.p.z))continue;const d=Math.hypot(o.p.x-u.p.x,o.p.z-u.p.z);if(d>A.fern+(hoch?14:0)||d<6)continue;if(u.team===0&&!hoch&&o.p.z<-12&&u.p.z>-10)continue;if(u.team===1&&o.p.z>-6&&o.p.y<HOF+5&&u.p.z<-8)continue;if(u.posten&&Math.abs(wrap(Math.atan2(o.p.x-u.p.x,o.p.z-u.p.z)-u.posten.h))>1.5)continue;const s=d*(o.posten||o.wehr?.75:1)*R(.6,1.4);if(s<bs){bs=s;b=o}}u.zf=b}}
const LZ=[{er:.05},{er:.034},{er:.022}];
function verhalten(u,dt){const A=u.A,p=u.p;CT=u.ct;u.cd-=dt;if((u.tk-=dt)<=0)denk(u);const t=u.tg,sp=u.g&&t?A.spd*jagdTempo(u,t,A.spd,dt):A.spd;let mvx=0,mvz=0,v=0,wache=false,blick=null;
  if(u.an){/* Schlag oder Schuss läuft */const a=u.an;a.t+=dt/a.d;const o=a.o;if(o&&o.alive)blick=Math.atan2(o.p.x-p.x,o.p.z-p.z);else if(a.y!==undefined)blick=a.y;if(!a.ok&&a.t>=a.hit){a.ok=true;if(istS(a.n)){if(o&&o.alive&&A.kugel)feuer(u,o);else if(o&&o.alive){D0.set(p.x+Math.sin(u.h)*.5,p.y+1.45,p.z+Math.cos(u.h)*.5);const l=Math.hypot(o.p.x-p.x,o.p.z-p.z)/46;T1.set(o.p.x+(o.vx||0)*l,o.p.y+o.D.h*.55,o.p.z+(o.vz||0)*l);bogenSchuss(u,D0,T1,LZ[u.team===S.team?1:S.lvl].er);SND.sehne(p)}}else treffer(u,o,a)}if(a.t>=1||a.k&&a.k<3&&a.t>.82&&o&&o.alive){u.an=null;if(a.k)u.kz=R0.t;u.cd=istS(a.n)?A.fcd?R(A.fcd*.7,A.fcd*1.5):R(1.4,3):a.k?a.k<3?R(0,.12):A.cd*R(2.2,3.6):A.cd*R(.7,1.3)}if(A.ross&&u.sp>3){mvx=Math.sin(u.h);mvz=Math.cos(u.h);v=sp}}
  else if(u.klet){return klettern(u,dt)}
  else if(t&&t.alive){const dx=t.p.x-p.x,dz=t.p.z-p.z,d=Math.hypot(dx,dz)-(t.D.r-.35),w=Math.atan2(dx,dz);blick=w;wache=true;
    if(A.ross){/* Anreiten, durchbrechen, wenden */if(u.cd<=0&&d<A.rw&&Math.abs(wrap(w-u.h))<.7){u.schlag(t,null,.6+u.sp*.09)}if(u.kehr>0){u.kehr-=dt;mvx=Math.sin(u.kh);mvz=Math.cos(u.kh);v=sp}else if(d<3&&u.sp>4){u.kehr=R(1.4,2.2);u.kh=u.h+R(-.5,.5);v=sp;mvx=dx;mvz=dz}else{mvx=dx;mvz=dz;v=d>A.rw*.7?sp:0}}
    else if(d<A.rw){if(u.cd<=0)u.schlag(t);if(d<A.rw*.5){mvx=-dx;mvz=-dz;v=.8}else if(Math.random()<.02)u.sei=R(-1,1);if(u.sei&&!v){mvx=dz*u.sei;mvz=-dx*u.sei;v=.5}}
    else{mvx=dx;mvz=dz;v=d>4?sp:sp*.7;if(u.wehr){const s=wgS(t.p.x,t.p.z);mvx=s-u.wehr.s}}}
  else if(u.posten){const q=u.posten,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d>.5&&!q.fest){mvx=dx;mvz=dz;v=2.4}else blick=q.h;if(u.zf&&u.zf.alive&&u.cd<=0){u.schlag(u.zf,A.st+'_schuss')}else if(u.zf&&u.zf.alive)blick=Math.atan2(u.zf.p.x-p.x,u.zf.p.z-p.z)}
  else if(u.wehr){/* auf der Mauer ohne Gegner: zur nächsten Treppe */let b=null,bd=1e9;for(const q of TREPPE){if(q.h>WGY+1||q.h<WGY-1)continue;if(q.s===undefined)q.s=wgS(q.b[0],q.b[1]);const d=Math.abs(q.s-u.wehr.s);if(d<bd){bd=d;b=q}}if(b){mvx=b.s-u.wehr.s;v=sp*.75;if(bd<1){u.klet={art:'treppe',t:0,q:b};u.wehr=null;return}}}
  else if(phase==='titel'&&R0.t<0){}
  else if(u.team===S.team&&BEF.art!=='sturm'&&!u.posten&&befehl(u,dt,sp)){mvx=fO.x;mvz=fO.z;v=fO.v;if(fO.b!==null)blick=fO.b;if(A.fern&&u.zf&&u.zf.alive&&v<.1&&u.cd<=0)u.schlag(u.zf,A.st+'_schuss')}
  else{const F=FELD[u.team][zell(p.x,p.z)],folgt=u.folgt>0&&P1&&P1.alive&&P1.team===u.team;
    if(folgt){u.folgt-=dt;const dx=P1.p.x-p.x+u.fx,dz=P1.p.z-p.z+u.fz_,d=Math.hypot(dx,dz);if(d>2.2){mvx=dx;mvz=dz;v=d>8?sp:sp*.7}else blick=P1.yawT}
    else if(A.fern&&u.zf&&u.zf.alive&&F<(A.kugel?700:950)&&!u.lauf){blick=Math.atan2(u.zf.p.x-p.x,u.zf.p.z-p.z);if(u.cd<=0)u.schlag(u.zf,A.st+'_schuss')}
    else if(u.team===0&&(F>u.wach||F>60000)){/* Verteidiger halten ihre Stellung */const s=u.platz;if(s){const dx=s.x-p.x,dz=s.z-p.z,d=Math.hypot(dx,dz);if(d>1.2&&d<60){mvx=dx;mvz=dz;v=d>4?sp*.8:1.6}else blick=s.h}}
    else if(u.team===1&&!R0.offen&&u.rolle===0&&p.z>-66+u.warte&&R0.sturm){blick=0;if(p.z>-54+u.warte){mvz=-1;v=1.6}u.deck=true}
    else if(u.rolle===2&&!R0.offen&&u.leiter){const l=u.leiter,dx=l.x-p.x+u.fx*.25,dz=l.z-p.z-1.2+u.fz_*.25,d=Math.hypot(dx,dz);if(l.zu)u.rolle=0;if(d<4.5)l.w++;if(d<3.2&&l.da>=1&&l.nx<=0){l.nx=1.15;u.klet={art:'leiter',t:0,l}}else if(d>1.6){mvx=dx;mvz=dz;v=sp*.9}else blick=l.h}
    else{const f=feldRicht(u);if(f.d<60000&&(f.x||f.z)){if(f.s===2){/* aufs Tor einschlagen */blick=Math.atan2(f.x,f.z);if(u.cd<=0&&!A.fern){u.schlag(null);u.an.y=blick;u.an.tor=1}}else if(f.s===1){blick=Math.atan2(f.x,f.z);u.fest=(u.fest||0)+dt;if(u.fest>5&&R0.t>110&&u.cd<=0){u.schlag(null,A.fern?'s_hieb1':undefined);u.an.y=blick;u.an.tor=2;u.cd=1}}else{mvx=f.x+(u.fx||0)*.04;mvz=f.z;const marsch=F>340&&!u.lauf&&!A.ross;v=marsch?1.75:A.ross?(F>340?4:sp):sp*(.85+u.sd*.2);if(marsch&&R0.t<R0.vor){v=0;blick=u.team?0:Math.PI}}}}}
  if(u.wehr){const s=Math.sign(mvx);if(v&&Math.abs(mvx)>.2){u.wehr.s+=s*Math.min(v,3.2)*dt;const g=wgPos(u.wehr.s,T0);u.vx=(g.b[0]-g.a[0])/g.L*s*v;u.vz=(g.b[1]-g.a[1])/g.L*s*v;const nx=-(g.b[1]-g.a[1])/g.L,nz=(g.b[0]-g.a[0])/g.L;const X=T0.x-nx*u.wo,Z=T0.z-nz*u.wo;p.x=lerp(p.x,X,1-Math.exp(-dt*6));p.z=lerp(p.z,Z,1-Math.exp(-dt*6))}else u.vx=u.vz=0;u.sp=Math.hypot(u.vx,u.vz)}
  else{gehe(u,mvx,mvz,v,dt);laufe(u,dt)}
  if(A.ross){/* ein Pferd dreht nur im Stand auf der Stelle */if(blick!==null&&u.sp<.8&&!v)dreh(u,blick,dt,1.7)}else if(blick!==null)dreh(u,blick,dt);else if(u.sp>.4)dreh(u,Math.atan2(u.vx,u.vz),dt);
  haltung(u,dt,wache)}
/* Ortswechsel mit Abstand zu Kameraden, Mauern und Bäumen */
function laufe(u,dt){const p=u.p;let px=0,pz=0;nah(p.x,p.z,1.2,o=>{if(o===u||!o.alive||o.weg||o.art==='ramme'&&o.p.z>-32)return;const dx=p.x-o.p.x,dz=p.z-o.p.z,q=dx*dx+dz*dz,r=u.D.r+o.D.r*(o.D.big?1:1)+.14;if(q<r*r&&q>1e-5&&Math.abs(o.p.y-p.y)<1.8){const d=Math.sqrt(q),k=(r-d)/d*(o.A&&u.A&&o.A.ross&&!u.A.ross?1:.5);px+=dx*k;pz+=dz*k}});const m=Math.min(1,dt*9);let nx=p.x+u.vx*dt+px*m,nz=p.z+u.vz*dt+pz*m;
  const c=zell(p.x,p.z);if(!SP_[c]&&u!==P1){if(SP_[zell(nx,p.z)]){nx=p.x;u.vx*=.2}if(SP_[zell(nx,nz)]){nz=p.z;u.vz*=.2}}if(KU.an&&u.team===1&&innen(nx,p.y+.5,nz)&&!innen(p.x,p.y+.5,p.z)){nx=p.x;nz=p.z;u.vx=u.vz=0}geh(p,nx,nz);u.sp=Math.hypot(u.vx,u.vz);
  boden(u,dt)}
/* Schritt mit Felswänden: zu steile Stufen halten auf */
function geh(p,x,z,fl){x=clamp(x,-LIM,LIM);z=clamp(z,-LIM,LIM);if(!fl){if(wandH(x,p.z,p.y))x=p.x;if(wandH(x,z,p.y))z=p.z}p.x=x;p.z=z}
function boden(u,dt){const p=u.p;let f;if(cellAt(p.x,p.z))f=floorAt(p.x,p.z,p.y+.15);else f=surfH(p.x,p.z);if(f<p.y-1.3){stoss(u,u.vx,.5,u.vz,1.2);return}p.y=lerp(p.y,f,1-Math.exp(-dt*(u.sp>5?16:11)))}
function haltung(u,dt,wache){const A=u.A,s=u.sp,st=A.st;if(A.ross){gang(u,dt,u===P1?u.sp0||0:s);if(u.nl&&!u.an){u.clip(null,u.nl.n);u.ut=u.nl.t/u.nl.d;return}if(!u.an)u.clip(null,st==='l'?wache&&s>3?'l_senk':s>4.5?'l_lauf':'l_steh':u.block&&CLIP[st+'_block']?st+'_block':wache||s>4.5?st+'_wacht':st+'_steh');u.ut+=u.an?0:dt*.5;if(u.an)u.ut=u.an.t;return}
  const vor=Math.sin(u.h)*u.vx+Math.cos(u.h)*u.vz;let lo;if(s<.35)lo=wache||u.an?'kampf':'steh';else if(u.an||wache&&s<1.6)lo='schritt';else lo=s<2.5?'geh':'lauf';const vz=vor<-.1?-1:1;u.lt+=dt*vz*(lo==='steh'||lo==='kampf'?.32:lo==='lauf'?s*.31:s*.62+.05);
  if(u.an){u.clip(lo,null);u.ut=u.an.t}else if(u.nl){u.clip(lo,u.nl.n);u.ut=u.nl.t/u.nl.d}else{const nb=u.pfeift>0?'pfiff':st+'_'+(u.block&&(st==='s'||st==='z')?'block':u.deck&&st==='s'?'block':s<.35?(wache?'wacht':'steh'):s<2.5?(wache?'wacht':'geh'):'lauf');u.clip(lo,nb);u.ut+=dt*(s<.35?.3:lo==='lauf'?s*.31:s*.62)*vz}}
/* Klettern auf der Leiter, Gang über die Treppe */
function klettern(u,dt){const k=u.klet,p=u.p;u.vx=u.vz=0;u.sp=0;if(k.art==='leiter'){const l=k.l;if(l.da<1){u.klet=null;stoss(u,0,0,-3);return}k.t+=dt*1.7/l.ty*1.25;const t=k.t;p.set(lerp(l.x,l.tx,t)-Math.sin(l.h)*.25,lerp(l.y,l.ty-.9,t),lerp(l.z,l.tz,t)-Math.cos(l.h)*.25);dreh(u,l.h,dt,12);u.clip('kletter','kletter_o');u.lt+=dt*1.1;u.ut=u.lt;if(t>=1){u.klet=null;u.wehr={s:l.s+R(-.5,.5)};u.wo=R(-.5,.5);p.set(l.ix,WGY,l.iz);u.tk=0;u.lauf=true}}
  else{const q=k.q,L=Math.hypot(q.b[0]-q.a[0],q.b[1]-q.a[1]);const T=k.hoch?1-k.t:k.t;k.t+=dt*3/L;const t=clamp(T,0,1);const ox=p.x,oz=p.z;p.set(lerp(q.b[0],q.a[0],t),0,lerp(q.b[1],q.a[1],t));p.y=lerp(q.h,HOF,t)+.1;u.vx=(p.x-ox)/dt;u.vz=(p.z-oz)/dt;u.sp=3;dreh(u,Math.atan2(u.vx,u.vz),dt);haltung(u,dt,false);if(k.t>=1){u.klet=null;if(k.hoch)u.wehr={s:q.s};u.lauf=true}}}
/* Schlag kommt an */
function treffer(u,o,a){const p=u.p,A=u.A;if(a.tor){const f=feldRicht(u),x=p.x+f.x*1.6,z=p.z+f.z*1.6;if(a.tor===2){blast(x,p.y+1.2,z,1.7,16,.3);puff(x,p.y+1.2,z,'mauer',.8);klirr(p,1);return}holz(x,p.y+1.2,z,2.6);klirr(p,2);return}if(u.lod<2)SND.schwung(p);if(!o||!o.alive)return;const dx=o.p.x-p.x,dz=o.p.z-p.z,d=Math.hypot(dx,dz)-(o.D.r-.35);if(d>A.rw+.7||Math.abs(o.p.y-p.y)>2.4)return;const fr=Math.sin(o.h)*dx+Math.cos(o.h)*dz<0;
  if(o===P1&&o.block&&fr){klirr(o.p,1);shake+=.15;rumble(.5,.3,110);funken(o,3);return}if(o.A&&fr&&!o.b&&Math.random()<o.A.sch){klirr(o.p,1);if(u.lod<1)funken(o,2);return}let n=A.dmg*R(.75,1.25)*a.dm;if(A.st==='p'&&o.A&&o.A.ross)n*=2.2;if(o.fz)n*=.12;schaden(o,n);klirr(o.p,2);if(A.ross&&u.sp>5&&o.art==='mann'&&!o.A.ross)stoss(o,dx*2+u.vx*.8,R(3,5),dz*2+u.vz*.8,2);else if(o.art==='mann'&&!o.b){o.vx+=dx*.9;o.vz+=dz*.9}}
function funken(o,n){for(let i=0;i<n;i++)spark(o.p.x+Math.sin(o.h)*.4,o.p.y+R(1,1.5),o.p.z+Math.cos(o.h)*.4,R(-3,3),R(0,3),R(-3,3))}
function holz(x,y,z,n){let b=-1,bd=5;const l=cellAt(x,z);for(const L of[l,cellAt(x,z+2),cellAt(x,z-2)])if(L)for(const i of L)if(C.st[i]===0&&BL[C.b[i]].art==='tor'){const d=Math.hypot(C.x[i]-x,C.y[i]-y,C.z[i]-z);if(d<bd){bd=d;b=i}}if(b<0)return;C.hp[b]-=n;if(C.hp[b]<=0){detach(b,R(-1,1),1,CT.team?3:-3);SND.crack(x,z)}}

/* ---------- Belagerungsgerät ---------- */
const GER={};
const geraetMat=()=>voxMat({r:.95});
const HF=[0x9a6b40,0x8a5c36,0xa87848],hf=(x,y,z)=>HF[Math.floor(hsh(x>>1,y>>1,z)*3)],GV=.2,gg=p=>voxGeo([{p}],GV,lackFarbe({}));
function tribokGeo(){if(GER.t)return GER.t;const f=new VoxPart(801),a=new VoxPart(802),g=new VoxPart(803),st=new VoxPart(804);
  for(const s of[-1,1]){f.box(s*7,s*7+s*0,0,1,-18,18,hf);f.box(s*8,s*8,0,1,-18,18,hf);for(const z of[-12,0,12])f.stab([s*7,2,z],[s*5,26,0],z?.5:.4,hf);f.stab([s*7,12,-7],[s*7,12,7],.4,'woodD');f.box(s*5,s*5,25,28,-1,1,'eisen');for(const z of[-14,14])cylX(f,2,z,0,3.4,s>0?9:-10,s>0?10:-9,(x,y,q)=>Math.hypot(y,q)<1?'eisen':(Math.abs(y)<.6||Math.abs(q)<.6)?'woodD':Math.hypot(y,q)>2.6?'eisen':hf(x,y,q))}
  for(const z of[-17,-6,6,17])f.box(-7,7,0,1,z,z+1,hf);f.box(-2,2,1,1,-4,18,'woodD');f.box(-5,5,26,27,0,0,'eisen');f.box(-5,5,4,5,-15,-14,'woodD');for(const s of[-1,1])f.box(s*6,s*6,2,7,-15,-14,hf);
  a.box(-1,0,-1,0,-10,14,(x,y,z)=>z%6===0?'seil':hf(x,y,z));a.box(0,0,0,0,15,36,(x,y,z)=>z%7===0?'seil':hf(x,y,z));a.box(-1,0,-1,0,36,37,'eisen');
  g.box(-4,3,-11,-4,-4,3,(x,y,z)=>y===-11||y===-4||(Math.abs(x+.5)>3&&Math.abs(z+.5)>3)?'eisen':hf(x,y,z));g.box(-3,2,-3,-3,-3,2,'stein');for(const s of[-3,2])g.stab([s,-3,0],[s<0?-1:0,0,0],.3,'eisen');
  st.box(-2,2,-2,2,-2,2,(x,y,z)=>hsh(x,y,z)<.4?'steinD':'stein',(x,y,z)=>Math.hypot(x,y,z)<2.9);return GER.t={f:voxGeo([{p:f,o:[0,.5,0]}],GV,lackFarbe({})),a:gg(a),g:gg(g),st:gg(st)}}
class Tribok{constructor(team,x,z,h){const G=tribokGeo();Object.assign(this,{art:'tribok',team,h,alive:true,hp:420,max:420,D:{r:2.2,h:5,big:1},sz:1,cy:2.6,t:R(2,9),w:-.0,ph:0,by:null,name:'Tribok',vx:0,vz:0,sp:0});this.ct={team,by:null};this.mat=geraetMat();this.root=new THREE.Group();this.root.position.set(x,groundH(x,z),z);this.root.rotation.y=h;const A=(p,g)=>{const m=new THREE.Mesh(g,this.mat);m.castShadow=m.receiveShadow=true;p.add(m);return m};A(this.root,G.f);this.arm=new THREE.Group();this.arm.position.set(0,5.35,0);this.root.add(this.arm);A(this.arm,G.a);this.gew=new THREE.Group();this.gew.position.set(0,0,-1.95);this.arm.add(this.gew);A(this.gew,G.g);this.st=new THREE.Mesh(G.st,this.mat);this.st.castShadow=true;scene.add(this.st);scene.add(this.root);this.a0=.62;this.a=this.a0;units.push(this);SIEG.push(this)}
  get p(){return this.root.position}get foe(){return this.alive&&CT.team!==this.team}
  los(T){if(this.ph!==0||!this.alive)return false;this.ph=1;this.pt=0;this.T=T.clone();return true}
  zielA(){const Z=[];if(this.team===1){if(KU.an){const g=pick(gens());return g?new V3(g.p.x+R(-4,4),g.p.y+1,g.p.z+R(-4,4)):null}for(const b of BL)if(b.burg&&b.z<34&&b.art!=='treppe'&&(b.heil??1)>.45)Z.push(b);const b=Math.random()<.1&&TOR&&!R0.offen?{x:0,z:-12,y0:HOF,H:8}:pick(Z);if(!b)return null;return new V3(b.x+R(-3,3),b.y0+(b.H||6)*R(.35,.95),b.z+R(-1.5,1.5))}
    let b=null,n=-1;for(let i=0;i<10;i++){const u=units[Math.random()*units.length|0];if(!u||u.team!==1||!u.alive||u.p.z>-36)continue;let k=u.art==='tribok'?7:0;nah(u.p.x,u.p.z,4,o=>{if(o.team===1)k++;else k-=3});if(k>n){n=k;b=u}}return b?new V3(b.p.x+R(-3,3),b.p.y,b.p.z+R(-3,3)):null}
  upd(dt){if(!this.alive)return;if(this.drin!==P1&&!this.fahrer){if((this.t-=dt)<=0&&this.ph===0&&phase==='kampf'){const z=this.zielA();if(z){const w=Math.atan2(z.x-this.p.x,z.z-this.p.z);this.hz=w;if(Math.abs(wrap(w-this.h))<.05){this.los(z);this.t=R(7,11)}}else this.t=2}if(this.hz!==undefined){this.h=wrap(this.h+clamp(wrap(this.hz-this.h),-.25*dt,.25*dt))}}
    this.root.rotation.y=this.h;if(this.ph===1){this.pt+=dt/.85;const e=Math.min(1,this.pt);this.a=lerp(this.a0,-1.75,e*e*(1.6-.6*e));if(e>.8&&!this.weg2){this.weg2=true;wurf(this,this.T)}if(this.pt>=1){this.ph=2;this.pt=0}}else if(this.ph===2){this.pt+=dt/5;const w=Math.exp(-this.pt*7)*Math.sin(this.pt*26)*.22;this.a=lerp(-1.75+w,this.a0,sstep(.35,1,this.pt));if(this.pt>=1){this.ph=0;this.weg2=false;this.a=this.a0}}
    this.arm.rotation.x=this.a;this.gew.rotation.x=-this.a*.9;const da=this.ph===0||this.ph===1&&!this.weg2;this.st.visible=da;if(da){this.arm.updateMatrixWorld(true);if(this.ph===0)this.st.position.set(0,.85,.9).applyAxisAngle(UP,this.h).add(this.p);else{D0.set(0,0,7.4);this.arm.localToWorld(D0);D1.set(0,-1.4*(1-this.pt*1.5),0);this.st.position.copy(D0).add(D1)}}this.st.scale.setScalar(1.15)}
  stirbt(by){this.alive=false;R0.kill[1-this.team]++;buche(this);mit(CT0,()=>boomFx(this.p.x,this.p.y+1.5,this.p.z,.8,true));SND.rumble(this.p.x,this.p.z,.8);for(let i=0;i<14;i++)rock(this.p.x+R(-1,1),this.p.y+R(1,4),this.p.z+R(-1,1),R(-5,5),R(2,8),R(-5,5),R(.08,.25));feuerOrt(this.p.x,this.p.y+.4,this.p.z,14,1);this.root.rotation.set(.0,this.h,1.25);this.root.position.y+=.6;this.st.visible=false;if(this.fahrer)aussteigen(this.fahrer)}
  dispose(){scene.remove(this.root,this.st);this.mat.dispose();const i=SIEG.indexOf(this);if(i>=0)SIEG.splice(i,1)}}
/* Steinkugel im hohen Bogen */
const STEINE=[];
function wurf(g,T,feuer){const o=new V3(Math.sin(g.h)*2.5,11.6,Math.cos(g.h)*2.5).add(g.p),dx=T.x-o.x,dz=T.z-o.z,d=Math.max(8,Math.hypot(dx,dz)),h=T.y-o.y,G=9.8,a=.72,q=d*Math.tan(a)-h,v=Math.sqrt(G*d*d/(2*Math.cos(a)**2*Math.max(1,q))),m=new THREE.Mesh(felsG,felsM);m.scale.setScalar(.62);m.castShadow=true;scene.add(m);m.position.copy(o);STEINE.push({m,p:m.position,v:new V3(dx/d*v*Math.cos(a),v*Math.sin(a),dz/d*v*Math.cos(a)),ct:{team:g.team,by:g.fahrer||null},t:0});SND.whoosh(o.x,o.z,380,150,1.1,.6);SND.burst(g.p.x,g.p.z,{v:.4,f:700,t:.7,sub:60,r:4000})}
function updSteine(dt){for(let i=STEINE.length-1;i>=0;i--){const s=STEINE[i];s.t+=dt;s.v.y-=9.8*dt;let hitP=false;for(let k=0;k<4&&!hitP;k++){s.p.addScaledVector(s.v,dt/4);if(KU.an&&s.ct.team===1&&innen(s.p.x,s.p.y,s.p.z))hitP=true;else if(s.p.y<surfH(s.p.x,s.p.z)+.3||chunkAt(s.p.x,s.p.y,s.p.z,.3)>=0)hitP=true}s.m.rotation.x+=dt*4;s.m.rotation.z+=dt*2.5;if(Math.random()<.5)part(s.p.x,s.p.y,s.p.z,{c:PCOL.dust,s0:.3,s1:.9,l:.8,a:.16,v:[0,0,0],d:1});
    if(hitP||s.t>14||!drin(s.p.x,s.p.z,-15)){scene.remove(s.m);STEINE.splice(i,1);if(hitP)mit(s.ct,()=>{const p=s.p.clone(),low=p.y-groundH(p.x,p.z)<1.6;hit(p,4.9,150,s.ct.by===P1&&P1?120:80,{cr:low?[1.8,.6]:null,sc:.3,toss:9,sh:1,push:.8});for(let k=0;k<9;k++){puff(p.x+R(-1,1),p.y+R(-.5,1),p.z+R(-1,1),low?'dust':'mauer',R(2,3.6));rock(p.x,p.y+.3,p.z,R(-7,7),R(3,10),R(-7,7),R(.08,.3))}SND.burst(p.x,p.z,{v:.9,f:1500,t:1.1,sub:55,w:.6,r:9000})})}}}
/* Rammbock unter dem Schutzdach */
function rammeGeo(){if(GER.r)return GER.r;const f=new VoxPart(811),s0=new VoxPart(812);
  for(const s of[-1,1]){f.box(s*6,s*6,4,5,-15,15,hf);for(const z of[-14,-5,5,14])f.box(s*6,s*6,6,13,z,z,'woodD');for(const z of[-10,10])cylX(f,3,z,0,3.3,s>0?7:-8,s>0?8:-7,(x,y,q)=>Math.hypot(y,q)<1?'eisen':Math.hypot(y,q)>2.6?'eisen':hf(x,y,q));f.box(s*7,s*7,8,13,-13,13,(x,y,z)=>(z+20)%4===0?'eisen':hf(z,y,1));
    for(let i=0;i<=8;i++){const x=s*(8-i),y=13+Math.floor(i*.75);f.box(x,x,y,y+1,-16,16,(q,v,z)=>(z+20)%5===0?0xa8281f:i%3===0?0xd0342a:0xba3026)}}
  f.box(0,0,20,21,-16,16,'yelM');for(const z of[-14,0,14])f.box(-6,6,4,4,z,z,hf);for(const z of[-16,16])for(let i=0;i<6;i++)f.box(-6+i,6-i,14+i,14+i,z,z,hf,(x)=>Math.abs(x)<7-i);
  s0.box(-1,1,-10,-8,-16,13,(x,y,z)=>(z+20)%6===0?'eisen':hf(x,y,z));s0.box(-2,2,-11,-7,14,17,'eisenL',(x,y)=>!(Math.abs(x)===2&&Math.abs(y+9)===2));s0.box(-1,1,-10,-8,18,19,'eisen');s0.box(0,0,-9,-9,20,21,'eisenL');for(const z of[-9,9])for(const s of[-1,1])s0.box(s,s,-7,0,z,z,'seil');
  return GER.r={f:voxGeo([{p:f,o:[0,.5,0]}],GV,lackFarbe({})),s:gg(s0)}}
class Ramme{constructor(){const G=rammeGeo();Object.assign(this,{art:'ramme',team:1,h:0,alive:true,hp:650,max:650,D:{r:1.9,h:3.6,big:1},sz:1,cy:1.8,t:0,ph:0,name:'Rammbock',vx:0,vz:0,sp:0});this.ct={team:1,by:null};this.mat=geraetMat();this.root=new THREE.Group();const x=wegX(-104);this.root.position.set(x,groundH(x,-104),-104);const A=(p,g)=>{const m=new THREE.Mesh(g,this.mat);m.castShadow=m.receiveShadow=true;p.add(m);return m};A(this.root,G.f);this.stamm=new THREE.Group();this.stamm.position.y=3.6;this.root.add(this.stamm);A(this.stamm,G.s);scene.add(this.root);units.push(this);SIEG.push(this)}
  get p(){return this.root.position}get foe(){return this.alive&&CT.team!==this.team}
  upd(dt){if(!this.alive||phase!=='kampf')return;const p=this.p;const auf=TOR&&TOR.fiel,rein=auf&&p.z>-20;let z=rein?9:R0.sturm&&!auf?-16.2:Math.max(p.z,-80);let v=0;if(p.z<z-.1&&R0.t>4)v=1.7;if(v&&p.z>-34)v=1.2;p.z+=v*dt;const X=rein&&p.z>-6?-9:wegX(p.z);p.x=lerp(p.x,X,dt*(rein?.35:1));const g=(q)=>floorAt(wegX(q),q,p.y+1.6),y0=g(p.z-2),y1=g(p.z+2);p.y=lerp(p.y,(y0+y1)/2-.02,1-Math.exp(-dt*6));this.root.rotation.set(-Math.atan2(y1-y0,4),Math.atan2(wegX(p.z+1)-wegX(p.z-1),2)*(v?1:1),0,'YXZ');
    if(p.z>-16.8&&!auf){this.t+=dt;const u=(this.t%2.7)/2.7;this.stamm.position.z=u<.6?-1.5*sstep(0,.6,u):lerp(-1.5,.9,Math.min(1,(u-.6)/.12))*(u<.72?1:1-(u-.72)/.28);if(u>.7&&!this.k){this.k=1;mit(this.ct,()=>{const x=p.x,zz=p.z+4.2;blast(x,p.y+1.7,zz,2.7,95,.5);for(const b of[TOR])if(b)for(let i=b.first;i<b.last;i++)if(C.st[i]===0&&Math.random()<.5)C.hp[i]-=14});SND.burst(p.x,p.z,{v:1,f:900,t:.9,sub:52,w:.8,r:12000});shake+=.5/(1+cam.position.distanceToSquared(p)*.003);for(let i=0;i<5;i++)puff(p.x+R(-1,1),p.y+R(1,3),p.z+4,'dust',1.4)}if(u<.5)this.k=0}else this.stamm.position.z*=.95}
  stirbt(by){this.alive=false;R0.kill[0]++;buche(this);boomFx(this.p.x,this.p.y+1.5,this.p.z,.7,true);feuerOrt(this.p.x,this.p.y+1,this.p.z,16,1.2);feuerOrt(this.p.x,this.p.y+2,this.p.z+2,14,1);SND.rumble(this.p.x,this.p.z,.8);this.mat.userData.u.uBurn.value=1;this.root.rotation.z=.25;later(20,()=>{weg(this);if(phase==='kampf'&&!(TOR&&TOR.fiel)&&HEER[1].rammen>0){HEER[1].rammen--;new Ramme()}})}
  dispose(){scene.remove(this.root);this.mat.dispose();const i=SIEG.indexOf(this);if(i>=0)SIEG.splice(i,1)}}

/* ---------- Fahnen und Feuerkörbe ---------- */
let fahI;
function initFahnen(){const g=new THREE.BoxGeometry(1.9,1.25,.05,8,1,1);g.translate(.95,-.63,0);const m=patch(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.95,envMapIntensity:.9}),'fahne',s=>{s.vertexShader=rep(s.vertexShader,[['#include <common>','#include <common>\nuniform float uTime;varying vec2 vQ;varying float vT;attribute float aT;varying vec3 vO;'],['#include <beginnormal_vertex>','float ph=uTime*5.5+instanceMatrix[3].x*.7+instanceMatrix[3].z*.4;float ww=position.x*.17;vec3 objectNormal=normalize(normal+vec3(-cos(position.x*3.4-ph)*ww*2.6,0.,0.)*abs(normal.z)*sign(normal.z));'],['#include <begin_vertex>','vec3 transformed=position;transformed.z+=sin(position.x*3.4-ph)*ww;transformed.y-=position.x*position.x*.05;vQ=vec2((position.x-.95)/.62,(position.y+.63)/.62);vT=aT;vO=position;']]);
    s.fragmentShader=rep(s.fragmentShader,[['#include <common>','#include <common>\nvarying vec2 vQ;varying float vT;varying vec3 vO;uniform sampler2D tNoise;uniform vec3 uHaus;\n'+WAPPEN],['#include <map_fragment>','vec2 pz=floor(vO.xy*10.+.01);if(pz.x>14.){float k=abs(pz.y+6.);if(k<(pz.x-14.)*1.2)discard;}diffuseColor.rgb=wappen(vQ+vec2(.25,0.),vT,0.)*(.9+.16*fract(sin(dot(pz,vec2(12.9,78.2)))*437.));']])});ENVM.push({m,k:.9});
  fahI=new THREE.InstancedMesh(g,m,90);g.setAttribute('aT',new THREE.InstancedBufferAttribute(new Float32Array(90),1));fahI.frustumCulled=false;fahI.castShadow=true;scene.add(fahI)}
const BANN={y:0};
function drawFahnen(){let n=0;const A=fahI.geometry.attributes.aT;const w=Math.atan2(-U.uWind.value.y,U.uWind.value.x);const put=(x,y,z,s,t,r=w)=>{M4.compose(P3.set(x,y,z),Q4.setFromAxisAngle(UP,r),S3.set(s,s,s));fahI.setMatrixAt(n,M4);A.array[n++]=t};
  for(const f of FAHNE){if(C.st[f.i]!==0)continue;if(f.wand){continue}put(f.x,f.y,f.z,f.s,flagT(f.t))}
  put(BANNER.x,BANNER.y+6.4,BANNER.z,1.5,flagT(R0.erob>.99?1:0));fahI.count=n;fahI.instanceMatrix.needsUpdate=true;A.needsUpdate=true}
let mast;function initBanner(){const m=new VoxPart(821);m.box(0,0,0,33,0,0,(x,y)=>y>31?'yelM':'woodM');m.box(-4,4,0,0,-4,4,'stein');m.box(-3,3,1,1,-3,3,'steinD');m.box(-2,2,2,2,-2,2,'stein');mast=new THREE.Mesh(voxGeo([{p:m,o:[0,.5,0]}],.2,lackFarbe({})),geraetMat());mast.castShadow=true;scene.add(mast);
  const k=new VoxPart(822);k.box(0,0,-8,-1,0,0,'eisen');sym(k,1,1,-9,-9,0,0,'eisen');k.box(0,0,-9,-9,-1,1,'eisen');k.box(-2,2,0,2,-2,2,'eisen',(x,y,z)=>Math.abs(x)===2||Math.abs(z)===2||!y);k.box(-1,1,1,1,-1,1,'m_glut');const kg=voxGeo([{p:k}],.1,lackFarbe({x:{m_glut:0xff7a1c}}));const I=new THREE.InstancedMesh(kg,geraetMat(),40);I.castShadow=true;I.frustumCulled=false;scene.add(I);korbI=I}
let korbI;function bannerOrt(){mast.position.set(BANNER.x,BANNER.y,BANNER.z);FEUER.length=Math.min(40,FEUER.length);FEUER.forEach((f,i)=>{f[1]=f[1]<1?groundH(f[0],f[2])+.95:Math.max(f[1],groundH(f[0],f[2])+.9);M4.makeTranslation(f[0],f[1],f[2]);korbI.setMatrixAt(i,M4)});korbI.count=FEUER.length;korbI.instanceMatrix.needsUpdate=true}
let feT=0;function updFeuer(dt){if((feT-=dt)>0)return;feT=.07;const zu=WELT.zuk;for(const[x,y,z,k]of FEUER){const d=(x-cam.position.x)**2+(z-cam.position.z)**2;if(d>9000||d>2500&&Math.random()<.5)continue;if(zu){gl2(x+R(-.15,.15)*k,y+R(.1,.5),z+R(-.15,.15)*k,tld(0),R(.25,.45)*k,R(.3,.55),[0,R(.6,1.4),0]);continue}part(x+R(-.12,.12)*k,y+.25,z+R(-.12,.12)*k,{c:[.09,.07,.05],s0:.34*k,s1:.5*k,l:R(.4,.75),a:.85,h:.95,hd:1.05,v:[R(-.2,.2),R(1.2,2.2),R(-.2,.2)],d:.6,g:-1.2});if(Math.random()<.1)spark(x,y+.4,z,R(-.6,.6),R(1.5,3.5),R(-.6,.6))}}

/* ---------- Schlachtverlauf ---------- */
function mannen(t){let n=HEER[t].res.length;for(const u of units)if(u.team===t&&u.alive&&u.art==='mann'&&!u.npc&&!u.schlaf)n++;return n}
let schT=0;function updSchlacht(dt){R0.t+=dt;if((schT-=dt)>0)return;schT=.5;let a=0,v=0,vfeld=0;for(const u of units){if(!u.alive||u.weg)continue;const d=Math.hypot(u.p.x-BANNER.x,u.p.z-BANNER.z);if(d<BANNER.r&&u.p.y<BANNER.y+5)u.team?a+=u===P1?3:1:v+=u===P1?3:1;if(u.team===0&&u.p.z<-32&&u.art==='mann')vfeld++}
  const auf=(()=>{let n=0;if(!TOR)return true;for(let i=TOR.first;i<TOR.last;i++)if(C.st[i]===0)n++;return n<TOR.n0*.45})();if(auf&&TOR&&!TOR.fiel){TOR.fiel=true;for(let i=TOR.first;i<TOR.last;i++)if(C.st[i]===0)detach(i,R(-2,2),R(0,2),R(2,5));NAVD.add(TOR);if(phase==='kampf'){toast('Das Tor ist gefallen!',2.6);SND.horn(1)}}
  if(TOR2&&!TOR2.fiel){let n=0;for(let i=TOR2.first;i<TOR2.last;i++)if(C.st[i]===0)n++;if(n<TOR2.n0*.45){TOR2.fiel=true;for(let i=TOR2.first;i<TOR2.last;i++)if(C.st[i]===0)detach(i,R(-2,2),R(0,2),R(2,5));NAVD.add(TOR2)}}
  /* offen: Weg vom Vorfeld bis in den Hof ohne Mauer */const d0=FELD[1][zell(0,-44)],d1=FELD[1][zell(0,6)];const off=TOR&&TOR.fiel||pfadFrei();if(off&&!R0.offen){R0.offen=true;if(phase==='kampf'&&!(TOR&&TOR.fiel)){toast('Bresche in der Mauer!',2.6);SND.horn(1)}for(const u of units)if(u.A)u.deck=false}
  if(!R0.sturm&&!KU.an&&R0.t>R0.vor+4&&vfeld<=R0.feld0*.15){R0.sturm=true;if(phase==='kampf'){toast('Sturm auf die Burg!',2.4);SND.horn(1)}for(const u of units)if(u.team===0&&u.A&&!u.posten&&u.p.z<-32){u.platz={x:u.p.x,z:u.p.z,h:Math.PI}}}
  for(const u of units)if(u.rolle===0&&u.team===1)u.deck=R0.sturm&&!R0.offen&&u.p.z>-70;
  for(const b of BL)if(b.burg&&(b.dirtyH!==lostC)){let n=0;for(let i=b.first;i<b.last;i++)if(C.st[i]===0)n++;b.heil=n/b.n0;b.dirtyH=lostC}
  if(phase!=='kampf'||R0.sieger>=0)return;if(BERG&&BERG.heil<.55&&!BERG.fiel){BERG.fiel=true;toast('Der Bergfried stürzt!',3);HEER[0].res.length=Math.round(HEER[0].res.length*.4);SND.horn(1)}
  R0.erob=clamp(R0.erob+(a>v?( .5*Math.min(1,(a-v)/4)/30):v>a?-.5/16:0),0,1);R0.a=a;R0.v=v;if(R0.erob>=1)ende(1,'Das Banner der Burg ist erobert.');else if(mannen(1)<=0)ende(0,'Das Belagerungsheer ist aufgerieben.');else if(mannen(0)<=0)ende(1,'Die Burg hat keine Verteidiger mehr.')}
/* Gibt es einen freien Weg durch die Ringmauer? kleine Flutung */
const PFQ=new Int32Array(NG*NG),PFS=new Uint8Array(NG*NG);function pfadFrei(){PFS.fill(0);let h=0,t=0;const z=zell(0,8);PFQ[t++]=zell(0,-44);PFS[PFQ[0]]=1;while(h<t){const k=PFQ[h++];if(k===z)return true;for(const d of[1,-1,NG,-NG]){const q=k+d;if(q<0||q>=NG*NG||PFS[q]||SP_[q])continue;PFS[q]=1;PFQ[t++]=q}}return false}

/* ---------- Ein Bild für alle ---------- */
let fT=0;
function updHeer(d0){let dt=d0;raster();if(!fOn&&(fT-=dt)<=0){fT=.3;feldStart(fTeam===0?1:fTeam===1&&BEF.art!=='sturm'?2:0)}feldWeiter(5200);if(NAVD.size){for(const b of NAVD)netzNeu(b);NAVD.clear()}
  const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z,g=S.q==='niedrig'?.6:S.q==='hoch'?1.4:1,near=11*g,mid=25*g,weitw=46*g;
  for(let i=units.length-1;i>=0;i--){const u=units[i];if(!u)continue;CT=u.ct||CT0;dt=d0*zk(u.team);if(u.tarn>0)u.tarn-=d0;if(u.art==='tribok'||u.art==='ramme'||u.art==='gen'){if(!(u.frz>0))u.upd(dt);continue}if(u.art!=='mann')continue;const d=Math.hypot(u.p.x-cx,u.p.y-cy,u.p.z-cz);u.lod=d<near||u===P1?0:d<mid?1:d<weitw?2:3;u.dist=d;u.fl=Math.max(0,u.fl-dt*4);u.bl=Math.max(0,u.bl-dt*7);u.schutz=Math.max(0,u.schutz-dt);if(u.shield>0)u.shield-=dt;nlTakt(u,dt);
    if(u.b){u.flug(dt);if(u.b){u.clip('flug','flug_o');u.lt+=dt*1.3;u.ut=u.lt}if(!u.alive)u.tot+=dt;else continue}
    if(!u.alive){u.tot+=dt;if(!u.b&&u.lo[0]==='t'){u.lt=Math.min(1,u.lt+dt*1.15);u.ut=u.lt}if(u!==P1&&(u.raus&&(u.raus+=dt*.5)>2.6||u.tot>60)){weg(u);const k=TOTE.indexOf(u);if(k>=0)TOTE.splice(k,1)}continue}
    if(u.liegt>0){u.liegt-=dt;if(u.liegt<=0){u.clip('steh',u.A.st+'_steh')}else continue}
    if(u.frz>0){u.vx=u.vz=u.sp=0;continue}if(u===P1&&!himmel)continue;if(u.brn>0&&!u.wehr&&!u.klet&&!u.A.ross&&u.art==='mann'&&(!u.posten||!u.posten.fest||u.p.y<HOF+2)&&phase==='kampf'){panik(u,dt);continue}if(phase!=='kampf'){lebtHier(u,dt);continue}if(u.sieg){u.vx=u.vz=u.sp=0;u.an=null;u.lt+=dt*.4;u.ut+=dt*1.3;if(u.A.ross)gang(u,dt,0);u.clip(u.A.ross?null:'kampf','jubel');continue}verhalten(u,dt)}
  dt=d0;updLeitern(dt);updPfeile(dt);updSteine(dt);updZukunft(dt)}
/* Was die Kamera sieht, kommt in die Zeichenlisten */
const FR=new THREE.Frustum(),FM=new THREE.Matrix4(),FS=new THREE.Sphere();
function drawHeer(){hStart();FR.setFromProjectionMatrix(FM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));for(const u of units){if(u.art!=='mann'||u.unsicht||u!==P1&&!himmel&&u.team===S.team&&(u.fA||u.A.ross?3.4:1.3)>Math.hypot(u.p.x-cam.position.x,u.p.z-cam.position.z)&&Math.abs(u.p.y+1.5-cam.position.y)<3)continue;FS.center.set(u.p.x,u.p.y+1,u.p.z);FS.radius=u.dist<40?7:2.6;if(!FR.intersectsSphere(FS))continue;const zu=(u.frz>0?u.stn?2+.97*Math.min(1,(u.frA||0)/.35):.42:u.verk?-.85:u.brn>0?-.3:0)+(u.alive?0:.005)/* Kennung für Gefallene, siehe zeitlupe.js */,sink=u.raus>1?(u.raus-1)*.5:0,sd=u.sd+Math.min(1,u.team),fl=cf(u.lo,u.lt),fu=cf(u.up,u.ut),y=u.p.y-sink;
    if(u.tier){hPut(u.typ,u.lod,u.p.x,y,u.p.z,u.h,cf(u.alive?u.pf||'pf_steh':'pf_tot',u.lt),0,sd,u.fl,u.q||u.b&&u.b.q,u.gr,0,0,0,zu);continue}
    if(u.A.ross&&u.alive){malRoss(u,sd,zu,sink);continue}
    if(u.A.ross){const bk=u.A.ross===2,pf='pf_tot';hPut(bk?'bike':'pferd',u.lod,u.p.x,y,u.p.z,u.h,cf(bk?'bk'+pf.slice(2):pf,u.lt),0,sd,u.fl,u.q||u.b&&u.b.q,u.gr,0,0,0,zu);if(!u.alive){hPut(u.typ,u.lod,u.p.x+Math.cos(u.h)*1.3,y,u.p.z-Math.sin(u.h)*1.3,u.h,fl,fu,sd,u.fl,null,u.gr,0,0,0,zu);continue}}
    const b=u.b;hPut(u.typ,u.lod,u.p.x,y,u.p.z,u.h+(u.nlW||0),fl,fu,sd,u.tarn>0?-2:u.fl,b?(b.q.w<0?QN.set(-b.q.x,-b.q.y,-b.q.z,-b.q.w):b.q):null,u.gr,u.pl,u.pu,u.bl,zu)}malPferd();hEnde();drawEis();drawPfeile();drawLaser();drawLeitern();drawFahnen()}
const QN=new THREE.Quaternion();

/* ---------- Fertigkeiten der Ritter, Schützen und Reiter (Teil der Zauberliste) ---------- */
const umkreis=(p,r,team,fn)=>nah(p.x,p.z,r+2,o=>{if(!o.alive||o.team===team||o.weg)return;const dx=o.p.x-p.x,dz=o.p.z-p.z,d=Math.hypot(dx,dz)-o.D.r+.35;if(d<r&&Math.abs(o.p.y-p.y)<3)fn(o,dx,dz,d)});
const KAMPF={
  wirbel(C){const u=C.u,d=.85;u.schlag(null,u.A.st==='z'?'z_hieb1':'s_hieb1',0);u.an.d=d;u.an.y=undefined;u.dreht=d;SND.whoosh(null,0,350,1200,.7,.45);const done=new Set();ef({n:0,upd(){if(this.t>.12)umkreis(u.p,3.4,u.team,(o,dx,dz)=>{if(done.has(o))return;done.add(o);const l=Math.hypot(dx,dz)||1;schaden(o,95*zF());klirr(o.p,2);if(o.art==='mann'&&!o.A.ross)stoss(o,dx/l*7,R(4,6),dz/l*7,3)});return this.t<d&&u.alive}})},
  horn(C){const u=C.u;SND.horn(u.team);let n=0;const L=units.filter(o=>o.art==='mann'&&o.alive&&o.team===u.team&&o!==u&&!o.posten&&!o.wehr&&!o.klet).sort((a,b)=>a.p.distanceToSquared(u.p)-b.p.distanceToSquared(u.p)).slice(0,Math.round(30*zF()));for(const o of L)if(o.p.distanceTo(u.p)<45){o.folgt=26;o.lauf=true;o.hp=Math.min(o.max*(1.2+.1*zF()),o.hp+o.max*.35*zF());n++}ring(u.p,[1.6,1.1,.4],16,.8);u.clip(null,'jubel');u.ruft=1.1;if(u===P1)toast(n?n+' Mann folgen dir':'Niemand in der Nähe',1.6)},
  hagel(C,T){const u=C.u,p=onG(T.p.x,T.p.z);SND.sehne(u.p);for(let i=0;i<46;i++)later(.5+i*.035,()=>{const x=p.x+R(-6.5,6.5),z=p.z+R(-6.5,6.5),d=C.dir();if(i%9===0)SND.sehne(p);T0.set(x-d.x*26+R(-2,2),p.y+44,z-d.z*26+R(-2,2));D1.set(x,p.y,z).sub(T0).normalize();const q=pfeil(u.ct,T0,D1,34,70*zF());q.vy+=2.6})},
  brand(C,T){const u=C.u;SND.sehne(u.p);const s=C.src();for(let i=-1;i<2;i++){const t=T.p.clone().addScaledVector(new V3(C.dir().z,0,-C.dir().x),i*2.2);const q=bogenSchuss(u,s,t,.004,56,95*zF(),1);q.gross=1}},
  preschen(C){const u=C.u;u.presch=3.2*zD();u.prK=zF();if(u.A.ross===2)SND.rocket(u.p);else if(u.A.ross)SND.wiehern(u.p);SND.whoosh(null,0,200,700,.6,.4)}
};
