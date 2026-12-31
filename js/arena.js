/* ========== Arenen: sechs Kampfplätze, jeder mit eigenem Grundriss, eigenem Material und eigenem Publikum ==========
   Gerechnet wird in Metern um die Mitte. lz zeigt zum Haupttor, t ist der Abstand zur Innenkante der Brüstung (innen negativ), u läuft am Rand entlang.
   Die Brüstung ist überall zu hoch zum Hochlaufen. Wer trotzdem auf den Rängen landet (Druckwelle, Zauber), springt von selbst zurück in den Kampf.
   Der Arenameister steht in der Mitte und schaut den Wellen von der Loge aus zu. */
const m_od=(a,n)=>((a%n)+n)%n,aus_=(L,h)=>L[Math.min(L.length-1,h*L.length|0)];

/* ---------- Grundrisse ---------- */
const AFO={
  kreis:R=>({r:R,sd:(x,z)=>Math.hypot(x,z)-R,u:(x,z)=>Math.atan2(x,z)*(R+5)}),
  eck:(n,R)=>{const N=[...Array(n)].map((_,i)=>[Math.sin(i/n*TAU),Math.cos(i/n*TAU)]);let b=0;const sd=(x,z)=>{let m=-1e9;for(let i=0;i<n;i++){const d=x*N[i][0]+z*N[i][1];if(d>m){m=d;b=i}}return m-R};return{r:R/Math.cos(Math.PI/n),sd,u:(x,z)=>{sd(x,z);return b*140+x*N[b][1]-z*N[b][0]+70}}},
  oval:(a,R)=>({r:a+R,sd:(x,z)=>Math.hypot(x,Math.max(Math.abs(z)-a,0))-R,u:(x,z)=>Math.abs(z)<a?z+(x>0?0:400):Math.atan2(x,z-Math.sign(z)*a)*(R+4)+(z>0?800:1200)}),
  kasten:(a,b,r)=>({r:Math.hypot(a,b)-r*.4,sd:(x,z)=>{const p=Math.abs(x)-a+r,q=Math.abs(z)-b+r;return Math.hypot(Math.max(p,0),Math.max(q,0))+Math.min(Math.max(p,q),0)-r},u:(x,z)=>Math.abs(x)-a>Math.abs(z)-b?z+(x>0?0:400):x+(z>0?800:1200)})};

/* ---------- Bodenbilder: ein Zeichen je Meter ---------- */
const ABILD={
  schwerter:['b.........b','bb.......bb','.bb.....bb.','..bb...bb..','...bb.bb...','....bbb....','...bb.bb...','a.bb...bb.a','.aa.....aa.','.aaa...aaa.','a..a...a..a'],
  stern:['.....a.....','.....a.....','....aba....','....aba....','aaaabbbaaaa','.aabbbbbaa.','..aabbbaa..','..abbbbba..','..abaaaba..','.aba...aba.','.a.......a.'],
  schaedel:['..aaaaaaa..','.aaaaaaaaa.','.a...a...a.','.a...a...a.','.aa.aaa.aa.','.aaaa.aaaa.','..aaaaaaa..','..a.a.a.a..','aa.......aa','..aa...aa..','aa..aaa..aa'],
  sonne:['.....a.....','.a...a...a.','..a.bbb.a..','...bbbbb...','..bbbabbb..','aabbaaabbaa','..bbbabbb..','...bbbbb...','..a.bbb.a..','.a...a...a.','.....a.....'],
  flamme:['.....a.....','....aa.....','....aaa.a..','.a..aaaaa..','.aa.abbaa..','.aaaabbbaa.','aaabbbbbbaa','aabbbbbbbba','.abbbb.bbba','.aabb...ba.','..aab..ba..'],
  axt:['.aa..b..aa.','aaaa.b.aaaa','aaaaabaaaaa','aaaaabaaaaa','aaaa.b.aaaa','.aa..b..aa.','.....b.....','.....b.....','.....b.....','.....b.....','....bbb....']};
const bildZ=(B,x,z)=>{const q=Math.floor(x+5.5),r=Math.floor(5.5-z);return q<0||r<0||q>10||r>10?'.':B[r][q]};

/* ---------- Publikum ---------- */
const VOLK={
  dorf:[{haut:'skinM',hemd:0x4f9a3a,hose:0x6b4a30,kopf:0xe2b94e,hut:1},{haut:'skinD',hemd:0xc9563a,hose:0x3a3f58,kopf:0x5a3a20},{haut:'skinM',hemd:0x3f6fc0,hose:0x5a4634,kopf:0xa5532a}],
  stadt:[{haut:'skinM',hemd:0xf5efe0,hose:0xf5efe0,kopf:0x5a3a20,toga:0xc02a34},{haut:'skinD',hemd:0xf5efe0,hose:0xe8dcc0,kopf:0x2c2430,toga:0xd8a82a},{haut:'skinM',hemd:0xe8dcc0,hose:0xe8dcc0,kopf:0xb8b8b0,toga:0x3f6fc0}],
  pirat:[{haut:'skinD',hemd:0xf5efe0,hose:0x2c2430,kopf:0xc02a34,tuch:1},{haut:'skinM',hemd:0x2f4f7a,hose:0x6b4a30,kopf:0x23202a,hut:1},{haut:'skinD',hemd:0x8a2f2a,hose:0x3a3238,kopf:0x2f9a8a,tuch:1}],
  ork:[{haut:0x5f8a3e,hemd:0x7a4a2c,hose:0x4a3424,kopf:0x2c2430,hauer:1},{haut:0x7aa653,hemd:0xb0522e,hose:0x5a3a20,kopf:0x5a3a20,hauer:1},{haut:0x4c7434,hemd:0xe0b060,hose:0x4a3424,kopf:0x8a2f1a,hauer:1}],
  glut:[{haut:'bone',hemd:0x3a3446,hose:0x2a2634,kopf:0xe6e0cf,auge:0x1ff6a1e},{haut:0x4a4258,hemd:0x2f2a3c,hose:0x231f2e,kopf:0x5a4a80,auge:0x1c06bff,horn:1},{haut:'bone',hemd:0x6a2a24,hose:0x2a2634,kopf:0xe6e0cf,auge:0x1ff6a1e}],
  frost:[{haut:0x8fb8d8,hemd:0x6b5a4a,hose:0x4a3f38,kopf:0xf2f6fa,bart:1},{haut:0xd8e6f2,hemd:0xe8f0f8,hose:0xd0deec,kopf:0xf2f6fa,horn:1},{haut:0x7aa8cc,hemd:0x8a6a48,hose:0x4a3f38,kopf:0xe08a3a,bart:1}]};
const VOLKG={};let volkM=null;
function volkGeo(k){return VOLKG[k]||(VOLKG[k]=VOLK[k].map((V,i)=>{const p=new VoxPart(930+i),b=(...a)=>p.box(...a);
  b(-2,-1,0,3,-1,0,V.hose);b(1,2,0,3,-1,0,V.hose);b(-2,2,4,8,-1,1,V.toga?(x,y)=>x+y-6>-2?V.toga:V.hemd:V.hemd);
  if(i===1){b(-4,-3,7,12,0,0,V.hemd);b(3,4,7,12,0,0,V.hemd);p.put(-4,13,0,V.haut);p.put(4,13,0,V.haut)}else{b(-3,-3,5,8,0,1,V.hemd);b(3,3,5,8,0,1,V.hemd);b(-3,-3,5,5,1,2,V.haut);b(3,3,5,5,1,2,V.haut)}
  b(-1,1,9,11,-1,1,V.haut);b(-2,2,12,12,-2,1,V.kopf);b(-2,2,9,11,-2,-2,V.kopf);if(V.hut)b(-3,3,12,12,-3,3,V.kopf),b(-1,1,13,14,-1,1,V.kopf);if(V.tuch)b(-3,-3,9,11,-2,-2,V.kopf);
  p.put(-1,11,1,V.auge||0x23202a);p.put(1,11,1,V.auge||0x23202a);if(V.hauer){p.put(-1,9,2,'bone');p.put(1,9,2,'bone')}if(V.horn){b(-3,-3,12,14,-1,-1,'bone');b(3,3,12,14,-1,-1,'bone')}if(V.bart)b(-1,1,7,9,2,2,V.kopf);
  return voxGeo([{p,o:[0,.5,0]}],.125,lackFarbe({}))}))}

