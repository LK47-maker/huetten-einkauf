/* ========== Neue Gestalten: Untote, Goblins, Orks, Wölfe, Bären und Leute aus dem Volk ========== */
Object.assign(ART,{
  skelett:{n:'Skelett',hp:92,spd:4.4,dmg:21,rw:1.75,cd:1.45,r:.34,h:1.85,m:.8,sch:.14,pa:1.05,st:'s',an:['s_hieb1','s_stich','s_hieb2']},
  skelettb:{n:'Skelettschütze',hp:64,spd:4.2,dmg:11,rw:1.6,cd:1.5,r:.34,h:1.8,m:.8,sch:.02,pa:1.15,st:'b',an:['s_hieb1'],fern:70},
  goblin:{n:'Goblin',hp:62,spd:5.4,dmg:17,rw:2.4,cd:1.3,r:.32,h:1.45,m:.7,sch:.05,pa:1.15,st:'p',an:['p_stoss','p_hieb']},
  ork:{n:'Ork',hp:265,spd:4.3,dmg:42,rw:2.1,cd:1.65,r:.44,h:2,m:1.4,sch:.12,pa:.7,st:'z',an:['z_hieb1','z_hieb3','z_hieb2']},
  grauwolf:{n:'Wolf',hp:78,spd:8.4,dmg:20,rw:1.9,cd:1,r:.45,h:1.05,m:.8,sch:0,pa:1,st:'s',an:['s_stich'],tier:1},
  baer:{n:'Bär',hp:520,spd:6.2,dmg:52,rw:2.6,cd:1.5,r:.85,h:1.9,m:2,sch:0,pa:.7,st:'s',an:['s_hieb1'],tier:1},
  bauer:{n:'Bauer',hp:60,spd:3,dmg:5,rw:1.5,cd:2,r:.34,h:1.8,m:.9,sch:0,pa:1,st:'s',an:['s_hieb1']},
  baeuerin:{n:'Bäuerin',hp:60,spd:3,dmg:5,rw:1.5,cd:2,r:.34,h:1.75,m:.9,sch:0,pa:1,st:'s',an:['s_hieb1']},
  haendler:{n:'Händler',hp:60,spd:3,dmg:5,rw:1.5,cd:2,r:.38,h:1.8,m:1,sch:0,pa:1,st:'s',an:['s_hieb1']},
  aelteste:{n:'Älteste',hp:60,spd:3,dmg:5,rw:1.5,cd:2,r:.34,h:1.75,m:.9,sch:0,pa:1,st:'s',an:['s_hieb1']}});
