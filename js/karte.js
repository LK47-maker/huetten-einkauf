/* ========== Weltkarte, Heeresblatt, Reisen, Laden, Bedienung draußen ========== */
let ASPH=0;const maskeBei2=(s,x,z)=>{const o=maskeBei2.o||(maskeBei2.o=[0,0,0,0]),i=OW.i,j=OW.j;OW.i=s.i;OW.j=s.j;maskeBei(s,x,z,o);OW.i=i;OW.j=j;ASPH=o[3]||0};
/* ---------- Bild der Welt ----------
   karte.webp ist mit maleWelt(1120) aus dem Weltplan gemalt, 10 m je Punkt. Fehlt die Datei, malt das Spiel eine grobe Fassung.
   Wer LAND, KARTE oder WEGE ändert, muss karte.webp neu malen. */
function maleWelt(n){const m=WN*SG/n,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),I=x.createImageData(n,n),Hh=new Float32Array(n*n),bei=(i,j)=>{const wx=-200+(i+.5)*m,wz=-200+(j+.5)*m,s=sektor(Math.floor((wx+200)/SG),Math.floor((wz+200)/SG));return[s,wx,wz,wx-s.i*SG,wz-s.j*SG]};
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const[s,,,X,Z]=bei(i,j);Hh[j*n+i]=hSek(s,X,Z)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const[s,wx,wz,X,Z]=bei(i,j),h=Hh[j*n+i],k=kfAn(wx,wz);let r,g,b;
    if(h<-.1&&k<40){const t=k+(n2(wx/60,wz/60)-.5)*50,e=.97+hsh(i,j,3)*.06;[r,g,b]=t>-25?[108,186,206]:t>-90?[74,152,194]:t>-230?[52,122,176]:t>-520?[42,104,160]:[36,92,146];r*=e;g*=e;b*=e}
    else if(h<-.1){r=78;g=156;b=196}
    else{r=bioV(BG.b);bioAn(wx,wz);const q=BG.D,F=o=>(q[bQ*4+o]*(1-bU)+q[bQ*4+4+o]*bU)*(1-bV)+(q[(bQ+BN)*4+o]*(1-bU)+q[(bQ+BN)*4+4+o]*bU)*bV;r=F(0);g=F(1);b=F(2);const w=waldF(s,X,Z),l=i>0?Hh[j*n+i-1]:h,u=j<n-1?Hh[(j+1)*n+i]:h,e=clamp(1+(h-l)*.07+(h-u)*.05,.66,1.3)*(.95+hsh(i,j,1)*.1);
      if(w>.35){const d=hsh(i>>1,j>>1,5)<.45?.66:.76;r*=d*.94;g*=d;b*=d*.92}if(h>24){const t=clamp((h-24)/22,0,.65);r=lerp(r,236,t);g=lerp(g,236,t);b=lerp(b,240,t)}r*=e;g*=e;b*=e;
      if(k<34&&h<2.6){const t=.75;r=lerp(r,232,t);g=lerp(g,212,t);b=lerp(b,150,t)}
      if(wegeD(s,X,Z)<m*.62+1.5){r=214;g=180;b=122}
      if(s.ring){const d=ringD(s.ring.R,X,Z);if(Math.abs(d)<7){r=92;g=86;b=100}else if(d<0){r=206;g=196;b=172}}else for(const q of s.d||[])if(Math.hypot(X-q.x,Z-q.z)<m*.8){r=200;g=92;b=62}if(s.typ==='S'&&Math.hypot(X-s.o.x,Z-s.o.z)<s.R+20){maskeBei2(s,X,Z);if(ASPH===3||ASPH===4){r=182;g=178;b=170}else if(ASPH>.2){r=78;g=80;b=88}for(const l of s.lots)if(Math.max(Math.abs(X-l.x),Math.abs(Z-l.z))<Math.max(l.w,l.d)*.45){const c=l.art==='turm'?[150,166,182]:l.art==='baum'?[86,132,70]:[206,120,88];r=c[0];g=c[1];b=c[2]}}}
    I.data.set([r,g,b,255],((n-1-j)*n+n-1-i)*4)}
  x.putImageData(I,0,0);return c}
