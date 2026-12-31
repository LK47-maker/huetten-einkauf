/* ========== Spieldaten: Gebäude, Truppen, Helden, Fähigkeiten, Feldzug ==========
   Rohstoffe: g Gold, s Stein, e Eisen, k Kristalle */
const RNAME={g:'Gold',s:'Stein',e:'Eisen',k:'Kristalle'};
/* Gebäude: burg = nötige Bergfried-Stufe, max(b) = erlaubte Anzahl bei Bergfried-Stufe b, k = Baukosten Stufe 1 */
const GD={
  burg:{n:'Bergfried',t:'Das Herz der Burg. Jede Stufe schiebt die Mauern nach außen und schaltet neue Gebäude frei.',fest:1,k:{g:380,s:320}},
  mauer:{n:'Mauern und Tor',t:'Von der Palisade bis zur Festungsmauer. Mehr Stufe heißt höher, härter und mehr Wachen.',fest:1,k:{g:240,s:300}},
  haus:{n:'Wohnhaus',t:'Platz für mehr Truppen.',burg:1,max:b=>Math.min(7,1+b),k:{g:80,s:50}},
  markt:{n:'Markt',t:'Bringt laufend Gold.',burg:1,max:b=>Math.min(4,1+(b>>1)),k:{g:60,s:70}},
  steinbruch:{n:'Steinbruch',t:'Bringt laufend Stein.',burg:1,max:b=>Math.min(4,1+(b>>1)),k:{g:90,s:10}},
  kaserne:{n:'Kaserne',t:'Bildet Schwertkämpfer, Spießträger und ab Stufe 3 Ritter aus.',burg:1,max:()=>1,k:{g:110,s:90}},
  schiess:{n:'Schießstand',t:'Bildet Bogenschützen aus.',burg:1,max:()=>1,k:{g:120,s:80}},
  platz:{n:'Übungsplatz',t:'Hier trainiert dein eigener Held: mehr Erfahrung und mächtigere Fähigkeiten.',burg:1,max:()=>1,k:{g:130,s:60}},
  turm:{n:'Wachturm',t:'Steht auch gegen Belagerer: Schützen besetzen die Plattform, ab Stufe 3 mit Gewehren.',burg:1,max:b=>Math.min(12,1+b*2),k:{g:100,s:140}},
  helden:{n:'Heldenhalle',t:'Der Erzmagier und die Superhelden schließen sich dir an und werden hier stärker. Höhere Stufen locken höhere Ränge.',burg:1,max:()=>1,k:{g:200,s:160}},
  huette:{n:'Eisenhütte',t:'Bringt laufend Eisen und schmiedet deine Waffen.',burg:2,max:b=>Math.min(3,b>>1),k:{g:260,s:220}},
  stall:{n:'Reitstall',t:'Bildet Reiter aus.',burg:2,max:()=>1,k:{g:280,s:180}},
  lager:{n:'Militärlager',t:'Soldaten von heute: Infanterie, Raketenschützen, Scharfschützen.',burg:2,max:()=>1,k:{g:380,s:260}},
  werk:{n:'Werkstatt',t:'Baut Rammböcke, Triboke und Ballistenwagen.',burg:2,max:()=>1,k:{g:320,s:240}},
  magier:{n:'Magierturm',t:'Kristalle, mehr Götterkraft, Verzauberungen und Zauberwesen.',burg:2,max:()=>1,k:{g:360,s:300}},
  halle:{n:'Panzerhalle',t:'Jeeps, Panzer, Haubitzen und der Heldenflitzer.',burg:3,max:()=>1,k:{g:900,s:700,e:200}},
  /* Zukunftszeitalter: erst ab Bergfried Stufe 6 */
  kyber:{n:'Kyberlabor',t:'Androiden, Plasmaschützen, Klingenkämpfer, schwere Trooper und Schwebebiker. Dazu Laserwaffen für deinen Helden.',zuk:1,burg:6,max:()=>1,k:{g:9000,s:6000,e:4000,k:60}},
  werft:{n:'Gleiterwerft',t:'Baut Schwebepanzer, Raketengleiter und Ionenkanonen.',zuk:1,burg:6,max:()=>1,k:{g:14000,s:9000,e:7000,k:90}},
  kern:{n:'Fusionskern',t:'Speist die Energiekuppel über deiner Burg und Waffen im Orbit.',zuk:1,burg:6,max:()=>1,k:{g:16000,s:12000,e:8000,k:120}},
  titan:{n:'Titanenhangar',t:'Kampfroboter so hoch wie ein Haus, Sternjäger und Cyberdrache. Jeden kannst du selbst steuern.',zuk:1,burg:6,max:()=>1,k:{g:20000,s:14000,e:12000,k:160}}};
