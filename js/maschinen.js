/* ========== Fahrzeuge aus „Voxel-Panzer“: Läufer, Gleiter, Schwebepanzer, Flieger und Werkstatt-Roboter ==========
   Bauteile und Bewegung stammen unverändert aus dem Artefakt „Voxel-Panzer“ (Abschnitt „Originale“).
   Darum herum: ein Übersetzer auf Würfelnetze, Material, Partikel und Einheiten der Heldenhalle.
   Jede Maschine ist für das Spiel eine ganz normale Einheit der Art „panzer“ (Klasse Maschine unten). */
const Bauteil0=VoxPart,blitz0=(...a)=>bolt(...a);
const MASCH={};                                   // Art -> {bau(): Fahrzeug}
(()=>{
const VS=.16,NP=THREE.Vector3;let MU=null;         // Würfelgröße wie bei den Panzern hier; MU = Einheit, die gerade gebaut oder bewegt wird
const V3=(x,y,z)=>new NP(x,y,z),noise=rausch,hash=hsh,player=null;
/* Lacke: Grundfarben wie im Original, Leuchtstreifen in der Farbe der Seite */
const SKINS={titan:{base:['#64728c'],dark:'#343d4e',light:'#a9b8d0'},weissgold:{base:['#e8edf2'],dark:'#3d4757',light:'#ffffff'},violett:{base:['#5a3a9c'],dark:'#2d1b56',light:'#9670e0'},gift:{base:['#3d4b37'],dark:'#222c1f',light:'#728a63'},magma:{base:['#5b4a4f'],dark:'#2f2629',light:'#8d767a'},kupfer:{base:['#8a4b2c','#9a5835','#7a4028'],dark:'#33241f',light:'#d08a58'},rost:{base:['#a03a24','#8a3a26','#7c4a30'],dark:'#2c2a2c',light:'#d9784a'},sonne:{base:['#d0a03a'],dark:'#6e4f17',light:'#ffdf86'},orange:{base:['#ff8a1f'],dark:'#b85a0a',light:'#ffb766'},oliv:{base:['#5d6b38'],dark:'#424d27',light:'#7f904d'},winter:{base:['#e7ebee','#b9c2c9','#8f9aa3'],dark:'#79838b',light:'#f7f9fa'},feuer:{base:['#b4342b','#8e2620'],dark:'#5e1a16',light:'#e0574a'},wueste:{base:['#b39965'],dark:'#87714a',light:'#d3bb8a'}};
const GLUT=['#2ae6ff','#ff5a24'];
/* Netze je Art und Seite nur einmal bauen. Beim zweiten Mal bleiben die Bauteile leer und das fertige Netz kommt aus dem Vorrat */
const VORRAT={};let BAU_=null;
const farbe_=(skin,team)=>{const f=lackFarbe({...SKINS[skin],x:{...FIXED,glow:hexZ(GLUT[team])+0x1000000,blueL:hexZ(FIXED.blueL)+0x1000000,tail:hexZ(FIXED.tail)+0x1000000}});return v=>v.k==='eyeW'||v.k==='eyeB'?f({...v,k:v.alt||'base'}):f(v)};
class VoxPart extends Bauteil0{
  constructor(pid){super(pid);this.leer=!!BAU_&&BAU_.voll}
  box(...a){return this.leer?this:super.box(...a)}put(...a){return this.leer?this:super.put(...a)}
  eye(x,y,z,k,alt){const v=this.m.get(x+','+y+','+z);if(v){v.k=k;v.alt=alt}}
  build(mat){const n=BAU_.i++,G=BAU_.G,g=G[n]||(G[n]=voxGeo([{p:this}],1,BAU_.f)),m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return this.mesh=m}
  recolor(){}tread(o){const u=MU.mat.userData.u;this.links?u.uOL.value=o:u.uOR.value=o}}
const glasMat=o=>{const m=voxMat({r:.3});m.transparent=true;m.opacity=o;m.depthWrite=false;return m};
/* Partikel und Klang */
const fc_=new THREE.Color(),fcol=(c,k)=>{fc_.set(c);return[fc_.r*k,fc_.g*k,fc_.b*k]};
const fx={spawn(o){if(MU.near===false)return;part(o.x,o.y,o.z,{c:fcol(o.color,o.mode==='puff'?1:4),a:1,s0:o.size*(o.mode==='puff'?1.2:.6),s1:o.size*(o.mode==='puff'?2.4:.2),l:o.life,v:[o.vx||0,o.vy||0,o.vz||0],k:o.mode==='puff'?0:1,g:o.g||0,d:o.drag||1})}};
const deb={spawn(o){if(MU.near===false)return;part(o.x,o.y,o.z,{c:PCOL.dust.map(q=>q*R(.8,1.2)),s0:o.size*1.6,s1:o.size*5,l:o.life*1.6,a:.4,v:[o.vx,o.vy,o.vz],d:o.drag||2})}};
const nearCam=()=>1,boom=(v,f,t)=>{if(MU.near!==false)SND.burst(MU.p.x,MU.p.z,{v:Math.min(.7,v),f,t:Math.max(.08,t),sub:f<900?60:0,r:2600})},zap=()=>{},bolt=(a,b,c)=>blitz0(a,b,fcol(c,5),.05,.1,0),beamSpark=()=>{};
const demolish=()=>0,ownOf=()=>null,targetsOf=()=>[];

/* ==================== Originale aus „Voxel-Panzer“ ==================== */
const FIXED={track:'#2a2a2d',trackL:'#4d4d52',wheel:'#3b3b3e',hub:'#70757a',metal:'#5c6267',black:'#141414',white:'#f5f5f5',lamp:'#ffe08a',wood:'#8a6a42',rope:'#a88f5c',glass:'#8fd3ff',rotor:'#2b2f33',tail:'#ff3b30',chrome:'#d3dade'};
const FIRE=['#fff3b0','#ffd23a','#ff9a2e','#ff5a1f','#d9381e'];
const SAND=['#d7ad7c','#c99d6c','#e2bb8c','#b98f62'];
Object.assign(FIXED,{carbon:'#23262b',seat:'#b5302a',leder:'#a8683a',amber:'#ffae2b',blueL:'#2f7bff',bluS:'#1f56c4',redS:'#d42a22',gold:'#d9a93a',flam1:'#ffd23a',flam2:'#ff7a1f',redL:'#ff3b30',tan:'#c7a878',led:'#dff3ff',violet:'#7a3df0',neon:'#c8ff3a',feder:'#ffcf2e',helm:'#f4c21f',haut:'#f1c08a'});
Object.assign(FIXED,{skinT:'#f1c08a',helmet:'#ffc400',dyn:'#d9381e',warn:'#ff8a1f',steel:'#8a9096',coal:'#2a2622',rust:'#8a4a2a',rubb:'#8f877a'});
Object.assign(FIXED,{khaki:'#9a8f6a',redM:'#c9342a',yelM:'#f4c21f',greenA:'#8fe36a',skirt:'#2a2d31',canvas:'#8b8465'});
class Mover{
  rig(){
    this.mat=MU.mat;this.root={position:MU.root.position,rotation:MU.root.rotation,visible:true,add:m=>MU.root.add(m),updateMatrixWorld:f=>MU.root.updateMatrixWorld(f)};this.body=new THREE.Group();MU.body.add(this.body);
    this.vox=new THREE.Group();this.vox.scale.setScalar(VS);this.vox.position.y=.05;this.body.add(this.vox);
    Object.assign(this,{heading:0,speed:0,vy:0,yaw:0,yawT:0,recoil:0,pitch:0,roll:0,pv:0,rv:0,flash:0,alive:true,podI:0,yawRate:3,yawLim:0});
  }
  gun(tp,pp,mz){
    this.turret=new THREE.Group();this.turret.position.set(...tp);this.turret.add(this.P.tur.build(this.mat));this.vox.add(this.turret);
    this.pivot=new THREE.Group();this.pivot.position.set(...pp);this.turret.add(this.pivot);
    this.slide=new THREE.Group();this.pivot.add(this.slide);this.slide.add(this.P.bar.build(this.mat));
    this.muzzle=new THREE.Object3D();this.muzzle.position.z=mz;this.slide.add(this.muzzle);
    this.elev=this.elevT=this.elDef;
  }
  setLook(skin,eyes){this.skin=skin;this.eyes=eyes;for(const k in this.P)this.P[k].recolor(SKINS[skin],eyes)}
  addVel(v){v.x+=Math.sin(this.heading)*this.speed;v.z+=Math.cos(this.heading)*this.speed;v.y+=this.vy}
  kick(a){const f=a&&a.mg?.2:1;this.recoil=a&&a.mg?.5:1;this.pv-=f*Math.cos(this.yaw);this.rv+=f*Math.sin(this.yaw)}
  aim(dt){
    if(this.yawLim)this.yawT=clamp(this.yawT,-this.yawLim,this.yawLim);
    this.yaw=wrap(this.yaw+clamp(wrap(this.yawT-this.yaw),-this.yawRate*dt,this.yawRate*dt));
    this.elev+=clamp(this.elevT-this.elev,-1.6*dt,1.6*dt);
    this.turret.rotation.y=this.yaw;this.pivot.rotation.x=-this.elev;
    this.recoil=Math.max(0,this.recoil-dt*4.5);this.slide.position.z=-Math.pow(this.recoil,1.6)*(this.recK||2.2);
    
  }
}
function buildHeli(){
  const hull=new VoxPart(21),rot=new VoxPart(22),tail=new VoxPart(23),tur=new VoxPart(24),bar=new VoxPart(25);
  hull.box(-7,7,2,14,-9,13,'base',(x,y,z)=>(x/6.6)**2+((y-8)/5.6)**2+((z-2)/10.5)**2<=1);
  for(const v of hull.m.values()){
    if(v.y<=3)v.k='dark';
    if(v.z>=4&&v.y>=8&&Math.abs(v.x)<=5)v.k=(v.x===0||v.z===8)?'dark':'glass';
  }
  // Augen auf der Kanzel
  const zTop=(x,y)=>{for(let z=13;z>-9;z--)if(hull.m.has(hull.key(x,y,z)))return z;return null};
  for(const s of[1,-1]){
    for(let xa=2;xa<=4;xa++)for(let y=9;y<=10;y++){const z=zTop(s*xa,y);if(z!==null)hull.eye(s*xa,y,z,'eyeW','glass')}
    for(const [xa,y] of [[2,9],[3,9],[2,10]]){const z=zTop(s*xa,y);if(z!==null)hull.eye(s*xa,y,z,'eyeB','glass')}
  }
  // Heckausleger, Leitwerk
  for(let z=-26;z<=-7;z++){const w=z>-17?2:1,y0=z>-17?8:9;hull.box(-w,w,y0,11,z,z,'base');hull.paint(0,11,z,'light')}
  hull.box(-1,0,12,17,-27,-24,'base');
  for(let z=-27;z<=-24;z++){hull.paint(-1,17,z,'light');hull.paint(0,17,z,'light')}
  hull.box(-5,5,10,10,-21,-19,'dark');
  // Triebwerk, Mast
  hull.box(-3,3,13,15,-6,3,'dark');
  for(const s of[1,-1])hull.box(s*4,s*4,13,14,-7,-5,'black');
  hull.box(-1,1,16,18,-2,0,'metal');
  // Stummelflügel mit Raketenkapseln
  for(const s of[1,-1]){
    hull.box(s>0?7:-11,s>0?11:-7,6,6,0,4,'dark');
    hull.box(s>0?9:-11,s>0?11:-9,3,5,-3,6,'metal');
    hull.paint(s*10,4,6,'black');hull.paint(s*10,4,-3,'black');
    // Kufen
    hull.box(s*5,s*5,0,0,-7,10,'metal');hull.put(s*5,1,11,'metal');
    hull.box(Math.min(s*4,s*5),Math.max(s*4,s*5),1,5,-3,-3,'metal');
    hull.box(Math.min(s*4,s*5),Math.max(s*4,s*5),1,5,6,6,'metal');
  }
  // Hauptrotor
  rot.box(-1,1,-1,0,-1,1,'black');
  rot.box(-30,30,0,0,-1,0,'rotor',x=>Math.abs(x)>1);
  rot.box(-1,0,0,0,-30,30,'rotor',(x,y,z)=>Math.abs(z)>1);
  for(const d of[28,29,30,-28,-29,-30]){rot.paint(d,0,-1,'lamp');rot.paint(d,0,0,'lamp');rot.paint(-1,0,d,'lamp');rot.paint(0,0,d,'lamp')}
  // Heckrotor
  tail.box(0,0,-6,6,0,0,'rotor');tail.box(0,0,0,0,-6,6,'rotor');tail.put(0,0,0,'black');tail.put(-1,0,0,'metal');
  // Kinn-MG
  tur.box(-2,2,-3,0,-2,2,'dark',(x,y,z)=>x*x+(y+1.5)**2+z*z<=6.3);
  bar.box(-1,1,-1,1,-1,2,'metal');
  for(const s of[1,-1])bar.box(s,s,0,0,3,10,'black');
  return {hull,rot,tail,tur,bar};
}

class Heli extends Mover{
  constructor(skin,eyes){
    super();this.rig();
    const P=this.P=buildHeli();
    this.body.position.y=.9;this.vox.position.y=-.85;
    this.vox.add(P.hull.build(this.mat));
    this.rotor=new THREE.Group();this.rotor.position.set(0,19,-1);this.rotor.add(P.rot.build(this.mat));this.vox.add(this.rotor);
    this.disc=new THREE.Mesh(new THREE.CircleGeometry(31,40),new THREE.MeshBasicMaterial({color:0x222222,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide}));
    this.disc.rotation.x=-Math.PI/2;this.disc.position.set(0,19.5,-1);this.vox.add(this.disc);
    this.tailR=new THREE.Group();this.tailR.position.set(2,15,-25.5);this.tailR.add(P.tail.build(this.mat));this.vox.add(this.tailR);
    Object.assign(this,{kind:'heli',fly:true,elMin:-1.3,elMax:.3,elDef:-.35,camD:10,camH:4.6,ammoList:['mg','rocket','bomb'],yawRate:2.6,yawLim:1.75,altT:4,rotA:0});
    this.gun([0,3.5,9],[0,-1.5,0],11.5);
    this.pods=[1,-1].map(s=>{const o=new THREE.Object3D();o.position.set(s*10,4,7);this.vox.add(o);return o});
    this.bay=new THREE.Object3D();this.bay.position.set(0,1,2);this.vox.add(this.bay);
    this.setLook(skin,eyes);
  }
  update(dt,thr,turn,t,climb){
    const P=this.root.position;
    this.altT=clamp(this.altT+(climb||0)*4.5*dt,0,16);
    this.vy=clamp((this.altT-P.y)*2.4,-6,6);P.y=Math.max(0,P.y+this.vy*dt);
    const air=P.y>.2,prev=this.speed;
    const target=thr*(thr>0?10:5)*(air?1:.25);
    this.speed+=clamp(target-this.speed,-7*dt,7*dt);
    const hd=-turn*1.6*(air?1:.6);
    this.heading+=hd*dt;this.root.rotation.y=this.heading;
    P.x+=Math.sin(this.heading)*this.speed*dt;P.z+=Math.cos(this.heading)*this.speed*dt;
    const a=(this.speed-prev)/Math.max(dt,1e-4);
    this.rotA+=dt*30;this.rotor.rotation.y=this.rotA;this.tailR.rotation.x=this.rotA*1.4;
    const pt=this.speed*.035+a*.012,rt=-hd*(.15+Math.abs(this.speed)*.04);
    this.pv+=((pt-this.pitch)*40-this.pv*7)*dt;this.pitch+=this.pv*dt;
    this.rv+=((rt-this.roll)*40-this.rv*7)*dt;this.roll+=this.rv*dt;
    this.body.rotation.x=this.pitch;this.body.rotation.z=this.roll;
    this.vox.position.y=-.85+(air?Math.sin(t*2.3)*.04:0);
    if(!air&&Math.random()<.5){const a2=Math.random()*6.28,r=R(1.5,3);deb.spawn({x:P.x+Math.sin(a2)*r,y:.15,z:P.z+Math.cos(a2)*r,vx:Math.sin(a2)*R(2,4),vy:R(.2,.8),vz:Math.cos(a2)*R(2,4),drag:3,g:-.2,life:R(.5,1),size:R(.2,.35),color:pick(SAND),mode:'puff'})}
    else if(air&&P.y<5&&Math.random()<.35*(1-P.y/5)){const a2=Math.random()*6.28,r=R(1,3);deb.spawn({x:P.x+Math.sin(a2)*r,y:.15,z:P.z+Math.cos(a2)*r,vx:Math.sin(a2)*R(3,5),vy:R(.2,.6),vz:Math.cos(a2)*R(3,5),drag:3,g:-.1,life:R(.5,1),size:R(.25,.4),color:pick(SAND),mode:'puff'})}
    this.aim(dt);
  }
}

function buildJet(){
  const hull=new VoxPart(31),tur=new VoxPart(32),bar=new VoxPart(33);
  const rad=z=>z>11?Math.max(.5,3.6*(25-z)/14):z<-17?3.6-(-17-z)*.22:3.6;
  for(let z=-23;z<=24;z++){const r=rad(z),ry=r*.85;
    for(let x=-4;x<=4;x++)for(let y=2;y<=12;y++)if((x/(r+.45))**2+((y-7)/(ry+.45))**2<=1)hull.put(x,y,z,y<=5?'dark':'base');
    for(let y=12;y>=2;y--)if(hull.m.has(hull.key(0,y,z))){hull.paint(0,y,z,'light');break}}
  for(const s of[1,-1]){
    // Deltaflügel
    for(let z=-15;z<=4;z++){const xm=Math.round(4+(4-z)*.78);for(let xa=4;xa<=xm;xa++){hull.put(s*xa,6,z,xa===xm||z===-15?'light':'base');if(xa<9)hull.put(s*xa,5,z,'dark')}}
    // Lufteinlässe
    hull.box(s>0?3:-5,s>0?5:-3,5,8,-6,4,'dark');hull.box(s>0?3:-5,s>0?5:-3,5,8,5,5,'black');
    // Höhenleitwerk
    for(let z=-23;z<=-17;z++){const xm=Math.round(4+(-16-z)*.9);for(let xa=3;xa<=xm;xa++)hull.put(s*xa,7,z,xa===xm?'light':'base')}
    // Doppel-Seitenleitwerk
    for(let z=-23;z<=-14;z++){const h=Math.min(7,Math.round((-14-z)*.9));for(let y=10;y<=10+h;y++)hull.put(s*2,y,z,y===10+h?'light':'base')}
    // Raketen unter den Flügeln
    hull.box(s*9,s*9,5,5,-4,0,'metal');hull.box(s*9,s*9,4,4,-8,3,'white');hull.put(s*9,4,4,'black');hull.put(s*9,4,-9,'metal');
  }
  // Kanzel
  hull.box(-3,3,9,13,3,16,'glass',(x,y,z)=>(x/2.4)**2+((z-9.5)/5.2)**2+((y-9)/3.2)**2<=1);
  // Düse
  hull.box(-2,2,5,9,-24,-24,(x,y)=>(Math.abs(x)<=1&&y>=6&&y<=8)?'black':'metal',(x,y)=>!(Math.abs(x)===2&&(y===5||y===9)));
  // Augen an der Nase
  for(const s of[1,-1])for(let z=15;z<=17;z++)for(let y=7;y<=8;y++){let xe=null;for(let xa=4;xa>=0;xa--)if(hull.m.has(hull.key(s*xa,y,z))){xe=s*xa;break}if(xe!==null)hull.eye(xe,y,z,z===17?'eyeB':'eyeW','base')}
  // Bordkanone unter der Nase
  tur.box(-1,1,0,1,-2,2,'dark');
  bar.box(-1,1,-1,1,-2,2,'metal');bar.box(0,0,0,0,3,8,'black');
  return {hull,tur,bar};
}
const jv=new THREE.Vector3();
class Jet extends Mover{
  constructor(skin,eyes){
    super();this.rig();
    const P=this.P=buildJet();
    this.vox.add(P.hull.build(this.mat));
    Object.assign(this,{kind:'jet',fly:true,elMin:-1.15,elMax:.2,elDef:-.22,camD:12,camH:3.6,ammoList:['mg','rocket','bomb'],yawRate:2.4,yawLim:.55,altT:9,steer:0});
    this.gun([0,3,15],[0,-.5,0],9);
    this.pods=[1,-1].map(s=>{const o=new THREE.Object3D();o.position.set(s*9,4,5);this.vox.add(o);return o});
    this.bay=new THREE.Object3D();this.bay.position.set(0,1.5,0);this.vox.add(this.bay);
    this.nozzle=new THREE.Object3D();this.nozzle.position.set(0,7,-26);this.vox.add(this.nozzle);
    this.tips=[1,-1].map(s=>{const o=new THREE.Object3D();o.position.set(s*19,6,-14);this.vox.add(o);return o});
    this.setLook(skin,eyes);
  }
  update(dt,thr,turn,t,climb){
    const P=this.root.position;
    this.altT=clamp(this.altT+(climb||0)*6*dt,2.5,24);
    this.vy=clamp((this.altT-P.y)*1.8,-7,7);P.y=Math.max(1.5,P.y+this.vy*dt);
    // Am Rand dreht der Jet von selbst zurück
    const d=Math.hypot(P.x-this.cx,P.z-this.cz);
    if(d>44){const e=wrap(Math.atan2(this.cx-P.x,this.cz-P.z)-this.heading);turn=clamp(turn-clamp(e*2,-1,1)*Math.min(1,(d-44)/6),-1,1)}
    this.steer+=(turn-this.steer)*Math.min(1,dt*4);
    this.speed+=clamp(13+thr*6-this.speed,-6*dt,6*dt);
    const hd=-this.steer*1.25;
    this.heading+=hd*dt;this.root.rotation.y=this.heading;
    P.x+=Math.sin(this.heading)*this.speed*dt;P.z+=Math.cos(this.heading)*this.speed*dt;
    const pt=-this.vy*.07,rt=clamp(-hd*.75,-.95,.95);
    this.pv+=((pt-this.pitch)*30-this.pv*7)*dt;this.pitch+=this.pv*dt;
    this.rv+=((rt-this.roll)*30-this.rv*7)*dt;this.roll+=this.rv*dt;
    this.body.rotation.x=this.pitch;this.body.rotation.z=this.roll;
    this.vox.position.y=.05+Math.sin(t*1.7)*.05;
    if(this.alive&&this.root.visible){
      this.nozzle.getWorldPosition(jv);const b=(this.speed-7)/12,fx0=-Math.sin(this.heading),fz0=-Math.cos(this.heading);
      for(let i=0;i<1+Math.round(b*2);i++)fx.spawn({x:jv.x+R(-.08,.08),y:jv.y+R(-.08,.08),z:jv.z+R(-.08,.08),vx:fx0*R(3,6),vy:R(-.3,.3),vz:fz0*R(3,6),drag:4,life:R(.08,.18)*(.6+b),size:R(.18,.32),color:pick(FIRE)});
      if(Math.random()<.5)fx.spawn({x:jv.x,y:jv.y,z:jv.z,vx:0,vy:.2,vz:0,drag:1,g:-.1,life:R(.5,.9),size:R(.2,.35),color:pick(['#cfcfcf','#e6e6e6']),mode:'puff'});
      if(this.speed>16||Math.abs(this.roll)>.5)for(const o of this.tips){o.getWorldPosition(jv);fx.spawn({x:jv.x,y:jv.y,z:jv.z,life:.45,size:.09,color:'#ffffff'})}
    }
    this.aim(dt);
  }
}

const itp=(p,z)=>{if(z>=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(z>=p[i][0]){const a=p[i-1],b=p[i];return b[1]+(a[1]-b[1])*(z-b[0])/(a[0]-b[0])}return p[p.length-1][1]};
const augen=()=>{};
function vFront(h,x,y){for(let z=46;z>=-46;z--){const v=h.m.get(x+','+y+','+z);if(v)return v}return null}
function vRear(h,x,y){for(let z=-46;z<=46;z++){const v=h.m.get(x+','+y+','+z);if(v)return v}return null}
function vSide(h,s,y,z){for(let x=16;x>=0;x--){const v=h.m.get(s*x+','+y+','+z);if(v)return v}return null}
function vTop(h,x,z){for(let y=34;y>=0;y--){const v=h.m.get(x+','+y+','+z);if(v)return v}return null}
function trackPart(pid,s,xa0,xa1,L,H){const p=new VoxPart(pid);p.links=s>0;
  for(let xa=xa0;xa<=xa1;xa++)for(let y=0;y<=H;y++)for(let z=-L;z<=L;z++){const az=Math.abs(z);if(az===L&&(y<2||y>H-2))continue;if(az===L-1&&(y<1||y>H-1))continue;
    let k='track',t;if(y===H&&az<L-1)t=z;else if(y===0&&az<L-1)t=50-z;else if(az>=L-1)t=z>0?100+(H-y):200+y;
    else if(xa===xa0||xa===xa1){let b=9;for(let cz=-L+4;cz<=L-4;cz+=6)b=Math.min(b,Math.hypot(z-cz,y-H/2));k=b<.9?'hub':b<2?'wheel':'track'}p.put(xa*s,y,z,k,t)}
  return p}
const glowOf=v=>GLUT[sd_(MU.team)];
const ell=(p,cx,cy,cz,rx,ry,rz,k,f)=>p.box(Math.floor(cx-rx),Math.ceil(cx+rx),Math.floor(cy-ry),Math.ceil(cy+ry),Math.floor(cz-rz),Math.ceil(cz+rz),k,(x,y,z)=>((x-cx)/(rx+.35))**2+((y-cy)/(ry+.35))**2+((z-cz)/(rz+.35))**2<=1&&(!f||f(x,y,z)));
// Sichtbaren Würfel aus der Hülle nehmen und als Leuchtwürfel einsetzen
const toGl=(h,g,v)=>{if(v){h.m.delete(h.key(v.x,v.y,v.z));g.put(v.x,v.y,v.z,'glow')}};
const glF=(h,g,x,y)=>{for(const s of x?[1,-1]:[1])toGl(h,g,vFront(h,s*x,y))},glR=(h,g,x,y)=>{for(const s of x?[1,-1]:[1])toGl(h,g,vRear(h,s*x,y))},glT=(h,g,x,z)=>{for(const s of x?[1,-1]:[1])toGl(h,g,vTop(h,s*x,z))},glS=(h,g,y,z)=>{for(const s of[1,-1])toGl(h,g,vSide(h,s,y,z))};
const ugTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.5,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function underGlow(v,w,l){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),new THREE.MeshBasicMaterial({map:ugTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.x=-Math.PI/2;v.root.add(m);v.ug=m}
function glowTick(v,t){if(v.gm)v.mat.userData.u.uGl.value=.86+Math.sin(t*5)*.14+(v.heat||0)*.5;if(v.ug){const y=v.root.position.y;v.ug.position.y=.05-y;v.ug.material.opacity=Math.max(0,.75-y*.09)*(.9+Math.sin(t*9)*.1);v.ug.scale.setScalar(1+y*.12)}}
function downwash(v,r){const P=v.root.position;if(P.y<2.2&&Math.random()<.3*(1-P.y/2.2)){const a=Math.random()*6.28;deb.spawn({x:P.x+Math.sin(a)*r,y:.12,z:P.z+Math.cos(a)*r,vx:Math.sin(a)*R(1.5,3),vy:R(.1,.5),vz:Math.cos(a)*R(1.5,3),drag:3,g:-.1,life:R(.4,.8),size:R(.14,.28),color:pick(SAND),mode:'puff'})}}
function legPart(pid,L,tip){const p=new VoxPart(pid);
  if(!tip){p.box(-1,1,-1,1,0,L,'base');for(let z=1;z<L;z++)p.paint(0,1,z,z%4<2?'glow':'light');p.box(-2,2,-2,2,-1,2,'dark',(x,y)=>Math.abs(x)+Math.abs(y)<4);p.box(-1,1,2,2,4,L-4,x=>x?'light':'glow')}
  else{p.box(-2,2,-2,2,-2,2,'dark',(x,y,z)=>Math.abs(x)+Math.abs(y)+Math.abs(z)<5);p.box(-1,1,-1,1,2,Math.round(L*.42),'base');p.box(-1,1,-1,1,Math.round(L*.42),Math.round(L*.72),'dark',(x,y)=>!x||!y);for(let z=4;z<L*.4;z++)p.paint(0,1,z,'light');p.box(0,0,0,0,Math.round(L*.72),L,'chrome');p.box(-1,1,-1,1,Math.round(L*.42),Math.round(L*.42),'metal')}
  return p}
function legRig(v,defs,o){Object.assign(v,{stp:0,gait:{th:.7,dur:.17,lift:.55,mode:'spin',vol:.05,cut:2600,...o},legs:[]});
  defs.forEach((d,i)=>{const f=v.P['f'+i]=d.f||legPart(430+i,d.A),b=v.P['b'+i]=d.b||legPart(440+i,d.B,true);
    const g=(to,x,y,z)=>{const q=new THREE.Group();q.position.set(x,y,z);to.add(q);return q};
    const gy=g(v.vox,...d.hip),gf=g(gy,0,0,0),gt=g(gf,0,0,d.A),gk=g(gt,0,0,d.B);gf.add(f.build(v.mat));gt.add(b.build(v.mat));if(d.foot){v.P['k'+i]=d.foot;gk.add(d.foot.build(v.mat))}
    v.legs.push({hip:d.hip,home:d.home,g:d.g,A:d.A,B:d.B,gy,gf,gt,gk,p:new THREE.Vector3(1e6,0,0),a:new THREE.Vector3(),t:-1})})}
const mInv=new THREE.Matrix4(),legV=new THREE.Vector3();
function legGait(v,dt,om){const Gt=v.gait,P=v.root.position,h=v.heading,s=Math.sin(h),c=Math.cos(h),me=[0,0];let busy=false;
  for(const L of v.legs){const rx=(L.home[0]*c+L.home[1]*s)*VS,rz=(-L.home[0]*s+L.home[1]*c)*VS;L.vx=s*v.speed+om*rz;L.vz=c*v.speed-om*rx;L.hx=P.x+rx;L.hz=P.z+rz;
    const d=Math.hypot(L.p.x-L.hx,L.p.z-L.hz);if(d>4.4){L.p.set(L.hx,surfH(L.hx,L.hz),L.hz);L.t=-1}else me[L.g]=Math.max(me[L.g],d);if(L.t>=0)busy=true}
  if(!busy){const g=me[0]>=me[1]?0:1,mv=Math.abs(v.speed)>.4||Math.abs(om)>.2;if(me[g]>(mv?Gt.th:.14))for(const L of v.legs)if(L.g===g){L.t=0;L.a.copy(L.p)}}
  v.vox.updateWorldMatrix(true,false);mInv.copy(v.vox.matrixWorld).invert();let k=0;
  for(const L of v.legs){
    if(L.t>=0){L.t=Math.min(1,L.t+dt/Gt.dur);const ld=Gt.dur*.9,tx=L.hx+L.vx*ld,tz=L.hz+L.vz*ld,e=L.t*L.t*(3-2*L.t),gy=surfH(tx,tz);
      L.p.set(L.a.x+(tx-L.a.x)*e,L.a.y+(gy-L.a.y)*e+Math.sin(L.t*Math.PI)*Gt.lift,L.a.z+(tz-L.a.z)*e);
      if(L.t>=1){L.t=-1;k++;if(v.root.visible)for(let i=0;i<(Gt.mode==='mech'?5:2);i++)deb.spawn({x:L.p.x,y:L.p.y+.08,z:L.p.z,vx:R(-1,1),vy:R(.3,1),vz:R(-1,1),drag:2.5,g:-.2,life:R(.3,.6),size:R(.1,.2),color:pick(SAND),mode:'puff'})}}
    const f=legV.copy(L.p).applyMatrix4(mInv),dx=f.x-L.hip[0],dz=f.z-L.hip[2];let dy=f.y-L.hip[1],H,V,sg=1;
    if(Gt.mode==='mech'){dy+=3;L.gy.rotation.z=Math.atan2(dx,-dy);H=dz;V=-Math.hypot(dx,dy);sg=-1}else{L.gy.rotation.y=Math.atan2(dx,dz);H=Math.hypot(dx,dz);V=dy}
    const d=clamp(Math.hypot(H,V),Math.abs(L.A-L.B)+1,L.A+L.B-.4),q=Math.atan2(V,H),al=q+sg*Math.acos(clamp((L.A*L.A+d*d-L.B*L.B)/(2*L.A*d),-1,1)),be=Math.atan2(d*Math.sin(q)-L.A*Math.sin(al),d*Math.cos(q)-L.A*Math.cos(al));
    L.gf.rotation.x=-al;L.gt.rotation.x=al-be;L.gk.rotation.x=be}
  if(k){v.stp=1;const n=nearCam(P,9);if(n>.12)boom(Gt.vol*n*(v===player?1.6:1),Gt.cut,.07);if(v===player&&Gt.mode==='mech')MU.w+=.04}
  v.stp=Math.max(0,(v.stp||0)-dt*6)}

/* ---------- Basis der Kriegsmaschinen ---------- */
class Fut extends Mover{
  init(kind,o){this.rig();this.gm=this.mat;Object.assign(this,{kind,fut:true,keepSkin:true,va:0,heat:0,steer:0},o)}
  gl(part,to){(to||this.vox).add(part.build(this.gm))}
  obj(to,x,y,z){const o=new THREE.Object3D();o.position.set(x,y,z);to.add(o);return o}
  setLook(s,e){super.setLook(s,e);if(this.ug)this.ug.material.color.set(glowOf(this))}
  drive(dt,thr,turn,vf,vr,acc,tk){const prev=this.speed,tg=thr*(thr>0?vf:vr);this.speed+=clamp(tg-this.speed,-acc*dt,acc*dt);this.steer+=(turn-this.steer)*Math.min(1,dt*9);const om=-this.steer*tk;this.heading+=om*dt;this.root.rotation.y=this.heading;this.om=om;return(this.speed-prev)/Math.max(dt,1e-4)}
  go(dt,a){const P=this.root.position;P.x+=Math.sin(a)*this.speed*dt;P.z+=Math.cos(a)*this.speed*dt}
  sway(dt,pt,rt,k=60,d=8){this.pv+=((pt-this.pitch)*k-this.pv*d)*dt;this.pitch+=this.pv*dt;this.rv+=((rt-this.roll)*k-this.rv*d)*dt;this.roll+=this.rv*dt;this.body.rotation.x=this.pitch;this.body.rotation.z=this.roll}
}

/* ---------- Spinnen-Läufer: acht Beine, Laser auf dem Rücken ---------- */
const SPL=[[10,17,26],[4,28,10],[-2,28,-9],[-8,19,-27]];
function spiderLegs(z0=0){const L=[];for(const s of[1,-1])SPL.forEach(([z,hx,hz],i)=>L.push({hip:[s*6,19,z+z0],home:[s*hx,hz+z0],A:18,B:30,g:(i+(s>0?0:1))&1}));return L}
function buildSpin(){const h=new VoxPart(401),g=new VoxPart(402),tur=new VoxPart(403),bar=new VoxPart(404),bg=new VoxPart(405);
  ell(h,0,21,-14,8,6.5,10,(x,y,z)=>y<18?'dark':((z%4)+4)%4===0?'dark':'base');
  ell(h,0,19,5,6.6,4.6,9.5,(x,y)=>y<17?'dark':'base');h.box(-4,4,16,21,-8,-2,'dark');
  for(let z=-23;z<=-6;z++){const w=Math.round(Math.abs(z+14)*.36);for(let x=0;x<=w;x++)glT(h,g,x,z)}
  for(let z=-1;z<=12;z++){const v=vTop(h,5,z),w=vTop(h,-5,z);if(v)v.k='light';if(w)w.k='light'}
  // Acht Augen, Kieferklauen
  for(const [x,y] of[[1,20],[1,21],[3,20],[3,21],[5,19],[1,18],[4,18],[6,20]])glF(h,g,x,y);
  sym(h,2,3,13,16,12,14,'metal');sym(h,2,2,11,12,14,15,'chrome');sym(h,1,1,11,11,15,15,'chrome');
  // Spinnwarzen als Triebwerk
  sym(h,1,3,18,22,-25,-24,'dark');glR(h,g,2,20);glR(h,g,2,21);
  tur.box(-5,5,0,1,-5,5,'dark',(x,y,z)=>Math.hypot(x,z)<=5.3);tur.box(-4,4,2,6,-5,2,'base',(x,y,z)=>!(Math.abs(x)===4&&(y===6||z===-5)));tur.box(-2,2,7,7,-4,0,'light');tur.box(5,5,3,5,-3,1,'dark');tur.box(-5,-5,3,5,-3,1,'dark');
  bar.box(-2,2,-2,2,-1,5,'dark',(x,y)=>Math.abs(x)+Math.abs(y)<4);bar.box(-1,1,-1,1,6,17,'base',(x,y,z)=>!(z%3===0));bar.box(-2,2,-2,2,18,19,'dark',(x,y)=>Math.abs(x)+Math.abs(y)<4&&(x||y));
  for(const z of[6,9,12,15])bg.box(-2,2,-2,2,z,z,'glow',(x,y)=>Math.abs(x)+Math.abs(y)<4);bg.box(0,0,0,0,18,19,'glow');
  return{h,g,tur,bar,bg}}
class Spider extends Fut{
  constructor(skin,e){super();this.init('spin',{elMin:-.35,elMax:.8,elDef:-.05,camD:11.2,camH:6.6,ammoList:['laser','plasma','rail'],yawRate:3.4,colR:2.3,track:true,stride:true});
    const B=buildSpin();this.P={hull:B.h,g:B.g,tur:B.tur,bar:B.bar,bg:B.bg};this.vox.add(B.h.build(this.mat));this.gl(B.g);this.gun([0,24,2],[0,4,2],20);this.gl(B.bg,this.slide);legRig(this,spiderLegs(),{});this.setLook(skin,e)}
  update(dt,thr,turn,t){const a=this.drive(dt,thr,turn,6.8,4.5,16,2.3);this.go(dt,this.heading);
    this.sway(dt,-a*.006,this.om*this.speed*.012);const m=Math.min(1,Math.abs(this.speed)/3+Math.abs(this.om)*.3);this.vox.position.y=.02+Math.sin(t*2.1)*.035-this.stp*.07*m;legGait(this,dt,this.om);glowTick(this,t);this.aim(dt)}
}

/* ---------- Kampfroboter auf zwei Beinen ---------- */
function buildMech(){const h=new VoxPart(411),tur=new VoxPart(412),bar=new VoxPart(413),tg=new VoxPart(414),bg=new VoxPart(415);
  h.box(-4,4,20,24,-4,4,'dark');h.box(-7,7,21,23,-2,2,'metal');sym(h,6,9,19,24,-3,3,'base');h.box(-3,3,18,20,3,5,'base');
  tur.box(-9,9,1,12,-6,6,'base',(x,y,z)=>!(Math.abs(x)===9&&(y===12||y===1||Math.abs(z)===6))&&!(y===12&&Math.abs(z)===6));tur.box(-5,5,0,0,-4,4,'dark');
  tur.box(-5,5,2,9,7,10,(x,y)=>y===2||y===9||Math.abs(x)===5?'dark':'base',(x,y,z)=>y<=9-(z-7)*.7);tur.box(-3,3,13,15,-3,4,'base',(x,y,z)=>!(y===15&&(Math.abs(x)===3||z===4)));
  for(let x=0;x<=3;x++)glF(tur,tg,x,14);for(let x=1;x<=3;x++)glF(tur,tg,x,6);for(const y of[3,4])glF(tur,tg,0,y);
  // Schulterkästen mit Raketen
  sym(tur,10,15,9,16,-6,5,'dark');sym(tur,10,15,16,16,-6,5,'light');for(const s of[1,-1])for(const x of[11,14])for(const y of[10,12,14]){tur.put(s*x,y,6,'tail');tur.paint(s*x,y,5,'black')}
  // Reaktor im Rücken
  tur.box(-6,6,3,11,-10,-7,'dark');for(let y=4;y<=10;y+=2)for(let x=0;x<=4;x++)glR(tur,tg,x,y);sym(tur,4,5,11,18,-9,-8,'metal');sym(tur,4,5,19,19,-9,-8,'black');
  sym(tur,10,11,3,6,-2,2,'metal');
  sym(bar,11,15,-3,2,-5,6,'base',(x,y,z)=>!(Math.abs(x)===15&&(y===2||y===-3)));sym(bar,12,14,-2,1,7,8,'dark');for(const s of[1,-1]){for(const [x,y] of[[12,-2],[14,-2],[13,0]])bar.box(s*x,s*x,y,y,9,19,'metal');bar.box(s>0?12:-14,s>0?14:-12,-2,0,14,14,'dark');for(let z=-3;z<=5;z+=2)glS(bar,bg,-1,z);bg.box(s*13,s*13,-1,-1,9,19,'glow')}
  return{h,tur,bar,tg,bg}}
function mechLegs(){return[1,-1].map((s,i)=>{const f=new VoxPart(416+i),b=new VoxPart(418+i),k=new VoxPart(420+i);
  f.box(-2,2,-2,2,-1,12,'base',(x,y)=>Math.abs(x)+Math.abs(y)<4);f.box(-3,3,-2,2,-2,1,'dark');f.box(-1,1,3,3,2,10,'light');b.box(-2,2,-2,2,-2,2,'dark');b.box(-1,1,-1,1,2,13,'metal');b.box(-2,2,-2,-2,3,11,'base');b.box(0,0,2,2,2,9,'chrome');
  k.box(-3,3,-3,-2,-4,6,'dark');k.box(-3,3,-1,-1,-3,3,'base');k.box(-3,-2,-3,-2,7,8,'chrome');k.box(2,3,-3,-2,7,8,'chrome');k.box(-1,1,0,1,-1,1,'metal');return{hip:[s*7.5,21.5,0],home:[s*8,1],A:12,B:13,g:i,f,b,foot:k}})}
class Mech extends Fut{
  constructor(skin,e){super();this.init('mech',{elMin:-.4,elMax:.75,elDef:-.09,camD:11.8,camH:6.2,ammoList:['laser','swarm','plasma'],yawRate:2.6,colR:2.1,track:true,stride:true,mzI:0});
    const B=buildMech();this.P={hull:B.h,tur:B.tur,bar:B.bar,tg:B.tg,bg:B.bg};this.vox.add(B.h.build(this.mat));this.gun([0,25,0],[0,6,0],20);this.gl(B.tg,this.turret);this.gl(B.bg,this.slide);
    this.mz=[1,-1].map(s=>this.obj(this.slide,s*13,-1,20));this.pods=[1,-1].map(s=>this.obj(this.turret,s*12.5,12,7));legRig(this,mechLegs(),{th:.34,dur:.25,lift:.42,mode:'mech',vol:.24,cut:480});this.setLook(skin,e)}
  update(dt,thr,turn,t){const a=this.drive(dt,thr,turn,4.8,3,9,1.7);this.go(dt,this.heading);const L=this.legs,m=Math.min(1,Math.abs(this.speed)/2+Math.abs(this.om)*.4),sd=L[0].t>=0?-1:L[1].t>=0?1:0;
    this.sway(dt,-a*.008+this.speed*.012,-sd*.05*m);this.vox.position.y=.04+Math.sin(t*1.8)*.02-this.stp*.13*m;legGait(this,dt,this.om);glowTick(this,t);this.aim(dt)}
}

/* ---------- Schwebepanzer mit Railgun ---------- */
function buildHovt(){const h=new VoxPart(421),g=new VoxPart(422),tur=new VoxPart(423),bar=new VoxPart(424),bg=new VoxPart(425);
  for(let z=-18;z<=21;z++){const w=Math.round(z>6?11-(z-6)*.42:z<-13?11-(-13-z)*.5:11),t=Math.round(itp([[21,6],[8,9],[-12,10],[-18,8]],z));h.box(-w,w,4,t,z,z,(x,y)=>y===4?'dark':'base',(x,y)=>!(y===t&&Math.abs(x)>=w-1)&&!(y===4&&Math.abs(x)===w))}
  sym(h,11,14,3,7,-17,7,'dark',(x,y,z)=>!(Math.abs(x)===14&&(y===7||y===3||z===7||z===-17)));for(let z=-15;z<=5;z++)glS(h,g,5,z);
  for(let z=-10;z<=5;z++)for(const s of[1,-1]){const v=vTop(h,s*9,z);if(v)v.k='light'}
  for(let x=2;x<=5;x++)glF(h,g,x,5);sym(h,6,7,9,10,8,10,'dark');
  for(const s of[1,-1])for(const cz of[-11,3])for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){const q=Math.hypot(x,z);if(q<=4.3)(q>3.1?h:g).put(s*7+x,3,cz+z,q>3.1?'metal':'glow')}
  for(const x of[-7,0,7]){h.box(x-2,x+2,5,8,-21,-19,'dark');g.box(x-1,x+1,6,7,-21,-21,'glow');h.m.delete(h.key(x,6,-21))}
  for(const [k] of[...g.m])h.m.delete(k);
  sym(h,8,9,9,15,-18,-14,'base',(x,y,z)=>z<=-14-(y-9)*.4);
  tur.box(-8,8,0,4,-10,8,(x,y)=>y===4?'light':'base',(x,y,z)=>Math.abs(x)+Math.abs(z+1)*.75<=9.5-y*.7);tur.box(-3,3,5,5,-7,-1,'dark');tur.box(4,4,5,8,-5,-5,'metal');tur.box(-2,2,1,3,7,9,'dark');
  bar.box(-3,3,-2,2,-2,5,'dark',(x,y)=>Math.abs(x)+Math.abs(y)<5);for(const s of[1,-1]){bar.box(s*2,s*2,-1,1,6,28,(x,y,z)=>z%5===0?'light':'metal');bar.box(s*2,s*2,-1,1,29,30,'dark')}for(const z of[11,20])for(const y of[-2,2])bar.box(-2,2,y,y,z,z+1,'dark');bg.box(0,0,0,0,6,27,'glow');bg.box(-1,1,0,0,6,8,'glow');
  return{h,g,tur,bar,bg}}
class Hovt extends Fut{
  constructor(skin,e){super();this.init('hovt',{elMin:-.18,elMax:.6,elDef:-.03,camD:8.6,camH:4,ammoList:['rail','plasma','swarm'],yawRate:2.8,colR:2.4});
    const B=buildHovt();this.P={hull:B.h,g:B.g,tur:B.tur,bar:B.bar,bg:B.bg};this.vox.add(B.h.build(this.mat));this.gl(B.g);this.gun([0,10,-2],[0,2,7],31);this.gl(B.bg,this.slide);this.pods=[1,-1].map(s=>this.obj(this.vox,s*9,12,-12));underGlow(this,4.4,5.6);this.setLook(skin,e)}
  addVel(v){v.x+=Math.sin(this.va)*this.speed;v.z+=Math.cos(this.va)*this.speed}
  update(dt,thr,turn,t){const a=this.drive(dt,thr,turn,10,6,9,2);let d=clamp(wrap(this.heading-this.va),-1.1,1.1);if(Math.abs(this.speed)<.6)d=0;this.va=this.heading-d*Math.exp(-dt*2.4);this.go(dt,this.va);
    this.sway(dt,a*.012+this.speed*.006,-this.om*Math.min(1,Math.abs(this.speed)/5)*.13,38,6);this.vox.position.y=.38+Math.sin(t*2.6)*.05+Math.sin(t*1.7)*.03;downwash(this,2);glowTick(this,t);this.aim(dt)}
}

/* ---------- Kampfdrohne mit vier Ringrotoren ---------- */
const DRP=[[13,11],[-13,11],[13,-12],[-13,-12]];
function buildDron(){const h=new VoxPart(426),g=new VoxPart(427),tur=new VoxPart(428),bar=new VoxPart(429),bg=new VoxPart(450),r=[];
  ell(h,0,8,0,6,3.6,10,(x,y,z)=>y<7?'dark':'base');h.box(-2,2,11,12,-8,1,'dark');for(let z=-7;z<=6;z++)if(z&1){const v=vTop(h,4,z),w=vTop(h,-4,z);if(v)v.k='light';if(w)w.k='light'}
  for(const [x,z] of DRP){const n=14;for(let i=3;i<=n;i++){const u=i/n*.6;h.box(Math.round(x*u)-1,Math.round(x*u)+1,8,9,Math.round(z*u)-1,Math.round(z*u)+1,'metal')}
    for(let a=-8;a<=8;a++)for(let b=-8;b<=8;b++){const q=Math.hypot(a,b);if(q>6.3&&q<=8.2)h.box(x+a,x+a,7,10,z+b,z+b,(X,Y)=>Y===10?'light':'base');else if(q>5.5&&q<=6.3)g.put(x+a,8,z+b,'glow')}}
  for(let x=0;x<=4;x++)glF(h,g,x,8);for(const x of[1,2])glR(h,g,x,8);sym(h,4,4,2,4,-6,6,'metal',(x,y,z)=>y===2||Math.abs(z)===3);
  DRP.forEach((p,i)=>{const q=new VoxPart(451+i);q.box(-6,6,0,0,0,0,'rotor');q.box(0,0,0,0,-6,6,'rotor');q.box(-1,1,-1,1,-1,1,'metal',(x,y,z)=>Math.abs(x)+Math.abs(z)<2);r.push(q)});
  ell(tur,0,-1,0,2.6,2,2.6,'dark');bar.box(-1,1,-1,1,0,4,'metal');bar.box(0,0,1,1,5,11,'dark');bar.box(0,0,-1,-1,5,11,'dark');bg.box(0,0,0,0,5,11,'glow');
  return{h,g,tur,bar,bg,r}}
class Dron extends Fut{
  constructor(skin,e){super();this.init('dron',{fly:true,elMin:-1.3,elMax:.3,elDef:-.28,camD:9,camH:4,ammoList:['laser','swarm','bomb'],yawRate:3.4,altT:4,rotA:0});
    const B=buildDron();this.P={hull:B.h,g:B.g,tur:B.tur,bar:B.bar,bg:B.bg};this.vox.add(B.h.build(this.mat));this.gl(B.g);this.rot=B.r.map((p,i)=>{this.P['r'+i]=p;const q=new THREE.Group();q.position.set(DRP[i][0],8,DRP[i][1]);q.add(p.build(this.mat));this.vox.add(q);return q});
    this.gun([0,4,5],[0,-1.5,0],12);this.gl(B.bg,this.slide);this.pods=[1,-1].map(s=>this.obj(this.vox,s*5,6,8));this.bay=this.obj(this.vox,0,2,0);underGlow(this,4,4);this.setLook(skin,e)}
  update(dt,thr,turn,t,climb){const P=this.root.position;this.altT=clamp(this.altT+(climb||0)*5.5*dt,0,18);this.vy=clamp((this.altT-P.y)*2.8,-7,7);P.y=Math.max(0,P.y+this.vy*dt);
    const a=this.drive(dt,thr,turn,12,8,13,2.2);this.go(dt,this.heading);this.sway(dt,this.speed*.03+a*.008,-this.om*(.12+Math.abs(this.speed)*.03),45,7);this.rotA+=dt*34;this.rot.forEach((q,i)=>q.rotation.y=(i===0||i===3?1:-1)*this.rotA);
    this.vox.position.y=.05+(P.y>.2?Math.sin(t*3)*.05:0);downwash(this,1.6);glowTick(this,t);this.aim(dt)}
}

/* ---------- Titan-Laser: rollende Riesenkanone ---------- */
function buildTlas(){const h=new VoxPart(456),g=new VoxPart(457),tur=new VoxPart(458),bar=new VoxPart(459),bg=new VoxPart(460);
  h.box(-6,6,1,7,-19,19,'dark');h.box(-13,13,9,12,-19,17,'base',(x,y,z)=>!(y===12&&(Math.abs(x)===13||z===17||z===-19)));h.box(-9,9,5,11,18,21,'base',(x,y,z)=>y<=11-(z-18)*1.6);
  for(let z=-17;z<=15;z++)if(z%8)glS(h,g,10,z);for(let x=3;x<=6;x++)glF(h,g,x,9);
  // Kondensatoren
  for(const s of[1,-1])for(const z of[-16,-11]){h.box(s*10-2,s*10+2,13,20,z-2,z+2,'metal',(x,y,q)=>Math.hypot(x-s*10,q-z)<=2.3);h.box(s*10-2,s*10+2,21,21,z-2,z+2,'dark',(x,y,q)=>Math.hypot(x-s*10,q-z)<=2.3);for(const y of[15,17,19])for(const [k,v] of[...h.m])if(v.y===y&&Math.hypot(v.x-s*10,v.z-z)<=2.4){h.m.delete(k);g.put(v.x,v.y,v.z,'glow')}}
  tur.box(-9,9,0,2,-9,9,'dark',(x,y,z)=>Math.hypot(x,z)<=9.3);sym(tur,7,9,3,13,-4,4,'base',(x,y,z)=>Math.abs(z)<=5-Math.max(0,y-9)*.8);sym(tur,10,10,9,11,-1,1,'chrome');tur.box(-6,-3,3,8,-9,-6,'dark');
  const cyl=(p,r0,r1,z0,z1,k)=>{const q=Math.ceil(r1);p.box(-q,q,-q,q,z0,z1,k,(x,y)=>{const d=Math.hypot(x,y);return d<=r1+.3&&d>=r0})};
  cyl(bar,0,5,-12,4,'base');cyl(bar,2,4,5,27,'dark');cyl(bar,0,5.6,-14,-13,'dark');for(let z=-10;z<=2;z++){bar.paint(0,5,z,'light')}for(const z of[7,14,21])cyl(bar,3,6.4,z,z+2,'base');cyl(bar,3.4,5.6,28,31,'light');cyl(bar,3.4,6.4,30,32,'dark');
  cyl(bg,0,1.5,5,30,'glow');for(const z of[11,12,18,19,25,26])cyl(bg,4.1,5,z,z,'glow');for(let z=-9;z<=1;z+=2)for(const s of[1,-1])toGl(bar,bg,vSide(bar,s,0,z));
  return{h,g,tur,bar,bg}}
class Tlas extends Fut{
  constructor(skin,e){super();this.init('tlas',{elMin:-.16,elMax:.7,elDef:-.03,camD:12,camH:7.4,ammoList:['mega','rail','plasma'],yawRate:.95,colR:2.7,track:true,offA:0,offB:0,lastA:null,lastB:null});
    const B=buildTlas();this.P={hull:B.h,tl:trackPart(461,1,7,13,20,8),tr:trackPart(462,-1,7,13,20,8),g:B.g,tur:B.tur,bar:B.bar,bg:B.bg};this.vox.add(B.h.build(this.mat),this.P.tl.build(this.mat),this.P.tr.build(this.mat));this.gl(B.g);this.gun([0,13,1],[0,10,0],33);this.gl(B.bg,this.slide);this.setLook(skin,e)}
  update(dt,thr,turn,t){const a=this.drive(dt,thr,turn,4,2.6,5,1);this.go(dt,this.heading);this.offA+=(this.speed-this.om*1.1)*dt/VS;this.offB+=(this.speed+this.om*1.1)*dt/VS;const fa=Math.floor(this.offA),fb=Math.floor(this.offB);if(fa!==this.lastA){this.P.tl.tread(this.offA);this.lastA=fa}if(fb!==this.lastB){this.P.tr.tread(this.offB);this.lastB=fb}
    this.sway(dt,-a*.006,this.om*this.speed*.01,130,9);this.vox.position.y=.05+Math.sin(t*42)*.004;glowTick(this,t);this.aim(dt)}
}

const kante=(h,k='light')=>{for(const v of[...h.m.values()])if(v.k==='base'&&!h.m.has(h.key(v.x,v.y+1,v.z))&&(!h.m.has(h.key(v.x+Math.sign(v.x||1),v.y,v.z))))v.k=k};
// Wanne für Kettenfahrzeuge
function wanne(pid,L,w,y1){const h=new VoxPart(pid);h.box(-6,6,1,6,-L+1,L-2,'dark');h.box(-w,w,7,y1,-L,L-5,'base');h.box(-w,w,4,y1,L-4,L,'base',(x,y,z)=>y<=y1-(z-L+4)&&(Math.abs(x)<=6||y>=7));kante(h);
  for(let z=-L+2;z<=-L+7;z++)for(let x=-5;x<=5;x++)h.paint(x,y1,z,(z&1)?'black':'dark');sym(h,w-2,w-1,y1,y1,L-3,L-3,'lamp');h.box(-w+1,w-1,7,y1-1,-L-1,-L-1,'dark');sym(h,5,5,8,8,-L-2,-L-2,'black');return h}
const BPX=[11,21];
class Bomber extends Mover{constructor(skin,e){super();this.rig();const h=new VoxPart(571),tur=new VoxPart(572),bar=new VoxPart(573);
  for(let z=-30;z<=25;z++){const r=z>17?4.6-(z-17)*.28:z<-12?4.6-(-12-z)*.17:4.6,cy=9+(z<-12?(-12-z)*.1:0);for(let x=-5;x<=5;x++)for(let y=3;y<=15;y++)if(Math.hypot(x,y-cy)<=r+.2)h.put(x,y,z,y<=6?'dark':'base')}
  for(const v of h.m.values()){if(v.z>=21&&v.y>=6)v.k=v.x===0||v.y===9?'dark':'glass';if(v.z>=11&&v.z<=15&&v.y>=12)v.k=(v.z===13||v.x===0)?'dark':'glass'}
  for(let x=4;x<=36;x++){const c0=6-Math.round(x*.12),c1=-9+Math.round(x*.1);sym(h,x,x,10,x<20?11:10,c1,c0,(X,y,z)=>z===c0||x===36?'light':x>=30&&x<=31?'warn':'base')}
  for(const x of BPX)for(const s of[1,-1]){cylZ(h,s*x,9,0,2.4,-4,9,(X,Y,z)=>z===9?'metal':z>=6?'dark':'base');h.box(s*x-1,s*x+1,6,6,-3,0,'black')}
  for(let x=2;x<=14;x++)sym(h,x,x,12,12,-30,-23+Math.round((14-x)*.1),(X,y,z)=>x===14?'light':'base');for(let y=13;y<=23;y++)h.box(-1,0,y,y,-31,-22-Math.round((y-13)*.5),(x,Y,z)=>Y>=21?'warn':'base');h.box(-2,2,7,9,-33,-31,'glass');
  h.box(-3,3,4,4,-8,6,'black');for(const s of[1,-1])for(let i=0;i<3;i++)for(let j=0;j<2;j++){const v=vSide(h,s,9+j,17+i);if(v){v.alt='base';v.k=i===2?'eyeB':'eyeW'}}
  ell(tur,0,0,0,3,2.4,3,'glass');bar.box(-1,1,-1,0,0,3,'dark');for(const s of[1,-1])bar.box(s,s,0,0,4,11,'black');
  this.P={hull:h,tur,bar};this.vox.add(h.build(this.mat));Object.assign(this,{kind:'bomber',fly:true,plane:true,elMin:-1.35,elMax:.1,elDef:-.3,camD:14.5,camH:5.4,yawRate:2.6,altT:11,steer:0,colR:2.8,snd:[52,3,.06,26],ammoList:['bomb','cluster','napalm','bunk','nuke','gat']});this.gun([0,3,12],[0,-1,0],12);
  this.prop=[];for(const x of BPX)for(const s of[1,-1]){const i=this.prop.length,p=this.P['p'+i]=new VoxPart(574+i);p.box(-6,6,0,0,0,0,(X)=>Math.abs(X)===6?'lamp':'rotor');p.box(0,0,-6,6,0,0,(X,Y)=>Math.abs(Y)===6?'lamp':'rotor');p.box(-1,1,-1,1,0,1,'metal');const g=new THREE.Group();g.position.set(s*x,9,10);g.add(p.build(this.mat));this.vox.add(g);this.prop.push(g)}
  this.bay=new THREE.Object3D();this.bay.position.set(0,1,0);this.vox.add(this.bay);this.setLook(skin,e)}
  update(dt,thr,turn,t,climb){const P=this.root.position;this.altT=clamp(this.altT+(climb||0)*5*dt,4,24);this.vy=clamp((this.altT-P.y)*1.4,-5,5);P.y=Math.max(2,P.y+this.vy*dt);const d=Math.hypot(P.x-this.cx,P.z-this.cz);if(d>42){const e=wrap(Math.atan2(this.cx-P.x,this.cz-P.z)-this.heading);turn=clamp(turn-clamp(e*2,-1,1)*Math.min(1,(d-42)/6),-1,1)}
    this.steer+=(turn-this.steer)*Math.min(1,dt*3);this.speed+=clamp(9+thr*4.5-this.speed,-4*dt,4*dt);const hd=-this.steer*.95;this.heading+=hd*dt;this.root.rotation.y=this.heading;P.x+=Math.sin(this.heading)*this.speed*dt;P.z+=Math.cos(this.heading)*this.speed*dt;
    this.pv+=((-this.vy*.06-this.pitch)*24-this.pv*7)*dt;this.pitch+=this.pv*dt;this.rv+=((clamp(-hd*.5,-.6,.6)-this.roll)*24-this.rv*7)*dt;this.roll+=this.rv*dt;this.body.rotation.x=this.pitch;this.body.rotation.z=this.roll;this.vox.position.y=.05+Math.sin(t*1.3)*.06;this.prop.forEach((g,i)=>g.rotation.z+=dt*(28+i));this.aim(dt)}}

/* ---------- Luftschiff ---------- */
class Zepp extends Mover{constructor(skin,e){super();this.rig();const h=new VoxPart(581),tur=new VoxPart(582),bar=new VoxPart(583);
  for(let z=-36;z<=36;z++){const r=11*Math.pow(Math.max(0,1-(z/36.6)**2),.42);for(let x=-11;x<=11;x++)for(let y=11;y<=35;y++){const d=Math.hypot(x,y-23);if(d<=r+.2&&d>r-1.6)h.put(x,y,z,z>30?'light':Math.abs(z)%12===0?'dark':((Math.round(Math.atan2(y-23,x)*4/Math.PI)+16)&1)?'light':'base')}}
  for(let y=-14;y<=14;y++)for(let z=-38;z<=-26;z++){const m=Math.abs(y);if(m>=4&&m<=14&&z<=-26-(m-4)*.4){h.put(0,23+y,z,m>=12?'warn':'base');h.put(y,23,z,m>=12?'warn':'base')}}
  h.box(-4,4,4,10,-12,11,(x,y,z)=>{const ed=Math.abs(x)===4||z===11||z===-12;return y===4?'dark':ed&&y>=7&&y<=8&&(z&3||z===11)&&x?'glass':'base'},(x,y,z)=>!(y<6&&z>9));for(const z of[-9,0,8])sym(h,3,3,11,12,z,z,'metal');augen(h,1,7,'glass');sym(h,5,9,7,7,-6,-5,'metal');for(const s of[1,-1])cylZ(h,s*10,7,0,2,-9,-2,'dark');
  ell(tur,0,0,0,3,2,3,'dark');bar.box(-1,1,-1,1,0,4,'metal');for(const [x,y] of[[1,0],[-1,0],[0,1],[0,-1]])bar.box(x,x,y,y,5,12,'black');
  this.P={hull:h,tur,bar};this.vox.add(h.build(this.mat));Object.assign(this,{kind:'zepp',fly:true,hov:true,elMin:-1.4,elMax:.2,elDef:-.45,camD:15,camH:5.6,yawRate:2.6,altT:8,steer:0,colR:2.8,snd:[40,2.5,.045,17],ammoList:['gat','bomb','cluster','napalm','rocket','bunk']});this.gun([0,3,6],[0,-2,0],13);
  this.prop=[1,-1].map((s,i)=>{const p=this.P['p'+i]=new VoxPart(584+i);p.box(-5,5,0,0,0,0,'rotor');p.box(0,0,-5,5,0,0,'rotor');const g=new THREE.Group();g.position.set(s*10,7,-10);g.add(p.build(this.mat));this.vox.add(g);return g});
  this.bay=new THREE.Object3D();this.bay.position.set(0,2,-3);this.vox.add(this.bay);this.pods=[1,-1].map(s=>{const o=new THREE.Object3D();o.position.set(s*7,5,6);this.vox.add(o);return o});this.setLook(skin,e)}
  update(dt,thr,turn,t,climb){const P=this.root.position;this.altT=clamp(this.altT+(climb||0)*3.4*dt,.5,20);this.vy=clamp((this.altT-P.y)*1.4,-4,4);P.y=Math.max(0,P.y+this.vy*dt);const prev=this.speed,tg=thr*(thr>0?6:3);this.speed+=clamp(tg-this.speed,-3*dt,3*dt);this.steer+=(turn-this.steer)*Math.min(1,dt*2.5);const hd=-this.steer*.9;this.heading+=hd*dt;this.root.rotation.y=this.heading;P.x+=Math.sin(this.heading)*this.speed*dt;P.z+=Math.cos(this.heading)*this.speed*dt;
    this.pv+=((-this.vy*.045+(this.speed-prev)*.2-this.pitch)*12-this.pv*4)*dt;this.pitch+=this.pv*dt;this.rv+=((-hd*.12-this.roll)*12-this.rv*4)*dt;this.roll+=this.rv*dt;this.body.rotation.x=this.pitch;this.body.rotation.z=this.roll;this.vox.position.y=.05+Math.sin(t*.9)*.12;for(const g of this.prop)g.rotation.z+=dt*(10+Math.abs(this.speed)*4);this.aim(dt)}}

/* ---------- Blitzpanzer mit Tesla-Spule ---------- */
class Blitz extends Fut{constructor(skin,e){super();const h=wanne(591,17,11,10),g=new VoxPart(592),tur=new VoxPart(593),bar=new VoxPart(594),tg=new VoxPart(595),bg=new VoxPart(596);
  this.init('blitz',{elMin:-.3,elMax:.9,elDef:.02,camD:11,camH:7.8,ammoList:['tesla','rail','plasma','frost','swarm','hole'],yawRate:3,colR:2.4,track:true,heavy:true,offA:0,offB:0,lastA:null,lastB:null,snd:[50,6,.03,50]});
  for(let z=-14;z<=10;z++)if(z%5)glS(h,g,8,z);for(let x=2;x<=5;x++)glF(h,g,x,8);for(const s of[1,-1]){cylZ(h,s*8,12,0,2.4,-15,-6,(x,y,z)=>z&1?'metal':'dark')}
  tur.box(-7,7,0,4,-7,7,'base',(x,y,z)=>Math.hypot(x,z)<=7.6-Math.max(0,y-2)*.5);kante(tur);tur.box(-3,3,1,3,6,8,'dark');
  // Spule: Kupferringe um einen Kern, Kugel obendrauf
  for(let y=5;y<=20;y++){const r=3.8-(y-5)*.12,on=y%3===0;for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){const d=Math.hypot(x,z);if(d<=(on?r+.9:r-1.2))(on&&d>r-.6?tg:tur).put(x,y,z-2,on&&d>r-.6?'glow':on?'rust':'dark')}}ell(tur,0,24,-2,4,3.4,4,'chrome');for(let a=0;a<8;a++){const v=[Math.round(Math.sin(a*.785)*4),24,Math.round(Math.cos(a*.785)*4)-2];tur.m.delete(tur.key(...v));tg.put(...v,'glow')}
  cylZ(bar,0,0,0,1.5,0,12,(x,y,z)=>z%4===0?'light':'dark');for(const z of[4,8])cylZ(bg,0,0,2,2.6,z,z,'glow');ell(bar,0,0,15,2,2,2,'chrome');sym(bar,3,3,0,0,3,15,'metal');
  this.P={hull:h,tl:trackPart(597,1,7,12,17,6),tr:trackPart(598,-1,7,12,17,6),g,tur,bar,tg,bg};this.vox.add(h.build(this.mat),this.P.tl.build(this.mat),this.P.tr.build(this.mat));this.gl(g);this.gun([0,11,0],[0,3,7],18);this.gl(tg,this.turret);this.gl(bg,this.slide);this.coil=this.obj(this.turret,0,24,-2);this.pods=[1,-1].map(s=>this.obj(this.vox,s*8,15,-6));this.setLook(skin,e)}
  update(dt,thr,turn,t){const a=this.drive(dt,thr,turn,6.6,4,8,1.7);this.go(dt,this.heading);this.offA+=(this.speed-this.om*1.1)*dt/VS;this.offB+=(this.speed+this.om*1.1)*dt/VS;const fa=Math.floor(this.offA),fb=Math.floor(this.offB);if(fa!==this.lastA){this.P.tl.tread(this.offA);this.lastA=fa}if(fb!==this.lastB){this.P.tr.tread(this.offB);this.lastB=fb}
    this.sway(dt,-a*.006,this.om*this.speed*.012,130,9);this.vox.position.y=.05+Math.sin(t*42)*.004;this.heat=Math.max(0,this.heat-dt*3);glowTick(this,t);this.aim(dt);
    if(this.alive&&this.root.visible&&Math.random()<dt*7){this.coil.getWorldPosition(jv);const p=jv.clone(),an=Math.random()*6.28,q=p.clone();q.x+=Math.sin(an)*R(.7,1.3);q.z+=Math.cos(an)*R(.7,1.3);q.y+=R(-1.4,.4);bolt(p,q,glowOf(this),.05,3,.08)}}}

/* ---------- Ufo ---------- */
class Ufo extends Fut{constructor(skin,e){super();const h=new VoxPart(601),g=new VoxPart(602),tur=new VoxPart(603),bar=new VoxPart(604),bg=new VoxPart(605),rg=new VoxPart(606),al=new VoxPart(607),dm=new VoxPart(608);
  this.init('ufo',{fly:true,hov:true,elMin:-1.4,elMax:.4,elDef:-.3,camD:11,camH:5,ammoList:['tesla','hole','laser','plasma','frost','bomb'],yawRate:3.6,altT:5,colR:2.4,snd:[96,5,.03,5]});
  for(let x=-19;x<=19;x++)for(let z=-19;z<=19;z++){const d=Math.hypot(x,z);if(d>19.3)continue;const t=Math.round(8+(1-(d/19.6)**2)*4),b=Math.round(7-(1-(d/19.6)**2)*4);if(d<6.5){h.box(x,x,b,t-1,z,z,'dark');continue}h.box(x,x,b,t,z,z,(X,y)=>d>18.2?'light':y===t?((Math.round(Math.atan2(x,z)*8/Math.PI)+16)&1?'base':'light'):y===b?'dark':'base',(X,y)=>y<=b+1||y>=t-1||d>17.5)}
  for(let i=0;i<16;i++){const a=i*Math.PI/8;for(const r of[15,16])rg.put(Math.round(Math.sin(a)*r),r===15?5:6,Math.round(Math.cos(a)*r),'glow')}for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){const d=Math.hypot(x,z);if(d<=4.3&&d>2.4)g.put(x,2,z,'glow')}
  for(let x=-7;x<=7;x++)for(let y=11;y<=18;y++)for(let z=-7;z<=7;z++){const d=Math.hypot(x,(y-11)*1.05,z);if(d<=7.2&&d>6.1)(y===11||(x===0&&z<0)?h:dm).put(x,y,z,y===11||(x===0&&z<0)?'metal':'glass')}
  ell(al,0,3,0,2.4,2.4,2,'greenA');al.box(-1,1,0,1,-1,0,'greenA');sym(al,1,1,3,4,2,2,'black');sym(al,2,2,3,3,2,2,'black');al.box(0,0,6,7,0,0,'greenA');al.put(0,8,0,'yelM');
  ell(tur,0,0,0,3,2.4,3,'dark');bar.box(-1,1,-1,1,0,4,'metal');cylZ(bar,0,0,1.4,2.4,5,6,'dark');bg.box(0,0,0,0,5,10,'glow');
  this.P={hull:h,g,tur,bar,bg,rg,al,dm};this.vox.add(h.build(this.mat));this.dmM=glasMat(.38);this.vox.add(dm.build(this.dmM));dm.mesh.castShadow=false;dm.mesh.renderOrder=3;this.gl(g);this.rgG=new THREE.Group();this.rgG.add(rg.build(this.gm));this.vox.add(this.rgG);this.alG=new THREE.Group();this.alG.position.set(0,10,0);this.alG.add(al.build(this.mat));this.vox.add(this.alG);
  this.gun([0,3,8],[0,-1.5,1],12);this.gl(bg,this.slide);this.bay=this.obj(this.vox,0,1,0);this.pods=[1,-1].map(s=>this.obj(this.vox,s*14,5,8));underGlow(this,5,5);this.setLook(skin,e)}
  update(dt,thr,turn,t,climb){const P=this.root.position;this.altT=clamp(this.altT+(climb||0)*6*dt,.6,20);this.vy=clamp((this.altT-P.y)*3,-8,8);P.y=Math.max(0,P.y+this.vy*dt);const a=this.drive(dt,thr,turn,13,9,16,2.4);this.go(dt,this.heading);this.sway(dt,this.speed*.025+a*.006,-this.om*.16,40,6);this.vox.position.y=.05+Math.sin(t*2)*.1;this.rgG.rotation.y+=dt*(2+Math.abs(this.speed)*.3);this.alG.rotation.y=clamp(this.yaw,-1.2,1.2);this.alG.position.y=10+Math.abs(Math.sin(t*3))*.4;downwash(this,1.8);glowTick(this,t);this.aim(dt)}}

const mkG=(to,x,y,z,part,mat)=>{const g=new THREE.Group();g.position.set(x,y,z);if(part)g.add(part.build(mat));to.add(g);return g};
const flyTo=(v,dt,climb,r,lo,hi)=>{const P=v.root.position;v.altT=clamp(v.altT+(climb||0)*r*dt,lo,hi);v.vy=clamp((v.altT-P.y)*2.8,-8,8);P.y=Math.max(0,P.y+v.vy*dt)};
function bigLeg(pid,L,tip){const p=new VoxPart(pid);
  if(!tip){p.box(-2,2,-2,2,0,L,'base',(x,y)=>Math.abs(x)+Math.abs(y)<4);p.box(-1,1,3,3,3,L-3,(x,y,z)=>z%5===0?'glow':'light');p.box(-3,3,-3,3,-2,2,'dark',(x,y)=>Math.abs(x)+Math.abs(y)<5);p.box(-3,3,-3,3,L-1,L+1,'dark',(x,y)=>Math.abs(x)+Math.abs(y)<5)}
  else{const a=Math.round(L*.45),b=Math.round(L*.86);p.box(-2,2,-2,2,1,a,'base',(x,y)=>Math.abs(x)+Math.abs(y)<4);p.box(-1,1,-1,1,a,b,'dark');for(let z=6;z<a;z+=5)p.box(-2,2,2,3,z,z+1,'light');p.box(-2,2,-2,2,b,b+1,'metal');p.box(0,0,0,0,b,L,'chrome');for(const s of[1,-1])p.box(s,s,0,0,b,L-1,'chrome')}
  return p}
function buildHirsch(){const h=new VoxPart(621),g=new VoxPart(622),tur=new VoxPart(623),bar=new VoxPart(624),bg=new VoxPart(625);
  ell(h,0,33,-15,14,9,19,(x,y,z)=>y<29?'dark':x===0?'black':((z%7)+7)%7===0?'dark':'base');ell(h,0,32,8,11,7,8,(x,y)=>y<28?'dark':y>36?'light':'base');ell(h,0,30,18,7,5,5,(x,y)=>y<27?'dark':'base');h.box(-8,8,27,31,-24,8,'dark');
  for(let z=-30;z<=-2;z++)glT(h,g,1,z);for(let z=-28;z<=-6;z+=4)glS(h,g,33,z);for(const [x,y] of[[5,31],[6,31],[5,32],[4,33]])glF(h,g,x,y);
  // Geweih mit Enden
  for(let i=0;i<=44;i++){const u=i/44,x=4+Math.sin(u*2.7)*9,y=30+u*u*9,z=21+u*24,r=u<.7?1:0;sym(h,Math.round(x)-r,Math.round(x)+1,Math.round(y)-r,Math.round(y)+r,Math.round(z)-r,Math.round(z)+r,u>.88?'chrome':u<.12?'dark':'light')}
  for(const [x,y,z] of[[11,32,31],[12,35,38]])for(let i=0;i<=4;i++)sym(h,x-i,x-i,y+(i>>1),y+(i>>1)+(i<3?1:0),z+(i>>1),z+(i>>1),i>2?'chrome':'light');
  sym(h,2,2,26,34,23,23,'metal',(x,y)=>y<29);
  tur.box(-9,9,0,2,-9,9,'dark',(x,y,z)=>Math.hypot(x,z)<=9.3);tur.box(-7,7,3,10,-8,6,'base',(x,y,z)=>!(Math.abs(x)===7&&(y===10||z===6||z===-8))&&y<=10-Math.max(0,z-2)*.8);tur.box(-4,4,11,12,-6,-1,'dark');tur.box(-5,5,4,8,-11,-9,'metal');sym(tur,8,9,4,8,-4,2,'dark');kante(tur);
  sym(bar,2,5,-2,1,-2,9,'dark');sym(bar,3,4,-1,0,10,32,(x,y,z)=>z%8<2?'light':'metal');sym(bar,2,5,-2,1,30,33,'dark');for(const s of[1,-1])for(const z of[13,21,28])bg.box(s>0?2:-5,s>0?5:-2,1,1,z,z,'glow');
  return{h,g,tur,bar,bg}}
class Hirsch extends Fut{constructor(skin,e){super();this.init('hirsch',{elMin:-.3,elMax:.8,elDef:-.02,camD:17,camH:9.6,ammoList:['std','plasma','salvo','haub','rail','fire'],yawRate:1.7,colR:2.9,track:true,heavy:true,stride:true,snd:[34,4,.04,9],recK:6});
    const B=buildHirsch();this.P={hull:B.h,g:B.g,tur:B.tur,bar:B.bar,bg:B.bg};this.vox.add(B.h.build(this.mat));this.gl(B.g);this.gun([0,42,-9],[0,6,6],34);this.gl(B.bg,this.slide);this.mzs=[1,-1].map(s=>this.obj(this.slide,s*3.5,-.5,34));this.pods=[1,-1].map(s=>this.obj(this.turret,s*8,9,4));
    const D=[];for(const s of[1,-1])[[10,30,27],[-4,35,-4],[-19,31,-35]].forEach(([z,hx,hz],i)=>D.push({hip:[s*10,30,z],home:[s*hx,hz],A:22,B:36,g:(i+(s>0?0:1))&1,f:bigLeg(626+i,22),b:bigLeg(630+i,36,true)}));
    legRig(this,D,{th:1,dur:.27,lift:.85,vol:.3,cut:360});this.setLook(skin,e)}
  update(dt,thr,turn,t){const a=this.drive(dt,thr,turn,3.9,2.4,5,.95);this.go(dt,this.heading);this.sway(dt,-a*.006,this.om*this.speed*.01,50,8);const m=Math.min(1,Math.abs(this.speed)/2+Math.abs(this.om)*.5);this.vox.position.y=.02+Math.sin(t*1.5)*.05-this.stp*.1*m;legGait(this,dt,this.om);if(this===player&&this.stp>.8)MU.w+=.05;glowTick(this,t);this.aim(dt)}}

/* ---------- Sägebock: kleiner, flinker Läufer aus Balken ---------- */
function buildBock(){const h=new VoxPart(641),g=new VoxPart(642),tur=new VoxPart(643),bar=new VoxPart(644);
  h.box(-3,3,16,20,-14,14,(x,y,z)=>(z+x*2+40)%9===0?'rust':'wood');for(const z of[-10,10]){h.box(-4,4,15,21,z-2,z+2,'base');sym(h,5,5,17,19,z-1,z+1,'chrome')}h.box(-3,3,16,20,15,15,'dark');h.box(-3,3,16,20,-15,-15,'dark');for(const x of[1,2])for(const y of[18,19])glF(h,g,x,y);sym(h,4,5,14,17,-4,4,'dark');
  tur.box(-5,5,0,1,-5,5,'dark',(x,y,z)=>Math.hypot(x,z)<=5.3);tur.box(-4,4,2,5,-4,3,'base');tur.box(-2,2,6,6,-3,0,'light');sym(tur,5,6,2,5,-3,1,'dark');kante(tur);tur.box(0,0,6,13,-4,-4,'metal');tur.put(0,14,-4,'tail');
  bar.box(-2,2,-1,1,-1,4,'dark');for(const s of[1,-1])bar.box(s*2,s*2,0,0,5,16,'metal');bar.box(-3,3,-1,1,13,14,'dark');return{h,g,tur,bar}}
class Bock extends Fut{constructor(skin,e){super();this.init('bock',{elMin:-.3,elMax:.9,elDef:.04,camD:8.4,camH:4.6,ammoList:['mg','nail','rocket','gren','ap','saw'],yawRate:4,colR:1.7,track:true,stride:true,snd:[70,7,.022,20]});
    const B=buildBock();this.P={hull:B.h,g:B.g,tur:B.tur,bar:B.bar};this.vox.add(B.h.build(this.mat));this.gl(B.g);this.gun([0,21,0],[0,3.5,3],17);
    const beam=(pid,L,tip)=>{const p=new VoxPart(pid);p.box(-1,1,-1,1,0,L,(x,y,z)=>tip&&z>L-3?'dark':z<2?'base':'wood');p.box(-2,2,-1,1,-1,1,'metal');return p};const D=[];for(const s of[1,-1])[10,-10].forEach((z,i)=>D.push({hip:[s*4,17,z],home:[s*11,z*1.35],A:9,B:14,g:(i+(s>0?0:1))&1,f:beam(645+i,9),b:beam(647+i,14,true)}));
    legRig(this,D,{th:.42,dur:.12,lift:.35,vol:.06,cut:1800});this.setLook(skin,e)}
  update(dt,thr,turn,t){const a=this.drive(dt,thr,turn,8.6,5,20,2.9);this.go(dt,this.heading);this.sway(dt,-a*.006,this.om*this.speed*.012,90,8);this.vox.position.y=.04+Math.sin(t*3)*.02+Math.abs(Math.sin(t*11))*.06*Math.min(1,Math.abs(this.speed)/5);legGait(this,dt,this.om);glowTick(this,t);this.aim(dt)}}

/* ---------- Nachtrochen: Gleiter mit schlagenden Flügeln ---------- */
function buildRoche(){const h=new VoxPart(651),g=new VoxPart(652),tur=new VoxPart(653),bar=new VoxPart(654),W=[],T=new VoxPart(659);
  ell(h,0,8,1,7,3.4,16,(x,y,z)=>y<7?'light':'base');for(let z=-9;z<=10;z+=3)glT(h,g,0,z);sym(h,4,5,7,8,14,21,'base',(x,y,z)=>!(z>19&&Math.abs(x)===5));for(const y of[8,9])glF(h,g,6,y);sym(h,2,4,6,8,-17,-15,'dark');sym(g,3,3,7,7,-18,-18,'glow');
  for(const s of[1,-1]){const a=new VoxPart(655+(s<0)),b=new VoxPart(657+(s<0));for(let x=0;x<=24;x++){const f=Math.round(12-x*.2-x*x*.022),r=Math.round(-11+x*.05+x*x*.012),p=x<13?a:b,X=s*(x<13?x:x-13);for(let z=r;z<=f;z++){p.put(X,0,z,z===f?'light':z===r?'dark':(x+z&7)===0&&z>r+2&&x>3?'light':'base');if(x<10&&z>r+1&&z<f-1)p.put(X,-1,z,'light')}}W.push([s,a,b])}
  for(let z=0;z<=26;z++){const w=z<8?1:0;T.box(-w,w,0,w,-z,-z,z%5===4?'light':'dark')}T.box(-3,3,0,0,-29,-25,'base',(x,y,z)=>Math.abs(x)<=(z+30)*.7);
  ell(tur,0,0,0,3,2,3,'dark');bar.box(-1,1,-1,1,0,4,'metal');for(const s of[1,-1])bar.box(s,s,0,0,5,11,'dark');return{h,g,tur,bar,W,T}}
class Roche extends Fut{constructor(skin,e){super();this.init('roche',{fly:true,hov:true,elMin:-1.35,elMax:.35,elDef:-.25,camD:11,camH:4.8,ammoList:['plasma','laser','bomb','swarm','frost','cluster'],yawRate:3,altT:6,colR:2.4,snd:[58,3,.03,7]});
    const B=buildRoche();this.P={hull:B.h,g:B.g,tur:B.tur,bar:B.bar,tail:B.T};this.vox.add(B.h.build(this.mat));this.gl(B.g);this.wing=B.W.map(([s,a,b],i)=>{this.P['a'+i]=a;this.P['b'+i]=b;const p=mkG(this.vox,s*6,8,0,a,this.mat);return{s,a:p,b:mkG(p,s*13,0,0,b,this.mat)}});this.tl=mkG(this.vox,0,8,-15,B.T,this.mat);
    this.gun([0,4,8],[0,-1,0],12);this.bay=this.obj(this.vox,0,3,-2);this.pods=[1,-1].map(s=>this.obj(this.vox,s*7,5,9));underGlow(this,5,4);this.setLook(skin,e)}
  update(dt,thr,turn,t,climb){flyTo(this,dt,climb,6,.4,20);const a=this.drive(dt,thr,turn,13.5,6,10,1.9);this.go(dt,this.heading);this.sway(dt,this.speed*.012-this.vy*.05+a*.004,-this.om*.24,30,6);const f=this.fl=(this.fl||0)+dt*(2.2+Math.abs(this.speed)*.25+Math.max(0,this.vy)*.6);for(const w of this.wing){w.a.rotation.z=w.s*(.08+Math.sin(f)*.3);w.b.rotation.z=w.s*(.05+Math.sin(f-.9)*.42)}
    this.tl.rotation.y=Math.sin(f*.7)*.16-this.om*-.18;this.tl.rotation.x=Math.sin(f-.6)*.1;this.vox.position.y=.05-Math.sin(f)*.12;downwash(this,2);glowTick(this,t);this.aim(dt)}}

/* ---------- Libelle: kleiner Gleiter, vier schwirrende Glasflügel ---------- */
function buildLibel(){const h=new VoxPart(661),g=new VoxPart(662),tur=new VoxPart(663),bar=new VoxPart(664),W=[];
  for(let z=-30;z<=-3;z++){const r=z<-26?2.2:1.5,k=((z%5)+5)%5===0;for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)if(Math.hypot(x,y)<=r+.2)(k&&y>0?g:h).put(x,9+y+Math.round((-3-z)*.06),z,k?(y>0?'glow':'dark'):'base')}
  ell(h,0,9,2,4,4,6,(x,y)=>y<8?'dark':y>11?'light':'base');h.box(-1,1,8,10,8,9,'dark');for(const s of[1,-1])ell(g,s*3,10,11,2.4,2.6,2.4,'glow');h.box(-1,1,7,11,10,12,'base');for(const z of[-1,2,5])sym(h,3,3,2,5,z,z,'metal');sym(h,3,3,1,1,-2,7,'chrome');
  for(let i=0;i<4;i++){const s=i&1?-1:1,p=new VoxPart(665+i),L=i<2?23:20;for(let x=0;x<=L;x++){const w=x<4?1:Math.min(3,1+Math.round((L-x)*.7));for(let z=-w;z<=w;z++)p.put(s*x,0,z,z===w||x%6===0?'dark':x>L-4&&z>0?'light':'glass')}W.push([s,p])}
  ell(tur,0,0,0,2,1.6,2,'dark');bar.box(0,0,-1,0,0,9,'metal');sym(bar,1,1,0,0,2,7,'dark');return{h,g,tur,bar,W}}
