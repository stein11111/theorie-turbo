const V='schachpro-2';
const CORE=['./','index.html','app.js','board.js','engine.js','openings.js','lessons.js','lib/chess.js','engine/stockfish.js','engine/stockfish.wasm','puzzles.json','manifest.json','icon-192.png',
...['w','b'].flatMap(c=>['K','Q','R','B','N','P'].map(p=>`pieces/${c}${p}.svg`))];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin)c.put(e.request,r.clone());return r}).catch(()=>hit);
    return hit||net;
  }));
});
