/* ========== Zehn weitere Helden: Körper, Fähigkeiten, Zeichen ========== */
(()=>{
const H2={ /* k: [Name, Farbe1, Farbe2, Leuchten, Tempo, Leben, Größe, Halle, Text] */
sand:['Sandor','#b8894e','#7a3f2a','#ffdf8a',12,230,2.3,.76,'Er besteht aus Sand und verliert ihn beim Laufen. Was liegt, wird zur Waffe.'],
puppe:['Puppenspieler','#2c1438','#d9b45a','#ff4d6d',9,200,2.5,.72,'Lässt Riesenpuppen an seinen Fäden tanzen und schießt Nadeln.']};
const SL={richt:['balken','nagelhagel','dachstuhl','richtschlag'],magnetra:['magzug','schrottkreis','polstoss','railnagel'],sand:['sandball','treibsand','sandkobold','sandgross'],bass:['schallstoss','beat','drop','basswand'],
tinte:['klecks','malmonster','tintenflut','pinsel'],imker:['stachel','schwarm','wabe','koenigin'],schrott:['schrottwurf','wachsen','muellregen','schrottwache'],portal:['torschuss','torsprung','falltor','torkreis'],
magma:['nudelholz','lavafleck','vulkan','backofen'],puppe:['nadeln','spinne','schlange','adler']};
/* Fähigkeiten: [Name, Text, Abklingzeit, Reichweite, Mana, Zeichen, Halten] */
const F={
balken:['Balkenwurf','Ein Dachbalken wirbelt durch die Reihen',1.2,40,8,'M3 16L19 4l2 3L5 19z'],nagelhagel:['Nagelhagel','Zwölf lange Nägel nageln Gegner fest',3,60,12,'M5 3v14l-1 4M12 3v14l-1 4M19 3v14l-1 4M3 3h4M10 3h4M17 3h4'],
dachstuhl:['Richtfest','Ein Dachstuhl wächst hoch, dann kracht er zusammen',11,60,32,'M3 13l9-9 9 9M6 11v10M18 11v10M6 15h12M12 4v11'],richtschlag:['Axtschlag','Ein Schlag, der den Boden aufreißt',4,0,14,'M5 21L15 7M12 3c5 0 9 3 9 8l-6-1z'],
magzug:['Magnetsog','Alles wird auf einen Punkt gezogen und zusammengestaucht',7,60,22,'M5 4v9a7 7 0 0 0 14 0V4h-4v9a3 3 0 0 1-6 0V4zM5 8h4M15 8h4'],schrottkreis:['Metallsturm','Klingen kreisen um dich und schießen dann los',8,50,26,'M12 3l3 4h-6zM21 12l-4 3V9zM12 21l-3-4h6zM3 12l4-3v6z'],
polstoss:['Polstoß','Stößt alles rundherum weit weg',4,0,14,'M12 9a3 3 0 1 0 .01 0M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M19 19l-3-3M19 5l-3 3M5 19l3-3'],railnagel:['Stahllanze','Ein Schuss, der alles auf einer Linie durchschlägt',3,90,14,'M3 21L21 3M21 3h-7M21 3v7M4 15l5 5'],
schallstoss:['Schallstoß','Ein Kegel aus Schall wirft um',1.5,20,8,'M4 9v6h3l5 4V5L7 9zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14'],beat:['Dauerbeat','Halten: Druckwellen im Takt',0,0,14,'M3 12h3l2-7 4 14 3-10 2 3h4',1],
drop:['The Drop','Erst Stille, dann der größte Schlag',13,60,34,'M12 3v12M7 10l5 5 5-5M3 19h18M5 22h14'],basswand:['Bassfaust','Schallwände brechen Mauern auf einer Linie',5,45,16,'M4 6v12M9 3v18M14 6v12M19 9v6'],
klecks:['Klecks','Ein dicker Tintenball, der platzt',1,60,7,'M12 3c2 5 7 7 7 12a7 6 0 0 1-14 0c0-5 5-7 7-12z'],malmonster:['Malmonster','Drei gemalte Viecher springen los',14,0,30,'M5 21V11a7 7 0 0 1 14 0v10l-3-3-2 3-2-3-2 3-2-3zM9 10h.01M15 10h.01'],
tintenflut:['Tintenflut','Ein schwarzer See, aus dem Arme greifen',9,60,24,'M3 14c3-3 6 3 9 0s6-3 9 0M3 19c3-3 6 3 9 0s6-3 9 0M8 9V5M16 10V7'],pinsel:['Pinselstrich','Ein riesiger Strich quer über das Feld',3,40,12,'M4 20c2-6 6-4 6-8M9 13l10-10 2 2-10 10'],
stachel:['Stachelbienen','Fünf Bienen suchen sich ihr Ziel',1,70,8,'M3 12h12M15 8l6 4-6 4zM7 8v8M11 8v8'],schwarm:['Schwarm','Eine summende Wolke verfolgt die Gegner',9,60,24,'M6 8h.01M12 5h.01M18 9h.01M8 14h.01M15 13h.01M11 19h.01M18 17h.01'],
wabe:['Honigfalle','Klebt alles am Boden fest',8,60,18,'M12 3l8 4.500v9L12 21l-8-4.500v-9z'],koenigin:['Königin','Die große Bienenkönigin fliegt mit',20,0,36,'M5 8l3 4 4-7 4 7 3-4-2 10H7z'],
schrottwurf:['Schrottwurf','Ein Klumpen Schrott, der in Stücke fliegt',1.4,50,8,'M7 4l9 2 4 8-7 7-9-4V9z'],wachsen:['Schrottrüstung','14 Sekunden riesig, jeder Schritt bebt',18,0,34,'M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5'],
muellregen:['Müllhalde','Schrott regnet vom Himmel',10,60,30,'M5 3l3 4-4 2zM14 4h5v5h-5zM9 11h5l-2 5zM3 21h18'],schrottwache:['Schrottwachen','Zwei Blechkerle stehen auf',18,0,30,'M7 4h10v6H7zM9 7h.01M15 7h.01M8 11h8v6H8zM9 17v4M15 17v4'],
torschuss:['Torschuss','Schüsse fallen aus einem Tor über dem Ziel',2,70,10,'M5 6a7 3 0 1 0 14 0a7 3 0 1 0-14 0M12 10v11M8 17l4 4 4-4'],torsprung:['Torsprung','Rein hier, raus dort',3,45,10,'M5 6a3 6 0 1 0 .01 0M19 6a3 6 0 1 0 .01 0M9 12h6M13 9l3 3-3 3'],
falltor:['Falltür','Gegner fallen durch den Boden und vom Himmel wieder herunter',10,60,28,'M4 4a8 3 0 1 0 16 0a8 3 0 1 0-16 0M4 20a8 3 0 1 0 16 0a8 3 0 1 0-16 0M12 9v7'],torkreis:['Torkreis','Sechs Tore feuern auf die Mitte',12,60,32,'M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M18 18l-3-3M18 6l-3 3M6 18l3-3'],
nudelholz:['Nudelholz','Rollt alles platt',2.5,40,10,'M6 8h12v8H6zM2 12h4M18 12h4'],lavafleck:['Lavapfütze','Heißer Brei, in dem alles brennt',8,60,22,'M3 17c2-3 4 1 6-2s4 2 6-1 4 1 6 0v6H3zM8 8v3M13 5v4M18 8v2'],
vulkan:['Vulkan','Ein kleiner Berg, der gar nicht klein wütet',15,60,36,'M3 21l6-12h6l6 12zM12 3v3M7 4l2 3M17 4l-2 3'],backofen:['Ofenhitze','Halten: Glut aus beiden Händen',0,16,13,'M12 3c5 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3z',1],
nadeln:['Nadeln','Eine große Nadel, die sehr weit fliegt und durch mehrere Gegner geht',.8,140,0,'M4 20L18 6M15 5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M3 12l7-7M12 21l7-7'],
spinne:['Spinne','Eine Riesenspinne jagt im weiten Umkreis Helden, Truppen und Fahrzeuge und holt Flieger am Faden herunter',24,0,34,'M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M9 11L4 8 2 12M15 11l5-3 2 4M9 14l-4 2-1 5M15 14l4 2 1 5M10 9L8 4M14 9l2-5'],
schlange:['Schlange','Jagt im weiten Umkreis, verschlingt Truppen, beißt Helden und bespuckt Flieger',24,0,32,'M5 20c10 0 12-3 8-6s-6-7 2-9c3-1 5 1 5 3l-4 1M18 5h.01'],
adler:['Adler','Markiert Feinde im ganzen Umkreis: sie nehmen kurz mehr Schaden',24,0,26,'M12 8v10M12 10C9 5 5 4 2 5c2 5 5 7 10 7M12 10c3-5 7-6 10-5-2 5-5 7-10 7M9 21l3-3 3 3']};

for(const[k,h]of Object.entries(H2)){const[n,c1,c2,mc,spd,hp,hoehe,halle,t]=h;WLOOK[k]={c1,c2,mc};
  BE[k]={n,t,spd,hp,slots:SL[k],h:hoehe,r:hoehe>2.3?.7:.5,sz:1,jump:12,held:1,rig:'voltara'};HD[k]={o:'helden',ab:1,k:{}};NEUE.push(k)}
for(const[k,[n,t,cd,rng,m,ic,hold]]of Object.entries(F)){SP[k]={n,t,cd,rng,m};if(hold)SP[k].hold=1;IC[k]=ic;RUM[k]=[.4,.55,220]}

/* ---------- Körper ---------- */
function koerper(o={}){const P=shTeile(),{b,h,lL,lR,aL,aR}=P,haut=o.haut||'skinM',hose=o.hose||'dark',stf=o.stf||'dark';
  shRumpf(b,{hals:haut});shGesicht(h,haut,o.auge||'black');
  for(const p of[lL,lR]){p.box(-1,1,-5,1,-1,1,hose);p.box(-1,1,-9,-6,-1,1,stf);p.box(-1,1,-10,-10,-1,3,stf)}
  for(const p of[aL,aR]){p.box(-1,1,-4,1,-1,1,o.arm||'base');p.box(-1,1,-9,-5,-1,1,o.unter||'base');p.box(-1,1,-10,-10,-1,1,o.hand||haut)}return P}
const haar=(h,c,lang=0)=>{h.box(-3,3,4,6,-3,2,c,(x,y,z)=>!(y===4&&z>-1&&Math.abs(x)<3)&&!(y===6&&Math.abs(x)===3));h.box(-3,3,-lang,3,-3,-3,c)};
const rock_=(b,c,saum,tief=4)=>{for(let y=tief;y<=11;y++)disc(b,y,3.4+(11-y)*.25,2.6+(11-y)*.22,y===tief?saum:c)};
const fertig=(P,vs,extra=[])=>shFertig(P,vs,extra.map(e=>e.slice(0,5)),extra.map(e=>[e[0],e[5]||'chs',e[2],e[3],e[4]]));
const umhang=(c,von,bis,w)=>{const p=vp();for(let y=von;y<=bis;y++){const q=w+Math.round((bis-y)*.18);p.box(-q,q,y,y,-3,-3,c)}return p};
Object.assign(MODELL,{
richt(){const HO=0x1e1e24,HEMD=0xe8e2d4,P=koerper({hose:HO,stf:0x5a3a20,arm:HEMD,unter:HEMD}),{b,h,lL,lR,aL,aR}=P;P.sx=6;
  b.box(-4,4,13,20,-2,2,HO,(x,y,z)=>!(z===2&&Math.abs(x)<2));b.box(-1,1,13,20,2,2,HEMD);for(const y of[13,15,17,19]){b.put(-2,y,3,0xe8e8f0);b.put(2,y,3,0xe8e8f0)}b.box(-4,4,11,12,-3,3,'woodD');for(const x of[-4,-2,2,4])b.box(x,x,8,11,3,3,0x7a5a30);b.put(0,12,4,0xf0cc6a);
  for(const p of[lL,lR]){p.box(-2,2,-9,-6,-1,1,HO);p.put(0,-2,2,0xe8e8f0)}for(const p of[aL,aR])p.box(-2,2,-4,-2,-2,2,HEMD);
  h.box(-2,2,-3,0,3,3,0x6a3f1e,(x,y)=>!(y===0&&Math.abs(x)<2));h.box(-5,5,5,5,-5,5,HO,(x,y,z)=>Math.hypot(x,z)<=5.4);h.box(-3,3,6,9,-3,3,HO,(x,y,z)=>!(Math.abs(x)===3&&Math.abs(z)===3));h.box(-3,3,6,6,3,3,'a');
  const axt=vp();axt.box(0,0,-8,15,0,0,'woodM');axt.box(0,0,9,15,1,5,'m_m',(x,y,z)=>Math.abs(y-12)<=z*.7+.5);axt.box(0,0,9,15,5,5,0xe8eef8);
  const bal=vp();bal.box(-12,12,0,2,-1,1,(x,y,z)=>x%7===0?'woodD':'woodM');return fertig(P,.1,[['ax',axt,-9,9,2,'wrR'],['bal',bal,0,22,-4]])},
magnetra(){const S_=0xb8c2d0,P=koerper({arm:'base',unter:S_,hand:S_,hose:'base',stf:S_}),{b,h,lL,lR,aL,aR}=P;
  b.box(-3,3,15,19,3,3,S_,(x,y)=>!(y<17&&Math.abs(x)>2));b.put(0,17,4,'ml_m');rock_(b,'base',S_,8);haar(h,0xf2f2fa,3);h.box(-3,3,5,5,3,3,S_);for(const s of[-1,1]){h.box(s*3,s*3,5,10,1,2,S_);h.put(s*2,10,2,'m_m')}
  const m=vp();for(let a=0;a<6;a++){const w=a/6*TAU,x=Math.round(Math.cos(w)*11),y=Math.round(Math.sin(w)*9);m.box(x-1,x+1,y-1,y+1,0,0,a%2?S_:0x7d8798);m.put(x,y,1,'m_m')}
  return fertig(P,.092,[['c1',umhang('a',3,20,3),0,0,0],['orb',m,0,17,-6]])},
sand(){const T1_=0xd9b06a,T2_=0xb8894e,H=0xc98f62,sa=(x,y,z)=>hsh(x,y,z)<.5?T1_:T2_,P=koerper({haut:H,arm:H,unter:H,hose:sa,stf:0x7a3f2a,auge:'ml_m'}),{b,h,lL,lR,aL,aR}=P;P.sx=7;
  b.box(-5,5,13,20,-3,3,H,(x,y,z)=>!(Math.abs(x)===5&&(y<16||Math.abs(z)===3)));for(let y=13;y<=17;y+=2)for(const x of[-2,-1,1,2])b.put(x,y,3,0xb27a4e);b.stab([-4,21,4],[4,12,4],.6,'a');b.box(-4,4,11,12,-3,3,'a');b.box(-2,2,6,10,3,3,'a',(x,y)=>y>6||Math.abs(x)<2);
  h.box(-3,3,-3,1,2,3,0x4a2c14,(x,y)=>!(y===1&&Math.abs(x)<2)&&!(y===-3&&Math.abs(x)===3));h.put(0,0,3,'skinD');h.box(-3,3,4,7,-3,3,T1_,(x,y,z)=>!(y===7&&Math.abs(x)===3)&&!(y===4&&z>2&&Math.abs(x)<3));h.box(-3,3,5,5,3,3,'a');h.put(0,6,4,'m_m');h.box(-1,1,-4,3,-4,-4,T1_);
  for(const p of[lL,lR])p.box(-2,2,-6,-1,-2,2,sa,(x,y,z)=>!(Math.abs(x)===2&&Math.abs(z)===2));for(const p of[aL,aR]){p.box(-2,2,-2,1,-2,2,sa);p.box(-2,2,-9,-8,-2,2,0x7a3f2a,(x,y,z)=>Math.abs(x)===2||Math.abs(z)===2)}
  return fertig(P,.099)},
bass(){const P=koerper({arm:'skinM',unter:'dark',hand:'a',stf:'a',auge:'ml_m'}),{b,h,aL,aR,lL,lR}=P;P.sx=6;
  b.box(-5,5,13,20,-3,2,'base',(x,y,z)=>!(Math.abs(x)===5&&y<15));b.box(-1,1,13,19,3,3,'a');for(let x=-2;x<=2;x++)for(let y=14;y<=18;y++){const d=Math.hypot(x,y-16);if(d<=2.3)b.put(x,y,4,d<1?'ml_m':d<1.7?'dark':'m_m')}
  haar(h,'a');h.box(0,0,6,10,-3,3,'a',(x,y,z)=>y<11-Math.abs(z)*.8);h.box(-2,2,2,2,3,3,'m_m');for(const s of[-1,1])h.box(s*3,s*4,0,4,-1,1,'dark');h.box(-3,3,5,5,0,0,'dark');
  const box=()=>{const p=vp();p.box(-3,3,0,8,-3,3,0x17141f);for(let x=-2;x<=2;x++)for(let y=0;y<=8;y++){const d=Math.min(Math.hypot(x,y-2.5),Math.hypot(x,y-6.5)*1.4);if(d<=2)p.put(x,y,4,d<1?0xc8c8d8:'m_m')}p.box(-3,3,9,9,-3,3,'a');return p};
  for(const p of[lL,lR])p.box(-2,2,-10,-9,-2,3,'a');return fertig(P,.099,[['bxL',box(),8,18,-1],['bxR',box(),-8,18,-1]])},
tinte(){const P=koerper({haut:0xf4f1e6,hose:'base',stf:'dark',auge:'ml_m'}),{b,h,aR}=P;
  rock_(b,'base','a',5);for(let i=0;i<40;i++){const x=Math.round(hsh(i,1,2)*8-4),y=Math.round(hsh(i,2,3)*13+6);b.put(x,y,3,hsh(i,3,4)<.5?'m_m':'a')}
  h.box(-5,5,5,5,-5,5,'base',(x,y,z)=>Math.hypot(x,z)<=5);h.box(-4,3,6,7,-4,3,'base',(x,y,z)=>Math.hypot(x+.5,z+.5)<=4.2);h.put(-1,8,-1,'a');haar(h,'dark',2);h.put(2,1,3,'m_m');
  const pin=vp();pin.box(0,0,-7,16,0,0,'woodM');pin.box(-1,1,17,18,-1,1,0xc8c8d8);pin.box(-1,1,19,22,-1,1,'m_m',(x,y,z)=>y<22||(x===0&&z===0));pin.put(0,23,0,'m_m');
  return fertig(P,.089,[['pin',pin,-7,9,2,'wrR'],['c1',umhang('dark',6,20,3),0,0,0]])},
imker(){const Y=0xf2b81e,K=0x2b2118,str=(x,y,z)=>(y>>1)&1?Y:K,P=koerper({arm:Y,unter:K,hand:K,hose:K,stf:Y}),{b,h,lL,lR,aL,aR}=P,fl=s=>{const p=vp();for(let x=0;x<=12;x++){const t=Math.round(Math.sin(x/12*Math.PI)*4);for(let y=-t+(x>>1);y<=t+(x>>1);y++)p.put(s*x,y,0,Math.abs(y-(x>>1))>=t||x%4===0?0xbfe8ff:0xeaf8ff)}return p};
  b.box(-4,4,13,19,-2,2,str,(x,y,z)=>!(Math.abs(x)===4&&Math.abs(z)===2));for(let y=3;y<=11;y++){const r=y<6?1.5+(y-3)*.8:3.8-(y-9)*.4;disc(b,y,r,r,str)}haar(h,0x6a3a18,2);h.box(-3,3,6,6,-2,2,Y);for(const x of[-3,0,3])h.box(x,x,7,x?8:9,0,0,Y);for(const s of[-1,1]){h.stab([s,7,1],[s*4,11,3],.4,K);h.put(s*4,12,3,'m_m')}
  const sp_=vp();sp_.box(0,0,-6,14,0,0,K);sp_.box(-1,1,15,17,-1,1,'m_m');sp_.box(0,0,18,21,0,0,0xfff4c0);
  return fertig(P,.092,[['wiL',fl(1),2,18,-4],['wiR',fl(-1),-2,18,-4],['sp',sp_,-7,9,2,'wrR']])},
schrott(){const M1=0x6d7368,M2=0x4c514a,RO=0xc2682c,met=(x,y,z)=>{const r=hsh(x>>1,y>>1,z>>1);return r<.4?M1:r<.75?M2:RO},P=koerper({arm:met,unter:met,hand:M2,hose:M2,stf:met,auge:'ml_m'}),{b,h,lL,lR,aL,aR}=P;P.sx=7;
  b.box(-6,6,13,21,-3,3,met,(x,y,z)=>!(Math.abs(x)===6&&(y<15||Math.abs(z)===3)));for(let x=-3;x<=3;x++)for(let y=14;y<=20;y++){const d=Math.hypot(x,y-17);if(d<=3&&(d>2||d<1.2))b.put(x,y,4,d<1.2?'ml_m':RO)}
  for(const s of[-1,1]){b.box(s*6,s*9,20,23,-3,3,met,(x,y,z)=>hsh(x,y,z)>.15);b.stab([s*7,23,0],[s*10,28,-1],.6,RO)}
  h.box(-3,3,-1,4,-3,2,M2);h.box(-2,2,2,2,3,3,'m_m');h.box(-2,2,0,0,3,3,M1,x=>x%2===0);h.box(-3,3,5,6,-3,2,0xf0c040,(x,y,z)=>Math.abs(x)===3||z===-3||z===2);for(const x of[-3,-1,1,3])for(const z of[-3,2])h.box(x,x,7,8,z,z,0xf0c040);h.put(0,6,3,'m_m');
  for(const p of[aL,aR]){p.box(-3,3,-11,-5,-3,3,met,(x,y,z)=>!(Math.abs(x)===3&&Math.abs(z)===3))}for(const p of[lL,lR])p.box(-2,2,-10,-7,-2,3,met);
  return fertig(P,.108,[['c1',umhang((x,y)=>hsh(x,y,5)<.2?RO:0x3a2a2a,4,20,5),0,0,0]])},
portal(){const O=0xd2622a,W=0xf6eee0,P=koerper({haut:O,hand:'dark',hose:'a',stf:'dark',auge:'ml_m'}),{b,h,aL,aR}=P;
  b.box(-3,3,13,19,3,3,'a');b.box(-1,1,13,19,3,3,W);b.box(-4,4,19,21,-3,3,0x6a3aa8,(x,y,z)=>Math.hypot(x,z)<=4);h.box(-3,3,0,5,-3,2,O);h.box(-2,2,0,1,3,4,W);h.put(0,1,5,'black');for(const s of[-1,1]){h.put(s*2,3,3,'ml_m');h.box(s*2,s*3,6,7,-1,0,O);h.box(s*3,s*3,8,9,-1,0,'black');h.box(s*4,s*4,1,2,-1,1,W)}
  const sw=vp();for(let i=0;i<=14;i++){const r=i<5?1+i*.3:i<11?2.6:2.6-(i-10)*.55,y=Math.round(i*i*.045),z=-i;sw.box(-Math.round(r),Math.round(r),y-Math.round(r*.7),y+Math.round(r*.7),z,z,i>10?W:O)}
  const tor=vp();for(let x=-9;x<=9;x++)for(let y=-9;y<=9;y++){const d=Math.hypot(x,y);if(d<=9&&d>7.6)tor.put(x,y,0,'m_m')}
  return fertig(P,.092,[['sw',sw,0,11,-3,'hip'],['orb',tor,0,17,-7],['c1',umhang(0x6a3aa8,8,20,3),0,0,0]])},
magma(){const W=0xe9e2d0,GR=0xd8d8e0,P=koerper({hose:0x8a6a5a,stf:0x7a2a2a,arm:'base',unter:'skinM'}),{b,h,aL,aR}=P;
  rock_(b,(x,y,z)=>(x+y*2)%5===0?0x8a5a92:'base','base',2);b.box(-3,3,3,16,4,4,W,(x,y,z)=>y<12||Math.abs(x)<3);for(const[x,y]of[[-2,5],[2,8],[0,11],[-1,14],[2,4]])b.put(x,y,5,0xd84a3a);
  h.box(-3,3,3,6,-3,2,GR,(x,y,z)=>!(y<4&&z>-1&&Math.abs(x)<3));disc(h,7,2,2,GR);disc(h,8,2,2,GR);disc(h,9,1.2,1.2,GR);h.box(-3,3,2,2,3,3,0x2a2a30,x=>x!==0);h.put(-1,2,3,'ml_m');h.put(1,2,3,'ml_m');h.put(0,0,3,'lip');
  const nh=vp();nh.box(-2,2,4,14,-2,2,0xd8a860,(x,y,z)=>!(Math.abs(x)===2&&Math.abs(z)===2));nh.box(0,0,0,3,0,0,0x7a3a20);nh.box(0,0,15,18,0,0,0x7a3a20);
  return fertig(P,.088,[['nh',nh,-7,9,2,'wrR']])},
puppe(){const G=0xd9b45a,P=koerper({haut:0xf2eee8,hand:'a',hose:'dark',stf:'dark',auge:'ml_m'}),{b,h,lL,lR,aL,aR}=P;
  for(let y=2;y<=11;y++)disc(b,y,3+(11-y)*.3,2.4+(11-y)*.25,(x,yy,z)=>yy===2?'a':'base');b.carve((x,y,z)=>y<11&&z>1&&Math.abs(x)<=1);for(const y of[13,15,17])b.put(0,y,3,G);b.box(-4,4,20,23,-3,-2,'base',(x,y)=>y<22||Math.abs(x)>2);
  h.box(0,0,0,4,3,3,'dark');h.put(-1,0,3,'m_m');h.put(1,0,3,'m_m');h.box(-4,4,5,5,-4,4,'dark',(x,y,z)=>Math.hypot(x,z)<=4.4);for(let y=6;y<=13;y++)disc(h,y,2.6,2.6,y===7?'a':'dark');
  return fertig(P,.1,[['c1',umhang((x,y)=>Math.abs(x)%4===0?'a':'base',2,20,3),0,0,0]])}});

/* ---------- Bewegung ---------- */
{const alt=Being.prototype.anim;Being.prototype.anim=function(dt,m){alt.call(this,dt,m);const b=this.b,t=time+this.id*1.3,k=this.kind;if(!H2[k])return;
  if(b.orb){b.orb.rotation.z=t*(k==='portal'?2.2:.7)}
  if(b.wiL){const w=-.25+Math.sin(t*(this.sp>1?38:22))*.35;b.wiL.rotation.set(0,w,.15);b.wiR.rotation.set(0,-w,-.15)}
  if(b.bxL){const s=1+Math.max(0,Math.sin(t*12.5))**8*.12;b.bxL.scale.setScalar(s);b.bxR.scale.setScalar(s)}
  if(b.sw)b.sw.rotation.set(0,Math.sin(t*3)*.35,0);if(b.bal)b.bal.rotation.z=.35}}

/* ---------- Werkzeug ---------- */
const col=h=>hdr(h,3);
const GEO={};const geo=(k,f,s)=>GEO[k]||(GEO[k]=voxGeo([{p:f(),o:[0,0,0]}],s,lackFarbe({})));
const netz=(g,p)=>{const m=new THREE.Mesh(g,voxMat({r:.7}));m.castShadow=true;m.frustumCulled=false;if(p)m.position.copy(p);scene.add(m);return m};
const weg=m=>{scene.remove(m);m.material.dispose()};
const kl=(n,f)=>{const p=new VoxPart(980+n);f(p);return p};
const rund=(r,f=Math.random)=>{const a=R(0,TAU),l=Math.sqrt(f())*r;return[Math.cos(a)*l,Math.sin(a)*l]};
const kreis=(p,r,c,dicke=.12,y=.2,n=30)=>{let A=null;for(let i=0;i<=n;i++){const a=i/n*TAU,B=new V3(p.x+Math.cos(a)*r,p.y+y,p.z+Math.sin(a)*r);if(A)beam(A,B,dicke,c,.7);A=B}};
const flach=d=>{const l=Math.hypot(d.x,d.z)||1;return new V3(d.x/l,0,d.z/l)};
const brich=(x,y,z,r,s)=>{if(chunkAt(x,y,z,.4)>=0)blast(x,y,z,r,s*PW.w,.7)};
const knall=(p,r,dm,hoch=8,weit=10)=>{targets(p,r,o=>{const q=cen(o),dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1;hurt(o,dm);tossV(o,dx/l*weit,R(hoch*.6,hoch),dz/l*weit,4)});brich(p.x,p.y+1,p.z,Math.min(3.5,r*.6),110)};
const staub=(p,n,r=1,art='dust')=>{for(let i=0;i<n;i++){const[x,z]=rund(r);puff(p.x+x,p.y+.2,p.z+z,art,R(.7,1.6))}};
/* Fläche, die eine Weile wirkt */
const feld=(p,r,dauer,takt,tick,mal)=>{let k=0;ef({upd(dt){if(mal)mal(this.t,dt);if((k-=dt)<=0){k=takt;targets(p,r,tick)}return this.t<dauer}})};
/* Etwas, das nach vorn rollt oder fliegt und jeden einmal trifft */
const lauf=(C,v,weite,r,y,dm,mesh,mal,stoß=9)=>{const d=flach(C.dir()),p=C.base.clone().addScaledVector(d,1.5),done=new Set();let n=0;
  ef({upd(dt){p.addScaledVector(d,v*dt);n+=v*dt;p.y=groundH(p.x,p.z)+y;if(mesh){mesh.position.copy(p)}mal&&mal(p,d,this.t,dt);
    targets(p,r,o=>{if(done.has(o))return;done.add(o);hurt(o,dm);tossV(o,d.x*stoß,R(4,7),d.z*stoß,3)});brich(p.x,p.y+.6,p.z,1.8,80);return n<weite},end(){if(mesh)weg(mesh)}})};
/* Helfer, die selbst jagen */
function diener(C,g,n,{leben=14,tempo=7,dm=26,r=1.8,takt=.8,hoehe=0,c,huepf=0,ab=2.5}={}){const u=C.u,B=C.base;for(let i=0;i<n;i++){const a=(u?u.yawT:0)+(i-(n-1)/2)*1.2,p=new V3(B.x+Math.sin(a)*ab,0,B.z+Math.cos(a)*ab);p.y=groundH(p.x,p.z);const m=netz(g,p);m.scale.setScalar(.01);let cd=.6+i*.2,schlag=0;staub(p,6);
  ef({upd(dt){const s=Math.min(1,this.t*2,Math.max(.01,(leben-this.t)*2));const t=nearestT(p,30,null,false);let geht=false;
    if(t){const q=cen(t),dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1;m.rotation.y=Math.atan2(dx,dz);if(l>r){p.x+=dx/l*tempo*dt;p.z+=dz/l*tempo*dt;geht=true}else if((cd-=dt)<=0){cd=takt;schlag=1;const z=new V3(q.x,groundH(q.x,q.z)+.8,q.z);knall(z,r,dm,6,7);SND.burst(z.x,z.z,{v:.3,f:900,t:.25,sub:60,w:.4,r:4000})}}
    schlag=Math.max(0,schlag-dt*4);p.y=groundH(p.x,p.z)+hoehe+(huepf&&geht?Math.abs(Math.sin(this.t*9+i))*huepf:0)+(hoehe?Math.sin(this.t*3)*.25:0);m.position.copy(p);m.rotation.x=schlag*.6;m.rotation.z=geht?Math.sin(this.t*7)*.08:0;m.scale.setScalar(Math.max(.01,s));if(c&&Math.random()<.3)gl2(p.x+R(-1,1),p.y+R(0,2),p.z+R(-1,1),c,R(.04,.1),R(.3,.7));return this.t<leben},end(){staub(p,5);weg(m)}})}}
const figur=(k,n,koerp,arm,kopf,auge)=>geo(k,()=>kl(n,p=>{p.box(-4,-2,0,7,-2,1,arm);p.box(2,4,0,7,-2,1,arm);p.box(-5,5,8,17,-3,3,koerp);p.box(-9,-6,5,17,-2,2,arm);p.box(6,9,5,17,-2,2,arm);p.box(-9,-6,2,4,-2,3,kopf);p.box(6,9,2,4,-2,3,kopf);p.box(-3,3,18,24,-3,3,kopf);p.put(-1,21,4,auge);p.put(1,21,4,auge);p.put(-2,21,4,auge);p.put(2,21,4,auge)}),.16);

/* ---------- Kräfte ---------- */
Object.assign(CAST,{
/* Richtmeister */
balken(C){const g=geo('balken',()=>kl(0,p=>p.box(-18,18,-2,2,-2,2,(x,y,z)=>Math.abs(x)>16?0x7a4a22:x%9===0?0x8a5a2c:0xc8894a)),.12),m=netz(g);SND.whoosh(null,0,160,700,.5,.7);lauf(C,30,34,2.3,1.3,70,m,(p,d,t)=>{m.rotation.set(0,t*14,0)})},
nagelhagel(C,T){for(let i=0;i<12;i++)later(i*.05,()=>{const s=C.src(),d=T.p.clone().add(new V3(R(-2.5,2.5),R(-.5,.8),R(-2.5,2.5))).sub(s).normalize();SND.ton(1400,700,.06,.04,'square');schuss({p:s,v:d.multiplyScalar(60),r:.45,trail(q){const v=q.v.clone().normalize();beam(q.p.clone().addScaledVector(v,-1.1),q.p.clone(),.09,[5,5,6])},hit(q){hit(q.p,1,24,20,{sh:.05,push:.3});targets(q.p,1.4,o=>festhalten(o,3));for(let k=0;k<3;k++)spark(q.p.x,q.p.y,q.p.z,R(-4,4),R(0,4),R(-4,4))}})})},
dachstuhl(C,T){const p=onG(T.p.x,T.p.z),g=geo('stuhl',()=>kl(1,v=>{const H='woodM';const h=0xc8894a,d=0x8a5a2c;for(const x of[-18,18])for(const z of[-14,0,14])v.box(x-1,x+1,0,22,z-1,z+1,d);for(const x of[-18,18])v.box(x-1,x+1,22,24,-16,16,h);for(const z of[-14,0,14]){v.box(-19,19,22,23,z-1,z+1,h);v.stab([-19,23,z],[0,39,z],1.2,h);v.stab([19,23,z],[0,39,z],1.2,h);v.box(-1,0,23,38,z,z,d)}v.box(-1,1,38,40,-16,16,h);v.box(-2,2,41,45,-2,2,0x2f7a3a);v.put(0,46,0,0xe83a3a)}),.2),m=netz(g,p);m.rotation.y=C.u?C.u.yawT:0;SND.whoosh(p.x,p.z,200,900,.8,.7);
  ef({upd(){const t=this.t,auf=Math.min(1,t/.7),fall=clamp((t-2.3)/.35,0,1);m.scale.set(1,Math.max(.02,auf*(1-fall*.85)),1);if(t<2.3)targets(p,4.2,o=>festhalten(o,.3));return t<3},end(){weg(m)}});
  for(const d of[.2,.45,.65])later(d,()=>{SND.klinge(p,2,1);staub(p,5,4)});later(2.6,()=>{SND.boom(p.x,p.z,1);knall(p.clone().setY(p.y+1),6.5,130,10,9);ring(p,C.c.map(v=>v*.4),10,.5);shake+=.5;for(let i=0;i<40;i++)rock(p.x+R(-4,4),p.y+R(1,6),p.z+R(-4,4),R(-6,6),R(2,9),R(-6,6),R(.12,.35),i%2?0xc8894a:0x8a5a2c)})},
richtschlag(C){const u=C.u,d=flach(C.dir()),B=C.base.clone();if(u)u.hb=1;SND.whoosh(null,0,140,800,.35,.7);later(.18,()=>{for(let i=1;i<=7;i++)later(i*.05,()=>{const x=B.x+d.x*i*2.2,z=B.z+d.z*i*2.2,q=new V3(x,groundH(x,z)+.6,z);knall(q,2.6,75,9,5);crater(x,z,1.5,.45);staub(q,4);for(let k=0;k<6;k++)rock(x,q.y,z,R(-4,4),R(4,10),R(-4,4),R(.1,.28))});SND.boom(B.x,B.z,.8);shake+=.35})},
/* Magnetra */
magzug(C,T){const p=onG(T.p.x,T.p.z),m_=p.clone().setY(p.y+3.5),c=C.c,L=new Set();SND.ton(60,400,2,.14,'sawtooth');
  ef({upd(dt){targets(m_,11,o=>{if(o.art!=='ramme'&&o.art!=='gen')L.add(o)});let i=0;for(const o of L){i++;if(!o.alive&&!o.b||o.weg)continue;const a=i*2.4+this.t*5,r=Math.max(.6,3-this.t*1.4);schwebe(o,m_.x+Math.cos(a)*r,m_.y+Math.sin(i+this.t*3)*1.2,m_.z+Math.sin(a)*r)}for(let k=0;k<3;k++){const r=((3-this.t*2+k*2)%6+6)%6+1;kreis(m_,r,c,.07,0,22)}gl2(m_.x,m_.y,m_.z,c,R(.8,1.4),.15);return this.t<2},
    end(){for(const o of L){const b=koerperVon(o);if(b){b.held=null;b.v.set(R(-9,9),R(6,12),R(-9,9))}if(o.alive)hurt(o,95)}SND.boom(m_.x,m_.z,1);druck(m_,14,1.3);shake+=.4}})},
schrottkreis(C){const u=C.u,g=geo('klinge',()=>kl(2,p=>{p.box(-1,1,0,0,-6,6,(x,y,z)=>x===0?0x7d8798:0xd8e0f0,(x,y,z)=>Math.abs(x)<=1.2-Math.abs(z)*.16)}),.16);
  for(let i=0;i<10;i++){const m=netz(g,C.base);let los=null,v=null;const done=new Set();ef({upd(dt){if(!los){const q=u?u.p:C.base,a=i/10*TAU+this.t*7;m.position.set(q.x+Math.cos(a)*3,q.y+1.4,q.z+Math.sin(a)*3);m.rotation.y=-a;if(this.t>2.2+i*.08){const t=nearestT(m.position,40,null,false);v=(t?cen(t).clone().sub(m.position):flach(C.dir())).normalize().multiplyScalar(48);los=this.t;m.rotation.y=Math.atan2(v.x,v.z);SND.whoosh(m.position.x,m.position.z,900,2400,.2,.4)}}else m.position.addScaledVector(v,dt);
    targets(m.position,1.2,o=>{if(done.has(o))return;done.add(o);hurt(o,46);klirr(o.p,1)});if(los)brich(m.position.x,m.position.y,m.position.z,1.4,50);return!los||this.t-los<.9},end(){weg(m)}})}},
polstoss(C){const p=C.base.clone(),c=C.c;SND.ton(500,60,.6,.16,'square');SND.boom(p.x,p.z,.6);for(let i=0;i<3;i++)later(i*.08,()=>ring(p,c.map(v=>v*.6),10+i*3,.45));druck(p.clone().setY(p.y+1),14,1.4);knall(p.clone().setY(p.y+1),10,48,9,22)},
railnagel(C,T){const a=C.src(),d=T.p.clone().sub(a).normalize(),done=new Set(),c=C.c;let e=a.clone();for(let q=1;q<70;q+=1){const p=a.clone().addScaledVector(d,q);e=p;targets(p,1.2,o=>{if(done.has(o))return;done.add(o);hurt(o,120);tossV(o,d.x*14,5,d.z*14,4)});if(chunkAt(p.x,p.y,p.z,.3)>=0)brich(p.x,p.y,p.z,1.7,150);if(p.y<groundH(p.x,p.z))break}
  SND.ton(2600,120,.3,.14,'sawtooth');ef({upd(){const k=1-this.t/.35;beam(a,e,.22*k,[9,11,14]);beam(a,e,.7*k,c,.4);return k>0}});flash(e.x,e.y,e.z,200,0x6fb4ff);staub(e,4)},
/* Bassbrecher */
schallstoss(C){const a=C.src(),d=flach(C.dir()),n=new V3(-d.z,0,d.x),c=C.c,done=new Set();SND.boom(a.x,a.z,.4);ef({upd(){const l=this.t*55+1,w=l*.45,p=a.clone().addScaledVector(d,l);let A=null;for(let i=0;i<=10;i++){const s=i/10*2-1,B=p.clone().addScaledVector(n,s*w).addScaledVector(d,-s*s*w*.6);if(A){beam(A,B,.14,c);beam(A.clone().setY(A.y+1),B.clone().setY(B.y+1),.07,c,.5)}A=B}targets(p,w+.5,o=>{if(done.has(o))return;done.add(o);hurt(o,44);tossV(o,d.x*11,5,d.z*11,3)});brich(p.x,p.y,p.z,1.5,45);return l<20}})},
drop(C,T){const p=onG(T.p.x,T.p.z),c=C.c;for(let i=0;i<5;i++)later(i*(.34-i*.03),()=>{SND.boom(p.x,p.z,.25);kreis(p,9,c,.2,.3);ef({upd(){kreis(p,9*(1-this.t/.3),c,.14,.3);return this.t<.28}})});
  later(1.8,()=>{SND.boom(p.x,p.z,1.4);SND.ton(90,30,1,.2,'sawtooth');crater(p.x,p.z,6,.8);knall(p.clone().setY(p.y+1),12,170,14,12);for(let i=0;i<5;i++)later(i*.07,()=>ring(p,(i%2?[5,.6,2.6]:c.map(v=>v*.7)),9+i*4,.5));druck(p.clone().setY(p.y+1),24,1.8);shake+=1;flash(p.x,p.y+3,p.z,500,0xff3d9a)})},
basswand(C){const d=flach(C.dir()),n=new V3(-d.z,0,d.x),B=C.base.clone(),c=C.c,done=new Set();for(let i=1;i<=12;i++)later(i*.06,()=>{const x=B.x+d.x*i*3,z=B.z+d.z*i*3,y=groundH(x,z),q=new V3(x,y+1.5,z);SND.burst(x,z,{v:.35,f:300,t:.2,sub:55,w:.4,r:3000});ef({upd(){const h=4*(1-this.t/.3);for(const s of[-1,0,1]){const a=q.clone().addScaledVector(n,s*1.6).setY(y);beam(a,a.clone().setY(y+h),.3,c,.7)}return this.t<.28}});targets(q,3,o=>{if(done.has(o))return;done.add(o);hurt(o,60);tossV(o,d.x*8,9,d.z*8,3)});for(const h of[1,3])brich(x,y+h,z,2.6,120)})},
/* Tintenklecks */
klecks(C,T){const s=C.src(),d=T.p.clone().sub(s).normalize(),c=C.c,g=geo('klecks',()=>kl(4,p=>p.box(-3,3,-3,3,-3,3,(x,y,z)=>hsh(x,y,z)<.3?0x7a5cff:0x1b1d3a,(x,y,z)=>Math.hypot(x,y,z)<=3.6)),.13),m=netz(g,s);SND.ton(300,120,.25,.1,'sine');
  schuss({p:s,v:d.multiplyScalar(36),r:.7,trail(q){m.position.copy(q.p);gl2(q.p.x,q.p.y,q.p.z,c.map(v=>v*.6),R(.15,.3),R(.2,.5))},hit(q){const p=q.p;weg(m);hit(p,3,60,45,{push:1.2});targets(p,3,o=>festhalten(o,1.5));SND.burst(p.x,p.z,{v:.5,f:600,t:.3,sub:70,w:.4,r:3000});for(let i=0;i<30;i++)rock(p.x,p.y,p.z,R(-7,7),R(0,8),R(-7,7),R(.07,.2),i%3?0x1b1d3a:0x7a5cff)}});later(3,()=>{if(m.parent)weg(m)})},
malmonster(C){const g=geo('viech',()=>kl(5,p=>{p.box(-6,6,3,12,-5,5,(x,y,z)=>0x1b1d3a,(x,y,z)=>Math.hypot(x,(y-7)*1.2,z*1.2)<=7);for(const x of[-4,4])p.box(x-1,x+1,0,3,-1,2,0x1b1d3a);for(const s of[-1,1]){p.box(s*3-1,s*3+1,9,11,6,6,0xf4f1e6);p.put(s*3,10,7,0x111111);p.stab([s*4,12,0],[s*7,17,0],.6,0x7a5cff)}p.box(-3,3,5,6,6,6,0xf4f1e6,x=>x%2===0)}),.13);SND.ton(200,900,.4,.1,'triangle');diener(C,g,3,{leben:13,tempo:9,dm:28,r:1.8,takt:.7,huepf:1.1,c:[1.2,.8,3]})},
tintenflut(C,T){const p=onG(T.p.x,T.p.z),c=[1.1,.6,3.4];SND.whoosh(p.x,p.z,600,80,1.2,.7);feld(p,7,4,.5,o=>{hurt(o,20);festhalten(o,.7)},(t)=>{const r=7*Math.min(1,t*2);for(let i=0;i<10;i++){const[x,z]=rund(r);part(p.x+x,p.y+.15,p.z+z,{c:tint([.05,.04,.14],.8,1.4),s0:1.2,s1:2,l:.7,a:.85,v:[0,.1,0],d:1})}kreis(p,r,c,.15,.15);for(let k=0;k<7;k++){const a=k*.9+t*.4,l=2+(k%3)*1.7;let A=new V3(p.x+Math.cos(a)*l,p.y,p.z+Math.sin(a)*l);for(let j=1;j<=5;j++){const B=A.clone().add(new V3(Math.sin(t*5+j+k)*.45,.55,Math.cos(t*4+j+k)*.45));beam(A,B,.34-j*.05,[.06,.03,.2]);A=B}gl2(A.x,A.y,A.z,c,.15,.1)}})},
pinsel(C){const d=flach(C.dir()),n=new V3(-d.z,0,d.x),B=C.base.clone().addScaledVector(d,8),done=new Set(),P_=[];SND.whoosh(null,0,400,1800,.5,.7);
  ef({upd(){const t=this.t,k=Math.min(1,t/.35);const s=-11+22*k,q=B.clone().addScaledVector(n,s).addScaledVector(d,Math.sin(k*Math.PI)*4);q.y=groundH(q.x,q.z)+1;if(k<1){P_.push(q.clone());targets(q,2.6,o=>{if(done.has(o))return;done.add(o);hurt(o,85);tossV(o,n.x*8+d.x*4,7,n.z*8+d.z*4,3)});brich(q.x,q.y,q.z,1.8,80);for(let i=0;i<4;i++)rock(q.x,q.y,q.z,R(-4,4),R(2,7),R(-4,4),R(.1,.2),i%2?0x7a5cff:0x1b1d3a)}const f=Math.max(0,1-(t-.35)/.8);for(let i=1;i<P_.length;i++){beam(P_[i-1],P_[i],.9*Math.min(1,f),[.08,.05,.3]);beam(P_[i-1],P_[i],.25*f,[2,1.2,6])}return t<1.1}})},
/* Imkerin */
stachel(C,T){for(let i=0;i<5;i++)later(i*.07,()=>{const o=C.src(),d=T.p.clone().sub(o).normalize(),sd=new V3(-d.z,0,d.x);SND.ton(260+i*20,300,.3,.04,'sawtooth');schuss({p:o,v:d.multiplyScalar(18).addScaledVector(sd,(i-2)*9).add(new V3(0,R(3,8),0)),sp:40,r:.5,home:T.p.clone().add(new V3(R(-1,1),R(-.4,.6),R(-1,1))),tg:T.o,
  trail(q){const p=q.p;gl2(p.x,p.y,p.z,[5,3.4,.3],.2,.06);gl2(p.x+R(-.2,.2),p.y+R(-.2,.2),p.z+R(-.2,.2),[1,.7,.1],.08,.2);beam(p.clone().addScaledVector(q.v,-.012),p.clone(),.16,[.15,.1,.03])},hit(q){hit(q.p,1.2,38,26,{sh:.05,push:.4});for(let k=0;k<6;k++)spark(q.p.x,q.p.y,q.p.z,R(-4,4),R(0,5),R(-4,4))}})})},
schwarm(C,T){const p=onG(T.p.x,T.p.z),B=[...Array(46)].map(()=>[R(0,TAU),R(.5,4),R(.3,3.5),R(4,11)]);let k=0;SND.ton(180,230,5,.07,'sawtooth');ef({upd(dt){const t=nearestT(p,22,null,false);if(t){const q=cen(t),dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz);if(l>.5){p.x+=dx/l*7*dt;p.z+=dz/l*7*dt}}p.y=groundH(p.x,p.z);
  for(const[a,r,h,v]of B){const w=a+this.t*v,q=new V3(p.x+Math.cos(w)*r,p.y+h+Math.sin(this.t*v+a)*.6,p.z+Math.sin(w)*r);beam(q,q.clone().add(T3.set(-Math.sin(w)*.3,0,Math.cos(w)*.3)),.15,[5,3.2,.2])}if((k-=dt)<=0){k=.35;targets(p.clone().setY(p.y+1.5),4.5,o=>{hurt(o,13);zucken(o)})}return this.t<6}})},
wabe(C,T){const p=onG(T.p.x,T.p.z),c=[5,3,.3];SND.burst(p.x,p.z,{v:.6,f:500,t:.5,sub:60,w:.4,r:3000});feld(p,6.5,4.5,.4,o=>{hurt(o,8);festhalten(o,1)},(t)=>{const r=Math.min(1,t*3);for(const[x,z]of[[0,0],[3.6,0],[-3.6,0],[1.8,3.1],[-1.8,3.1],[1.8,-3.1],[-1.8,-3.1]])kreis(new V3(p.x+x*r,p.y,p.z+z*r),2.05*r,c,.2,.14,6);for(let i=0;i<3;i++){const[x,z]=rund(6);gl2(p.x+x,p.y+.3,p.z+z,c,.12,.7,[0,.6,0])}})},
koenigin(C){const g=geo('bienchen',()=>kl(6,p=>{const s=(x,y,z)=>(z+20>>2)&1?0xf2b81e:0x2b2118;p.box(-6,6,-6,6,-12,6,s,(x,y,z)=>Math.hypot(x,y,(z+3)*.7)<=6.6);p.box(-4,4,-4,4,7,12,0x2b2118,(x,y,z)=>Math.hypot(x,y,z-9)<=4.4);for(const q of[-1,1]){p.box(q*2-1,q*2+1,0,2,13,13,0xff3a2a);for(let x=4;x<=16;x++)p.box(q*x,q*x,6+(x>>2),6+(x>>2),-6+(x>>2),2-(x>>3),0xdff4ff);p.box(q*2,q*2,6,8,10,10,0xf0c040)}p.box(-2,2,6,6,10,10,0xf0c040);p.stab([0,0,-12],[0,-3,-18],.7,0x2b2118)}),.14);SND.ton(120,200,.8,.12,'sawtooth');diener(C,g,1,{leben:18,tempo:10,dm:60,r:2.8,takt:.8,hoehe:3.5,c:[3,2,.2]})},
/* Schrottkönig */
schrottwurf(C,T){const s=C.src(),d=T.p.clone().sub(s).normalize(),g=geo('klumpen',()=>kl(7,p=>p.box(-4,4,-4,4,-4,4,(x,y,z)=>{const r=hsh(x,y,z);return r<.4?0x6d7368:r<.7?0x4c514a:0xc2682c},(x,y,z)=>Math.hypot(x,y,z)<=4+hsh(x,y,z)*1.8)),.15),m=netz(g,s);SND.whoosh(null,0,140,500,.4,.7);
  schuss({p:s,v:d.multiplyScalar(34),r:.9,trail(q){m.position.copy(q.p);m.rotation.x+=.25;m.rotation.z+=.17},hit(q){const p=q.p;weg(m);knall(p.clone(),3.6,80,8,10);SND.boom(p.x,p.z,.7);for(let i=0;i<30;i++){rock(p.x,p.y,p.z,R(-9,9),R(1,10),R(-9,9),R(.1,.3),i%2?0x6d7368:0xc2682c);spark(p.x,p.y,p.z,R(-8,8),R(0,8),R(-8,8))}}});later(3,()=>{if(m.parent)weg(m)})},
wachsen(C){const u=C.u;if(!u||u.gross)return;u.gross=1;const s0=u.sz||1;let st=0;SND.rumble(u.p.x,u.p.z,1.2);u.hp=Math.min(u.max,u.hp+u.max*.3);for(let i=0;i<50;i++){const a=R(0,TAU),r=R(3,7);ef({p:new V3(Math.cos(a)*r,R(0,1),Math.sin(a)*r),h:R(.5,3),upd(){const k=Math.min(1,this.t/.8),q=u.p,x=q.x+this.p.x*(1-k),z=q.z+this.p.z*(1-k),y=q.y+lerp(this.p.y,this.h,k);beam(T3.set(x,y,z),new V3(x+.25,y+.25,z),.28,[1.6,.8,.3]);return k<1}})}
  ef({upd(dt){const k=Math.min(1,this.t/.8)*Math.min(1,Math.max(0,14-this.t)*2);const s=1+k*.45;u.root.scale.setScalar(s);u.sz=s0*s;if((st-=dt)<=0&&u.sp>1){st=.34;const q=u.p.clone().setY(u.p.y+.5);knall(q,3.6,40,6,9);crater(q.x,q.z,1.2,.2);staub(q,3);SND.boom(q.x,q.z,.3);shake+=.14}return this.t<14&&u.alive},end(){u.root.scale.setScalar(1);u.sz=s0;u.gross=0;staub(u.p,8,2)}})},
muellregen(C,T){const p=onG(T.p.x,T.p.z),g=[geo('mA',()=>kl(8,v=>{v.box(-5,5,-5,5,-5,5,0x6d7368,(x,y,z)=>(Math.abs(x)>3)+(Math.abs(y)>3)+(Math.abs(z)>3)>=2)}),.18),geo('mB',()=>kl(9,v=>{for(let x=-7;x<=7;x++)for(let y=-7;y<=7;y++){const d=Math.hypot(x,y),a=Math.atan2(y,x);if(d>2&&(d<5.5||d<7&&Math.cos(a*8)>.3))v.box(x,x,y,y,-1,1,0xc2682c)}}),.18),geo('mC',()=>kl(10,v=>v.box(-3,3,-6,6,-3,3,0x3a6a8a,(x,y,z)=>Math.hypot(x,z)<=3.3)),.18)];
  for(let i=0;i<22;i++)later(i*.13,()=>{const[x,z]=rund(7),m=netz(g[i%3],new V3(p.x+x,p.y+22,p.z+z)),ay=groundH(p.x+x,p.z+z)+.6;let v=8;ef({upd(dt){v+=40*dt;m.position.y-=v*dt;m.rotation.x+=4*dt;m.rotation.z+=3*dt;if(m.position.y>ay&&this.t<2)return true;const q=m.position.clone().setY(ay);knall(q,2.8,55,7,6);staub(q,3);SND.boom(q.x,q.z,.3);for(let k=0;k<5;k++)rock(q.x,q.y,q.z,R(-6,6),R(2,7),R(-6,6),R(.1,.25),0x6d7368);return false},end(){weg(m)}})})},
schrottwache(C){const g=figur('blech',11,(x,y,z)=>hsh(x>>1,y>>1,z>>1)<.6?0x6d7368:0xc2682c,0x4c514a,0x7d8798,0xff7a1a);SND.klinge(C.base,2,1);diener(C,g,2,{leben:16,tempo:7,dm:45,r:2.6,takt:.9,c:[3,1.3,.2]})},
/* Portalfuchs */
torschuss(C,T){const z=onG(T.p.x,T.p.z),o=z.clone().setY(z.y+11),c=C.c;SND.ton(200,1200,.3,.09);ef({upd(){kreis(o,2.6*Math.min(1,this.t*6),c,.25,0);kreis(o,1.5,c,.12,0,18);return this.t<1.1}});for(let i=0;i<7;i++)later(.15+i*.1,()=>{const s=o.clone().add(new V3(R(-1.5,1.5),0,R(-1.5,1.5))),d=z.clone().add(new V3(R(-2,2),0,R(-2,2))).sub(s).normalize();SND.ton(900,200,.2,.06,'square');schuss({p:s,v:d.multiplyScalar(46),r:.5,trail(q){beam(q.p.clone().addScaledVector(q.v,-.04),q.p.clone(),.28,c);gl2(q.p.x,q.p.y,q.p.z,c,.3,.1)},hit(q){hit(q.p,2.2,48,40,{push:1});flash(q.p.x,q.p.y+.5,q.p.z,120,0xb45cff)}})})},
torsprung(C,T){const u=C.u;if(!u)return;const a=u.p.clone(),d=T.p.clone().sub(a),l=Math.min(32,Math.hypot(d.x,d.z)),f=flach(d),z=a.clone().addScaledVector(f,l);z.y=groundH(z.x,z.z);if(chunkAt(z.x,z.y+1,z.z,.4)>=0){toast('Kein Platz dort',.9);return}const c=C.c;SND.ton(1600,300,.25,.1);knall(a.clone().setY(a.y+1),3,30,6,7);u.p.copy(z);u.vx=u.vy=u.vz=0;knall(z.clone().setY(z.y+1),4.5,65,9,10);SND.ton(300,1600,.25,.1);
  ef({upd(){const r=1.9*(1-this.t/.7);for(const q of[a,z])for(const k of[1,.6]){let A=null;for(let i=0;i<=20;i++){const w=i/20*TAU,B=new V3(q.x+f.x*0-f.z*Math.cos(w)*r*k,q.y+1.4+Math.sin(w)*r*k*1.4,q.z+f.x*Math.cos(w)*r*k);if(A)beam(A,B,.18*k,c);A=B}}return this.t<.65}})},
falltor(C,T){const p=onG(T.p.x,T.p.z),oben=p.clone().setY(p.y+15),c=C.c,L=[];SND.whoosh(p.x,p.z,900,60,1.4,.8);targets(p,6,o=>{if(o.art!=='ramme'&&o.art!=='gen')L.push(o)});
  ef({upd(){kreis(p,6,c,.3,.2);kreis(p,4,c,.15,.2);kreis(oben,6,c,.3,0);const k=Math.min(1,this.t/.6);for(const o of L){if(!o.alive||o.weg)continue;const q=o.p;schwebe(o,q.x,this.t<.7?p.y+1-k*3:oben.y-1,q.z)}return this.t<1.1},end(){for(const o of L){const b=koerperVon(o);if(b){b.held=null;b.v.set(R(-2,2),-26,R(-2,2))}}later(.55,()=>{for(const o of L)if(o.alive)hurt(o,110);SND.boom(p.x,p.z,1);knall(p.clone().setY(p.y+.8),7,40,9,8);staub(p,14,5);shake+=.4})}})},
torkreis(C,T){const p=onG(T.p.x,T.p.z),m_=p.clone().setY(p.y+1),c=C.c;let k=0;const tor=[...Array(6)].map((_,i)=>new V3(p.x+Math.cos(i/6*TAU)*10,p.y+5,p.z+Math.sin(i/6*TAU)*10));SND.ton(150,900,1,.12,'sawtooth');
  ef({upd(dt){for(const q of tor){kreis(q,1.3*Math.min(1,this.t*4),c,.22,0,14);if(this.t>.5){beam(q,m_,.12+Math.random()*.12,c);gl2(q.x,q.y,q.z,c,.5,.08)}}if(this.t>.5){gl2(m_.x,m_.y,m_.z,c,R(1.5,2.6),.1);if((k-=dt)<=0){k=.25;targets(m_,5,o=>hurt(o,34));for(const q of tor){const e=q.clone().lerp(m_,R(.4,.9));targets(e,1.5,o=>hurt(o,16))}brich(m_.x,m_.y,m_.z,2.5,70);staub(p,3,3);SND.burst(p.x,p.z,{v:.3,f:2000,t:.2,w:.6,r:4000})}}return this.t<3}});later(3,()=>knall(m_,7,70,12,12))},
/* Magma-Oma */
nudelholz(C){const g=geo('holz',()=>kl(12,p=>{for(let x=-18;x<=18;x++)for(let y=-6;y<=6;y++)for(let z=-6;z<=6;z++){const r=Math.hypot(y,z),e=Math.abs(x);if(e<=12&&r<=6)p.put(x,y,z,Math.abs(y)<1&&x%5===0?0xb07a3a:0xe0b070);else if(e>12&&r<=2.2)p.put(x,y,z,0x8a3a2a)}}),.16),m=netz(g);m.rotation.order='YXZ';SND.rumble(C.base.x,C.base.z,1);lauf(C,17,32,3,1,78,m,(p,d,t)=>{m.rotation.set(t*17,Math.atan2(d.x,d.z),0);if(Math.random()<.5)staub(p.clone().setY(p.y-1),1,2.5)},12)},
lavafleck(C,T){const p=onG(T.p.x,T.p.z),c=[6,1.6,.2];SND.burst(p.x,p.z,{v:.6,f:400,t:.6,sub:50,w:.4,r:3000});feld(p,6,5,.5,o=>{hurt(o,16);zuenden(o,2.5)},(t)=>{const r=6*Math.min(1,t*2);for(let i=0;i<9;i++){const[x,z]=rund(r);gl2(p.x+x,p.y+.15,p.z+z,c.map(v=>v*R(.4,1)),R(.3,.7),R(.3,.6),[0,.2,0])}kreis(p,r,c,.25,.1);if(Math.random()<.3){const[x,z]=rund(r);rock(p.x+x,p.y+.2,p.z+z,0,R(3,6),0,R(.08,.16),0xff5a10)}})},
vulkan(C,T){const p=onG(T.p.x,T.p.z),g=geo('berg',()=>kl(13,v=>{for(let y=0;y<=16;y++){const r=14-y*.55;disc(v,y,r,r,(x,yy,z)=>yy>14&&Math.hypot(x,z)<4?0xff6a1e:hsh(x,yy>>1,z)<.08?0xff5a10:hsh(x,yy,z)<.5?0x3a2a28:0x52403a)}}),.22),m=netz(g,p);let k=0;SND.rumble(p.x,p.z,2);knall(p.clone().setY(p.y+1),3.5,60,12,8);
  ef({upd(dt){const t=this.t,s=Math.min(1,t/.6,Math.max(.01,(6-t)*2));m.scale.set(1,s,1);const top=p.clone().setY(p.y+3.8*s);if(t>.6&&(k-=dt)<=0){k=.16;const[x,z]=rund(10),ziel=onG(p.x+x,p.z+z),a=top.clone();SND.boom(p.x,p.z,.2);ef({upd(){const q=Math.min(1,this.t/.9),pos=a.clone().lerp(ziel,q);pos.y+=Math.sin(q*Math.PI)*9;gl2(pos.x,pos.y,pos.z,[7,2,.2],.55,.12);gl2(pos.x,pos.y,pos.z,[2,.4,.05],.3,.5);if(q<1)return true;knall(ziel.clone().setY(ziel.y+.5),2.6,48,7,6);zuendUm(ziel,2.4,2.5);flash(ziel.x,ziel.y+1,ziel.z,90,0xff6a1e);return false}})}for(let i=0;i<4;i++)gl2(top.x+R(-.5,.5),top.y,top.z+R(-.5,.5),[6,1.8,.2],R(.2,.4),R(.3,.7),[R(-2,2),R(5,11),R(-2,2)],{g:9});if(Math.random()<.3)puff(top.x,top.y+1,top.z,'smoke',R(1.4,2.4));return t<6},end(){weg(m)}})},
/* Puppenspieler: Nadelgeschosse und drei Großpuppen (Spinne, Schlange, Adler) an Fäden */
nadeln(C,T){const g=geo('nadel',()=>kl(0,p=>{const S1=0xdfe6f2,S2=0x97a3b8;p.box(-1,1,-1,1,-9,9,(x,y)=>x&&y?S2:S1,(x,y)=>!(x&&y));p.box(0,0,0,0,10,13,S1);p.put(0,0,14,0xffffff);p.box(-2,2,0,0,-15,-10,S2,(x,y,z)=>Math.abs(x)===2||z===-15);p.box(-2,2,-2,2,7,7,0xd9b45a,(x,y)=>Math.abs(x)+Math.abs(y)===2)}),.11);
  const ziel=T.p.clone(),a0=C.src();SND.whoosh(a0.x,a0.z,900,2600,.25,.45);SND.ton(1900,900,.12,.05,'square');
  {const a=C.src(),d=ziel.clone().sub(a).normalize();
    const p=a.clone().addScaledVector(d,1.2),m=netz(g,p),done=new Set(),alt=p.clone();m.lookAt(p.clone().add(d));let weite=0,steckt=0;
    ef({upd(dt){if(steckt){return(steckt+=dt)<2.2}alt.copy(p);const n=Math.ceil(90*dt/.7)||1;for(let i=0;i<n&&!steckt;i++){p.addScaledVector(d,90*dt/n);weite+=90*dt/n;
          targets(p,1.3,o=>{if(done.has(o)||done.size>=3)return;done.add(o);hurt(o,120);if(o.art!=='panzer')tossV(o,d.x*7,4,d.z*7,2);klirr(o.p,1)});
          if(chunkAt(p.x,p.y,p.z,.3)>=0){brich(p.x,p.y,p.z,1.1,60);steckt=.001}else if(p.y<groundH(p.x,p.z)+.1){steckt=.001;staub(p,3,.4)}else if(done.size>=3)weite=999}
        m.position.copy(p);beam(p.clone().addScaledVector(d,-1.6),p.clone().addScaledVector(d,-5),.06,[6,1.5,2.5],.8);return weite<150},end(){weg(m)}})}},
spinne(C){grossPuppe(C,'spinne')},
schlange(C){grossPuppe(C,'schlange')},
adler(C){grossPuppe(C,'adler')}
});
/* ---------- Die Großpuppen ---------- */
const ROT=[7,1.2,2.4],GOLD=0xd9b45a,PF={x:{a:0xff4d6d},base:['#3a1c48','#4a2560','#2c1438']};
const pGeo={},pg=(k,f,s=.18)=>pGeo[k]||(pGeo[k]=voxGeo([{p:kl(7,f),o:[0,0,0]}],s,lackFarbe(PF)));
const kugel=(p,cx,cy,cz,rx,ry,rz,k)=>p.box(cx-rx,cx+rx,cy-ry,cy+ry,cz-rz,cz+rz,k,(x,y,z)=>((x-cx)/(rx+.4))**2+((y-cy)/(ry+.4))**2+((z-cz)/(rz+.4))**2<=1);
const teil=(G,g,x=0,y=0,z=0)=>{const m=new THREE.Mesh(g,voxMat({r:.7}));m.castShadow=true;m.frustumCulled=false;m.position.set(x,y,z);G.add(m);return m};
/* ---------- Mauern und Gebäude für die Großpuppen ---------- */
const umher=(x,z,r,fn)=>{const c=v=>clamp((v+HW)/2|0,0,RZN-1);for(let b=c(z-r);b<=c(z+r);b++)for(let a=c(x-r);a<=c(x+r);a++){const L=CG[b*RZN+a];if(L)for(const i of L)if(C.st[i]===0)fn(i)}};
/* Abstand vom Punkt zum Bruchstück im Grundriss, Vektor dorthin in NA */
const NA={x:0,z:0};
function abstC(i,x,z){const b=BL[C.b[i]],dx=x-b.x,dz=z-b.z,lx=dx*b.c-dz*b.s-C.lx[i],lz=dx*b.s+dz*b.c-C.lz[i],qx=clamp(lx,-C.hx[i],C.hx[i])-lx,qz=clamp(lz,-C.hz[i],C.hz[i])-lz;NA.x=qx*b.c+qz*b.s;NA.z=-qx*b.s+qz*b.c;return Math.hypot(qx,qz)}
const istMast=i=>C.hx[i]<.3&&C.hz[i]<.3&&C.hy[i]>.8;
/* höchste Stelle im Umkreis r: Boden, Mauerkrone oder Dach */
function dachH(x,z,r,mast){let f=groundH(x,z);umher(x,z,r,i=>{const t=C.y[i]+C.hy[i];if(t<=f||!mast&&istMast(i))return;if(abstC(i,x,z)<=r)f=t});return f}
/* Richtung zur nächsten Wand, die höher als y ist */
function wandRi(x,z,r,y){let sx=0,sz=0;umher(x,z,r,i=>{if(C.y[i]+C.hy[i]<=y||istMast(i))return;const d=abstC(i,x,z);if(d>r||d<.01)return;const w=1/(d*(d+.2)**2);sx+=NA.x*w;sz+=NA.z*w});return Math.hypot(sx,sz)<1e-4?null:Math.atan2(sx,sz)}
/* freie Sicht zwischen zwei Punkten */
const KS=new V3();function klar(ax,ay,az,bx,by,bz){const n=Math.ceil(Math.hypot(bx-ax,by-ay,bz-az)/.45);for(let i=1;i<n;i++){const k=i/n;if(chunkAt(lerp(ax,bx,k),lerp(ay,by,k),lerp(az,bz,k))>=0)return false}return true}
/* Schlange: 1-m-Raster, Zelle zu eng für den Leib? Wird nachgeführt, wenn Mauern fallen */
const engP=(x,z,r)=>{const g=groundH(x,z);let e=false;umher(x,z,r,i=>{if(e||C.y[i]-C.hy[i]>g+2.4||C.y[i]+C.hy[i]<g+.7)return;if(abstC(i,x,z)<r)e=true});return e};
/* zwei Breiten: BREIT für den Schlangenleib, SCHMAL für Sandkobolde */
const BREIT={n:new Uint8Array(HN*HN),s:new Int32Array(HN*HN),r:1.1,max:9000},SCHMAL={n:new Uint8Array(HN*HN),s:new Int32Array(HN*HN),r:.42,max:26000};let EB=BREIT;const EZ={id:1,t:0,n:-1},zl=v=>clamp(v+HW|0,1,HN-2),zm=i=>i+.5-HW;
const engFrisch=()=>{if(time>EZ.t||time<EZ.t-9||lostC!==EZ.n){EZ.t=time+2.5;EZ.n=lostC;EZ.id++}};
const engZ=(i,j)=>{const k=j*HN+i,E=EB;if(E.s[k]!==EZ.id){E.s[k]=EZ.id;E.n[k]=engP(zm(i),zm(j),E.r)?1:0}return E.n[k]===1},eng=(x,z)=>engZ(zl(x),zl(z));
const freiLinie=(ax,az,bx,bz)=>{const l=Math.hypot(bx-ax,bz-az),n=Math.ceil(l/.5);for(let i=1;i<=n;i++)if(l*i/n>.8&&eng(lerp(ax,bx,i/n),lerp(az,bz,i/n)))return false;return true};
const freiNah=(x,z)=>{const a=zl(x),b=zl(z);let best=null,bd=1e9;for(let r=0;r<16&&!best;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r||a+i<1||b+j<1||a+i>HN-2||b+j>HN-2||engZ(a+i,b+j))continue;const d=i*i+j*j;if(d<bd){bd=d;best=[zm(a+i),zm(b+j)]}}return best||[x,z]};
/* von a Richtung b so weit, wie keine Wand dazwischen steht */
const strahlFrei=(ax,az,bx,bz)=>{const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.5)||1;let r=null;for(let i=0;i<=n;i++){const x=lerp(ax,bx,i/n),z=lerp(az,bz,i/n);if(chunkAt(x,groundH(x,z)+1.1,z,.1)>=0)break;if(!eng(x,z))r=[x,z]}return r||freiNah(ax,az)};
/* kürzester Weg um Mauern und Häuser; voll = Ziel wirklich erreicht */
const WGK=new Float32Array(HN*HN),WVON=new Int32Array(HN*HN),WST=new Int32Array(HN*HN);let wegId=0;
function wegUm(ax,az,bx,bz){const id=++wegId,s=zl(az)*HN+zl(ax),zi=zl(bx),zj=zl(bz),HQ=[],hF=k=>{const x=Math.abs(k%HN-zi),y=Math.abs((k/HN|0)-zj);return Math.max(x,y)+.414*Math.min(x,y)};
  const rein=(k,f)=>{let i=HQ.length;HQ.push([f,k]);while(i){const p=i-1>>1;if(HQ[p][0]<=HQ[i][0])break;[HQ[p],HQ[i]]=[HQ[i],HQ[p]];i=p}},raus=()=>{const o=HQ[0],l=HQ.pop();if(HQ.length){HQ[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=HQ.length)break;if(c+1<HQ.length&&HQ[c+1][0]<HQ[c][0])c++;if(HQ[i][0]<=HQ[c][0])break;[HQ[c],HQ[i]]=[HQ[i],HQ[c]];i=c}}return o};
  WST[s]=id;WGK[s]=0;WVON[s]=-1;rein(s,hF(s));let best=s,bh=hF(s),n=0;
  while(HQ.length&&n++<EB.max){const[f,k]=raus(),g=WGK[k],h=hF(k);if(f>g+h+.01)continue;if(h<bh){bh=h;best=k}if(h<.5)break;const i=k%HN,j=k/HN|0;
    for(const[a,b]of NB){const x=i+a,y=j+b;if(x<1||y<1||x>HN-2||y>HN-2||engZ(x,y)||a&&b&&(engZ(i+a,j)||engZ(i,j+b)))continue;const q=y*HN+x,c=g+(a&&b?1.414:1);if(WST[q]===id&&WGK[q]<=c)continue;WST[q]=id;WGK[q]=c;WVON[q]=k;rein(q,c+hF(q))}}
  const L=[];for(let k=best;k>=0;k=WVON[k])L.push([zm(k%HN),zm(k/HN|0)]);L.reverse();return{L,voll:bh<1.6}}