const weltP=new Image();weltP.src='karte.webp';let weltC=null,weltF=false;weltP.onerror=()=>{weltF=true};
const weltBild=()=>weltP.complete&&weltP.naturalWidth?weltP:weltF?weltC||(weltC=maleWelt(224)):null;
/* Nebel über unbekanntem Land: je Sektor ein Wert, verzerrt abgelesen, damit keine Kästchen entstehen */
function nebelBild(){const n=WN*9,c=nebelBild.c||(nebelBild.c=document.createElement('canvas'));c.width=c.height=n;const x=c.getContext('2d'),I=x.createImageData(n,n),A=new Float32Array((WN+2)**2).fill(1),at=(i,j)=>(j+1)*(WN+2)+i+1,e=(i,j)=>D.ow.entd[i+','+j]===1;
  for(let j=0;j<WN;j++)for(let i=0;i<WN;i++){let v=1;if(e(i,j))v=0;else{let g=0,d=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(e(i+a,j+b))g=1;for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])if(e(i+a,j+b))d=1;v=kartT(i,j)==='.'?g?.12:d?.4:1:g?.48:d?.78:1;if(D.ow.entd[i+','+j]===2)v=.5}A[at(i,j)]=v}
  for(let q=0;q<n;q++)for(let p=0;p<n;p++){const i=p/9-.5,j=q/9-.5,u=clamp(i+(n2(i*1.4+5,j*1.4+3)-.5)*1.5+(n2(i*4+9,j*4)-.5)*.4,-1,WN-.001),v=clamp(j+(n2(i*1.4+55,j*1.4+33)-.5)*1.5+(n2(i*4,j*4+70)-.5)*.4,-1,WN-.001),a=Math.floor(u),b=Math.floor(v),f=u-a,g=v-b,w=(A[at(a,b)]*(1-f)+A[at(a+1,b)]*f)*(1-g)+(A[at(a,b+1)]*(1-f)+A[at(a+1,b+1)]*f)*g,l=(fbm2(i*.8+4,j*.8+8,3)-.44)*34;I.data.set([32+l,38+l,72+l*1.2,sstep(.06,.86,w)*206],((n-1-q)*n+n-1-p)*4)}
  x.putImageData(I,0,0);return c}
/* Osten liegt links: Wer nach Norden schaut, hat +x zur Linken. Die Karte ist deshalb gespiegelt gezeichnet */
const kX=wx=>100-(wx+200)/(WN*SG)*100,kY=wz=>100-(wz+200)/(WN*SG)*100;
const TIC={H:'M3 21V8h4v3h3V8h4v3h3V8h4v13zM10 21v-5h4v5M12 8V2l5 2-5 2',B:'M3 21V7h4v3h3V7h4v3h3V7h4v14zM10 21v-5h4v5',S:'M2 21V12l4-4 4 4v9M10 21V6l4-4 4 4v15M18 21v-8l4 3v5M5 14h2M13 9h2M13 13h2',D:'M3 21V11l5-5 5 5v10zM13 21v-7l4-4 4 4v7zM7 21v-5h3v5',G:'M3 21V12a9 9 0 0 1 18 0v9h-5v-8a4 4 0 0 0-8 0v8z',R:'M4 21V6h3v4M4 21h16M11 21V9h3v12M18 21v-7h3v7',L:'M12 3L3 20h18zM12 3v17M9 20l3-6 3 6',T:'M8 21V9h8v12zM6 9l6-7 6 7zM11 21v-4h2v4',K:'M4 20V9h3v11M17 20V9h3v11M10 14V5h4v9M3 20h18',M:'M4 20l9-9M9 5c5 0 9 3 11 9-4-5-7-6-11-9zM4 20l-1-1',A:'M3 18c0-6 4-11 9-11s9 5 9 11zM7 18v-4M12 18v-5M17 18v-4',W:'M6 11a2 2 0 1 0 .01 0M18 11a2 2 0 1 0 .01 0M9 6a2 2 0 1 0 .01 0M15 6a2 2 0 1 0 .01 0M12 12c-3 0-5 3-5 5s2 3 5 2c3 1 5 0 5-2s-2-5-5-5z',Z:'M3 14c3-8 9-9 13-6l5-3-2 6c2 5-2 9-7 9 3-2 4-4 3-7-4-2-8-2-12 1z'};
const mein=s=>s.typ==='H'||s.typ==='B'&&D.krieg[s.fz]>0,fertig=s=>mein(s)||!!D.ow.leer[s.k],kannReisen=s=>mein(s)||'SD'.includes(s.typ)&&D.ow.entd[s.k]===1;
/* ---------- Kartenansicht: ziehen, mit zwei Fingern oder Mausrad zoomen ----------
   KV: Mitte der Ansicht in Teilen der Welt (0 bis 1) und Zoom, 1 = ganze Welt */
