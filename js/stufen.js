/* ========== Level der Figuren, Erfahrung und Wurfmesser ==========
   Jede Figur sammelt für sich: durch Kills und durch jeden Meter Weg. Je besser die Gruppe, desto mehr Level bis zum Ende. */
const LVMAX=[10,14,18,22,26,30,40],LV_K=[.055,.05,.046,.043,.04,.037,.033],LV_L=[.065,.06,.055,.05,.046,.042,.037],LV_M=[.04,.04,.036,.032,.03,.03,.03];
const xpBis=(l,gi)=>Math.round((50+l*26)*(1+gi*.12)),giVon=k=>FIG[FNR[k]]?FIG[FNR[k]].gi:0,xpVon=k=>D.xp[k]||(D.xp[k]=[1,0]);
const lvVon=k=>D&&D.xp&&D.xp[k]?D.xp[k][0]:1,lvMax=k=>LVMAX[giVon(k)];
const lvF=(k,T,l=lvVon(k))=>1+T[giVon(k)]*(l-1);
/* neue Figur: Werte nach ihrem Level */
{const a=figur;figur=function(k,x,z,h){const u=a(k,x,z,h),f=lvF(k,LV_K),l=lvF(k,LV_L);u.ct.k*=f;if(u.art==='mann')u.A.dmg*=f;u.max*=l;u.hp=u.max;return u}}
{const a=manaNeu;manaNeu=function(){MANA.max=Math.round(100*lvF(D.fig,LV_M));a();}}
function gibEP(n){if(!D||!P1||!P1.alive||!(n>0))return;const k=D.fig,X=xpVon(k),M=lvMax(k),gi=giVon(k);if(X[0]>=M)return;X[1]+=n;let auf=0;while(X[0]<M&&X[1]>=xpBis(X[0],gi)){X[1]-=xpBis(X[0],gi);X[0]++;auf++}if(X[0]>=M)X[1]=0;if(auf)stufeAuf(k,X[0]-auf,X[0]);epHud()}
function stufeAuf(k,von,bis){const u=P1,a=lvF(k,LV_K,bis)/lvF(k,LV_K,von),b=lvF(k,LV_L,bis)/lvF(k,LV_L,von);if(u.kl===k){u.ct.k*=a;if(u.art==='mann')u.A.dmg*=a;u.max*=b;u.hp=Math.min(u.max,u.hp*b+u.max*.35);u.hp0=u.hp;const m=MANA.v/MANA.max;MANA.max=Math.round(100*lvF(k,LV_M,bis));MANA.v=MANA.max*Math.min(1,m+.35);MANA.q=-1}
  ring(u.p,[6,4.6,1.2],7,.7);SND.ton(523,1046,.3,.1);SND.ton(784,1568,.4,.08,'sine',.12);toast((bis>=lvMax(k)?'Höchstes Level! ':'')+KLN(k)+' ist jetzt Level '+bis,2.4);speichern(1)}
/* Kills: starke Gegner bringen mehr, der Anteil zählt wie bei den Splittern */
{const a=beuteKill;beuteKill=function(w,k,x,z,boss,y){const b=D.bei;a(w,k,x,z,boss,y);if(boss?D.bei>b||P1&&Math.hypot(x-P1.p.x,z-P1.p.z)<220:P1&&P1.alive&&(k===NETZ.nr||Math.hypot(x-P1.p.x,z-P1.p.z)<95&&(k<0||freund(k))))gibEP(boss?260+w:6+w*4)}}
{const a=NETZ.hoer.pk;NETZ.hoer.pk=(p,m)=>{a(p,m);if(m[0]===NETZ.nr)gibEP(60)}}
/* Meter: zu Fuß zählt voll, im Sattel und in der Luft halb. Sprünge durch Reisen zählen nicht */
let wgX=null,wgZ=0,wgR='',wgM=0;function wegTakt(){const u=P1;if(!u||!u.alive||laedt||OW.reist){wgX=null;return}const x=X0()+u.p.x,z=Z0()+u.p.z,r=realm();if(wgX!==null&&wgR===r&&!u.b){const d=Math.hypot(x-wgX,z-wgZ);if(d<4){wgM+=d*(u.A&&u.A.ross||u.fly?.5:1);D.weg+=d;if(wgM>=8){const n=wgM/8|0;wgM-=n*8;gibEP(n)}}}wgX=x;wgZ=z;wgR=r}
{const a=sim;sim=function(dt){a(dt);if(D&&P1)wegTakt()}}
/* Anzeige: Level neben dem Namen, dünner gelber Balken unter dem Leben */
{const e=document.createElement('div');e.id='xpw';e.innerHTML='<div id="xpb"></div>';$('hpw').after(e)}
function epHud(){if(!D||!P1)return;const k=D.fig,l=lvVon(k),M=lvMax(k);$('xpb').style.transform=`scaleX(${l>=M?1:clamp((D.xp[k]?D.xp[k][1]:0)/xpBis(l,giVon(k)),0,1)})`;$('xpw').classList.toggle('max',l>=M)}
const lvText=k=>{const l=lvVon(k),M=lvMax(k);return l>=M?`Level ${l}, höchstes Level`:`Level ${l} von ${M}, noch ${zahl(Math.ceil(xpBis(l,giVon(k))-(D.xp[k]?D.xp[k][1]:0)))} EP`};
const lvBalken=k=>{const l=lvVon(k),M=lvMax(k);return`<div class="lvz"><b>${lvText(k)}</b><i><s style="width:${l>=M?100:Math.round(100*(D.xp[k]?D.xp[k][1]:0)/xpBis(l,giVon(k)))}%"></s></i></div>`};
{const a=mkSlots;mkSlots=()=>{a();epHud()}}

