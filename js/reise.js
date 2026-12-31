/* ========== Reisen: Welt, Grüfte, Verstecke. Dazu der Bosskampf zu mehreren ========== */
U.uHoehle=U.uHoehle||{value:0};
const GBOSS={wiese:{k:'skelett',n:'König ohne Namen',gr:2,z:9},moor:{k:'hexe',n:'Die Moorhexe',z:2.1},kueste:{k:'meer',n:'Herr der Tiefe',z:1.9},rot:{k:'golem',n:'Steinfürst',z:2.35},asche:{k:'schatten',n:'Aschelord',z:1.35},schnee:{k:'ork',n:'Frostriese',gr:2.1,z:6},herbst:{k:'ritter',n:'Schwarzer Ritter',gr:1.8,z:6},oed:{k:'ronin',n:'Wächter der Legion',z:1.65}};
function gruftPlan(s){const r=srand(s.i*911+s.j*37+5),CW=46,F=new Uint8Array(400*400),g={typ:'gruft',i:s.i,j:s.j,k:'g'+s.k,s,st:s.st,raum:[],hub:[],flach:[],wege:[],haus:[],n:s.n},W=5,Hh=4,bes=new Set(),z=(a,b)=>a+b*W;
  let a=2,b=0;const L=[[a,b]];bes.add(z(a,b));const n=6+Math.min(3,s.st/4|0);for(let v=0;L.length<n&&v<200;v++){const[c,d]=[[1,0],[-1,0],[0,1],[0,1]][r()*4|0];const x=a+c,y=b+d;if(x<0||y<0||x>=W||y>=Hh||bes.has(z(x,y)))continue;a=x;b=y;bes.add(z(a,b));L.push([a,b])}
  const mk=(c,d,art,ge)=>{const R0_={x:(c-2)*CW+(r()-.5)*8,z:-78+d*CW*1.08+(r()-.5)*6,w:art==='boss'?17:10+r()*4,t:art==='boss'?16:9+r()*4,art,rund:r()<.4,ge};g.raum.push(R0_);return R0_};
  L.forEach(([c,d],i)=>mk(c,d,i===0?'start':i===L.length-1?'boss':'kampf'));const H=g.raum.slice();
  /* Nebenkammern mit Schätzen */for(let v=0,m=0;v<60&&m<3;v++){const q=1+(r()*(L.length-2)|0),[c,d]=L[q],[e,f]=[[1,0],[-1,0],[0,1],[0,-1]][r()*4|0],x=c+e,y=d+f;if(x<0||y<0||x>=W||y>=Hh||bes.has(z(x,y)))continue;bes.add(z(x,y));const k=mk(x,y,'schatz',H[q]);k.w=k.t=7;m++}
  const auf=(x,y)=>{const i=Math.floor(x+200),j=Math.floor(y+200);if(i>3&&j>3&&i<396&&j<396)F[j*400+i]=1};for(const q of g.raum)for(let y=-q.t-1;y<=q.t+1;y+=.5)for(let x=-q.w-1;x<=q.w+1;x+=.5){const w=.8*(n2((q.x+x)/4,(q.z+y)/4)-.5)*3;if(q.rund?Math.hypot(x/q.w,y/q.t)<1+w*.06:Math.abs(x)<q.w+w*.5&&Math.abs(y)<q.t+w*.5)auf(q.x+x,q.z+y)}
  const gang=(p,q)=>{const m=r()<.5,ex=[[p.x,p.z],m?[q.x,p.z]:[p.x,q.z],[q.x,q.z]];if(g.ri===undefined){const e=Math.hypot(ex[1][0]-p.x,ex[1][1]-p.z)>12?ex[1]:ex[2];g.ri=Math.atan2(e[0]-p.x,e[1]-p.z)}for(let k=0;k<2;k++){const[A,B]=[ex[k],ex[k+1]],l=Math.hypot(B[0]-A[0],B[1]-A[1]);for(let t=0;t<=l;t+=.5)for(let u=-3.2;u<=3.2;u+=.5)for(let v=-3.2;v<=3.2;v+=.5)auf(A[0]+(B[0]-A[0])*t/(l||1)+u,A[1]+(B[1]-A[1])*t/(l||1)+v)}};for(let i=1;i<H.length;i++)gang(H[i-1],H[i]);for(const q of g.raum)if(q.ge)gang(q.ge,q);
  g.F=F;g.hf=(x,y)=>{const i=Math.floor(x+200),j=Math.floor(y+200);return i<0||j<0||i>399||j>399||!F[j*400+i]?9.5+n2(x/6+7,y/6+3)*4:.5+(n2(x/9,y/9+40)>.66?.5:0)};return g}
