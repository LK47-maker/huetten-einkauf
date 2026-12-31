/* ========== Das Pferd: aus Formen geschnitzt, in feinen Würfeln ==========
   Jede Form ist eine Funktion (x,y,z) in Metern in Ruhehaltung (Blick nach +z, Boden y=0) und liefert den Stoff oder nichts. */
FN.fellD=31;                                                   // dunkles Fell an Maul, Gelenken und Fesseln
const stueck=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],u=clamp((t-a[0])/(b[0]-a[0]),0,1);return a.slice(1).map((v,j)=>lerp(v,b[j+1],u))};
function pferdV(fern){const M=new Mannschaft(PRUH);
  /* Knochen b mit Würfeln der Größe vs füllen; Grenzen lo, hi in Metern */
  const form=(b,vs,lo,hi,fn)=>{const r=PRUH[b],q=M.p(b,r,{vs}),R=[r.x,r.y,r.z],a=lo.map((v,i)=>Math.floor((v-R[i])/vs)),e=hi.map((v,i)=>Math.ceil((v-R[i])/vs));for(let x=a[0];x<=e[0];x++)for(let y=a[1];y<=e[1];y++)for(let z=a[2];z<=e[2];z++){const k=fn(R[0]+x*vs,R[1]+y*vs,R[2]+z*vs);if(k)q.put(x,y,z,k)}return q};
  const el=(a,b,n=2.4)=>Math.pow(Math.abs(a),n)+Math.pow(Math.abs(b),n)<1,V=fern?.12:.055,F=fern?.1:.045,mehr=fern?.02:0;
  /* Rumpf: Brust, Bauch, Kruppe. z, Mitte y, halbe Höhe, halbe Breite */
  const RU=[[-.95,1.23,.14,.14],[-.86,1.21,.29,.29],[-.62,1.19,.36,.385],[-.34,1.145,.33,.355],[0,1.13,.34,.345],[.3,1.125,.37,.355],[.54,1.15,.38,.36],[.72,1.18,.29,.27],[.82,1.19,.13,.15]];
  form(0,V,[-.44,.68,-1],[.44,1.62,.88],(x,y,z)=>{const[c,h,w]=stueck(RU,z);if(z<-.95||z>.82||!el(x/(w+mehr),(y-c)/h))return;
    /* Satteldecke und Kruppendecke in den Farben des Hauses, der Rest zeigt Fell */
    if(z>-.36&&z<.26&&y>1.0){return z<-.31||z>.21||y<1.055?'zier':'decke'}if(z<=-.36&&z>-.9&&y>1.1)return z<-.845?'zier':'decke';
    if(!fern&&y>1.1&&y<1.16&&z>.26)return'zier';return y<.84?'fellD':'fell'});
  if(!fern){/* Sattel */form(0,.05,[-.24,1.4,-.42],[.24,1.78,.34],(x,y,z)=>{const s=1.475+.9*Math.max(0,Math.abs(z+.05)-.12)**1.35-.25*x*x;if(Math.abs(x)<.22&&z>-.38&&z<.26&&y>1.42&&y<s+.045)return Math.abs(z+.05)>.26?'lederD':'leder';if(Math.abs(x)<.19&&z<=-.34&&z>-.42&&y>1.42&&y<1.72-1.6*x*x)return y>1.66-1.6*x*x?'gold':'lederD';if(Math.abs(x)<.12&&z>=.24&&z<.33&&y>1.42&&y<1.63-1.5*x*x)return'lederD'});
    form(0,.05,[-.46,.85,-.2],[.46,1.5,.2],(x,y,z)=>{const a=Math.abs(x);if(a>.345&&a<.405&&y>1.08&&y<1.44&&Math.abs(z)<.13+.12*(y-1.1))return'leder';if(a>.4&&a<.45){if(Math.abs(z)<.03&&y>.95&&y<1.3)return'lederD';if(Math.abs(z)<.09&&y>.88&&y<.94)return'stahl'}})}
  /* Hals: vom Widerrist und der Brust zum Genick, mit Mähne auf dem Kamm */
  const A=[1.27,.44],B=[1.84,.86],HL=Math.hypot(B[0]-A[0],B[1]-A[1]),hy=(B[0]-A[0])/HL,hz=(B[1]-A[1])/HL;
  form(1,V,[-.3,.9,.05],[.3,2.16,1.2],(x,y,z)=>{const dy=y-A[0],dz=z-A[1],t=(dy*hy+dz*hz)/HL,bg=.035*Math.sin(clamp(t,0,1)*Math.PI),p=dz*hy-dy*hz+bg;if(t<-.28||t>1.08)return;const h=lerp(.335,.185,sstep(-.1,.95,t)),w=lerp(.255,.132,sstep(-.1,.9,t))+mehr;
    if(el(x/w,p/h,2.2))return!fern&&t>.1&&t<.17?'zier':'fell';if(t<.0||t>1.04)return;
    if(p<-h+.05&&p>-h-.075&&Math.abs(x)<(fern?.07:.065))return'maehne';/* fällt nach rechts */if(!fern&&x<0&&x>-w-.05&&p<-h*.12+.05*Math.sin(t*38)&&p>-h-.03&&!el(x/w,p/h,2.2)&&Math.abs(x)>w*.35)return'maehne'});
  /* Kopf: s läuft vom Genick zum Maul, p von der Kehle zur Stirn */
  const G=[1.885,.86],dy_=-.7,dz_=.714,OB=[[0,.065],[.1,.09],[.2,.085],[.32,.058],[.44,.05],[.53,.045],[.59,.005]],UN=[[0,-.1],[.08,-.165],[.18,-.165],[.28,-.115],[.38,-.08],[.46,-.08],[.54,-.075],[.59,-.03]],BR=[[0,.082],[.1,.108],[.2,.102],[.32,.075],[.42,.066],[.5,.074],[.56,.068],[.59,.052]];
  const K=fern?.1:.036;form(2,K,[-.22,1.05,.52],[.22,2.3,1.7],(x_,y_,z_)=>{/* Kopf etwas kräftiger als in echt, passend zu den Figuren */const g=1.36,x=x_/g,y=G[0]+(y_-G[0])/g,z=G[1]+(z_-G[1])/g,Y=y-G[0],Z=z-G[1],s=Y*dy_+Z*dz_,p=Y*dz_-Z*dy_,a=Math.abs(x);
    /* Ohren */const eb=y-(1.945-.0*a),ez=z-(.845+.1*eb);if(eb>-.03&&eb<.155&&a>.022&&a<.1&&Math.abs(a-.062)<.036*(1-Math.max(0,eb-.03)*4.6)+.006&&Math.abs(ez)<.034*(1-Math.max(0,eb-.05)*3.5)+.008)return!fern&&ez>.012&&eb<.1&&Math.abs(a-.062)<.02?'fellD':'fell';
    if(s<-.03||s>.59)return;const o=stueck(OB,s)[0],u=stueck(UN,s)[0],w=stueck(BR,s)[0]+mehr*.6,m=(o+u)/2,h=(o-u)/2,q=el(x/w,(p-m)/h,2.7);
    /* Schopf zwischen den Ohren */if(!fern&&!q&&s>-.02&&s<.15&&p>o-.03&&p<o+.045&&a<.045-.1*Math.max(0,s-.07))return'maehne';if(!q)return;if(fern)return s>.46?'fellD':'fell';
    const rand=a>w*.62,oben_=p>o-K*1.1;
    /* Auge mit Lid und Lichtpunkt */if(rand&&s>.135&&s<.215&&p>.0&&p<.058)return s<.172&&p>.028?'feder':'dunkel';
    /* Zaumzeug */if(s>.345&&s<.385)return'leder';if(rand&&s>=.03&&s<.35&&Math.abs(p+.055-.02*Math.sin(s*9))<.02)return'leder';if(s>.055&&s<.09&&p>-.05)return rand&&p<.02&&p>-.03?'gold':'leder';
    /* Nüstern und Maulspalte */if(rand&&s>.475&&s<.53&&p>-.012&&p<.032)return'dunkel';if(s>.44&&Math.abs(p+.043)<.018&&(rand||s>.55))return'dunkel';if(s>.36&&s<.41&&rand&&p<-.02&&p>-.07)return'gold';
    /* Blesse */if(oben_&&a<.02+(s>.12&&s<.2?.018:0)&&s>.1&&s<.46)return'feder';return s>.45?'fellD':'fell'});
  /* Schweif: dünner Ansatz, voll in der Mitte, spitz unten */
  const SW=[[0,.05,-.14],[.12,.07,-.2],[.35,.12,-.25],[.6,.115,-.25],[.85,.07,-.22],[.98,.03,-.2]];form(3,fern?.11:.05,[-.16,.34,-1.12],[.16,1.44,-.6],(x,y,z)=>{const t=1.36-y;if(t<-.03||t>.98)return;const[w,c]=stueck(SW,Math.max(0,t));if(el(x/(w+mehr),(z-PRUH[3].z-c)/(w*.95+mehr),2))return'maehne'});
  /* Beine: kräftige Oberschenkel, schlanke Röhren, runde Gelenke, Hufe */
  for(const[b,hin]of[[4,0],[10,0],[7,1],[13,1]]){const P=PRUH[b],Q=PRUH[b+1],R=PRUH[b+2],s=Math.sign(P.x),X=P.x+s*.055,m=fern?.045:0;
    const O=hin?[[-.14,.12,.21],[.04,.135,.235],[.22,.122,.175],[.4,.088,.115],[.5,.078,.098],[.57,.045,.06]]:[[-.16,.13,.2],[.03,.125,.18],[.22,.102,.13],[.38,.08,.096],[.48,.082,.096],[.56,.05,.065]];
    form(b,F,[X-.2,Q.y-.1,P.z-.32],[X+.2,P.y+.18,P.z+.32],(x,y,z)=>{const t=P.y-y;if(t<(hin?-.03:-.16)||t>.57)return;const[w,d]=stueck(O,t),c=lerp(P.z,Q.z,clamp(t/.48,0,1));if(el((x-X)/(w+m),(z-c)/(d+m*.5),2.3))return t>.42?'fellD':'fell'});
    form(b+1,F,[X-.15,R.y-.07,Q.z-.26],[X+.15,Q.y+.09,Q.z+.2],(x,y,z)=>{const t=Q.y-y,[w,d]=stueck([[-.08,.045,.055],[0,.08,.094],[.09,.062,.072],[.26,.06,.07],[.38,.088,.098],[.47,.07,.08]],t),c=lerp(Q.z,R.z,clamp(t/.42,0,1));if(t<-.08||t>.47)return;if(el((x-X)/(w+m),(z-c)/(d+m),2.3))return t>.27?'feder':t<.06?'fellD':'fell'});
    form(b+2,F,[X-.17,0,R.z-.2],[X+.17,R.y+.06,R.z+.24],(x,y,z)=>{if(y<0)return;const c=R.z+.045*(1-clamp(y/.2,0,1));if(y<.11){const k=1-y*2;if(el((x-X)/(.122*k+m),(z-c-.012)/(.14*k+m*.5),2.5))return'dunkel';return}/* Kötenbehang */if(el((x-X)/(.095+m),(z-c+.015)/(.108+m*.5),2.2))return'feder'})}
  /* Behang an Kruppe und Flanke, kurz genug, dass man die Beine arbeiten sieht */
  if(!fern)for(const s of[1,-1])form(16,.05,[-.48,.7,-.94],[.48,1.2,-.3],(x,y,z)=>{const a=x*s,w=Math.max(.27,stueck(RU,z)[2])+.035;if(a<w-.03||a>w+.03||z>-.36||z<-.88)return;const u=.8+.05*Math.abs(((z*7.2)%1+1)%1-.5)*2;if(y<u||y>1.17)return;if(y<u+.05||z>-.41||z<-.83)return'zier';return wapI(Math.round((z+.58)*20),Math.round((y-1.0)*20))});
  return voxGeo(M.L,V,fnF,'kn')}

