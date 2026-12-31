/* ========== Städte und Anlagen aus „Voxel-Magie Stadt“ ==========
   Häuser, Hochhäuser, Läden, Scheunen und die Orte rund um die Stadt (Tanklager, Fort, Windpark …) stammen von dort.
   Neu ist die Anordnung: Straßen laufen krumm vom Platz nach außen, Ringstraßen verbinden sie, jedes Haus steht schräg zu seiner Straße.
   Gebaut wird mit Bld aus bau.js, darum bricht und kippt alles wie im Rest der Welt. */
const ANLN={tank:['Tanklager','Randvoll mit Sprit. Ein Funken, und die Tanks gehen nacheinander hoch.'],saege:['Sägewerk','Trockenes Holz, so weit man schaut.'],wind:['Windpark','Fünf Windräder auf Betonmasten.'],fort:['Fort Stahlfaust','Militärbasis mit Betonmauer und Wachtürmen.'],umspann:['Umspannwerk','Trafos voller Strom. Nicht rauchen.'],bunker:['Panzerbunker','Meterdicker Beton.'],hof:['Großer Hof','Scheunen, Silos und Weizenfelder.'],depot:['Munitionsdepot','Volle Hallen hinter Erdwällen. Eine hoch, alle hoch.'],kraft:['Kraftwerk','Backstein, Schlote und Trafos.'],rakete:['Raketenbasis','Drei Raketen auf der Rampe.'],schild:['Schildfestung','Drei Generatoren rund um einen Stahlturm.'],altburg:['Alte Burg','Dicke Mauern, lange verlassen.']};

/* ---------- Stadtplan: nur gerechnet, damit Ferne, Karte und Boden ihn kennen ---------- */
function obb(a,b,m){for(const[p,q]of[[a,b],[b,a]]){const c=Math.cos(p.ry),s=Math.sin(p.ry);for(const[ux,uz,h]of[[c,-s,p.w/2],[s,c,p.d/2]]){const t=Math.abs((q.x-p.x)*ux+(q.z-p.z)*uz),cq=Math.cos(q.ry),sq=Math.sin(q.ry),e=q.w/2*Math.abs(cq*ux-sq*uz)+q.d/2*Math.abs(sq*ux+cq*uz);if(t>h+e+m)return false}}return true}
function stadtPlan(s){const r=srand(s.i*7919+s.j*331+11),{x:cx,z:cz}=s.o,R1=s.R,W=[],lots=[],mk=(P)=>{for(let i=1;i<P.length;i++)W.push([P[i-1],P[i]])};
  /* Hauptstraßen: die Landstraßen laufen durch, in die Lücken kommen eigene, alle mit Schwung */
  const win=[];for(const[a,b]of s.wege)for(const p of[a,b]){const d=Math.hypot(p[0]-cx,p[1]-cz);if(d>24&&d<70)win.push(Math.atan2(p[0]-cx,p[1]-cz))}
  let v=0;const n=5+(r()*3|0);while(win.length<40&&v<n){win.sort((a,b)=>a-b);let bg=0,ba=0;if(!win.length){win.push(r()*TAU-Math.PI);v++;continue}for(let i=0;i<win.length;i++){const a=win[i],b=i+1<win.length?win[i+1]:win[0]+TAU;if(b-a>bg){bg=b-a;ba=a+(b-a)*(.42+r()*.16)}}if(bg<.75)break;const w=wrap(ba),bi=(r()-.5)*.9,P=[[cx,cz]];for(let q=1;q<=7;q++){const l=q/7*(R1+6),e=w+bi*Math.sin(q/7*2.6)*(q/7);P.push([cx+Math.sin(e)*l,cz+Math.cos(e)*l])}mk(P);win.push(w);v++}
  /* Ringstraßen, unrund */
  for(const[f,k]of[[.4,1],[.74,1]]){const P=[],a=r()*6,b=r()*6,m=26;for(let q=0;q<=m;q++){const w=q%m/m*TAU,l=R1*f*(1+.12*Math.sin(2*w+a)+.07*Math.sin(3*w+b));P.push([cx+Math.sin(w)*l,cz+Math.cos(w)*l])}mk(P)}
  s.wege.push(...W);
  const parks=[[cx,cz,15.5]];for(let q=0;q<3;q++){const w=r()*TAU,l=R1*(.25+r()*.6);parks.push([cx+Math.sin(w)*l,cz+Math.cos(w)*l,8+r()*5])}s.parks=parks;
  const frei=l=>{if(parks.some(p=>Math.hypot(l.x-p[0],l.z-p[1])<p[2]+Math.min(l.w,l.d)*.55))return false;const c=Math.cos(l.ry),q=Math.sin(l.ry);for(const[a,b]of[[0,0],[1,1],[1,-1],[-1,1],[-1,-1],[0,1],[0,-1],[1,0],[-1,0]]){const X=l.x+a*l.w/2*c+b*l.d/2*q,Z=l.z-a*l.w/2*q+b*l.d/2*c;if(wegeD(s,X,Z)<4.9)return false}for(const o of lots)if(Math.hypot(o.x-l.x,o.z-l.z)<24&&obb(o,l,1.1))return false;return true};
  const art=d=>{const q=d/R1,e=r();return q<.36?e<.62?'turm':e<.85?'laden':'block':q<.66?e<.2?'turm':e<.72?'block':e<.84?'laden':'haus':e<.16?'block':e<.9?'haus':'laden'};
  /* an jeder Straße entlang, beide Seiten; innen zuerst, damit die Mitte dicht wird */
  const L=s.wege.map(e=>[e,Math.hypot((e[0][0]+e[1][0])/2-cx,(e[0][1]+e[1][1])/2-cz)]).filter(e=>e[1]<R1+4).sort((a,b)=>a[1]-b[1]);
  for(const[[a,b]]of L){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<2)continue;const ux=dx/l,uz=dz/l;for(const se of[-1,1])for(let t=r()*4;t<l;t+=5){const px=a[0]+ux*t,pz=a[1]+uz*t,d=Math.hypot(px-cx,pz-cz);if(d>R1||lots.length>=150)continue;const k=art(d),M=k==='turm'?[8+r()*3,8+r()*3]:k==='block'?[7+r()*3,6.5+r()*2]:k==='laden'?[8,6.5]:[6.5,6.5],w=Math.round(M[0]*2)/2,D_=Math.round(M[1]*2)/2,nx=-uz*se,nz=ux*se,ab=6.1+D_/2+(k==='haus'?1+r()*2:r()*.6),wi=(r()-.5)*.12,q={art:k,w,d:D_,x:px+nx*ab,z:pz+nz*ab,ry:Math.atan2(nx,nz)+wi,sd:(r()*1e6|0)+1};
      q.x=Math.round(q.x*2)/2;q.z=Math.round(q.z*2)/2;if(!frei(q))continue;q.h=k==='turm'?Math.round((14+r()*13)*(1.25-.5*d/R1)*(s.st>4?1.12:1)):k==='block'?8+r()*4:k==='laden'?6:7;lots.push(q)}}
  s.lots=lots;
  /* Laternen, Bäume und Autos am Straßenrand */
  s.deko=[];for(const[[a,b]]of L){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<4)continue;for(const se of[-1,1]){const t=r()*l,px=a[0]+dx/l*t,pz=a[1]+dz/l*t,nx=-dz/l*se,nz=dx/l*se,e=r(),k=e<.34?'auto':e<.62?'lampe':'baum',ab=k==='auto'?3.1:5.1,X=px+nx*ab,Z=pz+nz*ab;if(Math.hypot(X-cx,Z-cz)<17||wegeD(s,X,Z)<(k==='auto'?2.4:4.6)||s.deko.some(o=>Math.hypot(o.x-X,o.z-Z)<6)||s.deko.length>84)continue;s.deko.push({k,x:X,z:Z,ry:Math.atan2(dx,dz)+(k==='auto'?(r()-.5)*.14:0),sd:r()*1e6|0})}}
  for(const p of parks.slice(1))for(let q=0;q<4;q++){const w=r()*TAU,l=r()*p[2]*.8,X=p[0]+Math.sin(w)*l,Z=p[1]+Math.cos(w)*l;if(wegeD(s,X,Z)>5&&!lots.some(o=>Math.hypot(o.x-X,o.z-Z)<7))s.deko.push({k:'baum',x:X,z:Z,ry:0,sd:r()*1e6|0})}}

/* ---------- Bauen ---------- */
const STADT=(()=>{
const O=0,N=0,fz=0,pendingHedges=[],freeAt=()=>true;
const S=.5,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hash=(x,y,z)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296},noise=(x,y,z,k=4)=>n2(x/k+y*.7,z/k+y*.31);
let rng=Math.random,NR=0,OFFEN=[];const blds={get length(){return NR}},R=(a,b)=>a+rng()*(b-a);
const ri=(a,b)=>Math.floor(a+rng()*(b-a+1)),rp=a=>a[Math.floor(rng()*a.length)];
const shade=(c,f)=>(Math.min(255,Math.floor((c>>16&255)*f))<<16)|(Math.min(255,Math.floor((c>>8&255)*f))<<8)|Math.min(255,Math.floor((c&255)*f));
const GLASS=[0x4f8fc0,0x5fa6cf,0x3f7aa8,0x6dbad1,0x4a7f9a],LIT=0xffe39a,INNER=0x857a6c;
const ZG={};                                     // Farbe -> Stoff für das laufende Haus
function newB(x0,z0,w,d,h,kind,fz){const b={id:NR++,x0,z0,w,d,h,kind,fz:false,grid:new Int32Array(w*d*h).fill(-1),vox:[]};OFFEN.push(b);return b}
function put(b,x,y,z,c){if(x<0||y<0||z<0||x>=b.w||y>=b.h||z>=b.d)return;b.grid[(y*b.d+z)*b.w+x]=c}
function fillB(b,x0,x1,y0,y1,z0,z1,c){for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)put(b,x,y,z,typeof c==='function'?c(x,y,z):c)}
// Ring um das Gebäude (ins = Einrückung). fn bekommt Position entlang der Fassade, Ecke, Seite (0 = vorne)
function ring(b,ins,y,fn,zmin){const x0=ins,x1=b.w-1-ins,z0=Math.max(ins,zmin||0),z1=b.d-1-ins;if(x1<x0||z1<z0)return;
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){if(x!==x0&&x!==x1&&z!==z0&&z!==z1)continue;
    const fzz=z===z0||z===z1,u=fzz?x-x0:z-z0,um=fzz?x1-x0:z1-z0,side=z===z0?0:z===z1?2:x===x0?3:1;
    const c=fn(x,z,u,u===0||u===um,side,um);if(c!=null&&c>=0)put(b,x,y,z,c)}}
function gable(b,y0,x0,x1,zA,zB,roof,wall,ridge){
  for(let k=0;;k++){const z1=zA+k,z2=zB-k;if(z1>z2)break;const y=y0+k,top=z2-z1<=1,c=k%2?roof:shade(roof,.88);
    for(let x=x0;x<=x1;x++){put(b,x,y,z1,top?ridge:c);put(b,x,y,z2,top?ridge:c)}
    if(k>=1)for(let z=z1+1;z<z2;z++){put(b,x0+1,y,z,wall);put(b,x1-1,y,z,wall)}}
  const zc=(zA+zB)>>1;if(zB-zA>=8){for(const x of[x0+1,x1-1]){put(b,x,y0+2,zc,0x7fb4d4);put(b,x,y0+3,zc,0x9ccbe6)}}
}

