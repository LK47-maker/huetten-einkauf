/* ========== Autos in den Städten: Karosserien und Räder aus dem Artefakt „Voxel-Panzer“ ==========
   Die Bauanleitungen (Abschnitt „Originale“) sind unverändert übernommen, nur ohne Gesichter. Hier stehen die ganz normalen Fahrzeuge:
   Kleinwagen, Kombi, Taxi, Polizei, Krankenwagen, Feuerwehr, Bus, Lieferwagen, SUV, Pickup und ein paar schöne für die Allee.
   Was man sieht, ist ein fertiges Netz je Art und Farbe. Getroffen wird weiter ein unsichtbares Bauwerk aus Bruchstücken, darum gehen sie wie vorher hoch
   und sind auf allen Geräten gleich kaputt. Danach steht da ein ausgebranntes Wrack. */
const WAGEN=(()=>{
const Teil=VoxPart,hash=hsh;
class VoxPart_ extends Teil{eye(x,y,z,k,alt){const v=this.m.get(x+','+y+','+z);if(v)v.k=alt||'base'}}
const CIVIL={mint:['#7fd6b4','#3f9a7a','#b6f0d8'],rot:['#d8352a','#8e1f18','#ff6a5a'],gelb:['#f4c21f','#b8860b','#ffe36e'],blau:['#3d7fe0','#244f99','#79abff'],orange:['#ff8a1f','#b85a0a','#ffb766'],weiss:['#eef1f3','#a9b2b9','#ffffff'],schwarz:['#2c2f35','#16181c','#4c525b'],silber:['#b4bdc6','#6f7a85','#dde4ea'],tuerkis:['#17b3c4','#0b6f7b','#6fe3ee'],gruen:['#3f8f45','#255c2b','#74c47a'],sand:['#cdb283','#8f7850','#ead8b4'],bronze:['#a8602f','#6b3a1a','#d18f5c'],wein:['#8c2138','#561122','#c04a64'],elfen:['#ecdfb8','#a99a6c','#fbf4dc']};
const FIXED={track:'#2a2a2d',trackL:'#4d4d52',wheel:'#3b3b3e',hub:'#70757a',metal:'#5c6267',black:'#141414',white:'#f5f5f5',wood:'#8a6a42',glass:'#7fb8dc',tail:'#ff3b30',chrome:'#d3dade',carbon:'#23262b',seat:'#b5302a',leder:'#a8683a',amber:'#ffae2b',blueL:'#2f7bff',bluS:'#1f56c4',redS:'#d42a22',gold:'#d9a93a',flam1:'#ffd23a',flam2:'#ff7a1f',tan:'#c7a878',led:'#dff3ff',neon:'#c8ff3a',feder:'#ffcf2e'};
/* ---------- Originale ---------- */
function carWheel(pid,r,hw=1,rim='chrome',knob=0){const w=new VoxPart_(pid),M=Math.floor(r+.45),n=knob?Math.round(r*2.2):6;
  for(let x=-hw;x<=hw;x++)for(let y=-M;y<=M;y++)for(let z=-M;z<=M;z++){const q=Math.hypot(y,z);if(q>r+.45)continue;let k;const an=Math.floor((Math.atan2(y,z)+Math.PI)/(Math.PI/n))&1;
    if(knob&&q>r-.35&&!an&&Math.abs(x)!==0)continue;
    if(q>r-1.05)k=an?'track':'trackL';
    else if(Math.abs(x)<hw)k='wheel';
    else k=q<1.2?'hub':q<r*(knob?.62:1)-(knob?.2:1.6)?rim:'wheel';
    w.put(x,y,z,k)}
  return w}
const arches=(h,zs,yc,r,xin)=>h.carve((x,y,z)=>Math.abs(x)>=xin&&zs.some(zc=>Math.hypot(y-yc,z-zc)<=r));
function buildMini(){
  const h=new VoxPart_(51),zs=[7,-7];
  h.box(-5,5,2,3,-11,11,'dark');
  h.box(-6,6,4,8,-12,12,'base',(x,y,z)=>!(Math.abs(x)===6&&Math.abs(z)===12)&&!(y===8&&Math.abs(z)===12));
  for(let y=9;y<=14;y++){const zb=Math.round(-9+(y-9)*.6),zf=Math.round(5-(y-9)*.9),xm=y>=13?4:5;
    h.box(-xm,xm,y,y,zb,zf,(x,yy,z)=>{if(y===14)return 'white';const ax=Math.abs(x),ez=z===zf||z===zb;if(ax===xm)return ez||z===-2?'base':'glass';return ez?'glass':'dark'})}
  arches(h,zs,3,4.4,3);
  for(const s of[1,-1]){
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)h.eye(s*(2+i),6+j,12,'x','lamp');
    for(let z=-11;z<=11;z++)h.paint(s*6,8,z,'light');
    for(let y=4;y<=8;y++)h.paint(s*6,y,-1,'dark');
    h.paint(s*6,7,-3,'chrome');
    for(let xa=4;xa<=5;xa++)for(let y=6;y<=7;y++)h.paint(s*xa,y,-12,'tail');
    h.put(s*6,10,3,'base');
  }
  h.box(-1,1,5,6,12,12,'black');
  h.box(-6,6,4,4,13,13,'chrome');h.box(-6,6,4,4,-13,-13,'chrome');
  h.box(-2,2,5,5,-12,-12,'white');
  h.put(4,3,-13,'chrome');
  return {hull:h,zs,exh:[[4,3,-14]]};
}
function buildSport(){
  const h=new VoxPart_(61),zs=[11,-11],top=z=>z>=15?5:z>=11?6:7;
  h.box(-6,6,2,2,-16,16,'dark');
  h.box(-7,7,3,7,-17,17,'base',(x,y,z)=>y<=top(z)&&!(Math.abs(x)===7&&(z>=16||z===-17)));
  arches(h,zs,4,4.7,4);
  for(const zc of zs)for(let y=4;y<=10;y++)for(let z=zc-6;z<=zc+6;z++){const q=Math.hypot(y-4,z-zc);if(q>4.7&&q<=5.8)for(let xa=4;xa<=7;xa++)for(const s of[1,-1])h.put(s*xa,y,z,'base')}
  for(let z=-17;z<=17;z++)for(const x of[-2,-1,1,2])h.paint(x,top(z),z,'white');
  for(let y=8;y<=11;y++){const zf=Math.round(3-(y-8)*1.6),zb=Math.round(-10+(y-8)*1.4),xm=y>=10?4:5;
    h.box(-xm,xm,y,y,zb,zf,(x,yy,z)=>{const ax=Math.abs(x);if(y===11)return ax===1||ax===2?'white':'base';const ez=z===zf||z===zb;if(ax===xm)return ez?'base':'glass';return ez?'glass':'dark'})}
  h.box(-7,7,10,10,-17,-14,'base');
  for(const s of[1,-1]){
    for(let z=-14;z<=14;z++)h.paint(s*7,3,z,'dark');
    h.box(s*7,s*7,5,6,-5,-3,'black');
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)h.eye(s*(3+i),4+j,17,'x','lamp');
    for(let xa=3;xa<=6;xa++)for(let y=5;y<=6;y++)h.paint(s*xa,y,-17,'tail');
    h.box(s*4,s*4,8,9,-16,-16,'black');
    h.box(s*7,s*7,9,10,-17,-14,'dark');
    h.put(s*2,4,-18,'chrome');h.put(s*3,4,-18,'chrome');
    h.put(s*6,8,2,'base');
  }
  h.box(-2,2,3,4,17,17,'black');
  h.box(-6,6,2,2,18,18,'dark');
  h.box(-5,5,3,3,-17,-17,'black');
  return {hull:h,zs,exh:[[2.5,4,-19],[-2.5,4,-19]]};
}
function buildBus(){
  const h=new VoxPart_(71),zs=[19,-18];
  h.box(-8,8,3,21,-30,30,'base',(x,y,z)=>{const ax=Math.abs(x),az=Math.abs(z);return !(ax===8&&az===30)&&!(y===21&&(ax===8||az===30))});
  h.box(-7,7,2,2,-28,28,'dark');
  arches(h,zs,4,5.4,5);
  for(const s of[1,-1]){
    for(let z=-29;z<=29;z++){
      for(const y of[3,4])h.paint(s*8,y,z,'dark');
      for(const y of[9,10])h.paint(s*8,y,z,'white');
      for(let y=12;y<=18;y++)h.paint(s*8,y,z,(z%6===0||y===12||y===18)?'base':'glass');
    }
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)h.eye(s*(4+i),6+j,30,'x','lamp');
    for(let xa=6;xa<=7;xa++)for(let y=6;y<=8;y++)h.paint(s*xa,y,-30,'tail');
    const xo=s*9,xm=s*10;h.box(Math.min(xo,xm),Math.max(xo,xm),17,17,29,29,'black');h.box(xm,xm,13,16,30,30,'black');
  }
  for(let x=-7;x<=7;x++){
    for(let y=10;y<=17;y++)h.paint(x,y,30,Math.abs(x)===7?'base':'glass');
    h.paint(x,19,30,Math.abs(x)<=5?((x&1)?'black':'lamp'):'base');
    if(Math.abs(x)<=6)for(let y=13;y<=17;y++)h.paint(x,y,-30,'glass');
  }
  for(let x=-2;x<=2;x++)for(const y of[4,5])h.paint(x,y,30,(x&1)?'black':'chrome');
  for(let x=-4;x<=4;x++)for(let y=6;y<=9;y++)h.paint(x,y,-30,(y&1)?'black':'dark');
  for(let x=-2;x<=2;x++)h.paint(x,5,-30,'white');
  for(const [z0,z1] of[[25,29],[-3,1]])for(let z=z0;z<=z1;z++)for(let y=5;y<=18;y++)h.paint(-8,y,z,(z===z0||z===z1||y===5||y===18||z===(z0+z1)/2)?'black':'glass');
  h.box(-8,8,3,4,31,31,'dark');h.box(-8,8,3,4,-31,-31,'dark');
  h.box(-5,5,22,23,-14,-4,'light');h.box(-2,2,22,22,10,13,'dark');
  h.put(5,2,-31,'black');
  return {hull:h,zs,exh:[[5,2,-32]]};
}
const itp=(p,z)=>{if(z>=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(z>=p[i][0]){const a=p[i-1],b=p[i];return b[1]+(a[1]-b[1])*(z-b[0])/(a[0]-b[0])}return p[p.length-1][1]};
const mixN=(a,b,t)=>Math.round(a+(b-a)*t);
function vFront(h,x,y){for(let z=46;z>=-46;z--){const v=h.m.get(x+','+y+','+z);if(v)return v}return null}
function vRear(h,x,y){for(let z=-46;z<=46;z++){const v=h.m.get(x+','+y+','+z);if(v)return v}return null}
function vSide(h,s,y,z){for(let x=16;x>=0;x--){const v=h.m.get(s*x+','+y+','+z);if(v)return v}return null}
function vTop(h,x,z){for(let y=34;y>=0;y--){const v=h.m.get(x+','+y+','+z);if(v)return v}return null}
const malF=(h,x0,x1,y0,y1,k)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(const s of[1,-1]){const v=vFront(h,s*x,y);if(v)v.k=typeof k==='function'?k(x,y):k}};
const malR=(h,x0,x1,y0,y1,k)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(const s of[1,-1]){const v=vRear(h,s*x,y);if(v)v.k=typeof k==='function'?k(x,y):k}};
const malS=(h,z0,z1,y0,y1,k)=>{for(let z=z0;z<=z1;z++)for(let y=y0;y<=y1;y++)for(const s of[1,-1]){const v=vSide(h,s,y,z);if(v&&Math.abs(v.x)>2){const q=typeof k==='function'?k(z,y,s):k;if(q)v.k=q}}};
const malT=(h,x0,x1,z0,z1,k)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)for(const s of[1,-1]){const v=vTop(h,s*x,z);if(v&&v.k!=='glass'){const q=typeof k==='function'?k(x,z,s):k;if(q)v.k=q}}};
function augen(h,x0,y0,alt='lamp'){for(const s of[1,-1])for(let i=0;i<3;i++)for(let j=0;j<2;j++){const v=vFront(h,s*(x0+i),y0+j);if(v){v.k=alt}}}
const sym=(h,x0,x1,y0,y1,z0,z1,k,f)=>{for(const s of[1,-1])h.box(s>0?x0:-x1,s>0?x1:-x0,y0,y1,z0,z1,k,f)};
function kabine(h,c){const n=c.y1-c.y0;
  for(let y=c.y0;y<=c.y1;y++){const t=(y-c.y0)/n,u=Math.min(1,(y+1-c.y0)/n),f=mixN(c.f0,c.f1,t),b=mixN(c.b0,c.b1,t),xm=mixN(c.x0,c.x1,t),fn=mixN(c.f0,c.f1,u),bn=mixN(c.b0,c.b1,u);
    h.box(-xm,xm,y,y,b,f,(x,q,z)=>{if(y===c.y1)return c.roof||'base';const ax=Math.abs(x),fr=z===f||z>fn,re=z===b||z<bn;
      if(ax===xm)return fr||re||(c.pil||[]).includes(z)||(c.zu&&z<c.zu)?(c.pk||'base'):'glass';return fr?'glass':re?(c.heck||'glass'):'dark'})}}
