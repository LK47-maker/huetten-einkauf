/* ========== Was Zauber mit Truppen und Mauern machen: einfrieren, anzünden, Strom, vereiste Wände ========== */
const FROST=11;                                 // Sekunden, bis Firns Eisblöcke geschmolzen sind
const wJa=o=>o.alive&&!o.weg&&!(o.schutz>0);
/* ---------- Eis: Ziel steckt in einem Block, tut nichts mehr und zerspringt, wenn es dabei stirbt ---------- */
function frieren(o,s){if(!wJa(o)||o.shield>0||o.eisR>R0.t)return;const held=o===P1||o.art==='wesen';if(held)s=Math.min(s,o===P1?1.7:CT.by&&CT.by.kind==='firn'?3.6:2.4);else if(CT.by&&CT.by.kind==='firn')s=Math.max(s,FROST*R(.9,1.1));if(!(o.frz>0)){o.frA=0;o.stn=0}o.frz=Math.max(o.frz||0,s);o.brn=0;
  if(o.art==='mann'){o.an=null;o.vx=o.vz=o.sp=o.sp0=0;if(o.klet){o.klet=null;stoss(o,0,.5,o.team?-3:3,.4)}}if(o===P1){loslassen();rumble(.6,.8,260)}}
function tauen(o){o.frz=0;const stn=o.stn;if(o===P1||o.art==='wesen')o.eisR=R0.t+3;eisSplitter(o,4);o.stn=0;if(!stn)surfMark(1,o.p.x,o.p.z,1.3,.6);if(o.art==='mann'&&!o.b&&!(o.liegt>0))o.cd=Math.max(o.cd,.5)}
function eisSplitter(o,n){const h=o.D.h*(o.sz||1),r=o.D.r+.2;for(let i=0;i<n;i++)rock(o.p.x+R(-r,r),o.p.y+R(.1,h),o.p.z+R(-r,r),R(-3.5,3.5),R(1,5),R(-3.5,3.5),R(.07,.17),EISF[i%4]);if(o.p.distanceToSquared(cam.position)<3600)SND.burst(o.p.x,o.p.z,{v:.35,f:7000,fe:.2,t:.3,w:.6,r:4500})}
const EISF=[0x86d4fb,0xb8e8ff,0x5cb8ee,0xdcf6ff];
/* ---------- Feuer: brennende Truppen verlieren Leben und rennen durcheinander ---------- */
function zuenden(o,s){if(!wJa(o)||o.shield>0||o.kind==='feuer'||o.kind==='drache'||o.kind==='golem')return;if(o.frz>0){if(!o.stn)o.frz=Math.min(o.frz,.05);return}if(o.p.y<WASSER)return;if(o===P1)s=Math.min(s,1.8);o.brn=Math.max(o.brn||0,s);o.brC=CT}
const zuendUm=(p,r,s)=>{EISB.feuer(p,r+1.5,s*.9);targets(p,r,o=>zuenden(o,s*R(.8,1.2)))};
/* Holz, Stoff und Dächer in der Nähe eines Feuers verbrennen */
const BRENNT=m=>m===M.HOLZ||m===M.BALKEN||m===M.TUCH||m===M.DACH;
function nagen(x,y,z,r,n){for(const[a,b]of[[0,0],[2,0],[-2,0],[0,2],[0,-2]]){const l=cellAt(x+a,z+b);if(!l)continue;for(const i of l){if(C.st[i]!==0||!BRENNT(C.mat[i])||Math.hypot(C.x[i]-x,(C.y[i]-y)*.7,C.z[i]-z)>r)continue;C.hp[i]-=n;if(C.hp[i]<=0){detach(i,R(-1,1),R(0,1),R(-1,1),.8);if(Math.random()<.35)puff(C.x[i],C.y[i],C.z[i],'smoke',1.2)}}}}
let wT1=0,wT2=0;
function updWirkung(dt){wT1-=dt;wT2-=dt;const takt=wT1<=0;if(takt)wT1=.3;
  for(const u of units.slice()){if(u.frz>0){u.frA=(u.frA||0)+dt;if(u.art!=='wesen')u.frz-=dt;if(!u.alive)u.frz=u.stn=0;else{if(u.frz<2.5&&!u.stn&&Math.random()<dt*7)tropf(u.p.x+R(-.5,.5),u.p.y+R(.4,1.8),u.p.z+R(-.5,.5),R(-.4,.4),0,R(-.4,.4));if(u.frz<=.03)tauen(u)}}
    const m=u.mat&&u.mat.userData.u;if(m&&m.uIce){const z=u.frz>0?u.stn?1.8:.8:0;if(m.uIce.value!==z)m.uIce.value=z}
    if(!(u.brn>0))continue;u.brn-=dt;if(!u.alive||u.p.y<WASSER-.1){u.brn=0;continue}
    if(Math.random()<(u.art==='mann'?.5:.8)&&u.p.distanceToSquared(cam.position)<6400){const h=u.D.h*(u.sz||1);part(u.p.x+R(-.35,.35)*(u.D.r+.4),u.p.y+R(.3,h),u.p.z+R(-.35,.35)*(u.D.r+.4),{c:[.08,.06,.05],s0:R(.22,.42),s1:R(.12,.3),l:R(.3,.6),a:.8,h:R(.85,1.1),hd:1.2,v:[(u.vx||0)*.5+R(-.4,.4),R(1.2,3),(u.vz||0)*.5+R(-.4,.4)],d:.6,g:-2})}
    if(takt)mit({...(u.brC||CT0),stich:1},()=>schaden(u,u.art==='mann'?(u===P1?3.4:5.2):4))}
  if(wT2<=0){wT2=.4;for(const b of BRAND){if(!b.heiss)continue;nagen(b.x,b.y+.8,b.z,1.7+b.k*.6,7);CT=b.ct;T0.set(b.x,b.y+.9,b.z);targets(T0,.7+b.k*.6,o=>zuenden(o,1.6))}CT=CT0}}
