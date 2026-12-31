/* ========== Bauwerke aus Würfeln (halber Meter): Burg, Dorf, Lager. Je 30 bis 50 Würfel bilden ein Bruchstück ========== */
const CMAX=49152,CROW=128;
const chD=new Float32Array(CROW*2*(CMAX/CROW)*4);let chTex,chDirty=false,CN=0;
const C={x:new Float32Array(CMAX),y:new Float32Array(CMAX),z:new Float32Array(CMAX),hx:new Float32Array(CMAX),hy:new Float32Array(CMAX),hz:new Float32Array(CMAX),
  vx:new Float32Array(CMAX),vy:new Float32Array(CMAX),vz:new Float32Array(CMAX),wx:new Float32Array(CMAX),wy:new Float32Array(CMAX),wz:new Float32Array(CMAX),
  q:new Float32Array(CMAX*4),st:new Uint8Array(CMAX),hp:new Float32Array(CMAX),mat:new Uint8Array(CMAX),b:new Uint16Array(CMAX),gr:new Uint8Array(CMAX),lim:new Float32Array(CMAX),vol:new Float32Array(CMAX),t:new Float32Array(CMAX),del:new Float32Array(CMAX),lx:new Float32Array(CMAX),lz:new Float32Array(CMAX),tn:new Float32Array(CMAX*3),tp:new Float32Array(CMAX*3),n:new Float32Array(CMAX),nb:[]};
const BL=[],CG=Array.from({length:RZN*RZN},()=>null);  // Bauwerke, 2-m-Raster
const dyn=[];let totalC=0,lostC=0;
const M={PUTZ:0,ZIEGEL:1,DACH:2,HOLZ:3,GLAS:4,STEIN:5,BALKEN:6,BETON:7,FASSADE:8,LAMPE:9,QUADER:10,EISEN:11,TUCH:12,NEON:13,PLATTE:14};
const TOUGH=[34,44,14,20,2,55,34,58,3,6,74,70,5,30,88],DENS=[1,1,.8,.5,.3,1,.5,1,.2,.2,1,.3,.1,.3,1];


const chunkU={tCh:{value:null}},cityU={uNight:U.uNight};
const CHV=`attribute float cid;uniform sampler2D tCh;vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}\n`;
const CHF=`ivec2 ci=ivec2(int(mod(cid+.5,${CROW}.))*2,int((cid+.5)/${CROW}.));vec4 c0=texelFetch(tCh,ci,0),c1=texelFetch(tCh,ci+ivec2(1,0),0);\n`;
let chunkMat,chunkDepth;
function initChunkMat(){
  chTex=new THREE.DataTexture(chD,CROW*2,CMAX/CROW,THREE.RGBAFormat,THREE.FloatType);chTex.needsUpdate=true;chunkU.tCh.value=chTex;
  chunkMat=new THREE.MeshStandardMaterial({envMapIntensity:.85,roughness:.95});chunkMat.userData.u={...chunkU,...cityU};
  patch(chunkMat,'chunk',s=>{
    s.vertexShader=rep(s.vertexShader,[['#include <common>','#include <common>\n'+CHV+'attribute vec4 aC,aV;varying vec4 vCo;varying vec3 vV,vVn;varying float vKd,vYw,vEi;'],
      ['#include <beginnormal_vertex>',CHF+'vec3 objectNormal=qrot(c1,normal);'],['#include <begin_vertex>','vec3 transformed=qrot(c1,position*min(c0.w,1.))+c0.xyz;vEi=max(0.,c0.w-1.);vCo=vec4(pow(aC.rgb,vec3(2.2)),floor(aC.a*255.+.5));vV=aV.xyz;vKd=aV.w;vVn=normal;vYw=c0.y+position.y;']]);
    s.fragmentShader=rep(s.fragmentShader,[['#include <common>','#include <common>\nvarying vec4 vCo;varying vec3 vV,vVn;varying float vKd,vYw,vEi;uniform float uNight,uTime;\n'+WUE],
     ['#include <map_fragment>',`float mt=floor(vCo.a+.5);vec3 vn=vVn/max(abs(vVn.x),max(abs(vVn.y),abs(vVn.z)));vec3 an=abs(vn),ce=floor(vV-vn*.5+.0005);float h=h31(ce),h2=h31(ce.zxy+17.);vec3 c=vCo.rgb,em=vec3(0.);float xR=roughness;
      if(vKd>.5&&mt!=4.&&mt!=13.){c*=mt==10.||mt==5.?.66:.74;if(mt==10.)c=mix(c,vec3(.2,.15,.1),step(.72,h)*.6);c*=.8+.36*h;if(mt==14.)em=vec3(1.,.28,.05)*step(.965,h2)*1.4;}
      else if(mt==14.){/* Panzerplatte: Tafeln mit Fugen, vereinzelt Statuslichter */float a=an.x>.5?ce.z:ce.x,row=an.y>.5?ce.z:ce.y;float rr=floor(row/3.);vec2 q=vec2(floor((a+mod(rr,2.)*3.)/6.),rr);float b=h31(vec3(q,3.));c*=b<.25?.84:b<.6?.95:b<.85?1.04:1.16;c*=.96+.07*h;xR=.5;
        float bx=an.x>.5?vV.z:vV.x;vec2 f=vec2(fract((bx+mod(rr,2.)*3.)/6.)*6.,fract((an.y>.5?vV.z:vV.y)/3.)*3.);float w=fwidth(bx)+fwidth(vV.y);float fu=1.-smoothstep(.1,.16+w,min(min(f.x,6.-f.x),min(f.y,3.-f.y)));c*=1.-.42*fu*(1.-smoothstep(.15,.7,w));em=mix(vec3(.1,.8,1.),vec3(1.,.2,.5),step(.5,b))*step(.9935,h2)*step(an.y,.5)*1.6*(.4+.6*uNight);}
      else if(mt==13.){float fl=step(.93,h31(floor(ce/9.)+5.));float z=1.-fl*.75*step(.55,fract(sin(floor(uTime*9.)+h31(floor(ce/9.))*40.)*43.7));em=c*(1.+1.4*uNight)*z*(.88+.2*h);c*=.3;}
      else if(mt==10.){/* Quader: zwei Würfel lang, im Verband */float a=an.x>.5?ce.z:ce.x,row=an.y>.5?ce.z:ce.y;vec2 q=vec2(floor((a+mod(row,2.))*.5),row);float b=h31(vec3(q,3.));c*=b<.2?.8:b<.45?.92:b<.75?1.02:1.13;c=mix(c,c*vec3(1.1,.96,.8),step(.86,b));c*=.93+.13*h;
        float ho=vYw+(h2-.5)*3.;c=mix(c,vec3(.13,.26,.06)*(.7+.6*h),step(ho,2.6)*step(.45,h)*step(abs(vYw-9.),11.));c=mix(c,vec3(.13,.24,.06)*(.8+.5*h2),step(.985,h2)*.8);float bx=an.x>.5?vV.z:vV.x;if(an.y<.5){vec2 f=vec2(fract((bx+mod(row,2.))*.5),fract(vV.y));float w=fwidth(vV.y);c*=1.-.2*(1.-smoothstep(.0,.09+w,min(f.y,1.-f.y)))*(1.-smoothstep(.1,.4,w));}}
      else if(mt==2.){c*=(mod(ce.y,2.)<.5?.9:1.07)*(.86+.28*h);c=mix(c,vec3(.16,.26,.08),step(.965,h2)*.7);}
      else if(mt==4.){xR=.3;c*=.9+.2*step(.5,h31(floor(ce*vec3(1.,.5,1.))));float an2=step(.35,h31(floor(ce/5.)+3.));em=vec3(1.,.55,.16)*uNight*1.5*an2*step(.12,c.b);}
      else if(mt==11.){c*=.8+.4*h;xR=.55;}
      else if(mt==12.){c*=.93+.12*h;}
      else{c*=.86+.26*h;if(mt==3.||mt==6.)c*=.94+.12*step(.5,h31(vec3(ce.x,3.,ce.z)));}
      c*=1.-.12*rand(vV,vn);c*=mix(.8,1.,clamp((vYw+.4)*.5,0.,1.));if(vEi>.01){float ic=step(1.-vEi*1.05,h2);c=mix(c,vec3(.5,.79,.97)*(.78+.4*h),ic*.86);em*=1.-ic*.7;xR=mix(xR,.22,ic);}diffuseColor.rgb=c;`],
     ['#include <roughnessmap_fragment>','float roughnessFactor=xR;'],['#include <emissivemap_fragment>','totalEmissiveRadiance+=em;']])});
  chunkDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});chunkDepth.userData.u=chunkU;
  patch(chunkDepth,'chunkD',s=>{s.vertexShader=rep(s.vertexShader,[['#include <common>','#include <common>\n'+CHV],['#include <begin_vertex>',CHF+'vec3 transformed=qrot(c1,position*min(c0.w,1.))+c0.xyz;']])});
}