function shell(pid,o){const h=new VoxPart_(pid),T=z=>Math.round(itp(o.top,z)),cr=o.cr??2;
  for(let z=o.z0;z<=o.z1;z++){const e=Math.min(z-o.z0,o.z1-z),xm=o.w-(e<cr?cr-e:0),t=T(z);
    h.box(-xm,xm,o.y0,t,z,z,'base',(x,y)=>!(o.ch!==0&&y===t&&Math.abs(x)===xm))}
  h.box(1-o.w,o.w-1,o.y0-1,o.y0-1,o.z0+1,o.z1-1,'dark');
  if(o.zs){const yc=o.yc,r=o.ar;arches(h,o.zs,yc,r,o.w-3);
    if(o.fl!==undefined)for(const zc of o.zs)for(let y=yc;y<=yc+r+2;y++)for(let z=Math.floor(zc-r-2);z<=zc+r+2;z++){const q=Math.hypot(y-yc,z-zc);if(q>r&&q<=r+1.15)sym(h,o.w-3,o.w+o.fl,y,y,z,z,o.fk||'base')}}
  if(o.cab)kabine(h,o.cab);
  return h}
function cockpit(h,o){h.carve((x,y,z)=>Math.abs(x)<=o.x&&y>o.y&&z>=o.z0&&z<=o.z1);h.box(-o.x,o.x,o.y,o.y,o.z0,o.z1,'dark');
  sym(h,1,o.x-1,o.y+1,o.y+1,o.z0+1,o.z0+4,o.seat);sym(h,1,o.x-1,o.y+1,o.y+(o.sh||5),o.z0,o.z0,o.seat);
  h.box(2,4,o.y+3,o.y+3,o.z1-2,o.z1-2,'black');h.put(3,o.y+2,o.z1-1,'metal');
  if(o.scr){const [z,y0,y1,w]=o.scr;for(let y=y0;y<=y1;y++){const zz=z-Math.floor((y-y0)*(o.sl??.6));h.box(-w,w,y,y,zz,zz,x=>Math.abs(x)===w||y===y1?(o.fr||'black'):'glass')}}}
