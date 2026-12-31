/* ========== Ritter, Fußvolk und Pferde aus Würfeln, Bewegungen als Tabelle auf der Grafikkarte ==========
   Jede Figur besteht aus Würfel-Teilen an 22 Knochen. Alle Bewegungen werden beim Start berechnet und
   liegen Bild für Bild in einer Textur. So laufen Hunderte Krieger mit wenigen Zeichenaufrufen. */
const KN={hip:0,chs:1,hed:2,shL:3,elL:4,haL:5,shR:6,elR:7,haR:8,thL:9,knL:10,ftL:11,thR:12,knR:13,ftR:14,wpn:15,shd:16,skF:17,skB:18,cap:19,seh:20,pfl:21,mag:22},KNN=23;   // mag = Magazin, siehe nachladen.js
const RUH=[[0,.98,0],[0,1.1,0],[0,1.53,0],[.29,1.43,0],[.29,1.155,0],[.29,.885,0],[-.29,1.43,0],[-.29,1.155,0],[-.29,.885,0],[.1,.93,0],[.1,.5,0],[.1,.09,0],[-.1,.93,0],[-.1,.5,0],[-.1,.09,0],[-.29,.86,.02],[.29,.86,.02],[0,1.0,.1],[0,1.0,-.1],[0,1.42,-.14],[.29,.86,-.16],[.29,.86,-.16],[-.29,.86,.02]].map(a=>new V3(...a));
const KM={PLATTE:0,KETTE:1,ROCK:2,STEPP:3,LEDER:4,HOLZ:5,HAUT:6,MESS:7,DUNKEL:8,SCHILD:9,KLINGE:10,BUSCH:11,FELL:12,MAEHNE:13,DECKE:14,FEDER:15};
class KB extends MB{                           // Baukasten mit Knochen: bo = [Knochen, zweiter, Anteil] oder Funktion vom Ort
  constructor(){super(0);this.K=[];this.bo=[0,0,0];this.uv=null}
  b(...a){this.bo=typeof a[0]==='function'?a[0]:[a[0],a[1]||0,a[2]||0];return this}
  tri(a,b,c,na,nb,nc,m,w=0){const g=b.clone().sub(a).cross(c.clone().sub(a)),s=na.clone().add(nb).add(nc),q=g.dot(s)<0?[[a,na],[c,nc],[b,nb]]:[[a,na],[b,nb],[c,nc]];if(g.lengthSq()<1e-14)return;
    for(const[p,n]of q){let pp=p,nn=n;if(this.X){pp=p.clone().applyMatrix4(this.X);nn=n.clone().transformDirection(this.X)}this.P.push(pp.x,pp.y,pp.z);this.N.push(nn.x,nn.y,nn.z);const u=this.uv?this.uv(p):[pp.x,pp.y];this.A.push(m,w,u[0],u[1]);const k=typeof this.bo==='function'?this.bo(pp):this.bo;this.K.push(k[0],k[1],k[2])}}
  /* weiche Haut über Ringe [y|Mitte, rx, rz, (dz), (dx)] */
  haut(R,m,seg,o={}){const P=[],ax=o.ax||(r=>new V3(r[4]||0,r[0],r[3]||0)),U=o.U||new V3(1,0,0),W=o.W||new V3(0,0,1),a0=o.a0||0,a1=o.a1||TAU,zu=!o.a1,n=zu?seg:seg+1;
    for(const r of R){const c=ax(r),l=[];for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/seg,s=Math.sin(a),k=Math.cos(a),e=o.e||1,f=v=>Math.sign(v)*Math.pow(Math.abs(v),e);l.push(c.clone().addScaledVector(U,f(s)*r[1]).addScaledVector(W,f(k)*r[2]))}P.push(l)}
    const N=P.map((l,j)=>l.map((p,i)=>{const a=P[Math.max(0,j-1)][i],b=P[Math.min(P.length-1,j+1)][i],c=l[zu?(i+n-1)%n:Math.max(0,i-1)],d=l[zu?(i+1)%n:Math.min(n-1,i+1)],q=b.clone().sub(a).cross(d.clone().sub(c));if(q.lengthSq()<1e-12)q.copy(p).sub(ax(R[j]));q.normalize();if(q.dot(p.clone().sub(ax(R[j])))<0)q.negate();return q}));
    const w=o.w||0;for(let j=0;j<P.length-1;j++)for(let i=0;i<(zu?n:n-1);i++){const k=(i+1)%n;this.tri(P[j][i],P[j][k],P[j+1][k],N[j][i],N[j][k],N[j+1][k],m,w);this.tri(P[j][i],P[j+1][k],P[j+1][i],N[j][i],N[j+1][k],N[j+1][i],m,w)}return this}
  kugel(x,y,z,rx,ry,rz,m,seg=10,h0=-1,h1=1,w=0){const R=[],n=Math.max(3,seg*.6|0);for(let i=0;i<=n;i++){const v=lerp(Math.asin(h0),Math.asin(h1),i/n);R.push([y+Math.sin(v)*ry,Math.max(.001,Math.cos(v)*rx),Math.max(.001,Math.cos(v)*rz),z,x])}return this.haut(R,m,seg,{w})}
  geo(){const g=super.geo();g.setAttribute('aB',new THREE.Float32BufferAttribute(this.K,3));return g}
}
/* ---------- Krieger aus Würfeln ---------- */
const FV=.08,FN={stahl:0,kette:1,rock:2,stepp:3,leder:4,holz:5,haut:6,gold:7,dunkel:8,zier:9,klinge:10,busch:11,fell:12,maehne:13,decke:14,feder:15,stahlD:16,rockD:17,sonne:18,sparren:19,zierD:20,rot:21,lederD:22,stahlL:23,bart:24,oliv:25,olivD:26,olivL:27,waffe:28,waffeL:29,weste:30};
const fnF=v=>FN[v.k]??8;
/* Wappen je Feld: Sonne für Team 0, Sparren für Team 1; u -1..1, v -1..1 */
const wapI=(x,y)=>{const a=Math.abs(x),r=Math.hypot(x,y),t=r<1.6||(r>1.9&&r<3.4&&(!x||!y||a===Math.abs(y))),c=(((y+a)%5)+5)%5<2;return t?(c?'zier':'sonne'):c?'sparren':'rock'};
class Mannschaft{constructor(R){this.R=R;this.L=[]}
  p(b,at,o={}){const v=new VoxPart(this.L.length),r=at||this.R[b];this.L.push({p:v,b,o:[r.x/(o.vs||FV),r.y/(o.vs||FV),r.z/(o.vs||FV)],...o});return v}}
