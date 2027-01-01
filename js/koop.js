/* ========== Zusammen in einer Welt ==========
   Jeder rechnet seine eigene Figur. Gegner rechnet der, der zuerst am Ort war („Herr“ des Ortes, hr), die anderen sehen Abbilder (u.fern).
   Wer ein Abbild trifft, schickt den Treffer an den, der es rechnet. Zauber der anderen laufen hier noch einmal ab (CT.fern):
   Sie zerlegen Häuser und machen Lärm, tun aber keiner Figur etwas, das entscheidet allein der Absender.
   Abgebrochene Mauerstücke werden zusätzlich als Liste verglichen, damit die Städte überall gleich kaputt sind. */
HEER.push({lv:{},res:[],geraet:[],held:[]});TEAMF[2]={n:'Rivale',f:'#ff5bd0',h:'#c23a9a'};FARBE[2]=['feuer','feuer'];
const KIN=[...Object.keys(ART).map(k=>'m'+k),...Object.keys(BE).map(k=>'w'+k),...Object.keys(KIND).map(k=>'p'+k)],KNR={};KIN.forEach((k,i)=>KNR[k]=i);
const ANL=Object.keys(CLIP),ANR={};ANL.forEach((k,i)=>ANR[k]=i);
const zahlOk=(...L)=>L.every(v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<1e7);
const KO={av:new Map(),herr:false,seit:0,hits:new Map(),gc:0,geist:new Map(),alt:'',bund:[true,true,true],ihr:[true,true,true],frist:{},rec:0,sig:0,brk:null,neu:[],q:[],still:0};
const realm=()=>OW.gruft?(OW.gruft.vk?'v:'+OW.gruft.vk:'g:'+OW.gruft.i+','+OW.gruft.j):'w';
const platz=()=>OW.reist||laedt?'':OW.gruft?realm():OW.da?OW.da.k:'';
const X0=()=>OW.gruft?0:OW.i*SG,Z0=()=>OW.gruft?0:OW.j*SG;
const freund=nr=>KO.bund[nr]!==false&&KO.ihr[nr]!==false,avTeam=nr=>freund(nr)?S.team:2;
const MP=()=>NETZ.an&&NETZ.leute.size>0;
const imOrt=p=>p.pl&&p.pl===platz()&&!p.lad;
const orts=()=>[...KO.av.values()].filter(imOrt);

/* ---------- Zustand der eigenen Figur ---------- */
let pT=0,pV=0;
function sendeIch(dt){if(!MP()||!P1)return;const n=[...KO.av.values()].some(a=>a.rl===realm()&&(a.rl!=='w'||Math.hypot(a.x-X0()-P1.p.x,a.z-Z0()-P1.p.z)<520));if((pT-=dt)>0)return;pT=n?(NETZ.direkt()?.06:.1):.8;
  const u=P1,o=u.b&&u.art==='mann'?u.b.c.y-.95:u.p.y,f=(u.alive?1:0)|(u.A&&u.A.ross?2:0)|(u.fly?4:0)|(u.onG?8:0)|(u.hold?16:0)|(u.block?32:0)|(laedt||OW.reist?64:0)|(u.liegt>0||u.b?128:0)|(u.schutz>0?256:0)|(ZL.an?512:0);
  NETZ.sende('p',[realm(),FNR[u.kl]??0,Math.round((X0()+u.p.x)*20),Math.round(o*20),Math.round((Z0()+u.p.z)*20),Math.round((u.art==='mann'?u.h:u.yawT)*100),Math.round((u.art==='mann'?AU.e:u.el||0)*100),Math.round((u.vx||0)*10),Math.round((u.vz||0)*10),f,Math.round(Math.max(0,u.hp)),Math.round(u.max),platz(),KO.herr?1:0,Math.round(D.bei),KO.bund.map(b=>b?1:0).join(''),D.rang,Object.keys(D.frei).length,lvVon(D.fig),wpText()],{u:1})}
NETZ.info=()=>D?[realm(),FNR[D.fig]??0]:[];
NETZ.hoer.p=(p,a)=>{if(!zahlOk(...a.slice(1,12))||typeof a[0]!=='string')return;let v=KO.av.get(p.nr);if(!v){v={nr:p.nr,x:a[2]/20,y:a[3]/20,z:a[4]/20,h:0,t0:0};KO.av.set(p.nr,v)}
  const neu=v.rl!==a[0]||Math.hypot(a[2]/20-v.x,a[4]/20-v.z)>25;v.rl=a[0].slice(0,24);v.fig=FIG[a[1]]?a[1]:0;v.nx=a[2]/20;v.ny=a[3]/20;v.nz=a[4]/20;v.nh=a[5]/100;v.el=a[6]/100;v.vx=a[7]/10;v.vz=a[8]/10;v.f=a[9];v.hp=a[10];v.max=Math.max(1,a[11]);v.pl=(a[9]&64)?'':String(a[12]||'').slice(0,24);v.lad=!!(a[9]&64);v.hr=a[13]===1;v.bei=+a[14]||0;v.rg=+a[16]||0;v.an=+a[17]||0;v.lv=clamp(+a[18]||1,1,99);v.zeit=performance.now();if(neu){v.x=v.nx;v.y=v.ny;v.z=v.nz;v.h=v.nh}
  const b=String(a[15]||'111')[NETZ.nr]!=='0';if(b!==KO.ihr[p.nr]){KO.ihr[p.nr]=b;bundMeld(p.nr,b,1)}};
