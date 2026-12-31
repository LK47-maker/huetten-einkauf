/* ========== Panzer: Netz-Baukasten für Kleinteile, fünf Würfel-Fahrzeuge, Fahrwerk ========== */
const MT={LACK:0,STAHL:1,GUMMI:2,OPTIK:3,HOLZ:4,DUNKEL:5,PLANE:6,LAMPE:7,ROT:8,WAFFE:9,SEIL:10};
class MB{                                      // Netz-Baukasten: aM = Material, Kantenabrieb, Verschattung, Höhe
  constructor(h0=0){this.P=[];this.N=[];this.A=[];this.h0=h0;this.X=null}
  at(m){this.X=m;return this}
  tri(a,b,c,na,nb,nc,m,w=0,ao=1){const g=b.clone().sub(a).cross(c.clone().sub(a)),s=na.clone().add(nb).add(nc);const q=g.dot(s)<0?[[a,na],[c,nc],[b,nb]]:[[a,na],[b,nb],[c,nc]];
    for(const[p,n]of q){let pp=p,nn=n;if(this.X){pp=p.clone().applyMatrix4(this.X);nn=n.clone().transformDirection(this.X)}this.P.push(pp.x,pp.y,pp.z);this.N.push(nn.x,nn.y,nn.z);this.A.push(m,w,ao,pp.y+this.h0)}}
  quad(a,b,c,d,ce,m,w,ao){const n=c.clone().sub(a).cross(d.clone().sub(b));if(n.lengthSq()<1e-12)return;n.normalize();if(n.dot(a.clone().add(b).add(c).add(d).multiplyScalar(.25).sub(ce))<0)n.negate();this.tri(a,b,c,n,n,n,m,w,ao);if(c.distanceToSquared(d)>1e-10)this.tri(a,c,d,n,n,n,m,w,ao)}
  /* Ringe gleicher Punktzahl verbinden, Enden schließen */
  loft(rings,m=0,bw=[],caps=[1,1]){const ce=new V3();let k=0;for(const r of rings)for(const p of r){ce.add(p);k++}ce.multiplyScalar(1/k);
    for(let i=0;i<rings.length-1;i++){const A=rings[i],B=rings[i+1];for(let j=0;j<A.length;j++){const q=(j+1)%A.length;const sh=A[j].distanceTo(A[q])<.09?.8:0;this.quad(A[j],A[q],B[q],B[j],ce,m,Math.max(bw[i]||0,sh))}}
    [[rings[0],caps[0]],[rings[rings.length-1],caps[1]]].forEach(([r,on])=>{if(!on)return;const c=new V3();r.forEach(p=>c.add(p));c.multiplyScalar(1/r.length);const n=new V3();for(let j=0;j<r.length;j++){const q=r[(j+1)%r.length];n.add(r[j].clone().sub(c).cross(q.clone().sub(c)))}n.normalize();if(n.dot(c.clone().sub(ce))<0)n.negate();
      const s=new V3(Math.abs(n.x)>.8?0:1,Math.abs(n.x)>.8?1:0,0).cross(n).normalize(),t=n.clone().cross(s);const f=THREE.ShapeUtils.triangulateShape(r.map(p=>new THREE.Vector2(p.dot(s),p.dot(t))),[]);for(const[a,b,d]of f)this.tri(r[a],r[b],r[d],n,n,n,m,0)});return this}
  /* Prisma aus 2D-Umriss: axis x -> (z,y), y -> (x,z), z -> (x,y); b = Fase */
  pris(poly,a0,a1,axis='x',b=.02,m=0){const f=axis==='x'?(p,a)=>new V3(a,p[1],p[0]):axis==='y'?(p,a)=>new V3(p[0],a,p[1]):(p,a)=>new V3(p[0],p[1],a);const s=a1>a0?1:-1,i=inset(poly,b);
    return this.loft([i.map(p=>f(p,a0)),poly.map(p=>f(p,a0+b*s)),poly.map(p=>f(p,a1-b*s)),i.map(p=>f(p,a1))],m,[1,0,1])}
  box(x,y,z,w,h,d,m=0,b=.015){b=Math.min(b,w*.3,h*.3,d*.3);const P=cham([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],b);return this.pris(P,z-d/2,z+d/2,'z',b,m)}
  kl(x,y,z,w,h,d,m=0,e=0){const f=(a)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>new V3(x+i*w/2,y+j*h/2,z+a*d/2));return this.loft([f(-1),f(1)],m,[e])}
  /* Drehkörper: Profil [[Radius, Lage]...] um eine Achse */
  lat(prof,seg,o,axis='z',m=0,wear=0,ao=1){const ax=axis==='x'?[new V3(0,1,0),new V3(0,0,1),new V3(1,0,0)]:axis==='y'?[new V3(0,0,1),new V3(1,0,0),new V3(0,1,0)]:axis==='z'?[new V3(1,0,0),new V3(0,1,0),new V3(0,0,1)]:axis;
    const d=i=>{const a=i/seg*TAU;return ax[0].clone().multiplyScalar(Math.cos(a)).addScaledVector(ax[1],Math.sin(a))},D=[];for(let i=0;i<=seg;i++)D.push(d(i));
    for(let k=0;k<prof.length-1;k++){const[r0,z0,mm]=prof[k],[r1,z1]=prof[k+1],dr=r1-r0,dz=z1-z0,l=Math.hypot(dr,dz);if(l<1e-5)continue;const sm=l<.03?.8:wear;
      for(let i=0;i<seg;i++){const n0=D[i].clone().multiplyScalar(dz/l).addScaledVector(ax[2],-dr/l),n1=D[i+1].clone().multiplyScalar(dz/l).addScaledVector(ax[2],-dr/l),p=(q,r,z)=>o.clone().addScaledVector(D[q],r).addScaledVector(ax[2],z);
        const a=p(i,r0,z0),b=p(i+1,r0,z0),c=p(i+1,r1,z1),e=p(i,r1,z1);if(r0>1e-4)this.tri(a,b,c,n0,n1,n1,mm??m,sm,ao);if(r1>1e-4)this.tri(a,c,e,n0,n1,n0,mm??m,sm,ao)}}return this}
  cyl(p,r,len,axis='z',m=0,seg=14,b=.01){b=Math.min(b,r*.4,len*.3);return this.lat([[0,-len/2],[r-b,-len/2],[r,-len/2+b],[r,len/2-b],[r-b,len/2],[0,len/2]],seg,p,axis,m)}
  rod(a,b,r,m=0,seg=7){const d=b.clone().sub(a),L=d.length();d.normalize();const s=new V3(d.y+.1,d.z,-d.x+.05).cross(d).normalize();return this.lat([[r,0],[r,L]],seg,a,[s,d.clone().cross(s),d],m)}
  tube(pts,r,m=0,seg=6,n=20){const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),q=c.getPoints(n);for(let i=0;i<n;i++)this.rod(q[i],q[i+1],r,m,seg);return this}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.N,3));g.setAttribute('aM',new THREE.Float32BufferAttribute(this.A,4));g.computeBoundingSphere();return g}
}
const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return a/2};
function inset(p,d){const s=area(p)>0?1:-1,n=p.length;return p.map((c,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n];const e=(u,v)=>{const x=v[0]-u[0],y=v[1]-u[1],l=Math.hypot(x,y)||1;return[-y/l*s,x/l*s]};const n1=e(a,c),n2=e(c,b),k=d/Math.max(.35,1+n1[0]*n2[0]+n1[1]*n2[1]);return[c[0]+(n1[0]+n2[0])*k,c[1]+(n1[1]+n2[1])*k]})}
function cham(p,c){const o=[],n=p.length;p.forEach((q,i)=>{for(const r of[p[(i+n-1)%n],p[(i+1)%n]]){const l=Math.hypot(r[0]-q[0],r[1]-q[1]),k=Math.min(c/l,.4);o.push([q[0]+(r[0]-q[0])*k,q[1]+(r[1]-q[1])*k])}});return o}
const sy=h=>[...h,...h.slice().reverse().map(([x,z])=>[-x,z])];     // halber Umriss -> gespiegelt
const lvl=(mb,L,c=.05,m=0)=>{const R=L.map(([y,h])=>cham(sy(h),c).map(p=>new V3(p[0],y,p[1])));const top=L[L.length-1];R.push(inset(cham(sy(top[1]),c),.035).map(p=>new V3(p[0],top[0]+.03,p[1])));const bw=L.map((_,i)=>i===L.length-1?1:0);return mb.loft(R,m,bw)};
const mx=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new V3(1,1,1));


