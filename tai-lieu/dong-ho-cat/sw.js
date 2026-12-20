// Mạng trước, lưu đệm sau: có mạng thì luôn thấy bản mới, mất mạng vẫn mở được.
const C='dhc-v11';
const CORE=['./','manifest.webmanifest','icon-192.png','img/bia-ai.jpg','img/tieuhoa.jpg','img/uongnuoc.jpg','img/ngaydau.jpg','img/toanphan.jpg','img/mon.jpg','img/plan1.jpg','img/plan2.jpg','img/plan3.jpg','img/plandhc.jpg','https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 e.respondWith(fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./'):Response.error()))))});
