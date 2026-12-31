/* ========== Erzmagier, wenn der Computer ihn führt ==========
   Kämpft fast nur mit Telekinese und Teleport statt mit Pfeilen:
     wand      reißt Mauerstücke heraus und wirft sie, am liebsten die Mauer, hinter der sich jemand versteckt
     leute     hebt ganze Trupps hoch und wirft sie auf den nächsten Feind
     fahrzeug  packt Panzer und wirft sie oder lässt sie durch ein Portal vom Himmel fallen
     salve     zieht Felsen aus dem Boden, lässt sie um sich kreisen und feuert sie einzeln ab
     griff     packt den Gegner selbst; wer ihn dabei hart trifft, kommt frei
   Teleport: weicht aus, flieht aus dem Nahkampf, springt in den Rücken und mitten im Wurf samt Beute an die Flanke.
   Läuft über botW (waffen.js) und nutzt die Bausteine aus magie.js. */
const MGR=hdr('#ff6a5a',3);                       // Farbe der Warnringe
/* je Schwierigkeit: Pause zwischen Aktionen, Haltezeit, Teleport-Pause, Ausweichen (0..1), Vorhalten, Abfangen-Pause */
const MGS=[{pa:1.7,ha:1.3,bl:4.4,aw:.3,vo:.2,fa:8},{pa:1,ha:1,bl:2.9,aw:.6,vo:.5,fa:5.5},{pa:.6,ha:.82,bl:2,aw:.85,vo:.8,fa:3.5}];
const MGH=new Set();                              // Magier, die gerade etwas festhalten
const mgNeu=u=>({cd:R(.8,1.4),bl:R(1,2),gr:6,fa:0,we:0,ar:0,hp:u.hp,weh:0,sn:0,ab:0,P:null,sp:null,letzt:'',seite:Math.random()<.5?-1:1,sT:0,sicht:true,wand:null});

/* ---------- Umschauen ---------- */
/* erste Wand zwischen zwei Punkten oder null */
function mgWand(a,b){const d=a.distanceTo(b),n=Math.ceil(d/.8),q=new V3();for(let i=2;i<n-1;i++){q.lerpVectors(a,b,i/n);if(chunkAt(q.x,q.y,q.z,.05)>=0)return q}return null}
const mgFrei=(u,o)=>o.alive&&!o.weg&&o.team!==u.team&&!(o.tarn>0)&&!(o.schutz>0);
const mgGehalten=o=>!!(o.b&&o.b.held||o.mg&&o.mg.held||o.kb&&o.kb.held);
function mgNah(u,p,r,skip){let b=null,q=r;for(const o of units){if(!mgFrei(u,o)||skip&&skip.has(o))continue;const d=Math.hypot(o.p.x-p.x,o.p.z-p.z);if(d<q){q=d;b=o}}return b}
/* ein Mauerstück in Reichweite, gern nah an ihm oder auf dem Weg zum Ziel */
function mgMauer(u,c){let best=null,bs=1e9;for(const b of BL){if(b.zaun||u.team===0&&b.burg&&modus!=='test'||Math.hypot(b.x-u.p.x,b.z-u.p.z)>44+b.r)continue;
    for(let k=0;k<7;k++){const i=b.first+(Math.random()*(b.last-b.first)|0);if(i>=b.last||C.st[i]!==0||C.mat[i]===M.GLAS||C.mat[i]===M.FASSADE)continue;const g=groundH(C.x[i],C.z[i]);if(C.y[i]<g+1.2)continue;const d=Math.hypot(C.x[i]-u.p.x,C.z[i]-u.p.z);if(d>42||d<4)continue;const s=d+.6*Math.hypot(C.x[i]-c.x,C.z[i]-c.z)+R(0,14);if(s<bs){bs=s;best=new V3(C.x[i],C.y[i],C.z[i])}}}return best}