function mannV(typ){if(ART[typ].zuk)return mannZ(typ);if(ART[typ].st==='g'||ART[typ].st==='r')return soldatV(typ);const M=new Mannschaft(RUH),K=KN,pl=typ==='ritter'||typ==='reiter',lb=typ==='bogen',bw=typ==='spiess',sw=typ==='schwert',st=pl?'stahl':sw?'kette':'stepp';let q;
  /* Beine */for(const s of[1,-1]){const t=s>0?K.thL:K.thR;q=M.p(t);q.box(-1,1,-5,1,-1,1,pl?'stahl':lb?'lederD':'kette');q=M.p(t+1);q.box(-1,1,-4,0,-1,1,pl?'stahl':'leder');if(pl||sw){q.box(-1,1,-1,1,2,2,pl?'stahlL':'stahl');q.paint(0,-3,1,'stahlD')}else q.box(-1,1,-1,-1,-1,1,'lederD');q=M.p(t+2);q.box(-1,1,-1,0,-1,3,pl?'stahlD':'lederD')}
  /* Rumpf */q=M.p(K.hip);q.box(-3,3,-1,1,-2,1,(x,y)=>y===1?'lederD':lb||bw?'stepp':'rock');q.box(0,0,1,1,2,2,'gold');if(!lb){q.box(3,3,-3,1,-1,0,'leder')}
  q=M.p(K.chs);q.box(-3,3,0,4,-2,1,(x,y,z)=>lb?(x===0&&z===1?'lederD':'stepp'):bw?(z===1&&Math.abs(x)<3?wapI(x,y-2):'stepp'):Math.abs(x)===3&&y>2?st:z===1?wapI(x,y-2):'rock');q.box(-2,2,5,5,-1,1,st);
  if(lb){/* Köcher */q.box(-2,0,-1,4,-4,-3,'leder');q.box(-2,0,4,4,-4,-3,'lederD');for(const[x,z]of[[-2,-3],[0,-4],[-1,-4],[0,-3]]){q.put(x,5,z,'holz');q.box(x,x,6,7,z,z,'feder')}for(let i=-3;i<=3;i++)q.put(i,4-(i+3>>1),1,'leder')}
  /* Schöße */for(const v of[1,-1]){q=M.p(v>0?K.skF:K.skB);const n=pl?-6:lb?-4:-7,z=v>0?0:0;q.box(-3,3,n,0,z,z,(x,y)=>y===n?(lb?'lederD':'zier'):lb||bw&&v<0?'stepp':Math.abs(x)===3?'rockD':'rock')}
  /* Arme */for(const s of[1,-1]){const a=s>0?K.shL:K.shR;q=M.p(a);q.box(-1,1,-3,1,-1,1,lb||bw?'stepp':st);if(pl){q.box(s>0?-1:-2,s>0?2:1,0,2,-2,2,'stahlL',(x,y,z)=>!(y===2&&Math.abs(z)===2)&&!(y===2&&x===s*2));q.box(s>0?-1:-2,s>0?2:1,0,0,-2,2,'gold',(x,y,z)=>Math.abs(z)===2||x===s*2)}else if(sw)q.box(-1,1,1,1,-1,1,'rock');q=M.p(a+1);q.box(-1,1,-2,0,-1,1,pl?'stahl':sw?'leder':'stepp');if(pl)q.box(-1,1,0,0,-2,-2,'stahlL');q=M.p(a+2);q.box(-1,1,-1,1,-1,1,(x,y)=>pl?(y===1?'stahlL':'stahlD'):sw?'lederD':y===1?'leder':'haut')}
  /* Kopf */q=M.p(K.hed);
  if(pl){q.box(-2,2,0,6,-2,2,(x,y,z)=>y===6?'stahlL':z===2&&(x===0||y===4)?(y===4&&x!==0?'dunkel':'gold'):z===2&&y<3&&y>0&&(x+y)%2===0&&x>0?'dunkel':'stahl',(x,y,z)=>!(y===6&&Math.abs(x)===2&&Math.abs(z)===2));q.box(-3,3,3,3,-3,3,'stahlD',(x,y,z)=>(Math.abs(x)===3&&Math.abs(z)<2));
    if(typ==='ritter'){q.box(0,0,7,8,-3,2,'busch');q.box(0,0,9,9,-4,1,'busch');q.box(0,0,5,8,-4,-4,'busch');q.box(0,0,3,7,-5,-5,'busch')}else{q.box(0,0,7,9,0,0,'gold');sym(q,1,1,7,8,0,0,'busch');sym(q,2,2,8,10,0,0,'busch');sym(q,3,3,10,11,0,0,'busch')}}
  else{q.box(-2,2,0,4,-1,2,'haut');for(const s of[1,-1])q.put(s,3,2,'dunkel');
    if(sw){q.box(-2,2,-1,5,-2,-2,'kette');sym(q,3,3,-1,5,-2,1,'kette');q.box(-2,2,-1,0,2,2,'kette');q.box(-3,3,5,5,-2,2,'stahlD');q.box(-2,2,6,6,-2,2,'stahl');q.box(-1,1,7,7,-1,1,'stahl');q.put(0,8,0,'stahlL');q.box(0,0,3,5,3,3,'stahlL')}
    else if(bw){q.box(-2,2,-1,4,-2,-2,'stepp');sym(q,3,3,-1,3,-2,1,'stepp');q.box(-1,1,0,0,2,2,'bart');q.box(-4,4,5,5,-4,4,'stahlD',(x,y,z)=>Math.hypot(x,z)<4.6);q.box(-2,2,6,7,-2,2,'stahl',(x,y,z)=>!(y===7&&Math.abs(x)===2&&Math.abs(z)===2));q.box(-1,1,8,8,-1,1,'stahlL')}
    else{q.box(-2,2,-1,5,-2,-2,'busch');sym(q,3,3,-1,4,-2,1,'busch');q.box(-3,3,-1,-1,-2,2,'busch');q.box(-2,2,5,6,-2,2,'busch',(x,y,z)=>!(y===6&&(Math.abs(x)===2||z===2)));q.box(-1,1,5,6,-4,-3,'busch');q.box(0,0,3,5,-5,-5,'busch');q.box(2,2,6,9,-1,-1,'feder');q.box(-1,1,0,0,2,2,'bart')}}
  /* Umhang */if(typ==='ritter'){q=M.p(K.cap);q.box(-3,3,-12,0,-1,-1,(x,y)=>y===-12||Math.abs(x)===3?'zier':(x+y)%7===0?'rockD':'rock',(x,y)=>Math.abs(x)<3||y<-1);q.box(-4,4,-12,-7,-1,-1,(x,y)=>y===-12||Math.abs(x)===4?'zier':'rock',x=>Math.abs(x)>=3)}
  /* Waffen */q=M.p(K.wpn);const schwert=(L,g,br)=>{q.box(0,0,0,0,-g,1,'leder');q.put(0,0,-g-1,'gold');q.box(0,0,-br,br,2,2,'gold');q.box(0,0,0,1,3,L,(x,y)=>y?'klinge':'stahlL');q.put(0,0,L+1,'klinge')},schaft=(a,b,k)=>q.box(0,0,0,0,a,b,k||'holz');
  if(sw)schwert(13,1,2);else if(typ==='ritter')schwert(17,3,3);else if(bw){schaft(-13,20);q.box(0,0,-1,1,21,21,'stahlD');q.box(0,0,-1,1,22,24,'klinge',(x,y,z)=>z<24||y===0);q.put(0,0,25,'klinge');q.box(0,0,1,4,16,19,'klinge',(x,y,z)=>!(y===4&&(z===16||z===19))&&!(y===1&&z===16));q.box(0,0,-3,-1,17,18,'stahl')}
  else if(typ==='reiter'){q.box(0,0,0,0,-9,30,(x,y,z)=>(z>>1)&1?'zier':'rock');q.box(-1,1,-1,1,3,4,'stahl');q.box(0,0,-1,1,27,28,'stahlD');q.box(0,0,0,0,29,33,'klinge');q.box(0,0,-3,-1,21,26,(x,y,z)=>z===21?'zier':'rock')}
  if(sw||typ==='reiter'){/* Dreieckschild */q=M.p(K.shd);q.box(-4,4,-6,5,1,1,(x,y)=>{const w=y>=-1?4:4-(-1-y)*.8;return Math.abs(x)>w-1||y===5?'stahl':wapI(x,y-1)},(x,y)=>Math.abs(x)<=(y>=-1?4:Math.round(4-(-1-y)*.8)));q.box(-1,1,-1,1,0,0,'leder');q.put(0,0,2,'gold')}
  if(lb){/* Langbogen, Sehne, Pfeil */q=M.p(K.shd);for(let y=-11;y<=11;y++){const z=Math.round(1.6-(y/11)**2*3.6);q.put(0,y,z,Math.abs(y)<2?'lederD':Math.abs(y)===11?'gold':'holz')}
    const sv=.022,mi=RUH[20].y;for(const s of[1,-1]){q=M.p(K.seh,RUH[20],{vs:sv,bf:(x,y)=>Math.abs(y-mi)>.4?K.shd:K.seh});q.box(0,0,s>0?0:-39,s>0?39:0,0,0,'feder')}
    q=M.p(K.pfl,RUH[21],{vs:.04});q.box(0,0,0,0,0,19,'holz');q.box(0,0,-1,1,20,21,'klinge',(x,y,z)=>z<21||!y);q.box(0,0,-1,1,0,3,'feder');q.box(-1,1,0,0,0,3,'feder')}
  return voxGeo(M.L,FV,fnF,'kn')}
/* Ferne Krieger: wenige Kästen in denselben Farben */
function fernV(typ){if(ART[typ].zuk)return fernZ(typ);if(ART[typ].st==='g'||ART[typ].st==='r')return soldatV(typ,1);const M=new Mannschaft(RUH),K=KN,pl=typ==='ritter'||typ==='reiter',lb=typ==='bogen',st=pl?'stahl':typ==='schwert'?'kette':'stepp';let q;const b=(k,x0,x1,y0,y1,z0,z1,f)=>{q=M.p(k);q.box(x0,x1,y0,y1,z0,z1,f)};
  for(const s of[1,-1]){const t=s>0?K.thL:K.thR,a=s>0?K.shL:K.shR;b(t,-1,1,-5,0,-1,1,pl?'stahl':'lederD');b(t+1,-1,1,-6,0,-1,1,pl?'stahl':'leder');b(a,-1,1,-3,1,-1,1,st);b(a+1,-1,1,-4,0,-1,1,st)}
  b(K.hip,-3,3,-7,1,-1,1,lb?'stepp':'rock');b(K.chs,-3,3,0,5,-2,1,(x,y,z)=>lb?'stepp':z===1&&Math.abs(x)<2&&y>0&&y<4?'zier':'rock');q=M.p(K.hed);q.box(-2,2,0,3,-2,2,pl?'stahl':'haut');q.box(-3,3,4,6,-2,2,pl?'stahlL':lb?'busch':'stahl',x=>pl?Math.abs(x)<3:1);if(typ==='ritter'){q.box(0,0,7,8,-3,2,'busch');b(K.cap,-3,3,-12,0,-1,-1,'rock')}if(typ==='reiter')q.box(-2,2,8,9,0,0,'busch');
  if(typ==='schwert'||typ==='ritter')b(K.wpn,0,0,0,1,1,typ==='ritter'?17:13,'klinge');else if(!lb)b(K.wpn,0,0,0,0,typ==='reiter'?-9:-13,typ==='reiter'?31:23,'holz');if(typ==='schwert'||typ==='reiter'){b(K.shd,-3,3,-4,5,1,1,(x,y)=>Math.abs(x)<2&&Math.abs(y)<3?'zier':'rock')}if(lb)b(K.shd,0,0,-10,10,1,1,'holz');
  return voxGeo(M.L,FV,fnF,'kn')}