let HECK=[];function hedge(){}
/* --- Hochhaus --- */
function genTower(lx,lz,fz){
  const w=ri(12,16),d=ri(12,16),h=ri(26,40),b=newB(lx+ri(0,16-w),lz+ri(0,16-d),w,d,h+6,'tower',fz);
  const wall=rp([0x9aa3ab,0xc9ccd0,0x7f8a93,0xb9c3c9,0xd6d0c4,0x8fa7a8,0xa89f92]),glass=rp(GLASS),glassL=shade(glass,1.25),frame=shade(wall,.75),stone=rp([0x5b5f66,0x6e6a63,0x4a4e55,0x7a7068]);
  const sb=h>=32&&rng()<.7?h-ri(6,9):999,top=h-1;
  const lit=(f,wi,s)=>hash(f*7+b.id*13,wi*5+s*29,b.id)<.12;
  for(let y=0;y<h;y++){
    const ins=y<4?0:y>=sb?2:1;
    if(y===0)ring(b,0,0,()=>stone);
    else if(y<4)ring(b,0,y,(x,z,u,cor,side)=>{if(y===3||cor||u%3===0)return stone;if(side===0&&Math.abs(x-(w>>1))<=1)return 0x2a2f35;return y===2?glassL:glass});
    else{const fl=Math.floor((y-4)/3),fy=(y-4)%3;
      ring(b,ins,y,(x,z,u,cor,side)=>{if(cor)return wall;if(fy===0)return frame;if(u%3===0)return wall;return lit(fl,Math.floor(u/3),side)?LIT:fy===2?glassL:glass})}
    if(y===top||(y>=4&&(y-4)%6===0)||y===3)fillB(b,ins+1,w-2-ins,y,y,ins+1,d-2-ins,y===top?0x5b6068:INNER);
  }
  // Gesims über dem Erdgeschoss, Eingang vorne dunkel
  ring(b,0,4,(x,z,u,cor,side)=>side===0&&Math.abs(x-(w>>1))<=2?0x2f3338:stone);
  // Lisenen
  for(let y=5;y<Math.min(h-1,sb);y++)ring(b,0,y,(x,z,u,cor)=>cor||u%6===1?shade(wall,1.07):-1);
  // Terrasse am Rücksprung
  if(sb<h){ring(b,1,sb,()=>shade(wall,.7));ring(b,1,sb+1,(x,z,u)=>u%2?0xe0e4e7:0x8a8f94)}
  const ti=sb<h?2:1;
  ring(b,ti-1,top,()=>shade(wall,.6));
  ring(b,ti,h,()=>shade(wall,.55));
  // Dachaufbauten
  const a0=ti+1,a1=w-2-ti,c0=ti+1,c1=d-2-ti;
  const ex=ri(a0,Math.max(a0,a1-3)),ez=ri(c0,Math.max(c0,c1-3));
  fillB(b,ex,ex+2,h,h+2,ez,ez+2,0x9aa0a6);fillB(b,ex,ex+2,h+3,h+3,ez,ez+2,0x6a6f75);put(b,ex+1,h,ez,0x3a3e43);put(b,ex+1,h+1,ez,0x3a3e43);
  for(let i=ri(2,4);i>0;i--){const x=ri(a0,a1-1),z=ri(c0,c1);put(b,x,h,z,0xc0c4c8);put(b,x+1,h,z,0xc0c4c8);if(rng()<.6)put(b,x,h+1,z,0x5a5f66)}
  if(rng()<.5){const z=ri(c0,c1);for(let x=a0;x<=a1;x++){if(x>=ex&&x<=ex+2)continue;put(b,x,h,z,x%3?0x2a3d6e:0x9aa4b0)}}
  if(rng()<.45){const x=ri(a0,a1-1),z=ri(c0,c1-1);fillB(b,x,x+1,h,h+2,z,z+1,(xx,yy)=>yy===h+1?0x5a3d24:0x8a6a42)}
  if(h>30){const cx=w>>1,cz=d>>1;for(let y=h;y<h+6;y++)put(b,cx,y,cz,y===h+5?0xff3030:0x777b80)}
}
/* --- Wohnblock --- */
function genApt(lx,lz,fz){
  const w=ri(11,16),d=ri(11,15),nf=ri(3,5),h=1+nf*4,gab=rng()<.45;
  const b=newB(lx+ri(0,16-w),lz+ri(0,16-d),w,d,h+Math.ceil(d/2)+4,'apt',fz);
  const wall=rp([0xb55a3c,0xc96f4a,0xe6c79a,0x9fb7c8,0xe9e6df,0xd99b6c,0x8fb59a,0xf0e2b8]),glass=rp(GLASS),glassL=shade(glass,1.22),band=shade(wall,.82);
  const sock=rp([0x6e665c,0x5f5a54,0x7a6f60]),sill=0xe8e4dc,rail=rp([0xf0f0ee,0x3a3e43,0x8a8f94]),slabC=0xc8c3b8,roof=rp([0xb04a32,0x9c3f2b,0x5a6470,0x6b4a3a]),door=w>>1;
  const FL=[0xe0453a,0xf06aa0,0xffd23a,0xf5f5f5,0x9b6bd6];
  const win=(u,um)=>u>0&&u<um&&u%3!==0;
  const isBal=bu=>{const k=Math.floor(bu/3);return k%2===0||(bu%3===0&&bu>0)};
  for(let y=0;y<h;y++){const fy=(y-1)%4,f=Math.floor((y-1)/4);
    ring(b,1,y,(x,z,u,cor,side,um)=>{
      if(y===0)return sock;if(cor)return wall;if(fy===3)return band;
      if(f===0&&side===0&&(x===door||x===door-1))return fy===2?shade(glass,.7):0x5a3d26;
      if(!win(u,um))return wall;
      if(side===0&&f>0&&Math.floor(u/3)%2===0)return fy===0?shade(glass,.75):fy===2?glassL:glass;
      if(fy===0)return wall;
      return hash(y*3+b.id,u+side*41,b.id)<.1?LIT:fy===2?glassL:glass});
    if(fy===3&&y<h-1)fillB(b,2,w-3,y,y,2,d-3,INNER);
  }
  ring(b,0,0,()=>sock);
  for(let f=0;f<nf;f++){const y0=1+f*4;
    ring(b,0,y0,(x,z,u,cor,side,um)=>{if(cor)return -1;const bu=u-1,bum=um-2;if(bu<0||bu>bum)return -1;
      if(side===0&&f>0&&isBal(bu))return slabC;
      if(f>0&&win(bu,bum))return hash(x,y0,z+b.id)<.28?FL[Math.floor(hash(x,z,y0)*5)]:sill;
      return -1});
    if(f>0)ring(b,0,y0+1,(x,z,u,cor,side,um)=>{if(cor||side!==0)return -1;const bu=u-1;if(bu<0||bu>um-2)return -1;return isBal(bu)?rail:-1});
  }
  for(let x=door-2;x<=door+1;x++)put(b,x,4,0,0x3a3e43);
  put(b,door+1,3,0,0xffe08a);
  for(let y=0;y<h;y++)put(b,1,y,d-1,0x8a8f94);
  if(gab){
    gable(b,h-1,0,w-1,0,d-1,roof,wall,shade(roof,.72));
    for(const x of[2,w-3]){const z=ri(2,(d>>1)-1);for(let y=h;y<h+(d>>1)+1;y++)put(b,x,y,z,0x8a3e2e);put(b,x,h+(d>>1)+1,z,0x3a2a22)}
  }else{
    fillB(b,2,w-3,h-1,h-1,2,d-3,0x6a5f57);ring(b,0,h-1,()=>band);ring(b,1,h,()=>shade(wall,.7));
    for(let i=0;i<2;i++){const x=ri(3,w-4),z=ri(3,d-4);put(b,x,h,z,0x8a3e2e);put(b,x,h+1,z,0x8a3e2e);put(b,x,h+2,z,0x3a2a22)}
    const sx=ri(3,w-4),sz=ri(3,d-4);put(b,sx,h,sz,0x8a8f94);put(b,sx,h+1,sz,0xe8e8e8);put(b,sx+1,h+1,sz,0xe8e8e8);put(b,sx,h+2,sz,0xe8e8e8);
  }
}
/* --- Einfamilienhaus mit Garten --- */
function genHouse(L,fz){
  const lx=L.x,lz=L.z,w=ri(9,12),d=ri(9,12),st=rng()<.55?2:1,wh=1+st*4;
  const x0=lx+ri(1,15-w),z0=lz+ri(1,15-d),b=newB(x0,z0,w,d,wh+Math.ceil(d/2)+5,'house',fz);
  const wall=rp([0xf0e6d2,0xe8d3b0,0xd9c7a8,0xc7d6d9,0xf2d9c4,0xe9e6df,0xf3e3a0]),roof=rp([0xb04a32,0x9c3f2b,0x6b4a3a,0x5a6470,0xc0623c]);
  const sock=rp([0x8a8278,0x6e665c,0x9a8f80]),shut=rp([0x2f6b45,0x3a5f8a,0x8a3a2a,0xf5f5f5,0x6b4a2b]),glass=0x7fb4d4;
  const door=clamp(lx+7-x0,2,w-3);L.door=x0+door;L.hb=b;
  const hw=(bu,um)=>bu>0&&bu<um&&(bu%4===1||bu%4===2);
  for(let y=0;y<wh;y++){const fy=(y-1)%4,s=Math.floor((y-1)/4);
    ring(b,1,y,(x,z,u,cor,side,um)=>{
      if(y===0)return sock;if(cor)return wall;
      if(side===0&&s===0&&x===door&&fy<=2)return fy===2?0x4a3220:0x6b4a2b;
      if(fy===3)return shade(wall,.93);
      if(hw(u,um)&&!(side===0&&s===0&&Math.abs(x-door)<=1)&&(fy===1||fy===2))return fy===2?shade(glass,1.15):glass;
      return wall});
    if(fy===3)fillB(b,2,w-3,y,y,2,d-3,INNER);
  }
  // Fensterbänke und Läden
  for(let s=0;s<st;s++){const yb=1+s*4;
    ring(b,0,yb,(x,z,u,cor,side,um)=>{if(cor)return -1;const bu=u-1,bum=um-2;if(side===0&&s===0&&Math.abs(x-door)<=1)return -1;return hw(bu,bum)?0xf7f5ef:-1});
    for(const yy of[yb+1,yb+2])ring(b,0,yy,(x,z,u,cor,side,um)=>{if(cor||side%2)return -1;const bu=u-1,bum=um-2;if(side===0&&s===0&&Math.abs(x-door)<=2)return -1;
      return !hw(bu,bum)&&bu>0&&bu<bum&&(hw(bu-1,bum)||hw(bu+1,bum))?shut:-1});
  }
  put(b,door,0,0,0x9a958c);for(let x=door-1;x<=door+1;x++)put(b,x,4,0,roof);put(b,door+1,3,0,0xffe08a);
  gable(b,wh-1,0,w-1,0,d-1,roof,wall,shade(roof,.72));
  const ridge=wh-1+Math.floor((d-1)/2),cx=ri(2,w-3),cz=1+Math.floor((d-2)/4);
  for(let y=wh;y<=ridge+2;y++)put(b,cx,y,cz,y>ridge+1?0x3a2a22:0x8a3e2e);
  if(rng()<.45){const K=Math.floor((d-1)/2);for(let k=1;k<K-1;k++)for(let x=2;x<=w-3;x++)put(b,x,wh-1+k,d-1-k,x%3===0||k%2===0&&false?0x9aa4b0:0x24365e)}
  // Hecke rundum, vorne mit Gartentor
  const front=fz?lz+15:lz,back=fz?lz:lz+15,g0=L.door-1,g1=L.door+1;
  hedge(lx,front,g0-lx,true);hedge(g1+1,front,lx+15-g1,true);hedge(lx,back,16,true);hedge(lx,lz+1,14,false);hedge(lx+15,lz+1,14,false);
  L.path=fz?{x0:g0,x1:g1,z0:z0+d,z1:lz+15}:{x0:g0,x1:g1,z0:lz,z1:z0-1};
}
/* --- Laden mit Schriftzug --- */
const WORDS=['CAFE','BAR','BIO','EIS','BANK','POST','BUCH'];
const FONT={A:['.#.','#.#','###','#.#','#.#'],B:['##.','#.#','##.','#.#','##.'],C:['.##','#..','#..','#..','.##'],E:['###','#..','##.','#..','###'],F:['###','#..','##.','#..','#..'],
  H:['#.#','#.#','###','#.#','#.#'],I:['###','.#.','.#.','.#.','###'],K:['#.#','#.#','##.','#.#','#.#'],N:['##.','#.#','#.#','#.#','#.#'],O:['.#.','#.#','#.#','#.#','.#.'],
  P:['##.','#.#','##.','#..','#..'],R:['##.','#.#','##.','#.#','#.#'],S:['.##','#..','.#.','..#','##.'],T:['###','.#.','.#.','.#.','.#.'],U:['#.#','#.#','#.#','#.#','###']};