const KV={x:.5,y:.5,z:4,B:[],n:null,fl:0,fe:0,zieh:false,um:0,pad:false,vx:0,vy:0,los:0,zelle:'',zt:0,nd:'',nt:0,auf:false},KZMAX=16;
function kvMal(){KV.um=0;const w=$('wkr');if(!w)return;const W=w.clientWidth,Hh=w.clientHeight,S_=Math.min(W,Hh)*KV.z,q=Math.min(2,devicePixelRatio||1),c=$('wkc'),hx=W/2/S_,hy=Hh/2/S_;if(KV.pad){/* Mit dem Controller steht der Zeiger fest in der Mitte, also darf die Karte bis an ihren Rand */KV.x=clamp(KV.x,0,1);KV.y=clamp(KV.y,0,1)}else{KV.x=hx>=.5?.5:clamp(KV.x,hx,1-hx);KV.y=hy>=.5?.5:clamp(KV.y,hy,1-hy)}
  const ox=W/2-KV.x*S_,oy=Hh/2-KV.y*S_,s=S_/WN;if(c.width!==Math.round(W*q)||c.height!==Math.round(Hh*q)){c.width=Math.round(W*q);c.height=Math.round(Hh*q)}const x=c.getContext('2d');x.setTransform(q,0,0,q,0,0);x.fillStyle='#213057';x.fillRect(0,0,W,Hh);const b=weltBild();x.imageSmoothingEnabled=!b||S_*q<b.width*1.6;if(b)x.drawImage(b,ox,oy,S_,S_);x.imageSmoothingEnabled=true;x.drawImage(KV.n,ox,oy,S_,S_);
  if(KV.zi){const[a,e]=KV.ich,[g,h]=KV.zi;x.strokeStyle='rgba(255,210,58,.9)';x.lineWidth=3;x.setLineDash([3,8]);x.lineCap='round';x.beginPath();x.moveTo(ox+a*S_,oy+e*S_);x.lineTo(ox+g*S_,oy+h*S_);x.stroke();x.setLineDash([])}
  const st=s<24?0:s<46?1:s<88?2:3;w.dataset.st=st;for(const o of KV.B){const X=ox+o.x*S_,Y=oy+o.y*S_,da=X>-40&&Y>-40&&X<W+40&&Y<Hh+40&&(o.g||st>0);if(da!==o.da){o.da=da;o.e.style.display=da?'':'none'}if(da)o.e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;o.X=X;o.Y=Y}
  kvNamen(st);
  $('zP').disabled=KV.z>=KZMAX-.01;$('zM').disabled=KV.z<=1.01}
