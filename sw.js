// Network first, so updates show at once; the saved copy is used offline.
const CACHE='talent-practice-v1.1';
const FILES=["./","index.html","styles.css","data/core.js","data/modules.js","data/icons.js","figures.js","app.js","app.webmanifest","fonts/inter-latin-wght-normal.woff2","fonts/inter-latin-ext-wght-normal.woff2","fonts/cormorant-garamond-latin-wght-normal.woff2","fonts/cormorant-garamond-latin-ext-wght-normal.woff2","fonts/cormorant-garamond-latin-wght-italic.woff2","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  // Other apps on the same site keep their own caches.
  for(const k of await caches.keys())if(k.startsWith('talent-practice-')&&k!==CACHE)await caches.delete(k);
  await clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{
    if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copy)))}
    return r;
  }).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?caches.match('index.html'):Response.error())));
});
