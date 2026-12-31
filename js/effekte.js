/* ========== Effekte: Rauch, Feuer, Funken, Brocken, Nachbearbeitung, Klang ========== */
const PN=2300;
const uv0=new V3(),uv1=new V3();
const PT={x:new Float32Array(PN*3),v:new Float32Array(PN*3),s:new Float32Array(PN*2),l:new Float32Array(PN*2),c:new Float32Array(PN*4),h:new Float32Array(PN*2),r:new Float32Array(PN*2),d:new Float32Array(PN*2),k:new Uint8Array(PN),n:0,i:0};
let pMesh,pA;
/* Rauch, Staub und Feuer sind Würfel (Art 0), Funken kleine Leuchtwürfel (1), Blitze eckige Scheine (2) */
function initParticles(){
  const g=new THREE.InstancedBufferGeometry(),b=new THREE.BoxGeometry(1,1,1);g.setAttribute('position',b.attributes.position);g.setAttribute('normal',b.attributes.normal);g.setIndex(b.index);
  pA={a:new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4),b:new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4),c:new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4),d:new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4)};
  for(const k in pA){pA[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute('p'+k.toUpperCase(),pA[k])}
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    uniforms:{uSunW:U.uSunW,uSun:{value:new THREE.Color()},uAmb:{value:new THREE.Color()},uFog:{value:new THREE.Color()},uFD:{value:.003}},
    vertexShader:`attribute vec4 pA,pB,pC,pD;varying vec3 vC,vE;varying vec2 vQ;varying float vA,vD;uniform vec3 uSunW,uSun,uAmb;
     vec3 feuer(float t){return t>.95?vec3(5.,4.2,1.9):t>.72?vec3(4.2,2.5,.35):t>.5?vec3(3.2,1.15,.12):t>.3?vec3(2.1,.42,.05):vec3(1.05,.15,.03);}
     mat3 dreh(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
     void main(){vA=0.;vQ=vec2(0.);vE=vec3(0.);vec3 q=position,n=normal;vec4 mv;
      if(pC.w>1.5){vec2 o=position.z>0.?position.xy*2.:vec2(0.);vQ=o;mv=viewMatrix*vec4(pA.xyz,1.);mv.xy+=o*pA.w;mv.z+=min(pA.w*.5,1.2);vC=pB.rgb*pB.a;vA=1.;}
      else if(pC.w>.5){float k=max(pA.w*2.6,.035);q*=k;mv=viewMatrix*vec4(pA.xyz+q,1.);vC=vec3(0.);vE=pB.rgb*pB.a*(max(pB.r,pB.b)>1.5?.6:1.);if(max(pB.r,max(pB.g,pB.b))<=1.5){vC=pB.rgb*(uAmb*.7+uSun*.8*max(dot(n,uSunW),0.));vE=vec3(0.);}}
      else{float k=pA.w*.8*pow(clamp(pB.a*1.35,0.,1.),.55);k=min(k,.2+.045*length((viewMatrix*vec4(pA.xyz,1.)).xyz));float w=pC.y*1.57+pC.x*.35;mat3 R=dreh(w);float t=.3*sin(pC.x*2.+pC.y);mat3 K=mat3(1.,0.,0.,0.,cos(t),sin(t),0.,-sin(t),cos(t));q=R*(K*(q*k*vec3(1.,.86+.1*pC.y,1.)));n=R*(K*n);mv=viewMatrix*vec4(pA.xyz+q,1.);
        float li=max(dot(n,uSunW),0.);vec3 c=pB.rgb;c=floor(c*14.+.5)/14.;vC=c*(uAmb*(.62+.38*n.y)+uSun*li);float ht=pC.z;if(ht>.16){vE=feuer(ht)*(.8+.2*n.y);vC*=.1;}}
      vD=length(mv.xyz);if(pC.w<1.5&&vD<1.3)mv.xyz*=0.;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying vec3 vC,vE;varying vec2 vQ;varying float vA,vD;uniform vec3 uFog;uniform float uFD;
     void main(){if(vA>.5){vec2 g=(floor(vQ*5.)+.5)/5.;float a=max(0.,1.-max(abs(g.x),abs(g.y))*.75-length(g)*.4);a=floor(a*5.)/5.;if(a<=0.)discard;gl_FragColor=vec4(vC*a*a,0.);return;}
      float fa=1.-exp(-pow(vD*uFD,1.35));gl_FragColor=vec4(mix(vC,uFog,fa)+vE,1.);}`});
  pMesh=new THREE.Mesh(g,m);pMesh.frustumCulled=false;pMesh.renderOrder=20;scene.add(pMesh);
}
/* o: v, s0,s1, life, a, col, heat, drag, grav, spin, kind */
function part(x,y,z,o){let i=PT.i;for(let k=0;k<12&&PT.l[i*2]>0&&PT.l[i*2]/PT.l[i*2+1]>.35;k++)i=(i+1)%PN;PT.i=(i+1)%PN;const j=i*3,q=i*2,c=o.c||[.5,.5,.5];PT.x[j]=x;PT.x[j+1]=y;PT.x[j+2]=z;const v=o.v||[0,0,0];PT.v[j]=v[0];PT.v[j+1]=v[1];PT.v[j+2]=v[2];
  PT.s[q]=o.s0;PT.s[q+1]=o.s1??o.s0;PT.l[q]=PT.l[q+1]=o.l;PT.c.set([c[0],c[1],c[2],o.a??1],i*4);PT.h[q]=o.h||0;PT.h[q+1]=o.hd||1;PT.r[q]=Math.random()*TAU;PT.r[q+1]=R(-.5,.5)*(o.sp??1);PT.d[q]=o.d??1.2;PT.d[q+1]=o.g??0;PT.k[i]=(o.k||0)*4+(Math.random()*4|0)}