class Libel extends Fut{constructor(skin,e){super();this.init('libel',{fly:true,hov:true,elMin:-1.3,elMax:.4,elDef:-.2,camD:8.6,camH:3.8,ammoList:['gat','rocket','laser','homing','bomb','tesla'],yawRate:3.8,altT:4,colR:1.8,snd:[118,5,.018,60]});
    const B=buildLibel();this.P={hull:B.h,g:B.g,tur:B.tur,bar:B.bar};this.vox.add(B.h.build(this.mat));this.gl(B.g);this.wm=glasMat(.62);this.wing=B.W.map(([s,p],i)=>{this.P['w'+i]=p;const q=mkG(this.vox,s*3,13,i<2?5:-1,p,this.wm);q.rotation.y=(i<2?-1:1)*s*.16;return{s,q,i}});
    this.gun([0,4,6],[0,-1,0],10);this.bay=this.obj(this.vox,0,3,0);this.pods=[1,-1].map(s=>this.obj(this.vox,s*4,6,6));this.setLook(skin,e)}
  update(dt,thr,turn,t,climb){flyTo(this,dt,climb,8,.3,20);const a=this.drive(dt,thr,turn,16,11,26,3);this.go(dt,this.heading);this.sway(dt,this.speed*.02+a*.004,-this.om*.13,60,8);const up=this.root.position.y>.4;for(const w of this.wing)w.q.rotation.z=w.s*(.12+(up?Math.sin(t*58+(w.i<2?0:2.2))*.42:0));this.vox.position.y=.05+(up?Math.sin(t*4)*.07:0);downwash(this,1.3);glowTick(this,t);this.aim(dt)}}

