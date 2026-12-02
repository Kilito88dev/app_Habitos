const CACHE='habit-studio-v1.7';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./bienvenida.html'];
const shell=new Set(FILES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('habit-studio-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 if(req.mode!=='navigate'&&!shell.has(url.href))return;
 e.respondWith((async()=>{
 const cache=await caches.open(CACHE);
 try{const response=await fetch(req);if(response.ok&&shell.has(url.href))await cache.put(req,response.clone()).catch(()=>{});if(response.status>=500)throw Error('Server unavailable');return response}
 catch{return await cache.match(req)|| (req.mode==='navigate'?await cache.match('./index.html'):null)||Response.error()}
 })());
});