const tint=(c,a,b)=>{const k=R(a,b);return[c[0]*k,c[1]*k,c[2]*k]};
const PCOL={mauer:[.62,.56,.45],dust:[.5,.37,.22],smoke:[.14,.13,.13],white:[.85,.87,.9],grau:[.3,.3,.31]};
function puff(x,y,z,k,s=1.5,v){const c=PCOL[k],q=R(.8,1.2);part(x,y,z,{c:c.map(a=>a*q),s0:s*.45,s1:s*1.9,l:R(1.4,3),a:k==='smoke'?.75:.5,v:v||[R(-1,1),R(.2,1.6),R(-1,1)],d:1.6,g:-.12})}
function spark(x,y,z,vx,vy,vz,k){part(x,y,z,k==='glas'?{c:[.8,.9,1],a:.8,s0:.02,s1:.015,l:R(.5,1.1),v:[vx,vy,vz],k:1,g:9.8,d:.4}:{c:[9,4.2,1.1],a:1,s0:.028,s1:.01,l:R(.25,.9),v:[vx,vy,vz],k:1,g:9.8,d:.7})}
const pOrd=[];
function updParticles(dt){
  const cp=cam.position,cd=uv0;cam.getWorldDirection(cd);pOrd.length=0;const w=U.uWind.value,t=U.uTime.value;
  for(let i=0;i<PN;i++){const q=i*2,j=i*3;if(PT.l[q]<=0)continue;PT.l[q]-=dt;if(PT.l[q]<=0)continue;const f=Math.exp(-PT.d[q]*dt),kd=PT.k[i]>>2;PT.v[j]*=f;PT.v[j+1]*=f;PT.v[j+2]*=f;PT.v[j+1]-=PT.d[q+1]*dt;const wk=kd?0:.9*(1-PT.l[q]/PT.l[q+1]);
    PT.x[j]+=(PT.v[j]+w.x*wk)*dt;PT.x[j+1]+=PT.v[j+1]*dt;PT.x[j+2]+=(PT.v[j+2]+w.y*wk)*dt;PT.r[q]+=PT.r[q+1]*dt;if(kd===1&&PT.d[q+1]>1&&PT.x[j+1]<groundH(PT.x[j],PT.x[j+2])+.03){PT.v[j+1]=Math.abs(PT.v[j+1])*.35;PT.x[j+1]+=.04;PT.v[j]*=.6;PT.v[j+2]*=.6}
    pOrd.push([(PT.x[j]-cp.x)*cd.x+(PT.x[j+1]-cp.y)*cd.y+(PT.x[j+2]-cp.z)*cd.z,i])}
  pOrd.sort((a,b)=>b[0]-a[0]);let n=0;for(const[dz,i]of pOrd){if(dz<-3)continue;const q=i*2,j=i*3,e=PT.l[q]/PT.l[q+1],a=1-e,kd=PT.k[i]>>2,s=kd===0?lerp(PT.s[q],PT.s[q+1],1-Math.pow(1-a,2.4)):lerp(PT.s[q],PT.s[q+1],a);const al=PT.c[i*4+3]*(kd===0?Math.min(1,a*9+.25)*sstep(0,.75,e):Math.min(1,e*2.2));
    pA.a.setXYZW(n,PT.x[j],PT.x[j+1],PT.x[j+2],s);pA.b.setXYZW(n,PT.c[i*4],PT.c[i*4+1],PT.c[i*4+2],al);pA.c.setXYZW(n,PT.r[q],PT.k[i]&3,PT.h[q]*Math.pow(Math.max(0,1-a*PT.h[q+1]),1.25),kd);if(kd)pA.d.setXYZW(n,PT.v[j]*.035,PT.v[j+1]*.035,PT.v[j+2]*.035,0);n++}
  pMesh.geometry.instanceCount=n;for(const k in pA){pA[k].clearUpdateRanges();pA[k].addUpdateRange(0,n*4);pA[k].needsUpdate=true}
}
function fxLight(){const u=pMesh.material.uniforms,Mo=MOODS[mood];u.uSun.value.copy(sun.color).multiplyScalar(sun.intensity*.26);u.uAmb.value.copy(lin(Mo.hor)).lerp(lin(Mo.zen),.3).multiplyScalar(.75*Mo.env);{const a=u.uAmb.value,m=(a.r+a.g+a.b)/3;a.lerp(ROC.setRGB(m,m,m),.65)};u.uFog.value.copy(scene.fog.color);u.uFD.value=scene.fog.density}
function flash(x,y,z,k,c=0xffa648){const l=flashL[0].userData.k<flashL[1].userData.k?flashL[0]:flashL[1];l.position.set(x,y,z);l.color.set(c);l.userData.k=k}