/* ---------- Fahrzeuge aus Würfeln (die Panzer aus Voxel-Panzer, ohne Augen) ---------- */
const TV=.16;                                  // Würfelgröße der Fahrzeuge
function kettePart(pid,s,xa0,xa1,L,H){const p=new VoxPart(pid);
  for(let xa=xa0;xa<=xa1;xa++)for(let y=0;y<=H;y++)for(let z=-L;z<=L;z++){const az=Math.abs(z);if(az===L&&(y<2||y>H-2))continue;if(az===L-1&&(y<1||y>H-1))continue;
    let k='track',t;if(y===H&&az<L-1)t=z;else if(y===0&&az<L-1)t=50-z;else if(az>=L-1)t=z>0?100+(H-y):200+y;
    else if(xa===xa0||xa===xa1){let b=9;for(let cz=-L+4;cz<=L-4;cz+=6)b=Math.min(b,Math.hypot(z-cz,y-H/2));k=b<.9?'hub':b<2?'wheel':'track'}p.put(xa*s,y,z,k,t)}
  return p}
const kante=(h,k='light')=>{for(const v of[...h.m.values()])if(v.k==='base'&&!h.m.has(h.key(v.x,v.y+1,v.z))&&(!h.m.has(h.key(v.x+Math.sign(v.x||1),v.y,v.z))))v.k=k};
function wanneV(pid,L,w,y1){const h=new VoxPart(pid);h.box(-6,6,1,6,-L+1,L-2,'dark');h.box(-w,w,7,y1,-L,L-5,'base');h.box(-w,w,4,y1,L-4,L,'base',(x,y,z)=>y<=y1-(z-L+4)&&(Math.abs(x)<=6||y>=7));kante(h);
  for(let z=-L+2;z<=-L+7;z++)for(let x=-5;x<=5;x++)h.paint(x,y1,z,(z&1)?'black':'dark');sym(h,w-2,w-1,y1,y1,L-3,L-3,'lamp');h.box(-w+1,w-1,7,y1-1,-L-1,-L-1,'dark');sym(h,5,5,8,8,-L-2,-L-2,'black');return h}