function gruftArt(s){return{wiese:{n:'Skelette',L:[['skelett',.7],['skelettb',.3]]},moor:{n:'Goblins',L:[['goblin',.75],['skelett',.25]]},kueste:{n:'Ertrunkene',L:[['skelett',.7],['skelettb',.3]]},rot:{n:'Orks',L:[['ork',.45],['goblin',.55]]},asche:{n:'Untote',L:[['skelett',.6],['skelettb',.2],['ritter',.2]]},schnee:{n:'Frostbewohner',L:[['grauwolf',.5],['ork',.5]]},herbst:{n:'Verfluchte Ritter',L:[['ritter',.5],['skelett',.5]]},oed:{n:'Legionäre',L:[['robo',.6],['klinge',.2],['soldat',.2]]}}[s.bio]}
function sarg(x,z,q){const b=VBL(x,z,q?Math.PI/2:0,[-4,3,-1,3,-2,1],{zaun:true});b.box(-4,3,-1,1,-2,1,M.QUADER,0x7a7488,1);b.box(-4,3,2,2,-2,1,M.QUADER,0x9a94a8,2);b.box(-1,0,3,3,-1,0,M.QUADER,0xb8b0c8,2);b.bau({hpa:.6})}
const atme=()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};setTimeout(f,8)});
function ladeAn(titel,s0='Wird geladen'){laedt=true;pT=0;zuBlatt();loslassen();if(paused)menu(false);$('lTit').textContent=titel||'';$('load').classList.remove('off');const f=(t,k)=>{$('ls').textContent=t;$('lb').style.transform=`scaleX(${k})`};f(s0,.03);return f}
function ortLeer(){for(const u of units.slice()){u.mein=0;u.zug=0}OW.zug=false;bossWeg();leereOrt();versteckAn(null);U.uBoK.value=0;for(const G of GR)G.mesh.visible=true;OW.gruft=null;OW.wartet=null;OW.duell=0;OW.pfad.length=0;OW.auf=false;NAVQ.length=MASKQ.length=0;U.uHoehle.value=0;wasserN.visible=true;for(const F of FERN.values())F.g.visible=true;KO.geist.clear();KO.bereit='';SIG.length=0}
const freiStehen=u=>{for(let r=0;r<40;r+=1.5)for(let a=0;a<10;a++){const x=u.p.x+Math.sin(a*.63)*r,z=u.p.z+Math.cos(a*.63)*r;if(!cellAt(x,z)&&!cellAt(x+1,z)&&groundH(x,z)>.4){u.p.x=x;u.p.z=z;u.p.y=surfH(x,z);return}}};
function angekommen(u,mood_){P1=u;PC=u.ctx;freeUp(u);u.schutz=3;AU.y=u.h;AU.e=-.08;OW.reist=false;raster();gott=wahl=himmel=false;blatt=false;phase='kampf';ansicht();document.body.classList.add('welt');delete document.body.dataset.boss;mkSlots();koerper();manaNeu();snapCam();frame(0);vorwaermen();fertigGeladen();pT=0;totT=0;$('tot').classList.remove('on');beuteHud();leuteHud(1)}
let reiseNr=0;
async function weltHin(i,j,x,z,o={}){if(OW.reist)return;const nr=++reiseNr,Z=ladeAn(o.titel,'Die Welt wird ausgerollt'),ross=o.ro??!!(P1&&P1.A&&P1.A.ross&&!OW.gruft);OW.reist=true;await atme();if(P1){P1.mein=0;P1=null}ortLeer();OW.i=i;OW.j=j;ankU();SP_.fill(0);NKO.fill(0);for(const F of FERN.values())fernPlatz(F);D.ow.pos=[i,j,x,z];S.team=GM;seitenwechsel();P1=neuIch(x,z,o.h||0);PC=P1.ctx;const s=sektor(i,j);farben(s.plan?s.plan():{haus:nachbarHaus(s)});await fensterNeu(x,z,k=>Z('Wiesen und Wälder',.05+k*.5),atme);
  ortBauen(s);let t=performance.now(),n=0;while(OW.bau){bauTakt(30);if(performance.now()-t>60){Z(s.typ==='S'?'Die Stadt wird aufgebaut':'Mauern werden hochgezogen',.55+.3*(1-Math.exp(-n++/40)));await atme();t=performance.now()}}
  for(let q=0;q<25;q++){if(!fernTakt(1))break;if(performance.now()-t>60){Z('Berge am Horizont',.86+q/25*.12);await atme();t=performance.now()}}while(MASKQ.length)maskeTakt();while(NAVQ.length)navTakt();
  const u=P1;u.p.x=x;u.p.z=z;u.p.y=surfH(x,z);freiStehen(u);u.h=u.yawT=o.h||0;setMood('ow');tagSetz(true);OW.neuName=OW.da&&D.ow.entd[OW.da.k]?OW.da.k:null;angekommen(u);if(ross&&u.art==='mann')reiten(true,1);speichern(1)}