let rLo=1e9,rHi=-1;
function wrC(i){if(C.st[i]!==0){const b=BL[C.b[i]];if(b.geo&&!b.auf){b.auf=1;b.geo.setDrawRange(0,Infinity)}}const rw=i/CROW|0;if(rw<rLo)rLo=rw;if(rw>rHi)rHi=rw;const r=rw*CROW*2*4+(i%CROW)*8,q=i*4;chD[r]=C.x[i];chD[r+1]=C.y[i];chD[r+2]=C.z[i];chD[r+3]=C.st[i]===3?0:1+(C.eis?C.eis[i]:0);chD[r+4]=C.q[q];chD[r+5]=C.q[q+1];chD[r+6]=C.q[q+2];chD[r+7]=C.q[q+3];chDirty=true}
function support(b){const n=b.last-b.first,s=new Float32Array(n).fill(99),Q=[];for(let i=0;i<n;i++)if(C.gr[b.first+i]&&C.st[b.first+i]===0){s[i]=0;Q.push(i)}
  for(let h=0;h<Q.length&&h<n*8;h++){const i=Q[h],a=b.first+i,si=s[i];for(const j of C.nb[a]){if(C.st[j]!==0)continue;const dy=C.y[j]-C.y[a],c=dy>.3?0:dy<-.3?1.7:1,k=j-b.first;if(si+c<s[k]-.01){s[k]=si+c;Q.push(k)}}}return s}

/* ---------- Baukasten: erst Würfel setzen, dann bau() ---------- */
const VS=.5;let HPHI=null;                       // HPHI: ganzes Gebäude um seinen Mittelpunkt gedreht
class Bld{
  /* x,z Mitte, ry Vielfaches von 90 Grad, y0 Fußhöhe, dim = Würfelbereich [x0,x1,y0,y1,z0,z1] einschließlich */
  constructor(x,z,ry,y,dim){const q=Math.round(ry/(Math.PI/2))*Math.PI/2;this.x=Math.round(x*2)/2;this.z=Math.round(z*2)/2;this.c=Math.round(Math.cos(q));this.s=Math.round(Math.sin(q));this.y0=Math.round((y??groundH(x,z))*2)/2;if(HPHI&&!FORM){const a=this.x-HPHI.x,e=this.z-HPHI.z,c=Math.cos(HPHI.w),s=Math.sin(HPHI.w);this.x=Math.round((HPHI.x+a*c+e*s)*2)/2;this.z=Math.round((HPHI.z-a*s+e*c)*2)/2;FORM=drehForm(this.x,this.z,q+HPHI.w)}if(FORM){this.fm=FORM;FORM=null;this.c=1;this.s=0}this.id=BL.length;this.first=CN;this.dirty=0;this.r=0;BL.push(this);
    this.d=dim;this.W=dim[1]-dim[0]+1;this.Hh=dim[3]-dim[2]+1;this.D=dim[5]-dim[4]+1;const n=this.W*this.Hh*this.D;this.m=new Uint8Array(n);this.f=new Uint32Array(n);this.g=new Uint8Array(n);this.cl=[4,3,4];this.pos=[1,1]}
  ix(x,y,z){const d=this.d;return x<d[0]||x>d[1]||y<d[2]||y>d[3]||z<d[4]||z>d[5]?-1:((y-d[2])*this.D+z-d[4])*this.W+x-d[0]}
  set(x,y,z,m,c,g=0){const i=this.ix(x,y,z);if(i<0)return;this.m[i]=m+1;this.f[i]=c;this.g[i]=g}
  box(x0,x1,y0,y1,z0,z1,m,c,g=0,f){for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){if(f&&!f(x,y,z))continue;this.set(x,y,z,m,typeof c==='function'?c(x,y,z):c,g)}return this}
  weg(x0,x1,y0,y1,z0,z1,f){for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){if(f&&!f(x,y,z))continue;const i=this.ix(x,y,z);if(i>=0)this.m[i]=0}return this}
  hat(x,y,z){const i=this.ix(x,y,z);return i>=0&&this.m[i]>0}
  /* Schräg oder gebogen: Würfel ins Raster der Welt übertragen */
  umform(){const F=this.fm,{W,Hh,D,d,m,f,g}=this;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<=16;i++)for(const q of[d[4]*VS,(d[5]+1)*VS]){for(const p of[F.hin(lerp(d[0],d[1]+1,i/16)*VS,q),F.hin((i&1?d[0]:d[1]+1)*VS,lerp(d[4],d[5]+1,i/16)*VS)]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}}
    const e=[Math.floor((x0-this.x)/VS)-1,Math.ceil((x1-this.x)/VS)+1,d[2],d[3],Math.floor((z0-this.z)/VS)-1,Math.ceil((z1-this.z)/VS)+1];this.d=e;this.W=e[1]-e[0]+1;this.D=e[5]-e[4]+1;const w=this.W,t=this.D,n=w*Hh*t,m2=this.m=new Uint8Array(n),f2=this.f=new Uint32Array(n),g2=this.g=new Uint8Array(n);
    for(let Z=0;Z<t;Z++)for(let X=0;X<w;X++){const[lx,lz]=F.ab(this.x+(X+e[0]+.5)*VS,this.z+(Z+e[4]+.5)*VS),a=Math.floor(lx/VS)-d[0],b=Math.floor(lz/VS)-d[4];if(a<0||b<0||a>=W||b>=D)continue;for(let y=0;y<Hh;y++){const i=(y*D+b)*W+a;if(!m[i])continue;const k=(y*t+Z)*w+X;m2[k]=m[i];f2[k]=f[i];g2[k]=g[i]}}}
  /* Gruppe ab 200: alles ein Bruchstück. o: cl Bruchgröße, gr(y) am Boden, hp */
  bau(o={}){if(this.fm)this.umform();const{W,Hh,D,d}=this,N=W*Hh*D,id=new Int32Array(N).fill(-1),M=new Map(),cl=o.cl||this.cl,cg=o.cg||{},L=[];
    for(let y=0,i=0;y<Hh;y++)for(let z=0;z<D;z++)for(let x=0;x<W;x++,i++){if(!this.m[i])continue;const g=this.g[i],c=cg[g]||cl,Y=y+d[2],gy=Math.floor(Y/c[1]),of=c[0]>2&&gy&1?c[0]>>1:0,of2=c[2]>2&&gy&1?c[2]>>1:0;
      const gm=o.mix&&o.mix[g]!==undefined?o.mix[g]:g+'.'+this.m[i],k=g>=200?'g'+g:gm+','+Math.floor((x+d[0]+of)/c[0])+','+gy+','+Math.floor((z+d[4]+(o.kv?of2:0))/c[2]);let q=M.get(k);if(q===undefined){q=L.length;L.push([]);M.set(k,q)}L[q].push(i);id[i]=q}
    const P=[],Nn=[],A=[],V=[],K=[],I=[],II=[],mk=new Int32Array(4096),S=this;
    for(let q=0;q<L.length;q++){const T=L[q],ci=CN++;let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const i of T){const x=i%W,z=(i/W|0)%D,y=i/(W*D)|0;lo=[Math.min(lo[0],x),Math.min(lo[1],y),Math.min(lo[2],z)];hi=[Math.max(hi[0],x),Math.max(hi[1],y),Math.max(hi[2],z)]}
      const mat=this.m[T[0]]-1,lx=((lo[0]+hi[0]+1)/2+d[0])*VS,ly=((lo[1]+hi[1]+1)/2+d[2])*VS,lz=((lo[2]+hi[2]+1)/2+d[4])*VS,wx=this.x+lx*this.c+lz*this.s,wz=this.z-lx*this.s+lz*this.c,wy=this.y0+ly;
      C.x[ci]=wx;C.y[ci]=wy;C.z[ci]=wz;C.hx[ci]=(hi[0]-lo[0]+1)*VS/2;C.hy[ci]=(hi[1]-lo[1]+1)*VS/2;C.hz[ci]=(hi[2]-lo[2]+1)*VS/2;C.lx[ci]=lx;C.lz[ci]=lz;C.mat[ci]=mat;C.b[ci]=this.id;C.vol[ci]=o.vol??Math.min(.5,T.length*.125);C.n[ci]=T.length;C.hp[ci]=TOUGH[mat]*(this.zaun?1:BAUHP)*(o.hp?.[this.g[T[0]]]??o.hpa??1);C.gr[ci]=lo[1]+d[2]<=(o.gr??0)?1:0;C.q[ci*4]=C.q[ci*4+1]=C.q[ci*4+2]=0;C.q[ci*4+3]=1;C.st[ci]=0;C.tn.set([0,1,0],ci*3);C.tp.set([lx,wy+C.hy[ci],lz],ci*3);
      this.r=Math.max(this.r,Math.hypot(lx,lz)+Math.max(C.hx[ci],C.hz[ci]));wrC(ci);if(!this.zaun)totalC++;
      /* Flächen: außen (0) mit Farbe, innen (1) grob zusammengefasst */const B=[hi[0]-lo[0]+1,hi[1]-lo[1]+1,hi[2]-lo[2]+1],st=[1,W*D,W];
      for(let f=0;f<6;f++){const a=f>>1,u=(a+1)%3,w=(a+2)%3,sg=f&1?-1:1,Um=B[u],Wm=B[w];if(Um*Wm>4096)continue;for(let s=0;s<B[a];s++){let any=0;const cc=[0,0,0];cc[a]=s;for(let j=0;j<Wm;j++)for(let i=0;i<Um;i++){cc[u]=i;cc[w]=j;const X=[cc[0]+lo[0],cc[1]+lo[1],cc[2]+lo[2]],k=(X[1]*D+X[2])*W+X[0];let v=0;if(id[k]===q){const na=X[a]+sg,out=na<0||na>=[W,Hh,D][a],nq=out?-1:id[k+sg*st[a]];if(nq!==q){v=nq<0?this.f[k]+1+(this.m[k]-1)*0x2000000:0x40000000+(this.m[k]-1)*0x2000000;any=1}}mk[j*Um+i]=v}
          if(!any)continue;for(let j=0;j<Wm;j++)for(let i=0;i<Um;){const v=mk[j*Um+i];if(!v){i++;continue}let e=1;while(i+e<Um&&mk[j*Um+i+e]===v)e++;let g=1;out:while(j+g<Wm){for(let k=0;k<e;k++)if(mk[(j+g)*Um+i+k]!==v)break out;g++}for(let y=0;y<g;y++)for(let x=0;x<e;x++)mk[(j+y)*Um+i+x]=0;
            const kd=v>=0x40000000?1:0,fm=(v&0x3fffffff)/0x2000000|0,col=kd?(fm===mat?this.f[T[0]]:0x9a8a70):(v&0x1ffffff)-1,i0=P.length/3,n=[0,0,0];n[a]=sg;for(const[x,y]of[[0,0],[e,0],[e,g],[0,g]]){const p=[0,0,0];p[a]=s+(sg>0?1:0);p[u]=i+x;p[w]=j+y;const vx=p[0]+lo[0]+d[0],vy=p[1]+lo[1]+d[2],vz=p[2]+lo[2]+d[4],qx=vx*VS-lx,qy=vy*VS-ly,qz=vz*VS-lz;P.push(qx*this.c+qz*this.s,qy,-qx*this.s+qz*this.c);Nn.push((n[0]*this.c+n[2]*this.s)*127,n[1]*127,(-n[0]*this.s+n[2]*this.c)*127,0);A.push(col>>16&255,col>>8&255,col&255,fm);
              const gx=Math.round((this.x+vx*VS*this.c+vz*VS*this.s)*2),gz=Math.round((this.z-vx*VS*this.s+vz*VS*this.c)*2);V.push(gx,Math.round((this.y0+vy*VS)*2),gz,kd);K.push(ci)}
            (kd?II:I).push(...(sg>0?[i0,i0+1,i0+2,i0,i0+2,i0+3]:[i0,i0+2,i0+1,i0,i0+3,i0+2]));i+=e}}}}
    this.last=CN;this.n0=this.last-this.first;this.cid=(x,y,z)=>{const i=S.ix(x,y,z);return i<0||id[i]<0?-1:S.first+id[i]};this.r+=.6;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(Nn),4,true));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(A),4,true));g.setAttribute('aV',new THREE.BufferAttribute(new Int16Array(V),4));g.setAttribute('cid',new THREE.Float32BufferAttribute(K,1));this.ext=I.length;for(const q of II)I.push(q);g.setIndex(I);g.setDrawRange(0,this.ext);this.geo=g;
    g.boundingSphere=new THREE.Sphere(new V3(this.x,this.y0+Hh*VS/2,this.z),Math.max(this.r,Hh*VS/2)+14);const m=new THREE.Mesh(g,chunkMat);m.customDepthMaterial=chunkDepth;m.castShadow=m.receiveShadow=true;scene.add(m);this.mesh=m;
    /* Nachbarn und Raster */const E=.09;for(let i=this.first;i<this.last;i++)C.nb[i]=[];
    for(let i=this.first;i<this.last;i++){for(let j=i+1;j<this.last;j++)if(Math.abs(C.y[i]-C.y[j])<C.hy[i]+C.hy[j]+E&&Math.abs(C.lx[i]-C.lx[j])<C.hx[i]+C.hx[j]+E&&Math.abs(C.lz[i]-C.lz[j])<C.hz[i]+C.hz[j]+E){C.nb[i].push(j);C.nb[j].push(i)}
      const r=Math.hypot(C.hx[i],C.hz[i]);for(let a=Math.floor((C.x[i]-r+HW)/2);a<=(C.x[i]+r+HW)/2;a++)for(let b=Math.floor((C.z[i]-r+HW)/2);b<=(C.z[i]+r+HW)/2;b++){if(a<0||b<0||a>=RZN||b>=RZN)continue;(CG[b*RZN+a]||(CG[b*RZN+a]=[])).push(i)}}
    const s=support(this);for(let i=this.first;i<this.last;i++){const v=s[i-this.first];if(v>90)C.gr[i]=1;C.lim[i]=(v>90?0:v)+(C.mat[i]===M_.HOLZ||C.mat[i]===M_.BALKEN||C.mat[i]===M_.PLATTE||C.mat[i]===M_.BETON?2.3:1.35)}
    this.m=this.f=this.g=null;return this}
}
const M_=M;
const vv=(x,y,z)=>new V3(x,y,z),UP=vv(0,1,0),col3=h=>new THREE.Color(h);
function YARD(b,r){YARDS.push({x:b.x,z:b.z,r})}
/* Farben */
const FA={mauer:0xc6b592,mauer2:0xb8a887,sims:0xe0d2b0,kern:0xd2bf94,turm:0xcdbb94,dunkel:0x2a2730,schiefer:0x5673a8,schieferD:0x466092,ziegel:0xc8553a,ziegelD:0xb04630,holz:0x9a6b40,holzD:0x7a5230,eiche:0x8a5a34,balken:0x5e4029,putz:0xf1e4c4,putz2:0xf3d9b0,sockel:0x8b8478,glas:0x7fc4ec,eisen:0x5b626b,gold:0xf4c21f,rot:0xd0342a,b1:0x2f63d6,b2:0xf4c21f,blau:0x2f63d6,blauD:0x2350b4,weiss:0xf5efe0,stroh:0xe2b94e,gruen:0x4f9a3a};
/* ========== Die Burg: Ringmauer mit Wehrgang, Rundtürme, Torhaus, Kernburg, Bergfried ========== */
let MH=12,BAUHP=1;const JOB=[],MDI=4,TURM=[],GARN=[],FAHNE=[],FEUER=[],WG=[],TREPPE=[];   // Mauerhöhe, Mauerdicke, Türme, Posten der Besatzung, Fahnen, Feuerkörbe, Wehrgang, Treppen
/* Wappenbanner an der Wand: Sonne auf Blau, Gruppe 210 aufwärts */
function banner(b,x,yo,z,h,g,ax='x'){for(let y=0;y<h;y++)for(let q=-3;q<=3;q++){if(y>h-3&&Math.abs(q)<y-h+3)continue;const v=y-Math.floor(h*.42),r=Math.hypot(q,v),c=Math.abs(q)===3||y===0?FA.b2:r<1.5||r>1.9&&r<3&&(q===0||v===0)?FA.b2:FA.b1;ax==='x'?b.set(x+q,yo-y,z,M.TUCH,c,g):b.set(z,yo-y,x+q,M.TUCH,c,g)}}
/* Wehrwand der ersten Stufe: angespitzte Stämme, dahinter Erdwall mit Bohlenweg */
function palisadenWand(b,n,H,t0,t1){b.box(-n,n-1,-4,H-1,t0,t1,M.HOLZ,(x,y,z)=>z===t1?((x&1)?FA.holz:0x8f633b):0x8f633b,0,(x,y,z)=>z>t1-2||z<t0+1&&((x%6)+6)%6<2);b.box(-n,n-1,H-1,H-1,t0,t1,M.HOLZ,(x)=>x&1?FA.holz:0xa87848,1);b.box(-n,n-1,3,3,t0,t1-2,M.BALKEN,FA.balken,1,(x,y,z)=>z===t0);
  b.box(-n,n-1,H,H+3,t1,t1,M.HOLZ,(x,y)=>y===H+3?0xc99a62:(x&1)?FA.holz:FA.holzD,2,(x,y)=>y<H+2+((x*7&3)>1?1:0)+(x&1?1:0));for(const y of[2,H-4])b.box(-n,n-1,y,y,t1+1,t1+1,M.BALKEN,FA.balken,3)}
