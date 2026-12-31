/* ========== Nachladen: Schützen haben Magazine statt Dauerfeuer ==========
   n = Schuss im Magazin der eigenen Figur, s = Salven je Magazin bei der Truppe, d = Sekunden, c = Bewegung,
   rep = Sekunden zum Repetieren nach jedem Schuss, e = Energiezelle, f = Farbe des leeren Magazins am Boden.
   u.mgz zählt herunter, u.nl läuft, solange nachgeladen wird. Die Beine laufen dabei normal weiter. */
const MAG={gewehr:{n:30,s:4,d:2,c:'g_lade',f:0x6d7884},scharf:{n:5,s:4,d:2.2,c:'g_lade',rep:.65,f:0x6d7884},pzf:{n:1,s:1,d:2.3,c:'r_lade'},
  robo:{n:36,s:4,d:1.8,c:'g_lade',e:1,f:0x38435e},soldat:{n:40,s:4,d:1.8,c:'g_lade',e:1,f:0x38435e},jet:{n:36,s:4,d:1.8,c:'g_lade',e:1,f:0x38435e},sniper:{n:4,s:3,d:2.1,c:'g_lade',e:1,f:0x38435e},schwer:{n:80,s:3,d:3,c:'m_lade',e:1,f:0x56627e,gr:2.2}};
const NLW={dauer:1,gewehr:1,mgfeuer:1,einzel:1,rohr:1,rail:1},NLD={g_lade:2,m_lade:2.8,r_lade:2.3,g_repet:.65};
const nlVoll=u=>u.ctx?MAG[u.typ].n:MAG[u.typ].s;
const nlHat=u=>u&&u.art==='mann'&&MAG[u.typ]||null;
function nlFuell(u){if(u.mgz===undefined)u.mgz=u.ctx?nlVoll(u):1+Math.floor(Math.random()*nlVoll(u))}      // die Truppe lädt nicht im Gleichtakt
/* gerade kein Schuss möglich? Wer mit Rest im Magazin feuert, bricht das Nachladen ab */
function nlSperr(u){if(!nlHat(u))return false;nlFuell(u);if(u.mgz>0){if(u.nl)u.nl=null;return false}return true}
/* salve: von selbst geschossen. Dein Held im Zug verbraucht dabei mehrere Schuss auf einmal */
function nlSchuss(u,salve){const M=nlHat(u);if(!M)return;nlFuell(u);u.mgz=Math.max(0,u.mgz-(salve&&u.ctx?Math.ceil(M.n/M.s):1));u.nlR=0;u.nl=null;u.nlP=M.rep&&u.mgz>0?1:0;if(u.mgz<=0&&u.ctx&&M.n>9&&u.an){u.an.d=.12;SND.lade(u,'leer')}}
function nlStart(u,rep){const M=MAG[u.typ];u.nlP=0;u.nl=rep?{n:'g_repet',t:0,d:M.rep,rep:1,i:0}:{n:M.c,t:0,d:M.d*(u.ctx?1:R(1,1.2)),i:0};if(u===P1&&!rep)rumble(.12,.2,60)}
/* Was wann passiert: Anteil der Bewegung, Klang */
const NLE={g_lade:[[.17,'raus'],[.29,'fall'],[.62,'rein'],[.7,'schlag'],[.86,'zug']],m_lade:[[.16,'raus'],[.27,'fall'],[.6,'rein'],[.68,'schlag'],[.84,'zug']],r_lade:[[.4,'raus'],[.63,'rein'],[.72,'schlag']],g_repet:[[.34,'zug'],[.62,'rein']]};
/* nlW: wer stehend lädt, dreht sich der Kamera leicht zu, sonst verdeckt der eigene Rücken die Hände */
function nlTakt(u,dt){const M=nlHat(u);if(!M)return;if(u===P1){const z=u.alive&&u.nl&&!u.an&&!u.A.ross&&u.sp<2.5?u.nl.rep?-.3:1.05:0;u.nlW=lerp(u.nlW||0,z,1-Math.exp(-dt*(z?7:10)));if(!z&&Math.abs(u.nlW)<.004)u.nlW=0}if(!u.alive||u.b||u.liegt>0){u.nl=null;return}if(u.frz>0||u.steig||u.klet||u.ruft>0||u.drin||u.pfeift>0)return;nlFuell(u);
  if(u.nl){u.cd=Math.max(u.cd,.2);if(u.an)return;const q=u.nl,E=NLE[q.n];q.t+=dt;while(q.i<E.length&&q.t/q.d>=E[q.i][0])nlEreignis(u,M,E[q.i++][1]);if(q.t>=q.d){if(!q.rep)u.mgz=nlVoll(u);u.nl=null}return}
  if(u.an)return;if(u.mgz<=0)return nlStart(u);if(u.nlP)return nlStart(u,1);
  /* eigene Figur: in ruhigen Momenten von allein auffüllen */if(u===P1&&!HS.some(h=>h)&&u.mgz<=nlVoll(u)*.6&&(u.nlR=(u.nlR||0)+dt)>2.5)nlStart(u)}