/* Netz der begehbaren Zellen für alles, was gerade steht */
const navNeu=()=>{for(const b of BL)NAVD.add(b);for(let a=FE.x0;a<FE.x1;a++)for(let b=FE.z0;b<FE.z1;b++){kachelMaske(a,b);kachelNav(a,b)}};
const raus=()=>{const z=OW.zurueck;if(!z||laedt)return;return weltHin(z.i,z.j,z.x,z.z,{titel:'Zurück ans Tageslicht',h:Math.PI,ro:0})};gruftRaus=raus;
function unterWelt(s,g){OW.zurueck={i:OW.i,j:OW.j,x:s.o.x,z:s.o.z-9};D.ow.pos=[s.i,s.j,s.o.x,s.o.z-9];speichern(1);if(P1){P1.mein=0;P1=null}ortLeer();OW.i=s.i;OW.j=s.j;OW.gruft=g;OW.feld=false;S.team=GM;seitenwechsel();OW.feld=false;for(const F of FERN.values())F.g.visible=false;SP_.fill(0);NKO.fill(0)}
/* ---------- Gruft ---------- */
async function gruftRein(s){if(laedt||OW.reist)return;if(OW.kampf){toast('Nicht mitten im Kampf',1.4);return}loslassen();reiten(false,1);const z=ladeAn(s.n,'Du steigst hinab');OW.freiE=s.k;OW.reist=true;await atme();const g=gruftPlan(s);unterWelt(s,g);wasserN.visible=false;U.uHoehle.value=1;farben({haus:nachbarHaus(s),stein:'dunkel'});kuppelPlan({});const start=g.raum[0];g.start=[start.x,start.z];await fensterNeu(start.x,start.z,k=>z('Fackeln werden entzündet',k*.7),atme);
  const q0={s:{i:s.i+90,j:s.j}},art=gruftArt(s),r=srand(s.i+s.j*77);mitSaat(q0,()=>{for(const q of g.raum){for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const x=q.x+a*(q.w-2.5),y=q.z+b*(q.t-2.5);if(q.art==='boss'||r()<.6)saeule(x,y,q.art==='boss'?6:3+r()*2,s.bio==='oed'?0x5a6480:0x8a8494,r()<.6)}if(FEUER.length<36)FEUER.push([q.x-q.w+2.6,0,q.z,.9],[q.x+q.w-2.6,0,q.z,.9])}
    for(const q of g.raum)if(q.art!=='start')for(let i=0;i<3;i++){const x=q.x+(r()-.5)*q.w*1.3,y=q.z+(r()-.5)*q.t*1.3;if(r()<.5)kram(x,y,0,[0,2][r()*2|0]);else sarg(x,y,r()<.5)}});
  if(FEUER.length)bannerOrt();mast.position.y=-60;const u=neuIch(start.x,start.z,g.ri||0);u.p.y=surfH(u.p.x,u.p.z);P1=u;PC=u.ctx;const h=darfStellen('g:'+s.k);let n=0;
  for(const q of g.raum){const m=Math.round(clamp((4+s.st*.5+r()*3)*kopfzahl(),4,14)),l=mischListe(art.L,m);if(q.art==='kampf'){if(h)trupp({n:art.n,L:l,x:q.x,z:q.z,lv:lvSt(s.st),sicht:15,rund:Math.min(q.w,q.t)*.55})}else if(q.art==='schatz'){truhe(q.x,q.z,'g'+s.k+n,s.st,1);if(h)trupp({n:art.n,L:l.slice(0,3),x:q.x,z:q.z-3,lv:lvSt(s.st),sicht:9,sp:2})}n++}
  const e=g.raum.find(q=>q.art==='boss'),B=GBOSS[s.bio]||GBOSS.wiese;truhe(e.x+4,e.z+e.t-5,'g'+s.k+'e',s.st+3,1);if(h&&!geraeumt(s)){const t=trupp({n:B.n,L:[B.k],x:e.x,z:e.z+4,lv:Math.max(1,lvSt(s.st)),sicht:17,h:Math.PI,gr:B.gr,zaeh:B.z*(1+s.st*.07)*(1+orts().length*.4),name:B.n,ruf:B.n+'!',sieg:raeumen(s,60)});t.U[0].gross_=1;t.U[0].wert=Math.round(70+s.st*8)}
  portal(start.x,start.z-start.t+3,'Zurück ans Licht',raus);portal(e.x,e.z+e.t-3,'Zurück ans Licht',raus);setMood('gruft');fxLight();navNeu();ortFertig('g:'+s.k);angekommen(u);toast(s.n,2.6)}