/* wo sich das Zupacken lohnt: Mitte der dichtesten Gruppe */
function mgTrupp(u){let b=null,bn=0;for(const o of units){if(o.art!=='mann'||o===P1||!mgFrei(u,o)||mgGehalten(o))continue;if(Math.hypot(o.p.x-u.p.x,o.p.z-u.p.z)>42)continue;let n=0;nah(o.p.x,o.p.z,7,q=>{if(q.art==='mann'&&q!==P1&&mgFrei(u,q)&&Math.hypot(q.p.x-o.p.x,q.p.z-o.p.z)<7)n++});if(n>bn){bn=n;b=o}}return b?{o:b,n:bn}:null}
function mgFahrzeug(u,c){let b=null,q=1e9;for(const o of units){if(o.art!=='panzer'||o===P1||!mgFrei(u,o)||mgGehalten(o))continue;const d=Math.hypot(o.p.x-u.p.x,o.p.z-u.p.z);if(d<48&&d<q){q=d;b=o}}for(const o of cars)if(o.alive&&!o.b.held){const d=o.b.c.distanceTo(u.p);if(d<48&&d<q){q=d;b=o}}return b}

/* ---------- Teleport ---------- */
/* Landeplatz suchen: art = flucht, angriff (in den Rücken) oder flanke */
function mgPlatz(u,c,o,art){const[r0,r1]=art==='flucht'?[19,31]:art==='angriff'?[9,15]:[15,25],h=o?(o.yawT??o.h??0):0,vorA=Math.atan2(u.p.x-c.x,u.p.z-c.z);let best=null,bs=-1e9;
  for(let k=0;k<18;k++){const a=art==='angriff'?h+Math.PI+R(-1,1):art==='flucht'?vorA+R(-1.5,1.5):vorA+u.mgZ.seite*R(.8,2.2),r=R(r0,r1),x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;
    if(Math.abs(x)>LIM-8||Math.abs(z)>LIM-8||KU.an&&u.team===1&&innen(x,surfH(x,z)+1,z)||u.team===1&&!R0.offen&&z>-34)continue;
    const g=groundH(x,z),y=floorAt(x,z,60),hoch=y-g;if(hoch>17||chunkAt(x,y+1.3,z,.5)>=0)continue;
    const p=new V3(x,y,z);let s=R(0,5)+Math.min(9,hoch)*(art==='angriff'?.3:.8);if(!mgWand(T3.set(x,y+1.6,z).clone(),c))s+=art==='flucht'?4:12;const f=mgNah(u,p,8,o&&art==='angriff'?new Set([o]):null);if(f)s-=14;if(Math.hypot(x-u.p.x,z-u.p.z)<8)s-=10;if(s>bs){bs=s;best=p}}
  return best}
/* Runen am Boden und eine Lichtsäule zeigen Absprung und Ankunft */
function mgRune(u,p,k=1){const c=u.ctx.c;ring(p,c.map(v=>v*.5),2.4*k,.55);for(let i=0;i<14;i++){const a=i/14*TAU;gl2(p.x+Math.sin(a)*1.5*k,p.y+.15,p.z+Math.cos(a)*1.5*k,c,R(.1,.2),R(.35,.7),[Math.cos(a)*2.4,R(2,5),-Math.sin(a)*2.4])}T1.set(p.x,p.y,p.z);T2.set(p.x,p.y+9*k,p.z);bolt(T1.clone(),T2.clone(),c,.05,.22,1)}
/* Sprung: nimmt alles mit, was er gerade hält */
function mgSprung(u,p,blick){const m=u.mgZ;if(!p||u.frz>0||u.kb&&u.kb.held)return false;const a=u.p.clone(),L=m.P?m.P.s.L:[];m.sp=null;
  mit(u.ct,()=>{mgRune(u,a);druck(a.clone().setY(a.y+1),5,.5);u.cast(.35);CAST.blink(u.ctx,{p,o:null,b:false});mgRune(u,u.p);
    const dx=u.p.x-a.x,dy=u.p.y-a.y,dz=u.p.z-a.z;for(const e of L){const b=e.b;for(let i=0;i<8;i++)gl2(b.c.x+R(-1,1),b.c.y+R(-1,1),b.c.z+R(-1,1),u.ctx.c,R(.1,.24),R(.3,.6),[R(-3,3),R(-2,4),R(-3,3)]);b.c.x+=dx;b.c.y+=dy;b.c.z+=dz;if(b.held){b.held.x+=dx;b.held.y+=dy;b.held.z+=dz}b.v.set(0,0,0)}});
  if(blick)u.yawT=u.h=Math.atan2(blick.x-u.p.x,blick.z-u.p.z);u.onG=false;u.vy=0;m.seite*=-1;m.bl=MGS[S.lvl].bl*R(.8,1.25);m.weh=0;m.hop=(m.hop||0)+1;return true}

