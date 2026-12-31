/* ========== Wer spielt, und was die übernommenen Dateien erwarten ========== */
const SPIELER=[{n:'Spieler 1',f:'#ff6b4a'},{n:'Spieler 2',f:'#ffd23a'},{n:'Spieler 3',f:'#57d68d'}];
/* Räume: Jeder Raum ist eine eigene Welt für bis zu drei Leute. Groß/klein, Leerzeichen und Striche sind egal: „Raum 2“, „raum2“ und „RAUM-2“ sind derselbe.
   Reihenfolge: Link mit ?raum=, sonst der letzte Raum auf diesem Gerät, sonst Raum 1 */
const raumPutz=t=>String(t||'').normalize('NFC').replace(/[^a-zäöüß0-9 -]/gi,'').replace(/[ -]+/g,' ').trim().slice(0,20).trim()||'Raum 1',
  raumKey=t=>raumPutz(t).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/ /g,''),
  raumFest=()=>!!(window.claude&&typeof window.claude.use==='function'),/* im Artefakt gibt es keine eigenen Links */
  raumLink=()=>{const u=new URL(location.href);u.pathname=u.pathname.replace(/[^/]*$/,'');u.search='?raum='+encodeURIComponent(RAUM.replace(/ /g,'-'));u.hash='';return u.href};
let RAUM='Raum 1';
function setzRaum(t){RAUM=raumPutz(t);try{localStorage.setItem('kronensplitter-raum',RAUM)}catch(e){}if(!raumFest())try{const u=new URL(location.href);u.searchParams.set('raum',RAUM.replace(/ /g,'-'));history.replaceState(history.state,'',u)}catch(e){}return RAUM}
/* Teilen, wo das Gerät es kann, sonst kopieren. sag(text) zeigt, was passiert ist */
async function raumTeilen(sag){const url=raumLink();if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'Kronensplitter',text:'Komm in „'+RAUM+'“ bei Kronensplitter',url});return}catch(e){if(e&&e.name==='AbortError')return}}try{await navigator.clipboard.writeText(url);sag('Link kopiert')}catch(e){prompt('Link zum Raum:',url)}}
{let r=null;try{r=new URLSearchParams(location.search).get('raum')||localStorage.getItem('kronensplitter-raum')}catch(e){}setzRaum(r)}
function hofTakt(dt){manaTakt(dt);if(VA)versteckTakt(dt)}
const modus='spiel',fuehrer=()=>P1||{p:{x:0,z:0},h:0},pferdT=()=>1,gibXP=()=>{},menuNav=()=>{},roBild=()=>{},burgSieg=()=>{};let eingabe=0;
