/* ========== Mitspieler auf der Karte ==========
   Kleine Karte und große Karte zeigen, wo die anderen sind, wohin sie wollen (Fahne) und was sie markiert haben (Raute), alles in ihrer Farbe. */
const MARKE=new Map();/* letzte „Hierher!“-Markierung je Spieler, bleibt 90 Sekunden auf der Karte */
const ZIELF=/^\d{1,2},\d{1,2}(,-?\d{1,3},-?\d{1,3})?$/,wpText=()=>D.ow.wp?D.ow.wp.join():'';
/* Weltpunkt eines Ziels [i,j] oder [i,j,x,z] */
const wpOrt=W=>{const s=sektor(W[0],W[1]),[a,b]=W.length>2?[W[2],W[3]]:ortP(s);return[W[0]*SG+a,W[1]*SG+b]};
/* Wo ist er? Unter der Erde zählt der Eingang */
function avOrt(v){if(v.nx===undefined||!v.rl)return null;if(v.rl==='w')return[v.nx,v.nz,''];let k='';if(v.rl.startsWith('g:'))k=v.rl.slice(2);else for(const q in VERSTO)if(VERSTO[q]===v.rl.slice(2)){k=q;break}if(!/^\d+,\d+$/.test(k))return null;const[i,j]=k.split(',').map(Number),[a,b]=ortP(sektor(i,j));return[i*SG+a,j*SG+b,v.rl.startsWith('g:')?'in der Gruft':'im Versteck']}
const mitDa=()=>[...KO.av.values()].filter(v=>NETZ.leute.has(v.nr)&&!(v.lad&&v.rl!=='w'));
{const a=NETZ.hoer.p;NETZ.hoer.p=(p,m)=>{a(p,m);const v=KO.av.get(p.nr),t=typeof m[19]==='string'?m[19]:'';if(!v||v.wpT===t)return;v.wpT=t;const W=ZIELF.test(t)?t.split(',').map(Number):null;v.wp=W&&W[0]<WN&&W[1]<WN?W:null}}
{const a=NETZ.hoer.ping;NETZ.hoer.ping=(p,m)=>{a(p,m);if(m[0]==='w'&&zahlOk(m[1],m[2]))MARKE.set(p.nr,{x:m[1],z:m[2],t:time+90})}}
{const a=ruf_;ruf_=function(){const n=PING.length;a();const q=PING[PING.length-1];if(PING.length>n&&q.rl==='w')MARKE.set(NETZ.nr,{x:q.x,z:q.z,t:time+90})}}
const marken=()=>{for(const[nr,q]of MARKE)if(q.t<time||nr!==NETZ.nr&&!NETZ.leute.has(nr))MARKE.delete(nr);return[...MARKE]};

/* ---------- Kleine Karte ---------- */
{const a=miniWelt;miniWelt=function(mc){a(mc);if(!P1)return;const px=wdx(),pz=wdz(),m=88,rand=(x,z)=>{let dx=x-px,dz=z-pz;const d=Math.hypot(dx,dz),r=d>m;if(r){dx*=m/d;dz*=m/d}return[px+dx,pz+dz,r]};mc.strokeStyle='#171523';mc.lineWidth=3;mc.lineJoin='round';
  const hier=realm();if(hier==='w'){for(const[nr,q]of marken()){const[x,z]=rand(q.x-X0(),q.z-Z0());mc.fillStyle=SPIELER[nr].f;mc.beginPath();mc.moveTo(x,z-9);mc.lineTo(x+7,z);mc.lineTo(x,z+9);mc.lineTo(x-7,z);mc.closePath();mc.stroke();mc.fill()}
    for(const v of mitDa())if(v.wp&&freund(v.nr)){const W=wpOrt(v.wp),[x,z]=rand(W[0]-X0(),W[1]-Z0());mc.beginPath();mc.arc(x,z,6,0,TAU);mc.fillStyle='#171523';mc.fill();mc.strokeStyle=SPIELER[v.nr].f;mc.lineWidth=4;mc.stroke();mc.strokeStyle='#171523';mc.lineWidth=3}}
  for(const v of mitDa()){let x,z;if(v.rl===hier){x=(v.u?v.x:v.nx)-X0();z=(v.u?v.z:v.nz)-Z0()}else if(hier==='w'){const o=avOrt(v);if(!o)continue;x=o[0]-X0();z=o[1]-Z0()}else continue;const fd=!freund(v.nr);if(fd&&Math.hypot(x-px,z-pz)>70)continue;const[X,Z,r]=rand(x,z),h=r?Math.atan2(x-px,z-pz):v.nh||0,s=r?12:15,c=Math.cos(h),q=Math.sin(h),pt=(l,f)=>[X+q*f*s+c*l*s,Z+c*f*s-q*l*s];
    mc.fillStyle=v.f&1?SPIELER[v.nr].f:'#9aa0b8';mc.beginPath();mc.moveTo(...pt(0,1.15));mc.lineTo(...pt(.85,-.85));mc.lineTo(...pt(0,-.4));mc.lineTo(...pt(-.85,-.85));mc.closePath();mc.stroke();mc.fill()}}}

