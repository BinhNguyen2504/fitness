// Tải trước cả bộ. Bản mới chờ tới khi trang cho phép, không đổi giữa buổi tập.
const C = 'app-__VER__', FILES = ['/', '/store.js', '/merge.js', '/check.js', '/body.glb'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(FILES))));
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== C) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', (e) => { if (e.data === 'swap') self.skipWaiting(); });
self.addEventListener('fetch', (e) => { const u = new URL(e.request.url); if (u.pathname.startsWith('/api/')) return; e.respondWith(caches.open(C).then(async (c) => (await c.match(u.pathname)) || fetch(e.request))); });