const GORD=['kyber','kern','werft','titan','haus','markt','steinbruch','kaserne','schiess','platz','helden','turm','huette','lager','werk','magier','stall','halle'];
const MAXL=8,maxL=t=>GD[t].zuk?5:MAXL;             // Stufe 6 bis 8 = Zukunftszeitalter
/* höchste Stufe eines Gebäudes bei Bergfried-Stufe b */
const maxSt=(t,b)=>t==='burg'?MAXL:GD[t].zuk?[0,2,4,5][Math.max(0,b-5)]:b<5?b+1:b,brauchtB=(t,l)=>{for(let b=1;b<=MAXL;b++)if(maxSt(t,b)>l)return b;return MAXL};
/* Kosten von Stufe l auf l+1 (l = 0: Neubau) */
function kosten(t,l){const k=GD[t].k,zu=GD[t].zuk,f=zu?[1,1.7,2.8,4.4,7][l]:GD[t].fest?[1,1,3.1,9,24,58,120,240][l]:[1,1.9,4.6,11,25,56,115,230][l],o={};for(const r in k)o[r]=Math.round(k[r]*f/10)*10;if(zu)return o;if(l>=2)o.e=(o.e||0)+Math.round((k.g||100)*f*.28/10)*10;if(l>=3)o.k=Math.round((t==='burg'?30:12)*(l-2)**1.5);return o}
const HOCH={haus:l=>`${platzHaus(l)} Truppenplätze`,markt:l=>`${ERTRAG.markt(l)} Gold je Minute`,steinbruch:l=>`${ERTRAG.steinbruch(l)} Stein je Minute`,huette:l=>`${ERTRAG.huette(l)} Eisen je Minute`,magier:l=>`${ERTRAG.magier(l)} Kristalle je Minute`,turm:l=>`${l+2} Schützen auf der Plattform`,mauer:l=>['Palisade','Niedrige Steinmauer','Hohe Ringmauer','Festungsmauer mit Graben','Große Feste mit Graben','Panzerwall mit Laserposten','Panzerwall mit schwerer Schleuse','Titanenwall'][l-1],burg:l=>`${zeitalter(l)}, Lager für ${LAGERG[l-1].toLocaleString('de')}`,kern:l=>`Kuppelstärke ${l}, Orbit: ${['Landekapsel','Zeitbremse','Orbitalstrahl','Titan rufen','alle Waffen'][l-1]}`,titan:l=>`Titanen bis Stufe ${l*2}`,kyber:l=>`Zukunftstruppen der Stufe ${l}`,werft:l=>`Schweber der Stufe ${l}`,platz:l=>`+${l*15} % Erfahrung, Fähigkeiten bis Stufe ${Math.min(3,1+(l>>1))}`,helden:l=>`Helden bis Stufe ${l*2}`};
const zeitalter=l=>l<3?'Ritterzeit':l<6?'Panzerzeit':'Zukunftszeitalter';
const ERTRAG={markt:l=>[90,170,300,500,800,1500,2700,4600][l-1],steinbruch:l=>[70,140,250,420,680,1250,2200,3800][l-1],huette:l=>[45,90,160,270,430,800,1400,2400][l-1],magier:l=>[2,4,7,11,16,24,34,48][l-1]};
const ERES={markt:'g',steinbruch:'s',huette:'e',magier:'k'};
const LAGERG=[2000,6000,18000,50000,150000,350000,800000,2000000],platzHaus=l=>[8,14,20,27,36,46,58,72][l-1],PLATZB=[20,28,38,50,65,90,120,160];
/* Truppen: wo ausgebildet, ab welcher Stufe, Kosten, Plätze, Sekunden */
const TD={
  schwert:{o:'kaserne',ab:1,k:{g:18},p:1,z:1.6,t:'Zuverlässig in jeder Reihe, Schild gegen Pfeile.'},
  spiess:{o:'kaserne',ab:1,k:{g:20},p:1,z:1.6,t:'Lange Waffe, hält Reiter auf.'},
  ritter:{o:'kaserne',ab:3,k:{g:60,e:18},p:2,z:4,t:'Volle Platte und Zweihänder.'},
  bogen:{o:'schiess',ab:1,k:{g:26},p:1,z:2,t:'Schießt weit, besetzt Mauern und Türme.'},
  reiter:{o:'stall',ab:1,k:{g:75,e:12},p:3,z:5,t:'Prescht durch die Reihen.'},
  gewehr:{o:'lager',ab:1,k:{g:48,e:14},p:2,z:3,t:'Salven auf mittlere Entfernung.'},
  pzf:{o:'lager',ab:2,k:{g:95,e:38},p:3,z:6,t:'Raketen gegen Mauern, Panzer und dichte Haufen.'},
  scharf:{o:'lager',ab:3,k:{g:110,e:32},p:3,z:6,t:'Ein Schuss, sehr weit.'},
  ramme:{o:'werk',ab:1,k:{g:140,s:60},p:5,z:8,g:1},
  tribok:{o:'werk',ab:2,k:{g:220,s:160},p:6,z:12,g:1},
  karren:{o:'werk',ab:1,k:{g:180,e:40},p:5,z:9,g:1},
  jeep:{o:'halle',ab:1,k:{g:300,e:140},p:6,z:10,g:1},
  flitzer:{o:'halle',ab:2,k:{g:700,e:300,k:40},p:8,z:15,g:1,eins:1},
  kpz:{o:'halle',ab:2,k:{g:620,e:380},p:10,z:18,g:1},
  flamm:{o:'halle',ab:2,k:{g:520,e:320},p:10,z:16,g:1},
  flak:{o:'halle',ab:3,k:{g:640,e:420},p:10,z:18,g:1},
  arti:{o:'halle',ab:4,k:{g:900,e:560},p:12,z:22,g:1},
  mlrs:{o:'halle',ab:5,k:{g:1100,e:700},p:12,z:25,g:1},
  robo:{o:'kyber',ab:1,k:{g:160,e:60},p:1,z:2,t:'Günstig, furchtlos, schießt Laser.'},
  soldat:{o:'kyber',ab:1,k:{g:280,e:110},p:2,z:3,t:'Vier Plasmabolzen je Salve, gut gepanzert.'},
  klinge:{o:'kyber',ab:2,k:{g:360,e:140,k:1},p:2,z:4,t:'Sprintet in die Reihen und wirft Laser zurück.'},
  sniper:{o:'kyber',ab:2,k:{g:480,e:220,k:2},p:3,z:5,t:'Ein Schienenschuss, extrem weit.'},
  schwer:{o:'kyber',ab:3,k:{g:700,e:360,k:2},p:4,z:6,t:'Wandelnde Festung mit Schnellfeuerkanone.'},
  biker:{o:'kyber',ab:4,k:{g:800,e:380,k:3},p:4,z:7,t:'Schwebt mit Energielanze durch die Front.'},
  ionen:{o:'werft',ab:1,k:{g:2400,e:1300,k:10},p:8,z:14,g:1},
  hkpz:{o:'werft',ab:1,k:{g:3800,e:2400,k:15},p:12,z:20,g:1},
  hflak:{o:'werft',ab:2,k:{g:4000,e:2500,k:15},p:12,z:20,g:1},
  hflamm:{o:'werft',ab:2,k:{g:4400,e:2800,k:20},p:12,z:22,g:1},
  hmlrs:{o:'werft',ab:3,k:{g:5600,e:3400,k:25},p:14,z:26,g:1},
  harti:{o:'werft',ab:4,k:{g:6400,e:4000,k:30},p:14,z:28,g:1}};
