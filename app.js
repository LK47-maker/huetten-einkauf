const $=i=>document.getElementById(i);

// ---------- Daten: hier Lebensmittel und Mengen anpassen ----------
// [id, Name, Menge je Person und Mahlzeit/Tag, Einheit]
const G=[
{t:"🥐 Frühstück",m:"fr",shared:1,i:[["broetchen","Brötchen",1,"St"],["brot","Brot",50,"g"],["toast","Toast",.5,"Sch"]]},
{t:"🧀 Aufschnitt & Käse",m:"fr",shared:1,i:[["salami","Salami",20,"g"],["koch","Kochschinken",20,"g"],["roh","Rohschinken",10,"g"],["kaese","Schnittkäse",30,"g"],["frisch","Frischkäse",15,"g"]]},
{t:"🍯 Aufs Brot & dazu",m:"fr",i:[["butter","Butter",15,"g"],["marm","Marmelade",15,"g"],["nutella","Nutella",15,"g"],["honig","Honig",8,"g"],["muesli","Müsli",30,"g"],["joghurt","Joghurt",80,"g"],["milch","Milch",150,"ml"],["eier","Eier",1,"St"],["obst","Obst",1,"St"]]},
{t:"🫕 Raclette – Käse & Basis",m:"ra",i:[["rkaese","Raclettekäse",200,"g"],["kart","Kartoffeln",250,"g"],["bagu","Baguette",.25,"St"],["sossen","Soßen",50,"ml"]]},
{t:"🥩 Raclette – Fleisch",m:"ra",shared:1,i:[["rind","Rind",70,"g"],["schwein","Schwein",60,"g"],["huhn","Hähnchen/Pute",60,"g"],["speck","Speck",30,"g"]]},
{t:"🫑 Raclette – Gemüse & Co",m:"ra",shared:1,i:[["tom","Tomaten",50,"g"],["zwie","Zwiebeln",30,"g"],["papr","Paprika",60,"g"],["mais","Mais",40,"g"],["champ","Champignons",50,"g"],["zucc","Zucchini",40,"g"],["brok","Brokkoli",40,"g"],["anan","Ananas",30,"g"],["gurke","Gewürzgurken",30,"g"],["silber","Silberzwiebeln",15,"g"],["oliv","Oliven",15,"g"]]},
{t:"🌭 Hot Dogs",m:"hd",i:[["hdw","Hotdog-Würstchen",2.5,"St"],["hdb","Hotdog-Brötchen",2.5,"St"],["ketch","Ketchup",30,"ml"],["senf","Senf",10,"ml"],["remo","Remoulade/Mayo",25,"ml"],["roest","Röstzwiebeln",20,"g"],["dgurke","Gurkenscheiben",35,"g"],["ksosse","Käsesoße",20,"ml"]]},
{t:"🌭 Bratwurst-Essen",m:"bw",i:[["brat","Bratwürstchen",2,"St"],["bbr","Brötchen zur Wurst",2,"St"],["ksal","Kartoffelsalat",200,"g"]]},
{t:"🍝 Nudel-Essen",m:"nu",i:[["nud","Nudeln",125,"g"],["tsosse","Tomatensoße",150,"ml"],["hack","Hackfleisch",100,"g"],["parm","Parmesan",15,"g"],["salat","Salat",.25,"Kopf"]]},
{t:"🥤 Getränke (pro Tag)",m:"d",i:[["wasser","Wasser",1500,"ml"],["soft","Softdrinks",500,"ml"],["saft","Saft",200,"ml"],["kaffee","Kaffee",15,"g"],["tee","Tee",1,"Beutel"],["bier","Bier (0,5 l)",2,"Fl"],["wein","Wein",200,"ml"]]},
{t:"🍫 Snacks (pro Tag)",m:"d",i:[["chips","Chips",40,"g"],["schoko","Schokolade",30,"g"]]}];
// Planung: [Beschriftung, Startwert]
const M={n:["Personen",6],d:["Tage",4],fr:["Frühstücke",4],ra:["Raclette-Abende",1],hd:["Hot-Dog-Essen",1],bw:["Bratwurst-Essen",1],nu:["Nudel-Essen",1]};