/* Mauerstück von a nach b (achsparallel), lokale +z-Seite zeigt nach außen */
function mauer(a,c,o={}){const dx=c[0]-a[0],dz=c[1]-a[1],L=o.L||Math.hypot(dx,dz),T=(o.t||MDI)*2,H=(o.h||MH)*2,y0=o.y??HOF;let ry=Math.atan2(-dz,dx);const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2,ax=Math.sin(ry),az=Math.cos(ry);
  const nx=o.n?o.n[0]:ax,nz=o.n?o.n[1]:az;if(ax*nx+az*nz<0)ry+=Math.PI;FORM=wandForm(a,c,ry,o);const n=Math.ceil(L),t0=-T/2,t1=T/2-1,b=new Bld(mx,mz,ry,y0,[-n,n-1,-4,H+4,t0,t1+2]),f=o.f||FA.mauer,tor=o.tor;if(o.holz){palisadenWand(b,n,H,t0,t1);b.burg=true;b.bau({cl:[3,5,2],mix:{0:'w',1:'w'},hpa:1.3});b.art='mauer';b.L=L;b.H=H/2;YARD(b,1);return b}b.cl=[4,3,T/2];
  b.box(-n,n-1,-4,H-1,t0,t1,M.QUADER,f);b.box(-n,n-1,-4,2,t1+1,t1+1,M.QUADER,FA.sockel,1);b.box(-n,n-1,3,3,t1+1,t1+1,M.QUADER,FA.sims,1,x=>((x%2)+2)%2===0);
  b.box(-n,n-1,H-1,H-1,t0,t1,M.QUADER,FA.sims);b.box(-n,n-1,H-3,H-1,t1+1,t1+1,M.QUADER,(x,y)=>y===H-1?FA.sims:f,2,(x,y)=>y===H-1||((x%3)+3)%3===0);
  b.box(-n,n-1,H,H+1,t1,t1+1,M.QUADER,f,2);b.box(-n,n-1,H+2,H+4,t1,t1+1,M.QUADER,(x,y)=>y===H+4?FA.sims:f,2,x=>((x%4)+4)%4<2);
  /* Strebepfeiler und Schießscharten */if(!tor&&T>5)for(let x=-n+6;x<n-4;x+=14){b.box(x,x+2,-4,H-9,t1+1,t1+1,M.QUADER,f,3);b.box(x,x+2,-4,4,t1+2,t1+2,M.QUADER,FA.sockel,3);b.box(x,x+2,H-8,H-8,t1+1,t1+1,M.QUADER,FA.sims,3);b.weg(x+8,x+8,H-11,H-8,t1,t1);b.box(x+8,x+8,H-11,H-8,t1-1,t1-1,M.QUADER,FA.dunkel)}
  if(o.ban)for(const x of o.ban)banner(b,x,H-4,t1+2,11,210+((x+n)&31));
  if(tor){b.weg(-tor,tor-1,-4,o.th-1,t0,t1+2);b.weg(-tor+1,tor-2,o.th,o.th,t0,t1+2);b.box(-tor-1,tor,-1,o.th+1,t1+1,t1+1,M.QUADER,FA.sims,4,(x,y)=>x<-tor||x>=tor||y>o.th)}
  b.burg=true;b.bau({mix:{0:'w',1:'w',3:'w'},cg:{2:[4,3,2]}});b.art='mauer';b.L=L;b.H=H/2;YARD(b,1);return b}