const schmal=f=>(...a)=>{engFrisch();EB=SCHMAL;try{return f(...a)}finally{EB=BREIT}};
window.KLEINWEG={klar,frei:schmal(freiLinie),um:schmal(wegUm)};
const PAKTIV=[];
const pWeg=P=>{if(P.tot)return;P.tot=true;for(const m of P.netze){scene.remove(m);m.traverse(q=>{if(q.isMesh)q.material.dispose()})}const i=PAKTIV.indexOf(P);if(i>=0)PAKTIV.splice(i,1)};
function grossPuppe(C,art){const u=C.u,B=C.base,team=CT.team;for(const q of PAKTIV.slice())if(q.art===art&&q.u===u){staub(q.p,6,2);pWeg(q)}
  const d=flach(C.dir()),s=art==='spinne'?-6:art==='schlange'?6:0,p=new V3(B.x+d.x*5-d.z*s,0,B.z+d.z*5+d.x*s);if(art==='schlange'){engFrisch();const q=strahlFrei(B.x,B.z,p.x,p.z);p.x=q[0];p.z=q[1]}p.y=art==='schlange'?groundH(p.x,p.z):dachH(p.x,p.z,2.9);
  const P={art,u,team,p,netze:[],h:Math.atan2(d.x,d.z),tot:false},neu=m=>(P.netze.push(m),m),leben=art==='adler'?20:22;PAKTIV.push(P);
  const tick=BAUEN[art](P,neu);staub(p,14,3);ring(p,ROT.map(v=>v*.5),6,.6);SND.boom(p.x,p.z,.5);SND.ton(150,520,.7,.12,'sawtooth');
  ef({upd(dt){if(P.tot)return false;if(u&&u.weg)return false;const auf=Math.min(1,this.t*1.6,Math.max(.02,(leben-this.t)*1.6));
      tick(dt,this.t,auf);
      return this.t<leben},end(){if(!P.tot){staub(P.p,12,3);pWeg(P)}}})}
