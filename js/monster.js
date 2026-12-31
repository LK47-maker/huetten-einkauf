/* ========== Monster in der Heldenhalle ==========
   Verbindet den gemeinsamen Kern (monster-kern.js) mit Treffern, Mauern, Funken und Klängen der Heldenhalle.
   Dieselben sechs Monster laufen auch in „Voxel-Magie Stadt“. */
const MONSTER=(()=>{
const FC=new Map(),lf=h=>{let c=FC.get(h);if(!c){const q=lin(h);c=[q.r,q.g,q.b];FC.set(h,c)}return c},mal=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const wutF=u=>u&&u.wut>time?1.75:1,OFFEN=new Set(),GEO={};
const mann=o=>o.art==='mann';
const los_=o=>{const b=koerperVon(o);if(b)b.held=null};
/* viele gleiche Würfelformen auf einmal, Lage je Stück */
function viele(key,bau,vs,n,o={}){const g=GEO[key]||(GEO[key]=voxGeo([{p:(p=>(bau(p),p))(new VoxPart(971)),o:[0,0,0]}],vs,lackFarbe({})));let m;
  if(o.f)m=o.leucht?patch(new THREE.MeshBasicMaterial({color:0xffffff}),'mvl',()=>{}):patch(new THREE.MeshStandardMaterial({roughness:.35}),'mvf',()=>{});else m=voxMat({r:.7});if(o.nebel===0)m.fog=false;
  const M=new THREE.InstancedMesh(g,m,n),e=new THREE.Euler(),q=new THREE.Quaternion(),p=new V3(),s=new V3(),Z=new V3(0,0,1),A=new THREE.Matrix4(),N=new THREE.Matrix4().makeScale(0,0,0);M.frustumCulled=false;M.castShadow=!o.leucht;M.receiveShadow=!o.leucht;for(let i=0;i<n;i++){M.setMatrixAt(i,N);if(o.f){const c=lin(pick(o.f));if(o.leucht)c.multiplyScalar(3);M.setColorAt(i,c)}}scene.add(M);
  const V={M,setz(i,x,y,z,k,rx,ry,rz,sy=1){A.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),s.set(k,k*sy,k));M.setMatrixAt(i,A)},dir(i,x,y,z,d,r,l){A.compose(p.set(x,y,z),q.setFromUnitVectors(Z,s.copy(d).normalize()),s.set(r,r,l));M.setMatrixAt(i,A)},weg(i){M.setMatrixAt(i,N)},fertig(){M.instanceMatrix.needsUpdate=true},drop(){if(!OFFEN.has(V))return;OFFEN.delete(V);scene.remove(M);m.dispose();M.dispose()}};OFFEN.add(V);return V}
