/* ========== Würfel-Baukasten: Bauteile aus Würfeln, Farben, Netz mit zusammengefassten Flächen, Würfel-Material ========== */
function hsh(x,y,z){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1440662683);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function rausch(x,y,z,s){x/=s;y/=s;z/=s;const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),fx=x-xi,fy=y-yi,fz=z-zi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);let r=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)r+=hsh(xi+a,yi+b,zi+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return r}
const hexZ=h=>typeof h==='number'?h:parseInt(h.slice(1),16);
const ton=(c,f)=>{c=hexZ(c);const g=v=>Math.max(0,Math.min(255,Math.round(f<=1?v*f:v+(255-v)*(f-1))));return g(c>>16&255)<<16|g(c>>8&255)<<8|g(c&255)};
/* Farbnamen; alles mit m_ oder ml_ davor leuchtet */
const FEST={track:'#2f2f34',trackL:'#55555c',wheel:'#3b3b3e',hub:'#70757a',metal:'#6a7178',black:'#17151a',white:'#f5f5f5',lamp:'#ffe08a',wood:'#9a7448',woodM:'#7a5230',woodD:'#5a3a20',rope:'#c0a468',glass:'#8fd3ff',tail:'#ff3b30',chrome:'#d3dade',canvas:'#8b8465',redM:'#c9342a',yelM:'#f4c21f',
  skinM:'#f1c49a',skinD:'#d9a077',beard:'#f2f2ee',beardD:'#d8d8d2',hairV:'#a5532a',hairW:'#8a4120',boot:'#2c2430',ivory:'#efe3c2',ivoryD:'#cdbb8e',straw:'#d9b65a',strawD:'#b8923e',tealD:'#12605e',void:'#0b0810',bone:'#e6e0cf',moss:'#5f8a3e',mossL:'#7aa653',lip:'#a83a4a',wing:'#8e241b',eisen:'#5b626b',eisenL:'#89929c',stein:'#a9a397',steinD:'#8a8478',seil:'#d2b878'};
class VoxPart{
  constructor(pid=0){this.pid=pid;this.m=new Map()}
  key(x,y,z){return x+','+y+','+z}
  put(x,y,z,k,t){this.m.set(x+','+y+','+z,{x,y,z,k,t,pid:this.pid});return this}
  box(x0,x1,y0,y1,z0,z1,k,f){for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){if(f&&!f(x,y,z))continue;this.put(x,y,z,typeof k==='function'?k(x,y,z):k)}return this}
  paint(x,y,z,k){const v=this.m.get(x+','+y+','+z);if(v)v.k=k;return this}
  carve(f){for(const[q,v]of this.m)if(f(v.x,v.y,v.z))this.m.delete(q);return this}
  /* Stange aus Würfeln von a nach b, halbe Dicke r */
  stab(a,b,r,k){const n=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2]))*1.5)||1;for(let i=0;i<=n;i++){const t=i/n,c=[0,1,2].map(q=>a[q]+(b[q]-a[q])*t),lo=c.map(v=>Math.round(v-r)),hi=c.map(v=>Math.round(v+r-(r%1?0:1)));this.box(lo[0],Math.max(lo[0],hi[0]),lo[1],Math.max(lo[1],hi[1]),lo[2],Math.max(lo[2],hi[2]),k)}return this}
  /* oberer und unterer Teil getrennt, damit Gelenke knicken */
  teil(f){const p=new VoxPart(this.pid);for(const[q,v]of this.m)if(f(v.x,v.y,v.z)){p.m.set(q,v);this.m.delete(q)}return p}
}
const sym=(h,x0,x1,y0,y1,z0,z1,k,f)=>{for(const s of[1,-1])h.box(s>0?x0:-x1,s>0?x1:-x0,y0,y1,z0,z1,k,f)};
const cylZ=(p,cx,cy,r0,r1,z0,z1,k)=>{const q=Math.ceil(r1);for(let x=-q;x<=q;x++)for(let y=-q;y<=q;y++){const d=Math.hypot(x,y);if(d<=r1+.3&&d>=r0)for(let z=z0;z<=z1;z++)p.put(cx+x,cy+y,z,typeof k==='function'?k(x,y,z):k)}};
const cylX=(p,cy,cz,r0,r1,x0,x1,k)=>{const q=Math.ceil(r1);for(let y=-q;y<=q;y++)for(let z=-q;z<=q;z++){const d=Math.hypot(y,z);if(d<=r1+.3&&d>=r0)for(let x=x0;x<=x1;x++)p.put(x,cy+y,cz+z,typeof k==='function'?k(x,y,z):k)}};
/* Farbe eines Würfels: Lack (base, dark, light) oder fester Name oder Zahl; Ergebnis 0xLRRGGBB, L = leuchtet */
function lackFarbe(S){const memo=new Map(),b=(S.base||['#888888']).map(hexZ),L={dark:hexZ(S.dark||'#444444'),light:hexZ(S.light||'#bbbbbb')};
  return v=>{const k=v.k;if(typeof k==='number')return k;if(k==='base')return b.length===1?b[0]:b[Math.min(b.length-1,Math.floor(clamp((rausch(v.x+v.pid*37,v.y*1.4,v.z+v.pid*11,4.5)-.2)/.6,0,.999)*b.length))];
    let c=memo.get(k);if(c===undefined){const h=L[k]??(S.x&&S.x[k])??FEST[k];c=hexZ(h??(k[0]==='#'?k:'#ff00ff'));if(k==='lamp'||k[0]==='m'&&(k[1]==='_'||k[1]==='l'&&k[2]==='_'))c+=0x1000000;memo.set(k,c)}return c}}