/* ---------- Erdbrocken & Splitter ---------- */
const RN=340,RK=[];let rockI;
function initRocks(){rockI=new THREE.InstancedMesh(new THREE.BoxGeometry(1.7,1.7,1.7),patch(new THREE.MeshStandardMaterial({roughness:.95}),'rock',()=>{}),RN);rockI.castShadow=true;rockI.frustumCulled=false;for(let i=0;i<RN;i++){RK.push({l:0,x:0,y:-50,z:0,vx:0,vy:0,vz:0,s:.1,a:0,b:0,w:0});M4.makeScale(0,0,0);rockI.setMatrixAt(i,M4);rockI.setColorAt(i,ROC.setHex(0x8a6238))}scene.add(rockI)}
const ROC=new THREE.Color(),ERDE=[0x9a6c42,0x86593a,0xa87a4c,0x6d8f3e];
let rkI=0;function rock(x,y,z,vx,vy,vz,s,f){const k=RK[rkI];rockI.setColorAt(rkI,ROC.setHex(f||pick(ERDE)).multiplyScalar(R(.85,1.12)));rockI.instanceColor.needsUpdate=true;rkI=(rkI+1)%RN;Object.assign(k,{l:R(6,11),x,y,z,vx,vy,vz,s,a:R(0,6),b:R(0,6),w:R(-9,9)})}
function updRocks(dt){let ch=false;for(let i=0;i<RN;i++){const k=RK[i];if(k.l<=0)continue;ch=true;k.l-=dt;if(k.w){k.vy-=9.8*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;k.z+=k.vz*dt;k.a+=k.w*dt;k.b+=k.w*.7*dt;const g=surfH(k.x,k.z)+k.s*.4;if(k.y<g){k.y=g;k.vy=-k.vy*.25;k.vx*=.5;k.vz*=.5;k.w*=.5;if(Math.abs(k.vy)<.5)k.w=0}}
    const s=k.s*Math.min(1,k.l);M4.compose(P3.set(k.x,k.y,k.z),Q4.setFromEuler(E3.set(k.a,k.b,0)),S3.set(s,s,s));rockI.setMatrixAt(i,M4)}if(ch)rockI.instanceMatrix.needsUpdate=true}

