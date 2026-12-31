/* ========== Zauberwesen aus Würfeln: die Figuren aus Voxel-Magie, an Knochen gehängt ========== */
const HTEMP=`vec3 glut(float t){return vec3(1.,.16,.02)*smoothstep(.0,.55,t)*1.3+vec3(1.,.5,.12)*smoothstep(.35,.85,t)*3.+vec3(1.,.85,.5)*smoothstep(.75,1.1,t)*5.;}`;
/* c1 Hauptfarbe, c2 Zierfarbe, mc Leuchtfarbe */
const WLOOK={magier:{c1:'#3f56b8',c2:'#f4c21f',mc:'#8a5bff'},hexe:{c1:'#5b2f86',c2:'#ff8a1f',mc:'#59c8ff'},feuer:{c1:'#4a3533',c2:'#8f2f1c',mc:'#ff7a1c'},meer:{c1:'#2f9a94',c2:'#f0cf6a',mc:'#48d8ff'},
  golem:{c1:'#9a978e',c2:'#5f8a3e',mc:'#ff9a3c'},drache:{c1:'#c2321f',c2:'#f0b25a',mc:'#ffa02a'},schatten:{c1:'#3a3148',c2:'#b9aecb',mc:'#c23cff'},
  komet:{c1:'#1f8f8a',c2:'#ffcf3a',mc:'#7dfff0'},voltara:{c1:'#4a2f9a',c2:'#ffe14a',mc:'#ffe95a'},titanus:{c1:'#c96a1e',c2:'#3a4352',mc:'#59d8ff'}};
const disc=(p,y,rx,rz,k,cx=0,cz=0)=>{for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++)for(let z=Math.floor(cz-rz);z<=Math.ceil(cz+rz);z++)if(((x-cx)/rx)**2+((z-cz)/rz)**2<=1.04)p.put(x,y,z,typeof k==='function'?k(x,y,z):k)};
/* Gewand: unten weit, Taille schmal, Schultern breit */
function robe(p,A,h,o={}){for(let y=0;y<=h;y++){const u=y/h,rx=u<.62?(o.w||6)-(u/.62)*((o.w||6)-3.3):3.3+(u-.62)/.38*1.3,rz=rx*(u<.62?.86:.72);
    disc(p,y,rx,rz,(x,yy,z)=>y<=1?A:y===Math.round(h*.6)?A:Math.abs(x)<=1&&z>0&&y<h*.6?(x===0?'dark':'light'):hsh(Math.round(Math.atan2(x,z)*3.2),2,5)<.3?'dark':'base')}
  if(o.torn)p.carve((x,y,z)=>y<4&&hsh(x,z,7)>.35+y*.17)}