/* nach dem Bau eines Untergrunds gilt derselbe Abgleich wie in der Welt */

/* ---------- Versteck: das Zuhause einer Figur, davor eine große Arena ---------- */
const AUSSEN={prisma:-68,feuer:-78,drache:-68,phoenix:-86};
function arenaPlan(k){const Df=BOSSE[k],[ax,az,r]=Df.arena,W=AUSSEN[k];if(W)return{ax:0,az:W,r:34,vx:0,vz:W-az,z0:W+34,h:3,boss:[0,W+12],ich:[0,W-26],start:[0,W-46]};const q=Math.max(33,r*2),z=az-(q-r);return{ax,az:z,r:q,vx:0,vz:0,z0:az+r,h:null,boss:[Df.boss[0],Math.min(Df.boss[1],z+q-9)],ich:[0,z-q+8],start:[0,z-q-12]}}
function versteckFeld(k,A){const V=VERSTECK[k],bs=(x,z)=>{const d=Math.hypot(x,z);return 3+n2(x/34+7,z/34+3)*2.4*sstep(60,110,d)+26*sstep(125,185,d)*(.35+.65*n2(x/30+40,z/30+9))},rh=(x,z)=>{const h=bs(x,z);return V.boden?V.boden(x,z,h,Math.hypot(x,z)):h},a0=BOSSE[k].arena,h0=A.h??Math.max(.9,Math.round(rh(0,a0[1]-2)*2)/2);A.h=h0;const zs=A.start[1];
  return(x,z)=>{let q=rh(x,z);const w=sstep(A.r+22,A.r+6,Math.hypot(x-A.ax,z-A.az))*(AUSSEN[k]?sstep(A.z0+16,A.z0+3,z):sstep(A.z0+4,A.z0-5,z));q=lerp(q,h0,w);const g=sstep(11,6,Math.abs(x))*sstep(zs-16,zs-10,z)*sstep(A.az,A.az-10,z);return lerp(q,h0,g)}}
