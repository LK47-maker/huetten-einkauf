/* ========== Burgformen: jede Burg und jede Stadt bekommt ihren eigenen Grundriss, ihr eigenes Gelände und ihren eigenen Hauptturm ==========
   Der Ring besteht aus Ecken V mit je eigenem Turm. Dazwischen laufen die Mauern gerade, schräg oder im Bogen (B = Stich in Metern, plus nach außen).
   R ist derselbe Ring als feines Vieleck: damit rechnen Abstand, Wehrgang, Karte und Gelände.
   Ecke 0 und 1 sind immer das Torhaus bei z = -12, die Wände daneben bleiben gerade, dort stehen die Sturmleitern. */
let FORM=null;                                   // Verformung für das nächste Bauwerk, siehe Bld
const halb=v=>Math.round(v*2)/2;
/* Bauwerk um einen beliebigen Winkel gedreht */
function drehForm(x,z,ry){const q=Math.round(ry/(Math.PI/2))*Math.PI/2;if(Math.abs(ry-q)<.012)return null;x=Math.round(x*2)/2;z=Math.round(z*2)/2;const c=Math.cos(ry),s=Math.sin(ry);
  return{ab:(X,Z)=>{const a=X-x,b=Z-z;return[a*c-b*s,a*s+b*c]},hin:(l,q)=>[x+l*c+q*s,z-l*s+q*c]}}
/* Mauerstück von a nach c: ry zeigt mit +z nach außen, o.bug = Stich des Bogens */
function wandForm(a,c,ry,o){const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2,b=o.bug||0;if(Math.abs(b)<.15)return drehForm(mx,mz,ry);const L=Math.hypot(c[0]-a[0],c[1]-a[1]),g=Math.sign(b),r=(L*L/4+b*b)/(2*Math.abs(b)),nx=Math.sin(ry),nz=Math.cos(ry),tx=Math.cos(ry),tz=-Math.sin(ry),X0=mx+nx*(b-g*r),Z0=mz+nz*(b-g*r);
  return{ab:(X,Z)=>{const p=X-X0,q=Z-Z0,w=Math.atan2(p*tx+q*tz,g*(p*nx+q*nz));return[w*r,g*(Math.hypot(p,q)-r)]},hin:(l,q)=>{const w=l/r,k=r+g*q;return[X0+(g*nx*Math.cos(w)+tx*Math.sin(w))*k,Z0+(g*nz*Math.cos(w)+tz*Math.sin(w))*k]}}}
/* Ein Mauerzug zwischen zwei Ecken: Punkt und Richtung nach außen an jeder Stelle */
function zug_(p,c,b){const L=Math.hypot(c.x-p.x,c.z-p.z),tx=(c.x-p.x)/L,tz=(c.z-p.z)/L,nx=tz,nz=-tx;   // Ring läuft vom Tor rechts herum, außen liegt rechts vom Weg
  if(Math.abs(b)<.15)return{L,b:0,at:m=>[p.x+tx*m,p.z+tz*m,nx,nz],stueck:(m,n)=>({a:[p.x+tx*m,p.z+tz*m],c:[p.x+tx*n,p.z+tz*n],o:{n:[nx,nz],L:n-m}})};
  const g=Math.sign(b),r=(L*L/4+b*b)/(2*Math.abs(b)),h=Math.asin(Math.min(1,L/2/r)),La=2*h*r,X0=(p.x+c.x)/2+nx*(b-g*r),Z0=(p.z+c.z)/2+nz*(b-g*r),at=m=>{const w=m/r-h,x=g*nx*Math.cos(w)+tx*Math.sin(w),z=g*nz*Math.cos(w)+tz*Math.sin(w);return[X0+x*r,Z0+z*r,g*x,g*z]};
  return{L:La,b,at,stueck:(m,n)=>{const A=at(m),C_=at(n),M_=at((m+n)/2);return{a:[A[0],A[1]],c:[C_[0],C_[1]],o:{n:[M_[2],M_[3]],L:n-m,bug:g*r*(1-Math.cos((n-m)/2/r))}}}}}

/* ---------- Grundrisse ----------
   t läuft von 0 (Tor) bis 1 (Rückseite), w ist die halbe Breite */
const RISS={
  kreis:{n:9,f:(x,t)=>x},
  oval:{n:9,f:(x,t)=>x},
  spitz:{n:8,f:(x,t)=>x*lerp(1.12,.4,t**1.15)},
  tropfen:{n:9,f:(x,t)=>x*lerp(.74,1.16,sstep(0,.75,t))},
  birne:{n:9,f:(x,t)=>x*(.8+.34*sstep(.25,.7,t)-.2*sstep(.75,1,t))},
  sichel:{n:10,f:(x,t,w,g)=>x*.86+g*w*.5*Math.sin(t*Math.PI*.95)},
  schief:{n:8,f:(x,t,w,g)=>x*.92+g*w*.46*(t-.1)},
  acht:{n:12,f:(x,t)=>x*(1.04-.36*Math.exp(-(((t-.52)/.15)**2)))},
  stern:{n:12,zack:1,f:(x,t)=>x},
  schiff:{n:10,f:(x,t)=>x*(.86*Math.sin(Math.PI*clamp(.28+t*.68,0,1))+.1)}};