/* ---------- Bauteile, die ein Platz zusätzlich bekommt ---------- */
function steh(A,lx,lz,w,d,o={}){const[X,Z]=A.pos(lx,lz),F=drehForm(X,Z,w+A.g);if(F)FORM=F;return VBL(X,Z,F?0:w+A.g,d,{y:A.y0,...o})}
const MR={
  schwert(A,lx,lz,h,w,f=0x2f63d6){const b=steh(A,lx,lz,w,[-6,5,-2,h+9,-1,0]);b.box(-2,1,-2,h,-1,0,M.EISEN,(x,y,z)=>x===-1||x===0?0xaab6c4:0xdfe8f0,1,(x,y)=>y>2||x===-1||x===0);b.box(-6,5,h+1,h+2,-1,0,M.STEIN,(x,y)=>Math.abs(x+.5)>4?0xf4c21f:0xd8a82a,2);b.box(-1,0,h+3,h+7,-1,0,M.HOLZ,(x,y)=>y&1?f:0x23202a,3);b.box(-1,0,h+8,h+9,-1,0,M.STEIN,0xf4c21f,3);b.bau({cl:[12,5,2],hpa:2,gr:0});return b},
  puppe(A,lx,lz,w){const b=steh(A,lx,lz,w,[-3,2,-1,5,-1,1]);b.box(-1,0,-1,5,0,0,M.BALKEN,0x5e4029,1);b.box(-3,2,3,3,0,0,M.HOLZ,0x7a5230,1);b.box(-1,0,2,3,-1,1,M.HOLZ,0xe2b94e,1);b.box(-1,0,5,5,-1,1,M.HOLZ,0xd9b65a,1);b.bau({cl:[8,8,8],hpa:.4})},
  saeule(A,lx,lz,h,f,ganz,feuer){const[X,Z]=A.pos(lx,lz),b=VBL(X,Z,0,[-3,2,-1,h+3,-3,2],{y:A.y0});b.box(-3,2,-1,0,-3,2,M.STEIN,ton(f,.86),1);b.box(-2,1,1,h,-2,1,M.STEIN,(x,y,z)=>(x+z)&1?f:ton(f,.93),0,(x,y,z)=>(Math.abs(x+.5)<1.6||Math.abs(z+.5)<1.6)&&(ganz||y<h-hsh(x,3,z+lx|0)*5));if(ganz)b.box(-3,2,h+1,h+2,-3,2,M.STEIN,ton(f,1.1),2);b.bau({cl:[6,4,6],hpa:1.4});if(ganz&&feuer)FEUER.push([X,A.y0+(h+3)/2+.9,Z,.9])},
  mast(A,lx,lz,h,w,f,zeichen){const b=steh(A,lx,lz,w,[-9,8,-1,h+7,-3,3]);b.box(-1,0,-1,h+6,-1,0,M.BALKEN,(x,y)=>y%9===0?0x3a2a1c:0x6b4a30,1);b.box(-9,8,h-2,h-1,-1,0,M.HOLZ,0x7a5230,1);b.box(-7,6,h-19,h-19,-1,0,M.HOLZ,0x7a5230,1);b.box(-8,7,h-18,h-3,-3,3,M.TUCH,(x,y)=>{const q=bildZ(ABILD.schaedel,(x+.5)*.8,(y-h+10.5)*.8);return zeichen&&q!=='.'?0x23202a:m_od(x+1,6)<3?f:0xf5efe0},2,(x,y,z)=>z===1+Math.round(1.6*Math.sin((y-h+18)/15*Math.PI))&&!(hsh(x>>1,y>>1,lx|0)<.05));
    b.box(-3,2,h+1,h+1,-3,2,M.HOLZ,0x7a5230,3,(x,y,z)=>Math.hypot(x+.5,z+.5)<3);b.box(-3,2,h+2,h+2,-3,2,M.HOLZ,0x5a3a20,3,(x,y,z)=>{const d=Math.hypot(x+.5,z+.5);return d<3&&d>2});b.box(1,6,h+4,h+6,-1,-1,M.TUCH,0xc02a34,4,(x,y)=>x<6||y!==h+5);b.bau({cl:[6,5,7],hpa:1.2})},
  schiff(A,lz){/* gestrandetes Schiff quer hinter der Brüstung: seine Reling ist die Loge */const L=30,b=steh(A,0,lz,0,[-L,L-1,-1,28,-10,9]),br=x=>8.6*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(x+.5)/L,2.6))),dk=x=>9+Math.round(Math.pow(Math.abs(x+.5)/L,2)*7)+(x>14?4:0),pl=(x,y,z)=>{const h=hsh(x>>2,y,3);return y%4===3?0x4a3424:h<.3?0x6b4a30:h<.7?0x7a5230:0x8a5c36};
    b.box(-L,L-1,-1,20,-10,9,M.HOLZ,pl,0,(x,y,z)=>{const w=br(x)*(y<9?.62+.38*Math.max(0,y)/9:1),a=Math.abs(z+.5),t=dk(x);return a<w&&(a>w-1.6&&y<=t+2||y>=t-1&&y<=t||y<1)});b.box(-L,L-1,7,7,-10,9,M.STEIN,0xd8a82a,1,(x,y,z)=>{const w=br(x)*(.62+.38*7/9),a=Math.abs(z+.5);return a<w&&a>w-1.2});
    for(const x of[-14,-7,7]){b.weg(x,x+1,5,6,5,9);b.box(x,x+1,5,6,4,8,M.EISEN,0x2c2a30,2)}/* Kanonen zeigen in die Arena */
    b.box(16,24,dk(18)+1,dk(18)+8,-6,5,M.HOLZ,pl,3,(x,y,z)=>x===16||x===24||z===-6||z===5||y===dk(18)+8);b.box(16,16,dk(18)+3,dk(18)+5,-4,3,M.NEON,0xffc864,4,(x,y,z)=>(z&3)<2);
    b.box(-6,-5,9,28,-1,0,M.BALKEN,0x5e4029,5);b.bau({cl:[7,4,6],hpa:1.5});YARD(b,8);A.lb=[0,(dk(0)+1)/2,lz-2.2]},
  fass(A,lx,lz,n){const b=steh(A,lx,lz,0,[-5,4,-1,6,-4,3]);for(const[x,z,y]of[[-3,-1,0],[1,-2,0],[0,1,0],[-1,-1,4]].slice(0,n))b.box(x-1,x+1,y,y+3-(y?1:0),z-1,z+1,M.HOLZ,(X,Y)=>Y-y===1?0x3a3a42:0x8a5c36,1+y,(X,Y,Z)=>Y>=0||1);b.box(-3,2,-1,-1,-3,2,M.HOLZ,0x6b4a30,1);b.bau({cl:[4,4,4],hpa:.7})},
  kanone(A,lx,lz,w){const b=steh(A,lx,lz,w,[-3,2,-1,4,-5,5]);b.box(-2,1,-1,1,-4,1,M.HOLZ,0x6b4a30,1);for(const s of[-3,2])b.box(s,s,-1,1,-3,-1,M.HOLZ,0x3a2a1c,1);b.box(-1,0,2,3,-4,5,M.STEIN,(x,y,z)=>z%4===0?0x5b626b:0x34383f,2);b.bau({cl:[6,6,6],hpa:1.6})},
  obelisk(A,lx,lz,h){const b=steh(A,lx,lz,0,[-6,5,-1,h+5,-6,5]);b.box(-6,5,-1,1,-6,5,M.STEIN,0x9a5a38,1);b.box(-5,4,2,3,-5,4,M.STEIN,0xb8704a,1);b.box(-4,3,4,h,-4,3,M.STEIN,(x,y,z)=>hsh(x>>1,y>>1,z>>1)<.3?0xb87048:0xcc8458,0,(x,y,z)=>Math.max(Math.abs(x+.5),Math.abs(z+.5))<4-y/h*1.6);b.box(-3,2,h+1,h+5,-3,2,M.STEIN,0xf4c21f,2,(x,y,z)=>Math.max(Math.abs(x+.5),Math.abs(z+.5))<3-(y-h)*.55);
    for(let y=8;y<h-4;y+=5)for(let q=0;q<3;q++)for(const[x,z]of[[0,1],[0,-1],[1,0],[-1,0]]){const r=Math.ceil(4-y/h*1.6)-1,p=q-1-(hsh(y,q,3)<.5?0:1);const X=x?(x>0?r:-r-1):p,Z=z?(z>0?r:-r-1):p;if(b.hat(X,y+q,Z)&&hsh(y,q,x+z*2)<.8)b.set(X,y+q,Z,M.NEON,0xffa030,3)}b.bau({cl:[8,5,8],hpa:2.4})},
  rippen(A,lx,lz,w,n,R_,sch){const b=steh(A,lx,lz,w,[-R_-2,R_+1,-2,R_*2+2,-n*4,n*4]),f=(x,y,z)=>hsh(x,y,z)<.3?0xcdbb8e:0xe6e0cf;for(let i=0;i<n;i++){const z=-n*4+3+i*8,k=1-Math.abs(i-(n-1)/2)*.09;for(const s of[-1,1])for(let q=0;q<=40;q++){const a=q/40*1.5,x=Math.cos(a)*R_*k*s,y=Math.sin(a)*R_*1.65*k;if(sch&&q>40*(.55+.4*hsh(i,s,2)))break;b.box(Math.round(x)-(s<0?1:0),Math.round(x)+(s<0?0:1),Math.round(y)-1,Math.round(y),z,z+1,M.STEIN,f,1+i)}}
    if(!sch)b.box(-1,0,Math.round(R_*1.52),Math.round(R_*1.52)+1,-n*4+2,n*4-3,M.STEIN,f,1,(x,y,z)=>m_od(z,4)<3||y>R_*1.52);b.bau({cl:[5,5,40],hpa:1.6})},
  kristall(A,lx,lz,h,sd,f=[0x7a4ae0,0x9a6af0,0x5a34b8],gl=0xb48aff){const n=Math.ceil(h*.5)+4,b=steh(A,lx,lz,sd*1.7,[-n,n-1,-1,h+1,-n,n-1]);for(let i=0;i<4;i++){const a=i*1.7+sd,H=i?h*(.38+.2*hsh(i,sd,1)):h,nx=i?Math.sin(a)*.42:.08,nz=i?Math.cos(a)*.42:.05,r=i?1.9:2.9;b.box(-n,n-1,-1,Math.round(H),-n,n-1,M.STEIN,(x,y,z)=>aus_(f,hsh(x,y>>1,z)),1+i,(x,y,z)=>{const p=x+.5-nx*y,q=z+.5-nz*y,k=y>H*.72?(H-y)/(H*.28):1;return Math.abs(p)+Math.abs(q)<r*1.35*k&&Math.max(Math.abs(p),Math.abs(q))<r*k+.2});for(let y=1;y<H*.8;y+=1){const x=Math.floor(nx*y),z=Math.floor(nz*y);for(const q of[-n,n-1]){let k=q;while(k!==x&&!b.hat(k,y,z))k+=q<0?1:-1;if(b.hat(k,y,z)&&hsh(y,i,q)<.6)b.set(k,y,z,M.NEON,gl,6)}}}b.bau({cl:[8,5,8],hpa:2})},
  eis(A,lx,lz,h,sd){const n=Math.ceil(h*.42)+2,b=steh(A,lx,lz,sd,[-n,n-1,-1,h+1,-n+1,n-2]);b.box(-n,n-1,-1,h+1,-n+1,n-2,M.STEIN,(x,y,z)=>!b.hat(x,y+1,z)&&0||hsh(x>>1,y>>1,z>>1)<.35?0x9ccbe8:hsh(x,y,z)<.5?0x7ab4dc:0xb8def4,0,(x,y,z)=>Math.abs(x+.5)+hsh(x>>1,sd*9|0,z>>1)*1.4<(n-1)*(1-y/h*.45)&&Math.abs(z+.5)<(n-2)*(1-y/h*.3)&&y<h-Math.abs(x+.5)*.5);kappe(b);b.bau({cl:[5,4,5],hpa:2})},
  riese(A,lx,lz,w,s){const b=steh(A,lx,lz,w,[-9,8,-1,40,-6,6]),st=(x,y,z)=>hsh(x>>1,y>>1,z>>1)<.3?0x6f8296:hsh(x,y,z)<.5?0x8296a8:0x93a7b8,fe=(x,y,z)=>hsh(x,y,z)<.5?0x6b5a4a:0x7a6856;
    b.box(-8,7,-1,2,-5,4,M.STEIN,0x5f7082,1);for(const q of[-1,1]){b.box(q<0?-6:2,q<0?-3:5,3,12,-2,2,M.STEIN,(x,y,z)=>y<6?fe(x,y,z):st(x,y,z),0)}b.box(-6,5,12,14,-3,3,M.STEIN,fe,0);b.box(-6,5,15,25,-3,3,M.STEIN,st,0);b.box(-7,6,23,27,-4,3,M.STEIN,fe,0);
    b.box(-9,-7,14,25,-2,1,M.STEIN,st,0);b.box(6,8,14,25,-2,1,M.STEIN,st,0);b.box(6,8,14,16,1,3,M.STEIN,st,0);b.box(-9,-7,14,16,1,3,M.STEIN,st,0);b.box(-3,2,27,33,-2,3,M.STEIN,st,0);b.box(-3,2,25,29,3,4,M.STEIN,0xe2edf7,0);b.box(-4,3,33,34,-3,4,M.STEIN,0x5b6672,0);for(const q of[-1,1]){b.box(q<0?-6:4,q<0?-5:5,33,34,0,1,M.STEIN,0xe6e0cf,0);b.box(q<0?-6:5,q<0?-6:5,35,37,0,1,M.STEIN,0xe6e0cf,0);b.set(q<0?-2:1,31,4,M.NEON,0x7fd8ff,2);b.set(q<0?-2:1,31,3,M.STEIN,0x5f7082,0)}
    /* Axt vor dem Leib */const X=s<0?-8:7;b.box(X,X,3,38,3,3,M.STEIN,0x6b4a30,0);b.box(X-4,X+4,31,38,3,3,M.STEIN,(x,y)=>Math.abs(x-X)>2?0xd8f0ff:0x8aa0b4,0,(x,y)=>Math.abs(x-X)>0&&Math.abs(y-34.5)<1.5+Math.abs(x-X)*.75);kappe(b);b.bau({cl:[6,4,7],hpa:3});YARD(b,5)}};