const MANN=['schwert','spiess','bogen','ritter','reiter','gewehr','pzf','scharf','robo','soldat','klinge','sniper','schwer','biker'];
ART.ramme={n:'Rammbock'};ART.tribok={n:'Tribok'};
/* Helden: ab = nötige Stufe des Hauses, k = Anwerben */
/* Rangordnung von schwach nach stark: [Name, Haus, Leben, Stärke, Anwerben]. Wer weiter hinten steht, ist stärker, teurer und wohnt weiter von der Heimat weg */
const RANG=[
  {n:'Gefährten',t:'Die ersten Verbündeten, ganz in der Nähe deiner Burg.',ab:1,k:.85,s:.8,L:[['magier','helden',150,5,20],['distel','helden',175,6,28],['nachtfalter','helden',145,6.5,36],['hexe','magier',125,7.5,45]]},
  {n:'Könner',t:'Warten an der Küste, im Moor und am Rand der Aschelande. Stark genug für die ersten großen Burgen.',ab:2,k:1,s:1,L:[['komet','helden',190,8.5,65],['meer','magier',205,9.5,75],['prisma','helden',200,10,85],['voltara','helden',190,11,100]]},
  {n:'Meister',t:'Halten allein eine Mauer. Zu finden in Rotland, Asche und Goldwald.',ab:4,k:1.2,s:1.3,L:[['golem','magier',340,12,140],['feuer','magier',280,13,160],['titanus','helden',340,14.5,180],['sand','helden',300,15.2,190],['schatten','magier',290,16,200],['puppe','helden',270,17,220]]},
  {n:'Legenden',t:'Wohnen am Rand der Welt. Sie besiegt nur, wer selbst eine ist.',ab:5,k:1.45,s:1.7,L:[['firn','helden',340,18,260],['donner','helden',400,20,300],['gravion','helden',370,22,340],['drache','magier',440,24,400]]},
  {n:'Titanen',t:'Kriegsmaschinen aus dem Zukunftszeitalter, gebaut im Titanenhangar.',ab:0,k:1.25,s:1,L:[['jaeger','titan',420,27,0],['cydra','titan',540,29,0],['ronin','titan',620,31,0],['atlas','titan',700,34,0]]}];