function radV(pid,r,hw=1,rim='hub',knob=1){const w=new VoxPart(pid),M=Math.floor(r+.45),n=knob?Math.round(r*2.2):6;
  for(let x=-hw;x<=hw;x++)for(let y=-M;y<=M;y++)for(let z=-M;z<=M;z++){const q=Math.hypot(y,z);if(q>r+.45)continue;let k;const an=Math.floor((Math.atan2(y,z)+Math.PI)/(Math.PI/n))&1;if(knob&&q>r-.35&&!an&&Math.abs(x)!==0)continue;
    if(q>r-1.05)k=an?'track':'trackL';else if(Math.abs(x)<hw)k='wheel';else k=q<1.2?'hub':q<r*(knob?.62:1)-(knob?.2:1.6)?rim:'wheel';w.put(x,y,z,k)}return w}
const ku=(a)=>a.map(v=>v*TV);
const FWK=(x,w,L)=>({x:x*TV,w:w*TV,r:.4,z:[.72,.36,0,-.36,-.72].map(q=>q*L*TV)});
const KIND={
kpz:{n:'Kampfpanzer',hp:100,v:12.5,dr:1.0,tr:1.05,ch:FWK(10,5,17),tur:ku([0,11.5,-2]),piv:ku([0,2.5,9]),muz:[ku([0,0,18.6])],el:[-.14,.42],cam:[10.6,4.2],top:2.6,ammo:['he','ap','mg'],coax:[.42,.05,.75],
 build(){const h=new VoxPart(1),t=new VoxPart(4),b=new VoxPart(5),side=(x,y)=>Math.abs(x)<=7||y>=7;h.box(-7,7,1,6,-16,15,'dark');h.box(-11,11,7,10,-15,11,'base',(x,y)=>side(x,y));h.box(-11,11,2,10,12,16,'base',(x,y,z)=>y<=10-(z-12)&&side(x,y));h.box(-12,12,7,7,-15,11,'dark',x=>Math.abs(x)>=11);
  for(let z=-15;z<=11;z++){h.paint(11,10,z,'light');h.paint(-11,10,z,'light')}h.box(-10,10,7,9,-16,-16,'dark');for(let z=-14;z<=-7;z++)for(let x=-6;x<=6;x++)h.paint(x,10,z,(z&1)?'black':'dark');for(let z=13;z<=15;z++)for(let x=-5;x<=5;x++)h.paint(x,10-(z-12),z,((x+z)&1)?'track':'trackL');
  for(const s of[1,-1]){h.put(s*5,8,-17,'metal');h.put(s*5,8,-18,'black');h.put(s*9,10,13,'lamp');h.paint(s*9,10,12,'metal');h.box(s>0?9:-10,s>0?10:-9,11,11,-12,-4,'light');h.paint(s*9,11,-8,'dark');h.paint(s*10,11,-8,'dark');h.put(s*5,3,17,'metal')}
  t.box(-7,7,0,4,-7,7,'base',(x,y,z)=>Math.abs(x)+Math.abs(z)<=(y===0?11:12));t.box(-6,6,5,5,-6,6,'base',(x,y,z)=>Math.abs(x)+Math.abs(z)<=10);for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++)if(Math.abs(x)+Math.abs(z)===10)t.paint(x,5,z,'light');
  t.box(-5,5,1,3,-10,-8,'dark');t.box(-5,5,4,4,-10,-8,(x,y,z)=>((x+z)&1)?'rope':'wood');t.box(-5,-2,6,6,-4,-1,'base');t.box(-4,-3,7,7,-3,-2,'dark');t.box(2,4,6,6,-3,-1,'dark');t.box(5,5,5,15,-7,-7,'black');t.box(-2,2,1,4,8,9,'dark');
  const ec=(x,y)=>!(Math.abs(x)===2&&Math.abs(y)===2);b.box(-1,1,-1,1,0,16,'base');b.box(-2,2,-2,2,0,3,'dark',ec);b.box(-2,2,-2,2,15,17,'dark',ec);for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)b.paint(x,y,9,'light');b.paint(0,0,17,'black');
  return{h:[h,kettePart(2,1,8,12,17,6),kettePart(3,-1,8,12,17,6)],t,b}}},
