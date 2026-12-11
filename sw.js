const C='hemsedal-v5';
const A=['./','index.html','app.enc','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Nät först (så nya versioner syns direkt), cache om nätet saknas eller är segt.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    try{
      const same=new URL(e.request.url).origin===location.origin;
      const r=await Promise.race([same?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),4000))]);
      if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());
      return r;
    }catch(err){
      const hit=await c.match(e.request,{ignoreSearch:true});
      return hit||Response.error();
    }
  })());
});