function nlEreignis(u,M,k){if(u.lod>1)return;SND.lade(u,k,M.e);if(k==='fall'&&M.f)magWeg(u,M);
  if(k==='rein'&&M.e){const c=tld(u.team);gl2(u.p.x+Math.sin(u.h)*.5,u.p.y+1.15,u.p.z+Math.cos(u.h)*.5,c,.9,.16,null,{d:0});if(u===P1)SND.ton(320,1300,.3,.05,'triangle')}}
SND.lade=function(u,k,e){if(u!==P1&&u.p.distanceToSquared(cam.position)>420)return;const me=u===P1,x=me?null:u.p.x,b=(v,f,t,sub)=>this.burst(x,u.p.z,{v:me?v:v*.7,f,t,sub,r:500});
  if(k==='raus')b(.2,3400,.06,0);else if(k==='rein'){b(.3,2300,.07,e?0:170)}else if(k==='schlag')b(.24,1500,.06,130);else if(k==='zug'){b(.24,5200,.05,0);later(.1,()=>b(.28,3600,.06,190))}else if(k==='leer')b(.2,6800,.03,0);else if(k==='fall')later(.35,()=>b(.12,2600,.06,0))};

/* ---------- Leere Magazine fallen zu Boden ---------- */
const MWL=[],MWN=24;let mwI=null,mwN=0;
function magWeg(u,M){if(!mwI){mwI=new THREE.InstancedMesh(new THREE.BoxGeometry(.09,.3,.12),patch(new THREE.MeshStandardMaterial({roughness:.8}),'magw',()=>{}),MWN);mwI.frustumCulled=false;mwI.castShadow=true;mwI.count=0;mwI.setColorAt(0,new THREE.Color());scene.add(mwI)}
  const h=u.h+(u.nlW||0),s=Math.sin(h),c=Math.cos(h),q=MWL[mwN%MWN]||(MWL[mwN%MWN]={});mwN++;Object.assign(q,{x:u.p.x+s*.38+c*.24,y:u.p.y+.95,z:u.p.z+c*.38-s*.24,vx:(u.vx||0)*.6+c*.7+R(-.3,.3),vy:.3,vz:(u.vz||0)*.6-s*.7+R(-.3,.3),a:0,h:u.h,w:R(3,7),l:9,f:M.f,g:M.gr||1})}
function magTakt(dt){if(!mwI)return;let n=0;const C_=magTakt.c||(magTakt.c=new THREE.Color());for(const q of MWL){if(q.l<=0)continue;q.l-=dt;const g=surfH(q.x,q.z)+.06*q.g;if(q.w||q.y>g+.02){q.vy-=9.8*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.a+=q.w*dt;if(q.y<=g){q.y=g;if(q.vy<-1.2){q.vy*=-.28;q.vx*=.5;q.vz*=.5;q.w*=.6}else{q.vx=q.vy=q.vz=q.w=0;q.a=Math.PI/2}}}
    const s=q.g*Math.min(1,q.l*2);M4.compose(P3.set(q.x,q.y,q.z),Q4.setFromEuler(E3.set(q.a,q.h,0,'YXZ')),S3.set(s,s**.5,s));mwI.setMatrixAt(n,M4);mwI.setColorAt(n++,C_.setHex(q.f))}mwI.count=n;mwI.instanceMatrix.needsUpdate=mwI.instanceColor.needsUpdate=true}
{const alt=updRocks;updRocks=dt=>{alt(dt);magTakt(dt)}}

