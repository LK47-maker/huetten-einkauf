/* ========== Neue Kräfte: Eisberge (Firn), Blitzladung (Donnergott), Baumgestalt (Distel), Fäuste (Titanus) ========== */

/* ---------- Eisberge: ein Raster aus Eissäulen, das wächst, trägt, blockiert und schmilzt ---------- */
const EISB=(()=>{
  const V=.27,Z=V*3,RA=230,N=Math.ceil(2*RA/Z),MAX=4600,HALT=20;
  const H=new Float32Array(N*N),T=new Float32Array(N*N),Y0=new Float32Array(N*N),A=new Float32Array(N*N),NR=new Int32Array(N*N).fill(-1),Q=new Int16Array(N*N),L=[];
  let im=null,knT=0,neu=false;const M=new THREE.Matrix4();
  const idx=(x,z)=>{const a=Math.floor((x+RA)/Z),c=Math.floor((z+RA)/Z);return a<0||c<0||a>=N||c>=N?-1:c*N+a},mx=i=>(i%N+.5)*Z-RA,mz=i=>(Math.floor(i/N)+.5)*Z-RA;
  const oben=i=>Y0[i]+Q[i]*V;
  function start(){const g=new THREE.BoxGeometry(1,1,1);g.translate(0,.5,0);
    const m=patch(new THREE.MeshStandardMaterial({roughness:.3,metalness:0,envMapIntensity:1}),'eisberg',s=>{
      s.vertexShader=rep(s.vertexShader,[['#include <common>','#include <common>\nvarying vec3 vV,vVn;varying float vTo;'],['#include <begin_vertex>','#include <begin_vertex>\nvec4 wE=instanceMatrix*vec4(position,1.);vV=wE.xyz/'+V.toFixed(4)+';vVn=normal;vTo=(instanceMatrix[3].y+instanceMatrix[1].y-wE.y)/'+V.toFixed(4)+';']]);
      s.fragmentShader=rep(s.fragmentShader,[['#include <common>','#include <common>\nvarying vec3 vV,vVn;varying float vTo;\n'+WUE],['#include <map_fragment>',`
        vec3 ce=floor(vV-vVn*.5+.0005);float h=h31(ce),gr=h31(floor(ce/vec3(4.,3.,4.)));float t=floor(vTo+.5*(1.-vVn.y)+.001);
        vec3 c=mix(vec3(.10,.40,.70),vec3(.34,.72,.93),h*.45+gr*.55);
        c=mix(c,vec3(.80,.93,1.),smoothstep(5.,0.,t+h*2.)*.75);if(vVn.y>.5)c=mix(vec3(.72,.90,.99),vec3(.97,.99,1.),h);
        c*=1.-.1*rand(vV,vVn);diffuseColor.rgb=c;`],
        ['#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(.03,.10,.16)*(.5+.5*gr)+vec3(.3,.8,1.1)*step(.975,h);']])});
    im=new THREE.InstancedMesh(g,m,MAX);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.castShadow=im.receiveShadow=true;im.count=0;scene.add(im);ENVM.push({m,k:1.3});m.envMapIntensity=MOODS[mood].env*1.3}
  function malen(n){const i=L[n];M.makeScale(Z,Math.max(.01,Q[i]*V),Z);M.setPosition(mx(i),Y0[i],mz(i));im.setMatrixAt(n,M);neu=true}
  function raus(n){const i=L[n],l=L.pop();H[i]=T[i]=0;Q[i]=0;NR[i]=-1;if(l!==i){L[n]=l;NR[l]=n;malen(n)}neu=true}
  function setz(n){const i=L[n],q=Math.ceil(H[i]/V);if(q!==Q[i]){Q[i]=q;malen(n)}}
  const umkr=(x,z,r,fn)=>{const a0=Math.max(0,Math.floor((x-r+RA)/Z)),a1=Math.min(N-1,Math.floor((x+r+RA)/Z)),c0=Math.max(0,Math.floor((z-r+RA)/Z)),c1=Math.min(N-1,Math.floor((z+r+RA)/Z));for(let c=c0;c<=c1;c++)for(let a=a0;a<=a1;a++){const i=c*N+a,d=Math.hypot(mx(i)-x,mz(i)-z);if(d<=r)fn(i,d)}};
  const splitter=(x,y,z,n,s=5)=>{for(let k=0;k<n;k++)rock(x+R(-.4,.4),y+R(-.2,.3),z+R(-.4,.4),R(-s,s),R(1,s*1.2),R(-s,s),R(.06,.2),EISF[k%4])};
  const dampf=(x,y,z)=>part(x,y,z,{c:[.86,.92,.96],s0:.5,s1:R(1.6,2.8),l:R(.9,1.8),a:.32,v:[R(-.5,.5),R(1,2.6),R(-.5,.5)],d:.8,g:-.5});
  return{
    hoehe(x,z){if(!L.length)return -1e9;const i=idx(x,z);return i>=0&&NR[i]>=0?oben(i):-1e9},
    get n(){return L.length},
    /* Berg unter einem Punkt hochziehen: y = Höhe der Kuppe, r = Fuß des Berges */
    wachse(x,y,z,r){if(!im)start();const e0=surfH(x,z);umkr(x,z,r,(i,d)=>{const X=mx(i),W=mz(i);if(Math.abs(X)>LIM||Math.abs(W)>LIM)return;let y0=NR[i]>=0?Y0[i]:(Math.floor(surfH(X,W)/V)-1)*V;const k=d<1.7?1:Math.pow(Math.max(0,1-(d-1.7)/Math.max(.3,r-1.7)),1.25)*(.78+.44*hsh(i%N,3,i/N|0)),h=Math.floor((e0+(y-e0)*Math.min(1,k)-y0)/V)*V;if(h<V*1.5||h<=T[i])return;if(NR[i]<0){if(L.length>=MAX)return;NR[i]=L.length;L.push(i);Y0[i]=y0;H[i]=.02;Q[i]=0}T[i]=h;A[i]=0})},
    upd(dt){if(!L.length)return;const voll=L.length>MAX*.85;for(let n=L.length-1;n>=0;n--){const i=L[n];if(H[i]<T[i]){H[i]=Math.min(T[i],H[i]+dt*(24+T[i]*11));setz(n);continue}A[i]+=dt;const s=hsh(i%N,5,i/N|0);if(A[i]<HALT+s*7&&!(voll&&A[i]>3))continue;H[i]-=dt*(.45+.6*s)*(voll?4:1);T[i]=H[i];if(H[i]<=.04){surfMark(1,mx(i),mz(i),.9,.35);raus(n);continue}setz(n);if(Math.random()<dt*.05)tropf(mx(i)+R(-.4,.4),oben(i),mz(i)+R(-.4,.4),R(-.5,.5),0,R(-.5,.5))}
      /* Brände in der Nähe fressen am Eis */if((knT-=dt)<=0){knT=.2;for(const b of BRAND)this.feuer(b,2.6,.35)}
      if(neu){neu=false;im.count=L.length;im.instanceMatrix.needsUpdate=true}},
    /* Hitze schmilzt, was sie erreicht */
    feuer(p,r,s){if(!L.length)return;let n=0;umkr(p.x,p.z,r,(i,d)=>{const q=NR[i];if(q<0||oben(i)<p.y-r*.7)return;H[i]=Math.max(.03,H[i]-s*(1-d/r*.6));T[i]=H[i];A[i]=99;setz(q);if(n++<40&&Math.random()<.14)dampf(mx(i),oben(i)+.2,mz(i));if(Math.random()<.05)tropf(mx(i),oben(i),mz(i),R(-1,1),R(0,2),R(-1,1))})},
    /* Einschläge sprengen eine Kuhle heraus */
    schlag(x,y,z,r,w){if(!L.length)return;let n=0;umkr(x,z,r,(i,d)=>{const q=NR[i];if(q<0)return;const u=y-Math.sqrt(Math.max(0,r*r-d*d))*clamp(w/110,.3,1);if(oben(i)<=u||Y0[i]>y+r)return;H[i]=Math.max(.03,u-Y0[i]);T[i]=H[i];setz(q);if(n++<16)splitter(mx(i),Math.min(y+r*.5,oben(i)+.3),mz(i),1,6)});if(n)SND.burst(x,z,{v:.35,f:6500,fe:.25,t:.35,w:.5,r:5000})},
    /* Wer am Boden steht, läuft gegen das Eis; wer beim Wachsen drin steckt, wird hinausgeschoben */
    schieb(u,dt){if(!L.length||!u.p||u.art==='tribok'||u.art==='ramme'||u.art==='gen'||u.b||u.mg||u.leap)return;const p=u.p,st=u.eisb_||(u.eisb_={x:p.x,z:p.z}),zu=(x,z)=>this.hoehe(x,z)>p.y+.72;
      if(!zu(p.x,p.z)){st.x=p.x;st.z=p.z;return}if(!zu(st.x,st.z)&&Math.hypot(p.x-st.x,p.z-st.z)<2.5){if(!zu(p.x,st.z))p.z=st.z;else if(!zu(st.x,p.z))p.x=st.x;else{p.x=st.x;p.z=st.z}st.x=p.x;st.z=p.z;return}
      const i=idx(p.x,p.z);let gx=0,gz=0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]]){const h=this.hoehe(mx(i)+a*Z,mz(i)+c*Z),q=(h<-1e8?Y0[i]:h);gx-=a*q;gz-=c*q}const l=Math.hypot(gx,gz);if(l<.01){gx=Math.sin(u.id||1);gz=Math.cos(u.id||1)}else{gx/=l;gz/=l}p.x+=gx*11*dt;p.z+=gz*11*dt},
    leer(){for(const i of L){H[i]=T[i]=0;Q[i]=0;NR[i]=-1}L.length=0;if(im)im.count=0}
  }})();
{const a=blast;blast=function(x,y,z,r,w,s){if(!(CT&&CT.by&&CT.by.kind==='firn'))EISB.schlag(x,y,z,r*1.15,w);return a(x,y,z,r,w,s)}}
{const a=leere;leere=function(){a();EISB.leer()}}
{const a=updWirkung;updWirkung=function(dt){a(dt);EISB.upd(dt);if(EISB.n)for(const u of units)if(u.alive&&!(u.fly&&u.art==='wesen'&&u.p.y>EISB.hoehe(u.p.x,u.p.z)))EISB.schieb(u,dt)}}
/* Flammenstrahl taut Eis auf, wo er auftrifft */
{const H=HOLD.flammen,a=H.upd;H.upd=function(C,T,dt,s){a.call(this,C,T,dt,s);if(!EISB.n)return;const p=C.src(),d=T.p.clone().sub(p).normalize();for(let q=1;q<20;q+=.6){const x=p.x+d.x*q,y=p.y+d.y*q,z=p.z+d.z*q;if(EISB.hoehe(x,z)>y){EISB.feuer({x,y,z},3,9*dt);break}}}}

