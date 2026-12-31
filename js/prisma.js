/* ========== Prisma: Regenbogen ==========
   Saugt buntes Licht ein und hebt dabei ab, schießt einen kurzen Laser, der groß explodiert.
   Jeder Schuss hat die nächste Regenbogenfarbe, sieben Schüsse sind ein ganzer Regenbogen. */
const REG={lad:.85,pause:.34,hoch:1.25,sp:88};     // Sekunden Aufladen, Pause danach, Schwebehöhe, Tempo des Lasers
const REGH=['#ff3b4e','#ff8a2a','#ffe03a','#4dff6a','#38d8ff','#5a78ff','#d65aff'],REGF=REGH.map(h=>hdr(h,1)),REGT=[261.6,293.7,329.6,349.2,392,440,493.9];
Object.assign(SP.regenbogen,{t:'Saugt Licht ein und schießt einen Laser, der groß explodiert. Jeder Schuss hat die nächste Farbe, Halten lädt gleich nach',rng:95,cd:.12,je:1});
IC.regenbogen='M3 20l7-7M10 13l2-5 2 3 4-3-1 4 4 2-4 2 1 4-4-2-3 3-1-5zM3 12h2M5 6l2 2M12 21v-2';
let regDunkel=0;

/* Lichtkugel zwischen den erhobenen Händen, über den Kristallen */
const regOrt=(u,o)=>o.set(u.p.x+Math.sin(u.h)*.55,u.p.y+3.55,u.p.z+Math.cos(u.h)*.55);
const regWG=new THREE.BoxGeometry(1,1,1),regMat=()=>new THREE.MeshBasicMaterial({fog:false}),regHuelle=()=>new THREE.MeshBasicMaterial({fog:false,transparent:true,opacity:.42,depthWrite:false});
const rgA=new V3(),rgB=new V3(),rgC=new V3();

