// Service worker "trống" để trình duyệt cho cài trang Lộ trình lên màn hình chính (PWA). KHÔNG cache gì: cùng bài học của
// nhan-hieu/sw.js (trình duyệt giữ JS cũ từng gây lỗi khó hiểu), mọi request đi thẳng ra mạng.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => { event.respondWith(fetch(event.request)); });