const E={R,clamp,V3,THREE,vp,h3:hsh,n3:rausch,t:()=>time,
  cen:o=>cen(o,new V3()),nah(p,r,f){const L=[];zielR(p,r,o=>L.push(o));for(const o of L)if(o.alive&&!o.weg)f(o)},naechst:(p,r,S)=>nearestT(p,r,S,false),
  weh(o,n,u){hurt(o,n*wutF(u));if(u&&u.wut>time&&u.alive)u.hp=Math.min(u.max,u.hp+u.max*.022)},
  stoss(o,x,y,z,s=3){tossV(o,x,y,z,s)},
  zieh(o,p,k,dt,dreh){if(o.schutz>0||o.D.big&&o.art==='wesen')k*=.4;const b=lift(o);if(b.held)return;const c=cen(o,T3),dx=p.x-c.x,dz=p.z-c.z,l=Math.hypot(dx,dz)||1,v=Math.min(11,2+l*1.6)*k,w=dreh?Math.min(9,2+l*1.3):0,q=Math.min(1,dt*5/Math.sqrt(b.m||1));b.v.x+=(dx/l*v-dz/l*w-b.v.x)*q;b.v.z+=(dz/l*v+dx/l*w-b.v.z)*q;const h=c.y-p.y;if(h<1.5)b.v.y+=(9.8+(1.5-h)*9)*dt;b.t=0},
  halt(o,V){const b=lift(o);b.held=(b.held||new V3()).copy(V);b.t=0;if(o.art==='wesen'||o===P1)o.packT=time+5},
  los(o,x,y,z,dm){los_(o);wegwerfen(o,x,y,z,dm);if(!mann(o)&&o.art==='panzer'){const b=koerperVon(o);if(b)b.v.set(x*.8,y,z*.8)}},
  kleben(o,s){if(!wJa(o))return;festhalten(o,s);if(mann(o)){o.cd=Math.max(o.cd||0,s*.6)}else if(o.art==='wesen'){o.vx=o.vz=0;o.stun=Math.max(o.stun||0,.4)}},kalt:(o,s)=>frieren(o,s),lahm(o,s){if(mann(o)&&o!==P1)festhalten(o,Math.min(s,.45));else o.stT=time+s},
  greifbar:o=>wJa(o)&&(mann(o)||o.art==='panzer'&&o.D.r<4||o.art==='wesen'&&!o.D.big&&!o.asche)&&!(koerperVon(o)&&koerperVon(o).held)&&!((o===P1||o.art==='wesen')&&o.packT>time)&&!o.klet&&!o.drin,
  klein:o=>mann(o)&&o!==P1&&o!==ICH,dick:o=>o.D.r*(o.sz||1),
  schluck(o,u){o.shield=0;hurt(o,1e5);if(!o.alive){o.unsicht=true;o.b=null;o.lo='tot1';o.tot=61}else los_(o)},
  lebt:o=>o.alive&&!o.weg,wach:u=>u.alive&&!u.weg&&!(u.frz>0),heil(u,k){if(u.alive)u.hp=Math.min(u.max,u.hp+u.max*k)},gr:u=>u.sz,
  maul:u=>u.hand(new V3()),schulter(u){u.m.updateMatrixWorld(true);return(u.b.a70||u.b.tip).getWorldPosition(new V3())},
  boden:(x,z)=>surfH(x,z),stand:(x,z,y)=>floorAt(x,z,y),rand(p){p.x=clamp(p.x,-LIM,LIM);p.z=clamp(p.z,-LIM,LIM)},fest_:p=>chunkAt(p.x,p.y,p.z,.15)>=0,
  mauer(p,r,w){if(chunkAt(p.x,p.y,p.z,r*.6)>=0)blast(p.x,p.y,p.z,r,w*PW.w,.7)},krater(p,r,d){if(!gesperrt(p.x,p.y,p.z))crater(p.x,p.z,r,d)},
  schlag(p,r,d,o={}){zRoh(hit)(p,r*.8,o.w||90,d*wutF(o.u),{cr:o.kr,toss:o.stoss||0,sc:0,sh:0,push:1})},
  schuss:o=>schuss(o),ef:o=>ef(o),spaeter:(s,f)=>later(s,f),viele,
  teil(a,x,y,z,h,s,l,vx=0,vy=0,vz=0,g=0){const c=lf(h);part(x,y,z,a==='g'?{c:mal(c,4.5),k:1,a:1,s0:s/2.6,s1:s/7,l,v:[vx,vy,vz],d:.8,g}:{c,k:1,a:1,s0:s/2.6,s1:s/6,l,v:[vx,vy,vz],d:.8,g})},
  stein:(x,y,z,vx,vy,vz,s,f)=>rock(x,y,z,vx,vy,vz,s*.62,f),
  linie(h,w){const c=mal(lf(h),1.6);return{setz(a,b){beam(a,b,w,c,1)},drop(){}}},
  ring(p,h,r,d){ringR(p,mal(lf(h),1.7),r,d)},welle(p,r){druck(new V3(p.x,p.y+1,p.z),r,1)},licht(x,y,z,h,k){flash(x,y,z,k,h)},kam(p,k){shake+=k/(1+cam.position.distanceToSquared(p)*.003)},
  wisch:(a,b,d,v)=>SND.whoosh(null,0,a,b,d,v*.7),heul(a,b,d,v){SND.ton(a,b,d,v*.5,'sawtooth');SND.ton(a*1.01,b*1.02,d,v*.6,'triangle')},knurr(a,b,d,v){SND.ton(a,b,d,v*.7,'sawtooth')},
  bumm:(p,k)=>SND.boom(p.x,p.z,k*.8),rumpel:(p,k)=>SND.rumble(p.x,p.z,k),klick:f=>SND.ton(f,f*.6,.08,.08,'square'),klirr:o=>klirr(o.p,1),plopp:n=>SND.ton(260+n*50,90+n*20,.16,.12,'sine'),
  platsch(p,k){SND.burst(p.x,p.z,{v:.45*k,f:1900,fe:.25,t:.45,sub:70,r:4000})},zisch(p){SND.burst(p.x,p.z,{v:.3,f:7500,fe:.5,t:1.3,r:3000})},
  meldung(t,u){if(u===P1)toast(t,1.2)},blick(u,h){u.h=h;if(u!==P1)u.yawT=h},weg_(u,an){u.schutz=an?9:0;u.tarn=an?9:0},sicht(u,an){u.m.visible=an},boden_(){},himmel(){}};