/* ---------- Soldaten von heute: Helm mit Band in Hausfarbe, Weste, Rucksack, Gewehr oder Rohr ---------- */
function soldatV(typ,fern){const M=new Mannschaft(RUH),K=KN,sch=typ==='scharf',pz=typ==='pzf';let q;const tarn=(x,y,z)=>{const h=hsh(x>>1,y>>1,z>>1);return h<.3?'olivD':h>.78?'olivL':'oliv'};
  for(const s of[1,-1]){const t=s>0?K.thL:K.thR;q=M.p(t);q.box(-1,1,-5,1,-1,1,tarn);if(!fern&&s<0)q.box(-2,-2,-4,-2,-1,1,'olivD');q=M.p(t+1);q.box(-1,1,-4,0,-1,1,tarn);if(!fern)q.box(-1,1,-1,0,2,2,'weste');q=M.p(t+2);q.box(-1,1,-1,1,-1,1,'weste');q.box(-1,1,-1,-1,-1,3,'weste');q.box(-1,1,0,0,2,3,'weste')}
  q=M.p(K.hip);q.box(-3,3,-1,1,-2,1,tarn);if(!fern){q.box(-3,3,1,1,-2,2,'lederD');for(const x of[-3,-1,2])q.box(x,x+1,0,1,2,2,'olivD')}
  q=M.p(K.chs);q.box(-3,3,0,4,-2,1,tarn);q.box(-3,3,0,4,2,2,'olivD');q.box(-2,2,5,5,-1,1,'olivD');if(!fern){for(const x of[-3,-1,1])q.box(x,x+1,0,1,3,3,'weste');q.box(1,2,3,4,3,3,'rock');q.box(-2,-1,3,3,3,3,'zier')}
  q.box(-2,2,0,4,-4,-3,pz?'olivL':'olivD');if(!fern){q.box(-2,2,5,5,-4,-3,'olivL');if(pz)for(const x of[-2,0,2])q.box(x,x,5,9,-4,-4,'olivD');else q.box(-3,3,6,6,-4,-4,'lederD')}
  for(const s of[1,-1]){const a=s>0?K.shL:K.shR;q=M.p(a);q.box(-1,1,-3,1,-1,1,tarn);q.box(-1,1,-1,0,-1,1,'rock');q=M.p(a+1);q.box(-1,1,-3,0,-1,1,tarn);q=M.p(a+2);q.box(-1,1,-1,1,-1,1,'weste')}
  q=M.p(K.hed);q.box(-2,2,0,4,-1,2,'haut');q.box(-2,2,-1,4,-2,-2,sch?'olivD':'lederD');
  if(sch){for(let i=0;i<16;i++){const a=i*2.4,x=Math.round(Math.sin(a)*3),z=Math.round(Math.cos(a)*3)-1;q.box(x,x,1+(i%3),5,z,z,i%2?'oliv':'olivL')}q.box(-3,3,5,6,-3,2,tarn);q.box(-2,2,7,7,-2,1,'oliv')}
  else{q.box(-3,3,4,6,-3,3,(x,y)=>y===4?'zier':y===5&&!fern?'rock':'oliv',(x,y,z)=>!(Math.abs(x)===3&&Math.abs(z)===3));q.box(-2,2,7,7,-2,2,'oliv');q.box(-2,2,4,4,4,4,'olivD')}
  if(!fern){for(const s of[1,-1])q.put(s,3,3,'dunkel');q.box(-3,-3,0,3,0,0,'lederD');q.box(3,3,0,3,0,0,'lederD');if(pz){q.box(-2,2,2,3,3,3,'waffe');q.box(-2,-1,2,3,4,4,'stahlL');q.box(1,2,2,3,4,4,'stahlL')}}
  q=M.p(K.wpn);if(pz){q.box(-1,1,1,3,-7,12,(x,y,z)=>z%7===0?'waffe':'olivD',(x,y)=>!(Math.abs(x)===1&&y!==2&&0));q.box(-1,1,1,3,-9,-8,'waffe');q.box(0,0,-1,0,0,0,'waffe');q.box(0,0,-1,0,4,4,'waffe');/* Rakete: steckt im Rohr, beim Nachladen in der Hand */q=M.p(K.mag);q.box(-1,1,1,3,13,13,'zier');q.box(0,0,2,2,14,16,'rot')}
  else{q.box(0,0,0,1,-5,8,(x,y,z)=>z<-2?'olivD':z<5?'waffe':'waffeL');q.box(0,0,1,1,9,sch?17:12,'waffe');q.box(0,0,-1,-1,0,0,'waffe');if(sch){q.box(0,0,3,3,-1,5,'waffeL');q.put(0,2,2,'waffe');q.box(0,0,0,0,8,12,'olivD');q.put(0,3,6,'stahlL')}else{q.box(0,0,2,2,1,2,'waffe');q.put(0,2,8,'waffe')}q=M.p(K.mag);q.box(0,0,-2,-1,3,3,'stahlD');q.box(0,0,-4,-3,sch?3:4,sch?3:4,'stahlD')}
  return voxGeo(M.L,FV,fnF,'kn')}
/* ---------- Pferd: eigene 17 Knochen ---------- */
const PK_={leib:0,hals:1,kopf:2,schw:3,vL:4,hL:7,vR:10,hR:13,deck:16},PRUH=[[0,1.12,0],[0,1.36,.5],[0,1.86,.88],[0,1.34,-.68],[.15,1.1,.48],[.15,.62,.47],[.15,.2,.45],[.16,1.12,-.5],[.15,.66,-.55],[.15,.22,-.62],[-.15,1.1,.48],[-.15,.62,.47],[-.15,.2,.45],[-.16,1.12,-.5],[-.15,.66,-.55],[-.15,.22,-.62],[0,1.1,0]].map(a=>new V3(...a));
/* Gestalt des Pferds: pferd.js */

/* ---------- Bewegungen ---------- */
const BILD=[],CLIP={};let animTex=null;const qE=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
const bas=(y,z)=>{const Y=y.clone().normalize(),X=Y.clone().cross(z).normalize(),Zz=X.clone().cross(Y);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Zz))};
const basZ=(z,y)=>{const Zz=z.clone().normalize(),X=y.clone().cross(Zz).normalize(),Y=Zz.clone().cross(X);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Zz))};
const leer=()=>new Float32Array(KNN*12);
function setzB(out,i,q,p,rest,s=1){const M=new THREE.Matrix4().compose(p,q,new V3(s,s,s)).multiply(new THREE.Matrix4().makeTranslation(-rest.x,-rest.y,-rest.z)),e=M.elements;out.set([e[0],e[4],e[8],e[12],e[1],e[5],e[9],e[13],e[2],e[6],e[10],e[14]],i*12)}
/* Unterkörper: P = {h:[dx,dy,dz], hr:Drehung der Hüfte, L/R:[Hüftgelenk x, z, Knie, Fuß], sf, sb} */
function unten(P){const o=leer(),hq=qE(...(P.hr||[0,0,0])),hp=RUH[0].clone().add(new V3(...(P.h||[0,0,0])));setzB(o,0,hq,hp,RUH[0]);
  const kind=(b,par,pq,pp,r)=>{const p=RUH[b].clone().sub(RUH[par]).applyQuaternion(pq).add(pp),q=pq.clone().multiply(r);setzB(o,b,q,p,RUH[b]);return[q,p]};
  for(const[k,b]of[['L',9],['R',12]]){const v=P[k]||[0,0,0,0];let[q,p]=kind(b,0,hq,hp,qE(v[0],0,v[1]));const a=kind(b+1,b,q,p,qE(v[2],0,0));kind(b+2,b+1,a[0],a[1],qE(v[3]||0,0,0))}
  kind(17,0,hq,hp,qE(P.sf||0,0,0));kind(18,0,hq,hp,qE(P.sb||0,0,0));return o}