function riss(o){const r=srand(o.saat*131+17),A=RISS[o.riss],W=o.W,T=o.T,cz=T/2-9,g=r()<.5?-1:1,zack=A.zack,J=o.kern?.03:.07;
  for(let vers=0;vers<40;vers++){const L=[],fl=clamp(W*(.62+r()*.2),33,50),fr=clamp(W*(.62+r()*.2),33,50),zv=o.zange??(r()<.55?-9-r()*5:3+r()*6),zl=Math.round(-12+zv+(r()-.5)*7),zr=Math.round(-12+zv+(r()-.5)*7);
    const w0=Math.atan2(fr/W,-(zr-cz)/(T/2+7)),w1=TAU-Math.atan2(fl/W,-(zl-cz)/(T/2+7)),n=Math.max(4,Math.round((o.n||A.n)*(.8+W/210)))-1;
    for(let i=1;i<n;i++){const w=lerp(w0,w1,(i+(r()-.5)*.24)/n),k=(zack?(i&1?1.13:.8):1)*(1+(r()-.5)*2*J);let x=Math.sin(w)*W*k,z=cz-Math.cos(w)*(T/2+7)*k;const t=clamp((z+12)/(T+12),0,1);x=A.f(x,t,W,g);L.push([Math.round(x),Math.round(z)])}
    const V=[[-12,-12],[12,-12],[fr,zr].map(Math.round),...L,[-fl,zl].map(Math.round)];
    /* zu kurze Seiten zusammenlegen, zu lange teilen */for(let i=3;i<V.length-1;i++)if(Math.hypot(V[i][0]-V[i-1][0],V[i][1]-V[i-1][1])<(o.kurz||21)&&V.length>7){V.splice(i,1);i--}
    for(let i=2;i<V.length-1;i++){const a=V[i],b=V[i+1],l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(l>43){const e=l*.05*(zack?0:1);V.splice(i+1,0,[Math.round((a[0]+b[0])/2+(b[1]-a[1])/l*e),Math.round((a[1]+b[1])/2-(b[0]-a[0])/l*e)]);i--}}
    if(rissGut(V))return V}
  return null}
/* keine Überschneidung, genug Abstand zwischen Mauern, keine zu spitzen Ecken */
function rissGut(V){const N=V.length;for(let i=0;i<N;i++){const a=V[(i+N-1)%N],b=V[i],c=V[(i+1)%N],u=Math.atan2(a[0]-b[0],a[1]-b[1]),v=Math.atan2(c[0]-b[0],c[1]-b[1]);if(Math.abs(wrap(u-v))<1.05)return false;if(b[0]<-112||b[0]>112||b[1]>152)return false;for(let j=i+2;j<N;j++){if(i===0&&j===N-1)continue;const p=V[j],q=V[(j+1)%N];for(let k=0;k<=6;k++){const t=k/6;if(segD(lerp(b[0],c[0],t),lerp(b[1],c[1],t),p,q)<13)return false}}}return true}
/* Torbauten: Radius, Höhe und Spitzdach der beiden Flankentürme, Dach auf dem Torhaus (0 Zinnen, 1 zwei Spitzhelme, 2 Walmdach über der Durchfahrt, 3 beides) */
const TORE=[[5.5,8,0,0],[5,6,9,2],[6.5,12,0,1],[4.5,3,0,3],[6,10,11,0],[5.5,4,10,1],[6.5,7,0,2],[5,13,10,3]];
/* Grundriss fertig machen: Türme, Bögen, feines Vieleck */
function formAus(V,o){const r=srand(o.saat*77+3),N=V.length,S=o.turm||{},T_=TORE[(o.tor??o.saat*7+(o.saat>>2))%TORE.length],f={V:[],B:[],tor:T_[3],hof:o.hof??3,land:o.land||null,saat:o.saat,zx:0,zz:1,...o.mehr};
  V.forEach(([x,z],i)=>{const vorn=i<2,front=i===2||i===N-1,d=!vorn&&!front&&r()<(S.dach??.5);f.V.push({x,z,r:vorn?T_[0]:halb(clamp((S.r||5.2)+(r()-.4)*(S.v??1.8),3.8,7.2)),h:vorn?T_[1]:halb((S.h??6)+r()*(S.hv??4)+(d?2:0)),dach:vorn?T_[2]&&halb(T_[2]*((S.spitz||9)/9)):d?halb((S.spitz||9)+r()*4):0})});
  for(let i=0;i<N;i++){const a=V[i],b=V[(i+1)%N],l=Math.hypot(a[0]-b[0],a[1]-b[1]);f.B.push(i<2||i===N-1?0:l*(o.rund??.11)*(.55+r()*.75))}
  const R=[];for(let i=0;i<N;i++){const p=f.V[i],c=f.V[(i+1)%N];R.push([p.x,p.z]);if(Math.abs(f.B[i])>.4){const Z=zug_(p,c,f.B[i]),k=Math.ceil(Z.L/8);for(let q=1;q<k;q++){const e=Z.at(Z.L*q/k);R.push([e[0],e[1]])}}}
  f.R=R;f.x=Math.max(...R.map(p=>Math.abs(p[0])));f.z=Math.max(...R.map(p=>p[1]));return f}
