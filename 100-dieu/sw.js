// Trả trang và ảnh riêng từ bộ nhớ máy (đã tải sau khi đăng nhập). Không có thì mới ra mạng.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const path = new URL(e.request.url).pathname;
  if (e.request.method !== 'GET' || !(/\/img\/[^/]+$/.test(path) || path.startsWith('/_blob/') || path.endsWith('/trang'))) return;
  e.respondWith(caches.open('d100-files').then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