/* Offene Welt: wandert der Anker, wandern liegende Magazine mit */
{const alt=schiebe;schiebe=function(dx,dz){alt(dx,dz);for(const q of MWL){q.x+=dx;q.z+=dz}}}

/* ---------- Bedienung und Anzeige ---------- */
/* Einzelschuss und Rakete: während des Ladens klickt es nur. Halten-Waffen feuern nach dem Laden von allein weiter */
{const alt=slotAn;slotAn=i=>{if(P1&&P1.alive&&!pausiert()){const id=slots()[i];if((id==='einzel'||id==='rohr')&&nlSperr(P1)){HS[i]=null;SND.init();SND.lade(P1,'leer');return}}alt(i)}}
addEventListener('keydown',e=>{const u=P1;if(e.code==='KeyN'&&!e.repeat&&nlHat(u)&&u.alive&&!pausiert()&&!u.nl&&u.mgz<nlVoll(u))nlStart(u)});
function nlHud(){const u=P1;if(!u||wahl)return;const L=slots(),M=!u.drin&&nlHat(u);if(!M)return;nlFuell(u);const i=L.findIndex(k=>NLW[k]),b=$('sp').children[i];if(!b)return;let e=b._mu;if(!e){e=b._mu=document.createElement('b');e.className='mu';b.appendChild(e);b._nt=null}
  const la=!!u.nl&&!u.nl.rep,t=''+u.mgz;if(b._mt!==t){b._mt=t;e.textContent=t;e.classList.toggle('knapp',u.mgz<=nlVoll(u)*.2)}if(b._nt!==la){b._nt=la;b.querySelector('span').textContent=la?'Nachladen':slotN(i)}}
{const alt=hud;hud=dt=>{alt(dt);nlHud()}}

/* ---------- Bewegungen ----------
   Die linke Hand holt das Magazin aus der Waffe, lässt es fallen, greift ein neues und zieht den Verschluss durch */