/* Bündnis: gilt nur, wenn beide es wollen */
function bundMeld(nr,b,von){const n=SPIELER[nr].n;if(von){toast(b?n+' bietet dir ein Bündnis an':n+' hat das Bündnis gekündigt!',2.8);SND.horn(b?0:1)}else toast(b?'Bündnis mit '+n+(KO.ihr[nr]?' steht':' angeboten'):'Du bist jetzt Gegner von '+n,2.4);KO.frist[nr]=time+4;leuteHud(1)}
function bundSetz(nr,b){KO.bund[nr]=b;D.bund=KO.bund.slice();bundMeld(nr,b,0);pT=0;speichern()}

/* ---------- Abbilder der Mitspieler ---------- */
function avBau(v){const f=FIG[v.fig],x=v.x-X0(),z=v.z-Z0(),t=avTeam(v.nr);let u;KO.still++;try{if(f.w){u=heldHin(f.k,t,x,z,3);u.bot=null;freeUp(u)}else{u=neuHeld(f.k,x,z,v.h);u.bot=null}}finally{KO.still--}u.team=t;u.kl=f.k;u.fern=1;u.nr=v.nr;u.name=SPIELER[v.nr].n;u.ct={team:t,by:u,k:1,fern:1};u.wct=u.ct;u.p.set(x,v.y,z);u.halt_={};const m=!f.w;u.ctx={u,c:u.ctx.c,hex:u.ctx.hex,src:m?()=>new V3(u.p.x+Math.sin(u.h)*.55,u.p.y+1.5*(u.A.ross?1.5:1),u.p.z+Math.cos(u.h)*.55):u.ctx.src,dir:()=>new V3(Math.sin(m?u.h:u.yawT),0,Math.cos(m?u.h:u.yawT)),get base(){return u.p}};v.u=u;v.k=f.k;return u}
const avWeg=v=>{const u=v.u;v.u=null;if(u&&!u.weg){CT=CT0;for(const id in u.halt_)try{mit(u.ct,()=>HOLD[id].off(u.ctx,u.halt_[id].T,u.halt_[id].st))}catch(e){}weg(u)}};
function avTakt(dt){const n=performance.now();for(const[nr,v]of KO.av){if(!NETZ.leute.has(nr)&&n-(v.zeit||0)>2500){avWeg(v);KO.av.delete(nr);leuteHud(1);continue}
    const k=1-Math.exp(-dt*(NETZ.direkt()?14:9)),vor=Math.min(.3,(n-v.zeit)/1000+.03);v.x+=(v.nx+v.vx*vor-v.x)*k;v.z+=(v.nz+v.vz*vor-v.z)*k;v.y+=(v.ny-v.y)*k;v.h+=wrap(v.nh-v.h)*k;
    const da=P1&&v.rl===realm()&&!v.lad&&!OW.reist&&(v.rl!=='w'||Math.hypot(v.x-X0()-P1.p.x,v.z-Z0()-P1.p.z)<340);if(!da){if(v.u)avWeg(v);continue}
    let u=v.u;if(u&&(u.weg||!units.includes(u)))u=v.u=null;if(u&&v.k!==FIG[v.fig].k){ring(u.p,lin(SPIELER[nr].f).toArray().map(c=>c*1.6),4,.6);avWeg(v);u=null}if(!u){if(!(v.f&1))continue;u=avBau(v)}
    const t=KO.frist[nr]>time?S.team:avTeam(nr);if(u.team!==t){u.team=t;u.ct.team=t}u.max=v.max;if(v.f&1){u.hp=Math.max(1,v.hp);if(!u.alive){avWeg(v);avBau(v)}}else if(u.alive){CT=CT0;u.hp=0;u.alive=false;if(u.art==='mann'){u.tot=0;u.an=null;u.clip('tot1','tot_o1');u.lt=u.ut=0;TOTE.push(u)}ring(u.p,[2,.5,.4],5,.6)}
    u.schutz=v.f&256?.3:0}}