async function versteckRein(s){const k=s.held;if(laedt||OW.reist||!BOSSE[k])return;if(OW.kampf){toast('Nicht mitten im Kampf',1.4);return}loslassen();reiten(false,1);const V=VERSTECK[k],z=ladeAn(V.n,'Der Eingang öffnet sich');OW.reist=true;await atme();const A=arenaPlan(k),g={typ:'gruft',vk:k,i:s.i,j:s.j,k:'v'+k,s,st:s.st,n:V.n,raum:[],hub:[],flach:[],wege:[],haus:[],start:A.start,A};VO.x=VO.z=0;VO.y=3+(V.o||0);g.hf=versteckFeld(k,A);g.mk=(x,z,o)=>{const d=Math.hypot(x-A.ax,z-A.az);if(d<A.r-1.5)o[0]=.2+.75*sstep(.42,.6,n2(x/7+3,z/7+8));else if(d<A.r+1)o[1]=1;else if(Math.abs(x)<3.4&&z<A.az&&z>A.start[1]-4)o[0]=.9};unterWelt(s,g);versteckAn(k);
  const P={eigen:1,stein:'sand',saat:540+FNR[k]};WELT.plan=P;WELT.zuk=0;U.uZuk.value=0;WELT.berg=null;BAUHP=1;farben(P);kuppelPlan({});await fensterNeu(A.start[0],A.start[1]+30,k=>z('Umland entsteht',k*.35),atme);
  const q0={s:{i:s.i+50,j:s.j}},G=V.bau();let n=0,t=performance.now();while(!mitSaat(q0,()=>G.next()).done){n++;if(performance.now()-t>40){z(['Mauern wachsen','Räume werden eingerichtet','Geheimnisse werden versteckt'][Math.min(2,n/5|0)],Math.min(.85,.35+n*.03));await atme();t=performance.now()}}
  mitSaat(q0,()=>{if(V.wald!==0)for(let i=0;i<46;i++){const w=Math.random()*TAU,l=A.r+14+Math.random()*60,x=A.ax+Math.sin(w)*l,y=A.az+Math.cos(w)*l;if(Math.hypot(x,y)<(V.frei||46)+4||Math.abs(x)<9||cellAt(x,y))continue;STADT.baum_(x,y,i)}
    /* Deckung in der Arena */for(let i=0;i<9;i++){const w=i/9*TAU+.35,l=A.r*(.62+.24*Math.random()),x=A.ax+Math.sin(w)*l,y=A.az+Math.cos(w)*l;if(cellAt(x,y)||Math.abs(x)<6||y>A.z0-4)continue;monolithRoh(x,y,1.6+Math.random()*1.6,i)}});z('Lichter gehen an',.92);await atme();
  bannerOrt();mast.position.y=-60;for(const M_ of GR)M_.mesh.visible=!V.f;const u=neuIch(A.start[0]+(NETZ.nr-1)*2.4,A.start[1],0);u.p.y=surfH(u.p.x,u.p.z);P1=u;PC=u.ctx;setMood(MOODS[V.mood]?V.mood:'nachmittag');fxLight();navNeu();const h=darfStellen('v:'+k);bossBereit(k,A);portal(A.start[0],A.start[1]-6,'Zurück nach draußen',raus);for(const q of versteckPunkte())q.t=1e9;ortFertig('v:'+k);angekommen(u);toast(V.n,2.4);later(1.2,()=>BK.da&&!BK.an&&hint(`${V.t} Der Kampf beginnt, sobald einer von euch die Arena betritt.`,6));void h}

/* ---------- Bosskampf, auch zu mehreren ----------
   Der Herr des Ortes rechnet den Boss. Die Angriffe des Umfelds laufen bei jedem auf die eigene Figur, jeder weicht also seinen eigenen roten Feldern aus. */
