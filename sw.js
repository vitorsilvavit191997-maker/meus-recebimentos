const C='recebimentos-v2',A=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const velhos=(await caches.keys()).filter(x=>x.startsWith('recebimentos-')&&x!==C);
  await Promise.all(velhos.map(x=>caches.delete(x)));
  await self.clients.claim();
  // quem ainda estava na primeira versão recarrega uma vez, já na nova
  if(velhos.includes('recebimentos-v1'))for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{});
})()));
// com internet abre sempre a versão mais nova; sem sinal, ou se demorar 3 segundos, abre a guardada
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const rede=caches.open(C).then(async c=>{const r=await fetch(e.request.url,{cache:'no-cache'});if(r.ok)await c.put(e.request.url,r.clone());return r});
  e.waitUntil(rede.catch(()=>{}));
  e.respondWith((async()=>{
    const tem=await (await caches.open(C)).match(e.request,{ignoreSearch:true});
    if(!tem)return rede;
    const espera=new Promise(k=>setTimeout(()=>k(tem),3000));
    return Promise.race([rede.then(r=>r.ok?r:tem).catch(()=>tem),espera]);
  })());
});
