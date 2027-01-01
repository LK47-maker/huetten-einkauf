/* ========== Duell: Helden und Zauberwesen als Gegner ==========
   Startschutz läuft ab, Kampfregeln aus dem Menü (Schaden an oder aus, Leben), Packen und Werfen,
   und ein Kopf für jeden Helden, den der Computer führt. */

/* ---------- Kampfregeln ----------
   s = Schaden an, l = Leben als Faktor; ich = eigene Figur, npc = Gegner und Helfer */
const REGEL={ich:{s:true,l:1},npc:{s:true,l:1},feind:''};
const regelFuer=o=>o===P1||o===ICH?REGEL.ich:REGEL.npc;
/* größtes Leben ändern, der Anteil in der Leiste bleibt gleich. Baum und Sandriese merken sich ihr altes Leben */
function lebenSetzen(u,l){if(!u||!u.max)return;const k=l/(u.lk||1);u.lk=l;u.max*=k;u.hp*=k;u.hp0=u.hp;for(const t of[u.baum,u.sgross])if(t)t.hp*=k}
function lebenAlle(){for(const u of units)if(u.life===undefined)lebenSetzen(u,regelFuer(u).l)}
{const alt=schaden;schaden=function(o,n){if(o.art!=='kobold'&&!regelFuer(o).s){if(!o.alive)return;if(CT.by===P1&&o!==P1&&n>0){mark(false);o.fl=Math.max(o.fl||0,.3)}return}alt(o,n)}}

/* ---------- Werfen und Fallenlassen ---------- */
/* aus der Luft senkrecht in den Boden */
function schmettern(o){const b=o.kb;b.held=null;b.on=false;let v=14;if(o.D.big&&o.baum)return;ef({upd(dt){if(!o.alive||o.weg||b.held||o.asche>0)return false;o.fly=false;o.onG=false;o.vy=0;o.leap=null;o.stun=Math.max(o.stun||0,.35);v+=60*dt;o.p.y-=v*dt;const f=floorAt(o.p.x,o.p.z,o.p.y+v*dt+.1);if(o.p.y>f&&this.t<1.5)return true;o.p.y=f;o.onG=true;o.stun=Math.max(o.stun,.8);staub_(o.p,8);if(o===P1)rumble(.9,.8,240);return false}})}
const staub_=(p,n)=>{for(let i=0;i<n;i++){const a=R(0,TAU);part(p.x+Math.sin(a)*.6,p.y+.25,p.z+Math.cos(a)*.6,{c:tint(PCOL.dust,.8,1.2),s0:.4,s1:R(1,1.9),l:R(.6,1.2),a:.5,v:[Math.sin(a)*R(3,7),R(.3,1.6),Math.cos(a)*R(3,7)],d:2})}};
/* im Bogen wegwerfen; dm = Schaden beim Aufschlag */
function wegwerfen(o,x,y,z,dm){if(o.art==='mann'){const b=lift(o);b.held=null;b.ct=CT;b.v.set(x*.8,y*.8,z*.8);b.w.set(R(-4,4),R(-2,2),R(-4,4));if(dm)hurt(o,dm);return}
  const b=lift(o);b.held=null;b.on=false;o.leap=null;if(o.onG){o.onG=false;o.p.y+=.1}o.vy=y;const flog=o.fly;let vx=x,vz=z;ef({upd(dt){if(!o.alive||o.weg||b.held||o.frz>0||o.asche>0)return false;const f=Math.exp(-dt*(flog?1.5:.7));vx*=f;vz*=f;o.vx=vx;o.vz=vz;o.stun=Math.max(o.stun||0,.2);if(o.D.hov)o.vy-=6*dt;if(Math.random()<.5)puff(o.p.x,o.p.y+.8,o.p.z,'dust',.7);const unten=!flog&&o.onG&&this.t>.15;if(!unten&&this.t<(flog?.7:1.6))return true;
    if(unten){staub_(o.p,10);SND.boom(o.p.x,o.p.z,.35);if(dm)hurt(o,dm);o.stun=Math.max(o.stun,.6);if(o===P1){shake+=.25;rumble(.8,.7,200)}}else if(dm)hurt(o,dm*.6);return false}})}
