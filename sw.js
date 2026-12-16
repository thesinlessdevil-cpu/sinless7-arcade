const C='sl7-arcade-v2';
const FILES=['./','./index.html','./words.json','./clues.json','./chess.js','./chess-puzzles.json','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
const urls=new Set(FILES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sl7-arcade-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 if(req.mode!=='navigate'&&!urls.has(url.href))return;
 e.respondWith((async()=>{
  const c=await caches.open(C);
  try{const res=await fetch(req,{cache:'no-cache'});if(res.ok){await c.put(req,res.clone());return res;}if(res.status<500)return res;}catch(_){}
  const cached=await c.match(req);if(cached)return cached;
  if(req.mode==='navigate'){const home=await c.match(new URL('./index.html',self.registration.scope).href);if(home)return home;}
  return new Response('Offline',{status:503,statusText:'Offline'});
 })());
});