/* Firn: nur solange „hoch“ gehalten wird, wächst das Eis unter ihm mit. Wer oben steht, steht: der Berg bleibt, wie er ist */
function eisAufstieg(u,dt){const p=u.p,b=surfH(p.x,p.z),h=p.y-b;if(h<.35)return;const r=2.3+h*.3;EISB.wachse(p.x+u.vx*.13,p.y-.12,p.z+u.vz*.13,r);
  if((u.eT2=(u.eT2||0)-dt)<=0){u.eT2=.16;SND.burst(p.x,p.z,{v:.16,f:5200,fe:.35,t:.22,w:.5,r:3000});if(Math.random()<.4)SND.ton(1900+Math.random()*900,900,.16,.03,'triangle');shake+=.03;
    targets(T1.set(p.x,b+1,p.z).clone(),r*.8,o=>{if(o.p.y>p.y-1||(o.eisZ||0)>time)return;o.eisZ=time+2.6;frieren(o,FROST)})}
  for(let i=0;i<3;i++){const a=R(0,TAU),q=R(.4,1.4);gl2(p.x+Math.sin(a)*q,p.y-R(0,.8),p.z+Math.cos(a)*q,EISG,R(.05,.14),R(.3,.7),[Math.sin(a)*3,R(-2,2),Math.cos(a)*3])}
  if(Math.random()<.5)part(p.x+R(-r,r)*.6,b+R(0,h*.6),p.z+R(-r,r)*.6,{c:[.8,.9,.96],s0:.6,s1:R(1.8,3.2),l:R(.7,1.4),a:.3,v:[R(-2,2),R(0,1.5),R(-2,2)],d:1.4})}

/* ---------- Titanus: Fäuste ---------- */
Object.assign(SP,{
  faust:{n:'Faustschlag',t:'Halten: links, rechts und dann beide Fäuste auf einmal',cd:0,rng:0,hold:1},
  ladung:{n:'Blitzladung',t:'Der Himmel zieht sich zu und ein Blitz lädt dich 14 Sekunden auf: alle Angriffe viel stärker',cd:18,rng:0},
  baum:{n:'Baumgestalt',t:'Wächst langsam zum Riesenbaum und bleibt es, bis du nochmal tippst',cd:1.5,rng:0}});
Object.assign(IC,{faust:'M5 9a2 2 0 0 1 4 0M9 8a2 2 0 0 1 4 0M13 8a2 2 0 0 1 4 0M5 9v5a6 6 0 0 0 6 6h2a6 6 0 0 0 6-6v-3a2 2 0 0 0-4 0M5 12h8a2 2 0 0 1 0 4h-2',ladung:'M12 10l7 4-3 5-7-4zM10 14l-5 7M15 1l-4 4h4l-3 4',baum:'M12 21v-9M12 15l-4-3M12 14l4-3M7 12a4 4 0 0 1-1-7 6 6 0 0 1 12 0 4 4 0 0 1-1 7M12 21l-5 1M12 21l5 1M12 19l-8 0M12 19l8 0'});
Object.assign(RUM,{ladung:[.8,1,260],baum:[.6,.4,420]});
HOLD.faust={on(){},upd(C,T,dt,s){const u=C.u;if((s.k=(s.k||0)-dt)>0)return;s.n=((s.n||0)+1)%3;const gr=s.n===0;s.k=gr?.72:.4;u.fh=u.fd=gr?.62:.36;u.fs=gr?0:s.n===1?1:-1;SND.whoosh(null,0,gr?120:180,gr?520:800,.32,.6);const h=u.yawT;
  later(gr?.3:.14,()=>{if(!u.alive)return;const x=u.p.x+Math.sin(h)*2.5,z=u.p.z+Math.cos(h)*2.5,y=u.p.y,p=new V3(x,floorAt(x,z,y+1),z);
    umkreis(u.p,gr?5.2:3.9,u.team,(o,dx,dz,d)=>{if(d>1.6&&Math.abs(wrap(Math.atan2(dx,dz)-h))>(gr?1.3:.85))return;const l=Math.hypot(dx,dz)||1,f=gr?15:11;hurt(o,gr?98:62);klirr(o.p,2);if(o.art==='mann'){if(!o.A.ross||gr)stoss(o,dx/l*f,gr?8:R(4,6),dz/l*f,4)}else if(gr)tossV(o,dx/l*9,5,dz/l*9,1.5)});
    for(const q of[1.3,2.7])if(chunkAt(x,y+q,z,.35)>=0||EISB.hoehe(x,z)>y+q)blast(x,y+q,z,gr?2.9:2.2,gr?170:120,1.1);
    const v=new V3(x,y+1.8,z);if(gr){crater(p.x,p.z,2.4,.55);ring(p,C.c.map(q=>q*.4),7.5,.45);druck(p.clone().setY(p.y+.8),9,.8);for(let i=0;i<14;i++){puff(p.x+R(-1,1),p.y+.2,p.z+R(-1,1),'dust',R(.9,1.8));rock(p.x,p.y+.2,p.z,R(-6,6),R(3,9),R(-6,6),R(.06,.2))}}else{for(let i=0;i<10;i++)gl2(v.x,v.y,v.z,C.c.map(q=>q*.6),R(.06,.16),R(.15,.35),[Math.sin(h)*R(2,9)+R(-4,4),R(-3,4),Math.cos(h)*R(2,9)+R(-4,4)])}
    SND.burst(x,z,{v:gr?.9:.55,f:gr?700:1300,t:.4,sub:gr?46:70,w:.4,r:6000});shake+=gr?.42:.14;if(u===P1)rumble(gr?.9:.5,.5,gr?160:90)})},off(){}};