const HELDL=RANG.flatMap(r=>r.L.map(l=>l[0])),HKR={},HRG={},HD={};
RANG.forEach((r,i)=>{for(const[k,o,,s,p]of r.L){HRG[k]=i;HKR[k]=s;HD[k]={o,ab:r.ab,k:{k:p}}}});
Object.assign(HD,{jaeger:{o:'titan',ab:1,k:{g:12000,e:9000,k:200}},cydra:{o:'titan',ab:2,k:{g:14000,e:10000,k:240}},ronin:{o:'titan',ab:3,k:{g:18000,e:14000,k:300}},atlas:{o:'titan',ab:4,k:{g:24000,e:18000,k:400}}});
const rangV=k=>RANG[HRG[k]??1],ROEM=['I','II','III','IV','V'],rangT=(k,l=1)=>`<span class="rg_ g${HRG[k]}">Rang ${ROEM[HRG[k]]}</span> ${rangV(k).n} · Stärke ${Math.round(HKR[k]*10*(1+.15*(l-1)))}`;
const heldKosten=(l,k)=>k&&BE[k].zuk?{g:Math.round(3000*1.45**l/100)*100,k:20+l*14}:({g:Math.round(120*1.6**l*rangV(k).s/10)*10,k:Math.round((8+l*7)*rangV(k).s)});
const HMAXL=10;
/* Der eigene Held */
const AD={kraft:{n:'Kraft',f:'#ff9a6a',t:'+14 % Schaden mit Waffen, stärkt alle Kraft-Fähigkeiten'},leben:{n:'Zähigkeit',f:'#7fe08a',t:'+12 % Leben, stärkt alle Fähigkeiten zum Schützen und Anführen'},tempo:{n:'Tempo',f:'#7fd0ff',t:'+3 % schneller, stärkt alle Tempo-Fähigkeiten'},magie:{n:'Magie',f:'#cfa8ff',t:'Stärkt alle Zauber'}};
/* Fähigkeiten: Eigenschaft, mit der sie wachsen, und was der Held können muss, bevor er sie lernt */
const ZBED={block:['leben',{}],wirbel:['kraft',{}],horn:['leben',{}],preschen:['tempo',{tempo:1}],brand:['tempo',{tempo:2}],welle:['kraft',{kraft:2}],hagel:['tempo',{tempo:3}],heil:['magie',{magie:2}],arkan:['magie',{magie:3}],eis:['magie',{magie:4}],wind:['tempo',{tempo:4}],
  feuerball:['magie',{magie:5}],blink:['tempo',{tempo:5}],fels:['kraft',{kraft:5}],blitz:['magie',{magie:6}],schild:['leben',{leben:5}],kette:['magie',{magie:7}],ruf:['leben',{leben:6,magie:3}],tornado:['magie',{magie:8}],meteor:['magie',{magie:9,kraft:3}],loch:['magie',{magie:10,leben:4}],
  granate:['kraft',{kraft:4}],werfer:['kraft',{kraft:6}],emp:['leben',{leben:4}],tarn:['tempo',{tempo:6}],drohnen:['magie',{magie:6}],dash:['tempo',{tempo:7}],klwelle:['kraft',{kraft:8}],zeit:['magie',{magie:9,tempo:4}],orbital:['magie',{magie:11,kraft:4}]};
