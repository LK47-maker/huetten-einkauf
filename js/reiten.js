/* ========== Reiten: Gangarten, Sprung, Pferd rufen, auf- und absteigen ==========
   Gangarten: 0 stehen, 1 Schritt, 2 Trab, 3 Kanter, 4 Galopp. Jeder Huf steht am Boden still, während der Körper darüber
   hinwegzieht: L Schrittlänge in Metern, d Anteil am Boden, auf = Auffußen im Takt [vorn links, hinten links, vorn rechts, hinten rechts] */
const GANG=[null,
  {L:1.35,d:.62,auf:[.25,0,.75,.5],hub:[.13,.09]},
  {L:2.5,d:.38,auf:[.5,0,0,.5],hub:[.27,.2]},
  {L:4,d:.26,auf:[.47,.17,.75,.47],hub:[.34,.25]},
  {L:6,d:.18,auf:[.56,.2,.7,.32],hub:[.42,.33]}];
const PFB=[4,7,10,13];
/* Haltung des Rumpfs, auch der Reiter sitzt danach */
function pferdRumpf(g,t){const c=(n,a)=>Math.cos(TAU*n*(t-a)),s=Math.sin(TAU*t);
  if(g===0)return{y:-.012+s*.004,nx:0,hals:.05+s*.05,kopf:-.02+Math.sin(TAU*2*t)*.03,hy:Math.sin(TAU*t+1)*.09,schw:.06,sz:s*.16};
  if(g===1)return{y:-.05+c(2,.05)*.012,nx:c(2,.3)*.014,hals:.1+c(2,.12)*.075,kopf:-.04-c(2,.2)*.04,schw:.12,sz:s*.13,nz:c(1,.1)*.018};
  if(g===2)return{y:-.06+c(2,.94)*.042,nx:.005+c(2,.1)*.012,hals:.06+c(2,.1)*.03,kopf:-.05,schw:.4+c(2,.9)*.07,sz:s*.05,dk:c(2,.9)*.06};
  if(g===3)return{y:-.065+c(1,.09)*.06,nx:-c(1,.32)*.085,hals:.18+c(1,.84)*.13,kopf:-.14-c(1,.84)*.06,schw:.62+c(1,.1)*.14,dk:c(1,.05)*.12};
  return{y:-.075+c(1,.04)*.07,nx:.02-c(1,.35)*.09,hals:.46+c(1,.84)*.15,kopf:-.3-c(1,.84)*.07,schw:.95+c(1,.1)*.15,dk:c(1,.05)*.18}}
/* Weg eines Hufs: [vor/zurück, Höhe, Kippung] */
function hufWeg(g,i,t){if(!g)return[0,0,0];const G=GANG[g],vor=i%2===0,T=G.L*G.d,p=(((t-G.auf[i])%1)+1)%1,m=vor?[.03,.02,.02,.05,.08][g]:[-.02,0,0,.06,.1][g];
  if(p<G.d){const k=p/G.d;return[m+T*(.5-k),sstep(.72,1,k)*.05,sstep(.6,1,k)*.7-(1-sstep(0,.2,k))*.18]}
  const s=(p-G.d)/(1-G.d),v=-T*(1-G.d)/G.d*.32,s2=s*s,s3=s2*s,a=2*s3-3*s2+1;return[m-T/2*a+v*(s3-2*s2+s)+T/2*(1-a)+v*(s3-s2),.05*(1-sstep(0,.2,s))+G.hub[vor?0:1]*Math.pow(Math.sin(Math.PI*Math.pow(s,vor?.85:.75)),1.15),lerp(.7,-.18,sstep(.45,1,s))+Math.sin(Math.PI*s)*(vor?1:.75)]}
/* Schlüsselbilder: linear zwischen Stützstellen, weich in den Ecken */
const stuetz=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],u=sstep(a[0],b[0],t);return a.slice(1).map((v,j)=>lerp(v,b[j+1],u))};
const SPR={/* Sprung von 0 Absprung über .5 Scheitel bis 1 Landung */
  rumpf:[[0,-.02,-.34],[.3,.0,-.24],[.55,0,.0],[.82,0,.22],[1,-.03,.26]],               // y, nx
  kopf:[[0,-.1,.05],[.35,.42,-.3],[.6,.5,-.34],[1,.12,-.05]],                              // hals, kopf
  vor:[[0,.22,.5,1.1],[.3,.24,.62,1.7],[.55,.3,.56,1.5],[.8,.5,.34,.5],[1,.52,.05,-.15]],  // z, Höhe, Huf
  hin:[[0,-.5,.0,.8],[.25,-.72,.16,1.2],[.55,-.6,.5,1.5],[.8,-.28,.52,1.2],[1,.05,.36,.7]],
  reiter:[[0,.1,.5],[.35,.14,.42],[.6,.1,.18],[1,.05,-.1]]};                               // Gesäß hoch, Neigung