const K=monsterKern(E),{DEF,FERT}=K;

/* ---------- Anmelden ---------- */
for(const k of K.KEYS){const d=DEF[k];WLOOK[k]={c1:d.c1,c2:d.c2,mc:d.mc};BE[k]={n:d.n,t:d.t,spd:d.spd,hp:d.hp,slots:d.slots,h:d.h,r:d.r,sz:1,jump:d.jump,nah:d.nah,...(d.big?{big:1}:{}),...(d.smash?{smash:1}:{})};HD[k]={o:'magier',ab:3,k:{}};MODELL[k]=()=>K.BAU[k]()}
const WEIT={krallen:4.6,einsaugen:9,rudel:40,blutmond:30,teilen:30};
for(const[id,[n,t,cd,rng,m,ic,rum,,hold]]of Object.entries(FERT)){SP[id]={n,t,cd,rng};if(m)SP[id].m=m;if(hold)SP[id].hold=1;if(WEIT[id])SP[id].weit=WEIT[id];IC[id]=ic;RUM[id]=rum}
const ctx=(C,T,id)=>({u:C.u,p:T.p.clone(),o:T.o||null,src:()=>C.src(),dir:C.dir(),base:C.base.clone(),/* Größe und Reichweite nach Level */r:zG(),weit:SP[id].rng*zR(),hex:C.hex});
for(const id in K.TUN)CAST[id]=(C,T)=>K.TUN[id](ctx(C,T,id));
for(const id in K.HALT){const H=K.HALT[id];HOLD[id]={on(C,T,s){H.on(ctx(C,T,id),s)},upd(C,T,dt,s){const u=C.u,e=u?u.el||0:0,y=u?u.yawT:0;H.upd(ctx(C,T,id),dt,s,u?{x:Math.sin(y)*Math.cos(e),y:Math.sin(e),z:Math.cos(y)*Math.cos(e)}:null)},off(C,T,s){H.off(ctx(C,T,id),s)}}}

/* ---------- Schleim: durchsichtige Hülle über demselben Skelett ---------- */
{const alt=wesenMesh,HG={};wesenMesh=function(k){const s=alt(k);if(!DEF[k])return s;const M=HG[k]||(HG[k]=(()=>{const m=K.BAU[k]();if(!m.H)return{};const L=WLOOK[k],ix={};WGEO[k].B.forEach((b,i)=>ix[b[0]]=i);const g=voxGeo(m.H.map(([b,p])=>({p,o:[0,.5,0],b:ix[b]})),m.vs,lackFarbe({base:[ton(L.c1,1),ton(L.c1,.93)],dark:ton(L.c1,.6),light:ton(L.c1,1.35),x:{a:hexZ(L.c2),m_m:hexZ(L.mc),ml_m:ton(L.mc,1.5)}}),'haut');g.boundingSphere=new THREE.Sphere(new V3(0,1.5,0),12);return{g}})());
  if(M.g){const m=voxMat({r:.18});m.transparent=true;m.opacity=.5;m.depthWrite=false;m.userData.u=s.material.userData.u;m.envMapIntensity=1.6;const h=new THREE.SkinnedMesh(M.g,m);h.bind(s.skeleton,s.bindMatrix);h.castShadow=true;h.frustumCulled=false;h.renderOrder=2;s.add(h);s.huelle=h}return s}}
{const alt=Being.prototype.dispose;Being.prototype.dispose=function(){if(this.m.huelle)this.m.huelle.material.dispose();if(this.skr){const s=this.skr;this.skr=null;s.ende&&s.ende()}alt.call(this)}}