arti:{n:'Panzerhaubitze',hp:85,v:9.5,dr:.75,tr:.55,ch:FWK(9.5,6,20),tur:ku([0,11.5,-5]),piv:ku([0,6,6]),muz:[ku([0,0,42])],el:[-.04,1.15],cam:[13.2,5.6],top:3.4,ammo:['how','smk','mg'],coax:[-.9,2.3,.1],
 build(){const h=wanneV(501,20,11,10),t=new VoxPart(502),b=new VoxPart(503);t.box(-10,10,0,11,-13,7,'base',(x,y,z)=>!(Math.abs(x)===10&&(y===11||z===7||z===-13))&&y<=11-Math.max(0,z-3)*1.1);t.box(-7,7,1,9,-15,-14,'dark');t.box(-9,-4,12,13,-6,-1,'base');t.box(-8,-5,14,14,-5,-2,'dark');t.box(4,7,12,12,-7,-3,'dark');t.box(8,8,12,24,-10,-10,'black');kante(t);sym(t,11,12,3,7,-10,0,'dark');for(let z=-9;z<=-1;z+=3)sym(t,12,12,4,6,z,z,'canvas');
  sym(h,3,8,2,6,-24,-22,'metal');h.box(-8,8,1,2,-25,-25,'dark');cylZ(b,0,0,0,2.4,-2,8,'dark');cylZ(b,0,0,0,1.5,9,38,'base');for(const z of[14,15,24])cylZ(b,0,0,0,2,z,z,'light');cylZ(b,0,0,0,2.4,37,41,(x,y,z)=>z===39?'black':'dark');b.box(-1,1,3,4,-2,16,'metal');for(let i=-1;i<=1;i++)b.paint(i,0,41,'black');
  return{h:[h,kettePart(901,1,7,12,20,6),kettePart(902,-1,7,12,20,6)],t,b}}},
mlrs:{n:'Raketenwerfer',hp:75,v:12.5,dr:.95,tr:.7,ch:FWK(7.5,4,18),tur:ku([0,9.5,-9]),piv:ku([0,6,0]),muz:Array.from({length:12},(_,i)=>ku([[-6,-2,2,6][i%4],[-2,2,6][i/4|0],14])),el:[.06,1.0],cam:[12.4,5.2],top:3.4,ammo:['rkt','salvo','mg'],coax:[.9,3.0,2.4],raeder:[14,-9,-18],
 build(){const h=new VoxPart(531),t=new VoxPart(532),b=new VoxPart(533);h.box(-4,4,4,7,-22,20,'dark');h.box(-8,8,7,19,9,21,(x,y,z)=>{const ed=Math.abs(x)===8,fr=z===21;return y>=13&&y<=17&&((fr&&Math.abs(x)<=6&&x)||(ed&&z>=12&&z<=18))?'glass':'base'},(x,y,z)=>!(y>16&&z>21-(y-16)));h.box(-8,8,7,8,-23,8,'base');kante(h);h.box(-6,6,5,7,22,22,'metal');sym(h,6,7,8,9,22,22,'lamp');for(let x=-4;x<=4;x++)h.put(x,10,22,(x&1)?'black':'metal');h.box(-7,7,9,11,5,7,'dark');sym(h,8,9,9,16,7,8,'metal');sym(h,9,9,17,18,7,8,'black');sym(h,9,10,4,6,-6,4,'canvas');h.box(-7,7,4,5,-24,-24,'metal');sym(h,6,7,7,8,-24,-24,'tail');
  t.box(-6,6,0,2,-6,6,'dark',(x,y,z)=>Math.hypot(x,z)<=6.4);sym(t,7,8,0,7,-4,2,'base');sym(t,8,8,3,5,-2,0,'chrome');b.box(-9,9,-4,8,-14,12,'base',(x,y)=>!((x===9||x===-9)&&(y===8||y===-4)));kante(b);for(const z of[-10,0,9])for(let x=-9;x<=9;x++)b.paint(x,8,z,'dark');
  for(const x of[-7,-3,1,5])for(const y of[-3,1,5]){for(let i=0;i<3;i++)for(let j=0;j<3;j++){b.paint(x+i,y+j,12,'black');b.paint(x+i,y+j,-14,'dark')}b.paint(x+1,y+1,12,'tail');b.put(x+1,y+1,13,'redM')}return{h:[h],t,b,rad:radV(541,5)}}},