/* ---------- Axtritter: Plattenrüstung, Turmschild, Leuchtaxt ---------- */
function buildAxt(){const lL=new VoxPart(671),lR=new VoxPart(672),tur=new VoxPart(673),bar=new VoxPart(674),ax=new VoxPart(675),ag=new VoxPart(676),tg=new VoxPart(677);
  for(const [p,s] of[[lL,1],[lR,-1]]){const b=(x0,x1,...r)=>p.box(s>0?x0:-x1,s>0?x1:-x0,...r);b(1,4,-8,0,-2,2,'base');b(1,4,-5,-4,2,3,'light');b(1,4,-10,-9,-2,4,'dark');b(1,4,-8,-8,-2,2,'metal')}
  tur.box(-5,5,0,10,-3,3,'base',(x,y,z)=>!(Math.abs(x)===5&&Math.abs(z)===3));tur.box(-5,5,0,1,-3,3,'dark');tur.box(-4,4,-3,-1,-3,3,(x)=>x&1?'light':'base');tur.box(-3,3,4,9,4,4,'light',(x,y)=>Math.abs(x)<=y-4);sym(tur,5,8,8,12,-3,3,'light',(x,y,z)=>!(Math.abs(x)===8&&(y===12||Math.abs(z)===3)));sym(tur,6,7,8,8,-3,3,'dark');
  // Topfhelm mit Sehschlitz und Federbusch
  tur.box(-3,3,11,19,-3,3,'base',(x,y,z)=>!(Math.abs(x)===3&&Math.abs(z)===3)&&!(y===19&&(Math.abs(x)===3||Math.abs(z)===3)));tur.box(-3,3,15,16,3,3,'black');for(const x of[-2,-1,1,2]){tur.m.delete(tur.key(x,16,3));tg.put(x,16,3,'glow')}
  tur.box(-3,3,17,17,4,4,'light');tur.box(-2,2,12,14,4,4,'light',(x,y)=>Math.abs(x)<=y-11);for(const x of[-2,2])tur.paint(x,13,3,'black');tur.box(-3,3,10,11,-3,3,'dark');for(let z=-5;z<=2;z++)tur.box(0,0,20,z<-3?20:21,z,z,'yelM');tur.box(-4,4,0,9,-5,-4,'dark',(x,y,z)=>z===-4||Math.abs(x)<4);
  // Schildarm
  bar.box(5,7,-2,1,-1,5,'base');bar.box(5,12,-9,4,6,7,(x,y,z)=>x===5||x===12||y===4||y===-9?'yelM':z===7&&(x===8||x===9||y===-1)?'light':'dark',(x,y)=>!(y<-5&&Math.abs(x-8.5)>3.6-(-5-y)*.8));
  // Zimmermannsaxt
  ax.box(-7,-6,-5,1,-1,1,'base');ax.box(-8,-5,-7,-5,-1,2,'dark');ax.box(-7,-6,-7,-6,-8,20,'wood');ax.box(-7,-6,-8,-5,-9,-8,'chrome');ax.box(-7,-6,-10,-3,14,20,'metal');for(let z=11;z<=23;z++){const d=Math.abs(z-17);ax.box(-7,-6,-3,1-(d>4?1:0),z,z,'chrome',()=>d<=6);ag.box(-7,-6,2-(d>4?1:0),3-(d>4?1:0)-(d>5?1:0),z,z,'glow')}
  return{lL,lR,tur,bar,ax,ag,tg}}