/* ---------- Aufladen ---------- */
function regLaden(C,T){const u=C.u;if(!u||u.reg||!u.alive)return;
  if(u===P1&&MANA.an){if(!manaReicht('regenbogen')){const i=HS.findIndex(h=>h&&h.id==='regenbogen');if(i>=0){slotAus(i);manaLeer(i)}return}MANA.v=Math.max(0,MANA.v-SP.regenbogen.m);MANA.pause=MANA_PAUSE;manaZeigen()}
  const n=u.regN=((u.regN??-1)+1)%7,L=[],g=new THREE.Group(),kern=new THREE.Mesh(regWG,regMat()),h1=new THREE.Mesh(regWG,regHuelle()),h2=new THREE.Mesh(regWG,regHuelle());for(const m of[kern,h1,h2]){m.frustumCulled=false;g.add(m)}g.scale.setScalar(.001);scene.add(g);u.reg={T,n};
  SND.ton(REGT[n]*.5,REGT[n]*2,REG.lad,.07,'sine');SND.ton(REGT[n],REGT[n]*3,REG.lad,.03,'triangle',.1);SND.whoosh(null,0,260,3200,REG.lad*1.05,.32,1.6);
  let neu=0,los=false;
  ef({upd(dt){if(!u.alive||u.weg||u.frz>0||u.kb&&u.kb.on)return false;const k=Math.min(1,this.t/REG.lad),o=regOrt(u,rgC);u.castT=Math.max(u.castT,.15);u.face=Math.max(u.face,.5);if(u===P1)regDunkel=Math.max(regDunkel,sstep(0,.7,k));
    /* Lichtstreifen in allen Farben fliegen in einer Spirale in die Kugel */
    neu+=dt*(k<.74?125:0);while(neu>1){neu--;const e=R(-.35,1.2),r=R(4.5,10);const vor=u.h+(Math.random()<.75?R(-1.5,1.5):R(0,TAU));L.push({x:Math.sin(vor)*Math.cos(e)*r,y:Math.max(-3.2,Math.sin(e)*r),z:Math.cos(vor)*Math.cos(e)*r,t:0,d:R(.28,.46),w:R(.06,.14),f:Math.random()*7|0,s:R(1,2.2)})}
    for(let i=L.length-1;i>=0;i--){const q=L[i];q.t+=dt/q.d;if(q.t>=1){L.splice(i,1);continue}const ort=(e,v)=>{const m=1-e*e,w=e*e*q.s,c=Math.cos(w),s=Math.sin(w);return v.set(o.x+(q.x*c+q.z*s)*m,o.y+q.y*m,o.z+(q.z*c-q.x*s)*m)};ort(q.t,rgA);const nah=clamp((cam.position.distanceTo(rgA)-3.2)/5,0,1);if(nah<=0)continue;ort(Math.max(0,q.t-.15),rgB);beam(rgB,rgA,q.w*nah,BUNT[q.f],.45+.6*q.t);beam(ort(Math.max(0,q.t-.045),rgB),rgA,q.w*.6*nah,[5,5,5],.5*q.t)}
    /* sieben Farbwürfel kreisen enger und enger und gehen dann in der Kugel auf */
    for(let i=0;i<7;i++){const z=sstep(.05+i*.03,.3+i*.03,k),m=sstep(.62,.95,k),r=1.15*z*(1-m),a=i/7*TAU+this.t*(5+9*k);if(r<.06)continue;rgA.set(o.x+Math.cos(u.h)*Math.sin(a)*r,o.y+Math.cos(a)*r,o.z-Math.sin(u.h)*Math.sin(a)*r);const s=.17;rgB.copy(rgA);rgA.y-=s/2;rgB.y+=s/2;beam(rgA,rgB,s,BUNT[i],.75)}
    /* Kugel: blättert durch die Farben und bleibt bei der Schussfarbe stehen */
    const f=k<.68?(n+1+Math.floor(k/.68*13.99))%7:n,c=REGF[f],pu=1+.09*Math.sin(this.t*46)*k,s=(.14+.46*sstep(0,1,k))*pu;g.position.copy(o);g.scale.setScalar(s);kern.scale.setScalar(.62);kern.material.color.setRGB(c[0]*2.4+.7*k,c[1]*2.4+.7*k,c[2]*2.4+.7*k);h1.material.color.setRGB(c[0]*3,c[1]*3,c[2]*3);h2.material.color.copy(h1.material.color);kern.rotation.set(this.t*3,this.t*5,0);h1.rotation.set(this.t*4,-this.t*3,this.t);h2.rotation.set(-this.t*2,this.t*6,1);h2.scale.setScalar(1.32);
    gl2(o.x,o.y,o.z,c.map(v=>v*(1+2*k)),.4+.8*k,.05,null,{d:0});flash(o.x,o.y+.3,o.z,10+45*k,REGH[f]);if(Math.random()<.6){const a=R(0,TAU);part(u.p.x+Math.sin(a)*R(.3,1.2),u.p.y+R(-.9,.6),u.p.z+Math.cos(a)*R(.3,1.2),{c:BUNT[Math.random()*7|0],s0:.03,s1:.008,l:R(.3,.6),v:[0,R(2,5),0],k:1,d:.4})}
    if(k<1)return true;los=true;let Z=u.reg.T;if(u===P1&&!wahl){zielen();Z=zielFuer('regenbogen')}const z=Z.o&&Z.o.alive&&u!==P1?cen(Z.o).clone():Z.p.clone();/* unter niedrigen Decken aus Brusthöhe */if(chunkAt(o.x,o.y,o.z,.2)>=0)o.y=u.p.y+1.5;regSchuss(u,o.clone(),z,n);return false},
  end(){scene.remove(g);for(const m of[kern,h1,h2])m.material.dispose();u.reg=null;if(los){u.regW=.42;u.regZ=time+REG.pause;u.castT=.3}}})}

