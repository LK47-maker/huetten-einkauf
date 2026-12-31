/* ========== Himmel, Licht, Gelände aus Würfelstufen, Gras, Bäume ========== */
const WS=400,HN=400,HW=WS/2,RZN=HN/2;                  // Kartengröße in m, 1-m-Raster
let LIM=398;                                 // Kartenrand für alle Figuren
/* ---------- Grundriss: Angreifer kommen von Süden (-z), die Burg liegt im Norden ---------- */
let RING=[[-12,-12],[12,-12],[68,-12],[68,14],[116,14],[116,72],[116,132],[60,132],[60,156],[0,156],[-60,156],[-60,132],[-116,132],[-116,72],[-116,14],[-68,14],[-68,-12]];   // Türme der Ringmauer, 0 und 1 = Torhaus; alle Mauern liegen im Würfelraster
const KERN={x:0,z:84,r:30,h:11,an:false},RB={x:116,z:156,graben:true},kernD=(x,z)=>!KERN.an?99:Math.max(Math.abs(x-KERN.x),Math.abs(z-KERN.z));             // Hügel mit Kernburg
let HOF=3;const WASSER=-.1;                     // Höhe des Burghofs, Wasserspiegel im Graben
const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
/* Abstand zur Ringmauer, innen negativ */
function burgD(x,z){let d=1e9,c=false;for(let i=0,j=RING.length-1;i<RING.length;j=i++){const a=RING[i],b=RING[j];d=Math.min(d,segD(x,z,a,b));if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c?-d:d}
const wegX=z=>7*Math.sin((z+34)*.045)*sstep(-34,-70,z);
const MOODS={
  nachmittag:{n:'Tag',el:42,az:228,sun:'#fff3d6',si:4.1,zen:'#2f8fee',hor:'#a9dcff',glow:'#fff3d0',gk:.32,cov:.5,cl:1,fog:.0021,env:1.05,exp:1.0,fsun:.12},
  abend:{n:'Abend',el:15,az:246,sun:'#ffb060',si:4.4,zen:'#4a5fc0',hor:'#ffb48a',glow:'#ff9a4a',gk:.9,cov:.5,cl:.95,fog:.003,env:1.0,exp:1.02,fsun:.5},
  trueb:{n:'Trüb',el:52,az:200,sun:'#eef3f8',si:1.7,zen:'#8fa3b4',hor:'#c3d0d8',glow:'#ffffff',gk:.08,cov:.24,cl:.86,fog:.0052,env:1.15,exp:1.08,fsun:.03},
  nacht:{n:'Nacht',el:40,az:150,sun:'#9fbcff',si:1.35,zen:'#0c1a4a',hor:'#2a4488',glow:'#b8ccff',gk:.1,cov:.52,cl:.2,fog:.0036,env:1.7,exp:1.75,fsun:.03,night:1},
  neon:{n:'Neonnacht',el:38,az:212,sun:'#c6ceff',si:3.1,zen:'#0b0d38',hor:'#5b2f8e',glow:'#ff86d8',gk:.35,cov:.56,cl:.34,fog:.0027,env:2.1,exp:1.5,fsun:.05,night:1},
  daemmer:{n:'Glutabend',el:16,az:238,sun:'#ffac7a',si:4.0,zen:'#3a3aa0',hor:'#f79aa8',glow:'#ff9a5a',gk:.7,cov:.5,cl:.95,fog:.0019,env:1.05,exp:1.04,fsun:.4,nk:.75}
};
let mood='nachmittag';
const sun=new THREE.DirectionalLight(0xffffff,4);sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
const flashL=[0,1].map(()=>{const l=new THREE.PointLight(0xffb060,0,60,1.8);scene.add(l);l.userData.k=0;return l});
const lampL=new THREE.SpotLight(0xffe9c0,0,90,.5,.6,1.6);scene.add(lampL,lampL.target);
let envRT=null,pmrem=null;

const skyU={uT0:{value:0},uBlz:{value:0},uSun:U.uSunW,uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},uGk:{value:1},uCov:{value:.5},uCl:{value:1},uDisc:{value:1},uNight:{value:0},tN:{value:null},uT:U.uTime,uDim:{value:0}};
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:skyU,
  vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 vD;uniform vec3 uSun,uZen,uHor,uGlow;uniform float uGk,uCov,uCl,uDisc,uNight,uT,uDim,uT0,uBlz;uniform sampler2D tN;
  float cd(vec2 p){return texture2D(tN,p*.021+.3).r*.6+texture2D(tN,p*.06).r*.55-.08;}
  void main(){vec3 d=normalize(vD);float h=max(d.y,0.);float hs=floor(h*26.)/26.;float mu=max(dot(d,uSun),0.);
   vec3 c=mix(uHor,uZen,1.-exp(-hs*3.2));c+=uGlow*uGk*(pow(mu,6.)*.22+pow(mu,40.)*.3)*(.4+.6*exp(-h*2.5));
   if(d.y>.03){vec2 q=d.xz/(d.y+.05)*2.6+uT*.006+vec2(uT0*.03,uT0*.012);vec2 g=floor(q*4.)/4.;float n=cd(g),w=step(uCov+.12,n)*smoothstep(.03,.14,d.y);float sh=step(uCov+.12,cd(g+vec2(.25,.25)));
     vec3 cc=mix(uHor*.72+uZen*.12,vec3(1.)*(.55+.45*dot(uGlow,vec3(.33)))+uGlow*uGk*.2,.55+.45*sh)*uCl;c=mix(c,cc,w*.86);}
   if(uNight>.5&&d.y>.05){vec2 s=d.xz/(d.y+.35)*70.;vec2 i=floor(s);float r=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);vec2 f=abs(fract(s)-.5);c+=step(.985,r)*step(max(f.x,f.y),.13+.1*fract(r*91.))*.8;}
   vec3 su=normalize(cross(vec3(0.,1.,0.),uSun)),sv=cross(uSun,su);float sq=max(abs(dot(d,su)),abs(dot(d,sv)));if(dot(d,uSun)>0.){c+=uGlow*uDisc*step(sq,.045)*(uNight>.5?1.6:5.);c+=uGlow*uDisc*step(sq,.07)*.25*(1.-uNight*.6);}
   if(d.y<0.)c=mix(uHor,uHor*.55,smoothstep(0.,-.2,d.y));
   gl_FragColor=vec4(mix(c,vec3(dot(c,vec3(.33)))*vec3(.8,.92,1.1),uDim*.7)*(1.-.62*uDim)+vec3(.35,.45,.75)*uBlz*.22*smoothstep(0.,.25,d.y),1.);}`});
const skyMesh=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),skyMat);skyMesh.frustumCulled=false;skyMesh.renderOrder=-10;
const envScene=new THREE.Scene();const ENVM=[];
function setMood(k){
  mood=k;const M=MOODS[k],e=M.el*Math.PI/180,a=M.az*Math.PI/180;
  U.uSunW.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));
  sun.color.copy(lin(M.sun));sun.intensity=M.si;
  skyU.uZen.value.copy(lin(M.zen));skyU.uHor.value.copy(lin(M.hor));skyU.uGlow.value.copy(lin(M.glow));skyU.uGk.value=M.gk;skyU.uCov.value=M.cov;skyU.uCl.value=M.cl;skyU.uNight.value=M.night?1:0;skyU.tN.value=TEX.noise;
  scene.fog.color.copy(lin(M.hor)).multiplyScalar(1.02);scene.fog.density=M.fog;U.uFogSun.value.copy(lin(M.glow)).multiplyScalar(M.fsun);
  skyU.uDisc.value=0;envScene.add(skyMesh);
  if(!pmrem){pmrem=new THREE.PMREMGenerator(renderer);/* klein genug, dass das Himmelslicht nebenbei neu entsteht, ohne dass das Spiel stockt */const f=pmrem._setSize;pmrem._setSize=function(){f.call(this,64)}}
  const gk_=c=>Math.round(c.r*24)+'.'+Math.round(c.g*24)+'.'+Math.round(c.b*24),ek=[gk_(skyU.uZen.value),gk_(skyU.uHor.value),gk_(skyU.uGlow.value),Math.round(M.gk*8),Math.round(M.cov*10),skyU.uNight.value,Math.round(M.el/8),Math.round(M.az/16)].join();if(ek!==setMood.ek||!envRT){setMood.ek=ek;const old=envRT;envRT=pmrem.fromScene(envScene,0,.1,10);scene.environment=envRT.texture;if(old)old.dispose()}
  for(const m of ENVM)m.m.envMapIntensity=m.k*M.env;skyU.uDisc.value=1;scene.add(skyMesh);renderer.setRenderTarget(null);
  POST&&(POST.exp=M.exp);
}

/* ---------- Höhenfeld ---------- */
const PRM=new Uint8Array(512);{const r=srand(77);for(let i=0;i<256;i++)PRM[i]=PRM[i+256]=r()*256|0}
function n2(x,y){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),h=(a,b)=>PRM[PRM[a&255]+(b&255)]/255;
  return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v)}
const fbm2=(x,y,o)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*n2(x,y);x=x*2.03+11;y=y*2.03+5;a*=.5}return s};
/* Abstand zum Weg (0 = darauf) */
/* ========== Gelände der offenen Welt ==========
   Die Karte wird in Sektoren von 400 m geplant (weltplan.js). Rund um die Figur liegt ein Fenster aus 10 × 10
   Kacheln zu 40 m im Speicher. Die Felder darunter sind ringförmig: Läuft man weiter, überschreiben neue
   Kacheln die ältesten. Alle Orte zählen vom Anker aus, der Mitte des Sektors, in dem man gerade ist. */
const TC=40,TT=[],NT=HN/TC;                      // Kachelgröße, Kacheln, Kacheln je Seite
const rI=i=>((i%HN)+HN)%HN,rT=i=>((i%NT)+NT)%NT; // ringförmiger Index
const FE={x0:-5,x1:5,z0:-5,z1:5,job:null};       // sichtbares Fenster in Kacheln, vom Anker aus
const drin=(x,z,m=0)=>x>=FE.x0*TC+m&&x<FE.x1*TC-m&&z>=FE.z0*TC+m&&z<FE.z1*TC-m;
U.uFen={value:new THREE.Vector4(-200,-200,200,200)};U.uOff={value:new THREE.Vector2()};U.tBio={value:null};
const fenU=()=>U.uFen.value.set(FE.x0*TC,FE.z0*TC,FE.x1*TC,FE.z1*TC);
const H=new Float32Array(HN*HN),H0=new Float32Array(HN*HN),RUB=new Float32Array(HN*HN),QH=new Float32Array(HN*HN);
function stufe(i,j){const a=rI(i),b=rI(i+1),c=rI(j)*HN,d=rI(j+1)*HN;return Math.round((H[c+a]+H[c+b]+H[d+a]+H[d+b])*.5)*.5}
/* Außerhalb des Fensters rechnet der Weltplan die Höhe direkt aus */
function weichG(x,z){if(!drin(x,z,1))return hLokal(x,z);const u=x+HW,v=z+HW,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,a=rI(i),b=rI(i+1),c=rI(j)*HN,d=rI(j+1)*HN;return(H[c+a]*(1-fu)+H[c+b]*fu)*(1-fv)+(H[d+a]*(1-fu)+H[d+b]*fu)*fv}
function groundH(x,z){if(!drin(x,z,1))return Math.round(hLokal(x,z)*2)/2;const u=x+HW-.5,v=z+HW-.5,i=Math.floor(u),j=Math.floor(v),A=rI(i),B=rI(i+1),E=rI(j)*HN,F=rI(j+1)*HN,a=QH[E+A],b=QH[E+B],c=QH[F+A],d=QH[F+B];if(a===b&&a===c&&a===d)return a;const fu=clamp((u-i-.32)*2.8,0,1),fv=clamp((v-j-.32)*2.8,0,1);return(a*(1-fu)+b*fu)*(1-fv)+(c*(1-fu)+d*fu)*fv}
function rubH(x,z){if(!drin(x,z,1))return 0;const u=x+HW-.5,v=z+HW-.5,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,A=rI(i),B=rI(i+1),E=rI(j)*HN,F=rI(j+1)*HN;return(RUB[E+A]*(1-fu)+RUB[E+B]*fu)*(1-fv)+(RUB[F+A]*(1-fu)+RUB[F+B]*fu)*fv}
const surfH=(x,z)=>groundH(x,z)+rubH(x,z),weichH=(x,z)=>weichG(x,z)+rubH(x,z);
const gN=new V3();function groundN(x,z,o=gN){return o.set(groundH(x-1,z)-groundH(x+1,z),2,groundH(x,z-1)-groundH(x,z+1)).normalize()}
/* Felswand: der Boden vor dir liegt mehr als anderthalb Meter höher */
const wandH=(x,z,y)=>groundH(x,z)>y+1.55;
let hTexData,hTex,maskData,maskTex;
/* Schattenflecken unter Häusern und Bäumen, je Kachel gemerkt */
const AOL=new Map();function aoSpot(x,z,r,k){for(let j=Math.floor((z-r)/TC);j<=Math.floor((z+r)/TC);j++)for(let i=Math.floor((x-r)/TC);i<=Math.floor((x+r)/TC);i++){const q=i+','+j;(AOL.get(q)||AOL.set(q,[]).get(q)).push([x,z,r,k])}}
const LAMPEN=[],YARDS=[];                         // Laternen, ausgetretene Höfe um Häuser
/* Bodenmaterial: Farbfelder von einem halben Meter; Gras, Weg, Pflaster, Ufer, Spuren, Brand, Eis, Glut */
const BIOUV='((%s+uOff+200.)/40.+.5)/281.';
const bodenMat=fern=>patch(new THREE.MeshStandardMaterial({envMapIntensity:.9,roughness:1}),'ground'+(fern?1:0),s=>{
  s.vertexShader=rep(s.vertexShader,[['#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vWN;'],['#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vWN=normal;']]);
  s.fragmentShader=rep(s.fragmentShader,[['#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vWN;uniform float uNight,uTime,uZuk;uniform vec3 uZukF;uniform sampler2D tStr,tNoise,tMask,tMarks,tScorch,tIce,tBio;uniform vec4 uFen;uniform vec2 uOff;uniform float uHoehle;\nvec3 xGl;\nvec3 L3(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}\n'+WUE],
  ['#include <map_fragment>',`
   vec3 wn=normalize(vWN),an=abs(wn);wn=an.y>.6?vec3(0.,1.,0.):an.x>an.z?vec3(sign(wn.x),0.,0.):vec3(0.,0.,sign(wn.z));vec3 gv=vW*2.+.0004,ce=floor(gv-wn*.5),cH=ce+vec3(uOff.x,0.,uOff.y)*2.;vec2 p=(ce.xz+.5)*.5;float inside=1.;${fern?'if(p.x>uFen.x&&p.x<uFen.z&&p.y>uFen.y&&p.y<uFen.w)discard;inside=0.;vec3 vA=vec3(vW.x+uOff.x,vW.y,vW.z+uOff.y);cH=ce=floor(vA*.2-wn*.05);gv=vA*.2;p=(ce.xz+.5)*5.-uOff;':''}
   vec2 muv=p/${WS}.+.5;float h=h31(cH+7.),h2=h31(cH.zyx+31.);vec4 n1=texture2D(tNoise,(p+uOff)*.011),n2=texture2D(tNoise,(p+uOff)*.06);vec4 bio=texture2D(tBio,${BIOUV.replace('%s','p')});vec3 bc=pow(bio.rgb,vec3(2.2));vec4 mk=texture2D(tMask,muv)*inside;vec4 tr=texture2D(tMarks,muv)*inside;float sc=texture2D(tScorch,muv).r*inside;
   float top=step(.6,an.y);float g1=n1.r*.6+n1.g*.4+(h-.5)*.16;
   float fl=smoothstep(.0,.6,bio.a);vec3 gr=bc*(g1<.42?mix(.86,.62,fl):g1<.52?mix(.96,.86,fl):g1<.62?mix(1.04,1.06,fl):mix(1.12,1.32,fl));gr=mix(gr,L3(196.,196.,92.),step(.985,h2)*.6*fl);
   vec3 er=h<.33?L3(150.,108.,66.):h<.66?L3(166.,120.,74.):L3(180.,134.,86.);
   vec3 st=h<.3?L3(140.,136.,128.):h<.6?L3(154.,150.,141.):h<.9?L3(168.,163.,152.):L3(122.,119.,114.);st=mix(st,gr*.9,step(.8,n2.r*.7+h2*.4)*(1.-uZuk));vec3 zEm=vec3(0.);if(uZuk>.5){vec2 zq=mod(ce.xz,16.),zf=floor(ce.xz/4.);float zl=max(step(zq.x,.5),step(zq.y,.5));st=mix(L3(78.,88.,120.),L3(98.,110.,144.),h31(vec3(zf,2.)))*(.9+.14*h);zEm=uZukF*zl*(.35+.65*uNight)*(.14+.86*step(.6,fract(h31(vec3(floor(ce.xz/16.),5.))+uTime*.11)));}
   vec3 c=gr;c=mix(c,gr*mix(vec3(.9),vec3(.62,.72,.6),fl)*(.85+.3*h),step(.45+h*.3,mk.a));
   c=mix(c,er,step(.5+(h-.5)*.5,mk.r+smoothstep(.78,.86,n1.r+n2.r*.2)*.42*inside));{float zs=step(.5+(h-.5)*.3,mk.g*1.35);c=mix(c,st,zs);zEm*=zs*top;}{float sf=floor(texture2D(tStr,(p+vec2(.0))/400.+.5).r*255.+.5)*inside*top;if(sf>.5){vec3 as=mix(L3(58.,60.,67.),L3(70.,72.,79.),h)*(.94+.12*h2);if(sf<1.5)c=as;else if(sf<2.5)c=mix(L3(236.,233.,222.),L3(214.,211.,200.),h)*(h2>.93?.72:1.);else if(sf<3.5)c=mix(L3(184.,182.,175.),L3(146.,144.,139.),step(.5,fract((ce.x+ce.z)*.25)));else if(sf<4.5){vec2 pl=mod(ce.xz+floor(mod(ce.z,8.)/4.)*vec2(2.,0.),4.);c=mix(L3(158.,155.,149.),L3(172.,169.,162.),h31(vec3(floor((ce.xz+floor(mod(ce.z,8.)/4.)*vec2(2.,0.))/4.),4.)))*(min(pl.x,pl.y)<.5?.86:1.)*(.96+.08*h);}else c=as*.8;}}
   /* Ufer und Grabensohle */float yy=inside<.5?vW.y-.3:ce.y*.5;c=mix(c,h<.5?L3(120.,98.,70.):L3(104.,84.,60.),step(yy,.2+h*.35));
   /* Seitenflächen der Stufen: Erde unter einer Grasnarbe */if(top<.5){vec3 fs=mix(L3(132.,126.,116.),bc,.38)*(.8+.3*h);if(inside<.5)c=mix(c*.82,fs,.6);else{vec3 sd=yy>6.?mix(er*.8,fs,.8):mix(er,bc,.35)*(.62+.25*h2);if(mk.g>.4&&yy>.4){float ly=h31(vec3(floor(ce.xz/5.),floor((ce.y+floor(h31(vec3(floor(ce.xz/5.),3.))*3.))/3.)));sd=mix(st,mix(L3(132.,126.,118.),bc,.3),.6)*(.62+.4*ly)*(.86+.24*h);}float rst=fract(vW.y*2.);c=mix(c*.86,sd,step(rst,.62));}}
   if(uHoehle>.5){vec3 rk;if(top>.5&&yy<3.){vec2 fz_=floor(ce.xz/4.),fe=mod(ce.xz,4.);float f=h31(vec3(fz_,9.));rk=mix(L3(74.,70.,88.),L3(104.,98.,118.),f)*(.82+.3*h);if(min(fe.x,fe.y)<.5)rk*=.62;rk=mix(rk,L3(70.,92.,62.),step(.8,n2.r*.8+h2*.35));}else{rk=mix(L3(58.,54.,74.),L3(88.,82.,104.),h31(vec3(floor(ce/3.))+4.))*(.75+.4*h);if(yy>8.)rk*=.35;}c=rk;}
   float t=step(.32+h*.25,tr.r);c=mix(c,L3(96.,70.,46.)*(.8+.35*h),t*.85);
   c=mix(c,er*.5,step(.12+h*.2,sc));c=mix(c,vec3(.022,.019,.018)*(1.+h),step(.42+h*.35,sc));
   vec4 fz=texture2D(tIce,muv)*inside;xGl=zEm*(1.-step(.3,sc));c=mix(c,mix(L3(150.,214.,245.),L3(226.,246.,255.),h),step(.2+h*.35,fz.r));c*=1.-.38*step(.2+h*.4,fz.g);{float gl=step(.72-fz.b*.5,h)*step(.06,fz.b);xGl=mix(vec3(1.,.22,.03),vec3(1.,.62,.12),h2)*gl*fz.b*3.;}
   c*=.93+.13*h;c*=1.-.07*rand(gv,wn)*inside;c*=1.-mk.b*.32;diffuseColor.rgb=c;`],
  ['#include <emissivemap_fragment>','totalEmissiveRadiance+=xGl;']])});
const groundMat=bodenMat(0),fernMat=bodenMat(1);
U.uNight={value:0};U.tStr={value:null};U.uZuk={value:0};U.uZukF={value:new THREE.Color(.04,.8,1.1)};U.tIce={value:null};
U.uHoehle={value:0};
/* Burggraben: Wasser aus Farbfeldern, die ruckweise wandern */
function wasserMat(){const m=patch(new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.25,transparent:true,envMapIntensity:.7}),'graben',s=>{
  s.vertexShader=rep(s.vertexShader,[['#include <common>','#include <common>\nvarying vec3 vW;'],['#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;']]);
  s.fragmentShader=rep(s.fragmentShader,[['#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D tNoise,tH;uniform vec4 uFen;uniform float uTime;\n'],
   ['#include <map_fragment>',`vec2 p=(floor(vW.xz*2.)+.5)*.5;float tq=floor(uTime*4.)*.25;float gh=texture2D(tH,(p+${HW}.)/${HN}.).r;if(p.x<uFen.x+1.||p.x>uFen.z-1.||p.y<uFen.y+1.||p.y>uFen.w-1.)gh=-2.;float tf=clamp((${WASSER.toFixed(2)}-gh)*.8,0.,1.);float a=texture2D(tNoise,p*.045+tq*vec2(.008,.014)).r*.6+texture2D(tNoise,p*.16-tq*vec2(.02,.013)).g*.5;
    vec3 c=a<.45?vec3(.018,.16,.34):a<.55?vec3(.025,.22,.43):a<.66?vec3(.04,.30,.52):vec3(.4,.72,.86);float uf=step(tf,.42)*step(.5,fract(a*7.+tq*.5));c=mix(c,vec3(.62,.86,.94),uf*.8);/* in der Ferne ruhiger, sonst wiederholt sich das Muster sichtbar */float wd=length(vW.xz-cameraPosition.xz);c=mix(c,vec3(.035,.25,.46)*(.9+.2*a),smoothstep(110.,330.,wd)*.9);diffuseColor=vec4(c,.9);`]])});ENVM.push({m,k:.8});return m}
/* ---------- Eine Kachel füllen: Höhe, Stufen, Maske, Netz, Bäume ---------- */
const KH=new Float32Array(41*41);
const kachel=(tx,tz)=>TT[rT(tz)*NT+rT(tx)];
function kachelHoehe(tx,tz){const x0=tx*TC,z0=tz*TC;for(let b=0;b<=TC;b++)for(let a=0;a<=TC;a++)KH[b*41+a]=hLokal(x0+a,z0+b);
  for(let b=0;b<TC;b++){const J=rI(z0+b+HW)*HN;for(let a=0;a<TC;a++){const k=J+rI(x0+a+HW),q=b*41+a;H[k]=H0[k]=KH[q];RUB[k]=0;QH[k]=Math.round((KH[q]+KH[q+1]+KH[q+41]+KH[q+42])*.5)*.5;hTexData[k]=THREE.DataUtils.toHalfFloat(QH[k])}}hTex.needsUpdate=true}
const MZ=[0,0,0];
function kachelMaske(tx,tz){const x0=tx*TC,z0=tz*TC,Y=YARDS.filter(q=>q.x+q.r+5>x0&&q.x-q.r-5<x0+TC&&q.z+q.r+5>z0&&q.z-q.r-5<z0+TC),LA=LAMPEN.filter(([x,z])=>x>x0-9&&x<x0+TC+9&&z>z0-9&&z<z0+TC+9),S=sekBei(x0+20,z0+20);
  for(let b=0;b<TC;b++){const J=rI(z0+b+HW)*HN,z=z0+b+.5;for(let a=0;a<TC;a++){const x=x0+a+.5,k=(J+rI(x0+a+HW))*4;maskeBei(S,x,z,MZ);let y=MZ[1],w=MZ[2];if(S.ring&&S.ring.f.land||MZ[0]<.3){/* Fels: steile Hänge verlieren Gras und Erde */const h=groundHK(x,z),e=Math.max(Math.abs(groundHK(x+2,z)-h),Math.abs(groundHK(x-2,z)-h),Math.abs(groundHK(x,z+2)-h),Math.abs(groundHK(x,z-2)-h));if(e>2&&!OW.gruft)y=Math.max(y,sstep(2,3.4,e))}for(const q of Y)y=Math.max(y,sstep(q.r+5,q.r-1,Math.hypot(x-q.x,z-q.z))*.42);for(const[lx,lz]of LA)w=Math.min(1,w+sstep(8.5,.5,Math.hypot(x-lx,z-lz)));maskData[k]=MZ[0]*255;maskData[k+1]=y*255;maskData[k+2]=0;maskData[k+3]=w*255}}
  for(const[x,z,r,q]of AOL.get(tx+','+tz)||[])for(let j=Math.max(z0,Math.floor(z-r));j<Math.min(z0+TC,z+r+1);j++)for(let i=Math.max(x0,Math.floor(x-r));i<Math.min(x0+TC,x+r+1);i++){const d=Math.hypot(i+.5-x,j+.5-z),k=(rI(j+HW)*HN+rI(i+HW))*4+2;maskData[k]=Math.max(maskData[k],255*q*sstep(r,0,d))}maskTex.needsUpdate=true}
/* Netz aus Säulen: Deckfläche je Meter, Seiten wo der Nachbar tiefer liegt; am Kachelrand eine Schürze */
function fillTile(t){const P=[],N=[],I=[],q=(x0,y0,z0,x1,y1,z1,x2,y2,z2,x3,y3,z3,a,b,c)=>{const k=P.length/3;P.push(x0,y0,z0,x1,y1,z1,x2,y2,z2,x3,y3,z3);for(let i=0;i<4;i++)N.push(a,b,c,0);I.push(k,k+1,k+2,k,k+2,k+3)};const ox=t.tx*TC+HW,oz=t.tz*TC+HW;
  for(let b=0;b<TC;b++){const J=rI(oz+b)*HN,Jp=rI(oz+b+1)*HN,Jm=rI(oz+b-1)*HN;for(let a=0;a<TC;a++){const A=rI(ox+a),h=QH[J+A],x=a,z=b,X=a+1,Z=b+1;q(x,h,Z,X,h,Z,X,h,z,x,h,z,0,127,0);let l;
    l=QH[J+rI(ox+a+1)];if(a===TC-1)l=Math.min(l,h-2.5);if(l<h)q(X,l,Z,X,l,z,X,h,z,X,h,Z,127,0,0);l=QH[J+rI(ox+a-1)];if(a===0)l=Math.min(l,h-2.5);if(l<h)q(x,l,z,x,l,Z,x,h,Z,x,h,z,-127,0,0);l=QH[Jp+A];if(b===TC-1)l=Math.min(l,h-2.5);if(l<h)q(x,l,Z,X,l,Z,X,h,Z,x,h,Z,0,0,127);l=QH[Jm+A];if(b===0)l=Math.min(l,h-2.5);if(l<h)q(X,l,z,x,l,z,x,h,z,X,h,z,0,0,-127)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(N),4,true));g.setIndex(I);g.computeBoundingSphere();t.m.geometry.dispose();t.m.geometry=g;t.m.position.set(t.tx*TC,0,t.tz*TC)}
function kachelNav(tx,tz){for(let b=0;b<20;b++)for(let a=0;a<20;a++){const i=(tx*TC+HW)/2+a,j=(tz*TC+HW)/2+b;if(i<0||j<0||i>=NG||j>=NG)continue;navZelle(i,j)}}
function kachelFuell(tx,tz){const t=kachel(tx,tz);t.tx=tx;t.tz=tz;kachelHoehe(tx,tz);kachelBaeume(t);kachelMaske(tx,tz);fillTile(t);spurenWeg(tx,tz);kachelNav(tx,tz)}
function gelaendeInit(){hTexData=new Uint16Array(HN*HN);hTex=new THREE.DataTexture(hTexData,HN,HN,THREE.RedFormat,THREE.HalfFloatType);hTex.magFilter=hTex.minFilter=THREE.NearestFilter;hTex.wrapS=hTex.wrapT=THREE.RepeatWrapping;hTex.needsUpdate=true;U.tH.value=hTex;
  maskData=new Uint8Array(HN*HN*4);maskTex=new THREE.DataTexture(maskData,HN,HN,THREE.RGBAFormat);maskTex.magFilter=maskTex.minFilter=THREE.LinearFilter;maskTex.wrapS=maskTex.wrapT=THREE.RepeatWrapping;maskTex.needsUpdate=true;U.tMask.value=maskTex;
  folMat=voxMat({r:1,nah:1});for(const[m,k]of[[groundMat,.9],[fernMat,.9],[folMat,.9],[chunkMat,.95]])ENVM.push({m,k});
  for(let j=0;j<NT;j++)for(let i=0;i<NT;i++){const m=new THREE.Mesh(new THREE.BufferGeometry(),groundMat);m.receiveShadow=true;scene.add(m);TT.push({m,i,j,tx:0,tz:0,bm:[]})}
  const w=wasserN=new THREE.Mesh(new THREE.PlaneGeometry(3600,3600,1,1).rotateX(-Math.PI/2),wasserMat());w.position.set(0,WASSER,0);w.receiveShadow=true;w.frustumCulled=false;scene.add(w)}
let wasserN=null;
/* Ganzes Fenster neu, Mitte bei x,z */
async function fensterNeu(x,z,zeig,atmen){const cx=Math.round(x/TC),cz=Math.round(z/TC);Object.assign(FE,{x0:cx-5,x1:cx+5,z0:cz-5,z1:cz+5,job:null});fenU();TNEU.clear();let t=performance.now(),n=0;for(let b=FE.z0;b<FE.z1;b++)for(let a=FE.x0;a<FE.x1;a++){const k=kachel(a,b);k.tx=a;k.tz=b;kachelHoehe(a,b);n++;if(atmen&&performance.now()-t>45){zeig&&zeig(n/100*.4);await atmen();t=performance.now()}}
  n=0;for(const k of TT){kachelBaeume(k);kachelMaske(k.tx,k.tz);fillTile(k);k.m.visible=true;for(const m of k.bm)m.visible=true;kachelNav(k.tx,k.tz);n++;if(atmen&&performance.now()-t>45){zeig&&zeig(.4+n/100*.6);await atmen();t=performance.now()}}mkClear()}
/* Fenster nachziehen: hinten fällt eine Reihe weg, vorn entsteht sie Kachel für Kachel */
function fensterTakt(x,z){const f=FE;if(f.job){const j=f.job,[a,b]=j.L.shift();kachelFuell(a,b);if(!j.L.length){f[j.k]+=j.d;f.job=null;fenU();for(const[c,e]of j.A){const t=kachel(c,e);t.m.visible=true;for(const m of t.bm)m.visible=true}}else{const t=kachel(a,b);t.m.visible=false;for(const m of t.bm)m.visible=false}return true}
  if(OW.gruft)return false;const ax=x/TC-(f.x0+f.x1)/2,az=z/TC-(f.z0+f.z1)/2,d=Math.abs(ax)>=Math.abs(az)?ax:az;if(Math.abs(d)<.75)return false;const X=Math.abs(ax)>=Math.abs(az),s=Math.sign(d),L=[],weg_=[];
  if(X){const neu=s>0?f.x1:f.x0-1,alt=s>0?f.x0:f.x1-1;for(let b=f.z0;b<f.z1;b++){L.push([neu,b]);weg_.push([alt,b])}f[s>0?'x0':'x1']+=s;f.job={L,A:L.slice(),k:s>0?'x1':'x0',d:s}}
  else{const neu=s>0?f.z1:f.z0-1,alt=s>0?f.z0:f.z1-1;for(let a=f.x0;a<f.x1;a++){L.push([a,neu]);weg_.push([a,alt])}f[s>0?'z0':'z1']+=s;f.job={L,A:L.slice(),k:s>0?'z1':'z0',d:s}}
  const pz=X?z/TC:x/TC;f.job.L.sort((a,b)=>Math.abs(a[X?1:0]-pz)-Math.abs(b[X?1:0]-pz));fenU();for(const[a,b]of weg_){const t=kachel(a,b);t.m.visible=false;for(const m of t.bm)m.visible=false}return true}
const TNEU=new Set();function updTiles(){let n=3;for(const t of TNEU){fillTile(t);TNEU.delete(t);if(--n<=0)break}}
function crater(x,z,r,d){if(OW.gruft)return;const i0=Math.max(FE.x0*TC+1,Math.floor(x-r*1.7)),i1=Math.min(FE.x1*TC-2,Math.ceil(x+r*1.7)),j0=Math.max(FE.z0*TC+1,Math.floor(z-r*1.7)),j1=Math.min(FE.z1*TC-2,Math.ceil(z+r*1.7));if(i1<i0||j1<j0)return;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const q=Math.hypot(i-x,j-z)/r,k=rI(j+HW)*HN+rI(i+HW);if(q>1.7)continue;const nz=.8+.4*n2(i*.9,j*.9),f=q<1?-(1-q*q)*d*1.25*nz:0,rim=Math.exp(-((q-1.12)**2)/.05)*d*.24*nz;H[k]=Math.max(H0[k]-2.6,Math.min(H0[k]+.9,H[k]+f+rim))}
  let ch=false;for(let j=j0-1;j<=j1;j++)for(let i=i0-1;i<=i1;i++){const k=rI(j+HW)*HN+rI(i+HW),v=stufe(i+HW,j+HW);if(v!==QH[k]){QH[k]=v;hTexData[k]=THREE.DataUtils.toHalfFloat(v);ch=true;TNEU.add(kachel(Math.floor(i/TC),Math.floor(j/TC)))}}
  if(ch)hTex.needsUpdate=true}
/* Masken und Netz für Wege neu, wenn ein Ort fertig gebaut ist */
const MASKQ=[];
/* ---------- Spuren & Brandflecken (wachsen auf der GPU) ---------- */
const MK={n:0,max:160};
{const mkQ=(frag,blend)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(MK.max*4*3),3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(MK.max*8),2).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aD',new THREE.BufferAttribute(new Float32Array(MK.max*4*3),3).setUsage(THREE.DynamicDrawUsage));
    const ix=[];for(let i=0;i<MK.max;i++){const a=i*4;ix.push(a,a+1,a+2,a,a+2,a+3)}g.setIndex(ix);
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,side:THREE.DoubleSide,...blend,uniforms:{tN:U.tNoise},
      vertexShader:'attribute vec3 aD;varying vec2 u;varying vec3 d;varying vec2 w;void main(){u=uv;d=aD;w=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;varying vec3 d;varying vec2 w;uniform sampler2D tN;void main(){'+frag+'}'}));
    m.frustumCulled=false;const s=new THREE.Scene();s.add(m);return{s,g,n:0}};
  MK.tr=mkQ('float a=smoothstep(1.,.62,abs(u.x))*d.z;gl_FragColor=vec4(1.,d.xy*.5+.5,a);',{});
  MK.ic=mkQ('float r=length(u);float n=texture2D(tN,w*3.+u*.13).r;float a=smoothstep(1.,.35,r+(n-.5)*.6)*d.z;gl_FragColor=vec4(step(d.x,.5)*step(d.y,.5),step(.5,d.x)*step(d.y,.5),step(.5,d.y),a);',{});
  MK.sc=mkQ('float r=length(u);float n=texture2D(tN,w*3.+u*.13).r;float a=smoothstep(1.,.15,r+(n-.5)*.7)*d.z;gl_FragColor=vec4(1.,1.,1.,a);',{})}
function mkInit(){const o={wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
  MK.tr.rt=new THREE.WebGLRenderTarget(2048,2048,o);MK.sc.rt=new THREE.WebGLRenderTarget(1024,1024,o);MK.ic.rt=new THREE.WebGLRenderTarget(1024,1024,o);U.tIce.value=MK.ic.rt.texture;
  for(const k of['tr','sc','ic']){renderer.setRenderTarget(MK[k].rt);renderer.setClearColor(0,1);renderer.clear()}renderer.setRenderTarget(null);U.tMarks.value=MK.tr.rt.texture;U.tScorch.value=MK.sc.rt.texture}
function stamp(L,x,z,hx,hz,dx,dz,k){ // hx: halbe Breite, hz: halbe Länge, d: Richtung
  x-=400*Math.floor((x+200)/400);z-=400*Math.floor((z+200)/400);if(L.n>=MK.max)mkFlush();const i=L.n++*4,p=L.g.attributes.position,u=L.g.attributes.uv,a=L.g.attributes.aD,S=1/HW;
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([s,t],q)=>{p.setXYZ(i+q,(x+dz*hx*s+dx*hz*t)*S,(z-dx*hx*s+dz*hz*t)*S,0);u.setXY(i+q,s,t);a.setXYZ(i+q,dx,dz,k)})}
function mkFlush(){const ac=renderer.autoClear;renderer.autoClear=false;const rt0=renderer.getRenderTarget();
  for(const k of['tr','sc','ic']){const L=MK[k];if(!L.n)continue;for(const n of['position','uv','aD'])L.g.attributes[n].needsUpdate=true;L.g.setDrawRange(0,L.n*6);renderer.setRenderTarget(L.rt);renderer.render(L.s,fsCam);L.n=0}
  renderer.setRenderTarget(rt0);renderer.autoClear=ac}
const scorch=(x,z,r,k=.8)=>stamp(MK.sc,x,z,r,r,0,1,k);
/* Oberflächenkarte: 0 = Eis, 1 = Nässe, 2 = Glut. Klingt langsam ab (fadeSurf) */
const surfMark=(art,x,z,r,k=.8)=>{const i=MK.ic.n>=MK.max?(mkFlush(),0):MK.ic.n;stamp(MK.ic,x,z,r,r,0,1,k);const a=MK.ic.g.attributes.aD;for(let q=0;q<4;q++)a.setXYZ(i*4+q,art===1?1:0,art===2?1:0,k)};
let fadeM=null,fadeT=0;function fadeSurf(dt){if((fadeT+=dt)<.5)return;fadeT=0;if(!fadeM)fadeM=fsMat('void main(){gl_FragColor=vec4(0.,0.,0.,.035);}',{},{transparent:true});const ac=renderer.autoClear;renderer.autoClear=false;fsDraw(fadeM,MK.ic.rt);renderer.setRenderTarget(null);renderer.autoClear=ac}
function spurenWeg(tx,tz){for(const k of['tr','sc','ic']){const t=MK[k].rt,n=t.width,w=n/NT;t.scissor.set(rT(tx+5)*w,rT(tz+5)*w,w,w);t.scissorTest=true;renderer.setRenderTarget(t);renderer.setClearColor(0,1);renderer.clear();t.scissorTest=false}renderer.setRenderTarget(null)}

/* ---------- Gras: Büschel und Blumen aus Würfeln wandern mit der Kamera ---------- */
const GR=[];
function grassLayer(S,N,gr){
  const g=new THREE.InstancedBufferGeometry(),P=[],Nn=[],A=[],ix=[];const box=(x,y,z,w,h,k)=>{const F=[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1]];for(const n of F){const u=n[0]?[0,0,1]:[1,0,0],v=n[1]?[0,0,1]:[0,1,0],s=n[0]>0||n[1]>0||n[2]<0?-1:1,i=P.length/3;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=[0,1,2].map(c=>n[c]+u[c]*a*s+v[c]*b);P.push(x+q[0]*w/2,y+h/2+q[1]*h/2,z+q[2]*w/2);Nn.push(...n);A.push(k)}ix.push(i,i+1,i+2,i,i+2,i+3)}};
  box(0,0,0,.13*gr,.34*gr,0);box(.17*gr,0,.08*gr,.13*gr,.22*gr,0);if(gr<1.5)box(0,.34,0,.17,.15,1);
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(A,1));g.setIndex(ix);
  const o=new Float32Array(N*4);for(let i=0;i<N*4;i++)o[i]=Math.random();g.setAttribute('aO',new THREE.InstancedBufferAttribute(o,4));g.instanceCount=N;
  const m=new THREE.MeshStandardMaterial({roughness:1,envMapIntensity:.8});m.userData.u={uGC:{value:new THREE.Vector2()},uGS:{value:S}};
  patch(m,'grass',s=>{
    s.vertexShader=rep(s.vertexShader,[['#include <common>','#include <common>\nattribute vec4 aO;attribute float aK;uniform vec2 uGC,uWind;uniform float uGS,uTime;uniform sampler2D tH,tMask,tMarks,tScorch,tIce,tNoise,tBio;uniform vec4 uFen;uniform vec2 uOff;varying vec3 vG;'],
     ['#include <begin_vertex>',`
      vec2 wp=uGC+uGS*(fract(aO.xy-uGC/uGS+.5)-.5);wp=floor(wp*4.)/4.+.125;vec2 mu=wp/${WS}.+.5;vec4 mk=textureLod(tMask,mu,0.);vec4 n1=textureLod(tNoise,(wp+uOff)*.011,0.),n2=textureLod(tNoise,(wp+uOff)*.06,0.),bi=textureLod(tBio,${BIOUV.replace('%s','wp')},0.);float gh=textureLod(tH,(wp+${HW}.)/${HN}.,0.).r;
      float dist=length(wp-uGC)/uGS;float ok=step(mk.r+max(0.,mk.g*1.6-.1)+(aO.z-.5)*.3,.34)*step(textureLod(tMarks,mu,0.).r,.2)*step(textureLod(tScorch,mu,0.).r,.1)*step(textureLod(tIce,mu,0.).r,.2)*step(.95,gh)*step(aO.z,.25+n2.r*.95);ok*=step(aO.z*.9+.02,bi.a);if(wp.x<uFen.x+1.||wp.x>uFen.z-1.||wp.y<uFen.y+1.||wp.y>uFen.w-1.)ok=0.;
      float sz=ok*(.45+.6*aO.w)*smoothstep(.5,.4,dist),bl=step(.86,aO.w*.5+n2.g*.62);if(aK>.5)sz*=bl;
      vec3 q=position;if(aO.x*7.-floor(aO.x*7.)>.5)q.xz=q.zx*vec2(1.,-1.);float wi=textureLod(tNoise,wp*.021-uTime*uWind*.045,0.).r;q.xz+=uWind*floor(wi*wi*6.+.5*sin(uTime*3.+wp.x))*.022*step(.12,position.y);
      vec3 transformed=vec3(wp.x,gh-.02,wp.y)+q*sz;float g1=n1.r*.6+n1.g*.4;vG=pow(bi.rgb,vec3(2.2))*mix(.78,1.5,clamp(g1*1.6-.35+(aO.z-.4)*.5,0.,1.))*(.72+.5*step(.1,position.y));
      if(aK>.5){float f=fract(aO.y*13.);vG=f<.3?vec3(.9,.12,.07):f<.55?vec3(.95,.62,.04):f<.8?vec3(.95,.93,.88):vec3(.36,.2,.85);}`]]);
    s.fragmentShader=rep(s.fragmentShader,[['#include <common>','#include <common>\nvarying vec3 vG;'],['#include <map_fragment>','diffuseColor.rgb=vG;']])});
  ENVM.push({m,k:.8});const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.receiveShadow=true;scene.add(mesh);GR.push({mesh,m,S,N})}
function updateGrass(){const d=new V3();cam.getWorldDirection(d);const l=Math.hypot(d.x,d.z)||1;for(const G of GR)G.m.userData.u.uGC.value.set(cam.position.x+d.x/l*G.S*.36,cam.position.z+d.z/l*G.S*.36)}

const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),Q5=new THREE.Quaternion(),E3=new THREE.Euler(),S3=new V3(),P3=new V3();
/* ---------- Bäume: je Region eigene Arten, je Kachel gepflanzt ---------- */
const trees=[],TG=new Map();let folMat;           // TG: Rasterzelle von 8 m -> Bäume
const BV=.5,RINDE=[0x7a5230,0x6b4628,0x865c38],LAUBE={
  bro:[0x4f9a3a,0x5cab42,0x6dbb4c,0x438a34],herbst:[0xc8641e,0xdb8a22,0xe8b02e,0xb04a1c],moor:[0x5a7038,0x67803e,0x768e48,0x4c6032],kueste:[0x5f9a44,0x74ad4e,0x8cbf5a,0x4f883a],blut:[0x8a2f3a,0xa23c42,0xb85048,0x742632],
  con:[0x2f7a4a,0x38894f,0x2a6b42,0x439a58],schnee:[0x3d6f62,0xeef4fa,0x356156,0xdfeaf4],kiefer:[0x5f7a34,0x6d8a3c,0x54702e,0x7d9a46]};
function baumV(art,seed){const p=new VoxPart(seed),N=LAUBE[art];
  if(art==='con'||art==='schnee'||art==='kiefer'){p.box(0,0,-1,24,0,0,RINDE[0]);for(let s=0;s<6;s++){const y0=3+s*4,r0=6.2-s*1.05;for(let k=0;k<4;k++){const r=Math.max(.5,r0*(1-(k>>1)*.42)),q=Math.round(r),e=r>2?1:0;p.box(-q,q,y0+k,y0+k,-q,q,art==='schnee'?N[k&1?1+(s&1)*2:(s&1)*2]:N[s&1?0:1+(k>>1)*2],(x,y,z)=>Math.abs(x)+Math.abs(z)<=2*q-e-(q>4?1:0))}}p.box(0,0,25,27,0,0,N[1])}
  else if(art==='tot'){const c=0x3a3238,d=0x2c262c;p.box(0,1,-1,12,0,1,c);p.box(0,0,13,17,0,0,d);for(const[a,b]of[[[0,9,0],[6,15,2]],[[1,7,1],[-5,13,-2]],[[0,12,0],[3,19,-4]],[[0,11,1],[-2,16,6]],[[6,15,2],[8,19,2]],[[-5,13,-2],[-8,15,-4]]])p.stab(a,b,.45,(x,y)=>y&1?c:d)}
  else if(art==='kristall'){const F=[0x6a4ae0,0x8a6bff,0xb49bff,0x4a34a8];for(const[x,z,h,r]of[[0,0,16,2.2],[4,1,9,1.5],[-3,3,11,1.6],[-2,-4,7,1.3],[3,-3,6,1.2]])for(let y=-1;y<=h;y++){const q=r*(y>h-4?(h-y+1)/5:1),n=Math.ceil(q);p.box(x-n,x+n,y,y,z-n,z+n,(X,Y,Z)=>hsh(X,Y,Z)<.07?0x1c8a5ff:F[Math.floor(hsh(X,Y>>1,Z)*4)],(X,Y,Z)=>Math.abs(X-x)+Math.abs(Z-z)<=q+.4)}}
  else if(art==='kaktus'){const c=(x,y,z)=>(x+z)&1?0x4f8a44:0x5f9c50;p.box(-1,1,-1,13,-1,1,c);p.box(2,4,5,6,0,0,c);p.box(4,5,6,10,-0,1,c);p.box(-4,-2,7,8,0,0,c);p.box(-5,-4,8,12,0,1,c);p.box(0,0,14,14,0,0,0xff6a8a)}
  else{p.box(0,1,-1,8,0,1,RINDE[0]);for(const[x0,x1,y0,y1,z0,z1,c]of[[-5,6,9,12,-4,5,3],[-4,5,8,8,-3,4,3],[-6,-6,10,11,-2,3,0],[7,7,10,12,-1,3,0],[-3,4,9,12,6,6,1],[-2,4,10,13,-5,-5,0],[-4,5,13,15,-3,4,0],[-2,5,16,17,-2,3,1],[-5,-5,13,14,-1,2,1],[-1,3,18,18,-1,2,2],[1,5,13,14,5,5,2]])p.box(x0,x1,y0,y1,z0,z1,N[c],(x,y,z)=>!((x===x0||x===x1)&&(z===z0||z===z1)&&x1-x0>2&&z1-z0>2))}
  return voxGeo([{p,o:[0,.5,0]}],BV,v=>v.k)}
const BAUMG={},baumG=a=>BAUMG[a]||(BAUMG[a]=baumV(a,a.length*7+a.charCodeAt(0)));
const tgK=(x,z)=>Math.floor((x+HW)/8)+','+Math.floor((z+HW)/8);
function baumWeg(t){for(const m of t.bm){scene.remove(m);m.dispose();for(const b of m.L){b.weg=1;const k=tgK(b.x,b.z),l=TG.get(k);if(l){const i=l.indexOf(b);if(i>=0)l.splice(i,1);if(!l.length)TG.delete(k)}const i=trees.indexOf(b);if(i>=0){trees[i]=trees[trees.length-1];trees.pop()}}}t.bm.length=0;for(let i=fall.length-1;i>=0;i--)if(fall[i].weg)fall.splice(i,1)}
function kachelBaeume(t){baumWeg(t);AOL.delete(t.tx+','+t.tz);if(OW.gruft)return;const S=sekBei(t.tx*TC+20,t.tz*TC+20),L=baumListe(S,t.tx,t.tz),F={};for(const q of L)(F[q[3]]||(F[q[3]]=[])).push(q);
  for(const b of BL)if(!b.zaun&&b.art!=='weg'&&Math.abs(b.x-t.tx*TC-20)<34&&Math.abs(b.z-t.tz*TC-20)<34)aoSpot(b.x,b.z,Math.min(b.r,8)+1.2,.5);
  for(const a in F){const list=F[a],im=new THREE.InstancedMesh(baumG(a),folMat,list.length);im.castShadow=im.receiveShadow=true;im.L=[];list.forEach(([x,z,s],i)=>{const b={im,i,x,z,y:groundHK(x,z),s,ry:(hsh(x*3|0,7,z*3|0)*4|0)*Math.PI/2,f:0,fv:0,fa:0,kind:a,down:false,burn:0};trees.push(b);im.L.push(b);setTree(b);aoSpot(x,z,2.6*s,.7);const k=tgK(x,z);(TG.get(k)||TG.set(k,[]).get(k)).push(b)});im.computeBoundingSphere();im.boundingSphere.radius+=10;scene.add(im);t.bm.push(im)}}
/* Höhe direkt aus dem Feld, auch wenn die Kachel noch nicht zum Fenster zählt */
const groundHK=(x,z)=>QH[rI(Math.floor(z)+HW)*HN+rI(Math.floor(x)+HW)];

function setTree(t){Q4.setFromEuler(E3.set(0,t.ry,0));if(t.f){Q5.setFromAxisAngle(P3.set(Math.cos(t.fa),0,-Math.sin(t.fa)),t.f);Q4.premultiply(Q5)}M4.compose(P3.set(t.x,t.y,t.z),Q4,S3.set(t.s,t.s,t.s));t.im.setMatrixAt(t.i,M4);t.im.instanceMatrix.needsUpdate=true}
const fall=[];
function fellTree(t,dx,dz,v){if(t.down)return;t.down=true;t.fa=Math.atan2(dx,dz);t.fv=v;fall.push(t);SND.crack(t.x,t.z)}
function treesNear(x,z,r,fn){for(let i=Math.floor((x-r+HW)/8);i<=Math.floor((x+r+HW)/8);i++)for(let j=Math.floor((z-r+HW)/8);j<=Math.floor((z+r+HW)/8);j++){const l=TG.get(i+','+j);if(l)for(const t of l)if(!t.down&&Math.hypot(t.x-x,t.z-z)<r)fn(t)}}
function updTrees(dt){for(let i=fall.length-1;i>=0;i--){const t=fall[i];t.fv+=Math.sin(Math.max(t.f,.05))*2.6*dt;t.f+=t.fv*dt;const sl=1.5-Math.atan2(groundH(t.x+Math.sin(t.fa)*6,t.z+Math.cos(t.fa)*6)-t.y,6);if(t.f>=sl){t.f=sl;if(t.fv>.5){for(let k=0;k<5;k++)puff(t.x+Math.sin(t.fa)*R(1,8)*t.s,t.y+.4,t.z+Math.cos(t.fa)*R(1,8)*t.s,'dust',1.6)}t.fv*=-.18;if(Math.abs(t.fv)<.12){setTree(t);fall.splice(i,1);continue}}setTree(t)}}