/* ---------- Telekinese ---------- */
function mgFallen(u){const m=u.mgZ;if(m&&m.P){for(const e of m.P.s.L){e.b.held=null;e.b.frei=false;e.b.t=0}m.P=null}MGH.delete(u);u.hold=false}
/* gepackt werden Feinde und Fahrzeuge im Umkreis, nur nicht die Figur, die gerade gespielt wird */
function mgSammeln(u,s,p,r,mann,schwer){const K=[];nah(p.x,p.z,r+3,o=>{if(o===P1||o.art!=='mann'&&o.art!=='panzer'||!mgFrei(u,o)||mgGehalten(o))return;const d=Math.hypot(o.p.x-p.x,o.p.z-p.z);if(d<r)K.push([d,o])});K.sort((a,b)=>a[0]-b[0]);
  for(const[,o]of K){const man=o.art==='mann';if(man?mann<=0:schwer<=0)continue;if(telePack(u.ctx,s,lift(o),o)){man?mann--:schwer--;const q=cen(o);for(let i=0;i<6;i++)gl2(q.x+R(-.6,.6),q.y+R(-.8,.8),q.z+R(-.6,.6),u.ctx.c,R(.08,.18),R(.3,.6),[0,R(2,6),0])}}}
/* Körper im Bogen auf einen Punkt werfen */
function mgWurf(b,z,tw,g){const l=b.c.distanceTo(z),t=Math.max(.18,l/tw);b.held=null;b.frei=false;b.t=0;b.hitT=0;b.v.set((z.x-b.c.x)/t,(z.y-b.c.y)/t+g*t/2,(z.z-b.c.z)/t);if(b.v.length()>56)b.v.setLength(56);b.w.set(R(-5,5),R(-3,3),R(-5,5))}
/* Zielpunkt mit Vorhalt */
function mgZiel(u,o,z,tw=50){const c=cen(o,new V3()),t=Math.min(1.1,u.p.distanceTo(o.p)/tw)*MGS[S.lvl].vo;c.x+=(o.vx||0)*t;c.z+=(o.vz||0)*t;return z.copy(c)}
/* Aktion beginnen */
function mgStart(u,art,o,ort){const m=u.mgZ,s={L:[],b:null},P={art,o,s,t:0,d:R(1.15,1.6)*MGS[S.lvl].ha,z:cen(o,new V3()),fest:false,n:0,hop:false,hpA:u.hp},c=u.ctx.c;let bei=ort;
  mit(u.ct,()=>{
    if(art==='wand'){const b=reiss(ort,3.7,70);if(b){b.gross=1;telePack(u.ctx,s,b,null)}mgSammeln(u,s,ort,5,3,0)}
    else if(art==='leute'){bei=ort.p.clone();mgSammeln(u,s,bei,8,[4,6,8][S.lvl],0)}
    else if(art==='fahrzeug'){bei=cen(ort,new V3());telePack(u.ctx,s,lift(ort),ort);mgSammeln(u,s,bei,6,3,1)}
    else if(art==='griff'){bei=cen(o,new V3());telePack(u.ctx,s,lift(o),o);P.d=R(.9,1.15)}
    else if(art==='salve'){bei=u.p.clone();const n=[3,5,6][S.lvl];for(let i=0;i<n&&BODY.length<26;i++){const a=i/n*TAU,q=onG(u.p.x+Math.sin(a)*2.8,u.p.z+Math.cos(a)*2.8);q.y+=.3;const b=felsBody(q,R(.7,.95));b.left=1;telePack(u.ctx,s,b,null);crater(q.x,q.z,1.1,.3);for(let k=0;k<4;k++)rock(q.x,q.y,q.z,R(-2,2),R(3,7),R(-2,2),R(.06,.18))}P.d=.75*MGS[S.lvl].ha}
    if(!s.L.length)return;
    u.cast(.6);SND.ton(90,300,.9,.16);SND.ton(120,260,.7,.12);SND.whoosh(null,0,200,700,.6,.35);SND.rumble(bei.x,bei.z,.6);ring(onG(bei.x,bei.z),c.map(v=>v*.35),art==='griff'?3:7,.6);
    for(let i=0;i<12;i++){const a=R(0,TAU),r=R(.5,art==='griff'?2:6),q=onG(bei.x+Math.sin(a)*r,bei.z+Math.cos(a)*r);puff(q.x,q.y+.3,q.z,'dust',R(1,2));rock(q.x,q.y+.2,q.z,0,R(4,9),0,R(.05,.16))}});
  if(!s.L.length)return false;P.schwer=s.L.some(e=>e.schwer&&art!=='griff');P.portal=art!=='salve'&&art!=='griff'&&P.schwer&&!(o.fly)&&Math.random()<.34;P.hopp=!P.portal&&art!=='griff'&&m.bl<=.6&&Math.random()<.6;m.P=P;m.letzt=art;MGH.add(u);u.hold=true;if(art==='griff')m.gr=R(13,18);m.zahl=m.zahl||{};m.zahl[P.portal?'portal':art]=(m.zahl[P.portal?'portal':art]||0)+1;return true}
