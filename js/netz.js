/* ========== Netz: drei Handys, ein Raum ==========
   Zwei Wege gleichzeitig. Direkt von Gerät zu Gerät (WebRTC), das ist schnell. Klappt das nicht, weil Hotel-WLAN oder
   Mobilfunk es sperren, laufen dieselben Nachrichten über öffentliche MQTT-Vermittler. Als letzter Weg dient der Vermittler von PeerJS, den
   auch Blockgas und die anderen Mehrspieler-Spiele benutzen: Er geht über den normalen Web-Anschluss 443. Verbinden, Trennen und Wiederkommen gehen von selbst.
   Nachricht = JSON-Feld [Absender, Nummer, Art, Daten…]. Alles, was hereinkommt, ist nur Zahl oder kurzer Text und wird beim Empfang geprüft. */
const NETZ=(()=>{
const VERM=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt','wss://public:public@public.cloud.shiftr.io/','peerjs'];
const EIS_=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'}];
const q=new URLSearchParams(location.search),test=q.get('mqtt');const L=test?test.split(','):VERM;
const N={an:false,nr:-1,id:'',raum:'',leute:new Map(),hoer:{},seq:0,log:[],start:0,weg:0,ab:0,auf:0,stat:''};
const enc=new TextEncoder(),dec=new TextDecoder();
N.id=(()=>{let i='';try{i=sessionStorage.getItem('ks-id')||''}catch(e){}if(!i){i=Math.random().toString(36).slice(2,10);try{sessionStorage.setItem('ks-id',i)}catch(e){}}return i})();
/* ---------- MQTT 3.1.1, nur das Nötigste ---------- */
const lenB=n=>{const o=[];do{let b=n%128;n=n/128|0;if(n)b|=128;o.push(b)}while(n);return o},str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
function paket(kopf,teile){let n=0;for(const t of teile)n+=t.length;const l=lenB(n),u=new Uint8Array(1+l.length+n);u[0]=kopf;u.set(l,1);let p=1+l.length;for(const t of teile){u.set(t,p);p+=t.length}return u}
class Verm{constructor(url,i){const z=url.match(/^(wss:\/\/)([^:@/]+):([^@/]+)@(.*)$/);this.url=z?z[1]+z[4]:url;this.auth=z?[str(z[2]),str(z[3])]:[];this.i=i;this.ok=false;this.w=1500;this.buf=new Uint8Array(0);this.los()}
  los(){if(!N.an)return;let ws;try{ws=new WebSocket(this.url,'mqtt')}catch(e){return this.neu()}this.ws=ws;ws.binaryType='arraybuffer';this.zu=setTimeout(()=>{if(!this.ok)try{ws.close()}catch(e){}},9000);
    ws.onopen=()=>ws.send(paket(0x10,[str('MQTT'),[4,this.auth.length?0xC2:2,0,40],str('ks'+N.id+this.i+Math.random().toString(36).slice(2,6)),...this.auth]));
    ws.onmessage=e=>{const a=new Uint8Array(e.data);if(this.buf.length){const b=new Uint8Array(this.buf.length+a.length);b.set(this.buf);b.set(a,this.buf.length);this.buf=b}else this.buf=a;this.lies()};
    ws.onclose=()=>{const w=this.ok;this.ok=false;this.buf=new Uint8Array(0);clearInterval(this.ping);clearTimeout(this.zu);if(this.ws===ws){if(w)this.w=1500;this.neu();zustand()}};ws.onerror=()=>{}}
  neu(){if(!N.an)return;clearTimeout(this.nt);this.nt=setTimeout(()=>this.los(),this.w);this.w=Math.min(20000,this.w*1.6)}
  lies(){for(;;){const b=this.buf;if(b.length<2)return;let n=0,m=1,p=1;for(;;){if(p>=b.length)return;const v=b[p++];n+=(v&127)*m;m*=128;if(!(v&128))break;if(p>5)return this.ws.close()}if(b.length<p+n)return;const t=b[0]>>4,d=b.subarray(p,p+n);this.buf=b.slice(p+n);
      if(t===2){if(d[1]!==0){this.ws.close();return}this.ws.send(paket(0x82,[[0,1],str(N.raum+'/#'),[0]]));this.ping=setInterval(()=>{if(this.ws.readyState===1)this.ws.send(new Uint8Array([0xC0,0]))},25000)}
      else if(t===9){this.ok=true;clearTimeout(this.zu);zustand();gruss(true)}
      else if(t===3){const l=d[0]<<8|d[1];empfang(dec.decode(d.subarray(2+l)),'m'+this.i)}}}
  pub(s){const w=this.ws;if(!this.ok||w.readyState!==1||w.bufferedAmount>250000)return false;w.send(paket(0x30,[str(N.raum+'/'+N.nr),enc.encode(s)]));return true}
  aus(){clearTimeout(this.nt);clearInterval(this.ping);const w=this.ws;this.ws=null;this.ok=false;try{w&&w.close()}catch(e){}}}
/* Vermittler von PeerJS: reicht Nachrichten an feste Kennungen weiter. Je Spieler zwei Kennungen, falls die alte nach einem Abbruch noch belegt ist */
class Stern{constructor(i){this.i=i;this.ok=false;this.w=2000;this.va=0;this.n=0;this.los()}
  name(nr,v){return N.raum.replace(/[^a-z0-9]/gi,'')+'x'+nr+'v'+v}
  los(){if(!N.an)return;let ws;try{ws=new WebSocket('wss://0.peerjs.com/peerjs?key=peerjs&id='+this.name(N.nr,this.va)+'&token='+N.id+'&version=1.5.4')}catch(e){return this.neu()}this.ws=ws;this.zu=setTimeout(()=>{if(!this.ok)try{ws.close()}catch(e){}},9000);
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.type==='OPEN'){this.ok=true;this.w=2000;clearTimeout(this.zu);this.ping=setInterval(()=>{if(ws.readyState===1)ws.send('{"type":"HEARTBEAT"}')},5000);zustand();gruss(true)}else if(m.type==='ID-TAKEN'){this.va^=1;try{ws.close()}catch(x){}}else if(m.payload&&typeof m.payload.k==='string')empfang(m.payload.k,'m'+this.i)};
    ws.onclose=()=>{this.ok=false;clearInterval(this.ping);clearTimeout(this.zu);if(this.ws===ws){this.neu();zustand()}};ws.onerror=()=>{}}
  neu(){if(!N.an)return;clearTimeout(this.nt);this.nt=setTimeout(()=>this.los(),this.w);this.w=Math.min(20000,this.w*1.5)}
  pub(s){const w=this.ws;if(!this.ok||w.readyState!==1||w.bufferedAmount>100000)return false;for(let nr=0;nr<SPIELER.length;nr++)if(nr!==N.nr)for(const v of this.wo&&this.wo[nr]!==undefined?[this.wo[nr]]:[0,1])w.send(JSON.stringify({type:'CANDIDATE',dst:this.name(nr,v),payload:{k:s}}));return true}
  aus(){clearTimeout(this.nt);clearInterval(this.ping);const w=this.ws;this.ws=null;this.ok=false;try{w&&w.close()}catch(e){}}}