/* ---------- Zusammengesetzte Effekte ---------- */
function mFlash(p,d,k=1,dustK=1){ // Mündungsfeuer
  const s=k;for(let i=0;i<7;i++){const f=i/7;part(p.x+d.x*f*2.6*s,p.y+d.y*f*2.6*s,p.z+d.z*f*2.6*s,{c:[.2,.16,.12],s0:(.5+.5*Math.sin(f*3))*.75*s,s1:1.5*s,l:R(.12,.22),a:1,h:1.5,hd:.9,v:[d.x*16*s,d.y*16*s,d.z*16*s],d:7})}
  part(p.x+d.x*1.2,p.y+d.y*1.2,p.z+d.z*1.2,{c:[5,2.7,.95],a:1,s0:2.4*s,s1:3.2*s,l:.09,k:2,d:0});
  for(let i=0;i<9*s;i++){const v=R(5,22)*s;part(p.x+d.x*1.4,p.y+d.y*1.4,p.z+d.z*1.4,{c:[.42,.41,.39],s0:.45*s,s1:R(1.7,2.9)*s,l:R(1.1,2.3),a:.42,h:i<3?.5:0,hd:9,v:[d.x*v+R(-2,2),d.y*v+R(-.6,1.6),d.z*v+R(-2,2)],d:3.6,g:-.25})}
  for(let i=0;i<10*s;i++){const v=R(20,55);spark(p.x,p.y,p.z,d.x*v+R(-5,5),d.y*v+R(-4,5),d.z*v+R(-5,5))}
  const g=groundH(p.x,p.z);if(dustK&&p.y-g<4.2)for(let i=0;i<13*s;i++){const a=R(0,TAU),r=R(.6,2.2);part(p.x+d.x*1.5+Math.sin(a)*r,g+.25,p.z+d.z*1.5+Math.cos(a)*r,{c:tint(PCOL.dust,.85,1.25),s0:.6,s1:R(1.8,3.2),l:R(1.2,2.8),a:.3*dustK,v:[Math.sin(a)*R(2,7)+d.x*3,R(.2,1.2),Math.cos(a)*R(2,7)+d.z*3],d:2.6,g:-.05})}
  flash(p.x+d.x*1.5,p.y+d.y*1.5+.3,p.z+d.z*1.5,520*s);
}
function boomFx(x,y,z,k=1,gnd=true,typ){ // Explosion: Feuerball, Rauchpilz, Erdfontäne, Splitter
  const g=groundH(x,z);part(x,y+.5,z,{c:[6.5,3.4,1.2],a:1,s0:5*k,s1:7*k,l:.13,k:2,d:0});flash(x,y+1.3*k,z,950*k);
  for(let i=0;i<17*k;i++){const a=R(0,TAU),e=R(.1,1.2),v=R(3,13)*Math.sqrt(k);part(x+R(-.4,.4),y+R(0,.6),z+R(-.4,.4),{c:tint([.075,.066,.058],.8,1.8),s0:R(.5,1)*k,s1:R(1.9,3.3)*k,l:R(1.5,3.4),a:.95,h:R(1,1.45),hd:R(3.4,6),v:[Math.sin(a)*Math.cos(e)*v,Math.sin(e)*v,Math.cos(a)*Math.cos(e)*v],d:2.5,g:-.75})}
  for(let i=0;i<6*k;i++)part(x+R(-.8,.8),y+R(.5,2),z+R(-.8,.8),{c:[.11,.1,.092],s0:1.1*k,s1:R(3,4.6)*k,l:R(3.5,6.5),a:.62,v:[R(-.8,.8),R(2,5.5)*k,R(-.8,.8)],d:.9,g:-.5});
  for(let i=0;i<34*k;i++){const a=R(0,TAU),e=R(.05,1.3),v=R(12,42);spark(x,y+.3,z,Math.sin(a)*Math.cos(e)*v,Math.sin(e)*v,Math.cos(a)*Math.cos(e)*v)}
  if(gnd&&y-g<1.6){for(let i=0;i<15*k;i++){const a=R(0,TAU),v=R(1,4.5),u=R(6,17)*Math.sqrt(k);part(x+Math.sin(a)*.5,g+.3,z+Math.cos(a)*.5,{c:tint(PCOL.dust,.45,1),s0:R(.35,.7)*k,s1:R(1.4,2.6)*k,l:R(1.3,2.6),a:.85,v:[Math.sin(a)*v,u,Math.cos(a)*v],d:1.1,g:7})}
    for(let i=0;i<18*k;i++){const a=i/(18*k)*TAU,v=R(9,15);part(x+Math.sin(a),g+.3,z+Math.cos(a),{c:tint(PCOL.dust,.8,1.2),s0:.7,s1:R(2,3.6)*k,l:R(1.4,2.9),a:.42,v:[Math.sin(a)*v,R(.2,1),Math.cos(a)*v],d:2.7})}
    for(let i=0;i<20*k;i++){const a=R(0,TAU),v=R(2,9);rock(x,g+.3,z,Math.sin(a)*v,R(5,15),Math.cos(a)*v,R(.04,.17)*(1+k*.3))}}
}
/* Dauerbrände: {x,y,z,t,k,o} */
const BRAND=[];function brand(x,y,z,t,k,o){if(BRAND.length>26)BRAND.shift();const b={x,y,z,t,k,o,c:0,d:Math.random(),ct:CT,heiss:!o&&CT&&CT.team>=0&&!!CT.by&&(CT.by===P1||CT.by.art!=='mann')};BRAND.push(b);return b}
function updBrand(dt){for(let i=BRAND.length-1;i>=0;i--){const b=BRAND[i];if((b.t-=dt)<=0||(b.o&&b.o.gone)){BRAND.splice(i,1);continue}if(b.o&&b.o.p){b.x=b.o.p.x;b.z=b.o.p.z;b.y=b.o.p.y+1.5}b.c-=dt;if(b.c>0)continue;const f=Math.min(1,b.t/4)*b.k;b.c=.075/Math.max(.5,b.k);
    part(b.x+R(-.6,.6)*b.k,b.y+R(0,.3),b.z+R(-.6,.6)*b.k,{c:[.09,.07,.05],s0:.55*f+.12,s1:.85*f+.1,l:R(.45,.9),a:.85,h:.92,hd:1.05,v:[R(-.4,.4),R(1.8,3.6),R(-.4,.4)],d:.6,g:-1.8});if(Math.random()<.42)part(b.x+R(-.4,.4),b.y+1.2*b.k,b.z+R(-.4,.4),{c:PCOL.smoke,s0:.6*b.k,s1:R(2.2,3.8)*b.k,l:R(3.2,6),a:.42*Math.min(1,f+.3),v:[R(-.3,.3),R(2.2,3.6),R(-.3,.3)],d:.35,g:-.25});
    if(Math.random()<.1)spark(b.x,b.y+.6,b.z,R(-1,1),R(2,6),R(-1,1))}}