/* Dich wirft ein Treffer nur alle paar Sekunden um, dazwischen schubst er dich bloß. Sonst kämst du gegen flinke Helden nie auf die Beine */
const fest_=(o,x,z)=>{if(o!==P1||!(CT.by&&CT.by!==P1&&CT.by.art==='wesen'))return false;if(!(o.umW>time)){o.umW=time+jagdWurf();return false}if(koerperVon(o)&&koerperVon(o).held)return true;if(!o.b||o.art==='wesen'){o.vx+=x*.3;o.vz+=z*.3}return true};
{const alt=tossV;tossV=function(o,x,y,z,s){return fest_(o,x,z)?koerperVon(o)||{v:new V3(),w:new V3(),c:new V3()}:alt(o,x,y,z,s)}}
{const alt=stoss;stoss=function(o,x,y,z,s){if(!fest_(o,x,z))alt(o,x,y,z,s)}}
/* Wen Distels Wurzeln packen können: Helden in normaler Größe, alle paar Sekunden einmal */
const baumGreifbar=o=>(o===P1||o.art==='wesen')&&o.art!=='panzer'&&!o.D.big&&!(o.packT>time)&&!(o.frz>0)&&!(o.shield>0)&&!(o.asche>0);

/* ---------- Laufen: Startschutz, versteinert oder gefroren ---------- */
const EIGEN_SCHUTZ={medusa:1,phoenix:1,teufel:1};     // zählen ihn in zauberwesen.js selbst herunter
{const alt=Being.prototype.move;Being.prototype.move=function(dt,f,s,up,run=1){if(this.schutz>0&&!EIGEN_SCHUTZ[this.kind])this.schutz=Math.max(0,this.schutz-dt);
  if(this.frz>0){/* eine Statue läuft nicht, und eine fliegende fällt */f=s=0;up=this.fly&&this.stn?-1:0;this.face=0;this.yawT=this.h}return alt.call(this,dt,f,s,up,run)}}

/* ---------- Der Kopf der Helden ---------- */
const NAH_={donner:3.4,titanus:3.6,distel:13,sand:13,firn:11,feuer:13,golem:9,drache:13,gravion:17,voltara:17,komet:18,prisma:17,meer:16,hexe:17,schatten:18,magier:18,puppe:15,phoenix:15};
/* Ausgleich, damit kein Gegner alles auf einmal wegräumt */
const WUCHT_={donner:.5,atlas:.5,cydra:.75,phoenix:.75,distel:1.5,magier:.65,puppe:.55,wolf:.75,schleim:.8,spinne:.85,yeti:1.4};
const HALT_={faust:2.4,hammer:2.6,steinblick:1.9,tele:1.5};
/* welche Fertigkeit jetzt? j(k) = bereit und in Reichweite */
const WAHL_={
  medusa(u,o,d,j){if(o.frz>0&&o.stn)return d<5.5&&j('schweifhieb')?'schweifhieb':j('steinbruch')?'steinbruch':j('vipern')?'vipern':0;const immun=o.eisR>R0.t;if(!immun&&d<27&&j('steinblick'))return'steinblick';if(d<5.5&&j('schweifhieb'))return'schweifhieb';if(!immun&&d<9&&j('steinbruch'))return'steinbruch';return j('vipern')?'vipern':0},
  gravion(u,o,d,j){const b=u.bot,L=['schwerelos','tele','loch','fels'];for(let i=0;i<4;i++){const k=L[(b.n=(b.n??-1)+1)%4];if(j(k))return k}return 0},
  distel(u,o,d,j){if(!u.baum)return j('baum')?'baum':j('dornen')?'dornen':j('saat')?'saat':0;if(u.hp<u.max*.5&&j('heil'))return'heil';return d<27&&j('saat')?'saat':j('dornen')?'dornen':0},
  sand(u,o,d,j){const S_=window.SANDOR,g=S_.menge(u);if(u.sgross){if((u.bot.gr-=1)<=0&&j('sandgross'))return'sandgross';return d>5&&j('sandball')?'sandball':0}
    if(S_.kobolde(u)<3&&g>=10&&j('sandkobold'))return'sandkobold';if(g>=6&&S_.nah(u,o.p,5)&&j('treibsand'))return'treibsand';if(!S_.riese()&&(u.hp<u.max*.75||R0.t-(u.seit??(u.seit=R0.t))>7)&&j('sandgross')){u.bot.gr=16;return'sandgross'}return j('sandball')?'sandball':0},
  donner(u,o,d,j){if(d<5&&!u.hamWeg&&j('hammer'))return'hammer';if(!(u.lad>0)&&!u.ham&&j('ladung'))return'ladung';if(d>7&&j('satz'))return'satz';return d>10&&!u.ham&&j('hammerwurf')?'hammerwurf':d<5&&j('hammer')?'hammer':0},
  titanus(u,o,d,j){return d<4.8&&j('faust')?'faust':d>9&&j('satz')?'satz':d>5&&j('raketen')?'raketen':j('spalte')&&d<26?'spalte':0}};
