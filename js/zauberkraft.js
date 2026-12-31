/* ========== Zauberkraft wächst mit dem Level ==========
   Auf Level 1 sind alle Zauber und schweren Waffen klein, kurz und schwach gegen Mauern. Mit jedem Level werden sie größer, reichen weiter und
   schlagen härter zu, am Ende deutlich mehr als früher. Die Werte hängen an der Figur (u.zs). Wer gerade zaubert, steht in CT.by.
   g = Größe, w = Wucht gegen Mauern, r = Reichweite und Dauer, k = Schaden. Gegner und Bosse haben kein zs, für sie bleibt alles wie es war. */
const ZS_A={g:.5,w:.35,r:.6,k:.85},ZS_E={g:1.25,w:1.5,r:1.2,k:1.15},ZS_1={g:1,w:1,r:1,k:1};
function zsFuer(k,l){const M=lvMax(k),t=clamp((l-1)/(M-1),0,1)**.85,z={lv:l};for(const q in ZS_A)z[q]=lerp(ZS_A[q],ZS_E[q],t);return z}
const zS=()=>CT.by&&CT.by.zs||ZS_1,zG=()=>zS().g,zR=()=>zS().r;
/* Kleine Umkreise bleiben, sonst träfe ein Geschoss sein Ziel nicht mehr */
const zUm=(r,g,klein)=>g<1?Math.max(Math.min(r,klein),r*g):r<klein?r:r*g;
/* Ohne Level: für Zauber, die ihre Größe selbst ausrechnen */
const zielR=targets,ringR=ring,blastR=blast;let zsAus=0;const zRoh=f=>function(...a){zsAus++;try{return f.apply(this,a)}finally{zsAus--}};
{const a=blast;blast=function(x,y,z,r,w,s){const Z=zS();return Z===ZS_1?a(x,y,z,r,w,s):a(x,y,z,zsAus?r:zUm(r,Z.g,1.5),w*Z.w,s)}}
{const a=targets;targets=function(p,r,f){const g=zG();return a(p,g===1||zsAus?r:zUm(r,g,1.4),f)}}
{const a=crater;crater=function(x,z,r,d){const g=zG();return g===1||zsAus?a(x,z,r,d):a(x,z,zUm(r,g,.9),d*g)}}
{const a=ring;ring=function(p,c,r,d,h){const g=zG();return a(p,c,g===1||zsAus||r<3?r:r*g,d,h)}}
{const a=druck;druck=function(p,r,k=1){const g=zG();return g===1||zsAus?a(p,r,k):a(p,r*g,k*g)}}
{const a=boomFx;boomFx=function(x,y,z,k=1,...r){const g=zG();return a(x,y,z,g===1||zsAus?k:k*g,...r)}}
{const a=treesNear;treesNear=function(x,z,r,f){const g=zG();return a(x,z,g===1||zsAus?r:zUm(r,g,2),f)}}
{const a=felsBody;felsBody=function(p,r,l){return a(p,r*zG()**.7,l)}}
{const a=wandEis;wandEis=function(p,r1,r2,n){const g=zG();return a(p,r1*g,r2*g,n)}}
/* Wucht beim Wegschleudern. Beim Nachspielen für andere ist sie schon eingerechnet */
{const a=tossV;tossV=function(o,x,y,z,s){const Z=zS();if(Z===ZS_1||CT.by.fern||o===CT.by)return a(o,x,y,z,s);const r=Z.r;return a(o,x*r,y*r,z*r,s)}}
/* Reichweite */
const zReich=id=>{const s=SP[id];return(s.rng||0)*(P1&&P1.zs?P1.zs.r:1)};

/* ---------- Werte an die Figur hängen ---------- */
{const a=figur;figur=function(k,x,z,h){const u=a(k,x,z,h);u.zs=zsFuer(k,lvVon(k));u.ct.k=(u.ct.k||1)*u.zs.k;return u}}
{const a=stufeAuf;stufeAuf=function(k,von,bis){const u=P1;a(k,von,bis);if(u.kl===k&&u.zs){const z=zsFuer(k,bis);u.ct.k*=z.k/u.zs.k;u.zs=z}}}
/* Mitspieler: Ihr Level kommt mit der Position, ihre Zauber sehen hier genauso groß aus wie bei ihnen */
{const a=avTakt;avTakt=function(dt){a(dt);for(const v of KO.av.values()){const u=v.u;if(!u||!FIG[v.fig])continue;const l=v.lv||1;if(!u.zs||u.zs.lv!==l||u.zs.fk!==v.k){u.zs=zsFuer(v.k,l);u.zs.fk=v.k}}}}
/* Gerufene Helfer sind so stark wie der, der sie ruft */
for(const n of['neuW','neuM','neuP']){const a=window[n];window[n]=function(...r){const u=a(...r),b=CT.by;if(b&&b.zs&&!KO.still&&u.team===b.team){u.zs=b.zs;if(u.ct&&!u.ct.fern)u.ct.k=(u.ct.k||1)*u.zs.k}return u}}

/* ---------- Anzeige im Figuren-Blatt ---------- */
{const a=lvBalken;lvBalken=k=>{const z=zsFuer(k,lvVon(k)),p=v=>Math.round(v*100)+' %';return a(k)+`<div class="lvk">Kraft gegen Mauern ${p(z.w)}, Größe ${p(z.g)}, Reichweite ${p(z.r)}</div>`}}