const spiegel=(h,x,y,z,k='base')=>{for(const s of[1,-1]){h.put(s*x,y,z,k);h.put(s*(x+1),y,z,k);h.put(s*(x+1),y,z-1,'chrome')}};
function reserverad(h,y,z,r=4){for(let x=-r;x<=r;x++)for(let j=-r;j<=r;j++){const q=Math.hypot(x,j);if(q<=r+.4)h.box(x,x,y+j,y+j,z-1,z,q<1.3?'hub':q<r-1.4?'chrome':'track')}}
function buildMuscle(){const zs=[12,-11],h=shell(103,{w:7,z0:-18,z1:19,y0:4,cr:1,top:[[19,8],[2,9],[-9,9],[-18,9]],zs,yc:4,ar:4.8,fl:0,cab:{y0:9,y1:13,f0:4,f1:-1,b0:-15,b1:-8,x0:6,x1:4}});
  malT(h,1,2,-18,19,'black');for(let y=5;y<=8;y++)for(const x of[-2,-1,1,2]){const v=vRear(h,x,y);if(v)v.k='black'}
  malF(h,0,6,5,7,'black');malF(h,0,6,4,4,'chrome');augen(h,4,6);h.box(-7,7,4,4,20,20,'chrome');
  h.box(-2,2,10,10,7,14,'metal');h.box(-2,2,11,11,8,13,'chrome');h.box(-2,2,12,12,9,12,'metal');h.box(-2,2,13,14,9,13,'chrome');h.box(-1,1,13,14,13,13,'redS');
  malR(h,3,6,6,7,x=>x===4?'chrome':'tail');malR(h,0,6,4,4,'chrome');malR(h,0,1,5,5,'white');h.box(-7,7,10,10,-19,-17,'base');
  sym(h,8,8,3,3,-7,6,'chrome');sym(h,8,8,4,4,5,7,'chrome');malS(h,-15,15,7,7,z=>z%2?'light':null);malS(h,-2,-2,5,8,'dark');spiegel(h,7,10,2);
  return {hull:h,zs,exh:[[8,3,-9],[-8,3,-9]]}}
