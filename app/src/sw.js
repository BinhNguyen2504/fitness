// Tải trước cả ứng dụng (D06A mục 5). __VER__ và __FILES__ được điền lúc dựng, xem vite.config.ts.
const NAME = 'tap-__VER__', FILES = __FILES__;
const at = (f) => new URL(f, self.registration.scope).href;
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(at(f), { cache: 'reload' }))))));
// Chưa bỏ bản cũ ở đây: trang đang mở có thể còn cần ảnh của bản cũ. Trang chạy bằng bản mới gửi 'clean' thì mới bỏ.
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
const missing = async (c) => { const have = new Set((await c.keys()).map((r) => r.url)); return FILES.map(at).filter((u) => !have.has(u)); };
self.addEventListener('message', (e) => {
  if (e.data === 'swap') e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => { if (l.length < 2) return self.skipWaiting(); })); // cửa sổ khác có thể đang tập
  if (e.data === 'clean') e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('tap-') && k !== NAME && !self.registration.waiting && !self.registration.installing).map((k) => caches.delete(k)))));
  if (e.data === 'check') e.waitUntil((async () => {
    await self.clients.claim(); // trang mở đúng lúc bộ này vừa được kích hoạt có thể bị sót, khi đó mất mạng là không lấy được 3D và ảnh
    const c = await caches.open(NAME); let m = await missing(c);
    if (m.length) { await c.addAll(m).catch(() => {}); m = await missing(c); }
    e.ports[0].postMessage(!m.length);
  })());
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? at('index.html') : u.origin + u.pathname;
  e.respondWith((async () => (await (await caches.open(NAME)).match(key)) || (await caches.match(key)) || fetch(e.request))());
});