/* Jagdrevier: so weit um den Puppenspieler herum greifen die Puppen an */
const REVIER=55,ADLERBLICK=80;SP.spinne.weit=SP.schlange.weit=REVIER-10;SP.adler.weit=ADLERBLICK-20;
const blickR=u=>u===P1||!u?AU.y:u.yawT??u.h;
/* in der Luft: weder Boden noch Mauer unter den Füßen */
const inLuft=o=>o.art==='wesen'&&o.p.y>dachH(o.p.x,o.p.z,.3)+2.2;
/* Ohne Gegner hält sich die Spinne vorne links, die Schlange vorne rechts (vom Puppenspieler aus gesehen) */
const platz=P=>{const u=P.u;if(!u||u.weg)return P.p;const y=blickR(u),s=P.art==='spinne'?-1:1;return new V3(u.p.x+Math.sin(y)*14-Math.cos(y)*5.2*s,u.p.y,u.p.z+Math.cos(y)*14+Math.sin(y)*5.2*s)};
const imRevier=(P,o)=>{const q=P.u&&!P.u.weg?P.u.p:P.p;return Math.hypot(o.p.x-q.x,o.p.z-q.z)<REVIER&&Math.hypot(P.p.x-q.x,P.p.z-q.z)<REVIER+12};
/* Spinne: läuft über den Boden und klettert an Mauern und Häusern hoch, oben drüber und kopfüber wieder runter. P.p.y ist die Trittfläche, P.phi die Neigung */
const SPR=2.9,STEIL=1.38;
function krabbeln(P,t,dt,tempo){const p=P.p;let x,z,h=3.6,ueber=false,sieht=true;P.phi=P.phi||0;
  if(t){const q=cen(t);x=q.x;z=q.z;ueber=p.y>t.p.y+2.5;sieht=klar(p.x,p.y+2.2,p.z,x,q.y,z)}else{const q=platz(P);x=q.x;z=q.z;h=1.2}
  const dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz)||1,geht=l>h||!!t&&(ueber||!sieht);if(!t)tempo*=l>9?1.8:1.15;
  const wunsch=ueber&&l<4?P.h:geht||t?Math.atan2(dx,dz):blickR(P.u),dreht=(w,v)=>{P.h=wrap(P.h+clamp(wrap(w-P.h),-v*dt,v*dt))},hier=dachH(p.x,p.z,SPR),hub=tempo*1.1*(.4+.6*Math.abs(P.phi)/STEIL)*dt;let phi=0,lauf=false;
  const schritt=(w,v)=>{p.x=clamp(p.x+Math.sin(w)*v,-LIM,LIM);p.z=clamp(p.z+Math.cos(w)*v,-LIM,LIM);lauf=true},vor=w=>dachH(p.x+Math.sin(w)*(.3+tempo*dt),p.z+Math.cos(w)*(.3+tempo*dt),SPR);
  const runter=p.y-hier;
  if(P.steigt){const W=wandRi(p.x,p.z,SPR+.7,p.y+.1),rest=dachH(p.x,p.z,SPR+.75)-p.y;if(W!==null)P.wr=W;if(W!==null&&rest>1)dreht(W,5);if(rest<=.05){P.steigt=false;P.rueber=.45}else{p.y+=Math.min(rest,hub);phi=STEIL*Math.min(1,rest/2.4);lauf=true}}
  /* über die Kante treten, bis die Krone unter dem Leib liegt */else if(P.rueber>0&&runter>.9){P.rueber-=dt;const w=P.wr??P.h;if(vor(w)>p.y+.8)P.steigt=true;else schritt(w,tempo*.8*dt)}
  else if(runter>.9){P.rueber=0;const W=wandRi(p.x,p.z,SPR+.9,p.y-.6);if(W!==null)dreht(W+Math.PI,5);p.y-=Math.min(runter,hub);phi=-STEIL*Math.min(1,runter/3);lauf=true}
  else{P.rueber=0;if(l>1||!geht)dreht(wunsch,3);if(geht){const w=wrap(wunsch-P.h),v=tempo*(Math.abs(w)>1.6?.35:1)*dt;
      if(vor(P.h)>p.y+.8){const W=wandRi(p.x,p.z,SPR+.9,p.y+.8),q=W===null?0:wrap(wunsch-W);/* streift die Wand nur: daran entlang */if(W!==null&&Math.cos(q)<.42){const e=W+(q<0?-1:1)*1.62;if(vor(e)<=p.y+.8)schritt(e,v*.9);else{P.steigt=true;P.wr=W}}else{P.steigt=true;P.wr=W??P.h}}else schritt(P.h,v)}
    const y=dachH(p.x,p.z,SPR)-p.y;if(Math.abs(y)<=.9)p.y+=y*(1-Math.exp(-dt*12));else if(y>0)p.y+=Math.min(y,hub)}
  /* hängt sie irgendwo fest, geht es oben drüber */if(!P.alt||P.alt.distanceTo(p)>.5||!geht){P.alt=(P.alt||new V3()).copy(p);P.haengt=0}else if((P.haengt+=dt)>.7){P.haengt=0;P.wr=wunsch;if(dachH(p.x,p.z,SPR+.75)>p.y+.1)P.steigt=true;else P.h=wrap(P.h+(Math.random()<.5?-1:1)*1.2)}
  P.phi+=clamp(phi-P.phi,-4.6*dt,4.6*dt);return{l,geht:lauf,trifft:sieht&&!(t&&Math.abs(p.y-t.p.y)>3)}}