function face(p,y,skin='skinM'){p.box(-2,2,y,y+4,-2,2,skin);p.put(-1,y+2,3,'black');p.put(1,y+2,3,'black');p.put(0,y+1,3,'skinD')}
let mpid=700;const vp=()=>new VoxPart(mpid++);
const VNB=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1];
/* Rückgabe: vs, K = Knochen [Name, Eltern, x, y, z] in Würfeln, T = Teile [Knochen, Bauteil, x, y, z] */
const MODELL={
  magier(){const A='a',M='m_m',b=vp(),h=vp(),aL=vp(),aR=vp(),st=vp(),g=vp(),sg=vp();
    robe(b,A,17);b.box(-4,4,4,16,-5,-4,'dark',(x,y)=>Math.abs(x)<=2+(17-y)*.25);b.box(-5,5,16,17,-3,2,A,x=>Math.abs(x)>=3);
    for(const[x,y]of[[-3,4],[3,6],[-2,8],[4,3]])for(let z=6;z>0;z--)if(b.m.has(b.key(x,y,z))){b.paint(x,y,z,M);break}
    face(h,0);for(let y=-7;y<=1;y++){const w=y>-3?2:y>-6?1:0;h.box(-w,w,y,y,3,y>-4?4:3,x=>((x+y)&1)?'beard':'beardD')}h.box(-2,2,1,1,3,4,'beard');h.paint(0,1,4,'lip');h.box(-3,-3,0,3,-2,1,'beard');h.box(3,3,0,3,-2,1,'beard');h.box(-2,2,0,3,-3,-3,'beard');h.put(-1,3,3,'beard');h.put(1,3,3,'beard');
    disc(h,5,5.4,5.4,'dark');disc(h,6,3.6,3.6,A);for(let y=7;y<=16;y++){const r=3.4-(y-7)*.33,z=-Math.max(0,y-10)*.55;disc(h,y,Math.max(.6,r),Math.max(.6,r),'base',0,z)}h.put(0,6,4,M);
    for(const p of[aL,aR]){p.box(-1,1,-3,0,-1,1,'base');p.box(-1,1,-7,-4,-1,2,'base');p.box(-2,2,-7,-7,-2,2,A);p.box(-1,1,-9,-8,-1,1,'skinM')}
    st.box(0,0,-14,12,0,0,(x,y)=>y%5===0?'woodD':'woodM');for(const s of[-1,1]){st.put(s,12,0,A);st.box(s*2,s*2,13,15,0,0,A)}st.box(-1,1,-15,-15,-1,1,A);sg.box(-1,1,13,15,-1,1,M);sg.put(0,16,0,'ml_m');sg.put(0,17,0,'ml_m');
    const u=b.teil((x,y)=>y<8);return{vs:.085,...mensch({hy:9,hd:[0,18,0],sh:[5,16,0],el:-4,wr:-8,tip:[0,17,2]}),T:[['chs',b],['skB',u],['hed',h,0,18,0],...arme(aL,aR,5,16,0,-4),['wrR',st,-5,8,2],['wrR',sg,-5,8,2]]}},
  hexe(){const A='a',M='m_m',lL=vp(),lR=vp(),bs=vp(),b=vp(),h=vp(),aL=vp(),aR=vp(),w=vp(),cp=vp();
    bs.box(0,0,3,3,-13,16,(x,y,z)=>z%6===0?'woodD':'woodM');for(let z=-24;z<=-13;z++){const r=z>-15?1.4:z>-21?2.8:2.2;for(let x=-3;x<=3;x++)for(let y=0;y<=6;y++)if(Math.hypot(x,y-3)<=r&&!(z<-21&&hsh(x,y,3)<.4))bs.put(x,y,z,z===-14||z===-15?A:hsh(x,y,z)<.4?'strawD':'straw')}
    for(let y=7;y<=11;y++)disc(b,y,4.4-(y-7)*.3,4.2-(y-7)*.4,(x,yy)=>y===7?A:'base');for(let y=12;y<=18;y++)disc(b,y,2.6+(y>15?.9:0),2.1,y===12?A:'base');
    for(const p of[lL,lR]){p.box(-1,1,-6,2,-1,1,(x,y)=>y&1?A:'boot');p.box(-1,1,-9,-7,-1,1,'boot');p.box(-1,1,-9,-8,2,3,'boot')}
    for(let k=0;k<12;k++)cp.box(-3-(k>>3),3+(k>>3),-k,-k,-(k>>1),-(k>>1),x=>Math.abs(x)>=3+(k>>3)?A:'dark');
    face(h,0);h.put(0,1,4,'skinD');h.paint(0,0,2,'lip');h.box(-3,-3,-5,4,-2,1,'hairV');h.box(3,3,-5,4,-2,1,'hairV');h.box(-3,3,-7,4,-4,-3,(x,y)=>((x+y)&1)?'hairV':'hairW');h.box(-2,2,4,4,3,3,'hairV');
    disc(h,5,7,7,'dark');disc(h,6,3.7,3.7,A);for(let y=7;y<=18;y++){const r=3.4-(y-7)*.27;disc(h,y,Math.max(.6,r),Math.max(.6,r),'base',Math.max(0,y-11)*.35,-Math.max(0,y-10)*.6)}h.box(-1,1,6,7,4,4,M);h.put(-1,2,3,M);h.put(1,2,3,M);
    for(const p of[aL,aR]){p.box(-1,1,-5,0,-1,1,'base');p.box(-1,1,-6,-6,-1,1,A);p.box(-1,0,-8,-7,-1,0,'skinM')}
    w.box(0,0,-3,4,0,0,'woodD');w.box(-1,1,5,6,-1,1,M);w.put(0,7,0,'ml_m');
    const kL=lL.teil((x,y)=>y<-4),kR=lR.teil((x,y)=>y<-4),r=mensch({hy:9,hd:[0,19,0],sh:[4,17,0],el:-3,wr:-7,tip:[0,7,1]});r.K.push(['thL','hip',2,9,0],['knL','thL',2,5,0],['thR','hip',-2,9,0],['knR','thR',-2,5,0],['bs','hip',0,8,0],['c1','chs',0,17,-3]);
    return{vs:.085,...r,T:[['chs',b],['hed',h,0,19,0],...arme(aL,aR,4,17,0,-3),['wrR',w,-4,10,1],['thL',lL,2,9,0],['knL',kL,2,9,0],['thR',lR,-2,9,0],['knR',kR,-2,9,0],['bs',bs,0,5,0],['c1',cp,0,17,-3]]}},
  feuer(){const A='a',M='m_m',b=vp(),h=vp(),lL=vp(),lR=vp(),aL=vp(),aR=vp();
    b.box(-3,3,11,13,-2,2,'dark');b.box(-4,4,14,16,-3,2,'base');b.box(-6,6,17,20,-3,3,'base');b.box(-7,7,21,22,-3,2,'base');b.box(-3,3,23,23,-2,1,'dark');b.box(-3,3,6,12,3,3,A,(x,y)=>Math.abs(x)<=1+(y-6)*.3);b.box(-3,3,7,12,-3,-3,A);b.box(-4,4,12,12,-3,3,'ivory',(x,y,z)=>Math.abs(z)===3||Math.abs(x)===4);
    const riss=(p,s)=>{for(const v of p.m.values())if(v.k==='base'&&Math.abs(rausch(v.x+s,v.y,v.z,3.2)-.5)<.04)v.k=hsh(v.x,v.y,v.z)<.3?'ml_m':M};riss(b,9);b.box(-1,1,18,19,4,4,M);b.put(0,20,4,'ml_m');
    h.box(-3,3,0,5,-3,3,'base');h.box(-2,2,0,1,4,4,'dark');h.box(-3,3,4,4,4,4,'dark');for(const s of[-1,1]){h.put(s*2,3,4,'ml_m');h.put(s,3,4,M)}h.box(-1,1,1,1,5,5,M);
    for(const s of[-1,1]){h.box(s*4,s*4,4,5,-1,0,'ivoryD');h.box(s*5,s*5,5,7,-1,0,'ivory');h.box(s*6,s*6,7,10,0,1,'ivory');h.put(s*5,11,1,'ivory');h.put(s*5,12,2,'ivoryD')}
    for(let x=-2;x<=2;x++)for(let z=-3;z<=1;z++){const hh=1+Math.round(hsh(x,z,4)*4);h.box(x,x,6,5+hh,z,z,(q,y)=>y>7?'ml_m':M)}
    for(const[p,s]of[[lL,1],[lR,-1]]){const x0=s>0?1:-4,x1=s>0?4:-1;p.box(x0,x1,-6,0,-2,2,'base');p.box(x0,x1,-10,-7,-1,2,'dark');p.box(x0,x1,-12,-11,-2,4,'black')}
    for(const p of[aL,aR]){p.box(-2,2,-3,2,-2,2,'dark');p.box(-2,1,-8,-4,-2,1,'base');p.box(-2,2,-13,-9,-2,2,'base');riss(p,3);p.box(-2,2,-15,-14,-1,2,M);for(const x of[-2,0,2])p.put(x,-16,2,'ml_m')}
    const kL=lL.teil((x,y)=>y<-6),kR=lR.teil((x,y)=>y<-6),r=mensch({hy:12,hd:[0,23,1],sh:[9,21,0],el:-6,wr:-13,tip:[0,-3,2]});r.K.push(['thL','hip',2.5,12,0],['knL','thL',2.5,5.5,0],['thR','hip',-2.5,12,0],['knR','thR',-2.5,5.5,0],['top','hed',0,32,0]);
    return{vs:.098,...r,T:[['chs',b],['hed',h,0,23,1],...arme(aL,aR,9,21,0,-6),['thL',lL,0,12,0],['knL',kL,0,12,0],['thR',lR,0,12,0],['knR',kR,0,12,0]]}},
  meer(){const A='a',M='m_m',b=vp(),w=vp(),h=vp(),aL=vp(),aR=vp(),st=vp();
    for(let y=0;y<=11;y++){const r=2.2+Math.sin(y*.62+.6)*1.4+(y<2?2.4:0)+(y>8?.6:0);for(let a=0;a<44;a++){const an=a/44*6.283,x=Math.round(Math.sin(an)*r),z=Math.round(Math.cos(an)*r),q=((a+y*4)%15)<5;w.put(x,y,z,q?0xdff6ff:hsh(x,y,z)<.5?0x2fa8d8:0x48c0ea)}}
    b.box(-3,3,11,13,-2,2,A);b.box(-3,3,14,16,-2,2,'base');b.box(-4,4,17,20,-2,2,'base');for(let y=14;y<=19;y+=2)for(let x=-3;x<=3;x+=2)b.paint(x+(y>>1&1),y,2,'light');b.box(-6,6,20,21,-3,2,A,x=>Math.abs(x)>=3);b.box(-1,1,18,19,3,3,A);for(let y=9;y<=19;y++)b.box(0,0,y,y,-4-Math.round(Math.sin((y-9)/10*3.1)*2),-3,'dark');
    h.box(-2,2,0,4,-2,2,'base');h.put(0,2,3,'light');h.box(-2,2,-5,1,3,3,(x,y)=>y<-1&&((x+y)&1)?'tealD':'dark',(x,y)=>Math.abs(x)<=2-(y<-2?1:0)&&!(y===1&&x===0));for(let z=-4;z<=1;z++)h.box(0,0,5,7+Math.round((1-Math.abs(z+1)/4)*3),z,z,(x,y)=>y%2?'tealD':'dark');for(const s of[-1,1]){h.box(s*3,s*3,1,5,-1,-1,'dark');h.box(s*4,s*4,2,6,-2,-2,'tealD')}
    h.box(-3,3,4,4,-3,3,A,(x,y,z)=>Math.abs(x)===3||Math.abs(z)===3);for(const x of[-2,0,2])h.put(x,5,3,A);h.put(-1,2,3,M);h.put(1,2,3,M);
    for(const p of[aL,aR]){p.box(-1,1,-3,1,-1,1,A);p.box(-1,1,-8,-4,-1,1,'base');p.box(-2,-2,-7,-5,-1,0,'dark');p.box(-1,1,-10,-9,-1,1,'light')}
    st.box(0,0,-14,10,0,0,A);st.box(-3,3,10,10,0,0,A);for(const x of[-3,0,3]){st.box(x,x,11,14+(x?0:2),0,0,A);st.box(x,x,15+(x?0:2),16+(x?0:2),0,0,M)}st.box(-1,1,9,11,-1,1,M,(x,y,z)=>z!==0);
    const r=mensch({hy:11,hd:[0,21,0],sh:[6,19,0],el:-4,wr:-9,tip:[0,18,2]});r.K.push(['sw','hip',0,0,0]);return{vs:.092,...r,T:[['sw',w],['chs',b],['hed',h,0,21,0],...arme(aL,aR,6,19,0,-4),['wrR',st,-6,10,2]]}},
  golem(){const A='a',M='m_m',b=vp(),h=vp(),lL=vp(),lR=vp(),aL=vp(),aR=vp();
    const rough=(p,s)=>{const has=new Set(p.m.keys());p.carve((x,y,z)=>{let n=0;for(let q=0;q<18;q+=3)if(!has.has(p.key(x+VNB[q],y+VNB[q+1],z+VNB[q+2])))n++;return n>=3||(n===2&&hsh(x+s,y,z)<.22)})};
    b.box(-5,5,9,12,-3,3,'dark');b.box(-6,6,12,16,-4,4,'base');b.box(-8,8,16,23,-5,5,'base');b.box(-6,6,24,24,-4,3,'base');rough(b,1);
    for(const v of b.m.values())if(v.k==='base'&&v.y>=22&&rausch(v.x,v.y,v.z,3)>.46)v.k=hsh(v.x,v.y,v.z)<.5?A:'mossL';else if(v.k==='base'&&hsh(v.x>>1,v.y>>1,v.z>>1)<.12)v.k='dark';
    for(const[x,y]of[[0,21],[-1,20],[1,20],[-2,19],[2,19],[-1,18],[1,18],[0,17],[0,19]])b.paint(x,y,5,x===0&&y===19?'ml_m':M);
    h.box(-3,3,0,5,0,6,'base');h.box(-3,3,4,4,7,7,'dark');h.box(-2,2,0,1,7,7,'dark');h.box(-3,3,6,6,0,5,A,(x,y,z)=>hsh(x,z,2)<.6);for(const s of[-1,1]){h.put(s*2,3,7,M);h.put(s,3,7,'ml_m')}
    for(const p of[lL,lR]){p.box(-2,2,-5,1,-3,2,'base');p.box(-3,3,-10,-6,-3,4,'dark');rough(p,3)}
    for(const p of[aL,aR]){p.box(-3,3,-3,3,-3,3,'base');p.box(-2,2,-9,-4,-2,2,'dark');p.box(-4,4,-17,-10,-4,4,'base');rough(p,5);for(const v of p.m.values())if(v.y>=2)v.k=hsh(v.x,v.z,1)<.6?A:'mossL';for(let y=-15;y<=-12;y++)p.paint(0,y,4,M);p.paint(-1,-12,4,M);p.paint(1,-14,4,M)}
    const kL=lL.teil((x,y)=>y<-5),kR=lR.teil((x,y)=>y<-5),r=mensch({hy:10,hd:[0,21,3],sh:[12,21,0],el:-9,wr:-16,tip:[0,-3,3]});r.K.push(['thL','hip',4,10,0],['knL','thL',4,5,0],['thR','hip',-4,10,0],['knR','thR',-4,5,0]);
    return{vs:.163,...r,T:[['chs',b],['hed',h,0,21,3],...arme(aL,aR,12,21,0,-9),['thL',lL,4,10,0],['knL',kL,4,10,0],['thR',lR,-4,10,0],['knR',kR,-4,10,0]]}},
  drache(){const A='a',b=vp(),K=[['body',null,0,10,0]],T=[];
    for(let z=-9;z<=8;z++){const r=4.6-Math.abs(z-1)*.22;for(let x=-5;x<=5;x++)for(let y=0;y<=10;y++){if(Math.hypot(x,(y-5)*.95)>r)continue;b.put(x,y,z,y<=2?((z&1)?A:'ad'):'base')}if(z%2===0)b.box(0,0,Math.round(5+r),Math.round(6.4+r),z,z,'dark')}
    T.push(['body',b,0,5,0]);let pa='body',y=12,z=8;for(let i=1;i<=5;i++){const n=vp(),r=2.8-i*.2;for(let q=-1;q<=3;q++)for(let x=-3;x<=3;x++)for(let v=-3;v<=3;v++)if(Math.hypot(x,v)<=r)n.put(x,v,q,v<=-1.6?A:'base');n.put(0,Math.round(r)+1,1,'dark');K.push(['n'+i,pa,0,y,z]);T.push(['n'+i,n,0,y,z]);pa='n'+i;y+=[1,2,2,1,1][i-1];z+=[2,2,1,2,2][i-1]}
    const h=vp(),j=vp();h.box(-3,3,0,4,0,5,'base');h.box(-2,2,0,2,6,11,'base');h.box(-2,2,3,3,6,7,'dark');h.put(-1,3,11,'black');h.put(1,3,11,'black');for(const s of[-1,1]){h.box(s*2,s*2,5,6,-1,1,'ivoryD');h.box(s*3,s*3,6,7,-4,-1,'ivory');h.box(s*3,s*3,8,8,-6,-4,'ivory');h.box(s*4,s*4,1,3,-2,1,'dark');h.put(s*3,3,6,'ml_m');h.box(s*2,s*2,-1,-1,7,11,'ivory',(x,y,z)=>z%2);h.box(s*3,s*3,4,4,3,6,'dark')}h.box(0,0,5,6,1,4,'dark',(x,y,z)=>z%2===1);
    j.box(-2,2,-1,0,0,9,(x,y)=>y===0?'lip':A);K.push(['head','n5',0,y,z],['jaw','head',0,y-1,z+2],['tip','head',0,y,z+13]);T.push(['head',h,0,y,z],['jaw',j,0,y-1,z+2]);
    pa='body';y=11;z=-8;for(let i=1;i<=8;i++){const n=vp(),r=3-i*.32;for(let q=-3;q<=1;q++)for(let x=-3;x<=3;x++)for(let v=-3;v<=3;v++)if(Math.hypot(x,v)<=Math.max(.8,r))n.put(x,v,q,v<=-r*.6?A:'base');n.put(0,Math.round(Math.max(.8,r))+1,-1,'dark');if(i===8)n.box(-2,2,0,0,-6,-3,'dark',(x,yy,q)=>Math.abs(x)<=6+q);K.push(['t'+i,pa,0,y,z]);T.push(['t'+i,n,0,y,z]);pa='t'+i;y-=i<4?1:.5;z-=3}
    for(const s of[1,-1]){const S=s>0?'L':'R',w1=vp(),w2=vp();for(let x=0;x<=12;x++){w1.box(s*x,s*x,0,1,3,4,'dark');for(let q=-9+Math.round(Math.abs(6-x)*.4);q<=2;q++)w1.put(s*x,0,q,x%6===0?'dark':'wing')}
      for(let x=0;x<=17;x++){w2.box(s*x,s*x,0,x>10?0:1,3-Math.round(x*.35),4-Math.round(x*.35),'dark');const zb=-9+Math.round(x*.35)+Math.round(Math.abs(((x+3)%6)-3)*.8);for(let q=zb;q<=2-Math.round(x*.35);q++)w2.put(s*x,0,q,x%6===0&&x?'dark':'wing')}w2.put(s*18,0,-3,'ivory');
      K.push(['w'+S+'0','body',s*3,14,4],['w'+S+'1','w'+S+'0',s*15,14,4]);T.push(['w'+S+'0',w1,s*3,14,2],['w'+S+'1',w2,s*15,14,2]);
      for(const[v,zz]of[['f',5],['h',-6]]){const l=vp(),k=vp(),pw=vp();l.box(-1,1,-4,2,-2,1,'base');k.box(-1,1,-7,-5,-1,1,'dark');pw.box(-2,2,-9,-8,-2,2,'base');for(const x of[-2,0,2])pw.box(x,x,-9,-9,3,4,'ivory');const q=v+S;K.push([q+'0','body',s*4,9,zz],[q+'1',q+'0',s*4,5,zz],[q+'2',q+'1',s*4,2,zz]);T.push([q+'0',l,s*4,9,zz],[q+'1',k,s*4,9,zz],[q+'2',pw,s*4,9,zz])}}
    return{vs:.168,K,T}},
  /* Superhelden: eigener Anzug, Maske, Umhang oder Rüstung */
  komet(){return anzug({cape:1,stern:1,visier:1})},
  voltara(){return anzug({haar:1,blitz:1})},
  titanus(){const A='a',M='m_m',b=vp(),h=vp(),lL=vp(),lR=vp(),aL=vp(),aR=vp();
    b.box(-3,3,11,13,-2,2,A);b.box(-5,5,14,16,-3,3,'base');b.box(-6,6,17,21,-4,3,'base',(x,y,z)=>!(Math.abs(x)===6&&y===21));b.box(-2,2,17,20,4,4,A);b.box(-1,1,18,19,5,5,'ml_m');b.box(-5,5,22,22,-3,2,'light');b.box(-4,4,15,21,-6,-5,A);for(const s of[-1,1]){b.box(s*3-1,s*3+1,14,15,-6,-5,M);b.box(s*3-1,s*3+1,22,24,-6,-4,A);b.box(s*3,s*3,24,24,-5,-5,'redM')}
    h.box(-2,2,0,5,-2,2,'base');h.box(-2,2,2,3,3,3,'ml_m');h.box(-2,2,0,1,3,3,A);h.box(-1,1,6,6,-2,1,'light');for(const s of[-1,1])h.box(s*3,s*3,1,4,-1,1,A);
    for(const[p,s]of[[lL,1],[lR,-1]]){p.box(-1,1,-4,1,-1,1,A);p.box(-2,2,-10,-5,-2,2,'base');p.box(-2,2,-7,-6,3,3,'light');p.box(-2,2,-12,-11,-2,4,A)}
    for(const[p,s]of[[aL,1],[aR,-1]]){p.box(-2,2,-1,3,-3,3,'base');p.box(-2,2,3,3,-2,2,'light');p.box(-1,1,-6,-2,-1,1,A);p.box(-2,2,-13,-7,-2,2,'base');p.box(-2,2,-9,-9,-3,3,'light');p.box(-3,3,-17,-14,-3,3,A);p.box(-1,1,-16,-15,4,4,M)}
    const kL=lL.teil((x,y)=>y<-4),kR=lR.teil((x,y)=>y<-4),r=mensch({hy:12,hd:[0,22,0],sh:[9,20,0],el:-6,wr:-13,tip:[0,-3,3]});r.K.push(['thL','hip',3,12,0],['knL','thL',3,7,0],['thR','hip',-3,12,0],['knR','thR',-3,7,0]);
    return{vs:.108,...r,T:[['chs',b],['hed',h,0,22,0],...arme(aL,aR,9,20,0,-6),['thL',lL,3,12,0],['knL',kL,3,12,0],['thR',lR,-3,12,0],['knR',kR,-3,12,0]]}},
  schatten(){const A='a',M='m_m',b=vp(),h=vp(),aL=vp(),aR=vp(),st=vp(),c=vp();
    robe(b,'dark',18,{torn:1,w:6.4});b.box(-5,5,16,18,-3,2,'light',x=>Math.abs(x)>=3);for(const s of[-1,1]){b.box(s*5,s*6,18,19,-2,1,A);b.box(s*6,s*6,20,21,-1,0,A);b.put(s*7,22,0,A)}b.box(-2,2,11,11,3,3,A);b.box(-1,1,10,12,4,4,A);
    c.box(-6,6,-1,16,-6,-5,'dark',(x,y,z)=>Math.abs(x)<=3+(16-y)*.22&&z===(y<8?-6:-5)&&!(y<4&&hsh(x,y,3)<.45));
    for(let y=0;y<=7;y++){const r=y<5?3.4:3.4-(y-4)*.7;disc(h,y,r,r+.4,'base')}h.carve((x,y,z)=>Math.abs(x)<=2&&y>=0&&y<=4&&z>=1);h.box(-2,2,0,4,0,0,'void');h.box(-1,1,8,9,-2,-1,'base');h.box(-2,2,5,5,2,4,'light');h.box(-3,-3,0,4,2,3,'light');h.box(3,3,0,4,2,3,'light');for(const s of[-1,1]){h.put(s,2,1,M);h.put(s,3,1,'ml_m')}
    for(const p of[aL,aR]){p.box(-1,1,-4,0,-1,1,'base');p.box(-2,2,-8,-5,-1,2,'base',(x,y)=>!(y===-8&&x%2===0));p.box(-1,1,-10,-8,0,0,'bone');p.put(-1,-11,0,'bone');p.put(1,-11,0,'bone')}
    st.box(0,0,-14,14,0,0,(x,y)=>y%4===0?A:'woodD');st.box(-1,1,12,14,-1,1,A);for(let k=0;k<=11;k++){const y=14-Math.round((k/11)**2*7),w=k<8?2:1;for(let q=0;q<w;q++)st.put(0,y-q,1+k,A);st.put(0,y-w,1+k,M)}st.box(0,0,15,17,0,0,M);
    const u=b.teil((x,y)=>y<8),r=mensch({hy:9,hd:[0,18,0],sh:[5,16,0],el:-4,wr:-9,tip:[0,16,2]});r.K.push(['c1','chs',0,17,-5]);return{vs:.082,...r,T:[['chs',b],['skB',u],['hed',h,0,18,0],...arme(aL,aR,5,16,0,-4),['wrR',st,-5,7,2],['c1',c,0,2,0]]}}
};
/* Heldenanzug: Stiefel, Handschuhe, Gürtel und Brustzeichen in der Zierfarbe */
function anzug(o){const A='a',M='m_m',b=vp(),h=vp(),lL=vp(),lR=vp(),aL=vp(),aR=vp(),c=vp();
  b.box(-2,2,10,12,-1,1,'dark');b.box(-3,3,12,12,-2,2,A);b.box(0,0,12,12,3,3,M);b.box(-2,2,13,15,-1,1,'base');b.box(-4,4,16,19,-2,2,'base',(x,y,z)=>!(Math.abs(x)===4&&(Math.abs(z)===2||y===16)));b.box(-3,3,20,20,-1,1,'dark');
  if(o.stern)for(const[x,y]of[[0,19],[-1,18],[0,18],[1,18],[-2,18],[2,18],[0,17],[-1,16],[1,16]])b.put(x,y,3,x===0&&y===18?'ml_m':A);if(o.blitz)for(const[x,y]of[[2,19],[1,19],[0,18],[1,18],[-1,17],[0,17],[1,17],[0,16],[-1,16],[-1,15],[-2,14]])b.put(x,y,y<16?2:3,'ml_m');
  h.box(-2,2,0,4,-2,2,'skinM');h.box(-2,2,3,3,3,3,A);for(const s of[-1,1])h.put(s,3,3,'ml_m');h.box(0,0,1,1,3,3,'skinD');
  if(o.visier){h.box(-3,3,2,6,-3,2,'base',(x,y,z)=>!(z===2&&y<4)&&!(Math.abs(x)===3&&(y===6||z===-3))&&(Math.abs(x)>2||z<-1||y>4));h.box(-3,3,3,3,2,3,A,(x,y,z)=>Math.abs(x)>=2);h.box(0,0,6,8,-4,2,A,(x,y,z)=>y<9-Math.abs(z+1)*.6)}
  if(o.haar){h.box(-3,3,2,6,-3,1,'yelM',(x,y,z)=>Math.abs(x)>2||z<-1||y>4);h.box(-2,2,5,6,2,2,'yelM');h.box(-3,3,-6,3,-5,-4,(x,y)=>(x+y)&1?'yelM':'straw',(x,y)=>Math.abs(x)<=3-(y<-3?1:0));h.box(-2,2,7,7,-3,1,'straw')}
  for(const p of[lL,lR]){p.box(-1,1,-5,1,-1,1,'base');p.box(-1,1,-9,-6,-1,1,A);p.box(-1,1,-10,-10,-1,3,A);p.box(-2,2,-6,-6,-2,2,A)}
  for(const p of[aL,aR]){p.box(-1,1,-4,1,-1,1,'base');p.box(-1,1,-7,-5,-1,1,A);p.box(-1,1,-9,-8,-1,1,A);p.box(-2,2,-5,-5,-2,2,A);p.put(0,-9,2,M)}
  const kL=lL.teil((x,y)=>y<-4),kR=lR.teil((x,y)=>y<-4),r=mensch({hy:10,hd:[0,21,0],sh:[5,19,0],el:-4,wr:-8,tip:[0,-2,1]});r.K.push(['thL','hip',2,10,0],['knL','thL',2,5,0],['thR','hip',-2,10,0],['knR','thR',-2,5,0],['c1','chs',0,20,-2],['c2','c1',0,14,-3],['c3','c2',0,8,-3]);
  const T=[['chs',b],['hed',h,0,21,0],...arme(aL,aR,5,19,0,-4),['thL',lL,2,10,0],['knL',kL,2,10,0],['thR',lR,-2,10,0],['knR',kR,-2,10,0]];
  if(o.cape){c.box(-4,4,14,20,-3,-3,(x,y)=>y===20?'light':A,(x,y)=>Math.abs(x)<=3||y<19);const c2=vp(),c3=vp();c2.box(-4,4,8,13,-3,-3,A);c3.box(-5,5,2,7,-3,-3,(x,y)=>y===2?'light':A);T.push(['c1',c],['c2',c2],['c3',c3])}
  return{vs:.088,...r,T}}
