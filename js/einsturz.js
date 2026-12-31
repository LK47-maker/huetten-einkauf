/* ========== Einsturz wie in Voxel-Magie Stadt ==========
   Vorher fiel jedes Bruchstück für sich herunter. Jetzt prüft die Statik jede Höhe eines Bauwerks: Wie viel trägt dort noch, und wo liegt der
   Schwerpunkt von allem darüber? Gibt ein Stockwerk nach, kippt der Teil darüber am Stück über die Kante oder sackt in sich zusammen, reißt mit,
   was im Weg steht, und zerlegt sich erst beim Aufschlag. Bruchstück-Zustand 5 = hängt an einem fallenden Teil. */
const FALLT=[];                                  // fallende Teile
const EST={g:12,max:2600,n:0,netz:false};        // Fallbeschleunigung, höchstens so viele Bruchstücke gleichzeitig, davon belegt
{
const HOEHE=1,GLASIG=i=>C.mat[i]===M.GLAS||C.mat[i]===M.FASSADE||C.mat[i]===M.LAMPE;
const wx0=(b,i)=>b.x+C.lx[i]*b.c+C.lz[i]*b.s,wz0=(b,i)=>b.z-C.lx[i]*b.s+C.lz[i]*b.c;
const yFuss=i=>C.tp[i*3+1]-2*C.hy[i];            // Unterkante, wie gebaut
const QA=new THREE.Quaternion(),QB=new THREE.Quaternion(),VA_=new V3(),VB_=new V3(),VC_=new V3();
const nahK=(x,z,r=30)=>1/(1+Math.hypot(cam.position.x-x,cam.position.z-z)/r);
const zeigt=(x,z)=>(cam.position.x-x)**2+(cam.position.z-z)**2<140*140;

/* ---------- Loslösen: merkt sich, wo zuletzt getroffen wurde. Dorthin fällt das Haus ---------- */
{const alt=detach;detach=function(i,vx,vy,vz,sp=1){const s=C.st[i],b=BL[C.b[i]];if(s===5){C.st[i]=2;EST.n--;alt(i,vx,vy,vz,sp);return}
  if(s===0&&b){const k=b.tz===undefined?1:.35;b.tx=k===1?C.x[i]:lerp(b.tx,C.x[i],k);b.tz=k===1?C.z[i]:lerp(b.tz,C.z[i],k);if(!EST.netz){b.eigen=1;b.von=CT}}
  alt(i,vx,vy,vz,sp)}}
/* Was die Mitspieler melden, bricht hier nur nach. Ob das Haus kippt, entscheidet das Gerät, von dem der Treffer kam */
{const alt=mauerTakt;mauerTakt=function(dt){EST.netz=true;try{alt(dt)}finally{EST.netz=false}}}

/* ---------- Bauwerk einmal vermessen ---------- */
function mess(b){const n=b.last-b.first;let H=0;for(let i=b.first;i<b.last;i++)H=Math.max(H,yFuss(i)+2*C.hy[i]-b.y0);const E=Math.max(1,Math.ceil(H/HOEHE)),t=new Float32Array(E);
  /* Teile, die beim Bau schon frei hingen (Fahnen, Zierat), galten als Boden. Sie hängen jetzt am nächsten Nachbarn */const F=[];
  for(let i=b.first;i<b.last;i++){if(C.gr[i]&&yFuss(i)>b.y0+1.3)F.push(i);const w=kraft(i);for(let e=0;e<E;e++)if(durch(b,i,e))t[e]+=w}
  if(F.length){const Fs=new Set(F);for(const i of F){let bj=-1,bd=1e9;for(let j=b.first;j<b.last;j++){if(Fs.has(j)&&(j>=i))continue;const d=Math.max(0,Math.abs(C.lx[i]-C.lx[j])-C.hx[i]-C.hx[j])+Math.max(0,Math.abs(C.lz[i]-C.lz[j])-C.hz[i]-C.hz[j])+Math.max(0,Math.abs(yFuss(i)+C.hy[i]-yFuss(j)-C.hy[j])-C.hy[i]-C.hy[j]);if(d<bd){bd=d;bj=j}}
    if(bj>=0&&bd<3){C.gr[i]=0;C.nb[i].push(bj);C.nb[bj].push(i)}}}
  b.est={E,t,n}}
/* tragender Querschnitt eines Bruchstücks (Würfel je Lage). Glas trägt fast nichts */
const kraft=i=>(C.n[i]||1)/Math.max(1,C.hy[i]*4)*(GLASIG(i)?.12:1);
const durch=(b,i,e)=>{const y=b.y0+(e+.5)*HOEHE,u=yFuss(i);return u<y&&u+2*C.hy[i]>y};

/* ---------- Statik ---------- */
const alteStatik=statik;
statik=function(b){if(OW.gruft)return alteStatik(b);if(KO.q.length){b.dirty=.15;return}if(b.last<=b.first)return;if(!b.est||b.est.n!==b.last-b.first)mess(b);
  const a0=b.first,n=b.last-a0,da=new Uint8Array(n),Q=[];let leb=0;for(let k=0;k<n;k++){if(C.st[a0+k]!==0)continue;leb++;if(C.gr[a0+k]){da[k]=1;Q.push(a0+k)}}if(!leb)return;
  const flut=h=>{for(;h<Q.length;h++)for(const j of C.nb[Q[h]])if(C.st[j]===0&&!da[j-a0]){da[j-a0]=1;Q.push(j)}};flut(0);
  const eig=b.eigen||!MP();b.eigen=0;
  /* Ohne Verbindung zum Boden: jedes zusammenhängende Stück fällt am Stück */
  if(Q.length<leb)for(let k=0;k<n;k++){if(da[k]||C.st[a0+k]!==0)continue;const h=Q.length;da[k]=1;Q.push(a0+k);flut(h);loese(b,Q.slice(h),null,eig)}
  if(!b.zaun&&leb>10&&eig)standfest(b);
  /* Lose Zacken am Lochrand bröckeln nach */const s=support(b);let m=0;for(let i=a0;i<b.last&&m<14;i++){if(C.st[i]!==0||C.del[i]||C.gr[i]||s[i-a0]<C.lim[i]+1)continue;let q=0,u=0;for(const j of C.nb[i])if(C.st[j]===0&&!GLASIG(j)){q++;if(C.y[j]<C.y[i]-.3)u++}if(q<3&&!u||GLASIG(i)&&q<2){C.del[i]=R(.2,1.6);LAG.push(i);m++}}};
function standfest(b){const{E,t}=b.est,c=new Float32Array(E),sx=new Float64Array(E),sz=new Float64Array(E),x0=new Float32Array(E).fill(1e9),x1=new Float32Array(E).fill(-1e9),z0=new Float32Array(E).fill(1e9),z1=new Float32Array(E).fill(-1e9),L=[];
  for(let i=b.first;i<b.last;i++){if(C.st[i]!==0)continue;L.push(i);const w=kraft(i),hx=Math.abs(b.c)*C.hx[i]+Math.abs(b.s)*C.hz[i],hz=Math.abs(b.s)*C.hx[i]+Math.abs(b.c)*C.hz[i],a=Math.max(0,Math.floor((yFuss(i)-b.y0)/HOEHE)-1);for(let e=a;e<E;e++){if(!durch(b,i,e)){if(b.y0+(e+.5)*HOEHE>yFuss(i)+2*C.hy[i])break;continue}c[e]+=w;sx[e]+=w*C.x[i];sz[e]+=w*C.z[i];if(GLASIG(i))continue;x0[e]=Math.min(x0[e],C.x[i]-hx);x1[e]=Math.max(x1[e],C.x[i]+hx);z0[e]=Math.min(z0[e],C.z[i]-hz);z1[e]=Math.max(z1[e],C.z[i]+hz)}}
  L.sort((p,q)=>C.y[q]-C.y[p]);let m=0,mx=0,mz=0,k=0,cut=-1,dx=0,dz=0;
  for(let e=E-1;e>=0;e--){const y=b.y0+(e+.5)*HOEHE;while(k<L.length&&C.y[L[k]]>y){const i=L[k++],w=C.n[i]||1;m+=w;mx+=w*C.x[i];mz+=w*C.z[i]}
    if(m<90||t[e]<3||!(c[e]>0))continue;const r=c[e]/t[e];if(r>.85)continue;const qx=sx[e]/c[e],qz=sz[e]/c[e],cx=mx/m,cz=mz/m,hx=Math.max(.5,(x1[e]-x0[e])/2),hz=Math.max(.5,(z1[e]-z0[e])/2),ab=Math.hypot((cx-qx)/hx,(cz-qz)/hz),aus=cx<x0[e]-.2||cx>x1[e]+.2||cz<z0[e]-.2||cz>z1[e]+.2;
    if(aus&&r<.75||r<.22||ab>.55&&r<.5||ab>.85&&r<.64){cut=e;dx=cx-qx;dz=cz-qz}}
  if(cut<0)return;let l=Math.hypot(dx,dz);if(l<.18){dx=(b.tx??b.x+R(-1,1))-b.x;dz=(b.tz??b.z+R(-1,1))-b.z;l=Math.hypot(dx,dz)||1}dx/=l;dz/=l;
  const y=b.y0+(cut+.5)*HOEHE,O=[];let best=-1e9;for(const i of L){if(C.y[i]>y){O.push(i);continue}if(!durch(b,i,cut)||GLASIG(i))continue;const w=C.x[i]*dx+C.z[i]*dz;if(w>best)best=w}if(O.length<5)return;
  if(best<-1e8)best=b.x*dx+b.z*dz;let px=0,pz=0,pn=0,py=0;for(const i of L)if(C.y[i]<=y&&durch(b,i,cut)&&!GLASIG(i)&&C.x[i]*dx+C.z[i]*dz>best-.8){px+=C.x[i];pz+=C.z[i];py=Math.max(py,C.y[i]+C.hy[i]);pn++}
  if(!pn){px=b.x;pz=b.z;pn=1;py=y}loese(b,O,{x:px/pn+dx*.9,y:py,z:pz/pn+dz*.9,dx,dz},true)}

/* ---------- Ein Teil löst sich ---------- */
function loese(b,L,kipp,eig){const fest=L.filter(i=>!GLASIG(i));
  if(fest.length<2&&!kipp||EST.n+L.length>EST.max){for(const i of L)if(!C.del[i]){C.del[i]=.02+Math.random()*(kipp?.9:.3);LAG.push(i)}return}
  const m=masse(L);let art='frei';const breit=Math.max(m.x1-m.x0,m.z1-m.z0)>m.y1-m.y0;if((kipp&&breit)||(!kipp&&breit&&m.n>=450&&m.y0<b.y0+7))art='sack';else if(kipp)art='kipp';
  let dx,dz;if(kipp){dx=kipp.dx;dz=kipp.dz}else{dx=(b.tx??m.x+R(-1,1))-m.x;dz=(b.tz??m.z+R(-1,1))-m.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}
  const w=art==='kipp'?.035:art==='sack'?R(.03,.08)*(Math.random()<.5?-1:1):R(.15,.5)*(m.n>300?1:2),P=kipp||{x:m.x,y:m.y,z:m.z};
  starte(b,L,art,P,dx,dz,w,eig,b.von);
  if(eig&&MP()&&L[L.length-1]<KO.fest&&platz()===KO.bereit){NETZ.sende('kp',[platz(),KO.fest,b.id,packen(L.slice()),art[0],Math.round((P.x+X0())*100),Math.round(P.y*100),Math.round((P.z+Z0())*100),Math.round(dx*1000),Math.round(dz*1000),Math.round(w*1000)]);bT=0}}
function masse(L){const m={n:0,x:0,y:0,z:0,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};for(const i of L){const w=C.n[i]||1,b=BL[C.b[i]],hx=Math.abs(b.c)*C.hx[i]+Math.abs(b.s)*C.hz[i],hz=Math.abs(b.s)*C.hx[i]+Math.abs(b.c)*C.hz[i];m.n+=w;m.x+=w*C.x[i];m.y+=w*C.y[i];m.z+=w*C.z[i];m.x0=Math.min(m.x0,C.x[i]-hx);m.x1=Math.max(m.x1,C.x[i]+hx);m.y0=Math.min(m.y0,C.y[i]-C.hy[i]);m.y1=Math.max(m.y1,C.y[i]+C.hy[i]);m.z0=Math.min(m.z0,C.z[i]-hz);m.z1=Math.max(m.z1,C.z[i]+hz)}m.x/=m.n;m.y/=m.n;m.z/=m.n;return m}
function starte(b,L,art,P,dx,dz,w,eig,von){const m=masse(L),g={b,L,art,eig,ct:von||CT0,n0:L.length,m:m.n,hoch:m.y1-m.y0,p:new V3(m.x,m.y,m.z),q:new THREE.Quaternion(),v:new V3(),ax:new V3(dz,0,-dx),w,th:0,t:0,k:0,ton:0,dx,dz,rel:new Float32Array(L.length*3)};
  L.forEach((i,k)=>{g.rel[k*3]=C.x[i]-m.x;g.rel[k*3+1]=C.y[i]-m.y;g.rel[k*3+2]=C.z[i]-m.z;C.st[i]=5;C.del[i]=0;if(!b.zaun)lostC++;wrC(i)});EST.n+=L.length;b.dirty=b.dirty||.12;
  if(art==='kipp'){g.piv=new V3(P.x,P.y,P.z);g.arm=g.p.clone().sub(g.piv);g.Lc=Math.max(2.5,g.arm.length())}if(art==='sack'){g.v.y=-.4;const a=R(0,TAU);g.ax.set(Math.sin(a),0,Math.cos(a))}
  /* Weit fallende Teile sollen nicht am Bildrand verschwinden */if(b.geo&&b.geo.boundingSphere)b.geo.boundingSphere.radius=Math.max(b.geo.boundingSphere.radius,b.r+g.hoch*1.4+12);
  FALLT.push(g);if(m.n>200&&zeigt(m.x,m.z)){SND.rumble(m.x,m.z,Math.min(1,.3+m.n/4000));SND.crack(P.x,P.z);shake+=Math.min(.3,m.n/9000)*nahK(m.x,m.z);staubRand(g,m,Math.min(14,4+m.n/200))}return g}
function staubRand(g,m,n){for(let i=0;i<n;i++){const e=Math.random()<.5,u=Math.random(),x=e?(Math.random()<.5?m.x0:m.x1):lerp(m.x0,m.x1,u),z=e?lerp(m.z0,m.z1,u):Math.random()<.5?m.z0:m.z1;puff(x,m.y0+R(-.4,.5),z,'mauer',R(1.3,2.6),[(x-m.x)*.25+R(-.5,.5),R(-.2,.8),(z-m.z)*.25+R(-.5,.5)])}}

/* ---------- Bewegung ---------- */
/* Tempo eines Punkts im fallenden Teil */
function tempo(g,x,y,z,o){VA_.set(x,y,z).sub(g.art==='kipp'?g.piv:g.p);o.crossVectors(g.ax,VA_).multiplyScalar(g.w);if(g.art!=='kipp')o.add(g.v);return o}
function ab(g,i,k=1){tempo(g,C.x[i],C.y[i],C.z[i],VB_);const x=C.x[i]-g.p.x,z=C.z[i]-g.p.z,l=Math.hypot(x,z)||1,s=R(.4,3.2)*k;detach(i,VB_.x*.45+x/l*s,Math.min(0,VB_.y)*.25+R(.6,3.4)*k,VB_.z*.45+z/l*s,1.1)}
function weg_(g,k){g.L[k]=g.L[g.L.length-1];const e=(g.L.length-1)*3;g.rel[k*3]=g.rel[e];g.rel[k*3+1]=g.rel[e+1];g.rel[k*3+2]=g.rel[e+2];g.L.pop()}
function takt(g,dt){const L=g.L;g.t+=dt;
  if(g.art==='kipp'){g.w+=1.15*EST.g/g.Lc*(Math.sin(g.th)+.05)*dt;g.th+=g.w*dt;g.q.setFromAxisAngle(g.ax,g.th);g.p.copy(g.arm).applyQuaternion(g.q).add(g.piv);
    if(Math.random()<dt*14&&zeigt(g.piv.x,g.piv.z)){const x=g.piv.x+R(-1.5,1.5),z=g.piv.z+R(-1.5,1.5);puff(x,g.piv.y,z,'mauer',R(1,2));if(L.length)splitter(pick(L),0,-1,0);rock(x,g.piv.y,z,R(-2,2),R(0,2),R(-2,2),R(.14,.3),MATF[C.mat[L[0]]])}}
  else{g.v.y-=EST.g*dt;g.p.addScaledVector(g.v,dt);QA.setFromAxisAngle(g.ax,g.w*dt);g.q.premultiply(QA);if(g.art==='sack')g.w*=Math.exp(-dt*.9);else g.w*=1+dt*.7}
  if(g.t>g.ton&&g.m>200){g.ton=g.t+.5;if(zeigt(g.p.x,g.p.z)){SND.rumble(g.p.x,g.p.z,.18);shake+=.05*nahK(g.p.x,g.p.z,20)}}
  const schritt=Math.max(1,Math.ceil(L.length/90));g.k=(g.k+1)%schritt;let boden=0,oben=0,tr=0;
  for(let k=L.length-1;k>=0;k--){const i=L[k];if(C.st[i]!==5){weg_(g,k);continue}
    VC_.set(g.rel[k*3],g.rel[k*3+1],g.rel[k*3+2]);const hoch=VC_.y;VC_.applyQuaternion(g.q);const x=C.x[i]=VC_.x+g.p.x,y=C.y[i]=VC_.y+g.p.y,z=C.z[i]=VC_.z+g.p.z,q=i*4;C.q[q]=g.q.x;C.q[q+1]=g.q.y;C.q[q+2]=g.q.z;C.q[q+3]=g.q.w;
    const r=Math.min(C.hx[i],C.hy[i],C.hz[i]);if(y-r*.7<groundH(x,z)){boden++;if(hoch>g.hoch*.12)oben++;if(g.art!=='frei'){ab(g,i,.8);weg_(g,k);wrC(i);continue}}
    /* Mitreißen, was im Weg steht */
    else if(g.eig&&k%schritt===g.k&&tr<9){const h=chunkAt(x,y,z,.15);if(h>=0&&!(C.b[h]===g.b.id&&g.art==='kipp')&&!gesperrt(x,y,z)){const B=BL[C.b[h]];if(!(B.art==='rufturm')){tempo(g,x,y,z,VB_);const hart=C.mat[h]===M.QUADER||C.mat[h]===M.EISEN;C.hp[h]-=hart?45:120;tr++;
      if(C.hp[h]<=0){mit(g.ct,()=>detach(h,VB_.x*.35+R(-2,2),R(.5,3),VB_.z*.35+R(-2,2),1.1));if(!GLASIG(h)&&zeigt(x,z))splitter(h,VB_.x*.3,R(1,4),VB_.z*.3)}
      if(!GLASIG(h)&&Math.random()<(g.art==='sack'?.5:.3)){ab(g,i);weg_(g,k);if(Math.random()<.5)puff(x,y,z,'mauer',R(1.4,2.8));wrC(i);continue}}}}
    wrC(i)}
  if(tr){if(g.art==='kipp')g.w=Math.max(.3,g.w*Math.pow(.96,tr));else if(g.art==='sack')g.v.y=Math.max(g.v.y*Math.exp(-dt*tr*.9),-8);else g.v.multiplyScalar(Math.pow(.95,tr));shake+=Math.min(.16,tr*.016)*nahK(g.p.x,g.p.z)}
  if(boden&&g.art==='sack'){g.v.y=Math.max(g.v.y*Math.exp(-dt*Math.min(boden,14)*.5),-9);if(zeigt(g.p.x,g.p.z)){shake+=Math.min(.12,boden*.012)*nahK(g.p.x,g.p.z);for(let q=0;q<Math.min(3,boden);q++){const a=R(0,TAU),r=g.b.r*R(.5,.9);puff(g.p.x+Math.sin(a)*r,groundH(g.p.x,g.p.z)+R(.2,1),g.p.z+Math.cos(a)*r,'mauer',R(2,3.6),[Math.sin(a)*R(1,4),R(.2,1),Math.cos(a)*R(1,4)])}}}
  if(!L.length)return false;
  if(g.art==='frei'?boden:g.art==='kipp'?oben>Math.max(1,g.n0*.04)||g.th>1.5:L.length<g.n0*.18||g.t>9||g.v.y>-.15&&g.t>.8){zerlegen(g);return false}
  if(g.t>12){zerlegen(g);return false}return true}
/* Aufschlag: alles bricht auseinander, Staub, Trümmer, Nachbarn bröckeln */
function zerlegen(g){const L=g.L.filter(i=>C.st[i]===5),n=L.length;g.L=[];if(!n)return;const pts=[];let nk=0;for(let k=0;k<n;k++){const i=L[k];if(k%3===0)pts.push(C.x[i],C.y[i],C.z[i]);const S=k%Math.max(1,Math.ceil(n/26))===0&&!GLASIG(i);if(S&&zeigt(C.x[i],C.z[i]))splitter(i,R(-3,3),R(1,5),R(-3,3));ab(g,i,1.15);wrC(i)}
  const x=g.p.x,z=g.p.z,k=Math.min(1,.25+g.m/5000),nz=nahK(x,z,28);
  if(zeigt(x,z)){const N=Math.min(S.q==='niedrig'?14:34,3+g.m/90),P=pts.length/3;for(let q=0;q<N;q++){const p=(Math.random()*P|0)*3,a=R(0,TAU),v=R(.6,3.4)*(.5+k);puff(pts[p]+R(-1,1),groundH(pts[p],pts[p+2])+R(.3,2),pts[p+2]+R(-1,1),q%4?'mauer':'dust',R(1.8,3.8)*(.6+k*.6),[Math.sin(a)*v,R(.3,1.5),Math.cos(a)*v])}
    SND.rumble(x,z,k);if(g.m>700)SND.boom(x,z,.5*k);shake+=k*.8*nz}
  if(g.eig&&g.m>250)mit(g.ct,()=>{const H=new Set(),P=pts.length/3,st=Math.max(1,P/10|0);
    /* Wer aus der Gegnermannschaft darunter steht, wird getroffen */for(let q=0;q<P;q+=st){VB_.set(pts[q*3],pts[q*3+1],pts[q*3+2]);const p=VB_.clone();p.y=groundH(p.x,p.z)+1;targets(p,2.6,o=>{if(H.has(o)||o.nr!==undefined&&!o.gid)return;H.add(o);hurt(o,30+70*k)})}
    for(let q=0;q<Math.min(3,1+g.m/1500);q++){const p=(Math.random()*P|0)*3;blast(pts[p],groundH(pts[p],pts[p+2])+1.5,pts[p+2],2.4,30,.5)}})}
{const alt=updChunks;updChunks=function(dt){for(let k=FALLT.length-1;k>=0;k--){const g=FALLT[k];if(BL[g.b.id]!==g.b){FALLT.splice(k,1);continue}if(takt(g,dt)===false){const q=FALLT.indexOf(g);if(q>=0)FALLT.splice(q,1)}}if(!FALLT.length)EST.n=0;alt(dt)}}
{const alt=leere;leere=function(...r){FALLT.length=0;EST.n=0;return alt(...r)}}

/* ---------- Mitspieler: dasselbe Teil fällt auf allen Geräten gleich ---------- */
NETZ.hoer.kp=(p,a)=>{if(a[0]!==platz()||a[0]!==KO.bereit||a[1]!==KO.fest||typeof a[3]!=='string'||!zahlOk(a[2],a[5],a[6],a[7],a[8],a[9],a[10]))return;const b=BL[a[2]],art={f:'frei',k:'kipp',s:'sack'}[a[4]];if(!b||!art)return;const L=[];for(const i of entpacken(a[3]))if(i>=b.first&&i<b.last&&C.st[i]===0)L.push(i);if(!L.length)return;
  if(EST.n+L.length>EST.max){for(const i of L)if(!C.del[i]){C.del[i]=R(.02,.9);LAG.push(i)}return}const l=Math.hypot(a[8],a[9])||1;starte(b,L,art,{x:a[5]/100-X0(),y:a[6]/100,z:a[7]/100-Z0()},a[8]/l,a[9]/l,clamp(a[10]/1000,-1,1),false,null)};
}