/* Tür zum Wehrgang in beliebiger Richtung */
function tuerSchraeg(b,R,W,dx,dz){for(let X=-R;X<R;X++)for(let Z=-R;Z<R;Z++){const u=(X+.5)*dx+(Z+.5)*dz,v=Math.abs((X+.5)*dz-(Z+.5)*dx);if(u<0||v>2.3)continue;b.weg(X,X,W,v>1.2?W+3:W+4,Z,Z)}}
const KRG=(r,x,z)=>Math.hypot(x+.5,z+.5)<=r;
/* Rundturm; off = Himmelsrichtungen [dx,dz] mit Türöffnung zum Wehrgang */
function rundturm(x,z,o={}){const r=(o.r||5.5)*2,H=(o.h||15)*2,y0=o.y??HOF,W=(o.w??MH)*2,th=(o.t||1.5)*2,off=o.off||[],dh=o.dach?Math.round(o.dach*2):0,R=Math.ceil(r)+3,b=new Bld(x,z,0,y0,[-R,R-1,-4,H+(dh?dh+18:16),-R,R-1]),f=o.f||FA.turm,ri=(a,i)=>(X,y,Z)=>KRG(a,X,Z)&&!KRG(i,X,Z),df=o.df||[FA.schiefer,FA.schieferD];
  b.box(-R,R-1,-4,H-1,-R,R-1,M.QUADER,f,0,ri(r,r-th));b.box(-R,R-1,-4,2,-R,R-1,M.QUADER,FA.sockel,1,ri(r+1,r));for(const y of[W-4>12?12:99,H-5])b.box(-R,R-1,y,y,-R,R-1,M.QUADER,FA.sims,0,ri(r,r-1));
  /* Böden */const fl=(y)=>b.box(-R,R-1,y,y,-R,R-1,M.HOLZ,(X,Y,Z)=>Z&1?FA.holz:0x8f633b,5,(X,Y,Z)=>KRG(r-th+.4,X,Z));if(W<H-3)fl(W-1);fl(H-1);
  /* Türen */for(const[dx,dz]of off)if(dx&&dz)tuerSchraeg(b,R,W,dx,dz);else for(let k=0;k<=r+1;k++)for(let q=-2;q<2;q++)for(let y=W;y<W+5;y++){if(y===W+4&&(q===-2||q===1))continue;const X=dx?(dx>0?k:-k-1):q,Z=dz?(dz>0?k:-k-1):q;const i=b.ix(X,y,Z);if(i>=0)b.m[i]=0}
  /* Schießscharten: dunkle Schlitze */for(const y of[6,W>12?17:99,H-10])if(y<H-6)for(const[X,Z,ax]of[[0,1,0],[0,-1,0],[1,0,1],[-1,0,1]]){for(let q=0;q<3;q++){for(let k=Math.ceil(r)+1;k>r-th;k--){const px=ax?(X>0?k:-k-1):0,pz=ax?0:(Z>0?k:-k-1);if(b.hat(px,y+q,pz)){const c=b.ix(px,y+q,pz);if(off.length&&y+q>=W&&y+q<W+6)break;b.m[c]=0;const kx=ax?(X>0?k-1:-k):0,kz=ax?0:(Z>0?k-1:-k);b.set(kx,y+q,kz,M.QUADER,FA.dunkel);break}}}}
  /* Zinnenkranz kragt aus */b.box(-R,R-1,H-3,H-3,-R,R-1,M.QUADER,FA.sims,6,(X,y,Z)=>ri(r+1,r)(X,y,Z)&&((X+Z)&1));b.box(-R,R-1,H-2,H-1,-R,R-1,M.QUADER,(X,y)=>y===H-1?FA.sims:f,6,ri(r+1.2,r-.6));b.box(-R,R-1,H,H+1,-R,R-1,M.QUADER,f,6,ri(r+1.2,r-.2));
  const zi=(X,Z)=>((Math.floor((Math.atan2(X+.5,Z+.5)/TAU+.5)*Math.round(r*1.55))&1)===0);b.box(-R,R-1,H+2,H+4,-R,R-1,M.QUADER,(X,y)=>y===H+4?FA.sims:f,6,(X,y,Z)=>ri(r+1.2,r-.2)(X,y,Z)&&zi(X,Z));
  let top;if(dh){const Y=H+6,rr=r+2.6;for(const[X,Z]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const q=Math.round(r*.62);b.box(X>0?q:-q-1,X>0?q:-q-1,H,Y+3,Z>0?q:-q-1,Z>0?q:-q-1,M.BALKEN,FA.balken,7)}
    for(let y=0;y<=dh;y++){const a=rr*(1-y/dh)**.92,i=Math.max(0,a-2.4);b.box(-R,R-1,Y+y,Y+y,-R,R-1,M.DACH,(X,yy,Z)=>y<1?FA.sims:df[(yy>>1)&1],8,ri(Math.max(a,.8),y>dh-4?0:i))}top=Y+dh;b.box(0,0,top+1,top+8,0,0,M.BALKEN,FA.balken,201);b.set(0,top+9,0,M.BALKEN,FA.gold,201)}
  else{top=H-1;b.box(0,0,H,H+13,0,0,M.BALKEN,FA.balken,201);b.set(0,H+14,0,M.BALKEN,FA.gold,201);const n=o.gn||6;for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,q=(r-2.2)/2;GARN.push({x:x+Math.sin(a)*q,y:y0+H/2,z:z+Math.cos(a)*q,h:a,typ:'bogen'})}}
  if(o.ban)for(const[dx,dz]of o.ban){const k=Math.ceil(r);dz?banner(b,0,H-6,dz>0?k:-k-1,9,212+(dz>0?1:0)):banner(b,0,H-6,dx>0?k:-k-1,9,214+(dx>0?1:0),'z')}
  b.burg=o.burg!==0;b.cl=[4,3,4];b.bau({cl:o.r>4?[5,3,5]:[4,4,4],mix:{0:'w',1:'w'},cg:{6:[5,3,5],8:[6,3,6],5:[7,1,7]}});b.art='turm';b.H=H/2;TURM.push(b);YARD(b,r/2);
  if(o.fahne!==0)FAHNE.push({x:x+.25,y:y0+(top+(dh?9:14))/2+.4,z:z+.25,s:dh?1.2:1.45,b,i:b.cid(0,top+2,0),t:0});return b}