/* Farben auf freien Plätzen der Farbtafel */
const MFN={bein:44,beinD:45,gruen:46,gruenD:47,fellG:50,fellD:51,braun:52,braunD:53,kleid:56,auge:58},MFARB={44:'#e8e0c8',45:'#b8ad90',46:'#6f9a3c',47:'#4f7430',50:'#8f949c',51:'#5a5f68',52:'#6b4a30',53:'#4a3220',56:'#a04a5a'},fnM=v=>MFN[v.k]??FN[v.k]??8;
{const a=farben;farben=function(P){a(P);for(const k in MFARB)for(const t of[0,1])ftU.value[t*64+ +k].copy(lin(MFARB[k]))}}
const VOLKV={skelett:f=>skelettV(0,f),skelettb:f=>skelettV(1,f),goblin:f=>orkV(1,f),ork:f=>orkV(0,f),grauwolf:f=>tierV(0,f),baer:f=>tierV(1,f),bauer:f=>volkV(0),baeuerin:f=>volkV(1),haendler:f=>volkV(2),aelteste:f=>volkV(3)};
const istRoss=a=>a==='pferd'||a==='bike'||a==='grauwolf'||a==='baer';
{const a=mannV;mannV=t=>VOLKV[t]?VOLKV[t](0):a(t)}{const a=fernV;fernV=t=>VOLKV[t]?VOLKV[t](1):a(t)}
function bogenTeile(M,K){const q=M.p(K.shd);for(let y=-11;y<=11;y++){const z=Math.round(1.6-(y/11)**2*3.6);q.put(0,y,z,Math.abs(y)<2?'lederD':'holz')}}
function skelettV(bo,fern){const M=new Mannschaft(RUH),K=KN;let q;for(const s of[1,-1]){const t=s>0?K.thL:K.thR;q=M.p(t);q.box(0,0,-5,1,0,0,'bein');q.box(-1,1,-5,-5,-1,1,'beinD');q=M.p(t+1);q.box(0,0,-4,0,0,0,'bein');q=M.p(t+2);q.box(-1,1,-1,-1,-1,3,'beinD');q.put(0,0,0,'bein')}
  q=M.p(K.hip);q.box(-2,2,-1,0,-1,0,'bein',(x,y)=>y===0||Math.abs(x)>0);q.box(-3,3,-3,-1,1,1,'lederD',(x,y)=>(x+y)&1||y>-2);
  q=M.p(K.chs);q.box(0,0,-1,5,-1,-1,'beinD');for(const y of[1,3])q.box(-3,3,y,y,-2,1,'bein',(x,Y,z)=>Math.abs(x)===3||z===-2||z===1);q.box(-1,1,0,4,1,1,'beinD',x=>!x);q.box(-3,3,5,5,-1,0,'bein');
  for(const s of[1,-1]){const a=s>0?K.shL:K.shR;q=M.p(a);q.box(0,0,-3,1,0,0,'bein');q.box(-1,1,1,1,-1,1,s>0?'stahlD':'beinD');q=M.p(a+1);q.box(0,0,-3,0,0,0,'bein');q=M.p(a+2);q.box(-1,1,-1,0,-1,1,'beinD',(x,y,z)=>(x+y+z)&1||!x)}
  q=M.p(K.hed);q.box(-2,2,1,5,-2,2,'bein',(x,y,z)=>!(y===5&&Math.abs(x)===2&&Math.abs(z)===2));q.box(-1,1,0,0,0,2,'beinD');for(const s of[1,-1]){q.put(s,3,2,'dunkel');q.put(s,3,3,'auge')}q.put(0,2,2,'dunkel');if(!bo){q.box(-2,2,6,6,-2,1,'stahlD');q.box(-3,3,5,5,-3,2,'stahlD',(x,y,z)=>Math.abs(x)===3||z===-3)}
  if(bo)bogenTeile(M,K);else{q=M.p(K.wpn);q.box(0,0,0,0,-1,1,'leder');q.box(0,0,-1,1,2,2,'stahlD');q.box(0,0,0,1,3,12,(x,y,z)=>hsh(x,y,z)<.3?'lederD':'stahl',(x,y,z)=>!(y&&hsh(1,y,z)<.25));q=M.p(K.shd);q.box(-3,3,-4,4,1,1,(x,y)=>x===0||y===0?'stahlD':'holz',(x,y)=>Math.hypot(x,y)<4.4&&hsh(x,y,3)>.1)}
  return voxGeo(M.L,FV,fnM,'kn')}