function pferdBild(P){const o=leer(),bq=qE(P.nx||0,0,P.nz||0),bi=bq.clone().invert(),bp=PRUH[0].clone().add(new V3(0,P.y||0,P.z||0));setzB(o,0,bq,bp,PRUH[0]);
  const kind=(b,par,pq,pp,r)=>{const q=pq.clone().multiply(r),w=PRUH[b].clone().sub(PRUH[par]).applyQuaternion(pq).add(pp);setzB(o,b,q,w,PRUH[b]);return[q,w]};
  const h=kind(1,0,bq,bp,qE(P.hals||0,P.hy||0,0));kind(2,1,h[0],h[1],qE(P.kopf||0,0,0));kind(3,0,bq,bp,qE(P.schw||0,0,P.sz||0));kind(16,0,bq,bp,qE(P.dk||0,0,0));
  const wi=(y,z)=>Math.atan2(-z,-y);
  PFB.forEach((b,i)=>{const[fz,fy,hu]=P.f[i],vor=i%2===0,A=PRUH[b],B=PRUH[b+1],F=PRUH[b+2],hz=fz*.3;
    /* Schulter und Becken wandern ein Stück mit */
    const H=A.clone().sub(PRUH[0]).applyQuaternion(bq).add(bp);H.z+=hz;const d=new V3(H.x,F.y+fy,A.z+fz).sub(H);d.x=0;d.applyQuaternion(bi);
    const uy=B.y-A.y,uz=B.z-A.z,ly=F.y-B.y,lz=F.z-B.z,L1=Math.hypot(uy,uz),L2=Math.hypot(ly,lz),D=clamp(Math.hypot(d.y,d.z),.3,(L1+L2)*.9985),td=wi(d.y,d.z),al=Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1)),be=Math.acos(clamp((L2*L2+D*D-L1*L1)/(2*L2*D),-1,1)),s=vor?-1:1;
    const r1=td+s*al-wi(uy,uz),r2=td-s*be-wi(ly,lz)-r1,r3=hu-(P.nx||0)-r1-r2;
    const q1=bq.clone().multiply(qE(r1,0,0));setzB(o,b,q1,H,A);const c=kind(b+1,b,q1,H,qE(r2,0,0));kind(b+2,b+1,c[0],c[1],qE(r3,0,0))});return o}
const reitBild=(P,lift,hr)=>{const nx=P.nx||0,y=.48*Math.cos(nx)+.02*Math.sin(nx),z=.48*Math.sin(nx)-.02*Math.cos(nx),b=-1-hr+lift*1.6,k=.95-lift*3;
  return unten({h:[0,.14+(P.y||0)*.75+y+lift,z+(P.z||0)],hr:[hr,0,(P.nz||0)*.5],L:[b,.8,k,.1],R:[b,-.8,k,.1],sf:-.95,sb:.4})};