const fehlt=(c,k)=>Object.entries(ZBED[k][1]).filter(([a,n])=>c.at[a]<n),brauchtT=k=>Object.entries(ZBED[k][1]).map(([a,n])=>AD[a].n+' '+n).join(' und ');
/* Einmalig für alte Stände: Gelerntes, wofür dem Helden die Werte fehlen, kommt als Punkt zurück */
function zauberFordern(c){const L=c.fa.filter(k=>ZBED[k]&&fehlt(c,k).length);if(!L.length)return L;c.fa=c.fa.filter(k=>!L.includes(k));c.p+=L.length;c.sl=c.sl.map(k=>L.includes(k)?null:k);for(let i=0;i<3;i++)if(!c.sl[i])c.sl[i]=c.fa.find(k=>!c.sl.includes(k))||null;return L}
const WD={schwert:{ab:1},ritter:{ab:2,k:{g:150}},spiess:{ab:2,k:{g:140}},bogen:{ab:1,k:{g:120}},reiter:{ab:4,k:{g:400,e:40},b:'stall'},gewehr:{ab:3,k:{g:350,e:90},b:'lager'},pzf:{ab:5,k:{g:700,e:220},b:'lager'},scharf:{ab:6,k:{g:800,e:260},b:'lager'},soldat:{ab:10,k:{g:4000,e:2000,k:30},b:'kyber'},klinge:{ab:11,k:{g:4500,e:2200,k:35},b:'kyber'},sniper:{ab:12,k:{g:6000,e:3000,k:45},b:'kyber'},jet:{ab:13,k:{g:7500,e:4000,k:60},b:'kyber'},biker:{ab:14,k:{g:9000,e:5000,k:70},b:'kyber'}};
const waffenK=l=>({g:Math.round(90*1.55**(l-1)/10)*10,e:Math.round(30*1.5**(l-1)/5)*5});
const VD_={feuer:{n:'Flammen',f:'#ff7a1c',t:'Treffer stecken in Brand'},eis:{n:'Frost',f:'#7fd8ff',t:'Treffer frieren kurz ein'},blitz:{n:'Donner',f:'#ffe95a',t:'Treffer springen auf Nachbarn über'},licht:{n:'Sonne',f:'#ffd98a',t:'Treffer heilen dich'}};
const verzK=l=>({k:[15,35,80][l]});
/* Fähigkeiten: ab = eigener Level */
const FD={block:1,wirbel:1,horn:1,preschen:2,brand:3,welle:4,hagel:5,heil:6,arkan:7,eis:8,wind:9,feuerball:10,blink:11,fels:12,blitz:13,schild:14,kette:15,ruf:16,tornado:18,meteor:20,loch:22,granate:11,werfer:13,emp:14,tarn:15,drohnen:17,dash:18,klwelle:19,zeit:21,orbital:23};
/* Zauber des eigenen Helden: cd = Pause in s, k = Wucht, r = Reichweite in m. Zauberwesen und Götteransicht behalten ihre eigenen Werte */
const HZ={welle:{cd:6},heil:{cd:22},arkan:{cd:4,k:.5},eis:{cd:9,k:.6},wind:{cd:6,k:.8},feuerball:{cd:3.6,k:.6,r:65,gr:.8},blink:{cd:4},fels:{cd:3.6},blitz:{cd:4,k:.8},schild:{cd:18},kette:{cd:6,k:.8},ruf:{cd:45},tornado:{cd:26,k:.85},meteor:{cd:20,k:.9},loch:{cd:28,k:.9},granate:{cd:5,k:.8},werfer:{cd:5,k:.85},emp:{cd:11},tarn:{cd:20},drohnen:{cd:32},dash:{cd:3.4},klwelle:{cd:5},zeit:{cd:28},orbital:{cd:34}};
const FDALT={feuerball:2,preschen:2,welle:3,hagel:3,brand:3,eis:4,heil:4,wind:5,blink:5,blitz:6,schild:7,kette:8,fels:8,arkan:9,ruf:10,tornado:12,meteor:13,loch:15,granate:11,werfer:12,emp:13,tarn:14,drohnen:15,dash:16,klwelle:17,zeit:18,orbital:20};
/* Einmalig für alte Stände: zu früh gelernte Fähigkeiten wieder abgeben, der Punkt kommt zurück */
function zauberNeu(c){const L=c.fa.filter(k=>FD[k]>c.l&&FDALT[k]);if(!L.length)return[];c.fa=c.fa.filter(k=>!L.includes(k));c.p+=L.length;c.sl=c.sl.map(k=>L.includes(k)?null:k);for(let i=0;i<3;i++)if(!c.sl[i])c.sl[i]=c.fa.find(k=>!c.sl.includes(k))||null;return L}
const FDZ=new Set(['granate','werfer','emp','tarn','drohnen','dash','klwelle','zeit','orbital']);   // erst im Zukunftszeitalter
/* Zauber in der Götteransicht: e = Kosten an Götterkraft. Welche es oben gibt, bestimmen die drei Plätze des Helden (gott.js) */
const GOTT={feuerball:{ab:0,e:14},blitz:{ab:0,e:18},heil:{ab:0,e:30},tele:{ab:1,e:9},eis:{ab:1,e:26},wind:{ab:1,e:20},luft:{ab:2,e:46,o:'lager'},geysir:{ab:2,e:24},meteor:{ab:2,e:48},flut:{ab:3,e:44},ruf:{ab:3,e:55},tornado:{ab:4,e:58},beben:{ab:4,e:60},rufd:{ab:5,e:75},loch:{ab:5,e:70},kapsel:{ab:0,e:34,o:'kern'},zeit:{ab:1,e:45,o:'kern'},orbital:{ab:2,e:64,o:'kern'},ruft:{ab:3,e:85,o:'kern'},
  arkan:{e:18},welle:{e:24},kette:{e:24},fels:{e:20},schild:{e:36},hagel:{e:34},brand:{e:18},granate:{e:18},werfer:{e:22},emp:{e:40},wirbel:{e:16},horn:{e:30},blink:{e:14},drohnen:{e:50},tarn:{e:34},dash:{e:14},klwelle:{e:20}};