/* ---------- Wurfmesser: drei Stück im Fächer, kostet kein Mana ---------- */
SP.messer={n:'Wurfmesser',t:'Drei Messer im Fächer, fliegen schnell und treffen auch weit weg',cd:3.2,rng:70};
IC.messer='M20 3c-5 0-9 3-12 7l4 4c4-3 8-6 8-11zM8 10l-3 1 6 6 1-3M7 15l-4 5 1 1 5-4';
CAST.messer=function(C,T){const u=C.u;if(u.art==='mann'&&!u.fern)u.dreht=0;const s=C.src();/* knapp daneben gezielt zählt noch */let zp=T.p;if(!(T.o&&T.o.alive)){const w0=Math.atan2(T.p.x-s.x,T.p.z-s.z);let be=1;for(const o of units){if(!o.alive||o.weg||o===u||o.team===u.team||o.schutz>9)continue;const d=Math.hypot(o.p.x-s.x,o.p.z-s.z),w=Math.abs(wrap(Math.atan2(o.p.x-s.x,o.p.z-s.z)-w0))/(.09+1.5/Math.max(2,d))+d*.006;if(d<48&&w<be){be=w;zp=cen(o).clone()}}}const dx=zp.x-s.x,dz=zp.z-s.z;SND.whoosh(u.p.x,u.p.z,1500,600,.22,.35);
  for(let i=-1;i<2;i++){const w=i*.05,c=Math.cos(w),q=Math.sin(w),t=new V3(s.x+dx*c+dz*q,zp.y,s.z-dx*q+dz*c),o=s.clone();o.x+=Math.cos(u.h)*i*.12;o.z-=Math.sin(u.h)*i*.12;const m=bogenSchuss(u,o,t,.002,50,44*(u.ct.k||1));m.m=1;m.w=i}};
let mesI=null;{const a=pfeil;pfeil=function(...r){const q=a(...r);q.m=0;return q}}
{const a=initPfeile;initPfeile=function(){a();const m=new MB();m.kl(0,0,-.2,.05,.05,.3,0);m.kl(0,0,-.03,.05,.16,.05,1);m.kl(0,0,.17,.03,.12,.36,1);m.kl(0,0,.4,.03,.06,.12,1);mesI=new THREE.InstancedMesh(m.geo(),pflI.material,60);mesI.frustumCulled=false;mesI.castShadow=true;mesI.count=0;scene.add(mesI)}}
drawPfeile=function(){let n=0,k=0;for(const q of PFL){if(q.l<=0)continue;D0.set(q.vx,q.vy,q.vz).normalize();Q4.setFromUnitVectors(zAx,D0);const e=Math.min(1,q.l*2);if(q.m&&k<60){if(!q.s)Q4.multiply(MESQ.setFromAxisAngle(MESX,time*26+q.w));M4.compose(P3.set(q.x,q.y,q.z),Q4,S3.set(1.5,1.5,1.5*e));mesI.setMatrixAt(k++,M4)}else{M4.compose(P3.set(q.x,q.y,q.z),Q4,S3.set(1,1,e));pflI.setMatrixAt(n++,M4)}}pflI.count=n;pflI.instanceMatrix.needsUpdate=true;if(mesI){mesI.count=k;mesI.instanceMatrix.needsUpdate=true}};
const MESQ=new THREE.Quaternion(),MESX=new V3(1,0,0);