let V=[];
/* ---------- Mitspieler und direkte Leitung ---------- */
function mit(nr,id){let p=N.leute.get(nr);if(p&&p.id!==id){trenne(p);p=null}if(!p){p={nr,id,seit:performance.now(),zu:performance.now(),ges:new Set(),reihe:[],m:new Set(),pc:null,r:null,u:null,neu:true,ping:0};N.leute.set(nr,p);ruf('da',p);if(N.nr<nr)setTimeout(()=>waehle(p),400)}return p}
function trenne(p){if(p.pc){try{p.pc.close()}catch(e){}}p.pc=p.r=p.u=null}
function rtc(p){trenne(p);if(typeof RTCPeerConnection==='undefined')return null;const c=p.pc=new RTCPeerConnection({iceServers:EIS_});c.onicecandidate=e=>{if(e.candidate&&p.pc===c)signal(p,{c:e.candidate.toJSON()})};c.onconnectionstatechange=()=>{if(p.pc!==c)return;if(c.connectionState==='failed'||c.connectionState==='closed'){p.r=p.u=null;if(N.nr<p.nr){clearTimeout(p.wt);p.wt=setTimeout(()=>N.leute.get(p.nr)===p&&!p.r&&waehle(p),12000)}}zustand()};c.ondatachannel=e=>kanal(p,e.channel);p.eis=[];return c}
function kanal(p,k){k.onopen=()=>{if(k.label==='u')p.u=k;else p.r=k;zustand()};k.onclose=()=>{if(p.u===k)p.u=null;if(p.r===k)p.r=null;zustand()};k.onmessage=e=>typeof e.data==='string'&&empfang(e.data,'d')}
async function waehle(p){if(N.nr>=p.nr)return;try{const c=rtc(p);if(!c)return;kanal(p,c.createDataChannel('r'));kanal(p,c.createDataChannel('u',{ordered:false,maxRetransmits:0}));await c.setLocalDescription(await c.createOffer());signal(p,{s:{type:'offer',sdp:c.localDescription.sdp}});clearTimeout(p.wt);p.wt=setTimeout(()=>{if(N.leute.get(p.nr)===p&&!p.r)waehle(p)},16000)}catch(e){}}
const signal=(p,d)=>sende('sig',[p.nr,p.id,d],{m:1});
async function aufSignal(p,a){if(a[0]!==N.nr||a[1]!==N.id||!a[2])return;const d=a[2];try{if(d.s&&d.s.type==='offer'){const c=rtc(p);if(!c)return;await c.setRemoteDescription(d.s);for(const e of p.eis)await c.addIceCandidate(e);p.eis=[];await c.setLocalDescription(await c.createAnswer());signal(p,{s:{type:'answer',sdp:c.localDescription.sdp}})}
    else if(d.s&&p.pc){await p.pc.setRemoteDescription(d.s);for(const e of p.eis)await p.pc.addIceCandidate(e);p.eis=[]}else if(d.c){if(p.pc&&p.pc.remoteDescription)await p.pc.addIceCandidate(d.c);else(p.eis||(p.eis=[])).push(d.c)}}catch(e){}}