function torhaus(){const b=new Bld(0,-12,0,HOF,[-20,19,-4,70,-12,11]),f=FA.turm,da=WELT.plan&&WELT.plan.f?WELT.plan.f.tor:0;   // Außenseite -z
  for(const s of[-1,1]){const x0=s<0?-18:5,x1=s<0?-6:17;b.box(x0,x1,-4,33,-9,8,M.QUADER,f);b.weg(x0+3,x1-3,10,31,-6,5);b.weg(x0+3,x1-3,0,8,-5,4);b.box(x0,x1,-4,2,-10,-10,M.QUADER,FA.sockel,1);b.box(x0,x1,9,9,-9,8,M.QUADER,FA.sims,0,(x,y,z)=>z===-9||z===8||x===x0||x===x1);
    b.box(x0+3,x1-3,21,21,-6,5,M.HOLZ,FA.holz,5);for(const y of[12,24]){const xm=(x0+x1)>>1;b.weg(xm,xm+1,y,y+4,-9,-9);b.box(xm,xm+1,y,y+4,-8,-8,M.QUADER,FA.dunkel);b.box(xm-1,xm+2,y+5,y+5,-10,-10,M.QUADER,FA.sims,2);b.box(xm-1,xm+2,y-1,y-1,-10,-10,M.QUADER,FA.sims,2)}banner(b,(x0+x1)>>1,s<0?31:31,-10,8,s<0?220:221)}
  /* Durchfahrt mit Bogen, darüber die Torkammer */b.box(-5,4,10,27,-9,-7,M.QUADER,f);b.box(-5,4,10,27,6,8,M.QUADER,f);b.box(-5,4,10,10,-6,5,M.HOLZ,FA.holz,5);b.box(-5,4,26,27,-6,5,M.QUADER,f);for(const z of[-9,-8,-7,6,7,8]){for(const s of[-1,1]){const e=s<0?-5:4;b.box(Math.min(e,e+(s<0?1:-1)),Math.max(e,e+(s<0?1:-1)),9,9,z,z,M.QUADER,f);b.set(e,8,z,M.QUADER,f)}}
  b.box(-6,5,10,11,-10,-10,M.QUADER,FA.sims,2);for(let x=-4;x<=3;x+=3){b.weg(x,x,15,18,-9,-9);b.box(x,x,15,18,-8,-8,M.QUADER,FA.dunkel)}
  /* Pechnasen */b.box(-5,4,24,28,-11,-10,M.QUADER,(x,y)=>y===24||y===28?FA.sims:f,3,(x,y)=>y>24||(x&1)===0);b.box(-5,4,28,29,-9,8,M.QUADER,(x,y)=>y===29?FA.sims:f,3,(x,y,z)=>y===28||z<-7||z>6);b.box(-5,4,30,31,-11,-10,M.QUADER,f,3,x=>((x+5)>>1&1)===0);b.box(-5,4,30,31,8,8,M.QUADER,f,3,x=>((x+5)>>1&1)===0);
  /* Zinnen der beiden Türme */for(const s of[-1,1]){const x0=s<0?-19:4,x1=s<0?-5:18,ra=(x,y,z)=>x===x0||x===x1||z===-10||z===9;b.box(x0+1,x1-1,33,33,-9,8,M.QUADER,FA.sims);b.box(x0,x1,32,32,-10,9,M.QUADER,FA.sims,4,(x,y,z)=>ra(x,y,z)&&((x+z)&1));b.box(x0,x1,33,35,-10,9,M.QUADER,f,4,ra);b.box(x0,x1,36,38,-10,9,M.QUADER,(x,y)=>y===38?FA.sims:f,4,(x,y,z)=>ra(x,y,z)&&(((x+40)>>1)+((z+40)>>1)&1))}
  /* Dächer: Spitzhelme auf den Türmen, Walmdach über der Durchfahrt */const helm=(x0,x1,z0,z1,Y,s)=>{for(const X of[x0+1,x1-1])for(const Z of[z0+1,z1-1])b.box(X,X,Y-7,Y,Z,Z,M.BALKEN,FA.balken,7);for(let k=0;k<30;k++){const q=Math.floor(k/s),X0=x0-1+q,X1=x1+1-q,Z0=z0-1+q,Z1=z1+1-q;if(X0>X1||Z0>Z1){b.box((x0+x1)>>1,(x0+x1)>>1,Y+k,Y+k+3,(z0+z1)>>1,(z0+z1)>>1,M.DACH,FA.gold,8);break}b.box(X0,X1,Y+k,Y+k,Z0,Z1,M.DACH,k<1?FA.sims:k&2?FA.schiefer:FA.schieferD,8,(X,y,Z)=>k<1||X<X0+2||X>X1-2||Z<Z0+2||Z>Z1-2)}};
  if(da&1)for(const s of[-1,1])helm(s<0?-18:5,s<0?-6:17,-9,8,42,2);if(da&2)helm(-5,4,-10,9,37,1.4);
  for(const x of[-7.5,-5.5,-1.5,1.2,5.5,7.5])GARN.push({x,y:HOF+(Math.abs(x)<3?14.5:17),z:-12-(Math.abs(x)<3?3:3.4),h:Math.PI,typ:'bogen',vorn:1});
  b.burg=true;b.bau({cg:{3:[4,3,3],4:[4,3,4],5:[4,1,4],8:[5,3,5]}});b.art='torhaus';b.H=16.5;YARD(b,6)}
/* Tor: Eichenflügel mit Eisenbändern, davor das Fallgitter */
let TOR=null,TOR2=null;
function tor(x,z,y,w,h,hp,gitter){const n=w,H=Math.round(h*2),b=new Bld(x,z,0,y,[-n,n-1,0,H,-3,0]);b.box(-n,n-1,0,H-1,0,0,M.HOLZ,(X,Y)=>Y%4===1?FA.eisen:X===-1||X===0?FA.holzD:X&1?FA.eiche:0x98663c,1,(X,Y)=>!(Y>=H-1&&(X===-n||X===n-1)));for(const s of[-2,1])b.set(s,5,-1,M.HOLZ,FA.gold,1);
  if(gitter)b.box(-n,n-1,0,H-1,-3,-3,M.EISEN,FA.eisen,2,(X,Y)=>(X&1)===0||Y%3===2);b.bau({cl:[3,3,1],gr:99,hp:{1:hp,2:hp*.6},vol:.1});b.art='tor';return b}
function bruecke(){const b=new Bld(0,-24,0,HOF-3,[-7,6,-9,8,-15,17]);b.zaun=true;const o=z=>z>=1?5:4;   // Fahrbahnhöhe in Würfeln (Oberkante 3 bzw. 2,5 m)
  for(let z=-15;z<=17;z++){b.box(-6,5,o(z),o(z),z,z,M.HOLZ,z%2?FA.holz:0x8f633b,1);for(const x of[-5,-1,4])b.set(x,o(z)-1,z,M.BALKEN,FA.balken,2)}
  for(const z of[-12,-6,0,6,12]){for(const x of[-5,4])b.box(x,x,-9,o(z)-2,z,z,M.BALKEN,FA.balken,3);b.box(-6,5,o(z)-2,o(z)-2,z,z,M.BALKEN,FA.balken,3);for(const x of[-7,6])b.box(x,x,o(z)-1,o(z)+3,z,z,M.BALKEN,FA.balken,4)}for(const x of[-7,6])b.box(x,x,6,6,-12,0,M.BALKEN,FA.holz,5);for(const x of[-7,6])b.box(x,x,7,7,1,12,M.BALKEN,FA.holz,5);
  b.bau({cl:[12,1,1],cg:{2:[12,1,6],3:[4,3,1],4:[1,9,1],5:[1,1,6]},hpa:1.6,gr:-3});for(let i=b.first;i<b.last;i++)if(Math.abs(C.lz[i])>7.2&&C.y[i]>HOF-2){C.gr[i]=1;C.lim[i]=2.3}b.art='bruecke'}
