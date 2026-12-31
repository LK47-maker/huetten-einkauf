/* ========== Straßen der Städte: Fahrbahn, Bordstein, Gehweg, Mittelstriche, Kreuzungen, Zebrastreifen, Kreisel ==========
   Eigene Bodentextur mit einem Feld je halbem Meter, damit die Kanten so scharf sind wie die Würfel. */
const STR_N=800,ST_FAHR=4,ST_BORD=4.55,ST_GEH=6.6,ST_KR=14.2,ST_KB=3.1;let strD=null,strT=null;
/* Teilstücke zu ganzen Straßen verbinden: Nur wo sich zwei verschiedene treffen, ist eine Kreuzung */
function strPlan(s){if(s.sp_&&s.sp_n===s.wege.length)return s.sp_;const A=[];let id=0,p=null,len=0;for(const[a,b]of s.wege){if(!p||Math.hypot(p[0]-a[0],p[1]-a[1])>.01){id++;len=0}p=b;const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.01)continue;const m=Math.hypot((a[0]+b[0])/2-s.o.x,(a[1]+b[1])/2-s.o.z);if(m-l/2<s.R+30)A.push({x:a[0],z:a[1],ux:dx/l,uz:dz/l,l,id,s0:len});len+=l}s.sp_n=s.wege.length;return s.sp_=A}
const strNah=(s,x,z,r)=>strPlan(s).filter(e=>{const t=clamp((x-e.x)*e.ux+(z-e.z)*e.uz,0,e.l);return Math.hypot(x-e.x-e.ux*t,z-e.z-e.uz*t)<r});
/* 0 nichts, 1 Asphalt, 2 Strich, 3 Bordstein, 4 Gehweg, 5 dunkler Asphalt am Rand */
const sB={},sL=[];
function strCode(s,X,Z,N){const dm=Math.hypot(X-s.o.x,Z-s.o.z);if(dm>s.R+20)return 0;if(dm<ST_KR-ST_KB-.6)return 4;
  /* je Straße das nächste Stück */sL.length=0;for(const e of N||strPlan(s)){const rx=X-e.x,rz=Z-e.z,t=rx*e.ux+rz*e.uz;if(t<-14||t>e.l+14)continue;const c=t<0?0:t>e.l?e.l:t,dx=rx-e.ux*c,dz=rz-e.uz*c,d=Math.sqrt(dx*dx+dz*dz);if(d>14)continue;let q=null;for(const o of sL)if(o.id===e.id){q=o;break}if(!q)sL.push(q={id:e.id,d:99});if(d<q.d){q.d=d;q.u=rx*e.uz-rz*e.ux;q.t=e.s0+c;q.ux=e.ux;q.uz=e.uz}}
  /* Kreisel um den Platz in der Mitte */const kd=Math.abs(dm-ST_KR);let kr=false;if(kd<14){kr=true;sL.push({id:-1,d:kd+ST_FAHR-ST_KB,u:dm-ST_KR,t:0,ux:(Z-s.o.z)/(dm||1),uz:-(X-s.o.x)/(dm||1)})}
  if(!sL.length)return 0;let a=sL[0];for(const o of sL)if(o.d<a.d)a=o;
  if(a.d>=ST_FAHR)return a.d<ST_BORD?3:a.d<ST_GEH?4:0;
  if(kr&&dm<ST_KR)return 1;
  /* Abstand zur nächsten kreuzenden Straße, fast gleichlaufende zählen nur als Verschmelzung */
  let q=99,v=99;for(const o of sL)if(o!==a){if(Math.abs(a.ux*o.uz-a.uz*o.ux)>.5)q=Math.min(q,o.d);else v=Math.min(v,o.d)}
  if(a.id<0||q<ST_FAHR+1||v<ST_FAHR+.6)return 1;
  if(q<ST_FAHR+3.6)return Math.abs(a.u)<3.6&&(Math.floor((a.u+20)/.95)&1)?2:1;     // Zebrastreifen
  if(q<ST_FAHR+4.6)return 1;if(q<ST_FAHR+5.3)return 2;                               // Haltelinie
  if(q>ST_FAHR+7&&v>7&&Math.abs(a.u)<.38&&(a.t%6.5)<3.4)return 2;                     // Mittelstrich
  return a.d>3.3?5:1}
{const a=gelaendeInit;gelaendeInit=function(){a();strD=new Uint8Array(STR_N*STR_N);strT=new THREE.DataTexture(strD,STR_N,STR_N,THREE.RedFormat);strT.magFilter=strT.minFilter=THREE.NearestFilter;strT.wrapS=strT.wrapT=THREE.RepeatWrapping;strT.unpackAlignment=1;strT.needsUpdate=true;U.tStr.value=strT}}
/* Kachel für Kachel, in Häppchen: y nach jeweils ein paar Reihen */
const strVoll=new Uint8Array(NT*NT);
function* strKachel(S,tx,tz){const n=TC*2,k=rT(tz)*NT+rT(tx),x0=tx*TC,z0=tz*TC,ax=(S.i-OW.i)*SG,az=(S.j-OW.j)*SG,stadt=S.typ==='S'&&!OW.gruft&&S.o&&Math.hypot(clamp(S.o.x+ax,x0,x0+TC)-S.o.x-ax,clamp(S.o.z+az,z0,z0+TC)-S.o.z-az)<S.R+20;if(!stadt&&!strVoll[k])return;
  const N=stadt?strNah(S,x0+20-ax,z0+20-az,44):null,I0=rI(x0+HW)*2,J0=rI(z0+HW)*2;for(let b=0;b<n;b++){const J=(J0+b)*STR_N;for(let a=0;a<n;a++)strD[J+I0+a]=stadt?strCode(S,x0-ax+(a+.5)/2,z0-az+(b+.5)/2,N):0;if(stadt&&b%10===9)yield}
  strVoll[k]=stadt?1:0;strT.needsUpdate=true}