/* Oberkörper im Raum der Hüfte: Hände werden per Gelenkrechnung an ihr Ziel geführt */
function oben(P){const o=leer(),cq=qE(...(P.c||[0,0,0])),cp=RUH[1].clone();setzB(o,1,cq,cp,RUH[1]);const hq=cq.clone().multiply(qE(...(P.h||[0,0,0]))),hp=RUH[2].clone().sub(RUH[1]).applyQuaternion(cq).add(cp);hp.y-=.05;setzB(o,2,hq,hp,RUH[2]);
  const W=new V3(...(P.W||[0,.6,.8])).normalize(),Wu=new V3(...(P.Wu||[0,1,-.2]));const R=new V3(...P.R),L=P.zwei!==undefined?R.clone().addScaledVector(W,P.zwei):new V3(...P.L);
  const arm=(sh,T,pol)=>{const s=RUH[sh].clone().sub(RUH[1]).applyQuaternion(cq).add(cp),a=.275,b=.275,d=T.clone().sub(s);let l=d.length();if(l>a+b-.004){d.multiplyScalar((a+b-.004)/l);l=a+b-.004}const D=d.clone().normalize(),k=(a*a+l*l-b*b)/(2*l),h=Math.sqrt(Math.max(0,a*a-k*k));let pp=pol.clone().addScaledVector(D,-pol.dot(D)).normalize();const e=s.clone().addScaledVector(D,k).addScaledVector(pp,h),t=s.clone().add(d);
    const f=pp.clone().negate();setzB(o,sh,bas(s.clone().sub(e),f),s,RUH[sh]);setzB(o,sh+1,bas(e.clone().sub(t),f),e,RUH[sh+1]);return[t,bas(e.clone().sub(t),f)]};
  const[r,rq]=arm(6,R,new V3(...(P.Rp||[-.7,-.8,-.35])));const[l,lq]=arm(3,L,new V3(...(P.Lp||[.7,-.8,-.35])));setzB(o,8,rq,r,RUH[8]);setzB(o,5,lq,l,RUH[5]);
  {/* Wp: Waffe löst sich von der rechten Hand. mag: 1 Magazin sitzt in der Waffe, 2 in der linken Hand (Griff Mg), 0 weg */const wq=basZ(W,Wu),wp=P.Wp?new V3(...P.Wp):r,mg=P.mag??1;setzB(o,15,wq,wp,RUH[15]);if(mg===2)setzB(o,22,P.Mw?basZ(new V3(...P.Mw),new V3(...P.Mu)):wq,l,RUH[15].clone().add(new V3(...P.Mg)));else setzB(o,22,wq,wp,RUH[15],mg?1:.0001)}const Sn=new V3(...(P.S||[.25,0,1])),Su=new V3(...(P.Su||[0,1,0])),sq=basZ(Sn,Su);setzB(o,16,sq,l,RUH[16]);
  const nk=P.zug!==undefined?l.clone().addScaledVector(Sn.clone().normalize(),-.18-P.zug):l.clone().addScaledVector(Sn.clone().normalize(),-.18);setzB(o,20,sq,nk,RUH[20]);setzB(o,21,sq,nk,RUH[21],P.pf?1:.0001);
  const cq2=cq.clone().multiply(qE(P.um||.06,0,0));setzB(o,19,cq2,RUH[19].clone().sub(RUH[1]).applyQuaternion(cq).add(cp),RUH[19]);return o}
