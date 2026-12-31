/* ========== Mana: Jeder Zauber kostet, danach füllt sich die Leiste langsam wieder ==========
   m = Kosten einmal beim Zaubern, bei Halten-Zaubern Verbrauch je Sekunde, mit je:1 je Schuss. Waffen, Schläge und Sprünge kosten nichts,
   Soldaten, Zukunft und Titanen arbeiten mit Technik statt Magie und haben keine Leiste. */
const MANA={v:100,max:100,pause:0,warn:0,an:false,q:-1,zuletzt:100};
const MANA_VOLL=20,MANA_PAUSE=4,MANA_HALTEN=8;          // Sekunden von leer bis voll, Pause nach einem Zauber, so viel braucht ein Halten-Zauber zum Start
for(const[k,m]of Object.entries({arkan:12,welle:16,blink:9,schild:26,blitz:9,kette:13,sturm:34,wind:14,feuerball:10,tornado:34,meteor:36,flut:28,geysir:16,eis:22,fels:13,spalte:18,beben:34,loch:36,ruf:38,hagelk:28,heil:30,
  eislanze:8,eisring:22,schwerelos:22,hammerwurf:12,ladung:36,zeiger:8,zeitblase:30,rueckspul:24,pendel:32,tarn:24,splitter:13,spiegel:34,dornen:18,saat:32,baum:36,
  tele:8,flammen:13,strahl:12,licht:14,frosthauch:11,regenbogen:14}))SP[k].m=m;
const manaFig=f=>['ritter','super','zauber','monster'].includes(f.g)&&f.sl.some(k=>SP[k].m);
/* Zurück aus der Baumgestalt und den Hammer rufen kostet nichts */
const manaKosten=id=>!MANA.an||id==='baum'&&P1.baum||id==='hammerwurf'&&P1.ham?0:SP[id].m||0;
const manaReicht=id=>{const m=manaKosten(id);return!m||MANA.v>=(SP[id].hold&&!SP[id].je?MANA_HALTEN:m)};
function manaNeu(){MANA.an=manaFig(FIG[FNR[D.fig]]);MANA.v=MANA.max;MANA.pause=MANA.warn=0;MANA.q=-1;document.body.classList.toggle('mana',MANA.an);$('mnw').classList.remove('voll','fehlt');manaMarken();manaZeigen()}
function manaLeer(i){if(MANA.warn>0)return;MANA.warn=.9;SND.ton(210,120,.16,.07,'triangle');rumble(.1,.3,90);toast('Zu wenig Mana',.8);for(const e of[$('mnw'),$('sp').children[i]])if(e){e.classList.remove('fehlt');void e.offsetWidth;e.classList.add('fehlt')}}
function manaZeigen(){const q=Math.round(MANA.v*4);if(q===MANA.q)return;MANA.q=q;const k=MANA.v/MANA.max;$('mnb').style.transform=$('mng').style.transform=`scaleX(${k})`;$('mnw').setAttribute('aria-valuenow',Math.round(MANA.v));
  const L=P1?slots():[];[...$('sp').children].forEach((b,i)=>{if(L[i])b.classList.toggle('ohne',!manaReicht(L[i])&&!HS[i])})}
/* Preis als blaue Marke am Knopf */
function manaMarken(){if(!P1)return;const L=slots();[...$('sp').children].forEach((b,i)=>{const alt=b.querySelector('.mk');if(alt)alt.remove();const s=SP[L[i]];if(!MANA.an||!s||!s.m)return;const e=document.createElement('b');e.className='mk';e.textContent=s.m+(s.hold&&!s.je?'/s':'');b.appendChild(e)})}
/* einmal je Bild mit der Spielzeit */
function manaTakt(dt){MANA.warn=Math.max(0,MANA.warn-dt);if(!MANA.an||!P1||!P1.alive)return;let zieht=false;
  for(let i=0;i<4;i++){const h=HS[i];if(!h)continue;const s=SP[h.id];if(!s.hold||!s.m||s.je||h.id==='tele'&&!h.st.b)continue;zieht=true;MANA.v-=s.m*dt;if(MANA.v<=0){MANA.v=0;slotAus(i);manaLeer(i)}}
  if(zieht)MANA.pause=MANA_PAUSE;else if(MANA.pause>0)MANA.pause-=dt;else if(MANA.v<MANA.max){MANA.v=Math.min(MANA.max,MANA.v+MANA.max/MANA_VOLL*dt);if(MANA.v===MANA.max){const e=$('mnw');e.classList.remove('voll','fehlt');void e.offsetWidth;e.classList.add('voll')}}
  manaZeigen()}
/* Die Zauber laufen weiter über spiel.js, hier wird nur vorher geprüft und bezahlt */
{const alt=slotAn;slotAn=i=>{if(P1&&P1.alive&&!pausiert()&&!(CD[i]>0)){const id=slots()[i];if(id&&!manaReicht(id)){HS[i]=null;manaLeer(i);return}}alt(i)}}
{const alt=zaubere;zaubere=(i,id)=>{if(!manaReicht(id)){manaLeer(i);return}const m=manaKosten(id);if(m){MANA.v-=m;MANA.pause=MANA_PAUSE;manaZeigen()}alt(i,id)}}
{const alt=mkSlots;mkSlots=()=>{alt();manaMarken();MANA.q=-1}}