/* Schnee auf allem, was nach oben offen ist */
function kappe(b){for(let i=0;i<b.W;i++)for(let k=0;k<b.D;k++){let zu=0;for(let y=b.Hh-1;y>=0;y--){const q=(y*b.D+k)*b.W+i;if(!b.m[q]){zu=0;continue}if(!zu&&b.m[q]===M.STEIN+1&&hsh(i,3,k)<.9)b.f[q]=hsh(i,y,k)<.5?0xf2f7fc:0xe2edf7;zu=1}}}

/* ---------- Die sechs Plätze ----------
   hw Brüstung, n Reihen, rh/rt Reihe hoch/tief, hr Rückwand über der letzten Reihe (alles in halben Metern). tore: Winkel, halbe Breite in m, Höhe in halben m; das erste ist das Haupttor.
   farb setzt Material und Farbe je Zone: b Brüstung, k ihr Rand, g Umgang, s Reihe, a Treppe, r Rückwand, o Bogen, p Torpfosten, l Loge, d Dach, f Fahne */
let zM=0,zC=0;const fz=(m,c)=>{zM=m;zC=c};
const ARENA={
  /* Sonnenwiesen: Turnierplatz aus Holz, lang gezogen, bunte Zeltdächer, Riesenschwerter */
  '11,9':{F:AFO.oval(9,17),hw:6,n:5,rh:2,rt:3,hr:3,offen:1,turm:7,dach:1,tore:[[0,3.4,9],[Math.PI/2,3,9],[-Math.PI/2,3,9]],volk:'dorf',bild:'schwerter',gitter:['wood','woodD'],
    wer:'ritter',champ:['ritter','Klingenmeister Roderich'],L:{n:'Klingen',L:[['schwert',.5],['spiess',.25],['ritter',.25]]},
    farb(z,k,y,t,u,h){const st=m_od(u,12)<6;if(z==='d')return fz(M.TUCH,st?0x2f63d6:0xf5efe0);if(z==='f')return fz(M.TUCH,m_od(u,48)<24?0x2f63d6:0xf4c21f);if(z==='x')return fz(M.HOLZ,0x5e4029);if(z==='k')return fz(M.HOLZ,0xc99a62);if(z==='p')return fz(M.HOLZ,y%6===5?0x5e4029:u&1?0x9a6b40:0x8a5a34);if(z==='l')return fz(M.HOLZ,h<.3?0x8a5a34:0x9a6b40);
      fz(M.HOLZ,z==='b'?m_od(u,14)<1?0x5e4029:u&1?0xa87848:0x98663c:z==='s'?h<.35?0x9a6b40:0xb08050:z==='a'?0x7a5230:z==='r'?m_od(u,14)<1?0x5e4029:u&1?0x8a5a34:0x7a5230:0xa87848)},
    boden(x,z,t,h){const b=bildZ(ABILD.schwerter,x,z);if(b!=='.')return b==='b'?0xe8dcb8:0x7a5230;const r=Math.hypot(x,z);if(r>7.6&&r<8.3)return 0xe8dcb8;if(t>-1.4)return aus_([0x8a9a4a,0x7a8c40,0x96843c],h);return aus_([0xb8935a,0xc09c62,0xb08a52,0xc8a56a],h)},
    *mehr(A){for(const s of[-1,1]){MR.schwert(A,s*8.5,A.vorn+15,26,.5*s,s<0?0x2f63d6:0xc02a34);yield;MR.schwert(A,s*31,s*24,20,s*.9,0xc02a34);yield}
      for(const[x,z,w]of[[-10,9,.4],[11,-7,-.5],[-9,-11,1.1]]){MR.schwert(A,x,z,9,w);yield}for(const[x,z]of[[9,10],[-12,-1],[12,3]])MR.puppe(A,x,z,x*.4);yield;for(const s of[-1,1])zelt(...A.pos(s*15,A.vorn+17),2.6,4.6,s<0?'#2f63d6':'#c9342a')},feuer:[[-13,17],[13,17],[-13,-17],[13,-17]]},
  /* Seewind-Küste im Landesinneren: weißes Marmorrund mit Bogengängen, eine Seite eingestürzt */
  '21,12':{F:AFO.kreis(24),hw:6,n:6,rh:2,rt:3,hr:9,ruine:1,tore:[[0,3.4,9],[Math.PI/2,3,8],[-Math.PI/2,3,8]],volk:'stadt',bild:'stern',gitter:['eisen','eisenL'],
    wer:'aelteste',champ:['ritter','Maximus der Unbesiegte'],L:{n:'Gladiatoren',L:[['spiess',.35],['ritter',.35],['schwert',.3]]},
    krone:(u,d)=>d<3&&m_od(u,8)<5,
    farb(z,k,y,t,u,h,A){const w=aus_([0xe6e0d2,0xded6c4,0xefeade,0xd6cdb8],h);if(z==='f')return fz(M.TUCH,y>1&&m_od(u,24)<12?0xb8242c:0xf4c21f);if(z==='r'){/* außen zwei Geschosse Bögen */const q=m_od(u,12),n=y<13?0:13,d=y-n,ho=d>1&&d<9-(q<2||q>7?2:q<3||q>6?1:0)&&q>0&&q<9;if(t>=A.T-2&&ho)return fz(-1,0);if(t===A.T-3&&ho)return fz(M.STEIN,0x3a3240);if(y===12||y===13||y===25)return fz(M.STEIN,0xf6f2e8);return fz(M.STEIN,q>9?0xf0ebdf:w)}
      if(z==='k')return fz(M.STEIN,0xf6f2e8);if(z==='b')return fz(M.STEIN,y===5?0xb8242c:y<1?0xb8ae98:w);if(z==='o'||z==='p')return fz(M.STEIN,(u+y)&1?0xf6f2e8:0xe0d8c6);if(z==='d')return fz(M.TUCH,m_od(u,6)<3?0xb8242c:0xf5efe0);if(z==='x')return fz(M.STEIN,0xf0ebdf);if(z==='l')return fz(M.STEIN,w);fz(M.STEIN,z==='a'?0xc8bda4:k&1?0xd9d0bc:w)},
    boden(x,z,t,h){const b=bildZ(ABILD.stern,x,z);if(b!=='.')return b==='a'?0xb8242c:0xf0ebdf;const r=Math.hypot(x,z);if(r>7&&r<7.8||r>8.6&&r<9)return 0xf0ebdf;if(t>-1.6)return(Math.floor(x)+Math.floor(z))&1?0xd6cdb8:0xb8ae98;return aus_([0xe0cc9a,0xd8c28c,0xe8d6a8,0xd2ba82],h)},
    *mehr(A){for(const s of[-1,1]){MR.saeule(A,s*6.5,A.vorn+13,16,0xefeade,1,1);MR.saeule(A,s*6.5,A.vorn+21,16,0xefeade,s>0,1);yield}for(const[x,z,g,h]of[[-13,8,1,9],[13,8,0,8],[-13,-9,0,6],[13,-9,1,9]]){MR.saeule(A,x,z,h,0xe6e0d2,g,1);yield}for(let i=0;i<5;i++)monolithRoh(...A.pos(-32-i*2.1,-15+i*5.6),1+(i%3)*.5,i)},feuer:[[-5,20],[5,20]]},
  /* Seewind-Küste ganz im Osten: Planken, Segel und ein gestrandetes Schiff als Loge */
  '26,6':{F:AFO.kreis(23),hw:6,n:4,rh:2,rt:3,hr:2,offen:1,turm:4,schiff:1,tore:[[0,3.4,8],[1.9,3,8],[-1.9,3,8]],volk:'pirat',bild:'schaedel',gitter:['woodD','eisen'],
    wer:'haendler',champ:['ritter','Kapitän Rostbart'],L:{n:'Piraten',L:[['schwert',.55],['bogen',.25],['ritter',.2]]},
    krone:(u,d)=>d<2+hsh(u>>1,7,1)*5&&m_od(u,3)<2,
    farb(z,k,y,t,u,h){if(z==='f')return fz(M.TUCH,m_od(u,48)<24?0x23202a:0xc02a34);if(z==='k')return fz(M.HOLZ,0x5a3a20);if(z==='p')return fz(M.HOLZ,y%5===4?0xd2b878:0x5a3a20);fz(M.HOLZ,z==='b'?y%3===2?0x4a3424:h<.25?0x7a8a84:h<.6?0x8a5c36:0x7a5230:z==='s'?h<.2?0x8a968e:h<.6?0x9a7448:0x8a6640:z==='r'?u%7===0?0x4a3424:h<.5?0x6b4a30:0x5a3a20:z==='a'?0x4a3424:0x9a7448)},
    boden(x,z,t,h){const b=bildZ(ABILD.schaedel,x,z);if(b!=='.')return 0xf0e8d4;const r=Math.hypot(x,z);if(r<7.4)return 0x2f4f6a;if(r<8)return 0xd8a82a;if(r<15&&hsh(Math.floor(x/4),7,Math.floor(z))>.12){const p=hsh(Math.floor(x/4),3,Math.floor(z));return m_od(Math.floor(z*2),2)&&p<.3?0x5a3a20:p<.35?0x9a7448:p<.7?0x8a6640:0xa88050}return aus_([0xe2cc92,0xd8c084,0xead6a0],h)},
    *mehr(A){MR.schiff(A,-A.D.F.r-5.2);yield;MR.mast(A,-13,-29,40,-.15,0xc02a34,1);yield;MR.mast(A,10,-30.5,32,.1,0xc02a34,0);yield;for(const[x,z,w,f]of[[31,6,-1.4,0x2f4f7a],[-31,6,1.4,0x2f4f7a]]){MR.mast(A,x,z,30,w,f,0);yield}
      for(const[x,z,n]of[[-12,8,4],[13,-5,3],[-14,-8,3],[9,12,2]])MR.fass(A,x,z,n);yield;MR.kanone(A,12,5,2.2);MR.kanone(A,-6,-13,.4);yield;for(const s of[-1,1]){MR.fass(A,s*7,A.vorn+10,4);MR.kanone(A,s*5.6,A.vorn+13,0)}},feuer:[[-9,17],[9,17],[-17,-6],[17,-6]]},
  /* Rotland: Stufentempel aus rotem Sandstein, Obelisken an den Ecken, Riesengerippe über dem Weg */
  '14,17':{F:AFO.kasten(23,23,3),hw:7,n:4,rh:3,rt:4,hr:2,tore:[[0,3.4,10],[Math.PI/2,3,9],[-Math.PI/2,3,9]],volk:'ork',bild:'sonne',gitter:['bone','woodD'],
    wer:'ork',champ:['ork','Grom Knochenbrecher'],L:{n:'Orks',L:[['ork',.55],['goblin',.45]]},
    krone:(u,d)=>d<4&&m_od(u,10)<6-(d>>1)*2+2&&m_od(u,10)>=(d>>1),
    farb(z,k,y,t,u,h){const w=aus_([0xc87a4c,0xbe7044,0xd28858,0xb4683e],h);if(z==='f')return fz(M.TUCH,(y>>1)&1?0x2f9a8a:0xf4c21f);if(z==='k')return fz(M.STEIN,0xe8b878);if(z==='b')return fz(M.STEIN,y===4&&m_od(u,6)<4||y===3&&m_od(u,6)<1?0x2f9a8a:y<1?0x8a4a2c:w);if(z==='o'||z==='p')return fz(M.STEIN,y%4===3?0xe8b878:0xa85e38);if(z==='d')return fz(M.TUCH,m_od(u,6)<3?0x2f9a8a:0xf0d8a8);if(z==='x')return fz(M.STEIN,0xe8b878);if(z==='r')return fz(M.STEIN,y%7===6?0xe8b878:y%7===5&&m_od(u,8)<4?0x8a4a2c:w);fz(M.STEIN,z==='s'?t%4===3?0xdc9868:w:z==='a'?0x9a5433:w)},
    boden(x,z,t,h){const b=bildZ(ABILD.sonne,x,z);if(b!=='.')return b==='a'?0xf4c21f:0xa84a2a;const m=Math.max(Math.abs(x),Math.abs(z));if(m>7&&m<7.8||m>13&&m<13.6)return 0x8a4a2c;if(m>7.8&&m<9&&m_od(Math.floor(x+z),3)===0)return 0x2f9a8a;return aus_([0xd89a62,0xcf8f58,0xe0a66e,0xc8864e],h)},
    *mehr(A){const e=A.D.F.r*.707+9;for(const a of[-1,1])for(const c of[-1,1]){MR.obelisk(A,a*(e+5),c*(e+5),30);yield}MR.rippen(A,0,A.vorn+16,0,5,14);yield;MR.rippen(A,-13,-10,.7,3,6,1);yield;MR.rippen(A,13,10,-.4,2,5,1);yield;for(const[x,z]of[[13,-12],[-14,9]])MR.obelisk(A,x,z,10);yield},feuer:[[-19,19],[19,19],[-19,-19],[19,-19]]},
  /* Glutöde: sechseckiger Kessel aus schwarzem Glasstein, glühende Risse, Kristallspitzen */
  '8,27':{F:AFO.eck(6,24),hw:7,n:5,rh:2,rt:3,hr:5,tore:[[0,3.4,10],[TAU/3,3,9],[-TAU/3,3,9]],volk:'glut',bild:'flamme',gitter:['black','m_glut'],
    wer:'aelteste',champ:['ritter','Vulkor der Verbrannte'],L:{n:'Aschekrieger',L:[['skelett',.4],['ritter',.25],['skelettb',.15],['robo',.2]]},
    krone:(u,d)=>{const q=Math.abs(m_od(u,14)-7);return d<9-q*2.6},
    farb(z,k,y,t,u,h){const w=aus_([0x2c2838,0x363044,0x231f2e,0x403850],h),r=Math.abs(n2(u*.09+y*.05,y*.13+4)-.5)<.028;if(z==='f')return fz(M.TUCH,y&1?0xff7a2a:0x6a1a1a);if(z==='k')return fz(M.STEIN,0x5a4a78);if(z==='o'||z==='p')return m_od(y,5)===4?fz(M.NEON,0xff6a1e):fz(M.STEIN,0x4a4060);if(z==='d')return fz(M.STEIN,0x363044);if(z==='x')return fz(M.STEIN,0x5a4a78);if((z==='b'||z==='r')&&r&&t<3+99*(z==='r'))return fz(M.NEON,z==='b'?0xff6a1e:0xa060ff);fz(M.STEIN,z==='s'?t%3===2?0x4a4060:w:z==='a'?0x5a4a78:w)},
    boden(x,z,t,h){const b=bildZ(ABILD.flamme,x,z);if(b!=='.')return b==='a'?-0xff5a14:-0xffb040;const n=Math.abs(n2(x*.17+9,z*.17+3)-.5),m=Math.abs(n2(x*.09+40,z*.09+21)-.5);if((n<.018||m<.012)&&Math.hypot(x,z)>7)return-0xff4a10;if(n<.04)return 0x4a2a2c;return aus_([0x3a3446,0x332d3e,0x423a50,0x2c2636],h)},
    *mehr(A){for(let i=0;i<6;i++){const a=(i+.5)/6*TAU,l=A.D.F.r+11;MR.kristall(A,Math.sin(a)*l,Math.cos(a)*l,24+(i%3)*5,i+1);yield}for(const[x,z,h,i]of[[-12,9,9,2],[13,-6,11,4],[-11,-11,8,5],[10,12,7,3],[0,-15,9,1]]){MR.kristall(A,x,z,h,i,[0xd85a1e,0xb03a14,0xf08030],0xffb040);yield}for(const s of[-1,1])MR.kristall(A,s*7.5,A.vorn+13,14,s+4)},feuer:[[-6,19],[6,19],[-19,-2],[19,-2]]},
  /* Frostgipfel: für Riesen gebaut. Drei hausgroße Sitzstufen, Steinkreis obendrauf, zwei Frostriesen am Tor */
  '31,29':{F:AFO.eck(8,28),hw:9,n:3,rh:4,rt:6,hr:0,schnee:1,tore:[[0,4.4,14],[TAU/4,4,12],[-TAU/4,4,12]],volk:'frost',vs:1.75,bild:'axt',gitter:['m_eis','eisenL'],
    wer:'ork',wg:1.7,champ:['ork','Ymir Frostfaust'],gr:1.45,L:{n:'Frostriesen',L:[['ork',.7],['ritter',.3]]},
    krone:(u,d)=>{const q=m_od(u,16);return d<15&&(q<7||d>=11)},
    farb(z,k,y,t,u,h){const w=aus_([0x7d8f9e,0x8b9dac,0x71838f,0x94a8b8],h);if(z==='f')return fz(M.TUCH,m_od(u,60)<30?0x2a5a8a:0x8a2f2a);if(z==='b')return fz(M.STEIN,h<.45?0x9ccbe8:h<.8?0x7ab4dc:0xb8def4);if(z==='k')return fz(M.STEIN,0xe2edf7);if(z==='o'||z==='p')return fz(M.STEIN,y%7===6?0xb8def4:0x66788a);if(z==='d')return fz(M.HOLZ,0x6b5a4a);if(z==='x')return fz(M.STEIN,0x66788a);if(z==='r'&&m_od(u,16)===3&&y%6===2)return fz(M.NEON,0x7fd8ff);fz(M.STEIN,z==='a'?0x5f7082:w)},
    boden(x,z,t,h){const b=bildZ(ABILD.axt,x/1.3,z/1.3);if(b!=='.')return b==='a'?0xd8f0ff:0x5a4634;const r=Math.hypot(x,z);if(r<10.5){const n=Math.abs(n2(x*.2+3,z*.2+8)-.5);return n<.02?0xf2fbff:aus_([0x5a9cc8,0x68aad4,0x4f90bc],h)}if(r<11.4)return 0x66788a;if(m_od(Math.floor(Math.atan2(x,z)*14),7)===0&&r>12.4&&r<14)return-0x4ac0ff;return aus_([0xe8f0f8,0xdce8f2,0xf4f8fc,0xd0deea],h)},
    *mehr(A){for(const s of[-1,1]){MR.riese(A,s*11,A.vorn+16,s*-.18,s);yield}for(const[x,z,h,w]of[[-14,10,10,.4],[15,8,8,1.2],[-13,-12,9,2],[14,-13,11,.8]]){MR.eis(A,x,z,h,w);yield}for(let i=0;i<7;i++){const a=2.1+i*.36;MR.eis(A,Math.sin(a*1.6+.4)*44,Math.cos(a*1.6+.4)*44,14+i%3*4,i);yield}},feuer:[[-7,21],[7,21],[-21,-9],[21,-9],[-7,37],[7,37]]}};

