/* ========== Weltplan: 28 × 28 Sektoren zu 400 m, Küste, Regionen, Straßen, Flüsse, Orte ==========
   Alles ist aus festen Zufallszahlen gerechnet, jeder Punkt der Welt lässt sich einzeln abfragen. */
const SG=400,WN=40,WMAX=(WN-.5)*SG;
/* Anker: Sektor, in dessen Mitte der Nullpunkt liegt. feld = draußen in der Welt, gruft = im Dungeon */
const OW={i:11,j:10,feld:false,gruft:null,da:null,bau:null,sieg:null,tag:.36,reist:false};
const HEIM=[11,10];
const BIOM={
  wiese:{n:'Sonnenwiesen',b:3.4,a:9,g:4,t:0,c:0x78b048,gr:1,wa:.12,baum:['bro',.78,'con'],fog:0xa9dcff,fd:1},
  moor:{n:'Nebelmoor',b:1.5,a:4.5,g:0,t:0,c:0x687c40,gr:1,wa:.2,baum:['moor',.68,'tot'],fog:0xb4c4b0,fd:2.1,teich:1},
  kueste:{n:'Seewind-Küste',b:3,a:8,g:3,t:0,c:0x9cb85a,gr:.8,wa:.02,baum:['kueste',.6,'kiefer'],fog:0xb8e4ff,fd:.85},
  rot:{n:'Rotland',b:6,a:15,g:16,t:.85,c:0xc08450,gr:.12,wa:-.06,baum:['blut',.45,'kaktus'],fog:0xffd0a4,fd:1.1},
  asche:{n:'Aschelande',b:6,a:15,g:20,t:.25,c:0x5e5a66,gr:.1,wa:.04,baum:['tot',.96,'moor'],fog:0x9a90a4,fd:1.8},
  schnee:{n:'Frostgipfel',b:9,a:18,g:42,t:0,c:0xe2ecf6,gr:0,wa:.1,baum:['schnee',.97,'tot'],fog:0xdcecfa,fd:1.5},
  herbst:{n:'Goldwald',b:4.5,a:11,g:8,t:0,c:0xb89a40,gr:.9,wa:.24,baum:['herbst',.85,'con'],fog:0xffe2b0,fd:1.2},
  oed:{n:'Glutöde',b:5,a:12,g:22,t:.45,c:0x54486e,gr:.05,wa:.0,baum:['kristall',.7,'tot'],fog:0xb48ad0,fd:1.4}};
const BIOK=Object.keys(BIOM),BIOZ=[["wiese",11.64,10.21],["wiese",15.36,10.21],["wiese",16.36,12.5],["wiese",12.36,11.64],["moor",11.5,14.07],["moor",9.79,14.93],["moor",10.79,16.93],["kueste",24.36,11.64],["kueste",27.93,13.93],["kueste",21.07,10.07],["kueste",29.5,10.07],["kueste",8.5,9.79],["rot",18.07,19.64],["rot",13.64,19.64],["rot",10.21,19.64],["rot",21.07,17.21],["asche",11.64,26.5],["asche",18.07,24.07],["asche",24.36,22.93],["asche",13.64,25.79],["schnee",27.93,30.36],["schnee",30.64,25.79],["schnee",23.64,33.5],["schnee",31.79,34.36],["herbst",18.07,30.36],["herbst",18.64,35.21],["herbst",31.79,18.36],["herbst",28.79,19.64],["oed",7.93,34.36],["oed",11.64,34.36],["oed",10.21,30.36],["oed",7.93,26.5],["oed",14.79,31.5],["wiese",17.36,8.07],["wiese",8.07,8.79],["kueste",19.64,3.93],["kueste",3.64,13.93],["kueste",6.21,17.64],["kueste",4.5,5.93],["kueste",30.21,6.64],["herbst",34.5,14.5],["moor",5.21,23.79]];
/* Umriss der Küste. LAND: Landmassen und Inseln in Sektoren [Mitte i, Mitte j, Radius i, Radius j], SEEN schneidet Buchten und Seen heraus.
   Rauschen in vier Größen macht daraus Halbinseln, Landzungen und zerfranste Ufer. */