/* Hauptturm: Standort, Hügel darunter, Platz fürs Banner. art: quad, rund, gruppe, palas, zwilling */
function bergAus(f,o){const n=o.n,h=o.huegel||0,br=o.art==='palas'?15:o.art==='zwilling'?13:o.art==='gruppe'?n/2+6.5:n/2*1.3+1.6,R1=br+(h?h*1.15+2.5:0);let z=o.z,x=o.x||0;
  /* so weit nach hinten wie es geht, ohne an die Mauer zu stoßen */for(;z>12&&ringD(f.R,x,z)>-(R1+3.5);z--)x*=.96;f.berg={x:Math.round(x),z:Math.round(z),n,H:o.H,art:o.art||'quad',h,r0:br,r1:R1};f.bz=Math.max(4,Math.round(f.berg.z-(h?br+h*2.3:br*.72)-7));return f}

/* ---------- Die 32 Burgen des Feldzugs, in dessen Reihenfolge ---------- */
const BF=[
  /* Krähennest      */{riss:'kreis',hof:9,land:'huegel',W:38,T:62,n:8,rund:.05,turm:{h:1,hv:4,dach:1},art:'quad',H:34,huegel:2.5},
  /* Holzfällerwacht */{riss:'tropfen',hof:3.5,land:'bach',W:38,T:58,n:7,rund:.05,turm:{h:1,hv:2,dach:.8},art:'quad',H:24},
  /* Moorburg        */{riss:'sichel',hof:4,land:'moor',W:46,T:70,n:9,rund:.14,turm:{r:5,h:4,dach:.3},art:'rund',n_:10,H:40},
  /* Seewacht        */{riss:'kreis',hof:3.5,land:'see',W:44,T:72,n:9,rund:.16,turm:{r:5,h:5,dach:.8,spitz:10},art:'gruppe',n_:10,H:46},
  /* Klippenfeste    */{riss:'spitz',hof:19,land:'klippe',W:46,T:80,rund:.08,turm:{r:5,h:5,hv:6,dach:.4},art:'quad',H:44},
  /* Wellenbrecher   */{riss:'stern',hof:5,land:'riff',W:52,T:82,rund:0,kurz:17,turm:{r:4.6,h:4,dach:.35},art:'rund',n_:12,H:62},
  /* Rotenfels       */{riss:'oval',hof:18,land:'terrassen',W:54,T:80,rund:.13,turm:{r:5.6,h:5,dach:.4},art:'palas',H:46},
  /* Sparrenberg     */{riss:'schiff',hof:11,land:'huegel',W:54,T:100,rund:.09,turm:{r:5,h:6,hv:7,dach:.7},art:'zwilling',n_:11,H:60,huegel:3},
  /* Eisenschmiede   */{riss:'tropfen',hof:5,land:'schlucht',W:62,T:96,rund:.08,turm:{r:6.2,v:1,h:5,hv:2,dach:.15},art:'quad',H:56},
  /* Rabenstein      */{riss:'spitz',hof:24,land:'nadel',W:62,T:100,rund:.06,turm:{r:4.8,h:9,hv:9,dach:1,spitz:12},art:'gruppe',n_:12,H:82,huegel:3},
  /* Aschenturm      */{riss:'kreis',hof:5,land:'krater',W:60,T:94,rund:.17,turm:{r:5.4,h:4,dach:.2},art:'rund',n_:16,H:104},
  /* Panzerwerk Süd  */{riss:'stern',hof:4,land:'wall',W:78,T:112,rund:0,turm:{r:6.6,v:.8,h:3.5,hv:1.5,dach:0},art:'quad',H:60},
  /* Nachtfels       */{riss:'sichel',hof:17,land:'gipfel',W:72,T:108,rund:.1,turm:{r:5.4,h:8,hv:8,dach:.9,spitz:12},art:'gruppe',n_:15,H:92,huegel:4},
  /* Kaiserpfalz     */{riss:'oval',hof:9,land:'terrassen',W:100,T:146,n:13,rund:.12,kern:1,turm:{r:6,h:7,hv:5,dach:.75,spitz:11}},
  /* Glutposten      */{riss:'schief',hof:5,land:'krater',W:62,T:94,rund:.05,turm:{r:5,h:5,hv:6,dach:.6}},
  /* Kuppelfeste     */{riss:'kreis',hof:3.5,land:'see',W:74,T:112,rund:.17,turm:{r:5.6,h:5,dach:.4}},
  /* Titanenwall     */{riss:'tropfen',hof:5,land:'schlucht',W:78,T:112,rund:.06,turm:{r:6.4,h:6,hv:8,dach:.7,spitz:12}},
  /* Orbitalfeste    */{riss:'kreis',hof:4,land:'nadel',W:98,T:144,n:13,rund:.16,kern:1,turm:{r:5.6,h:7,dach:.7}},
  /* Möwenhorst      */{riss:'birne',hof:4.5,land:'see',W:38,T:58,n:8,rund:.05,turm:{h:1,hv:3,dach:.7},art:'quad',H:26},
  /* Lerchenfels     */{riss:'schief',hof:15,land:'fels',W:44,T:74,rund:.1,turm:{r:4.8,h:5,hv:5,dach:.6},art:'rund',n_:10,H:48},
  /* Salzwacht       */{riss:'oval',hof:4,land:'salz',W:48,T:66,rund:.05,turm:{r:5.4,h:4,dach:.1},art:'palas',H:34},
  /* Felsenriff      */{riss:'spitz',hof:8,land:'riff',W:46,T:76,rund:.12,turm:{r:4.6,h:6,hv:6,dach:.8},art:'rund',n_:9,H:54},
  /* Ziegenstein     */{riss:'sichel',hof:16,land:'gipfel',W:54,T:84,rund:.09,turm:{r:5,h:5,hv:5,dach:.5},art:'quad',H:48,huegel:2.5},
  /* Schlackenturm   */{riss:'schief',hof:15,land:'nadel',W:50,T:78,rund:.04,turm:{r:4.4,h:7,hv:9,dach:.5,spitz:11},art:'rund',n_:11,H:84},
  /* Kastanienburg   */{riss:'birne',hof:9,land:'huegel',W:62,T:96,rund:.15,turm:{r:5.8,h:5,dach:.9,spitz:8},art:'palas',H:54,huegel:2.5},
  /* Grauburg        */{riss:'acht',hof:3.5,land:'see',W:64,T:104,rund:.13,turm:{r:5.4,h:6,dach:.4},art:'zwilling',n_:12,H:66},
  /* Honigfels       */{riss:'acht',hof:18,land:'terrassen',W:74,T:112,rund:.12,turm:{r:5.8,h:7,dach:.85,spitz:9},art:'gruppe',n_:14,H:78},
  /* Eiszahn         */{riss:'spitz',hof:22,land:'nadel',W:76,T:114,rund:.05,turm:{r:4.8,h:10,hv:10,dach:1,spitz:14},art:'gruppe',n_:13,H:100},
  /* Gletscherwacht  */{riss:'schiff',hof:10,land:'schlucht',W:78,T:118,rund:.09,turm:{r:6,h:6,dach:.5},art:'quad',H:84,huegel:4},
  /* Sturmkrone      */{riss:'stern',hof:12,land:'gipfel',W:98,T:142,n:15,rund:0,kern:1,turm:{r:5.4,h:10,hv:8,dach:1,spitz:13}},
  /* Kabelfeste      */{riss:'schiff',hof:14,land:'fels',W:60,T:96,rund:.08,turm:{r:5,h:6,hv:6,dach:.5}},
  /* Neonwall        */{riss:'stern',hof:4,land:'krater',W:78,T:114,rund:0,turm:{r:5.8,h:6,hv:6,dach:.6,spitz:11}}];
