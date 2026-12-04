// Service worker "trống" để trình duyệt cho cài trang Lộ trình lên màn hình chính (PWA). KHÔNG cache gì: cùng bài học của
// nhan-hieu/sw.js (trình duyệt giữ JS cũ từng gây lỗi khó hiểu), mọi request đi thẳng ra mạng.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => { event.respondWith(fetch(event.request)); });

// Nhắc giờ đăng bài (Quỳnh 04/12, xem api/cron/hieukenh-nhac-gio-dang.js): payload JSON { title, body, url } từ api/_lib/push.js.
self.addEventListener('push', (event) => {
  let data = { title: 'Hiểu Kênh', body: 'Sắp đến giờ đăng bài.' };
  try { if (event.data) data = { ...data, ...event.data.json() }; } catch (e) {}
  event.waitUntil(self.registration.showNotification(data.title, { body: data.body, icon: 'assets/icon-192.png', badge: 'assets/icon-192.png', data: { url: data.url || './' } }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((arr) => {
    for (const c of arr) { if ('focus' in c) { c.navigate(targetUrl); return c.focus(); } }
    return self.clients.openWindow(targetUrl);
  }));
});