/* ---------- Donnergott: Blitz in den Hammer ---------- */
const hamKopf=(u,o=new V3())=>{u.m.updateMatrixWorld(true);return u.b.ham.localToWorld(o.set(0,1.85,0))};
function donnerSchlag(p,gross){for(let i=0;i<(gross?2:1);i++)bolt(new V3(p.x+R(-4,4),p.y+(gross?46:20),p.z+R(-4,4)),p,EL,gross?.13:.07,.3,gross?4:2);flash(p.x,p.y+1.5,p.z,gross?1600:700,0xa8d0ff);strom(p,gross?9:6,gross?6:3,gross?46:26);SND.donner(p.x,p.z,gross?.6:.25);if(gross){BLZ=.6;hit(p.clone(),2.6,90,30,{cr:[1.3,.35],toss:5,sh:.5})}for(let i=0;i<(gross?18:8);i++)spark(p.x,p.y,p.z,R(-13,13),R(1,13),R(-13,13))}
/* Blitz aus großer Höhe mit allem Drum und Dran */
function himmelBlitz(p,w=.14,h=46){bolt(new V3(p.x+R(-6,6),p.y+h,p.z+R(-6,6)),p,EL,w,.34,4)}
CAST.ladung=C=>{const u=C.u;if(u.ham)hammerRuf(u);u.ladP=2.3;u.castT=0;u.ladRuf=1.75;u.schweb=2.15;u.schwebY=u.p.y;SND.ton(70,240,1.1,.09,'sawtooth');SND.rumble(u.p.x,u.p.z,1);SND.donner(u.p.x,u.p.z,.25);if(u===P1)toast('Der Himmel zieht sich zu …',1.1);
  /* erst Wetterleuchten in der Ferne, während die Wolken aufziehen */for(let i=0;i<8;i++)later(.18+i*.18,()=>{if(!u.alive)return;const a=u.h+R(-1.3,1.3),r=R(20,42);himmelBlitz(onG(u.p.x+Math.sin(a)*r,u.p.z+Math.cos(a)*r),.2,55);BLZ=Math.max(BLZ,.3)});
  later(1.75,()=>{if(!u.alive)return;const p=hamKopf(u).clone();u.lad=14;u.ladWet=0;
    bolt(new V3(p.x+R(-3,3),p.y+55,p.z+R(-3,3)),p,EL,.5,.6,7);for(let i=0;i<3;i++)bolt(new V3(p.x+R(-8,8),p.y+40,p.z+R(-8,8)),p,EL,.16,.5,3);
    later(.12,()=>bolt(new V3(p.x+R(-2,2),p.y+55,p.z+R(-2,2)),p,EL,.36,.4,5));
    flash(p.x,p.y,p.z,3200,0xa8d0ff);BLZ=1.3;SND.donner(p.x,p.z,1);SND.ton(1900,120,.6,.12,'sawtooth');shake+=1;if(u===P1){rumble(1,1,500);toast('Hammer geladen',1.1)}
    ring(onG(u.p.x,u.p.z),[1,2,4],11,.6);ring(onG(u.p.x,u.p.z),[3,5,8],6,.4);druck(u.p.clone().setY(u.p.y+1),12,1);crater(u.p.x,u.p.z,3,.4);
    umkreis(u.p,9,u.team,(o,dx,dz,d)=>{const l=Math.hypot(dx,dz)||1;hurt(o,70);if(o.art==='mann'&&!o.A.ross)stoss(o,dx/l*13,R(6,10),dz/l*13,4)});
    for(let i=0;i<60;i++)spark(p.x,p.y,p.z,R(-18,18),R(-3,18),R(-18,18));
    for(let i=0;i<10;i++)later(.1+i*.05,()=>{const a=i/10*TAU,q=onG(u.p.x+Math.sin(a)*7,u.p.z+Math.cos(a)*7);himmelBlitz(q,.09,32);flash(q.x,q.y+1,q.z,500,0xa8d0ff);for(let j=0;j<6;j++)spark(q.x,q.y+.2,q.z,R(-7,7),R(2,10),R(-7,7))})})};
/* Aura: Blitze kriechen über den ganzen Körper und um die Füße */
function ladungAura(u,dt,k){const H=(u.D.h||2.7)*u.sz,p=u.p,pt=(a,y,r,o=new V3())=>o.set(p.x+Math.sin(a)*r,p.y+y,p.z+Math.cos(a)*r);
  if(Math.random()<dt*34*k){const a=R(0,TAU),y=R(.1,H);bolt(pt(a,y,R(.45,.85)),pt(a+R(-1.8,1.8),clamp(y+R(-1.1,1.1),.05,H+.3),R(.45,1)),EL,.028,.11,1)}
  if(Math.random()<dt*9*k){const a=R(0,TAU);bolt(pt(a,R(.8,H),.5),onG(p.x+Math.sin(a)*R(1.6,3.4),p.z+Math.cos(a)*R(1.6,3.4)),EL,.035,.16,2)}
  /* zwei Stromringe, die um ihn kreisen */for(const[r,y,v]of[[1.25,.25,5],[.95,H*.62,-7]]){let q=null;for(let i=0;i<=9;i++){const a=time*v+i*.34,n=pt(a,y+Math.sin(a*3+time*11)*.16+R(-.07,.07),r+R(-.1,.1));if(q){const f=i/9*k;beam(q,n,.11*f,[1.4,3,6],.4);beam(q,n,.035*f,[9,13,20])}q=n}}
  for(let i=0;i<2;i++)if(Math.random()<dt*30*k){const a=R(0,TAU),r=R(.3,1.1);gl2(p.x+Math.sin(a)*r,p.y+R(0,H*.5),p.z+Math.cos(a)*r,[1.8,3.4,6.5],R(.05,.13),R(.25,.55),[0,R(3,7),0])}
  for(const s of['shL','shR','hed','wrL','wrR'])if(u.b[s]&&Math.random()<dt*5*k){const q=u.b[s].getWorldPosition(new V3());bolt(q,q.clone().add(T0.set(R(-.7,.7),R(-.3,.8),R(-.7,.7))),EL,.018,.09,0);gl2(q.x,q.y,q.z,[3,6,11],R(.12,.22),.08)}}