const FORMC=new Map(),formBau=(k,o)=>{let f=FORMC.get(k);if(f)return f;let V=riss(o);for(let q=1;!V&&q<6;q++)V=riss({...o,saat:o.saat+q*50,riss:q>3?'oval':o.riss,W:o.W*(1-q*.02)});f=formAus(V,o);FORMC.set(k,f);return f};
function burgForm(i,st,z){const o=BF[i%BF.length],B=BERGM[Math.min(5,st)-1],f=formBau('b'+i,{...o,saat:i+1});if(!f.berg){if(o.kern){f.kern=1;f.berg={x:-9.5,z:95,n:15,H:92,art:'quad',h:8,r0:0,r1:0};f.bz=69}else{const r=srand(i*31+9);bergAus(f,{n:z?15:o.n_||B.n,H:o.H||B.H,art:z?'quad':o.art,huegel:z?0:o.huegel||0,z:o.T*.66,x:o.kreis?0:(r()-.5)*o.W*.34})}}return f}
/* Städte: rund gewachsen, jede auf anderem Grund */
function stadtForm(i,j){const e=q=>eck(i,j,q),R_=['kreis','oval','birne','tropfen','acht','sichel','schief'],L=['huegel','bach','see','terrassen','huegel','moor'],l=L[Math.floor(e(66)*6)],h={huegel:7,bach:4,see:3.5,terrassen:10,moor:4}[l],W=70+e(62)*16,T=104+e(63)*20,f=formBau('s'+i+','+j,{riss:R_[Math.floor(e(60)*7)],hof:Math.round(h*2)/2,land:l,W,T,rund:.13,saat:500+i*29+j,turm:{r:5,h:4,hv:5,dach:.75,spitz:8}});
  if(!f.berg)bergAus(f,{n:11,H:52,art:['quad','rund','palas','gruppe'][Math.floor(e(64)*4)],huegel:0,z:T*.66,x:(e(65)-.5)*W*.4});return f}