/* Zwischenbilder aus Schlüsselbildern [t, Haltung] */
const mix=(a,b,t)=>{const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k]??b[k],y=b[k]??a[k];o[k]=Array.isArray(x)?x.map((v,i)=>lerp(v,y[i]??0,t)):typeof x==='number'?lerp(x,y,t):y}return o};
function schl(K,t,e=1){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const[a,A]=K[i],[b,B]=K[i+1];let u=clamp((t-a)/(b-a),0,1);u=e?u*u*(3-2*u):u;const o=mix(A,B,u);o.pf=(t>=b?B:A).pf;o.mag=(t>=b?B:A).mag;return o}
function clip(name,n,f,loop=1){CLIP[name]={s:BILD.length,n:loop?n:n-1,loop};for(let i=0;i<(loop?n+1:n);i++)BILD.push(f(loop?(i%n)/n:i/(n-1)))}
function baueClips(){const S=Math.sin,Cc=Math.cos,T=TAU;
  /* Beine */
  clip('steh',16,t=>unten({h:[0,-.012+S(t*T)*.004,0],L:[-.1,.07,.12,-.02],R:[.12,-.1,.1,-.2],sf:-.05,sb:.04}));
  const gang=(n,A,Kk,hub,neig,vor)=>clip(n,16,t=>{const a=t*T,s=S(a),c=Cc(a),bein=(s,c)=>[-s*A-vor,.02,Math.max(0,c)*Kk+.12,Math.max(0,-c)*-.1+s*.22];const f=Math.max(Math.abs(s))*A;return unten({h:[0,-.03-hub*.5+Math.abs(c)*hub,0],hr:[neig,s*.1,0],L:bein(s,c),R:bein(-s,-c),sf:-f*.85-.05,sb:f*.7+neig})});
  gang('geh',.46,.75,.035,.04,.02);gang('lauf',.85,1.55,.07,.2,.12);
  clip('kampf',16,t=>{const s=S(t*T);return unten({h:[0,-.07+s*.01,0],hr:[.05,-.15,0],L:[-.42,.12,.45,-.02],R:[.32,-.14,.35,-.42],sf:-.3,sb:.25})});
  clip('schritt',16,t=>{const s=S(t*T),c=Cc(t*T);return unten({h:[0,-.07+Math.abs(c)*.02,0],hr:[.06,-.1+s*.06,0],L:[-.12-s*.38,.1,.3+Math.max(0,c)*.55,0],R:[-.02+s*.38,-.1,.3+Math.max(0,-c)*.55,-.1],sf:-.32,sb:.26})});
  const fall=(n,K)=>clip(n,20,t=>unten(schl(K,t,0)),0);
  fall('tot1',[[0,{h:[0,0,0],hr:[0,0,0],L:[0,0,.1,0],R:[0,0,.1,0]}],[.25,{h:[0,-.16,-.1],hr:[-.35,.1,0],L:[-.7,.1,.9,.1],R:[-.2,-.1,.7,0]}],[.62,{h:[0,-.72,-.35],hr:[-1.25,.2,.1],L:[-.75,.25,.9,.2],R:[-.4,-.2,.5,.2]}],[.72,{h:[0,-.84,-.42],hr:[-1.62,.22,.1],L:[-.35,.3,.6,.3],R:[-.1,-.25,.25,.3]}],[1,{h:[0,-.85,-.44],hr:[-1.55,.24,.1],L:[-.25,.32,.5,.4],R:[0,-.28,.12,.4],sf:.1,sb:0}]]);
  fall('tot2',[[0,{h:[0,0,0],hr:[0,0,0],L:[0,0,.1,0],R:[0,0,.1,0]}],[.3,{h:[0,-.42,.05],hr:[.25,-.2,0],L:[-.35,.1,1.5,.3],R:[.1,-.1,1.4,.5]}],[.5,{h:[0,-.5,.1],hr:[.4,-.2,0],L:[-.3,.1,1.7,.4],R:[.05,-.1,1.6,.6]}],[.8,{h:[0,-.84,.45],hr:[1.6,-.3,0],L:[.05,.15,.3,.9],R:[0,-.2,.2,.9]}],[1,{h:[0,-.85,.45],hr:[1.55,-.3,0],L:[0,.2,.25,.9],R:[0,-.25,.1,.9]}]]);
  clip('flug',12,t=>{const s=S(t*T),c=Cc(t*T);return unten({hr:[0,0,0],L:[-.4+s*.5,.35,.7+c*.4,.2],R:[.2-s*.5,-.4,.8-c*.4,.2],sf:-.4,sb:.4})});
  clip('kletter',16,t=>{const s=S(t*T);return unten({h:[0,0,.04],hr:[.12,0,0],L:[-.9-s*.45,.14,1.25+s*.5,.1],R:[-.9+s*.45,-.14,1.25-s*.5,.1],sf:-.6,sb:.3})});
  /* Arme und Waffen */
  const G={R:[-.29,1.1,.3],W:[.12,.8,.58],Wu:[0,.5,-.8],L:[.2,1.2,.33],S:[.3,.05,1],c:[.04,-.12,0],h:[0,.1,0]},R0={R:[-.27,.92,.12],W:[.05,.25,1],L:[.27,1.02,.18],S:[.75,0,.65],c:[0,0,0],h:[0,0,0]};
  clip('s_steh',16,t=>{const s=S(t*T);return oben({...R0,R:[-.27,.92+s*.006,.12],c:[.02+s*.012,0,0],h:[-.02,s*.12,0]})});
  clip('s_geh',16,t=>{const s=S(t*T);return oben({...R0,R:[-.28,.93,.1+s*.12],L:[.27,1.04,.2-s*.05],c:[.05,-s*.12,0],um:.2})});
  clip('s_lauf',16,t=>{const s=S(t*T);return oben({R:[-.31,1.1+Math.abs(s)*.05,.12+s*.2],W:[.05,.75,.65],L:[.2,1.18,.3-s*.05],S:[.35,.0,1],c:[.16,-s*.2,0],h:[-.12,s*.12,0],um:.75})});
  clip('s_wacht',16,t=>{const s=S(t*T);return oben({...G,R:[-.29,1.1+s*.015,.3],L:[.2,1.2+s*.01,.33]})});
  const schw=(n,K,N=16)=>clip(n,N,t=>oben(schl(K,t)),0);
  schw('s_hieb1',[[0,G],[.3,{...G,R:[-.4,1.55,-.12],W:[-.3,.8,-.55],Wu:[-.6,-.2,-.5],c:[-.05,-.6,0],h:[0,.45,0],L:[.24,1.2,.25]}],[.46,{...G,R:[-.12,1.3,.46],W:[-.15,.25,1],Wu:[-.8,.6,0],c:[.12,.05,0]}],[.6,{...G,R:[.16,1.02,.36],W:[.9,-.35,.35],Wu:[0,.6,1],c:[.18,.5,0],h:[0,-.3,0],L:[.32,1.1,.1]}],[1,G]]);
  schw('s_hieb2',[[0,G],[.34,{...G,R:[-.18,1.72,-.02],W:[0,.35,-1],Wu:[0,-1,-.3],c:[-.14,-.2,0],h:[.05,.15,0]}],[.52,{...G,R:[-.1,1.28,.48],W:[.05,.1,1],Wu:[0,1,0],c:[.2,.1,0]}],[.62,{...G,R:[-.06,1.0,.42],W:[.08,-.6,.8],Wu:[0,.8,.6],c:[.34,.2,0],h:[-.15,-.1,0]}],[1,G]]);
  schw('s_stich',[[0,G],[.35,{...G,R:[-.34,1.18,-.08],W:[.12,.05,1],Wu:[0,1,0],c:[.02,-.5,0],h:[0,.4,0]}],[.52,{...G,R:[-.08,1.32,.53],W:[.02,.02,1],Wu:[0,1,0],c:[.16,.35,0],h:[0,-.25,0],L:[.3,1.15,.12]}],[1,G]]);
  clip('s_block',16,t=>{const s=S(t*T);return oben({R:[-.3,1.15,.12],W:[.1,.85,.4],L:[.06,1.32+s*.01,.4],S:[.05,.08,1],c:[.1,-.2,0],h:[.08,.15,0]})});
  /* Zweihänder */const Z={R:[-.14,1.12,.34],W:[.1,.85,.5],Wu:[0,.5,-.85],zwei:-.18,c:[.05,-.12,0],h:[0,.1,0]};
  clip('z_steh',16,t=>{const s=S(t*T);return oben({R:[-.12,1.05+s*.006,.32],W:[.18,-.9,.35],Wu:[0,.4,1],zwei:-.18,c:[.03+s*.01,0,0],h:[-.02,s*.15,0],um:.04})});
  clip('z_geh',16,t=>{const s=S(t*T);return oben({R:[-.26,1.2,.2+s*.02],W:[-.2,.85,-.5],Wu:[0,-.5,-.85],zwei:-.18,c:[.05,-s*.1,0],um:.22})});
  clip('z_lauf',16,t=>{const s=S(t*T);return oben({R:[-.28,1.22+Math.abs(s)*.03,.2+s*.03],W:[-.25,.8,-.55],Wu:[0,-.5,-.85],zwei:-.18,c:[.18,-s*.18,0],h:[-.12,s*.1,0],um:.85})});
  clip('z_wacht',16,t=>{const s=S(t*T);return oben({...Z,R:[-.14,1.12+s*.012,.34],um:.1})});
  schw('z_hieb1',[[0,Z],[.3,{...Z,R:[-.3,1.52,.0],W:[-.55,.6,-.6],Wu:[-.5,-.4,-.4],c:[-.05,-.75,0],h:[0,.6,0]}],[.47,{...Z,R:[-.05,1.25,.44],W:[-.25,.1,1],Wu:[-.9,.4,0],c:[.1,0,0],um:.4}],[.62,{...Z,R:[.18,1.05,.32],W:[1,-.25,.15],Wu:[0,.3,1],c:[.15,.7,0],h:[0,-.5,0],um:.4}],[1,Z]]);
  schw('z_hieb2',[[0,Z],[.36,{...Z,R:[-.06,1.74,.02],W:[0,.4,-1],Wu:[0,-1,-.4],c:[-.18,0,0]}],[.53,{...Z,R:[-.03,1.3,.48],W:[0,.15,1],Wu:[0,1,0],c:[.22,0,0],um:.4}],[.64,{...Z,R:[-.02,.98,.4],W:[0,-.65,.75],Wu:[0,.75,.65],c:[.42,0,0],h:[-.25,0,0],um:.5}],[1,Z]]);
  schw('z_hieb3',[[0,Z],[.3,{...Z,R:[.14,1.3,.12],W:[.8,.5,-.4],Wu:[.4,-.4,.4],c:[-.02,.7,0],h:[0,-.55,0]}],[.48,{...Z,R:[-.02,1.22,.45],W:[.3,.05,1],Wu:[.9,.4,0],c:[.1,0,0],um:.4}],[.62,{...Z,R:[-.32,1.12,.2],W:[-1,.1,.1],Wu:[0,.3,1],c:[.1,-.75,0],h:[0,.55,0],um:.4}],[1,Z]]);
  clip('z_block',16,t=>{const s=S(t*T);return oben({R:[-.24,1.42+s*.01,.32],W:[.95,.25,.12],Wu:[0,-.2,1],zwei:.42,c:[.05,-.1,0],h:[.08,.1,0]})});
  /* Spieß */const P0={R:[-.22,1.08,-.02],W:[.12,.1,1],Wu:[0,1,0],zwei:.46,c:[.05,-.55,0],h:[0,.5,0]};
  clip('p_steh',16,t=>{const s=S(t*T);return oben({R:[-.27,1.12,.2],W:[0,1,.03],Wu:[0,0,-1],L:[.25,.92,.05],c:[.01+s*.01,0,0],h:[-.02,s*.14,0]})});
  clip('p_geh',16,t=>{const s=S(t*T);return oben({R:[-.26,1.18,.16],W:[-.05,1,-.12],Wu:[0,0,-1],L:[.26,.93,.06-s*.16],c:[.04,-s*.1,0]})});
  clip('p_lauf',16,t=>{const s=S(t*T);return oben({...P0,W:[.08,.3,1],R:[-.24,1.05+Math.abs(s)*.04,-.05],c:[.16,-.4-s*.08,0],h:[-.12,.35,0]})});
  clip('p_wacht',16,t=>{const s=S(t*T);return oben({...P0,R:[-.22,1.08+s*.01,-.02+s*.015]})});
  schw('p_stoss',[[0,P0],[.35,{...P0,R:[-.26,1.12,-.24],W:[.12,.06,1],c:[0,-.8,0],h:[0,.75,0]}],[.52,{...P0,R:[-.06,1.24,.34],W:[.03,-.02,1],zwei:.2,c:[.16,-.05,0],h:[0,.05,0]}],[.62,{...P0,R:[-.07,1.22,.3],W:[.03,-.03,1],zwei:.24,c:[.14,-.1,0]}],[1,P0]]);
  schw('p_hieb',[[0,P0],[.38,{...P0,R:[-.2,1.42,-.05],W:[-.1,1,-.1],Wu:[0,.1,1],zwei:.36,c:[-.08,-.4,0]}],[.55,{...P0,R:[-.12,1.12,.2],W:[.05,.0,1],Wu:[0,-1,0],zwei:.36,c:[.24,-.15,0]}],[.64,{...P0,R:[-.12,1.0,.2],W:[.05,-.25,1],Wu:[0,-1,0],zwei:.36,c:[.32,-.12,0]}],[1,P0]]);
  /* Bogen */const B0={L:[.27,.98,.16],S:[.35,-.5,1],Su:[.1,1,.5],R:[-.26,.92,.06],c:[.02,0,0],h:[0,0,0],W:[0,0,1],zug:0},B1={L:[.13,1.42,.52],S:[.06,.02,1],Su:[-.15,1,0],c:[.0,-.75,0],h:[0,.72,0],W:[0,0,1],Rp:[-.8,.2,-.8]};
  clip('b_steh',16,t=>{const s=S(t*T);return oben({...B0,h:[-.02,s*.2,0],c:[.02+s*.01,0,0]})});
  clip('b_geh',16,t=>{const s=S(t*T);return oben({...B0,R:[-.26,.93,.05+s*.17],c:[.05,-s*.1,0]})});
  clip('b_lauf',16,t=>{const s=S(t*T);return oben({...B0,L:[.25,1.05,.24],R:[-.27,1.05,.08+s*.22],c:[.18,-s*.16,0],h:[-.12,0,0]})});
  clip('b_wacht',2,()=>oben({...B1,R:[.05,1.4,.32],zug:.02,pf:1,c:[0,-.5,0],h:[0,.48,0]}));
  schw('b_schuss',[[0,{...B0,pf:0}],[.16,{...B0,R:[-.24,1.5,-.12],L:[.24,1.1,.28],c:[0,-.25,0],pf:0}],[.32,{...B1,L:[.14,1.28,.44],R:[.08,1.3,.26],zug:.0,pf:1,c:[0,-.45,0],h:[0,.4,0]}],[.58,{...B1,R:[-.1,1.47,-.02],zug:.36,pf:1}],[.78,{...B1,R:[-.11,1.47,-.03],zug:.37,pf:1}],[.8,{...B1,R:[-.14,1.48,-.06],zug:0,pf:0}],[.88,{...B1,R:[-.28,1.46,-.14],zug:0,pf:0}],[1,{...B0,pf:0}]],26);
  /* Gewehr im Anschlag, Rohr auf der Schulter */
  const G0={R:[-.2,1.06,.2],W:[.62,-.3,.72],Wu:[.2,1,0],zwei:.27,c:[.04,-.1,0],h:[0,.05,0],um:.04},GA={R:[-.13,1.33,.17],W:[.02,.0,1],Wu:[0,1,0],zwei:.32,c:[.07,-.38,0],h:[-.03,.36,0]};
  clip('g_steh',16,t=>{const s=S(t*T);return oben({...G0,R:[-.2,1.06+s*.006,.2],h:[-.02,s*.3,0]})});
  clip('g_geh',16,t=>{const s=S(t*T);return oben({...G0,R:[-.2+s*.02,1.08,.2],c:[.06,-.1-s*.08,0]})});
  clip('g_lauf',16,t=>{const s=S(t*T);return oben({...G0,W:[.75,.35,.55],R:[-.18+s*.04,1.08+Math.abs(s)*.04,.22],c:[.2,-.1-s*.14,0],h:[-.14,s*.08,0]})});
  clip('g_wacht',16,t=>{const s=S(t*T);return oben({...GA,R:[-.13,1.31+s*.006,.17]})});
  schw('g_schuss',[[0,GA],[.12,{...GA,R:[-.13,1.34,.12],W:[.02,.05,1]}],[.24,GA],[.36,{...GA,R:[-.13,1.34,.12],W:[.02,.05,1]}],[.48,GA],[.6,{...GA,R:[-.13,1.34,.12],W:[.02,.05,1]}],[.75,GA],[1,GA]],20);
  schw('g_hieb',[[0,GA],[.35,{...GA,R:[-.24,1.3,-.05],W:[.35,.25,.9],c:[0,-.8,0],h:[0,.7,0]}],[.52,{...GA,R:[-.04,1.3,.42],W:[-.5,.1,.85],c:[.2,.3,0],h:[0,-.2,0]}],[1,GA]]);
  const RA={R:[-.25,1.4,.22],W:[.02,.03,1],Wu:[0,1,0],zwei:.24,c:[.05,-.3,0],h:[0,.3,0]};
  clip('r_steh',16,t=>{const s=S(t*T);return oben({...RA,R:[-.27,1.34+s*.006,.18],W:[.02,.45,1],h:[-.02,.1+s*.2,0],c:[.02,-.12,0]})});
  clip('r_geh',16,t=>{const s=S(t*T);return oben({...RA,R:[-.27,1.34,.18],W:[.02,.4,1],c:[.06,-.12-s*.08,0]})});
  clip('r_lauf',16,t=>{const s=S(t*T);return oben({...RA,R:[-.27,1.34+Math.abs(s)*.04,.18],W:[.02,.4,1],c:[.18,-.12-s*.12,0],h:[-.12,.1,0]})});
  clip('r_wacht',16,t=>{const s=S(t*T);return oben({...RA,R:[-.25,1.4+s*.006,.22]})});
  schw('r_schuss',[[0,RA],[.38,RA],[.46,{...RA,R:[-.25,1.44,.08],W:[.02,.16,1],c:[-.12,-.34,0]}],[.47,{...RA,mag:0}],[.7,{...RA,mag:0}],[1,{...RA,mag:0}]],20);
  /* zu Pferd */const L0={R:[-.3,1.02,.1],W:[-.05,1,.12],Wu:[0,0,-1],L:[.14,1.12,.32],S:[.7,.05,.7],c:[.03,0,0]},L1={R:[-.27,1.12,.06],W:[.06,-.04,1],Wu:[0,1,0],L:[.14,1.16,.32],S:[.45,0,1],c:[.26,-.18,0],h:[-.18,.15,0],um:.7};
  clip('l_steh',16,t=>{const s=S(t*T);return oben({...L0,h:[0,s*.15,0]})});clip('l_lauf',16,t=>{const s=S(t*T);return oben({...L0,W:[-.05,1,.35+s*.04],c:[.14+s*.04,0,0],h:[-.1,0,0],um:.7})});clip('l_senk',16,t=>{const s=S(t*T);return oben({...L1,W:[.06,-.04+s*.025,1]})});
  schw('l_stoss',[[0,L1],[.3,{...L1,R:[-.32,1.16,-.16],c:[.1,-.5,0]}],[.5,{...L1,R:[-.1,1.2,.42],c:[.35,.2,0],W:[.04,-.12,1]}],[1,L1]]);
  /* gemeinsam */const TT=(a)=>({R:[-.42,1.28,.08+a],W:[-.6,.1,.6],L:[.45,1.3,.1],S:[.5,.3,.8],c:[-.05,0,0],h:[-.15,.1,0]});
  clip('tot_o1',20,t=>oben(schl([[0,G],[.35,{...TT(.2),R:[-.35,1.5,.25],L:[.35,1.5,.25],h:[-.4,0,0]}],[.75,{R:[-.62,1.34,-.06],W:[-.8,.4,.3],L:[.6,1.22,-.05],S:[.2,.4,.9],c:[-.05,.05,0],h:[-.05,.5,0]}],[1,{R:[-.66,1.32,-.08],W:[-.8,.5,.2],L:[.62,1.2,-.08],S:[.2,.4,.9],c:[0,.05,0],h:[.05,.6,0]}]],t,0)),0);
  clip('tot_o2',20,t=>oben(schl([[0,G],[.4,{R:[-.2,1.05,.28],W:[-.3,-.7,.5],L:[.15,1.15,.24],S:[.3,-.3,.8],c:[.35,0,0],h:[.35,0,0]}],[.8,{R:[-.5,1.45,.1],W:[-.4,.9,.1],L:[.45,1.5,.12],S:[.3,.2,.9],c:[.05,.1,0],h:[-.1,.5,0]}],[1,{R:[-.52,1.46,.08],W:[-.4,.9,.05],L:[.48,1.5,.1],S:[.3,.2,.9],c:[0,.1,0],h:[0,.6,0]}]],t,0)),0);
  clip('flug_o',12,t=>{const s=S(t*T),c=Cc(t*T);return oben({R:[-.55,1.45+s*.2,.1+c*.15],W:[-.6,.6,c*.5],L:[.55,1.45-s*.2,.1-c*.15],S:[.8,.2,.4],c:[s*.15,c*.2,0],h:[-.2,0,0]})});
  clip('jubel',16,t=>{const s=Math.abs(S(t*T));return oben({R:[-.26,1.72+s*.14,.1],W:[-.05,1,.1],Wu:[0,0,-1],L:[.3,1.3+s*.05,.2],S:[.7,.3,.7],c:[-.08,0,0],h:[-.3,0,0]})});
  clip('kletter_o',16,t=>{const s=S(t*T);return oben({R:[-.17,1.5+s*.22,.36],W:[-.3,.2,-.9],L:[.17,1.5-s*.22,.36],S:[.8,-.2,-.6],c:[.08,0,0],h:[-.45,0,0]})});
  /* Pferd */
  const pf=(name,n,P,loop=1)=>clip(name,n,t=>{const p=P(t),o=leer(),bq=qE(p.nx||0,0,p.nz||0),bp=PRUH[0].clone().add(new V3(0,p.y||0,p.z||0));setzB(o,0,bq,bp,PRUH[0]);const kind=(b,par,pq,pp,r)=>{const q=pq.clone().multiply(r),w=PRUH[b].clone().sub(PRUH[par]).applyQuaternion(pq).add(pp);setzB(o,b,q,w,PRUH[b]);return[q,w]};const h=kind(1,0,bq,bp,qE(p.hals||0,p.hy||0,0));kind(2,1,h[0],h[1],qE(p.kopf||0,0,0));kind(3,0,bq,bp,qE(p.schw||0,0,p.sz||0));kind(16,0,bq,bp,qE(p.dk||0,0,0));[4,7,10,13].forEach((b,i)=>{const v=p.b[i],a=kind(b,0,bq,bp,qE(v[0],0,0)),c=kind(b+1,b,a[0],a[1],qE(v[1],0,0));kind(b+2,b+1,c[0],c[1],qE(v[2],0,0))});return o},loop);
  /* Wolf und Bär laufen weiter mit den einfachen Bewegungen */
  const bv=(a,A,vor)=>{const s=S(a),c=Cc(a),h=Math.max(0,c);return vor?[-s*A,h*A*1.7,h*A*1.2]:[-s*A,-h*A*.0+Math.max(0,c)*A*.55,h*A*1.0]};
  pf('pf_geh',16,t=>{const a=t*T;return{y:Math.abs(S(a*2))*.015,hals:.05+S(a*2)*.05,kopf:0,schw:.1,sz:S(a)*.1,b:[bv(a,.34,1),bv(a+Math.PI*1.5,.32,0),bv(a+Math.PI,.34,1),bv(a+Math.PI*.5,.32,0)]}});
  pf('pf_lauf',16,t=>{const a=t*T;return{y:S(a)*.075,nx:-Cc(a)*.085,hals:.22+Cc(a)*.12,kopf:-.18,schw:.75+S(a)*.12,dk:S(a)*.18,b:[bv(a+.5,.8,1),bv(a+3.4,.75,0),bv(a,.85,1),bv(a+3.9,.78,0)]}});
  pf('pf_tot',20,t=>{const e=sstep(0,.7,t);return{y:-.8*e,nz:1.45*e,hals:.25*e+S(t*9)*.15*(1-t),kopf:.1,schw:.1,b:[[-.3*e,.7*e,.3],[.2*e,.4*e,0],[-.6*e,.9*e,.3],[.35*e,.3*e,0]]}},0);
  /* Schnellfeuerkanone aus der Hüfte und Schwebebike */{const Zi={R:[-.27,1.0,.1],W:[.05,.02,1],Wu:[0,1,0],zwei:.4,c:[.06,-.3,0],h:[0,.26,0]},Ru={R:[-.27,.98,.08],W:[.2,-.2,1],Wu:[0,1,0],zwei:.4,c:[.02,-.2,0],h:[0,.15,0]};
  clip('m_steh',16,t=>{const s=S(t*T);return oben({...Ru,c:[Ru.c[0]+s*.012,Ru.c[1],0],h:[-.02,.08+s*.16,0]})});clip('m_geh',16,t=>{const s=S(t*T);return oben({...Ru,c:[.06,Ru.c[1]-s*.08,0],um:.2})});
  clip('m_lauf',16,t=>{const s=S(t*T);return oben({...Ru,R:[Ru.R[0],Ru.R[1]+.06+Math.abs(s)*.03,Ru.R[2]+s*.03],c:[.2,-s*.16-.05,0],h:[-.14,s*.1,0],um:.75})});clip('m_wacht',16,t=>{const s=S(t*T);return oben({...Zi,R:[Zi.R[0],Zi.R[1]+s*.008,Zi.R[2]]})});
  schw('m_schuss',[[0,Zi],[.12,{...Zi,R:[Zi.R[0],Zi.R[1]+.02,Zi.R[2]-.07],c:[-.02,Zi.c[1]-.05,0]}],[.5,Zi],[.62,{...Zi,R:[Zi.R[0],Zi.R[1]+.02,Zi.R[2]-.07]}],[1,Zi]],14);schw('m_schlag',[[0,Zi],[.3,{...Zi,R:[-.3,1.25,-.05],W:[.5,.5,.6],c:[0,-.7,0]}],[.5,{...Zi,R:[.02,1.25,.4],W:[1,.1,.2],c:[.18,.4,0]}],[1,Zi]])}
  const nb=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]];pf('bk_steh',16,t=>({y:S(t*T)*.02,b:nb}));pf('bk_geh',16,t=>({y:S(t*T)*.02,nx:.03,b:nb}));pf('bk_lauf',16,t=>({y:S(t*T)*.03,nx:.05+S(t*T*2)*.012,b:nb}));pf('bk_tot',20,t=>{const e=sstep(0,.7,t);return{y:-.62*e,nz:1.1*e,nx:.15*e,b:nb}},0);
  reitClips();
  const w=KNN*3,h=BILD.length,D=new Float32Array(w*h*4);BILD.forEach((b,i)=>D.set(b,i*w*4));animTex=new THREE.DataTexture(D,w,h,THREE.RGBAFormat,THREE.FloatType);animTex.needsUpdate=true;BILD.length=0}

