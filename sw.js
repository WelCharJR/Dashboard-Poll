// Rede primeiro, cópia guardada como reserva: o app abre sem internet e se atualiza sozinho.
const V='pools-v11',SHELL=['./','manifest.webmanifest','src/style.css?v=11','src/calc.js?v=11','src/chain.js?v=11','src/precos.js?v=11','src/dados.js?v=11','src/exemplo.js?v=11','src/app.js?v=11','src/scene.js?v=11','src/lago.js?v=11','src/ponte.js?v=11','src/piscina.js?v=11','src/modelos.js','vendor/three.min.js','icons/192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pools-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),own=u.origin===location.origin,font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(e.request.method!=='GET'||!(own||font))return; // preços e blockchain nunca são guardados
 e.respondWith((async()=>{const c=await caches.open(V);
  if(font){const h=await c.match(e.request);if(h)return h}
  try{const r=await fetch(e.request);if(r.ok||r.type==='opaque')e.waitUntil(c.put(e.request,r.clone()));return r}
  catch(x){const h=await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await c.match('./'));if(h)return h;throw x}})())});