/* Die eigene Burg wächst mit jeder Stufe. Jeder Ring umschließt den alten, eckigen: gebaute Häuser bleiben, wo sie sind */
const EIGENV=[
  [[39,-17],[49,14],[41,47],[14,60],[-16,58],[-43,45],[-48,12],[-39,-16]],
  [[46,-17],[58,14],[52,50],[30,72],[0,78],[-29,73],[-52,48],[-57,15],[-47,-18]],
  [[46,-18],[66,2],[76,34],[69,72],[42,88],[4,93],[-34,88],[-67,73],[-75,37],[-67,4],[-46,-18]],
  [[45,-18],[73,-7],[89,22],[93,58],[82,93],[50,110],[13,116],[-24,114],[-57,107],[-85,88],[-91,52],[-88,19],[-74,-6],[-46,-18]],
  [[50,-19],[82,-7],[105,18],[111,52],[105,87],[82,112],[50,130],[14,139],[-22,138],[-56,128],[-86,110],[-105,84],[-110,50],[-105,17],[-83,-7],[-51,-19]],0,
  [[50,-20],[84,-10],[110,14],[118,50],[115,90],[96,121],[60,142],[20,151],[-20,151],[-60,142],[-97,120],[-115,88],[-118,49],[-110,13],[-85,-10],[-51,-20]],0];
function eigenForm(st){const k='e'+st,i=EIGENV[st-1]?st-1:st-2,E=EIGEN[st-1],W=Math.max(...E.map(p=>p[0]));let f=FORMC.get(k);if(f)return f;const V=[[-12,-12],[12,-12],...EIGENV[i]];f=formAus(V,{saat:40+i,hof:3,rund:.07,turm:{r:5.4,v:1,h:6,hv:3,dach:.55,spitz:9}});f.eigen=1;const n=BERGM[Math.min(5,st)-1].n;f.berg={x:0,z:26,n,H:0,art:'eigen',h:0,r0:9,r1:9};f.bz=26-(st>5?15:n)/2-8;FORMC.set(k,f);return f}
/* Der eigene Bergfried steht, wo der Spieler ihn hingesetzt hat (D.bp). Straße und Banner bleiben am alten Platz */
function eigenBurg(){const f=eigenForm(D.burg),p=D.bp||{x:0,z:26,r:0};f.berg.x=p.x;f.berg.z=p.z;f.berg.r=p.r||0;return f}

/* ---------- Gelände um die Burg ----------
   d = Meter vor der Mauer, innen negativ. Vor dem Tor bleibt ein Feld für die Schlacht, das als Rampe zum Tor steigt. */