/* ---------- Lage: weit genug von den Durchgangsstraßen, der Zufahrtsweg endet am Haupttor ---------- */
function arenaPlatz(s){const D=ARENA[s.k]||ARENA['11,9'],T=5+D.n*D.rt+3,ro=D.F.r+T/2+3,[hx,hz]=s.nab;let b=null,bs=-1e9;for(let q=0;q<150;q++){const a=eck(s.i,s.j,200+q)*TAU,l=ro+26+eck(s.i,s.j,400+q)*46,x=Math.round(clamp(hx+Math.sin(a)*l,-150+ro*.4,150-ro*.4)),z=Math.round(clamp(hz+Math.cos(a)*l,-150+ro*.4,150-ro*.4)),d=Math.hypot(x-hx,z-hz);if(d<ro+20)continue;const f=Math.min(ro+14,wegeD(s,x,z))*2+Math.min(60,kfAn(s.i*SG+x,s.j*SG+z))-d*.12-Math.abs(m_od(Math.atan2(hx-x,hz-z)+Math.PI/4,Math.PI/2)-Math.PI/4)*20;if(f>bs){bs=f;b=[x,z]}}
  const[x,z]=b||[s.o.x,s.o.z];s.o={x,z};s.rad=ro;const g=Math.round(Math.atan2(hx-x,hz-z)/(Math.PI/2))*Math.PI/2,h=Math.max(1.5,Math.round(rohH(s.i*SG+x,s.j*SG+z,1)*2)/2);s.flach.length=0;s.flach.push({x,z,r:ro+7,u:18,h});s.ar={g,D,T,ro};
  const P=l=>[x+Math.sin(g)*l,z+Math.cos(g)*l];bieg(s.wege,[hx,hz],P(ro+9),6,s.i*31+s.j);s.wege.push([P(ro+9),P(arRand(D,0)-1)])}