/* Gewitter: Regen und Einschläge in der Umgebung */
function ladungWetter(u,dt,k){GEWZ=.2;STURM=Math.max(STURM,GEW*.82);const c=cam.position;
  if(u!==P1&&P1&&P1.lad>0)return;
  cam.getWorldDirection(T0);const mx=c.x+T0.x*14,mz=c.z+T0.z*14;for(let i=0,n=Math.round(90*GEW*k);i<n;i++){const x=mx+R(-18,18),z=mz+R(-18,18),y=u.p.y+R(0,15);T1.set(x,y,z);T2.set(x+.22,y+R(.8,1.5),z);beam(T1,T2,.014,[.5,.65,1],.8)}
  if((u.ladWet=(u.ladWet||0)-dt)<=0){u.ladWet=R(.35,1.1);const a=R(0,TAU),r=R(12,40),q=onG(u.p.x+Math.sin(a)*r,u.p.z+Math.cos(a)*r);himmelBlitz(q,R(.12,.24),55);BLZ=Math.max(BLZ,R(.2,.5));flash(q.x,q.y+2,q.z,500,0xa8d0ff);if(Math.random()<.45)SND.donner(q.x,q.z,.18)}}
/* vor dem Einschlag hebt er ab, hängt kurz in der Luft und sinkt dann wieder */
function ladungSchweben(u,dt){if(!(u.schweb>0))return;u.schweb-=dt;if(!u.alive){u.schweb=0;return}const t=2.15-u.schweb,h=4.2*sstep(0,1.4,t),boden=floorAt(u.p.x,u.p.z,u.schwebY+1);u.p.y=Math.max(u.p.y,Math.max(boden,u.schwebY)+h+Math.sin(time*5)*.12*Math.min(1,t));u.vy=0;u.vx*=.9;u.vz*=.9;
  if(Math.random()<dt*22){const a=R(0,TAU),q=onG(u.p.x+Math.sin(a)*R(.3,2.2),u.p.z+Math.cos(a)*R(.3,2.2));bolt(u.p.clone().setY(u.p.y+.3),q,EL,.04,.13,1)}if(Math.random()<dt*30){const a=R(0,TAU),r=R(.5,3);puff(u.p.x+Math.sin(a)*r,boden+.2,u.p.z+Math.cos(a)*r,'dust',R(.5,1.1))}}
function ladungTakt(u,dt){if(u.ladRuf>0){u.ladRuf-=dt;ladungWetter(u,dt,1-Math.max(0,u.ladRuf)/1.75);ladungAura(u,dt,.35)}if(!u.alive){u.lad=u.ladRuf=0;return}if(!(u.lad>0))return;u.lad-=dt;const k=Math.min(1,u.lad);u.m.material.userData.u.uGl.value+=2.6*k*(.8+.3*Math.sin(time*31));if(u.lad<=0){if(u===P1)SND.ton(700,160,.3,.05);return}
  ladungWetter(u,dt,k);ladungAura(u,dt,k);if(u.hamWeg)return;
  if(Math.random()<dt*26*k){const p=hamKopf(u,T1).clone(),q=p.clone().add(T0.set(R(-1.3,1.3),R(-1.3,1.3),R(-1.3,1.3)));bolt(p,q,EL,.028,.12,1)}if(Math.random()<dt*7*k){const p=hamKopf(u,T1).clone(),a=R(0,TAU);bolt(p,onG(u.p.x+Math.sin(a)*2,u.p.z+Math.cos(a)*2),EL,.025,.14,0)}if(Math.random()<.6){hamKopf(u,T1);gl2(T1.x+R(-.5,.5),T1.y+R(-.4,.4),T1.z+R(-.5,.5),[1.4,2.8,5],R(.05,.15),R(.15,.35),[R(-2,2),R(0,3),R(-2,2)])}}

/* Dreier-Kombi: von links, von rechts, dann auf den Boden. Jeder Schlag bringt einen Blitz, geladen werden es mehr */
HOLD.hammer={on(){},upd(C,T,dt,s){const u=C.u;if((s.k=(s.k||0)-dt)>0)return;/* ohne Hammer schlägt er mit blitzenden Fäusten, halb so stark */const n=s.n=((s.n||0)%3)+1,h=u.yawT,lad=u.lad>0,f=(lad?2.6:1)*(u.hamWeg?.5:1),wt=lad?1.4:1;
  if(n<3){const v=n===1?1:-1;s.k=.44;u.hw=.42;u.hs=v;SND.whoosh(null,0,160,820,.34,.65);later(.2,()=>{if(!u.alive)return;const p=u.p,x=p.x+Math.sin(h)*2.9,z=p.z+Math.cos(h)*2.9,L=[];
      umkreis(p,4.6*wt,u.team,(o,dx,dz,d)=>{if(d>1.5*wt&&Math.abs(wrap(Math.atan2(dx,dz)-h))>1.35)return;L.push(o);const l=Math.hypot(dx,dz)||1,qx=-Math.cos(h)*v,qz=Math.sin(h)*v;hurt(o,60*f);klirr(o.p,2);if(o.art==='mann'&&!o.A.ross)stoss(o,qx*9+dx/l*4,R(4,6),qz*9+dz/l*4,4)});
      const k=hamKopf(u).clone();if(L.length)for(const o of L.slice(0,lad?6:3)){const q=cen(o).clone();bolt(k,q,EL,.07,.26,2);strom(q,lad?7:4,lad?3:1,24*f);for(let i=0;i<6;i++)spark(q.x,q.y,q.z,R(-8,8),R(0,8),R(-8,8))}else{const q=onG(x+Math.cos(h)*v*-1.5,z-Math.sin(h)*v*-1.5);bolt(k,q,EL,.06,.24,2)}
      flash(k.x,k.y,k.z,lad?1500:700,0xa8d0ff);if(lad){BLZ=Math.max(BLZ,.5);const vor=onG(x,z);for(const q of L.length?L.slice(0,4).map(o=>onG(o.p.x,o.p.z)):[vor]){himmelBlitz(q,.16,40);donnerSchlag(q,false)}ring(vor,[1.4,2.8,5],5.5,.35);shake+=.2}SND.donner(p.x,p.z,.22);for(const y of[1.2,2.6])if(chunkAt(x,p.y+y,z,.35)>=0||EISB.hoehe(x,z)>p.y+y)blast(x,p.y+y,z,2.3,125,.9);shake+=.16;if(u===P1)rumble(.6,.6,110)});return}
  s.k=.8;u.hw=0;u.hb=1;SND.whoosh(null,0,120,620,.45,.8);later(.27,()=>{if(!u.alive)return;const x=u.p.x+Math.sin(h)*2.6,z=u.p.z+Math.cos(h)*2.6,p=new V3(x,floorAt(x,z,u.p.y+1),z);
    umkreis(u.p,5.6*wt,u.team,(o,dx,dz,d)=>{if(d>2&&Math.abs(wrap(Math.atan2(dx,dz)-h))>1.4)return;const l=Math.hypot(dx,dz)||1;hurt(o,100*f);klirr(o.p,2);if(o.art==='mann')stoss(o,dx/l*11,R(6,9),dz/l*11,4)});for(const y of[1.1,2.8])if(chunkAt(x,u.p.y+y,z,.3)>=0)blast(x,u.p.y+y,z,2.5,140,.9);
    donnerSchlag(p.clone().setY(p.y+.4),true);crater(p.x,p.z,2.2,.5);ring(p,C.c.map(v=>v*.4),8,.45);druck(p.clone().setY(p.y+.8),9,.8);for(let i=0;i<6;i++){const a=h+i/6*TAU;let q=p;for(let j=1;j<4;j++){const e=onG(p.x+Math.sin(a+R(-.3,.3))*j*1.5,p.z+Math.cos(a+R(-.3,.3))*j*1.5);bolt(q,e,EL,.045,.3,0);q=e}}
    if(lad){himmelBlitz(p,.4,55);BLZ=1.1;ring(p,[2,4,7],12,.55);shake+=.45;for(let i=0;i<10;i++)later(.08+i*.045,()=>{const a=h+i/10*TAU,r=i%2?5:8,q=onG(p.x+Math.sin(a)*r,p.z+Math.cos(a)*r);himmelBlitz(q,.12,36);donnerSchlag(q,false);hit(q.clone().setY(q.y+.5),2.2,100,48,{sh:.15,toss:6})})}
    for(let i=0;i<14;i++){const a=R(0,TAU);puff(p.x+Math.sin(a)*.7,p.y+.2,p.z+Math.cos(a)*.7,'dust',R(.8,1.7));rock(p.x,p.y+.2,p.z,R(-6,6),R(3,9),R(-6,6),R(.06,.18))}shake+=.4;if(u===P1)rumble(.9,.8,170)})},off(){}};