/* L: [{p: Bauteil, o: Versatz in Würfeln, b: Knochen, vs: eigene Würfelgröße, bf: Knochen je Ecke}] */
const VD=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function voxGeo(L,vs,farbe,art=''){const P=[],N=[],A=[],V=[],B=[],T=[],I=[];
  for(const{p,o=[0,0,0],b=0,vs:v2,bf}of L){const s=v2||vs;if(!p.m.size)continue;let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const v of p.m.values()){lo=[Math.min(lo[0],v.x),Math.min(lo[1],v.y),Math.min(lo[2],v.z)];hi=[Math.max(hi[0],v.x),Math.max(hi[1],v.y),Math.max(hi[2],v.z)]}
    const D=[hi[0]-lo[0]+1,hi[1]-lo[1]+1,hi[2]-lo[2]+1],G=new Int32Array(D[0]*D[1]*D[2]),pal=[null],pi=new Map(),at=(x,y,z)=>x<0||y<0||z<0||x>=D[0]||y>=D[1]||z>=D[2]?0:G[(y*D[2]+z)*D[0]+x];
    for(const v of p.m.values()){const c=farbe(v),q=v.t===undefined?c:c+'t'+v.t;let i=pi.get(q);if(!i){i=pal.length;pal.push([c,v.t]);pi.set(q,i)}G[((v.y-lo[1])*D[2]+v.z-lo[2])*D[0]+v.x-lo[0]]=i}
    for(let f=0;f<6;f++){const a=f>>1,u=(a+1)%3,w=(a+2)%3,sg=f&1?-1:1,U=D[u],W=D[w],M=new Int32Array(U*W),c=[0,0,0];
      for(let q=0;q<D[a];q++){let any=false;for(let j=0;j<W;j++)for(let i=0;i<U;i++){c[a]=q;c[u]=i;c[w]=j;const h=at(c[0],c[1],c[2]);let m=0;if(h){c[a]=q+sg;if(!at(c[0],c[1],c[2])){m=h;any=true}}M[j*U+i]=m}
        if(!any)continue;for(let j=0;j<W;j++)for(let i=0;i<U;){const m=M[j*U+i];if(!m){i++;continue}let e=1;while(i+e<U&&M[j*U+i+e]===m)e++;let g=1;out:while(j+g<W){for(let k=0;k<e;k++)if(M[(j+g)*U+i+k]!==m)break out;g++}
          for(let y=0;y<g;y++)for(let x=0;x<e;x++)M[(j+y)*U+i+x]=0;const i0=P.length/3,[col,t]=pal[m];
          for(const[x,y]of[[0,0],[e,0],[e,g],[0,g]]){c[a]=q+(sg>0?1:0);c[u]=i+x;c[w]=j+y;const X=[c[0]+lo[0],c[1]+lo[1],c[2]+lo[2]],px=(X[0]-.5+o[0])*s,py=(X[1]-.5+o[1])*s,pz=(X[2]-.5+o[2])*s;P.push(px,py,pz);N.push(a===0?sg*127:0,a===1?sg*127:0,a===2?sg*127:0,0);A.push(col>>16&255,col>>8&255,col&255,col>=0x1000000?255:0);V.push(X[0],X[1],X[2],p.pid%97);T.push(t===undefined?-999:t);B.push(bf?bf(px,py,pz):b)}
          I.push(...(sg>0?[i0,i0+1,i0+2,i0,i0+2,i0+3]:[i0,i0+2,i0+1,i0,i0+3,i0+2]));i+=e}}}}
  const g=new THREE.BufferGeometry(),n=P.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(N),4,true));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(A),4,true));g.setAttribute('aV',new THREE.BufferAttribute(new Int16Array(V),4));
  if(art==='haut'){const si=new Uint8Array(n*4),sw=new Uint8Array(n*4);for(let i=0;i<n;i++){si[i*4]=B[i];sw[i*4]=255}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true))}
  else if(art==='kn')g.setAttribute('aB',new THREE.BufferAttribute(new Float32Array(B),1));g.setAttribute('aT',new THREE.Float32BufferAttribute(T,1));
  g.setIndex(I);g.computeBoundingSphere();return g}
