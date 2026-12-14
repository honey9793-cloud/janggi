const C='janggi-pro-v10';
const A=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./stockfish.js','./stockfish.wasm','./stockfish.worker.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
function iso(res){
  if(!res||res.status===0||res.type==='opaque') return res;
  const h=new Headers(res.headers);
  h.set('Cross-Origin-Embedder-Policy','require-corp');
  h.set('Cross-Origin-Opener-Policy','same-origin');
  h.set('Cross-Origin-Resource-Policy','same-origin');
  return new Response(res.body,{status:res.status,statusText:res.statusText,headers:h});
}
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.cache==='only-if-cached'&&r.mode!=='same-origin') return;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(c=>c||fetch(r)).then(iso));
});