/* ---------- Der Feldzug: Häuser und ihre Burgen ---------- */
const HAUSF={rot:{n:'Haus Sparrenberg',m:0xd0342a,d:0xa4261e,f:'#ff5b45',b:0xe8402e,dach:[0xc8553a,0xb04630]},gruen:{n:'Haus Moorgrund',m:0x2f8a3c,d:0x236a2d,f:'#6fdc5a',b:0xa6e84a,dach:[0x4f7a4a,0x3f653c]},lila:{n:'Haus Nachtfels',m:0x7a2fb0,d:0x5c2388,f:'#d08aff',b:0xd06aff,dach:[0x5b4a86,0x4a3b70]},schwarz:{n:'Haus Rabenstein',m:0x2c2a33,d:0x1d1b22,f:'#ff9a3a',b:0xff8a2a,dach:[0x3a3f4c,0x2c303b]},tuerkis:{n:'Haus Seewacht',m:0x128a94,d:0x0d6a72,f:'#4fe6e0',b:0x4fe6e0,dach:[0x2f7f96,0x24667a]},legion:{n:'Eiserne Legion',m:0xd2401c,d:0xa02c12,f:'#ff9a4a',b:0xff7a1e,dach:[0x4a343e,0x3b2832]}};
const STEINF={sand:[0xc6b592,0xb8a887,0xe0d2b0,0xcdbb94,0xd2bf94],grau:[0xa8a9a6,0x999a98,0xcfd0cb,0xb2b3b0,0xb9bab6],dunkel:[0x74727c,0x67656f,0x9a98a3,0x7d7b86,0x85838e],rot:[0xb58468,0xa5755b,0xdcc0a0,0xbc8c70,0xc09478],weiss:[0xe2ddd0,0xd2cdc0,0xffffff,0xe8e3d6,0xefeade]};
const FELDZUG=[
  {n:'Krähennest',h:'gruen',st:1,w:'holz',p:[17,83],mood:'nachmittag'},{n:'Holzfällerwacht',h:'gruen',st:1,w:'holz',p:[36,75],mood:'nachmittag'},{n:'Moorburg',h:'gruen',st:2,w:'stein',s:'grau',p:[20,64],mood:'trueb'},
  {n:'Seewacht',h:'tuerkis',st:2,w:'stein',s:'weiss',p:[46,60],mood:'nachmittag'},{n:'Klippenfeste',h:'tuerkis',st:2,w:'stein',s:'sand',p:[70,70],mood:'abend'},{n:'Wellenbrecher',h:'tuerkis',st:3,w:'stein',s:'weiss',p:[82,56],mood:'nachmittag'},
  {n:'Rotenfels',h:'rot',st:3,w:'stein',s:'rot',p:[58,45],mood:'abend'},{n:'Sparrenberg',h:'rot',st:3,w:'hoch',s:'sand',p:[33,44],mood:'nachmittag'},{n:'Eisenschmiede',h:'rot',st:4,w:'hoch',s:'grau',p:[13,40],mood:'trueb'},
  {n:'Rabenstein',h:'schwarz',st:4,w:'hoch',s:'dunkel',p:[28,26],mood:'nacht'},{n:'Aschenturm',h:'schwarz',st:4,w:'hoch',s:'dunkel',p:[50,28],mood:'abend'},{n:'Panzerwerk Süd',h:'schwarz',st:5,w:'hoch',s:'grau',p:[73,33],mood:'trueb'},
  {n:'Nachtfels',h:'lila',st:5,w:'hoch',s:'dunkel',p:[84,18],mood:'nacht'},{n:'Kaiserpfalz',h:'lila',st:6,w:'hoch',s:'weiss',p:[55,10],mood:'abend'},
  {n:'Glutposten',h:'legion',st:4,w:'zuk',z:1,p:[40,13],mood:'neon'},{n:'Kuppelfeste',h:'legion',st:5,w:'zuk',z:2,ku:2,p:[25,8],mood:'daemmer'},{n:'Titanenwall',h:'legion',st:5,w:'zuk',z:3,ku:3,p:[9,8],mood:'neon'},{n:'Orbitalfeste',h:'legion',st:6,w:'zuk',z:3,ku:5,p:[9,23],mood:'neon'},
  /* Burgen der größeren Welt. q = Stärke, die ersten 18 sind nach Stärke sortiert */
  {n:'Möwenhorst',h:'tuerkis',st:1,w:'holz',s:'weiss',q:0,mood:'nachmittag'},
  {n:'Lerchenfels',h:'gruen',st:2,w:'stein',s:'sand',q:2,mood:'nachmittag'},
  {n:'Salzwacht',h:'tuerkis',st:2,w:'stein',s:'weiss',q:4,mood:'nachmittag'},
  {n:'Felsenriff',h:'tuerkis',st:2,w:'stein',s:'weiss',q:4,mood:'nachmittag'},
  {n:'Ziegenstein',h:'rot',st:3,w:'stein',s:'sand',q:5,mood:'abend'},
  {n:'Schlackenturm',h:'schwarz',st:3,w:'hoch',s:'dunkel',q:7,mood:'nacht'},
  {n:'Kastanienburg',h:'rot',st:4,w:'hoch',s:'sand',q:9,mood:'abend'},
  {n:'Grauburg',h:'schwarz',st:4,w:'hoch',s:'dunkel',q:10,mood:'nacht'},
  {n:'Honigfels',h:'rot',st:5,w:'hoch',s:'sand',q:12,mood:'abend'},
  {n:'Eiszahn',h:'lila',st:5,w:'hoch',s:'weiss',q:12,mood:'trueb'},
  {n:'Gletscherwacht',h:'lila',st:5,w:'hoch',s:'weiss',q:12,mood:'trueb'},
  {n:'Sturmkrone',h:'lila',st:6,w:'hoch',s:'weiss',q:13,mood:'trueb'},
  {n:'Kabelfeste',h:'legion',st:4,w:'zuk',z:1,q:14,mood:'neon'},
  {n:'Neonwall',h:'legion',st:5,w:'zuk',z:3,ku:3,q:17,mood:'neon'}];
