// Service worker de Mini Miner. Change le numéro de version pour vider l'ancien cache.
const CACHE="mini-miner-v1";
const CORE=["./","index.html","manifest.json","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const keyOf=u=>new Request(u.origin+u.pathname);
async function networkFirst(req,u){const c=await caches.open(CACHE);
 try{const r=await fetch(req,{cache:"no-cache"});if(r&&r.ok)c.put(keyOf(u),r.clone());return r}
 catch(err){const m=await c.match(keyOf(u));if(m)return m;throw err}}
async function staleWhileRevalidate(req,u){const c=await caches.open(CACHE),m=await c.match(keyOf(u));
 const net=fetch(req).then(r=>{if(r&&r.ok)c.put(keyOf(u),r.clone());return r}).catch(()=>null);
 return m||(await net)||Response.error()}
self.addEventListener("fetch",e=>{const req=e.request;if(req.method!=="GET")return;const u=new URL(req.url);if(u.origin!==location.origin)return;
 const p=u.pathname;
 if(/\/audio\//.test(p))return;                 // la musique et les sons passent directement par le réseau
 if(/\/images\//.test(p)){e.respondWith(u.searchParams.has("v")?networkFirst(req,u):staleWhileRevalidate(req,u));return}
 e.respondWith(networkFirst(req,u))});