/* Abstand der Innenkante von der Mitte in Richtung w */
function arRand(D,w){let a=0,b=60;for(let i=0;i<18;i++){const m=(a+b)/2;D.F.sd(Math.sin(w)*m,Math.cos(w)*m)<0?a=m:b=m}return a}
function arenaFern(s,L,h){const{D,T,ro}=s.ar,{x,z}=s.o,H=(D.hw+D.n*D.rh+D.hr)/2;D.farb('r',0,4,T-1,9,.5,{T});const f=zC||0xcdbb94;for(let i=0;i<14;i++){const a=i/14*TAU+.22,l=arRand(D,a)+T/4;L.push([x+Math.sin(a+s.ar.g)*l,z+Math.cos(a+s.ar.g)*l,10,10,H,f,0,h])}}
function arenaMaske(s,X,Z,o){const{D,T,ro,g}=s.ar,dx=X-s.o.x,dz=Z-s.o.z;if(Math.abs(dx)>ro+8||Math.abs(dz)>ro+8)return;const t=D.F.sd(dx*Math.cos(g)-dz*Math.sin(g),dx*Math.sin(g)+dz*Math.cos(g));o[0]=Math.max(o[0],t<1?1:sstep(T/2+5,T/2+1,t)*.85)}

/* ---------- Bau ---------- */
let AR=null;                                       // die Arena, in der man gerade ist
function arenaNeu(s){const{D,T,ro,g}=s.ar,c=Math.cos(g),n=Math.sin(g),{x,z}=s.o,Hr=D.hw+D.n*D.rh+D.hr;return{s,D,T,Tr:T-3,Hr,ro,g,x,z,y0:s.flach[0].h,w:0,mesh:[],gr:[],volk:[],tore:D.tore.map(([w,b,h])=>({w,b,h,s:Math.sin(w),c:Math.cos(w),r:arRand(D,w),z:0,auf:0})),vorn:arRand(D,0)+T/2,zu(X,Z){const a=X-x,b=Z-z;return[a*c-b*n,a*n+b*c]},pos(l,q){return[x+l*c+q*n,z-l*n+q*c]},t(X,Z){const a=X-x,b=Z-z;return D.F.sd(a*c-b*n,a*n+b*c)}}}
/* Höhe der begehbaren Fläche je Tiefe, in halben Metern */
const arH=(D,T,t)=>t<2?D.hw+2:t<5?D.hw:t>=T-3?D.hw+D.n*D.rh+D.hr:D.hw+(Math.floor((t-5)/D.rt)+1)*D.rh;
/* Was steckt an dieser Stelle? Gibt die Zone zurück, '' = Luft */
function arZone(A,t,u,y,lx,lz){const D=A.D,T=A.T;let deck=0;
  for(const g of A.tore){const f=lx*g.s+lz*g.c;if(f<=0)continue;const q=Math.abs(lx*g.c-lz*g.s);if(q<g.b){if(D.offen)return'';if(y<g.h-Math.floor((q/g.b)**3*3))return'';if(t<0)return'';if(y<g.h+2)return'o';deck=1}else if(q<g.b+1.5){if(t<0)return'';if(y<(D.turm?A.Hr+D.turm:Math.max(g.h+2,arH(D,T,t))))return D.turm&&t>5&&t<T-5&&y>=arH(D,T,t)?'':'p';if(!D.turm)break;return''}}
  if(!D.schiff&&lz<0&&Math.abs(lx)<4.5){const a=Math.abs(lx),h=D.hw+3;if(t<0)return'';if(t>=A.Tr)return y<A.Hr+5?'l':'';if(y===h+11&&t>0)return'd';if(a>=4&&(t===2||t===9)&&y<h+11)return'x';if(t<2)return y<h?'l':y===h?'k':'';if(a>=4)return y<h+1?'l':'';if(a<1.1&&t>7&&t<11&&y>=h&&y<h+(t===10?6:2))return'k';if(y<h)return y>h-4||m_od(u,8)<2?'l':'';return''}
  if(D.schiff&&lz<0&&Math.abs(lx)<16&&t>=2)return'';
  if(t<0){if(y>D.hw||y<2)return'';const q=m_od(u,24);return q>8&&q<13&&(y>2||q===10||q===11)?'f':''}
  let h=arH(D,T,t);if(D.ruine){/* eingestürzte Seite */const w=Math.atan2(lx,lz),k=Math.max(0,1-Math.abs(w+1.95)/.75);h-=Math.round(k*(10+hsh(u>>1,t>>1,2)*6)*Math.min(1,t/8));if(t>1&&k)h=Math.max(h,1)}
  if(t>=A.Tr){if(y<h){return'r'}return D.krone&&t<A.Tr+2&&h===A.Hr&&D.krone(u,y-h)?'r':D.dach&&arDach(A,t,u,y)||''}
  if(y>=h)return D.dach&&arDach(A,t,u,y)||'';if(t<2)return y===h-1?'k':'b';if(t>2&&y<h-3&&m_od(u,14)>1&&!deck)return'';if(t<5)return'g';return m_od(u,26)<2?'a':'s'}