/* Heer eines Gegners der Stärke i: Fußvolk, Gerät, Helden */
/* z = Gegner aus dem Zukunftszeitalter */
function feindHeer(i,art,z){const lv=Math.min(8,1+Math.floor(i/2.6)),n=Math.round(15+i*8.5+i*i*.28),T={},mod=clamp((i-2)*.055,0,.55),L=[['schwert',.4],['spiess',.24],['bogen',.24],['ritter',i>3?.1:0],['reiter',i>2?.07:0]],sum=L.reduce((a,b)=>a+b[1],0);
  for(const[k,q]of L)T[k]=Math.round(n*(1-mod)*q/sum);if(mod>0){T.gewehr=Math.round(n*mod*.66);T.pzf=i>4?Math.round(n*mod*.18):0;T.scharf=i>5?Math.round(n*mod*.14):0}
  if(z){/* Laserwaffen ersetzen das alte Fußvolk */const q=clamp(.6+(i-13)*.08,.55,1),m=Math.round(n*.62),a=Math.round(m*q),r=m-a;for(const k in T)T[k]=Math.round((T[k]||0)*r/n);Object.assign(T,{robo:Math.round(a*.5),klinge:Math.round(a*.18),sniper:Math.round(a*.1),schwer:Math.round(a*.12),biker:Math.round(a*.1)});const G=[],H=['jaeger'];if(art==='angriff')G.push('ramme','ramme');G.push('ionen','hkpz');if(i>13)G.push('hflak','ionen');if(i>14){G.push('hkpz','hflamm');H.push('cydra')}if(i>15){G.push('hmlrs');H.push('ronin')}if(i>16){G.push('harti','hkpz','ionen');H.push('atlas')}if(i>19){G.push('hflamm','hmlrs');H.push('atlas')}return{T,G,H,lv:clamp(Math.round((i-9)*.6),1,8)}}
  const G=[];if(art==='angriff'){for(let q=0;q<1+(i>4)+(i>9);q++)G.push('ramme');if(i>2)G.push('tribok');if(i>7)G.push('tribok')}else if(i>1){G.push('tribok');if(i>7)G.push('tribok')}if(i>=4)G.push('karren');if(i>=5)G.push('jeep');if(i>=7)G.push(i%2?'kpz':'flamm');if(i>=9)G.push('kpz');if(i>=10)G.push('flak');if(i>=11)G.push('arti');if(i>=12)G.push('kpz','mlrs');if(i>=14)G.push('arti','kpz');
  /* Helden der Gegner folgen derselben Rangordnung */const W=['hexe','hexe','meer','komet','voltara','golem','feuer','titanus','schatten','firn','donner','gravion'],H=[];if(i>=3)H.push(W[clamp(i-3,0,11)]);if(i>=8)H.push(W[clamp(i-5,0,11)]);if(i>=12)H.push('drache');return{T,G,H,lv}}