/* Schlange: sucht sich den Weg um Mauern und Häuser herum, durchs offene Tor. Kommt sie gar nicht hin, taucht sie ab und beim Spieler wieder auf */
function schlaengeln(P,t,dt,tempo,halt){engFrisch();const p=P.p,u=P.u;let x,z,h=halt;const oben=u&&!u.weg&&u.p.y>groundH(u.p.x,u.p.z)+1.6;
  if(t){x=t.p.x;z=t.p.z;P.gz=null}else{h=1.2;if(!P.gz||(P.gt-=dt)<=0){P.gt=.2;const q=platz(P);P.gz=u&&!u.weg&&!oben?strahlFrei(u.p.x,u.p.z,q.x,q.z):freiNah(q.x,q.z)}[x,z]=P.gz;const f=Math.hypot(x-p.x,z-p.z);if(f<=h){P.h+=clamp(wrap(blickR(u)-P.h),-3.4*dt,3.4*dt);P.zu=0;p.y=floorAt(p.x,p.z,groundH(p.x,p.z));return{l:f,geht:false}}tempo*=f>9?1.8:1.15}
  const l=Math.hypot(x-p.x,z-p.z)||1;let wx=x,wz=z;
  if(freiLinie(p.x,p.z,x,z)){P.pfad=null;P.zu=0}else{if(!P.pfad||(P.wt-=dt)<=0||Math.hypot(P.px-x,P.pz-z)>2.5){P.wt=.7;P.px=x;P.pz=z;const w=wegUm(p.x,p.z,x,z);P.pfad=w.L;P.voll=w.voll}
    if(P.voll)P.zu=0;else if(t)P.meide.set(t,time+3);else if((P.zu=(P.zu||0)+dt)>1.6&&(!oben||l>30)){P.zu=0;P.pfad=null;staub(p,10,2.4);p.set(x,groundH(x,z),z);staub(p,14,2.4);SND.boom(x,z,.4);P.taucht=true;return{l:0,geht:false}}
    const L=P.pfad;let k=0,bd=1e9;for(let i=0;i<L.length;i++){const d=Math.hypot(L[i][0]-p.x,L[i][1]-p.z);if(d<bd){bd=d;k=i}}let z1=Math.min(L.length-1,k+1);for(let i=Math.min(L.length-1,k+14);i>k;i--)if(freiLinie(p.x,p.z,L[i][0],L[i][1])){z1=i;break}[wx,wz]=L[z1]}
  const sieht=!t||l>5||klar(p.x,p.y+1.2,p.z,x,t.p.y+1.2,z),geht=l>h||!sieht,w=wrap(Math.atan2(wx-p.x,wz-p.z)-P.h);if(l>1)P.h+=clamp(w,-3.4*dt,3.4*dt);
  if(geht){const v=tempo*Math.max(.22,Math.cos(Math.min(1.5,Math.abs(w)*1.15)))*dt,nx=p.x+Math.sin(P.h)*v,nz=p.z+Math.cos(P.h)*v,fest=engP(p.x,p.z,.85);if(fest||!engP(nx,nz,.85)){p.x=nx;p.z=nz}else{/* an der Wand entlang */const e=Math.atan2(wx-p.x,wz-p.z),ex=p.x+Math.sin(e)*v,ez=p.z+Math.cos(e)*v;if(!engP(ex,ez,.85)){p.x=ex;p.z=ez}else if(!engP(ex,p.z,.85))p.x=ex;else if(!engP(p.x,ez,.85))p.z=ez}}
  p.y=floorAt(p.x,p.z,groundH(p.x,p.z));return{l,geht,w,trifft:sieht}}