/* Blitzspur hinter dem Hammerkopf */
function hammerSpur(u){const L=u.spur||(u.spur=[]);if(u.hw>0||u.hb>.25){L.push(hamKopf(u).clone());if(L.length>7)L.shift()}else if(L.length)L.shift();for(let i=1;i<L.length;i++){const k=i/L.length;beam(L[i-1],L[i],.5*k,[1.4,3,6],.35*k);beam(L[i-1],L[i],.12*k,[8,12,18],k)}if(L.length&&Math.random()<.6){const q=L[L.length-1];bolt(q.clone(),q.clone().add(T0.set(R(-1.2,1.2),R(-1.2,1.2),R(-1.2,1.2))),EL,.022,.1,0)}}

/* ---------- Distel: Riesenbaum ---------- */
const BAUMV=.24,BSEG=22,BWN=9,BGS=1.7,BZT=2.5;let baumT=null,wuI=null,wuN=0;
function baumTeile(){if(baumT)return baumT;const ri=(x,y,z)=>{const g=hsh(Math.round(Math.atan2(x,z)*3.4),y>>2,3);return g<.28?0x4a3420:g<.62?0x674a30:g<.9?0x76563a:0x7aa653},la=(x,y,z)=>{const g=hsh(x,y,z);return g<.4?0x3f7f35:g<.8?0x4f9a40:0x6fbb50},P=()=>new VoxPart(980),L=[],F=lackFarbe({x:{m_g:0xa8ff5a,ml_g:0xe6ffb8,m_l:0xd06aff}});
  const teil=(p,x,y,z,ab,o={})=>L.push({g:voxGeo([{p,o:[0,.5,0]}],BAUMV,F),x:x*BAUMV,y:y*BAUMV,z:z*BAUMV,ab,...o});
  const stamm=(y0,y1,r0,r1,auf)=>{const p=P();for(let y=0;y<=y1-y0;y++){const r=lerp(r0,r1,y/(y1-y0));for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++){const a=Math.atan2(x,z),q=r*(1+.13*Math.sin(a*5+y*.12)+.08*Math.sin(a*3-y*.2)),d=Math.hypot(x,z);if(d<=q&&d>q-2.4||d<=q&&(y===0||y===y1-y0))p.put(x,y,z,ri(x,y,z))}}auf&&auf(p);return p};
  teil(stamm(0,8,6.4,4.6),0,0,0,0);teil(stamm(8,17,4.6,4),0,8,0,.7);
  /* Kopfstück mit Gesicht */teil(stamm(17,28,4,4.6,p=>{const au=(x,y,k)=>{for(let z=8;z>0;z--)if(p.m.has(p.key(x,y,z))){p.put(x,y,z+(k===0?1:0),k===0?0x4a3420:k);return}};for(const s of[-1,1]){for(const[x,y]of[[1,6],[2,6],[2,7],[3,7]])au(s*x,y,x===2?'ml_g':'m_g');for(const[x,y]of[[1,7],[2,8],[3,9],[1,8]])au(s*x,y,0)}for(let x=-2;x<=2;x++){au(x,3,0x1d140c);if(Math.abs(x)<2)au(x,2,x?0x1d140c:'m_g')}p.box(-1,1,4,5,5,6,0x674a30)}),0,17,0,1.5);
  for(const s of[-1,1]){const p=P();p.stab([0,0,0],[s*7,3,1],1.6,ri);p.stab([s*7,3,1],[s*11,-4,4],1.2,ri);for(const e of[[s*13,-8,6],[s*10,-8,7],[s*12,-7,3]])p.stab([s*11,-4,4],e,.6,0x4a3420);p.stab([s*6,3,1],[s*9,9,-1],.7,ri);for(let x=-3;x<=3;x++)for(let y=-2;y<=3;y++)for(let z=-3;z<=3;z++)if(Math.hypot(x,y*1.2,z)<3.1+hsh(x,y,z)*.7)p.put(s*9+x,11+y,z-1,la(x,y,z));for(const q of[[s*8,5,3],[s*11,-1,5]])p.stab(q,[q[0]+s,q[1]+1,q[2]+3],.3,0xdfe8b0);teil(p,s*3,20,0,2.4+(s>0?.35:0),{arm:s})}
  /* Krone aus Laubballen */const ball=(r,s)=>{const p=P();for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++)for(let z=-r;z<=r;z++){const d=Math.hypot(x,y*1.25,z)+rausch(x+20,y+20,z+s*9,2.6)*2.2-1.1;if(d<=r-.4&&d>r-3)p.put(x,y,z,la(x,y,z))}return p};
  [[0,31,0,8,3.2],[-7,30,1,6,3.7],[7,31,-1,6,4],[0,30,7,5,4.3],[1,31,-7,6,4.6],[0,37,0,6,4.9]].forEach(([x,y,z,r,ab],i)=>teil(ball(r,i),x,y,z,ab,{laub:i+1}));
  /* Distelblüten */const bl=r=>{const p=P();for(let y=0;y<=r+1;y++)disc(p,y,r-.2,r-.2,(x,yy,z)=>(x+yy+z)&1?0x2f6428:0x4f9a40);for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){const d=Math.hypot(x,z);if(d>r+.3)continue;const h=r+2+Math.round(hsh(x,z,2)*2+(r-d)*.9);p.box(x,x,r+2,h,z,z,(q,y)=>y===h?'m_l':(x+z)&1?0xb14fd6:0x9438b8)}return p};
  [[0,42,0,4,5.3],[-8,35,2,2,5.5],[8,36,-1,2,5.7],[1,34,9,2,5.9],[-4,36,-8,2,6.05]].forEach(([x,y,z,r,ab],i)=>teil(bl(r),x,y,z,ab,{laub:i+3}));
  const w=P();w.box(-2,2,-2,2,-2,2,(x,y,z)=>hsh(x,y,z)<.25?0x4a3420:hsh(x,y,z)<.6?0x674a30:hsh(x,y,z)<.92?0x7b5a3c:0x7aa653,(x,y,z)=>(Math.abs(x)===2)+(Math.abs(y)===2)+(Math.abs(z)===2)<2);const wg=voxGeo([{p:w,o:[0,.5,0]}],.2,lackFarbe({})),wm=voxMat({r:1}),bm=voxMat({r:.95});
  wuI=new THREE.InstancedMesh(wg,wm,760);wuI.instanceMatrix.setUsage(THREE.DynamicDrawUsage);wuI.frustumCulled=false;wuI.castShadow=wuI.receiveShadow=true;wuI.count=0;scene.add(wuI);for(const m of[wm,bm]){ENVM.push({m,k:1});m.envMapIntensity=MOODS[mood].env}return baumT={L,bm}}
