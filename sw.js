const C='recebimentos-v1',A=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('recebimentos-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// abre do celular na hora e atualiza por trás quando há internet
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(C).then(async c=>{
    const tem=await c.match(e.request,{ignoreSearch:true});
    const rede=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(tem){e.waitUntil(rede.catch(()=>{}));return tem}
    return rede;
  }));
});