/* ---------- Material: Stahl, Kettengeflecht, Wappentuch, Leder, Fell ---------- */
const TEAMF=[{n:'Haus Sonnenfels',f:'#ffc93c',h:'#2f63d6'},{n:'Haus Sparrenberg',f:'#ff5b45',h:'#c22a1c'}];
const ANIV=`attribute float aB;attribute vec4 aC,aV,i0,i1,i2,i3;uniform sampler2D tAn;varying vec3 vCo;varying vec3 vV,vVn;varying vec3 vIn;
mat3x4 kb(float f,int b){float a=floor(f);float t=f-a;int y=int(a);int x=b*3;mat3x4 A=mat3x4(texelFetch(tAn,ivec2(x,y),0),texelFetch(tAn,ivec2(x+1,y),0),texelFetch(tAn,ivec2(x+2,y),0));
 #ifdef NAH
 if(t>.01){mat3x4 B=mat3x4(texelFetch(tAn,ivec2(x,y+1),0),texelFetch(tAn,ivec2(x+1,y+1),0),texelFetch(tAn,ivec2(x+2,y+1),0));A=A*(1.-t)+B*t;}
 #endif
 return A;}
bool obn(int b){return (b>0&&b<9)||b==15||b==16||b>18;}
vec3 mP(mat3x4 m,vec3 p){return vec4(p,1.)*m;}vec3 mN(mat3x4 m,vec3 n){return vec4(n,0.)*m;}
vec3 qrt(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
/* Knochen f, überblendet mit g um w. i3.z über 1.5 trägt zwei Gewichte: Unterkörper (Gangart) und Oberkörper getrennt */
mat3x4 km(float f,float g,float w,int b){mat3x4 A=kb(f,b);
 #ifdef NAH
 if(w>.004)A=A*(1.-w)+kb(g,b)*w;
 #endif
 return A;}
void figur(vec3 p,vec3 n,out vec3 P,out vec3 N){float wl=i3.z,wu=i3.z;if(i3.z>1.5){wl=floor(i3.z-2.)/255.;wu=fract(i3.z);}
 #ifdef ROSS
 mat3x4 m=km(i1.x,i3.x,wl,int(aB+.5));P=mP(m,p);N=mN(m,n);
 #else
 int b=int(aB+.5);if(obn(b)){mat3x4 H=km(i1.x,i3.x,wl,0),m=km(i1.y,i3.y,wu,b);P=mP(H,mP(m,p));N=mN(H,mN(m,n));}else{mat3x4 m=km(i1.x,i3.x,wl,b);P=mP(m,p);N=mN(m,n);}
 #endif
 P*=i2.w;vec4 q=vec4(i2.xyz,sqrt(max(0.,1.-dot(i2.xyz,i2.xyz))));if(dot(i2.xyz,i2.xyz)>1e-5){vec3 c=vec3(0.,.95,0.);P=qrt(q,P-c)+c;N=qrt(q,N);}float s=sin(i0.w),k=cos(i0.w);P=vec3(P.x*k+P.z*s,P.y,-P.x*s+P.z*k)+i0.xyz;N=normalize(vec3(N.x*k+N.z*s,N.y,-N.x*s+N.z*k));}
`;
const WAPPEN=`vec3 wappen(vec2 q,float tm,float rep){q=(floor(q*9.)+.5)/9.;vec3 bl=vec3(.03,.13,.62),go=vec3(.92,.56,.05),ro=uHaus,we=vec3(.86,.8,.66);
 if(rep>1.5){vec3 g=tm<.5?bl:ro,k=tm<.5?go:we;return mix(g,k,smoothstep(-3.52,-3.56,q.y)*smoothstep(-3.82,-3.78,q.y));}
 if(rep>.5)q=mod(q+vec2(1.6),3.2)-1.6;
 if(tm<.5){float r=length(q-vec2(0.,.18)),a=atan(q.y-.18,q.x);float st=.42+.16*(1.-abs(fract(a*TAU2*12.)*2.-1.));float s=smoothstep(st+.02,st-.02,r);float ri=smoothstep(.31,.3,r)*smoothstep(.255,.265,r);return mix(bl,go,s*(1.-ri*.85));}
 float y=q.y+abs(q.x)*.78;float c=smoothstep(.02,-.02,abs(y-.55)-.13)+smoothstep(.02,-.02,abs(y-.05)-.13);return mix(ro,we,clamp(c,0.,1.));}`.replaceAll('TAU2','.159155');