function genShop(lx,lz,fz){
  const word=rp(WORDS),w=word.length>3?16:ri(13,16),dd=ri(9,13),d=dd+2,h=12;
  const b=newB(lx+ri(0,16-w),lz+ri(0,14-dd),w,d,h+3,'shop',fz);
  const wall=rp([0xe9e6df,0xd8cbb0,0xc5c9cc,0xf0dcc0,0xcfd8c4,0xb98a6a]),aw=rp([[0xd9381e,0xf5f5f5],[0x2c7cf0,0xf5f5f5],[0x2f9e55,0xf5f5f5],[0xffb300,0x6b4a2b]]);
  const glass=rp(GLASS),glassL=shade(glass,1.2),fr=0x3a3e43,door=w>>1,sb=rp([0x2a2c30,0x1f4f8a,0x8a1f1f,0x2f6b45,0xf5f1e6]),lt=sb===0xf5f1e6?0x2a2c30:rp([0xf5f5f5,0xffd21f]);
  for(let y=0;y<h;y++){
    ring(b,0,y,(x,z,u,cor,side)=>{
      if(y===0)return shade(wall,.7);
      if(side===0){
        if(y<=4){if(cor||u%4===0)return fr;if((x===door||x===door-1)&&y<=3)return y===3?fr:0x2f353c;return y===4?glassL:glass}
        if(y===5)return fr;if(y<=10)return sb;return shade(wall,.6)}
      if(y>=7&&y<=8&&!cor&&u%4===2)return glass;
      return y===h-1?shade(wall,.6):wall},2);
    if(y===h-1||y===5)fillB(b,1,w-2,y,y,3,d-2,y===5?INNER:0x6a6f76);
  }
  const TW=word.length*4-1,xs=Math.floor((w-TW)/2);
  for(let i=0;i<word.length;i++){const F=FONT[word[i]];for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(F[r][c]==='#'){const cc=i*4+c,x=b.fz?xs+cc:w-1-xs-cc;put(b,x,10-r,2,lt)}}
  for(let x=1;x<w-1;x++){const c=x%2?aw[0]:aw[1];put(b,x,5,1,c);put(b,x,4,0,c);if(x%2===0)put(b,x,3,0,c)}
  ring(b,0,h,()=>shade(wall,.55),2);
  for(let i=0;i<2;i++){const x=ri(2,w-4),z=ri(4,d-3);put(b,x,h,z,0xc0c4c8);put(b,x+1,h,z,0xc0c4c8);put(b,x,h+1,z,0x5a5f66)}
  const vx=ri(2,w-3),vz=ri(4,d-3);put(b,vx,h,vz,0x8a8f94);put(b,vx,h+1,vz,0x8a8f94);put(b,vx,h+2,vz,0x55595e);
}
function genFountain(lx,lz){
  if(!freeAt(lx+5,lz+5,6,6))return;const b=newB(lx+5,lz+5,6,6,4,'fountain');
  for(let x=0;x<6;x++)for(let z=0;z<6;z++){const e=x===0||z===0||x===5||z===5;put(b,x,0,z,e?0xb8b2a6:0x4aa8e0);if(e)put(b,x,1,z,0xc9c3b6)}
  for(let y=0;y<4;y++)for(let x=2;x<4;x++)for(let z=2;z<4;z++)put(b,x,y,z,y===3?0x7cc6ee:0xb8b2a6);
}

// Hecken werden später als Requisiten gesetzt (überfahrbar)
function hedge(x0,z0,len,alongX){if(len>=1)pendingHedges.push([x0,z0,len,alongX])}
/* --- Scheune --- */
function genBarn(x0,z0,fz){
  const w=22,d=14,wh=9,b=newB(x0,z0,w,d,wh+Math.ceil(d/2)+2,'barn',fz);
  const red=rp([0xa8322a,0x9a2e26,0xb5442e]),trim=0xf2efe6,roof=rp([0x4a4f55,0x5a4a3a,0x6b3a2a]),door=0x6e2620;
  for(let y=0;y<wh;y++)ring(b,0,y,(x,z,u,cor,side)=>{
    if(y===0)return 0x6e665c;if(cor||y===wh-1)return trim;
    if(side===0&&x>=7&&x<=14&&y<=7){if(y===7||x===7||x===14)return trim;const a=x-7,c=y;return (a===c||a===7-c)?trim:door}
    if((side===1||side===3)&&u%5===2&&y>=4&&y<=5)return 0x2a2f35;
    return (u&1)?red:shade(red,.92)});
  fillB(b,1,w-2,0,0,1,d-2,0x8a7a5a);
  gable(b,wh-1,0,w-1,0,d-1,roof,red,shade(roof,.7));
  for(let x=9;x<=12;x++)put(b,x,wh+Math.floor(d/2)-1,0,trim);
}
/* --- Silo --- */
function genSilo(x0,z0){const b=newB(x0,z0,7,7,28,'silo');const a=rp([0xd6dade,0xb9c2c9,0xc9b98f]),bd=shade(a,.82);
  for(let y=0;y<24;y++)for(let x=0;x<7;x++)for(let z=0;z<7;z++){const r=Math.hypot(x-3,z-3);if(r<=3.4&&r>2.2)put(b,x,y,z,y%5===4?bd:a)}
  for(let k=0;k<4;k++)for(let x=0;x<7;x++)for(let z=0;z<7;z++){const r=Math.hypot(x-3,z-3);if(r<=3.4-k*.9)put(b,x,24+k,z,k===3?0x8a8f94:shade(a,.9))}
  for(let y=1;y<24;y++)put(b,3,y,6,0x5a5f66)}
/* --- Dorfkirche --- */
function genChurch(x0,z0,fz){
  const w=26,d=14,wh=11,b=newB(x0,z0,w,d,42,'church',fz);
  const st=rp([0xe8e2d4,0xd9cfba,0xf0ebe0]),roof=rp([0x8a3a2a,0x5a6470,0x7a4a3a]),gl=0x6fa0c8;
  for(let y=0;y<wh;y++)ring(b,0,y,(x,z,u,cor,side)=>{if(x<8)return -1;if(y===0)return shade(st,.75);if(cor)return shade(st,.9);
    if((side===0||side===2)&&u%4===2&&y>=3&&y<=8)return y===8?shade(gl,1.2):gl;return st});
  for(let y=0;y<wh;y++)for(let z=0;z<d;z++)put(b,8,y,z,y===0?shade(st,.75):st);
  gable(b,wh-1,8,w-1,0,d-1,roof,st,shade(roof,.7));
  // Turm
  const tx0=0,tz0=3,tw=8;for(let y=0;y<30;y++)for(let x=tx0;x<tx0+tw;x++)for(let z=tz0;z<tz0+tw;z++){const e=x===tx0||x===tx0+tw-1||z===tz0||z===tz0+tw-1;if(!e&&y%8!==0)continue;
    let c=st;if(y===0)c=shade(st,.75);else if((x===tx0||x===tx0+tw-1)&&(z===tz0+3||z===tz0+4)&&y>=22&&y<=25)c=0x2a2f35;else if((z===tz0)&&(x===tx0+3||x===tx0+4)&&y>=22&&y<=25)c=0x2a2f35;
    else if(z===tz0&&(x===tx0+3||x===tx0+4)&&y<=4)c=0x5a3d26;else if(y===17&&z===tz0&&x>=tx0+2&&x<=tx0+5)c=0xf5f1e6;put(b,x,y,z,c)}
  put(b,tx0+3,18,tz0,0x2a2a2a);put(b,tx0+4,18,tz0,0x2a2a2a);
  for(let k=0;k<5;k++)for(let x=tx0+k;x<tx0+tw-k;x++)for(let z=tz0+k;z<tz0+tw-k;z++){const e=x===tx0+k||x===tx0+tw-1-k||z===tz0+k||z===tz0+tw-1-k;if(e)put(b,x,30+k*2,z,shade(roof,1-k*.04));if(e)put(b,x,31+k*2,z,shade(roof,.9))}
  for(let y=38;y<42;y++){put(b,tx0+3,y,tz0+3,0xd9b54a);put(b,tx0+4,y,tz0+4,0xd9b54a)}for(let x=tx0+2;x<=tx0+5;x++)put(b,x,40,tz0+3,0xd9b54a);
}
/* Glas an der Farbe erkennen: deutlich mehr Blau als Rot */
const istGlas=c=>{const r=c>>16&255,g=c>>8&255,b=c&255;return b>r*1.28&&b>95&&g>r*1.1};
/* Raster in ein Bauwerk der Engine übersetzen */
function fertig(b,x,z,ry,o={}){const hw=b.w>>1,hd=b.d>>1,F=ry!==undefined?drehForm(x,z,ry):null;if(F)FORM=F;const B=new Bld(x,z,F?0:ry||0,o.y,[-hw,b.w-hw-1,-3,b.h-1,-hd,b.d-hd-1]),dach=o.dach,m0=o.m??M.BETON;let i=0;for(let y=0;y<b.h;y++)for(let c=0;c<b.d;c++)for(let a=0;a<b.w;a++,i++){const f=b.grid[i];if(f<0)continue;const m=f===LIT?M.GLAS:istGlas(f)?M.GLAS:o.holz&&o.holz(f)?M.HOLZ:dach&&dach(y,f)?M.DACH:m0;B.set(a-hw,y,c-hd,m,f,0);if(y===0)for(let q=1;q<=3;q++)B.set(a-hw,-q,c-hd,M.STEIN,0x77726a,0)}
  B.bau({cl:o.cl||[4,4,4],mix:{0:'w'},hpa:o.hpa??1,kv:1});B.art=o.art||'haus';if(!o.zaun)YARD(B,Math.min(b.w,b.d)*.22);else B.zaun=true;return B}