const strasseH=(hof,x,z)=>{const t=1-(1-sstep(-64,-172,z))*(1-sstep(44,165,Math.abs(x)))*(1-sstep(-20,142,z));return lerp(hof-.7,2.2,t)};
const treppig=(v,n,a=.5,b=.8)=>{const q=clamp(v,0,.9999)*n,f=Math.floor(q);return(f+sstep(a,b,q-f))/n};
function nadeln(s,wx,wz,h,gr,k){const G=19,a=Math.floor(wx/G),b=Math.floor(wz/G),e=hsh(a,b,71);if(e>gr)return h;const x=(a+.5)*G+(hsh(a,b,72)-.5)*9,z=(b+.5)*G+(hsh(a,b,73)-.5)*9,r=3.4+hsh(a,b,74)*2.4,d=Math.hypot(wx-x,wz-z)+(n2(wx/3,wz/3)-.5)*1.6;return d>r+1?h:h+k*(9+hsh(a,b,75)*19)*sstep(r,r*.25,d)}
function burgLand(s,x,z,d,wx,wz,na,nb,tief){const g=s.ring,f=g.f,hof=g.hof,dn=d+na*9+nb*2;
  const fels=u=>lerp(hof,u,treppig((dn-5)/27,3))+nb*.7*sstep(6,14,d),huegel=(w=60)=>lerp(hof,tief+na*2,sstep(4,w+na*24,d)),see=u=>dn<17?lerp(hof,-1.8,sstep(5,14,dn)):lerp(-1.8,u,sstep(48+na*22,64+na*22,d));
  switch(f.land){
    case'huegel':return huegel();
    case'fels':return fels(tief);
    case'terrassen':return lerp(hof,tief,treppig((d-5+na*15+nb)/62,Math.max(2,Math.round((hof-2)/3.8)),.74,.9));
    case'see':{const h=see(tief),i=n2(wx/23+7,wz/23+2);return d>20&&i>.76?Math.max(h,lerp(-1.8,2.2,sstep(.76,.84,i))):h}
    case'riff':return nadeln(s,wx,wz,see(tief),d>13&&d<95?.5:0,.75*sstep(13,22,d));
    case'bach':{const h=huegel(40),l=z*.55+x*(f.saat&1?1:-1)*.85-40+na*30,k=sstep(11,5,Math.abs(l))*sstep(9,16,d);return lerp(h,-1.3,k)}
    case'moor':{const h=lerp(hof,Math.max(.9,tief*.75),sstep(4,24,d)),p=n2(wx/19+3,wz/19+8);return lerp(h,-1.3,sstep(.5,.4,p)*sstep(9,17,d))}
    case'salz':{/* Salzgärten: rechteckige Becken mit Dämmen */const h=lerp(hof,1.4,sstep(4,16,d)),a=((wx+na*4)%17+17)%17,b=((wz+na*4)%13+13)%13,k=Math.min(a,17-a,b,13-b);return lerp(h,-.7,sstep(1.6,2.8,k)*sstep(13,17,d)*sstep(100,86,d))}
    case'klippe':{const l=Math.hypot(x,z-40)||1,k=sstep(-.25,.25,(x*f.zx+(z-40)*f.zz)/l+na*.2);return lerp(huegel(70),fels(-1.8),k)}
    case'gipfel':{const m=Math.hypot((x-f.zx*62)/92,(z-118)/72),r=1-Math.abs(n2(wx/27+4,wz/27+1)*2-1),H=52*Math.max(0,1-m)**.85*(.62+.55*r)*sstep(7,19,dn);return Math.max(fels(tief),tief+treppig(H/52,13,.45,.75)*52)}
    case'schlucht':{const l=Math.abs(x)/(Math.hypot(x,z-55)||1),H=30*sstep(13,27,dn)*sstep(112,66,d)*sstep(-74,-22,z)*sstep(.2,.55,l)*(.72+.5*n2(wx/31,wz/31));return lerp(hof,tief,sstep(4,13,d))+treppig(H/32,8,.4,.75)*32}
    case'krater':{const H=25*Math.exp(-(((d-47-na*15)/14)**2))*sstep(-66,-14,z)*(.7+.55*n2(wx/15,wz/15));return lerp(lerp(hof,-1.6,sstep(8,17,d+na*5)*sstep(-34,-6,z)),tief,sstep(26,38,d))+treppig(H/30,8,.35,.75)*30}
    case'wall':{/* Erdwälle und Trockengräben in Sternform */const h=lerp(hof,2.2,sstep(4,10,d));return h+5.2*sstep(22,28,d)*sstep(40,33,d)-1.4*sstep(12,15,d)*sstep(22,19,d)+3*sstep(46,51,d)*sstep(60,54,d)}
    case'nadel':return nadeln(s,wx,wz,fels(tief),d>14&&d<100?.42:0,sstep(14,24,d))}
  return huegel()}
function burgF(s,x,z,h0){const g=s.ring,f=g.f,hof=g.hof,m=Math.max(Math.abs(x),Math.abs(z)),rand=sstep(150,196,m),wx=s.i*SG+x,wz=s.j*SG+z,w=wegeD(s,x,z);let hr=h0;if(rand>0&&w<12)hr=lerp(Math.max(1.4,rohH(wx,wz,1)),h0,sstep(2.6,12,w));if(rand>=1)return hr;
  const na=(fbm2(wx/46+3,wz/46+8,3)-.44)*2,nb=(n2(wx/9+5,wz/9)-.5)*2,tief=Math.max(1,2.1+(fbm2(wx/85+40,wz/85+9,3)-.44)*7+nb*.4),d=ringD(g.R,x,z),st=strasseH(hof,x,z);
  let h;if(d>-.5){h=burgLand(s,x,z,d,wx,wz,na,nb,tief);const vf=sstep(104,66,Math.abs(x)+na*12)*sstep(-4,-27,z+na*5);h=lerp(h,st+na*.6+nb*.2,vf);if(w<14)h=lerp(st,h,sstep(3.4,14,w));h=lerp(h,hr,rand);
    h=lerp(hof-.5,h,Math.max(sstep(6,20,Math.abs(x-wegX(z))),sstep(-50,-75,z)));if(d<9)h=lerp(hof,h,sstep(4,9,d));
    if(g.graben&&d<18.5){const t=hof<4.1?-1.35:hof-4.4,q=sstep(18.5,13,d)*sstep(4.2,9.5,d);h=Math.min(h,lerp(h,t,q));if(d<9.5)h=Math.min(h,lerp(hof,t,sstep(4.2,9.5,d)))}
    return h}
  if(g.kern){const k=Math.hypot(x,z-84)+Math.max(0,Math.abs(x)-24)*.2;h=hof;if(k<43)h=lerp(hof+8,hof,sstep(33,42.5,k+nb*.5));if(z>18&&z<84&&Math.abs(x)<9.5){const q=clamp((z-22)/29,0,1);h=lerp(lerp(hof,hof+8,q),h,sstep(4.6,9.3,Math.abs(x)))}return h}
  const b=f.berg;if(b&&b.h){const r=Math.hypot(x-b.x,z-b.z)+nb*.35;h=lerp(hof+b.h,hof,sstep(b.r0,b.r1,r));const l=b.h*2.3,q=clamp((z-(b.z-b.r0+1-l))/l,0,1);if(z<b.z&&Math.abs(x-b.x)<5.5)h=lerp(Math.max(h,lerp(hof,hof+b.h,q)),h,sstep(2.6,5.4,Math.abs(x-b.x)));return h}
  return hof}
