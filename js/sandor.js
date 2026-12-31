/* ========== Sandor: Sand, der liegen bleibt, und was man daraus macht ========== */
(()=>{
const ZAEH=o=>o===P1||o===ICH||o.sz>1.15;      // wird nur geschubst: du selbst, dein Held, Anführer
/* Umwerfen. Dich und deinen Helden legt das höchstens alle sechs Sekunden hin, sonst kämst du nicht mehr hoch */
const wirf=(o,x,y,z,s)=>{if(o!==P1&&o!==ICH)return tossV(o,x,y,z,s);if(!(o.umT>time)){o.umT=time+6;return tossV(o,x,y,z,s)}if(!o.b){o.vx+=x*.35;o.vz+=z*.35}};
const TEMPO=7,MAXK=20,MAXG=1100,JE_KOBOLD=5,FARBEN=[0xe2bd74,0xcf9f57,0xd9ae66];
let G=[],mesh=null,pick=0,dirty=true,fund=[];
/* Jeder Sandor hat eigenen Sand, auch als Gegner. Den Berg gibt es nur einmal: riese = wer gerade der Sandriese ist */
let riese=null;const kobN=u=>{let n=0;for(const k of KOB)if(k.u===u)n++;for(const f of fund)if(f.u===u)n++;return n},wert=u=>u===P1?1:1.25;
function netzSand(){if(mesh)return;const p=new VoxPart(990);p.box(-2,2,0,4,-2,2,(x,y,z)=>FARBEN[Math.floor(hsh(x,y,z)*3)],(x,y,z)=>!(Math.abs(x)===2&&Math.abs(z)===2&&y>1));
  mesh=new THREE.InstancedMesh(voxGeo([{p,o:[0,0,0]}],.105,lackFarbe({})),voxMat({r:1}),MAXG);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.count=0;scene.add(mesh);ENVM.push({m:mesh.material,k:1})}
/* n = Menge Sand in diesem Häufchen */
function legen(x,z,n,b){netzSand();dirty=true;for(const g of G)if(g.b===b&&!g.flug&&(g.x-x)**2+(g.z-z)**2<.25){g.n+=n;return g}
  const g={x,z,y:groundH(x,z),n,b,dreh:R(0,TAU),flach:0};G.push(g);if(G.length>MAXG-20){const a=G.shift(),e=G.find(q=>q.b===a.b);if(e)e.n+=a.n}return g}
const entfernen=g=>{const i=G.indexOf(g);if(i>=0)G.splice(i,1);dirty=true};
const M_=new THREE.Matrix4(),Q_=new THREE.Quaternion(),P_=new V3(),S_=new V3();
function malen(){const rs=riese?riese.p:null;if(!mesh||!dirty&&!rs)return;let i=0;for(const g of G){if(i>=MAXG)break;const s=Math.min(3,Math.cbrt(g.n)),h=.6*(rs?lerp(.15,1,clamp((Math.hypot(g.x-rs.x,g.z-rs.z)-5)/3,0,1)):1);Q_.setFromAxisAngle(UP,g.dreh);S_.set(s*(1+g.flach*1.1),s*(1-g.flach*.92)*h,s*(1+g.flach*1.1));M_.compose(P_.set(g.x,g.y-.03,g.z),Q_,S_);mesh.setMatrixAt(i++,M_)}mesh.count=i;mesh.instanceMatrix.needsUpdate=true;dirty=false}
const rieseln=(p,n,h=1.5,weit=.6)=>{for(let i=0;i<n;i++)part(p.x+R(-weit,weit),p.y+R(.1,h),p.z+R(-weit,weit),{c:tint([.82,.64,.35],.75,1.2),s0:R(.2,.45),s1:R(.6,1.1),l:R(.3,.7),a:.7,v:[R(-1,1),R(-.5,1),R(-1,1)],d:1.5})};

/* Sand, der ständig vom Körper rinnt (auch im Stehen); beim Riesen seitlich von Armen und Schultern, damit die Beine frei bleiben */
function koerner(u,dt){if((u.korn=(u.korn||0)-dt)>0)return;u.korn=.03;const t=u.sgross,k=t?t.g.scale.x:1,quer=Math.cos(u.h),laengs=-Math.sin(u.h);
  for(let i=0;i<(t?5:2);i++){const s=(Math.random()<.5?-1:1)*(t?R(1.8,3)*k:R(.15,.55)),v=t?R(-.8,.8)*k:R(-.3,.3);
    part(u.p.x+quer*s+Math.sin(u.h)*v,u.p.y+(t?R(2.5,6)*t.g.scale.y:R(.5,1.8)),u.p.z+laengs*s+Math.cos(u.h)*v,{c:tint([.85,.66,.34],.8,1.2),s0:t?.3:.16,s1:t?.45:.24,l:R(.35,.65),a:.95,v:[R(-.3,.3),t?-6:-2.6,R(-.3,.3)],d:.3})}}

/* ---------- Kobolde ---------- */
let kGeo=null;
function koboldGeo(){if(kGeo)return kGeo;const p=new VoxPart(991),s=(x,y,z)=>FARBEN[Math.floor(hsh(x,y,z)*3)];for(const q of[-1,1]){p.box(q*3-1,q*3+1,0,3,-1,2,s);p.box(q*6-1,q*6+1,4,10,-1,1,s);p.box(q*6-1,q*6+1,3,4,-1,2,0x8a5a2c);p.stab([q*4,15,0],[q*9,19,-1],.9,s);p.put(q*2,14,5,0x3a1a08);p.put(q,14,5,0x3a1a08)}p.box(-4,4,4,10,-3,3,s);p.box(-4,4,11,18,-3,4,s,(x,y,z)=>!(Math.abs(x)===4&&(y===11||y===18)));p.box(0,0,12,13,5,6,0xb8894e);p.box(-2,2,11,11,5,5,0x3a1a08);return kGeo=voxGeo([{p,o:[0,0,0]}],.085,lackFarbe({}))}
/* Kobolde sind aus losem Sand: sie haben eigenes Leben und zerfallen nach ein, zwei Treffern. KOB hängt sie in die Trefferprüfung ein */
const KEINE={has:o=>o.npc||o.schutz>0},V9=new V3(),KLEBEN=28,KOB=[];
{const alt=nah;nah=function(x,z,r,fn){alt(x,z,r,fn);for(let i=KOB.length-1;i>=0;i--){const k=KOB[i];if(k&&Math.abs(k.p.x-x)<=r+1&&Math.abs(k.p.z-z)<=r+1)fn(k)}}}
{const alt=schaden;schaden=function(o,n){if(o.art!=='kobold')return alt(o,n);if(!o.alive||!(n>0))return;const by=CT.by;o.hp-=n;o.fl=1;if(by&&by.p){const dx=o.p.x-by.p.x,dz=o.p.z-by.p.z,l=Math.hypot(dx,dz)||1;o.vx+=dx/l*5;o.vz+=dz/l*5}rieseln(o.p,4,1.2,.4);if(by===P1){mark(o.hp<=0);SND.treff(o.hp<=0)}if(o.hp<=0)o.alive=false}}
{const alt=nearestT;nearestT=function(p,r,skip,autos){let b=alt(p,r,skip,autos),q=b?cen(b,V9).distanceTo(p)-1:r;for(const k of KOB){if(!k.foe||skip&&skip.has(k))continue;const d=k.p.distanceTo(p)-.5;if(d<q){q=d;b=k}}return b}}
/* Schritt mit Wandprobe: kurze Teilschritte, danach aus Mauern herausschieben */
let wegBild=-1;const WEGE=[];
/* Weg zum Ziel; Kobolde mit gleichem Ziel laufen denselben Weg, damit nicht jeder für sich sucht */
function wegZu(p,o,x,z){for(let i=WEGE.length-1;i>=0;i--){const w=WEGE[i];if(time-w.zeit>2.5||w.zeit>time){WEGE.splice(i,1);continue}if(w.o!==o||Math.hypot(w.x-x,w.z-z)>3)continue;let k=-1,bd=5;for(let j=0;j<w.L.length;j++){const d=Math.hypot(w.L[j][0]-p.x,w.L[j][1]-p.z);if(d<bd){bd=d;k=j}}if(k>=0&&KLEINWEG.frei(p.x,p.z,w.L[k][0],w.L[k][1]))return{L:w.L.slice(k),voll:w.voll}}
  if(wegBild===time)return null;wegBild=time;const w=KLEINWEG.um(p.x,p.z,x,z);WEGE.push({o,x,z,L:w.L,voll:w.voll,zeit:time});return w}
function schieb(o,dx,dz){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.25));for(let i=0;i<n;i++){o.p.x=clamp(o.p.x+dx/n,-LIM,LIM);o.p.z=clamp(o.p.z+dz/n,-LIM,LIM);wandStoss(o,0)}}
function kobold(u,x,z){const p=new V3(x,floorAt(x,z,Math.max(groundH(x,z),u.p.y)),z),m=new THREE.Mesh(koboldGeo(),voxMat({r:.9}));m.castShadow=true;m.position.copy(p);m.scale.setScalar(.05);scene.add(m);rieseln(p,14,1.4);SND.ton(500,1100,.2,.06,'square');let cd=.5,schlag=0,boden=p.y,pfad=null,pT=R(0,.5),pX=0,pZ=0,frei=true,fT=0;const meide=new Map(),skip={has:o=>KEINE.has(o)||meide.get(o)>time};const LEBEN=18,hp=KLEBEN*(1+.1*((u.stufe||1)-1)),ich={art:'kobold',kind:'kobold',u,name:'Sandkobold',team:u.team,ct:u.ct,p,hp,max:hp,alive:true,D:{h:1.5,r:.4},sz:1,cy:.8,h:0,vx:0,vz:0,vy:0,sp:0,fl:0,frz:0,cd:0,get foe(){return this.alive&&CT.team!==this.team}};KOB.push(ich);
  mit(u.ct,()=>ef({upd(dt){const s=Math.min(1,this.t*2.5),t=nearestT(p,130,skip,false)||nearestT(p,130,KEINE,false);p.y=boden;let geht=false;if(!ich.alive)return false;ich.team=u.team;ich.fl=Math.max(0,ich.fl-dt*4);m.material.userData.u.uFl.value=ich.fl;schieb(ich,ich.vx*dt,ich.vz*dt);const br=Math.exp(-dt*6);ich.vx*=br;ich.vz*=br;if(ich.brn>0){ich.brn-=dt;ich.hp-=14*dt;if(ich.hp<=0)return false}const starr=ich.frz>0||ich.stT>time;if(ich.frz>0)ich.frz-=dt;
    if(t&&!starr){const q=cen(t),dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1,tx=q.x,tz=q.z,nah_=l<=1.3&&KLEINWEG.klar(p.x,p.y+.8,p.z,tx,p.y+.8,tz);if(!nah_){/* freie Bahn: geradeaus, sonst um Mauern und Häuser herum */let wx=tx,wz=tz;if((fT-=dt)<=0){fT=.2;frei=KLEINWEG.frei(p.x,p.z,tx,tz)}
        if(frei)pfad=null;else{if((pT-=dt)<=0||pfad&&Math.hypot(pX-tx,pZ-tz)>5){const w=wegZu(p,t,tx,tz);if(w){pfad=w.L;pX=tx;pZ=tz;pT=w.voll?R(1,1.6):3;/* kein Durchkommen: erst mal jemand anderen suchen */if(!w.voll)meide.set(t,time+4)}}
          if(pfad&&pfad.length>1){let k=0,bd=1e9;for(let i=0;i<pfad.length;i++){const d=Math.hypot(pfad[i][0]-p.x,pfad[i][1]-p.z);if(d<bd){bd=d;k=i}}let z=Math.min(pfad.length-1,k+1);for(let i=Math.min(pfad.length-1,k+8);i>z;i--)if(KLEINWEG.frei(p.x,p.z,pfad[i][0],pfad[i][1])){z=i;break}[wx,wz]=pfad[z]}}
        const ex=wx-p.x,ez=wz-p.z,el=Math.hypot(ex,ez)||1,v=Math.min(el,11*dt);m.rotation.y=Math.atan2(ex,ez);schieb(ich,ex/el*v,ez/el*v);geht=true}else if((m.rotation.y=Math.atan2(dx,dz),cd-=dt)<=0){cd=.7;schlag=1;targets(new V3(q.x,q.y,q.z),1.3,o=>{hurt(o,ZAEH(o)?16:26);/* meist nur ein Schubs, sonst käme keiner zum Zurückschlagen */if(o.art==='mann'&&!ZAEH(o)){if(!o.alive||Math.random()<.22)stoss(o,dx/l*4,R(2,4),dz/l*4,3);else{o.vx+=dx/l*2;o.vz+=dz/l*2}}else wirf(o,dx/l*4,3,dz/l*4,3)});rieseln(q,3,.8,.3)}}
    schlag=Math.max(0,schlag-dt*4);{const f=floorAt(p.x,p.z,boden);boden=f>=boden?f:Math.max(f,boden-14*dt)}p.y=boden+(geht?Math.abs(Math.sin(this.t*11))*.45:0);m.position.copy(p);m.rotation.x=schlag*.7;m.scale.setScalar(s);return this.t<LEBEN&&!u.weg},
    end(){ich.alive=false;ich.weg=true;const i=KOB.indexOf(ich);if(i>=0)KOB.splice(i,1);scene.remove(m);m.material.dispose();if(!u.weg){rieseln(p,12);/* erschlagen bleibt nur ein Rest liegen, sonst stünden sie gleich wieder auf */legen(p.x,p.z,hp-ich.hp>.01&&ich.hp<=0?1:JE_KOBOLD-2,u)}}}))}

