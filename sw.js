/* 이지스 앱 서비스워커: 열 때마다 인터넷에서 최신 파일을 먼저 받고, 인터넷이 없으면 저장해 둔 걸 보여 줘요. */
const C = 'aegis-shell-v1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'])).catch(() => {})); });
self.addEventListener('activate', e => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== C) await caches.delete(k); await self.clients.claim(); })()); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.origin === location.origin) {
    e.respondWith((async () => {
      try { const f = await fetch(r, { cache: 'no-store' }); if (f.ok) { const c = await caches.open(C); c.put(r, f.clone()); } return f; }
      catch (_) { return (await caches.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' ? await caches.match('index.html') : null) || Response.error(); }
    })());
  } else if (/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.host)) {
    e.respondWith((async () => { const c = await caches.open(C); const m = await c.match(r); const n = fetch(r).then(f => { if (f.ok) c.put(r, f.clone()); return f; }).catch(() => m); return m || n; })());
  }
});