/* wohin mit der Beute, wenn das Ziel selbst dabei ist oder fällt */
function mgNeuesZiel(u,P){const drin=new Set(P.s.L.map(e=>e.o).filter(Boolean));if(P.art!=='griff'&&P.o&&P.o.alive&&!P.o.weg&&!drin.has(P.o))return P.o;return mgNah(u,u.p,60,drin)}
function mgHalten(u,dt){const m=u.mgZ,P=m.P,s=P.s,p=u.p,G=MGS[S.lvl];P.t+=dt;s.L=s.L.filter(e=>teleDa(e)&&!(e.o&&e.o.art==='wesen'&&!e.o.alive));if(!s.L.length)return mgFallen(u);u.hold=true;
  const hd=u.ctx.src();
  if(P.art==='griff'){const e=s.L[0],o=e.o;P.o=o;
    /* harte Treffer brechen den Griff */if(P.hpA-u.hp>u.max*.07){mgFallen(u);m.cd=1.4;mit(u.ct,()=>{SND.ton(700,160,.35,.12,'triangle');ring(cen(o),u.ctx.c.map(v=>v*.4),4,.4)});return}
    const dx=o.p.x-p.x,dz=o.p.z-p.z,l=Math.hypot(dx,dz)||1,h=surfH(o.p.x,o.p.z)+5.5+Math.sin(P.t*9)*.3;e.b.held.set(o.p.x,h,o.p.z);e.b.t=0;e.b.ct=u.ct;u.yawT=Math.atan2(dx,dz);
    mit(u.ct,()=>{for(let i=0;i<2;i++)if(Math.random()<.7)bolt(hd,cen(o,T1).clone().add(T0.set(R(-.4,.4),R(-.8,.8),R(-.4,.4))),u.ctx.c,.03,.12,1);const a=P.t*9,q=cen(o,T1);for(const w of[0,Math.PI])gl2(q.x+Math.sin(a+w)*1.1,q.y+Math.sin(a*.6)*.8,q.z+Math.cos(a+w)*1.1,u.ctx.c,R(.12,.24),R(.25,.45),[0,0,0])});
    if(P.t>=P.d){/* gegen die nächste Wand, sonst weit weg */let w=null,bw=1e9;for(let k=0;k<12;k++){const a=k/12*TAU;for(let r=4;r<20;r+=1.3)if(chunkAt(o.p.x+Math.sin(a)*r,o.p.y+.6,o.p.z+Math.cos(a)*r,.2)>=0){if(r<bw){bw=r;w=a}break}}const a=w??Math.atan2(dx,dz),b=e.b;b.held=null;b.frei=false;b.t=0;b.v.set(Math.sin(a)*24,o.art==='mann'?5:7,Math.cos(a)*24);
      mit(u.ct,()=>{hurt(o,30);SND.whoosh(null,0,200,1700,.6,.8);druck(cen(o).clone(),7,.7);ring(cen(o),u.ctx.c.map(v=>v*.4),5,.35)});s.L=[];mgEnde(u)}return}
  if(!P.fest){const z=mgNeuesZiel(u,P);if(z){P.o=z;mgZiel(u,z,P.z)}else if(P.t>P.d*.6){/* niemand sonst da: in die nächste Mauer oder auf den Boden */const w=mgMauer(u,p);if(w)P.z.copy(w);else P.z.copy(onG(p.x+Math.sin(u.yawT)*22,p.z+Math.cos(u.yawT)*22))}}
  const c=P.z,dx=c.x-p.x,dz=c.z-p.z,l=Math.hypot(dx,dz)||1;u.yawT=wrap(u.yawT+clamp(wrap(Math.atan2(dx,dz)-u.yawT),-5*dt,5*dt));
  if(P.art==='salve'){const n=s.L.length;s.L.forEach((e,i)=>{const w=i/n*TAU+P.t*3.6;e.b.t=0;e.b.ct=u.ct;e.b.held.set(p.x+Math.sin(w)*2.7,p.y+1.7+Math.sin(w*2+P.t*3)*.5,p.z+Math.cos(w)*2.7)});
    if(P.t>=P.d){P.d=P.t+[.42,.3,.22][S.lvl];const e=s.L.shift(),q=new V3();if(P.o)mgZiel(u,P.o,q,44);else q.copy(P.z);q.x+=R(-.7,.7);q.z+=R(-.7,.7);e.b.k=1.5;mgWurf(e.b,q,44,9.8*1.35);mit(u.ct,()=>{SND.whoosh(null,0,260,1500,.4,.55);bolt(hd,e.b.c.clone(),u.ctx.c,.05,.16,1)});u.castT=.3;if(!s.L.length)mgEnde(u)}return}
  /* über dem Kopf, leicht zum Ziel hin; kreisender Schwarm um das schwerste Stück */
  const zx=p.x+dx/l*4.2,zz=p.z+dz/l*4.2,zy=Math.max(p.y+5.4,surfH(zx,zz)+4.2)+Math.sin(P.t*2.6)*.3;s.L.forEach((e,i)=>{const b=e.b;b.t=0;b.ct=u.ct;if(!i)b.held.set(zx,zy,zz);else{const w=i*2.4+P.t*(i%2?1.9:-1.6),r=(s.L[0].schwer?3.4:1.7)+(i%3)*.75+(e.schwer?1.4:0);b.held.set(zx+Math.sin(w)*r,zy+Math.sin(i*1.9+P.t*2)*1.2+.4,zz+Math.cos(w)*r)}});
  mit(u.ct,()=>{for(let k=0;k<2;k++)if(Math.random()<.55)bolt(hd,pick(s.L).b.c.clone().add(T0.set(R(-1,1),R(-1,1),R(-1,1))),u.ctx.c,.024,.12,0);for(let k=0;k<2;k++){const w=R(0,TAU),r=R(1,3.6);gl2(zx+Math.sin(w)*r,zy+R(-2,1),zz+Math.cos(w)*r,u.ctx.c.map(v=>v*.6),R(.06,.16),R(.3,.6),[Math.cos(w)*4,R(1,4),-Math.sin(w)*4])}});
  /* mitten im Halten samt Beute an die Flanke springen, danach bleibt Zeit zum Reagieren */
  if(P.hopp&&!P.hop&&P.t>P.d*.5&&P.o){P.hop=true;const q=mgPlatz(u,cen(P.o,new V3()),P.o,Math.random()<.4?'angriff':'flanke');if(q&&mgSprung(u,q,P.o.p))P.d=P.t+.75*G.ha}
  if(!P.fest&&P.t>P.d-.5){P.fest=true;const q=onG(P.z.x,P.z.z);mit(u.ct,()=>{ring(q,MGR,P.portal?4.2:3,.55);SND.ton(300,620,.3,.08);if(P.portal){P.oben=q.clone();P.oben.y=q.y+21;const c=u.ctx.c;for(let i=0;i<36;i++){const a=i/36*TAU;gl2(q.x+Math.sin(a)*3.4,P.oben.y,q.z+Math.cos(a)*3.4,c,R(.3,.5),R(.7,1.1),[Math.cos(a)*5,0,-Math.sin(a)*5],{d:.4})}for(let i=0;i<10;i++){const a=i/10*TAU,b=a+TAU/10;bolt(new V3(q.x+Math.sin(a)*3.4,P.oben.y,q.z+Math.cos(a)*3.4),new V3(q.x+Math.sin(b)*3.4,P.oben.y,q.z+Math.cos(b)*3.4),c,.09,.9,0)}SND.ton(80,900,.5,.12)}})}
  if(P.t>=P.d){const L=s.L.slice(),c0=L[0].b.c.clone();s.L=[];
    mit(u.ct,()=>{if(P.portal){/* Beute verschwindet und fällt aus dem Portal */ring(c0,u.ctx.c.map(v=>v*.5),5,.4);druck(c0,8,.8);SND.whoosh(null,0,500,3200,.35,.6);L.forEach((e,i)=>{const b=e.b;for(let k=0;k<10;k++)gl2(b.c.x+R(-1.4,1.4),b.c.y+R(-1,1),b.c.z+R(-1.4,1.4),u.ctx.c,R(.12,.3),R(.3,.7),[R(-4,4),R(-2,4),R(-4,4)]);b.c.set(P.oben.x+(i?R(-2.4,2.4):0),P.oben.y+i*.8,P.oben.z+(i?R(-2.4,2.4):0));b.held=null;b.frei=false;b.t=0;b.hitT=0;b.gross=1;b.k=e.o?4.5:2.7;if(b.ref&&b.ref.k==='stein')b.left=2;b.v.set(0,-14,0);b.w.set(R(-1,1),R(-1,1),R(-1,1))})}
      else HOLD.tele.off(u.ctx,{p:P.z.clone(),o:null},{L})});
    u.cast(.4);mgEnde(u)}}