/* ---------- Treibsand ---------- */
function treibsand(u){const c=[2.6,1.8,.6],Z=[{x:u.p.x,z:u.p.z,r:10}],nutzt=[];for(const g of G){if(g.b!==u||g.flug||Math.hypot(g.x-u.p.x,g.z-u.p.z)>140)continue;nutzt.push(g);g.sog=true;g.kriech=false;const r=3+Math.cbrt(g.n)*.9;if(!Z.some(q=>Math.hypot(q.x-g.x,q.z-g.z)<q.r*.6))Z.push({x:g.x,z:g.z,r})}
  for(const q of Z){q.p=new V3(q.x,groundH(q.x,q.z),q.z);rieseln(q.p,6,.5,q.r*.7)}SND.rumble(u.p.x,u.p.z,1.4);const L=new Map();let k=0;
  ef({upd(dt){const t=this.t;for(const g of nutzt)g.flach=Math.min(1,t*2);dirty=true;
    if(t<4.2&&(k-=dt)<=0){k=.2;for(const q of Z)targets(q.p,q.r,o=>{if(!L.has(o)&&o.art!=='ramme'&&o.art!=='gen')L.set(o,{x:o.p.x,y:q.p.y,z:o.p.z,d:0})})}
    for(const[o,e]of L){if(o.weg||!o.alive&&!o.b)continue;if(o===P1){/* du steckst fest, kommst aber mit Mühe wieder heraus */if(!Z.some(q=>Math.hypot(q.x-o.p.x,q.z-o.p.z)<q.r+.6))continue;if(!(o.b&&o.art==='mann')&&o.p.y<groundH(o.p.x,o.p.z)+2.2){o.p.x-=(o.vx||0)*dt*.72;o.p.z-=(o.vz||0)*dt*.72;if(o.art!=='mann'&&o.vy>0)o.vy*=Math.exp(-dt*9);if(Math.random()<dt*3.5){hurt(o,17);rieseln(o.p,5,.6,.7);rumble(.25,.3,90)}}continue}
      if(o.art==='mann'){if(!o.alive)continue;e.d+=dt*1.1;o.p.x=e.x;o.p.z=e.z;o.vx=o.vz=0;o.cd=Math.max(o.cd,.4);o.stun=Math.max(o.stun||0,.3);o.sink=e.d;SINK.add(o);if(e.d>2.3){hurt(o,999);if(!o.alive){o.unsicht=true;o.tot=61}rieseln(new V3(e.x,e.y,e.z),8,.4,.5)}}else{festhalten(o,.2);if(Math.random()<dt*4)hurt(o,14)}}
    for(let i=0;i<Math.min(Z.length,9);i++){const q=Z[Math.floor(Math.random()*Z.length)],a=R(0,TAU),r=R(.4,q.r);part(q.p.x+Math.cos(a)*r,q.p.y+.15,q.p.z+Math.sin(a)*r,{c:tint([.6,.44,.2],.8,1.2),s0:.4,s1:.9,l:.6,a:.75,v:[-Math.sin(a)*3-Math.cos(a)*1.6,.1,Math.cos(a)*3-Math.sin(a)*1.6],d:.6})}
    for(let i=0;i<Math.min(Z.length,22);i++){const q=Z[i],r=q.r*(1-((t*.6+i*.13)%1));let A=null;for(let j=0;j<=12;j++){const a=j/12*TAU+t*2,B=new V3(q.p.x+Math.cos(a)*r,q.p.y+.14,q.p.z+Math.sin(a)*r);if(A)beam(A,B,.09,c,.5);A=B}}
    return t<5},end(){for(const[o]of L){o.sink=0;SINK.delete(o)}for(const g of nutzt)entfernen(g)}})}