/* ---------- Nachbearbeitung: HDR, Blendschein, Film ---------- */
const POST={exp:1,w:0,h:0,on:true,optik:0,dmg:0};
function initPost(){
  const o=(d,s)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:d,samples:s,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});
  POST.rt=o(true,4);POST.b=[0,1,2,3].map(()=>o(false,0));POST.u=[0,1,2].map(()=>o(false,0));
  const T=()=>({t:{value:null},p:{value:new THREE.Vector2()},t2:{value:null}});
  POST.mB=fsMat(`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 s=texture2D(t,vUv+(vec2(x,y)*2.-1.)*p).rgb;if(s.r+s.g+s.b<9e4)c+=clamp(s,vec3(0.),vec3(24.));}c*=.25;float l=max(c.r,max(c.g,c.b));c*=smoothstep(1.0,2.6,l);gl_FragColor=vec4(c,1.);}`,T());
  POST.mD=fsMat(`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,vUv).rgb*.25;for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,vUv+d*p).rgb*.1875;}gl_FragColor=vec4(c,1.);}`,T());
  POST.mU=fsMat(`uniform sampler2D t,t2;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture2D(t,vUv+vec2(x,y)*p).rgb*(x==0&&y==0?4.:(x==0||y==0)?2.:1.);gl_FragColor=vec4(c/16.+texture2D(t2,vUv).rgb,1.);}`,T());
  POST.mF=fsMat(`uniform sampler2D t,b;uniform vec4 ln,wv;uniform float e,ti,op,dm,as;uniform vec2 px;uniform sampler2D jm;uniform float jg,jr;uniform vec2 jp;
   vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
   void main(){vec2 q=vUv-.5;vec2 uv=vUv;vec2 A=vec2(as,1.);
    if(ln.w>0.){vec2 d=(uv-ln.xy)*A;float r=length(d)/ln.z;if(r<4.){float k=ln.w*(1./(1.+r*r*2.2))*smoothstep(4.,1.2,r);uv-=d/A*k*.6;}}
    if(wv.w>0.){vec2 d=(uv-wv.xy)*A;float r=length(d);float k=exp(-pow((r-wv.z)/.035,2.))*wv.w;uv-=normalize(d+1e-5)/A*k*.022;}
    vec3 c=texture2D(t,uv).rgb;
    vec3 bl=(texture2D(t,uv+vec2(px.x,0.)).rgb+texture2D(t,uv-vec2(px.x,0.)).rgb+texture2D(t,uv+vec2(0.,px.y)).rgb+texture2D(t,uv-vec2(0.,px.y)).rgb)*.25;c=max(c+(c-bl)*.12*step(max(bl.r,c.r),3.),0.);
    c+=texture2D(b,uv).rgb*.07;float r2=dot(q,q);if(!(c.r+c.g+c.b<9e4))c=vec3(.02);c=clamp(c,vec3(0.),vec3(2e3));c*=1.-r2*.22;c*=e*1.12;c=mix(aces(c),clamp(c/(1.+max(c.r,max(c.g,c.b))*.28),0.,1.),.45);
    c=clamp(mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.2),0.,1.);c=mix(c,c*c*(3.-2.*c),.12);
    if(op>.001){vec2 z=q*vec2(as,1.)/min(1.,as);float d=length(z);c*=mix(1.,(1.-smoothstep(.455,.47,d))*vec3(.93,1.,.94).g,op);c=mix(c,c*vec3(.93,1.,.95),op);}
    /* Zeitlupe: Umgebung kühl und blass, Gegner rot mit Rand, von der Mitte nach außen aufgedeckt */
    if(jg>.001){float J=jg*smoothstep(0.,.3,jr-length(q*A));vec2 m=texture2D(jm,uv).rg;float n=0.,f=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 d=vec2(cos(a),sin(a))*jp;n=max(n,texture2D(jm,uv+d*1.3).r);f+=texture2D(jm,uv+d*5.).r;}
     float ro=clamp(m.r,0.,1.),fr=1.-clamp(m.g,0.,1.),l=dot(c,vec3(.299,.587,.114));c=mix(c,mix(vec3(l),c,.3)*vec3(.5,.62,.86),J*fr*(1.-ro));
     c=mix(c,vec3(1.,.05,.025)*(.2+1.15*sqrt(l)),J*ro*.9);c=mix(c,vec3(1.,.2,.1),J*clamp(n-ro,0.,1.)*fr);c+=vec3(.8,.03,.01)*f*.125*(1.-ro)*fr*.4*J;c*=1.-J*.6*smoothstep(.1,.55,r2);}
    c=mix(c,vec3(.32,.02,.0),dm*smoothstep(.12,.6,r2)*.8);
    float g=fract(sin(dot(floor(vUv/px*.7)+ti*61.,vec2(12.9898,78.233)))*43758.5453);    c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(g-.5)*.006;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},e:{value:1},ti:{value:0},op:{value:0},dm:{value:0},ln:{value:new THREE.Vector4()},wv:{value:new THREE.Vector4()},as:{value:1},px:{value:new THREE.Vector2()},jm:{value:null},jg:{value:0},jr:{value:9},jp:{value:new THREE.Vector2()}});
}
function sizePost(w,h){if(!POST.rt||w===POST.rt.width&&h===POST.rt.height)return;POST.w=w;POST.h=h;POST.rt.setSize(w,h);let a=w>>2,b=h>>2;for(let i=0;i<4;i++){POST.b[i].setSize(Math.max(2,a>>i),Math.max(2,b>>i));if(i<3)POST.u[i].setSize(Math.max(2,a>>i),Math.max(2,b>>i))}}
function renderPost(){const P=POST,B=P.b;renderer.info.reset();renderer.setRenderTarget(P.rt);renderer.clear();renderer.render(scene,cam);
  const st=(m,s,d,s2)=>{const u=m.uniforms;u.t.value=s.texture;u.p.value.set(1/s.width,1/s.height);if(s2)u.t2.value=s2.texture;fsDraw(m,d)};
  st(P.mB,P.rt,B[0]);st(P.mD,B[0],B[1]);st(P.mD,B[1],B[2]);st(P.mD,B[2],B[3]);st(P.mU,B[3],P.u[2],B[2]);st(P.mU,P.u[2],P.u[1],B[1]);st(P.mU,P.u[1],P.u[0],B[0]);
  zlMaske();const u=P.mF.uniforms;u.t.value=P.rt.texture;u.b.value=P.u[0].texture;u.e.value=P.exp;u.ti.value=U.uTime.value%7;u.op.value=P.optik;u.dm.value=P.dmg;u.as.value=P.w/P.h;u.px.value.set(1/P.w,1/P.h);fsDraw(P.mF,null);u.jg.value=0}

/* ---------- Klang ---------- */
const SND={ac:null,on:true,
  init(){if(this.ac||!this.on)return;try{const A=this.ac=new(window.AudioContext||window.webkitAudioContext)();this.out=A.createDynamicsCompressor();this.g=A.createGain();this.g.gain.value=.8;this.g.connect(this.out);this.out.connect(A.destination);
    const n=A.sampleRate*2,b=this.nb=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const ir=A.createBuffer(2,A.sampleRate*2.6,A.sampleRate);for(let c=0;c<2;c++){const e=ir.getChannelData(c);let l=0;for(let i=0;i<e.length;i++){const t=i/A.sampleRate;l+=((Math.random()*2-1)-l)*(.5*Math.exp(-t*1.6)+.03);e[i]=l*Math.exp(-t*2.3)*(1+(t>.28&&t<.4?1.2:0)+(t>.6&&t<.75?.7:0))}}
    this.rv=A.createConvolver();this.rv.buffer=ir;const rg=A.createGain();rg.gain.value=.9;this.rv.connect(rg);rg.connect(this.g);
    const E=this.eng={};E.g=A.createGain();E.g.gain.value=0;E.lp=A.createBiquadFilter();E.lp.type='lowpass';E.lp.frequency.value=260;E.lp.Q.value=1.2;E.lp.connect(E.g);E.g.connect(this.g);E.o=[1,1.503,.5].map((m,i)=>{const o=A.createOscillator(),g=A.createGain();o.type=i===2?'square':'sawtooth';o.frequency.value=38*m;g.gain.value=[.5,.28,.35][i];o.connect(g);g.connect(E.lp);o.start();return[o,m]});
    E.n=A.createBufferSource();E.n.buffer=b;E.n.loop=true;E.nf=A.createBiquadFilter();E.nf.type='bandpass';E.nf.frequency.value=700;E.nf.Q.value=.8;E.ng=A.createGain();E.ng.gain.value=0;E.n.connect(E.nf);E.nf.connect(E.ng);E.ng.connect(this.g);E.n.start()}catch(e){this.ac=null}},
  burst(x,z,o){const A=this.ac;if(!A||!this.on)return;const d=x==null?0:Math.hypot(x-cam.position.x,z-cam.position.z),t=A.currentTime+d/340,v=o.v/(1+d*d/(o.r||1600)),lp=Math.max(180,o.f*Math.exp(-d/110));if(v<.004)return;const s=A.createBufferSource();s.buffer=this.nb;s.playbackRate.value=o.p||1;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(lp,t);f.frequency.exponentialRampToValueAtTime(Math.max(60,lp*(o.fe||.08)),t+o.t);const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.at||.002));g.gain.exponentialRampToValueAtTime(.0008,t+o.t);s.connect(f);f.connect(g);g.connect(this.g);if(o.w){const w=A.createGain();w.gain.value=o.w;g.connect(w);w.connect(this.rv)}s.start(t,Math.random());s.stop(t+o.t+.05);
    if(o.sub){const q=A.createOscillator(),h=A.createGain();q.frequency.setValueAtTime(o.sub,t);q.frequency.exponentialRampToValueAtTime(24,t+o.t*.6);h.gain.setValueAtTime(v*1.2,t);h.gain.exponentialRampToValueAtTime(.001,t+o.t*.7);q.connect(h);h.connect(this.g);q.start(t);q.stop(t+o.t)}},
  gun(p,k=1){this.burst(p.x,p.z,{v:.9*k,f:7500,t:.7+.4*k,sub:95/k,w:.8,r:9000});this.burst(p.x,p.z,{v:.5*k,f:1300,t:1.5,w:.5,r:9000})},
  boom(x,z,k=1){this.burst(x,z,{v:Math.min(1.2,.85*k),f:3600,t:1.1+.6*k,sub:70,w:.9,r:7000});this.burst(x,z,{v:.35*k,f:900,t:2.4,at:.15,w:.4,r:7000})},
  mg(p){this.burst(p.x,p.z,{v:.28,f:5200,t:.09,sub:150,w:.18,r:3000})},ak(p){this.burst(p.x,p.z,{v:.5,f:5600,t:.2,sub:120,w:.35,r:6000})},
  rumble(x,z,k){this.burst(x,z,{v:.55*k+.12,f:650,t:1.6+k,at:.12,p:.6,r:2600});this.burst(x,z,{v:.2*k+.05,f:3200,t:1.1,at:.08,r:1500})},crack(x,z){this.burst(x,z,{v:.3,f:4200,t:.13,r:1200});this.burst(x,z,{v:.18,f:1500,t:.9,at:.25,r:1200})},
  ping(x,z){this.burst(x,z,{v:.35,f:8000,t:.12,r:2500});const A=this.ac;if(A&&this.on){const o=A.createOscillator(),g=A.createGain(),t=A.currentTime;o.type='triangle';o.frequency.setValueAtTime(R(1400,2100),t);o.frequency.exponentialRampToValueAtTime(700,t+.35);g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.0005,t+.4);o.connect(g);g.connect(this.g);o.start();o.stop(t+.42)}},
  rocket(p){this.burst(p.x,p.z,{v:.65,f:3800,fe:.25,t:1.3,at:.03,w:.5,r:5000})},flame(p){this.burst(p.x,p.z,{v:.16,f:1500,fe:.6,t:.35,at:.09,r:1500})},click(){this.burst(null,0,{v:.12,f:2600,t:.05})},
  /* Stäbe: je Klasse ein eigener Klang; ferne Schüsse werden gedrosselt */
  stab(u,p){const A=this.ac;if(!A||!this.on)return;const n=A.currentTime,me=u===P1,d=me?0:cam.position.distanceTo(p);if(!me){if(d>120||n-(this.ls||0)<(d>45?.09:.035))return;this.ls=n}const g=me?1:1/(1+d*d/900),k=u.kind,o=(f,e,t,v,ty)=>{if(v*g<.004)return;const q=A.createOscillator(),h=A.createGain();q.type=ty;q.frequency.setValueAtTime(f*R(.96,1.04),n);q.frequency.exponentialRampToValueAtTime(e,n+t);h.gain.setValueAtTime(v*g,n);h.gain.exponentialRampToValueAtTime(.0006,n+t);q.connect(h);h.connect(this.g);q.start(n);q.stop(n+t+.02)};
    if(k==='volt'){this.burst(p.x,p.z,{v:.95,f:9500,fe:.05,t:.6,sub:100,w:.9,r:14000});this.burst(p.x,p.z,{v:.5,f:1500,t:1.3,at:.02,w:.6,r:12000})}else if(k==='brech'){this.burst(p.x,p.z,{v:.85,f:5200,t:.38,sub:85,w:.6,r:8000})}else if(k==='sani'){this.burst(p.x,p.z,{v:.3,f:6800,t:.1,sub:170,w:.22,r:3600})}else if(k==='nacht'){this.burst(p.x,p.z,{v:.2,f:1700,t:.1,sub:140,r:900})}else{this.burst(p.x,p.z,{v:.42,f:6200,t:.15,sub:135,w:.34,r:5200})}},
  treff(k){const c=CT;CT=CT0;this.ton(k?1900:1250,k?1500:1000,.06,k?.09:.05,'triangle');CT=c},
  /* Rauschen durch Bandpass (Wind, Wasser, Zauber) und Töne */
  whoosh(x,z,f0,f1,t,v,q=1.1){const A=this.ac;if(!A||!this.on)return;if(x==null&&CT.by&&CT.by!==P1){x=CT.by.p.x;z=CT.by.p.z}const d=x==null?0:Math.hypot(x-cam.position.x,z-cam.position.z);v/=1+d*d/1800;if(v<.004)return;const n=A.currentTime,s=A.createBufferSource();s.buffer=this.nb;s.loop=true;const f=A.createBiquadFilter();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,n);f.frequency.exponentialRampToValueAtTime(f1,n+t);const g=A.createGain();g.gain.setValueAtTime(.0008,n);g.gain.linearRampToValueAtTime(v,n+t*.25);g.gain.exponentialRampToValueAtTime(.0008,n+t);s.connect(f);f.connect(g);g.connect(this.g);const w=A.createGain();w.gain.value=.35;g.connect(w);w.connect(this.rv);s.start(n,Math.random());s.stop(n+t+.05)},
  ton(f0,f1,t,v,ty='sine',dl=0){const A=this.ac;if(!A||!this.on)return;if(CT.by&&CT.by!==P1){v/=1+cam.position.distanceToSquared(CT.by.p)/300;if(v<.006)return}const n=A.currentTime+dl,o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+t);g.gain.setValueAtTime(.0008,n);g.gain.linearRampToValueAtTime(v,n+.012);g.gain.exponentialRampToValueAtTime(.0006,n+t);o.connect(g);g.connect(this.g);const w=A.createGain();w.gain.value=.6;g.connect(w);w.connect(this.rv);o.start(n);o.stop(n+t+.05)},
  donner(x,z,k=1){this.burst(x,z,{v:.95*k,f:9000,fe:.03,t:.5,w:.9,r:14000});this.burst(x,z,{v:.6*k,f:900,t:2.8,at:.06,sub:58,w:.9,r:16000})},
  engine(u){const E=this.eng;if(!E||!this.ac)return;const t=this.ac.currentTime,a=u&&u.alive&&this.on?1:0,l=u?Math.abs(u.v)/u.K.v:0,th=u?Math.max(Math.abs(u.thr),Math.abs(u.tn||0)*.7):0,f=31+l*30+th*14;for(const[o,m]of E.o)o.frequency.setTargetAtTime(f*m*(1+Math.sin(t*23)*.012),t,.12);E.lp.frequency.setTargetAtTime(190+th*420+l*260,t,.12);E.g.gain.setTargetAtTime(a*(.10+th*.10),t,.1);E.ng.gain.setTargetAtTime(a*(.012+l*.075),t,.1);E.nf.frequency.setTargetAtTime(500+l*1100,t,.1)}
};