/* läuft statt der Computer-Steuerung */
function fernLauf(u,dt){if(u.nr!==undefined&&!u.gid){const v=KO.av.get(u.nr);if(!v)return;const x=v.x-X0(),z=v.z-Z0();if(u.art==='mann'){if(!u.alive)return;if(!!(v.f&2)!==!!u.A.ross&&!ART[u.typ].ross)aufS(u,!!(v.f&2));u.p.set(x,v.y,z);u.h=v.h;u.vx=v.vx;u.vz=v.vz;u.sp=Math.hypot(v.vx,v.vz);u.sp0=u.sp;u.block=!!(v.f&32);u.onG=!!(v.f&8);anLauf(u,dt);haltung(u,dt,true)}
      else{u.yawT=v.h;u.el=v.el;u.vx=v.vx;u.vz=v.vz;u.fly=!!(v.f&4);u.onG=!u.fly;u.hold=!!(v.f&16);if(u.leap)u.leap=null;u.move(dt,0,0,0,1);u.p.set(x,v.y,z);u.sp=Math.hypot(v.vx,v.vz)}haltLauf(u,dt);return}
  /* Gegner */const g=u.g_;if(!g)return;const k=1-Math.exp(-dt*9),vor=Math.min(.35,(performance.now()-g.t)/1000);if(u.art==='mann'){if(u.b){u.flug&&u.flug(dt);haltung(u,dt,false);return}if(!u.alive)return;const x=g.x-X0()+g.vx*vor,z=g.z-Z0()+g.vz*vor,d=Math.hypot(x-u.p.x,z-u.p.z);if(d>14)u.p.set(x,g.y,z);u.p.x+=(x-u.p.x)*k;u.p.z+=(z-u.p.z)*k;u.p.y+=(g.y-u.p.y)*k;u.h+=wrap(g.h-u.h)*k;u.vx=g.vx;u.vz=g.vz;u.sp=Math.hypot(g.vx,g.vz);u.sp0=u.sp;anLauf(u,dt,1);haltung(u,dt,u.schlaf?false:true)}
  else if(u.art==='wesen'){if(!u.alive)return u.move(dt,0,0,0);const x=g.x-X0()+g.vx*vor,z=g.z-Z0()+g.vz*vor;u.yawT=g.h;u.vx=g.vx;u.vz=g.vz;u.fly=!!(g.f&4);u.onG=!u.fly;if(u.leap)u.leap=null;const a=u.p.x,b=u.p.y,c=u.p.z;u.move(dt,0,0,0,1);const w=Math.hypot(x-a,z-c)>16?1:k;u.p.set(a+(x-a)*w,b+(g.y-b)*w,c+(z-c)*w);u.sp=Math.hypot(g.vx,g.vz);haltLauf(u,dt)}
  else{const x=g.x-X0()+g.vx*vor,z=g.z-Z0()+g.vz*vor;const a=u.p.x,c=u.p.z,h=u.h;u.v=Math.hypot(g.vx,g.vz);u.yawT=g.w;u.update(dt,u.v>.3?.4:0,0);const w=Math.hypot(x-a,z-c)>16?1:k;u.p.x=a+(x-a)*w;u.p.z=c+(z-c)*w;u.h=h+wrap(g.h-h)*w}}
/* Schlag oder Schuss eines Abbilds zu Ende führen, ohne Schaden */
function anLauf(u,dt,schuss){const a=u.an;if(!a)return;a.t+=dt/a.d;if(schuss&&!a.ok&&a.t>=a.hit){a.ok=true;const o=a.o;if(istS(a.n)&&o&&!o.weg)mit(u.ct,()=>{if(u.A.kugel)feuer(u,o);else{D0.set(u.p.x+Math.sin(u.h)*.5,u.p.y+1.45,u.p.z+Math.cos(u.h)*.5);bogenSchuss(u,D0,T1.set(o.p.x,o.p.y+1.1,o.p.z),.02,46,0);SND.sehne(u.p)}});else SND.schwung(u.p)}if(a.t>=1)u.an=null}
function haltLauf(u,dt){for(const id in u.halt_||{}){const h=u.halt_[id];h.t+=dt;if(h.t>9||!u.alive){delete u.halt_[id];try{mit(u.ct,()=>HOLD[id].off(u.ctx,h.T,h.st))}catch(e){}continue}try{mit(u.ct,()=>HOLD[id].upd(u.ctx,h.T,dt,h.st))}catch(e){delete u.halt_[id]}}}
for(const n of['verhalten','botW','botP','lebtHier']){const a=window[n];if(typeof a==='function')window[n]=function(u,dt){if(u.fern)return fernLauf(u,dt);if(n==='botW'&&!u.bot&&u!==P1)return u.move(dt,0,0,0);return a(u,dt)}}

/* ---------- Namen für Ziele: Mitspieler 0 bis 2, Gegner ab 10 ---------- */
const refV=o=>!o?-1:o===P1||o===ICH?NETZ.nr:o.nr!==undefined&&!o.gid?o.nr:o.gid||-1;
const refZ=r=>r<0?null:r===NETZ.nr?P1:r<3?(KO.av.get(r)||{}).u||null:KO.geist.get(r)||units.find(u=>u.gid===r)||null;