const SINK=new Set();
/* Soldaten beim Zeichnen nach unten versetzen: so stecken sie sichtbar im Sand */
{const alt=drawHeer;drawHeer=function(){for(const o of SINK)o.p.y-=o.sink;alt();for(const o of SINK)o.p.y+=o.sink}}

/* ---------- Sandriese: ein lebender Sandberg ----------
   Der Berg ist fließender Sand auf einem Raster aus Säulen: feste Menge, Schwung und Hindernisse wie bei Wasser.
   Jede Säule will zur Form des Berges, der mit Sandor wandert. Mauern sperren, Bögen und Decken drücken den Sand flach,
   an Häusern teilt er sich und schwappt dahinter wieder zusammen. Kopf und Arme schwimmen oben im Sand mit. */
const ZE=.42,NZ=46,NZ2=NZ*NZ,BR=5.5,BH=6.1,WUERF=5200;
const Hh_=new Float32Array(NZ2),Bo=new Float32Array(NZ2),De=new Float32Array(NZ2),Kp=new Float32Array(NZ2),Qx=new Float32Array(NZ2),Qz=new Float32Array(NZ2),Ab=new Float32Array(NZ2),Zi=new Float32Array(NZ2),Alt=new Float32Array(NZ2);
let oX=0,oZ=0,pruef=0,berg=null,bergC=null,SOLL=0;
/* Boden und Decke an einer Stelle: niedrige Dinge werden überspült, hohe sperren */
const IV=[];function saeule(i){const x=(oX+i%NZ+.5)*ZE,z=(oZ+(i/NZ|0)+.5)*ZE;let f=surfH(x,z),c=1e3;const l=cellAt(x,z);if(l){IV.length=0;for(const k of l){if(C.st[k]!==0)continue;const m=C.mat[k];if(m===M.TUCH||m===M.GLAS)continue;const b=BL[C.b[k]];if(b.art==='tor')continue;const dx=x-b.x,dz=z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;if(Math.abs(lx-C.lx[k])>C.hx[k]-.03||Math.abs(lz-C.lz[k])>C.hz[k]-.03)continue;IV.push(C.y[k]-C.hy[k],C.y[k]+C.hy[k])}
    for(let n=0,w=true;w&&n<24;n++){w=false;for(let q=0;q<IV.length;q+=2)if(IV[q]<f+.9&&IV[q+1]>f+.02){f=IV[q+1];w=true}}for(let q=0;q<IV.length;q+=2)if(IV[q]>f&&IV[q]<c)c=IV[q]}Bo[i]=f;De[i]=c;/* unter Bögen und Decken bleibt oben Luft, der Sand strömt flach hindurch */Kp[i]=c-f<8?(c-f)*.56:1e3}