/* ---------- Bewegung ---------- */
{const alt=Being.prototype.anim;Being.prototype.anim=function(dt,m){const M=DEF[this.kind];if(!M)return alt.call(this,dt,m);const n=(a,b,v)=>a+(b-a)*(1-Math.exp(-dt*v));this.ca=n(this.ca,this.castT>0||this.hold?1:0,11);this.lg=n(this.lg,this.onG?1:0,9);this.cap=n(this.cap||0,0,3);
  K.beweg(this,this.b,{t:time+this.id*1.7,dt,w:Math.min(1,this.sp/3)*(m||this.sp>1?1:0),sp:this.sp,L:this.lg,c:this.ca,e:clamp(this.el||0,-.7,.9),tn:this.tn||0,vy:this.vy||0,tw:clamp(wrap(this.yawT-this.h),-.8,.8)*(this.ca>.05?1:.4)},M.vs);if(this.landT>0)this.landT-=dt}}
{const alt=Being.prototype.move;Being.prototype.move=function(dt,f,s,up,run=1){if(!DEF[this.kind]&&!this.skr)return alt.call(this,dt,f,s,up,run);if(this.wut>time)run*=1.32;const S=this.skr;
  if(!S)return alt.call(this,dt,f,s,up,run);
  if(!this.alive||this.frz>0||this.kb&&this.kb.held){this.skr=null;S.ende&&S.ende();return alt.call(this,dt,0,0,0,run)}
  const p=this.p,x=p.x,y=p.y,z=p.z,oh=this.h,d=Math.max(dt,.004);S.t+=dt;if(this.kb)this.kb.on=false;this.leap=null;this.castT=Math.max(0,this.castT-dt);this.face=Math.max(0,this.face-dt);this.fl=Math.max(0,this.fl-dt*3);
  if(S.f(dt,S)===false&&this.skr===S){this.skr=null;S.ende&&S.ende()}p.x=clamp(p.x,-LIM,LIM);p.z=clamp(p.z,-LIM,LIM);this.vx=(p.x-x)/d;this.vz=(p.z-z)/d;this.vy=clamp((p.y-y)/d,-20,20);this.sp=Math.hypot(this.vx,this.vz);
  if(!this.skr){this.vx*=.12;this.vz*=.12;this.vy=0;this.onG=p.y-floorAt(p.x,p.z,p.y+.2)<.12;if(!this.unten)freeUp(this)}else this.onG=!!this.unten;
  this.tn=lerp(this.tn,wrap(this.h-oh)/d,1-Math.exp(-dt*6));this.v=this.sp;this.root.rotation.y=this.h;this.dis=Math.max(0,this.dis-dt*1.7);const u=this.m.material.userData.u;u.uDis.value=this.dis;u.uFl.value=this.fl;u.uGl.value=1+this.ca*1.2;this.anim(dt,1);this.aura(dt)}}
/* zubeißen und zaubern geht erst wieder, wenn der Ablauf vorbei ist */
{const alt=slotAn;slotAn=i=>{if(P1&&P1.skr&&!pausiert())return;alt(i)}}
/* Spuren: Schnee am Yeti, Schleimtropfen, Erde am Wurm */
{const alt=Being.prototype.aura;Being.prototype.aura=function(dt){const k=this.kind;if(!DEF[k])return alt.call(this,dt);const p=this.p;if(cam.position.distanceToSquared(p)>2500||this.m.visible===false)return;const h=this.D.h*this.sz;
  if(this.wut>time&&Math.random()<.5)E.teil('g',p.x+R(-.6,.6),p.y+R(.4,h),p.z+R(-.6,.6),0xff3a2a,.14,.5,0,1.4,0,0);
  if(k==='yeti'&&Math.random()<.22)E.teil('w',p.x+R(-1.4,1.4),p.y+R(1,h),p.z+R(-1.4,1.4),0xffffff,.1,1.4,R(-.4,.4),-.3,R(-.4,.4),.6);
  if(k==='schleim'&&this.sp>1&&this.onG&&Math.random()<.35)E.teil('w',p.x+R(-1,1),p.y+.15,p.z+R(-1,1),0x5fd040,R(.15,.35),.9,0,R(.4,1.4),0,7);
  if(k==='wurm'&&this.sp>1&&this.onG&&Math.random()<.5)E.teil('w',p.x+R(-1,1),p.y+.2,p.z+R(-1,1),0x8a6a48,R(.15,.4),.7,R(-1.5,1.5),R(1,3),R(-1.5,1.5),8);
  if(this.D.big&&k!=='wurm'&&this.onG&&this.sp>1){const q=Math.floor((this.mph||0)/Math.PI);if(q!==this.stp){this.stp=q;SND.burst(p.x,p.z,{v:k==='yeti'?.36:.16,f:420,t:.35,sub:50,r:2200});E.kam(p,k==='yeti'?.12:.04);if(k==='yeti'){const s=q&1?1:-1;for(let i=0;i<4;i++)puff(p.x+Math.cos(this.h)*.6*s+R(-.4,.4),p.y+.2,p.z-Math.sin(this.h)*.6*s+R(-.4,.4),'dust',R(.8,1.5))}}}}}
/* beim Aufräumen bleibt nichts in der Luft hängen */
{const alt=leere;leere=function(){alt();for(const V of[...OFFEN])V.drop()}}
return{DEF,K,E,OFFEN};
})();