const nimm=()=>{const L=OFFEN;OFFEN=[];return L};
function lot(l){rng=srand(l.sd);NR=l.sd%50000;OFFEN=[];const w=Math.round(l.w*2),d=Math.round(l.d*2),x=l.x,z=l.z;let b;
  if(l.art==='turm'){const A=ri,h=Math.round(l.h*2);let n=0;/* Breite, Tiefe, Höhe kommen aus dem Plan */ri2=(a,q)=>{n++;return n===1?w:n===2?d:n===3?h:Math.floor(a+rng()*(q-a+1))};turm();b=nimm()[0];return fertig(b,x,z,l.ry,{cl:[5,5,5],m:M.BETON,art:'hochhaus',hpa:.8})}
  if(l.art==='block'){genApt(0,0);b=nimm()[0];const h=b.h;return fertig(b,x,z,l.ry,{m:M.ZIEGEL,cl:[4,4,4],hpa:.8,dach:y=>y>h*.72})}
  if(l.art==='laden'){genShop(0,0);b=nimm()[0];return fertig(b,x,z,l.ry,{m:M.PUTZ,cl:[4,4,4],hpa:.8})}
  const L={x:0,z:0};genHouse(L);b=nimm()[0];fertig(b,x,z,l.ry,{m:M.PUTZ,cl:[4,3,4],hpa:.8,dach:(y,f)=>y>=8&&(f>>16&255)>110&&(f&255)<90});
  /* Hecke */const c=Math.cos(l.ry),q=Math.sin(l.ry),W=b.w/4+1.3,D_=b.d/4+1.2}
let ri2=ri;function turm(){const ri=(a,b)=>ri2(a,b);
  const w=ri(12,16),d=ri(12,16),h=ri(26,40),b=newB(0,0,w,d,h+6,'tower',fz);
  const wall=rp([0x9aa3ab,0xc9ccd0,0x7f8a93,0xb9c3c9,0xd6d0c4,0x8fa7a8,0xa89f92]),glass=rp(GLASS),glassL=shade(glass,1.25),frame=shade(wall,.75),stone=rp([0x5b5f66,0x6e6a63,0x4a4e55,0x7a7068]);
  const sb=h>=32&&rng()<.7?h-ri(6,9):999,top=h-1;
  const lit=(f,wi,s)=>hash(f*7+b.id*13,wi*5+s*29,b.id)<.12;
  for(let y=0;y<h;y++){
    const ins=y<4?0:y>=sb?2:1;
    if(y===0)ring(b,0,0,()=>stone);
    else if(y<4)ring(b,0,y,(x,z,u,cor,side)=>{if(y===3||cor||u%3===0)return stone;if(side===0&&Math.abs(x-(w>>1))<=1)return 0x2a2f35;return y===2?glassL:glass});
    else{const fl=Math.floor((y-4)/3),fy=(y-4)%3;
      ring(b,ins,y,(x,z,u,cor,side)=>{if(cor)return wall;if(fy===0)return frame;if(u%3===0)return wall;return lit(fl,Math.floor(u/3),side)?LIT:fy===2?glassL:glass})}
    if(y===top||(y>=4&&(y-4)%6===0)||y===3)fillB(b,ins+1,w-2-ins,y,y,ins+1,d-2-ins,y===top?0x5b6068:INNER);
  }
  // Gesims über dem Erdgeschoss, Eingang vorne dunkel
  ring(b,0,4,(x,z,u,cor,side)=>side===0&&Math.abs(x-(w>>1))<=2?0x2f3338:stone);
  // Lisenen
  for(let y=5;y<Math.min(h-1,sb);y++)ring(b,0,y,(x,z,u,cor)=>cor||u%6===1?shade(wall,1.07):-1);
  // Terrasse am Rücksprung
  if(sb<h){ring(b,1,sb,()=>shade(wall,.7));ring(b,1,sb+1,(x,z,u)=>u%2?0xe0e4e7:0x8a8f94)}
  const ti=sb<h?2:1;
  ring(b,ti-1,top,()=>shade(wall,.6));
  ring(b,ti,h,()=>shade(wall,.55));
  // Dachaufbauten
  const a0=ti+1,a1=w-2-ti,c0=ti+1,c1=d-2-ti;
  const ex=ri(a0,Math.max(a0,a1-3)),ez=ri(c0,Math.max(c0,c1-3));
  fillB(b,ex,ex+2,h,h+2,ez,ez+2,0x9aa0a6);fillB(b,ex,ex+2,h+3,h+3,ez,ez+2,0x6a6f75);put(b,ex+1,h,ez,0x3a3e43);put(b,ex+1,h+1,ez,0x3a3e43);
  for(let i=ri(2,4);i>0;i--){const x=ri(a0,a1-1),z=ri(c0,c1);put(b,x,h,z,0xc0c4c8);put(b,x+1,h,z,0xc0c4c8);if(rng()<.6)put(b,x,h+1,z,0x5a5f66)}
  if(rng()<.5){const z=ri(c0,c1);for(let x=a0;x<=a1;x++){if(x>=ex&&x<=ex+2)continue;put(b,x,h,z,x%3?0x2a3d6e:0x9aa4b0)}}
  if(rng()<.45){const x=ri(a0,a1-1),z=ri(c0,c1-1);fillB(b,x,x+1,h,h+2,z,z+1,(xx,yy)=>yy===h+1?0x5a3d24:0x8a6a42)}
  if(h>30){const cx=w>>1,cz=d>>1;for(let y=h;y<h+6;y++)put(b,cx,y,cz,y===h+5?0xff3030:0x777b80)}
}
/* Kleinteile */
const AF=[0xc8281e,0x2c7cf0,0xf1f1ee,0x2a2f35,0xffb300,0x2f9e55,0x8a8f94,0xd9702a];
function auto_(x,z,ry,sd){const F=drehForm(x,z,ry);if(F)FORM=F;const f=AF[sd%AF.length],b=new Bld(x,z,F?0:ry,undefined,[-2,1,0,3,-4,4]),van=sd%5===0;b.zaun=true;b.box(-2,1,1,1,-4,4,M.EISEN,(X,y,Z)=>Z===-4?0xfff2c0:Z===4?0xd01810:f,1);b.box(-2,1,2,2,van?-4:-2,van?4:3,M.EISEN,(X,y,Z)=>X===-2||X===1||Z===(van?-4:-2)||Z===(van?4:3)?0x2f4a5e:f,2);b.box(-2,1,3,3,van?-4:-1,van?4:2,M.EISEN,f,2);for(const Z of[-3,3])b.box(-2,1,0,0,Z,Z,M.EISEN,0x1a1a1c,1);b.bau({cl:[4,2,3],mix:{1:'w',2:'w'},hpa:.5,gr:1});b.art='auto';b.expl={q:.42,n:1,r:4.2};return b}
function lampe_(x,z,ry){const F=drehForm(x,z,ry);if(F)FORM=F;const b=new Bld(x,z,F?0:ry,undefined,[-3,3,-1,11,0,0]);b.zaun=true;b.box(0,0,-1,10,0,0,M.EISEN,0x4a4f56,1);b.box(-2,0,11,11,0,0,M.EISEN,0x4a4f56,1);b.set(-3,11,0,M.NEON,0xffe0a0,2);b.set(-2,10,0,M.NEON,0xffe0a0,2);b.bau({cl:[4,6,1],hpa:.3})}
function baum_(x,z,sd){const h=6+sd%4,b=new Bld(x,z,0,undefined,[-5,4,-2,h+8,-5,4]),g=[0x5f9a3c,0x6fa846,0x4f8a34,0x7ab04c];b.zaun=true;b.box(-1,0,-2,h+1,-1,0,M.HOLZ,0x6b4a2b,1);b.box(-5,4,h-1,h+7,-5,4,M.TUCH,(X,y,Z)=>g[Math.floor(hash(X,y+sd,Z)*4)],2,(X,y,Z)=>Math.hypot(X+.5,(y-h-3)*1.05,Z+.5)<4.7-hash(X>>1,y>>1,Z>>1)*1.2);b.bau({cl:[4,4,4],hpa:.35})}
function deko(d){d.k==='auto'?auto_(d.x,d.z,d.ry,d.sd):d.k==='lampe'?lampe_(d.x,d.z,d.ry+Math.PI/2):baum_(d.x,d.z,d.sd)}
/* Platz in der Mitte: Brunnen, Bänke und der Rufturm */
function platz(x,z){brunnen(x-6,z-5);for(let q=0;q<4;q++){const w=q/4*TAU+.8;baum_(x+Math.sin(w)*11.5,z+Math.cos(w)*11.5,q*7)}}
/* Zug auf seinem Gleis am Stadtrand */
function zug(x,z,ry,n=4){const F0={x,z,w:ry};HPHI=F0;try{for(let q=0;q<n;q++){const Z=z+(q-(n-1)/2)*10.5,b=new Bld(x,Z,0,undefined,[-3,2,-1,7,-10,9]);b.zaun=false;const lok=q===0,f=lok?0xc8281e:[0x2c7cf0,0xf1efe6,0x5a6a3a][q%3];b.box(-3,2,1,6,-9,8,M.EISEN,(X,y,Zz)=>y===1?0x3a3e43:y===4&&(Zz+20)%4<2&&(X===-3||X===2)?0x5fa6cf:lok&&Zz<-7&&y>3?0x5fa6cf:y===6?0x8a8f94:f,1,(X,y,Zz)=>X===-3||X===2||Zz===-9||Zz===8||y===1||y===6);b.box(-3,2,0,0,-8,-6,M.EISEN,0x1a1a1c,2);b.box(-3,2,0,0,5,7,M.EISEN,0x1a1a1c,2);b.bau({cl:[3,3,5],mix:{1:'w'},hpa:.8,gr:1});b.art='zug'}
  const g=new Bld(x,z,0,undefined,[-4,3,-1,-1,-n*12,n*12]);g.zaun=true;g.box(-4,3,-1,-1,-n*12,n*12,M.STEIN,(X,y,Z)=>X===-3||X===2?0x8a8f94:Z%3===0?0x5a3d26:0x8f8878,1);g.bau({cl:[8,1,8]})}finally{HPHI=null}}