/* ---------- Zauber mitschicken und nachspielen ---------- */
let zTief=0;const meinR=u=>u&&!u.fern&&!u.scheinbar&&(u===P1||u.gid);
const wt=T=>[Math.round((X0()+T.p.x)*10),Math.round(T.p.y*10),Math.round((Z0()+T.p.z)*10),refV(T.o),T.b?1:0];
function sendeZ(u,id,ph,T){if(!MP()||!orts().length&&realm()!=='w')return;NETZ.sende('c',[u===P1?-1:u.gid,id,ph,...(T&&T.p?wt(T):[0,0,0,-1,0])],{u:ph===3})}
function zauberHaken(){for(const id in CAST){const a=CAST[id];CAST[id]=function(C,T){if(!CT.fern&&!zTief&&C&&meinR(C.u)&&T)sendeZ(C.u,id,0,T);zTief++;try{return a.call(this,C,T)}finally{zTief--}}}
  for(const id in HOLD){const h=HOLD[id],on=h.on,off=h.off,upd=h.upd;if(!on)continue;h.on=function(C,T,st){if(!CT.fern&&C&&meinR(C.u))sendeZ(C.u,id,1,T);return on.call(this,C,T,st)};h.off=function(C,T,st){if(!CT.fern&&C&&meinR(C.u))sendeZ(C.u,id,2,T);return off.call(this,C,T,st)};h.upd=function(C,T,dt,st){if(!CT.fern&&C&&meinR(C.u)&&st&&(st.kz=(st.kz||0)-dt)<=0){st.kz=.12;sendeZ(C.u,id,3,T)}return upd.call(this,C,T,dt,st)}}}
NETZ.hoer.c=(p,a)=>{const[r,id,ph,x,y,z,o,b]=a;if(typeof id!=='string'||!zahlOk(r,ph,x,y,z,o))return;const v=KO.av.get(p.nr);if(!v||v.rl!==realm()||!P1||laedt||OW.reist)return;const u=r<0?v.u:KO.geist.get(r);if(!u||!u.alive||!u.fern||!SP[id])return;const T={p:new V3(x/10-X0(),y/10,z/10-Z0()),o:refZ(o),b:!!b};u.halt_=u.halt_||{};
  try{if(ph===0){if(Object.hasOwn(CAST,id)){if(u.cast)u.cast(.5);u.pl=0;mit(u.ct,()=>CAST[id](u.ctx,T))}}else if(ph===1){if(Object.hasOwn(HOLD,id)){const h=u.halt_[id]={st:{},T,t:0};mit(u.ct,()=>HOLD[id].on(u.ctx,T,h.st))}}else{const h=u.halt_[id];if(!h)return;h.t=0;if(T.p.x||T.p.z)h.T=T;if(ph===2){delete u.halt_[id];mit(u.ct,()=>HOLD[id].off(u.ctx,h.T,h.st))}}}catch(e){delete u.halt_[id];if(NETZ.log.length<40)NETZ.log.push('Zauber '+id+': '+e.message)}};

/* ---------- Treffer: wer darf wem etwas tun ---------- */
const leerK=o=>({c:cen(o).clone(),v:new V3(),w:new V3(),q:new THREE.Quaternion(),m:1,ct:CT,held:null,zug:null,t:0,on:false,tot:true,ref:{}});
function trefferZu(o,n){const by=CT.by;if(o.schutz>0||o.nr!==undefined&&!o.gid&&freund(o.nr)&&by===P1)return;if(o.gid){if(o.frz>0&&o.art==='mann')n*=1.4;if(by===P1&&o.art==='mann')n*=by.fz?1.15:SG_AUS[S.lvl];else if(o.art==='mann')n*=.52;else n*=.8;if(o.shield>0)n*=.2;if(o.A)n*=CT.stich?1:Math.min(1,o.A.pa+.25)}else if(by===P1)n*=.55;
  const r=refV(o);if(r<0)return;const k=r+'|'+refV(by),h=KO.hits.get(k)||{r,b:refV(by),n:0};h.n+=n;KO.hits.set(k,h);o.fl=Math.min(1,.35+n*.012);if(by===P1){mark(false);if(performance.now()-(KO.tz||0)>90){KO.tz=performance.now();SND.treff(false)}}}
let hiT=0;function sendeTreffer(dt){if((hiT-=dt)>0||!KO.hits.size)return;hiT=.09;NETZ.sende('h',[realm(),[...KO.hits.values()].map(h=>[h.r,Math.round(h.n*10),h.b])]);KO.hits.clear()}
NETZ.hoer.h=(p,a)=>{if(a[0]!==realm()||!Array.isArray(a[1])||laedt||OW.reist)return;for(const e of a[1].slice(0,60)){if(!Array.isArray(e)||!zahlOk(...e))continue;const[r,n10,b]=e,n=Math.min(6000,n10/10),o=r<3?(r===NETZ.nr?P1:null):units.find(u=>u.gid===r&&!u.fern);if(!o||!o.alive||n<=0)continue;const by=refZ(b);if(r<3&&b<3&&freund(p.nr)&&!(KO.frist[p.nr]>time))continue;
    mit({team:by?by.team:2,by:by||null,k:1,roh:r>=3?1:0,vonFern:1},()=>schaden(o,n))}};
