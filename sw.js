// Network first, so updates show at once; the saved copy is used offline.
const CACHE='talent-practice-v4.1';
const FILES=["./","index.html","styles.css","icons.js","figures.js","app.js","data/manifest.json","data/modules/01-target.json","data/modules/02-models.json","data/modules/03-setup.json","data/modules/04-session.json","data/modules/05-feedback.json","data/modules/06-solo.json","data/modules/07-picture.json","data/modules/08-cues.json","data/modules/09-plateau.json","data/modules/10-habit.json","data/modules/11-pressure.json","data/modules/12-coach.json","data/books/01.json","data/books/02.json","data/books/03.json","data/books/04.json","data/books/05.json","data/books/06.json","data/books/07.json","data/books/08.json","data/books/09.json","data/books/10.json","data/books/11.json","data/books/12.json","data/clashes.json","data/people.json","data/about.json","covers/01.jpg","covers/02.jpg","covers/03.jpg","covers/04.jpg","covers/05.jpg","covers/06.jpg","covers/07.jpg","covers/08.jpg","covers/09.jpg","covers/10.jpg","covers/11.jpg","covers/12.jpg","people/franklin.jpg","people/wooden.jpg","people/delay.jpg","people/rock.jpg","people/coughlin.jpg","people/irving.jpg","people/petrosian.jpg","people/razuvaev.jpg","people/douglas.jpg","people/smithies.jpg","app.webmanifest","fonts/inter-latin-wght-normal.woff2","fonts/inter-latin-ext-wght-normal.woff2","fonts/cormorant-garamond-latin-wght-normal.woff2","fonts/cormorant-garamond-latin-ext-wght-normal.woff2","fonts/cormorant-garamond-latin-wght-italic.woff2","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png"];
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