function bossWeg(){BK.da=false;BK.an=false;BK.fertig=false;BK.will=0;BK.gast=false}
const bossKraft=()=>({hp:clamp(.55+(OW.gruft?OW.gruft.st:6)*.05,.55,1.35)*1.15*(1+.55*orts().length),ud:clamp(.7+(OW.gruft?OW.gruft.st:6)*.045,.72,1.35)});
function bossBereit(k,A){const Df=BOSSE[k];Object.assign(BK,{an:false,da:true,fertig:false,will:0,aus:1,k,D:Df,art:'gegen',team:0,V:VA,ax:VO.x+A.ax,az:VO.z+A.az,r:A.r,vx:A.vx,vz:A.vz,ph:1,t:0,ende:false,tot:false,wg:0,kills:0,ges:0,matt:0,mz:0,steck:0,um:{cd:6,i:0,c:Df.um.map(()=>0)},feinde:[],rest:[],tempo:1,dunkel:0,fest:0,werke:[],deko:[],s:{},u:null,weg:0,gast:!KO.herr,A});BK.ud=1.5*bossKraft().ud;BK.y=floorAt(BK.ax,BK.az,surfH(BK.ax,BK.az)+3);if(!BK.gast)bossStell()}
const bossK=()=>[.58,.87,1.2][S.lvl]*(WUCHT_[BK.k]||1)*(BK.D.k||1)*bossKraft().ud;
function bossStell(){const Df=BK.D,A=BK.A,c0=CT;CT=CT0;const u=heldHin(BK.k,0,A.boss[0],A.boss[1],3);CT=c0;BW.gross(u,Df.gross||1.45);u.hp=u.max=9000*(Df.hp||1)*[.65,1,1.3][S.lvl]*bossKraft().hp;lebenSetzen(u,1);u.ct.k=bossK();u.h=u.yawT=Math.PI;u.bot={cd:1.5,s:[0,0,0,0]};u.gross_=1;u.beute=BK.k;u.schlaf=1;u.schutz=1e9;freeUp(u);BK.u=u}
function bossLeben(u){if(!u||u.bl_)return;u.bl_=1;const q=u.hp/u.max;u.max=(1250+u.max*.45)*[1.35,1,.85][S.lvl];u.hp=u.hp0=u.max*q;if(u.art==='mann')u.ct.k*=1.9;BK.nah=BW.NAHK.has((u.sl||[])[0])}
/* los: kurz = jemand kommt mitten im Kampf dazu */
function bossAuf(kurz){if(BK.an||BK.fertig||!BK.da)return;const u=BK.u;if(!u)return;BK.an=true;BK.ende=false;BK.t=0;BK.gen++;TIMER.length=0;$('toast').classList.remove('on');$('hint').classList.remove('on');document.body.dataset.boss='gegen';if(!BK.gast){u.schlaf=0;u.schutz=1;u.hp=u.max=u.max;const n=9000*(BK.D.hp||1)*[.65,1,1.3][S.lvl]*bossKraft().hp;u.hp=u.max=n;if(MP())NETZ.sende('bi',[realm()])}
  BK.ct=BK.gast?{team:0,by:u,k:bossK(),gast:1}:u.ct;if(P1&&P1.alive){if(!kurz){const[x,z]=BK.A.ich;P1.p.set(x+(NETZ.nr-1)*3.2,0,z);P1.p.y=BW.yB(P1.p.x,z);P1.h=P1.yawT=AU.y=0;P1.vx=P1.vz=0;freeUp(P1)}bossLeben(P1)}BK.D.auf&&mit(BK.ct,()=>BK.D.auf(BK));BW.bHud(0,true);if(kurz){toast('Der Kampf läuft schon',1.6);P1&&(P1.schutz=2)}else{frame(0);BW.intro()}}
let bzT=0;function bossTakt(dt){if(!OW.gruft||!OW.gruft.vk||!BK.da)return;if(BK.fertig)return;if(!P1)return;
  if(KO.herr&&BK.gast){/* der bisherige Herr ist gegangen */BK.gast=false;const u=units.find(o=>o.gross_&&o.kind===BK.k&&o.alive);if(u){BK.u=u;u.fern=0;u.ct.k=bossK();BK.ct=u.ct;u.bot={cd:1.5,s:[0,0,0,0]};if(!BK.an){u.schlaf=1;u.schutz=1e9}else u.schutz=0}else if(!BK.an)bossStell();else{BK.an=false;delete document.body.dataset.boss;bossBereit(BK.k,BK.A)}}
  if(!KO.herr&&!BK.gast){BK.gast=true;BK.u=null}
  if(BK.gast&&(!BK.u||BK.u.weg||!units.includes(BK.u))){const u=units.find(o=>o.gross_&&o.kind===BK.k&&o.fern);if(u){BK.u=u;if(BK.an)BK.ct={team:0,by:u,k:bossK(),gast:1}}}
  if(!BK.an){if(BK.gast){if(BK.will&&BK.u)bossAuf(BK.will===2)}else if(BK.u&&!laedt){const r=BK.r-1,d=p=>Math.hypot(p.x-BK.ax,p.z-BK.az)<r;if(P1.alive&&d(P1.p)||[...KO.av.values()].some(v=>v.u&&v.u.alive&&d(v.u.p))||BK.stoss)bossAuf()}BK.stoss=0}
  if(!BK.gast&&MP()&&(bzT-=dt)<=0){bzT=.7;NETZ.sende('bz',[realm(),BK.an&&!BK.ende?1:0,BK.ph])}
  if(KI.an&&P1)P1.schutz=Math.max(P1.schutz||0,.5)}