/* ---------- Anlagen rund um die Stadt ---------- */
const RES=new Proxy({},{get:(o,k)=>({n:k})});const addProp=()=>{},W2C=x=>Math.floor(x/S),noiseA=noise;
const CC_=0;let SPB=[],ZONES=[];
const cc=(...a)=>(x,y,z)=>a[Math.floor(hash(x,y,z)*a.length)];
const CB=cc(0x9a9c98,0x8f918d,0xa5a7a2,0x959793),CBD=cc(0x7a7c79,0x70726f,0x828481),OLV=cc(0x6b7350,0x626a48,0x747c58),CAMO=(x,y,z)=>{const n=noise(x+40,y,z+9,3.4);return n<.38?0x4e5a38:n<.6?0x7a7a4e:n<.75?0x5c4a34:0x8b8a5c};
const STL=cc(0x7d8792,0x747e89,0x87919c),WOD=(x,y,z)=>[0xa87a48,0x9a6a3a,0xb48a56,0x8f6236][Math.floor(hash(x>>2,y,z>>2)*4)];
const haz=(x,y,z)=>((x+y+z)>>1)%2?0xffc400:0x1c1c1e;
function zB(Z,x,z,w,d,h,kind,sp,y0){const b=newB(Z.x0+x,Z.z0+z,w,d,h,kind);sp=sp||{};b.y0=y0||0;b.sp=Object.assign({z:Z,arm:0,res:RES.norm,acc:0,tx:0,frz:0},sp);b.sp.armMax=b.sp.arm;b.lastBy='me';if(!sp.out)Z.b.push(b);SPB.push(b);return b}
function wal(b,x0,x1,y0,y1,z0,z1,c){for(let y=y0;y<=y1;y++){for(let x=x0;x<=x1;x++){const f=q=>{const k=typeof c==='function'?c(x,y,q):c;if(k>=0)put(b,x,y,q,k)};f(z0);f(z1)}for(let z=z0+1;z<z1;z++){const f=q=>{const k=typeof c==='function'?c(q,y,z):c;if(k>=0)put(b,q,y,z,k)};f(x0);f(x1)}}}
function cyl(b,cx,cz,r,y0,y1,c,ri0){for(let y=y0;y<=y1;y++)for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++)for(let z=Math.floor(cz-r);z<=Math.ceil(cz+r);z++){const q=Math.hypot(x-cx,z-cz);if(q<=r&&q>(ri0===undefined?-1:ri0))put(b,x,y,z,typeof c==='function'?c(x,y,z):c)}}
// Wachturm auf vier Beinen
function wTurm(Z,x,z,sp){const b=zB(Z,x,z,10,10,25,'spez',Object.assign({arm:26,res:RES.stahl},sp));
  for(const[a,c]of[[1,1],[8,1],[1,8],[8,8]])fillB(b,a,a,0,14,c,c,0x5a6048);for(let y=2;y<14;y+=4){for(let i=2;i<8;i++){put(b,i,y+(i>>1),1,0x4c523c);put(b,i,y+(i>>1),8,0x4c523c);put(b,1,y+(i>>1),i,0x4c523c);put(b,8,y+(i>>1),i,0x4c523c)}}
  for(let y=0;y<=14;y++)put(b,5,y,5,y%2?0x8a8f94:0x6a6f74);fillB(b,0,9,14,14,0,9,OLV);wal(b,0,9,15,16,0,9,CAMO);for(const[a,c]of[[0,0],[9,0],[0,9],[9,9]])fillB(b,a,a,17,19,c,c,0x5a6048);
  for(let k=0;k<4;k++)fillB(b,k,9-k,20+k,20+k,k,9-k,k===3?0x3a4030:OLV);fillB(b,4,5,16,17,0,0,0xfff2b8);return b}
// Kistenstapel mit Munition
function amKiste(Z,x,z,q){const b=zB(Z,x,z,8,6,5,'spez',{res:RES.blech,expl:1,thr:9,q:q||.55});for(let i=0;i<2;i++)for(let l=0;l<2;l++){if(l&&hash(x,z,i)<.35)continue;fillB(b,i*4,i*4+3,l*2,l*2+1,0,5,(a,y,c)=>c===0||c===5?0x3f4a2c:a%4===1&&y===l*2+1?0xffc400:0x5a6a3a)}return b}
function zaun(Z,x0,x1,z0,z1,gate){const f=pb=>{const p=0x7a8086,m=0xa8b0b6;pb.box(-4,-4,0,8,0,0,p);for(let x=-3;x<4;x++)for(let y=1;y<8;y++)if((x+y)%3===0)pb.put(x,y,0,m);pb.box(-4,3,8,8,0,0,m);pb.put(-4,9,0,0x5a5f66);return{r:.9,hw:.12,h:2.2,crush:true}};
  for(let t=x0;t<x1;t+=4)for(const z of[z0,z1])if(!gate(t+2,z))addProp('zaun',Z.x0+t+2,Z.z0+z,0,f,{sc:.25,mr:0});for(let t=z0;t<z1;t+=4)for(const x of[x0,x1])if(!gate(x,t+2))addProp('zaun',Z.x0+x,Z.z0+t+2,Math.PI/2,f,{sc:.25,mr:0})}
const mal=(Z,C,x0,x1,z0,z1,c)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const a=Z.x0+x,b=Z.z0+z;if(a<0||b<0||a>=N||b>=N)continue;const k=typeof c==='function'?c(x,z,hash(a,b,7)):c;if(k>=0)C[a*N+b]=k}};
const mBet=(x,z,h)=>x%12===0||z%12===0?0x8d8b84:h<.5?0xaaa89f:0xa29f96,mKies=(x,z,h)=>h<.3?0xa39b8a:h<.7?0x958d7c:0xb0a896,mAsp=(x,z,h)=>h<.33?0x4b4f55:h<.66?0x474b51:0x50545a,mErde=(x,z,h)=>h<.3?0x8a6f4c:h<.7?0x7d6442:0x967a55,mWeg=(x,z,h)=>h<.5?0xa08a66:0x8f7a58;