const BGES=6.7*BZT;                                 // Sekunden, bis der Baum ausgewachsen ist
CAST.baum=C=>{const u=C.u;if(u.baum){u.baum.weg=true;if(u===P1)CD[0]=6;SND.crack(u.p.x,u.p.z);return}baumHin(u)};
function baumHin(u){const B=baumTeile(),g=new THREE.Group();const t={g,t:0,k:0,weg:false,L:[],W:[],D0:u.D,ld:0,sp:0,x:u.p.x,z:u.p.z,n:0,hp:u.max};for(const e of B.L){const m=new THREE.Mesh(e.g,B.bm);m.position.set(e.x,e.y,e.z);m.castShadow=m.receiveShadow=true;m.visible=false;g.add(m);t.L.push({m,e,on:false})}
  for(let i=0;i<BWN;i++){const a=i/BWN*TAU+R(-.12,.12);t.W.push({a,l:R(5.8,7.6),tip:new V3(u.p.x,u.p.y-.4,u.p.z),von:new V3(),zu:null,s:1,m:'steh',o:null,t:0,cd:i*.12,k:0})}
  u.root.add(g);u.baum=t;u.D={...u.D,h:u.D.h,spd:2.3,big:1,smash:1};u.max+=t.hp;u.hp+=t.hp;SND.rumble(u.p.x,u.p.z,1);SND.crack(u.p.x,u.p.z);for(let i=0;i<16;i++){const a=R(0,TAU);puff(u.p.x+Math.sin(a),u.p.y+.3,u.p.z+Math.cos(a),'dust',R(1.2,2.4))}if(u===P1)hint('Du bleibst Baum, bis du nochmal tippst. Die Wurzeln kämpfen von selbst.',5)}