function rasterHin(x,z){const nx=Math.floor(x/ZE)-(NZ>>1),nz=Math.floor(z/ZE)-(NZ>>1),dx=nx-oX,dz=nz-oZ;if(!dx&&!dz)return;const neu=[];
  if(Math.abs(dx)>=NZ||Math.abs(dz)>=NZ){Hh_.fill(0);Qx.fill(0);Qz.fill(0);oX=nx;oZ=nz;for(let i=0;i<NZ2;i++)saeule(i);return}
  for(const F of[Hh_,Bo,De,Kp,Qx,Qz]){Alt.set(F);F.fill(0);for(let j=0;j<NZ;j++){const b=j+dz;if(b<0||b>=NZ)continue;for(let i=0;i<NZ;i++){const a=i+dx;if(a>=0&&a<NZ)F[j*NZ+i]=Alt[b*NZ+a]}}}
  oX=nx;oZ=nz;for(let j=0;j<NZ;j++)for(let i=0;i<NZ;i++){const a=i+dx,b=j+dz;if(a<0||b<0||a>=NZ||b>=NZ)saeule(j*NZ+i)}}
/* Wunschform: Kegel mit zerlaufenem Fuß, oben Schultern und Nacken, außen fällt sie weiter, damit Sand immer nachrutscht */
function wunsch(u,t){const px=u.p.x,py=u.p.y,pz=u.p.z,s=Math.sin(u.h),c=Math.cos(u.h),k=t.weg?0:sstep(0,1.1,t.t);
  for(let j=0,i=0;j<NZ;j++)for(let a=0;a<NZ;a++,i++){const x=(oX+a+.5)*ZE-px,z=(oZ+j+.5)*ZE-pz,r=Math.hypot(x,z);if(t.weg){Zi[i]=py;continue}
    const q=x*c-z*s,v=x*s+z*c,sch=Math.abs(q)-2;let h=r<BR?BH*Math.pow(1-r/BR,1.22):-(r-BR)*1.5;
    if(r<4.2)h+=1.35*Math.exp(-(sch*sch+v*v)*.95)+.75*Math.exp(-(q*q+(v+.5)*(v+.5))*.55)-.5*Math.exp(-(q*q+(v-2.1)*(v-2.1))*.8);
    /* Rinnsale: kleine Wellen laufen den Hang hinunter */if(r<BR+1)h+=.13*Math.sin(r*3.1-t.t*5.5+Math.sin(Math.atan2(x,z)*5)*1.4);
    Zi[i]=py+(h>0?h*k:h)}}
function fluss(dt){const G_=2600*dt,d=Math.exp(-dt*5.2);Ab.fill(0);
  for(let j=0,i=0;j<NZ;j++)for(let a=0;a<NZ;a++,i++){const hi=Hh_[i],si=Bo[i]+hi;for(let ri=0;ri<2;ri++){const F=ri?Qz:Qx;if(ri?j===NZ-1:a===NZ-1){F[i]=0;continue}const k=i+(ri?NZ:1),hk=Hh_[k],sk=Bo[k]+hk;if(hi<=0&&hk<=0){F[i]=0;continue}
      let q=F[i]*d+G_*((si-Zi[i])-(sk-Zi[k]));if(q>0&&(hi<=.001||si<=Bo[k]+.02||hk>=Kp[k]))q=0;else if(q<0&&(hk<=.001||sk<=Bo[i]+.02||hi>=Kp[i]))q=0;F[i]=q;if(q>0)Ab[i]+=q;else Ab[k]-=q}}
  /* keine Säule gibt mehr her, als sie hat */for(let i=0;i<NZ2;i++){const o=Ab[i]*dt;Ab[i]=o>Hh_[i]?Hh_[i]/o:1}
  for(let j=0,i=0;j<NZ;j++)for(let a=0;a<NZ;a++,i++){if(a<NZ-1&&Qx[i]){const q=Qx[i]=Qx[i]*(Qx[i]>0?Ab[i]:Ab[i+1]);Hh_[i]-=q*dt;Hh_[i+1]+=q*dt}if(j<NZ-1&&Qz[i]){const q=Qz[i]=Qz[i]*(Qz[i]>0?Ab[i]:Ab[i+NZ]);Hh_[i]-=q*dt;Hh_[i+NZ]+=q*dt}}}
/* Menge halten: Verlorenes quillt in der Mitte nach, weit Zurückgebliebenes wird zu liegendem Sand */
function menge(u,t,dt){let V=0;const px=u.p.x/ZE-oX-.5,pz=u.p.z/ZE-oZ-.5;for(let j=0,i=0;j<NZ;j++)for(let a=0;a<NZ;a++,i++){const h=Hh_[i];if(!(h>0)){Hh_[i]=0;continue}const r=Math.hypot(a-px,j-pz)*ZE;if(t.weg||r>8.2||a<1||j<1||a>NZ-2||j>NZ-2){const w=h*Math.min(1,dt*(t.weg?2.6:1.6))+(h<.05?h:0);Hh_[i]-=w;t.rest+=w;if(t.rest>(t.weg?14:9)){t.rest=0;legen((oX+a+.5)*ZE+R(-.2,.2),(oZ+j+.5)*ZE+R(-.2,.2),t.weg?4:3,t.u||u)}}V+=Hh_[i]}
  if(!SOLL){for(let r=0;r<BR;r+=.05)SOLL+=TAU*r*.05*BH*Math.pow(1-r/BR,1.22);SOLL=SOLL/ZE/ZE+30}
  if(!t.weg&&V<SOLL){const ci=Math.round(px),cj=Math.round(pz),n=[];for(let j=-3;j<=3;j++)for(let a=-3;a<=3;a++){const i=(cj+j)*NZ+ci+a;if(a*a+j*j<11&&Hh_[i]<Kp[i]-.1&&Bo[i]<u.p.y+3)n.push(i)}const w=Math.min(SOLL-V,SOLL*dt*1.3);for(const i of n)Hh_[i]+=w/n.length}t.V=V}
/* Höhe der Sandoberfläche über dem Boden */
const sandH=(x,z)=>{const a=Math.floor(x/ZE)-oX,j=Math.floor(z/ZE)-oZ;return a<0||j<0||a>=NZ||j>=NZ?0:Hh_[j*NZ+a]};
const oben=(x,z)=>{let s=0,n=0;const a=Math.floor(x/ZE)-oX,j=Math.floor(z/ZE)-oZ;for(let q=-1;q<=1;q++)for(let w=-1;w<=1;w++){const i=(j+q)*NZ+a+w;if(a+w<0||j+q<0||a+w>=NZ||j+q>=NZ||Hh_[i]<=0)continue;s+=Bo[i]+Hh_[i];n++}return n?s/n:-1e3};
function bergNetz(){if(berg)return;const b=new THREE.BoxGeometry(1,1,1).toNonIndexed(),n=b.attributes.position.count,g=new THREE.InstancedBufferGeometry(),aV=new Float32Array(n*4),aT=new Float32Array(n).fill(-999);for(let i=0;i<n;i++)for(let k=0;k<3;k++)aV[i*4+k]=(b.attributes.position.array[i*3+k]+.5)*2;
  g.setAttribute('position',b.attributes.position);g.setAttribute('normal',b.attributes.normal);g.setAttribute('aV',new THREE.BufferAttribute(aV,4));g.setAttribute('aT',new THREE.BufferAttribute(aT,1));bergC=new THREE.InstancedBufferAttribute(new Uint8Array(WUERF*4),4,true);g.setAttribute('aC',bergC);
  berg=new THREE.InstancedMesh(g,voxMat({r:1}),WUERF);for(const q of[berg.instanceMatrix,bergC])q.setUsage(THREE.DynamicDrawUsage);const a=berg.instanceMatrix.array;for(let i=0;i<WUERF;i++){a[i*16]=a[i*16+5]=a[i*16+10]=ZE;a[i*16+15]=1}berg.frustumCulled=false;berg.castShadow=berg.receiveShadow=true;berg.count=0;scene.add(berg);ENVM.push({m:berg.material,k:1});berg.material.envMapIntensity=MOODS[mood].env}