/* Farbtafel: je Stoff eine Farbe für Team 0 und Team 1 */
const FTAF=[['#aebac6'],['#7f8a96'],['#2f63d6','#d0342a'],['#e9dcb8','#e2cdb4'],['#8a5a34'],['#a9743f'],['#f1c49a'],['#f4c21f'],['#1a171f'],['#ffd23a','#fff2dc'],['#eef4fa'],['#ffc21f','#e8402e'],['#8a5a34'],['#2c2028'],['#2f63d6','#d0342a'],['#f7f2e6'],['#6d7884'],['#2350b4','#a4261e'],['#ffd23a','#d0342a'],['#2f63d6','#fff2dc'],['#d8a82a','#d8c8a8'],['#c9342a'],['#5c3a20'],['#d3dde6'],['#6b3f20'],['#5d7a45','#7a6a4c'],['#46603a','#5e5038'],['#7f9a58','#94835e'],['#3a3d42'],['#565b62'],['#2b2d31']];
const ftU={value:[]};for(const t of[0,1])for(let i=0;i<64;i++)ftU.value.push(lin(((FTAF[i]||['#888888'])[t]||(FTAF[i]||['#888888'])[0])));
const FTV=`uniform vec3 uFt[128];vec3 stoff(float m,float sd,float tm){int k=int(m+.5);vec3 c=uFt[k+(tm>.5?64:0)];
 if(k==6||k==38)c*=mix(vec3(1.),vec3(.62,.5,.42),step(.72,sd)*.8);else if(k==12)c=sd<.3?vec3(.27,.12,.05):sd<.5?vec3(.1,.075,.065):sd<.72?vec3(.5,.3,.14):sd<.88?vec3(.78,.74,.66):vec3(.36,.2,.1);else if(k==13)c=sd<.72?vec3(.045,.03,.035):vec3(.6,.55,.46);else if(k==24)c=sd<.4?vec3(.15,.06,.025):sd<.7?vec3(.42,.2,.06):vec3(.5,.5,.48);if(k==31){c=sd<.3?vec3(.09,.04,.022):sd<.5?vec3(.03,.024,.024):sd<.72?vec3(.13,.075,.045):sd<.88?vec3(.3,.29,.29):vec3(.085,.045,.03);}return c;}
`;
function kriegerMat(nah,ross){const m=new THREE.MeshStandardMaterial({envMapIntensity:1});m.userData.u={tAn:{value:animTex},uFt:ftU,uNight:U.uNight};const def=(nah?'#define NAH\n':'')+(ross?'#define ROSS\n':'');
  return patch(m,'krieger'+(nah?1:0)+(ross?1:0),s=>{
    s.vertexShader=def+rep(s.vertexShader,[['#include <common>','#include <common>\nvarying float vM;\n'+ANIV+FTV],['#include <beginnormal_vertex>','vec3 fP,fN;figur(position,normal,fP,fN);vec3 objectNormal=fN;'],['#include <begin_vertex>','vec3 transformed=fP;vM=floor(aC.b*255.+.5);vCo=stoff(vM,fract(i1.z),floor(i1.z));vV=aV.xyz+aV.w*0.;vVn=normal;vIn=vec3(i1.zw,i3.w);']]);
    s.fragmentShader=rep(s.fragmentShader,[['#include <common>','#include <common>\nuniform float uNight;varying float vM;varying vec3 vCo;varying vec3 vV,vVn;varying vec3 vIn;\n'+WUE],
     ['#include <map_fragment>',`float mt=floor(vM+.5);vec3 vn=vVn/max(abs(vVn.x),max(abs(vVn.y),abs(vVn.z)));vec3 ce=floor(vV-vn*.5+.0005);float h=h31(ce+floor(fract(vIn.x)*31.));vec3 c=vCo;bool me=mt<1.5||mt==10.||mt==16.||mt==23.||mt==32.||mt==33.||mt==42.||mt==48.||mt==55.;if(mt==1.)c*=mod(ce.x+ce.y+ce.z,2.)<.5?1.12:.82;c*=.88+.22*h;c*=1.-.13*rand(vV,vn);if(vIn.z>1.5){float st=step(1.-(vIn.z-2.),h);c=mix(c,vec3(.36,.35,.325)*(.62+.55*h)*(.72+.6*dot(c,vec3(.3,.5,.2))),st);}else if(vIn.z>.01)c=mix(c,vec3(.42,.74,.98)*(.75+.4*h),step(1.-vIn.z,h)*.85);else if(vIn.z<-.01)c=mix(c,vec3(.03,.025,.024)*(.7+.9*h),step(1.+vIn.z,h));vec3 em=vec3(0.);if(mt>56.5){em=c*(mt>58.5?3.2:mt>57.5?2.9:2.1);if(vIn.z<-.01||vIn.z>1.5)em*=.05;c*=vIn.z>1.5?1.:.3;}else if(mt>31.5)em=c*(.04+.14*uNight);if(vIn.y<-1.5){if(fract((floor(gl_FragCoord.x*.5)+floor(gl_FragCoord.y*.5))*.5)<.25)discard;c=vec3(.1,.6,.9);em=c*.3;}c=mix(c,vec3(1.,.12,.06),max(0.,vIn.y)*.6);diffuseColor.rgb=c;`],['#include <emissivemap_fragment>','totalEmissiveRadiance+=em;'],
     ['#include <roughnessmap_fragment>','float roughnessFactor=me?.42:.9;'],['#include <metalnessmap_fragment>','float metalnessFactor=me?.35:0.;']])})}