/* Steintreppe an der Innenseite: von (x,z) hoch in Richtung ry */
function treppe(x,z,ry,h,y0){FORM=drehForm(x,z,ry);const n=Math.round(h*2),b=new Bld(x,z,ry,y0,[0,n,-3,n,-2,1]);for(let i=0;i<n;i++)b.box(i,i,-3,i,-2,1,M.QUADER,(X,Y)=>Y===i?FA.sims:FA.mauer,200+i);b.burg=true;b.bau();b.art='treppe';const c=Math.cos(ry),s=Math.sin(ry);TREPPE.push({a:[x-c*.8,z+s*.8],b:[x+c*(n*.5+.3),z-s*(n*.5+.3)],h:y0+h})}
/* Bergfried: quadratischer Hauptturm mit Ecktürmchen */
function bergfried(x,z,o={}){const n=o.n||15,H=o.H||92,y0=o.y??KERN.h,ry=o.ry||0,R_=n+4,b=new Bld(x,z,ry,y0,[-R_,R_-1,-4,H+44,-R_,R_-1]),f=FA.kern,ra=(k)=>(X,y,Z)=>X===-k||X===k-1||Z===-k||Z===k-1,ri=(k,t)=>(X,y,Z)=>X<-k+t||X>=k-t||Z<-k+t||Z>=k-t;
  b.box(-n,n-1,-4,H-1,-n,n-1,M.QUADER,f,0,ri(n,4));b.box(-n-1,n,-4,5,-n-1,n,M.QUADER,FA.sockel,1,ra(n+1));for(const y of[6,30,60])if(y<H-10)b.box(-n-1,n,y,y,-n-1,n,M.QUADER,FA.sims,1,ra(n+1));
  /* Ecklisenen */for(const X of[-n-1,n-1])for(const Z of[-n-1,n-1])b.box(X-(X<0?0:1),X+(X<0?2:1),6,H-8,Z-(Z<0?0:1),Z+(Z<0?2:1),M.QUADER,(q,y)=>y%6<3?FA.sims:FA.mauer2,2,(q,y,w)=>q===-n-1||q===n||w===-n-1||w===n);
  /* Fenster */const fe=(k,y,h,w)=>{for(const s of[-1,1])for(let q=0;q<w;q++)for(let j=0;j<h;j++){const e=s<0?-n:n-1;b.weg(k+q,k+q,y+j,y+j,e,e);b.set(k+q,y+j,e-s,M.GLAS,w>1?FA.glas:FA.dunkel,9);b.weg(e,e,y+j,y+j,k+q,k+q);b.set(e-s,y+j,k+q,M.GLAS,w>1?FA.glas:FA.dunkel,9)}};
  for(const y of[14,40])if(y<H-12)for(const k of n>11?[-7,6]:[-4,3])fe(k,y,4,1);for(const y of[48,68])if(y<H-14)for(const k of n>13?[-9,-1,7]:[-6,4])fe(k,y,5,2);
  b.weg(-2,1,0,6,-n-1,-n+3);b.box(-3,2,-1,8,-n-1,-n-1,M.QUADER,FA.sims,1,(X,y)=>X===-3||X===2||y>6);for(const y of[14,29,44,59,74,H-1])if(y===H-1||y<H-8)b.box(-n+4,n-5,y,y,-n+4,n-5,M.HOLZ,(X,Y,Z)=>Z&1?FA.holz:0x8f633b,5,(X,Y,Z)=>y===H-1||!(X>n-9&&Z<-4));
  if(H>60){banner(b,-7,46,-n-1,12,222);banner(b,6,46,-n-1,12,223);banner(b,0,Math.min(80,H-10),-n-1,12,224)}else banner(b,0,H-9,-n-1,Math.min(12,H-18),224);
  /* Zinnenkranz */const k=n+2;b.box(-k,k-1,H-5,H-4,-k,k-1,M.QUADER,FA.sims,3,(X,y,Z)=>ri(k,2)(X,y,Z)&&(y===H-4||((X+Z)&2)));b.box(-k,k-1,H-3,H+2,-k,k-1,M.QUADER,(X,y)=>y===H-1?FA.sims:f,3,ri(k,2));b.box(-k,k-1,H+3,H+5,-k,k-1,M.QUADER,(X,y)=>y===H+5?FA.sims:f,3,(X,y,Z)=>ri(k,2)(X,y,Z)&&((X+40>>1)+(Z+40>>1)&1));
  /* Ecktürmchen mit Spitzdach */if(n>9)for(const X of[-1,1])for(const Z of[-1,1]){const cx=X*(k-2),cz=Z*(k-2),kr=(r)=>(a,y,c)=>Math.hypot(a+.5-cx,c+.5-cz)<=r;b.box(cx-5,cx+4,H-8,H+10,cz-5,cz+4,M.QUADER,(a,y)=>y===H+10?FA.sims:f,4,(a,y,c)=>kr(y<H-5?2.4+(y-H+8)*.5:3.8)(a,y,c)&&!(y>=H&&kr(2.2)(a,y,c)));for(let y=0;y<11;y++)b.box(cx-5,cx+4,H+11+y,H+11+y,cz-5,cz+4,M.DACH,y&2?FA.schiefer:FA.schieferD,6,kr(Math.max(.8,4.6*(1-y/11))));b.set(X>0?cx:cx-1,H+22,Z>0?cz:cz-1,M.DACH,FA.gold,6)}
  /* Zeltdach */const e=n-1,Y=H+5;for(const X of[-n+3,n-4])for(const Z of[-n+3,n-4])b.box(X,X,H,Y+3,Z,Z,M.BALKEN,FA.balken,7);const dh=Math.min(26,Math.round(n*1.7));for(let y=0;y<=dh;y++){const q=Math.round(e*(1-y/(dh+1)));b.box(-q,q-1,Y+y,Y+y,-q,q-1,M.DACH,y<1?FA.sims:(y>>1)&1?FA.schiefer:FA.schieferD,8,(a,yy,c)=>y>dh-4||ri(q,2)(a,yy,c))}const T=Y+dh+1;b.box(0,0,T,T+10,0,0,M.BALKEN,FA.balken,201);b.set(0,T+11,0,M.BALKEN,FA.gold,201);
  for(const[p,q,h]of[[-5,-6.2,Math.PI],[-1.7,-6.2,Math.PI],[1.7,-6.2,Math.PI],[5,-6.2,Math.PI],[6.2,0,Math.PI/2],[-6.2,0,-Math.PI/2]]){const[gx,gz]=dreh_(x,z,ry,p*n/15.5,q*n/15.5);GARN.push({x:gx,y:y0+H/2,z:gz,h:h+ry,typ:'bogen'})}
  b.burg=true;b.bau({cl:[5,4,5],hp:{0:1.15,9:.5},mix:{0:'w',1:'w'},cg:{5:[7,1,7],8:[6,3,6],2:[3,6,3],9:[2,5,2]}});b.art='bergfried';b.H=H/2;YARD(b,9.5);FAHNE.push({x:b.x+.25,y:y0+(T+11)/2+.4,z:b.z+.25,s:1.3+n*.06,b,i:b.cid(0,T+2,0),t:0});return b}
let BERG=null;
/* ---------- Häuser ---------- */
/* Länge L (First, lokal x), Breite W, nf Stockwerke; fach = Fachwerk */
function haus(x,z,ry,o){const l=Math.round(o.L),w=Math.round(o.W),fh=o.scheune?8:6,nf=o.nf||2,H=fh*nf+1,b=new Bld(x,z,ry,undefined,[-l-2,l+1,-4,H+w+9,-w-3,w+2]),rnd=srand((x*7+z*13)|0),pz=hexZ(o.tint||FA.putz),bk=hexZ(o.fach||FA.balken),wd=(X,y,Z)=>X===-l||X===l-1||Z===-w||Z===w-1;
  const df=o.df||[FA.ziegel,FA.ziegelD],holz=o.scheune,m0=holz?M.HOLZ:M.PUTZ;
  /* Wände mit Giebel */const gie=y=>y<H?w:w-(y-H)-1;b.box(-l,l-1,-4,H+w,-w,w-1,m0,(X,y,Z)=>holz?((X===-l||X===l-1?Z:X)&1?FA.holz:0x8f633b):pz,0,(X,y,Z)=>{const g=gie(y);if(y>=H&&!(X===-l||X===l-1))return false;return wd(X,y,Z)&&(y<H||Z>=-g&&Z<g)});b.box(-l,l-1,-4,0,-w,w-1,M.STEIN,FA.sockel,1,wd);
  if(!holz){/* Fachwerk */const fa=(X,y,Z)=>{const s=X===-l||X===l-1?Z+w:X+l,L=X===-l||X===l-1?2*w:2*l,yy=y-1;if(y<1)return false;if((X===-l||X===l-1)&&(Z===-w||Z===w-1))return true;if(y<=H&&yy%fh===fh-1||y===1)return true;if(y>H)return(s===(L>>1)||(y-H)%4===0||Math.abs(Z<0?Z+gie(y):Z-gie(y)+1)<1);const k=s%6;if(k===0&&s>1&&s<L-2)return true;const bl=Math.floor(s/6),ed=bl===0||s>L-6;return ed&&(yy%fh)===(bl===0?k:5-k)};
    if(o.fach)b.box(-l,l-1,1,H+w,-w,w-1,M.BALKEN,bk,2,(X,y,Z)=>b.hat(X,y,Z)&&wd(X,y,Z)&&fa(X,y,Z));else b.box(-l,l-1,1,H,-w,w-1,M.STEIN,FA.sims,2,(X,y,Z)=>wd(X,y,Z)&&((X===-l||X===l-1)&&(Z===-w||Z===w-1)||y%fh===0));
    /* Fenster, Läden, Blumenkästen, Tür */const lad=[0x3f8f5a,0x2f63a8,0xb4342b][Math.floor(rnd()*3)],blu=[0xff5a5a,0xffd23a,0xff8ad0];for(let f=0;f<nf;f++){const y=1+f*fh+2;for(const s of[-1,1]){const e=s<0?-w:w-1;for(let X=-l+2;X<l-3;X+=6){if(f===0&&s>0&&X>=-3&&X<3){continue}b.box(X+1,X+2,y,y+2,e,e,M.GLAS,FA.glas,9);if(o.fach){for(const q of[0,3])b.box(X+q,X+q,y,y+2,e+s,e+s,M.HOLZ,lad,10);b.box(X+1,X+2,y-1,y-1,e+s,e+s,M.HOLZ,q=>blu[(q+f)&1?0:1+(f&1)],10)}}
      const ex=s<0?-l:l-1;for(let Z=-w+2;Z<w-3;Z+=6)b.box(ex,ex,y,y+2,Z+1,Z+2,M.GLAS,FA.glas,9)}}
    b.box(-1,0,H+Math.round(w*.35),H+Math.round(w*.35)+1,0,0,M.GLAS,FA.glas,9,()=>false);for(const ex of[-l,l-1])b.box(ex,ex,H+2,H+3,-1,0,M.GLAS,FA.glas,9);b.weg(-1,1,1,5,w-1,w-1);b.box(-1,1,1,4,w-1,w-1,M.HOLZ,(X,y)=>X===1&&y===2?FA.gold:lad,11);b.box(-2,2,5,5,w-1,w,M.BALKEN,bk,12);b.box(-1,1,0,0,w,w+1,M.STEIN,FA.sockel,1)}
  else for(const ex of[-l,l-1]){b.weg(ex,ex,1,7,-3,2);b.box(ex,ex,8,8,-4,3,M.BALKEN,FA.balken,2);for(const q of[-4,3])b.box(ex,ex,0,8,q,q,M.BALKEN,FA.balken,2);b.weg(ex,ex,-4,0,-3,2)}
  /* Decken, Pfosten */for(let f=1;f<=nf;f++)b.box(-l+1,l-2,f*fh,f*fh,-w+1,w-2,M.HOLZ,(X,y,Z)=>Z&1?FA.holz:0x8f633b,5,X=>!holz||Math.abs(X)>l*.5);b.box(0,0,1,H-1,0,0,M.BALKEN,FA.balken,13);
  /* Dach: je Würfel Höhe ein Würfel nach innen, zwei dick, mit First */for(let k=-1;k<=w;k++){const y=H+k;for(const s of[-1,1]){const Z=s>0?w-k:-w-1+k;b.box(-l-1,l,y-1,y,Z,Z,M.DACH,(X,yy)=>X===-l-1||X===l?ton(df[1],.86):df[(k+4>>1)&1],8);b.box(-l-1,l,y,y,Z+s,Z+s,M.DACH,df[(k+4>>1)&1],8)}}b.box(-l-1,l,H+w+1,H+w+1,-1,0,M.DACH,ton(df[1],.8),8);
  if(!holz){const cx=Math.round(l*.45);b.box(cx,cx+2,H+2,H+w+5,2,4,M.ZIEGEL,0xb8644a,14,(X,y,Z)=>y>=H+w-4);b.box(cx-0,cx+2,H+w+6,H+w+6,2,4,M.STEIN,FA.sims,14)}
  b.bau({cl:[5,3,5],mix:{0:'w',1:'w',2:'w',10:'w'},cg:{8:[6,2,4],9:[2,3,2],5:[7,1,6],11:[3,5,3],13:[1,20,1]}});YARD(b,Math.max(l,w)/2+1.2);return b}