const STON=[0xe6c27a,0xdcb268,0xcf9f57,0xc2924b,0xb8894e,0xf0d08c].map(c=>[c>>16&255,c>>8&255,c&255]);
/* nur sichtbare Würfel: oberster je Säule und die freie Flanke bis zum niedrigsten Nachbarn; die Körnung rinnt am Hang hinab */
function bergMalen(t,p){/* Sichtschneise: Sand zwischen Kamera und Blickpunkt wird weggelassen */const K=cam.position,hx=p&&t.kh?p.x-K.x:0,hy=hx||p&&t.kh?p.y+t.kh+.4-K.y:0,hz=p&&t.kh?p.z-K.z:0,hl=hx*hx+hy*hy+hz*hz;const A=berg.instanceMatrix.array,F=bergC.array;let n=0;const top=i=>Hh_[i]>.04?Bo[i]+Math.min(Hh_[i],De[i]-Bo[i]-.05):Bo[i]-.3;
  for(let j=1;j<NZ-1;j++)for(let a=1;a<NZ-1;a++){const i=j*NZ+a;if(Hh_[i]<=.04)continue;const y=top(i),un=Math.max(Bo[i]-.05,Math.min(top(i-1),top(i+1),top(i-NZ),top(i+NZ))),st=Math.min(1,Math.max(0,y-un)),rinn=t.t*(.6+3.4*st)*(.6+.8*hsh(oX+a,3,oZ+j)),x=(oX+a+.5)*ZE,z=(oZ+j+.5)*ZE;
    for(let k=0;n<WUERF;k++){const yk=y-(k+.5)*ZE;if(k&&yk+ZE*.5<un)break;if(hl&&Math.abs(x-K.x)+Math.abs(z-K.z)<10){const e=clamp(((x-K.x)*hx+(yk-K.y)*hy+(z-K.z)*hz)/hl,0,1),ux=K.x+hx*e-x,uy=K.y+hy*e-yk,uz=K.z+hz*e-z;if(ux*ux+uy*uy+uz*uz<(e<.8?4.4:1.4))continue}const o=n*16;A[o+12]=x;A[o+13]=yk;A[o+14]=z;const lv=Math.floor(yk/ZE+rinn),c=STON[Math.floor(hsh(oX+a>>1,lv,oZ+j>>1)*3.2+hsh(oX+a,lv,oZ+j)*2.7)];F[n*4]=c[0];F[n*4+1]=c[1];F[n*4+2]=c[2];F[n*4+3]=0;n++}}
  berg.count=n;berg.instanceMatrix.needsUpdate=bergC.needsUpdate=true;berg.instanceMatrix.updateRange.count=n*16;bergC.updateRange.count=n*4}
/* Kopf und Arme: grob aus Sand geknetet, unten offen, weil sie im Berg stecken */
const V_=.21;let rGeo=null;
function riesenGeo(){if(rGeo)return rGeo;const s=(x,y,z)=>{const r=hsh(x>>1,y>>1,z>>1);return r<.42?0xe2bd74:r<.78?0xcf9f57:0xb8894e},rau=(x,y,z,k=1)=>(rausch(x+30,y+30,z+30,2.4)-.5)*2.4*k,T=f=>{const p=new VoxPart(992);f(p);return voxGeo([{p,o:[0,0,0]}],V_,lackFarbe({x:{m_s:0xffc65a}}))};
  return rGeo={kopf:T(p=>{p.box(-6,6,-5,9,-6,6,s,(x,y,z)=>{const w=y<0?5.6+(-y)*.25:5.2-Math.max(0,y-4)*.42;return Math.hypot(x*.98,z*1.05)<=w+rau(x,y,z)});
      const vorn=(x,y)=>{for(let z=8;z>-2;z--)if(p.m.has(p.key(x,y,z)))return z;return 0},weg=(x,y,n)=>{for(let k=0;k<n;k++){const z=vorn(x,y);p.m.delete(p.key(x,y,z))}};
      /* wulstige Brauen, tiefe Augenhöhlen mit Glut, eingefallener Mund */for(let x=-4;x<=4;x++){const z=vorn(x,6);p.box(x,x,6,7,z,z+(Math.abs(x)<1?1:2),s)}for(const q of[-1,1])for(let x=1;x<=3;x++)for(let y=4;y<=5;y++){weg(q*x,y,2);const z=vorn(q*x,y);p.put(q*x,y,z,x===2?'m_s':0x3a2410)}
      for(let x=-3;x<=3;x++)for(let y=0;y<=(Math.abs(x)<2?1:0);y++){weg(x,y,2);p.put(x,y,vorn(x,y),0x4a2f16)}p.box(-1,1,2,3,vorn(0,2),vorn(0,2)+1,s)}),
    arm:T(p=>{p.box(-4,4,-9,3,-4,4,s,(x,y,z)=>Math.hypot(x,z)<=3.3+(y>-2?.5:0)+rau(x,y,z,.7)&&y<3-Math.hypot(x,z)*.3)}),
    faust:T(p=>{p.box(-6,6,-13,1,-6,6,s,(x,y,z)=>Math.hypot(x,(y+8)*.8,z)<=4.9+rau(x,y,z,.8)||y>-6&&Math.hypot(x,z)<=2.9+rau(x,y,z,.5));for(const x of[-3,0,3])p.box(x-1,x+1,-13,-10,3,6,s)})}}
const armY=.35;
function riesig(u){if(zerfall)bergWeg();riese=u;bergNetz();const S=riesenGeo(),mat=voxMat({r:1}),g=new THREE.Group(),teil=(geo,y,wo=g)=>{const m=new THREE.Mesh(geo,mat);m.position.y=y;m.castShadow=m.receiveShadow=true;wo.add(m);return m};ENVM.push({m:mat,k:1});mat.envMapIntensity=MOODS[mood].env;
  const t={g,mat,D0:u.D,hp:u.max,t:0,wurf:0,ws:1,schritt:0,rest:0,V:0,fl:0,fuss:0,ko:teil(S.kopf,0)};for(const q of['L','R']){const a=t['a'+q]=teil(S.arm,0);t['f'+q]=teil(S.faust,-8*V_,a)}
  oX=oZ=1e6;rasterHin(u.p.x,u.p.z);Hh_.fill(0);Qx.fill(0);Qz.fill(0);
  scene.add(g);u.sgross=t;u.D={...u.D,h:8,r:1.7,spd:TEMPO,big:1,smash:0};u.cy=4;u.max+=420;u.hp+=420;SND.rumble(u.p.x,u.p.z,1.4);SND.whoosh(null,0,120,500,1.1,.5);rieseln(u.p,40,3,3);if(u===P1)toast('Nochmal tippen: wieder klein',1.6)}