/* wird am Ende von baueClips() aufgerufen */
function reitClips(){
  for(let g=0;g<5;g++){const n=g?24:32;clip(g?'pf_'+g:'pf_steh',n,t=>{const P=pferdRumpf(g,t);P.f=PFB.map((_,i)=>hufWeg(g,i,t));if(!g){/* ein Hinterbein entlastet */P.f[3]=[.05,.03,.45]}return pferdBild(P)});
    clip(g?'reit'+g:'reit',n,t=>{const P=pferdRumpf(g,t),c=(n,a)=>Math.cos(TAU*n*(t-a));
      const S=[[.0,0],[0,P.nx*.5],[.035+.04*c(1,.94),.13+.03*c(1,.94)],[.015+.015*c(1,.5),.1-P.nx*.5],[.085+.02*c(1,.5),.3-P.nx*.5]][g];return reitBild(P,S[0],S[1])})}
  const spr=t=>{const[y,nx]=stuetz(SPR.rumpf,t),[hals,kopf]=stuetz(SPR.kopf,t),v=stuetz(SPR.vor,t),h=stuetz(SPR.hin,t);return{y,nx,hals,kopf,schw:.9+Math.sin(t*3)*.3,dk:Math.sin(t*Math.PI)*.2,f:[v,h,[v[0]+.09,v[1]-.05,v[2]],[h[0]-.08,h[1]+.03,h[2]]]}};
  clip('pf_s',20,t=>pferdBild(spr(t)),0);clip('reitS',20,t=>{const[l,hr]=stuetz(SPR.reiter,t);return reitBild(spr(t),l,hr)},0);
  /* Aufsteigen von links: Fuß in den Bügel, hoch, Bein hinüber, hinsetzen. Rückwärts gelesen ist es das Absteigen */
  const S0={h:[0,-.03,0],hr:[.05,0,0],L:[-.05,.06,.12,0],R:[.05,-.06,.12,0],sf:-.05,sb:.05},S5={h:[0,.62,-.02],hr:[0,0,0],L:[-1,.8,.95,.1],R:[-1,-.8,.95,.1],sf:-.95,sb:.4};
  const K=[[0,S0],[.2,{h:[0,-.05,-.06],hr:[.14,-.25,0],L:[-1.35,.1,1.5,.1],R:[.12,-.08,.2,-.1],sf:-.8,sb:.15}],[.42,{h:[0,.36,-.06],hr:[.34,-.2,.05],L:[-.6,.12,.75,.1],R:[.25,-.2,.35,.5],sf:-.5,sb:.4}],[.6,{h:[0,.72,-.05],hr:[.5,-.1,.05],L:[-.45,.3,.3,.1],R:[.75,-1.05,.45,.5],sf:-.5,sb:.7}],[.8,{h:[0,.78,-.04],hr:[.28,0,0],L:[-.75,.5,.6,.1],R:[-.45,-1.05,.7,.3],sf:-.8,sb:.5}],[1,S5]];
  clip('auf',24,t=>unten(schl(K,t)),0);const sp=P=>({...P,hr:[P.hr[0],-P.hr[1],-P.hr[2]],L:[P.R[0],-P.R[1],P.R[2],P.R[3]],R:[P.L[0],-P.L[1],P.L[2],P.L[3]]}),K2=K.map(([t,P])=>[t,sp(P)]);
  clip('ab',24,t=>unten(schl(K,1-t)),0);clip('abR',24,t=>unten(schl(K2,1-t)),0);
  /* Arme: am Sattel festhalten, pfeifen */
  const H0={R:[-.27,.98,.14],W:[.05,.5,.8],L:[.25,1.05,.2],S:[.75,.1,.6],c:[.03,0,0],h:[0,0,0]};
  clip('auf_o',20,t=>oben(schl([[0,H0],[.22,{...H0,R:[-.2,1.42,.4],W:[.1,1,.1],Wu:[0,0,-1],L:[.2,1.42,.4],c:[.1,.1,0]}],[.55,{...H0,R:[-.2,1.18,.4],W:[.1,1,.1],Wu:[0,0,-1],L:[.2,1.18,.4],c:[.28,0,0],h:[-.25,0,0]}],[1,{...H0,R:[-.27,1.05,.2],L:[.18,1.12,.3]}]],t)),0);
  clip('pfiff',16,t=>oben({...H0,L:[.05,1.5,.2],Lp:[1,-.35,.1],S:[1,.2,.1],h:[-.14,.1+Math.sin(t*TAU)*.03,0],c:[-.05,0,0]}));
  CLIP.l_wacht=CLIP.l_senk;CLIP.l_geh=CLIP.l_steh}