const SPZ=[
 {id:'fort',name:'Fort Stahlfaust',x:-20,z:-100,w:90,d:80,ent:[84,-60],weak:['erde','eis'],need:.5,txt:'Militärbasis mit Betonmauer und Wachtürmen. Schickt Nachschub, solange das Kommandohaus steht.',
  gar:['tank','hovt','jeep','heli'],
  build(Z){const mu={arm:46,res:RES.beton},W=(x,z,w,d)=>{const b=zB(Z,x,z,w,d,11,'mauer',mu);fillB(b,0,w-1,0,8,0,d-1,(a,y,c)=>y===0?0x6f716d:y===7?0x7f817d:CB(a,y,c));for(let i=0;i<Math.max(w,d);i++)if(i%4<2)fillB(b,w>d?i:0,w>d?i:w-1,9,9,w>d?0:i,w>d?d-1:i,CB);for(let i=1;i<Math.max(w,d);i+=5)put(b,w>d?i:(w>>1),10,w>d?(d>>1):i,0x5a5f66)};
   for(let i=0;i<5;i++){W(14+i*31,4,28,3);W(14+i*31,153,28,3)}for(let i=0;i<4;i++)W(4,14+i*34,3,31);for(const z of[14,45,99,125])W(173,z,3,z===45?24:z===99?23:z===14?28:22);
   for(const[x,z]of[[3,3],[167,3],[3,147],[167,147]])wTurm(Z,x,z);
   for(const z of[70,88]){const b=zB(Z,170,z,9,9,20,'spez',{arm:50,res:RES.beton});wal(b,0,8,0,15,0,8,(x,y)=>y>=13?haz(x,y,0):y===8?0x2a2f35:CB(x,y,z));fillB(b,0,8,16,16,0,8,CBD);wal(b,0,8,17,17,0,8,CB)}
   {const b=Z.hq=zB(Z,70,18,38,26,26,'spez',{arm:150,res:RES.beton});wal(b,0,37,0,13,0,25,(x,y,q)=>(y===5||y===11)&&(x+q)%5<3?0x2f4a5a:y===7?0x5e6660:CB(x,y,q));wal(b,1,36,0,12,1,24,CBD);fillB(b,1,36,7,7,1,24,CBD);fillB(b,0,37,14,14,0,25,CBD);wal(b,0,37,15,15,0,25,CB);fillB(b,17,20,0,4,25,25,0x3a4030);wal(b,12,25,15,19,8,17,(x,y)=>y===17?0x5fa6cf:OLV(x,y,1));fillB(b,12,25,20,20,8,17,CBD);fillB(b,30,30,15,25,4,4,0xc9ccd0);fillB(b,31,35,22,24,4,4,(x,y)=>y===23?0xffffff:0xc8281e)}
   for(const z of[60,82,104]){const b=zB(Z,16,z,44,15,18,'spez',{res:RES.holz,fire:.8});wal(b,0,43,0,7,0,14,(x,y,q)=>y>=3&&y<=5&&x%7>2&&x%7<6&&(q===0||q===14)?0x7fb4d4:x===43&&q>5&&q<9&&y<6?0x3a4030:OLV(x,y,q));fillB(b,1,42,0,0,1,13,0x6a5a42);gable(b,7,0,43,0,14,0x4a5236,0x626a48,0x3a4030)}
   {const b=zB(Z,74,56,36,42,20,'spez',{arm:30,res:RES.stahl});for(let x=0;x<36;x++){const y=Math.round(Math.sqrt(Math.max(0,1-((x-17.5)/18)**2))*17);const yp=Math.round(Math.sqrt(Math.max(0,1-((Math.abs(x-17.5)+1)/18)**2))*17)||0;for(let z=0;z<42;z++)for(let q=Math.min(y,yp);q<=y;q++)put(b,x,q,z,z%7===0?0x5a6048:CAMO(x,q,z));for(let q=0;q<=y;q++)put(b,x,q,0,q%4===3?0x5a6048:OLV(x,q,0))}for(let x=0;x<36;x+=35)fillB(b,x,x,0,5,0,41,CAMO)}
   {const b=zB(Z,122,20,14,14,30,'spez',{arm:30,res:RES.stahl});wal(b,3,10,0,14,3,10,CB);fillB(b,3,10,15,15,3,10,CBD);fillB(b,6,7,16,18,6,7,0x5a5f66);for(let x=0;x<14;x++)for(let y=0;y<11;y++){const q=Math.hypot(x-6.5,y-5);if(q<6.6)put(b,x,18+y,Math.round(8-q*q*.09),q>5.6?0xc8281e:(x+y)%3?0xe8e6df:0xcfd4d8)}fillB(b,6,7,23,23,2,7,0x5a5f66)}
   for(const[x,z]of[[122,48],[134,48],[122,58]])amKiste(Z,x,z,.6);
   for(const[x,z,c]of[[120,112,0x2c7cf0],[120,124,0xc8482e],[140,112,0x5a6a3a],[140,124,0xffb300]]){const b=zB(Z,x,z,16,7,7,'spez',{res:RES.blech});wal(b,0,15,0,5,0,6,(a,y,q)=>a%2?c:shade(c,.86));fillB(b,0,15,6,6,0,6,shade(c,.8))}},
  mal(Z,C){mal(Z,C,2,177,2,157,mBet);mal(Z,C,110,172,72,96,mAsp);mal(Z,C,176,304,79,87,mAsp);mal(Z,C,140,166,16,42,(x,z)=>{const q=Math.hypot(x-153,z-29);return q<11&&(q>9.6||(Math.abs(Math.abs(x-153)-4)<1&&Math.abs(z-29)<6)||(Math.abs(z-29)<1&&Math.abs(x-153)<4))?0xf1efe6:mAsp(x,z,hash(x,z,7))})},weg:[180,76,304,90]},
 {id:'bunker',name:'Panzerbunker',x:22,z:88,w:40,d:42,ent:[42,133],weak:['eis','erde'],need:.45,txt:'Meterdicker Beton direkt vor der Stadt. Erst einfrieren, dann draufhauen.',
  gar:['tank'],
  build(Z){const b=zB(Z,16,20,46,38,16,'bunker',{arm:430,res:RES.beton});for(let x=0;x<46;x++)for(let z=0;z<38;z++)for(let y=0;y<15;y++){const f=(t,r)=>((x-22.5)/(22.8-t))**4+((z-18.5)/(18.8-t))**4+(y/(14.6-t))**2.4<=1;if(!f(0)||f(3.2))continue;const sl=y>=6&&y<=7&&(x%9>2&&x%9<8)&&(z<9||z>28);put(b,x,y,z,sl?0x141618:CAMO(x,y,z))}
   fillB(b,19,26,0,7,36,37,(x,y)=>x===19||x===26||y===7?0xffc400:0x4a5058);fillB(b,22,23,14,15,18,19,0x3a3e43);
   for(const[x,z]of[[8,8],[20,6],[34,8],[48,6],[62,8],[8,66],[22,70],[52,70],[66,66],[70,24],[70,42],[4,26],[4,44]]){const h=zB(Z,x,z,5,5,5,'spez',{arm:14,res:RES.stahl,out:1});for(let i=0;i<5;i++){put(h,i,i,2,0x6a4a3a);put(h,4-i,i,2,0x5a3e30);put(h,2,i,i,0x6a4a3a);put(h,2,i,4-i,0x5a3e30)}}},
  mal(Z,C){mal(Z,C,2,77,2,81,(x,z,h)=>noise(x,3,z,7)<.5?mErde(x,z,h):-1);mal(Z,C,33,45,58,96,mWeg)}},
 {id:'umspann',name:'Umspannwerk',x:224,z:88,w:38,d:40,ent:[243,132],weak:['sturm','wasser'],need:.5,txt:'Ein Blitz reicht: Die Überlastung springt von Trafo zu Trafo.',
  build(Z){Z.tr=[];for(let i=0;i<3;i++)for(let j=0;j<2;j++){const b=zB(Z,10+i*20,14+j*22,11,9,13,'spez',{res:RES.blech,trafo:1,expl:1,thr:26,q:.7});fillB(b,1,9,1,6,1,7,(x,y,z)=>x%2&&(z===1||z===7)?0x5e6a70:0x7d8a90);fillB(b,0,10,0,0,0,8,0x8f918d);fillB(b,2,8,7,7,2,6,0x6d7277);for(const x of[2,5,8])fillB(b,x,x,8,11,4,4,(a,y)=>y%2?0x8a4a2a:0xd8d2c4),put(b,x,12,4,0xc9ccd0);Z.tr.push(b)}
   for(const z of[4,58]){const b=zB(Z,6,z,60,3,24,'spez',{arm:10,res:RES.stahl,trafo:1});for(const x of[0,28,57]){for(let y=0;y<22;y++){put(b,x,y,0,0x9aa2a8);put(b,x+2,y,2,0x9aa2a8);put(b,x+(y>>1)%3,y,1,0x828a90)}}fillB(b,0,59,20,20,1,1,0x9aa2a8);fillB(b,0,59,22,22,1,1,0x828a90);for(let x=1;x<59;x+=2)put(b,x,21,1,0x828a90);for(let x=6;x<58;x+=8)fillB(b,x,x,17,19,1,1,0x8a4a2a)}
   const b=zB(Z,54,66,16,9,9,'spez',{});wal(b,0,15,0,6,0,8,(x,y,z)=>y>2&&y<5&&x%5>1&&x%5<4?0x4f8fc0:x===0&&z>2&&z<6&&y<5?0x5a5f66:0xd9d2c0);fillB(b,0,15,7,7,0,8,0x5a5f66)},
  mal(Z,C){mal(Z,C,2,73,2,77,mKies);mal(Z,C,32,42,76,104,mWeg)},props(Z){zaun(Z,2,74,2,78,(x,z)=>z===78&&x>30&&x<44)}},
 {id:'tank',name:'Tanklager',x:224,z:150,w:42,d:44,ent:[245,147],weak:['feuer','sturm'],need:.6,txt:'Randvoll mit Sprit. Ein Funken, und die Tanks gehen nacheinander hoch.',
  build(Z){const T=(x,z,r,h,c)=>{const w=r*2+1,b=zB(Z,x,z,w,w,h+4,'spez',{res:RES.blech,expl:1,thr:10,q:r>9?1.35:1,fire:0});cyl(b,r,r,r+.3,0,h,(a,y)=>y===h||y===0?0xb9c0c6:y>h*.55&&y<h*.75?c:0xeef0f0,r-.9);cyl(b,r,r,r+.3,h+1,h+1,0xd6dade);cyl(b,r,r,r*.6,h+2,h+2,0xc4cace);for(let y=0;y<=h+2;y++)put(b,r*2,y,r,y%2?0x5a5f66:0x8a8f94);return b};
   T(8,10,11,17,0xc8281e);T(8,40,11,17,0xf0a020);T(40,8,11,17,0xc8281e);T(44,46,8,14,0x2c7cf0);T(64,46,6,20,0xf0a020);T(12,68,7,12,0x2c7cf0);
   const b=zB(Z,40,34,34,8,6,'spez',{res:RES.blech,expl:1,thr:12,q:.6});for(const z of[1,4,6])fillB(b,0,33,2,2,z,z,z===4?0xffc400:0xaab2b8);for(let x=2;x<34;x+=8)fillB(b,x,x,0,1,1,6,0x6d7277);wal(b,12,20,0,5,0,7,0xc8482e);
   const p=zB(Z,40,68,30,12,13,'spez',{res:RES.blech,expl:1,thr:12,q:.8});for(const x of[1,28])for(const z of[1,10])fillB(p,x,x,0,8,z,z,0xe8e6df);fillB(p,0,29,9,10,0,11,(x,y,z)=>x===0||x===29||z===0||z===11?0xc8281e:0xf1efe6);for(const x of[9,19])fillB(p,x,x+1,0,4,4,7,(a,y)=>y===3?0x2a2f35:0xc8281e)},
  mal(Z,C){mal(Z,C,2,81,2,85,mBet);mal(Z,C,2,81,64,85,mAsp);mal(Z,C,34,46,-10,6,mWeg)},props(Z){zaun(Z,2,82,2,86,(x,z)=>z===2&&x>32&&x<48)}},
 {id:'saege',name:'Sägewerk',x:76,z:222,w:54,d:46,ent:[132,245],weak:['feuer'],need:.6,txt:'Trockenes Holz, so weit man schaut. Das Feuer frisst sich von Stapel zu Stapel.',
  build(Z){const H={res:RES.holz,fire:1.25};{const b=zB(Z,8,8,46,28,25,'spez',H);wal(b,0,45,0,9,0,27,(x,y,z)=>x%9===0||y===9?0x6b4a2b:(z===27&&x>12&&x<30&&y<8)?-1:WOD(x,y,z));fillB(b,1,44,0,0,1,26,0x9a7a4e);gable(b,9,0,45,0,27,0x8a3a2a,0xa87a48,0x5a2a20);fillB(b,16,26,1,3,8,11,0x5a5f66);cyl(b,21,9,2.6,4,4,0xd6dade)}
   for(const[x,z]of[[60,8],[60,22],[60,36],[82,8],[82,22],[82,36],[82,50]]){const h=8+Math.floor(hash(x,z,1)*4),b=zB(Z,x,z,18,9,h,'spez',H);for(let y=0;y<h;y++)for(let a=0;a<18;a++)for(let c=0;c<9;c++){if(y%3===2){if(a%6===1)put(b,a,y,c,0x7a5230);continue}if(a>0&&a<17&&c>1&&c<7&&y>0&&y<h-1)continue;put(b,a,y,c,(c%3===2)?0xb48a56:(a===0||a===17)?0xe2c48e:0xcfa468)}}
   for(const[x,z]of[[8,48],[8,66],[40,62]]){const b=zB(Z,x,z,26,14,9,'spez',H);for(const[cy,cz]of[[1.5,1.5],[1.5,5],[1.5,8.5],[1.5,12],[4.5,3.3],[4.5,6.8],[4.5,10.3],[7.3,5],[7.3,8.5]])for(let y=0;y<9;y++)for(let c=0;c<14;c++){const q=Math.hypot(y-cy,c-cz);if(q<=1.85)for(let a=0;a<26;a++)if(q>.9||a===0||a===25)put(b,a,y,c,a===0||a===25?(q<1?0xc99a5c:0xe2c48e):hash(a>>2,y,c)<.5?0x6b4a2b:0x5a3d24)}}
   const s=zB(Z,72,66,12,12,30,'spez',H);cyl(s,5.5,5.5,5.6,6,24,(x,y)=>y%5===4?0x8a6a42:0xb48a56,4.4);for(let k=0;k<4;k++)cyl(s,5.5,5.5,5.6-k*1.4,25+k,25+k,0x8a3a2a);cyl(s,5.5,5.5,5.6,6,6,0x8a6a42);for(const[a,c]of[[2,2],[9,2],[2,9],[9,9]])fillB(s,a,a,0,6,c,c,0x5a5f66)},
  mal(Z,C){mal(Z,C,2,105,2,89,(x,z,h)=>h<.35?0xc9a878:h<.7?0xb8946a:0xa8865c);mal(Z,C,104,124,42,52,mWeg)}},
 {id:'kraft',name:'Kraftwerk in der Kuhle',x:-82,z:206,w:112,d:60,ent:[34,236],weak:['wasser','sturm'],need:.55,txt:'Liegt sechs Meter tief unter einem Stausee. Damm brechen oder selbst fluten, dann läuft die Kuhle voll.',
  // Höhe in Metern je 1-m-Feld: See links, Damm, Kuhle rechts mit Rampe
  hf(x,z){const ez=Math.min(z-3,56-z);if(ez<0||x<3||x>108)return 0;const r=v=>-Math.round(clamp(v,0,6)*2)/2;if(x<58)return r(Math.min(ez,x-3)+1);if(x<62)return r(ez+1);let d=Math.min(ez,108-x)+1;if(z>=26&&z<34)d=Math.min(d,(109-x)*.4);return r(d)},
  build(Z){{const b=Z.damm=zB(Z,117,8,7,104,16,'damm',{arm:120,res:RES.damm,out:1},-12);for(let y=0;y<15;y++){const t=y>12?3:6-Math.floor(y/4);for(let z=0;z<104;z++)for(let x=0;x<=t;x++)put(b,x,y,z,y===14?(z%2?0xffffff:0xc8281e):z%13===0?0x7f817d:CB(x,y,z))}for(let z=1;z<104;z+=4)put(b,0,15,z,0x5a5f66),put(b,3,15,z,0x5a5f66)}
   const E={res:Object.assign({},RES.norm,{def:.8,wasser:1.6,sturm:1.6,mil:.4})};
   {const b=zB(Z,132,26,48,28,24,'spez',E,-12);wal(b,0,47,0,17,0,27,(x,y,z)=>x%8===0?0x8a4a34:y>10&&y<16&&x%8>1&&x%8<7?0x5fa6cf:y===17?0x6e3a28:hash(x,y,z)<.5?0xa85a3e:0x9a5238);fillB(b,0,47,18,18,0,27,0x5a5f66);for(let x=3;x<44;x+=11)wal(b,x,x+6,19,21,4,23,(a,y)=>y===20?0x9ccbe6:0x7d8792);fillB(b,1,46,0,0,1,26,0x6d7277)}
   for(const z of[28,42]){const b=zB(Z,184,z,9,9,46,'spez',E,-12);for(let y=0;y<44;y++)cyl(b,4,4,y<10?4.3:3.4,y,y,y>38?(y%2?0xffffff:0xc8281e):0xb8b0a0,y<10?3.2:2.3);}
   Z.tr=[];for(let i=0;i<3;i++){const b=zB(Z,134+i*16,76,11,9,13,'spez',{res:RES.blech,trafo:1,expl:1,thr:26,q:.7},-12);fillB(b,1,9,1,6,1,7,(x,y,z)=>x%2&&(z===1||z===7)?0x5e6a70:0x7d8a90);fillB(b,0,10,0,0,0,8,0x8f918d);for(const x of[2,5,8])fillB(b,x,x,7,11,4,4,(a,y)=>y%2?0x8a4a2a:0xd8d2c4),put(b,x,12,4,0xffe39a);Z.tr.push(b)}
   {const b=zB(Z,132,92,30,10,8,'spez',E,-12);wal(b,0,29,0,6,0,9,(x,y,z)=>y>2&&y<5&&x%6>1&&x%6<5?0xffe39a:0xc9c2b2);fillB(b,0,29,7,7,0,9,0x5a5f66)}},
  mal(Z,C){mal(Z,C,0,223,0,119,(x,z,h)=>h<.4?0x74a948:h<.7?0x7cb24e:0x958d7c);mal(Z,C,216,226,52,68,mWeg)}},
 {id:'depot',name:'Munitionsdepot',x:318,z:42,w:56,d:52,ent:[311,68],weak:['feuer','sturm'],need:.6,txt:'Sechs volle Hallen hinter Erdwällen. Eine hoch, alle hoch.',
  gar:['jeep','spin'],
  build(Z){for(const[x,z,w,d]of[[4,4,104,7],[4,93,104,7],[101,14,7,76],[4,14,7,28],[4,62,7,28]]){const b=zB(Z,x,z,w,d,8,'spez',{res:Object.assign({},RES.beton,{def:.7,wasser:1.2}),arm:10,out:1});for(let a=0;a<w;a++)for(let c=0;c<d;c++){const e=w>d?Math.min(c,d-1-c):Math.min(a,w-1-a);for(let y=0;y<=e*2;y++)if(y>=e*2-1||c===0||a===0||c===d-1||a===w-1)put(b,a,y,c,y===e*2?(hash(a,y,c)<.5?0x6f9e45:0x7aaa4c):0x7d6442)}}
   for(let i=0;i<2;i++)for(let j=0;j<3;j++){const b=zB(Z,24+i*40,17+j*25,30,16,14,'spez',{res:RES.blech,expl:1,thr:24,q:1.25,fire:.5});wal(b,0,29,0,7,0,15,(x,y,z)=>(z===0||z===15)&&x>11&&x<18&&y<6?(x===12||x===17||y===5?0xffc400:0x3a4030):y===6?0xc8281e:x%2?0x6b7350:0x5e6646);for(let k=0;k<4;k++)fillB(b,0,29,8+k,8+k,k*2,15-k*2,(x,y,z)=>x%6===0?0x4a5236:0x5a6248);fillB(b,4,25,0,2,4,11,(x,y,z)=>x%5===4?-1:0x5a6a3a)}
   for(const[x,z]of[[55,20],[55,45],[55,70],[13,26],[13,72]])amKiste(Z,x,z);wTurm(Z,12,46)},
  mal(Z,C){mal(Z,C,8,103,8,95,mKies);mal(Z,C,-30,54,48,56,mWeg)},weg:[-34,46,4,58]},
 {id:'rakete',name:'Raketenbasis',x:212,z:-112,w:56,d:52,ent:[198,-86],weak:['feuer','erde'],need:.55,txt:'Drei Raketen auf der Rampe. Mit Feuer oder Blitz starten sie von allein, und zwar Richtung Stadt.',
  gar:['tank','jeep','dron'],
  build(Z){for(let i=0;i<3;i++){const b=zB(Z,22+i*30,20,11,11,40,'rakete',{res:Object.assign({},RES.blech,{def:.9}),expl:1,thr:8,q:1.3,rkt:1});cyl(b,5,5,3.4,3,27,(x,y)=>y===10||y===20?0x2a2f35:y>12&&y<18&&x<5?0xc8281e:0xf1efe6,2.3);cyl(b,5,5,2.4,2,2,0x5a5f66);for(let k=0;k<5;k++)cyl(b,5,5,3.2-k*.62,28+k,28+k,0xc8281e);put(b,5,33,5,0xc8281e);for(let k=0;k<5;k++)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])for(let y=1;y<7-k;y++)if(k<2)put(b,5+a*(4+k),y,5+c*(4+k),0xc8281e);for(const[a,c]of[[2,2],[8,2],[2,8],[8,8]])put(b,a,0,c,0x5a5f66),put(b,a,1,c,0x5a5f66),put(b,a,2,c,0x5a5f66),put(b,a,3,c,0x5a5f66);
     const g=zB(Z,22+i*30,33,9,6,36,'spez',{arm:16,res:RES.stahl,out:1});for(let y=0;y<34;y++){for(const[a,c]of[[1,0],[7,0],[1,5],[7,5]])put(g,a,y,c,0xd9702a);const k=y%6;put(g,1+k,y,0,0xb85a20);put(g,1+k,y,5,0xb85a20);if(y%8===7)fillB(g,1,7,y,y,0,5,0x8a8f94)}}
   {const b=zB(Z,30,62,40,20,14,'spez',{arm:120,res:RES.beton});wal(b,0,39,0,8,0,19,(x,y,z)=>z===0&&y>4&&y<7&&x>5&&x<34?0x5fa6cf:CB(x,y,z));wal(b,1,38,0,8,1,18,CBD);fillB(b,0,39,9,9,0,19,CBD);wal(b,14,25,10,11,6,14,OLV);fillB(b,14,25,12,12,6,14,0x3a4030)}
   for(const[x,z]of[[84,64],[84,76]]){const b=zB(Z,x,z,20,8,10,'spez',{res:RES.blech,expl:1,thr:12,q:.8});for(let a=0;a<20;a++)for(let y=0;y<8;y++)for(let c=0;c<8;c++){const q=Math.hypot(y-4.5,c-3.5);if(q<=3.6&&(q>2.5||a===0||a===19))put(b,a,y+1,c,a%7===3?0x2c7cf0:0xeef0f0)}for(const a of[3,16])fillB(b,a,a,0,1,1,6,0x5a5f66)}
   wTurm(Z,4,4);wTurm(Z,96,90)},
  mal(Z,C){mal(Z,C,2,109,2,101,mBet);for(let i=0;i<3;i++)mal(Z,C,14+i*30,38+i*30,12,34,(x,z)=>x===14+i*30||x===38+i*30||z===12||z===34?haz(x,0,z):0x6d6f6c);mal(Z,C,-140,4,48,57,mWeg)},weg:[-30,46,2,59],props(Z){zaun(Z,2,110,2,102,(x,z)=>x===2&&z>44&&z<62)}},
 {id:'schild',name:'Schildfestung',x:-292,z:-62,w:62,d:62,ent:[-224,-31],weak:['arkan','schatten'],need:.55,txt:'Unter dem Energieschild geht nichts kaputt. Erst die drei Generatoren außen ausschalten.',
  gar:['mech','hovt','jet'],
  build(Z){const I={arm:70,res:RES.stahl,inn:1};Z.gen=[];
   {const b=zB(Z,50,50,24,24,40,'spez',I);wal(b,0,23,0,11,0,23,(x,y,z)=>y===6&&(x+z)%4<2?0x7dffda:STL(x,y,z));fillB(b,0,23,12,12,0,23,0x4a5058);wal(b,4,19,13,25,4,19,(x,y,z)=>y===20&&(x+z)%4<2?0x7dffda:STL(x,y,z));fillB(b,4,19,26,26,4,19,0x4a5058);wal(b,8,15,27,33,8,15,(x,y,z)=>y===30?0x7dffda:0x5a6470);fillB(b,8,15,34,34,8,15,0x4a5058);fillB(b,11,12,35,39,11,12,0x7dffda)}
   for(const[x,z]of[[38,38],[76,38],[38,76],[76,76]]){const b=zB(Z,x,z,10,10,18,'spez',I);wal(b,0,9,0,12,0,9,(a,y,c)=>y===9&&(a+c)%3===0?0x7dffda:STL(a,y,c));fillB(b,0,9,13,13,0,9,0x4a5058);wal(b,0,9,14,14,0,9,STL)}
   for(const[x,z]of[[57,2],[4,96],[108,96]]){const b=zB(Z,x,z,12,12,20,'spez',{arm:55,res:RES.gen});cyl(b,5.5,5.5,5.8,0,1,0x4a5058);for(const[a,c]of[[1,1],[10,1],[1,10],[10,10]])for(let y=2;y<10;y++)put(b,a+(y>6?(a<5?1:-1):0),y,c+(y>6?(c<5?1:-1):0),0x5a6470);for(let y=2;y<18;y++){const r=y<9?1+(y-2)*.32:3.3-(y-9)*.36;cyl(b,5.5,5.5,Math.max(.8,r),y,y,(a,q,c)=>hash(a,q,c)<.3?0xd8fff4:hash(a,q,c)<.65?0x7dffda:0x3fd8b0)}Z.gen.push(b)}},
  mal(Z,C){mal(Z,C,0,123,0,123,(x,z,h)=>{const q=Math.hypot(x-62,z-62);return q<61?(Math.abs(q-44)<1.2?0x7dffda:q<44?mBet(x,z,h):mKies(x,z,h)):-1});mal(Z,C,122,290,58,66,mWeg)},weg:[120,56,284,68]},
 {id:'burg',name:'Alte Burg',x:-304,z:214,w:76,d:76,ent:[-205,252],weak:['erde'],need:.5,txt:'Dicke Mauern auf dem Berg. Feuer lacht sie aus, ein Erdbeben nicht.',
  hf(x,z){const d=Math.pow(Math.abs(x-37.5)**4+Math.abs(z-37.5)**4,.25);return Math.round(clamp((36-d)*.52,0,6)*2)/2},
  build(Z){const st=cc(0x9a9488,0x8c8678,0xa8a294,0x7f7a6e),Q={arm:36,res:RES.stein},y0=12,O1=36;const P=(x,z,w,d,h,s)=>zB(Z,O1+x,O1+z,w,d,h,'burg',s||Q,y0);
   const zin=(b,y,x1,z1)=>{for(let x=0;x<=x1;x++)for(const z of[0,z1])if(x%4<2)put(b,x,y,z,st(x,y,z));for(let z=0;z<=z1;z++)for(const x of[0,x1])if(z%4<2)put(b,x,y,z,st(x,y,z))};
   for(const[x,z]of[[0,0],[65,0],[0,65],[65,65]]){const b=P(x,z,15,15,33,Object.assign({},Q,{arm:50}));cyl(b,7,7,7.2,0,20,(a,y,c)=>y>12&&y<16&&(Math.abs(a-7)<1||Math.abs(c-7)<1)?0x1c1c1e:st(a,y,c),5.1);cyl(b,7,7,7.2,20,20,0x7a5230);for(let k=0;k<11;k++)cyl(b,7,7,7.4-k*.66,21+k,21+k,k%2?0x8a3a2a:0x7a3024,k<9?5.4-k*.66:-1);put(b,7,32,7,0xffd23a)}
   for(const z of[1,75]){if(z===1){const b=P(16,z,48,4,13);fillB(b,0,47,0,10,0,3,(x,y,c)=>st(x,y,c));zin(b,11,47,3)}else for(const x of[16,48]){const b=P(x,z,16,4,13);fillB(b,0,15,0,10,0,3,(a,y,c)=>st(a,y,c));zin(b,11,15,3)}}
   for(const x of[1,75]){const b=P(x,16,4,48,13);fillB(b,0,3,0,10,0,47,(a,y,c)=>st(a,y,c));zin(b,11,3,47)}
   {const b=P(33,72,14,8,20);fillB(b,0,13,0,15,0,7,(x,y,z)=>x>3&&x<10&&y<9&&!(y===8&&(x===4||x===9))?(z===3&&(x%2||y%3===0)?0x5a3d26:-1):z>0&&z<7&&x>0&&x<13&&y<15?-1:st(x,y,z));zin(b,16,13,7)}
   {const b=P(22,20,18,18,34,Object.assign({},Q,{arm:110}));wal(b,0,17,0,28,0,17,(x,y,z)=>y%9===5&&(x===8||x===9||z===8||z===9)?0xffe39a:st(x,y,z));wal(b,1,16,0,28,1,16,st);for(const y of[9,18,28])fillB(b,1,16,y,y,1,16,0x7a5230);zin(b,29,17,17);fillB(b,8,8,29,33,8,8,0x5a3d26);fillB(b,9,12,31,33,8,8,0x3d44b8)}
   {const b=P(46,24,16,34,20,{res:RES.stein,fire:.6});wal(b,0,15,0,9,0,33,(x,y,z)=>y>3&&y<7&&z%6>2&&z%6<5&&(x===0||x===15)?0x6fa0c8:st(x,y,z));for(let k=0;k<8;k++)for(let z=0;z<34;z++){put(b,k,10+k,z,k%2?0x8a3a2a:0x7a3024);put(b,15-k,10+k,z,k%2?0x8a3a2a:0x7a3024);if(z===1||z===32)fillB(b,k+1,14-k,10+k,10+k,z,z,0xb8a88a)}}
   {const b=P(28,48,7,7,9,{res:RES.stein});cyl(b,3,3,3.3,0,2,st,2);for(const x of[0,6])fillB(b,x,x,0,6,3,3,0x6b4a2b);fillB(b,0,6,7,7,2,4,0x8a3a2a)}},
  mal(Z,C){mal(Z,C,150,310,72,80,mWeg)},weg:[152,70,304,82]},
 {id:'wind',name:'Windpark',x:322,z:112,w:62,d:112,ent:[316,140],weak:['wind','sturm'],need:.45,txt:'Fünf Windräder. Mit genug Wind überdrehen sie, bis die Flügel abfliegen.',
  build(Z){Z.rad=[];for(const[x,z]of[[20,24],[84,50],[24,100],[86,140],[26,186]]){const b=zB(Z,x,z,9,9,45,'spez',{arm:18,res:RES.beton});cyl(b,4,4,4.4,0,0,0x8f918d);for(let y=1;y<42;y++)cyl(b,4,4,y<14?2.6:y<28?2:1.5,y,y,y>33&&y<37?0xc8281e:0xeef0f0,y<14?1.5:.4);fillB(b,3,5,42,44,0,8,(a,y,c)=>c===0||c===8?0xc4cace:0xf5f5f5);Z.rad.push({b,ang:R(0,6),spd:.8,g:0,off:false,x:(b.x0+4.5-O)*S,z:(b.z0-.4-O)*S,y:21.75})}},
  mal(Z,C){for(const r of Z.rad){const x=r.b.x0-Z.x0,z=r.b.z0-Z.z0;mal(Z,C,x-5,x+13,z-5,z+13,mKies)}}}
];