/* zurück: der Berg sackt zusammen, läuft auseinander und bleibt als Sand liegen */
let zerfall=null;
function klein(u){const t=u.sgross;if(!t)return;riese=null;scene.remove(t.g);const e=ENVM.findIndex(q=>q.m===t.mat);if(e>=0)ENVM.splice(e,1);t.mat.dispose();u.sgross=null;u.D=t.D0;u.cy=u.D.h*.6*u.sz;u.max=t.hp;u.hp=clamp(u.hp,1,u.max);u.m.visible=true;zerfall={t:0,weg:true,rest:0,u,p:{x:u.p.x,y:u.p.y,z:u.p.z}};rieseln(u.p,40,4,2.6);SND.whoosh(null,0,600,120,.8,.5);freeUp(u)}
function bergWeg(){zerfall=null;riese=null;Hh_.fill(0);if(berg)berg.count=0}
function bergTakt(u,t,dt){const rest=Math.min(dt,.05);rasterHin(u.p.x,u.p.z);
  /* Mauern ändern sich: das Raster reihum neu abtasten */for(let k=0;k<NZ*8;k++){saeule(pruef);pruef=(pruef+1)%NZ2}
  menge(u,t,dt);wunsch(u,t);const n=Math.max(1,Math.ceil(rest*120));for(let k=0;k<n;k++)fluss(rest/n);bergMalen(t,u===P1?u.p:null)}
function zerfallTakt(dt){const z=zerfall;z.t+=dt;bergTakt({p:z.p,h:0},z,dt);if(z.t>1.6||z.V<4)bergWeg()}
function riesenTakt(u,dt){const t=u.sgross;if(!u.alive){klein(u);return}t.t+=dt;u.m.visible=false;bergTakt(u,t,dt);
  const p=u.p,sx=Math.sin(u.h),cz=Math.cos(u.h),mi=oben(p.x,p.z),frei=De[(NZ>>1)*NZ+(NZ>>1)],hoch=clamp((mi-p.y)/(BH+.7),0,1.15);t.fl=lerp(t.fl,1-Math.min(1,hoch),1-Math.exp(-dt*10));
  /* unter Bögen flach und schnell, Kamera und Trefferfeld schrumpfen mit */u.D.h=lerp(8,2.8,t.fl);u.cy=u.D.h*.5;u.D.spd=lerp(TEMPO,10,Math.min(1,t.fl*1.6));
  /* Kamera taucht vor einem Bogen rechtzeitig ab, damit sie nicht im Mauerwerk landet */{let c=1e3;const vx=u.vx||0,vz=u.vz||0,l=Math.hypot(vx,vz),ex=l>1?vx/l:sx,ez=l>1?vz/l:cz;for(let q=-3;q<=5;q+=.5)for(const w of[-1,0,1]){const x=p.x+ex*q+ez*w*.8,z=p.z+ez*q-ex*w*.8,i=(Math.floor(z/ZE)-oZ)*NZ+Math.floor(x/ZE)-oX;if(Bo[i]<p.y+1.2)c=Math.min(c,De[i])}const z=clamp(c-p.y-1.7,1.6,u.D.h);t.kh=t.kh===undefined?u.D.h:lerp(t.kh,z,1-Math.exp(-dt*(z<t.kh?11:4)))}
  const geht=Math.min(1,u.sp/2),a=Math.sin(t.schritt+=dt*(.9+u.sp*.7)),k=Math.min(1,t.t*1.3);
  /* Kopf schwimmt oben, stößt nie an die Decke */const kopfS=k*lerp(1,.72,t.fl);t.ky=t.ky===undefined?mi:lerp(t.ky,mi,1-Math.exp(-dt*13));t.ko.scale.setScalar(kopfS);t.ko.position.set(p.x+sx*.35,Math.min(t.ky+.28*kopfS+Math.sin(t.t*1.6)*.06,frei-2.1*kopfS),p.z+cz*.35);t.ko.rotation.set(.08*geht+Math.sin(t.t*1.1)*.03-u.el*.25,u.h+Math.sin(t.t*.7)*.08,a*.05*geht);
  t.wurf=Math.max(0,t.wurf-dt*1.9);for(const[q,m,f]of[[1,t.aL,t.fL],[-1,t.aR,t.fR]]){/* kein Platz neben ihm: der Arm zerläuft im Berg und wächst danach wieder heraus */let platz=t.fl<.45;for(const r of[2.2,3.4,4.4])if(platz&&(chunkAt(p.x+cz*q*r+sx*.6,p.y+2.4,p.z-sx*q*r+cz*.6,.35)>=0||chunkAt(p.x+cz*q*r+sx*1.8,p.y+3.6,p.z-sx*q*r+cz*1.8,.35)>=0))platz=false;m.da=clamp((m.da||0)+(platz?dt*2.6:-dt*7),0,1);const hs=k*sstep(0,1,m.da);m.visible=hs>.03;if(!m.visible)continue;const x=p.x+cz*q*2.35*k+sx*.35,z=p.z-sx*q*2.35*k+cz*.35,wf=q===t.ws*-1?t.wurf:0,zug=sstep(.72,1,wf),los=wf>0?1-zug:0,he=wf>0?lerp(zug*2.9,Math.sin(wf/.72*Math.PI*.5)*1.6,los):0;
    m.scale.setScalar(hs);const y=Math.min(oben(x,z)+armY,t.ky+.2);m.ky=m.ky===undefined?y:lerp(m.ky,y,1-Math.exp(-dt*12));m.position.set(x,m.ky,z);m.rotation.order='YXZ';m.rotation.set(-.55-he*.85+a*q*.28*geht+Math.sin(t.t*1.3+q)*.05,u.h,q*(.62-.35*Math.min(1,he)));f.rotation.x=-.5+he*.12+Math.sin(t.t*1.7+q*2)*.06}
  /* Gischt aus Sand vorn an der Bugwelle und an den Rändern */const sp=u.sp;if(sp>1.5)for(let i=0;i<3;i++){const w=u.h+R(-1.3,1.3),r=R(2.6,5),x=p.x+Math.sin(w)*r,z=p.z+Math.cos(w)*r,h=sandH(x,z);if(h>.1&&h<2.6)part(x,oben(x,z)+.15,z,{c:tint([.86,.67,.35],.8,1.2),s0:R(.25,.5),s1:R(.6,1),l:R(.3,.6),a:.8,v:[sx*sp*.9+R(-1,1),R(.8,2.6),cz*sp*.9+R(-1,1)],d:1.4,g:6})}
  /* an Mauern schwappt er hoch */if(Math.random()<dt*26){const i=Math.floor(R(1,NZ-1))*NZ+Math.floor(R(1,NZ-1));if(Hh_[i]>.8&&(Bo[i+1]>Bo[i]+Hh_[i]+1||Bo[i-1]>Bo[i]+Hh_[i]+1||Bo[i+NZ]>Bo[i]+Hh_[i]+1||Bo[i-NZ]>Bo[i]+Hh_[i]+1))rieseln(new V3((oX+i%NZ+.5)*ZE,Bo[i]+Hh_[i],(oZ+(i/NZ|0)+.5)*ZE),3,.6,.4)}
  if((t.fuss-=dt*(.4+sp*.12))<=0&&sp>.6){t.fuss=.42;SND.whoosh(p.x,p.z,260,700,.5,.22,.5);SND.rumble(p.x,p.z,.25);shake+=.05}
  /* wer im Sand steht, wird mitgespült oder steckt fest */if((t.druck=(t.druck||0)-dt)<=0){t.druck=.2;targets(p,6.4,o=>{const h=sandH(o.p.x,o.p.z);if(h<.55)return;const dx=o.p.x-p.x,dz=o.p.z-p.z,l=Math.hypot(dx,dz)||1;hurt(o,(8+h*4+sp*2)*(ZAEH(o)?.42:1));if(ZAEH(o)){/* Helden schiebt er vor sich her und wirft sie alle paar Sekunden um */if(sp>1.5)wirf(o,sx*sp*1.6+dx/l*7,8,cz*sp*1.6+dz/l*7,4);return}if(o.art==='mann'&&!o.b){if(sp>2)stoss(o,sx*sp*1.15+dx/l*4,R(4,7),cz*sp*1.15+dz/l*4,4);else{o.vx=o.vz=0;o.cd=Math.max(o.cd,.5)}}else if(o.art==='panzer'&&sp>3&&Math.random()<.3)tossV(o,sx*sp+dx/l*3,3.5,cz*sp+dz/l*3,1)})}}