/* ---------- Gangart wählen und mischen; für jedes Pferd im Spiel ---------- */
const GSTU=[[.1,.9],[2.3,3.4],[5.6,6.9],[8.8,11.2]],RQ=new THREE.Quaternion(),RV=new V3();
function gangNeu(){return{ph:Math.random(),ru:Math.random(),v:0,v0:0,ac:0,h0:null,om:0,nick:0,neig:0,hang:0,j:0,jt:0,land:0,a:'pf_steh',b:'pf_1',ta:0,tb:0,w:0,g:0,y:0,q:new THREE.Quaternion(),o:new V3(),lT:0}}
const REITN={pf_steh:'reit',pf_1:'reit1',pf_2:'reit2',pf_3:'reit3',pf_4:'reit4',pf_s:'reitS'};
function gang(u,dt,v=u.sp){const G=u.gk||(u.gk=gangNeu());if(!(dt>0))return G;if(G.h0===null)G.h0=u.h;const bike=u.A&&u.A.ross===2||u.bike;
  const om=clamp(wrap(u.h-G.h0)/dt,-4,4);G.h0=u.h;G.om=lerp(G.om,om,1-Math.exp(-dt*9));G.ac=lerp(G.ac,clamp((v-G.v0)/dt,-16,16),1-Math.exp(-dt*7));G.v0=v;G.v=lerp(G.v,v,1-Math.exp(-dt*10));
  const luft=u.onG===false,s=Math.abs(G.v),va=Math.max(s,Math.abs(G.om)*.75);
  /* Gewicht zwischen zwei benachbarten Gangarten */let g=0,w=0;for(let i=0;i<4;i++){const k=sstep(GSTU[i][0],GSTU[i][1],va);if(k>=1)g=i+1;else{w=k;break}}if(g===4)w=0;
  const La=GANG[Math.max(1,g)].L,Lb=GANG[Math.min(4,g+1)].L,L=lerp(La,Lb,g?w:0)*(1+Math.max(0,va-12.5)*.045),p0=G.ph;G.ru+=dt*.27;if(!luft)G.ph+=dt*va/L*(G.v<-.2?-1:1);
  /* Hufschläge im Takt der Gangart */if(!bike&&!luft&&va>.5&&(u===P1||u===PF)){const D=GANG[w>.5?Math.min(4,g+1):Math.max(1,g)],n=Math.floor(G.ph)-Math.floor(p0);for(let i=0;i<4;i++){const a=D.auf[i],k=Math.floor(G.ph-a)-Math.floor(p0-a);if(k&&!(i===3&&D===GANG[2])&&!(i===0&&D===GANG[2]&&0))SND.huf(u.p,va)}}
  G.j=clamp(G.j+(luft?dt*9:-dt*6),0,1);if(luft)G.jt=clamp(.5-(u.vy||0)/(2*Math.max(4,u.v0||7)),0,1);else G.jt=Math.min(1,G.jt+dt*2);G.land=Math.max(0,G.land-dt*3.2);
  const n=i=>i?'pf_'+i:'pf_steh',T=i=>i?G.ph:G.ru;let a=n(g),ta=T(g),b=n(Math.min(4,g+1)),tb=T(1),m=w;if(G.j>0){if(m>.5){a=b;ta=tb}b='pf_s';tb=G.jt;m=G.j}if(m>.5){[a,b]=[b,a];[ta,tb]=[tb,ta];m=1-m}G.a=a;G.b=b;G.ta=ta;G.tb=tb;G.w=m;G.g=g;
  G.y=(pferdRumpf(w>.5?Math.min(4,g+1):g,G.ph).y+.06)*(1-G.j);
  /* In die Kurve legen, am Hang neigen, beim Bremsen auf die Hinterhand setzen */
  if(!(u.lod>2)){let ha=0;if(!luft&&va>.3){const x=Math.sin(u.h)*.75,z=Math.cos(u.h)*.75,y=u.p.y+.35,f=cellAt(u.p.x,u.p.z)?floorAt:surfH,d=f(u.p.x+x,u.p.z+z,y)-f(u.p.x-x,u.p.z-z,y);ha=Math.abs(d)<1.3?-Math.atan2(d,1.5):0}else if(!luft)ha=G.hang;G.hang=lerp(G.hang,luft?0:ha,1-Math.exp(-dt*7));
    const ni=G.hang+(luft?0:clamp(G.ac<0?G.ac*.017:-G.ac*.007,-.2,0))+Math.sin(G.land*Math.PI)*.09,ne=-clamp(Math.atan(G.v*G.om/9.8)*(bike?.7:.34),-.29,.29);
    G.nick=lerp(G.nick,ni,1-Math.exp(-dt*10));G.neig=lerp(G.neig,ne,1-Math.exp(-dt*7))}
  else{G.nick=G.neig=0}
  G.q.copy(qE(G.nick,0,G.neig));if(G.q.w<0)G.q.set(-G.q.x,-G.q.y,-G.q.z,-G.q.w);G.o.set(0,.95,0).applyQuaternion(G.q);G.o.y-=.95;const c=Math.cos(u.h),k=Math.sin(u.h),ox=G.o.x,oz=G.o.z;G.o.set(ox*c+oz*k,G.o.y-Math.sin(G.land*Math.PI)*.1,-ox*k+oz*c);return G}
/* Pferd zeichnen, mit oder ohne Reiter */
function malRoss(u,sd,zu,sink=0){const G=u.gk||gang(u,0),bk=u.A&&u.A.ross===2||u.bike,b=u.b,q=b?(b.q.w<0?QN.set(-b.q.x,-b.q.y,-b.q.z,-b.q.w):b.q):G.q,x=u.p.x+(b?0:G.o.x),y=u.p.y+(b?0:G.o.y)-sink,z=u.p.z+(b?0:G.o.z);
  if(bk){const v=Math.abs(G.v);hPut('bike',u.lod,x,y,z,u.h,cf(v<.4?'bk_steh':v<4.5?'bk_geh':'bk_lauf',G.ru*1.4),0,sd,u.fl||0,q,u.gr,0,0,0,zu)}else hPut('pferd',u.lod,x,y,z,u.h,cf(G.a,G.ta),0,sd,u.fl||0,q,u.gr,cf(G.b,G.tb),0,G.w,zu);
  if(!u.A)return;const fu=cf(u.up,u.ut);hPut(u.typ,u.lod,x,y,z,u.h,cf(bk?'reit':REITN[G.a],bk?G.ru:G.ta),fu,sd,u.tarn>0?-2:u.fl,q,u.gr,cf(bk?'reit':REITN[G.b],bk?G.ru:G.tb),u.pu,2+Math.floor((bk?0:G.w)*255)+Math.min(.996,u.bl),zu)}

