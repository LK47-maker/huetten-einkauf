/* ========== Offene Welt: Ferne, Ankerwechsel, Orte bauen, Trupps, Heer im Zug, Reiten, Belagerung ========== */
const GM=1;                                      // Seite des Spielers draußen (Angreifer), zu Hause 0
const FT=()=>1-S.team;                            // Seite der Gegner
const wdx=()=>P1?P1.p.x:0,wdz=()=>P1?P1.p.z:0;

/* ---------- Ferne: grobe Blöcke, Bäume und Umrisse der Bauten je Sektor ---------- */
const FERN=new Map(),FS_=10;let fernHausM=null,fernBaumM=null;const FERNB={};
const hRel=(s,x,z)=>{const a=Math.floor((x+200)/SG),b=Math.floor((z+200)/SG);return hSek(a||b?sektor(s.i+a,s.j+b):s,x-a*SG,z-b*SG)};
function fernInit(){fernHausM=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.9}),'fernhaus',()=>{});fernBaumM=voxMat({r:1,fern:1});ENVM.push({m:fernHausM,k:.9},{m:fernBaumM,k:.9})}
function fernB(a){if(FERNB[a])return FERNB[a];const p=new VoxPart(3),N=LAUBE[a]||[0x3a3238,0x2c262c,0x3a3238,0x2c262c],b=(x0,x1,y0,y1,c)=>p.box(x0,x1,y0,y1,x0,x1,(x,y)=>typeof c==='number'?c:c[y&1]);
  if(a==='tot'){b(0,0,-1,6,0x3a3238);b(-1,1,7,8,0x2c262c)}else if(a==='kristall'){b(-1,1,-1,5,0x6a4ae0);b(0,0,6,8,0x18a6bff)}else if(a==='kaktus'){b(0,0,-1,5,0x4f8a44)}else if(['con','schnee','kiefer'].includes(a)){b(0,0,-1,1,RINDE[0]);b(-3,3,2,4,N);b(-2,2,5,7,N);b(-1,1,8,10,N);b(0,0,11,12,N[1])}else{b(0,0,-1,2,RINDE[0]);b(-3,3,3,6,N);b(-2,2,7,8,N)}
  return FERNB[a]=voxGeo([{p,o:[0,.5,0]}],1.1,v=>v.k)}