/* Einfrieren, Anzünden, Umwerfen … auf dem Gerät ausführen, das die Figur rechnet */
const RPC=['frieren','zuenden','schlaf','versteinern','festhalten','tossV','stoss'];
for(let i=0;i<RPC.length;i++){const n=RPC[i],a=window[n];if(typeof a!=='function')continue;window[n]=function(o,...r){if(CT.fern)return n==='tossV'?leerK(o):false;if(o&&o.fern){const k=refV(o);if(k>=0&&MP()&&!(o.nr!==undefined&&!o.gid&&freund(o.nr)&&CT.by===P1)&&o.alive){const t=o.rpT||(o.rpT={});if(!(t[n]>time)){t[n]=time+.14;NETZ.sende('e',[realm(),i,k,refV(CT.by),...r.slice(0,4).map(v=>Math.round((+v||0)*100))])}}return n==='tossV'?leerK(o):true}return a(o,...r)}}
NETZ.hoer.e=(p,a)=>{const[rl,i,r,b,...w]=a;if(rl!==realm()||!RPC[i]||!zahlOk(r,b,...w)||laedt||OW.reist)return;const o=r===NETZ.nr?P1:units.find(u=>u.gid===r&&!u.fern);if(!o||!o.alive||r<3&&b<3&&freund(p.nr))return;const by=refZ(b),v=w.slice(0,4).map(x=>clamp(x/100,-40,40));mit({team:by?by.team:2,by:by||null,k:1},()=>window[RPC[i]](o,...v))};
{const a=lift;lift=function(o){if(CT.fern)return leerK(o);if(o.fern){if(o.gid&&!o.gross_&&o.alive&&o.art!=='panzer'){uebernehm(o);return a(o)}return leerK(o)}return a(o)}}
{const a=schaden;schaden=function(o,n){if(CT.fern)return;if(o.fern){if(o.alive&&n>0&&!CT.welt)trefferZu(o,n);return}a(o,n)}}
/* Gerufene Helfer der anderen sind nur Bild */
for(const n of['neuW','neuM','neuP']){const a=window[n];window[n]=function(...r){const u=a(...r);if((CT.fern||CT.gast)&&!KO.still){u.scheinbar=1;u.ct={...u.ct,fern:1};if(u.wct)u.wct=u.ct;u.schutz=1e9;u.weg_=1}return u}}

/* ---------- Gegner: Herr schickt, die anderen zeigen ---------- */
const istGeg=u=>u.team===FT()&&!u.npc&&!u.fern&&!u.weg&&(u.art==='mann'||u.art==='wesen'||u.art==='panzer')&&!u.scheinbar;
const neuGid=()=>10+NETZ.nr+3*(++KO.gc);
let mgT=0,mN=0;function sendeGegner(dt){if(!KO.herr){for(const u of units)if(!u.gid&&istGeg(u))u.gid=neuGid();return}if((mgT-=dt)>0)return;mgT=NETZ.direkt()?.1:.16;for(const u of units)if(!u.gid&&istGeg(u))u.gid=neuGid();if(!orts().length&&![...KO.av.values()].some(v=>v.u))return;const voll=++mN%14===0,L=[];
  for(const u of units){if(!u.gid||u.fern||u.weg||!u.alive)continue;const s=u.sn||(u.sn=[0,0,0,-1]),x=X0()+u.p.x,z=Z0()+u.p.z,bew=Math.hypot(x-s[0],z-s[1])>.08||Math.abs(u.h-s[2])>.05||u.hp!==s[3];if(!voll&&!bew)continue;u.sn=[x,z,u.h,u.hp];const zt=zk(u.team),vx=(u.art==='panzer'?Math.sin(u.h)*u.v:u.vx||0)*zt,vz=(u.art==='panzer'?Math.cos(u.h)*u.v:u.vz||0)*zt,e=[u.gid,KNR[(u.art==='mann'?'m':u.art==='wesen'?'w':'p')+(u.typ||u.kind)],Math.round(x*20),Math.round(u.p.y*20),Math.round(z*20),Math.round((u.art==='wesen'?u.yawT:u.h)*100),Math.round(u.hp),(u.schlaf?1:0)|(u.fly?4:0)|(u.b?8:0)|(u.gross_?16:0),Math.round(vx*10),Math.round(vz*10)];if(voll||!u.sv){u.sv=1;e.push(Math.round(u.max),Math.round((u.gr||1)*100),u.bname||'',Math.round((u.art==='wesen'?u.sz:1)*100),Math.round((u.yaw||0)*100));if(u.platz)e.push(Math.round(X0()+u.platz.x),Math.round(Z0()+u.platz.z))}else if(u.art==='panzer')e.push(0,0,'',0,Math.round((u.yaw||0)*100));L.push(e)}
  if(L.length||voll)for(let i=0;i<Math.max(1,L.length);i+=45)NETZ.sende('m',[platz(),realm(),L.slice(i,i+45),voll&&L.length<=45?1:0],{u:1,w:voll})}