/* ---------- Der Held im Sattel ---------- */
const RT={x:0,y:0,lk:0,au:null};
function reite(u,dt,f,s,m,w,sp,up,ren){const v0=u.sp0||0,dw=wrap(w-u.h),v=Math.abs(v0),luft=!u.onG;let zi,om=0;const rueck=m&&f<-.35&&Math.abs(dw)>2.2,zielt=u.an||u.block||u.zielt>0||u.spann>0||ziel;
  if(u.presch>0)zi=sp;else if(!m)zi=0;else if(rueck)zi=v0>.5?0:-1.7*m;else zi=sp*m*(.38+.62*Math.max(0,Math.cos(dw)));
  /* Tempo: anziehen, ausrollen, hart durchparieren */const auf=u.presch>0?20:3.6+4.6*sstep(0,3.5,v0),ab=rueck?14:m?6:8.5;u.ax=lerp(u.ax||0,clamp((zi-v0)*5,-ab,auf),1-Math.exp(-dt*10));if(!luft)u.sp0=v0+u.ax*dt;if(!m&&!(u.presch>0)&&Math.abs(u.sp0)<.12)u.sp0=u.ax=0;
  /* Lenken: im Stand auf der Hinterhand, im Galopp in weiten Bögen */const M=lerp(2.7,1.5,Math.min(1,v/12));if(rueck)om=v0<.6?-s*.9:0;else if(m)om=clamp(dw*4,-M,M);else if(zielt&&v<2)om=clamp(wrap(AU.y-u.h)*3.4,-2,2);
  u.om=lerp(u.om||0,luft?0:om,1-Math.exp(-dt*(luft?1.5:7)));u.h=wrap(u.h+u.om*dt);u.vx=Math.sin(u.h)*u.sp0;u.vz=Math.cos(u.h)*u.sp0;
  /* Kamera schwenkt von allein hinter das Pferd, solange niemand selbst umsieht */
  if(RT.au===null||Math.abs(wrap(AU.y-RT.au))>1e-5)RT.lk=time;if(u===P1&&!himmel&&!GP.lock&&!zielt&&!rueck&&v>1.5){const k=clamp((time-RT.lk-.9)*1.6,0,1)*Math.min(1,v/5);AU.y=wrap(AU.y+clamp(wrap(u.h-AU.y)*1.7,-1.7,1.7)*k*dt)}RT.au=AU.y}
/* Boden unter dem Pferd: Mittel aus Vor- und Hinterhand, damit es nicht über jede Kante hüpft */
function rossBoden(u){const p=u.p,x=Math.sin(u.h)*.6,z=Math.cos(u.h)*.6,y=p.y+.12,m=floorAt(p.x,p.z,y),a=floorAt(p.x+x,p.z+z,y),b=floorAt(p.x-x,p.z-z,y);return Math.abs(a-b)<1.2&&Math.abs((a+b)/2-m)<.6?(a+b+m)/3:m}
const nativ=u=>ART[u.typ]&&ART[u.typ].ross||0;
/* Reittier: 1 Pferd, 2 Bike. Andere Spiele der Reihe ersetzen diese beiden */
let pfOrt=()=>phase,reitArt=u=>nativ(u)||1,pfHeld=()=>ICH,pfSchritt=(p,x,z)=>{p.x=clamp(x,-LIM,LIM);p.z=clamp(z,-LIM,LIM)};
function sattel(u,an){const A=u.A,W=u.fuss||(u.fuss=nativ(u)?{spd:5.8*A.spd/HELD[u.typ].spd,r:.38,h:1.9}:{spd:A.spd,r:A.r,h:A.h});if(!u.rit)u.rit={spd:nativ(u)?A.spd:12.5*A.spd/HELD[u.typ].spd};
  A.ross=an?nativ(u)||1:0;A.spd=u.D.spd=an?u.rit.spd:W.spd;u.D.r=an?.85:W.r;u.D.h=an?2.6:W.h;u.cy=an?1.55:1;u.D.jump=an?A.ross===2?6.4:7.9:7.4;u.presch=0;if(P1===u)koerper()}

/* ---------- Das Pferd ohne Reiter ---------- */
let PF=null;
const pfFrei=(x,z)=>Math.abs(x)<LIM-6&&Math.abs(z)<LIM-6&&!SP_[zell(x,z)]&&surfH(x,z)>WASSER+.05;
function strahlFrei(x,z,h,L){let d=0;const dx=Math.sin(h),dz=Math.cos(h);let h0=surfH(x,z);while(d<L){const X=x+dx*(d+1.4),Z=z+dz*(d+1.4);if(!pfFrei(X,Z))break;const h1=surfH(X,Z);if(Math.abs(h1-h0)>1.7)break;h0=h1;d+=1.4}return d}
function pferdNeu(u,x,z,h,sp){const g=u.gk&&u.A.ross?u.gk:gangNeu();return PF={p:new V3(x,surfH(x,z),z),h,sp,vx:0,vz:0,vy:0,onG:true,om:0,gk:g,sz:1,D:{r:.7,h:2.2},gr:u.gr,sd:u.sd,team:u.team,lod:0,fl:0,z:'kommt',t:0,fest:0,u,ph:pfOrt(),bike:reitArt(u)===2}}
function rufen(u){if(PF&&PF.z==='geht'&&PF.u===u&&PF.bike===(reitArt(u)===2)){PF.z='kommt';PF.t=PF.fest=0}else{
    if(u.p.y-surfH(u.p.x,u.p.z)>1.4||u.klet||!pfFrei(u.p.x,u.p.z)&&strahlFrei(u.p.x,u.p.z,AU.y+Math.PI,3)<1){toast('Hier kommt dein Pferd nicht hin',1.8);return}
    const hf=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect)+.1;let b=null,bs=-1e9;for(const d of[36,28,21,15,10])for(let i=0;i<18;i++){const a=AU.y+i/18*TAU,x=u.p.x+Math.sin(a)*d,z=u.p.z+Math.cos(a)*d;if(!pfFrei(x,z)||!pfFrei(x+1,z+1)||!pfFrei(x-1,z-1))continue;const s=(sichtF({x,z},u.p)?30:0)+d*.5+(Math.abs(wrap(a-AU.y))>hf?16:0)-Math.abs(Math.abs(wrap(a-AU.y))-hf-.3)*9+Math.random()*3-Math.abs(surfH(x,z)-u.p.y)*2;if(s>bs){bs=s;b=[x,z]}}
    if(!b){toast('Hier kommt dein Pferd nicht hin',1.8);return}pferdNeu(u,b[0],b[1],Math.atan2(u.p.x-b[0],u.p.z-b[1]),7)}
  u.pfeift=1.05;if(PF.bike){SND.ton(700,1100,.12,.06);later(.4,()=>SND.whoosh(null,0,200,700,.7,.3))}else{SND.pfiff();later(1.25,()=>{if(PF)SND.wiehern(PF.p)})}
  if(!RT.tipp){RT.tipp=1;hint(PF.bike?'Dein Bike kommt. Bleib kurz stehen oder lauf weiter, du steigst von allein auf.':'Dein Pferd kommt. Bleib kurz stehen oder lauf weiter, du steigst von allein auf.',4)}}
