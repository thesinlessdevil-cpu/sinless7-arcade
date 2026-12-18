const C='sl7-arcade-v3';
const CACHE_LIMIT_MS=1200;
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
  const cached=await c.match(req)||(req.mode==='navigate'?await c.match(new URL('./index.html',self.registration.scope).href):null);
  // A connected device may still be unable to reach the server. Never let a
  // stalled request indefinitely block a previously cached game or launch.
  const controller=new AbortController();let timer;
  try{
   const refresh=(async()=>{const res=await fetch(req,{cache:'no-cache',signal:controller.signal});if(res.ok){await c.put(req,res.clone());return res;}if(res.status<500)return res;return null;})();
   const res=cached?await Promise.race([refresh,new Promise(resolve=>{timer=setTimeout(()=>{controller.abort();resolve(null);},CACHE_LIMIT_MS)})]):await refresh;
   if(res)return res;
  }catch(_){}finally{if(timer)clearTimeout(timer)}
  if(cached)return cached;
  return new Response('Offline',{status:503,statusText:'Offline'});
 })());
});