/* brennend: kopflos im Zickzack, keine Schläge */
function panik(u,dt){if((u.pnT=(u.pnT||0)-dt)<=0){u.pnT=R(.35,.9);u.pnH=u.h+R(-1.9,1.9)}u.an=null;gehe(u,Math.sin(u.pnH),Math.cos(u.pnH),u.A.spd*1.15,dt);laufe(u,dt);if(u.sp>.4)dreh(u,Math.atan2(u.vx,u.vz),dt,10);haltung(u,dt,false)}
/* ---------- Strom: springt auf Nachbarn über und reißt um ---------- */
function strom(p,r,n,dm){const L=[];targets(p,r,(o,d)=>L.push([d,o]));L.sort((a,b)=>a[0]-b[0]);for(const[,o]of L.slice(0,n)){const q=cen(o).clone();if(q.distanceToSquared(p)>.5)bolt(p,q,EL,.045,.24,0);hurt(o,dm);zucken(o);for(let i=0;i<5;i++)spark(q.x,q.y,q.z,R(-6,6),R(0,7),R(-6,6))}}
function zucken(o){if(o.art!=='mann'||!o.alive||o.A.ross||o.schutz>0){if(o.art==='wesen')o.stun=Math.max(o.stun||0,.5);return}stoss(o,R(-1.6,1.6),R(2.2,3.6),R(-1.6,1.6),2.2)}
/* ---------- Vereiste Mauer: Reif breitet sich aus, die Steine werden spröde, dann platzt die Wand ---------- */
C.eis=new Float32Array(CMAX);
function wandEis(p,r1,r2,n){const L=[];for(const b of BL){if(Math.hypot(b.x-p.x,b.z-p.z)>b.r+r1)continue;for(let i=b.first;i<b.last;i++)if(C.st[i]===0){const d=Math.hypot(C.x[i]-p.x,C.y[i]-p.y,C.z[i]-p.z);if(d<r1)L.push({i,d,on:0})}}if(!L.length)return 0;CN_.schmutz=true;
  /* Zapfen wachsen aus der Wand */if(n)for(let k=0;k<34;k++){const a=R(-1,1)*r1*.8,h=R(-1,1)*r1*.75;if(a*a+h*h>r1*r1*.7)continue;for(let q=3;q>-3.5;q-=.4){const x=p.x-n.z*a+n.x*q,z=p.z+n.x*a+n.z*q,y=p.y+h;if(chunkAt(x,y,z)<0)continue;const s=R(.8,2.2)*(1.2-Math.hypot(a,h)/r1*.6);spitze(ICE,x+n.x*.2,z+n.z*.2,s*R(.3,.45),s,R(1.5,1.7),{y:y+.25,dl:Math.hypot(a,h)*.05,k:R(.9,1.45),ka:Math.atan2(n.x,n.z)+R(-.5,.5)});break}}
  let ok=false;ef({upd(){const t=this.t;for(const e of L){if(!e.on&&t>e.d*.07){e.on=1;C.eis[e.i]=.55+.45*(1-e.d/r1);if(C.st[e.i]===0&&e.d<r2*1.25)C.hp[e.i]*=.3;wrC(e.i)}}
      if(!ok&&t>1.5){ok=true;const m=blast(p.x,p.y,p.z,r2,46*PW.w,1.1);for(let i=0;i<46;i++)rock(p.x+R(-2.5,2.5),p.y+R(-2.5,2.5),p.z+R(-2.5,2.5),R(-7,7)+(n?n.x*5:0),R(0,8),R(-7,7)+(n?n.z*5:0),R(.1,.3),EISF[i%4]);for(let i=0;i<16;i++)part(p.x+R(-2,2),p.y+R(-2,2),p.z+R(-2,2),{c:[.75,.86,.94],s0:.8,s1:R(2,4),l:R(1,2.2),a:.4,v:[R(-4,4),R(0,3),R(-4,4)],d:1.3});flash(p.x+(n?n.x*2:0),p.y,p.z+(n?n.z*2:0),420,0xa8e4ff);SND.burst(p.x,p.z,{v:.9,f:6500,fe:.2,t:.7,sub:80,w:.7,r:9000});SND.ton(2600,700,.4,.09,'triangle');shake+=.5/(1+cam.position.distanceToSquared(p)*.003);if(m>6)druck(p.clone(),10,.6)}
      if(t>7){for(const e of L)if(C.eis[e.i]){C.eis[e.i]=0;wrC(e.i)}return false}return true}});return L.length}