flak:{n:'Flakpanzer',hp:80,v:12.5,dr:1.05,tr:1.7,ch:FWK(9.5,6,17),tur:ku([0,11.5,-1]),piv:ku([0,5,0]),muz:[ku([-10.5,0,25.5]),ku([10.5,0,25.5])],el:[-.1,1.35],cam:[11.2,4.8],top:3.2,ammo:['ak','sam'],coax:[0,0,1],
 build(){const h=wanneV(511,17,11,10),t=new VoxPart(512),b=new VoxPart(513),rd=new VoxPart(514);t.box(-6,6,0,8,-9,6,'base',(x,y,z)=>!(Math.abs(x)===6&&(y===8||z===6||z===-9)));t.box(-4,4,9,10,-7,1,'dark');sym(t,7,8,3,7,-3,3,'dark');kante(t);t.box(-3,3,2,3,7,8,'dark');for(let i=-1;i<=1;i++)t.box(i*2,i*2,2,3,9,9,'glass');t.box(0,0,11,14,-5,-5,'metal');
  sym(b,9,12,-3,3,-6,5,'base',(x,y)=>!(Math.abs(x)===12&&Math.abs(y)===3));sym(b,9,12,3,3,-5,4,'light');for(const s of[1,-1])for(const y of[-2,1]){sym(b,10,11,y,y,6,24,'metal');sym(b,10,11,y-1,y+1,20,22,'dark');sym(b,10,11,y,y,25,25,'black')}b.box(-8,8,0,0,-1,1,'dark');
  rd.box(-7,7,0,4,0,0,'metal',(x,y)=>Math.abs(x)+Math.abs(y-2)*1.6<9);rd.box(-5,5,1,3,1,1,'light');rd.box(-1,1,2,2,2,4,'dark');rd.put(0,2,5,'tail');rd.box(0,0,-1,0,-1,0,'dark');return{h:[h,kettePart(911,1,7,12,17,6),kettePart(912,-1,7,12,17,6)],t,b,spin:rd,spinAt:ku([0,15,-5])}}},