const stab=(m,a,b,len)=>{m.position.copy(a);m.scale.set(1,1,a.distanceTo(b)/len);m.lookAt(b)};
const BAUEN={
spinne(P,neu){const body=neu(new THREE.Group());scene.add(body);
  teil(body,pg('sp_leib',p=>{kugel(p,0,2,-9,8,7,10,(x,y,z)=>Math.abs(x)<=1&&y>5||y>4&&Math.abs(z+9)<=1?'a':'base');kugel(p,0,0,5,6,4,6,'base');for(const x of[-6,6])p.box(x,x,-1,1,4,6,GOLD);p.box(-1,1,-1,1,-1,0,GOLD)}));
  teil(body,pg('sp_kopf',p=>{kugel(p,0,0,0,4,3,3,'base');for(const[x,y]of[[-3,1],[-1,2],[1,2],[3,1],[-2,0],[2,0]])p.put(x,y,4,'lamp');for(const s of[-1,1]){p.box(s*2,s*2,-4,-2,3,4,0xe6e0cf);p.put(s*2,-5,4,0xff4d6d)}}),0,0,2.1);
  const L1=14*.18,oben=pg('sp_bein1',p=>{p.box(-1,1,-1,1,0,14,(x,y,z)=>z<2||z>12?GOLD:'base')}),unten=pg('sp_bein2',p=>{p.box(-1,1,-1,1,0,7,'woodM');p.box(0,0,0,0,8,14,'woodD');p.box(-1,1,-1,1,0,1,GOLD)}),beine=[];
  for(let i=0;i<8;i++){const s=i<4?-1:1,k=i%4;beine.push({s,k,a:neu(netz(oben)),b:neu(netz(unten)),fuss:null,w:[.6,1.15,1.95,2.55][k],ph:(k+(s>0?1:0))%2})}
  let cd=.7,schlag=0,gang=0,tk=0,t=null;
  const vR=new V3(),vO=new V3(),vV=new V3(),MI=new V3();let hoch=2.5;
  /* Achsen des Leibs: rechts, oben (vom Untergrund weg), vorn */
  const achsen=()=>{const c=Math.cos(P.h),s=Math.sin(P.h),k=Math.cos(P.phi||0),q=Math.sin(P.phi||0);vR.set(c,0,-s);vV.set(s*k,q,c*k);vO.set(-s*q,k,-c*q);MI.set(P.p.x,P.p.y+hoch,P.p.z)};
  const welt=(x,y,z)=>new V3(MI.x,MI.y,MI.z).addScaledVector(vR,x).addScaledVector(vO,y-hoch).addScaledVector(vV,z);achsen();
  /* Halt für einen Fuß: erst zur Seite bis an eine Wand, dann zum Untergrund hin tasten */
  const fest=q=>chunkAt(q.x,q.y,q.z)>=0||q.y<groundH(q.x,q.z),taste=(a,d,len)=>{const q=a.clone();for(let i=0;i<len;i+=.32){q.addScaledVector(d,.32);if(fest(q))return q.addScaledVector(d,-.16)}return null};
  const halt=(x,z)=>{for(const f of[1,.62,.34]){const a=welt(0,hoch,0),s=welt(x*f,hoch+.4,z*f),d=s.clone().sub(a),l=d.length();d.divideScalar(l||1);const w=taste(a,d,l);if(w)return w;const u=taste(s,vO.clone().negate(),hoch+1.3);if(u)return u}return welt(x*.8,.2,z*.8)};
  return(dt,zeit,auf)=>{if((tk-=dt)<=0){tk=.4;let best=1e9;t=null;for(const o of units){if(!o.foe||!o.alive||o.weg||o.art==='mann'&&o.b||o.mg||o.kipp>time||!imRevier(P,o)||dachH(o.p.x,o.p.z,.2)>o.p.y+3)continue;const q=Math.hypot(o.p.x-P.p.x,o.p.z-P.p.z)-(o.art==='panzer'||o.A&&o.A.ross?14:0);if(q<best){best=q;t=o}}}
    if(t&&(!t.alive||t.weg||t.mg||t.kipp>time||t.art==='mann'&&t.b)){t=null;tk=0}
    const r=krabbeln(P,t,dt,t?12:8);achsen();if(r.geht)gang+=dt*(t?12:9);schlag=Math.max(0,schlag-dt*2.6);
    if(t&&r.trifft&&r.l<6&&(cd-=dt)<=0){cd=.9;schlag=1;const vorn=welt(0,1,3.5);targets(vorn,4.2,o=>{if(o.art==='mann'&&o.b||o.mg||o.kipp>time)return;const q=cen(o),dx=q.x-P.p.x,dz=q.z-P.p.z,l=Math.hypot(dx,dz)||1,fz=o.art==='panzer';hurt(o,fz?190:70);if(fz)kippen(o,P.p);else tossV(o,dx/l*13,R(8,13),dz/l*13,6)});
      SND.boom(vorn.x,vorn.z,.6);staub(vorn,8,2);brich(vorn.x,vorn.y,vorn.z,2.2,80);shake+=.2}
    /* Flieger holt sie mit einem Faden herunter */else if(t&&r.l<20&&(cd-=dt)<=0&&inLuft(t)){const o=t,a=welt(0,hoch+.4,3),z=cen(o).clone();if(klar(a.x,a.y,a.z,z.x,z.y,z.z)){cd=1.6;schlag=1;SND.whoosh(a.x,a.z,1800,500,.35,.5);hurt(o,70);const l=Math.hypot(P.p.x-o.p.x,P.p.z-o.p.z)||1;stoss(o,(P.p.x-o.p.x)/l*7,-20,(P.p.z-o.p.z)/l*7,3);
      ef({upd(){if(this.t>.5||o.weg)return false;const q=cen(o).clone(),w=1-this.t/.5;beam(welt(0,hoch+.4,3),q,.1*w+.03,[5,4.4,5.6],.9);kreis(q,1.2*w+.3,ROT,.08,-1,12);return true}})}else cd=.3}
    hoch=2.5+Math.sin(zeit*4)*.12+schlag*.9;achsen();body.position.set(P.p.x,P.p.y+hoch*auf,P.p.z);body.rotation.set(-schlag*.45-P.phi,P.h,0,'YXZ');body.scale.setScalar(auf);const eben=Math.abs(P.phi)<.02&&dachH(P.p.x,P.p.z,6.2)<groundH(P.p.x,P.p.z)+.5;
    for(const b of beine){const heben=b.k===0?schlag:0,ph=Math.sin(gang+b.ph*Math.PI+b.k*.4),weit=b.k===0||b.k===3?5:4.6;
      const fx=b.s*Math.sin(b.w)*weit*auf,fz=Math.cos(b.w)*weit*auf+(r.geht?Math.cos(gang+b.ph*Math.PI+b.k*.4)*.9:0);let ziel;if(eben){ziel=welt(fx,0,fz);ziel.y=groundH(ziel.x,ziel.z)}else ziel=halt(fx,fz);
      if(!b.fuss)b.fuss=ziel.clone();else b.fuss.lerp(ziel,1-Math.exp(-dt*(eben?45:20)));ziel=b.fuss.clone().addScaledVector(vO,(r.geht?Math.max(0,ph)*(eben?1.3:.8):0)+heben*4.5);
      const huefte=body.position.clone().addScaledVector(vR,b.s*.9*auf).addScaledVector(vV,(1.4-b.k*.55)*auf),knie=huefte.clone().lerp(ziel,.45);knie.addScaledVector(vO,Math.max(huefte.dot(vO),ziel.dot(vO))+2*auf-knie.dot(vO));stab(b.a,huefte,knie,L1);stab(b.b,knie,ziel,L1)}
    return[body.position.clone().setY(body.position.y+1.2),welt(0,hoch+.3,2.6),welt(0,hoch+1.2,-2.4),welt(0,hoch,0)]}},
schlange(P,neu){const kopf=neu(new THREE.Group());scene.add(kopf);const sch=(x,y,z)=>y<-1?GOLD:hsh(x>>1,y>>1,z>>1)<.5?0x2f7a4a:0x25603e;
  const ob=teil(kopf,pg('sl_ober',p=>{p.box(-5,5,0,4,-3,10,sch,(x,y,z)=>!(Math.abs(x)===5&&(y>2||z>6))&&!(z>8&&Math.abs(x)>3));p.box(-2,2,0,1,11,13,sch);for(const s of[-1,1]){p.box(s*4,s*4,3,5,3,5,'lamp');p.put(s*5,4,4,0x17151a);p.box(s*3,s*3,-4,-1,9,9,0xf4efe0);p.put(s*2,4,13,0x17151a)}p.box(0,0,5,7,-3,1,0xff4d6d)}));
  const un=teil(kopf,pg('sl_unter',p=>{p.box(-4,4,-3,-1,-3,9,(x,y,z)=>y===-1?0x8a1f3a:GOLD,(x,y,z)=>!(Math.abs(x)===4&&z>6));for(const s of[-1,1])p.box(s*3,s*3,0,1,8,8,0xf4efe0);p.box(0,0,0,0,6,13,0xff4d6d);for(const x of[-1,1])p.put(x,0,15,0xff4d6d);p.put(0,0,14,0xff4d6d)}));
  const N=22,AB=.72,glied=pg('sl_glied',p=>{kugel(p,0,0,0,4,4,3,(x,y,z)=>z===-3?GOLD:y<-1?0xc9a24e:(Math.abs(x)+Math.abs(z))%4===0&&y>1?0xff4d6d:hsh(x>>1,y>>1,z>>1)<.5?0x2f7a4a:0x25603e)}),seg=[];
  for(let i=0;i<N;i++)seg.push(neu(netz(glied)));
  P.meide=new Map();const spur=[P.p.clone()];for(let i=1;i<40;i++){const q=P.p.clone().add(new V3(-Math.sin(P.h)*i*.45,0,-Math.cos(P.h)*i*.45));if(engP(q.x,q.z,.85))break;spur.push(q)}
  let t=null,tk=0,cd=.5,happ=0,opfer=null,frisst=0,bauch=-1,angstT=0;
  const fern=d=>{let rest=d;for(let i=1;i<spur.length;i++){const l=spur[i].distanceTo(spur[i-1]);if(l>=rest)return spur[i-1].clone().lerp(spur[i],l?rest/l:0);rest-=l}return spur[spur.length-1].clone()};
  return(dt,zeit,auf)=>{if((tk-=dt)<=0){tk=.35;let best=1e9;t=null;for(const o of units){if(!o.foe||!o.alive||o.weg||o.art==='mann'&&o.b||!imRevier(P,o)||P.meide.get(o)>time||o.p.y>groundH(o.p.x,o.p.z)+2.2&&!inLuft(o))continue;const q=Math.hypot(o.p.x-P.p.x,o.p.z-P.p.z)+(o.art==='mann'?0:18);if(q<best){best=q;t=o}}}
    if(t&&(!t.alive||t.weg)){t=null;tk=0}
    P.h+=Math.sin(zeit*5)*dt*1.4;const luft=!!t&&inLuft(t),r=schlaengeln(P,opfer?null:t,dt,opfer?3:t?12:9,luft?8:2.2);if(P.taucht){P.taucht=false;spur.length=0;spur.push(P.p.clone())}
    if(spur[0].distanceTo(P.p)>.3){spur.unshift(P.p.clone());if(spur.length>90)spur.pop()}
    cd-=dt;happ=Math.max(0,happ-dt*2);
    /* Flieger bespuckt sie mit Gift */if(!opfer&&luft&&r.l<22&&cd<=0){cd=1.1;happ=1;const o=t,q=kopf.position.clone(),alt_=q.clone();SND.ton(900,260,.22,.08,'sawtooth');ef({upd(d){if(o.weg||!o.alive||this.t>2)return false;const z=cen(o).clone();alt_.copy(q);const w=z.clone().sub(q),l=w.length(),v=34*d;if(l<=v+.6){hurt(o,60);tossV(o,w.x/l*5,2,w.z/l*5,2);for(let i=0;i<10;i++)gl2(z.x,z.y,z.z,[1.2,5,.6],R(.1,.24),R(.3,.6),[R(-5,5),R(-2,5),R(-5,5)],{g:9});return false}q.addScaledVector(w,v/l);if(chunkAt(q.x,q.y,q.z)>=0)return false;beam(alt_,q,.16,[1.2,5,.6],.9);gl2(q.x,q.y,q.z,[1.2,5,.6],.35,.16);return true}})}
    if(!opfer&&!luft&&t&&r.trifft&&r.l<4.2&&cd<=0){if(t.art==='mann'&&t!==P1&&!(t.schutz>0)){opfer=t;frisst=0;SND.ton(220,70,.5,.14,'sawtooth')}else{cd=1;happ=1;hurt(t,110);if(t.art!=='panzer')tossV(t,Math.sin(P.h)*6,6,Math.cos(P.h)*6,3);SND.klinge(t.p,2,1)}}
    const mh=1.5+(opfer?.9:0)+Math.sin(zeit*2.4)*.15;
    if(opfer){const o=opfer;if(!o.alive||o.weg||o.b){opfer=null}else{frisst+=dt;const m=P.p.clone().add(new V3(Math.sin(P.h)*1.6,mh-.6,Math.cos(P.h)*1.6));o.p.lerp(m,Math.min(1,dt*9));o.vx=o.vz=0;o.cd=1;
      if(frisst>.55){o.shield=0;hurt(o,1e5);if(!o.alive){o.unsicht=true;o.b=null;o.lo='tot1';o.tot=61}opfer=null;cd=.9;happ=1;bauch=0;SND.burst(P.p.x,P.p.z,{v:.5,f:400,t:.3,sub:55,w:.4,r:3000});for(let i=0;i<8;i++)puff(m.x+R(-.5,.5),m.y+R(-.3,.5),m.z+R(-.5,.5),'dust',R(.5,1))}}}
    kopf.position.set(P.p.x,P.p.y+mh*auf,P.p.z);kopf.rotation.y=P.h;kopf.scale.setScalar(auf);const maul=opfer?.8:.1+Math.max(0,Math.sin(zeit*3))*.12;ob.rotation.x=-maul*.6;un.rotation.x=maul*.7;
    if(bauch>=0&&(bauch+=dt*13)>N)bauch=-1;let vor=kopf.position.clone();const pts=[];
    for(let i=0;i<N;i++){const q=fern((i+1.3)*AB),m=seg[i],seit=Math.sin(zeit*6-i*.55)*.35*Math.min(1,i/5);q.x+=Math.cos(P.h)*seit;q.z-=Math.sin(P.h)*seit;q.y=floorAt(q.x,q.z,groundH(q.x,q.z))+.62+Math.max(0,1-i/6)**2*(mh-.62);
      m.position.copy(q);m.lookAt(vor);const dick=(1-Math.max(0,i-8)/(N-6))*(bauch>=0&&Math.abs(i-bauch)<1.6?1.55:1)*auf;m.scale.set(dick,dick,auf);vor=q;if(i===3||i===10||i===17)pts.push(q.clone().setY(q.y+.6))}
    if((angstT-=dt)<=0){angstT=.3;targets(P.p,11,o=>{if(o.art!=='mann'||o.A.ross||o===opfer)return;o.angst=time+2.6;o.angstVon=P.p})}
    return[kopf.position.clone().setY(kopf.position.y+1),...pts]}},
adler(P,neu){const v=neu(new THREE.Group());scene.add(v);const br=0x6a3f1e,br2=0x8a5a2c,w=0xf6f2e6,ge=0xf0c040;
  teil(v,pg('ad_leib',p=>{kugel(p,0,0,0,4,4,8,(x,y,z)=>y<-1?br2:br);kugel(p,0,2,9,3,3,3,w);p.box(-1,1,1,2,13,15,ge);p.box(0,0,-1,0,14,15,ge);for(const s of[-1,1]){p.box(s*3,s*3,3,3,10,11,'lamp');p.box(s*2,s*2,-7,-4,-1,0,ge);p.box(s*2,s*2,-7,-7,1,2,0x17151a)}for(let z=-16;z<=-8;z++){const q=2+Math.round((-8-z)*.6);p.box(-q,q,0,0,z,z,z<-13?w:br)}p.box(-5,5,0,0,0,0,GOLD)}));
  const fl=s=>{const i=new THREE.Group(),a=new THREE.Group();i.position.x=s*.7;v.add(i);teil(i,pg('ad_f1'+s,p=>{for(let x=0;x<=14;x++){p.box(s*x,s*x,0,x<11?1:0,-6+(x>>2),3,x%5===4?br2:br);p.put(s*x,0,4,GOLD)}}));a.position.x=s*2.55;i.add(a);teil(a,pg('ad_f2'+s,p=>{for(let x=0;x<=16;x++){const lang=x%3===2?-3:-7+(x>>2);p.box(s*x,s*x,0,0,lang+(x>>3),3-(x>>2),x>11?w:x%4===3?br2:br)}p.put(0,0,4,GOLD)}));return[i,a]},L=fl(-1),Re=fl(1);
  let a=0,cd=.8,ziel=null;const marken=new Set();
  return(dt,zeit,auf)=>{const u=P.u,m=u&&!u.weg?u.p:P.p;a+=dt*.85;if(!v.userData.da){v.userData.da=1;v.position.set(P.p.x,Math.max(P.p.y+14,dachH(P.p.x,P.p.z,3)+4),P.p.z)}const vor=v.position.clone(),q=v.position;
    /* Flughöhe: über allem, was hier und auf dem nächsten Stück der Kreisbahn steht */
    let nx=lerp(q.x,m.x+Math.cos(a)*11,Math.min(1,dt*2.2)),nz=lerp(q.z,m.z+Math.sin(a)*11,Math.min(1,dt*2.2)),frei=dachH(q.x,q.z,3);for(let i=1;i<=6;i++){const w=a-.45+i*.25,X=m.x+Math.cos(w)*11,Z=m.z+Math.sin(w)*11;frei=Math.max(frei,dachH(i<3?lerp(q.x,X,i/3):X,i<3?lerp(q.z,Z,i/3):Z,3))}
    for(let i=0;i<=5;i++){const w=a-.4+i*.2;frei=Math.max(frei,dachH(m.x+Math.cos(w)*11,m.z+Math.sin(w)*11,1.5,true)-1.6)}
    const zy=Math.max(groundH(nx,nz)+6.5,frei+3.4,m.y+4.5)+Math.sin(zeit*1.7)*.5;q.y+=clamp((zy-q.y)*(1-Math.exp(-dt*(zy>q.y?3.6:1.3))),-7*dt,15*dt);
    /* reicht die Höhe noch nicht, erst steigen, dann weiter */if(Math.max(dachH(nx,nz,2.7),dachH(nx,nz,.9,true))+.9>q.y)q.y+=9*dt;else{q.x=nx;q.z=nz}const steig=(q.y-vor.y)/Math.max(dt,.004);v.userData.n=lerp(v.userData.n||0,clamp(-steig*.06,-.6,.35),1-Math.exp(-dt*5));
    const dx=v.position.x-vor.x,dz=v.position.z-vor.z;if(Math.hypot(dx,dz)>.001)P.h=Math.atan2(dx,dz);v.rotation.set(v.userData.n+Math.sin(zeit*1.7)*.08,P.h,-.22,'YXZ');v.scale.setScalar(auf*.42);
    P.p.set(v.position.x,v.position.y,v.position.z);
    const f=Math.sin(zeit*6);for(const[s,[i,au]]of[[-1,L],[1,Re]]){i.rotation.z=s*f*.45;au.rotation.z=s*Math.sin(zeit*6-.9)*.5}
    if((cd-=dt)<=0){cd=.7;let best=ADLERBLICK;ziel=null;for(const o of units){if(!o.foe||!o.alive||o.weg||o.mark>time)continue;const q=Math.hypot(o.p.x-m.x,o.p.z-m.z);if(q<best){best=q;ziel=o}}
      if(ziel){const q=cen(ziel).clone();targets(q,3.5,o=>{o.mark=time+6;marken.add(o)});SND.ton(1900,1100,.35,.1,'sawtooth');ef({upd(){if(this.t>.3)return false;const k=v.position.clone();beam(k,q,.12*(1-this.t/.3),[9,3,1.5]);kreis(q,3.5*(1-this.t/.3)+.6,ROT,.12,-1,18);return true}})}}
    for(const o of marken){if(!o.alive||o.weg||!(o.mark>time)){marken.delete(o);continue}const y=(o.art==='mann'?o.p.y+2.9:o.p.y+(o.D.h||3)+1.4)+Math.sin(time*6+o.id)*.12,x=o.p.x,z=o.p.z,g=.32,c=[11,1,1.4];
      const o1=new V3(x,y+g*1.4,z),o2=new V3(x,y-g*1.4,z),l=new V3(x-g*Math.cos(AU.y),y,z+g*Math.sin(AU.y)),r2=new V3(x+g*Math.cos(AU.y),y,z-g*Math.sin(AU.y));beam(o1,l,.09,c);beam(l,o2,.09,c);beam(o2,r2,.09,c);beam(r2,o1,.09,c);kreis(o.p,o.art==='panzer'?3:.8,c,.06,.15,12)}
    return[v.position.clone()]}}
};
/* Panzer auf die Seite legen, weg von der Spinne; nach ein paar Sekunden richtet er sich wieder auf */
function kippen(o,von){if(o.kipp>time||!o.alive||o.mg)return;const h=o.root.rotation.y,s=(von.x-o.p.x)*Math.cos(h)-(von.z-o.p.z)*Math.sin(h)>0?-1:1,w=1.75,DAUER=5;o.kipp=time+DAUER;SND.klinge(o.p,2,1);
  const stell=a=>{o.body.rotation.z=-s*a;o.body.position.x=s*w*(1-Math.cos(a));o.body.position.y=w*Math.sin(a)};let lag=false;
  ef({upd(){if(o.gone||o.mg){o.body.position.set(0,0,0);o.kipp=0;return false}const t=this.t,k=t<.45?(t/.45)**2:o.alive&&t>DAUER-.7?Math.max(0,(DAUER-t)/.7):1;stell(k*Math.PI/2);o.v=0;
    if(!lag&&t>=.45){lag=true;SND.boom(o.p.x,o.p.z,.5);staub(o.p,10,3);shake+=.25}if(!o.alive)return t<.5;return t<DAUER},end(){if(o.alive&&!o.gone){o.body.position.set(0,0,0);o.body.rotation.z=0}}})}
{const alt=botP;botP=(u,dt)=>{if(u.kipp>time){u.v=u.sp=0;return}alt(u,dt)}}
/* Markierte Feinde stecken die Hälfte mehr ein */
{const alt=schaden;schaden=(o,n)=>alt(o,o.mark>time&&o.team!==CT.team?n*1.5:n)}
/* Wer Angst vor der Schlange hat, läuft weg */
{const alt=verhalten;verhalten=(u,dt)=>{if(!(u.angst>time)||u.klet||u.wehr||u.A.ross)return alt(u,dt);CT=u.ct;const q=u.angstVon,dx=u.p.x-q.x,dz=u.p.z-q.z,l=Math.hypot(dx,dz)||1;u.an=null;u.tg=null;
  gehe(u,dx/l,dz/l,u.A.spd*1.25,dt);laufe(u,dt);if(u.sp>.4)dreh(u,Math.atan2(u.vx,u.vz),dt,10);haltung(u,dt,false);
  const y=u.p.y+2.5+Math.sin(time*12+u.id)*.08;beam(new V3(u.p.x,y+.25,u.p.z),new V3(u.p.x,y+.8,u.p.z),.14,[9,7,1]);beam(new V3(u.p.x,y,u.p.z),new V3(u.p.x,y+.1,u.p.z),.14,[9,7,1])}}