function arDach(A,t,u,y){const a=A.Tr-7,d=y-(A.Hr+5+((A.T-t)>>2));if(t<a)return'';if(d===0)return'd';return d<0&&m_od(u,18)===0&&(t===a||t===A.Tr+1)?'x':''}
function* arenaRing(A){const D=A.D,T=A.T,N=8,hm=A.Hr+(D.turm||0)+17,c=Math.cos(A.g),n=Math.sin(A.g);for(let q=0;q<N;q++){const w0=q/N*TAU-Math.PI,w1=w0+TAU/N;let a=1e9,b=-1e9,d=1e9,e=-1e9;for(let i=0;i<=12;i++){const w=w0+(w1-w0)*i/12,r=arRand(D,w);for(const l of[r-1,(r+T/2)*1.02+1.5]){const[X,Z]=A.pos(Math.sin(w)*l,Math.cos(w)*l);a=Math.min(a,X);b=Math.max(b,X);d=Math.min(d,Z);e=Math.max(e,Z)}}
    const mx=Math.round((a+b)/2),mz=Math.round((d+e)/2),W=Math.ceil(b-a)+2,E=Math.ceil(e-d)+2,B=VBL(mx,mz,0,[-W,W-1,-1,hm,-E,E-1],{y:A.y0});
    for(let k=-E;k<E;k++){for(let i=-W;i<W;i++){const X=B.x+(i+.5)*VS-A.x,Z=B.z+(k+.5)*VS-A.z,lx=X*c-Z*n,lz=X*n+Z*c,w=Math.atan2(lx,lz);if(w<w0||w>=w1)continue;const t=Math.floor(D.F.sd(lx,lz)*2);if(t<-1||t>=T)continue;const u=Math.floor(D.F.u(lx,lz)*2)+4096;let leer=0;for(let y=-1;y<=hm&&leer<22;y++){const z=arZone(A,t,u,Math.max(0,y),lx,lz);if(!z){leer++;continue}leer=0;D.farb(z,t<5?0:Math.floor((t-5)/D.rt),y,t,u,hsh(i>>1,y>>1,k>>1),A);if(zM<0)continue;B.set(i,y,k,zM,zC,z==='d'||z==='f'?9:z==='x'?8:z==='k'||z==='b'?1:z==='r'?2:3)}}if(k%24===0)yield}
    if(D.schnee)kappe(B);yield;B.bau({cl:[6,4,6],kv:1,hpa:1.7});yield}
  YARDS.push({x:A.x,z:A.z,r:A.ro+1})}