const hier=a=>a[0]===realm()&&!laedt&&!OW.reist&&BK.da&&BK.gast;
NETZ.hoer.bi=(p,a)=>{if(hier(a)&&!BK.an)BK.will=1};
NETZ.hoer.bz=(p,a)=>{if(!hier(a)||!zahlOk(a[1],a[2])||BK.fertig)return;if(a[1]&&!BK.an&&!BK.will)BK.will=2;if(a[1]&&BK.an&&!KI.an&&a[2]>BK.ph&&a[2]<4&&!BK.ende)BW.phase_(a[2])};
NETZ.hoer.bp=(p,a)=>{if(hier(a)&&BK.an&&!BK.ende&&(a[1]===2||a[1]===3)&&a[1]>BK.ph&&BK.u){if(KI.an)BW.kinoEnde(true);BW.phase_(a[1])}};
NETZ.hoer.bm=(p,a)=>{if(hier(a)&&BK.an&&zahlOk(a[1])){BK.matt=clamp(a[1],0,8);BW.ansage('Erschöpft! Jetzt doppelter Schaden',4)}};
NETZ.hoer.bu=(p,a)=>{if(!hier(a)||!BK.an||KI.an||BK.ende||!BK.u||!P1)return;const q=BK.D.um[a[1]];if(!q)return;BW.ansage(q.n);SND.ton(90,140,.5,.12,'sawtooth');if(P1.alive)mit(BK.ct,()=>q.f(BK,BW.bod(...BW.insA(P1.p.x,P1.p.z,BK.r+4)),P1))};
NETZ.hoer.bs=(p,a)=>{if(hier(a)&&BK.an&&!BK.ende&&BK.u){if(KI.an)BW.kinoEnde(true);BW.sieg()}else if(hier(a)&&!BK.fertig&&!BK.ende)bossAus(true)};
NETZ.hoer.bn=(p,a)=>{if(hier(a)&&BK.an&&!BK.ende&&BK.u){if(KI.an)BW.kinoEnde(true);BW.niederlage()}};
/* nach dem Abspann */
function bossAus(w){const k=BK.k,A=BK.A,gast=BK.gast,u=BK.u,s=OW.gruft&&OW.gruft.s;if(!s||BK.fertig)return;BW.schluss();for(const o of units.slice())if(o.team===0&&!o.nr&&o!==P1&&(!o.fern||o===u))weg(o);if(u)KO.geist.delete(u.gid);const st=A.start;if(!w){bossBereit(k,A);if(P1&&!P1.alive)aufstehen(st);else if(P1){P1.p.set(st[0]+(NETZ.nr-1)*2.4,0,st[1]);P1.p.y=surfH(P1.p.x,P1.p.z);freeUp(P1);P1.hp=P1.max;AU.y=0;snapCam()}toast('Zurück am Eingang',1.8);hint('Der Boss wartet wieder. Oder kommt mit anderen Figuren zurück.',5);return}
  BK.da=true;BK.fertig=true;D.ow.leer[s.k]=Date.now();setMood(MOODS[VA.mood]?VA.mood:'nachmittag');if(P1&&!P1.alive)aufstehen([A.ax,A.az]);const p=P1?P1.p:{x:0,z:0};beuteKill(Math.round((110+s.st*14)*(D.boss[k]?.5:1)),-1,p.x,p.z,k);truhe(A.ax+5,A.az+6,'v'+k,s.st+4,1);truhe(A.ax-5,A.az+6,'w'+k,s.st+4,1);portal(A.ax,A.az-4,'Zurück nach draußen',raus);if(P1)P1.hp=P1.max;later(3.4,()=>hint('Zwei Truhen und das Tor stehen mitten in der Arena.',5));speichern(1);later(4,storyPruef)}