const SP_ID={};for(const Z of SPZ)SP_ID[Z.id]=Z;SP_ID.altburg=SP_ID.burg;
const STOFF={beton:M.BETON,stahl:M.EISEN,stein:M.QUADER,holz:M.HOLZ,blech:M.EISEN,damm:M.BETON,gen:M.NEON,norm:M.ZIEGEL};
function* anlage(s){const id=s.anl,{x,z}=s.o;if(id==='hof'){yield*hof_(s);return}const Z=SP_ID[id],w=eck(s.i,s.j,71)*TAU;Z.x0=0;Z.z0=0;Z.b=[];SPB=[];NR=(s.i*31+s.j)*8%60000;rng=srand(s.i*77+s.j);OFFEN=[];Z.build(Z);const L=nimm();yield;const c=Math.cos(w),q=Math.sin(w);
  for(const b of L){const sp=b.sp||{},lx=(b.x0+(b.w>>1))*S-Z.w/2,lz=(b.z0+(b.d>>1))*S-Z.d/2,X=x+lx*c+lz*q,Y=z-lx*q+lz*c,big=b.w*b.d>900,B=fertig(b,X,Y,w,{m:STOFF[sp.res&&sp.res.n]??M.BETON,cl:big?[6,5,6]:b.w*b.d>300?[5,4,5]:[4,4,4],hpa:sp.arm>100?2.6:sp.arm>40?1.7:sp.arm>10?1.3:.8,art:'anlage'});if(sp.expl||sp.trafo)B.expl={q:sp.q||.7,n:2,r:5+(sp.q||.7)*4.5};if(id==='wind'&&b.kind==='spez')B.rad={h:21.5,w};yield}
  if(id==='wind')for(const b of BL)if(b.rad)fluegel(b)}