class Axt extends Fut{constructor(skin,e){super();this.init('axt',{track:true,noRam:true,elMin:-.5,elMax:.9,elDef:.02,yawRate:7,colR:.9,minR:.5,camD:5.6,camH:2.9,ph:0,sw:0,snd:[40,0,0],ammoList:['hieb','plasma','tesla','saw','frost','homing']});this.vox.scale.setScalar(.082);
    const B=buildAxt();this.P={lL:B.lL,lR:B.lR,tur:B.tur,bar:B.bar,ax:B.ax,ag:B.ag,tg:B.tg};this.leg=[B.lL,B.lR].map(p=>mkG(this.vox,0,10,0,p,this.mat));this.gun([0,13,0],[0,8,0],10);this.gl(B.tg,this.turret);this.axe=mkG(this.turret,0,9,0,B.ax,this.mat);this.gl(B.ag,this.axe);this.setLook(skin,e)}
  update(dt,thr,turn,t){const tg=thr*(thr>0?5.6:2.8);this.speed+=clamp(tg-this.speed,-20*dt,20*dt);this.heading+=-turn*2.8*dt;const ex=this.yaw-clamp(this.yaw,-.7,.7);if(ex){this.heading+=ex;this.yaw-=ex;this.yawT=wrap(this.yawT-ex)}this.heading=wrap(this.heading);this.root.rotation.y=this.heading;this.go(dt,this.heading);
    const m=Math.min(1,Math.abs(this.speed)/2);this.ph+=this.speed*dt*2.8+(turn&&m<.2?dt*6:0);const s=Math.sin(this.ph)*.75*Math.max(m,turn&&m<.2?.5:0);this.leg[0].rotation.x=s;this.leg[1].rotation.x=-s;this.vox.position.y=.05+Math.abs(Math.cos(this.ph))*.08*m;
    this.sw=Math.max(0,this.sw-dt*3.2);const u=1-this.sw,k=this.sw?(u<.25?-1.9+u*4:-.9+Math.min(1,(u-.25)*5)*1.6-Math.max(0,u-.45)*1.3):-.55;this.axe.rotation.x=k+s*.15;this.axe.rotation.y=this.sw?Math.sin(u*3.14)*.5:0;this.heat=this.sw;
    this.pv+=(-this.pitch*90-this.pv*10)*dt;this.pitch+=this.pv*dt;this.body.rotation.x=this.pitch*.5;glowTick(this,t);this.aim(dt)}}