/* Bodenbild: liegt flach auf dem Gelände, Krater reißen Löcher hinein */
let bodM=null,gluM=null;
function arenaBoden(A){if(!bodM){const pv={polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2};bodM=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.9,...pv}),'arboden',()=>{});gluM=patch(new THREE.MeshBasicMaterial({vertexColors:true,...pv}),'arglut',()=>{});ENVM.push({m:bodM,k:.9})}
  const D=A.D,R_=Math.ceil(D.F.r)+1,c=new THREE.Color(),S=[{P:[],C:[],I:[],Q:[]},{P:[],C:[],I:[],Q:[]}],y=A.y0+.035;for(let k=-R_*2;k<R_*2;k++){let L=null;for(let i=-R_*2;i<=R_*2;i++){const[lx,lz]=A.zu(A.x+(i+.5)/2,A.z+(k+.5)/2),t=D.F.sd(lx,lz),f=i<R_*2&&t<.1?D.boden(lx,lz,t,hsh(i>>1,5,k>>1)):null;if(L&&(L.f!==f||(i&3)===0)){const G=S[L.f<0?1:0],o=G.P.length/3,x0=A.x+L.i/2,x1=A.x+i/2,z0=A.z+k/2,z1=z0+.5;G.P.push(x0,y,z1,x1,y,z1,x1,y,z0,x0,y,z0);c.set(Math.abs(L.f));const m=L.f<0?2.3:1;for(let q=0;q<4;q++)G.C.push(c.r*m,c.g*m,c.b*m);G.I.push(o,o+1,o+2,o,o+2,o+3);G.Q.push([(x0+x1)/2,(z0+z1)/2]);L=null}if(!L&&f!==null)L={f,i}}}
  A.bo=[];S.forEach((G,j)=>{if(!G.I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.P.map((_,i)=>i%3===1?1:0),3));g.setAttribute('color',new THREE.Float32BufferAttribute(G.C,3));g.setIndex(G.I);g.computeBoundingSphere();const m=new THREE.Mesh(g,j?gluM:bodM);m.receiveShadow=!j;scene.add(m);A.mesh.push(m);A.bo.push({g,Q:G.Q})})}
{const a=crater;crater=function(x,z,r,d){a(x,z,r,d);if(AR&&AR.bo&&Math.hypot(x-AR.x,z-AR.z)<AR.ro+r)for(const{g,Q}of AR.bo){const P=g.attributes.position;let n=0;for(let i=0;i<Q.length;i++)if(Math.hypot(Q[i][0]-x,Q[i][1]-z)<r*1.8+1&&Math.abs(groundH(Q[i][0],Q[i][1])-AR.y0)>.12){for(let q=0;q<4;q++)P.array[(i*4+q)*3+1]=-90;n=1}if(n)P.needsUpdate=true}}}
/* Fallgitter fahren aus dem Boden */
function arenaGitter(A){for(const g of A.tore){const n=Math.round(g.b*4),h=(g.h-1)*2,[a,b]=A.D.gitter,p=new VoxPart(940),fa={m_glut:'#ff6a1e',m_eis:'#8fd8ff'},f=lackFarbe({x:fa});for(let x=-n;x<n;x++)if(m_od(x,5)<2)p.box(x,x,0,h-((x*7&3)>1?1:0),0,1,a);for(const y of[4,Math.round(h*.5),h-4])p.box(-n,n-1,y,y+1,0,0,b);const m=new THREE.Mesh(voxGeo([{p,o:[.5,.5,0]}],.25,f),truhenG().m),[X,Z]=A.pos(g.s*(g.r+.6),g.c*(g.r+.6));m.position.set(X,A.y0-g.h/2-.6,Z);m.rotation.y=A.g+g.w;m.castShadow=true;scene.add(m);A.mesh.push(m);g.m=m}}
/* Zuschauer sitzen in den Reihen, zum Kampf kommen mehr */
function arenaVolk(A){const D=A.D,G=volkGeo(D.volk),v=D.vs||1,L=G.map(()=>[]);for(let k=0;k<D.n;k++){const t=(5+(k+.45)*D.rt)/2,st=1.15*v/(D.F.r+t);for(let w=-Math.PI;w<Math.PI;w+=st){if(hsh(k,w*300|0,7)<.42)continue;const r=(()=>{let a=0,b=70;for(let i=0;i<14;i++){const m=(a+b)/2;D.F.sd(Math.sin(w)*m,Math.cos(w)*m)<t?a=m:b=m}return a})(),lx=Math.sin(w)*r,lz=Math.cos(w)*r;let zu=lz<0&&Math.abs(lx)<(D.schiff?17:5.5);for(const g of A.tore)if(lx*g.s+lz*g.c>0&&Math.abs(lx*g.c-lz*g.s)<g.b+2+(v-1))zu=true;if(zu)continue;const[X,Z]=A.pos(lx,lz),q=Math.floor(hsh(w*900|0,k,3)*3);if(D.ruine&&chunkAt(X,A.y0+arH(D,A.T,Math.floor(t*2))/2-.3,Z,.2)<0)continue;L[q].push({x:X,y:A.y0+arH(D,A.T,Math.floor(t*2))/2,z:Z,h:Math.atan2(A.x-X,A.z-Z)+(hsh(k,w*70|0,1)-.5)*.5,p:hsh(k,w*500|0,9),ph:hsh(w*400|0,k,5)*TAU,s:v*(.92+.16*hsh(k,w*90|0,4))})}}
  if(!volkM){volkM=voxMat({r:1});ENVM.push({m:volkM,k:.95})}L.forEach((l,i)=>{l.sort((a,b)=>hsh(a.x*9|0,a.z*9|0,1)-hsh(b.x*9|0,b.z*9|0,1));l.length=Math.min(l.length,110);if(!l.length)return;const im=new THREE.InstancedMesh(G[i],volkM,l.length);im.castShadow=false;im.receiveShadow=true;im.frustumCulled=false;scene.add(im);A.mesh.push(im);im.eigen=1;A.volk.push({im,l})});A.voll=.32;A.jub=0;A.vi=0;volkMal(A)}
function volkMal(A){for(const{im,l}of A.volk){l.forEach((q,i)=>{const s=q.weg||q.p>A.voll?0:q.s*Math.min(1,(A.voll-q.p)*14),j=A.jub>0?Math.abs(Math.sin(time*(7+q.p*3)+q.ph))*.5*Math.min(1,A.jub)*(q.p<.7?1:.3):0;M4.compose(P3.set(q.x,q.y+j,q.z),Q4.setFromEuler(E3.set(0,q.h,0)),S3.set(s,s,s));im.setMatrixAt(i,M4)});im.instanceMatrix.needsUpdate=true}}
function jubel(k=1){if(!AR)return;AR.jub=Math.max(AR.jub,1.4*k);SND.burst(AR.x,AR.z,{v:.34*k,f:1700,fe:.5,t:1.5*k+.4,r:4200});SND.burst(AR.x,AR.z,{v:.2*k,f:3400,fe:.4,t:1.1*k+.3,at:.12,p:1.3,r:3400})}

ORTBAU.A=function*(s){const A=arN=arenaNeu(s);yield*arenaRing(A);yield*A.D.mehr(A);A.D.feuer.forEach(([a,b])=>{const[X,Z]=A.pos(a,b);if(!cellAt(X,Z))FEUER.push([X,0,Z,1])});if(!A.lb)A.lb=[0,(A.D.hw+3)/2,-arRand(A.D,Math.PI)-2.6];{const[X,Z]=A.pos(A.lb[0]-3,A.lb[2]);if(!A.D.schiff)FEUER.push([X,A.y0+A.lb[1]+.95,Z,.5])}yield;arenaBoden(A);yield;arenaGitter(A);s.arA=A;yield};
let arN=null;                                      // Arena im Bau, damit auch ein abgebrochener Bau aufgeräumt wird
{const a=leere;leere=function(...r){for(const A of new Set([AR,arN]))if(A)for(const m of A.mesh){scene.remove(m);if(m.eigen)m.dispose();else m.geometry.dispose()}AR=arN=null;return a(...r)}}

/* ---------- Arenameister und Kampf ---------- */
LEUTE.A=function(s){const A=s.arA;s.arA=arN=null;AR=A;OW.welle=0;arenaVolk(A);const D=A.D,u=statist(D.wer,A.x,A.z,A.g,undefined,{red:1});if(D.wg){u.gr=u.sz=D.wg;u.D={...u.D,h:u.D.h*D.wg}}A.u=u;meisterHin(A);
  ding({n:'Arenameister',t:'Drei Wellen kämpfen',u,r:5+(D.wg||1),weit:60,wenn:()=>!A.w&&P1&&A.t(P1.p.x,P1.p.z)<0,f(){if(KO.herr)arenaLos(A);else{NETZ.sende('as',[platz(),1]);toast('Gleich geht es los',1.4)}}});
  const g=A.tore[0],[X,Z]=A.pos(g.s*(g.r-1),g.c*(g.r-1));ding({n:'Tor',t:'Aufgeben',x:X,z:Z,r:3.4,weit:7,hoch:3,wenn:()=>A.w>0,f(){if(KO.herr)arenaEnde(A,0);else NETZ.sende('as',[platz(),0])}});
  /* die Truhe steht unter der Loge */const[a,b]=A.pos(7,-arRand(D,Math.PI)+4);truhe(a,b,s.k+'a',s.st,1)};
/* in die Mitte, während der Wellen auf die Loge */
function meisterHin(A,staub){const u=A.u;if(!u)return;if(staub)for(let i=0;i<8;i++)puff(u.p.x+R(-.6,.6),u.p.y+R(.2,1.6),u.p.z+R(-.6,.6),'dust',R(.5,1));const[X,Z]=A.w?A.pos(A.lb[0],A.lb[2]):[A.x,A.z];u.fest=!!A.w;u.p.set(X,A.w?A.y0+A.lb[1]:surfH(X,Z),Z);u.h=A.g;u.platz={x:X,z:Z,h:A.g};if(staub)for(let i=0;i<8;i++)puff(X+R(-.6,.6),u.p.y+R(.2,1.6),Z+R(-.6,.6),'dust',R(.5,1))}
const arSag=(A,auf)=>{if(MP()&&KO.herr)NETZ.sende('ar',[A.s.k,A.w,auf?1:0]);A.netz=4};
function arenaLos(A){if(A.w)return;welleLos(A,1)}
function welleZeig(A,n,auf){const neu=A.w!==n;A.w=n;OW.welle=n;if(auf)for(let i=1;i<A.tore.length;i++)A.tore[i].auf=4.5;if(!neu)return;meisterHin(A,1);if(n){gross_({t:n<3?'Welle '+n+' von 3':'Letzte Welle',s:n<3?A.D.L.n+' stürmen aus den Seitentoren.':A.D.champ[1]+' betritt die Arena.'});SND.horn(1);jubel(1)}else jubel(1.3)}
function welleLos(A,n){const D=A.D,s=A.s,L=mischListe(D.L.L,Math.round(clamp((4+n*2.6+s.st*.55)*kopfzahl(),6,22)*(D.gr?.62:1))),T=A.tore.slice(1);welleZeig(A,n,1);arSag(A,1);A.gr=[];A.pause=0;
  T.forEach((g,i)=>{const l=g.r+A.T/4+1,[X,Z]=A.pos(g.s*l,g.c*l),K=L.filter((_,q)=>q%T.length===i);A.gr.push(trupp({n:D.L.n,L:K,x:X,z:Z,h:A.g+g.w+Math.PI,sp:1.35,lv:lvSt(s.st),sicht:99,gr:D.gr,zaeh:D.gr?1.5:1,sieg(){}}))});
  if(n===3){const g=T[(s.i+s.j)%T.length],[X,Z]=A.pos(g.s*(g.r-1.5),g.c*(g.r-1.5));A.gr.push(trupp({n:D.champ[1],name:D.champ[1],L:[D.champ[0]],gr:(D.gr||1)*1.55,zaeh:3+s.st*.12,x:X,z:Z,h:A.g+g.w+Math.PI,lv:lvSt(s.st)+1,sicht:99,sieg(){}}))}
  for(const g of A.gr){wecke(g);for(const u of g.U){u.arena=1;u.lauf=true;if(g.name){u.gross_=1;u.wert=Math.round(30+s.st*5)}}}}