/* ---------- Pferd ---------- */
reitArt=u=>nativ(u)||(u.A.zuk||istZ()?2:1);
pfSchritt=(p,x,z,g)=>geh(p,x,z,g);                 // Felswände halten auch das freie Pferd auf
pfOrt=()=>OW.gruft?'gruft':'welt';                 // Burg und Umland gehen ineinander über, das Pferd bleibt dabei
{const a=sattel;sattel=function(u,an){if(nativ(u))a(u,an);else{aufS(u,!!an);u.presch=0;if(!an)u.D.jump=7.4;if(P1===u)koerper()}if(u===ICH&&OW.zug&&!OW.kampf)OW.auf=!!an}}
/* Ausrücken, Heimkommen, Laden: sofort umsteigen, ohne dass ein Pferd angelaufen kommt */
{const a=reiten;reiten=function(on,still){const u=ICH;if(u&&u.steig){u.steig=null;PF=null}if(on)PF=null;if(u&&nativ(u)){if(on&&!u.A.ross&&u.alive&&u===P1&&!OW.gruft){sattel(u,1);u.gk=null}pfKnopf();return}a(on,still);if(u&&!u.fA)u.sp0=0;pfKnopf()}}
/* Vor einer Felswand galoppiert das Pferd nicht auf der Stelle weiter */
{const a=fuehreMann;fuehreMann=function(u,dt,...r){const x=u.p.x,z=u.p.z;a(u,dt,...r);if(u.A.ross&&u.onG&&Math.abs(u.sp0||0)>2&&Math.hypot(u.p.x-x,u.p.z-z)<Math.abs(u.sp0)*dt*.35)u.sp0*=Math.exp(-dt*9)}}
/* Beim Wechsel des Ankers rückt auch das freie Pferd mit */
{const a=schiebe;schiebe=function(dx,dz){a(dx,dz);if(PF){PF.p.x+=dx;PF.p.z+=dz}}}

function pferdTaste(){if(!P1||pausiert())return;if(OW.gruft){toast('Hier ist kein Platz für ein Pferd',1.2);return}pferdRuf()}
$('bRo').addEventListener('pointerdown',e=>{e.preventDefault();pferdTaste()});

/* ---------- Ein Bild der offenen Welt ---------- */

owTakt=function(dt){if(!D||!P1||OW.reist)return;hofTakt(dt);if(wahl)return;
  if(!OW.gruft){const p=P1.p;if(!OW.bau||OW.bau.s!==OW.da){const a=Math.abs(p.x)>212?Math.sign(p.x):0,b=Math.abs(p.z)>212?Math.sign(p.z):0;if((a||b)&&kartT(OW.i+a,OW.j+b)!=='.'){SIG.length=0;ankerNach(OW.i+a,OW.j+b);KO.geist.clear()}}
    if(!zuTief(p.x,p.z)){OW.uf=[OW.i*SG+p.x,OW.j*SG+p.z]}else if(OW.uf){const x=OW.uf[0]-OW.i*SG,z=OW.uf[1]-OW.j*SG;if(Math.hypot(p.x-x,p.z-z)<30){if(!zuTief(p.x,z))p.z=z;else if(!zuTief(x,p.z))p.x=x;else{p.x=x;p.z=z}if((weT-=dt)<=0){weT=6;hint('Hier wird das Wasser zu tief.',2.4)}}}
    fensterTakt(p.x,p.z)||fernTakt()||(MASKQ.length&&maskeTakt())||(NAVQ.length&&navTakt());bauTakt(FE.job?3:7);if(OW.bau===null&&OW.da&&OW.neuName!==OW.da.k){OW.neuName=OW.da.k;ortNamen(OW.da)}wegelagerer(dt)}
  else{fensterTakt(P1.p.x,P1.p.z);if(VA){const l=Math.hypot(P1.p.x,P1.p.z);if(l>178){P1.p.x*=178/l;P1.p.z*=178/l}}}
  kampfTakt(dt);truppTakt(dt);dingTakt(dt);signalTakt(dt);beutelTakt(dt);beutTakt(dt);erholTakt(dt);if(pluT>0&&(pluT-=dt)<=0)$('spP').classList.remove('on');if((kiT-=dt)<=0){kiT=1;auftragTakt();zielPruef();if(time-(OW.spZ||0)>20){OW.spZ=time;speichern()}}tagTakt(dt)};
/* Stolpert die Rechnung einmal, läuft das Zusammenspiel trotzdem weiter */
{const a=sim;let fz=0;sim=function(dt){try{a(dt)}catch(e){CT=CT0;if(fz++<8)console.error('Bild',e)}if(!D||!P1||laedt)return;explTakt(dt);bossTakt(dt);koopTakt(dt);totTakt(dt);leuteHud()}}
/* Zeitlupe würde euch auseinanderlaufen lassen: zu mehreren bleibt nur die rote Markierung */
{const a=zlTakt;zlTakt=function(dt){const r=a(dt);return MP()&&!KI.an?dt:r}}
