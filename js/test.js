/* ========== Testkarte: alles aufgedeckt, zu jedem Ort reisen ==========
   Ändert den Spielstand nicht: D.ow.entd wird nur ersetzt, solange die Karte gezeichnet wird. Als entdeckt gilt weiter nur, wo man war.
   Schalter im Menü, je Gerät und Spieler gemerkt. Bei Leonard von Anfang an offen, bei Victor und Henry zu. */
const TKARTE={L:null,M:null,key:()=>'kronensplitter-testkarte-'+NETZ.nr,
  an(){let v=null;try{v=localStorage.getItem(this.key())}catch(e){}return v===null?this.w??NETZ.nr===1:v==='1'},
  setz(v){this.w=v;try{localStorage.setItem(this.key(),v?'1':'0')}catch(e){}},
  /* Land und, für den Nebel, auch das Meer */
  alle(meer){const n=meer?'M':'L';if(!this[n]){const o=this[n]={};for(let j=0;j<WN;j++)for(let i=0;i<WN;i++)if(meer||kartT(i,j)!=='.')o[i+','+j]=1}return this[n]},
  mit(f,meer){if(!D||!this.an())return f();const alt=D.ow.entd;D.ow.entd=this.alle(meer);try{return f()}finally{D.ow.entd=alt}}};
{const a=nebelBild;nebelBild=function(){return TKARTE.mit(()=>a(),true)};nebelBild.c=a.c}
{const a=bKarte;bKarte=function(...r){return TKARTE.mit(()=>a(...r))}}
{const a=figKopf;figKopf=function(...r){return TKARTE.mit(()=>a(...r))}}
{const a=kaDet;kaDet=function(k){TKARTE.mit(()=>a(k));if(!TKARTE.an()||$('kR')||!/^\d+,\d+$/.test(k))return;
  const[i,j]=k.split(',').map(Number),s=sektor(i,j),w=$('kW');if(!w||s.typ==='.'||OW.i===i&&OW.j===j&&!OW.gruft)return;
  const b=document.createElement('button');b.id='kR';b.disabled=!reisBar();b.innerHTML=`<em>${gl(2)}</em>Reisen`;b.onclick=()=>{SND.click();zuBlatt();reise(s)};w.before(b)}}
{const h=document.createElement('h3'),d=document.createElement('div');h.textContent='Karte';d.className='sg';d.id='tkS';$('mLv').after(h,d);
  const a=drawOpt;drawOpt=function(...r){a(...r);seg('tkS',[[0,'Normal'],[1,'Alles offen (Test)']],TKARTE.an()?1:0,k=>TKARTE.setz(!!+k))}}