const LAND=[[11.64,10.21,5.25,4.23],[17.93,11.36,4.37,4.37],[23.64,10.21,3.79,2.77],[28.79,7.64,3.21,1.89],[32.79,5.36,1.6,1.89],[13.64,17.36,3.93,3.93],[19.64,19.07,5.39,3.79],[26.5,17.64,4.23,2.62],[31.93,19.64,2.77,2.04],[35.36,22.21,1.6,2.33],[11.64,24.79,3.93,3.5],[18.21,26.21,4.23,4.37],[24.5,27.36,4.23,3.5],[29.93,29.64,2.48,2.48],[15.07,32.5,3.21,2.33],[10.79,35.36,1.46,2.04],[22.5,33.36,2.33,2.19],[6.5,29.07,2.19,2.48],[4.5,24.5,1.31,1.75],[6.21,17.64,1.46,1.17],[3.64,13.93,1.31,1.6],[34.79,13.64,1.75,1.31],[33.64,34.21,1.6,1.46],[6.21,5.93,1.31,1.6],[19.64,3.93,2.19,1.31],[4.21,35.07,1.31,1.17],[36.5,28.21,1.02,1.17],[27.93,35.93,1.31,0.87],[31,20.5,1.5,1.3],[20,33.8,2.2,1.6],[34.5,13.5,1.4,1.9],[9.5,29.5,1.6,1.3]];
const SEEN=[[21.07,14.93,2.29,1.0],[26.5,13.93,3.14,1.29],[9.36,20.5,2.43,1.29],[23.07,23.07,1.43,1.43],[28.5,23.64,2.14,1.43],[16.21,22.07,1.29,0.71],[27.36,32.5,1.43,2.0],[18.36,30.21,0.71,1.29],[15.5,13.36,0.71,0.86],[27.64,10.79,1.0,0.71],[19.07,35.07,1.0,1.43],[9.64,27.21,0.86,1.14],[7.93,12.21,1.0,1.14]];
function kfRoh(i,j){const x=i+(fbm2(i/3.1+13,j/3.1+51,3)-.44)*3.4,y=j+(fbm2(i/3.1+77,j/3.1+29,3)-.44)*3.4,el=([a,b,p,q])=>(1-Math.sqrt(((x-a)/p)**2+((y-b)/q)**2))*(p+q)*.5;let s=0;for(const l of LAND)s+=Math.exp(2.4*el(l));let f=Math.log(s)/2.4+.22;
 f+=(fbm2(i/1.4+5,j/1.4+90,3)-.44)*2.3+(fbm2(i/.42+31,j/.42+17,2)-.38)*.55;for(const l of SEEN)f=Math.min(f,-el(l)*1.1+(n2(i*3+7,j*3)-.5)*.25);const r=Math.min(i+.5,j+.5,WN-.5-i,WN-.5-j)-.35;return Math.min(f,r)*SG}