class Roll extends Fut{
  tracks(pid,...a){this.P.tl=trackPart(pid,1,...a);this.P.tr=trackPart(pid+1,-1,...a);this.vox.add(this.P.tl.build(this.mat),this.P.tr.build(this.mat));Object.assign(this,{track:true,offA:0,offB:0,lastA:null,lastB:null})}
  fahr(dt,thr,turn,t,vf,vr,acc,tk){const a=this.drive(dt,thr,turn,vf,vr,acc,tk);this.go(dt,this.heading);this.offA+=(this.speed-this.om*1.1)*dt/VS;this.offB+=(this.speed+this.om*1.1)*dt/VS;const fa=Math.floor(this.offA),fb=Math.floor(this.offB);if(fa!==this.lastA){this.P.tl.tread(this.offA);this.lastA=fa}if(fb!==this.lastB){this.P.tr.tread(this.offB);this.lastB=fb}this.sway(dt,-a*.006,this.om*this.speed*.012,130,9);this.vox.position.y=.05+Math.sin(t*42)*.004}
}
/* Nagler: Werkzeugkiste mit Nagelpistole */
class Nagl extends Roll{constructor(skin,e){super();this.init('nagl',{elMin:-.25,elMax:.9,elDef:.05,camD:7.6,camH:4.3,ammoList:['nail','gren','ap','mg','fire','mine'],yawRate:3.4,colR:1.7,snd:[52,7,.03,24]});
    const h=new VoxPart(681),g=new VoxPart(682),tur=new VoxPart(683),bar=new VoxPart(684),dr=new VoxPart(685);
    h.box(-7,7,4,13,-12,11,'base',(x,y,z)=>!(Math.abs(x)===7&&(z===-12||z===11)));h.box(-7,7,9,9,-12,11,'dark',(x,y,z)=>Math.abs(x)===7||z===-12||z===11);h.box(-6,6,14,14,-11,10,'light');sym(h,3,4,8,11,12,12,'chrome');h.box(-4,4,2,3,-10,9,'dark');sym(h,5,6,6,7,12,12,'lamp');for(let z=-8;z<=7;z+=5)glS(h,g,7,z);
    for(const z of[-9,-3])h.box(-1,1,15,20,z,z,'metal');h.box(-1,1,21,22,-10,-2,'rust');
    tur.box(-4,4,0,1,-4,4,'dark',(x,y,z)=>Math.hypot(x,z)<=4.4);tur.box(-3,3,2,9,-3,3,'base');kante(tur);tur.box(-2,2,6,7,4,4,'black');g.pid=682;const eye=new VoxPart(686);eye.box(-1,1,6,7,5,5,'glow');
    bar.box(-2,2,-2,2,0,8,'dark');bar.box(-1,1,-1,1,9,17,'metal');bar.box(-2,2,-2,2,16,17,'yelM',(x,y)=>Math.abs(x)+Math.abs(y)<4);bar.box(-1,1,-7,-3,1,3,'rust');cylZ(dr,0,0,0,4.4,0,3,(x,y,z)=>Math.hypot(x,y)>3.4?((Math.round(Math.atan2(y,x)*5/Math.PI)+20)&1?'chrome':'dark'):'base');
    this.P={hull:h,g,tur,bar,dr,eye};this.vox.add(h.build(this.mat));this.gl(g);this.tracks(687,7,10,13,5);this.gun([0,15,4],[0,4,3],18);this.gl(eye,this.turret);this.drum=mkG(this.slide,0,-5,5,dr,this.mat);this.setLook(skin,e)}
  update(dt,thr,turn,t){this.fahr(dt,thr,turn,t,6.4,4,10,2.2);this.drum.rotation.z+=dt*(.6+this.recoil*14);glowTick(this,t);this.aim(dt)}}