flamm:{n:'Flammpanzer',hp:110,v:9,dr:.9,tr:.9,ch:FWK(9.5,6,16),tur:ku([0,11.5,0]),piv:ku([0,3,7]),muz:[ku([0,0,15])],el:[-.16,.3],cam:[10.2,4.2],top:2.8,ammo:['flame','mg'],coax:[.4,.02,.7],
 build(){const h=wanneV(521,16,11,10),t=new VoxPart(522),b=new VoxPart(523);for(const s of[1,-1]){cylZ(h,s*6,14,0,3.6,-16,-5,(x,y,z)=>z===-16||z===-5?'dark':z===-13||z===-8?'yelM':'redM');h.box(s*6-1,s*6+1,14,15,-4,-3,'metal')}h.box(-1,1,11,14,-12,-9,'metal');for(let x=-9;x<=9;x++)h.paint(x,10,9,((x+30)%6)<3?'yelM':'black');
  t.box(-7,7,0,6,-7,7,'base',(x,y,z)=>Math.hypot(x,z)<=7.6-Math.max(0,y-3)*.7);t.box(-2,2,7,8,-3,1,'dark');t.box(-3,3,1,4,6,8,'dark');kante(t);t.box(3,3,1,3,-9,-7,'metal');cylZ(b,0,0,0,1.6,0,8,'metal');cylZ(b,0,0,1.4,2.8,9,14,(x,y,z)=>z===14?'black':z&1?'dark':'redM');b.box(0,0,-3,-3,4,13,'yelM');b.box(0,0,-3,-2,13,14,'black');
  return{h:[h,kettePart(921,1,7,12,16,6),kettePart(922,-1,7,12,16,6)],t,b}}}
};
Object.assign(KIND,{
jeep:{n:'Jeep',hp:42,v:21,dr:1.5,tr:2.6,ch:FWK(6.5,3,12),tur:ku([0,14,-4]),piv:ku([0,3,0]),muz:[ku([0,0,11])],el:[-.2,.7],cam:[8.2,3.4],top:2.1,ammo:['jmg','sam'],coax:[0,.05,1.6],raeder:[9,-9],rx:6.5,ry:3.5,
 build(){const h=new VoxPart(601),t=new VoxPart(602),b=new VoxPart(603);h.box(-5,5,3,5,-14,14,'dark');h.box(-6,6,5,8,4,14,'base',(x,y,z)=>!(y===8&&z>12)&&!(Math.abs(x)===6&&z>6&&z<13&&y<7));h.box(-6,6,5,8,-14,-5,'base',(x,y,z)=>(Math.abs(x)===6||z===-14||y===5)&&!(Math.abs(x)===6&&z>-13&&z<-5&&y<7));h.box(-6,6,5,6,-4,3,'base',(x,y,z)=>Math.abs(x)===6||y===5);h.box(-5,5,9,11,4,4,'glass');h.box(-6,6,12,12,4,4,'dark');sym(h,6,6,9,11,4,4,'dark');h.box(-5,-1,6,8,-2,1,'canvas');h.box(1,5,6,8,-2,1,'canvas');h.box(-5,5,9,10,-3,-3,'canvas');sym(h,6,6,7,15,-5,-5,'dark');h.box(-6,6,16,16,-5,-5,'dark');sym(h,4,5,6,7,15,15,'lamp');for(let x=-3;x<=3;x++)h.put(x,6,15,(x&1)?'black':'metal');h.box(-6,6,3,4,15,16,'metal');sym(h,4,5,6,7,-15,-15,'tail');h.box(-2,2,6,9,-16,-15,'wheel');kante(h);
  t.box(-1,1,0,3,-1,1,'dark');t.box(-3,3,1,5,2,2,'light',x=>Math.abs(x)>0);b.box(0,0,0,0,-3,9,'metal');b.box(-1,1,-1,1,-3,2,'dark');b.box(0,0,0,0,10,11,'black');b.box(1,2,-1,1,-2,0,'canvas');return{h:[h],t,b,rad:radV(604,3)}}},
karren:{n:'Ballistenwagen',hp:55,v:8.5,dr:1.1,tr:1.1,ch:FWK(7,3,12),tur:ku([0,9,0]),piv:ku([0,4,0]),muz:[ku([0,1,14])],el:[-.2,.75],cam:[8.8,3.8],top:2.4,ammo:['bolz','brandb'],coax:[0,.2,1.8],raeder:[8,-8],rx:7.5,ry:4,holz:1,
 build(){const H1=(x,y,z)=>hsh(x>>1,y,z>>2)<.4?'woodM':'wood',h=new VoxPart(611),t=new VoxPart(612),b=new VoxPart(613);h.box(-5,5,4,5,-13,13,H1);h.box(-6,6,6,6,-13,13,(x,y,z)=>z%4===0?'woodD':'wood');sym(h,6,6,7,10,-13,13,(x,y,z)=>y===10?'eisen':(z%5===0?'base':'woodM'));h.box(-6,6,7,10,13,13,(x,y)=>y===10?'eisen':Math.abs(x)<3?'base':'woodM');h.box(-6,6,4,4,8,8,'eisen');h.box(-6,6,4,4,-8,-8,'eisen');sym(h,2,2,5,5,14,22,'woodD');
  t.box(-2,2,0,1,-2,2,'woodD');sym(t,2,2,1,5,-1,1,'wood');b.box(-1,1,-1,0,-10,12,H1);b.box(0,0,1,1,-8,13,'steinD');b.box(0,0,1,1,14,16,'eisenL');for(let i=0;i<=11;i++)sym(b,i,i,0,1,8-Math.round(i*i*.05),8-Math.round(i*i*.05),i>9?'eisen':'woodM');for(let i=0;i<=11;i++)sym(b,i,i,1,1,Math.round(-6+i*.72),Math.round(-6+i*.72),'seil');b.box(-2,2,-1,1,-11,-10,'eisen');b.box(-1,1,-1,1,12,12,'light');return{h:[h],t,b,rad:radV(614,4,0,'woodM',0)}}},
flitzer:{n:'Heldenflitzer',hp:85,v:27,dr:1.75,tr:3,ch:FWK(7,4,14),tur:ku([0,8,-9]),piv:ku([0,2.5,0]),muz:[ku([-2,0,9]),ku([2,0,9])],el:[-.15,.7],cam:[9.2,3.4],top:1.9,ammo:['plasma','sam'],coax:[0,.05,1.5],raeder:[10,-10],rx:7.5,ry:3.6,
 build(){const h=new VoxPart(621),t=new VoxPart(622),b=new VoxPart(623);h.box(-6,6,2,3,-16,17,'dark');h.box(-7,7,4,6,-16,20,'base',(x,y,z)=>{const w=z>10?7-(z-10)*.45:7;return Math.abs(x)<=w&&y<=6-Math.max(0,z-13)*.35&&!(Math.abs(x)>5&&Math.abs(Math.abs(z)-10)<4&&y<6)});h.box(-4,4,7,9,-6,6,'glass',(x,y,z)=>Math.abs(x)<=4-(y-7)*.7&&z<=6-(y-7)*2&&z>=-6);h.box(-3,3,10,10,-6,1,'base');h.box(0,0,7,7,7,16,'light',(x,y,z)=>z<13);h.box(-1,1,7,9,-15,-7,'light',(x,y,z)=>y<=7+(-z-7)*.3);
  sym(h,5,7,7,7,-16,-8,'light');sym(h,7,7,8,12,-18,-13,'base',(x,y,z)=>y<=8+(-z-12)*.9);h.box(-6,6,12,12,-18,-16,'light');sym(h,2,4,4,6,-18,-17,'metal');sym(h,3,3,5,5,-19,-18,'m_fl');sym(h,4,5,5,5,17,18,'m_fl');for(let z=-15;z<=13;z++)sym(h,2,2,6,6,z,z,'light',(x,y,q)=>q<-6||q>6);
  t.box(-3,3,0,2,-2,3,'dark');sym(b,2,2,0,0,0,8,'metal');sym(b,1,3,-1,1,-1,3,'light');sym(b,2,2,0,0,9,9,'m_fl');return{h:[h],t,b,rad:radV(624,3,1,'m_fl',0)}}}});