// ---------- Speicherstand (nur auf diesem Gerät) ----------
const KEY="huette-v1";let S={plan:{},ppl:[],me:0,done:{}};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
for(const k in M)if(S.plan[k]==null)S.plan[k]=M[k][1];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
function fit(){while(S.ppl.length<S.plan.n)S.ppl.push({name:"",p:{},note:""});if(S.me>=S.plan.n)S.me=0}
const act=()=>S.ppl.slice(0,S.plan.n);
const nm=(p,i)=>p.name||"Person "+(i+1);
const w=(p,id)=>({2:1,1:.5,0:0})[p.p[id]??2];
function el(tag,txt,cls){const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e}

// ---------- 1 · Auswahl ----------
function drawA(){fit();const h=$("who");h.replaceChildren();act().forEach((p,i)=>{const b=el("button",nm(p,i),i==S.me?"on":"");b.onclick=()=>{S.me=i;save();drawA()};h.append(b)});
const me=S.ppl[S.me];$("name").value=me.name;$("note").value=me.note;$("out").hidden=true;
const c=$("prefs");c.replaceChildren();for(const g of G){c.append(el("h2",g.t));for(const[id,n]of g.i){const r=el("div",null,"it"),v=me.p[id]??2,b=el("button",["❌ gar nicht","🤏 nicht so","✅ esse ich"][v],"st s"+v);
b.onclick=()=>{const nx=((me.p[id]??2)+2)%3;me.p[id]=nx;save();b.textContent=["❌ gar nicht","🤏 nicht so","✅ esse ich"][nx];b.className="st s"+nx};r.append(el("span",n),b);c.append(r)}}}

// ---------- 2 · Einkaufsliste ----------
function calc(){const P=act();return G.map(g=>{const times=g.m=="d"?S.plan.d:S.plan[g.m];
return{t:g.t,times,rows:g.i.map(([id,n,a,u])=>{let q=0;for(const p of P){
if(g.shared){
// Gruppe teilt sich eine Portion: wer etwas nicht mag, isst mehr vom Rest
const sw=g.i.reduce((s,x)=>s+w(p,x[0]),0)/g.i.length;
if(sw>0)q+=a*w(p,id)/Math.max(sw,.5)}
else q+=a*w(p,id)}
const no=P.map((p,i)=>(p.p[id]===0?nm(p,i):null)).filter(Boolean),so=P.map((p,i)=>(p.p[id]===1?nm(p,i):null)).filter(Boolean);
return{id,n,q:q*times,u,no,so}})}})}
const de=n=>n.toLocaleString("de-DE",{maximumFractionDigits:1});
function fmt(q,u){if(u=="g")return q>=1000?de(Math.ceil(q/100)/10)+" kg":Math.ceil(q/50)*50+" g";
if(u=="ml")return q>=1000?de(Math.ceil(q/100)/10)+" l":Math.ceil(q/50)*50+" ml";
return Math.ceil(q-1e-9)+" "+({St:"Stück",Sch:"Scheiben",Fl:"Flaschen",Kopf:"Kopf",Beutel:"Beutel"})[u]}
function drawB(){fit();const c=$("list");c.replaceChildren();const P=act();
const filled=P.filter(p=>Object.keys(p.p).length).length;$("sum").textContent=`${S.plan.n} Personen, ${S.plan.d} Tage · ${filled} haben schon etwas markiert.`;
for(const g of calc()){const rows=g.rows.filter(r=>r.q>0);if(!rows.length)continue;c.append(el("h2",g.t));
for(const r of rows){const d=el("label",null,"it"+(S.done[r.id]?" done":"")),l=el("div",null,"st2"),x=el("input"),t=el("span",r.n);x.type="checkbox";x.checked=!!S.done[r.id];
x.onchange=()=>{S.done[r.id]=x.checked;save();d.classList.toggle("done",x.checked)};
const info=[r.no.length?"❌ "+r.no.join(", "):"",r.so.length?"🤏 "+r.so.join(", "):""].filter(Boolean).join(" · ");
if(info)t.append(el("small",info,"sm"));l.append(x,t);d.append(l,el("span",fmt(r.q,r.u),"q"));c.append(d)}}
const notes=P.map((p,i)=>p.note?nm(p,i)+": "+p.note:null).filter(Boolean);
if(notes.length){c.append(el("h2","❗ Allergien / Wünsche"));notes.forEach(n=>c.append(el("p",n)))}}

