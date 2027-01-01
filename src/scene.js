// Cenas 3D. Scene3D.sea: relevo do resultado (preço × dias), com a água no zero a zero.
// Scene3D.coins: cada moeda vale 1/48 da posição e vira quando a pool troca um token pelo outro.
const Scene3D=(()=>{
 if(!window.THREE)return null;
 const T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;T.ColorManagement.enabled=true;
 const make=(box,fov)=>{const r=new T.WebGLRenderer({antialias:true,alpha:true});r.outputEncoding=T.sRGBEncoding;r.setPixelRatio(Math.min(devicePixelRatio,2));box.prepend(r.domElement);
  const s=new T.Scene(),c=new T.PerspectiveCamera(fov,1,.1,60);let on=true;
  const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;r.setSize(w,h,false);c.aspect=w/h;c.updateProjectionMatrix()};
  const rs=new ResizeObserver(size);rs.observe(box);const io=new IntersectionObserver(e=>on=e[e.length-1].isIntersecting);io.observe(box);size();
  return{r,s,c,box,run(f){let last=performance.now(),t=0;r.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;if(!on)return;t+=dt;f(t,dt);r.render(s,c)})}}};
 const lights=s=>{s.add(new T.HemisphereLight(0xffffff,0x0b4f45,.42));const d=new T.DirectionalLight(0xffffff,.62);d.position.set(-4,8,5);s.add(d)};

 function sea(box,onHover){
  const g=make(box,36),{s,c}=g;lights(s);
  const NX=90,NZ=30,W=8,Dp=4.4,N=(NX+1)*(NZ+1);
  const geo=new T.PlaneGeometry(W,Dp,NX,NZ);geo.rotateX(-Math.PI/2);geo.setAttribute('color',new T.BufferAttribute(new Float32Array(N*3),3));
  const pos=geo.attributes.position,col=geo.attributes.color,goal=new Float32Array(N);
  const land=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.5,metalness:.05}));s.add(land);
  // malha de leitura sobre o relevo, dividindo a mesma posição
  const ix=[];for(let z=0;z<=NZ;z+=5)for(let x=0;x<NX;x++)ix.push(z*(NX+1)+x,z*(NX+1)+x+1);for(let x=0;x<=NX;x+=6)for(let z=0;z<NZ;z++)ix.push(z*(NX+1)+x,(z+1)*(NX+1)+x);
  const lg=new T.BufferGeometry();lg.setAttribute('position',pos);lg.setIndex(ix);const wire=new T.LineSegments(lg,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.3}));wire.position.y=.012;s.add(wire);
  const wg=new T.PlaneGeometry(W+1.6,Dp+1.6,48,30);wg.rotateX(-Math.PI/2);
  const water=new T.Mesh(wg,new T.MeshStandardMaterial({color:0x1f86d6,transparent:true,opacity:.36,roughness:.12,metalness:.3,flatShading:true,side:T.DoubleSide,depthWrite:false}));s.add(water);
  const wall=()=>{const m=new T.Mesh(new T.PlaneGeometry(Dp,2.6),new T.MeshBasicMaterial({color:0xe6f5c8,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false}));m.rotation.y=Math.PI/2;m.position.y=.5;m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:0xe6f5c8,transparent:true,opacity:.7})));s.add(m);return m};
  const wa=wall(),wb=wall();
  const buoy=new T.Group(),ball=new T.Mesh(new T.SphereGeometry(.14,28,18),new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.35}));
  const beam=new T.Mesh(new T.CylinderGeometry(.018,.018,1.8,8),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}));beam.position.y=.9;buoy.add(ball,beam);s.add(buoy);
  const rings=Array.from({length:4},()=>{const m=new T.Mesh(new T.RingGeometry(.93,1,48),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.userData.a=9;s.add(m);return m});let ri=0;
  const L={};for(const k of['a','b','now','end','zero']){const e=document.createElement('div');e.className='lab'+(k==='now'?' now':'');box.append(e);L[k]={e,p:new T.Vector3(),w:0}}
  let M=null,moving=true,az=-.5,el=.5,azT=az,elT=el,drag=null,idle=9,bx=0,by=0;
  const up=new T.Color(0xc4ec4e),mid=new T.Color(0x1f8a70),dn=new T.Color(0xff6f59),deep=new T.Color(0x9c2338),q=new T.Color();
  const X=P=>(Math.min(Math.max(P,M.lo),M.hi)-M.lo)/(M.hi-M.lo)*W-W/2;
  function set(m){M=m;let mx=1e-9;const v=new Float32Array(N);for(let i=0;i<N;i++){const P=m.lo+(m.hi-m.lo)*((i%(NX+1))/NX),d=m.days*(1-Math.floor(i/(NX+1))/NZ);v[i]=m.f(P,d);mx=Math.max(mx,Math.abs(v[i]))}
   M.k=1.55/mx;for(let i=0;i<N;i++)goal[i]=v[i]*M.k;moving=true;
   L.a.e.hidden=L.b.e.hidden=wa.visible=wb.visible=false;wa.visible=wb.visible=!m.full;L.a.e.hidden=L.b.e.hidden=!!m.full;
   if(!m.full){L.a.e.textContent='mín '+m.fmt(m.a);L.b.e.textContent='máx '+m.fmt(m.b);wa.position.x=X(m.a);wb.position.x=X(m.b);L.a.p.set(X(m.a),2.05,-Dp/2);L.b.p.set(X(m.b),2.05,-Dp/2)}
   L.end.e.textContent='daqui a '+m.days+' dias';L.end.p.set(W/2+.1,-.35,-Dp/2);L.zero.e.textContent='linha d’água: zero a zero';L.zero.p.set(-W/2+.9,-.02,Dp/2+.65);L.now.e.textContent=m.label}
  function tick(){if(!M)return;const r=rings[ri++%4];r.position.set(bx,Math.max(by,0)+.03,Dp/2);r.userData.a=0}
  const ray=new T.Raycaster(),pt=new T.Vector2();
  box.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,azT,elT];idle=0;box.setPointerCapture(e.pointerId)});
  box.addEventListener('pointermove',e=>{const b=box.getBoundingClientRect();if(drag){azT=Math.max(-1.25,Math.min(1.25,drag[2]-(e.clientX-drag[0])*.006));elT=Math.max(.16,Math.min(1.25,drag[3]+(e.clientY-drag[1])*.005));idle=0}
   if(M){pt.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pt,c);const h=ray.intersectObject(land)[0];onHover(h?{P:M.lo+(h.point.x+W/2)/W*(M.hi-M.lo),d:M.days*(.5-h.point.z/Dp)}:null)}});
  for(const k of['pointerup','pointercancel'])box.addEventListener(k,()=>drag=null);box.addEventListener('pointerleave',()=>onHover(null));
  const v3=new T.Vector3();
  g.run((t,dt)=>{
   if(!M)return;const k=calm?1:1-Math.exp(-4.5*dt);
   if(moving){let m=0;for(let i=0;i<N;i++){const y=pos.getY(i),d=goal[i]-y;m=Math.max(m,Math.abs(d));const n=y+d*k;pos.setY(i,n);
     const u=Math.max(-1,Math.min(1,n/1.1));if(u>=0)q.copy(mid).lerp(up,Math.min(1,u*2.4+.12));else q.copy(dn).lerp(deep,Math.min(1,-u));col.setXYZ(i,q.r,q.g,q.b)}
    pos.needsUpdate=col.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();moving=m>.0008}
   if(!calm){const p=wg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,Math.sin(x*1.5+t*1.3)*.035+Math.cos(z*2.1+t*1.05+x*.5)*.03)}p.needsUpdate=true}
   const tx=X(M.p),ty=M.f(M.p,0)*M.k;bx+=(tx-bx)*k;by+=(ty-by)*k;buoy.position.set(bx,by+.12+(calm?0:Math.sin(t*2.2)*.035),Dp/2);ball.scale.setScalar(calm?1:1+Math.sin(t*4)*.07);L.now.p.set(bx,by+2.1,Dp/2);
   for(const r of rings){r.userData.a+=dt;const a=r.userData.a;r.scale.setScalar(.15+a*.9);r.material.opacity=Math.max(0,.75-a*.5)}
   idle+=dt;if(idle>5&&!calm&&!drag)azT+=(-.15+Math.sin(t*.16)*.55-azT)*Math.min(1,dt*.5);
   az+=(azT-az)*k;el+=(elT-el)*k;const R=Math.max(10.2,15.5/Math.max(.75,c.aspect));c.position.set(Math.sin(az)*Math.cos(el)*R,Math.sin(el)*R+.3,Math.cos(az)*Math.cos(el)*R);c.lookAt(0,.25,0);c.updateMatrixWorld();
   const bw=box.clientWidth,bh=box.clientHeight;for(const k in L){const o=L[k];if(o.e.hidden)continue;v3.copy(o.p).project(c);const w=o.e.offsetWidth,x=Math.max(6,Math.min(bw-w-6,(v3.x+1)/2*bw-w/2)),y=Math.max(6,Math.min(bh-28,(1-v3.y)/2*bh-10));o.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
  });
  return{set,tick,label:s=>L.now.e.textContent=s,price:p=>{if(M)M.p=p}};
 }

 function coins(box){
  const g=make(box,32),{s,c}=g;lights(s);c.position.set(0,6.6,7.4);
  const CX=8,CZ=6,N=48,tex=()=>{const k=document.createElement('canvas');k.width=k.height=256;const t=new T.CanvasTexture(k);t.encoding=T.sRGBEncoding;t.center.set(.5,.5);t.anisotropy=4;return t},t1=tex(),t2=tex();t1.rotation=Math.PI/2;t2.rotation=-Math.PI/2;
  const face=(t,sym,bg,ink)=>{const x=t.image.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,256,256);x.strokeStyle=ink;x.globalAlpha=.55;x.lineWidth=8;x.beginPath();x.arc(128,128,106,0,7);x.stroke();x.globalAlpha=1;x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';const z=String(sym).slice(0,6);x.font='700 '+Math.min(84,300/Math.max(3,z.length))+'px Inter, sans-serif';x.fillText(z,128,134);t.needsUpdate=true};
  const geo=new T.CylinderGeometry(.43,.43,.14,40),side=new T.MeshStandardMaterial({color:0xcfe6b0,roughness:.35,metalness:.3}),mt=t=>new T.MeshStandardMaterial({map:t,roughness:.4,metalness:.15});
  const mesh=new T.InstancedMesh(geo,[side,mt(t1),mt(t2)],N);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;s.add(mesh);
  const wg=new T.PlaneGeometry(18,14,60,44);wg.rotateX(-Math.PI/2);const water=new T.Mesh(wg,new T.MeshStandardMaterial({color:0x2d8fc9,roughness:.15,metalness:.25,flatShading:true,transparent:true,opacity:.8}));water.position.y=-.16;s.add(water);
  const a=new Float32Array(N),goal=new Float32Array(N),o=new T.Object3D();let key='';a.fill(Math.PI*.5);
  g.run((t,dt)=>{
   const wave=(x,z)=>calm?0:Math.sin(x*1.1+t*1.4)*.07+Math.cos(z*1.4+t*1.1)*.06,p=wg.attributes.position;if(!calm){for(let i=0;i<p.count;i++)p.setY(i,wave(p.getX(i),p.getZ(i)));p.needsUpdate=true}
   for(let i=0;i<N;i++){const x=(i%CX-(CX-1)/2)*1,z=(Math.floor(i/CX)-(CZ-1)/2)*1;const d=goal[i]-a[i];a[i]+=d*(calm?1:1-Math.exp(-(2+i%5*.35)*dt));const lift=Math.sin(Math.min(Math.PI,Math.max(0,a[i])))*.75;
    o.position.set(x,wave(x,z)+lift,z);o.rotation.set(a[i]+(calm?0:Math.sin(t*1.3+i)*.05),0,calm?0:Math.cos(t+i*1.7)*.05);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)}
   mesh.instanceMatrix.needsUpdate=true;const R=Math.max(1.3,1.85/c.aspect);c.position.set(calm?0:Math.sin(t*.2)*.9,7.6*R,5.6*R);c.lookAt(0,0,0)});
  return{set(share,b,q){if(key!==b+'/'+q){key=b+'/'+q;face(t1,b,'#4da3ff','#06243f');face(t2,q,'#e6f5c8','#00463c')}const k=Math.round(share*N);for(let i=0;i<N;i++)goal[i]=i<k?0:Math.PI}};
 }
 return{sea,coins};
})();