function ladeClips(){const v=a=>new V3(...a),F=FV;
  /* Punkt an der Waffe (in Würfeln: x links, y oben, z vorn) im Raum der Figur */
  const an=(P,x,y,z)=>v([x*F,y*F,z*F]).applyQuaternion(basZ(v(P.W),v(P.Wu))).add(v(P.Wp||P.R)).toArray();
  const mach=(n,K,N)=>clip(n,N,t=>oben(schl(K,t)),0);
  /* Gewehr: schräg vor die Brust gekippt, Magazin zeigt nach links */
  const GA0={R:[-.13,1.33,.17],W:[.02,0,1],Wu:[0,1,0],c:[.07,-.38,0],h:[-.03,.36,0],mag:1},GA={...GA0,L:an({...GA0},0,0,4)},Mg=[0,-5*F,3.5*F];
  const B={R:[-.24,1.24,.2],W:[.32,.3,.9],Wu:[-.75,.7,0],c:[.1,-.32,0],h:[.26,.42,0],Mg},m=(o,a)=>({...B,...o,L:an({...B,...o},0,-5-a,3.5)});
  const Bs={R:[-.24,1.27,.2],W:[.32,.34,.9]},Bz={R:[-.2,1.24,.2],W:[.25,.16,1],Wu:[-.35,.95,0],h:[.14,.36,0]};
  mach('g_lade',[[0,GA],[.1,m({mag:1},0)],[.17,m({mag:2},0)],[.23,m({mag:2},3)],[.29,{...B,mag:0,L:[.36,.98,.3]}],[.4,{...B,mag:0,L:[.27,.98,.12],h:[.3,-.1,0]}],[.44,{...B,mag:2,L:[.27,1,.14],h:[.3,-.1,0]}],[.54,m({mag:2},3)],[.62,m({mag:1},0)],[.66,m({mag:1},2)],[.7,m({mag:1,...Bs},-.4)],[.8,{...B,...Bz,mag:1,L:an({...B,...Bz},1.5,1.5,3)}],[.86,{...B,...Bz,mag:1,L:an({...B,...Bz},1.5,1.5,.2)}],[.91,{...B,...Bz,mag:1,L:an({...B,...Bz},1.5,1.5,3)}],[1,GA]],48);
  /* Repetieren: linke Hand hält, die rechte zieht die Kammer zurück */
  const RE={...GA,Wp:GA.R,h:[.02,.2,0],Rp:[-1,-.3,-.2]},r=(o,x,y,z)=>({...RE,...o,R:an({...RE,...o},x,y,z)}),K1={W:[.02,.08,1],Wp:[-.13,1.31,.17]};
  mach('g_repet',[[0,{...GA,Wp:GA.R}],[.2,r(K1,-1.6,1.4,2)],[.42,r(K1,-1.8,1.6,-1.2)],[.62,r(K1,-1.6,1.4,2)],[1,{...GA,Wp:GA.R}]],20);
  /* Raketenrohr: Rohr schräg vor den Körper stellen, Rakete vom Rücken holen, von oben einschieben, wieder schultern */
  const RA0={R:[-.25,1.4,.22],W:[.02,.03,1],Wu:[0,1,0],c:[.05,-.3,0],h:[0,.3,0]},RA={...RA0,Wp:RA0.R,L:an(RA0,0,0,3)},Rg=[0,2*F,12*F];
  const S={Wp:[-.34,.76,.34],W:[.52,1,.06],Wu:[-1,.52,0],c:[.14,-.2,0],h:[.12,.1,0],mag:0,Mg:Rg};S.R=an(S,0,1,4);const o=(a,q)=>({...S,...q,L:an(S,0,2,12+a)});
  mach('r_lade',[[0,{...RA,mag:0}],[.18,{...S,L:[.26,1.12,.3]}],[.34,{...S,L:[.34,1.66,-.12],h:[.05,.45,0],Lp:[1,.4,0]}],[.4,{...S,L:[.3,1.62,-.2],h:[.05,.45,0],mag:2,Mw:[0,1,0],Mu:[0,0,1],Lp:[1,.4,0]}],[.54,o(4,{mag:2,h:[-.1,-.05,0]})],[.63,o(0,{mag:1})],[.68,o(3.4,{mag:1})],[.72,o(2.6,{mag:1})],[.8,{...S,mag:1,L:an(S,0,1,7)}],[1,{...RA,mag:1}]],48);
  /* Schwere Kanone: Trommel links ab, neue vom Rücken, Kurbel oben durchziehen */
  const Zi0={R:[-.27,1,.1],W:[.05,.02,1],Wu:[0,1,0],c:[.06,-.3,0],h:[0,.26,0]},Zi={...Zi0,L:an(Zi0,0,0,5),mag:1},Mt=[1.5*F,-5*F,F],D={...B,R:[-.26,1.2,.2],h:[.28,.4,0],Mg:Mt},d=(o,a)=>({...D,...o,L:an(D,1.5,-5-a,1)}),D2_={...D,W:[.2,.1,1],Wu:[-.2,1,0],R:[-.26,1.08,.16],h:[.14,.34,0],mag:1};
  mach('m_lade',[[0,Zi],[.1,d({mag:1},0)],[.16,d({mag:2},0)],[.22,d({mag:2},2.4)],[.27,{...D,mag:0,L:[.44,.92,.22]}],[.38,{...D,mag:0,L:[.42,1.02,-.16],h:[.1,.6,0]}],[.42,{...D,mag:2,L:[.42,1.02,-.14],h:[.1,.6,0]}],[.52,d({mag:2},2.4)],[.6,d({mag:1},0)],[.64,d({mag:1},2)],[.68,d({mag:1},-.4)],[.78,{...D2_,L:an(D2_,0,4,3)}],[.84,{...D2_,L:an(D2_,0,4,-.6)}],[.9,{...D2_,L:an(D2_,0,4,3)}],[1,Zi]],52)}
{const alt=reitClips;reitClips=()=>{alt();ladeClips()}}