/* Namen, die sich überdecken würden, bleiben weg. Gewähltes und Wichtiges geht vor */
function kvNamen(st){const L=[],hr=[11,14,18,18][st],f=o=>{const an=o.k===KV.k;if(!o.w||!o.da||!(an||o.p===0||st===3||st===2&&o.g))return;const a=o.X-o.w/2,b=o.X+o.w/2,c=o.Y+hr+1,d=c+17,nl=!an&&L.some(q=>a<q[1]&&b>q[0]&&c<q[3]&&d>q[2]);if(!nl)L.push([a,b,c,d]);if(nl!==o.nl){o.nl=nl;o.e.classList.toggle('nl',nl)}};const s=KV.B.find(o=>o.k&&o.k===KV.k);if(s)f(s);for(const o of KV.N)if(o!==s)f(o)}
const kvNeu=()=>{if(!KV.um)KV.um=requestAnimationFrame(kvMal)};
/* Zoom um einen Punkt der Ansicht, der dabei stehen bleibt */
function kvZoom(z,px,py){const w=$('wkr'),W=w.clientWidth,Hh=w.clientHeight,m=Math.min(W,Hh);z=clamp(z,1,KZMAX);px??=W/2;py??=Hh/2;const a=m*KV.z,b=m*z;KV.x+=(px-W/2)/a-(px-W/2)/b;KV.y+=(py-Hh/2)/a-(py-Hh/2)/b;KV.z=z;kvNeu()}
/* Weiche Fahrt zu einem Ausschnitt */
function kvFlug(x,y,z){const id=KV.fe=++KV.fl,a={...KV},t0=performance.now(),d=matchMedia('(prefers-reduced-motion:reduce)').matches?1:320,f=t=>{if(id!==KV.fl||!$('wkr'))return;const k=sstep(0,1,(t-t0)/d);KV.x=lerp(a.x,x,k);KV.y=lerp(a.y,y,k);KV.z=a.z*(z/a.z)**k;kvMal();if(k<1)requestAnimationFrame(f);else KV.fe=0};requestAnimationFrame(f)}
function kvHand(w){const P=new Map();let vx=0,vy=0,lt=0,ab=0;const weg_=e=>{if(!P.delete(e.pointerId))return;if(!P.size&&KV.zieh){if(performance.now()-lt<60&&Math.hypot(vx,vy)>.25){const id=++KV.fl;let t=performance.now();const f=n=>{if(id!==KV.fl||!$('wkr'))return;const dt=Math.min(40,n-t),S_=Math.min(w.clientWidth,w.clientHeight)*KV.z;t=n;KV.x-=vx*dt/S_;KV.y-=vy*dt/S_;const k=Math.exp(-dt/190);vx*=k;vy*=k;kvMal();if(Math.hypot(vx,vy)>.02)requestAnimationFrame(f)};requestAnimationFrame(f)}setTimeout(()=>{KV.zieh=false},0)}};
  w.addEventListener('pointerdown',e=>{kvPad(false);if(!P.size){KV.zieh=false;ab=0}KV.fl++;P.set(e.pointerId,{x:e.clientX,y:e.clientY});vx=vy=0});
  w.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const S_=Math.min(w.clientWidth,w.clientHeight)*KV.z,dx=e.clientX-p.x,dy=e.clientY-p.y;if(P.size===1){if(!KV.zieh){ab=Math.hypot(dx,dy);if(ab<7)return;KV.zieh=true;try{w.setPointerCapture(e.pointerId)}catch(_){}}KV.x-=dx/S_;KV.y-=dy/S_;const n=performance.now(),dt=Math.max(4,n-lt);vx=lerp(vx,dx/dt,.45);vy=lerp(vy,dy/dt,.45);lt=n;p.x=e.clientX;p.y=e.clientY;kvNeu()}
    else if(P.size===2){KV.zieh=true;const o=[...P.entries()].find(q=>q[0]!==e.pointerId)[1],r=w.getBoundingClientRect(),d0=Math.hypot(p.x-o.x,p.y-o.y),d1=Math.hypot(e.clientX-o.x,e.clientY-o.y),mx=(p.x+o.x)/2,my=(p.y+o.y)/2,nx=(e.clientX+o.x)/2,ny=(e.clientY+o.y)/2;KV.x-=(nx-mx)/S_;KV.y-=(ny-my)/S_;if(d0>8)kvZoom(KV.z*d1/d0,nx-r.left,ny-r.top);p.x=e.clientX;p.y=e.clientY;vx=vy=0;kvNeu()}});
  for(const t of['pointerup','pointercancel'])w.addEventListener(t,weg_);w.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!KV.zieh)P.delete(e.pointerId)});
  w.addEventListener('click',e=>{if(KV.zieh){e.stopPropagation();e.preventDefault()}},true);w.addEventListener('wheel',e=>{e.preventDefault();kvPad(false);KV.fl++;const r=w.getBoundingClientRect();kvZoom(KV.z*Math.exp(-e.deltaY*(e.deltaMode?.05:.0016)),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  /* Einmal tippen setzt genau dort das Ziel, doppelt tippen zoomt hinein und lässt das alte Ziel stehen */let tp=0,alt=null;w.addEventListener('click',e=>{if(e.target.closest('button'))return;const r=w.getBoundingClientRect(),W=w.clientWidth,Hh=w.clientHeight,S_=Math.min(W,Hh)*KV.z,x=KV.x+(e.clientX-r.left-W/2)/S_,y=KV.y+(e.clientY-r.top-Hh/2)/S_,n=performance.now();if(n-tp<340){tp=0;if(alt){D.ow.wp=alt.wp;kvZiel();kvWahl(alt.k);alt=null}const z=Math.min(KZMAX,KV.z*1.9);kvFlug(lerp(x,KV.x,KV.z/z),lerp(y,KV.y,KV.z/z),z);return}tp=n;const q=KV.B.find(o=>o.k==='ziel');alt={wp:D.ow.wp,k:KV.k};if(q&&Math.hypot((q.x-x)*S_,(q.y-y)*S_-14)<26){SND.click();kvWahl('ziel');return}zielSetz(x,y)})}
const nahB=(i,j)=>D.ow.entd[(i+1)+','+j]===1||D.ow.entd[(i-1)+','+j]===1||D.ow.entd[i+','+(j+1)]===1||D.ow.entd[i+','+(j-1)]===1;
/* ---------- Ziel frei auf der Karte ----------
   x und y in Teilen der Karte (0 bis 1), wie KV.x und KV.y */
const kPunkt=(x,y)=>{const e=1e-6,wx=(1-clamp(x,e,1-e))*WN*SG-200,wz=(1-clamp(y,e,1-e))*WN*SG-200,i=Math.floor((wx+200)/SG),j=Math.floor((wz+200)/SG);return[i,j,Math.round(wx-i*SG),Math.round(wz-j*SG)]};
function zielSetz(x,y){KV.pkt=[x,y];D.ow.wp=kPunkt(x,y);SND.ton(700,1050,.12,.08);rumble(.2,.4,70);kvZiel();kvWahl('ziel');auftragTakt();speichern()}
/* Nadel und Linie zum Ziel nachführen, ohne die Karte neu aufzubauen */
function kvZiel(){const w=$('wkr');if(!w)return;const i=KV.B.findIndex(o=>o.wp);if(i>=0){KV.B[i].e.remove();KV.B.splice(i,1)}const W=D.ow.wp;if(W){const[a,b]=wpFrei()?[W[2],W[3]]:ortP(sektor(W[0],W[1])),e=document.createElement('i');e.className='wp';e.innerHTML='<b></b>';w.insertBefore(e,w.querySelector('.ich'));KV.B.push({e,k:wpFrei()?'ziel':undefined,x:kX(W[0]*SG+a)/100,y:kY(W[1]*SG+b)/100,g:true,w:0,p:2,wp:1})}
  const z=zielOrt();KV.zi=null;if(z){const[a,b]=zielP(z);KV.zi=[kX(z.s.i*SG+a)/100,kY(z.s.j*SG+b)/100]}kvNeu()}
/* Eine Gegend auswählen, auf Wunsch hinfahren */
function kvWahl(k,hin){kaDet(k);for(const o of KV.B)o.e.classList.toggle('an',o.k===k);kvNeu();if(hin){const[i,j]=k.split(',').map(Number),[a,b]=ortP(sektor(i,j));kvFlug(kX(i*SG+a)/100,kY(j*SG+b)/100,Math.max(KV.z,4))}}
/* ---------- Karte mit dem Controller ----------
   Der Zeiger steht in der Mitte, der Stick schiebt die Karte darunter durch. Orte bremsen und rasten ein. */
function kvPad(an){if(KV.pad===an)return;KV.pad=an;const b=$('blatt');b.classList.toggle('stick',an);KV.vx=KV.vy=0;if(BLATT==='karte')kvNeu()}
/* Nächster sichtbarer Ort zur Mitte, höchstens r Punkte entfernt */
function kvNah(r){const w=$('wkr'),W=w.clientWidth/2,Hh=w.clientHeight/2,S_=Math.min(W,Hh)*2*KV.z;let b=null;for(const o of KV.B){if(!o.k||!o.da)continue;const d=Math.hypot((o.x-KV.x)*S_,(o.y-KV.y)*S_);if(d<r){r=d;b=o}}return b}
/* Wählt, was unter dem Zeiger liegt */
function kvUnter(r=30){const o=kvNah(r);if(o){if(KV.k!==o.k){kvWahl(o.k);SND.ton(620,660,.035,.025);rumble(0,.18,35)}return o}
  const i=Math.floor((1-KV.x)*WN),j=Math.floor((1-KV.y)*WN),k=i+','+j,n=performance.now();if(k!==KV.zelle){KV.zelle=k;KV.zt=n}if(n-KV.zt<110)return null;const z='f:'+k;if(z!==KV.k)kvWahl(z);return null}
/* Steuerkreuz: zum nächsten Ort in dieser Richtung */
function kvSprung(d){const S_=Math.min($('wkr').clientWidth,$('wkr').clientHeight)*KV.z,a=KV.fe===KV.fl&&KV.B.find(o=>o.k&&o.k===KV.k)||KV,v=d==='u'||d==='d',g=d==='u'||d==='l'?-1:1;let b=null,bs=1e9;for(const o of KV.B){if(!o.k||o===a||!(o.g||$('wkr').dataset.st>0))continue;const x=(o.x-a.x)*S_,y=(o.y-a.y)*S_,f=(v?y:x)*g,q=Math.abs(v?x:y);if(f<8||q>f*1.6)continue;const s=f+q*1.5;if(s<bs){bs=s;b=o}}if(!b)return;SND.click();kvWahl(b.k);kvFlug(b.x,b.y,KV.z)}
function kvAuftrag(d){const L=[...new Set([...$('kaQ').querySelectorAll('[data-z]')].map(e=>e.dataset.z))];if(!L.length)return;const i=L.indexOf(KV.k);SND.click();kvWahl(L[i<0?d>0?0:L.length-1:(i+d+L.length)%L.length],1)}
function padKarte(ed,dt){const w=$('wkr');if(GP.nav!=='karte'){GP.nav='karte';GP.block=true;GP.zur=null;KV.nd='';KV.los=0;fokus(null);kvPad(true);if(KV.fe!==KV.fl){kvMal();kvUnter()}}
  const li=PK.sw?2:0,[mx,my]=padStick(li),ry=padStick(2-li)[1],m=Math.hypot(mx,my),n=performance.now();if(!KV.pad&&(m||ry||padIrg()))kvPad(true);if(GP.block){if(!padIrg())GP.block=false;ed=()=>false}
  if(ed(1)||kaZu(ed)||ed(PK.b.menu)){GP.block=true;SND.click();zuBlatt();return}
  const druck=(...L)=>{const b=L.map($).find(Boolean);if(!b)return false;GP.block=true;if(b.disabled)SND.ton(200,170,.07,.04);else{SND.init();b.click()}return true};
  if(ed(0)&&druck('kW'))return;if(ed(2)&&druck('kR'))return;if(ed(3)&&druck('kDef','kAus'))return;
  if(ed(4))return kvAuftrag(-1);if(ed(5))return kvAuftrag(1);if(ed(11)){KV.los=0;$('zI').click();kvWahl(OW.gruft?OW.gruft.i+','+OW.gruft.j:OW.i+','+OW.j);return}
  if(ed(10)){SND.click();if(KV.z>1.05)kvFlug(.5,.5,1);else{const o=KV.B.find(o=>o.k===KV.k)||{x:KV.ich[0],y:KV.ich[1]};kvFlug(o.x,o.y,4)}return}
  const d=GP.block?'':padWert(12)?'u':padWert(13)?'d':padWert(14)?'l':padWert(15)?'r':'';if(d!==KV.nd){KV.nd=d;KV.nt=n+380;if(d)kvSprung(d)}else if(d&&n>KV.nt){KV.nt=n+210;kvSprung(d)}
  /* Zoom: rechter Stick oder R2 und L2, stufenlos */
  const tw=i=>{const b=GP.g.buttons[i],v=b?b.value||+b.pressed:0;return v>.08?v:0},zo=GP.block?-ry:tw(7)-tw(6)-ry;if(zo){if(KV.fe===KV.fl)KV.fl++;kvZoom(KV.z*Math.exp(clamp(zo,-1,1)*2.1*dt))}
  const s_=Math.min(w.clientWidth,w.clientHeight),S_=s_*KV.z,k=1-Math.exp(-dt*(m?13:20)),v=s_*1.35*m*(m&&kvNah(26)?.5:1);KV.vx=lerp(KV.vx,mx*v,k);KV.vy=lerp(KV.vy,my*v,k);
  if(m){KV.fl++;KV.los=n;KV.x+=KV.vx*dt/S_;KV.y+=KV.vy*dt/S_;kvNeu();kvUnter()}
  else if(KV.los){if(n-KV.los<70){KV.x+=KV.vx*dt/S_;KV.y+=KV.vy*dt/S_;kvNeu();return}const o=kvUnter(46);if(o)kvFlug(o.x,o.y,KV.z);if(o||n-KV.los>400)KV.los=0}}
{const a=padMenue;padMenue=function(id,ed,dt){if(id==='blatt'&&BLATT==='karte')return padKarte(ed,dt);a(id,ed,dt)}}
/* ---------- Echtes Vollbild, ohne Fensterleiste ---------- */
function vollbild(){try{const d=document,p=d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen({navigationUI:'hide'});if(p&&p.catch)p.catch(()=>{})}catch(e){}}
$('pFull').onclick=()=>{SND.click();vollbild()};if(!document.fullscreenEnabled)$('pFull').style.display='none';
$('pRes').onclick=()=>{SND.click();PK=PDEF();PK.seen=true;pkSave();padUI(inp.pad);drawPad();mkSlots()};
addEventListener('resize',()=>{if(BLATT==='karte')kvNeu()});weltP.addEventListener('load',()=>{if(BLATT==='karte')kvNeu()});
function miniWelt(mc){if(OW.gruft&&OW.gruft.A){const A=OW.gruft.A;mc.fillStyle="rgba(150,140,176,.35)";mc.beginPath();mc.arc(A.ax,A.az,A.r,0,TAU);mc.fill();mc.strokeStyle="#ffd23a";mc.lineWidth=2;mc.stroke()}else if(OW.gruft){const g=OW.gruft;if(!g.bild){const c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d'),I=x.createImageData(400,400);for(let i=0;i<160000;i++)if(g.F[i])I.data.set([150,140,176,255],i*4);x.putImageData(I,0,0);g.bild=c}mc.drawImage(g.bild,-200,-200)}else{const c=weltBild();if(c){mc.save();mc.imageSmoothingEnabled=false;mc.scale(-1,-1);mc.globalAlpha=.92;mc.drawImage(c,OW.i*SG-WMAX,OW.j*SG-WMAX,WN*SG,WN*SG);mc.restore()}const z=zielOrt();if(z){const[a,b]=zielP(z);let x=(z.s.i-OW.i)*SG+a-wdx(),y=(z.s.j-OW.j)*SG+b-wdz();const d=Math.hypot(x,y),m=96;if(d>m){x*=m/d;y*=m/d}mc.fillStyle='#ffd23a';mc.strokeStyle='#171523';mc.lineWidth=2.5;mc.beginPath();mc.arc(wdx()+x,wdz()+y,8,0,TAU);mc.fill();mc.stroke()}}
  for(const d of OW.D){if(d.weg||d.wenn&&!d.wenn(d))continue;const x=d.u?d.u.p.x:d.x,z=d.u?d.u.p.z:d.z;if(Math.hypot(x-wdx(),z-wdz())>95)continue;mc.fillStyle=d.auf&&d.auf()?'#ffd23a':'#ffffff';mc.fillRect(x-3.5,z-3.5,7,7)}}