/* ---------- Sandball ---------- */
let ball=null,brocken=null;
const kugel=(r,v)=>{const p=new VoxPart(993+r);p.box(-r,r,-r,r,-r,r,(x,y,z)=>FARBEN[Math.floor(hsh(x,y,z)*3)],(x,y,z)=>Math.hypot(x,y,z)<=r+.4+(hsh(x,y,z)-.5));return voxGeo([{p,o:[0,0,0]}],v,lackFarbe({}))};
function werfen(u,C,T){const gr=!!u.sgross;ball||(ball=kugel(2,.1));brocken||(brocken=kugel(5,.17));
  if(gr)u.sgross.ws*=-1;const a=gr?new V3(u.p.x+Math.cos(u.h)*2.4*u.sgross.ws,Math.max(u.p.y+2.4,oben(u.p.x,u.p.z)+1),u.p.z-Math.sin(u.h)*2.4*u.sgross.ws):C.src(),z=T.p.clone(),zeit=clamp(a.distanceTo(z)/(gr?26:34),.15,1.6),G_=20,v=z.sub(a).multiplyScalar(1/zeit);v.y+=G_*zeit/2;
  const p=a.clone(),m=new THREE.Mesh(gr?brocken:ball,voxMat({r:1}));m.castShadow=true;m.position.copy(p);scene.add(m);if(gr){u.sgross.wurf=1;SND.whoosh(null,0,100,500,.5,.8)}else SND.whoosh(null,0,400,1200,.2,.4);
  const platz=(q,getroffen)=>{const boden=groundH(q.x,q.z),r=gr?3.6:1.3;targets(q,r,o=>{const c=cen(o),dx=c.x-q.x,dz=c.z-q.z,l=Math.hypot(dx,dz)||1;hurt(o,(gr?120:46)*wert(u));tossV(o,dx/l*(gr?10:4),gr?8:3,dz/l*(gr?10:4),3)});
    if(chunkAt(q.x,q.y,q.z,.4)>=0)blast(q.x,q.y,q.z,gr?3.2:1.1,(gr?160:35)*PW.w,.7);if(gr){SND.boom(q.x,q.z,.8);shake+=.3;crater(q.x,q.z,1.8,.25);for(let i=0;i<9;i++)legen(q.x+R(-2,2),q.z+R(-2,2),2,u)}else legen(q.x+R(-.3,.3),q.z+R(-.3,.3),getroffen?2:3,u);
    rieseln(new V3(q.x,Math.max(boden,q.y-.5),q.z),gr?26:7,gr?2:.7,gr?2:.5)};
  ef({upd(dt){v.y-=G_*dt;p.addScaledVector(v,dt);m.position.copy(p);m.rotation.x+=dt*8;m.rotation.z+=dt*5;if(gr&&Math.random()<.6)rieseln(p,1,.3,.4);
    let treffer=false;targets(p,gr?1.6:.7,()=>treffer=true);if(treffer||p.y<=groundH(p.x,p.z)+.1||chunkAt(p.x,p.y,p.z,.2)>=0){platz(p.clone(),treffer);return false}return this.t<4},end(){scene.remove(m);m.material.dispose()}})}

/* ---------- Fähigkeiten ---------- */
const zurueck=(u,id,text)=>{if(u!==P1)return;toast(text,1.4);MANA.v=Math.min(MANA.max,MANA.v+(SP[id].m||0))};
Object.assign(CAST,{
  sandball(C,T){if(C.u)werfen(C.u,C,T)},
  treibsand(C){if(C.u)treibsand(C.u)},
  sandkobold(C){const u=C.u;if(!u)return;const frei=G.filter(g=>g.b===u&&!g.sog&&!g.flug&&Math.hypot(g.x-u.p.x,g.z-u.p.z)<70);if(!frei.length)return zurueck(u,'sandkobold','Kein Sand in Reichweite');
    let n=kobN(u);const MAX=u===P1?MAXK:7;while(n<MAX&&frei.reduce((s,g)=>s+g.n,0)>=JE_KOBOLD){frei.sort((a,b)=>b.n-a.n);const keim=frei[0];frei.sort((a,b)=>Math.hypot(a.x-keim.x,a.z-keim.z)-Math.hypot(b.x-keim.x,b.z-keim.z));let m=0;const nimm=[];while(m<JE_KOBOLD){const g=frei.shift();const t=Math.min(g.n,JE_KOBOLD-m);m+=t;g.n-=t;nimm.push({x:g.x,z:g.z});if(g.n<=0)entfernen(g);else frei.push(g)}
      n++;dirty=true;const zx=keim.x,zz=keim.z;fund.push({t:0,x:zx,z:zz,von:nimm,u})}
    if(u===P1)for(const g of frei)g.kriech=true}, /* der Rest rafft sich langsam zusammen */
  sandgross(C){const u=C.u;if(!u)return;if(u.sgross){klein(u);return}if(riese&&riese!==u){if(u!==P1)return;/* für zwei Berge reicht der Sand nicht */mit(riese.ct,()=>klein(riese))}riesig(u)}});