/* ---------- Stimmen: Pfiff auf zwei Fingern, Wiehern, Schnauben ---------- */
/* Tonverlauf aus Stützstellen [Sekunde, Wert] mit Zittern */
function verlauf(K,T,zit=0,hz=6,ab=0){const n=Math.ceil(T*220),a=new Float32Array(n);for(let i=0;i<n;i++){const t=i/(n-1)*T;let k=0;while(k<K.length-2&&t>K[k+1][0])k++;const u=sstep(K[k][0],K[k+1][0],t);a[i]=lerp(K[k][1],K[k+1][1],u)*(1+zit*sstep(ab,ab+.15,t)*Math.sin(TAU*hz*t))}return a}
/* Pfiffe zur Wahl: f Tonhöhe, l Lautstärke über die Zeit */
const PFIFF={
  finger:{n:'Fingerpfiff',T:.92,f:[[0,1150],[.05,1700],[.13,2650],[.17,2750],[.22,1900],[.27,1750],[.36,2900],[.46,3050],[.66,2500],[.92,1500]],l:[[0,0],[.025,.8],[.12,1],[.17,.75],[.205,0],[.25,0],[.29,.85],[.4,1],[.6,.85],[.8,.4],[.92,0]]},
  zwei:{n:'Zweimal kurz',T:.62,f:[[0,1350],[.09,2350],[.17,2500],[.24,1500],[.3,1350],[.4,2450],[.5,2620],[.62,2500]],l:[[0,0],[.03,.9],[.14,1],[.19,0],[.29,0],[.325,.95],[.48,1],[.57,.5],[.62,0]]},
  lang:{n:'Lang gezogen',T:1.35,zit:.008,za:.5,f:[[0,1050],[.18,1900],[.4,2250],[.85,2300],[1.1,2050],[1.35,1250]],l:[[0,0],[.06,.6],[.3,1],[.9,.95],[1.15,.5],[1.35,0]]},
  sanft:{n:'Sanft',T:1.05,zit:.006,za:.7,f:[[0,1250],[.12,1480],[.36,1500],[.42,1180],[.5,1120],[.62,1660],[.9,1690],[1.05,1600]],l:[[0,0],[.06,.55],[.3,.7],[.4,.1],[.48,.08],[.56,.6],[.8,.7],[1.05,0]]}};