/* Feld vor dem Tor: hier wächst nichts */
const vorfeld=(x,z)=>Math.abs(x)<62&&z<-8&&z>-165;

/* ---------- Haupttürme ---------- */
function hauptturm(P){const b=P.f.berg,y=HOF+b.h,z=b.z,x=b.x,n=b.n,H=b.H;if(b.art==='eigen'){const g0=GARN.length,B=baueG('burg',x,z,(b.r||0)*Math.PI/2,P.st);for(const g of GARN.slice(g0))g.turm=B;return B}
  if(P.z){const B=bergfriedZ(x,z,{st:P.z,y});return B}
  const als=t=>{t.art='bergfried';return t},rt=(X,Z,r,h,d,m=0)=>rundturm(X,Z,{r,h:halb(h),w:99,t:r>5?2:1.2,y,dach:d,f:FA.kern,fahne:m,gn:d?0:4});
  if(b.art==='rund'){const B=als(rt(x,z,n*.6,H*.44,H>70?13:10,1));rundturm(x+n*.6-.5,z+n*.42,{r:2.5,h:halb(H*.52),w:99,t:.8,y,dach:5,f:FA.kern,fahne:0,gn:0});return B}
  if(b.art==='gruppe'){const B=als(rt(x,z,n*.46,H*.5,13,1)),q=n*.46+1.6;for(const[a,h,d]of[[.7,.34,8],[2.6,.42,9],[4.5,.27,7],[5.6,.36,8]])rt(x+Math.sin(a)*q,z+Math.cos(a)*q,2.9,H*h,d);return B}
  if(b.art==='zwilling'){const B=als(rt(x-8,z,n*.44,H*.5,11,1));rt(x+8,z+1,n*.38,H*.38,9,1);haus(x,z+.5,0,{L:9,W:8,nf:3,tint:'#e9dcc0',df:[FA.schiefer,FA.schieferD]}).burg=true;return B}
  if(b.art==='palas'){const B=bergfried(x-7,z,{n:Math.min(n,11),H,y}),r=P.f.saat%2?.3:-.25;FORM=drehForm(x+6,z+2,Math.PI/2+r);haus(x+6,z+2,Math.PI/2+r,{L:18,W:10,nf:3,tint:'#efe0c0',df:[FA.schiefer,FA.schieferD]}).burg=true;return B}
  return bergfried(x,z,{n,H,y})}