function buildGT(){const zs=[12,-12],h=shell(104,{w:7,z0:-19,z1:19,y0:3,cr:3,top:[[19,5],[16,7],[6,8],[-8,8],[-15,8],[-19,6]],zs,yc:4,ar:4.7,fl:0,cab:{y0:8,y1:12,f0:3,f1:-3,b0:-17,b1:-8,x0:5,x1:4}});
  malF(h,0,3,3,5,(x,y)=>y===3||y===5||x===3?'chrome':'black');augen(h,4,5,'led');malF(h,4,5,3,3,'black');malT(h,0,0,4,17,'light');sym(h,3,3,9,9,6,10,'dark');
  malS(h,5,7,5,6,'chrome');malS(h,-15,15,3,3,'chrome');malS(h,-1,-1,4,7,'dark');malS(h,-4,-3,7,7,'chrome');
  malR(h,3,6,5,5,'tail');malR(h,0,4,3,3,'carbon');malR(h,0,1,4,4,'white');h.box(-5,5,8,8,-19,-17,'base');sym(h,2,4,3,3,-20,-20,'chrome',(x)=>Math.abs(x)!==3);spiegel(h,6,9,1);
  return {hull:h,zs,exh:[[3,3,-21],[-3,3,-21]]}}
function buildCabrio(){const zs=[10,-10],h=shell(105,{w:7,z0:-16,z1:16,y0:3,cr:3,top:[[16,5],[13,7],[-12,8],[-16,6]],zs,yc:4,ar:4.6,fl:0});
  cockpit(h,{x:5,y:5,z0:-6,z1:3,seat:'leder',scr:[4,8,11,5]});sym(h,2,4,8,10,-8,-7,'chrome',(x,y)=>y===10||Math.abs(x)!==3);h.box(-5,5,9,9,-13,-9,'dark');
  malF(h,0,2,4,5,(x,y)=>y===5?'chrome':'black');augen(h,4,5);malF(h,0,5,3,3,'chrome');malT(h,1,1,6,14,'white');malS(h,-14,14,3,3,'chrome');malS(h,-3,-3,4,7,'dark');malS(h,-1,0,7,7,'chrome');
  malR(h,4,5,5,6,'tail');malR(h,0,5,3,3,'chrome');malR(h,0,1,4,4,'white');sym(h,3,3,2,2,-17,-17,'chrome');spiegel(h,6,8,4,'chrome');
  return {hull:h,zs,exh:[[3,2,-18],[-3,2,-18]]}}
function buildRally(){const zs=[9,-9],h=shell(107,{w:7,z0:-14,z1:15,y0:4,cr:1,top:[[15,7],[12,8],[-14,9]],zs,yc:4,ar:4.8,fl:1,cab:{y0:9,y1:14,f0:7,f1:2,b0:-13,b1:-11,x0:6,x1:5,pil:[-3]}});
  malF(h,0,4,4,5,'black');malF(h,0,5,4,4,'metal');augen(h,4,6);for(const x of[-5,-2,2,5]){h.box(x-1,x+1,8,10,16,16,'black');h.box(x-(x<0?0:1),x+(x<0?1:0),9,10,17,17,'lamp')}
  h.box(-2,2,9,9,8,11,'dark');h.box(-2,2,15,15,-3,0,'base');h.box(-1,1,15,15,1,1,'black');malT(h,3,4,-14,14,'white');malS(h,-14,14,7,7,'white');malS(h,-14,14,4,4,'dark');
  malS(h,-4,2,5,8,(z,y)=>Math.hypot(z+1,y-6.5)<2.2?(Math.abs(z+1)<1?'black':'white'):null);
  sym(h,7,8,1,3,-15,-15,'redS');sym(h,7,8,1,3,3,3,'redS');h.box(-7,7,15,15,-16,-11,'white');sym(h,7,7,13,16,-16,-12,'base');malR(h,5,6,6,8,'tail');malR(h,0,1,5,5,'white');h.put(4,3,-15,'chrome');h.put(5,3,-15,'chrome');spiegel(h,7,10,5,'white');
  h.box(4,4,15,17,-8,-8,'black');return {hull:h,zs,exh:[[4.5,3,-16]]}}
