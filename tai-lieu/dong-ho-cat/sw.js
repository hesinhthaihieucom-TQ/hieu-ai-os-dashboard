// Mạng trước, lưu đệm sau: có mạng thì luôn thấy bản mới, mất mạng vẫn mở được.
const C='dhc-v1';
const CORE=['./','manifest.webmanifest','icon-192.png','img/bia.jpg?v=2','img/tieuhoa.jpg','img/kho.jpg','img/plan.jpg','img/ngaydau.jpg','img/thucpham.jpg','img/thucdon.jpg','https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 e.respondWith(fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./'):Response.error()))))});