const FLUG=[];function fluegel(b){const p=new VoxPart(4400);for(let k=0;k<3;k++){const a=k/3*TAU;for(let q=2;q<26;q++){const X=Math.round(Math.sin(a)*q),Y=Math.round(Math.cos(a)*q);p.box(X-(q<14?1:0),X,Y-(q<14?1:0),Y,0,0,q>22?0xc8281e:0xf1f1ee)}}p.box(-2,1,-2,1,-1,1,0xc4cace);const g=voxGeo([{p,o:[0,0,0]}],.42,lackFarbe({})),m=new THREE.Mesh(g,WM_());m.position.set(b.x+Math.sin(b.rad.w+Math.PI)*2.9,b.y0+b.rad.h,b.z+Math.cos(b.rad.w+Math.PI)*2.9);m.rotation.order='YXZ';m.rotation.y=b.rad.w;m.castShadow=true;scene.add(m);FLUG.push({m,b,v:1})}
let wm=null;const WM_=()=>{if(!wm){wm=voxMat({r:.7});ENVM.push({m:wm,k:1})}return wm};
function* hof_(s){const{x,z}=s.o,w=eck(s.i,s.j,72)*TAU,c=Math.cos(w),q=Math.sin(w),P=(a,b)=>[x+a*c+b*q,z-a*q+b*c];rng=srand(s.i*91+s.j*7);NR=s.i*17+s.j;
  for(const[a,b,e]of[[-17,-12,.04],[15,-14,-.1]]){OFFEN=[];genBarn(0,0);fertig(nimm()[0],...P(a,b),w+e,{m:M.HOLZ,cl:[5,4,5],hpa:.8,dach:(y)=>y>9});yield}for(const[a,b]of[[-4,-16],[1,-17.5]]){OFFEN=[];genSilo(0,0);fertig(nimm()[0],...P(a,b),w,{m:M.EISEN,cl:[4,5,4]});yield}
  OFFEN=[];genHouse({x:0,z:0});fertig(nimm()[0],...P(-26,8),w+1.4,{m:M.PUTZ,cl:[4,3,4],hpa:.8,dach:(y,f)=>y>=8&&(f>>16&255)>110&&(f&255)<90});yield;
  for(const[a,b,k]of[[8,14,0],[26,10,1],[-6,22,2]]){const[X,Y]=P(a,b),F=drehForm(X,Y,w+k*.1);if(F)FORM=F;const f=[[0xe2b94e,0xd1a63c],[0x7aa653,0x5f8a3e],[0xe8cf6a,0xc99a3c]][k],g=new Bld(X,Y,F?0:w,undefined,[-15,14,0,2,-13,12]);g.zaun=true;g.box(-15,14,0,2,-13,12,M.TUCH,(q1,y,z1)=>hash(q1,y,z1)<.5?f[0]:f[1],1,(q1,y,z1)=>(z1&1)===0&&y<=1+hash(q1,5,z1)*1.6);g.bau({cl:[6,3,4],hpa:.12});yield}
  for(let k=0;k<6;k++){const[X,Y]=P(-2+k*4.2,2+(k%2)*3),b=new Bld(X,Y,0,undefined,[-2,1,0,2,-2,1]);b.zaun=true;b.box(-2,1,0,2,-2,1,M.TUCH,(q1,y)=>y&1?0xe2b94e:0xd1a63c,1);b.bau({cl:[4,4,4],hpa:.4})}auto_(...P(-10,4),w+.8,8);yield}
/* ---------- Bahnhof, Stadt ---------- */
function* bau(s){const{x,z}=s.o;platz(x,z);yield;for(const l of s.lots){lot(l);yield}for(let i=0;i<s.deko.length;i++){deko(s.deko[i]);if(i%4===3)yield}if(eck(s.i,s.j,73)<.6){let b=null,bd=0;for(let q=0;q<14;q++){const w=eck(s.i,s.j,100+q)*TAU,l=s.R+9,X=x+Math.sin(w)*l,Z=z+Math.cos(w)*l,ry=w+Math.PI/2;let m=99;for(const t of[-22,-11,0,11,22])m=Math.min(m,wegeD(s,X+Math.sin(ry)*t,Z+Math.cos(ry)*t));if(m>bd){bd=m;b=[X,Z,ry]}}if(b&&bd>5){zug(...b);yield}}}
return{bau,anlage,FLUG,auto_,baum_,lampe_,lot,kirche(x,z,ry,sd){rng=srand(sd);NR=sd;OFFEN=[];genChurch(0,0);return fertig(nimm()[0],x,z,ry,{m:M.PUTZ,cl:[4,4,4],dach:(y,f)=>(f>>16&255)>70&&(f&255)<100&&y>9})},scheune(x,z,ry,sd){rng=srand(sd);NR=sd;OFFEN=[];genBarn(0,0);return fertig(nimm()[0],x,z,ry,{m:M.HOLZ,cl:[5,4,5],hpa:.8,dach:y=>y>9})}};
})();
/* ---------- Sprit, Munition und Trafos gehen hoch, wenn genug davon abbricht ---------- */
let exT=0;function explTakt(dt){for(const f of STADT.FLUG){if(f.b.last===f.b.first||!BL.includes(f.b)){f.tot=1;continue}if(C.st[f.b.last-1]!==0){f.fall=(f.fall||0)+dt*9;f.m.position.y-=f.fall*dt;f.m.rotation.x+=dt;if(f.m.position.y<groundH(f.m.position.x,f.m.position.z)+1){f.tot=1;for(let i=0;i<14;i++)rock(f.m.position.x+R(-6,6),f.m.position.y+1,f.m.position.z+R(-6,6),R(-5,5),R(3,9),R(-5,5),R(.2,.5),0xeef0f0)}}else f.m.rotation.z+=dt*(.8+(GEW>0?2:0))}for(let i=STADT.FLUG.length-1;i>=0;i--)if(STADT.FLUG[i].tot){scene.remove(STADT.FLUG[i].m);STADT.FLUG.splice(i,1)}
  if((exT-=dt)>0)return;exT=.12;for(const b of BL){const e=b.expl;if(!e||b.last===b.first)continue;let w=0;for(let i=b.first;i<b.last;i++)if(C.st[i]!==0)w++;if(w<e.n)continue;b.expl=null;const ct=CT0,x=b.x,z=b.z,y=b.y0+1.5;later(.12+Math.random()*.25,()=>mit({team:-1,by:null,k:1,welt:1},()=>{boomFx(x,y+1,z,Math.min(1.6,.6+e.q*.7),e.q<.6);SND.boom(x,z,.7+e.q);crater(x,z,2+e.q*2,.4);scorch(x,z,e.r,.9);feuerOrt(x,y,z,5,e.q);hit(new V3(x,y,z),e.r,150+e.q*170,70+e.q*70,{toss:9,sh:.5})}))}}
