// Ponte impressionista, no mesmo jardim do lago: a ponte é a faixa de uma pool e a pessoa é o preço.
// Tudo é feito de pinceladas: retângulos instanciados, virados para a câmera.
// Ponte.get(nome) devolve uma cena reaproveitada entre telas: mount(caixa), set(estado), unmount(caixa).
// estado: t (0 = mínimo, 1 = máximo; na faixa completa, -1 a 1 em volta da entrada), full, mood (0 perda, 1 ganho), vol, a e b (textos das pontas)
const Ponte=(()=>{
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),L=V(-.45,.8,.45).normalize(),lerp=(a,b,t)=>a+(b-a)*t,lim=(v,a,b)=>Math.min(b,Math.max(a,v));
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},r2=a=>(rnd()*2-1)*a,pick=a=>a[Math.floor(rnd()*a.length)];
const rgb=h=>[(h>>16)/255,(h>>8&255)/255,(h&255)/255],tint=(c,k,j=.07)=>c.map(v=>lim(v*k+r2(j),0,1.1));
const NOISE=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}`;
const GRADE=`uniform float uM;vec3 grade(vec3 c){vec3 d=c*vec3(.84,.54,.70)+vec3(.13,.02,.10);return mix(d,c,uM);}`;
const U={uT:{value:0},uM:{value:1}};
const VS=`attribute vec3 iP,iC,iD;attribute vec4 iS;uniform float uT;varying vec2 vU;varying vec3 vC;varying float vS;${NOISE}
 void main(){vec3 p=iP,c=iC;float s=iS.z,w=iS.w,len=iS.x;
  if(w>0.){p.x+=sin(uT*1.1+iP.x*.9+iP.y*.7+s)*.07*w;p.y+=sin(uT*1.4+s*6.)*.02*w;}
  if(w<0.){p.x+=sin(uT*.35+s*20.)*.16;p.y+=sin(uT*1.1+iP.x*1.4+iP.z)*.025;len*=.7+.35*sin(uT*.9+s*40.);c+=vec3(.34,.33,.24)*smoothstep(.58,.82,ns(iP.xz*vec2(.7,1.9)+vec2(uT*.12,uT*.28)));}
  vec4 m=modelViewMatrix*vec4(p,1.);vec2 d=(modelViewMatrix*vec4(iD,0.)).xy;float k=length(d);d=k>.001?d/k:vec2(1.,0.);
  float a=(h1(vec2(s,floor(uT*3.+s*7.)))-.5)*.22;d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;
  float z=length(modelMatrix[0].xyz);m.xy+=(d*position.x*len*mix(.45,1.,min(1.,k/z))+vec2(-d.y,d.x)*position.y*iS.y)*z;
  vU=uv;vC=c;vS=s*57.;gl_Position=projectionMatrix*m;}`;
const FS=`varying vec2 vU;varying vec3 vC;varying float vS;${GRADE}${NOISE}
 void main(){float b=ns(vec2(vU.x*3.+vS,vU.y*12.+vS*3.)),e=min(vU.y,1.-vU.y)*2.4,x=min(vU.x,1.-vU.x)*5.,a=smoothstep(.10,.34,min(e,x)-b*.34);if(a<.25)discard;gl_FragColor=vec4(grade(vC)*(.84+.30*b),a);}`;
const M=new T.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
const quad=new T.PlaneGeometry(1,1);
const nuvem=()=>{const P=[],C=[],D=[],S=[];return{
 add(p,c,d,l,w,wind=0){P.push(p.x,p.y,p.z);C.push(...c);D.push(d.x,d.y,d.z);S.push(l,w,rnd(),wind);return this},
 mesh(){const g=new T.InstancedBufferGeometry();g.index=quad.index;g.attributes.position=quad.attributes.position;g.attributes.uv=quad.attributes.uv;
  const at=(n,a,k)=>g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(a),k));at('iP',P,3);at('iC',C,3);at('iD',D,3);at('iS',S,4);g.instanceCount=P.length/3;const m=new T.Mesh(g,M);m.frustumCulled=false;return m}}};
const luz=n=>.66+.5*Math.max(0,n.dot(L));
const X=V(1,0,0),Y=V(0,1,0);
// formas pintadas
const bola=(q,c,r,n,cs,l,w,wind=0)=>{for(let i=0;i<n;i++){const u=V(r2(1),r2(1),r2(1)).normalize(),d=V(r2(1),r2(1),r2(1)).cross(u).normalize();q.add(V(c.x+u.x*r.x,c.y+u.y*r.y,c.z+u.z*r.z),tint(rgb(pick(cs)),luz(u)),d,l*(.7+rnd()*.6),w*(.7+rnd()*.6),wind)}};
const vara=(q,a,b,r,n,cs,l,w,wind=0)=>{const d=b.clone().sub(a),e=d.clone().normalize(),s=Math.abs(e.y)>.9?X:Y,u=s.clone().cross(e).normalize(),v=e.clone().cross(u);for(let i=0;i<n;i++){const k=rnd()*6.28,m=u.clone().multiplyScalar(Math.cos(k)).addScaledVector(v,Math.sin(k));q.add(a.clone().addScaledVector(d,rnd()).addScaledVector(m,r),tint(rgb(pick(cs)),luz(m)),e,l*(.7+rnd()*.6),w*(.7+rnd()*.6),wind)}};
const chapa=(q,x0,x1,z0,z1,y,n,cs,l,w,wind=0,d=X)=>{for(let i=0;i<n;i++){const x=lerp(x0,x1,rnd()),z=lerp(z0,z1,rnd());q.add(V(x,(y.call?y(x,z):y)+r2(.015),z),tint(rgb(pick(cs(x,z))),1),d.call?d(x,z):d,l*(.7+rnd()*.7),w*(.7+rnd()*.6),wind)}};
const fundo=(q,z,y0,y1,n,cs,l,w,dir=()=>V(1,r2(.5),0))=>{for(let i=0;i<n;i++){const x=r2(9.5),y=lerp(y0,y1,rnd());q.add(V(x,y,z+rnd()*.4),tint(rgb(pick(cs(x,y))),1,.05),dir(x,y).normalize(),l*(.6+rnd()*.8),w*(.7+rnd()*.6))}};
const liso=(g,c)=>{const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{uM:U.uM,uK:{value:V(...rgb(c))}},side:T.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 uK;${GRADE}void main(){gl_FragColor=vec4(grade(uK),1.);}`}));return m};
const parede=(c,z)=>{const m=liso(new T.PlaneGeometry(60,40),c);m.position.z=z;return m},piso=(c,y,z0,z1,x=15)=>{const m=liso(new T.PlaneGeometry(x*2,z1-z0).rotateX(-Math.PI/2),c);m.position.set(0,y-.04,(z0+z1)/2);return m};
// pessoa com sombrinha, pés na origem, 1 de altura
const pessoa=()=>{const q=nuvem();for(let i=0;i<150;i++){const k=rnd(),a=rnd()*6.28,r=lerp(.20,.065,k**.7),n=V(Math.cos(a),.2,Math.sin(a));q.add(V(Math.cos(a)*r,.03+k*.55,Math.sin(a)*r),tint(rgb(pick([0xffffff,0xe9eefb,0xc9d4f2,0xf6e6c8])),luz(n)),V(-n.x*.3,1,-n.z*.3).normalize(),.17,.055,.25)}
 bola(q,V(0,.66,0),V(.065,.07,.065),20,[0xe9b48f,0xd99a78],.07,.05);bola(q,V(0,.74,0),V(.12,.035,.12),26,[0xf0c64e,0xd9a437],.11,.04);vara(q,V(.02,.48,.06),V(.16,1.0,.08),.008,12,[0x5b3a2a],.14,.025);vara(q,V(0,.55,.05),V(.09,.64,.09),.02,8,[0xe9eefb],.1,.05);
 for(let i=0;i<110;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*.30;q.add(V(.16+Math.cos(a)*r,1.08-r*r*1.5,.08+Math.sin(a)*r),tint(rgb(pick([0xe2553d,0xf07a52,0xc93a35,0xffa07a])),.9+.2*Math.cos(a+2.4)),V(Math.cos(a),-r*2.5,Math.sin(a)).normalize(),.15,.06)}return q.mesh()};