/* Gitter der Regionen, alle 40 m ein Punkt, dazwischen wird gemischt. KF = Meter bis zum Ufer, im Wasser negativ */
const BN=WN*10+1,KF=new Float32Array(BN*BN),BG={b:new Float32Array(BN*BN),a:new Float32Array(BN*BN),g:new Float32Array(BN*BN),t:new Float32Array(BN*BN),te:new Float32Array(BN*BN),wa:new Float32Array(BN*BN),fd:new Float32Array(BN*BN),fr:new Float32Array(BN*BN*3),k:new Uint8Array(BN*BN)};
{const D=new Uint8Array(BN*BN*4);for(let j=0;j<BN;j++)for(let i=0;i<BN;i++){const q=j*BN+i,x=i/10-.5+(fbm2(i/17+3,j/17+8,3)-.44)*4.2,z=j/10-.5+(fbm2(i/17+40,j/17+22,3)-.44)*4.2,W={};KF[q]=kfRoh(i/10-.5,j/10-.5);let s=0;for(const[k,a,c]of BIOZ){const w=Math.exp(-((x-a)**2+(z-c)**2)*.8)+1e-30;W[k]=(W[k]||0)+w;s+=w}let r=0,g=0,b=0,gr=0,best=0;
   for(const k in W){const B=BIOM[k],w=W[k]/s;for(const p of['b','a','g','t','wa','fd'])BG[p][q]+=B[p]*w;BG.te[q]+=(B.teich||0)*w;r+=(B.c>>16)*w;g+=(B.c>>8&255)*w;b+=(B.c&255)*w;gr+=B.gr*w;BG.fr[q*3]+=(B.fog>>16)/255*w;BG.fr[q*3+1]+=(B.fog>>8&255)/255*w;BG.fr[q*3+2]+=(B.fog&255)/255*w;if(W[k]>best){best=W[k];BG.k[q]=BIOK.indexOf(k)}}
   D.set([r,g,b,gr*255],q*4)}
 const t=new THREE.DataTexture(D,BN,BN,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;U.tBio.value=t;BG.D=D}
/* Mischen im Gitter: setzt bI, bJ, bU, bV */
let bQ=0,bU=0,bV=0;const bioAn=(wx,wz)=>{const u=clamp((wx+200)/40,0,BN-1.001),v=clamp((wz+200)/40,0,BN-1.001),i=u|0,j=v|0;bQ=j*BN+i;bU=u-i;bV=v-j},bioV=A=>(A[bQ]*(1-bU)+A[bQ+1]*bU)*(1-bV)+(A[bQ+BN]*(1-bU)+A[bQ+BN+1]*bU)*bV;
const bioK=(wx,wz)=>BIOK[BG.k[Math.round(clamp((wz+200)/40,0,BN-1))*BN+Math.round(clamp((wx+200)/40,0,BN-1))]];

/* ---------- Karte der Orte: Zeile 0 ist der Norden (j = 27) ----------
   B Burg, H Heimat, S Stadt, D Dorf, G Gruft, R Ruine, L Räuberlager, T Heldenturm, K Steinkreis, M Mine, A Arena, W Wildnis, Z Drachenhort, O offenes Land, . Meer */
/* KARTE, WEGE, NAMEN, BURGEN, VERSTE, NESTER kommen aus welt-karte.js */
const kartT=(i,j)=>i<0||j<0||i>=WN||j>=WN?'.':KARTE[WN-1-j][i],strN=(i,j)=>(strasse(i,j,0)||strasse(i,j,1)||strasse(i-1,j,1)||strasse(i,j-1,0));
/* Wie viele Gegenden man betreten kann */
let landN_=0;const landN=()=>{if(!landN_)for(let j=0;j<WN;j++)for(let i=0;i<WN;i++){const t=kartT(i,j);if(t==='.')continue;if(t!=='O'||strN(i,j))landN_++;else{const[x,z]=landPunkt(i,j);if(kfAn(i*SG+x,j*SG+z)>30)landN_++}}return landN_};
/* Stärke eines Sektors: folgt den nächsten Burgen, rund um die Heimat bleibt es leicht */
const BURGI=[0,3,6,9,12,16,20,27],fzS=q=>BURGI[q];
/* Je weiter weg von der Zuflucht, desto stärker */
const sekSt=(i,j)=>{const h=Math.hypot(i-HEIM[0],j-HEIM[1]);return clamp((h-1)*.62,0,17)};
const eck=(a,b,c)=>hsh(a*7+3,b*13+5,c*29+11);     // fester Zufall 0..1
/* Straßen queren die Sektorgrenzen an festen Punkten: ns = Grenze zwischen (i,j) und (i,j+1), we = zwischen (i,j) und (i+1,j) */
const mitRing=(i,j)=>'BF'.includes(kartT(i,j)),strasse=(i,j,a)=>i>=0&&j>=0&&i<WN&&j<WN&&(+WEGE[WN-1-j][i]>>a&1)===1;
/* Meter bis zum Ufer an einem Punkt der Welt */
const kfAn=(wx,wz)=>{bioAn(wx,wz);return bioV(KF)};
/* Neben Burgen liegt der Übergang fest, sonst sucht sich die Straße trockenes Land */
const quer=(i,j,a)=>{if(mitRing(i,j)||(a?mitRing(i+1,j):mitRing(i,j+1)))return a?-125+eck(i,j,9)*85:-55+eck(i,j,8)*110;let b=0,bs=-1e9;for(let q=-3;q<=3;q++){const e=q*42+(eck(i,j,30+q)-.5)*24,f=Math.min(60,a?kfAn(i*SG+200,j*SG+e):kfAn(i*SG+e,j*SG+200))+eck(i,j,20+q)*70;if(f>bs){bs=f;b=e}}return b};
/* Straßenstück von A nach B mit leichten Schwüngen */
function bieg(W,A,B,amp,sd){const dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1,n=l>150?4:l>70?3:2,s0=eck(sd,n,1)*TAU;let P=A;for(let q=1;q<=n;q++){const t=q/n,v=q===n?0:Math.sin(s0+t*4.4)*amp*Math.min(1,l/140),Q=[A[0]+dx*t-dz/l*v,A[1]+dz*t+dx/l*v];W.push([P,Q]);P=Q}}
/* Bester trockener Fleck für offenes Land */
function landPunkt(i,j){let b=[0,0],bs=-1e9;for(let q=0;q<30;q++){const x=(eck(i,j,40+q)-.5)*230,z=(eck(i,j,80+q)-.5)*230,f=Math.min(110,kfAn(i*SG+x,j*SG+z))-Math.hypot(x,z)*.12;if(f>bs){bs=f;b=[x,z]}}return b}

/* Abstand zu einer Ringmauer, innen negativ */
function ringD(R,x,z){let d=1e9,c=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const a=R[i],b=R[j];d=Math.min(d,segD(x,z,a,b));if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c?-d:d}
/* Grundriss eines Bauplans, ohne die laufende Burg anzufassen */
function ringVon(P){const f=P.f;return{R:f.R,x:f.x,z:f.z,graben:!!MAUERN[P.m-1].graben,kern:!!f.kern,bz:f.bz,hof:f.hof,f}}
/* Rohes Gelände ohne Orte */
function rohH(wx,wz,glatt){bioAn(wx,wz);const b=bioV(BG.b),a=bioV(BG.a),g=bioV(BG.g),n=fbm2(wx/85+40,wz/85+9,3)-.44;let h=b+n*a;if(g>.5)h+=g*sstep(.42,.74,fbm2(wx/190+80,wz/190+33,3));
  if(!glatt){const t=bioV(BG.t);if(t>.02){const q=h/3.5,f=Math.floor(q);h=lerp(h,(f+sstep(.62,.95,q-f))*3.5,t)}h+=(fbm2(wx/22+3,wz/22+70,2)-.36)*1.6}
  h=Math.max(h,.9);const te=bioV(BG.te);if(te>.25&&!glatt){const p=n2(wx/30+11,wz/30+4);h=lerp(h,-.7,sstep(.34,.26,p)*sstep(.25,.6,te))}
  return h}
const flussK=(wx,wz)=>sstep(.030,.011,Math.abs(fbm2(wx/620+7.3,wz/620+3.1,2)-.355));
const kuestK=(wx,wz)=>{const k=kfAn(wx,wz);return k>110?1:k<-60?0:sstep(4,54,k+(n2(wx/70+5,wz/70+61)-.5)*56+(n2(wx/17+9,wz/17+3)-.5)*14)};
const SEKC=new Map();
/* Wohin eine Klippe fällt: zum nächsten Wasser, aber nie zum Tor hin. zx sagt bei Bergen, ob sie links oder rechts stehen */
function klippenSeite(s){const f=s.ring.f;let b=1e9;for(let q=0;q<12;q++){const w=q/12*TAU,x=Math.sin(w),z=Math.cos(w);if(z<-.45)continue;const k=kfAn(s.i*SG+x*290,s.j*SG+z*290);if(k<b){b=k;f.zx=x;f.zz=z}}if(f.land==='gipfel'){const e=strasse(s.i,s.j,0)?-Math.sign(quer(s.i,s.j,0)||1):eck(s.i,s.j,77)<.5?-1:1;f.zx=e}}
/* Alles über einen Sektor: Art, Name, Straßen, ebene Flächen, Häuserliste für die Ferne */
function sektor(i,j){const k=i+','+j;let s=SEKC.get(k);if(s)return s;const t=kartT(i,j),r=srand(i*137+j*991+7);s={i,j,k,typ:t,r,wege:[],flach:[],hub:[],haus:[],n:'Meer',st:0};SEKC.set(k,s);if(t==='.')return s;
  s.bio=bioK(i*SG,j*SG);s.st=sekSt(i,j);let hx=(r()-.5)*150,hz=(r()-.5)*150-8;const roh=(x,z)=>Math.max(1.5,Math.round(rohH(i*SG+x,j*SG+z,1)*2)/2);if(t==='O'){const[x,z]=landPunkt(i,j);s.o={x,z};s.nab=[x,z];s.rad=0;s.n=kfAn(i*SG+x,j*SG+z)<12?strN(i,j)?'Damm':'Flaches Wasser':kfAn(i*SG+x,j*SG+z)<150?'Küste':BIOM[s.bio].n;[hx,hz]=s.nab}
  if(t==='O');else if(t==='B'||t==='F'){hx=wegX(-75);hz=-75;if(t==='H'){s.n=NAMEN[k];s.plan=()=>meinPlan()}else if(t==='B'){s.fz=BURGEN.findIndex(b=>b[0]===i&&b[1]===j);const F=FELDZUG[fzS(s.fz)];s.n=NAMEN[k]||F.n;s.haus_=F.h;const P=feindPlan(fzS(s.fz));s.plan=()=>P}
    else{s.n=NAMEN[k]||'Stadt';const zu=k===ZUKST,P={i:4,st:zu?4:3,m:zu?6:3,z:zu?1:0,ku:0,haus:'tuerkis',stein:['sand','weiss','rot','grau','dunkel'][Math.floor(eck(i,j,5)*5)],saat:900+i*31+j,mood:'nachmittag',name:s.n,f:stadtForm(i,j),stadt:1};s.plan=()=>P}
    s.ring=ringVon(s.plan());if(s.ring.f.land)klippenSeite(s)}
  else{const o=s.o={x:0,z:0};if(t==='S'){hx=(r()-.5)*36;hz=(r()-.5)*36}if(t==='H'){hx=0;hz=0}if('DSH'.includes(t)){o.x=hx;o.z=hz;s.n=NAMEN[k]||'Dorf'}
    else{const a=r()*TAU,l=62+r()*22;o.x=clamp(hx+Math.sin(a)*l,-120,120);o.z=clamp(hz+Math.cos(a)*l,-120,120);s.n=NAMEN[k]||'Wildnis'}
    if(t==='V'){s.held=VERSTO[k];s.geheim=1}if(t==='V')s.n='Geheimes Versteck';if(t==='N'){s.nest=NESTER[k];s.n={schleim:'Schleimgrube',wolf:'Werwolfbau',spinne:'Spinnennest',yeti:'Yetihöhle',krake:'Krakenbucht',wurm:'Wurmloch'}[s.nest]}if(t==='Y'){s.titan=TITORT[k];s.n='Absturzstelle'}if(t==='X'){s.anl=ANLAGE[k];s.n=ANLN[s.anl][0]}if(t==='S')s.R=96+Math.round(eck(i,j,61)*3)*10+(k==='13,10'?0:0);
    const R1={S:(s.R||0)+16,H:58,X:52,N:44,Y:32,V:17,D:54,L:27,R:30,T:22,K:24,M:28,A:34,W:20,Z:36,G:19}[t]||20;s.rad=R1;s.flach.push({x:o.x,z:o.z,r:R1,u:16,h:roh(o.x,o.z)});if(t==='G'){s.hub.push({x:o.x,z:o.z+31,r:27,h:15});s.flach.push({x:o.x,z:o.z-6,r:17,u:8,h:s.flach[0].h})}if(t==='Z')for(let q=0;q<7;q++){const a=q/7*TAU+.4;s.hub.push({x:o.x+Math.sin(a)*47,z:o.z+Math.cos(a)*47,r:17,h:12+r()*7})}
    if(t==='D')dorfPlan(s);if(!'DSH'.includes(t)&&t!=='V'&&t!=='N')bieg(s.wege,[hx,hz],[o.x-(o.x-hx)*.28,o.z-(o.z-hz)*.28],7,i*31+j)}
  s.nab=[hx,hz];const bg=(A,B,q)=>bieg(s.wege,A,B,s.ring?9:26,i*53+j*17+q);
  /* Straßen vom Knoten zu den vier Rändern */const W=s.wege,Rb=s.ring;
  if(strasse(i,j,1)){const e=quer(i,j,1);bg([hx,hz],[172,e],1);W.push([[172,e],[205,e]])}if(strasse(i-1,j,1)){const e=quer(i-1,j,1);bg([hx,hz],[-172,e],2);W.push([[-172,e],[-205,e]])}
  if(strasse(i,j-1,0)){const e=quer(i,j-1,0);bg([hx,hz],[e,-172],3);W.push([[e,-172],[e,-205]])}
  if(strasse(i,j,0)){const e=quer(i,j,0);if(Rb){const q=(e<0?-1:1)*Math.min(168,Rb.x+(Rb.graben?36:26));W.push([[hx,hz],[q,-38]],[[q,-38],[q,Math.min(150,Rb.z+4)]],[[q,Math.min(150,Rb.z+4)],[e,190]],[[e,190],[e,205]])}else{bg([hx,hz],[e,172],4);W.push([[e,172],[e,205]])}}
  if(t==='S')stadtPlan(s);fernPlan(s);return s}
/* Dorf: Häuser um einen Platz, Abstand zu den Straßen */
function dorfPlan(s){const{x,z}=s.o,r=s.r;s.d=[];const L=[[-20,-16,0],[20,-16,0],[-21,17,2],[21,17,2],[0,30,2],[-40,2,1],[40,2,3],[-38,28,1],[38,28,3],[-38,-26,1],[38,-26,3]];s.kirche=eck(s.i,s.j,2)<.6;for(const[a,b,q]of L){if(a===0&&s.kirche){s.d.push({x:Math.round(x+a),z:Math.round(z+b+4),r:2,k:1});continue}if(Math.abs(a)>30&&r()<.35)continue;s.d.push({x:Math.round(x+a),z:Math.round(z+b),r:q,L:9+Math.floor(r()*3),W:7+Math.floor(r()*2),nf:r()<.3?1:2,f:Math.floor(r()*4)})}}
/* grobe Kästen für die Ferne: [x, z, Breite, Tiefe, Höhe, Farbe, Dachfarbe, Fuß] */
function fernPlan(s){const L=s.haus;if(s.ring){const P=s.plan(),R=s.ring.R,Mw=MAUERN[P.m-1],F=STEINF[P.stein||'sand'],z=!!P.z,mc=z?0x5a6480:Mw.holz?0x8f633b:F[0],tc=z?0x66708c:Mw.holz?0x7a5230:F[3],dc=P.eigen?0x5673a8:P.stadt?0xc8553a:HAUSF[P.haus]?.dach[0]||0xc8553a,h=Mw.h;
    const f=s.ring.f,Y=f.hof,V=f.V;for(let i=1;i<V.length;i++){const Z=zug_(V[i],V[(i+1)%V.length],f.B[i]),n=Math.max(2,Math.round(Z.L/5));for(let q=0;q<n;q++){const[x,y]=Z.at(Z.L*(q+.5)/n);L.push([x,y,6,6,h+(q&1?1:0),mc,0,Y])}}V.forEach(p=>L.push([p.x,p.z,p.r*1.8,p.r*1.8,h+p.h,tc,p.dach||P.eigen&&Mw.dach?dc:0,Y]));L.push([0,-12,20,9,h+5,tc,0,Y]);
    const b=f.berg,st=BERGM[Math.min(5,P.st)-1],bn=b.n||st.n,H=(b.H||st.H)*(z?.7:.5);if(b.art==='zwilling')L.push([b.x-8,b.z,9,9,H,F[4],dc,Y+b.h],[b.x+8,b.z+1,8,8,H*.76,F[4],dc,Y+b.h],[b.x,b.z,9,8,11,0xf1e4c4,dc,Y+b.h]);else{L.push([b.art==='palas'?b.x-7:b.x,b.z,bn+(b.art==='rund'?1:0),bn+(b.art==='rund'?1:0),H,F[4],dc,Y+b.h]);if(b.art==='gruppe')for(const[a,q]of[[.7,.34],[2.6,.42],[4.5,.27],[5.6,.36]])L.push([b.x+Math.sin(a)*bn*.6,b.z+Math.cos(a)*bn*.6,5,5,b.H*q,F[4],dc,Y+b.h]);if(b.art==='palas')L.push([b.x+6,b.z+2,11,18,12,0xf1e4c4,dc,Y+b.h])}
    const r=srand(P.saat||5);for(let i=0;i<P.st*3+2;i++){const x=(r()-.5)*2*(s.ring.x-12),y=r()*(s.ring.z-14);if(ringD(R,x,y)>-9||Math.abs(x)<7||Math.hypot(x-b.x,y-b.z)<b.r1+6)continue;L.push([x,y,10,8,z?16:7,z?0x4e5975:0xf1e4c4,z?0:dc,Y+(f.kern&&Math.hypot(x,y-84)<36?8:0)])}return}
  if(s.typ==='O'||s.typ==='V')return;const{x,z}=s.o,h=s.flach[0].h;if(s.typ==='S'){for(const l of s.lots)if(l.art!=='baum')L.push([l.x,l.z,l.w*.8,l.d*.8,l.h,l.art==='turm'?0x8f9aa6:l.art==='haus'?0xe6d3b0:0xc79a78,l.art==='haus'?0xa84a34:0,h]);return}if(s.typ==='X'){L.push([x-14,z,16,20,9,0x8b8f90,0,h],[x+16,z+8,12,12,12,0x9aa0a0,0,h]);return}if(s.typ==='H'){L.push([x,z+20,14,14,16,0xcdbb94,0x5673a8,h]);return}if(s.typ==='N'||s.typ==='Y')return;if(s.typ==='D')for(const d of s.d)d.k?L.push([d.x,d.z,5,5,15,0xf6eeda,0x5673a8,h],[d.x,d.z+11,8,16,7,0xf6eeda,0x5673a8,h]):L.push([d.x,d.z,d.r&1?d.W:d.L,d.r&1?d.L:d.W,d.nf*3+1,0xf1e4c4,0xc8553a,h]);
  else if(s.typ==='L')for(let i=0;i<5;i++)L.push([x+Math.sin(i*1.25)*13,z+Math.cos(i*1.25)*13,5,5,2,0xb84a3a,0xb84a3a,h]);else if(s.typ==='T')L.push([x,z,8,8,22,0xa89cc4,0x6a3fb0,h]);else if(s.typ==='K')for(let i=0;i<8;i++)L.push([x+Math.sin(i*.785)*12,z+Math.cos(i*.785)*12,2,2,6,0x9a978e,0,h]);
  else if(s.typ==='R')L.push([x-7,z,8,8,11,0x9c968a,0,h],[x+8,z+4,14,2,5,0x9c968a,0,h]);else if(s.typ==='A')for(let i=0;i<14;i++)L.push([x+Math.sin(i*.449)*25,z+Math.cos(i*.449)*25,9,9,6,0xcdbb94,0,h]);else if(s.typ==='M')L.push([x-6,z,9,9,7,0x8a8478,0,h],[x+9,z+4,10,8,7,0x5f6068,0x4a4d58,h])}
const wegeD=(s,x,z)=>{let d=99;for(const[a,b]of s.wege){if(x<Math.min(a[0],b[0])-d||x>Math.max(a[0],b[0])+d||z<Math.min(a[1],b[1])-d||z>Math.max(a[1],b[1])+d)continue;const q=segD(x,z,a,b);if(q<d)d=q}return d};
/* Höhe an einem Ort im Sektor s, x und z von seiner Mitte aus */
function hSek(s,x,z){if(s.hf)return s.hf(x,z);const wx=s.i*SG+x,wz=s.j*SG+z;if(s.typ==='.'){return -1.6}
  let h=rohH(wx,wz);const f=flussK(wx,wz);if(f>0)h=lerp(h,-1.15,f);const k=kuestK(wx,wz);if(k<1)h=lerp(-1.6,h,k);
  if(s.ring)return burgH(s,x,z,h);
  for(const q of s.hub){const d=Math.hypot(x-q.x,z-q.z)/q.r;if(d<1)h=Math.max(h,s.flach[0].h)+q.h*(1-d*d)*(1-d*d)*(.85+.3*n2(x/5+q.x,z/5))}
  const w=wegeD(s,x,z);if(w<12)h=lerp(Math.max(1.4,rohH(wx,wz,1)),h,sstep(2.6,12,w));
  for(const q of s.flach){const d=Math.hypot(x-q.x,z-q.z);if(d<q.r+q.u)h=lerp(q.h,h,sstep(q.r,q.r+q.u,d))}
  return h}
/* Umgebung einer Burg: Vorfeld, Graben, Hof und Hügel wie im Burgherr */
function burgH(s,x,z,h0){if(s.ring.f.land)return burgF(s,x,z,h0);const g=s.ring,m=Math.max(Math.abs(x),Math.abs(z)),mix=sstep(150,198,m);let h=1.8+(fbm2(x/85+40+s.i,z/85+9+s.j,3)-.44)*7+(fbm2(x/22+3,z/22+70,2)-.36)*1.4;h=lerp(h,h*.35+1.3,sstep(105,60,Math.abs(x))*sstep(-160,-130,z)*sstep(40,-20,z));h=Math.max(h,.9);
  const w=wegeD(s,x,z);if(mix>0){let q=h0;if(w<12)q=lerp(Math.max(1.4,rohH(s.i*SG+x,s.j*SG+z,1)),h0,sstep(2.6,12,w));h=lerp(h,q,mix)}if(w<9&&mix<1)h=lerp(Math.max(h,1.5),h,sstep(3,9,w));
  /* eigene Burg: flaches Umland */if(Math.abs(x)<180&&z>-60&&z<215){const d=ringD(g.R,x,z);h=lerp(Math.max(h,1.1),h,sstep(20,34,d));h=lerp(2.5,h,Math.max(sstep(6,20,Math.abs(x-wegX(z))),sstep(-50,-75,z)));
    if(!g.graben){if(d<20)h=lerp(3,h,sstep(4,20,d))}else if(d<18.5){const q=sstep(18.5,13,d)*sstep(4.2,9.5,d);h=lerp(h,-1.35,q);if(d<9.5)h=lerp(3,-1.35,sstep(4.2,9.5,d))}}
  return h}
/* Sektor und Ort für einen Punkt in Ankerkoordinaten */
const sekBei=(x,z)=>OW.gruft||sektor(OW.i+Math.floor((x+200)/SG),OW.j+Math.floor((z+200)/SG));
function hLokal(x,z){if(OW.gruft)return OW.gruft.hf(x,z);const a=Math.floor((x+200)/SG),b=Math.floor((z+200)/SG);return hSek(sektor(OW.i+a,OW.j+b),x-a*SG,z-b*SG)}
/* Maske: [Weg, Pflaster, Waldboden] */
function maskeBei(s,x,z,o){o[0]=o[1]=o[2]=o[3]=0;if(s.typ==='.')return;if(OW.gruft){if(OW.gruft.mk)OW.gruft.mk(x,z,o);else o[1]=1;return}const X=x-(s.i-OW.i)*SG,Z=z-(s.j-OW.j)*SG,w=wegeD(s,X,Z)-2.6;o[0]=clamp(sstep(1.5,-.6,w),0,1);
  if(s.ring){const d=ringD(s.ring.R,X,Z);o[0]=clamp(Math.max(o[0],Z<-10&&Z>-80?sstep(1.5,-.6,Math.abs(X-wegX(Z))-2.6):0)+sstep(4,1,d)*sstep(-8,-3,d)*.45,0,1);if(d<-3){const rd=Math.max(0,Math.abs(X)-3.2)+Math.max(0,Z-(s.ring.kern?54:s.ring.bz));o[1]=Math.max(sstep(2,0,rd),.24+.2*n2(X*.11+3,Z*.11));if(s.plan().stadt)o[1]=Math.max(o[1],.62)}if(s.plan().z&&d<.5)o[1]=1}
  else if(s.typ==='S'){const d=Math.hypot(X-s.o.x,Z-s.o.z),e=w+2.6;if(d<s.R+18){o[0]=0;if(d<13)o[1]=1;else if(e<4.1){o[3]=e<.55&&((X+Z+4000)%7)<4?.5:1;o[1]=1}else if(e<6.2)o[1]=1;else o[1]=.24+.4*sstep(58,30,d)}else if(d<s.R+34)o[0]*=.9}else if(s.typ==='X'){const d=Math.hypot(X-s.o.x,Z-s.o.z);o[1]=sstep(50,40,d)*.9}else if(s.typ==='H'){const d=Math.hypot(X-s.o.x,Z-s.o.z);o[1]=sstep(20,16,d)*.95;o[0]=Math.max(o[0],sstep(50,30,d)*.5)}else if(s.typ==='N'||s.typ==='Y'){o[0]=Math.max(o[0],sstep(44,20,Math.hypot(X-s.o.x,Z-s.o.z)))}else if(s.typ==='D'){const d=Math.hypot(X-s.o.x,Z-s.o.z);o[1]=sstep(12,9,d)*.9;o[0]=Math.max(o[0],sstep(38,16,d)*.55)}else if(s.typ==='A'){o[0]=Math.max(o[0],sstep(21,20,Math.hypot(X-s.o.x,Z-s.o.z)))}else if(s.typ==='L'||s.typ==='M'||s.typ==='Z'){o[0]=Math.max(o[0],sstep(22,8,Math.hypot(X-s.o.x,Z-s.o.z))*.9)}else if(s.typ==='T'||s.typ==='K'||s.typ==='R'){o[1]=sstep(12,4,Math.hypot(X-s.o.x,Z-s.o.z))*.75}
  o[2]=s.typ==='S'&&Math.hypot(X-s.o.x,Z-s.o.z)<s.R+18?0:waldF(s,X,Z)}
function waldF(s,x,z){const wx=s.i*SG+x,wz=s.j*SG+z;bioAn(wx,wz);return sstep(.47,.6,fbm2(wx/62+90,wz/62+20,3)+bioV(BG.wa)*.8)}
function baumListe(s,tx,tz){const L=[];if(s.typ==='.')return L;const ax=(s.i-OW.i)*SG,az=(s.j-OW.j)*SG,B=BIOM[bioK(s.i*SG+tx*TC-ax+20,s.j*SG+tz*TC-az+20)],r=srand((s.i*10+tx-ax/TC)*7919+(s.j*10+tz-az/TC)*104729);
  for(let q=0;q<34&&L.length<13;q++){const x=tx*TC+Math.round(r()*78+1)/2,z=tz*TC+Math.round(r()*78+1)/2,X=x-ax,Z=z-az,f=waldF(s,X,Z),e=r(),a=r(),g=r();if(e>(f>.3?.55*f+.1:.035))continue;if(wegeD(s,X,Z)<5.5)continue;if(s.ring&&(ringD(s.ring.R,X,Z)<(s.ring.f.land?14:24)||vorfeld(X,Z)))continue;const hk=groundHK(x,z);let zu=hk<.9||s.ring&&Math.max(Math.abs(groundHK(x+1.5,z)-hk),Math.abs(groundHK(x-1.5,z)-hk),Math.abs(groundHK(x,z+1.5)-hk),Math.abs(groundHK(x,z-1.5)-hk))>1.6;for(const p of s.flach)if(Math.hypot(X-p.x,Z-p.z)<p.r+3)zu=true;for(const p of s.hub)if(s.typ==='G'&&Math.hypot(X-p.x,Z-p.z)<9)zu=true;if(zu)continue;for(const p of L)if(Math.abs(p[0]-x)<2.7&&Math.abs(p[1]-z)<2.7)zu=true;if(zu)continue;L.push([x,z,[.75,.875,1,1.125][g*4|0],a<B.baum[1]?B.baum[0]:B.baum[2]])}return L}