function gelRahmen(h,zs,y,x){h.box(-2,2,y-1,y,zs[zs.length-1]-3,zs[0]+3,'dark');for(const z of zs){h.box(-x,x,y-1,y-1,z,z,'metal');sym(h,x-3,x-3,y,y+3,z,z,'feder')}}
function dachlampen(h,y,z,xs){for(const x of xs)for(const s of[1,-1]){h.put(s*x,y,z,'black');h.put(s*x,y,z+1,'lamp')}}
function buildGelaende(){const zs=[10,-10],h=shell(121,{w:7,z0:-17,z1:16,y0:6,cr:0,ch:0,top:[[16,12],[-17,12]],zs,yc:5,ar:5.8,fl:1,fk:'black',cab:{y0:13,y1:20,f0:5,f1:4,b0:-17,b1:-17,x0:7,x1:6,pil:[-2,-10],roof:'white'}});
  gelRahmen(h,zs,5,8);for(let y=8;y<=11;y++)malF(h,0,4,y,y,y&1?'black':'metal');augen(h,5,9);malF(h,5,7,7,7,'amber');h.box(-7,7,6,7,17,18,'black');sym(h,3,3,8,12,18,18,'metal');h.box(-3,3,12,12,18,18,'metal');h.put(0,6,19,'redS');
  malT(h,6,6,6,15,'light');malT(h,0,3,8,13,(x,z)=>z&1?'dark':null);malS(h,-2,-2,7,12,'dark');malS(h,4,4,7,12,'dark');malS(h,-10,-10,7,12,'dark');malS(h,-4,-3,11,11,'black');
  h.box(-7,-7,12,21,6,6,'black');h.box(-7,-7,21,21,6,8,'black');h.box(-6,6,21,21,-16,3,'black',(x,y,z)=>Math.abs(x)===6||z===-16||z===3||z%4===0);h.box(-5,-1,22,24,-14,-8,'wood');h.box(1,5,22,23,-14,-5,'leder');h.box(1,2,22,24,-3,0,'redS');dachlampen(h,22,4,[2,5]);
  malR(h,6,7,8,10,'tail');h.box(-7,7,6,6,-19,-18,'black');reserverad(h,12,-18,4);malR(h,5,6,7,7,'white');spiegel(h,8,14,4,'black');sym(h,8,8,5,5,-4,4,'metal');
  return {hull:h,zs,exh:[[5,5,-19]]}}
function buildOffjeep(){const zs=[10,-9],h=shell(122,{w:6,z0:-14,z1:15,y0:6,cr:0,ch:0,top:[[15,11],[4,12],[3,10],[-14,10]]});
  gelRahmen(h,zs,5,8);cockpit(h,{x:5,y:7,z0:-6,z1:3,seat:'leder',sh:6,scr:[4,13,16,6],sl:.3});h.carve((x,y,z)=>Math.abs(x)<=5&&y>8&&z<=-8&&z>=-13);h.box(-5,5,8,8,-13,-8,'dark');h.carve((x,y,z)=>Math.abs(x)===6&&y>8&&z>=-3&&z<=1);
  malF(h,0,3,8,10,(x,y)=>x===3||y===9?'base':'black');augen(h,4,9);h.box(-8,8,6,6,16,17,'metal');sym(h,6,6,7,7,17,17,'amber');sym(h,7,9,11,11,4,16,'black');sym(h,7,9,10,10,-14,-4,'black');sym(h,7,8,6,6,-3,3,'metal');
  malT(h,0,1,6,14,'light');sym(h,5,5,13,13,6,6,'black');sym(h,6,6,11,18,-7,-7,'black');h.box(-6,6,19,19,-7,-7,'black');sym(h,6,6,11,18,-13,-13,'black',(x,y,z)=>y<17);sym(h,6,6,17,18,-13,-7,'black',(x,y,z)=>y===18&&z>-11||y===17&&z<=-10);dachlampen(h,20,-7,[2,5]);
  h.box(-4,0,9,11,-13,-9,'redS');h.box(2,4,9,12,-12,-10,'tan');reserverad(h,10,-15,4);malR(h,6,6,8,9,'tail');h.box(-7,7,6,6,-16,-15,'metal');h.box(-1,1,8,9,15,15,'black');spiegel(h,7,13,4,'black');
  return {hull:h,zs,exh:[[4,5,-16]]}}