function orkV(kl,fern){const M=new Mannschaft(RUH),K=KN;let q;for(const s of[1,-1]){const t=s>0?K.thL:K.thR;q=M.p(t);q.box(-1,1,-5,1,-1,1,'braunD');q=M.p(t+1);q.box(-1,1,-4,0,-1,1,'gruen');q.box(-1,1,-4,-2,-1,1,'leder');q=M.p(t+2);q.box(-1,1,-1,0,-1,3,'lederD')}
  q=M.p(K.hip);q.box(-3,3,-1,1,-2,1,'leder');q.box(0,0,1,1,2,2,'bein');for(const v of[1,-1]){q=M.p(v>0?K.skF:K.skB);q.box(-3,3,-4,0,0,0,(x,y)=>(x+y)%3?'braun':'braunD',(x,y)=>y>-4||x&1)}
  q=M.p(K.chs);q.box(kl?-3:-4,kl?3:4,0,4,-2,kl?1:2,'gruen');q.box(-3,3,0,1,-2,kl?1:2,'leder');q.box(-3,3,5,5,-2,1,'gruenD');for(let i=-3;i<=3;i++)q.put(i,4-(i+3>>1),kl?1:2,'lederD');
  for(const s of[1,-1]){const a=s>0?K.shL:K.shR;q=M.p(a);q.box(-1,1,-3,1,-1,1,'gruen');if(!kl||s>0){q.box(s>0?-1:-2,s>0?2:1,1,2,-2,2,'stahlD');q.put(s*2,3,0,'bein');q.put(s*1,3,0,'bein')}q=M.p(a+1);q.box(-1,1,-3,0,-1,1,'gruen');q.box(-1,1,-3,-1,-1,1,'leder');q=M.p(a+2);q.box(-1,1,-1,1,-1,1,'gruenD')}
  q=M.p(K.hed);q.box(-2,2,0,4,-2,2,'gruen');q.box(-2,2,0,1,3,3,'gruenD');for(const s of[1,-1]){q.put(s,3,3,'auge');q.put(s*2,2,4,'bein');if(kl){q.box(s>0?3:-5,s>0?5:-3,2,3,0,0,'gruen');q.put(s*4,4,0,'gruenD')}else q.put(s*3,3,0,'gruenD')}q.box(-2,2,4,4,3,3,'gruenD');if(kl){q.put(0,2,4,'gruenD');q.box(-2,2,5,5,-2,1,'leder')}else{q.box(0,0,5,8,-3,0,'busch');q.box(-2,2,5,5,-2,1,'dunkel')}
  q=M.p(K.wpn);if(kl){q.box(0,0,0,0,-10,16,'holz');q.box(0,0,-1,1,17,18,'stahlD');q.box(0,0,0,0,19,21,'stahl')}else{q.box(0,0,0,0,-4,16,'holz');q.box(0,0,-5,-1,11,16,(x,y,z)=>y<-4?'klinge':'stahlD',(x,y,z)=>!(y<-3&&(z===11||z===16)&&0));q.box(0,0,1,3,12,15,'stahlD');q.put(0,4,13,'klinge')}
  return voxGeo(M.L,FV,fnM,'kn')}
function volkV(a){const M=new Mannschaft(RUH),K=KN,fr=a===1||a===3;let q;const st=a===0?'stepp':a===2?'rock':a===3?'rockD':'kleid';for(const s of[1,-1]){const t=s>0?K.thL:K.thR;q=M.p(t);q.box(-1,1,-5,1,-1,1,fr?st:'braun');q=M.p(t+1);q.box(-1,1,-4,0,-1,1,fr?'haut':'braunD');q=M.p(t+2);q.box(-1,1,-1,0,-1,3,'lederD')}
  q=M.p(K.hip);q.box(-3,3,-1,1,-2,1,(x,y)=>y===1?'lederD':st);for(const v of[1,-1]){q=M.p(v>0?K.skF:K.skB);q.box(-3,3,fr?-9:-4,0,0,0,(x,y)=>y===(fr?-9:-4)?'zier':v>0&&a===1&&Math.abs(x)<2?'feder':st)}
  q=M.p(K.chs);q.box(-3,3,0,4,-2,a===2?2:1,(x,y,z)=>a===2&&Math.abs(x)<1?'gold':a===1&&z===1&&Math.abs(x)<2?'feder':st);q.box(-2,2,5,5,-1,1,a===2?'gold':st);
  for(const s of[1,-1]){const b=s>0?K.shL:K.shR;q=M.p(b);q.box(-1,1,-3,1,-1,1,st);q=M.p(b+1);q.box(-1,1,-3,0,-1,1,a===0?'haut':st);q=M.p(b+2);q.box(-1,1,-1,1,-1,1,'haut')}
  q=M.p(K.hed);q.box(-2,2,0,4,-1,2,'haut');for(const s of[1,-1])q.put(s,3,2,'dunkel');q.box(-2,2,-1,5,-2,-2,a===3?'feder':'bart');if(a===0){q.box(-4,4,5,5,-4,4,'decke',(x,y,z)=>Math.hypot(x,z)<4.6);q.box(-4,4,5,5,-4,4,'gold',(x,y,z)=>Math.hypot(x,z)<4.6);q.box(-2,2,6,7,-2,2,'gold',(x,y,z)=>!(y===7&&Math.abs(x)===2&&Math.abs(z)===2));q.box(-1,1,0,0,2,2,'bart')}
  else if(a===1){q.box(-2,2,5,5,-2,2,'feder');sym(q,3,3,0,4,-2,1,'feder');q.box(-1,1,-2,2,-3,-3,'bart')}else if(a===2){q.box(-3,3,5,5,-3,3,'dunkel');q.box(-2,2,6,8,-2,2,'rock');q.box(-2,2,6,6,-2,2,'gold');q.box(-1,1,-1,1,2,3,'bart')}else{q.box(-2,2,5,5,-2,2,'feder');sym(q,3,3,-1,5,-2,1,'feder');q.box(-2,2,-3,0,-3,-3,'feder')}
  q=M.p(K.wpn);if(a===0){q.box(0,0,0,0,-3,15,'holz');q.box(0,0,-2,2,16,16,'stahlD');for(const y of[-2,0,2])q.box(0,0,y,y,17,19,'stahl')}else if(a===3){q.box(0,0,0,0,-6,14,'holz');q.box(-1,1,-1,1,15,16,'gold')}
  return voxGeo(M.L,FV,fnM,'kn')}
