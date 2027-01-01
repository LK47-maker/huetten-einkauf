/* ========== Zeitlupe: beide Sticks drücken (L3 + R3), Taste T oder der Uhr-Knopf ==========
   Alles läuft langsamer, Gegner noch einmal deutlich langsamer als du. Lebende Gegner leuchten rot,
   auch durch Mauern: Eine Maske zeichnet nur sie, die Nachbearbeitung (effekte.js) färbt danach ein. */
const ZL={an:false,k:0,v:1,r:9,endlos:false,ph:'',herz:0,kill:0,druck:{10:0,11:0},f:null,fA:null,q:-1,zu:false,kf:0};
const ZL_DAUER=8,ZL_LADEN=18,ZL_WELT=.42,ZL_FEIND=.42;      // Sekunden voll, Sekunden zum Laden, Tempo der Welt, Gegner zusätzlich
const zlGut=()=>!!P1&&P1.alive&&!wahl&&(phase==='kampf'||phase==='heim');
/* Faktor je Seite, zk() in zukunft-heer.js rechnet ihn mit ein */
/* Ist ein Mitspieler in der Nähe (ZL.zu), bleiben alle Spieler gleich schnell und nur die Gegner werden langsam, egal wer drückt und
   auf welchem Gerät sie gerechnet werden. ZL.kf = Zeitlupe, die ein Mitspieler ausgelöst hat. */
const zlSeite=t=>{const k=Math.max(ZL.k,ZL.kf);return k>0&&P1&&t!==P1.team&&!(ZL.zu&&t!==FT())?lerp(1,ZL.zu?ZL_WELT:ZL_FEIND,k):1};
function zlMit(dt){let zu=false,an=null;if(MP())for(const v of KO.av.values())if(v.u&&v.u.alive){zu=true;if(v.f&512)an=v}
  if(an&&!ZL.fr&&!ZL.an)toast(SPIELER[an.nr].n+': Zeitlupe',1);ZL.fr=!!an;ZL.zu=zu;ZL.kf=clamp(ZL.kf+(an?dt/.16:-dt/.32),0,1)}

function zlTon(an){const A=SND.ac;if(!A||!SND.g)return;if(ZL.fA!==A){const f=ZL.f=A.createBiquadFilter();ZL.fA=A;f.type='lowpass';f.frequency.value=20000;f.Q.value=.7;SND.g.disconnect();SND.g.connect(f);f.connect(SND.out)}
  const f=ZL.f.frequency,t=A.currentTime;f.cancelScheduledValues(t);f.setTargetAtTime(an?900:20000,t,an?.1:.18)}
function zlAn(){SND.init();ZL.an=true;ZL.r=0;ZL.herz=.5;ZL.kill=S.kills;SND.ton(520,70,.7,.13,'sawtooth');SND.whoosh(null,0,2400,90,.9,.5);zlTon(true);rumble(.9,.5,320);toast('Zeitlupe',.9)}
function zlAus(hart){if(ZL.an){zlTon(false);if(!hart){SND.ton(90,480,.4,.07,'sawtooth');rumble(.2,.4,120)}}ZL.an=false;if(hart)ZL.k=0}
function zlSchalten(){if(ZL.an)return zlAus();if(!zlGut())return;if(!ZL.endlos&&ZL.v<.25){SND.init();SND.ton(200,170,.07,.05);toast('Zeitlupe lädt noch',1);return}zlAn()}

/* Einmal je Bild mit echter Zeit, zurück kommt die Spielzeit */
function zlTakt(dt){zlMit(dt);if(ZL.ph!==phase){ZL.ph=phase;zlAus(true);ZL.v=1}if(ZL.an&&!zlGut())zlAus();
  if(ZL.an){if(!ZL.endlos){ZL.v-=dt/ZL_DAUER;if(S.kills>ZL.kill)ZL.v=Math.min(1,ZL.v+.06*(S.kills-ZL.kill));ZL.kill=S.kills;if(ZL.v<=0){ZL.v=0;zlAus()}}
    if((ZL.herz-=dt)<=0){ZL.herz=.95;SND.burst(null,0,{v:.32,f:170,t:.22,sub:54});setTimeout(()=>ZL.an&&!paused&&SND.burst(null,0,{v:.22,f:150,t:.2,sub:48}),190)}}
  else ZL.v=Math.min(1,ZL.v+dt/ZL_LADEN);
  ZL.k=clamp(ZL.k+(ZL.an?dt/.16:-dt/.32),0,1);ZL.r+=dt*4.2;
  const q=Math.round(ZL.v*50)+(ZL.an?100:0);if(q!==ZL.q){ZL.q=q;const b=$('bZl');b.style.setProperty('--p',ZL.v*100+'%');b.classList.toggle('an',ZL.an);b.classList.toggle('leer',!ZL.endlos&&!ZL.an&&ZL.v<.25)}
  return ZL.zu?dt:dt*lerp(1,ZL_WELT,ZL.k)}

/* L3 und R3 haben schon eigene Aufgaben (Rennen, Ziel erfassen). Ein einzelner Druck wartet deshalb
   einen Wimpernschlag, ob der zweite Stick dazukommt. */
