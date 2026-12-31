/* ========== Titel, Laden, Menü, Hauptschleife ========== */
setHimmel=function(){};
$('bK_').onclick=()=>{if(!laedt&&!blatt){SND.click();bKarte()}};$('ziel').onclick=()=>{if(!laedt&&!blatt){SND.click();bKarte()}};
$('bF_').onclick=()=>{if(!laedt&&!blatt){SND.click();figBlatt()}};$('leute').onclick=()=>{if(!laedt&&!blatt){SND.click();leuteBlatt()}};
$('bW_').addEventListener('pointerdown',e=>{e.preventDefault();if(!pausiert())tausch()});$('bP_').addEventListener('pointerdown',e=>{e.preventDefault();if(!pausiert())ruf_()});
addEventListener('keydown',e=>{if(e.repeat||wahl||paused||laedt||!P1)return;if(e.code==='Tab'||e.code==='KeyK'){e.preventDefault();BLATT==='karte'?zuBlatt():bKarte()}else if(e.code==='KeyF'&&e.shiftKey||e.code==='KeyJ')BLATT==='fig'?zuBlatt():figBlatt();else if(e.code==='KeyO')BLATT==='leute'?zuBlatt():leuteBlatt();if(blatt)return;if(e.code==='KeyR')pferdTaste();if(e.code==='KeyZ')ruf_();if(e.code==='KeyN')tausch()});
$('mFig').onclick=()=>{SND.click();menu(false);figBlatt()};$('mKar').onclick=()=>{SND.click();menu(false);bKarte()};$('mLeu').onclick=()=>{SND.click();menu(false);leuteBlatt()};$('mWeg').onclick=()=>{menu(false);raus()};
$('mTit').onclick=()=>{speichern(1);NETZ.stop();location.reload()};$('mVoll').onclick=()=>{SND.click();vollbild()};if(!document.fullscreenEnabled)$('mVoll').style.display='none';
let hng=0;$('mHeim').onclick=()=>{menu(false);if(laedt||!P1||!P1.alive)return;if(OW.kampf||BK.an){toast('Nicht mitten im Kampf',1.6);return}reise(sektor(...HEIM))};

/* ---------- Titel ---------- */
let bereit=false,titelAn=true;
const werAlt=(()=>{try{const w=localStorage.getItem('kronensplitter-wer');return w===null?NaN:+w}catch(e){return NaN}})();
$('wer').innerHTML=SPIELER.map((s,i)=>{let t='Neu';try{const d=JSON.parse(localStorage.getItem('kronensplitter-1-'+i)||'null');if(d&&d.frei)t=Object.keys(d.frei).length+' Figuren · '+Math.floor(d.bank||0)+' Splitter'}catch(e){}return`<button data-i="${i}" class="${i===werAlt?'an':''}" style="--f:${s.f}"><b>${s.n}</b><span>${t}</span></button>`}).join('');
for(const b of $('wer').children)b.onclick=()=>los(+b.dataset.i);
/* Raum wählen: tippen, mit − und + blättern (geht auch mit dem Controller) oder über den Link kommen. Belegte Plätze sind gesperrt */
const sitzT=[...$('wer').children].map(b=>b.lastElementChild.textContent);let rT_=0,rSeit=0;
function sitzHud(){if(!titelAn)return;const n=NETZ.sitz.size;[...$('wer').children].forEach((b,i)=>{const z=NETZ.sitz.has(i);b.disabled=z;b.lastElementChild.textContent=z?'Spielt gerade':sitzT[i]});
  const da=NETZ.verm().some(v=>v.ok);$('tRaum').textContent=n>=SPIELER.length?'Dieser Raum ist voll. Mit + kommst du in den nächsten.':n?n+' von '+SPIELER.length+' Plätzen belegt.':!da||performance.now()-rSeit<3500?'Schaue nach, wer da ist …':'Gerade ist niemand hier.'}
function raumNeu(t,ms=0){setzRaum(t);clearTimeout(rT_);NETZ.stop();NETZ.sitz.clear();rSeit=performance.now();sitzHud();rT_=setTimeout(()=>{if(titelAn){rSeit=performance.now();NETZ.lausche(RAUM)}},ms)}
const raumZahl=d=>{SND.click();const m=raumPutz($('rI').value).match(/^(.*?) ?(\d{0,6})$/),n=Math.max(1,(m[2]?+m[2]:1)+d);$('rI').value=raumPutz((m[1]||'Raum').slice(0,13)+' '+n);raumNeu($('rI').value,500)};
$('rI').value=RAUM;$('rM').onclick=()=>raumZahl(-1);$('rP').onclick=()=>raumZahl(1);$('rI').oninput=()=>raumNeu($('rI').value,800);$('rI').onblur=()=>{$('rI').value=RAUM};$('rI').onfocus=()=>$('rI').select();
for(const k of['keydown','keyup'])$('rI').addEventListener(k,e=>{e.stopPropagation();if(k==='keydown'&&e.key==='Enter')$('rI').blur()});
if(NETZ.imArtefakt())$('rE').style.display='none';else $('rE').onclick=()=>{SND.click();raumTeilen(t=>{const b=$('rE'),a='Einladen';b.textContent=t;setTimeout(()=>b.textContent=a,1800)})};
NETZ.hoer.sitz=sitzHud;raumNeu(RAUM);
const fehler=(e,wo)=>{console.error(wo,e);const m=$('ls');if(laedt&&m)m.textContent='Das hat nicht geklappt: '+(e&&e.message||e)+'. Lade die Seite neu.'};
async function vorbereiten(){if(bereit)return;const ls=$('ls'),lb=$('lb'),st=[['Steine werden gebrochen',()=>{bakeTextures();initPost();initChunkMat();mkInit();gelaendeInit();fernInit()}],['Rüstungen werden geschmiedet',()=>{baueClips()}],['Truppen treten an',()=>{initHaufen(300)}],['Werkzeug wird verteilt',()=>{initPfeile();initLeitern();initFahnen();initBanner();tribokGeo();rammeGeo();initParticles();initRocks();initBeams();initSteine();initEis();initShells();initLaser()}]];
  for(let i=0;i<st.length;i++){ls.textContent=st[i][0];lb.style.transform=`scaleX(${i/st.length})`;await atme();st[i][1]()}zauberHaken();bereit=true}