function mgEnde(u){const m=u.mgZ;m.P=null;MGH.delete(u);u.hold=false;m.cd=MGS[S.lvl].pa*R(.7,1.3);m.nach=Math.random()<.6}

/* ---------- Abwehr ---------- */
/* Geschosse anhalten und zurückwerfen, sonst zur Seite springen */
function mgAbwehr(u,c,o){const m=u.mgZ,G=MGS[S.lvl],p=T3.set(u.p.x,u.p.y+1.1,u.p.z).clone(),auf=(q,v,r)=>{const dx=p.x-q.x,dy=p.y-q.y,dz=p.z-q.z,d=Math.hypot(dx,dy,dz),l=v.length()||1;return d<r&&(dx*v.x+dy*v.y+dz*v.z)/(d*l||1)>.8};let gef=null;
  for(const s of shells){if(s.mg===u.id||s.ct.team===u.team||s.A.flame||s.A.coax||!auf(s.p,s.v,20))continue;s.mg=u.id;gef={s};break}
  if(!gef)for(const s of PRO){if(s.mg===u.id||s.ct.team===u.team||!s.v||!auf(s.p,s.v,13))continue;s.mg=u.id;gef={s};break}
  if(!gef)for(const s of PFL){if(s.l<=0||s.s||!s.ct||s.ct.by!==P1||P1.team===u.team||s.mgT>time)continue;if(!auf(s,T2.set(s.vx,s.vy,s.vz),13))continue;s.mgT=time+3;gef={};break}
  if(!gef||Math.random()>G.aw)return false;
  if(gef.s&&m.fa<=0&&!m.P){const s=gef.s,by=s.ct.by,z=by&&by.p&&by.alive?cen(by,new V3()):c.clone(),v=Math.max(26,s.v.length()*.85);m.fa=G.fa;s.ct=u.ct;s.u=u;s.lz=null;s.t=0;s.v.copy(z).sub(s.p).normalize().multiplyScalar(v);if(s.tg!==undefined)s.tg=by||null;if(s.home)s.home=z;
    mit(u.ct,()=>{u.cast(.45);const q=s.p.clone();ring(q,u.ctx.c.map(k=>k*.5),3,.35);bolt(u.ctx.src(),q,u.ctx.c,.08,.25,2);for(let i=0;i<18;i++)gl2(q.x,q.y,q.z,u.ctx.c,R(.08,.2),R(.2,.5),[R(-6,6),R(-4,6),R(-6,6)]);SND.ton(900,300,.3,.14,'triangle');SND.whoosh(q.x,q.z,1800,300,.3,.5)});m.zahl=m.zahl||{};m.zahl.fang=(m.zahl.fang||0)+1;return true}
  if(m.bl<=.9){const a=u.yawT+Math.PI/2*m.seite,x=clamp(u.p.x+Math.sin(a)*R(7,10),-LIM+8,LIM-8),z=clamp(u.p.z+Math.cos(a)*R(7,10),-LIM+8,LIM-8),y=floorAt(x,z,u.p.y+3);if(chunkAt(x,y+1.3,z,.5)<0&&!(u.team===1&&!R0.offen&&z>-34))return mgSprung(u,new V3(x,y,z),c)}
  return false}