/* ---------- Große Karte: steht nicht still, solange sie offen ist ---------- */
const MITP='M12 2l7 19-7-4-7 4z';
function kvMit(){const w=$('wkr');if(!w||BLATT!=='karte'||!KV.B)return;const S_=new Map();
  for(const v of mitDa()){const o=avOrt(v),s=SPIELER[v.nr];if(!o||!freund(v.nr)&&!v.u)continue;S_.set('m:'+v.nr,{x:o[0],z:o[1],f:s.f,n:s.n+(o[2]?' '+o[2]:''),h:o[2]?0:v.nh||0,tot:!(v.f&1),art:'m'});if(v.wp&&freund(v.nr)){const W=wpOrt(v.wp);S_.set('z:'+v.nr,{x:W[0],z:W[1],f:s.f,n:'Ziel von '+s.n,art:'z'})}}
  for(const[nr,q]of marken())S_.set('r:'+nr,{x:q.x,z:q.z,f:SPIELER[nr].f,n:nr===NETZ.nr?'Deine Markierung':'Markiert von '+SPIELER[nr].n,art:'r'});
  let neu=false;for(let i=KV.B.length-1;i>=0;i--){const o=KV.B[i];if(o.k&&/^[mzr]:/.test(o.k)&&!S_.has(o.k)){o.e.remove();KV.B.splice(i,1);neu=true;if(KV.k===o.k)kvWahl(OW.i+','+OW.j)}}
  for(const[k,q]of S_){let o=KV.B.find(o=>o.k===k);if(!o||!o.mk){if(o){o.e.remove();KV.B.splice(KV.B.indexOf(o),1)}const e=document.createElement('button');e.dataset.k=k;e.className='gr mit_ mk_'+q.art;e.style.setProperty('--f',q.f);e.innerHTML=`<svg viewBox="0 0 24 24"><path d="${q.art==='m'?MITP:q.art==='z'?'M6 22V3M6 4h13l-4 4.500 4 4.500H6':'M12 2l8 10-8 10-8-10z'}"/></svg><span></span>`;e.onclick=()=>{SND.click();kvWahl(k)};w.insertBefore(e,w.querySelector('.ich'));o={e,k,g:true,p:0,mk:1,n:''};KV.B.push(o);neu=true}
    const x=kX(q.x)/100,y=kY(q.z)/100;if(o.x!==x||o.y!==y){o.x=x;o.y=y;neu=true}if(o.n!==q.n){o.n=q.n;o.e.querySelector('span').textContent=q.n;o.e.setAttribute('aria-label',q.n);o.w=q.n.length*7.6+8;neu=true}if(q.art==='m'){o.e.firstChild.style.transform=`rotate(${-q.h}rad)`;o.e.classList.toggle('fe',q.tot)}}
  if(neu){KV.N=KV.B.filter(o=>o.w).sort((a,b)=>a.p-b.p);kvNeu()}
  /* eigener Pfeil läuft mit */const ic=KV.B.find(o=>o.e.classList.contains('ich'));if(ic&&!OW.gruft&&P1){const x=kX(OW.i*SG+wdx())/100,y=kY(OW.j*SG+wdz())/100;if(Math.abs(x-ic.x)+Math.abs(y-ic.y)>1e-6){ic.x=x;ic.y=y;KV.ich=[x,y];kvNeu()}}}
{const a=bKarte;bKarte=function(...r){a(...r);kvMit()}}
{const a=leuteHud;let t=0;leuteHud=function(j){a(j);if(BLATT==='karte'&&performance.now()-t>250){t=performance.now();try{kvMit()}catch(e){console.error('Karte',e)}}}}
{const a=kaDet;kaDet=function(k){const m=/^([zr]):(\d)$/.exec(k);if(!m)return a(k);const nr=+m[2],v=KO.av.get(nr),q=m[1]==='z'?v&&v.wp&&wpOrt(v.wp):MARKE.has(nr)&&[MARKE.get(nr).x,MARKE.get(nr).z];if(!q)return a(OW.i+','+OW.j);KV.k=k;const n=m[1]==='z'?'Ziel von '+SPIELER[nr].n:nr===NETZ.nr?'Deine Markierung':'Markiert von '+SPIELER[nr].n;
  $('kaD').innerHTML=`<div class="kaK"><div><h4 style="color:${SPIELER[nr].f}">${n}</h4><p>${OW.gruft?'':mT(Math.hypot(q[0]-X0()-wdx(),q[1]-Z0()-wdz()))+' entfernt'}</p></div><div><button id="kW" class="hot"><em>${gl(0)}</em>Auch mein Ziel</button></div></div>`;$('kW').onclick=()=>zielSetz(kX(q[0])/100,kY(q[1])/100)}}