/* ---------- Takt: läuft mit jedem Bild ---------- */
function takt(dt){if(!(dt>0))return;const alt_=G.length;G=G.filter(g=>g.b&&!g.b.weg);fund=fund.filter(f=>!f.u.weg);if(G.length!==alt_)dirty=true;if(zerfall)zerfallTakt(dt);
  for(const u of units)if(u.kind==='sand'&&u.art==='wesen')mit(u.ct,()=>laeufer(u,dt*zk(u.team)));
  if(!G.length&&!fund.length){malen();return}
  /* Sand fliegt zu seinem Kobold */
  for(let i=fund.length-1;i>=0;i--){const f=fund[i];f.t+=dt;const k=Math.min(1,f.t/.6);for(const q of f.von){const x=lerp(q.x,f.x,k),z=lerp(q.z,f.z,k);part(x+R(-.15,.15),groundH(x,z)+.2+Math.sin(k*Math.PI)*1.2,z+R(-.15,.15),{c:tint([.85,.66,.36],.8,1.15),s0:.35,s1:.5,l:.2,a:.9,v:[0,0,0]})}if(k>=1){fund.splice(i,1);mit(f.u.ct,()=>kobold(f.u,f.x,f.z))}}
  /* liegen gebliebener Rest kriecht zum nächsten Häufchen */
  if((pick-=dt)<=0){pick=.5;for(const g of G){if(!g.kriech||g.sog)continue;let best=null,d=49;for(const o of G){if(o===g||o.b!==g.b||o.sog||!o.kriech)continue;const q=(o.x-g.x)**2+(o.z-g.z)**2;if(q<d&&(o.n>g.n||o.n===g.n&&G.indexOf(o)<G.indexOf(g))){d=q;best=o}}g.ziel=best}}
  for(const g of G.slice()){if(!g.kriech||g.sog)continue;if(g.n>=JE_KOBOLD&&kobN(g.b)<MAXK){entfernen(g);if(g.n>JE_KOBOLD)legen(g.x,g.z,g.n-JE_KOBOLD,g.b);mit(g.b.ct,()=>kobold(g.b,g.x,g.z));continue}const o=g.ziel;if(!o||!G.includes(o))continue;const dx=o.x-g.x,dz=o.z-g.z,l=Math.hypot(dx,dz);if(l<.3){o.n+=g.n;entfernen(g)}else{g.x+=dx/l*.55*dt;g.z+=dz/l*.55*dt;g.y=groundH(g.x,g.z);dirty=true}}
  malen()}
/* Was jeder Sandor bei jedem Schritt verliert */
function laeufer(u,dt){if(u.sgross)riesenTakt(u,dt);if(!u.alive)return;
  if(u.onG&&u.sp>.6&&!(u.frz>0)&&(u.tropf=(u.tropf||0)-dt)<=0){const t=u.sgross;u.tropf=t?.05:.06;const h=Math.atan2(u.vx,u.vz),w=t?1.4:.35,r=t?1.5:.6;legen(u.p.x-Math.sin(h)*r+R(-w,w),u.p.z-Math.cos(h)*r+R(-w,w),t?5:2,u);rieseln(u.p,t?4:2,t?.8:.6,t?1.6:.4)}
  koerner(u,dt)}
{const alt=drawBeams;drawBeams=function(dt){takt(dt);alt(dt)}}
{const alt=Being.prototype.dispose;Being.prototype.dispose=function(){if(this.sgross){scene.remove(this.sgross.g);this.sgross.mat.dispose();this.sgross=null;bergWeg()}alt.call(this)}}

let zieht=false;
{const alt=leere;leere=function(){alt();fund=[];KOB.length=0;if(!zieht){G=[];dirty=true;bergWeg()}}}
{const alt=ankerNach;ankerNach=function(i,j){zieht=true;try{alt(i,j)}finally{zieht=false}}}
{const alt=schiebe;schiebe=function(dx,dz){alt(dx,dz);for(const g of G){g.x+=dx;g.z+=dz}G=G.filter(g=>Math.abs(g.x)<260&&Math.abs(g.z)<260);dirty=true;if(zerfall)bergWeg();else if(riese&&riese.sgross){oX+=Math.round(dx/ZE);oZ+=Math.round(dz/ZE);for(let i=0;i<NZ2;i++)saeule(i)}}}
/* ---------- Eintragen ---------- */
SP.sandball={n:'Sandball',t:'Wirft Sandbälle, die treffen oder liegen bleiben. Als Riese sind es Felsbrocken',cd:.55,rng:60,m:5};IC.sandball='M12 6a7 7 0 1 0 .01 0M9 10h.01M13 9h.01M11 14h.01M15 13h.01M19 4l2-2';
SP.treibsand={n:'Treibsand',t:'Aller liegende Sand wird zu Treibsand und verschluckt Gegner',cd:8,rng:0,m:22};IC.treibsand='M3 17c3-3 6 3 9 0s6 3 9 0M7 12c2-2 3 2 5 0s3 2 5 0M10 7h4';RUM.treibsand=[.5,.7,200];
SP.sandkobold={n:'Sandkobold',t:'Formt aus dem liegenden Sand kleine Kobolde',cd:4,rng:0,m:20};IC.sandkobold='M5 4l4 5h6l4-5-1 9-2 3H8l-2-3zM9 16v5M15 16v5M10 12h.01M14 12h.01';
SP.sandgross={n:'Sandriese',t:'Sandor wird zum lebenden Sandberg, der wie Wasser durch Tore und um Häuser fließt. Nochmal tippen: wieder klein',cd:3,rng:0};IC.sandgross='M9 3h6v5H9zM4 9h16v8h-3v-4h-2v9h-2v-5h-2v5H9v-9H7v4H4z';
Object.defineProperty(SP.sandgross,'m',{get:()=>P1&&P1.sgross?0:30,configurable:true});
for(const k of['sandball','sandkobold','sandgross'])RUM[k]=[.4,.55,220];
window.SANDOR={liste:()=>KOB,menge:u=>G.reduce((s,g)=>s+(u&&g.b!==u?0:g.n),0),nah:(u,p,r)=>G.some(g=>g.b===u&&Math.hypot(g.x-p.x,g.z-p.z)<r),riese:()=>riese,kobolde:kobN,berg:()=>({V:riese?riese.sgross.V:0,soll:SOLL,n:berg?berg.count:0,max:Math.max(...Hh_),oben:P1?oben(P1.p.x,P1.p.z)-P1.p.y:0})};
})();