function baumEnde(u){const t=u.baum;if(!t)return;for(const w of t.W)wurzelLos(w,u);u.root.remove(t.g);u.baum=null;u.D=t.D0;u.cy=u.D.h*.6*u.sz;u.max-=t.hp;u.hp=clamp(u.hp*.5,1,u.max);u.m.visible=true;for(let i=0;i<24;i++)puff(u.p.x+R(-1.4,1.4),u.p.y+R(0,3),u.p.z+R(-1.4,1.4),'dust',R(1.2,2.4));freeUp(u)}
function wurzelLos(w,u){const o=w.o;w.o=null;w.m='steh';w.zu=null;w.s=1;if(o){o.wuG=null;const b=koerperVon(o);if(b&&b.held){b.held=null;b.t=0}}}
const aufPop=q=>q<=0?0:q>=1?1:1-Math.pow(1-q,3)*(1-q*1.9);
function baumTakt(u,dt){const t=u.baum;if(!t)return;if(!u.alive){baumEnde(u);return}const npc=u.bot&&u!==P1;/* als Gegner wächst sie schneller, ist flinker und greift weiter */t.t=t.weg?Math.min(t.t,BGES)-dt*BGES/2:t.t+dt*(npc&&t.t<BGES?2.4:1);if(t.weg&&t.t<=0||npc&&!t.weg&&t.t>BGES+45){if(t.weg)return baumEnde(u);t.weg=true}
  const p=u.p,k=t.k=clamp(t.t/BGES,0,1);const gs=t.gs=lerp(.8,BGS,sstep(0,1,k));t.g.scale.setScalar(gs);u.m.visible=t.t<.45*BZT;u.D.h=lerp(t.D0.h,16.5,sstep(0,1,k));u.D.r=lerp(t.D0.r,2.3,k);u.cy=lerp(t.D0.h*.6,6.2,k);u.D.spd=lerp(5,npc?4.4:2.3,Math.min(1,k*2));
  for(const q of t.L){const s=aufPop((t.t-q.e.ab*BZT)/1.3);q.m.visible=s>.01;if(!q.m.visible){q.on=false;continue}q.m.scale.set(s,s,s);if(!q.on){q.on=true;if(!t.weg){const y=p.y+q.e.y*gs;SND.burst(p.x,p.z,{v:.35,f:700+q.e.ab*160,t:.25,sub:60,w:.3,r:4000});shake+=.1;for(let i=0;i<7;i++)part(p.x+q.e.x*gs+R(-1,1),y+R(0,1),p.z+q.e.z*gs+R(-1,1),{c:tint(q.e.laub?[.16,.42,.1]:[.3,.2,.11],.7,1.4),s0:.2,s1:.12,l:R(.6,1.4),a:1,v:[R(-4,4),R(1,6),R(-4,4)],g:9,d:.8})}}
    if(q.e.arm)q.m.rotation.set(Math.sin(time*.9+q.e.arm)*.12-t.sp*.25,0,Math.sin(time*.7+q.e.arm*2)*.08+q.e.arm*t.sp*.2);else if(q.e.laub)q.m.rotation.set(Math.sin(time*1.1+q.e.laub)*.045,0,Math.cos(time*.9+q.e.laub*2)*.045)}
  t.sp=Math.max(0,t.sp-dt*1.6);t.g.rotation.set(Math.sin(time*1.7)*.012+Math.min(.09,u.sp*.035),0,Math.sin(time*2.1)*(.008+.02*Math.min(1,u.sp)));
  /* Erde aufbrechen beim Kriechen */const we=Math.hypot(p.x-t.x,p.z-t.z);if(we>1.2){crater(p.x,p.z,1.6+1.5*k,.12);scorch(p.x,p.z,2+1.6*k,.25);t.x=p.x;t.z=p.z;shake+=.05;SND.burst(p.x,p.z,{v:.25,f:320,t:.5,sub:44,r:3000});for(let i=0;i<9;i++){const a=R(0,TAU),q=R(1,2)*(.8+k);rock(p.x+Math.sin(a)*q,p.y+.2,p.z+Math.cos(a)*q,Math.sin(a)*3,R(2,6),Math.cos(a)*3,R(.06,.24));if(i<4)puff(p.x+Math.sin(a)*q,p.y+.2,p.z+Math.cos(a)*q,'dust',R(1,2))}}
  /* Ziele verteilen */if(!t.weg&&k>.15&&(t.n-=dt)<=0){t.n=.14;const L=[];nah(p.x,p.z,npc?26:18,o=>{if(!o.alive||o.team===u.team||o.weg||o.wuG||o.schutz>0||o.art==='tribok'||o.art==='ramme'||o.art==='gen'||(o.art==='wesen'?o.kb&&o.kb.held:o.b&&o.p.y>p.y+1))return;const d=Math.hypot(o.p.x-p.x,o.p.z-p.z);if(d<(o.art==='panzer'?15.5:npc?21:14)*(.4+.6*k)&&Math.abs(o.p.y-p.y)<(o.art==='wesen'?16:7))L.push([d,o])});L.sort((a,b)=>a[0]-b[0]);
    for(const[,o]of L){const a=Math.atan2(o.p.x-p.x,o.p.z-p.z)-u.h;let b=null,q=9;for(const w of t.W){if(w.o||w.cd>0)continue;const d=Math.abs(wrap(w.a-a));if(d<q){q=d;b=w}}if(!b||q>1.7)continue;if(o.art==='panzer'&&(k<.45||t.W.filter(w=>w.o&&w.o.art==='panzer').length>2))continue;b.o=o;o.wuG=b;b.m='greif';b.t=0;b.von.copy(b.tip);SND.whoosh(p.x,p.z,220,900,.3,.4)}}
  const g=.35+.65*k;for(let i=0;i<BWN;i++){const w=t.W[i],a=u.h+w.a,sa=Math.sin(a),ca=Math.cos(a);w.k=clamp((t.t-.4-i*.35)/3.2,0,1);w.cd-=dt;w.t+=dt;const o=w.o;
    if(o&&(o.weg||!o.alive&&w.m!=='wurf'))wurzelLos(w,u);
    if(w.m==='greif'&&w.o){const z=cen(o,T2),e=Math.min(1,w.t/.24);w.tip.lerpVectors(w.von,z,e);w.tip.y+=Math.sin(e*Math.PI)*1.6;if(e>=1){SND.crack(z.x,z.z);t.sp=1;if(o.art==='panzer'){w.m='heb';w.t=0;hurt(o,30);const b=lift(o);b.ct=u.ct;shake+=.25;for(let q=0;q<8;q++)puff(z.x+R(-2,2),p.y+.3,z.z+R(-2,2),'dust',R(1.4,2.6))}
        else if(baumGreifbar(o)){/* Helden werden gepackt, geschüttelt und weggeworfen */w.m='griff';w.t=0;w.sq=.3;w.y0=cen(o).y;hurt(o,26);shake+=.15;if(o===P1){loslassen();rumble(.8,.6,260)}}
        else{hurt(o,o.art==='mann'?58:46);const q=w.t2=R(-.5,.5);if(o.alive||o.art==='mann'){if(o.art==='mann')stoss(o,Math.sin(a+q)*17,9,Math.cos(a+q)*17,5);else if(o.art==='wesen')wegwerfen(o,sa*18,8,ca*18,0);else tossV(o,sa*13,7,ca*13,3)}o.wuG=null;w.o=null;w.m='wurf';w.t=0;w.von.copy(w.tip);w.cd=.7;for(let q=0;q<5;q++)puff(z.x+R(-.5,.5),z.y,z.z+R(-.5,.5),'dust',1)}}}
    else if(w.m==='wurf'){const e=Math.min(1,w.t/.34);w.tip.copy(w.von).add(T1.set(Math.sin(a+w.t2)*3.6*e,Math.sin(e*Math.PI)*2,Math.cos(a+w.t2)*3.6*e));if(e>=1){w.m='steh';w.s=1;w.zu=null}}
    else if(w.m==='heb'&&w.o){const b=o.mg||lift(o),h=5+6*k+Math.sin(time*2.3+i)*.6;b.t=0;b.held=(b.held||new V3()).set(p.x+sa*(5.5+4*k),p.y+Math.min(1,w.t/.9)*h+1,p.z+ca*(5.5+4*k));b.glut=[.5,1.6,.3];b.w.lerp(T1.set(.25,.5,.3),dt*2);w.tip.copy(b.c);w.tip.y-=1.1;if(Math.random()<dt*4){hurt(o,9);spark(b.c.x,b.c.y,b.c.z,R(-4,4),R(0,4),R(-4,4));SND.klinge(b.c,2,60)}
      if(o.alive&&(w.t>6||t.weg)){b.held=null;b.k=1.4;b.v.set(sa*17,5,ca*17);b.w.set(R(-3,3),R(-2,2),R(-3,3));SND.whoosh(p.x,p.z,200,900,.5,.7);o.wuG=null;w.o=null;w.m='wurf';w.t2=0;w.t=0;w.von.copy(w.tip);w.cd=3.5;t.sp=1;o.wuG={};later(3,()=>{o.wuG=null})}}
    else if(w.m==='griff'&&w.o){const b=lift(o),e=sstep(0,.55,w.t),sch=w.t>.5?1:0,h=lerp(w.y0-p.y,(6.5+3*k)*Math.min(1,gs),e),r=lerp(4,5.5+2.5*k,e);b.t=0;b.ct=u.ct;b.held=(b.held||new V3()).set(p.x+sa*r+Math.sin(time*17)*1.3*sch,p.y+h+Math.sin(time*23)*1.1*sch,p.z+ca*r+Math.cos(time*15)*1.3*sch);cen(o,w.tip);if(o.art==='mann'&&o.b)w.tip.copy(o.b.c);
      if((w.sq-=dt)<=0){w.sq=.3;hurt(o,9);SND.crack(w.tip.x,w.tip.z);for(let q=0;q<4;q++)part(w.tip.x+R(-.6,.6),w.tip.y+R(-.6,.6),w.tip.z+R(-.6,.6),{c:tint([.3,.2,.11],.7,1.4),s0:.18,s1:.1,l:R(.5,1),a:1,v:[R(-3,3),R(0,4),R(-3,3)],g:9,d:.8});if(o===P1)rumble(.4,.5,120)}
      if(o.alive&&(w.t>1.5||t.weg)){const q=a+R(-.5,.5);b.held=null;wegwerfen(o,Math.sin(q)*21,11,Math.cos(q)*21,45);SND.whoosh(p.x,p.z,200,1100,.5,.8);t.sp=1;shake+=.2;o.packT=time+4;const B=w;o.wuG={};later(1.3,()=>{if(o.wuG&&!o.wuG.m)o.wuG=null});B.o=null;B.m='wurf';B.t2=0;B.t=0;B.von.copy(B.tip);B.cd=1.6}}
    else{/* Stand und Kriechen: die Spitze gräbt sich ein, bleibt stehen und setzt um */const zx=p.x+sa*w.l*g*w.k+u.vx*.7,zz=p.z+ca*w.l*g*w.k+u.vz*.7;if(!w.zu&&Math.hypot(w.tip.x-zx,w.tip.z-zz)>(w.k<1?.1:1.7)){w.zu=new V3(zx,surfH(zx,zz)-.35,zz);w.von.copy(w.tip);w.s=0}
      if(w.zu){w.s=Math.min(1,w.s+dt/(w.k<1?.18:.55));w.tip.lerpVectors(w.von,w.zu,sstep(0,1,w.s));w.tip.y+=Math.sin(w.s*Math.PI)*(w.k<1?.2:1);if(w.s>=1){w.zu=null;if(w.k>=1){puff(w.tip.x,w.tip.y+.4,w.tip.z,'dust',R(.8,1.5));for(let q=0;q<3;q++)rock(w.tip.x,w.tip.y+.4,w.tip.z,R(-2,2),R(2,5),R(-2,2),R(.05,.15))}}}}
    wurzelMalen(u,w,sa,ca)}}