/* GLSL: Zufall je Würfel und feine Würfelkante */
const WUE=`
float h31(vec3 p){p=fract(p*.1031+.11);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float rand(vec3 v,vec3 n){vec3 f=abs(fract(v)-.5)*2.*(1.-abs(n));float e=max(f.x,max(f.y,f.z));vec3 w=fwidth(v);float q=max(w.x,max(w.y,w.z));return smoothstep(.84-q*2.,1.,e)*(1.-smoothstep(.08,.34,q));}
`;
/* Material für Wesen, Panzer, Gerät, Felsen */
function voxMat(o={}){const m=new THREE.MeshStandardMaterial({roughness:o.r??.82,metalness:0,envMapIntensity:1});const W=v=>({value:v});
  m.userData.u={uMc:W(new THREE.Color(1,.6,.2)),uGl:W(1),uFl:W(0),uIce:W(0),uDis:W(0),uBu:W(0),uBurn:W(0),uHit:W(0),uOL:W(0),uOR:W(0),uLamp:W(0)};
  return patch(m,'vox'+(o.nah?1:0)+(o.fern?'f':''),s=>{
    s.vertexShader=rep(s.vertexShader,[['#include <common>','#include <common>\nuniform vec2 uOff;uniform vec4 uFen;attribute vec4 aC,aV;attribute float aT;varying vec4 vCo;varying vec3 vV,vVn;varying vec2 vTr;'],['#include <begin_vertex>',`#include <begin_vertex>
     vCo=vec4(pow(aC.rgb,vec3(2.2)),aC.a);vV=aV.xyz+aV.w*0.;vVn=normal;vTr=vec2(aT,position.x);
     #ifdef USE_INSTANCING
     ${o.fern?'vec4 iP=modelMatrix*vec4(instanceMatrix[3].xyz,1.);if(iP.x>uFen.x&&iP.x<uFen.z&&iP.z>uFen.y&&iP.z<uFen.w)transformed*=0.;vCo.rgb*=.86+.28*fract(sin(dot(instanceMatrix[3].xz,vec2(1.9,7.2)))*43.5);':'vCo.rgb*=.86+.28*fract(sin(dot(mod(instanceMatrix[3].xz+uOff,97.),vec2(12.9,78.2)))*437.5);'}
     #endif`]]);
    s.fragmentShader=rep(s.fragmentShader,[['#include <common>','#include <common>\nvarying vec4 vCo;varying vec3 vV,vVn;varying vec2 vTr;uniform vec3 uMc,uPlV;uniform float uGl,uFl,uIce,uDis,uBu,uBurn,uHit,uOL,uOR,uTime;\n'+WUE],
     ['#include <map_fragment>',`${o.nah?'{float pl=length(uPlV);vec3 pd=uPlV/pl;vec3 q=-vViewPosition;float al=dot(q,pd);if(al<pl-.5&&length(q-pd*al)<3.2+al*.06&&fract(52.98*fract(dot(floor(gl_FragCoord.xy*.5),vec2(.0671,.00584))))>.14)discard;}':''}
      vec3 vn=vVn/max(abs(vVn.x),max(abs(vVn.y),abs(vVn.z)));vec3 ce=floor(vV-vn*.5+.0005);float h=h31(ce);vec3 c=vCo.rgb,em=vec3(0.);float xR=roughness;
      if(vTr.x>-900.){float t=mod(floor(vTr.x+.01-(vTr.y>0.?uOL:uOR)),3.);c=t<.5?vec3(.13,.13,.15):vec3(.03,.03,.034);}
      c*=.87+.24*h;c*=1.-.13*rand(vV,vn);
      if(vCo.a>.5)em=vCo.rgb*(1.1+.9*h)*uGl*1.5;
      if(uIce>1.){c=vec3(.33,.32,.3)*(.62+.55*h)*(.75+.5*dot(c,vec3(.3,.5,.2)));em*=0.;xR=.95;}else if(uIce>0.){float ic=step(1.-uIce*1.1,h);c=mix(c,vec3(.5,.8,1.)*(.8+.3*h),ic*.9);em*=1.-ic;xR=mix(xR,.25,ic);}
      float bn=max(uBu,uBurn);if(bn>0.){float k=step(1.-bn*1.15,h);c=mix(c,mix(vec3(.018,.016,.016),vec3(.06,.045,.04),fract(h*7.)),k);em*=1.-k;em+=vec3(1.,.25,.03)*step(.9,fract(h*13.))*k*uHit;}
      if(uDis>0.){float d=h-uDis*1.05;if(d<0.)discard;em+=uMc*step(d,.12)*4.;}
      em+=vec3(1.,.16,.08)*uFl*.55;
      diffuseColor.rgb=c;`],
     ['#include <roughnessmap_fragment>','float roughnessFactor=xR;'],['#include <emissivemap_fragment>','totalEmissiveRadiance+=em;']])})}