/* ---------- Der Laser: kurz, dünn, sehr schnell ---------- */
function regSchuss(u,p,z,n){const c=BUNT[n],w=[c[0]*.6+7,c[1]*.6+7,c[2]*.6+7],a=p.clone(),d=z.clone().sub(p),weit=Math.max(1,d.length()),me=u===P1;d.normalize();let zu=false;const knall=q=>{if(zu)return;zu=true;regKnall(q.p.clone(),n,me);
    /* dünner Nachschein auf der Bahn */const e=q.p.clone();ef({upd(){const k=1-this.t/.2;if(k<=0)return false;beam(a,e,.07*k,c,.7*k);return true}})};
  SND.ton(2600,240,.2,.1,'sawtooth');SND.ton(REGT[n]*4,REGT[n]*2,.25,.06,'triangle');SND.burst(p.x,p.z,{v:.45,f:8500,fe:.1,t:.22,sub:150,w:.5,r:6000});flash(p.x,p.y,p.z,150,REGH[n]);shake+=me?.16:.04;if(me)rumble(.5,.8,110);
  for(let i=0;i<12;i++)gl2(p.x,p.y,p.z,c.map(v=>v*.6),R(.1,.22),R(.15,.3),[d.x*R(4,16)+R(-6,6),d.y*R(4,16)+R(-6,6),d.z*R(4,16)+R(-6,6)],{d:3});
  schuss({p,v:d.clone().multiplyScalar(REG.sp),r:.35,weg:0,trail(q,dt){q.weg+=REG.sp*dt;const L=Math.min(7,q.weg);rgA.copy(q.p).addScaledVector(d,-L);const f=clamp(cam.position.distanceTo(q.p)*.0045,.12,.3);beam(rgA,q.p,f,w);beam(rgA,q.p,f*3,c,.3);gl2(q.p.x,q.p.y,q.p.z,c,.75,.05,null,{d:0});for(let i=0;i<3;i++){const e=R(0,REG.sp*dt);part(q.p.x-d.x*e,q.p.y-d.y*e,q.p.z-d.z*e,{c:c.map(v=>v*.7),s0:R(.03,.06),s1:.01,l:R(.2,.45),v:[R(-1.5,1.5),R(-1.5,1.5),R(-1.5,1.5)],k:1,d:1})}
      if(q.weg>weit+1.5&&q.t<6){q.t=9;q.p.addScaledVector(d,weit-q.weg);knall(q)}},hit:knall})}