/* ---------- Eisblöcke um eingefrorene Truppen ---------- */
let blkI;const BLKN=160;
function initEis(){const p=new VoxPart(851);p.box(-3,2,0,8,-3,2,(x,y,z)=>EISF[Math.floor(hsh(x,y,z)*4)],(x,y,z)=>{const ex=x===-3||x===2,ez=z===-3||z===2;if(ex&&ez)return y<2+hsh(x,3,z)*4;return y<(ex||ez?6.2:7.4)+hsh(x,7,z)*1.8});const g=voxGeo([{p,o:[.5,.5,.5]}],1,lackFarbe({}));g.scale(1/6,1/8.4,1/6);const m=voxMat({r:.15});m.transparent=true;m.opacity=.24;m.emissive&&m.emissive.set(0x0a2a3a);
  blkI=new THREE.InstancedMesh(g,m,BLKN);blkI.frustumCulled=false;blkI.count=0;blkI.renderOrder=3;scene.add(blkI);ENVM.push({m,k:1.6})}
function drawEis(){let n=0;for(const u of units){if(!(u.frz>0)||u.stn||n>=BLKN||u.unsicht)continue;let w,h,l,a=u.h;if(u.art==='mann')[w,h,l]=u.A.ross?[1.5,2.95,3]:[1.15,2.12,1.15];else if(u.art==='panzer')[w,h,l]=[4.6,3.3,8.2];else if(u.art==='wesen'){w=l=u.D.r*u.sz*2.6+.5;h=u.D.h*u.sz+.35}else[w,h,l]=u.art==='ramme'?[4,5,7.6]:[4.6,7,8.4];
    const e=Math.min(1,(u.frA||0)/.16),g=.25+.75*(1-(1-e)**3),z=u.frz<.5?Math.sin(time*60+u.p.x)*.02:0;h*=.3+.7*sstep(0,2.5,u.frz);Q4.setFromAxisAngle(UP,a+z);if(u.b&&u.b.q)Q4.multiply(u.b.q)/* bei Wesen sind in b die Knochen, kein Körper mit Drehung */;M4.compose(P3.set(u.p.x+z,u.p.y-.08,u.p.z),Q4,S3.set(w*g,h*g,l*g));blkI.setMatrixAt(n++,M4)}blkI.count=n;blkI.visible=n>0;if(n)blkI.instanceMatrix.needsUpdate=true}