function buildPickup(){const zs=[12,-12],h=shell(123,{w:7,z0:-21,z1:18,y0:6,cr:1,ch:0,top:[[18,10],[15,11],[-21,11]],zs,yc:5,ar:5.6,fl:1,cab:{y0:12,y1:17,f0:8,f1:4,b0:-5,b1:-4,x0:7,x1:6,pil:[0]}});
  gelRahmen(h,zs,5,7);h.carve((x,y,z)=>Math.abs(x)<=6&&y>=8&&z>=-20&&z<=-6);h.box(-6,6,7,7,-20,-6,'dark');sym(h,5,6,8,9,-16,-8,'black');
  malF(h,0,4,7,9,(x,y)=>y===8?'chrome':'black');augen(h,4,8);h.box(-7,7,6,6,19,19,'chrome');malT(h,5,5,9,17,'light');malS(h,-20,17,6,6,'chrome');malS(h,2,2,7,11,'dark');malS(h,-4,-4,7,11,'dark');malS(h,-3,-2,10,10,'chrome');
  h.box(-4,-3,8,13,-19,-6,'wood',(x,y,z)=>y<=10);h.box(0,4,8,11,-13,-8,'wood');h.box(1,3,12,12,-12,-9,'tan');sym(h,6,6,12,16,-7,-7,'black');h.box(-6,6,17,17,-7,-7,'black');dachlampen(h,18,-7,[1,4]);
  malR(h,6,7,8,10,'tail');h.box(-7,7,6,6,-22,-22,'chrome');malR(h,0,1,7,7,'white');spiegel(h,8,13,6,'black');return {hull:h,zs,exh:[[5,5,-22]]}}
function buildSuv(){const zs=[11,-11],h=shell(126,{w:7,z0:-18,z1:17,y0:5,cr:2,top:[[17,9],[14,11],[5,12],[-18,12]],zs,yc:5,ar:5.4,fl:0,cab:{y0:12,y1:17,f0:8,f1:3,b0:-17,b1:-14,x0:6,x1:5,pil:[-1,-9]}});
  malF(h,0,3,6,9,(x,y)=>x===3||y===9||y===6?'chrome':'black');augen(h,4,9,'led');malF(h,4,6,6,6,'black');malS(h,-17,16,5,5,'carbon');malS(h,-17,16,11,11,z=>z%1===0&&z<8?'chrome':null);malS(h,2,2,6,10,'dark');malS(h,-6,-6,6,10,'dark');malS(h,-1,0,9,9,'chrome');malS(h,-8,-7,9,9,'chrome');
  sym(h,4,4,18,18,-13,1,'chrome');h.box(-3,3,18,18,-9,-1,'carbon');malR(h,3,6,10,11,'tail');malR(h,0,6,5,5,'carbon');malR(h,0,1,8,8,'white');h.box(-5,5,17,17,-17,-15,'base');sym(h,4,5,5,5,-19,-19,'chrome');spiegel(h,7,12,6);
  return {hull:h,zs,exh:[[4.5,5,-20],[-4.5,5,-20]]}}
const pkwForm=(pid,roof)=>shell(pid,{w:7,z0:-18,z1:17,y0:4,cr:2,top:[[17,7],[14,8],[4,9],[-18,9]],zs:[11,-11],yc:4,ar:4.7,fl:0,cab:{y0:9,y1:14,f0:7,f1:2,b0:-17,b1:-14,x0:6,x1:5,pil:[-3,-10],roof}});
function pkwDetails(h){malF(h,0,2,5,6,(x,y)=>y===6?'chrome':'black');augen(h,4,6);malF(h,0,5,4,4,'dark');malS(h,-17,16,4,4,'dark');malS(h,2,2,5,8,'dark');malS(h,-6,-6,5,8,'dark');malS(h,-1,0,8,8,'chrome');malS(h,-9,-8,8,8,'chrome');malR(h,5,6,7,9,'tail');malR(h,0,5,4,4,'dark');malR(h,0,1,6,6,'white');h.put(4,3,-19,'chrome');spiegel(h,7,10,5)}
function buildKombi(){const h=pkwForm(131);pkwDetails(h);malS(h,-16,13,6,7,(z,y)=>Math.abs(z-11)<6||Math.abs(z+11)<6?null:'wood');sym(h,4,4,15,15,-13,1,'chrome');h.box(-4,4,16,16,-10,-10,'metal');h.box(-4,4,16,16,-2,-2,'metal');h.box(-3,1,17,19,-13,-3,'leder');h.box(-3,1,17,19,-8,-8,'black');h.box(2,3,17,17,-14,2,'redS');return {hull:h,zs:[11,-11],exh:[[4,3,-20]]}}
function buildTaxi(){const h=pkwForm(132);pkwDetails(h);h.box(-3,3,15,15,-5,-4,'black');h.box(-3,3,16,17,-5,-4,x=>Math.abs(x)===3?'black':'flam1');h.put(-1,17,-4,'black');h.put(1,17,-4,'black');malS(h,-16,16,7,7,z=>(z>>1)&1?'black':'flam1');return {hull:h,zs:[11,-11],exh:[[4,3,-20]]}}
function blaulicht(y,z,x0,x1,pid){return [1,-1].map((s,i)=>{const p=new VoxPart_(pid+i);p.box(s>0?x0:-x1,s>0?x1:-x0,y,y+1,z-1,z,'blueL');return p})}
function buildPolizei(){const h=pkwForm(133);pkwDetails(h);malS(h,-16,16,6,8,(z,y)=>y===8?null:y===6&&(z&1)?'neon':'bluS');malT(h,0,5,8,14,(x,z)=>x+z<19?'bluS':null);malR(h,0,4,8,8,'neon');h.box(-5,5,15,15,-5,-4,'black');h.box(-1,1,16,16,-5,-4,'white');return {hull:h,zs:[11,-11],lamps:blaulicht(16,-4,2,5,134),exh:[[4,3,-20]]}}
function kasten(pid,o){const h=shell(pid,{w:8,z0:-22,z1:19,y0:4,cr:1,ch:0,top:[[19,9],[14,11],[13,11],[-22,11]],zs:[13,-13],yc:4,ar:5,fl:0,cab:{y0:12,y1:20,f0:14,f1:7,b0:-22,b1:-22,x0:8,x1:7,pil:[5,6],zu:5,heck:'base',...o}});
  malF(h,0,4,6,8,(x,y)=>y===7?'dark':'black');augen(h,5,7);malF(h,0,7,4,4,'dark');malS(h,-21,18,4,4,'dark');malS(h,5,5,5,19,'dark');malS(h,-8,-8,5,19,'dark');malS(h,-7,-6,11,11,'black');malR(h,0,0,5,19,'dark');malR(h,7,8,8,11,'tail');malR(h,2,5,14,17,'glass');malR(h,0,7,4,4,'dark');malR(h,2,4,6,6,'white');spiegel(h,9,13,10,'black');h.put(5,3,-23,'chrome');return h}