NETZ.hoer.m=(p,a)=>{const[pl,rl,L,ganz]=a;if(rl!==realm()||!Array.isArray(L)||laedt||OW.reist||!P1)return;if(pl===platz()&&KO.herr){if(p.nr<NETZ.nr)herrAb();else return}const da=new Set(),jetzt=performance.now();
  for(const e of L.slice(0,60)){if(!Array.isArray(e)||!zahlOk(...e.slice(0,10)))continue;const[g,k,x,y,z,h,hp,f,vx,vz]=e;if(g<10||!KIN[k])continue;da.add(g);if(units.some(u=>u.gid===g&&!u.fern))continue;let u=KO.geist.get(g);if(u&&(u.weg||!units.includes(u))){KO.geist.delete(g);u=null}const lx=x/20-X0(),lz=z/20-Z0();if(!u){if(Math.hypot(lx-P1.p.x,lz-P1.p.z)>330||e.length<14||KO.tote&&KO.tote.has(g))continue;u=geistBau(g,KIN[k],lx,y/20,lz,e);if(!u)continue}
    u.pl_=pl;const G=u.g_;G.x=x/20;G.y=y/20;G.z=z/20;G.h=h/100;G.vx=vx/10;G.vz=vz/10;G.f=f;G.t=jetzt;if(e.length>13&&e[10]>0)u.max=e[10];if(e.length>14)G.w=e[14]/100;if(e.length>16&&zahlOk(e[15],e[16]))u.hm_=[e[15],e[16]];u.hp=Math.max(1,hp);u.schlaf=f&1?1:0}
  if(ganz)for(const[g,u]of KO.geist)if(u.pl_===pl&&!da.has(g)&&u.alive)geistWeg(g)};
function geistBau(g,kk,x,y,z,e){const k=kk.slice(1),t=FT();let u;KO.still++;const c0=CT;CT=CT0;try{if(kk[0]==='m'){u=neuM(k,t,x,z,0,1);einw(u);const s=(+e[11]||100)/100;u.gr=s;if(s>1.3){u.sz=s;u.D={...u.D,r:u.D.r*s,h:u.D.h*s}}}else if(kk[0]==='w'){u=heldHin(k,t,x,z,1);u.bot=null;const s=(+e[13]||100)/100;if(Math.abs(s-u.sz)>.02){u.D={...u.D,sz:u.D.sz*s/u.sz};u.m.scale.setScalar(u.sz);u.cy=u.D.h*.6*u.sz}}else{u=neuP(k,t,x,z,0);u.bx=x}}catch(err){return null}finally{KO.still--;CT=c0}
  u.gid=g;u.fern=1;u.p.set(x,y,z);u.wach=0;u.schutz=0;u.ct={team:t,by:u,k:1,fern:1};if(u.wct)u.wct=u.ct;u.halt_={};u.max=+e[10]||u.max;u.gross_=e[7]&16?1:0;if(typeof e[12]==='string'&&e[12])u.bname=e[12].slice(0,30);u.g_={x:0,y,z:0,h:0,vx:0,vz:0,f:0,w:0,t:performance.now()};if(u.root&&u.art==='wesen'&&u.D.fly)u.fly=!!(e[7]&4);KO.geist.set(g,u);return u}