/* Amboss: rollender Schmiedeklotz mit Schlaghammer */
class Amboss extends Roll{constructor(skin,e){super();this.init('amboss',{heavy:true,elMin:-.08,elMax:1,elDef:.22,camD:13,camH:7.6,ammoList:['haub','fire','bounce','salvo','nuke','plasma'],yawRate:1.4,colR:2.8,snd:[30,5,.05,18],recK:3,hz:0});
    const h=new VoxPart(691),g=new VoxPart(692),tur=new VoxPart(693),tg=new VoxPart(694),bar=new VoxPart(695),hm=new VoxPart(696);
    h.box(-6,6,1,8,-20,19,'dark');h.box(-13,13,9,13,-21,18,'base',(x,y,z)=>!(y===13&&(Math.abs(x)===13||z===18||z===-21)));for(let y=14;y<=22;y++){const w=10-Math.round(Math.sin((y-14)/8*3.14)*3);h.box(-w,w,y,y,-w-3,w-1,'dark')}for(let z=-17;z<=14;z+=4)glS(h,g,11,z);sym(h,9,10,14,24,-20,-18,'metal');sym(h,9,10,25,25,-20,-18,'black');
    tur.box(-9,9,0,8,-17,10,(x,y,z)=>y===8?'dark':y>6?'light':'base',(x,y,z)=>!(y<3&&z<-10-(y*2)));tg.box(-6,6,9,9,-6,7,'glow');tur.box(-7,7,9,9,-7,8,'metal',(x,y,z)=>Math.abs(x)===7||z===-7||z===8);for(const x of[3,4,5])glF(tur,tg,x,4);sym(tur,7,8,9,24,-15,-12,'dark');tur.box(-8,8,25,27,-15,-12,'base');
    for(let z=0;z<=20;z++){const r=6*(1-z/23);for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++){const d=Math.hypot(x,y);if(d<=r+.3&&(d>1.2||z<17))bar.put(x,y,z,z>17?'black':z%6===5?'dark':'light')}}
    hm.box(-1,1,-1,1,0,19,'wood');hm.box(-4,4,-7,4,15,22,(x,y)=>y===-7?'chrome':'steel');hm.box(-3,3,-2,2,-2,2,'metal');
    this.P={hull:h,g,tur,tg,bar,hm};this.vox.add(h.build(this.mat));this.gl(g);this.tracks(697,7,13,21,8);this.gun([0,23,-1],[0,3,10],22);this.gl(tg,this.turret);this.ham=mkG(this.turret,0,25,-13,hm,this.mat);this.pods=[1,-1].map(s=>this.obj(this.turret,s*8,27,-10));this.setLook(skin,e)}
  update(dt,thr,turn,t){this.fahr(dt,thr,turn,t,3.6,2.2,5,.95);const r=this.recoil;this.ham.rotation.x=r>.75?.42:r>0?.42-(.75-r)*1.8:-.93+Math.sin(t*1.6)*.05;if(r>.9&&!this.hz){this.hz=1;this.root.updateMatrixWorld(true);const p=this.turret.localToWorld(V3(0,10,4));for(let i=0;i<12;i++)fx.spawn({x:p.x,y:p.y,z:p.z,vx:R(-5,5),vy:R(2,7),vz:R(-5,5),g:12,life:R(.3,.7),size:R(.07,.15),color:pick(FIRE)});zap(1900,700,.25,.06*nearCam(p,14),'triangle')}if(r<.5)this.hz=0;this.heat=r;glowTick(this,t);this.aim(dt)}}