function zlPad(cur,ed){const n=performance.now(),P=ZL.druck,z={10:false,11:false};for(const i of[10,11])if(ed(i))P[i]=n;
  if(cur[10]&&cur[11]&&(ed(10)||ed(11))){P[10]=P[11]=0;zlSchalten()}
  else for(const i of[10,11])if(P[i]&&(n-P[i]>150||!cur[i])){if(n-P[i]<600)z[i]=true;P[i]=0}
  return z}

/* ---------- Maske: Rot = Gegner, Grün = eigene Figur ---------- */
const ZLM={rt:null,sc:null,uT:{value:0},uI:{value:new V3()},mat:{},rot:null,gruen:null,c:new THREE.Color()};
function zlKrieger(nah,ross){const k=nah+'_'+ross;if(ZLM.mat[k])return ZLM.mat[k];const m=new THREE.MeshBasicMaterial({fog:false,toneMapped:false});m.userData.u={tAn:{value:animTex},uZT:ZLM.uT,uZI:ZLM.uI};
  return ZLM.mat[k]=patch(m,'zeitlupe'+k,s=>{s.vertexShader=(nah?'#define NAH\n':'')+(ross?'#define ROSS\n':'')+rep(s.vertexShader,[['#include <common>','#include <common>\nuniform float uZT;uniform vec3 uZI;varying vec2 vJ;\n'+ANIV],
    ['#include <begin_vertex>',`vec3 fP,fN;figur(position,vec3(0.,1.,0.),fP,fN);vec3 transformed=fP;vCo=aC.rgb;vV=aV.xyz;vVn=vec3(0.);vIn=vec3(0.);
     bool tot=abs(mod(i3.w+2.,.01)-.005)<.002;vJ=vec2(abs(floor(i1.z)-uZT)>.5&&!tot?1.:0.,abs(i0.x-uZI.x)<.02&&abs(i0.z-uZI.z)<.02?1.:0.);if(vJ.y>.5)vJ.x=0.;if(vJ.x+vJ.y<.5)transformed=vec3(0.);`]]);
    s.fragmentShader=rep(s.fragmentShader,[['#include <common>','#include <common>\nvarying vec2 vJ;'],['#include <map_fragment>','if(vJ.x+vJ.y<.5)discard;diffuseColor.rgb=vec3(vJ,0.);']])})}
function zlMaske(){const u=POST.mF.uniforms;if(ZL.k<=0||!P1){u.jg.value=0;return}
  const w=Math.max(2,POST.w>>1),h=Math.max(2,POST.h>>1);if(!ZLM.rt){ZLM.rt=new THREE.WebGLRenderTarget(w,h,{depthBuffer:true,samples:4,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});ZLM.sc=new THREE.Scene();ZLM.sc.matrixWorldAutoUpdate=false;ZLM.rot=new THREE.MeshBasicMaterial({color:0xff0000,fog:false,toneMapped:false});ZLM.gruen=new THREE.MeshBasicMaterial({color:0x00ff00,fog:false,toneMapped:false})}
  if(ZLM.rt.width!==w||ZLM.rt.height!==h)ZLM.rt.setSize(w,h);
  const E=[],I=[],K=[],v=ich(),wo=(L,o)=>{if(o.root)L.push(o.root);if(o.art==='tribok'&&o.st&&o.st.isMesh)L.push(o.st)};
  for(const o of units){if(!o.alive||o.weg||o.art==='mann')continue;if(o===v)wo(I,o);else if(o.team!==P1.team)wo(E,o)}
  for(const a of ARTEN){const L=HAUF[a];if(!L)continue;const r=istRoss(a)?1:0;for(let i=0;i<L.length;i++){const l=L[i];if(!l.n)continue;if(!l.zl){l.zl=new THREE.Mesh(l.g,zlKrieger(i?0:1,r));l.zl.frustumCulled=false}K.push(l.zl)}}
  ZLM.uT.value=P1.team;ZLM.uI.value.copy(P1.p);if(v!==P1)ZLM.uI.value.set(1e6,0,0);
  const a0=renderer.getClearAlpha(),auto=renderer.autoClear;renderer.getClearColor(ZLM.c);renderer.setClearColor(0,0);renderer.autoClear=false;renderer.setRenderTarget(ZLM.rt);renderer.clear();
  const z=(L,m)=>{if(!L.length)return;ZLM.sc.children=L;ZLM.sc.overrideMaterial=m;renderer.render(ZLM.sc,cam)};z(E,ZLM.rot);z(I,ZLM.gruen);z(K,null);ZLM.sc.children=[];
  renderer.autoClear=auto;renderer.setClearColor(ZLM.c,a0);u.jm.value=ZLM.rt.texture;u.jg.value=ZL.k;u.jr.value=ZL.an?ZL.r:9;u.jp.value.set(1/w,1/h)}

/* ---------- Knopf und Taste ---------- */
$('bZl').addEventListener('pointerdown',e=>{e.preventDefault();zlSchalten()});
addEventListener('keydown',e=>{if(e.code==='KeyT'&&!e.repeat&&!paused&&!blatt&&!laedt)zlSchalten()});