function geistWeg(g){const u=KO.geist.get(g);KO.geist.delete(g);if(u&&!u.weg)weg(u)}
/* Abbild wird echte Figur auf diesem Gerät */
function echt(u){KO.geist.delete(u.gid);u.fern=0;u.ct={team:u.team,by:u,k:u.art==='wesen'?.9:1};if(u.wct)u.wct=u.ct;if(u.art==='wesen')u.bot={cd:R(.5,2),s:[0,0,0,0]};else if(u.art==='panzer')u.bot={d:0,wx:u.p.x,wz:u.p.z};if(!u.schlaf){u.wach=1e5;u.lauf=true}if(!u.platz)u.platz=u.hm_&&!OW.gruft?{x:u.hm_[0]-X0(),z:u.hm_[1]-Z0(),h:u.h}:{x:u.p.x,z:u.p.z,h:u.h};u.vx=u.vx||0;u.vz=u.vz||0;u.sv=0}
function uebernehm(u){const g=u.gid;echt(u);u.schlaf=0;u.wach=1e5;NETZ.sende('o',[realm(),g,Math.round(u.hp)])}
NETZ.hoer.o=(p,a)=>{if(a[0]!==realm()||!zahlOk(a[1],a[2]))return;const u=units.find(u=>u.gid===a[1]&&!u.fern);if(!u||u===P1)return;if(u.b)u.b=null;u.fern=1;u.ct={team:u.team,by:u,k:1,fern:1};if(u.wct)u.wct=u.ct;u.halt_={};u.bot=null;u.pl_='';u.g_={x:X0()+u.p.x,y:u.p.y,z:Z0()+u.p.z,h:u.h,vx:0,vz:0,f:0,w:0,t:performance.now()};KO.geist.set(u.gid,u)};
/* Übernommene Gegner schickt ihr neuer Besitzer auch dann, wenn er nicht Herr ist */
let uT=0;function sendeEinzeln(dt){if(KO.herr||(uT-=dt)>0)return;uT=.12;const L=[];for(const u of units)if(u.gid&&!u.fern&&u.alive&&!u.weg)L.push([u.gid,KNR[(u.art==='mann'?'m':u.art==='wesen'?'w':'p')+(u.typ||u.kind)],Math.round((X0()+u.p.x)*20),Math.round(u.p.y*20),Math.round((Z0()+u.p.z)*20),Math.round(u.h*100),Math.round(u.hp),u.fly?4:0,Math.round((u.vx||0)*zk(u.team)*10),Math.round((u.vz||0)*zk(u.team)*10),Math.round(u.max),Math.round((u.gr||1)*100),u.bname||'',Math.round((u.art==='wesen'?u.sz:1)*100),0]);if(L.length)NETZ.sende('m',['-',realm(),L.slice(0,40),0],{u:1})}
/* Angriffe und Schüsse der Gegner zeigen */
{const a=Mann.prototype.schlag;Mann.prototype.schlag=function(z,n,dm){a.call(this,z,n,dm);if(MP()&&!this.fern&&!CT.fern&&(this.gid||this===P1)&&this.an&&orts().length)NETZ.sende('a',[this===P1?-1:this.gid,ANR[this.an.n]??0,refV(z),Math.round(this.an.d*100)],{u:1})}}
NETZ.hoer.a=(p,a)=>{if(!zahlOk(...a))return;const[r,n,z,d]=a,v=KO.av.get(p.nr),u=r<0?v&&v.u:KO.geist.get(r);if(!u||u.art!=='mann'||!u.alive||!u.fern||!CLIP[ANL[n]])return;u.schlag(refZ(z),ANL[n]);if(u.an)u.an.d=clamp(d/100,.2,4)};
{const a=schiess;schiess=function(u,k,t){if(MP()&&!u.fern&&!CT.fern&&(u.gid||u===P1)&&t&&orts().length)NETZ.sende('f',[u===P1?-1:u.gid,k,Math.round((X0()+t.x)*10),Math.round(t.y*10),Math.round((Z0()+t.z)*10)],{u:1});return a(u,k,t)}}
NETZ.hoer.f=(p,a)=>{const[r,k,x,y,z]=a;if(!zahlOk(r,x,y,z)||!Object.hasOwn(AMMO,k))return;const u=r<0?(KO.av.get(p.nr)||{}).u:KO.geist.get(r);if(u&&u.fern&&u.art==='panzer'&&u.alive)mit(u.ct,()=>{try{schiess(u,k,new V3(x/10-X0(),y/10,z/10-Z0()))}catch(e){}})};
/* Tod eines Gegners: alle in der Nähe bekommen ihren Anteil */
{const a=faellt;faellt=function(o,by){const g=o.gid&&!o.fern&&o.team===FT()&&o.alive;a(o,by);if(g&&!o.alive)gegTot(o,by)}}
{const a=Panzer.prototype.stirbt;Panzer.prototype.stirbt=function(by){const g=this.gid&&!this.fern&&this.team===FT()&&this.alive;a.call(this,by);if(g)gegTot(this,by)}}
function gegTot(o,by){if(o.gt)return;o.gt=1;const k=by===P1?NETZ.nr:by&&by.nr!==undefined?by.nr:-1,w=wertG_(o),x=Math.round(X0()+o.p.x),z=Math.round(Z0()+o.p.z);if(MP())NETZ.sende('k',[realm(),o.gid,k,x,z,w,o.beute||'',o.stufe_||0]);beuteKill(w,k,o.p.x,o.p.z,o.beute||'',o.p.y)}
KO.tote=new Set();NETZ.hoer.k=(p,a)=>{const[rl,g,k,x,z,w,b]=a;if(rl!==realm()||!zahlOk(g,k,x,z,w)||laedt)return;KO.tote.add(g);if(KO.tote.size>400)KO.tote=new Set([...KO.tote].slice(200));const u=KO.geist.get(g);if(u&&u.alive){KO.geist.delete(g);u.gid=0;const c=CT;CT=CT0;try{const by=refZ(k);u.schutz=0;if(u.stirbt){u.gt=1;u.stirbt(by===P1?P1:null)}else{u.gt=1;faellt(u,by===P1?P1:null)}}finally{CT=c}}beuteKill(clamp(w,0,400),k,x-X0(),z-Z0(),typeof b==='string'&&Object.hasOwn(FNR,b)?b:'',u?u.p.y:undefined)};

/* ---------- Wer ist Herr des Ortes ---------- */
function herrAb(){KO.herr=false;for(const u of units.slice())if(!u.fern&&u!==P1&&!u.b&&(u.gid||istGeg(u)))weg(u);TRUPPS.length=0}
const andererHerr=()=>orts().some(v=>v.hr);
let hrT=0,ohne_=0;function herrTakt(dt){const p=platz();if(p!==KO.alt){KO.alt=p;KO.ortZeit=time;ohne_=0;KO.herr=!!p&&KO.fuer===p&&KO.wird;pT=0}if(!p||(hrT-=dt)>0)return;hrT=.3;
  if(KO.herr){for(const v of orts())if(v.hr&&v.nr<NETZ.nr){herrAb();KO.wird=false;break}return}
  if(andererHerr()){ohne_=0;return}if((ohne_+=.3)<1.5||orts().some(v=>v.nr<NETZ.nr))return;/* der alte Herr ist weg */KO.herr=KO.wird=true;KO.fuer=p;const L=[];for(const[g,u]of[...KO.geist])if(u.alive&&!u.weg&&(u.pl_===p||!u.pl_)){echt(u);L.push(u)}if(L.length&&typeof uebernahme==='function')uebernahme(L)}
