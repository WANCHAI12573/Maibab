// Service Worker สำหรับแอพ "หล่อฉ่าไม้แบบ"
// ทำให้เปิดแอพได้แม้ไม่มีอินเทอร์เน็ต (cache-first สำหรับไฟล์ของแอพเอง)
const CACHE_NAME = 'lorcha-maibab-v1';
const APP_SHELL = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-192-maskable.png',
  './icon-512-maskable.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // เฉพาะ GET request เท่านั้นที่ใช้ cache
  if (req.method !== 'GET') return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          // เก็บไฟล์ภายนอก (เช่นฟอนต์) ลง cache ด้วย เผื่อใช้ตอนออฟไลน์ครั้งถัดไป
          if (res && res.status === 200) {
            const resClone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return res;
        })
        .catch(() => {
          // ออฟไลน์และไม่มีใน cache: ถ้าเป็นการเปิดหน้าเว็บ ให้ fallback ไปที่ index.html
          if (req.mode === 'navigate') return caches.match('./index.html');
        });
    })
  );
});
