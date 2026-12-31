/* ========== Flüssig bleiben: Alles, was beim Laufen nachgebaut wird, läuft in kleinen Häppchen je Bild ==========
   Vorher baute das Spiel ganze Bodenkacheln, Berge und Häuser in einem Bild, auf dem Handy stand es dann kurz. */
const HAPPEN=3;                                    // so viele Millisekunden je Bild und Aufgabe
/* ---------- Boden ---------- */
function* maskeG(tx,tz){const x0=tx*TC,z0=tz*TC,Y=YARDS.filter(q=>q.x+q.r+5>x0&&q.x-q.r-5<x0+TC&&q.z+q.r+5>z0&&q.z-q.r-5<z0+TC),LA=LAMPEN.filter(([x,z])=>x>x0-9&&x<x0+TC+9&&z>z0-9&&z<z0+TC+9),S=sekBei(x0+20,z0+20);
  /* nur die Wege in der Nähe prüfen */let s=S;if(!OW.gruft&&S.wege&&S.wege.length>6){const cx=x0+20-(S.i-OW.i)*SG,cz=z0+20-(S.j-OW.j)*SG;s=Object.create(S);s.wege=S.wege.filter(([a,b])=>segD(cx,cz,a,b)<44);s.nah_=S.typ==='S'?strNah(S,cx,cz,44):null}
  const M=[0,0,0,0];for(let b=0;b<TC;b++){const J=rI(z0+b+HW)*HN,z=z0+b+.5;for(let a=0;a<TC;a++){const x=x0+a+.5,k=(J+rI(x0+a+HW))*4;maskeBei(s,x,z,M);let y=M[1],w=M[2];if(!(S.typ==='S'&&M[3])&&(S.ring&&S.ring.f.land||M[0]<.3)){const h=groundHK(x,z),e=Math.max(Math.abs(groundHK(x+2,z)-h),Math.abs(groundHK(x-2,z)-h),Math.abs(groundHK(x,z+2)-h),Math.abs(groundHK(x,z-2)-h));if(e>2&&!OW.gruft)y=Math.max(y,sstep(2,3.4,e))}for(const q of Y)y=Math.max(y,sstep(q.r+5,q.r-1,Math.hypot(x-q.x,z-q.z))*.42);for(const[lx,lz]of LA)w=Math.min(1,w+sstep(8.5,.5,Math.hypot(x-lx,z-lz)));maskData[k]=M[0]*255;maskData[k+1]=y*255;maskData[k+2]=0;maskData[k+3]=w*255}if(b%8===7)yield}
  for(const[x,z,r,q]of AOL.get(tx+','+tz)||[])for(let j=Math.max(z0,Math.floor(z-r));j<Math.min(z0+TC,z+r+1);j++)for(let i=Math.max(x0,Math.floor(x-r));i<Math.min(x0+TC,x+r+1);i++){const d=Math.hypot(i+.5-x,j+.5-z),k=(rI(j+HW)*HN+rI(i+HW))*4+2;maskData[k]=Math.max(maskData[k],255*q*sstep(r,0,d))}
  maskTex.needsUpdate=true;yield*strKachel(S,tx,tz)}
const ganz=g=>{while(!g.next().done);};
kachelMaske=function(tx,tz){ganz(maskeG(tx,tz))};
const KHG=new Float32Array(41*41);
function* kachelG(tx,tz){const t=kachel(tx,tz),x0=tx*TC,z0=tz*TC,K=KHG;t.tx=tx;t.tz=tz;for(let b=0;b<=TC;b++){for(let a=0;a<=TC;a++)K[b*41+a]=hLokal(x0+a,z0+b);if(b%7===6)yield}
  for(let b=0;b<TC;b++){const J=rI(z0+b+HW)*HN;for(let a=0;a<TC;a++){const k=J+rI(x0+a+HW),q=b*41+a;H[k]=H0[k]=K[q];RUB[k]=0;QH[k]=Math.round((K[q]+K[q+1]+K[q+41]+K[q+42])*.5)*.5;hTexData[k]=THREE.DataUtils.toHalfFloat(QH[k])}}hTex.needsUpdate=true;yield;
  kachelBaeume(t);for(const m of t.bm)m.visible=false;yield;yield*maskeG(tx,tz);yield;fillTile(t);t.m.visible=false;yield;spurenWeg(tx,tz);for(let b=0;b<20;b++){for(let a=0;a<20;a++){const i=(tx*TC+HW)/2+a,j=(tz*TC+HW)/2+b;if(i>=0&&j>=0&&i<NG&&j<NG)navZelle(i,j)}if(b%5===4)yield}}
