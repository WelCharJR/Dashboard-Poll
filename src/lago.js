// Lago impressionista: água feita de pinceladas (quadrados instanciados) e nenúfares, um por pool.
// Lago.get(nome) devolve uma cena reaproveitada entre telas: mount(caixa), set(estado), unmount(caixa).
const Lago=(()=>{
 const T=THREE,hex=h=>new T.Vector3((h>>16)/255,(h>>8&255)/255,(h&255)/255),N=3800,R=6;
 // manhã para ganho, fim de tarde para perda: fundo, meio, luz, reflexo das árvores, toque de contraste
 const SOL=[0x1f5f74,0x4fa58c,0xd9ecb0,0x2e7a58,0xf7cf7a].map(hex),POR=[0x46356f,0xc9668a,0xffc08a,0x6d3f76,0xff7a5c].map(hex);
 const NOISE=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}`;
 const WATER=`uniform float uT,uA,uS;uniform vec3 uC[5];uniform vec4 uR[${R}];${NOISE}
  float wave(vec2 p){return uA*.5*(sin(p.x*1.7+uT)+sin(p.y*2.3-uT*1.2+p.x*.8));}
  float ring(vec2 p){float w=0.;for(int i=0;i<${R};i++){float a=uS-uR[i].z;if(a<0.||a>4.)continue;float d=distance(p,uR[i].xy)-a*1.5;w+=exp(-d*d*9.)*exp(-a*.95)*uR[i].w;}return w;}
  vec3 field(vec2 p){float a=ns(p*vec2(.45,1.1)+vec2(uT*.05,0.)),b=ns(p*vec2(.8,2.4)-vec2(uT*.09,3.)),w=smoothstep(.48,.78,ns(vec2(p.x*.75+4.,p.y*.18+uT*.02)));
   vec3 c=mix(uC[0],uC[1],smoothstep(.2,.75,a));c=mix(c,uC[3],w*.75);return mix(c,uC[2],smoothstep(.52,.86,b)*(1.-w*.55));}`;
 const strokeV=`attribute vec2 aP;attribute vec4 aR;uniform vec2 uH;varying vec2 vU;varying vec3 vC;varying float vS;${WATER}
  void main(){vec2 p=aP*uH;float life=fract(uT*.035+aR.x),grow=smoothstep(0.,.18,life)*smoothstep(1.,.75,life),g=ring(p),h=wave(p);
   float an=(ns(p*.7+uT*.04)-.5)*1.3+(aR.y-.5)*.5+g*.6;vec2 s=vec2(.26+aR.z*.34,.075+aR.w*.075)*clamp(uH.x/4.5,.8,1.5)*(.35+.65*grow);vec2 q=position.xy*s;q=mat2(cos(an),sin(an),-sin(an),cos(an))*q;
   vC=field(p+(aR.zw-.5)*.9);vC*=.80+aR.y*.42;vC+=(vec3(aR.w,aR.x,aR.z)-.5)*.13;vC=mix(vC,uC[4],step(.95,aR.w)*.75);vC=mix(vC,uC[2]*1.08,clamp(g*.9+h*2.2*aR.w,0.,.85));vU=uv;vS=aR.x*57.;
   gl_Position=projectionMatrix*viewMatrix*vec4(p.x+q.x,h+g*.22,p.y+q.y,1.);}`;
 const strokeF=`varying vec2 vU;varying vec3 vC;varying float vS;${NOISE}
  void main(){float b=ns(vec2(vU.x*3.+vS,vU.y*13.+vS*3.)),e=min(vU.y,1.-vU.y)*2.2,x=min(vU.x,1.-vU.x)*5.,a=smoothstep(.12,.42,min(e,x)-b*.38);if(a<.03)discard;gl_FragColor=vec4(vC*(.84+.30*b),a*.95);}`;
 const shared=()=>({uT:{value:0},uS:{value:0},uA:{value:.06},uC:{value:SOL.map(v=>v.clone())},uR:{value:Array.from({length:R},()=>new T.Vector4(0,0,-99,0))},uH:{value:new T.Vector2(6,5)}});
 const padF=`varying vec3 vL;uniform vec3 uC[5];uniform float uZ;${NOISE}
  void main(){float r=length(vL.xz),an=atan(vL.z,vL.x);float b=ns(vec2(an*7.+uZ,r*2.5)),c=ns(vL.xz*3.2+uZ),e=ns(vec2(an*9.,uZ));if(r>.93+.07*e)discard;
   vec3 k=mix(vec3(.16,.40,.27),vec3(.45,.66,.32),smoothstep(.25,.75,b));k=mix(k,vec3(.80,.86,.50),smoothstep(.62,.85,c)*.75);k=mix(k,uC[1],.16);k=mix(k,vec3(.50,.25,.28),smoothstep(.84,.97,r)*.55);k*=.90+.22*b;gl_FragColor=vec4(k,1.);}`;
 const petF=`varying vec3 vL,vN;uniform vec3 uP,uQ;uniform float uZ;${NOISE}
  void main(){float b=ns(vec2(vL.x*16.+uZ,vL.y*3.));vec3 k=mix(uP,uQ,smoothstep(.05,.8,vL.y+(b-.5)*.45));float l=.80+.24*abs(vN.y)+.10*vN.x;gl_FragColor=vec4(k*l*(.90+.20*b),1.);}`;
 const meshV=`varying vec3 vL,vN;void main(){vL=position;vec4 p=vec4(position,1.);vec3 n=normal;
  #ifdef USE_INSTANCING
  p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
  #endif
  vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*modelViewMatrix*p;}`;
 // pétala: lâmina curva, base na origem, ponta em y=1
 const petal=(()=>{const g=new T.PlaneGeometry(2,1,4,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),s=p.getY(i)+.5,w=.05+.27*Math.sin(Math.PI*Math.pow(s,.72));p.setXYZ(i,u*w*(s>.99?.15:1),s,.16*Math.sin(s*2.4)-.1*s*s-(1-u*u)*w*.35)}g.computeVertexNormals();return g})();
 const disc=(()=>{const g=new T.CircleGeometry(1,46,.28,Math.PI*2-.56);g.rotateX(-Math.PI/2);return g})(),PET=[[8,1,1.28],[7,.9,.86],[5,.72,.42]],NP=20;
 const seed=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

 function make(){
  const r=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'}),el=r.domElement,s=new T.Scene(),c=new T.PerspectiveCamera(35,1,.1,60),U=shared();r.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const ground=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:U,depthWrite:false,transparent:true,vertexShader:'uniform vec2 uH;varying vec2 vP;void main(){vP=position.xz*uH;gl_Position=projectionMatrix*viewMatrix*vec4(vP.x,-.05,vP.y,1.);}',fragmentShader:`varying vec2 vP;${WATER}void main(){gl_FragColor=vec4(field(vP)*.93,1.);}`}));
  const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.attributes.position=q.attributes.position;g.attributes.uv=q.attributes.uv;const rnd=seed('agua'),A=new Float32Array(N*2),B=new Float32Array(N*4);for(let i=0;i<N;i++){A[i*2]=rnd()*2-1;A[i*2+1]=rnd()*2-1;for(let j=0;j<4;j++)B[i*4+j]=rnd()}
  g.setAttribute('aP',new T.InstancedBufferAttribute(A,2));g.setAttribute('aR',new T.InstancedBufferAttribute(B,4));g.instanceCount=N;
  const water=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:strokeV,fragmentShader:strokeF,transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:false}));ground.frustumCulled=water.frustumCulled=false;ground.renderOrder=0;water.renderOrder=1;s.add(ground,water);

  let box=null,st={mood:.8,vol:.6,lilies:[]},key='',L=[],deco=[],mood=null,hx=3,hz=3,raf=0,prev=0,seen=true,anim=true,slow=0,cnt=0,ri=0,pick=null,labels=[],big=false;
  function lily(o){const z=seed(o.id),G=new T.Group(),u=z()*40,pad=new T.Mesh(disc,new T.ShaderMaterial({uniforms:{uC:U.uC,uZ:{value:u}},vertexShader:meshV,fragmentShader:padF,transparent:true,side:T.DoubleSide})),sh=new T.Mesh(disc,new T.MeshBasicMaterial({color:0x10223a,transparent:true,opacity:.28,depthWrite:false}));
   pad.rotation.y=z()*6.28;sh.rotation.y=pad.rotation.y;sh.position.set(.10,-.03,.14);sh.scale.setScalar(1.05);pad.renderOrder=3;sh.renderOrder=2;G.add(sh,pad);const x={G,o,pad,sh,r:1,open:o.open?1:0,grow:calm?1:0,ph:z()*6.28};
   if(!o.deco){const f=new T.InstancedMesh(petal,new T.ShaderMaterial({uniforms:{uP:{value:hex(0xe88fb0)},uQ:{value:hex(0xfffaf0)},uZ:{value:u}},vertexShader:meshV,fragmentShader:petF,transparent:true,side:T.DoubleSide}),NP),m=new T.Mesh(new T.SphereGeometry(.13,10,8),new T.MeshBasicMaterial({color:0xffc94d,transparent:true}));f.frustumCulled=false;f.renderOrder=4;m.renderOrder=4;m.position.y=.14;x.f=f;x.m=m;x.F=new T.Group();x.F.add(f,m);x.F.position.y=.05;x.F.rotation.y=z()*6.28;G.add(x.F);petals(x)}
   s.add(G);return x}
  const M=new T.Matrix4(),E=new T.Euler(0,0,0,'YXZ');
  function petals(x){let i=0;PET.forEach(([n,len,tilt],ring)=>{for(let j=0;j<n;j++,i++){E.set(.10+(tilt-.10)*x.open+(j%2)*.07*x.open,(j+ring*.5)/n*Math.PI*2,0);M.makeRotationFromEuler(E);M.scale(new T.Vector3(len,len,len));x.f.setMatrixAt(i,M)}});x.f.instanceMatrix.needsUpdate=true;x.m.visible=x.open>.35}
  const tint=x=>{x.f.material.uniforms.uP.value.copy(hex(x.o.loss?0xb5213f:0xf0a8c0));x.f.material.uniforms.uQ.value.copy(hex(x.o.loss?0xff8f78:0xfffbe8))};
  const drop=x=>{s.remove(x.G);x.pad.material.dispose();x.sh.material.dispose();x.f?.dispose();x.f?.material.dispose();x.m?.geometry.dispose();x.m?.material.dispose()};
  // espalha as plantas sem encostar umas nas outras, sempre no mesmo lugar para a mesma pool
  function layout(){const n=L.length;if(!n)return;if(big){const x=L[0];x.r=.98;x.x=hx*.60;x.z=.20}
   else{const W=hx*.74,D=hz*.60,area=L.reduce((a,x)=>a+x.o.size**2,0)*Math.PI,k=Math.min(.95,Math.sqrt(W*D*4*.36/area));L.forEach((x,i)=>{const z=seed(x.o.id),a=i*2.4+z();x.r=Math.max(.30,x.o.size*k);const d=n===1?0:Math.sqrt((i+.5)/n);x.x=Math.cos(a)*W*d;x.z=Math.sin(a)*D*d});
    for(let t=0;t<220;t++)for(const a of L){for(const b of L){if(a===b)continue;const dx=a.x-b.x||.01,dz=(a.z-b.z||.01)*.66,d=Math.hypot(dx,dz),m=(a.r+b.r)*1.10;if(d<m){const p=(m-d)*.25/d;a.x+=dx*p;a.z+=dz*p}}a.x=Math.max(-W,Math.min(W,a.x));a.z=Math.max(-D,Math.min(D,a.z))}}
   const z=seed('deco'+big);deco.forEach((x,i)=>{for(let t=0;t<30;t++){x.r=.18+z()*.24;x.x=(z()*2-1)*hx*.98;x.z=(z()*2-1)*hz*.85;if([...L,...deco.slice(0,i)].every(b=>Math.hypot(b.x-x.x,b.z-x.z)>b.r+x.r+.1))break}})}
  function size(){if(!box)return;const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;r.setSize(w,h,false);c.aspect=w/h;const d=big?4.5:7;c.position.set(0,d*.64,d*.77);c.lookAt(0,0,0);c.updateProjectionMatrix();c.updateMatrixWorld();hz=d*Math.tan(.3054)/.64;hx=d*Math.tan(.3054)*c.aspect;U.uH.value.set(hx*1.55,hz*1.75);layout();draw(0)}
  const P=new T.Vector3();
  function draw(dt){U.uS.value+=dt;U.uT.value+=dt*(.45+Math.min(1.2,st.vol));U.uA.value+=((.03+.11*Math.min(1,st.vol/1.2))-U.uA.value)*Math.min(1,dt*2);
   const goal=st.mood;mood=mood==null||!dt?goal:mood+(goal-mood)*Math.min(1,dt*1.6);for(let i=0;i<5;i++)U.uC.value[i].copy(POR[i]).lerp(SOL[i],mood);
   const t=U.uT.value,a=U.uA.value;for(const x of[...L,...deco]){x.grow=dt?Math.min(1,x.grow+dt*1.5):1;const e=1-(1-x.grow)**3,k=x.r*e;let y=a*.5*(Math.sin(x.x*1.7+t)+Math.sin(x.z*2.3-t*1.2+x.x*.8)),push=0;for(const q of U.uR.value){const g=U.uS.value-q.z;if(g<0||g>4)continue;const d=Math.hypot(x.x-q.x,x.z-q.y)-g*1.5;push+=Math.exp(-d*d*6)*Math.exp(-g*.95)*q.w}
    x.G.position.set(x.x,y+.03+push*.16,x.z);x.G.scale.setScalar(Math.max(.001,k));x.G.rotation.set(Math.sin(t*.9+x.ph)*.05+push*.16,0,Math.cos(t*.8+x.ph)*.05);
    if(x.f){const o=x.o.open?1:.06;if(Math.abs(o-x.open)>.002){x.open=dt?x.open+(o-x.open)*Math.min(1,dt*1.5):o;petals(x)}}}
   r.render(s,c);place()}
  // etiquetas em HTML: seguem a planta e somem se baterem em outra
  function place(){if(!box||big)return;const w=box.clientWidth,h=box.clientHeight,used=[];L.forEach((x,i)=>{const e=labels[i];if(!e)return;P.set(x.x,0,x.z+x.r*.92).project(c);const W=e._w||=e.offsetWidth,X=Math.max(4,Math.min(w-W-4,(P.x+1)/2*w-W/2)),Y=Math.min(h-26,(1-P.y)/2*h-8),hit=used.some(u=>X<u[0]+u[2]&&X+W>u[0]&&Math.abs(Y-u[1])<23);e.style.visibility=hit?'hidden':'';if(!hit)used.push([X,Y,W]);e.style.transform=`translate(${X}px,${Y}px)`})}
  const on=()=>box&&anim&&!calm&&seen&&!document.hidden;
  function loop(t){raf=0;if(!on())return;raf=requestAnimationFrame(loop);const d=t-prev;if(d<30)return;prev=t;
   // aparelho lento: primeiro menos pinceladas, depois quadro parado
   if(d<400){slow+=d;if(++cnt===45){const m=slow/cnt;slow=cnt=0;if(m>75){if(g.instanceCount>N*.6)g.instanceCount=N/2;else{anim=false;api.lento=true}}}}draw(Math.min(.1,d/1000))}
  const go=()=>{if(on()&&!raf){prev=performance.now();slow=cnt=0;raf=requestAnimationFrame(loop)}else if(box&&!on())draw(0)};
  const ro=new ResizeObserver(size),io=new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;if(seen)go()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)go()});
  const ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,1,0),0),at=e=>{const b=el.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},c);return ray.ray.intersectPlane(pl,P)?{x:P.x,z:P.z}:null};
  const ripple=(p,f)=>{if(!p)return;U.uR.value[ri=(ri+1)%R].set(p.x,p.z,U.uS.value,f)};let lx=0,ly=0;
  el.addEventListener('pointerdown',e=>{lx=e.clientX;ly=e.clientY;ripple(at(e),1)});el.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-lx,e.clientY-ly)<34)return;lx=e.clientX;ly=e.clientY;ripple(at(e),e.buttons?.7:.35)});
  const hit=e=>{const p=at(e);return p&&L.find(x=>!x.o.fake&&Math.hypot(x.x-p.x,(x.z-.25*x.r)-p.z)<x.r*1.12)};
  el.addEventListener('click',e=>{const x=!big&&hit(e);if(x)pick?.(x.o.id)});el.addEventListener('pointermove',e=>{if(!big&&e.pointerType==='mouse')el.style.cursor=hit(e)?'pointer':''});
  const api={lento:false,get parado(){return!on()},mount(b,o={}){if(box!==b){ro.disconnect();io.disconnect();box=b;big=!!o.big;pick=o.pick;key='';b.prepend(el);ro.observe(b);io.observe(b)}seen=true;size();go()},
   unmount(b){if(box!==b)return;ro.disconnect();io.disconnect();cancelAnimationFrame(raf);raf=0;box=null;labels=[]},
   animar(v){anim=v;go()},
   set(o){st={...st,...o};const k=JSON.stringify([big,st.lilies.map(x=>[x.id,x.label,Math.round(x.size*20)])]);
    if(k!==key){key=k;const old=new Map(L.map(x=>[x.o.id,x]));L=st.lilies.map(o=>{const x=old.get(o.id);old.delete(o.id);if(x){x.o=o;return x}return lily(o)});old.forEach(drop);while(deco.length<7)deco.push(lily({id:'folha'+deco.length,deco:1}));
     labels.forEach(e=>e.remove());labels=big||!box?[]:L.map(x=>{if(!x.o.label)return null;const e=document.createElement('span');e.className='etq';e.textContent=x.o.label;box.append(e);return e});layout()}
    L.forEach((x,i)=>{x.o=st.lilies[i];tint(x);labels[i]?.classList.toggle('loss',!!x.o.loss)});if(!raf)draw(0)}};
  return api}
 const all={};return{get:k=>all[k]||=make(),all}})();
