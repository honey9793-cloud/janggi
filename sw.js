const C='janggi-v200-14', NN='janggi-nn-1', N='honey-nn.bin';
const A=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./stockfish.js','./stockfish.wasm','./stockfish.worker.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
// 같은 주소를 쓰는 다른 앱(바둑)의 저장분은 건드리지 않고, 장기 앱의 예전 것만 지움. 신경망(NN)은 업데이트해도 다시 받지 않도록 남김
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('janggi-')&&x!==C&&x!==NN).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
function iso(res){
  if(!res||res.status===0||res.type==='opaque') return res;
  const h=new Headers(res.headers);
  h.set('Cross-Origin-Embedder-Policy','require-corp');
  h.set('Cross-Origin-Opener-Policy','same-origin');
  h.set('Cross-Origin-Resource-Policy','same-origin');
  return new Response(res.body,{status:res.status,statusText:res.statusText,headers:h});
}
const names=A.map(a=>new URL(a,self.registration.scope).pathname);
async function get(r){
  const c=await caches.match(r,{ignoreSearch:true}); if(c) return c;
  const res=await fetch(r), p=new URL(r.url).pathname;
  // 저장분이 지워졌으면 다시 저장해 오프라인 실행을 유지
  if(res.ok&&r.method==='GET'){
    if(p.endsWith('/'+N)){ const cp=res.clone(); caches.open(NN).then(c=>c.put(r,cp)).catch(()=>{}); }
    else if(names.includes(p)){ const cp=res.clone(); caches.open(C).then(c=>c.put(r,cp)).catch(()=>{}); }
  }
  return res;
}
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.cache==='only-if-cached'&&r.mode!=='same-origin') return;
  if(new URL(r.url).origin!==self.location.origin) return;
  e.respondWith(get(r).then(iso));
});