/* Die eine Taste: rufen, wegschicken, absteigen */
function pferdRuf(){const u=P1;if(!u||u!==pfHeld()||u.art!=='mann'||!u.alive||himmel||pausiert()||u.b||u.drin||u.klet||u.liegt>0||u.frz>0||u.steig||phase!=='kampf'&&phase!=='heim')return;SND.init();SND.click();if(u.A.ross)absteigen(u);else if(PF&&PF.z!=='geht')wegschicken();else rufen(u);pfKnopf()}
function wegschicken(){if(!PF)return;PF.z='geht';PF.t=0;PF.fest=0;let b=PF.h,bs=-1e9;for(let i=0;i<24;i++){const a=PF.h+i/24*TAU,l=strahlFrei(PF.p.x,PF.p.z,a,46),w=Math.atan2(PF.p.x-PF.u.p.x,PF.p.z-PF.u.p.z),s=l-Math.abs(wrap(a-PF.h))*3.5-Math.abs(wrap(a-w))*2;if(s>bs){bs=s;b=a}}PF.zh=b}
function aufsteigen(u){const q=PF,c=Math.cos(q.h),k=Math.sin(q.h),dx=u.p.x-q.p.x,dz=u.p.z-q.p.z;loslassen();u.an=null;u.steig={k:'auf',t:0,d:q.sp>3?.75:1.05,v:u.sp>3?Math.min(7,Math.max(q.sp,u.sp)):0,x:dx*c-dz*k,z:dx*k+dz*c,h:u.h};q.z='auf';u.schutz=Math.max(u.schutz,1.2);u.pfeift=0;u.onG=true;u.vy=0}
function absteigen(u){if(!u.onG)return;const c=Math.cos(u.h),k=Math.sin(u.h),ok=s=>{const x=u.p.x+c*s,z=u.p.z-k*s;return chunkAt(x,u.p.y+1.1,z,.3)<0&&Math.abs(floorAt(x,z,u.p.y+.3)-u.p.y)<.9},s=ok(1)||!ok(-1)?1:-1,v=Math.max(0,u.sp0||0),q=pferdNeu(u,u.p.x,u.p.z,u.h,v);q.p.y=u.p.y;q.gk=u.gk||q.gk;q.z='ab';loslassen();u.an=null;sattel(u,0);u.gk=null;u.sp0=0;u.steig={k:'ab',t:0,d:.82,s};u.bl=0;u.lo=s>0?'ab':'abR';u.up='auf_o';u.lt=u.ut=0;u.schutz=Math.max(u.schutz,.9);SND.schritt(u.p,0,1)}
function aufsitzen(u){const q=PF;u.steig=null;if(q){u.p.set(q.p.x,q.p.y,q.p.z);u.h=q.h}sattel(u,1);u.gk=q?q.gk:null;u.sp0=q?q.sp:0;u.om=0;u.ax=0;u.bl=0;PF=null;u.clip(null,u.A.st+'_steh');RT.lk=time-1;if(u.A.ross===1){SND.burst(u.p.x,u.p.z,{v:.12,f:700,t:.09,sub:90,r:900});if(Math.random()<.5)SND.wiehern(u.p)}rumble(.3,.3,90)}
/* Bewegung des Helden während des Steigens */
function steigen(u,dt){const s=u.steig,q=PF;if(!q){u.steig=null;return}s.t=Math.min(1,s.t+dt/s.d);const t=s.t,c=Math.cos(q.h),k=Math.sin(q.h),A=s.k==='auf';let x,z;
  if(A){const e=sstep(0,.24,t);x=lerp(s.x,.84,e);z=lerp(s.z,.02,e);x=lerp(x,.47,sstep(.26,.5,t));x=lerp(x,0,sstep(.5,.84,t));u.h=wrap(s.h+wrap(q.h-s.h)*sstep(0,.24,t));u.clip('auf','auf_o')}else{x=lerp(0,.47,sstep(.16,.5,t));x=lerp(x,1.04,sstep(.5,.85,t))*s.s;z=-.05*t;u.h=q.h;u.clip(s.s>0?'ab':'abR','auf_o')}
  u.lt=t;u.ut=A?t:1-t;u.p.set(q.p.x+x*c+z*k,lerp(u.p.y,q.p.y,A?1-Math.exp(-dt*14):1),q.p.z-x*k+z*c);u.vx=q.vx;u.vz=q.vz;u.sp=q.sp;u.onG=true;u.vy=0;
  if(t>=1){if(A)aufsitzen(u);else{u.steig=null;u.p.y=floorAt(u.p.x,u.p.z,u.p.y+.4);wandStoss(u,dt);u.clip('steh',u.A.st+'_steh');if(q.sp<2)SND.schritt(u.p,0,1);wegschicken()}}pfKnopf()}