const KORD=['karren','jeep','kpz','flamm','flak','arti','mlrs','flitzer'];
const SKIN={kobalt:{base:['#3f6cb4','#4a78c2'],dark:'#294a86',light:'#7ba4e6',x:{m_fl:0x59e0ff}},feuer:{base:['#b4342b','#9c2a23'],dark:'#6a1d18',light:'#e8604f',x:{m_fl:0xffa03a}}};
const GEO={};
function kindGeo(k,skin){const q=k+skin;if(GEO[q])return GEO[q];const B=KIND[k].build(),F=lackFarbe((KIND[k].sw?SKINZ:SKIN)[skin]),e=p=>p&&voxGeo([{p}],TV,F);return GEO[q]={hull:voxGeo(B.h.map(p=>({p,o:[0,.5,0]})),TV,F),tur:e(B.t),gun:e(B.b),spin:e(B.spin),spinAt:B.spinAt,rad:e(B.rad)}}
const tankMat=()=>voxMat({r:.7});

/* ---------- Einheit ---------- */
class Unit{
  constructor(kind,skin){const K=this.K=KIND[kind],G=kindGeo(kind,skin);this.kind=kind;this.skin=skin;this.mat=tankMat();this.root=new THREE.Group();this.body=new THREE.Group();this.root.add(this.body);const add=(p,g)=>{const m=new THREE.Mesh(g,this.mat);m.castShadow=m.receiveShadow=true;p.add(m);return m};
    this.hull=add(this.body,G.hull);this.turret=new THREE.Group();this.turret.position.set(...K.tur);this.body.add(this.turret);add(this.turret,G.tur);this.pivot=new THREE.Group();this.pivot.position.set(...K.piv);this.turret.add(this.pivot);this.slide=new THREE.Group();this.pivot.add(this.slide);add(this.slide,G.gun);
    if(G.spin){this.spin=add(this.turret,G.spin);this.spin.position.set(...G.spinAt)}
    this.rd=[];if(K.raeder)for(const z of K.raeder)for(const s of[1,-1]){const m=add(this.hull,G.rad);m.position.set(s*(K.rx||7.5)*TV,(K.ry||5.5)*TV,z*TV);this.rd.push(m)}
    this.nw=K.ch.z.length;this.wo=new Float32Array(this.nw*2);Object.assign(this,{h:0,v:0,yaw:0,yawT:0,el:.03,elT:.03,rec:0,pit:0,rol_:0,pv:0,rv:0,y:0,vy:0,offL:0,offR:0,hp:K.hp,max:K.hp,alive:true,cd:0,mz:0,stL:0,stR:0,thr:0,fresh:true});this.id=Unit.n=(Unit.n||0)+1}
  get p(){return this.root.position}
  place(x,z,h){this.p.set(x,surfH(x,z),z);this.y=this.p.y;this.h=h;this.v=0;this.vy=this.pv=this.rv=0;this.fresh=true;this.update(.001,0,0)}
  /* Kettenglieder laufen als Muster im Material, Räder drehen sich */
  doLinks(){const u=this.mat.userData.u;u.uOL.value=this.offL/TV;u.uOR.value=this.offR/TV}
  setWheels(){for(let i=0;i<this.rd.length;i++)this.rd[i].rotation.x=(i&1?this.offR:this.offL)/((this.K.ry||5.4)*TV)}
  update(dt,thr,turn){const K=this.K,P=this.p,v0=this.v;this.thr=thr;
    const vm=K.v*(thr<0?.5:1)*(1-.35*Math.abs(turn)),tg=thr*vm,ac=thr&&Math.sign(tg-this.v)===Math.sign(thr)?4.6*(1-.55*Math.abs(this.v)/K.v):8.5;this.v+=clamp(tg-this.v,-ac*dt,ac*dt);
    this.tn=lerp(this.tn||0,turn,1-Math.exp(-dt*5));const om=-this.tn*K.dr*(1-.25*Math.abs(this.v)/K.v)*(this.v<-.3?-1:1);this.h=wrap(this.h+om*dt);const fx=Math.sin(this.h),fz=Math.cos(this.h);
    P.x=clamp(P.x+fx*this.v*dt,-LIM,LIM);P.z=clamp(P.z+fz*this.v*dt,-LIM,LIM);const dl=(this.v-om*K.ch.x)*dt,dr=(this.v+om*K.ch.x)*dt;this.offL+=dl;this.offR+=dr;this.stL+=Math.abs(dl);this.stR+=Math.abs(dr);
    // Aufstandsebene aus Proben unter beiden Ketten
    const c=K.ch,W=this.nw,gh=this._g||(this._g=new Float32Array(W*2));let a=0,sz=0,szz=0,sl=0,sr=0,mxg=-1e9;for(let s=0;s<2;s++)for(let i=0;i<W;i++){const lx=(s?-1:1)*c.x,lz=c.z[i],g=weichH(P.x+lx*fz+lz*fx,P.z-lx*fx+lz*fz);gh[s*W+i]=g;a+=g;sz+=g*lz;szz+=lz*lz;s?sr+=g:sl+=g}
    a/=W*2;const ps=-sz/szz,rs=(sl-sr)/W/(2*c.x);
    if(this.fresh){this.y=a;this.pit=Math.atan(ps);this.rol_=Math.atan(rs);this.fresh=false}
    const acc=(this.v-v0)/Math.max(dt,.004);this.vy+=((a-this.y)*95-this.vy*13)*dt;this.y+=this.vy*dt;this.pv+=((Math.atan(ps)-this.pit)*75-this.pv*7.5-acc*.32)*dt;this.pit+=this.pv*dt;this.rv+=((Math.atan(rs)-this.rol_)*75-this.rv*7.5-om*this.v*.12)*dt;this.rol_+=this.rv*dt;this.pit=clamp(this.pit,-.75,.75);this.rol_=clamp(this.rol_,-.6,.6);
    P.y=this.y+(K.sw&&this.alive?.5+Math.sin(time*2.1+this.id)*.07:0);this.root.rotation.set(0,this.h,0);this.body.rotation.set(this.pit,0,this.rol_);if(!(this.kipp>time))this.body.position.set(0,0,0);
    for(let s=0;s<2;s++)for(let i=0;i<W;i++){const lx=(s?-1:1)*c.x,pl=this.y-Math.tan(this.pit)*c.z[i]+Math.tan(this.rol_)*lx;const w=clamp(gh[s*W+i]-pl,-.13,.17);this.wo[s*W+i]=lerp(this.wo[s*W+i],w,1-Math.exp(-dt*22))}
    this.yaw=wrap(this.yaw+clamp(wrap(this.yawT-this.yaw),-K.tr*dt,K.tr*dt));this.el+=clamp(clamp(this.elT,K.el[0],K.el[1])-this.el,-.75*dt,.75*dt);this.turret.rotation.y=this.yaw;
    this.rec=Math.max(0,this.rec-dt*1.5);const r=this.rec;this.slide.position.z=-(r>.82?(1-r)/.18:Math.pow(r/.82,1.6))*(K.recL||.42)*(this.recK||0);this.pivot.rotation.x=-this.el;if(this.spin)this.spin.rotation.y+=dt*3.4;
    this.vib=Math.sin(performance.now()*.05+this.id)*.0025;this.hull.position.y=this.vib;
    if(this.near!==false){this.doLinks();this.setWheels()}this.cd=Math.max(0,this.cd-dt)}
  kick(k){this.rec=1;this.recK=Math.min(1,k);this.pv-=k*1.05*Math.cos(this.yaw);this.rv+=k*.9*Math.sin(this.yaw)}
  muzzle(i,o=new V3()){this.root.updateMatrixWorld(true);const m=this.K.muz[i%this.K.muz.length];return this.slide.localToWorld(o.set(...m))}
  coax(o=new V3()){this.root.updateMatrixWorld(true);return (this.kind==='mlrs'||this.K.cb==='body'?this.body:this.kind==='arti'||this.K.cb==='turret'?this.turret:this.pivot).localToWorld(o.set(...this.K.coax))}
  lod(far){this.far=far}
  dispose(){scene.remove(this.root);this.mat.dispose();}
}