// ---------- 3 · Planung ----------
function drawC(){const c=$("plan");c.replaceChildren();for(const k in M){const r=el("div",null,"it"),x=el("input");x.type="number";x.min=k=="n"?1:0;x.max=k=="n"?12:14;x.value=S.plan[k];
x.onchange=()=>{let v=Math.round(+x.value)||0;S.plan[k]=Math.max(+x.min,Math.min(+x.max,v));x.value=S.plan[k];fit();save()};r.append(el("span",M[k][0]),x);c.append(r)}}

// ---------- Bedienung ----------
function tab(t){for(const k of"ABC"){$(k).hidden=k!=t;$("t"+k).className=k==t?"on":""}({A:drawA,B:drawB,C:drawC})[t]()}
for(const k of"ABC")$("t"+k).onclick=()=>tab(k);
$("name").oninput=e=>{S.ppl[S.me].name=e.target.value;save();$("who").children[S.me].textContent=nm(S.ppl[S.me],S.me)};
$("note").oninput=e=>{S.ppl[S.me].note=e.target.value;save()};

// ---------- Austausch über die Gruppe (SKI1:…:ENDE) ----------
function put(text,area){const show=()=>{area.hidden=false;area.value=text;area.select()};
try{return navigator.clipboard.writeText(text).then(()=>true,()=>{show();return false})}catch(e){show();return Promise.resolve(false)}}
$("send").onclick=async()=>{const p=S.ppl[S.me];if(!p.name.trim()){$("msg").textContent="Bitte zuerst deinen Namen eintragen.";return}
const code="SKI1:"+btoa(unescape(encodeURIComponent(JSON.stringify(p))))+":ENDE";
const ok=await put(`Essens-Antworten von ${p.name}:\n${code}`,$("out"));$("msg").textContent=ok?"Kopiert! Jetzt in die Gruppe einfügen.":"Text unten markieren und kopieren."};
$("imp").onclick=()=>{let n=0;for(const m of $("in").value.matchAll(/SKI1:([\s\S]*?):ENDE/g)){try{const o=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s/g,"")))));
if(typeof o.name!="string"||!o.name.trim())continue;const q={name:o.name.slice(0,20),p:{},note:String(o.note||"").slice(0,300)};
for(const g of G)for(const[id]of g.i)if([0,1,2].includes(o.p?.[id]))q.p[id]=o.p[id];
let i=act().findIndex(a=>a.name.trim().toLowerCase()==q.name.trim().toLowerCase());
if(i<0)i=act().findIndex(a=>!a.name&&!Object.keys(a.p).length);
if(i<0){i=S.plan.n;S.plan.n++;S.ppl.splice(i,0,q)}else S.ppl[i]=q;n++}catch(e){}}
save();drawA();$("imsg").textContent=n?n+" Antwort(en) eingelesen.":"Keine Antworten gefunden.";if(n)$("in").value=""};
$("copy").onclick=async()=>{let t="🛒 Einkaufsliste Skiurlaub\n";for(const g of calc()){const r=g.rows.filter(r=>r.q>0);if(r.length)t+="\n"+g.t+"\n"+r.map(r=>"• "+r.n+": "+fmt(r.q,r.u)).join("\n")+"\n"}
const ok=await put(t,$("out2"));$("copy").textContent=ok?"Kopiert ✓":"Unten markieren und kopieren"};
tab("A");