/* Sägerad: fährt auf seinem eigenen Sägeblatt und schneidet, was es berührt */
class Saege extends Fut{constructor(skin,e){super();this.init('saege',{elMin:-.3,elMax:.7,elDef:0,camD:8.8,camH:4.8,ammoList:['saw','mg','nail','bounce','laser','mine'],yawRate:3.6,colR:1.7,wheel:true,snd:[88,14,.03,40],hitT:0,sp:0});
    const h=new VoxPart(701),g=new VoxPart(702),d=new VoxPart(703),tur=new VoxPart(704),bar=new VoxPart(705);
    for(let y=-15;y<=15;y++)for(let z=-15;z<=15;z++){const r=Math.hypot(y,z),a=((Math.atan2(y,z)/6.283*18)%1+1)%1,R0=12.6+a*2.6;if(r<=R0)d.box(-1,1,y,y,z,z,r>12?'chrome':r>10.6?'steel':r<4?'dark':(Math.floor((Math.atan2(y,z)+3.15)*8/6.3)&1)?'steel':'metal',x=>r<=11.6||x===0)}
    sym(h,3,8,10,19,-7,7,'base',(x,y,z)=>!(Math.abs(x)===8&&(y===10||y===19||Math.abs(z)===7)));sym(h,3,6,12,17,-10,-8,'dark');sym(h,9,9,12,17,-3,3,'dark');sym(h,4,7,20,20,-5,4,'light');for(let z=-2;z<=2;z++)for(const y of[14,15])glS(h,g,y,z);for(const y of[14,15,16])glF(h,g,5,y);sym(h,4,5,18,31,-2,2,'metal');h.box(-5,5,31,33,-3,3,'base');sym(h,4,7,6,9,-2,2,'dark');
    tur.box(-3,3,0,1,-3,3,'dark',(x,y,z)=>Math.hypot(x,z)<=3.4);tur.box(-3,3,2,6,-3,3,'base');kante(tur);bar.box(-2,2,-1,1,0,8,'dark');bar.box(-3,3,0,0,5,12,'chrome',(x,y,z)=>Math.hypot(x,z-8)<=3.6||z<8);bar.box(-1,1,1,1,1,9,'yelM');
    this.P={hull:h,g,d,tur,bar};this.vox.add(h.build(this.mat));this.gl(g);this.disc=mkG(this.vox,0,15,0,d,this.mat);this.gun([0,34,0],[0,4,3],13);this.setLook(skin,e)}
  update(dt,thr,turn,t){const a=this.drive(dt,thr,turn,11,5,14,2.4);this.go(dt,this.heading);this.sway(dt,a*.01,-this.om*Math.min(1,Math.abs(this.speed)/5)*.22,45,6);this.sp+=(this.speed/1.5+Math.sign(this.speed||1)*2)*dt;this.disc.rotation.x=this.sp;this.vox.position.y=.02+Math.sin(t*50)*.006;glowTick(this,t);this.aim(dt);
    const V=Math.abs(this.speed);if(!this.alive||!this.root.visible||V<2)return;const P=this.root.position,s=Math.sin(this.heading)*Math.sign(this.speed),c=Math.cos(this.heading)*Math.sign(this.speed);if(Math.random()<.5)fx.spawn({x:P.x-s*.6,y:.1,z:P.z-c*.6,vx:-s*R(2,5),vy:R(1,4),vz:-c*R(2,5),g:10,life:R(.15,.35),size:.08,color:pick(['#fff6c0','#ffd23a'])});
    if((this.hitT-=dt)>0)return;this.hitT=.2;const o=ownOf(this);if(!o)return;const p=V3(P.x+s*1.6,1.2,P.z+c*1.6);let n=demolish(p,1,2,4,true);let k=0;for(const T of targetsOf(o)){const q=T.v.root.position;if(q.y<2&&Math.hypot(p.x-q.x,p.z-q.z)<1.9){T.hit(5+Math.round(V*.6));k=1}}if(n||k){beamSpark(p,'#ffd23a',6);boom(.25*nearCam(p,14),3000,.12)}}}
