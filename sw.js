const CACHE="python-study-20261213-v3";
const ASSETS=["./","./index.html","./styles.css?v=20261213-3","./bank.js","./checks.js?v=20261213-3","./notes.js?v=20261213-3","./papers.js?v=20261213-3","./app.js?v=20261213-3","./manifest.webmanifest","./icon.svg"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k.startsWith("python-study-")).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET"||new URL(event.request.url).origin!==self.location.origin)return;
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(event.request,copy));}
    return response;
  }).catch(()=>caches.match(event.request).then(hit=>hit||(event.request.mode==="navigate"?caches.match("./index.html"):Response.error()))));
});