let KG=null;
function kachelFertig(){const f=FE,j=f.job;KG=null;j.L.shift();if(j.L.length)return;f[j.k]+=j.d;f.job=null;fenU();for(const[c,e]of j.A){const t=kachel(c,e);t.m.visible=true;for(const m of t.bm)m.visible=true}}
{const a=fensterTakt;fensterTakt=function(x,z){if(!FE.job){KG=null;return a(x,z)}const t=performance.now();do{if(!KG)KG=kachelG(...FE.job.L[0]);if(KG.next().done)kachelFertig()}while(FE.job&&performance.now()-t<HAPPEN);return true}}
{const a=fensterNeu;fensterNeu=function(...r){KG=null;return a(...r)}}
/* Rückt der Anker weiter, wird die angefangene Kachel erst fertig */
{const a=ankerNach;ankerNach=function(i,j){if(KG&&FE.job){ganz(KG);kachelFertig()}KG=null;MG=null;a(i,j)}}
/* ---------- Berge und Umrisse in der Ferne ---------- */
let FG=null;
fernTakt=function(alle){if(OW.gruft)return false;const t=performance.now();if(FG){for(;;){if(FG.next().done){FG=null;break}if(!alle&&performance.now()-t>=HAPPEN)break}return true}
  const x=wdx()/SG,z=wdz()/SG,i0=OW.i+Math.round(x),j0=OW.j+Math.round(z);let b=null,bd=1e9;for(let j=j0-fernR;j<=j0+fernR;j++)for(let i=i0-fernR;i<=i0+fernR;i++){if(kartT(i,j)==='.'||FERN.has(i+','+j))continue;const d=Math.hypot(i-OW.i-x,j-OW.j-z);if(d<bd){bd=d;b=[i,j]}}
  if(b){FG=fernBauG(sektor(...b));if(alle){ganz(FG);FG=null}}for(const[k,F]of FERN)if(Math.max(Math.abs(F.s.i-i0),Math.abs(F.s.j-j0))>fernR+1)fernWeg(k);return!!b};