function kirche(x,z,ry){const b=new Bld(x,z,ry,undefined,[-7,6,-4,58,-7,6]),f=0xf6eeda,wd=(X,y,Z)=>X===-5||X===4||Z===-5||Z===4;b.box(-5,4,-4,27,-5,4,M.PUTZ,f,0,wd);b.box(-6,5,-4,1,-6,5,M.STEIN,FA.sockel,1,(X,y,Z)=>X===-6||X===5||Z===-6||Z===5);for(const y of[10,20,28])b.box(-6,5,y,y,-6,5,M.STEIN,FA.sims,1);b.box(-1,0,1,5,4,5,M.HOLZ,FA.eiche,11);b.box(-2,1,6,6,5,5,M.STEIN,FA.sims,1);
  for(const y of[13,22])for(const s of[-5,4]){b.box(-1,0,y,y+3,s,s,M.GLAS,y>20?FA.dunkel:0x9a6fe0,9);b.box(s,s,y,y+3,-1,0,M.GLAS,y>20?FA.dunkel:0x9a6fe0,9)}for(let y=0;y<24;y++){const q=Math.max(1,Math.round(7*(1-y/24)));b.box(-q,q-1,29+y,29+y,-q,q-1,M.DACH,(y>>1)&1?FA.schiefer:FA.schieferD,8,(X,Y,Z)=>y>20||X<-q+2||X>=q-2||Z<-q+2||Z>=q-2)}b.box(0,0,53,57,0,0,M.BALKEN,FA.gold,201);b.box(-1,1,55,55,0,0,M.BALKEN,FA.gold,201);b.bau({cl:[4,3,4],cg:{8:[4,3,4]}});YARD(b,5);
  const c=Math.round(Math.cos(ry)),s=Math.round(Math.sin(ry));haus(x-12*s,z-12*c,ry+Math.PI/2,{L:17,W:8,nf:2,tint:f,df:[FA.schiefer,FA.schieferD]})}
function zaun(pts){for(let k=0;k<pts.length-1;k++){const[a,c]=[pts[k],pts[k+1]],n=Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/2);for(let i=0;i<n;i+=4){const x=lerp(a[0],c[0],(i+2)/n),z=lerp(a[1],c[1],(i+2)/n),qx=Math.abs(c[0]-a[0])>Math.abs(c[1]-a[1]),b=new Bld(x,z,qx?0:Math.PI/2,undefined,[-8,7,-4,6,0,0]);b.zaun=true;for(let q=-8;q<8;q+=4)b.box(q,q,-4,3,0,0,M.BALKEN,FA.holzD,1);b.box(-8,7,1,1,0,0,M.BALKEN,FA.holz,2);b.box(-8,7,2,2,0,0,M.BALKEN,FA.holz,3,()=>false);b.box(-8,7,3,3,0,0,M.BALKEN,FA.holz,2);b.bau({cl:[4,1,1],cg:{1:[1,9,1]},hpa:.3,vol:.05})}}}
function brunnen(x,z){const b=new Bld(x,z,0,undefined,[-6,5,-3,10,-6,5]);b.zaun=true;b.box(-6,5,-3,1,-6,5,M.STEIN,FA.sockel,1,(X,y,Z)=>KRG(4.2,X,Z)&&!KRG(2.8,X,Z));b.box(-6,5,2,2,-6,5,M.STEIN,FA.sims,1,(X,y,Z)=>KRG(4.4,X,Z)&&!KRG(2.8,X,Z));b.box(-4,3,-1,-1,-4,3,M.GLAS,0x2f8fd0,9,(X,y,Z)=>KRG(2.8,X,Z));for(const X of[-4,3])b.box(X,X,0,7,0,0,M.BALKEN,FA.balken,3);b.box(-3,2,6,6,0,0,M.BALKEN,FA.holz,3);for(let k=0;k<4;k++){b.box(-5,4,7+k,7+k,3-k,3-k,M.DACH,k&1?FA.ziegel:FA.ziegelD,8);b.box(-5,4,7+k,7+k,-3+k,-3+k,M.DACH,k&1?FA.ziegel:FA.ziegelD,8)}b.bau();b.brunnen=true;return b}
/* Marktstand mit gestreiftem Tuch, Kisten und Fässern */
function stand(x,z,ry,f1,f2=FA.weiss){const b=new Bld(x,z,ry,undefined,[-5,4,-2,8,-3,4]);b.zaun=true;for(const X of[-4,3])for(const Z of[-2,2])b.box(X,X,-2,5,Z,Z,M.BALKEN,FA.balken,1);b.box(-4,3,1,1,1,2,M.HOLZ,FA.holz,2);b.box(-4,3,0,0,2,2,M.HOLZ,FA.holzD,2);for(let X=-4;X<4;X+=2)b.box(X,X,2,2,1,1,M.HOLZ,[0xe0482e,0xf4a21f,0x5cab42,0xb070d0][(X+4)>>1],3);for(let k=0;k<6;k++)b.box(-5,4,7-(k>>1),7-(k>>1),k-2,k-2,M.TUCH,X=>X&1?f1:f2,4);b.bau({cl:[4,4,4],hpa:.5})}
function kram(x,z,ry,a){const b=new Bld(x,z,ry,undefined,[-4,4,-1,5,-4,4]);b.zaun=true;if(a===0){b.box(-3,-1,-1,2,-2,0,M.HOLZ,(X,y)=>y===2?FA.sims:FA.holz,1);b.box(1,3,-1,1,-1,1,M.HOLZ,FA.holzD,2);b.box(-2,0,3,4,-2,-1,M.HOLZ,0x8f633b,3)}else if(a===1){b.box(-3,2,-1,1,-2,1,M.TUCH,(X,y,Z)=>(X+y)%3===0?0xc99a38:FA.stroh,1);b.box(-2,1,2,3,-2,1,M.TUCH,(X,y,Z)=>(X+y)%3===0?0xc99a38:FA.stroh,2)}else for(const[X,Z]of[[-3,-1],[0,-2],[0,1]]){b.box(X,X+1,-1,2,Z,Z+1,M.HOLZ,(q,y)=>y===0||y===2?FA.eisen:FA.holz,1+X+4+Z)}b.bau({cl:[4,3,4],hpa:.5})}
/* Zelt: Stoffkegel mit Streifen, Mast und Wimpel */
function zelt(x,z,r,h,t){const R=Math.round(r*2),H=Math.round(h*2),b=new Bld(x,z,0,undefined,[-R-2,R+1,-2,H+6,-R-2,R+1]);b.zaun=true;const s=(X,Z)=>Math.floor((Math.atan2(X+.5,Z+.5)/TAU+.5)*12)&1,w=Math.round(H*.4);
  for(let y=-1;y<=H;y++){const a=y<w?R:Math.max(.8,(R+1)*(1-(y-w)/(H-w))),i=y<w?a-1.1:Math.max(0,a-1.6);b.box(-R-2,R+1,y,y,-R-2,R+1,M.TUCH,(X,Y,Z)=>y===w?FA.gold:s(X,Z)?hexZ(t):FA.weiss,1,(X,Y,Z)=>KRG(a,X,Z)&&!KRG(i,X,Z)&&!(y<w-1&&Z>0&&X>=-1&&X<1))}b.box(0,0,H,H+4,0,0,M.BALKEN,FA.balken,201);b.bau({cl:[4,3,4],vol:.05,hpa:1.2});FAHNE.push({x:b.x+.25,y:b.y0+(H+5)/2,z:b.z+.25,s:.65,b,i:b.cid(0,H+3,0),t:1})}
function palisade(x0,x1,z){for(let x=x0;x<x1;x+=7){const b=new Bld(x+3.5,z,0,undefined,[-7,6,-4,7,0,0]);b.zaun=true;for(let q=-7;q<7;q++){const g=Math.round((groundH(b.x+q*.5+.25,z)-b.y0)*2),h=4+(hsh(q,x,3)*2|0);b.box(q,q,-4,g+h,0,0,M.BALKEN,(X,y)=>y===g+h?0xc99a62:q&1?FA.holz:FA.holzD,200+q+7)}b.bau({vol:.05,hpa:.8})}}