/* ---------- Die Explosion ---------- */
/* Kugelschale aus Würfeln, Halbmesser 1 */
const REGR=6.5;let regKG=null;
const REGV='varying vec3 vP,vN,vC;varying float vF;void main(){vN=normal;vP=position;vC=floor((position-normal*.03)*'+REGR.toFixed(1)+'+.5);vec4 m=modelViewMatrix*vec4(position,1.);vF=abs(dot(normalize(normalMatrix*normalize(position)),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}';
function regKugel(){const n=7,in_=(x,y,z)=>Math.hypot(x,y,z)<=REGR,P=[],N=[],I=[];for(let x=-n;x<=n;x++)for(let y=-n;y<=n;y++)for(let z=-n;z<=n;z++){if(!in_(x,y,z))continue;for(let a=0;a<3;a++)for(const s of[-1,1]){const d=[0,0,0];d[a]=s;if(in_(x+d[0],y+d[1],z+d[2]))continue;const u=[0,0,0],v=[0,0,0],i=P.length/3;u[(a+1)%3]=1;v[(a+2)%3]=1;for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]]){for(let k=0;k<3;k++)P.push(([x,y,z][k]+.5*(d[k]+u[k]*p+v[k]*q))/REGR);N.push(...d)}I.push(i,i+1,i+2,i,i+2,i+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g}
function regKnall(p,n,me){const c=BUNT[n],F=REGF[n],hx=REGH[n],bod=surfH(p.x,p.z),tief=p.y-bod<2.4;
  hit(p.clone(),5.6,125,108,{cr:[2.7,.85],sc:.7,toss:13,sh:1.3,push:1.3});druck(p.clone(),22,1.5);flash(p.x,p.y+1.6,p.z,1200,hx);
  /* Feuerkugel aus Farbe: innen weiß, zerfällt in Würfelstücke */
  const ball=(r,d,wz,dl)=>{const m=new THREE.Mesh(regKG||(regKG=regKugel()),fxMat(REGV,`varying vec3 vP,vN,vC;varying float vF;uniform float uA,uW;void main(){vec3 ce=floor(vC+.5)+uW*7.;float n=fract(sin(dot(ce,vec3(12.99,78.23,37.72)))*43758.5)*.55+texture2D(tN,ce.xz*.045+ce.y*.031).r*.45;float ab=smoothstep(.22,1.,uA);if(n<ab)discard;float g=1.-uA,rand=1.-smoothstep(0.,.16,n-ab);vec3 k=uC*(.85+.75*g)*(.5+.8*n)*(.84+.2*vN.y+.12*vN.x);k=mix(k,vec3(2.6)+uC*2.,clamp(uW*pow(g,9.)*vF+rand*.4*g*step(.25,uA),0.,1.));gl_FragColor=vec4(k,1.);}`,{uA:{value:0},uW:{value:wz}}));m.material.uniforms.uC.value.setRGB(...F);m.material.depthWrite=true;m.position.copy(p);m.scale.setScalar(.001);scene.add(m);
    ef({upd(){const a=(this.t-dl)/d;if(a<0)return true;if(a>=1)return false;m.scale.setScalar(r*(.18+.82*(1-Math.pow(1-a,3.2))));m.material.uniforms.uA.value=a;return true},end(){m.geometry=new THREE.BufferGeometry();dropM(m)}})};
  ball(6.6,.68,1.1,0);ball(4.4,.55,1.5,.06);
  gl2(p.x,p.y,p.z,F.map(v=>v*4+.5),7,.08,null,{d:0});
  /* Lichtstrahlen aus der Mitte */
  const S=Array.from({length:11},()=>{const v=new V3(R(-1,1),R(-.25,1),R(-1,1)).normalize();return{v,l:R(7,12.5),w:R(.1,.22)}});ef({upd(){const a=this.t/.34;if(a>=1)return false;const e=1-(1-a)**3;for(const s of S){rgA.copy(p).addScaledVector(s.v,s.l*e*(.25+.6*a));rgB.copy(p).addScaledVector(s.v,s.l*e);beam(rgA,rgB,s.w*(1-a),c,1.1)}return true}});
  /* leuchtende Würfel fliegen auseinander */
  for(let i=0;i<78;i++){const a=R(0,TAU),e=R(tief?.02:-1.2,1.35),v=R(7,27),q=i%8===0?[6,6,6]:i%8===1?BUNT[(n+1)%7].map(x=>x*.8):F.map(x=>Math.max(x*R(2.4,5.5),.02));part(p.x+R(-.6,.6),p.y+R(-.2,.6),p.z+R(-.6,.6),{c:q,s0:R(.09,.27),s1:.004,l:R(.5,1.25),v:[Math.sin(a)*Math.cos(e)*v,Math.sin(e)*v,Math.cos(a)*Math.cos(e)*v],k:1,g:13,d:1.5})}
  /* farbiger Rauch */
  const ra=F.map(v=>v*1.1+.3);for(let i=0;i<20;i++){const a=R(0,TAU),e=R(0,1.3),v=R(4,12);part(p.x+R(-1,1),p.y+R(0,1),p.z+R(-1,1),{c:tint(ra,.7,1.2),s0:R(.6,1.1),s1:R(1.4,2.6),l:R(.6,1.3),a:.8,v:[Math.sin(a)*Math.cos(e)*v,Math.sin(e)*v*.8,Math.cos(a)*Math.cos(e)*v],d:2.6,g:-.6})}
  if(tief){const b=new V3(p.x,bod,p.z);ring(b,F.map(v=>v*2.6),13,.5);ring(b,F.map(v=>v*1.2+.5),8,.7,.35);for(let i=0;i<20;i++){const a=i/20*TAU,v=R(10,17);part(p.x+Math.sin(a)*1.5,bod+.3,p.z+Math.cos(a)*1.5,{c:tint(PCOL.dust,.8,1.2).map((x,j)=>lerp(x,ra[j],.4)),s0:.7,s1:R(1.9,3.2),l:R(.9,1.8),a:.4,v:[Math.sin(a)*v,R(.3,1.4),Math.cos(a)*v],d:2.5})}}
  /* Kristallsplitter bleiben kurz liegen */
  const kx=[lin(hx).lerp(lin('#ffffff'),.25).getHex(),lin(hx).getHex(),lin(hx).lerp(lin('#ffffff'),.6).getHex()];for(let i=0;i<24;i++){const a=R(0,TAU),v=R(3,11);rock(p.x,p.y+.4,p.z,Math.sin(a)*v,R(5,14),Math.cos(a)*v,R(.05,.17),kx[i%3])}
  SND.boom(p.x,p.z,1.05);SND.burst(p.x,p.z,{v:.4,f:9000,fe:.25,t:.5,w:.8,r:6000});SND.ton(REGT[n]*2,REGT[n]*2,.7,.06,'triangle');SND.ton(REGT[n]*3,REGT[n]*3,.55,.035,'sine',.05);if(me)rumble(1,.7,240)}