const aguaCs=[0x2f7f96,0x4fa58c,0x74bfae,0x3b8fa8,0x9ccfc0,0x2e7a58],mapa=(t,S,out)=>t<0?-S+Math.max(t*1.9,-1)*out:t>1?S+Math.min((t-1)*1.9,1)*out:S*(2*t-1);
// inteira: ponte sem fim, para pools de faixa completa; as pontas ficam fora da tela
function monta(inteira){sd=7;const g=new T.Group(),S=inteira?8:2.05,arco=x=>(inteira?.62:.42)+(inteira?.55:.88)*(1-Math.min(1,(x/S)**2)),q=nuvem(),larg=inteira?3.4:1;
  g.add(parede(0x2f6b4c,-5),piso(0x3f8f8a,0,-5,10));
  fundo(q,-4.6,-1,7,1700,(x,y)=>y>3.4+Math.sin(x*.9)*.7?[0xcfe6b0,0xf2edb5,0xa9d7c4]:y>1.5+Math.sin(x*1.7)*.5?[0x5d9a4e,0x86b85a,0x3d7f4f,0xb6cf6a]:[0x2b6246,0x3a7a4c,0x24543f,0x5a9450],.85,.30,()=>V(r2(.5),1,0));
  for(const s of[-1,1])for(let i=0;i<34;i++){const x=s*(2.3+rnd()*3.6),z=-2.6+r2(.9),h=1.2+rnd()*1.6;for(let j=0;j<9;j++)q.add(V(x+r2(.05),4.7-h*j/8,z),tint(rgb(pick([0x7fae4c,0xa7c95d,0x5c9150,0xd3dc7a])),1),V(.05,1,0),.42,.07,1.1)}
  chapa(q,-7,7,-4.5,8,0,3300,()=>aguaCs,.62,.10,-1);
  for(let i=0;i<300*larg;i++){const x=r2(S);q.add(V(x,.015,-.1+arco(x)*1.0+r2(.18)),tint(rgb(pick([0x1f5f5e,0x2b7460,0x4f8f9c])),1),X,.4,.07,-1)}
  for(let i=0;i<16;i++){const c=V(r2(2.6),.05,i%2?1.3+rnd()*1.3:-1.4-rnd()*1.6);for(let j=0;j<16;j++){const a=rnd()*6.28,r=Math.sqrt(rnd())*.24;q.add(V(c.x+Math.cos(a)*r,.05,c.z+Math.sin(a)*r*.8),tint(rgb(pick([0x6fa650,0x8fbf63,0x4f8a4a])),1),X,.2,.07)}if(i%3!==2)bola(q,V(c.x,.13,c.z),V(.07,.06,.07),12,[0xf7b7cd,0xffffff,0xe982a8],.12,.05)}
  if(!inteira)for(const s of[-1,1]){const y=x=>.42*lim((Math.abs(x)-S+.45)/.45,0,1);for(let i=0;i<900;i++){const x=s*(S-.4+rnd()*6),z=lerp(-2.6,1.5,rnd());q.add(V(x,y(x)*Math.min(1,(1.7-z)*1.3)+rnd()*.05,z),tint(rgb(pick([0x77ad4b,0x9cc75a,0x5a9349,0xc8d672])),1),V(s*.3,1,r2(.3)).normalize(),.26,.08,.4)}
   for(let i=0;i<90;i++){const x=s*(S+.15+rnd()*3.5),z=lerp(.75,1.4,rnd());q.add(V(x,y(x)+.12+rnd()*.12,z),tint(rgb(pick([0x6a55c4,0x8f74de,0x4b46a8,0xe8a0c8])),1),V(r2(.5),1,0).normalize(),.15,.07,.6)}}
  const V1=[0x2f8f7c,0x49ad93,0x227064,0x7fcbb0];
  for(let i=0;i<620*larg;i++){const x=r2(S+.12);q.add(V(x,arco(x)-.02-rnd()*.05,r2(.36)),tint(rgb(pick([0xb98a5a,0xd6ab74,0x94683f,0xe7c893])),1),V(r2(.15),0,1),.3,.07)}
  for(const z of[-.38,.38]){for(const h of[.0,-.1,.27,.5])for(let i=0;i<120*larg;i++){const x=r2(S+.1),e=.02;q.add(V(x,arco(x)+h,z),tint(rgb(pick(V1)),h>.4?1.15:.95),V(e,arco(x+e)-arco(x),0).normalize(),.30,h<=0?.10:.055)}
   const np=inteira?38:10;for(let i=0;i<=np;i++){const x=-S+i*S*2/np,fim=i%np===0;vara(q,V(x,arco(x)-.1,z),V(x,arco(x)+(fim?.72:.55),z),fim?.04:.02,fim?26:12,V1,.2,fim?.08:.05)}}
  for(const x of inteira?[-6,-3.6,-1.2,1.2,3.6,6]:[-1.35,1.35])for(const z of[-.3,.3])vara(q,V(x,0,z),V(x,arco(x),z),.03,16,[0x1f6a5e,0x2f8f7c],.2,.07);
  const p=pessoa();p.scale.setScalar(1.08);g.add(q.mesh(),p);
  return{g,p,arco,onde:t=>inteira?lim(t,-1,1)*2.1:mapa(t,S,.62),a:inteira?null:V(-S-.1,.12,1.2),b:inteira?null:V(S+.1,.12,1.2)}}

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,tg=Math.tan(Math.PI/12),W=2.95,H=1.55,MEIO=1.05,ALT=.17;
function make(){
 const r=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'}),el=r.domElement,s=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,80),feitas={},rot=[0,1].map(()=>{const e=document.createElement('span');e.className='etq';return e}),P=V(0,0,0);r.setPixelRatio(Math.min(devicePixelRatio,2));
 let box=null,cena=null,alvo=null,st=null,az=0,azT=0,drag=null,raf=0,prev=0,seen=true,anim=true,slow=0,cnt=0,menos=false;
 const poe=(e,p)=>{e.hidden=!p||!e.textContent;if(e.hidden)return;P.copy(p).project(cam);const w=box.clientWidth,h=box.clientHeight,k=e.offsetWidth;e.style.transform=`translate(${lim((P.x+1)/2*w-k/2,8,w-k-8)}px,${lim((1-P.y)/2*h-11,6,h-30)}px)`};
 // dt 0: mostra direto o estado final
 function draw(dt){if(!box||!alvo||!cena)return;if(!st||!dt)st={...alvo,anda:0};else{const k=1-Math.exp(-dt*4),a=st.t;for(const c of['t','mood','vol'])st[c]+=(alvo[c]-st[c])*k;st.anda=lim(Math.abs(st.t-a)*60,0,1)}
  U.uT.value+=dt*(.6+Math.min(1,st.vol)*.7);U.uM.value=st.mood;const t=U.uT.value;if(!drag&&dt)azT*=1-Math.min(1,dt*.6);az+=(azT+(dt?Math.sin(t*.22)*.07:0)-az)*(dt?Math.min(1,dt*6):1);
  const d=Math.max(W/(tg*cam.aspect),H/tg);cam.position.set(Math.sin(az)*Math.cos(ALT)*d,MEIO+Math.sin(ALT)*d,Math.cos(az)*Math.cos(ALT)*d);cam.lookAt(0,MEIO,0);cam.updateMatrixWorld();
  const x=cena.onde(st.t);cena.p.position.set(x,cena.arco(x)+Math.abs(Math.sin(t*6))*.03*st.anda,0);cena.p.rotation.z=dt?Math.sin(t*1.3)*.02:0;r.render(s,cam);poe(rot[0],cena.a);poe(rot[1],cena.b)}
 function size(){if(!box)return;const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw(0)}
 const on=()=>box&&anim&&!calm&&seen&&!document.hidden;
 function loop(t){raf=0;if(!on())return;raf=requestAnimationFrame(loop);const d=t-prev;if(d<30)return;prev=t;
  // aparelho lento: primeiro menos pontos na tela, depois quadro parado
  if(d<400){slow+=d;if(++cnt===45){const m=slow/cnt;slow=cnt=0;if(m>75){if(!menos){menos=true;r.setPixelRatio(1);size()}else anim=false}}}draw(Math.min(.1,d/1000))}
 const go=()=>{if(on()&&!raf){prev=performance.now();slow=cnt=0;raf=requestAnimationFrame(loop)}else if(box&&!on())draw(0)};
 const ro=new ResizeObserver(size),io=new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;if(seen)go()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)go()});
 el.addEventListener('pointerdown',e=>{drag=[e.clientX,azT];el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(!drag)return;azT=lim(drag[1]-(e.clientX-drag[0])*.005,-.5,.5);if(!on())draw(0)});for(const k of['pointerup','pointercancel'])el.addEventListener(k,()=>drag=null);
 return{mount(b){if(box!==b){ro.disconnect();io.disconnect();box=b;st=null;az=azT=0;drag=null;b.prepend(el);b.append(...rot);ro.observe(b);io.observe(b)}seen=true;size();go()},
  unmount(b){if(box!==b)return;ro.disconnect();io.disconnect();cancelAnimationFrame(raf);raf=0;box=null},
  animar(v){anim=v;go()},
  set(o){alvo=o;const c=feitas[!!o.full]||=monta(o.full);if(c!==cena){if(cena)s.remove(cena.g);s.add(c.g);cena=c;st=null}rot[0].textContent=o.a||'';rot[1].textContent=o.b||'';if(!raf)draw(0)}}}
const all={};return{get:k=>all[k]||=make(),all}})();