/* Kästen mit Dach zu einem Netz */
function kastenNetz(L){const P=[],N=[],A=[],I=[],c=new THREE.Color(),kasten=(x,z,w,d,y0,y1,f)=>{c.set(f);const X0=x-w/2,X1=x+w/2,Z0=z-d/2,Z1=z+d/2,q=(a,n,k)=>{const o=P.length/3;for(const v of a)P.push(...v);for(let i=0;i<4;i++){N.push(...n);A.push(c.r*k,c.g*k,c.b*k)}I.push(o,o+1,o+2,o,o+2,o+3)};
    q([[X0,y1,Z1],[X1,y1,Z1],[X1,y1,Z0],[X0,y1,Z0]],[0,1,0],1);q([[X1,y0,Z1],[X1,y0,Z0],[X1,y1,Z0],[X1,y1,Z1]],[1,0,0],.95);q([[X0,y0,Z0],[X0,y0,Z1],[X0,y1,Z1],[X0,y1,Z0]],[-1,0,0],.95);q([[X0,y0,Z1],[X1,y0,Z1],[X1,y1,Z1],[X0,y1,Z1]],[0,0,1],.95);q([[X1,y0,Z0],[X0,y0,Z0],[X0,y1,Z0],[X1,y1,Z0]],[0,0,-1],.95)};
  for(const[x,z,w,d,h,f,fd,y]of L){kasten(x,z,w,d,y-3,y+h,f);if(fd){const m=Math.min(w,d),n=Math.max(2,Math.min(4,Math.round(m/3)));for(let i=0;i<n;i++){const s=1-(i+.2)/n;kasten(x,z,w>d*1.2?w+1:(w+1)*s,w>d*1.2?(d+1)*s:d>w*1.2?d+1:(d+1)*s,y+h+i*m*.42/n*2*.5,y+h+(i+1)*m*.42/n,fd)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);g.computeBoundingSphere();return g}
function* fernBauG(s){const g=new THREE.Group(),n=SG/FS_,K=new Float32Array((n+2)*(n+2)),at=(a,b)=>K[(b+1)*(n+2)+a+1],P=[],N=[],I=[];for(let b=-1;b<=n;b++){for(let a=-1;a<=n;a++)K[(b+1)*(n+2)+a+1]=Math.round(hRel(s,-200+(a+.5)*FS_,-200+(b+.5)*FS_)*1.0);if(b%4===3)yield}
  const q=(a,nx,ny,nz)=>{const k=P.length/3;for(const v of a)P.push(v[0],v[1],v[2]);for(let i=0;i<4;i++)N.push(nx,ny,nz);I.push(k,k+1,k+2,k,k+2,k+3)};
  for(let b=0;b<n;b++)for(let a=0;a<n;a++){if(!a&&b%10===9)yield;const h=at(a,b),x=-200+a*FS_,z=-200+b*FS_,X=x+FS_,Z=z+FS_;q([[x,h,Z],[X,h,Z],[X,h,z],[x,h,z]],0,1,0);let l;const u=(l,e)=>e?Math.min(l,h-3):l;
    if((l=u(at(a+1,b),a%4===3))<h)q([[X,l,Z],[X,l,z],[X,h,z],[X,h,Z]],1,0,0);if((l=u(at(a-1,b),a%4===0))<h)q([[x,l,z],[x,l,Z],[x,h,Z],[x,h,z]],-1,0,0);if((l=u(at(a,b+1),b%4===3))<h)q([[x,l,Z],[X,l,Z],[X,h,Z],[x,h,Z]],0,0,1);if((l=u(at(a,b-1),b%4===0))<h)q([[X,l,z],[x,l,z],[x,h,z],[X,h,z]],0,0,-1)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setIndex(I);G.computeBoundingSphere();g.add(new THREE.Mesh(G,fernMat));
  const L=[],r=srand(s.i*71+s.j*1013+3),B=BIOM[s.bio];for(let i=0;i<420&&L.length<110;i++){if(i%40===39)yield;const x=(r()-.5)*396,z=(r()-.5)*396,f=waldF(s,x,z);if(r()>(f>.3?.8:.05)||wegeD(s,x,z)<7||s.ring&&(ringD(s.ring.R,x,z)<(s.ring.f.land?14:24)||vorfeld(x,z))||s.flach.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+3))continue;const h=hSek(s,x,z);if(h<.8)continue;L.push([x,h,z,.8+r()*.5])}
  yield;if(L.length){const im=new THREE.InstancedMesh(fernB(B.baum[0]),fernBaumM,L.length);L.forEach(([x,y,z,q],i)=>{M4.compose(P3.set(x,y-.4,z),Q4.identity(),S3.set(q,q,q));im.setMatrixAt(i,M4)});im.computeBoundingSphere();g.add(im)}
  yield;let hm=null;if(s.haus.length){hm=new THREE.Mesh(kastenNetz(s.haus),fernHausM);g.add(hm);hm.visible=OW.da!==s}scene.add(g);const F={g,s,hm};FERN.set(s.k,F);fernPlatz(F);return F}
const fernPlatz=F=>F.g.position.set((F.s.i-OW.i)*SG,0,(F.s.j-OW.j)*SG);
function fernWeg(k){const F=FERN.get(k);if(!F)return;scene.remove(F.g);for(const m of F.g.children){if(m.isInstancedMesh)m.dispose();else m.geometry.dispose()}FERN.delete(k)}
let fernR=2;function fernTakt(alle){if(OW.gruft)return false;const x=wdx()/SG,z=wdz()/SG,i0=OW.i+Math.round(x),j0=OW.j+Math.round(z);let b=null,bd=1e9;for(let j=j0-fernR;j<=j0+fernR;j++)for(let i=i0-fernR;i<=i0+fernR;i++){if(kartT(i,j)==='.')continue;const k=i+','+j;if(FERN.has(k))continue;const d=Math.hypot(i-OW.i-x,j-OW.j-z);if(d<bd){bd=d;b=[i,j]}}
  if(b)fernBau(sektor(...b));for(const[k,F]of FERN)if(Math.max(Math.abs(F.s.i-i0),Math.abs(F.s.j-j0))>fernR+1)fernWeg(k);return!!b}

/* ---------- Anker verschieben: alles Bewegliche zählt ab jetzt vom Nachbarsektor aus ---------- */
function schiebe(dx,dz){const v=p=>{if(p){p.x+=dx;p.z+=dz}};
  for(const u of units){v(u.p);if(u.b)v(u.b.c);if(u.kb)v(u.kb.c);if(u.mg)v(u.mg.c);if(u.platz)v(u.platz);if(u.art==='panzer'){u.bx=undefined;if(u.pop)v(u.turret.position)}if(u.bot){u.bot.p=null;if(u.bot.wx!==undefined){u.bot.wx+=dx;u.bot.wz+=dz}}if(u.eisb_)u.eisb_=null}
  for(const p of[cB,cL,cT,lT,cam.position])v(p);GC.x+=dx;GC.z+=dz;BEF.x+=dx;BEF.z+=dz;for(const p of OW.pfad)v(p);
  for(let i=0;i<PN;i++){PT.x[i*3]+=dx;PT.x[i*3+2]+=dz}for(const k of RK)v(k);for(const q of PFL)v(q);for(const q of LAS)v(q);for(const s of shells)v(s.p);for(const s of STEINE)v(s.p);for(const b of BRAND)v(b);for(const q of ZB){v(q.a);v(q.b)}
  const a=dx/TC,b=dz/TC;FE.x0+=a;FE.x1+=a;FE.z0+=b;FE.z1+=b;if(FE.job){for(const e of FE.job.L){e[0]+=a;e[1]+=b}for(const e of FE.job.A){if(!FE.job.L.includes(e)){e[0]+=a;e[1]+=b}}}fenU();TNEU.clear();
  TG.clear();for(const t of TT){t.tx+=a;t.tz+=b;t.m.position.set(t.tx*TC,0,t.tz*TC);for(const im of t.bm){for(const q of im.L){q.x+=dx;q.z+=dz;const k=tgK(q.x,q.z);(TG.get(k)||TG.set(k,[]).get(k)).push(q);setTree(q)}im.computeBoundingSphere();im.boundingSphere.radius+=10}}
  const Q=[...AOL];AOL.clear();for(const[k,L]of Q){const[i,j]=k.split(',').map(Number);for(const e of L){e[0]+=dx;e[1]+=dz}AOL.set((i+a)+','+(j+b),L)}}
const ankU=()=>U.uOff.value.set(OW.i*SG,OW.j*SG);
/* Eigene Leute behalten, sonst alles vom Feld nehmen */
function leereOrt(){const M=units.filter(u=>u.mein&&(u.alive||u===P1)),p=P1,i=ICH,c=PC,h=himmel;for(const u of M)units.splice(units.indexOf(u),1);const tt=[toT,htT];leere();units.push(...M);P1=p;ICH=i;PC=c;himmel=h;document.body.classList.toggle('himmel',h);[toT,htT]=tt;TRUPPS.length=0;for(const d of OW.D)d.mesh&&dingWeg(d);OW.D.length=0;RING=[];HOF=3;KERN.an=false;RB.x=RB.z=0;RB.graben=false;Object.assign(BANNER,{x:0,z:-9999,y:-90,r:1});WELT.berg=null;WELT.plan=null;WELT.zuk=0;U.uZuk.value=0;OW.sieg=null;OW.kampf=false;OW.bau=null;R0.erob=R0.a=R0.v=0;if(OW.da){const F=FERN.get(OW.da.k);if(F&&F.hm)F.hm.visible=true}OW.da=null}
function ankerNach(i,j){const di=i-OW.i,dj=j-OW.j;leereOrt();OW.i=i;OW.j=j;ankU();schiebe(-di*SG,-dj*SG);for(const F of FERN.values())fernPlatz(F);SP_.fill(0);NKO.fill(0);for(let a=FE.x0;a<FE.x1;a++)for(let b=FE.z0;b<FE.z1;b++)NAVQ.push([a,b]);seitenwechsel();ortBauen(sektor(i,j))}
const NAVQ=[];
/* Zu Hause bist du Burgherr (Seite 0), draußen Angreifer (Seite 1) */
function seitenwechsel(){const h=false,t=GM;phase=h?'heim':'kampf';OW.feld=!h;if(S.team!==t){S.team=t;for(const u of units)if(u.mein||u===ICH){u.team=t;if(u.ct)u.ct.team=t;if(u.wct)u.wct.team=t}}
  for(const k in TD){HEER[t].lv[k]=Math.max(1,gebL(TD[k].o));HEER[1-t].lv[k]=1}HEER[0].res.length=HEER[1].res.length=0;KU.an=false;ansicht();document.body.classList.toggle('welt',OW.feld&&!wahl);if(P1&&!OW.reist){mkSlots();koerper()}heimHud()}

/* ---------- Einen Ort Stück für Stück bauen ---------- */
function ortBauen(s){OW.bau={s,g:bauOrt(s)}}
function bauTakt(ms){const t=performance.now();while(OW.bau&&performance.now()-t<ms){const r=mitSaat(OW.bau,()=>OW.bau.g.next());if(r.done)OW.bau=null}}
/* Auf allen Geräten müssen dieselben Mauerstücke entstehen, darum würfelt der Bau mit festem Anfang */
function mitSaat(o,f){const a=Math.random;let z=o.z??(o.z=(o.s.i*7349+o.s.j*911+17)>>>0);Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{Math.random=a;o.z=z}}
function ortNamen(s){if(!P1||OW.reist)return;const w=s.typ==='.'?null:s;if(!w)return;const neu=!D.ow.entd[s.k];if(neu){D.ow.entd[s.k]=1;gibXP(s.typ==='O'?10:20+s.st*8|0)}if(neu&&s.typ!=='H'&&s.typ!=='O'){toast(s.n,2.6);hint((s.ring&&s.fz!==undefined?HAUSF[s.haus_].n+' · ':'')+ORTT[s.typ]+' in '+BIOM[s.bio].n,4)}}
const ORTT={O:'Offenes Land',H:'Heimat',B:'Burg',S:'Stadt',D:'Dorf',G:'Höhle',R:'Ruine',L:'Räuberlager',T:'Heldenturm',K:'Steinkreis',M:'Mine',A:'Arena',W:'Wildnis',Z:'Drachenhort'};
function* bauOrt(s){const P=s.plan?s.plan():null,rnd=srand(s.i*37+s.j*151+1),feind=false;if(P){planSetzen(P);P.mein=false}else{WELT.plan={saat:1};BAUHP=1}farben(P||{haus:s.typ==='B'?s.haus_:nachbarHaus(s),stein:'sand'});if(!P||P.stadt||P.mein)FA.b1=0x2f63d6,FA.b2=0xf4c21f;yield;
  if(P){formJobs(P);for(let i=0;i<JOB.length;i++){JOB[i]();yield}
    if(P.eigen)for(const d of P.geb){setzeGeb(d,1);yield}
    else{const r=srand(P.saat),L=P.z?['haus','kyber','schiess','kern','markt','haus','huette','titan','turm','haus','werft','haus','magier','halle','turm','haus','haus','platz','haus','turm','haus','helden']:P.stadt?['markt','haus','haus','schiess','haus','helden','haus','stall','haus','markt','haus','huette','haus','haus','magier','haus','haus','haus','haus','haus']:['haus','kaserne','schiess','haus','markt','stall','huette','haus','turm','lager','werk','haus','magier','halle','turm','haus','steinbruch','haus','haus','turm','haus','haus'],n=P.stadt?18:[5,8,12,16,20,22][P.st-1],l=clamp(1+(P.i/3.2|0),1,5),ab={lager:3,halle:7,magier:3,huette:2,werk:2};
      for(let i=0;i<n;i++){const t=L[i];if((ab[t]||0)>P.i)continue;const d={t,r:0,l:P.z?(GD[t].zuk?1+P.z:t==='haus'?6+(r()*3|0):5+P.z):t==='haus'?1+(r()*Math.min(4,l+1)|0):l};for(let q=0;q<60;q++){d.x=Math.round((r()-.5)*2*(RB.x-10));d.z=Math.round(-2+r()*(RB.z-6));d.r=d.x>0?(r()<.6?3:0):r()<.6?1:0;schauHin(d,r);if(!passt(d)&&!(KERN.an&&kernD(d.x,d.z)<KERN.r+18)){setzeGeb({...d},1);break}}yield}}
    kuppelPlan(feind||P.eigen?P:{});if((P.eigen||P.stadt||P.mein)&&TOR){weltAus(TOR);TOR=null}
    if(P.stadt)yield*stadtInnen(s);if(!P.eigen)yield*burgSchmuck(s,P);leiterOrte();yield}
  else{RING=[];kuppelPlan({});if(ORTBAU[s.typ])yield*ORTBAU[s.typ](s,rnd)}
  yield*wegweiser(s);if(FEUER.length)FEUER.length=Math.min(38,FEUER.length);bannerOrt();if(!P)mast.position.y=-60;yield;
  /* Bewohner und Gegner */if(feind){burgWache(s);yield}else if(P&&P.mein){R0.erob=1;for(const f of FAHNE)f.t=S.team;let n=0;for(const g of mischen(GARN.slice()))if(n++<14)statist(pick(['bogen','spiess']),g.x,g.z,g.h,g.y)}
  const h_=darfStellen(s.k);if(LEUTE[s.typ])LEUTE[s.typ](s,rnd,h_);yield;kleinkram(s,rnd);yield;
  for(const b of BL)if(!b.zaun&&b.art!=='weg')aoSpot(b.x,b.z,Math.min(b.r,8)+1.2,.5);for(let a=FE.x0;a<FE.x1;a++)for(let b=FE.z0;b<FE.z1;b++)MASKQ.push([a,b]);
  for(const b of BL)NAVD.add(b);const F=FERN.get(s.k);if(F&&F.hm)F.hm.visible=false;OW.da=s;s.gebaut=1;ortFertig(s.k);if(OW.nachBau){const f=OW.nachBau;OW.nachBau=null;f(s)}}
const nachbarHaus=s=>{let b='rot',bd=99;BURGEN.forEach(([a,c],q)=>{const d=Math.hypot(a-s.i,c-s.j);if(d<bd){bd=d;b=FELDZUG[q].h}});return b};

/* ---------- Bausteine für die Orte ---------- */
const VBL=(x,z,ry,d,o={})=>{const b=new Bld(x,z,ry,o.y,d);b.zaun=o.zaun??false;return b};
function* wegweiser(s){if(s.typ==='H'||!s.nab||s.typ==='O'&&s.wege.length<9)return;const[x,z]=s.nab,b=VBL(x+5,z+6,0,[-4,4,-2,9,-1,1],{zaun:true});b.box(0,0,-2,8,0,0,M.BALKEN,FA.balken,1);b.box(-1,4,6,7,1,1,M.HOLZ,FA.holz,2);b.box(-4,1,4,5,1,1,M.HOLZ,0xa87848,3);b.set(0,9,0,M.BALKEN,FA.gold,1);b.bau({hpa:.6});yield}
/* Turmruine: Ring, oben abgebrochen */
function ruinenTurm(x,z,r,h,seed){const R_=Math.ceil(r*2)+1,H_=h*2,b=VBL(x,z,0,[-R_,R_-1,-4,H_+2,-R_,R_-1]),f=(X,y,Z)=>hsh(X>>1,y>>1,Z>>1)<.22?0x7aa653:hsh(X,y,Z)<.4?0x9c968a:0x8a8478;b.box(-R_,R_-1,-4,H_,-R_,R_-1,M.QUADER,f,0,(X,y,Z)=>{const d=Math.hypot(X+.5,Z+.5);if(d>r*2||d<r*2-2.6)return false;const w=Math.atan2(X,Z),k=.45+.55*Math.abs(Math.sin(w*1.5+seed))+.12*Math.sin(w*7+seed*3);return y<H_*k&&!(y<8&&y>=0&&Math.abs(X)<2&&Z>0)});b.bau({hpa:1.2});YARD(b,r);return b}
function ruinenWand(x,z,ry,l,h,seed){const n=l,b=VBL(x,z,ry,[-n,n-1,-4,h*2+1,-1,1]);b.box(-n,n-1,-4,h*2,-1,0,M.QUADER,(X,y,Z)=>hsh(X>>1,y>>1,3)<.24?0x7aa653:hsh(X,y,seed)<.4?0x9c968a:0x8a8478,0,(X,y)=>y<h*2*(.35+.65*n2(X/5+seed*3,seed))&&!(((X+40)%9)<3&&y>1&&y<6));b.bau({hpa:1});return b}
function saeule(x,z,h,f=0xb8b0a0,ganz=1){const b=VBL(x,z,0,[-2,1,-2,h*2+1,-2,1]);b.box(-2,1,-2,0,-2,1,M.QUADER,f);b.box(-1,0,1,h*2,-1,0,M.QUADER,(X,y)=>y&1?f:ton(f,.9),0,(X,y,Z)=>ganz||y<h*2-hsh(X,2,Z)*4);if(ganz)b.box(-2,1,h*2,h*2+1,-2,1,M.QUADER,f);b.bau({cl:[4,4,4]});return b}
function monolith(x,z,h,seed){const b=VBL(x,z,(seed&1)*Math.PI/2,[-3,2,-3,h*2,-2,1]);b.box(-3,2,-3,h*2,-2,1,M.STEIN,(X,y,Z)=>hsh(X,y,Z)<.12?0x7aa653:hsh(X>>1,y>>1,Z)<.4?0x9a978e:0x86837a,0,(X,y)=>Math.abs(X+.5)<3-y/(h*2)*1.4);for(let i=0;i<4;i++)b.set(-1+(i&1),5+i*2,1,M.NEON,0x7fb8ff,2);b.bau({cl:[6,4,4],hpa:2})}
function hoehlenTor(x,z){const b=VBL(x,z,0,[-9,8,-4,17,-7,5]),f=(X,y,Z)=>hsh(X>>1,y>>1,Z>>1)<.2?0x5f8a3e:hsh(X,y,Z)<.4?0x77727c:0x65606a;b.box(-9,8,-4,16,-5,5,M.QUADER,f,0,(X,y,Z)=>Math.hypot(X+.5,(y-1)*.95)<10.5+hsh(X,y,1)*1.5-(Z+5)*.05);b.weg(-4,3,0,9,-7,3);b.weg(-3,2,10,10,-7,3);b.box(-4,3,0,9,3,3,M.NEON,(X,y)=>hsh(X,y,4)<.25?0x5a2fb0:0x1c1030,3);b.box(-6,-5,0,10,-6,-6,M.QUADER,0xa8a2b0,4);b.box(4,5,0,10,-6,-6,M.QUADER,0xa8a2b0,4);b.box(-6,5,11,12,-6,-6,M.QUADER,(X,y)=>X%3===0?0xd8a82a:0xa8a2b0,4);b.box(-1,0,13,15,-6,-6,M.NEON,0xb07aff,5);b.bau({hpa:3});YARD(b,7);FEUER.push([x-4.5,0,z-6,.8],[x+4.5,0,z-6,.8])}
const ORTBAU={
  *D(s,r){for(const d of s.d){if(d.k){kirche(d.x,d.z,Math.PI);yield}else{haus(d.x,d.z,d.r*Math.PI/2,{L:d.L,W:d.W,nf:d.nf,fach:['#4a3829','#5b4634','#3a2c22','#6a3b28'][d.f],tint:['#f7ecd4','#f4d9b4','#efe3c4','#f1d7c4'][d.f],df:[[0xc8553a,0xb04630],[0xb8884a,0xa5763c],[0xd06a3c,0xba5a30],[0x8a5a4a,0x744a3c]][(d.f+s.i)%4]});yield}}const{x,z}=s.o;brunnen(x,z);stand(x-9,z-4,Math.PI/2,FA.rot);stand(x+9,z+5,-Math.PI/2,0x2f63d6);kram(x-9,z+4,0,0);kram(x+8,z-5,0,2);kram(x+11,z-3,0,1);yield;for(const q of[-1,1]){const X=x+q*44,Z=z+(q>0?-38:42);if(wegeD(s,X,Z)>14&&groundH(X,Z)>.9){zaun([[X-14,Z-9],[X+14,Z-9],[X+14,Z+9]]);for(let i=0;i<3;i++)kram(X-8+i*7,Z+2,0,1)}yield}FEUER.push([x-4,0,z-9,.6],[x+4,0,z+9,.6])},
  *L(s,r){const{x,z}=s.o;for(let i=0;i<5;i++){const a=i*1.25+.4;zelt(x+Math.sin(a)*13,z+Math.cos(a)*13,2.3+r()*.7,4+r(),'#a8402e');yield}holzturm(x-17,z+3,{h:7,r:2.4,dach:1,frei:1});yield;for(const q of[0,1,2])kram(x+Math.sin(q*2+1)*7,z+Math.cos(q*2+1)*7,0,q);palisade(x-14,x+14,z+19);FEUER.push([x,0,z,1.1],[x-9,0,z-9,.7]);yield},
  *R(s,r){const{x,z}=s.o;ruinenTurm(x-8,z+2,4.5,9+r()*3,r()*6);yield;ruinenWand(x+7,z+9,0,16,4,2);ruinenWand(x+15,z+1,Math.PI/2,14,5,5);yield;for(let i=0;i<5;i++)saeule(x+2+(i%3)*4.5,z-4+(i>2?7:0),3+r()*2,0xb0a898,i%2);FEUER.push([x+4,0,z,.9]);yield},
  *T(s,r){const{x,z}=s.o;rundturm(x,z+4,{r:4.4,h:20,t:1,w:99,burg:0,f:0xb8aed2,dach:10,df:[0x6a3fb0,0x553094],fahne:1});yield;const b=neuB(x,z-1,0,[-3,2,-2,8,-1,1]);b.box(-3,2,0,7,-1,-1,M.HOLZ,0x4a2f7a,1);b.box(-3,2,8,8,-1,1,M.STEIN,0xd8cff0,1);b.bau();for(const[a,c]of[[-9,-8],[9,-8],[-12,3],[12,3]])saeule(x+a,z+c,4,0xc8c0dc);rauch(b,0,42,8,'kristall');FEUER.push([x-4,0,z-8,.7],[x+4,0,z-8,.7]);yield},
  *K(s,r){const{x,z}=s.o;for(let i=0;i<8;i++){const a=i/8*TAU;monolith(x+Math.sin(a)*13,z+Math.cos(a)*13,4.5+r()*2,i);yield}const b=VBL(x,z,0,[-6,5,-2,2,-6,5]);b.box(-6,5,-2,0,-6,5,M.QUADER,0x8a8794,1,(X,y,Z)=>Math.hypot(X+.5,Z+.5)<6);b.box(-4,3,1,1,-4,3,M.QUADER,0xa09cac,1,(X,y,Z)=>Math.hypot(X+.5,Z+.5)<4);b.box(-1,0,2,2,-1,0,M.NEON,0x7fb8ff,2);b.bau();yield},
  *M(s,r){const{x,z}=s.o;baueG('steinbruch',x-8,z+2,0,4);yield;baueG('huette',x+9,z+5,Math.PI,3);yield;kram(x,z-8,0,0);kram(x+4,z-9,0,2);holzturm(x-2,z+15,{h:7,r:2.4,dach:1,frei:1});FEUER.push([x,0,z-3,.8]);yield},
  *W(s,r){const{x,z}=s.o;for(let i=0;i<9;i++){const a=r()*TAU,q=7+r()*11;monolithRoh(x+Math.sin(a)*q,z+Math.cos(a)*q,1.2+r()*2.4,i)}yield},
  *Z(s,r){const{x,z}=s.o;for(let i=0;i<6;i++){const a=i*1.05+.5;monolithRoh(x+Math.sin(a)*24,z+Math.cos(a)*24,3+r()*4,i);yield}for(let i=0;i<4;i++){const a=r()*TAU,q=8+r()*10,b=VBL(x+Math.sin(a)*q,z+Math.cos(a)*q,(i&1)*Math.PI/2,[-6,5,-1,7,-1,0]);for(let k=-5;k<6;k+=2){const h=6-Math.abs(k);b.box(k,k,-1,h,-1,-1,M.STEIN,0xe6e0cf,1);b.set(k,h,0,M.STEIN,0xe6e0cf,1)}b.zaun=true;b.bau({hpa:.4})}const g=VBL(x,z+10,0,[-8,7,-1,6,-6,5]);g.zaun=true;g.box(-8,7,-1,6,-6,5,M.EISEN,(X,y,Z)=>hsh(X,y,Z)<.12?0xff5a5a:hsh(X,y,Z)<.4?0xffe27a:0xf4c21f,1,(X,y,Z)=>Math.hypot((X+.5)*.8,Z+.5)<6-y*1.05+hsh(X,1,Z));g.bau({hpa:3});FEUER.push([x-8,0,z-8,1],[x+8,0,z-8,1]);yield},
  *G(s,r){const{x,z}=s.o;hoehlenTor(x,z+6);yield;ruinenWand(x-13,z,Math.PI/2,8,3,3);saeule(x+9,z-7,4,0x9a94a4,0);saeule(x-9,z-7,4,0x9a94a4,1);kram(x+12,z,0,0);yield}};
function monolithRoh(x,z,h,seed){const n=Math.ceil(h*1.6),b=VBL(x,z,0,[-n,n-1,-3,Math.ceil(h*2),-n,n-1]);b.box(-n,n-1,-3,Math.ceil(h*2),-n,n-1,M.STEIN,(X,y,Z)=>hsh(X>>1,y>>1,Z>>1)<.25?0x7aa653:hsh(X,y,Z)<.5?0x9a978e:0x86837a,0,(X,y,Z)=>Math.hypot(X+.5,y*.55,Z+.5)+hsh(X>>1,y>>1,(Z>>1)+seed)*1.6<n);b.bau({cl:[5,4,5],hpa:2})}
function* stadtInnen(s){for(const[x,z,r,f]of[[-6,3,1,0],[6,5,3,1],[-6,-3,1,1],[6,-2,3,0]]){if(!SP_[zell(x,z)])stand(x,z,r*Math.PI/2,f?0x2f63d6:0xc9342a)}yield;brunnen(0,Math.max(6,BANNER.z-12));yield}

/* ---------- Trupps: Gegner in Gruppen, die erst angreifen, wenn sie dich sehen ---------- */
const TRUPPS=[];
function trupp(o){const g=Object.assign({n:'Räuber',lv:1,sicht:42,h:0,U:[],wach:false,tot:false,t:0,sp:1.7},o),n=g.L.length,sp=Math.max(1,Math.ceil(Math.sqrt(n)*1.35));g.L.forEach((k,i)=>{const c=i%sp,r=i/sp|0,x0=(c-(Math.min(sp,n-r*sp)-1)/2)*g.sp,z0=-r*g.sp,s=Math.sin(g.h),q=Math.cos(g.h);let x=g.x+x0*q+z0*s+R(-.3,.3),z=g.z-x0*s+z0*q+R(-.3,.3);if(g.rund){const a=i/n*TAU+R(-.2,.2),d=g.rund+R(-1,1);x=g.x+Math.sin(a)*d;z=g.z+Math.cos(a)*d}
    let u;if(BE[k]){u=heldHin(k,FT(),x,z,Math.max(1,g.lv));u.hp=u.max=u.max*(g.zaeh||1)}else{u=neuM(k,FT(),x,z,g.rund?Math.atan2(g.x-x,g.z-z):g.h,g.lv);einw(u);u.wach=0;if(g.gr){u.gr*=g.gr;u.sz=g.gr;u.D={...u.D,r:u.D.r*g.gr,h:u.D.h*g.gr};u.hp=u.max=u.max*(g.zaeh||1);u.A={...u.A,dmg:u.A.dmg*1.5,rw:u.A.rw*g.gr}}}u.platz={x,z,h:u.h};u.schlaf=1;u.g=g;if(g.name)u.bname=g.name;g.U.push(u)});TRUPPS.push(g);return g}
function wecke(g){if(g.wach||g.tot)return;g.wach=true;g.mt=g.ft=0;g.hpA=g.dA=undefined;for(const u of g.U){u.schlaf=0;u.heim=0;u.hpS=undefined;u.wach=1e5;u.lauf=true;u.tk=R(0,.4)}if(g.ruf)toast(g.ruf,1.8);SND.horn(1);if(g.beiWach)g.beiWach(g)}
let trT_=0;/* ist ein Spieler, hier oder zugeschaltet, nah genug? */
function spielerNah(L,r,egal){const T=[];if(P1&&(egal||P1.alive&&!(P1.tarn>0)))T.push(P1.p);for(const v of KO.av.values())if(v.u&&v.u.alive&&(egal||!(v.u.tarn>0)))T.push(v.u.p);for(const u of L)for(const p of T)if((u.p.x-p.x)**2+(u.p.z-p.z)**2<r*r)return true;return false}
function truppTakt(dt){if((trT_-=dt)>0)return;trT_=.25;const p=ich().p;for(let i=TRUPPS.length-1;i>=0;i--){const g=TRUPPS[i],L=g.U.filter(u=>u.alive&&!u.weg);
    if(!L.length){g.tot=true;TRUPPS.splice(i,1);if(g.sieg)g.sieg(g);continue}
    if(!g.wach){if(g.L_!==undefined&&L.length<g.L_||L.some(wundNeu))wecke(g);g.L_=L.length;if(sichtet(g,L))wecke(g);
      if(g.ziel){/* unterwegs */const z=g.ziel,dx=z.x-g.x,dz=z.z-g.z,q=Math.hypot(dx,dz);if(q>3){const v=2.6*.25;g.x+=dx/q*v;g.z+=dz/q*v;for(const u of g.U)if(u.platz){u.platz.x+=dx/q*v;u.platz.z+=dz/q*v;u.platz.h=Math.atan2(dx,dz)}}else if(g.weiter)g.weiter(g)}}
    else if(!OW.gruft&&!spielerNah(L,150,1)&&!OW.sieg){if(!L[0].arena){/* abgehängt: sie laufen nach Hause, siehe jagd.js */aufgeben(g,L,151);continue}if(g.sieg&&!g.ziel){/* Arena: zurück auf ihren Platz, der Ort bleibt lösbar */g.wach=false;g.L_=undefined;for(const u of L){u.p.x=u.platz.x;u.p.z=u.platz.z;u.p.y=surfH(u.p.x,u.p.z);u.vx=u.vz=u.sp=0;u.hp=u.max;u.schlaf=1;u.wach=0;if(u.bot)u.bot.o=null}}else{for(const u of L)weg(u);g.U.length=0;g.sieg=null}}}}

/* ---------- Statisten: Leute in Dörfern und Städten, Wachen auf eigenen Burgen ---------- */
function statist(typ,x,z,h,y,o={}){const u=neuM(typ,S.team,x,z,h,1);if(y!==undefined)u.p.y=y;u.npc=1;u.weg=true;u.schutz=1e9;u.platz={x,z,h};u.fest=y!==undefined;Object.assign(u,o);return u}
function npcVerh(u,dt){if(u.lauf_){const s=u.lauf_;if((s.w-=dt)>0){gehe(u,0,0,0,dt)}else{const dx=s.x-u.p.x,dz=s.z-u.p.z,d=Math.hypot(dx,dz);s.t+=dt;if(d<.9||s.t>16){s.w=R(2,8);s.t=0;const a=R(0,TAU),q=R(2,s.r);s.x=s.mx+Math.sin(a)*q;s.z=s.mz+Math.cos(a)*q}else gehe(u,dx,dz,1.5,dt)}if(u.sp>.05){laufe(u,dt)}if(u.sp>.4)dreh(u,Math.atan2(u.vx,u.vz),dt,5)}
  else{u.vx=u.vz=u.sp=0;const d=P1?Math.hypot(P1.p.x-u.p.x,P1.p.z-u.p.z):99;dreh(u,u.red&&d<9?Math.atan2(P1.p.x-u.p.x,P1.p.z-u.p.z):u.platz.h,dt,4);if(!u.fest)boden(u,dt)}haltung(u,dt,false)}
const wandern=(u,r)=>{u.lauf_={mx:u.p.x,mz:u.p.z,x:u.p.x,z:u.p.z,r,w:R(0,6),t:0};return u};

/* ---------- Heer im Zug: reitet hinter dir her, steigt zum Kampf ab ---------- */
OW.pfad=[];OW.D=[];OW.auf=false;OW.zug=false;OW.kampf=false;OW.kT=0;
const ZR={spd:13.6};
function aufS(u,on){if(!!u.fA===on||!u.alive)return;if(on){if(u.A.ross)return;if(!u.fuss)u.fuss={h:u.D.h};u.gk=null;u.om=0;u.fA=u.A;u.fD=u.D;const bk=u.A.zuk||u.team===S.team&&istZ()?2:1;/* Zukunft: Schwebebike statt Pferd */u.A={...u.A,ross:bk,spd:u===ICH?ZR.spd*pferdT():18};u.D={...u.D,r:.8,h:2.6,jump:u===ICH?bk===2?6.4:7.9:0,spd:u.A.spd};u.cy=1.55;u.sp0=u.sp;u.pf='pf_steh'}else{u.A=u.fA;u.D=u.fD;u.fA=u.fD=null;u.cy=1;u.sp0=0;u.sp=Math.min(u.sp,4);u.lo='steh';u.up=u.A.st+'_steh'}u.an=null}
const reitet=()=>!!(ICH&&ICH.A&&ICH.A.ross);
function reiten(on,still){const u=ICH;if(!u||!u.alive||u!==P1||u.b||u.liegt>0||u.klet||u.drin||OW.gruft&&on)return;if(on===!!u.fA||!on&&!u.fA)return;loslassen();aufS(u,on);koerper();if(!still){for(let i=0;i<9;i++)puff(u.p.x+R(-1.2,1.2),u.p.y+R(.2,1),u.p.z+R(-1.2,1.2),'dust',R(.35,.8));if(on)u.A.ross===2?SND.rocket(u.p):SND.wiehern(u.p)}
  if(OW.zug&&!OW.kampf)OW.auf=on}
const zugL=()=>units.filter(u=>u.zug&&u.alive);
/* Aufstellen: aus dem Heer der Burg die Leute wählen, die mitziehen */
function zugSoll(){const T={},max=GROESSE[S.num];let n=0;for(const k of MANN)if(D.tr[k]>0&&ohne[k]!==0){T[k]=D.tr[k];n+=T[k]}const f=n>max?max/n:1;for(const k in T)T[k]=Math.max(1,Math.round(T[k]*f));return T}
function zugFuellen(vorn){if(OW.gruft)return;const T=zugSoll(),I={};let n=0;for(const u of units)if(u.zug&&u.alive&&u.art==='mann'){I[u.typ]=(I[u.typ]||0)+1;n++}
  for(const k in T)for(let i=I[k]||0;i<T[k];i++){const s=spurPunkt(vorn?6+n*.35:46+R(0,16)),x=s.x+R(-4,4),z=s.z+R(-4,4),u=neuM(k,S.team,x,z,s.h);einw(u);u.mein=u.zug=1;u.zk=n++;u.p.y=surfH(x,z);if(OW.auf)aufS(u,true)}
  let w=units.filter(u=>u.zug&&u.alive&&u.art==='wesen').length;for(const k of aktHelden()){if(units.some(u=>u.zug&&u.alive&&u.kind===k)||(OW.ruhT[k]||0)>time)continue;const s=spurPunkt(vorn?8+w*3:40),u=heldHin(k,S.team,s.x+(w%2?4:-4),s.z,D.held[k]);u.mein=u.zug=1;u.zk=w++;u.h=u.yawT=s.h}
  const da={};let p=0;for(const u of units)if(u.zug&&u.alive&&u.art==='panzer'){da[u.kind]=(da[u.kind]||0)+1;u.zk=p++}
  for(const k of aktFz()){if(da[k]>0){da[k]--;continue}const s=spurPunkt((vorn?20:60)+(p>>1)*9),l=(p&1?1:-1)*9,u=neuP(k,S.team,s.x+Math.cos(s.h)*l,s.z-Math.sin(s.h)*l,s.h);u.mein=u.zug=1;u.zk=p++}
  zugNummern()}
OW.ruhT={};
function zugNummern(){const L=units.filter(u=>u.zug&&u.alive&&u.art==='mann'),W=['reiter','biker','ritter','klinge','spiess','schwert','schwer','soldat','robo','gewehr','pzf','bogen','sniper','scharf'];L.sort((a,b)=>W.indexOf(a.typ)-W.indexOf(b.typ)||a.id-b.id).forEach((u,i)=>u.zk=i);OW.zugN=L.length}
function zugWeg(){for(const u of units.slice())if(u.zug&&u!==ICH)weg(u);OW.zug=false}
/* Punkt auf der eigenen Spur, d Meter hinter dir */
const sP={x:0,z:0,h:0};function spurPunkt(d){const L=OW.pfad,F=fuehrer(),p=F?F.p:{x:0,z:0};let x=p.x,z=p.z,h=F?F.h:0,r=d;for(let i=L.length-1;i>=0;i--){const q=L[i],dx=q.x-x,dz=q.z-z,l=Math.hypot(dx,dz);if(l<.05)continue;h=Math.atan2(-dx,-dz);if(l>=r){sP.x=x+dx/l*r;sP.z=z+dz/l*r;sP.h=h;return sP}r-=l;x=q.x;z=q.z}sP.x=x-Math.sin(h)*r;sP.z=z-Math.cos(h)*r;sP.h=h;return sP}
function spurTakt(){if(!ICH||!ICH.alive)return;const p=fuehrer().p,L=OW.pfad,q=L[L.length-1];if(!q||Math.hypot(p.x-q.x,p.z-q.z)>1.5){L.push({x:p.x,z:p.z});if(L.length>110)L.shift()}}
function zugVerh(u,dt){u.cd-=dt;u.an=null;if(u.fA&&!OW.auf)aufS(u,false);else if(!u.fA&&OW.auf&&!u.A.ross&&(u.aT=(u.aT??R(.1,1.6))-dt)<=0){aufS(u,true);u.aT=undefined}
  const ro=u.A.ross,n=ro?4:5,ab=ro?2.5:1.7,rh=ro?3.4:2,k=u.zk,r=k/n|0,c=k%n,s=spurPunkt((ro?7:4.5)+r*rh+(c&1)*.6),l=(c-(n-1)/2)*ab,sx=s.x+Math.cos(s.h)*l,sz=s.z-Math.sin(s.h)*l,dx=sx-u.p.x,dz=sz-u.p.z,d=Math.hypot(dx,dz);
  if(d>75||u.fest_>2.5){u.p.x=sx;u.p.z=sz;u.p.y=surfH(sx,sz);u.vx=u.vz=u.sp=0;u.h=s.h;u.fest_=0;return}
  const v=d<(ro?1.6:.9)?0:clamp(d*(ro?1.35:1.6),ro?2.5:1.2,ro?20:7.5);gehe(u,dx,dz,v,dt);const x0=u.p.x,z0=u.p.z;laufe(u,dt);if(v>3&&d>9&&Math.hypot(u.p.x-x0,u.p.z-z0)<v*dt*.12)u.fest_=(u.fest_||0)+dt;else u.fest_=0;
  if(!v||u.sp<.5)dreh(u,s.h,dt,ro?1.6:5);else if(!ro)dreh(u,Math.atan2(u.vx,u.vz),dt);haltung(u,dt,false)}
/* Helden und Fahrzeuge im Zug */
function zugWesen(u,dt){const s=spurPunkt(9+(u.zk>>1)*4),l=(u.zk&1?1:-1)*(7+u.D.r*2),dx=s.x+Math.cos(s.h)*l-u.p.x,dz=s.z-Math.sin(s.h)*l-u.p.z,d=Math.hypot(dx,dz);if(d>80){u.p.set(s.x+Math.cos(s.h)*l,0,s.z-Math.sin(s.h)*l);u.p.y=surfH(u.p.x,u.p.z)+(u.fly?4:0);u.vx=u.vz=0;return}
  if(d>2.5){u.yawT=Math.atan2(dx,dz);const h=u.p.y-groundH(u.p.x,u.p.z);u.move(dt,Math.min(1,d/6),0,u.D.fly?(h<3.5?.7:h>9?-.4:0):0,clamp(d/7,.5,17/u.D.spd+.35))}else{u.yawT=s.h;u.move(dt,0,0,0,1)}}
function zugPanzer(u,dt){const s=spurPunkt(16+(u.zk>>1)*9),l=(u.zk&1?1:-1)*9,dx=s.x+Math.cos(s.h)*l-u.p.x,dz=s.z-Math.sin(s.h)*l-u.p.z,d=Math.hypot(dx,dz);if(d>95){u.place(s.x+Math.cos(s.h)*l,s.z-Math.sin(s.h)*l,s.h);return}
  let th=0,tn=0;if(d>5){const e=wrap(Math.atan2(dx,dz)-u.h);tn=clamp(-e*2,-1,1);th=Math.abs(e)>1.1?.15:clamp(d/12,.3,1)}u.yawT=0;if(d>22&&u.v>4){u.p.x+=Math.sin(u.h)*u.v*.35*dt;u.p.z+=Math.cos(u.h)*u.v*.35*dt}u.update(dt,th,tn);rammt(u,dt);spur(u);u.sp=Math.abs(u.v)}
/* Fahrzeug im Feldgefecht: sucht sich Ziele mit freier Schussbahn. Steht ein Haus dazwischen, fährt es näher heran und schießt sich nach ein paar Sekunden den Weg frei */
function botFeld(u,dt){const b=u.bot||(u.bot={d:0}),A=AMMO[u.K.ammo[0]],weit=A.flame?25:A.strahl?80:95;
  if((b.d-=dt)<=0){b.d=R(1,1.8);const L=[];for(const o of units){if(o.team===u.team||!o.alive||o.weg||o.schlaf||o.tarn>0)continue;const d=o.p.distanceTo(u.p)*(o.D.big?.6:1);if(d<115&&d>(A.flame?2:5))L.push([d,o])}L.sort((p,q)=>p[0]-q[0]);let t=null;for(let i=0;i<L.length&&i<6;i++)if(pzFrei(u,A,cen(L[i][1],T1))){t=L[i][1];break}b.o=t||(L[0]?L[0][1]:null);b.frei=!!t;
    const q=b.o&&(A.flame||!t)?b.o.p:u.team===S.team?ICH.p:P1.p,s=A.flame?9:t?22:12;b.wx=q.x+R(-s,s);b.wz=q.z+R(-s,s)}
  const T=b.o&&b.o.alive&&!b.o.weg?pzVor(u,A,b.o,b.T||(b.T=new V3())):null,dx=b.wx-u.p.x,dz=b.wz-u.p.z,d=Math.hypot(dx,dz);let th=0,tn=0;if(d>(A.flame?7:14)){const e=wrap(Math.atan2(dx,dz)-u.h);tn=clamp(-e*1.8,-1,1);th=Math.abs(e)>1?.1:.6}
  if(T){const l=richte(u,A,T);u.yawT=u.wantYaw;u.cd2=(u.cd2??1.5)-dt;if((b.ft=(b.ft||0)-dt)<=0){b.ft=.25;b.frei=pzFrei(u,A,T)}b.zu=b.frei?0:(b.zu||0)+dt;
    if(u.cd2<=0&&l<weit&&(b.frei||b.zu>5&&!A.flame)&&Math.abs(wrap(u.yawT-u.yaw))<.06){CT=u.ct;schiess(u,u.K.ammo[0],T.clone());u.cd2=A.auto?.13:A.t*R(1.6,2.6);if(!A.auto)b.zu=Math.min(b.zu,3);/* Laserflak: kurze Salven, dazwischen Zeit zum Ausweichen */if(A.auto&&A.fx&&!A.coax){u.dm_=.5;if((b.sa=(b.sa||0)+1)>=9){b.sa=0;u.cd2=R(1.5,2.2)}}}}
  u.update(dt,th,tn);rammt(u,dt);spur(u);u.sp=Math.abs(u.v)}

/* ---------- Einhängen in die Schlacht-Dateien ---------- */
const owAn=()=>OW.feld||!!OW.gruft,marsch=u=>u.zug&&!OW.kampf&&!OW.sieg&&BEF.art!=='halten';
{const a=verhalten;verhalten=function(u,dt){CT=u.ct;if(u.npc)return npcVerh(u,dt);if(u.schlaf)return lebtHier(u,dt);if(owAn()&&marsch(u))return zugVerh(u,dt);if(u.zug&&u.fA)aufS(u,false);return a(u,dt)}}
{const a=lebtHier;lebtHier=function(u,dt){if(u.npc)return npcVerh(u,dt);if(u.zug)return zugVerh(u,dt);if(u.schlaf&&u.platz){const dx=u.platz.x-u.p.x,dz=u.platz.z-u.p.z,d=Math.hypot(dx,dz);if(d>1.4){gehe(u,dx,dz,u.heim?Math.min(6,u.A.spd):u.g&&u.g.ziel?3:1.8,dt);laufe(u,dt);dreh(u,Math.atan2(u.vx,u.vz),dt,6);haltung(u,dt,false);return}}return a(u,dt)}}
{const a=botW;botW=function(u,dt){if(u.schlaf&&u.alive){u.sp=0;if(u.fly&&u.D.fly){u.fly=false;u.onG=true}u.move(dt,0,0,0);return}if(u.zug&&u.alive&&(phase==='heim'||owAn()&&marsch(u)))return zugWesen(u,dt);const b=u.bot;if(owAn()&&b&&b.o&&!OW.sieg&&(b.o.schlaf||b.o.p.distanceTo(u.p)>(u.team===S.team?70:120)))b.o=null;
   if(owAn()&&!OW.sieg&&u.alive&&!(b&&b.o)&&b&&(b.d||0)<=dt){let t=null,bs=90;for(const o of units){if(o.team===u.team||!o.alive||o.weg||o.schlaf||o.tarn>0)continue;const d=o.p.distanceTo(u.p);if(d<bs){bs=d;t=o}}if(t){b.o=t;b.d=R(.8,1.4)}}
   a(u,dt)}}
{const a=botP;botP=function(u,dt){if(u.zug&&(phase==='heim'||owAn()&&marsch(u)))return zugPanzer(u,dt);if(owAn()&&!OW.sieg)return botFeld(u,dt);a(u,dt)}}
{const a=updSchlacht;updSchlacht=function(dt){if(!owAn())return a(dt);if(OW.sieg)return a(dt);R0.t+=dt}}
{const a=nachschub;nachschub=function(dt){if(!owAn())return a(dt);if(!OW.sieg)return;a(dt);for(const u of units)if(u.team===S.team&&u.art==='mann'&&!u.mein&&!u.npc){u.mein=u.zug=1;u.zk=99}}}
{const a=schlachtlaerm;schlachtlaerm=function(dt){if(!owAn()||OW.kampf||OW.sieg)a(dt)}}
{const a=ende;ende=function(t,w){if(!owAn())return a(t,w);if(!OW.sieg)return;if(t===S.team)burgSieg(w)}}
const aufS_tot=u=>{u.A=u.fA;u.D=u.fD;u.fA=u.fD=null};
/* gleiche Taste, neue Dinge: reden, öffnen, betreten */
{const a=geraeteTaste;geraeteTaste=function(){const d=nahD();if(d&&P1.alive&&!pausiert()){SND.click();d.f(d);return}a()}}
const nahD=()=>{if(!P1||P1!==ICH||!P1.alive||himmel)return null;let b=null,bd=1e9;for(const d of OW.D){if(d.weg||d.wenn&&!d.wenn(d))continue;const x=d.u?d.u.p.x:d.x,z=d.u?d.u.p.z:d.z,q=Math.hypot(x-P1.p.x,z-P1.p.z);if(q<(d.r||4.6)&&q<bd){bd=q;b=d}}return b};
function ding(d){OW.D.push(d);return d}
function dingWeg(d){if(d.mesh){scene.remove(d.mesh);d.mesh=null}d.weg=true}

/* ---------- Kampf im Feld erkennen ---------- */
function kampfTakt(dt){if((OW.kT-=dt)>0)return;OW.kT=.25;const p=ICH&&ICH.alive?ICH.p:P1.p;let n=0;for(const u of units)if(u.team!==S.team&&u.alive&&!u.weg&&!u.schlaf&&!u.npc&&!u.posten&&Math.hypot(u.p.x-p.x,u.p.z-p.z)<105)n++;OW.feinde=n;
  if(n&&!OW.kampf){OW.kampf=true;OW.ruhe=0;OW.verlust=0;OW.kills=S.kills;if(BEF.art==='folgen'){BEF.art='sturm';bText()}OW.auf=false;for(const u of units)if(u.zug&&u.art==='mann'){u.lauf=true;u.folgt=0}}
  else if(!n&&OW.kampf&&!OW.sieg){if((OW.ruhe=(OW.ruhe||0)+.25)>2){OW.kampf=false;if(BEF.art==='sturm'){BEF.art='folgen';bText()}OW.auf=reitet();for(const u of units)if(u.zug)u.aT=R(.2,1.8);if(OW.verlust&&!OW.gruft)hint(`${OW.verlust} Gefallene. Verwundete kommen nach einer Weile zurück.`,4)}}else if(n)OW.ruhe=0}

/* ---------- Ein Bild der offenen Welt ---------- */
const zuTief=(x,z)=>kfAn(OW.i*SG+x,OW.j*SG+z)<-34&&hLokal(x,z)<-1.2;
let weT=0,srT=0,vwT=0,kiT=0;
function owTakt(dt){if(!D||wahl||!P1||OW.reist)return;spurTakt();
  if(!OW.gruft){const p=P1.p;if(!OW.bau||OW.bau.s!==OW.da){const a=Math.abs(p.x)>212?Math.sign(p.x):0,b=Math.abs(p.z)>212?Math.sign(p.z):0;if((a||b)&&kartT(OW.i+a,OW.j+b)!=='.'&&!BAU.d)ankerNach(OW.i+a,OW.j+b)}
    /* Tiefes Wasser: ab ein paar Metern vom Ufer geht es nicht weiter, am Ufer entlang schon */if(!zuTief(p.x,p.z)){OW.uf=[OW.i*SG+p.x,OW.j*SG+p.z]}else if(OW.uf){const x=OW.uf[0]-OW.i*SG,z=OW.uf[1]-OW.j*SG;if(Math.hypot(p.x-x,p.z-z)<30){if(!zuTief(p.x,z))p.z=z;else if(!zuTief(x,p.z))p.x=x;else{p.x=x;p.z=z}if((weT-=dt)<=0){weT=6;hint('Hier wird das Wasser zu tief.',2.4)}}}

    fensterTakt(p.x,p.z)||fernTakt()||(MASKQ.length&&maskeTakt())||(NAVQ.length&&navTakt());bauTakt(FE.job?3:7);if(OW.bau===null&&OW.da&&OW.neuName!==OW.da.k){OW.neuName=OW.da.k;ortNamen(OW.da)}}
  if(owAn()){kampfTakt(dt);truppTakt(dt);wegelagerer(dt)}else{truppTakt(dt);if(OW.zug&&OW.da&&OW.da.typ==='H'&&burgD(P1.p.x,P1.p.z)<-4)einquartieren()}
  dingTakt(dt);if(OW.zug&&!OW.kampf&&(srT-=dt)<=0){srT=3;zugFuellen()}
  /* Verwundete genesen */if(!OW.kampf&&(vwT-=dt)<=0){vwT=5;const k=Object.keys(D.ow.verw).find(k=>D.ow.verw[k]>0);if(k){D.ow.verw[k]--;D.tr[k]=(D.tr[k]||0)+1}}
  if(!OW.kampf&&ICH&&ICH.alive&&ICH.hp<ICH.max)ICH.hp=Math.min(ICH.max,ICH.hp+ICH.max*.022*dt);if((kiT-=dt)<=0){kiT=1;draussen();if(OW.kiS===undefined||S.kills<OW.kiS)OW.kiS=S.kills;if(S.kills>OW.kiS&&owAn()){gibXP(Math.round((S.kills-OW.kiS)*(4+(OW.da?OW.da.st:1)*2.5)*(1+gebL('platz')*.15)));OW.kiS=S.kills}auftragTakt();zielPruef()}tagTakt(dt)}
function maskeTakt(){const q=MASKQ.shift();if(q&&q[0]>=FE.x0&&q[0]<FE.x1&&q[1]>=FE.z0&&q[1]<FE.z1)kachelMaske(q[0],q[1]);return true}
function navTakt(){for(let n=0;n<4&&NAVQ.length;n++){const q=NAVQ.shift();kachelNav(q[0],q[1])}return true}
/* Räuber und Patrouillen auf den Wegen */
let wlT=70;function wegelagerer(dt){if(OW.kampf||OW.gruft||OW.bau||!OW.da||OW.sieg)return;if((wlT-=dt)>0)return;wlT=R(75,130);if(TRUPPS.length>4||P1!==ICH||'SD'.includes(OW.da.typ))return;const a=AU.y+R(-.9,.9),d=R(105,130),x=P1.p.x+Math.sin(a)*d,z=P1.p.z+Math.cos(a)*d;if(Math.abs(x)>196||Math.abs(z)>196||groundH(x,z)<.8||OW.da.ring&&ringD(OW.da.ring.R,x,z)<45)return;const st=OW.da.st,art=feindArt(OW.da),n=Math.round(clamp(4+st*.7+(OW.zug?zugL().length*.28:0),3,26));trupp({n:art.n,L:mischListe(art.L,n),x,z,h:a+Math.PI,lv:lvSt(st),sicht:48,ziel:P1.p,ruf:art.n+' greifen an!',sieg:g=>fund(goldSt(st,.35),g.n+' besiegt',20+st*14)})}
let lvSt=st=>clamp(Math.max(1+Math.floor(st/2.8),Math.floor(1+(D.ch.l-1)*SG_STUFE[S.lvl])),1,8),goldSt=(st,f=1)=>({g:Math.round(90*1.3**st*f/5)*5,...(st>1.5?{e:Math.round(22*1.3**st*f/5)*5}:{s:Math.round(50*1.3**st*f/5)*5}),...(f>.8?{k:Math.round(3+st*1.6)}:{})});
const mischListe=(L,n)=>Array.from({length:n},(_,i)=>{let r=(i+.5)/n;for(const[k,w]of L){if(r<w)return k;r-=w}return L[0][0]});
/* Wer lauert in welcher Region */
function feindArt(s){return{wiese:{n:'Räuber',L:[['schwert',.45],['spiess',.25],['bogen',.3]]},moor:{n:'Goblins',L:[['goblin',.7],['ork',.12],['bogen',.18]]},kueste:{n:'Piraten',L:[['schwert',.55],['bogen',.3],['ritter',.15]]},rot:{n:'Orks',L:[['ork',.5],['goblin',.35],['reiter',.15]]},asche:{n:'Untote',L:[['skelett',.65],['skelettb',.25],['ritter',.1]]},schnee:{n:'Frostwölfe',L:[['wolf',.75],['ork',.25]]},herbst:{n:'Abtrünnige Ritter',L:[['ritter',.4],['reiter',.2],['bogen',.4]]},oed:{n:'Kriegsmaschinen',L:[['robo',.7],['soldat',.2],['klinge',.1]]}}[s.bio]||{n:'Räuber',L:[['schwert',1]]}}

/* ---------- Tag und Nacht ---------- */
const TAGL=960;                                  // Sekunden je Tag
MOODS.ow={...MOODS.nachmittag,n:'Lauf des Tages'};MOODS.gruft={n:'Höhle',el:62,az:200,sun:'#e0d8e4',si:1.8,zen:'#666278',hor:'#3b3444',glow:'#000000',gk:0,cov:9,cl:0,fog:.013,env:2.3,exp:1.55,fsun:0,night:0};
const TAGP=[[0,'nacht'],[.2,'nacht'],[.27,'abend'],[.34,'nachmittag'],[.66,'nachmittag'],[.76,'abend'],[.84,'nacht'],[1,'nacht']],mF=(a,b,t)=>'#'+lin(a).lerp(lin(b),t).getHexString();
let tgT=0;function tagSetz(voll){let i=0;const t=OW.tag;while(i<TAGP.length-2&&t>TAGP[i+1][0])i++;const A=MOODS[TAGP[i][1]],B=MOODS[TAGP[i+1][1]],k=sstep(0,1,(t-TAGP[i][0])/(TAGP[i+1][0]-TAGP[i][0])),O=MOODS.ow;bioAn(OW.i*SG+wdx(),OW.j*SG+wdz());const F=BG.fr,q=bQ*3,fl=new THREE.Color().setRGB(F[q],F[q+1],F[q+2],THREE.SRGBColorSpace);
  for(const n of['si','gk','cov','cl','fog','env','exp','fsun'])O[n]=lerp(A[n],B[n],k);const nN=lerp(A.night?1:0,B.night?1:0,k);O.nk=nN;O.night=nN>.5?1:0;O.fog*=bioV(BG.fd);for(const n of['sun','zen','hor','glow'])O[n]=mF(A[n],B[n],k);if(nN<.7)O.hor='#'+lin(O.hor).lerp(fl,.55*(1-nN)).getHexString();
  const ta=(t-.25)*2;if(O.night){O.el=40;O.az=150}else{O.el=clamp(Math.sin(clamp((t-.22)/.6,0,1)*Math.PI)*50+8,10,52);O.az=130+clamp((t-.22)/.6,0,1)*140}
  if(voll)setMood('ow');else{const e=O.el*Math.PI/180,a=O.az*Math.PI/180;U.uSunW.value.lerp(T0.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)),.25).normalize()}fxLight()}
function tagTakt(dt){if(OW.gruft||mood!=='ow')return;OW.tag=(OW.tag+dt/TAGL)%1;D.ow.tag=OW.tag;if((tgT-=dt)<=0){tgT=9;tagSetz(true)}}

const DR=false;
/* Kurzes Tippen direkt auf eine Person, Truhe oder ein Tor geht auch */
{let a=null;const V=new THREE.Vector3();cv.addEventListener('pointerdown',e=>{a=e.pointerType==='mouse'?null:{i:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()}});cv.addEventListener('pointerup',e=>{const b=a;a=null;if(!b||b.i!==e.pointerId||performance.now()-b.t>320||Math.hypot(e.clientX-b.x,e.clientY-b.y)>14||pausiert()||wahl)return;const d=nahD();if(!d)return;const x=d.u?d.u.p.x:d.x,z=d.u?d.u.p.z:d.z;V.set(x,surfH(x,z)+1.5,z).project(cam);if(V.z<1&&Math.hypot((V.x*.5+.5)*innerWidth-e.clientX,(-V.y*.5+.5)*innerHeight-e.clientY)<95)geraeteTaste()})}