function buildVan(){const h=kasten(141,{});malS(h,-20,-10,9,9,'light');malS(h,-20,4,13,18,(z,y)=>{const d=Math.abs(z+13);return y===13+Math.max(0,5-d)||(y===13&&d<6)?'redS':y<13+5-d&&y>13&&d<4?'wood':null});
  h.box(-6,6,21,21,4,4,'metal');h.box(-6,6,21,21,-7,-7,'metal');h.box(-6,6,21,21,-18,-18,'metal');h.box(-6,-2,22,23,-22,8,'wood');h.box(1,1,22,22,-21,6,'chrome');h.box(5,5,22,22,-21,6,'chrome');for(let z=-20;z<=5;z+=3)h.box(2,4,22,22,z,z,'chrome');return {hull:h,zs:[13,-13],exh:[[5,3,-24]]}}
function buildKranken(){const h=kasten(142,{});malS(h,-21,17,9,11,(z,y)=>y===10?(z&2?'neon':'redS'):'redS');malS(h,-18,-10,12,19,(z,y)=>Math.abs(z+14)<=1&&y>=13&&y<=19||Math.abs(y-16)<=1&&Math.abs(z+14)<=3?'bluS':null);malT(h,0,6,10,18,(x,z)=>z<17&&z>15?'redS':null);malR(h,0,7,9,11,(x,y)=>x+y&1?'redS':'neon');h.box(-6,6,21,21,5,6,'black');h.box(-3,3,22,23,5,6,'redS');h.box(-4,4,21,22,-16,-8,'white');return {hull:h,zs:[13,-13],lamps:blaulicht(22,6,4,6,143),exh:[[5,3,-24]]}}
function buildFeuer(){const zs=[19,-15],h=shell(145,{w:9,z0:-29,z1:27,y0:5,cr:1,ch:0,top:[[27,12],[-29,12]],zs,yc:5,ar:5.9,fl:0});h.box(-8,8,4,4,-27,25,'dark');
  h.box(-9,9,13,22,12,27,(x,y,z)=>{const ax=Math.abs(x);if(y>=21||ax===9&&(z===27||z===12||z===19))return 'base';if(ax===9||z===27)return y>=14?'glass':'base';return 'dark'},(x,y,z)=>!(Math.abs(x)===9&&z===27)&&!(y===22&&(z===27||Math.abs(x)===9)));
  h.box(-9,9,13,21,-29,10,'base');for(const [a,b] of[[-27,-19],[-17,-9],[-7,1],[3,9]])malS(h,a,b,12,19,(z,y)=>y&1?'chrome':'metal');malS(h,-28,26,10,10,'white');malS(h,-28,26,5,5,'dark');malF(h,0,8,10,10,'white');malF(h,0,4,6,8,'black');augen(h,5,7);h.box(-9,9,5,6,28,29,'white');
  malR(h,0,7,13,20,(x,y)=>(y&1)?'chrome':'metal');malR(h,7,8,7,9,'tail');malR(h,0,8,5,6,(x,y)=>(x>>1)&1?'white':'redS');
  sym(h,3,3,23,24,-30,14,'chrome');for(let z=-29;z<=13;z+=3)h.box(-2,2,23,23,z,z,'chrome');h.box(-4,4,22,22,-12,-6,'metal');h.box(-8,8,23,23,21,22,'black');sym(h,7,8,22,22,-26,8,'black');h.put(6,4,-30,'chrome');spiegel(h,10,17,26,'black');
  return {hull:h,zs,lamps:blaulicht(24,22,4,8,146),exh:[[6,4,-31]]}}
/* ---------- Auswahl ----------
   b Bauplan, w Räder [Radius, Spur, Felge, Stollen], f Lacke, n wie oft, h Höhe des Trefferkastens in halben Metern, l = braucht viel Platz */