/* ---------- Nachgezogene Masken und Wegenetz ---------- */
let MG=null;maskeTakt=function(){const t=performance.now();do{if(!MG){let q;do q=MASKQ.shift();while(q&&!(q[0]>=FE.x0&&q[0]<FE.x1&&q[1]>=FE.z0&&q[1]<FE.z1));if(!q)return true;MG=maskeG(q[0],q[1])}if(MG.next().done)MG=null}while(performance.now()-t<HAPPEN);return true};
navTakt=function(){const t=performance.now();while(NAVQ.length&&performance.now()-t<HAPPEN){const q=NAVQ.shift();kachelNav(q[0],q[1])}return true};
/* ---------- Häuser: dasselbe Ergebnis wie vorher, nur viel schneller gerechnet ---------- */
const bF=new Int32Array(4096);
Bld.prototype.bau=function(o={}){if(this.fm)this.umform();const{W,Hh,D,d}=this,N=W*Hh*D,id=new Int32Array(N).fill(-1),M=new Map(),cl=o.cl||this.cl,cg=o.cg||{},L=[],m_=this.m,f_=this.f,g_=this.g,GI=new Map(),GN=new Map();
  for(let y=0,i=0;y<Hh;y++)for(let z=0;z<D;z++)for(let x=0;x<W;x++,i++){if(!m_[i])continue;const g=g_[i],c=cg[g]||cl,Y=y+d[2],gy=Math.floor(Y/c[1]),of=c[0]>2&&gy&1?c[0]>>1:0,of2=c[2]>2&&gy&1?c[2]>>1:0;const s_=g*256+m_[i];let gi=GI.get(s_);if(gi===undefined){const nm=g>=200?'g'+g:String(o.mix&&o.mix[g]!==undefined?o.mix[g]:g+'.'+m_[i]);gi=GN.get(nm);if(gi===undefined)GN.set(nm,gi=GN.size);GI.set(s_,gi)}
    const k=g>=200?gi*8589934592:gi*8589934592+(Math.floor((x+d[0]+of)/c[0])+1024)*4194304+(gy+1024)*2048+Math.floor((z+d[4]+(o.kv?of2:0))/c[2])+1024;let q=M.get(k);if(q===undefined){q=L.length;L.push([]);M.set(k,q)}L[q].push(i);id[i]=q}
  const P=[],Nn=[],A=[],V=[],K=[],I=[],II=[],mk=bF,S=this,WD=W*D,st=[1,WD,W],Gr=[W,Hh,D],lo=[0,0,0],hi=[0,0,0],B=[0,0,0],c=this.c,s=this.s,x0=this.x,z0=this.z,y0=this.y0,p=[0,0,0];
  for(let q=0;q<L.length;q++){const T=L[q],ci=CN++;lo[0]=lo[1]=lo[2]=1e9;hi[0]=hi[1]=hi[2]=-1e9;for(const i of T){const x=i%W,z=(i/W|0)%D,y=i/WD|0;if(x<lo[0])lo[0]=x;if(x>hi[0])hi[0]=x;if(y<lo[1])lo[1]=y;if(y>hi[1])hi[1]=y;if(z<lo[2])lo[2]=z;if(z>hi[2])hi[2]=z}
    const mat=m_[T[0]]-1,lx=((lo[0]+hi[0]+1)/2+d[0])*VS,ly=((lo[1]+hi[1]+1)/2+d[2])*VS,lz=((lo[2]+hi[2]+1)/2+d[4])*VS,wx=x0+lx*c+lz*s,wz=z0-lx*s+lz*c,wy=y0+ly;
    C.x[ci]=wx;C.y[ci]=wy;C.z[ci]=wz;C.hx[ci]=(hi[0]-lo[0]+1)*VS/2;C.hy[ci]=(hi[1]-lo[1]+1)*VS/2;C.hz[ci]=(hi[2]-lo[2]+1)*VS/2;C.lx[ci]=lx;C.lz[ci]=lz;C.mat[ci]=mat;C.b[ci]=this.id;C.vol[ci]=o.vol??Math.min(.5,T.length*.125);C.n[ci]=T.length;C.hp[ci]=TOUGH[mat]*(this.zaun?1:BAUHP)*(o.hp?.[g_[T[0]]]??o.hpa??1);C.gr[ci]=lo[1]+d[2]<=(o.gr??0)?1:0;C.q[ci*4]=C.q[ci*4+1]=C.q[ci*4+2]=0;C.q[ci*4+3]=1;C.st[ci]=0;C.tn[ci*3]=0;C.tn[ci*3+1]=1;C.tn[ci*3+2]=0;C.tp[ci*3]=lx;C.tp[ci*3+1]=wy+C.hy[ci];C.tp[ci*3+2]=lz;
    this.r=Math.max(this.r,Math.hypot(lx,lz)+Math.max(C.hx[ci],C.hz[ci]));wrC(ci);if(!this.zaun)totalC++;
    B[0]=hi[0]-lo[0]+1;B[1]=hi[1]-lo[1]+1;B[2]=hi[2]-lo[2]+1;const b0=lo[1]*WD+lo[2]*W+lo[0],fT=f_[T[0]];
    for(let f=0;f<6;f++){const a=f>>1,u=(a+1)%3,w=(a+2)%3,sg=f&1?-1:1,Um=B[u],Wm=B[w];if(Um*Wm>4096)continue;const sa=st[a],su=st[u],sw=st[w],nx=a===0?sg:0,ny=a===1?sg:0,nz=a===2?sg:0,Nx=(nx*c+nz*s)*127,Ny=ny*127,Nz=(-nx*s+nz*c)*127;
      for(let e_=0;e_<B[a];e_++){let any=0;const na=e_+lo[a]+sg,out=na<0||na>=Gr[a],k0=b0+e_*sa;for(let j=0;j<Wm;j++){let k=k0+j*sw,r=j*Um;for(let i=0;i<Um;i++,k+=su,r++){let v=0;if(id[k]===q){const nq=out?-1:id[k+sg*sa];if(nq!==q){v=nq<0?f_[k]+1+(m_[k]-1)*0x2000000:0x40000000+(m_[k]-1)*0x2000000;any=1}}mk[r]=v}}
        if(!any)continue;for(let j=0;j<Wm;j++)for(let i=0;i<Um;){const v=mk[j*Um+i];if(!v){i++;continue}let e=1;while(i+e<Um&&mk[j*Um+i+e]===v)e++;let g=1;out:while(j+g<Wm){for(let k=0;k<e;k++)if(mk[(j+g)*Um+i+k]!==v)break out;g++}for(let y=0;y<g;y++)for(let x=0;x<e;x++)mk[(j+y)*Um+i+x]=0;
          const kd=v>=0x40000000?1:0,fm=(v&0x3fffffff)/0x2000000|0,col=kd?(fm===mat?fT:0x9a8a70):(v&0x1ffffff)-1,i0=P.length/3;for(let n=0;n<4;n++){p[a]=e_+(sg>0?1:0);p[u]=i+(n===1||n===2?e:0);p[w]=j+(n>1?g:0);const vx=p[0]+lo[0]+d[0],vy=p[1]+lo[1]+d[2],vz=p[2]+lo[2]+d[4],qx=vx*VS-lx,qy=vy*VS-ly,qz=vz*VS-lz;P.push(qx*c+qz*s,qy,-qx*s+qz*c);Nn.push(Nx,Ny,Nz,0);A.push(col>>16&255,col>>8&255,col&255,fm);V.push(Math.round((x0+vx*VS*c+vz*VS*s)*2),Math.round((y0+vy*VS)*2),Math.round((z0-vx*VS*s+vz*VS*c)*2),kd);K.push(ci)}
          const J=kd?II:I;if(sg>0)J.push(i0,i0+1,i0+2,i0,i0+2,i0+3);else J.push(i0,i0+2,i0+1,i0,i0+3,i0+2);i+=e}}}}
  this.last=CN;this.n0=this.last-this.first;this.cid=(x,y,z)=>{const i=S.ix(x,y,z);return i<0||id[i]<0?-1:S.first+id[i]};this.r+=.6;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(Nn),4,true));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(A),4,true));g.setAttribute('aV',new THREE.BufferAttribute(new Int16Array(V),4));g.setAttribute('cid',new THREE.Float32BufferAttribute(K,1));this.ext=I.length;for(const q of II)I.push(q);g.setIndex(I);g.setDrawRange(0,this.ext);this.geo=g;
  g.boundingSphere=new THREE.Sphere(new V3(x0,y0+Hh*VS/2,z0),Math.max(this.r,Hh*VS/2)+14);const m=new THREE.Mesh(g,chunkMat);m.customDepthMaterial=chunkDepth;m.castShadow=m.receiveShadow=true;scene.add(m);this.mesh=m;
  /* Nachbarn über ein Raster statt jeder mit jedem */const E=.09,a0=this.first,n=this.last-a0,Z_=3,R3=new Map(),kz=(a,b,e)=>(a+512)*1048576+(b+512)*1024+e+512;for(let i=a0;i<this.last;i++)C.nb[i]=[];
  for(let i=a0;i<this.last;i++){for(let a=Math.floor((C.lx[i]-C.hx[i]-E)/Z_);a<=(C.lx[i]+C.hx[i]+E)/Z_;a++)for(let b=Math.floor((C.y[i]-C.hy[i]-E)/Z_);b<=(C.y[i]+C.hy[i]+E)/Z_;b++)for(let e=Math.floor((C.lz[i]-C.hz[i]-E)/Z_);e<=(C.lz[i]+C.hz[i]+E)/Z_;e++){const k=kz(a,b,e);let l=R3.get(k);if(!l)R3.set(k,l=[]);l.push(i)}}
  const ge=new Int32Array(n).fill(-1);for(let i=a0;i<this.last;i++){const F=[];for(let a=Math.floor((C.lx[i]-C.hx[i]-E)/Z_);a<=(C.lx[i]+C.hx[i]+E)/Z_;a++)for(let b=Math.floor((C.y[i]-C.hy[i]-E)/Z_);b<=(C.y[i]+C.hy[i]+E)/Z_;b++)for(let e=Math.floor((C.lz[i]-C.hz[i]-E)/Z_);e<=(C.lz[i]+C.hz[i]+E)/Z_;e++){const l=R3.get(kz(a,b,e));for(const j of l){if(j<=i||ge[j-a0]===i)continue;ge[j-a0]=i;if(Math.abs(C.y[i]-C.y[j])<C.hy[i]+C.hy[j]+E&&Math.abs(C.lx[i]-C.lx[j])<C.hx[i]+C.hx[j]+E&&Math.abs(C.lz[i]-C.lz[j])<C.hz[i]+C.hz[j]+E)F.push(j)}}
    F.sort((a,b)=>a-b);for(const j of F){C.nb[i].push(j);C.nb[j].push(i)}
    const r=Math.hypot(C.hx[i],C.hz[i]);for(let a=Math.floor((C.x[i]-r+HW)/2);a<=(C.x[i]+r+HW)/2;a++)for(let b=Math.floor((C.z[i]-r+HW)/2);b<=(C.z[i]+r+HW)/2;b++){if(a<0||b<0||a>=RZN||b>=RZN)continue;(CG[b*RZN+a]||(CG[b*RZN+a]=[])).push(i)}}
  const su=support(this);for(let i=a0;i<this.last;i++){const v=su[i-a0];if(v>90)C.gr[i]=1;C.lim[i]=(v>90?0:v)+(C.mat[i]===M_.HOLZ||C.mat[i]===M_.BALKEN||C.mat[i]===M_.PLATTE||C.mat[i]===M_.BETON?2.3:1.35)}
  this.m=this.f=this.g=null;return this};
/* ---------- Shader schon hinter dem Ladebild übersetzen, nicht erst beim ersten Gegner ---------- */
let warm_=false;function vorwaermen(){if(warm_||!P1)return;warm_=true;const L=[];KO.still++;try{for(const k of['gewehr','reiter','biker','jet'])L.push(neuHeld(k,P1.p.x+3+L.length,P1.p.z+4,0,{hp:9,dmg:0}));L.push(heldHin('magier',S.team,P1.p.x-4,P1.p.z+4,1))}catch(e){console.warn('Vorwärmen',e)}finally{KO.still--}
  try{camera(.016,true);frame(0);frame(.001)}catch(e){console.warn('Vorwärmen',e)}for(const u of L)try{u.mein=0;weg(u)}catch(e){}}
/* ---------- Orte wachsen im Spiel mit Atempausen, nach jedem großen Brocken laufen erst ein paar Bilder ---------- */
let bauP=0;{const a=bauTakt;bauTakt=function(ms){if(laedt||OW.reist||ms>9)return a(ms);const t=performance.now();if(t<bauP)return;a(Math.min(ms,3));const d=performance.now()-t;if(d>5)bauP=performance.now()+Math.min(120,d*1.3)}}