function mensch(o){const[sx,sy,sz]=o.sh,[hx,hy,hz]=o.hd,t=o.tip;return{K:[['hip',null,0,o.hy,0],['spn','hip',0,o.hy+1,0],['chs','spn',0,o.hy+3,0],['nck','chs',hx,hy-.5,hz],['hed','nck',hx,hy,hz],['skB','hip',0,o.hy,0],['shL','chs',sx,sy,sz],['elL','shL',sx,sy+o.el,sz],['wrL','elL',sx,sy+o.wr,sz],['shR','chs',-sx,sy,sz],['elR','shR',-sx,sy+o.el,sz],['wrR','elR',-sx,sy+o.wr,sz],['tip','wrR',-sx+t[0],sy+o.wr+t[1],sz+t[2]]]}}
function arme(L,R_,x,y,z,el){const a=L.teil((q,v)=>v<el),b=R_.teil((q,v)=>v<el);return[['shL',L,x,y,z],['elL',a,x,y,z],['shR',R_,-x,y,z],['elR',b,-x,y,z]]}
const WGEO={};
function wesenGeo(k){if(WGEO[k])return WGEO[k];const m=MODELL[k](),L=WLOOK[k],S={base:k==='golem'?[ton(L.c1,1),ton(L.c1,.88),ton(L.c1,1.12)]:k==='feuer'||k==='drache'||BE[k].zuk?[ton(L.c1,1),ton(L.c1,.85)]:[hexZ(L.c1)],dark:ton(L.c1,.6),light:ton(L.c1,1.28),x:{fl:ton(L.c1,.72),a:hexZ(L.c2),ad:ton(L.c2,.75),m_m:hexZ(L.mc),ml_m:ton(L.mc,1.5)}},ix={};m.K.forEach((b,i)=>ix[b[0]]=i);
  const g=voxGeo(m.T.map(([b,p,x=0,y=0,z=0])=>({p,o:[x,y+.5,z],b:ix[b]})),m.vs,lackFarbe(S),'haut');g.boundingSphere=new THREE.Sphere(new V3(0,1.5,0),12);
  return WGEO[k]={g,B:m.K.map(([n,p,x,y,z])=>[n,p?ix[p]:-1,x*m.vs,(y+.5)*m.vs,z*m.vs])}}
/* Figur mit Knochen; b.<name> ist der Knochen, b.<name>.r0 seine Ruhelage */
function wesenMesh(k){const G=wesenGeo(k),m=voxMat();m.userData.u.uMc.value.copy(lin(WLOOK[k].mc));const bones=[],b={};for(const[n,p,x,y,z]of G.B){const o=new THREE.Bone();o.name=n;const q=p>=0?G.B[p]:[0,0,0,0,0];o.position.set(x-q[2],y-q[3],z-q[4]);o.r0=o.position.clone();o.w0=new V3(x,y,z);if(p>=0)bones[p].add(o);bones.push(o);b[n]=o}
  const s=new THREE.SkinnedMesh(G.g,m);s.add(bones[0]);s.updateMatrixWorld(true);s.bind(new THREE.Skeleton(bones));s.castShadow=s.receiveShadow=true;s.frustumCulled=false;s.b=b;return s}