/* ein Bild weiter */
function updPferd(dt){const u=pfHeld()||null;if(u&&u.steig&&(P1!==u||himmel||!u.alive||u.b)){/* unterbrochen */if(u.steig.k==='auf'&&u.alive&&!u.b)aufsitzen(u);else{const k=u.steig.k;u.steig=null;if(PF){if(k==='auf'&&u.alive){PF.z='kommt';PF.t=PF.nT=0}else wegschicken()}}}
  if((RT.kT=(RT.kT||0)-dt)<=0){RT.kT=.25;pfKnopf()}if(u&&u.pfeift>0)u.pfeift-=dt;if(u&&!u.A.ross){if(RT.au===null||Math.abs(wrap(AU.y-RT.au))>1e-5)RT.lk=time;RT.au=AU.y}const q=PF;if(!q)return;if(q.ph!==pfOrt()){PF=null;pfKnopf();return}if(q.u!==u||!u.alive){if(q.z!=='geht')wegschicken()}if(!(dt>0))return;const p=q.p;q.t+=dt;let zv=0,zh=q.h,ma=2.6,nah_=false;
  /* Wer still steht, schaut dem Pferd entgegen */if(q.z==='kommt'&&P1===u&&!himmel&&u.sp<.5&&!u.an&&!u.block&&q.t>.45&&time-RT.lk>.5){const a=wrap(Math.atan2(p.x-u.p.x,p.z-u.p.z)+.24-AU.y),d=p.distanceTo(u.p);if(d>5){RT.pan=lerp(RT.pan||0,clamp(a*2.2,-1.9,1.9),1-Math.exp(-dt*5));AU.y=wrap(AU.y+RT.pan*dt);RT.au=AU.y;dreh(u,Math.atan2(p.x-u.p.x,p.z-u.p.z),dt,3.5)}}else RT.pan=0;
  if(q.z==='kommt'){const lauf=u.sp>1.6,hh=lauf?Math.atan2(u.vx,u.vz):q.h,X=u.p.x-Math.cos(hh)*1.08+u.vx*.1,Z=u.p.z+Math.sin(hh)*1.08+u.vz*.1,dx=X-p.x,dz=Z-p.z,d=Math.hypot(dx,dz);
    if(d<3.4&&Math.abs(p.y-u.p.y)<1.6){nah_=true;q.nT=(q.nT||0)+dt;const v=Math.min(d*5.5,u.sp+5);if(d>.02){p.x+=dx/d*Math.min(d,v*dt);p.z+=dz/d*Math.min(d,v*dt)}q.sp=lerp(q.sp,lauf?u.sp:Math.min(v,d*2),1-Math.exp(-dt*7));/* dreht neben dem Helden in seine Richtung ein */const zi=d>1.6&&q.nT<.5?Math.atan2(dx,dz):lauf?hh:AU.y;q.om=lerp(q.om,clamp(wrap(zi-q.h)*4,-3.2,3.2),1-Math.exp(-dt*8));q.h=wrap(q.h+q.om*dt);
      if((d<.4&&(lauf||Math.abs(wrap(AU.y-q.h))<.45)||q.nT>1.7&&d<1.3)&&P1===u&&!himmel&&u.onG&&!u.an&&!u.b&&!u.block&&!(u.spann>0)&&!(u.zielt>0)&&!u.klet&&!u.drin&&!(u.liegt>0)&&!(u.frz>0)&&!u.steig&&u.alive&&!HS.some(h=>h))aufsteigen(u)}
    else{q.nT=0;zh=Math.atan2(dx,dz);zv=Math.min(14.5,Math.sqrt(17*Math.max(0,d-1.6))+u.sp);ma=d<9?3.6:2.6;zv*=.45+.55*Math.max(0,Math.cos(wrap(zh-q.h)));if(q.t>11)q.geist=1;if(q.t>16&&d>4){PF=null;pfKnopf();toast('Dein Pferd findet keinen Weg',1.8);return}}}
  else if(q.z==='geht'){zh=q.zh;zv=q.t<.45?0:Math.min(12.5,1.5+(q.t-.45)*6);const d=p.distanceTo(cam.position);RV.copy(p).project(cam);const zu=RV.z<1&&Math.abs(RV.x)<1.1&&Math.abs(RV.y)<1.2;if(d>62||q.t>2.2&&!zu&&d>12||q.t>13){PF=null;pfKnopf();return}}
  else/* Reiter steigt gerade */zv=q.z==='auf'&&u.steig?u.steig.v:0;
  if(!nah_){if(q.z==='kommt'||q.z==='geht'){/* Hindernissen ausweichen */if((q.wT=(q.wT||0)-dt)<=0){q.wT=.18;q.aw=0;if(!q.geist){const L=q.z==='geht'?9:Math.min(9,Math.hypot(u.p.x-p.x,u.p.z-p.z));if(strahlFrei(p.x,p.z,zh,L)<L-1.5){let b=0,bs=-1;for(const a of[.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2]){const l=strahlFrei(p.x,p.z,zh+a,9)-Math.abs(a)*1.6-Math.abs(a-(q.al||0))*.8;if(l>bs){bs=l;b=a}}q.aw=b}}q.al=q.aw}zh+=q.aw||0;if(q.aw)zv=Math.min(zv,6.5)}
    const auf=q.sp<3?5:9;q.sp+=clamp(zv-q.sp,-(q.z==='ab'?6:11)*dt,auf*dt);const M=lerp(ma,1.7,Math.min(1,q.sp/12));q.om=lerp(q.om,q.sp>.3||zv>.3?clamp(wrap(zh-q.h)*4,-M,M):0,1-Math.exp(-dt*7));q.h=wrap(q.h+q.om*dt);q.vx=Math.sin(q.h)*q.sp;q.vz=Math.cos(q.h)*q.sp;const x=p.x,z=p.z;pfSchritt(p,x+q.vx*dt,z+q.vz*dt,q.geist);if(!q.geist){wandStoss(q,dt);if(q.sp>1&&Math.hypot(p.x-x,p.z-z)<q.sp*dt*.35){q.fest+=dt;if(q.fest>1.1)q.geist=1}else q.fest=Math.max(0,q.fest-dt)}}
  else{q.vx=Math.sin(q.h)*q.sp;q.vz=Math.cos(q.h)*q.sp}
  p.y=lerp(p.y,rossBoden(q),1-Math.exp(-dt*11));
  nah(p.x,p.z,1.3,o=>{if(o===u||o.art!=='mann'||!o.alive||o.b||o.posten||o.klet||o.wehr)return;const dx=o.p.x-p.x,dz=o.p.z-p.z,l=Math.hypot(dx,dz),r=.75+o.D.r;if(l<r&&l>.01&&Math.abs(o.p.y-p.y)<1.6){const k=(r-l)/l*Math.min(1,dt*10);o.p.x+=dx*k;o.p.z+=dz*k}});
  rossStaub(q,dt);gang(q,dt)}