const ladeF=()=>{let g=null;try{const c=document.createElement('canvas');g=c.getContext('webgl2')||c.getContext('webgl')}catch(e){}return!g?'Dieser Browser zeigt keine 3D-Grafik (WebGL fehlt). Öffne den Link in Chrome oder Safari.':window.FEHL&&FEHL.length?'Beim Laden ging etwas schief. Lade die Seite neu. ('+FEHL[0].slice(0,140)+')':''};
{const t=ladeF();if(t)$('tFuss').textContent=t}
let losT=false;async function los(nr){if(losT)return;const lf=ladeF();if(lf){$('tFuss').textContent=lf;return}losT=true;clearTimeout(rT_);NETZ.stop();SND.init();SND.horn(0);try{localStorage.setItem('kronensplitter-wer',nr)}catch(e){}NETZ.nr=nr;ladeStand(nr);titelAn=false;$('titel').classList.remove('on');laedt=true;$('load').classList.remove('off');$('lTit').textContent=SPIELER[nr].n;document.documentElement.style.setProperty('--ich',{0:'#e0553a',1:'#d8a51a',2:'#2fae66'}[nr]);
  try{await vorbereiten();for(const G of[40,100])if(GR.length<2)grassLayer(G,G<50?5600:5200,G<50?1:1.8);setMood('ow');fxLight();setQ();S.team=GM;const p=D.ow.pos,neu=D.neu;D.neu=0;NETZ.start_(nr,RAUM);
    if(p&&p.length>3&&kartT(p[0],p[1])!=='.')await weltHin(p[0],p[1],p[2],p[3],{titel:'Willkommen zurück, '+SPIELER[nr].n,ro:true});else await weltHin(HEIM[0],HEIM[1],(nr-1)*2.2,2.5,{titel:SPIELER[nr].n+' zieht los',ro:0,h:Math.PI});
    if(inp.pad)wach(true);later(1,()=>{if(neu){gross_({t:'Kronensplitter',s:STORY[0].s});later(4.5,()=>hint(inp.pad?'Öffne mit Quadrat deine Figuren. Kurz drücken auf Create zeigt die Karte, halten die Belegung.':'Links laufen, rechts wischen zum Umsehen. Oben rechts sind Karte und Figuren.',7))}else auftragTakt();if(NACHF.length){speichern(1);if(NACHF.length<4)for(const k of NACHF)gross_({t:FIG[FNR[k]].n,k,s:'Schon besiegt. Ab jetzt gehört die Figur dir.'});else gross_({t:NACHF.length+' Figuren dazu',s:'Alle, die du schon besiegt hast, gehören jetzt dir.'});NACHF=[];leuteHud(1)}});if(D.ow.nochRaus)delete D.ow.nochRaus}
  catch(e){fehler(e,'Start')}}
NETZ.hoer.doppelt=()=>{NETZ.stop();gross_({t:SPIELER[NETZ.nr].n+' spielt schon',s:'In „'+RAUM+'“ sitzt auf diesem Platz schon jemand. Hier geht es allein weiter. Im Menü kannst du Spieler oder Raum wechseln.'})};
tl=performance.now();requestAnimationFrame(function erst(t){if(titelAn){try{laedt=false;padPoll(.016)}catch(e){}finally{}requestAnimationFrame(erst)}else{tl=t;requestAnimationFrame(loop)}});
$('load').classList.add('off');$('titel').classList.add('on');wahl=true;padUI(false);
document.addEventListener('visibilitychange',()=>{tl=performance.now();if(document.hidden&&D)speichern(1)});
/* Reiten kann nur, wer Beine für den Sattel hat */
{const a=updPferd;updPferd=function(dt){if(!P1||P1.art!=='mann'){PF=null;return}return a(dt)}}
{const a=pferdRuf;pferdRuf=function(...r){if(P1.art!=='mann'){toast(P1.D.fly?'Wer fliegt, braucht kein Pferd':'Diese Figur reitet nicht',1.4);return}return a(...r)}}
{const a=pfKnopf;pfKnopf=function(...r){if(!P1||P1.art!=='mann')return;return a(...r)}}