function kriegerTiefe(ross){const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.userData.u={tAn:{value:animTex}};return patch(d,'kriegerT'+(ross?1:0),s=>{s.vertexShader=(ross?'#define ROSS\n':'')+rep(s.vertexShader,[['#include <common>','#include <common>\n'+ANIV],['#include <begin_vertex>','vec3 fP,fN;figur(position,vec3(0.,1.,0.),fP,fN);vec3 transformed=fP;vCo=aC.rgb;vV=aV.xyz;vVn=vec3(0.);vIn=vec3(0.);']])})}

/* ---------- Instanzen je Truppenart und Entfernungsstufe ---------- */
const ARTEN=['schwert','spiess','bogen','ritter','reiter','gewehr','pzf','scharf','pferd'],HAUF={};
let hafMat=null,hafMax=0;
function initHaufen(max){const mats=hafMat=[];hafMax=max;for(const r of[0,1])mats.push([kriegerMat(0,r),kriegerMat(1,r),kriegerTiefe(r)]);for(const r of mats)for(const m of[r[0],r[1]])ENVM.push({m,k:1.15});
  for(const a of ARTEN)haufen(a)}
/* Zukunftstruppen entstehen erst, wenn sie zum ersten Mal zu sehen sind */
function haufen(a){const mats=hafMat,max=hafMax,ross=istRoss(a)?1:0;if(!ARTEN.includes(a))ARTEN.push(a);{{const voll=a==='bike'?bikeZ():a==='pferd'?pferdV():mannV(a),fern=a==='bike'?bikeZ(1):a==='pferd'?pferdV(1):fernV(a);HAUF[a]=[2,1,0,-1].map(F=>{const g0=F<0||a==='pferd'&&F===0?fern:voll,g=new THREE.InstancedBufferGeometry();for(const k of['position','normal','aC','aV','aB'])g.setAttribute(k,g0.attributes[k]);g.setIndex(g0.index);const n=F===2?40:F===1?110:F===0?200:max,I={};for(const k of['i0','i1','i2','i3']){I[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,I[k])}g.instanceCount=0;
      const m=new THREE.Mesh(g,mats[ross][F===2?1:0]);m.customDepthMaterial=mats[ross][2];m.frustumCulled=false;m.castShadow=m.receiveShadow=true;scene.add(m);return{m,g,I,n:0,max:n,tri:g0.index.count/3}})}}return HAUF[a]}
function hStart(){for(const a of ARTEN)for(const l of HAUF[a])l.n=0}
function hPut(a,lod,x,y,z,h,fl,fu,sd,blitz,q,sk,pl,pu,bl,zu=0){if(!HAUF[a])haufen(a);let L=HAUF[a][lod];while(L.n>=L.max&&lod<3)L=HAUF[a][++lod];if(L.n>=L.max)return;const i=L.n++*4,I=L.I,A=I.i0.array,B=I.i1.array,D=I.i2.array,E=I.i3.array;A[i]=x;A[i+1]=y;A[i+2]=z;A[i+3]=h;B[i]=fl;B[i+1]=fu;B[i+2]=sd;B[i+3]=blitz;D[i]=q?q.x:0;D[i+1]=q?q.y:0;D[i+2]=q?q.z:0;D[i+3]=sk;E[i]=pl;E[i+1]=pu;E[i+2]=bl;E[i+3]=zu}
function hEnde(){for(const a of ARTEN)for(const l of HAUF[a]){l.g.instanceCount=l.n;l.m.visible=l.n>0;if(l.n)for(const k in l.I){const t=l.I[k];t.clearUpdateRanges();t.addUpdateRange(0,l.n*4);t.needsUpdate=true}}}
const cf=(n,t)=>{const c=CLIP[n];return c.s+(c.loop?((t%1)+1)%1*c.n:clamp(t,0,1)*c.n)};
