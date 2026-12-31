/* ========== Grundlagen: Mathe, Renderer, Shader-Werkzeug, gebackene Texturen ========== */
const $=id=>document.getElementById(id);
const CT0={team:-1,by:null};let CT=CT0;      // Kontext: welcher Orden und wer gerade zaubert
const V3=THREE.Vector3,TAU=Math.PI*2;
const R=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const wrap=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
function srand(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const lin=h=>new THREE.Color(h);            // sRGB-Hex -> lineare Farbe

const cv=$('cv');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.info.autoReset=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.25,1400);
scene.fog=new THREE.FogExp2(0xffffff,.0035);

/* Gemeinsame Uniforms für alle Materialien */
const U={uTime:{value:0},uSunV:{value:new V3(0,1,0)},uSunW:{value:new V3(0,1,0)},uFogSun:{value:new THREE.Color()},
  tNoise:{value:null},tH:{value:null},tMask:{value:null},tMarks:{value:null},tScorch:{value:null},uPlV:{value:new V3(0,0,-1)},uWind:{value:new THREE.Vector2(.8,.6)},uHaus:{value:new THREE.Color(.55,.035,.022)}};

/* Dunst: streut Sonnenlicht in Blickrichtung zur Sonne */
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFogV;\n#endif';
THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogV=mvPosition.xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogDensity;varying vec3 vFogV;uniform vec3 uSunV;uniform vec3 uFogSun;\n#endif';
THREE.ShaderChunk.fog_fragment=`#ifdef USE_FOG
{float fd=length(vFogV);float fa=1.-exp(-pow(fd*fogDensity,1.35));float fs=pow(max(dot(vFogV/fd,uSunV),0.),5.);
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+uFogSun*fs,fa);}
#endif`;
function patch(m,key,fn){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,m.userData.u||{});fn&&fn(s)};m.customProgramCacheKey=()=>key;return m}
const rep=(src,pairs)=>{for(const[a,b]of pairs){if(!src.includes(a))throw new Error('Shader-Stelle fehlt: '+a);src=src.replace(a,b)}return src};

/* ---------- Texturen auf der GPU backen ---------- */
const GN=`
float h21(vec2 p){p=fract(p*vec2(.1031,.1130)+.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.31+p.y*3.17);}
vec2 h22(vec2 p){return vec2(h21(p),h21(p+vec2(37.7,91.3)));}
float vn(vec2 p,float per){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);i=mod(i,per);vec2 j=mod(i+1.,per);
 return mix(mix(h21(i),h21(vec2(j.x,i.y)),f.x),mix(h21(vec2(i.x,j.y)),h21(j),f.x),f.y);}
float vn2(vec2 p,vec2 per){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);i=mod(i,per);vec2 j=mod(i+1.,per);
 return mix(mix(h21(i),h21(vec2(j.x,i.y)),f.x),mix(h21(vec2(i.x,j.y)),h21(j),f.x),f.y);}
float fbm(vec2 p,float per){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p,per);p=p*2.+7.;per*=2.;a*=.5;}return s;}
vec3 wor(vec2 p,float per){vec2 i=floor(p),f=p-i;float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,per),o=h22(c);
 float d=length(g+o-f);if(d<a){b=a;a=d;id=h21(c+5.5);}else if(d<b)b=d;}return vec3(a,b,id);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
`;
const fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsScene=new THREE.Scene();
const fsGeo=new THREE.BufferGeometry();fsGeo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));fsGeo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
const fsMesh=new THREE.Mesh(fsGeo);fsMesh.frustumCulled=false;fsScene.add(fsMesh);
const FSV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
function fsMat(frag,u,o={}){return new THREE.ShaderMaterial({vertexShader:FSV,fragmentShader:'varying vec2 vUv;\n'+frag,uniforms:u||{},depthTest:false,depthWrite:false,...o})}
function fsDraw(mat,rt){fsMesh.material=mat;renderer.setRenderTarget(rt);renderer.render(fsScene,fsCam)}
const ANI=Math.min(6,renderer.capabilities.getMaxAnisotropy());
function bakeRT(w,h,mips=true){const rt=new THREE.WebGLRenderTarget(w,h,{depthBuffer:false,generateMipmaps:mips,minFilter:mips?THREE.LinearMipmapLinearFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping});rt.texture.anisotropy=ANI;return rt}
function bake(size,main){const rt=bakeRT(size,size),m=fsMat(GN+main);fsDraw(m,rt);m.dispose();return rt.texture}
const TEX={};
function bakeTextures(){
  TEX.noise=bake(512,`void main(){vec2 u=vUv;float a=fbm(u*4.,4.),b=fbm(u*16.+3.,16.),c=wor(u*10.,10.).x,d=fbm(u*64.,64.);
   gl_FragColor=vec4(clamp((a-.5)*2.+.5,0.,1.),clamp((b-.5)*2.+.5,0.,1.),c,clamp((d-.5)*2.+.5,0.,1.));}`);
  U.tNoise.value=TEX.noise;renderer.setRenderTarget(null);
}