function arenaEnde(A,sieg){const L=A.gr;A.gr=[];if(!sieg)for(const g of L){g.sieg=null;for(const u of g.U)if(u.alive&&!u.weg){puff(u.p.x,u.p.y+1,u.p.z,'dust',1.4);weg(u)}g.U.length=0}welleZeig(A,0);arSag(A);if(sieg)raeumen(A.s,70)();else toast('Kampf abgebrochen',1.8)}
NETZ.hoer.ar=(p,a)=>{const v=KO.av.get(p.nr);if(!AR||KO.herr||!v||!v.hr||a[0]!==AR.s.k||a[0]!==platz()||!zahlOk(a[1],a[2]))return;welleZeig(AR,clamp(a[1]|0,0,3),a[2]===1)};
NETZ.hoer.as=(p,a)=>{if(!AR||!KO.herr||a[0]!==AR.s.k||!freund(p.nr))return;if(a[1]===1)arenaLos(AR);else if(AR.w)arenaEnde(AR,0)};

/* Steht jemand im Durchgang eines Tors? Gibt das Tor zurück */
const torBei=(A,lx,lz)=>{for(const g of A.tore)if(lx*g.s+lz*g.c>0&&Math.abs(lx*g.c-lz*g.s)<g.b+.3)return g;return null};
/* Punkt innen an der Brüstung, i Meter vom Rand */
function nachInnen(A,X,Z,i){const[lx,lz]=A.zu(X,Z),l=Math.hypot(lx,lz)||1,r=Math.max(2,arRand(A.D,Math.atan2(lx,lz))-i);return A.pos(lx/l*r,lz/l*r)}
/* Bogensprung von den Rängen in die Arena */
function runter(A,u){const[X,Z]=nachInnen(A,u.p.x,u.p.z,3+R(0,3)),dx=X-u.p.x,dz=Z-u.p.z,h=Math.max(0,u.p.y-A.y0),vy=4.5,T=(vy+Math.sqrt(vy*vy+26*h))/13;mit(CT0,()=>stoss(u,dx/T,vy,dz/T,.25))}
function arenaTakt(dt){const A=AR;if(!A||!P1)return;const p=P1.p,fern=Math.hypot(p.x-A.x,p.z-A.z),y0=A.y0;
  /* Tore */const tp=A.t(p.x,p.z);for(let i=0;i<A.tore.length;i++){const g=A.tore[i];if(g.auf>0)g.auf-=dt;const[X,Z]=A.pos(g.s*(g.r+.6),g.c*(g.r+.6)),will=i?g.auf>0?0:1:A.w&&!(tp>.8&&Math.hypot(X-p.x,Z-p.z)<9)?1:0,z=g.z;g.z=clamp(g.z+Math.sign(will-g.z)*dt*1.5,0,1);if(z!==g.z){g.m.position.y=y0-(1-g.z)*(g.h/2+.6);if(fern<70&&(z===0||z===1))SND.burst(X,Z,{v:.4,f:900,t:.5,sub:70,r:2600})}}
  /* geschlossene Gitter halten die eigene Figur auf, jeder auf seinem Gerät */if(P1.alive&&!P1.b){const[lx,lz]=A.zu(p.x,p.z),g=torBei(A,lx,lz);if(g&&g.z>.45&&p.y<y0+g.h/2-.4){const f=lx*g.s+lz*g.c-g.r,q=lx*g.c-lz*g.s,r=P1.D.r||.4;if(A.seite===undefined||Math.abs(f-.6)>r+2)A.seite=f<.6?-1:1;const z=.6+A.seite*(r+.25);if(A.seite<0?f>z:f<z){const[X,Z]=A.pos(g.s*(g.r+z)+q*g.c,g.c*(g.r+z)-q*g.s);p.x=X;p.z=Z}}else A.seite=undefined}
  /* Gegner bleiben auf dem Kampfplatz */for(const u of units){if(u.team===S.team||!u.alive||u.weg||u.npc||u.fern||u.b||u.art==='wesen'&&u.fly||u===P1)continue;const X=u.p.x-A.x,Z=u.p.z-A.z;if(Math.abs(X)>A.ro+3||Math.abs(Z)>A.ro+3)continue;const t=A.t(u.p.x,u.p.z);if(t<-.7||t>A.T/2+.5){u.arT=0;continue}const[lx,lz]=A.zu(u.p.x,u.p.z),g=torBei(A,lx,lz),hoch=u.p.y>y0+1.1;
    if(g&&!hoch&&(g.z<.5||t>1.6&&!u.arena)){u.arT=0;continue}
    if(u.arena&&!hoch){if(t<1.4||g||(u.arT=(u.arT||0)+dt)>.5){const[a,b]=nachInnen(A,u.p.x,u.p.z,1);u.p.x=a;u.p.z=b;u.p.y=surfH(a,b);u.arT=0}continue}
    if(!hoch)continue;if((u.arT=(u.arT||0)+dt)<.7)continue;u.arT=0;if(u.art==='mann'&&!u.arN){u.arN=1;later(3,()=>u.arN=0);runter(A,u)}else{const[a,b]=nachInnen(A,u.p.x,u.p.z,2);u.p.x=a;u.p.z=b;if(u.place)u.place(a,b,u.h);else u.p.y=surfH(a,b);u.arN=0}}
  /* Wer sich beim Kampf auf die Ränge stellt, fliegt zurück */if(A.w&&P1.alive&&P1.art==='mann'&&!P1.b&&P1.onG&&tp>.5&&tp<A.T/2+.5&&p.y>y0+2){if((A.rang=(A.rang||0)+dt)>3){A.rang=0;toast('Das Publikum wirft dich zurück in die Arena',2);jubel(.8);runter(A,P1)}}else A.rang=0;
  /* Publikum */const vs=A.w?1:.32;if(Math.abs(A.voll-vs)>.005)A.voll+=(vs-A.voll)*Math.min(1,dt*.9);if(A.jub>0)A.jub-=dt*.7;if(S.kills!==A.kv){if(A.kv!==undefined&&A.w&&fern<60)jubel(.45);A.kv=S.kills}
  if(fern<110&&(A.vt=(A.vt||0)-dt)<=0){A.vt=A.jub>0?.03:.2;volkMal(A);/* verliert jemand den Boden unter den Füßen, ist er weg */for(const{l}of A.volk)for(let i=0;i<5&&l.length;i++){const q=l[(A.vi+i*17)%l.length];if(!q.weg&&q.p<A.voll&&chunkAt(q.x,q.y-.3,q.z,.15)<0){q.weg=1;puff(q.x,q.y+.6,q.z,'dust',.9)}}A.vi++}
  if(!KO.herr)return;
  /* nur der Herr des Ortes führt die Wellen */if(A.w){if((A.netz-=dt)<=0)arSag(A);let da=P1.alive&&fern<78;if(!da)for(const v of KO.av.values())if(v.u&&v.u.alive&&Math.hypot(v.u.p.x-A.x,v.u.p.z-A.z)<78)da=true;A.leer=da?0:(A.leer||0)+dt;if(A.leer>7){A.leer=0;arenaEnde(A,0);return}
    const lebt=A.gr.some(g=>g.U.some(u=>u.alive&&!u.weg));if(lebt){A.pause=0;return}if(!A.gr.length){/* Herr hat gewechselt: übernommene Gegner zu Ende kämpfen */if(units.some(u=>u.team!==S.team&&u.team<2&&u.alive&&!u.weg&&!u.npc&&A.t(u.p.x,u.p.z)<2)){A.pause=0;return}}
    if((A.pause+=dt)<3)return;A.w<3?welleLos(A,A.w+1):arenaEnde(A,1)}}
{const a=dingTakt;dingTakt=function(dt){arenaTakt(dt);a(dt)}}
