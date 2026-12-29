// Scope is the Scam Shield repository only; no other Beyond Games sites are cached.
const CACHE='scam-shield-offline-v3-2';
const scope=new URL(self.registration.scope);
const paths=['./','./index.html','./challenges.html','./style.css?v=3','./app.js?v=3','./cases.js?v=2','./engine.js?v=2','./expansion.js?v=2','./missions.js?v=3','./missions-engine.js?v=3','./pwa.js?v=3','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./icon-maskable.png','./share-card.jpg'];
const keys=paths.map(p=>new URL(p,scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(keys.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('scam-shield-offline-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(req.mode==='navigate'){
  const relative=url.pathname.slice(scope.pathname.length);
  if(!['','index.html','challenges.html'].includes(relative))return;
  const canonical=new URL(relative==='challenges.html'?'./challenges.html':'./index.html',scope).href;
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(canonical)||fetch(req)})());return
 }
 if(!keys.includes(url.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(url.href)||fetch(req)})())
});