/* Halten-Fähigkeiten */
Object.assign(HOLD,{
  beat:{on(){},upd(C,T,dt,s){if((s.k=(s.k||0)-dt)>0)return;s.k=.48;s.n=(s.n||0)+1;const p=C.base.clone();SND.boom(p.x,p.z,.35);ring(p,s.n&1?[5,.6,2.6]:C.c.map(v=>v*.6),9,.4);knall(p.clone().setY(p.y+1),7.5,30,6,10);druck(p.clone().setY(p.y+1),9,.5);shake+=.1},off(){}},
  backofen:{on(){SND.whoosh(null,0,300,900,.4,.6)},upd(C,T,dt,s){const p=C.src(),d=T.p.clone().sub(p).normalize();for(let j=0;j<7;j++){const v=R(18,28);gl2(p.x+d.x*j*.3,p.y+d.y*j*.3,p.z+d.z*j*.3,j%2?[7,2.2,.2]:[4,.8,.05],R(.18,.45),R(.3,.6),[d.x*v+R(-3,3),d.y*v+R(-2,2),d.z*v+R(-3,3)],{d:.5})}
    if((s.k=(s.k||0)-dt)<=0){s.k=.12;if(Math.random()<.5)SND.whoosh(p.x,p.z,600,350,.3,.35,.5);const g=new Set();for(let q=1.5;q<15;q+=1.2){const e=p.clone().addScaledVector(d,q);targets(e,.6+q*.12,o=>{if(g.has(o))return;g.add(o);hurt(o,9);zuenden(o,2.5)});if(chunkAt(e.x,e.y,e.z,.2)>=0){brich(e.x,e.y,e.z,1.7,30);break}if(e.y<groundH(e.x,e.z))break}}},off(){}}});
})();