/* ---------- Bauaufträge: Türme, Mauerzüge, Treppen ---------- */
function formJobs(P){const f=P.f,V=f.V,N=V.length,Mw=MAUERN[P.m-1],holz=Mw.holz,Z=!!Mw.z,J=JOB,mauer=Z?mauerZ:mauer_,rundturm=Z?rundturmZ:rundturm_,G=V.map((p,i)=>zug_(p,V[(i+1)%N],f.B[i]));
  const ri=(i,j)=>{/* Richtung vom Turm i in die Mauer zu j */const v=j===(i+1)%N,g=v?G[i]:G[j],a=g.at(v?0:g.L),b=g.at(v?6:g.L-6),l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l;return Math.abs(x)<.03?[0,Math.sign(z)]:Math.abs(z)<.03?[Math.sign(x),0]:[x,z]};
  V.forEach((p,i)=>{const a=(i+N-1)%N,c=(i+1)%N,off=[];if(i!==1)off.push(ri(i,a));if(i!==0)off.push(ri(i,c));const vorn=i<2,front=vorn||i===2||i===N-1;
    J.push(()=>holz?holzturm(p.x,p.z,{r:vorn?4.2:3.6+p.r%1,h:MH+(vorn?2.5:Math.min(3.5,Math.max(0,p.h-2))),dach:!vorn&&!!p.dach,off,gn:vorn?5:3}):rundturm(p.x,p.z,{h:MH+p.h,r:p.r,dach:Mw.dach||P.st<3?p.dach:0,off,ban:front?[[0,-1]]:null,nf:Z&&i&2?NE.p:undefined}))});
  J.push(Z?torhausZ:holz?torhausH:torhaus,()=>{TOR=(Z?torZ:tor)(0,-11.5,HOF,5,4.5,(holz?5:12)*Mw.hp,holz?0:1)});if(RB.graben)J.push(Z?brueckeZ:bruecke);
  for(let i=1;i<N;i++){const g=G[i],p=V[i],c=V[(i+1)%N],vorn=i===1||i===N-1,ra=holz?4.4:p.r-1,rc=holz?4.4:c.r-1,k=g.b&&g.L>30?2:1;
    for(let q=0;q<k;q++){const e=lerp(ra,g.L-rc,q/k),s=lerp(ra,g.L-rc,(q+1)/k),S_=g.stueck(e,s);J.push(()=>mauer(S_.a,S_.c,{...S_.o,holz,ban:vorn&&!holz&&g.L>24?(Z?[-8,8]:[0]):null}))}
    const n=Math.floor(g.L/(vorn?3:8));for(let q=0;q<n;q++){const m=(q+.5)/n*g.L;if(m<ra+2.4||m>g.L-rc-2.4)continue;const[x,z,nx,nz]=g.at(m);GARN.push({x:x+nx*.7,y:HOF+MH,z:z+nz*.7,h:Math.atan2(nx,nz),typ:Z?(q%4===1?'sniper':'soldat'):'bogen',m:1,vorn})}
    /* Treppe an der Innenseite */const r=vorn&&i>1?-1:1,m0=r>0?ra+2.6:g.L-rc-2.6;if(g.L>=MH+ra+rc+3&&(vorn||i%2===0||N<9)){const A=g.at(m0),B=g.at(m0+r*MH),o=MDI/2+1,ax=A[0]-A[2]*o,az=A[1]-A[3]*o,bx=B[0]-B[2]*o,bz=B[1]-B[3]*o;J.push(()=>(Z?treppeZ:treppe)(ax,az,Math.atan2(-(bz-az),bx-ax),MH,HOF))}}
  if(KERN.an)kernburg(P.z);else J.push(()=>{BERG=hauptturm(P)});
  J.push(()=>FEUER.push([-4.4,0,-20,.55],[4.4,0,-20,.55],[-4.4,HOF+.8,-1,.6],[4.4,HOF+.8,-1,.6],[-3.4,HOF+.8,BANNER.z+4,.5],[3.4,HOF+.8,BANNER.z+4,.5]))}

/* ---------- Schmuck: Bäume im Hof, Felsbrocken am Fuß der Mauer ---------- */
function hofbaum(x,z,art,q){const N=LAUBE[art]||[0x3a3238,0x2c262c,0x3a3238,0x2c262c],h=5+(q*4|0),b=new Bld(x,z,0,undefined,[-6,5,-2,h+9,-6,5]);b.zaun=true;b.box(-1,0,-2,h+2,-1,0,M.BALKEN,RINDE[0],1);if(LAUBE[art])b.box(-6,5,h-1,h+9,-6,5,M.TUCH,(X,y,Z)=>N[hsh(X>>1,y>>1,Z>>1)*4|0],2,(X,y,Z)=>Math.hypot((X+.5)*.95,y-h-3.5,(Z+.5)*.95)<4.6+hsh(X>>1,y>>1,Z>>1)*1.5);b.bau({cl:[6,5,6],hpa:.5,vol:.05})}
function* burgSchmuck(s,P){const f=P.f,r=srand(P.saat*3+11),B=BIOM[s.bio];if(!P.z)for(let i=0,n=0;i<60&&n<(P.stadt?7:2+P.st);i++){const x=Math.round((r()-.5)*2*RB.x),z=Math.round(r()*RB.z);if(burgD(x,z)>-6||passt({t:'baum',x,z,r:0}))continue;hofbaum(x,z,B.baum[0],r());GEB.push({t:'baum',l:1,x,z,r:0,bl:[],d:{t:'baum',x,z,r:0,l:1}});n++;yield}
  if(['fels','nadel','gipfel','klippe','riff','schlucht','krater'].includes(f.land))for(let i=0,n=0;i<50&&n<7;i++){const a=r()*TAU,x=Math.sin(a)*(RB.x+16),z=RB.z/2+Math.cos(a)*(RB.z/2+22),d=burgD(x,z);if(d<9||d>40||vorfeld(x,z)||wegeD(s,x,z)<8||groundH(x,z)<.2)continue;monolithRoh(x,z,1.4+r()*2.6,i);n++;yield}}