/* ---------- Senden: direkt, wo es geht, sonst über den ersten Vermittler, auf dem uns alle hören ----------
   o.u = darf verloren gehen, o.an = nur an diesen Spieler, o.m = immer über Vermittler */
function sende(art,daten,o={}){if(!N.an||N.nr<0)return;const s=JSON.stringify([N.nr,N.id,++N.seq,art,...daten]);N.ab+=s.length;let fehlt=null;
  if(!o.m)for(const p of N.leute.values()){if(o.an!==undefined&&p.nr!==o.an)continue;const k=o.u&&s.length<15000?p.u||p.r:p.r;if(k&&k.readyState==='open'&&(!o.u||k.bufferedAmount<64000)){try{k.send(s);continue}catch(e){}}(fehlt||(fehlt=[])).push(p)}else fehlt=[...N.leute.values()];
  if(art==='hi'||o.m&&!fehlt.length){for(const v of V)v.pub(s);return}
  if(!fehlt)return;if(o.u&&!o.m&&++N.weg%2&&art==='m')return;/* über Vermittler halb so oft */
  let offen=fehlt.slice();for(const v of V){if(!offen.length)break;const da=offen.filter(p=>p.m.has(v.i));if(!da.length)continue;if(v.pub(s))offen=offen.filter(p=>!p.m.has(v.i))}
  if(offen.length&&!o.u)for(const v of V)v.pub(s)}
function empfang(s,weg){if(s.length>400000)return;let a;try{a=JSON.parse(s)}catch(e){return}if(!Array.isArray(a))return;const[nr,id,n,art]=a;if(!(nr>=0&&nr<SPIELER.length&&Number.isInteger(nr))||typeof id!=='string'||id.length>16||typeof art!=='string')return;if(id===N.id)return;N.auf+=s.length;
  if(nr===N.nr){/* derselbe Name auf zwei Geräten: das ältere bleibt */if(art==='hi'&&+a[4]<N.start){ruf('doppelt',nr)}else if(art==='hi'&&performance.now()-(N.gz||0)>1500){N.gz=performance.now();gruss(true)}return}
  if(art==='tsch'){const p=N.leute.get(nr);if(p&&p.id===id){trenne(p);N.leute.delete(nr);ruf('fort',p);zustand()}return}
  const p=mit(nr,id);p.zu=performance.now();if(weg[0]==='m')p.m.add(+weg[1]);if(p.ges.has(n))return;p.ges.add(n);p.reihe.push(n);if(p.reihe.length>600)p.ges.delete(p.reihe.shift());
  if(art==='sig')return void aufSignal(p,a.slice(4));if(art==='hi'){ruf('hi',p,a.slice(5));return}ruf(art,p,a.slice(4))}
const ruf=(k,...a)=>{const f=N.hoer[k];if(f)try{f(...a)}catch(e){if(N.log.length<40)N.log.push(k+': '+e.message);console.warn('Netz',k,e)}};
function gruss(jetzt){if(!N.an)return;sende('hi',[N.start,...(N.info?N.info():[])],{m:1})}
function zustand(){let d=0;for(const p of N.leute.values())if(p.r)d++;const v=V.filter(v=>v.ok).length,s=!N.an?'aus':!v&&!d?'sucht':N.leute.size?d===N.leute.size?'direkt':'vermittelt':'wartet';if(s!==N.stat){N.stat=s;ruf('stat',s)}}
let takt=0;
N.start_=(nr,raum)=>{N.stop();N.an=true;N.nr=nr;N.raum='kronensplitter/'+raum.replace(/[^a-z0-9-]/gi,'').slice(0,40);N.start=Date.now();V=L.map((u,i)=>u==='peerjs'?new Stern(i):new Verm(u,i));takt=setInterval(()=>{gruss();const n=performance.now();for(const p of[...N.leute.values()])if(n-p.zu>24000){trenne(p);N.leute.delete(p.nr);ruf('fort',p)}zustand()},2500);zustand()};
N.stop=()=>{if(N.an){try{sende('tsch',[],{m:1});for(const p of N.leute.values())if(p.r)p.r.send(JSON.stringify([N.nr,N.id,++N.seq,'tsch']))}catch(e){}}N.an=false;clearInterval(takt);for(const v of V)v.aus();V=[];for(const p of N.leute.values())trenne(p);N.leute.clear();zustand()};
N.sende=sende;N.gruss=gruss;N.verm=()=>V;N.direkt=()=>[...N.leute.values()].filter(p=>p.r).length;
addEventListener('pagehide',()=>{if(N.an)N.stop()});addEventListener('pageshow',e=>{if(e.persisted&&N.nr>=0&&!N.an)location.reload()});
return N})();