function rossStaub(u,dt){if(u.onG===false||u.sp<4)return;u.st_=(u.st_||0)+u.sp*dt;if(u.st_>2.2){u.st_=0;if(!(u.A&&u.A.ross===2||u.bike))part(u.p.x-Math.sin(u.h)*.6,u.p.y+.15,u.p.z-Math.cos(u.h)*.6,{c:PCOL.dust,s0:.3,s1:1.2+u.sp*.03,l:1,a:.12+u.sp*.008,v:[R(-1,1),R(.4,1.2),R(-1,1)],d:1.4})}}
function malPferd(){const q=PF;if(!q)return;FS.center.set(q.p.x,q.p.y+1,q.p.z);FS.radius=5;if(!FR.intersectsSphere(FS))return;malRoss(q,q.sd+q.team,0)}
SND.huf=function(p,v){this.burst(p.x,p.z,{v:v<3?.09:v<7?.13:.16,f:R(430,620),t:.1,sub:R(66,84),r:900})};

/* ---------- Knopf: bPf in Burgherr und Heldenhalle, bRo in Crownless ---------- */
const PFB_=$('bPf')||$('bRo');
function pfKnopf(){const b=PFB_,u=P1;if(!u||!b)return;b.classList.toggle('on',!!(u.A&&u.A.ross)||!!u.steig&&u.steig.k==='auf');b.classList.toggle('ruft',!!PF&&PF.z==='kommt');const n=u.A&&u.art==='mann'&&reitArt(u)===2?'Bike':'Pferd',t=u.A&&u.A.ross?'Absteigen':PF&&PF.z==='kommt'?n+' wegschicken':n+' rufen';if(b.getAttribute('aria-label')!==t)b.setAttribute('aria-label',t)}
if($('bPf')){$('bPf').addEventListener('pointerdown',e=>{e.preventDefault();pferdRuf()});addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat)pferdRuf()})}