/* ---------- Das Verhalten ---------- */
function magierKI(u,dt){const b=u.bot||(u.bot={cd:1,s:[0,0,0,0]}),m=u.mgZ||(u.mgZ=mgNeu(u)),G=MGS[S.lvl],p=u.p;
  if(u.life!==undefined&&(u.life-=dt)<=0&&u.alive){u.alive=false;u.dis=.01}
  if(!u.alive){mgFallen(u);if(u.dis<1)u.move(dt,0,0,0);else{const i=ALLY.indexOf(u);if(i>=0)ALLY.splice(i,1);weg(u)}return}
  if(u.frz>0){mgFallen(u);u.move(dt,0,0,0,0);return}
  if(m.hp>u.hp)m.weh+=(m.hp-u.hp)/u.max;m.hp=u.hp;m.weh=Math.max(0,m.weh-dt*.045);for(const k of['cd','bl','gr','fa','we','ar','sT'])m[k]-=dt;
  /* Ziel: bleibt gern dran, das nächste zählt */
  if((b.d=(b.d||0)-dt)<=0||!b.o||!b.o.alive){b.d=R(.5,.9);let t=null,bs=1e9;for(const o of units){if(!mgFrei(u,o)||KU.an&&u.team===1&&innen(o.p.x,o.p.y+1,o.p.z))continue;const s=o.p.distanceTo(p)*(o===P1?.6:o.D.big?.7:o.puppe?1.5:1)*(o===b.o?.8:1)+(u.team===1&&!R0.offen&&o.p.z>-8&&o.p.y<9?80:0);if(s<bs){bs=s;t=o}}b.o=t}
  const o=b.o;if(!o||!o.alive){if(m.P)mgHalten(u,dt);u.move(dt,0,0,0);kuppelHalt(u);return}
  const c=cen(o,new V3()),dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz)||1,getragen=u.kb&&u.kb.held;
  if(!m.P)u.yawT=wrap(u.yawT+clamp(wrap(Math.atan2(dx,dz)-u.yawT),-4*dt,4*dt));u.el=clamp(Math.atan2(c.y-p.y-u.D.h*.6,d),-1,1);
  if((m.sn-=dt)<=0){m.sn=.28;m.wand=mgWand(T3.set(p.x,p.y+1.5,p.z).clone(),c);m.sicht=!m.wand;m.eng=0;let n=0;nah(p.x,p.z,7,q=>{if(mgFrei(u,q)&&q.art!=='panzer'&&Math.hypot(q.p.x-p.x,q.p.z-p.z)<(q.D.big?7:4.8)&&Math.abs(q.p.y-p.y)<3)n++});m.eng=n}
  /* angekündigter Sprung */
  if(m.sp&&(m.sp.t-=dt)<=0){const q=m.sp;m.sp=null;mgSprung(u,q.p,c)}
  if(!getragen){
    if((m.ab-=dt)<=0){m.ab=.05;mgAbwehr(u,c,o)}
    /* Bedrängt: wegstoßen und verschwinden */
    if(!m.sp&&(m.eng>0||m.weh>.14)){if(m.eng>0&&m.we<=0&&!(m.P&&m.P.art==='griff')){m.we=R(6,9);u.cast(.5);later(.1,()=>u.alive&&CAST.welle(u.ctx));m.bl=Math.min(m.bl,.45)}
      if(m.bl<=0){const q=mgPlatz(u,c,o,'flucht');if(q){mit(u.ct,()=>mgRune(u,q,.8));m.sp={t:.16,p:q};m.bl=.5}else m.bl=.6}}
    if(m.P)mgHalten(u,dt);
    else{
      /* nach jedem Wurf gern den Platz wechseln, ohne Sicht erst recht */
      if(!m.sp&&m.bl<=0&&(m.nach||!m.sicht&&Math.random()<dt*.8||d>44)){m.nach=false;const q=mgPlatz(u,c,o,Math.random()<.4?'angriff':'flanke');if(q){mit(u.ct,()=>mgRune(u,q,.8));m.sp={t:.22,p:q};m.bl=.5}else m.bl=.6}
      if(m.cd<=0&&!m.sp){const W=[],tr=mgTrupp(u),fz=mgFahrzeug(u,c),add=(k,w,f)=>W.push([k,w*(k===m.letzt?.3:1),f]);
        if(m.wand&&u.p.distanceTo(m.wand)<42&&!(u.team===0&&modus!=='test'))add('wand',6,()=>mgStart(u,'wand',o,m.wand.clone()));else{const w=mgMauer(u,c);if(w)add('wand',3.4,()=>mgStart(u,'wand',o,w))}
        if(tr)add('leute',2+Math.min(4,tr.n),()=>mgStart(u,'leute',o,tr.o));if(fz)add('fahrzeug',5,()=>mgStart(u,'fahrzeug',o,fz));
        if(m.sicht)add('salve',2,()=>mgStart(u,'salve',o,null));
        if(m.gr<=0&&d<30&&m.sicht&&(o.art==='mann'||o.art==='wesen'&&!o.D.big)&&!mgGehalten(o)&&!(o.schutz>0)&&!o.leap)add('griff',3.6,()=>mgStart(u,'griff',o,null));
        if(m.sicht&&m.ar<=0)add('arkan',1.3,()=>{m.ar=7;m.letzt='arkan';m.cd=G.pa;u.cast(.5);const T={p:c.clone(),o,b:false};later(.13,()=>u.alive&&CAST.arkan(u.ctx,T));return true});
        let sum=0;for(const w of W)sum+=w[1];let r=Math.random()*sum;m.cd=.4;for(const w of W)if((r-=w[1])<=0){mit(u.ct,w[2]);break}}}}
  else if(m.P)mgFallen(u);
  /* Bewegung: Abstand halten, umkreisen, beim Halten schweben */
  if(m.sT<=0){m.sT=R(1.4,3);if(Math.random()<.6)m.seite*=-1}if(Math.abs(p.x)>LIM-14||Math.abs(p.z)>LIM-14)m.sT=0;
  let f=d>27?1:d<14?-.8:0,s=m.seite*(m.P?.45:.75);if(u.team===1&&!R0.offen&&p.z>-34&&f>0)f=0;const h=p.y-(u.floor??groundH(p.x,p.z)),soll=m.P?2.6:.9;u.move(dt,f,s,h<soll?.8:0,m.P?.65:.95);kuppelHalt(u)}

{const alt=botW;botW=(u,dt)=>u.kind==='magier'&&phase==='kampf'?magierKI(u,dt):alt(u,dt)}
/* Verschwindet der Magier (Gegnerwechsel, neuer Hof), fällt alles herunter */
{const alt=updWaffen;updWaffen=d=>{for(const u of MGH)if(u.weg||!u.alive||u===P1||phase!=='kampf')mgFallen(u);alt(d)}}