/* fragt der Ortsbau, bevor er Gegner hinstellt */
function darfStellen(k){const h=![...KO.av.values()].some(v=>v.pl===k&&!v.lad&&v.hr);KO.fuer=k;KO.wird=KO.herr=h;pT=0;return h}

/* ---------- Kaputte Mauern abgleichen: alles, was irgendwo bricht, bricht überall ---------- */
const b64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function packen(L){L.sort((a,b)=>a-b);let s='',v=0;for(const i of L){let d=i-v;v=i;while(d>31){s+=b64[32|d&31];d>>=5}s+=b64[d]}return s}
function* entpacken(s){let v=0,d=0,m=0;for(let q=0;q<s.length;q++){const c=b64.indexOf(s[q]);if(c<0)return;d|=(c&31)<<m;if(c&32){m+=5;if(m>20)return;continue}v+=d;d=m=0;yield v}}
let bT=0;function mauerTakt(dt){/* Eingegangene Brüche nach und nach ausführen */if(KO.q.length){let n=0;while(KO.q.length&&n<70){const i=KO.q.pop();if(i<CN&&C.st[i]===0){n++;if(n<26&&(C.x[i]-cam.position.x)**2+(C.z[i]-cam.position.z)**2<16000)detach(i,R(-2,2),R(0,3),R(-2,2),1);else{detach(i,0,0,0,.2)}if(KO.brk)KO.brk[i]=1}}}
  if((bT-=dt)>0)return;bT=1.1;const p=platz();if(!p||OW.bau||!KO.bereit||KO.bereit!==p)return;if(!KO.brk||KO.brk.length<CN||KO.bs!==bauSig()){if(KO.bs!==undefined&&KO.bs!==bauSig()&&KO.brk&&KO.brk.pl===p){const n=new Uint8Array(CN+64);n.set(KO.brk.subarray(0,Math.min(KO.brk.length,CN)));n.pl=p;KO.brk=n}else{KO.brk=new Uint8Array(CN+64);KO.brk.pl=p}KO.bs=bauSig()}
  if(!orts().length)return;const L=[];for(let i=0;i<KO.fest;i++)if(!KO.brk[i]&&C.st[i]!==0){KO.brk[i]=1;L.push(i)}if(L.length)NETZ.sende('b',[p,KO.fest,packen(L)])}
const bauSig=()=>KO.fest;
function ortFertig(k){KO.fest=CN;KO.bereit=k;KO.brk=new Uint8Array(CN+64);KO.brk.pl=KO.bereit;KO.bs=KO.fest;KO.q.length=0;if(MP())later(.4,()=>NETZ.sende('bq',[KO.bereit]))}
NETZ.hoer.b=(p,a)=>{if(a[0]!==platz()||a[0]!==KO.bereit||a[1]!==KO.fest||typeof a[2]!=='string')return;for(const i of entpacken(a[2]))if(i<KO.fest&&C.st[i]===0)KO.q.push(i)};
NETZ.hoer.bq=(p,a)=>{if(a[0]!==platz()||a[0]!==KO.bereit)return;const L=[];for(let i=0;i<KO.fest;i++)if(C.st[i]!==0)L.push(i);if(L.length)NETZ.sende('b',[a[0],KO.fest,packen(L)],{an:p.nr})};

/* ---------- Kommen und Gehen ---------- */
NETZ.hoer.da=p=>{toast(SPIELER[p.nr].n+' ist da!',2.4);SND.horn(0);pT=0;leuteHud(1)};
NETZ.hoer.fort=p=>{toast(SPIELER[p.nr].n+' ist weg',2);const v=KO.av.get(p.nr);if(v){avWeg(v);KO.av.delete(p.nr)}leuteHud(1)};
NETZ.hoer.hi=()=>{};NETZ.hoer.stat=()=>leuteHud(1);
function koopTakt(dt){if(CT!==CT0)CT=CT0;if(!NETZ.an){if(!KO.herr)KO.herr=true;for(const u of units)if(!u.gid&&istGeg(u))u.gid=neuGid();return}avTakt(dt);herrTakt(dt);sendeGegner(dt);if(MP()){sendeIch(dt);sendeTreffer(dt);sendeEinzeln(dt);mauerTakt(dt)}else KO.hits.clear();for(const[g,u]of KO.geist)if(u.weg||!u.alive)KO.geist.delete(g);else if(performance.now()-u.g_.t>5000)geistWeg(g)}