/* Vierbeiner auf den Knochen des Pferds, kürzer gebaut */
function tierV(gross,fern){const M=new Mannschaft(PRUH),V=.1,p=b=>M.p(b,PRUH[b],{vs:V}),F=gross?'braun':'fellG',G=gross?'braunD':'fellD',w=gross?4:2;let q=p(0);q.box(-w,w,-3,gross?4:2,-7,6,(x,y,z)=>y>1&&Math.abs(x)<w?G:F,(x,y,z)=>!(Math.abs(x)===w&&(y===-3||y===(gross?4:2)||z===6||z===-7)));if(!gross)q.box(-2,2,-2,3,2,6,F);
  q=p(1);q.box(-w+1,w-1,-3,2,0,4,(x,y)=>y>0?G:F);q=p(2);const y0=gross?-5:-3;q.box(-2,2,y0-1,y0+3,0,5,(x,y)=>y>y0+1?G:F);q.box(-1,1,y0-1,y0+1,6,9,(x,y)=>y===y0+1?G:F);q.put(0,y0+1,10,'dunkel');for(const s of[1,-1]){q.put(s*2,y0+2,5,'auge');q.put(s*1,y0+2,6,'auge');q.box(s*2,s*2,y0+4,y0+(gross?4:6),1,2,G)}q.box(-1,1,y0-2,y0-2,6,8,'feder',x=>x);
  q=p(3);if(gross)q.box(-1,1,-1,0,-1,0,G);else{q.box(-1,1,-5,0,-2,0,(x,y)=>y<-3?'feder':G);q.box(-1,1,-7,-5,-2,-1,F)}
  const d=gross?1:0;for(const b of[4,7,10,13]){q=p(b);q.box(-1-d,1,-4,1,-1,1+d,F);q=p(b+1);q.box(-1,d,-4,0,-1,d,F);q=p(b+2);q.box(-1,d,-2,1,-1,1,G);q.box(-1,d,-2,-2,2,2,'feder')}
  return voxGeo(M.L,V,fnM,'kn')}
{const a=neuM;neuM=function(t,...r){const u=a(t,...r);if(u.A.tier){u.tier=1;u.gr=t==='grauwolf'?R(.62,.74):R(1,1.14);u.cy=u.D.h*.6}if(t==='goblin')u.gr*=.8;return u}}
/* Tiere kennen nur Gang und Sprung */
{const a=haltung;haltung=function(u,dt,w){if(!u.tier)return a(u,dt,w);const s=u.sp;if(u.an){u.pf='pf_lauf';u.lt+=dt*2.2;u.ut=u.an.t;return}u.pf=s<.4?'pf_steh':s<3.2?'pf_geh':'pf_lauf';u.lt+=dt*(s<.4?.35:s<3.2?s*.62:s*.33);u.lo='steh'}}