/* Senklot: schwebendes Messinglot, pendelt beim Bremsen */
class Lot extends Fut{constructor(skin,e){super();this.init('lot',{fly:true,hov:true,elMin:-1.3,elMax:.5,elDef:-.2,camD:8.6,camH:4,ammoList:['laser','plasma','bomb','rail','frost','tesla'],yawRate:3.2,altT:4,colR:1.6,snd:[74,4,.024,4]});
    const h=new VoxPart(711),g=new VoxPart(712),tur=new VoxPart(713),bar=new VoxPart(714),bg=new VoxPart(715),rg=new VoxPart(716),prof=[[0,0],[3,1],[14,7],[20,7.6],[23,5],[25,2.4],[29,2]];
    for(let y=0;y<=29;y++){let r=2;for(let i=1;i<prof.length;i++)if(y<=prof[i][0]){const a=prof[i-1],b=prof[i];r=a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);break}for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++){const q=Math.hypot(x,z);if(q<=r+.2&&(q>r-2||y<4))h.put(x,y,z,y<4?'steel':y===13||y===21?'dark':y>25?'metal':q>r-.8&&(y===9||y===22)?'light':'base')}}
    for(const s of[1,-1])for(let y=5;y<=11;y+=2)glS(h,g,y,0);for(let a=0;a<40;a++){const q=a/40*6.283;if(a%5)rg.put(Math.round(Math.sin(q)*12),0,Math.round(Math.cos(q)*12),'glow');else rg.box(Math.round(Math.sin(q)*12),Math.round(Math.sin(q)*12),-1,1,Math.round(Math.cos(q)*12),Math.round(Math.cos(q)*12),'glow')}
    tur.box(-9,9,-1,1,-9,9,'dark',(x,y,z)=>{const q=Math.hypot(x,z);return q<=9.2&&q>7.6});tur.box(-3,3,-2,2,8,10,'base');bar.box(-1,1,-1,1,0,5,'metal');bg.box(0,0,0,0,6,8,'glow');
    this.P={hull:h,g,tur,bar,bg,rg};this.vox.add(h.build(this.mat));this.gl(g);this.gun([0,17,0],[0,0,10],9);this.gl(bg,this.slide);this.halo=mkG(this.vox,0,27,0,rg,this.gm);this.bay=this.obj(this.vox,0,-1,0);underGlow(this,2.6,2.6);this.setLook(skin,e)}
  update(dt,thr,turn,t,climb){flyTo(this,dt,climb,5.5,.3,18);const a=this.drive(dt,thr,turn,9.5,6,11,2.2);this.go(dt,this.heading);this.sway(dt,clamp(a*.05,-.5,.5),Math.sin(t*1.7)*.07-this.om*.12,14,1.6);this.halo.rotation.y+=dt*2.4;this.halo.rotation.x=Math.sin(t*1.3)*.12;this.vox.position.y=.25+Math.sin(t*2.2)*.1;downwash(this,1.1);glowTick(this,t);this.aim(dt)}}
/* ==================== Anbindung ==================== */
Fut.prototype.setLook=function(s,e){Mover.prototype.setLook.call(this,s,e);if(this.ug)this.ug.material.color.set(GLUT[sd_(MU.team)])};
const BAUER={spin:[Spider,'titan'],mech:[Mech,'weissgold'],hovt:[Hovt,'violett'],dron:[Dron,'gift'],tlas:[Tlas,'magma'],blitz:[Blitz,'titan'],ufo:[Ufo,'titan'],hirsch:[Hirsch,'kupfer'],bock:[Bock,'orange'],roche:[Roche,'violett'],libel:[Libel,'gift'],axt:[Axt,'titan'],saege:[Saege,'rost'],nagl:[Nagl,'rost'],lot:[Lot,'sonne'],amboss:[Amboss,'magma'],heli:[Heli,'oliv'],duese:[Jet,'winter'],bomber:[Bomber,'oliv'],zepp:[Zepp,'feuer']};
/* Werte im Spiel. hoch = Flughöhe, nah = Kampfabstand, ammo[0] = Hauptwaffe, zwei = Waffe zwischendurch, b = Trefferfeld (halbe Breite, halbe Länge), hm = Mitte */
const WERTE={
  spin:{n:'Spinnen-Läufer',hp:95,v:9,nah:17,ammo:['impuls'],zwei:'plasmaz',h:4.6,cy:3,b:[2,3]},
  mech:{n:'Kampfroboter',hp:135,v:6.5,nah:20,ammo:['akz'],zwei:'sam',h:6.4,cy:4,b:[2,1.7]},
  hovt:{n:'Railgun-Gleiter',hp:105,v:13,nah:26,ammo:['schiene'],h:3.2,cy:1.6,b:[2.2,3.6]},
  tlas:{n:'Titan-Laser',hp:180,v:5.2,nah:28,ammo:['strahlz'],h:5,cy:2.4,b:[2.3,3.6]},
  blitz:{n:'Blitzpanzer',hp:110,v:9,nah:14,ammo:['tesla_'],h:4.8,cy:2,b:[2,3.2]},
  hirsch:{n:'Hornkoloss',hp:290,v:5.4,nah:26,ammo:['he'],zwei:'plasmaz',h:9,cy:5.4,b:[3,4.6]},
  bock:{n:'Sägebock',hp:45,v:11,nah:13,ammo:['jmg'],h:4,cy:2.8,b:[1.5,2.6]},
  nagl:{n:'Nagler',hp:75,v:8.5,nah:15,ammo:['ak'],h:4,cy:1.8,b:[1.5,2.4]},
  amboss:{n:'Amboss',hp:170,v:4.6,nah:32,ammo:['how'],h:6,cy:2.6,b:[2.2,3.6]},
  saege:{n:'Sägerad',hp:55,v:15,nah:0,ramm:46,ammo:['jmg'],h:5.6,cy:2.6,b:[1.3,2.2]},
  axt:{n:'Axtritter',hp:70,v:8,nah:2.2,ramm:58,ammo:['schiene'],h:3.2,cy:1.6,b:[1,1]},
  dron:{n:'Kampfdrohne',hp:26,v:15,nah:14,hoch:6,fly:1,ammo:['impuls'],h:1.9,cy:1.1,b:[2.4,2.4]},
  libel:{n:'Libelle',hp:26,v:20,nah:15,hoch:6.5,fly:1,ammo:['jmg'],h:2.6,cy:1.4,b:[1.6,3]},
  lot:{n:'Senklot',hp:36,v:12,nah:16,hoch:6,fly:1,ammo:['impuls'],h:4.8,cy:2.4,b:[1.4,1.4]},
  roche:{n:'Nachtrochen',hp:80,v:17,nah:20,hoch:9,fly:1,ammo:['plasmaz'],h:2.2,cy:1.2,b:[3,3]},
  ufo:{n:'Ufo',hp:90,v:17,nah:9,hoch:8,fly:1,ammo:['tesla_'],h:3,cy:1.4,b:[3,3]},
  heli:{n:'Kampfheli',hp:55,v:13,nah:22,hoch:9,fly:1,ammo:['jmg'],zwei:'sam',h:3.2,cy:1.6,b:[1.6,3.6]},
  duese:{n:'Düsenjet',hp:55,v:26,nah:0,hoch:13,fly:1,plan:1,ammo:['jmg'],zwei:'sam',h:2.4,cy:1.2,b:[2.6,3.8]},
  bomber:{n:'Bomber',hp:110,v:17,nah:0,hoch:17,fly:1,plan:1,ammo:['bombe'],h:3.4,cy:1.6,b:[4.5,5]},
  zepp:{n:'Luftschiff',hp:150,v:8,nah:5,hoch:14,fly:1,ammo:['jmg'],zwei:'bombe',h:6.4,cy:3.6,b:[2.4,6]}};
for(const k in WERTE){const W=WERTE[k];KIND[k]={...W,mk:1,dr:1,tr:2,ch:FWK(9.5,6,16),tur:[0,W.cy,0],piv:[0,0,0],muz:[[0,0,2]],el:[-1.3,1.25],cam:[W.h*1.6+6,W.h*.9+1.4],top:W.h,coax:[0,0,2],build:()=>({h:[],t:new Bauteil0(1),b:new Bauteil0(1)})}}
Object.assign(AMMO,{tesla_:{n:'Blitze',t:2.2,v:1e3,g:0,dmg:80,rad:1,pow:0}});
/* Original bauen und an die Einheit hängen */
function anbauen(u){const k=u.kind,[K,skin]=BAUER[k],t=sd_(u.team),key=k+t;MU=u;BAU_={i:0,G:VORRAT[key]||[],voll:!!VORRAT[key],f:farbe_(skin,t)};const v=new K(skin,false);VORRAT[key]=BAU_.G;BAU_=null;return v}
MASCH.bau=anbauen;
MASCH.tick=(u,dt,thr,turn,steig)=>{const v=u.V;MU=u;u.w=0;v.heading=u.h;v.update(dt,thr,turn,time,steig);u.h=wrap(v.heading);if(u===P1&&u.w)shake+=u.w};
MASCH.L=Object.keys(WERTE);
})();

/* ---------- Eine Maschine als Einheit ---------- */
class Maschine extends Panzer{
  constructor(k,team){super(k,team);this.body.clear();this.turret.clear();const K=this.K;Object.assign(this.D,{r:Math.min(2.6,(K.b[0]+K.b[1])/2),h:K.h,fly:0});this.cy=K.cy;this.w=0;this.boden=0;this.hoehe=K.fly?K.hoch:0;const v=this.V=MASCH.bau(this);v.kind=k;
    this.turret=v.turret;this.pivot=v.pivot;this.slide=v.slide;if(K.fly)v.altT=K.hoch;v.cx=v.cz=0;/* Drehpunkt der Waffe für die Zielrechnung */this.root.updateMatrixWorld(true);this.K={...K,tur:[0,v.pivot.getWorldPosition(new V3()).y,0]};this.halter={localToWorld:p=>{const o=v.pods&&v.pods[p.x>0?0:1]||v.muzzle;return o.getWorldPosition(p)}}}
  place(x,z,h){this.p.set(x,surfH(x,z)+this.hoehe,z);this.boden=surfH(x,z);this.h=h;this.v=0;if(this.V){this.V.heading=h;this.V.speed=0;this.V.pitch=this.V.roll=this.V.pv=this.V.rv=0;this.root.rotation.set(0,h,0);this.body.rotation.set(0,0,0);this.body.position.set(0,0,0);this.root.updateMatrixWorld(true);this.update(.001,0,0)}}
  update(dt,thr=0,turn=0,steig){const v=this.V;if(!v)return;const P=this.p,K=this.K,x=P.x,z=P.z;this.root.rotation.x=this.root.rotation.z=0;this.thr=thr;this.tn=turn;
    this.boden=lerp(this.boden,surfH(P.x,P.z),1-Math.exp(-dt*9));
    if(K.fly){P.y-=this.boden;if(steig===undefined)steig=clamp((this.hoehe-v.altT)*.6,-1,1)}else P.y=this.boden;
    v.yawT=wrap(this.yawT);v.elevT=clamp(this.elT,v.elMin-.4,Math.max(v.elMax,.5));MASCH.tick(this,dt,thr,turn,steig);if(K.fly)P.y+=this.boden;
    P.x=clamp(P.x,-LIM,LIM);P.z=clamp(P.z,-LIM,LIM);this.v=v.speed;this.yaw=v.yaw;this.el=v.elev;this.vx=(P.x-x)/Math.max(dt,.004);this.vz=(P.z-z)/Math.max(dt,.004);this.cd=Math.max(0,this.cd-dt)}
  doLinks(){}setWheels(){}
  kick(k){this.V.kick({mg:k<.4});this.rec=1}
  muzzle(i,o=new V3()){this.root.updateMatrixWorld(true);const v=this.V,m=v.mzs||v.mz;return(Array.isArray(m)?m[(i||0)%m.length]:v.muzzle).getWorldPosition(o)}
  coax(o=new V3()){return this.muzzle(this.mzN=(this.mzN||0)+1,o)}
  dispose(){this.gone=true;const i=ENVM.findIndex(q=>q.m===this.mat);if(i>=0)ENVM.splice(i,1);scene.remove(this.root);this.mat.dispose()}}
const machP=(k,team)=>KIND[k].mk?new Maschine(k,team):new Panzer(k,team);
neuP=function(k,team,x,z,h){const u=machP(k,team);scene.add(u.root);u.place(x,z,h);units.push(u);u.ctx={u,c:hdr('#ffd98a',4),hex:'#ffd98a',src:()=>u.muzzle(0),dir:()=>new V3(Math.sin(AU.y),0,Math.cos(AU.y)),get base(){return u.p}};return u};
/* Lenkraketen kommen aus den Werfern, nicht aus dem Turm */
{const alt=eins;eins=function(u,k,i,tgt){if(!u.V||!AMMO[k].home)return alt(u,k,i,tgt);const t=u.turret;u.turret=u.halter;alt(u,k,i,tgt);u.turret=t}}
/* Ende einer Maschine: Läufer sacken zusammen, Flieger stürzen brennend ab und schlagen auf */
{const alt=panzerTot;panzerTot=function(u){if(!u.V)return alt(u);const g=surfH(u.p.x,u.p.z);u.hp=0;u.burn=.01;u.dead=0;u.V.alive=false;u.fall=u.K.fly?{y:u.V.vy||0,x:u.vx||0,z:u.vz||0,r:R(-2.2,2.2),s:R(.7,1.6)}:null;boomFx(u.p.x,u.p.y+u.cy,u.p.z,u.K.hp>120?1.8:1.2,false);SND.boom(u.p.x,u.p.z,1.2);u.fire=brand(0,0,0,16,1.1,u);if(!u.fall)scorch(u.p.x,u.p.z,5,.9);const d=u.p.distanceTo(cam.position);shake+=1.1/(1+d*d*.004);
  for(let i=0;i<16;i++)rock(u.p.x+R(-1.5,1.5),u.p.y+R(.5,u.K.h),u.p.z+R(-1.5,1.5),R(-9,9),R(3,11),R(-9,9),R(.1,.3),pick([0x56648a,0x343d4e,0x8a8f9a]))}}
{const alt=panzerWrack;panzerWrack=function(u,dt){if(!u.V)return alt(u,dt);u.dead+=dt;u.burn=Math.min(1,u.burn+dt*1.4);const q=u.mat.userData.u;q.uBurn.value=u.burn;q.uHit.value=Math.max(0,1.6-u.dead*.09);const f=u.fall,p=u.p;
  if(f){f.y-=13*dt;p.x+=f.x*dt;p.z+=f.z*dt;p.y+=f.y*dt;u.root.rotation.y+=f.r*dt;u.body.rotation.x=Math.min(1,u.body.rotation.x+f.s*dt);u.body.rotation.z+=f.r*.5*dt;if(Math.random()<dt*40)puff(p.x,p.y+1,p.z,'smoke',R(1,2));const g=surfH(p.x,p.z);
    if(p.y<g+.2||chunkAt(p.x,p.y+.6,p.z,.6)>=0&&f.y<-3){p.y=Math.max(g,p.y);u.fall=null;u.body.rotation.x=R(.12,.3);u.body.rotation.z=R(-.3,.3);mit(u.ct,()=>{boomFx(p.x,p.y+.5,p.z,1.4,true);hit(new V3(p.x,p.y+.6,p.z),3.4,60,40,{cr:p.y<g+1?[1.8,.5]:null,sc:.7,toss:7,sh:.8})});SND.boom(p.x,p.z,1.3)}}
  else{const v=u.V.vox;if(!u.K.fly){const z=-u.K.h*(u.V.stride?.42:.08);v.position.y=lerp(v.position.y,z,1-Math.exp(-dt*4));u.body.rotation.z=lerp(u.body.rotation.z,.14,1-Math.exp(-dt*3))}else p.y=lerp(p.y,surfH(p.x,p.z),1-Math.exp(-dt*6))}
  if(u.dead>11)p.y-=dt*1.4;if(u.dead>15&&u!==P1)weg(u)}}