/* ---------- Zerstörung ---------- */
function cellAt(x,z){const a=(x+HW)/2|0,b=(z+HW)/2|0;return a<0||b<0||a>=RZN||b>=RZN?null:CG[b*RZN+a]}
function chunkAt(x,y,z,r=0){const l=cellAt(x,z);if(!l)return -1;for(const i of l){if(C.st[i]!==0||Math.abs(y-C.y[i])>C.hy[i]+r)continue;const b=BL[C.b[i]],dx=x-b.x,dz=z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;if(Math.abs(lx-C.lx[i])<C.hx[i]+r&&Math.abs(lz-C.lz[i])<C.hz[i]+r)return i}return -1}
function detach(i,vx,vy,vz,sp=1){if(C.st[i]!==0&&C.st[i]!==2)return;const was=C.st[i];C.st[i]=1;C.t[i]=0;C.vx[i]=vx;C.vy[i]=vy;C.vz[i]=vz;C.wx[i]=R(-2.4,2.4)*sp;C.wy[i]=R(-1.5,1.5)*sp;C.wz[i]=R(-2.4,2.4)*sp;dyn.push(i);if(was===0){const b=BL[C.b[i]];b.dirty=b.dirty||.12;if(!b.zaun)lostC++}
  if(C.mat[i]===M.GLAS||C.mat[i]===M.FASSADE||C.mat[i]===M.LAMPE){C.st[i]=3;wrC(i);if(Math.random()<.5)for(let k=0;k<4;k++)spark(C.x[i],C.y[i],C.z[i],vx*.4+R(-3,3),vy*.4+R(0,3),vz*.4+R(-3,3),'glas')}}
function blast(x,y,z,rad,pow,push=1){if(gesperrt(x,y,z)){kuppelTreffer(x,y,z,Math.min(2,.4+pow*.008));return 0}let n=0,mat=-1;for(const b of BL){if(Math.hypot(b.x-x,b.z-z)>b.r+rad+12)continue;for(let i=b.first;i<b.last;i++){const s=C.st[i];if(s===3||s===1)continue;const dx=C.x[i]-x,dy=C.y[i]-y,dz=C.z[i]-z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d>rad)continue;const f=1-d/rad;
      if(s===0){C.hp[i]-=pow*(f*.9+.2);if(C.hp[i]>0)continue}else if(f<.35)continue;const k=(3+9*f)*push*(.5+Math.random()*.8)/(d+.4);detach(i,dx*k+R(-1,1),Math.abs(dy)*k*.6+R(1,5)*f*push,dz*k+R(-1,1),1+2*f);n++;mat=C.mat[i];if(n<14&&push>0)splitter(i,dx*k*.6,R(2,6),dz*k*.6);
      if(n%4===0)puff(C.x[i],C.y[i],C.z[i],mat===M.HOLZ||mat===M.BALKEN||mat===M.TUCH?'dust':'mauer',R(1.4,2.8))}}if(n>8)SND.rumble(x,z,Math.min(1,n/60));return n}
/* kleine Würfel in der Farbe des Bruchstücks */
const MATF=[0xf1e4c4,0xb8644a,0xb85038,0x9a6b40,0x8fd3ff,0xb0a898,0x6b4a30,0x999999,0x8fd3ff,0xffffff,0xcfc3a8,0x5b626b,0xd8cbb0,0x8fe8ff,0x6f7c9a];
function splitter(i,vx,vy,vz){const f=MATF[C.mat[i]];for(let q=0;q<2;q++)rock(C.x[i]+R(-.7,.7),C.y[i]+R(-.6,.6),C.z[i]+R(-.6,.6),vx+R(-3,3),vy+R(0,3),vz+R(-3,3),R(.12,.26),f)}
const LAG=[];                                  // zeitversetztes Nachbröckeln
/* Einzelnes Nachbröckeln, für Häuser draußen übernimmt einsturz.js */
function statik(b){const s=support(b);let n=0;for(let i=b.first;i<b.last;i++)if(C.st[i]===0&&!C.del[i]&&s[i-b.first]>C.lim[i]){C.del[i]=.02+Math.random()*.28+(s[i-b.first]>90?0:.35);LAG.push(i);n++}if(n>14)SND.rumble(b.x,b.z,Math.min(1,n/80))}
function updChunks(dt){
  for(const b of BL)if(b.dirty>0&&(b.dirty-=dt)<=0){b.dirty=0;NAVD.add(b);statik(b)}
  for(let k=LAG.length-1;k>=0;k--){const i=LAG[k];if((C.del[i]-=dt)<=0){C.del[i]=0;LAG.splice(k,1);if(C.st[i]===0){detach(i,R(-.6,.6),R(-.5,.2),R(-.6,.6),.6);if(Math.random()<.16)puff(C.x[i],C.y[i],C.z[i],'mauer',R(1.5,3))}}}
  for(let k=dyn.length-1;k>=0;k--){const i=dyn[k];if(C.st[i]!==1){dyn[k]=dyn[dyn.length-1];dyn.pop();continue}
    C.t[i]+=dt;C.vy[i]-=9.8*dt;C.x[i]+=C.vx[i]*dt;C.y[i]+=C.vy[i]*dt;C.z[i]+=C.vz[i]*dt;const q=i*4;let a=C.q[q],b=C.q[q+1],c=C.q[q+2],d=C.q[q+3];const wx=C.wx[i]*dt*.5,wy=C.wy[i]*dt*.5,wz=C.wz[i]*dt*.5;
    let na=a+wx*d+wy*c-wz*b,nb=b+wy*d+wz*a-wx*c,nc=c+wz*d+wx*b-wy*a,nd=d-wx*a-wy*b-wz*c;const l=1/Math.hypot(na,nb,nc,nd);a=C.q[q]=na*l;b=C.q[q+1]=nb*l;c=C.q[q+2]=nc*l;d=C.q[q+3]=nd*l;
    const r0=Math.abs(2*(a*b+d*c)),r1=Math.abs(1-2*(a*a+c*c)),r2=Math.abs(2*(b*c-d*a)),bl=BL[C.b[i]],HX=Math.abs(bl.c)*C.hx[i]+Math.abs(bl.s)*C.hz[i],HZ=Math.abs(bl.s)*C.hx[i]+Math.abs(bl.c)*C.hz[i],ex=r0*HX+r1*C.hy[i]+r2*HZ,g=surfH(C.x[i],C.z[i])+ex*.8;
    if(C.y[i]<g){const im=-C.vy[i];C.y[i]=lerp(C.y[i],g,.6);C.vy[i]=im>2?im*.18:0;const f=Math.exp(-dt*7);C.vx[i]*=f;C.vz[i]*=f;C.wx[i]*=f;C.wy[i]*=f;C.wz[i]*=f;if(im>5&&Math.random()<.12)puff(C.x[i],C.y[i],C.z[i],'mauer',R(1.2,2.4));
      // flach hinlegen: dünnste Achse nach oben drehen
      let ax=0,ay=1,az=0;if(HX<=C.hy[i]&&HX<=HZ){ax=1;ay=0}else if(HZ<C.hy[i]){az=1;ay=0}const ux=2*(b*az-c*ay),uy=2*(c*ax-a*az),uz=2*(a*ay-b*ax);let vx=ax+d*ux+(b*uz-c*uy),vy=ay+d*uy+(c*ux-a*uz),vz=az+d*uz+(a*uy-b*ux);const sg=vy<0?-1:1;C.wx[i]+=-vz*sg*dt*16;C.wz[i]+=vx*sg*dt*16;
      if(C.t[i]>.7&&Math.hypot(C.vx[i],C.vz[i])<.25&&Math.abs(vy)>.93||C.t[i]>5){C.st[i]=2;C.y[i]-=ex*.12;if(drin(C.x[i],C.z[i],1)){const k2=rI(Math.floor(C.z[i])+HW)*HN+rI(Math.floor(C.x[i])+HW);RUB[k2]=Math.min(1.7,RUB[k2]+C.vol[i]*DENS[C.mat[i]]*.8)}}}
    if(C.y[i]<-30)C.st[i]=3;wrC(i)}
  flushC()}
/* Bruchstück-Textur: nur die geänderten Zeilen zur Grafikkarte schicken */
function flushC(){if(!chDirty)return;chDirty=false;const pr=renderer.properties.get(chTex),gl=renderer.getContext();if(!pr.__webglTexture||chTex.version!==pr.__version||rHi-rLo>CMAX/CROW*.7){chTex.needsUpdate=true}
  else{renderer.state.activeTexture(gl.TEXTURE0);renderer.state.bindTexture(gl.TEXTURE_2D,pr.__webglTexture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texSubImage2D(gl.TEXTURE_2D,0,0,rLo,CROW*2,rHi-rLo+1,gl.RGBA,gl.FLOAT,chD.subarray(rLo*CROW*8,(rHi+1)*CROW*8))}rLo=1e9;rHi=-1}
const NAVD=new Set();                            // Bauwerke, deren Durchgänge neu zu prüfen sind
let burgN=0;function burgHeil(){let n=0;if(!burgN)for(const b of BL)if(b.burg)burgN+=b.n0;for(const b of BL)if(b.burg)for(let i=b.first;i<b.last;i++)if(C.st[i]===0)n++;return n/Math.max(1,burgN)}