/* einen Halten-Zauber beenden. weit = den Gepackten vom Zaubernden wegschleudern */
function botLos(u){const h=u.bot&&u.bot.h;if(!h)return;u.bot.h=null;u.hold=false;const o=h.o,T={p:o&&!o.weg?cen(o).clone():u.p.clone(),o};if(h.id==='tele'&&h.pack){const a=u.yawT+R(-.7,.7);T.o=null;T.p.set(u.p.x+Math.sin(a)*42,groundH(u.p.x,u.p.z)+R(0,3),u.p.z+Math.cos(a)*42)}mit(u.ct,()=>HOLD[h.id].off(u.ctx,T,h.st));
  if(h.id==='tele'&&h.pack&&o&&o.alive&&!o.weg&&u.alive)mit(u.ct,()=>{const a=Math.atan2(T.p.x-o.p.x,T.p.z-o.p.z);wegwerfen(o,Math.sin(a)*27,9,Math.cos(a)*27,42)})}
{const alt=botW;botW=function(u,dt){if(!u.alive||u.frz>0)botLos(u);if(phase!=='kampf'||!u.alive||u.life!==undefined||u===P1)return alt(u,dt);
  const b=u.bot,D=u.D;if((b.d=(b.d||0)-dt)<=0){b.d=R(.4,.8);let t=null,bs=1e9;for(const o of units){if(o.team===u.team||!o.alive||o.weg||o.tarn>0)continue;const s=o.p.distanceTo(u.p)*(o===P1?.7:1);if(s<bs){bs=s;t=o}}b.o=t;if(b.h&&b.h.o!==t)botLos(u)}
  const o=b.o;if(u.frz>0){u.move(dt,0,0,0,0);return}let f=0,s=0,up=0;
  if(o&&o.alive){const c=cen(o,new V3()),dx=c.x-u.p.x,dz=c.z-u.p.z,d=Math.hypot(dx,dz),dr=b.h?3.4:4.2;u.yawT=wrap(u.yawT+clamp(wrap(Math.atan2(dx,dz)-u.yawT),-dr*dt,dr*dt));u.el=clamp(Math.atan2(c.y-u.p.y-D.h*.6,d),-1,1);
    const gross=u.baum||u.sgross,ideal=gross?1.5:D.nah||NAH_[u.kind]||(D.big?12:22),sp=Math.min(4,ideal*.35);f=d>ideal+sp?1:d<ideal-sp*1.5?-.6:0;
    /* seitlich tänzeln, damit er nicht still steht. Sandor streut dabei seinen Sand */if((b.st=(b.st||0)-dt)<=0){b.st=R(.9,2.2);b.se=pick(u.kind==='sand'?[-1,1]:[-1,1,1,-1,0])}if(!gross&&!b.h&&d<ideal+14)s=(b.se||0)*(u.kind==='sand'?.95:.6);
    if(D.fly){const h=u.p.y-groundH(u.p.x,u.p.z),z=D.nah?Math.max(2.5,o.p.y-groundH(u.p.x,u.p.z)):9;up=h<z-1.5?.8:h>z+3?-.25:0}else if(o.p.y>u.p.y+3&&d<9&&u.onG&&Math.random()<dt*.6)up=1;
    b.cd-=dt;for(let i=0;i<4;i++)b.s[i]-=dt;
    if(b.h){const h=b.h;h.t-=dt;u.hold=true;const T={p:h.ziel||c.clone(),o:h.ziel?null:o};mit(u.ct,()=>HOLD[h.id].upd(u.ctx,T,dt,h.st));if(h.id==='steinblick'&&o.frz>0&&o.stn){h.t=Math.min(h.t,.1);b.cd=Math.min(b.cd,.35)}if(h.t<=0)botLos(u)}
    else if(b.cd<=0&&jagdDarf(u)&&!(u.stun>.3)&&!(u.asche>0)&&!u.leap&&!u.skr&&Math.abs(wrap(Math.atan2(dx,dz)-u.yawT))<.35){const L=u.sl||D.slots,j=k=>{const i=L.indexOf(k);return i>=0&&b.s[i]<=0&&!!(!SP[k].rng||d<SP[k].rng*.95)};
      let k=0;if(WAHL_[u.kind])k=WAHL_[u.kind](u,o,d,j);else{if(u.hp<u.max*.5&&j('heil'))k='heil';else k=pick(L.filter(q=>j(q)&&!['heil','ruf','rufd','luft','turbo'].includes(q)&&!(q==='blink'&&d<12)&&!(q==='asche'&&u.hp>u.max*.35)&&(SP[q].rng||d<(SP[q].weit||13)||['schild','spiegel','saat','spinne','schlange','adler'].includes(q))))||0}
      if(k){const i=L.indexOf(k),flott=[1.45,1,.7][S.lvl];b.s[i]=SP[k].cd*1.35+(SP[k].hold?1.6:.5);b.cd=R(.8,1.7)*flott;jagdTat(u);u.sch=k;
        if(SP[k].hold){const h=b.h={id:k,t:HALT_[k]||1.7,st:{},o},T={p:c.clone(),o,b:false};
          if(k==='tele'){/* mal packt er dich selbst, mal reißt er einen Brocken aus dem Boden und wirft ihn */h.pack=!(b.fels=!b.fels)||false;if(!(d<34)||o.D.big||o.schutz>0||o.art==='mann'&&o!==P1)h.pack=false;if(!h.pack){const a=u.yawT+R(-.4,.4),q=Math.min(8,d*.5);T.o=null;T.p=onG(u.p.x+Math.sin(a)*q,u.p.z+Math.cos(a)*q)}}
          mit(u.ct,()=>HOLD[k].on(u.ctx,T,h.st))}
        else{if(k==='blink'||k==='torsprung'){const a=R(0,TAU);c.set(o.p.x+Math.sin(a)*11,0,o.p.z+Math.cos(a)*11);c.y=groundH(c.x,c.z)}u.cast(.5);const T={p:k==='baum'||!SP[k].rng?c.clone():vorhalt(u,o,c,d),o,b:false};later(.13,()=>{if(u.alive&&!(u.frz>0))mit(u.ct,()=>CAST[k](u.ctx,T))})}}}}
  const lz=u.sgross||u.baum?1:.85;u.move(dt,f,s,up,lz*jagdTempo(u,o,D.spd*lz,dt))}}
/* ein wenig vorhalten, je schwerer desto genauer */
function vorhalt(u,o,c,d){const t=Math.min(1,d/45)*[.2,.6,1][S.lvl];return new V3(c.x+(o.vx||0)*t,c.y,c.z+(o.vz||0)*t)}


