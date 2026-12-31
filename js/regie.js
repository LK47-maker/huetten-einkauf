/* ========== Regie-Kamera ==========
   Eine zweite Kamera schaut beim Spielen mit. Sie sucht sich selbst die Einstellungen (über die Schulter, Gegenschuss, Kran,
   Kreisfahrt, Einschlag …), schneidet auf Treffer, Fähigkeiten und Explosionen und nimmt nur auf, wenn etwas los ist.
   Jede Aufnahme bekommt Punkte, die besten zwölf bleiben im Regal.
   RG.bild: 'fenster' = eigenes Filmbild klein im Spiel, 'gross' = Filmkamera im ganzen Bild (Stick folgt dem Bild, Zielen hilft mit),
            'sicht' = die eigene Sicht wird aufgenommen, ohne Knöpfe. Diese Datei ist in Crownless und der Heldenhalle gleich. */
const RG={an:true,bild:'fenster',format:'hoch',q:720,geht:false,take:null,L:[],sp:0,ruhe:0,blick:null,schnitt:null,s:null,eigen:0,kn:0,kT:0,mk:0,letzt:[],lr:null,ritt:40,rittT:0,dl:null,fs:1,acc:0,pose:null,manuell:9,auY:0,auE:0,ref:null,hpT:0};
(()=>{
const NAME=document.title||'Spiel',KEY='regie';
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');if(s.an===false)RG.an=false;if(['fenster','gross','sicht'].includes(s.bild))RG.bild=s.bild;if(['hoch','quer'].includes(s.format))RG.format=s.format;if([540,720,1080].includes(s.q))RG.q=s.q}catch(e){}
const merke=()=>{try{localStorage.setItem(KEY,JSON.stringify({an:RG.an,bild:RG.bild,format:RG.format,q:RG.q}))}catch(e){}};

/* ---------- Oberfläche ---------- */
const st=document.createElement('style');st.textContent=`
#bReg svg{width:25px;height:25px}#bReg b{position:absolute;right:-7px;top:-7px;min-width:24px;height:24px;padding:0 5px;display:grid;place-items:center;border-radius:12px;background:var(--gelb);color:var(--rand);border:3px solid var(--rand);font:400 14px/1 var(--dick);text-shadow:none}#bReg b:empty{display:none}#bReg.aus svg{opacity:.45}#bReg.rot::before{content:"";position:absolute;left:-3px;top:-3px;width:13px;height:13px;border-radius:50%;background:#ff3b30;border:3px solid var(--rand)}
#rgF{position:absolute;display:none;overflow:hidden;border-radius:12px;border:3px solid var(--rand);background:#120d22;box-shadow:0 3px 0 var(--rand);--gr:84px}#rgF.on{display:block}#rgF canvas,#rgF img{display:block;width:100%;height:100%;object-fit:cover}#rgF img{display:none}#rgF.kasten canvas{display:none}#rgF.kasten img{display:block}
#rgF{width:var(--gr);height:calc(var(--gr)*1.78)}#rgF.quer{width:calc(var(--gr)*1.55);height:calc(var(--gr)*.87)}#rgF i{position:absolute;left:5px;top:5px;display:flex;align-items:center;gap:4px;font:700 12px/1 "Nunito",sans-serif;font-style:normal}#rgF i::before{content:"";width:9px;height:9px;border-radius:50%;background:#ff3b30;box-shadow:0 0 0 2px var(--rand)}#rgF.klein{display:flex;align-items:center;justify-content:center;width:88px;height:44px;font:400 16px/1 var(--dick);background:var(--gelb);color:var(--rand);text-shadow:none}#rgF.klein>*{display:none}#rgF.klein::after{content:"Klein"}#rgF.kasten i::before{background:var(--gelb)}#rgF span{position:absolute;left:0;right:0;bottom:0;padding:14px 5px 5px;background:linear-gradient(#0000,rgba(13,8,24,.9));font:400 12.5px/1.05 var(--dick);text-align:center;display:none}#rgF.kasten span{display:block}
.rggross #x.frei{opacity:0!important}.rggross #von{display:none}
#rgS{position:fixed;inset:0;z-index:7;display:none;align-items:flex-end;justify-content:center;background:rgba(14,16,30,.66);touch-action:auto}#rgS.on{display:flex}#rgB{width:min(760px,100%);height:min(94%,960px);background:var(--hw,var(--bg));border:3px solid var(--rand);border-radius:20px 20px 0 0;display:flex;flex-direction:column}
#rgB header{display:flex;align-items:center;gap:9px;padding:10px 12px 8px 16px}#rgX{width:46px;height:46px;border-radius:50%;background:var(--bg2);border:3px solid var(--rand);font-size:18px;flex:none}#rgI{flex:1;overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain;padding:0 14px calc(24px + var(--sb))}#rgI h3{margin:16px 2px 9px;font-size:20px}#rgI h4{font-size:16px;margin:12px 2px 7px}#rgI p{margin:0 2px 4px;font-size:15px;line-height:1.35;color:var(--dim)}
#rgK{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px}#rgK button{position:relative;border-radius:14px;overflow:hidden;background:var(--bg2);border:3px solid var(--rand);text-align:left}#rgK img{display:block;width:100%;aspect-ratio:9/14;object-fit:cover}#rgK span{position:absolute;left:0;right:0;bottom:0;padding:26px 7px 7px;background:linear-gradient(#0000,rgba(13,8,24,.93) 60%);font:400 14px/1.08 var(--dick)}#rgK em{display:block;font:700 12px/1 "Nunito",sans-serif;color:var(--gelb);margin-top:4px}#rgK .fest{border-color:var(--gelb)}
#rgV{display:grid;gap:10px}#rgV video{display:block;width:100%;max-height:58vh;object-fit:contain;background:#000;border-radius:14px;touch-action:auto}#rgV h3{margin:2px 2px 0;font-size:23px;color:var(--gelb)}#rgV .kn button{flex:1 1 auto}#rgM{min-height:1.3em;color:var(--gelb)!important}#mReg{width:100%;margin-top:9px}`;document.head.appendChild(st);
const E=(t,o,p)=>{const e=Object.assign(document.createElement(t),o);p&&p.appendChild(e);return e},H=$('hud');
const KAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.500h12v9H3zM15 12.500l6-3v9l-6-3M6.500 9.500a2.600 2.600 0 1 1 .01 0M12 9.500a2 2 0 1 1 .01 0"/></svg>';
const bR=E('button',{className:'ic',id:'bReg',innerHTML:KAM+'<b></b>'},H);bR.setAttribute('aria-label','Regie-Kamera und gefilmte Szenen');
const pF=E('button',{id:'rgF',innerHTML:'<canvas></canvas><img alt=""><i></i><span></span>'},H);pF.setAttribute('aria-label','Filmkamera groß oder klein');
const FC=pF.querySelector('canvas'),fx2=FC.getContext('2d',{alpha:false,desynchronized:false});
const S_=E('div',{id:'rgS',innerHTML:'<div id="rgB"><header><h2>Regie-Kamera</h2><button id="rgX" aria-label="Schließen">✕</button></header><div id="rgI"></div></div>'},document.body);S_.setAttribute('role','dialog');
{const h=$('mLv').previousElementSibling,b=E('button',{id:'mReg',className:'breit',textContent:'Regie-Kamera und gefilmte Szenen'});if($('mFilm'))$('mFilm').parentNode.after(b);else h.before(b);b.onclick=()=>{menu(false);auf()}}
const zeigN=()=>{bR.lastChild.textContent=RG.L.length||'';bR.classList.toggle('aus',!RG.an)};
let kastenT=0;function kasten(c){pF.querySelector('img').src=c.bild;pF.querySelector('span').textContent=c.n;pF.querySelector('i').textContent='★'.repeat(c.st);pF.classList.add('kasten','on');kastenT=2.6}
bR.onclick=()=>{SND.init();SND.click();auf()};
pF.onclick=()=>{SND.click();if(pF.classList.contains('kasten'))return auf();if(RG.bild==='sicht')return;RG.bild=RG.bild==='gross'?'fenster':'gross';merke();RG.s=null;pF.classList.remove('on','klein');hint(RG.bild==='gross'?'Die Filmkamera zeigt jetzt das ganze Bild. „Klein“ bringt deine eigene Sicht zurück.':'Deine eigene Sicht ist zurück, die Filmkamera läuft im Fenster weiter.',4)};

/* ---------- Filmkamera: Ziel im Bild halten ---------- */
const fk={p:new V3(),l:new V3(),f:50,lf:50},hP=new V3(),zP=new V3(),a1=new V3(),a2=new V3(),a3=new V3(),oP=new V3(),oL=new V3(),zuE={u:null,h:1.6,r:.5,da:false},hE={h:1.8,vx:0,vz:0,sp:0,w:0};
const HOCH=()=>RG.format==='hoch',hoeheV=u=>u.art==='mann'?u.A&&u.A.ross?2.7:1.85*(u.sz||1):u.art==='panzer'?u.K&&u.K.h||u.K&&u.K.top||3:u.sgross&&u.sgross.kh||u.D.h*(u.sz||1);
const feindDa=u=>u.alive&&!u.weg&&u!==P1&&u.team!==P1.team&&u.team>=0&&!u.schlaf&&!u.npc;
const gP=new V3();let gT=-9,gV=null,zT=0;function gegenueber(){let b=null,s=1e9;const o=aimT.o;for(const u of units){if(!feindDa(u))continue;const d=u.p.distanceTo(P1.p);if(d>48)continue;const w=d*(u.D.big?.6:1)*(u===o?.45:1)*(u===zuE.u?.75:1)*(u.puppe?1.3:1);if(w<s){s=w;b=u}}return b}
function motive(dt,hart){const v=ich(),k=hart?1:1-Math.exp(-dt*11);hE.h=clamp(hoeheV(v),1.4,9);a1.copy(v.p);/* Tempo aus dem Weg seit dem letzten Filmbild, damit die Kamera auch im Galopp nicht hinterherhinkt */const w=time-gT,ok=w>0&&w<.3&&gV===v&&gP.distanceTo(a1)<60*w+.5;if(ok){const q=1-Math.exp(-w*9);hE.vx=lerp(hE.vx,(a1.x-gP.x)/w,q);hE.vz=lerp(hE.vz,(a1.z-gP.z)/w,q);hE.w=w}else if(w>0){hE.vx=v.vx||0;hE.vz=v.vz||0;hE.w=0}if(w>0){gT=time;gP.copy(a1);gV=v}else hE.w=0;hP.x+=hE.vx*hE.w;hP.z+=hE.vz*hE.w;if(hart||hP.distanceToSquared(a1)>400)hP.copy(a1);else hP.lerp(a1,k);hE.sp=Math.hypot(hE.vx,hE.vz);
  if((zT-=dt)<=0||hart||zuE.u&&!zuE.u.alive){zT=.35;zuE.u=gegenueber()}const u=zuE.u;zuE.da=!!u||!!(RG.blick&&RG.blick.t>0);
  if(u){zuE.h=clamp(hoeheV(u),1.4,9);zuE.r=u.D.r*(u.sz||1);a2.set(u.p.x,u.p.y,u.p.z)}else if(RG.blick&&RG.blick.t>0){zuE.h=1.8;zuE.r=.6;a2.copy(RG.blick.p)}else{const w=AU.y;a2.set(hP.x+Math.sin(w)*14,hP.y,hP.z+Math.cos(w)*14);zuE.h=1.8;zuE.r=.5}
  if(hart||zP.distanceToSquared(a2)>1600)zP.copy(a2);else zP.lerp(a2,hart?1:1-Math.exp(-dt*4.5))}

/* ---------- Einstellungen: jede liefert Ort (oP), Blickpunkt (oL) und Brennweite ---------- */
const D_=new V3(),Q_=new V3();
function achse(){D_.set(zP.x-hP.x,0,zP.z-hP.z);let d=D_.length();if(d<.6){D_.set(Math.sin(AU.y),0,Math.cos(AU.y));d=1}else D_.multiplyScalar(1/d);Q_.set(D_.z,0,-D_.x);return d}
const hin=(o,x,z,y)=>o.set(x,y,z),halb=()=>Math.atan(Math.tan(25*Math.PI/180)*(RG.bild==='gross'?cam.aspect:HOCH()?.5625:1.778));
const EST={
  schulter:{w:1.6,z:1,fn(s){const d=achse(),h=hE.h,b=h*1.35+1.7,q=s.i*(h*.42+.45)*(RG.bild!=='gross'&&HOCH()?.55:1);hin(oP,hP.x-D_.x*b+Q_.x*q,hP.z-D_.z*b+Q_.z*q,hP.y+h*.62+.1);const t=Math.min(.5,6/d);hin(oL,lerp(hP.x,zP.x,t),lerp(hP.z,zP.z,t),lerp(hP.y+h*.72,zP.y+zuE.h*.6,t));return 54}},
  gegen:{w:1.5,z:1,fn(s){achse();const b=zuE.h*.8+zuE.r+1.4,q=s.i*(zuE.r*1.15+.8+zuE.h*.16);hin(oP,zP.x+D_.x*b+Q_.x*q,zP.z+D_.z*b+Q_.z*q,zP.y+zuE.h*.78+.25);hin(oL,hP.x,hP.z,hP.y+hE.h*.6);return 44}},
  seite:{w:1,z:1,fn(s){const d=achse(),b=clamp((d*.5+hE.h*.5+zuE.r)/Math.tan(halb()),hE.h*1.9+1,30),mx=(hP.x+zP.x)/2,mz=(hP.z+zP.z)/2;hin(oP,mx+Q_.x*s.i*b,mz+Q_.z*s.i*b,Math.max(hP.y,zP.y*.5+hP.y*.5)+1+b*.1);hin(oL,mx,mz,lerp(hP.y+hE.h*.5,zP.y+zuE.h*.5,.5));return 50}},
  kreis:{w:1.1,fn(s){const a=s.a+s.t*.42*s.i,b=hE.h*1.6+2.1;hin(oP,hP.x+Math.sin(a)*b,hP.z+Math.cos(a)*b,hP.y+hE.h*.42+.25+s.t*.12);hin(oL,hP.x,hP.z,hP.y+hE.h*.6);return 50}},
  kran:{w:1.1,fn(s){achse();const k=sstep(0,1,s.t/s.m),b=lerp(hE.h*2+7,hE.h*1.3+2,k),w=.7*s.i,c=Math.cos(w),n=Math.sin(w),x=-(D_.x*c-Q_.x*n),z=-(D_.z*c-Q_.z*n);hin(oP,hP.x+x*b,hP.z+z*b,hP.y+lerp(hE.h*2.4+5.5,hE.h*.75+.3,k));const t=.18;hin(oL,lerp(hP.x,zP.x,t),lerp(hP.z,zP.z,t),hP.y+hE.h*.6);return 56}},
  vorn:{w:1.2,fn(s){const l=hE.sp,x=l>1.5?hE.vx/l:Math.sin(P1.h),z=l>1.5?hE.vz/l:Math.cos(P1.h),b=hE.h*1.35+2.2+Math.min(2,l*.12);hin(oP,hP.x+x*b+z*s.i*(hE.h*.45+.3),hP.z+z*b-x*s.i*(hE.h*.45+.3),hP.y+hE.h*.38+.2);hin(oL,hP.x,hP.z,hP.y+hE.h*.62);return 50}},
  stativ:{w:.9,fest:1,fn(s){if(!s.o){const l=hE.sp,x=l>1.5?hE.vx/l:Math.sin(P1.h),z=l>1.5?hE.vz/l:Math.cos(P1.h),v=l*1.3+2.5,q=s.i*(3.2+hE.h*.9),X=hP.x+x*v+z*q,Z=hP.z+z*v-x*q;s.o=new V3(X,Math.max(surfH(X,Z)+.75,hP.y-3),Z)}oP.copy(s.o);hin(oL,hP.x,hP.z,hP.y+hE.h*.6);const d=Math.max(2,oP.distanceTo(oL));return clamp(2*Math.atan(hE.h*1.15/d)*180/Math.PI,20,60)}},
  totale:{w:.7,z:1,fn(s){const d=achse(),a=s.a+s.t*.08*s.i,b=13+d*.55+hE.h*1.6,t=Math.min(.5,9/d);hin(oL,lerp(hP.x,zP.x,t),lerp(hP.z,zP.z,t),hP.y+hE.h*.5);hin(oP,oL.x+Math.sin(a)*b,oL.z+Math.cos(a)*b,hP.y+5.5+b*.3);return 50}},
  nah:{w:.55,fn(s){const x=Math.sin(P1.h),z=Math.cos(P1.h),b=hE.h*.95+1.1;hin(oP,hP.x+x*b+z*s.i*(hE.h*.4),hP.z+z*b-x*s.i*(hE.h*.4),hP.y+hE.h*.66);hin(oL,hP.x,hP.z,hP.y+hE.h*.78);return 38}},
  einschlag:{w:0,fn(s){if(!s.o){const q=RG.blick?RG.blick.p:zP;s.z=q.clone();const a=Math.atan2(hP.x-q.x,hP.z-q.z)+s.i*.75,b=7.5+Math.min(5,(RG.blick?RG.blick.k:1)*2);s.o=new V3(q.x+Math.sin(a)*b,0,q.z+Math.cos(a)*b);s.o.y=Math.max(surfH(s.o.x,s.o.z)+1.1,q.y+.6)}oP.copy(s.o);hin(oL,s.z.x,s.z.z,s.z.y+1.4);return 54}}};

/* Freie Sicht zwischen zwei Punkten, 1 = ganz frei, sonst Anteil bis zur Wand */
function frei(a,b,r=.2){const d=a.distanceTo(b),n=clamp(Math.ceil(d/.7),4,26);for(let i=1;i<=n;i++){const t=i/n,x=lerp(a.x,b.x,t),y=lerp(a.y,b.y,t),z=lerp(a.z,b.z,t);if(chunkAt(x,y,z,r)>=0||y<surfH(x,z)+.12)return Math.max(0,(i-1)/n)}return 1}
const brust=()=>a3.set(hP.x,hP.y+hE.h*.6,hP.z);
/* Ort aus der Wand und aus dem Boden holen */
function richten(){const g=surfH(oP.x,oP.z)+.4;if(oP.y<g)oP.y=g;const w=EISB.hoehe(oP.x,oP.z);if(oP.y<w+.4)oP.y=w+.4;const f=frei(brust(),oP,.28);if(f<1){const c=brust(),k=Math.max(.12,f-.06);oP.lerpVectors(a1.copy(c),oP,k);const h=surfH(oP.x,oP.z)+.4;if(oP.y<h)oP.y=h}return f}
const TK=new THREE.PerspectiveCamera(50,1,.1,500),tV=new V3();
function note(s){const f=s.d.fn(s);const zug=s.d===EST.einschlag?1:richten();TK.fov=f;TK.aspect=RG.bild==='gross'?cam.aspect:HOCH()?.5625:1.778;TK.position.copy(oP);TK.lookAt(oL);TK.updateProjectionMatrix();TK.updateMatrixWorld();let n=s.d.w*1.2+Math.random()*.9;
  const c=brust(),d=oP.distanceTo(c);tV.copy(c).project(TK);const drin=tV.z<1&&Math.abs(tV.x)<.82&&Math.abs(tV.y)<.82;if(s.n!=='einschlag'){n+=drin?2:-4;const g=hE.h/(2*d*Math.tan(f*Math.PI/360));n+=1.2-Math.abs(Math.log(g/.36))*.95;if(d<hE.h*.55+.5)n-=3}
  if(zug<1)n-=zug<.45?3.4:1.2;if(zuE.da){tV.set(zP.x,zP.y+zuE.h*.55,zP.z).project(TK);if(tV.z<1&&Math.abs(tV.x)<.95&&Math.abs(tV.y)<.95)n+=1.5;else if(s.d.z)n-=1.2;if(s.d.z)n+=.5;if(zuE.u){/* steht der Gegner vor dem Helden? */const x=c.x-oP.x,z=c.z-oP.z,l=Math.hypot(x,z)||1,u=zP.x-oP.x,v=zP.z-oP.z,q=(u*x+v*z)/l;if(q>0&&q<l-1&&Math.abs(u*z-v*x)/l<zuE.r+hE.h*.12)n-=2.6}}else if(s.d.z)n-=2.6;
  treesNear(oP.x,oP.z,2.4,()=>{n-=1.6});let eng=0;nah(oP.x,oP.z,4,u=>{if(u.alive&&u!==P1&&Math.hypot(u.p.x-oP.x,u.p.z-oP.z)<u.D.r*(u.sz||1)+.6&&oP.y<u.p.y+hoeheV(u)+.3&&oP.y>u.p.y-.5)eng=1});if(eng)n-=3.5;
  const L=RG.letzt;if(L[0]===s.n)n-=2.4;if(L[1]===s.n)n-=1;if(RG.lr){const x=oP.x-oL.x,z=oP.z-oL.z,l=Math.hypot(x,z)||1,k=(x*RG.lr.x+z*RG.lr.z)/l;if(k>.9)n-=1.3}
  if(hE.sp>7){if(s.n==='vorn'||s.n==='stativ')n+=1.1;if(s.n==='nah')n-=1.5}if(s.n==='nah'&&RG.wirkT>0)n+=2.2;if(s.n==='totale'&&feindN>5)n+=1.2;
  if(RG.bild==='gross'){if(s.n==='einschlag'||s.n==='nah'||s.n==='stativ')n-=9;if(s.n==='gegen')n-=1;if(zuE.u&&!s.d.z&&s.n!=='kran')n-=3;if(s.n==='schulter'||s.n==='kran'||s.n==='totale')n+=.9}return n}
let feindN=0;
function schneide(wunsch,nur){let b=null,bn=-1e9;motive(.016,true);const p=fk.p,l=fk.l;for(const n in EST){if(nur?n!==wunsch:n==='einschlag'&&wunsch!=='einschlag')continue;for(const i of[1,-1]){const s={n,d:EST[n],i,t:0,m:3,a:Math.random()*TAU,b:0};let q=note(s);if(n===wunsch)q+=n==='einschlag'?6:2.2;if(q>bn){bn=q;b=s}}}
  const g=RG.bild==='gross';b.m=b.n==='einschlag'?1.7:b.n==='nah'?R(1.5,2.1):b.n==='kran'?R(3,3.8):R(2.3,3.9);if(g)b.m=R(6,9);if(b.n==='kran'&&g)b.m=5;b.o=b.z=null;const f=b.d.fn(b);if(b.n!=='einschlag')richten();p.copy(oP);l.copy(oL);fk.f=f;RG.s=b;RG.letzt=[b.n,RG.letzt[0]];const x=p.x-l.x,z=p.z-l.z,q=Math.hypot(x,z)||1;RG.lr={x:x/q,z:z/q}}
let wT=0;function fahre(dt){if(!RG.s)return schneide(RG.schnitt);const s=RG.s;s.t+=dt;motive(dt);const f=s.d.fn(s);const zug=s.n==='einschlag'?1:richten(),k=s.d.fest||s.n==='einschlag'?1:1-Math.exp(-dt*8);if(fk.p.distanceToSquared(oP)>500)RG.s=null;if(!s.d.fest&&s.n!=='einschlag'){fk.p.x+=hE.vx*hE.w;fk.p.z+=hE.vz*hE.w}if(s.n!=='einschlag'){fk.l.x+=hE.vx*hE.w;fk.l.z+=hE.vz*hE.w}fk.p.lerp(oP,k);fk.l.lerp(oL,1-Math.exp(-dt*10));fk.f=lerp(fk.f,f,1-Math.exp(-dt*4));
  if((wT-=dt)<=0){wT=.15;const c=brust();a2.copy(c).sub(fk.p);s.b=s.n!=='einschlag'&&(frei(c,fk.p,.05)<.97||zug<.5||fk.p.distanceTo(c)>60)?s.b+.15:0}
  const g=RG.bild==='gross',min=g?3:.9;if(s.t>s.m||s.b>.4&&s.t>.5||RG.schnitt&&s.t>min&&s.n!=='einschlag'&&(!g||RG.schnitt!=='einschlag')){const w=RG.schnitt;RG.schnitt=null;schneide(w)}else if(RG.schnitt&&s.t>min)RG.schnitt=null}
/* Pose der Filmkamera auf cam legen, mit etwas Handkamera */
const holP=()=>({p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov,a:cam.aspect});
function setzP(o){cam.position.copy(o.p);cam.quaternion.copy(o.q);cam.fov=o.f;cam.aspect=o.a;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
function filmPose(a){const t=time*1.0,z=fk.p.distanceTo(fk.l),h=.010*z,e=shake*.09;cam.position.copy(fk.p);cam.position.x+=R(-e,e);cam.position.y+=R(-e,e);a1.copy(fk.l);a1.x+=Math.sin(t*1.7)*h+Math.sin(t*4.1)*h*.3;a1.y+=Math.sin(t*2.3+1)*h*.8;cam.lookAt(a1);if(a)cam.aspect=a;cam.fov=fk.f;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  U.uPlV.value.copy(brust()).applyMatrix4(cam.matrixWorldInverse);U.uSunV.value.copy(U.uSunW.value).transformDirection(cam.matrixWorldInverse)}

/* ---------- Filmbild: eigener kleiner Bildweg, damit das Spielbild unberührt bleibt ---------- */
let FP=null;function filmZiele(w,h){if(FP&&FP.w===w&&FP.h===h)return FP;if(FP)for(const t of[FP.rt,FP.o,...FP.b,...FP.u])t.dispose();const o=(W,H_,d,s,ty)=>new THREE.WebGLRenderTarget(Math.max(2,W),Math.max(2,H_),{type:ty??THREE.HalfFloatType,depthBuffer:d,samples:s,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false}),a=w>>2,b=h>>2;
  return FP={w,h,rt:o(w,h,true,2),b:[0,1,2,3].map(i=>o(a>>i,b>>i,false,0)),u:[0,1,2].map(i=>o(a>>i,b>>i,false,0)),o:o(w,h,false,0,THREE.UnsignedByteType)}}
let blitM=null;const masse=()=>{const k=RG.q===1080?1080:RG.q===540?540:720,l=Math.round(k*16/9/2)*2;return HOCH()?[k,l]:[l,k]};
function leinwand(){const[w,h]=masse();if(FC.width!==w||FC.height!==h){FC.width=w;FC.height=h;fx2.imageSmoothingQuality='high'}pF.classList.toggle('quer',!HOCH())}
function filmBild(){const[fw,fh]=masse(),W=cv.width,H_=cv.height,dreh=(fw>fh)!==(W>H_),bw=dreh?H_:W,bh=dreh?W:H_,k=Math.min(1,bw/fw,bh/fh)*RG.fs,w=Math.max(64,Math.round(fw*k/2)*2),h=Math.max(64,Math.round(fh*k/2)*2),P=filmZiele(w,h),B=P.b,alt=holP(),sa=renderer.shadowMap.autoUpdate,sn=renderer.shadowMap.needsUpdate;
  filmPose(fw/fh);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;updateGrass();drawHeer();
  renderer.setRenderTarget(P.rt);renderer.clear();renderer.render(scene,cam);const st=(m,s,d,s2)=>{const u=m.uniforms;u.t.value=s.texture;u.p.value.set(1/s.width,1/s.height);if(s2)u.t2.value=s2.texture;fsDraw(m,d)},M=POST;
  st(M.mB,P.rt,B[0]);st(M.mD,B[0],B[1]);st(M.mD,B[1],B[2]);st(M.mD,B[2],B[3]);st(M.mU,B[3],P.u[2],B[2]);st(M.mU,P.u[2],P.u[1],B[1]);st(M.mU,P.u[1],P.u[0],B[0]);
  const u=M.mF.uniforms;u.t.value=P.rt.texture;u.b.value=P.u[0].texture;u.e.value=M.exp;u.ti.value=U.uTime.value%7;u.op.value=u.dm.value=u.ln.value.w=u.wv.value.w=u.jg.value=0;u.as.value=w/h;u.px.value.set(1/w,1/h);fsDraw(M.mF,P.o);
  if(!blitM)blitM=fsMat('uniform sampler2D t;uniform float d;void main(){gl_FragColor=texture2D(t,d>.5?vec2(vUv.y,1.-vUv.x):vUv);}',{t:{value:null},d:{value:0}});blitM.uniforms.t.value=P.o.texture;blitM.uniforms.d.value=dreh?1:0;const bW=dreh?h:w,bH=dreh?w:h;renderer.setViewport(0,0,bW,bH);const ac=renderer.autoClear;renderer.autoClear=false;fsDraw(blitM,null);renderer.autoClear=ac;renderer.setViewport(0,0,W,H_);
  if(dreh){fx2.save();fx2.translate(FC.width/2,FC.height/2);fx2.rotate(Math.PI/2);fx2.drawImage(cv,0,H_-bH,bW,bH,-FC.height/2,-FC.width/2,FC.height,FC.width);fx2.restore()}else fx2.drawImage(cv,0,H_-bH,bW,bH,0,0,FC.width,FC.height);
  renderer.shadowMap.autoUpdate=sa;renderer.shadowMap.needsUpdate=sn;setzP(alt)}
/* Ausschnitt aus dem Spielbild, wenn dieses selbst gefilmt wird */
function kopie(){const W=cv.width,H_=cv.height,a=FC.width/FC.height;let w=W,h=W/a;if(h>H_){h=H_;w=H_*a}fx2.drawImage(cv,(W-w)/2,(H_-h)/2,w,h,0,0,FC.width,FC.height)}

/* ---------- Aufnehmen ---------- */
const ART_=window.MediaRecorder&&FC.captureStream?['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.42E01F,opus','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}}):null;RG.geht=!!ART_;
let strom_=null,tonZ=null,tonA=null;
function strom(){if(!strom_)strom_=FC.captureStream(30);if(SND.ac&&SND.out&&tonA!==SND.ac)try{tonZ=SND.ac.createMediaStreamDestination();SND.out.connect(tonZ);tonA=SND.ac}catch(e){tonZ=null}return new MediaStream([...strom_.getVideoTracks(),...(tonZ&&SND.on?tonZ.stream.getAudioTracks():[])])}
function start(art){const T=RG.take={t:0,p:0,ev:[],art:art||'kampf',ruhe:0,rec:null,teile:[],bild:null,bp:-1,held:nameH(),aus:false};T.schwelle=()=>T.art==='ritt'&&!T.ev.length?0:12;RG.s=null;RG.acc=9;leinwand();pF.classList.remove('kasten');kastenT=0;return T}
function band(T){if(T.rec||!RG.geht)return;try{const r=T.rec=new MediaRecorder(strom(),{mimeType:ART_,videoBitsPerSecond:RG.q===1080?11e6:RG.q===540?3.6e6:6.5e6,audioBitsPerSecond:128e3});r.ondataavailable=e=>{if(e.data&&e.data.size)T.teile.push(e.data)};r.onstop=()=>fertig(T);r.onerror=()=>{T.aus=true};r.start(1000)}catch(e){T.rec=null;RG.geht=false}}
function schluss(weg){const T=RG.take;if(!T)return;RG.take=null;RG.ruhe=weg?.4:1.2;T.weg=weg||T.t<2.2||T.p<T.schwelle();if(T.rec&&T.rec.state!=='inactive')try{T.rec.stop()}catch(e){}pF.classList.remove('on');bR.classList.remove('rot')}
const nameH=()=>{const u=P1;if(!u)return'';return typeof ICH!=='undefined'&&u===ICH?'':typeof KLN==='function'?KLN(u.kl||u.kind||u.typ):''};
function titel(T){let b=null;for(const e of T.ev)if(!b||e.w>b.w)b=e;if(T.knapp&&(!b||b.w<30))return'Knapp überlebt';return b?b.n:T.art==='ritt'?'Unterwegs':'Kampfszene'}
function fertig(T){if(T.weg||T.aus||!T.teile.length)return;const c={id:Date.now(),n:titel(T),p:Math.round(T.p),st:T.p>=60?3:T.p>=28?2:1,d:T.t,held:T.held,blob:new Blob(T.teile,{type:ART_.split(';')[0]}),bild:T.bild||'',fest:false};T.teile=null;RG.L.push(c);
  const M=RG.L.filter(q=>!q.fest).sort((a,b)=>a.p-b.p);while(RG.L.length>12&&M.length){const w=M.shift();loesch(w,1)}if(!RG.L.includes(c))return zeigN();lager('put',c);zeigN();if(modusOk())kasten(c)}
function loesch(c,still){const i=RG.L.indexOf(c);if(i>=0)RG.L.splice(i,1);if(c.url)URL.revokeObjectURL(c.url);lager('delete',c.id);if(!still)zeigN()}
/* Regal: bleibt im Browser liegen, soweit er es erlaubt */
let db_=null;const DB_=new Promise(r=>{try{const q=indexedDB.open('regie-'+NAME,1);q.onupgradeneeded=()=>q.result.createObjectStore('c',{keyPath:'id'});q.onsuccess=()=>r(db_=q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
function lager(a,x){DB_.then(d=>{if(!d)return;try{const s=d.transaction('c','readwrite').objectStore('c');if(a==='put'){const{url,...o}=x;s.put(o)}else s.delete(x)}catch(e){}})}
DB_.then(d=>{if(!d)return;try{const q=d.transaction('c').objectStore('c').getAll();q.onsuccess=()=>{for(const c of q.result||[])if(c.blob&&!RG.L.some(o=>o.id===c.id))RG.L.push(c);zeigN()}}catch(e){}});

/* ---------- Was ist gerade spannend? ---------- */
const modusOk=()=>!!P1&&!wahl&&!laedt&&!himmel&&!gott&&(phase==='kampf'||phase==='heim')&&(typeof modus==='undefined'||modus==='test');
function pkt(n,w,name,p){RG.sp+=n;const T=RG.take;if(T){T.p+=n;T.ruhe=0;if(name)T.ev.push({t:T.t,w,n:name});if(n>=T.bp){T.bp=n;T.knips=.22}}if(p)RG.blick={p:p.clone?p.clone():new V3(p.x,p.y,p.z),t:1.3,k:n/8}}
let altK=0;function schau_(dt){const u=P1;feindN=0;let nahE=1e9;for(const o of units){if(o.alive){if(feindDa(o)){const d=o.p.distanceTo(u.p);if(d<34){feindN++;if(d<nahE)nahE=d}}continue}if(o.rgT)continue;o.rgT=1;if(o===u||o.team===u.team||o.team<0||o.tot>.6)continue;const d=o.p.distanceTo(u.p);if(d>55)continue;const mein=S.kills>altK,gr=o.D&&o.D.big||o.art==='wesen'||o.art==='panzer',nm=(o.A?o.A.n:o.K?o.K.n:o.name||(typeof KLN==='function'?KLN(o.kind):''))||'Gegner';
    if(mein){RG.mk=RG.kT>0?RG.mk+1:1;RG.kT=2.8}const m=RG.mk,n=mein?(gr?26:7)+(m>1?m*2.5:0):gr?9:1.5;pkt(n,gr?(mein?34:12):mein?7:1,nm+' besiegt',d<40?cen(o):null);if(mein&&m>1&&!gr)pkt(0,8+m*5,m===2?'Doppelschlag':m===3?'Dreifach-Treffer':m+' auf einen Streich');if((mein||gr)&&d<40)RG.schnitt=d>7||gr?'einschlag':'kreis'}
  altK=S.kills;RG.kT-=dt;if(RG.blick&&(RG.blick.t-=dt)<=0)RG.blick=null;RG.wirkT=Math.max(0,(RG.wirkT||0)-dt);RG.sp*=Math.exp(-dt*.35);
  if(HS.some(h=>h)||u.an&&u.an.ich||ich().fz&&HS.some(h=>h))RG.eigen=1.4;else RG.eigen=Math.max(0,RG.eigen-dt);
  const v=ich(),hp=v.hp/v.max;if(RG.hp0!==undefined&&hp<RG.hp0-.012){RG.hpT=2;const T=RG.take;if(T){T.ruhe=0;T.p+=Math.min(3,(RG.hp0-hp)*22);if(hp<.2&&hp>0)T.eng=1}}RG.hp0=hp;RG.hpT-=dt;return nahE}
function takt(dt){if(kastenT>0&&(kastenT-=dt)<=0)pF.classList.remove('kasten','on');if(!modusOk()){if(RG.take)schluss(RG.take.p<20);RG.s=null;return}
  const nahE=schau_(dt);if(!RG.an||RG.bild!=='gross'&&!RG.geht){if(RG.take)schluss(true);return}const T=RG.take;
  if(!T){RG.ruhe-=dt;RG.ritt-=dt;const u=ich(),v=Math.hypot(u.vx||0,u.vz||0)||u.sp||0;RG.rittT=v>7.5&&!feindN?RG.rittT+dt:0;if(RG.ruhe>0)return;if(feindN&&nahE<32&&(RG.eigen>0||RG.hpT>0)||RG.sp>9)start();else if(RG.rittT>2.5&&RG.ritt<=0){RG.ritt=95;start('ritt')}return}
  T.t+=dt;T.ruhe+=dt;if(T.eng&&P1.alive&&T.t>T.engT+2.5)T.knapp=1;if(T.eng&&!T.engT)T.engT=T.t;if(T.art==='ritt'){if(feindN&&RG.eigen>0)T.art='kampf';else{T.ruhe=0;if(T.t>7.5||RG.rittT<=0&&T.t>3){T.p=Math.max(T.p,9);if(typeof OW!=='undefined'&&OW.feld&&typeof sektor==='function')try{T.ev.push({t:0,w:3,n:'Ritt durch '+BIOM[sektor(OW.i+Math.round(P1.p.x/400),OW.j+Math.round(P1.p.z/400)).bio].n})}catch(e){}schluss();return}}}
  if(!P1.alive&&!T.tod){T.tod=1;T.ende=T.t+1.4}if(T.ende&&T.t>T.ende||T.t>15||T.t>4.5&&T.ruhe>3.2)schluss()}
function regieEnde(n,w=24){if(modusOk()){pkt(w,w+4,n);RG.schnitt='kreis';const T=RG.take;if(T)T.ende=T.t+2.6}}
window.regieFinale=regieEnde;
{const a=boomFx;boomFx=function(x,y,z,k=1,...r){a(x,y,z,k,...r);if(k<.55||!P1||!RG.an)return;const d=Math.hypot(x-P1.p.x,z-P1.p.z);if(d>42)return;pkt(Math.min(7,k*2.6)*(d<20?1:.6),4+k*2,k>1.2?'Volltreffer':'Einschlag',{x,y,z});if(k>.95&&d>5)RG.schnitt=RG.schnitt||'einschlag'}}
{const a=zaubere;zaubere=function(i,id){const c=CD[i];a(i,id);const s=SP[id];if(!RG.an||CD[i]===c||!s)return;if(s.cd>=2.5){pkt(Math.min(10,2+s.cd*.55),5+s.cd,s.n);RG.wirkT=1;if(s.cd>=5&&Math.random()<.75)RG.schnitt='nah'}RG.eigen=1.6}}

/* ---------- Ganzes Bild: Stick richtet sich nach dem Film, der Blick folgt dem nächsten Gegner ---------- */
const gross=()=>RG.an&&RG.bild==='gross'&&modusOk()&&!P1.drin&&P1.alive&&!ziel;
{const a=steuern;steuern=function(dt){if(!gross()||!RG.pose)return a(dt);const k=[inp.jx,inp.jy,GP.x,GP.y];let x=inp.jx,y=inp.jy;if(!x&&!y&&inp.pad){x=GP.x;y=GP.y}let m=Math.hypot(x,y);if(Math.abs(wrap(AU.y-RG.auY))>.002||Math.abs(AU.e-RG.auE)>.002)RG.manuell=0;RG.manuell+=dt;
  cam.getWorldDirection(a1);const fy=Math.atan2(fk.l.x-fk.p.x,fk.l.z-fk.p.z);if(m<.15)RG.ref=null;else if(RG.ref===null)RG.ref=fy;else RG.ref=wrap(RG.ref+clamp(wrap(fy-RG.ref),-.7*dt,.7*dt));
  if(m>.12){const w=RG.ref+Math.atan2(-x,-y),r=wrap(w-AU.y);inp.jy=-Math.cos(r)*m;inp.jx=-Math.sin(r)*m;GP.x=GP.y=0;RG.lauf=w}
  if(RG.manuell>1.1){const o=zuE.u&&zuE.u.alive&&zuE.u.p.distanceTo(P1.p)<46?zuE.u:null;if(o){const q=.6,c=cen(o,a2),X=P1.p.x-Math.cos(AU.y)*q,Z=P1.p.z+Math.sin(AU.y)*q,d=Math.hypot(c.x-X,c.z-Z);AU.y=wrap(AU.y+clamp(wrap(Math.atan2(c.x-X,c.z-Z)-AU.y),-5*dt,5*dt));AU.e=lerp(AU.e,clamp(Math.atan2(c.y-(P1.p.y+hE.h+.45),d),-1,1),1-Math.exp(-dt*7))}else if(m>.3){AU.y=wrap(AU.y+clamp(wrap(RG.lauf-AU.y),-3*dt,3*dt));AU.e=lerp(AU.e,-.05,dt*2)}}
  a(dt);[inp.jx,inp.jy,GP.x,GP.y]=k;RG.auY=AU.y;RG.auE=AU.e}}
{const a=camera;camera=function(dt,snap){a(dt,snap);const g=gross()&&!snap;document.body.classList.toggle('rggross',g);pF.classList.toggle('klein',RG.an&&RG.bild==='gross'&&modusOk()&&kastenT<=0);if(!g){RG.pose=null;return}RG.pose=holP();fahre(Math.min(dt,.05));filmPose()}}
{const a=hud;hud=function(dt){a(dt);const x=$('x');if(!RG.pose){if(x.style.transform){x.style.transform='';x.classList.remove('frei')}return}const o=aimT.o;x.classList.toggle('frei',!o);if(o){a2.copy(aimT.p).project(cam);x.style.transform=`translate(${(a2.x*50).toFixed(2)}vw,${(-a2.y*innerHeight/2).toFixed(1)}px)`}}}

/* Rückt die offene Welt ihren Mittelpunkt weiter, wandert die Filmkamera mit */
if(typeof schiebe==='function'){const a=schiebe;schiebe=function(dx,dz){a(dx,dz);const q=RG.s||{};for(const p of[hP,zP,gP,fk.p,fk.l,q.o,q.z,RG.blick&&RG.blick.p,RG.pose&&RG.pose.p])if(p){p.x+=dx;p.z+=dz}}}

/* ---------- Ein Bild ---------- */
let mitt=.016,anz='';
{const a=frame;frame=function(dt){if(RG.pose)setzP(RG.pose);const T=RG.take;
  if(T&&dt>0&&!RG.pose&&RG.bild==='fenster'&&modusOk()){RG.acc+=dt;if(RG.acc>=.03){const s=Math.min(RG.acc,.05);RG.acc=RG.acc>.09?0:Math.max(0,RG.acc-.0333);fahre(s);filmBild();bandlauf(T)}}
  a(dt);if(dt>0){if(T&&T===RG.take&&modusOk()&&(RG.pose||RG.bild==='sicht')){RG.acc+=dt;if(RG.acc>=.03){RG.acc=0;kopie();bandlauf(T)}}takt(dt)}}}
function bandlauf(T){band(T);if(!T.sicht){T.sicht=1;if(RG.bild==='fenster')pF.classList.add('on');bR.classList.add('rot')}const s=Math.floor(T.t),t='0:'+String(s).padStart(2,'0');if(anz!==t){anz=t;pF.querySelector('i').textContent=t}
  if(!T.bild||T.knips>0&&(T.knips-=.033)<=0){const c=document.createElement('canvas');c.width=HOCH()?234:364;c.height=HOCH()?364:234;const a=c.width/c.height,W=FC.width,H_=FC.height;let w=W,h=W/a;if(h>H_){h=H_;w=h*a}c.getContext('2d').drawImage(FC,(W-w)/2,(H_-h)/2,w,h,0,0,c.width,c.height);T.bild=c.toDataURL('image/jpeg',.82)}}
/* Bei Pause steht auch das Band. Wird es beim Filmen zäh, rechnet die Filmkamera kleiner */
let lT_=performance.now(),fz_=0,fn_=0;setInterval(()=>{const T=RG.take;if(!T)return;if(!T.rec)return modusOk()&&!laedt||schluss(true);const steht=paused||blatt||laedt||document.hidden;try{if(steht&&T.rec.state==='recording')T.rec.pause();else if(!steht&&T.rec.state==='paused')T.rec.resume()}catch(e){}if(laedt||!modusOk())schluss(T.p<20)},120);
(function mess(t){requestAnimationFrame(mess);const d=t-lT_;lT_=t;if(!RG.take||RG.bild!=='fenster'||!(d>0&&d<250))return;fz_+=d;if(++fn_>=40){const m=fz_/fn_;fz_=fn_=0;if(m>31&&RG.fs>.5)RG.fs=Math.max(.5,RG.fs*.86);else if(m<19&&RG.fs<1)RG.fs=Math.min(1,RG.fs*1.05)}})(lT_);

/* ---------- Blatt: Einstellungen und Regal ---------- */
let offen=null,pausV=false;
function auf(){if(laedt)return;if(document.pointerLockElement)document.exitPointerLock();loslassen();if(RG.take)schluss();if(!S_.classList.contains('on'))pausV=blatt;blatt=true;S_.classList.add('on');offen=null;setTimeout(()=>offen||malen(),60);malen()}
function zu(){if(!S_.classList.contains('on'))return;S_.classList.remove('on');$('rgI').innerHTML='';blatt=pausV;tl=performance.now()}
$('rgX').onclick=()=>{SND.click();if(offen){offen=null;malen()}else zu()};S_.addEventListener('pointerdown',e=>{if(e.target===S_)zu()});addEventListener('keydown',e=>{if(S_.classList.contains('on')&&e.code==='Escape'){e.stopImmediatePropagation();zu()}else if(e.code==='KeyR'&&!e.repeat&&modusOk()&&!paused&&!blatt)auf()},true);
const sek=c=>Math.max(1,Math.round(c.d))+' s',ord=()=>RG.L.slice().sort((a,b)=>b.fest-a.fest||b.p-a.p);
const wahl_=(id,n,L,c,fn)=>{const d=E('div',{},$('rgI'));E('h4',{textContent:n},d);const g=E('div',{className:'sg'},d);for(const[k,t]of L){const b=E('button',{textContent:t,className:k===c?'on':''},g);b.onclick=()=>{SND.click();fn(k);merke();malen()}}};
function malen(){if(!S_.classList.contains('on'))return;const I=$('rgI');I.innerHTML='';if(offen)return zeige(offen,I);
  if(!RG.geht)E('p',{textContent:'Dieser Browser kann hier keine Videos aufnehmen. Die Filmkamera im ganzen Bild geht trotzdem.'},I);
  const L=ord();E('h3',{textContent:L.length?'Deine besten Szenen':'Noch keine Szene im Kasten'},I);if(!L.length)E('p',{textContent:RG.an?'Geh kämpfen. Sobald es spannend wird, läuft die Kamera von allein mit, die besten zwölf Szenen landen hier.':'Schalte das Filmen ein und geh kämpfen.'},I);
  const k=E('div',{id:'rgK'},I);for(const c of L){const b=E('button',{className:c.fest?'fest':''},k);const m=E('img',{alt:''},b);if(c.bild)m.src=c.bild;const s=E('span',{textContent:c.n},b);E('em',{textContent:'★'.repeat(c.st)+' '+sek(c)},s);b.onclick=()=>{SND.click();offen=c;malen()}}
  E('h3',{textContent:'Kamera'},I);wahl_('an','Von selbst filmen',[[true,'An'],[false,'Aus']],RG.an,v=>{RG.an=v;pF.classList.remove('on','klein');zeigN()});wahl_('bi','Filmbild',[['fenster','Kleines Fenster'],['gross','Ganzes Bild'],['sicht','Meine Sicht']],RG.bild,v=>{RG.bild=v;RG.s=null;pF.classList.remove('on','klein')});
  E('p',{textContent:{fenster:'Du spielst wie immer, die Filmkamera sucht sich nebenher eigene Blickwinkel.',gross:'Du spielst direkt im Film. Der Stick folgt dem Bild, gezielt wird von selbst auf den nächsten Gegner.',sicht:'Nimmt genau dein Bild auf, ohne Knöpfe. Braucht am wenigsten Leistung.'}[RG.bild]},I).style.marginTop='8px';
  wahl_('fo','Format',[['hoch','Hochkant 9:16'],['quer','Quer 16:9']],RG.format,v=>{RG.format=v;leinwand()});wahl_('qu','Schärfe',[[540,'540p'],[720,'720p'],[1080,'1080p']],RG.q,v=>{RG.q=v;leinwand()})}
function zeige(c,I){const V=E('div',{id:'rgV'},I);E('h3',{textContent:c.n},V);const v=E('video',{controls:true,playsInline:true,autoplay:true},V);v.setAttribute('playsinline','');v.src=c.url||(c.url=URL.createObjectURL(c.blob));v.play().catch(()=>{});
  const L=ord(),i=L.indexOf(c),geh=d=>{offen=L[(i+d+L.length)%L.length];malen()};v.onended=()=>{if(L.length>1&&offen===c&&V.isConnected)geh(1)};
  E('p',{textContent:[c.held,sek(c),(c.blob.size/1048576).toFixed(1).replace('.',',')+' MB'].filter(Boolean).join(' · ')},V);const k=E('div',{className:'kn'},V),b=(t,f,cl='')=>{const q=E('button',{textContent:t,className:cl},k);q.onclick=()=>{SND.click();f(q)};return q};
  b('Speichern',()=>sichern(c),'hot');b(c.fest?'Nicht mehr behalten':'Behalten',()=>{c.fest=!c.fest;lager('put',c);malen()});if(L.length>1){b('Vorige',()=>geh(-1));b('Nächste',()=>geh(1))}let s=0;b('Löschen',q=>{if(!s){s=1;q.textContent='Wirklich löschen?';setTimeout(()=>{s=0;q.textContent='Löschen'},3000);return}loesch(c);offen=null;malen()});b('Alle Szenen',()=>{offen=null;malen()});E('p',{id:'rgM'},V).setAttribute('role','status')}
if(window.claude&&claude.use)claude.use('downloads').then(d=>{RG.dl=d}).catch(()=>{});
async function sichern(c){const m=t=>{const e=$('rgM');if(e)e.textContent=t},endung=c.blob.type.includes('mp4')?'mp4':'webm',sau=s=>s.replace(/[^\wäöüÄÖÜß]+/g,'-').replace(/^-|-$/g,''),n=sau(NAME)+'-'+sau(c.n)+'-'+String(c.id).slice(-5)+'.'+endung;
  if(RG.dl)try{await RG.dl.save({filename:n,data:c.blob});m('Gespeichert als '+n);return}catch(e){const k=e&&e.code;if(k==='declined')return m('Nicht gespeichert.');if(k==='rate_limited')return m('Kurz warten und noch einmal tippen.');if(k==='host_unavailable')return m('Die App kann hier keine Dateien speichern. Öffne das Spiel im Browser, dort geht es.')}
  try{const f=new File([c.blob],n,{type:c.blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:c.n});return m('Geteilt.')}}catch(e){if(e&&e.name==='AbortError')return m('Nicht gespeichert.')}
  const a=E('a',{href:c.url,download:n});document.body.appendChild(a);a.click();a.remove();m(window.claude?'Speichern ist hier gesperrt. Öffne das Spiel im Browser und versuch es dort.':'Der Download läuft als '+n+'.')}
RG.note=()=>{const o={};motive(.016,true);for(const n in EST)o[n]=note({n,d:EST[n],i:1,t:0,m:3,a:1,b:0}).toFixed(1);return o};RG.auf=auf;RG.start=start;RG.schluss=schluss;RG.schneide=schneide;RG.fahre=fahre;RG.filmBild=filmBild;RG.FC=FC;RG.fk=fk;leinwand();zeigN();
})();