const PFW={n:'finger'};try{const k=localStorage.getItem('burgherr-pfiff');if(PFIFF[k])PFW.n=k}catch(e){}
Object.assign(SND,{
  /* Der Pfiff wird einmal Abtastwert für Abtastwert gerechnet: schwankende Tonhöhe, etwas Übersteuerung,
     Atem, der mit dem Ton mitwandert, und das Echo vom Waldrand */
  pfiffTon(n,sr){const V=PFIFF[n]||PFIFF.finger,T=V.T,E=1.1,N=Math.ceil((T+E)*sr),a=new Float32Array(N),M=Math.ceil(T*sr),p=(K,t)=>{let k=0;while(k<K.length-2&&t>K[k+1][0])k++;return lerp(K[k][1],K[k+1][1],sstep(K[k][0],K[k+1][0],t))};
    let ph=Math.random()*6,j=0,j2=0,fl=0,y1=0,y2=0,hp=0,f=1500,l=0,li=0;for(let i=0;i<M;i++){const t=i/sr;if(i%32===0){f=p(V.f,t);l=p(V.l,t)}li+=(l-li)*.004;const w=Math.random()*2-1;j+=(w-j)*.0016;j2+=(w-j2)*.02;fl+=(Math.random()*2-1-fl)*.006;
      const F=f*(1+j*.32+j2*.018+(V.zit||0)*sstep(V.za||0,(V.za||0)+.12,t)*Math.sin(TAU*6.3*t));ph+=TAU*F/sr;const am=li*(1+fl*1.5);/* mitlaufender Schwinger für den Atem */const r=.985,c=2*r*Math.cos(TAU*F/sr),y=w*.05+c*y1-r*r*y2;y2=y1;y1=y;hp+=(w-hp)*.35;
      const q=Math.sin(ph)+.09*Math.sin(2*ph+.6)+.035*Math.sin(3*ph);a[i]=am*(Math.tanh(q*1.25)*.62+y*.2*(1+.5*(1-li))+(w-hp)*.035)}
    /* Echo */let lp=0,l2=0;const d=[[.17,.2],[.31,.12],[.52,.07]],o=a.slice();for(let i=0;i<N;i++){let s=0;for(const[z,g]of d){const k=i-(z*sr|0);if(k>=0&&k<M)s+=o[k]*g}lp+=(s-lp)*.22;l2+=(lp-l2)*.35;a[i]+=l2}return a},
  pfiff(n=PFW.n){const A=this.ac;if(!A||!this.on)return;const C=this.pfC||(this.pfC={});if(!C[n]){const d=this.pfiffTon(n,A.sampleRate),b=A.createBuffer(1,d.length,A.sampleRate);b.copyToChannel(d,0);C[n]=b}const s=A.createBufferSource(),g=A.createGain(),v=A.createGain();s.buffer=C[n];s.playbackRate.value=R(.975,1.025);g.gain.value=.24;v.gain.value=.3;s.connect(g);g.connect(this.g);g.connect(v);v.connect(this.rv);s.start()},
  /* Stimme mit Formanten, die hell ansetzt und bebend abfällt, dann ein Schnauben */
  wiehern(p,A=this.ac,ziel=this.g){if(!A||!this.on)return;const d=p?cam.position.distanceTo(p):0,k=1/(1+d*d/900);if(k<.03)return;const n=A.currentTime+.02,T=1.25,j=R(.92,1.08),f=verlauf([[0,560*j],[.09,1010*j],[.32,960*j],[.7,700*j],[1.05,430*j],[1.25,300*j]],T,.085,10.5,.16),l=verlauf([[0,0],[.05,.8],[.3,1],[.75,.7],[1.1,.35],[1.25,0]],T,.42,10.5,.2);
    const o=A.createOscillator(),o2=A.createOscillator(),g=A.createGain(),s=A.createBufferSource(),r=A.createGain(),m=A.createGain(),v=A.createGain();o.type='sawtooth';o2.type='triangle';o.frequency.setValueCurveAtTime(f,n,T);o2.frequency.setValueCurveAtTime(f.map(q=>q*.5),n,T);s.buffer=this.nb;s.loop=true;r.gain.value=.22;g.gain.value=0;g.gain.setValueCurveAtTime(l.map(q=>Math.max(0,q)*.17*k),n,T);
    for(const q of[o,o2,r])q.connect(m);s.connect(r);for(const[c,Q,a]of[[850,2.2,1],[1750,4,.7],[3100,5,.32]]){const b=A.createBiquadFilter(),e=A.createGain();b.type='bandpass';b.frequency.value=c*j;b.Q.value=Q;e.gain.value=a;m.connect(b);b.connect(e);e.connect(g)}g.connect(ziel);if(this.rv&&ziel===this.g){v.gain.value=.5;g.connect(v);v.connect(this.rv)}for(const q of[o,o2,s]){q.start(n);q.stop(n+T+.03)}if(ziel===this.g)later(1.35,()=>this.schnauben(p))},
  schnauben(p){const A=this.ac;if(!A||!this.on)return;const d=p?cam.position.distanceTo(p):0,k=1/(1+d*d/300);if(k<.05)return;const n=A.currentTime+.01,T=.55,s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=this.nb;s.loop=true;b.type='bandpass';b.Q.value=.9;b.frequency.setValueCurveAtTime(verlauf([[0,900],[.12,650],[.55,320]],T),n,T);g.gain.value=0;g.gain.setValueCurveAtTime(verlauf([[0,0],[.04,1],[.2,.7],[.55,0]],T,.5,24,.04).map(q=>Math.max(0,q)*.2*k),n,T);s.connect(b);b.connect(g);g.connect(this.g);s.start(n);s.stop(n+T+.03)}});
