/* ========== Wer spielt, und was die übernommenen Dateien erwarten ========== */
const SPIELER=[{n:'Victor',f:'#ff6b4a'},{n:'Leonard',f:'#ffd23a'},{n:'Henry',f:'#57d68d'}];
const RAUM=(()=>{const p=new URLSearchParams(location.search).get('raum');return p&&/^[a-z0-9-]{3,30}$/i.test(p)?p:'sonnenberg-drei'})();
function hofTakt(dt){manaTakt(dt);if(VA)versteckTakt(dt)}
const modus='spiel',fuehrer=()=>P1||{p:{x:0,z:0},h:0},pferdT=()=>1,gibXP=()=>{},menuNav=()=>{},roBild=()=>{},burgSieg=()=>{};let eingabe=0;