const feindBeute=i=>({g:Math.round(260*1.36**i/10)*10,s:Math.round(200*1.36**i/10)*10,e:i>0?Math.round(70*1.38**i/10)*10:30,k:12+i*7}),feindXP=i=>Math.round(70*1.3**i);
/* Aufträge führen durch den Aufbau */
const AUF=[
  {t:'Baue einen Steinbruch',c:()=>gebN('steinbruch')>0,z:'bauen',b:{g:120,s:60}},
  {t:'Bilde 10 Schwertkämpfer aus',c:()=>(D.tr.schwert||0)>=10,z:'truppen',b:{g:120}},
  {t:'Baue einen Schießstand',c:()=>gebN('schiess')>0,z:'bauen',b:{g:150,s:80}},
  {t:'Bilde 6 Bogenschützen aus',c:()=>(D.tr.bogen||0)>=6,z:'truppen',b:{g:120}},
  {t:'Erobere das Krähennest',c:()=>D.krieg[0]>0,z:'krieg',b:{g:200,k:10}},
  {t:'Baue eine Heldenhalle',c:()=>gebN('helden')>0,z:'bauen',b:{k:25}},
  {t:'Wirb den Erzmagier an',c:()=>D.held.magier>0,z:'truppen',b:{g:250}},
  {t:'Baue die Mauer auf Stufe 2 aus',c:()=>D.mauer>1,z:'mauer',b:{s:250}},
  {t:'Baue den Bergfried auf Stufe 2 aus',c:()=>D.burg>1,z:'burg',b:{g:400,s:200}},
  {t:'Wehre einen Angriff auf deine Burg ab',c:()=>D.welle>0,z:'krieg',b:{g:300,k:15}},
  {t:'Baue eine Eisenhütte',c:()=>gebN('huette')>0,z:'bauen',b:{e:120}},
  {t:'Baue ein Militärlager',c:()=>gebN('lager')>0,z:'bauen',b:{g:400,e:80}},
  {t:'Baue einen Magierturm',c:()=>gebN('magier')>0,z:'bauen',b:{k:40}},
  {t:'Verzaubere deine Waffe',c:()=>Object.values(D.ch.vz).some(v=>v>0),z:'held',b:{k:30}},
  {t:'Erobere fünf Burgen',c:()=>D.krieg.filter(v=>v>0).length>=5,z:'krieg',b:{g:900,e:250,k:40}},
  {t:'Baue den Bergfried auf Stufe 3 aus',c:()=>D.burg>2,z:'burg',b:{g:1500,e:400}},
  {t:'Baue eine Panzerhalle',c:()=>gebN('halle')>0,z:'bauen',b:{g:1200,e:500}},
  {t:'Stelle einen Kampfpanzer in Dienst',c:()=>(D.tr.kpz||0)>0,z:'truppen',b:{e:500,k:60}},
  {t:'Erobere zehn Burgen',c:()=>D.krieg.filter(v=>v>0).length>=10,z:'krieg',b:{g:6000,e:2000,k:150}},
  {t:'Erobere die Kaiserpfalz',c:()=>D.krieg[13]>0,z:'krieg',b:{g:20000,k:500}},
  {t:'Baue den Bergfried auf Stufe 5 aus',c:()=>D.burg>4,z:'burg',b:{g:15000,e:6000,k:150}},
  {t:'Zeitsprung: Bergfried auf Stufe 6',c:()=>D.burg>5,z:'burg',b:{g:25000,e:15000,k:250}},
  {t:'Baue ein Kyberlabor',c:()=>gebN('kyber')>0,z:'bauen',b:{g:8000,e:5000}},
  {t:'Bilde 10 Plasmaschützen aus',c:()=>(D.tr.soldat||0)>=10,z:'truppen',b:{g:9000,k:100}},
  {t:'Baue die Mauer auf Stufe 6 aus',c:()=>D.mauer>5,z:'mauer',b:{s:20000,e:8000}},
  {t:'Baue einen Fusionskern',c:()=>gebN('kern')>0,z:'bauen',b:{k:250}},
  {t:'Baue einen Titanenhangar',c:()=>gebN('titan')>0,z:'bauen',b:{e:15000,k:200}},
  {t:'Stelle den Sternjäger in Dienst',c:()=>D.held.jaeger>0||D.held.atlas>0,z:'truppen',b:{g:20000,k:200}},
  {t:'Erobere die Kuppelfeste der Legion',c:()=>D.krieg[15]>0,z:'krieg',b:{g:60000,k:400}},
  {t:'Baue den Energieturm auf Stufe 8 aus',c:()=>D.burg>7,z:'burg',b:{g:100000,k:800}},
  {t:'Erobere die Orbitalfeste',c:()=>D.krieg[17]>0,z:'krieg',b:{g:250000,k:2000}}];