const ART_={mini:{b:buildMini,w:[3.4,5],f:['mint','rot','elfen','blau'],n:4,h:4},kombi:{b:buildKombi,w:[3.6,6],f:['wein','silber','gruen'],n:4,h:4},taxi:{b:buildTaxi,w:[3.6,6],f:['elfen','gelb'],n:3,h:4},suv:{b:buildSuv,w:[4.4,6,'chrome'],f:['schwarz','weiss','blau'],n:3,h:4},pickup:{b:buildPickup,w:[4.6,7,'chrome',1],f:['bronze','tuerkis','rot'],n:3,h:4},van:{b:buildVan,w:[4,7],f:['weiss','sand','orange'],n:3,h:5},
  cabrio:{b:buildCabrio,w:[3.4,6],f:['rot','tuerkis'],n:2,h:3},sport:{b:buildSport,w:[3.6,6],f:['rot','blau'],n:1,h:3},gt:{b:buildGT,w:[3.6,6],f:['silber','schwarz'],n:1,h:3},muscle:{b:buildMuscle,w:[3.6,6],f:['orange','gruen'],n:1,h:3},rally:{b:buildRally,w:[3.8,7,'gold'],f:['blau'],n:1,h:4},gelaende:{b:buildGelaende,w:[4.8,7,'metal',1],f:['sand','gruen'],n:2,h:5},offjeep:{b:buildOffjeep,w:[4.6,8,'metal',1],f:['gruen','gelb'],n:1,h:4},
  polizei:{b:buildPolizei,w:[3.6,6],f:['silber'],n:2,h:4},kranken:{b:buildKranken,w:[4,7],f:['weiss'],n:1,h:5},bus:{b:buildBus,w:[4.4,7],f:['gelb','rot','tuerkis'],n:2,h:6,l:1},feuer:{b:buildFeuer,w:[5,8],f:['rot'],n:1,h:6,l:1}};
const LOS=Object.keys(ART_).flatMap(k=>Array(ART_[k].n).fill(k)),LOSK=LOS.filter(k=>!ART_[k].l),G_=.13,NETZ_={};let mat=null;
/* Netz mit Rädern und Lampen, einmal je Art und Lack; dazu dasselbe ausgebrannt */
function netz(k,f){const q=k+f;if(NETZ_[q])return NETZ_[q];const A=ART_[k],B=A.b(),[r,x,rim,knob]=A.w,L=[{p:B.hull}],C=CIVIL[f];let i=0;for(const z of B.zs)for(const s of[1,-1]){L.push({p:carWheel(80+i++,r,1,rim,knob),o:[s*x,Math.floor(r+.45),z]})}for(const p of B.lamps||[])L.push({p});
  let lo=1e9,hi=-1e9;for(const v of B.hull.m.values()){if(v.z<lo)lo=v.z;if(v.z>hi)hi=v.z}const mz=(lo+hi+1)/2;for(const e of L){const o=e.o||[0,0,0];e.o=[o[0],o[1]+.5,o[2]-mz]}
  const farb=lackFarbe({base:[C[0]],dark:C[1],light:C[2],x:{...FIXED,blueL:hexZ(FIXED.blueL)+0x1000000,tail:'#d8352a'}}),R_=['#2a2624','#3a322c','#1c1a1a','#5a3a26'];
  return NETZ_[q]={g:voxGeo(L,G_,farb),w:()=>NETZ_[q].wg||(NETZ_[q].wg=voxGeo(L.filter((e,j)=>j!==2),G_,v=>v.k==='glass'?0x14100e:hexZ(R_[hash(v.x>>1,v.y>>1,v.z>>1)*4|0]))),l:(hi-lo+1)*G_}}
/* Stellt ein Auto hin. platz: Meter bis zum nächsten Nachbarn */
function stell(x,z,ry,sd,platz=9){const h=hash(sd,Math.round(x*2),Math.round(z*2)),L=platz<10.5?LOSK:LOS,k=L[h*L.length|0],A=ART_[k],f=A.f[hash(Math.round(z*2),sd,Math.round(x*2))*A.f.length|0],N=netz(k,f),n=Math.max(4,Math.round(N.l)),F=drehForm(x,z,ry);if(F)FORM=F;
  const b=new Bld(x,z,F?0:ry,undefined,[-2,1,0,A.h,-n,n-1]);b.zaun=true;b.box(-2,1,1,A.h-1,-n,n-1,M.EISEN,parseInt(CIVIL[f][0].slice(1),16),1);b.bau({cl:[4,2,A.l?4:3],mix:{1:'w'},hpa:A.l?.8:.5,gr:1});b.art='auto';b.expl=A.l?{q:.7,n:1,r:5.4}:{q:.42,n:1,r:4.2};
  if(!mat){mat=voxMat({r:.45});ENVM.push({m:mat,k:1.1})}scene.remove(b.mesh);b.mesh.geometry.dispose();const m=new THREE.Mesh(N.g,mat);m.position.set(b.x,b.y0,b.z);m.rotation.y=ry+(h<.5?Math.PI:0);m.castShadow=m.receiveShadow=true;scene.add(m);b.mesh=m;b.wagen={N,f:parseInt(CIVIL[f][0].slice(1),16)};return b}
/* Getroffen: Splitter in Wagenfarbe, übrig bleibt das Wrack */
function wrack(b){const w=b.wagen;b.wagen=null;b.mesh.geometry=w.N.w();b.mesh.rotation.z=.07*(b.id&1?1:-1);b.mesh.position.y-=.12;for(let i=0;i<14;i++)rock(b.x+R(-1,1),b.y0+R(.6,1.6),b.z+R(-1.6,1.6),R(-6,6),R(3,9),R(-6,6),R(.12,.3),i%3?w.f:0x2a2624)}
let wT=0;function takt(dt){if((wT-=dt)>0)return;wT=.1;for(const b of BL)if(b.wagen)for(let i=b.first;i<b.last;i++)if(C.st[i]!==0){wrack(b);break}}
return{stell,takt,ART:ART_,netz}})();
{const a=dingTakt;dingTakt=function(dt){WAGEN.takt(dt);a(dt)}}