const wA=new V3(),wB=new V3(),wC=new V3(),wD=new V3(),wP=new V3(),wL_=new V3(),wQ=new THREE.Quaternion();
function wuSeg(a,b,d){if(wuN>=760)return;D2.subVectors(b,a);const l=D2.length();if(l<.01)return;wQ.setFromUnitVectors(zAx,D2.multiplyScalar(1/l));M4.compose(P3.addVectors(a,b).multiplyScalar(.5),wQ,S3.set(d,d,l*1.3+.08));wuI.setMatrixAt(wuN++,M4)}
function wurzelMalen(u,w,sa,ca){if(w.k<=.02)return;const p=u.p,gs=u.baum.gs||1,heb=w.m==='heb',frei=w.m!=='steh',hoch=heb||w.m==='griff'?1:frei?.8:0;wA.set(p.x+sa*.88*gs,p.y+(.6+.5*hoch)*gs,p.z+ca*.88*gs);wD.copy(w.tip);const l=wA.distanceTo(wD);wB.copy(wA).add(T1.set(sa*(1.3+l*.2),1+hoch*(heb?.2:1.6),ca*(1.3+l*.2)));wC.copy(wD).add(heb?T1.set(sa*1.2,-3.2,ca*1.2):T1.set(-sa*.8,frei?.9:1.3,-ca*.8));const dk=(.35+.65*w.k)*gs*.85;
  for(let i=0;i<=BSEG;i++){const t=i/BSEG,q=1-t;wP.set(0,0,0).addScaledVector(wA,q*q*q).addScaledVector(wB,3*q*q*t).addScaledVector(wC,3*q*t*t).addScaledVector(wD,t*t*t);const n=Math.sin(t*Math.PI)*(frei?.24:.1);wP.x+=Math.sin(t*9+time*3+w.a*5)*n;wP.z+=Math.cos(t*8+time*2.6+w.a*3)*n;if(i)wuSeg(wL_,wP,lerp(.86,heb?.42:.2,t)*dk);wL_.copy(wP)}
  /* um den Panzer geschlungen */if(heb&&w.o&&w.o.mg){const b=w.o.mg,e=Math.min(1,w.t/.6);for(const z of[-1.1,1.1])for(let i=0;i<=11*e;i++){const c=-Math.PI/2+i/11*TAU;wP.set(Math.cos(c)*2.15,Math.sin(c)*1.75+.1,z+Math.sin(c*2)*.25).applyQuaternion(b.q).add(b.c);if(i)wuSeg(wL_,wP,.36);wL_.copy(wP)}}}

/* ---------- Einhängen: Bewegung, Haltung, Aufräumen ---------- */
{const alt=Being.prototype.move;Being.prototype.move=function(dt,f,s,up,run=1){const k=this.kind;
  if(k==='firn'){if(this.bot&&this!==P1&&phase==='kampf'&&this.alive&&(time+this.id*3)%11<1.5)up=1;const g=surfH(this.p.x,this.p.z),oy=this.p.y,decke=up>.3&&oy-g>26&&this.alive&&!(this.frz>0);if(decke)up=0;const eis=EISB.hoehe(this.p.x,this.p.z);alt.call(this,dt,f,s,up,run*(eis>g?1.25:1));if(decke){/* oben angekommen: auf gleicher Höhe weitergleiten */this.p.y=Math.max(this.p.y,oy-dt*2);this.vy=0;this.steigt=true;eisAufstieg(this,dt);return}if(this.alive&&up>.3&&!this.onG&&!(this.frz>0))eisAufstieg(this,dt);else if(this.steigt&&!this.onG){/* losgelassen: abbremsen und auf der Kuppe landen */this.vy=Math.min(this.vy,0);this.vx*=.15;this.vz*=.15}this.steigt=up>.3&&!this.onG;return}
  if(this.baum){alt.call(this,dt,f,s,Math.min(up,0),Math.min(run,1));baumTakt(this,dt);return}
  const war=this.leap;alt.call(this,dt,f,s,up,run);if(k==='donner'){if(war&&!this.leap&&this.lad>0)donnerSchlag(this.p.clone().setY(this.p.y+.4),true);ladungSchweben(this,dt);ladungTakt(this,dt);hammerSpur(this)}}}
{const alt=Being.prototype.anim;Being.prototype.anim=function(dt,m){alt.call(this,dt,m);const b=this.b;
  if(this.kind==='titanus'&&this.fh>0){this.fh=Math.max(0,this.fh-dt);const q=1-this.fh/this.fd;if(this.fs){const s=this.fs,z=sstep(0,.38,q),r=sstep(.6,1,q),k=1-r,A=s>0?[b.shR,b.elR,b.wrR]:[b.shL,b.elL,b.wrL],G=s>0?[b.shL,b.elL]:[b.shR,b.elR];b.chs.rotation.y=s*lerp(-.55,.6,z)*k;b.spn.rotation.x+=.16*z*k;A[0].rotation.set(lerp(.55,-1.55,z)*k,0,s*-.1*k);A[1].rotation.set(lerp(-1.9,-.05,z)*k,0,0);A[2]&&A[2].rotation.set(0,0,0);G[0].rotation.set(-.75*k,0,s*.2*k);G[1].rotation.set(-1.5*k,0,0)}
    else{const z=sstep(.12,.52,q),r=sstep(.75,1,q),k=1-r;for(const[a,e,s]of[[b.shR,b.elR,-1],[b.shL,b.elL,1]]){a.rotation.set(lerp(-2.95,-.85,z)*k,0,s*-.18*k);e.rotation.set(lerp(-.7,-.1,z)*k,0,0)}b.spn.rotation.x+=lerp(-.25,.6,z)*k}}
  if(b.ham&&this.hw>0){this.hw=Math.max(0,this.hw-dt);const q=1-this.hw/.42,z=sstep(.16,.62,q),e=Math.min(1,q*7)*(1-sstep(.86,1,q)),v=this.hs,g=lerp(1.15,-1.05,z)*v,m=(o,x,y,w)=>{if(o)o.rotation.set(lerp(o.rotation.x,x,e),lerp(o.rotation.y,y,e),lerp(o.rotation.z,w,e))};
    m(b.spn,.12,g*.45,0);m(b.chs,.1,g*.75,0);m(b.nck,0,-g*.6,0);m(b.shR,-1.42,0,g*.35);m(b.elR,-.12,0,0);m(b.wrR,2.75,0,0);m(b.shL,-1.3,0,-.5+g*.25);m(b.elL,-.5,0,0);b.ham.rotation.z*=1-e}
  if(b.ham&&this.ladP>0){this.ladP-=dt;const q=Math.min(1,(2.3-this.ladP)*5)*Math.min(1,this.ladP*5);b.shR.rotation.x=lerp(b.shR.rotation.x,-3,q);b.shR.rotation.z=lerp(b.shR.rotation.z,.12,q);b.elR.rotation.x=lerp(b.elR.rotation.x,0,q);b.wrR.rotation.set(lerp(b.wrR.rotation.x,3,q),0,0);b.ham.rotation.z*=1-q;b.nck.rotation.x-=.3*q}}}
{const alt=Being.prototype.dispose;Being.prototype.dispose=function(){if(this.baum){for(const w of this.baum.W)wurzelLos(w,this);this.root.remove(this.baum.g);this.baum=null}alt.call(this)}}
/* Wurzeln werden für alle Bäume zusammen gezeichnet */
{const alt=drawBeams;drawBeams=function(dt){alt(dt);if(wuI){wuI.count=wuN;wuI.instanceMatrix.needsUpdate=true;if(dt>0)wuN=0}}}
/* Übungspanzer stehen nur da */
{const alt=botP;botP=(u,dt)=>{if(!u.puppe)return alt(u,dt);if(!u.mg)u.update(dt,0,0);u.sp=Math.abs(u.v||0)}}