HOLD.regenbogen={on(C,T){regLaden(C,T)},upd(C,T){const u=C.u;if(!u)return;if(u.reg)u.reg.T=T;else if(time>=(u.regZ||0))regLaden(C,T)},off(){}};

/* ---------- Schweben und Haltung ---------- */
{const alt=Being.prototype.move;Being.prototype.move=function(dt,f,s,up,run=1){if(this.kind!=='prisma')return alt.call(this,dt,f,s,up,run);
  const an=!!this.reg||(this.regZ||0)>time;if(!an||this.leap||this.kb&&this.kb.on||this.frz>0||!this.alive){this.regK=0;return alt.call(this,dt,f,s,up,run)}
  const y=this.p.y;alt.call(this,dt,f,s,0,Math.min(run,1)*.55);if(this.kb&&this.kb.on)return;const k=this.regK=Math.min(1,(this.regK||0)+dt*2.6),z=(this.floor??y)+REG.hoch*sstep(0,1,k)+Math.sin(time*5)*.06*k;this.p.y=y<z?y+(z-y)*Math.min(1,dt*12):Math.max(z,y-dt*2.5);this.vy=0;this.onG=false;if(this.reg)this.m.material.userData.u.uGl.value+=.9*k}}
{const alt=Being.prototype.anim;Being.prototype.anim=function(dt,m){alt.call(this,dt,m);if(this.kind!=='prisma')return;const b=this.b,L=this.reg?1:0,A=this.regA=(this.regA||0)+(L-(this.regA||0))*(1-Math.exp(-dt*(L?9:20)));this.regW=Math.max(0,(this.regW||0)-dt);const W=Math.min(1,this.regW*7),K=Math.max(A,W);if(K<.01)return;
  const zu=(o,x,y,z)=>{if(o)o.rotation.set(lerp(o.rotation.x,x,K),lerp(o.rotation.y,y,K),lerp(o.rotation.z,z,K))},mi=(a,w)=>lerp(a,w,W),zi=Math.sin(time*38)*.02*A;
  zu(b.shR,mi(-2.72,-1.6)+zi,0,mi(-.34,-.06));zu(b.shL,mi(-2.72,-1.6)-zi,0,mi(.34,.06));zu(b.elR,mi(-.3,-.05),0,0);zu(b.elL,mi(-.3,-.05),0,0);zu(b.wrR,0,0,0);zu(b.wrL,0,0,0);
  b.spn.rotation.x+=mi(-.12,.2)*K;b.nck.rotation.x+=mi(-.22,-.05)*K;
  if(!this.onG){zu(b.thL,mi(-.12,.25),0,.06);zu(b.knL,.35,0,0);zu(b.thR,mi(-.55,-.2),0,-.06);zu(b.knR,1.05,0,0);zu(b.ftL,.4,0,0);zu(b.ftR,.4,0,0)}}}

/* Die Umgebung wird dunkler, solange Prisma ihr das Licht nimmt */
{const alt=camera;camera=function(dt,snap){alt(dt,snap);if(regDunkel>0){POST.exp*=1-.42*regDunkel;regDunkel=Math.max(0,regDunkel-dt*5)}}}
