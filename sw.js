const VERSION = 'card-guide-c3e66967f6';
const FILES = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('card-guide-') && k !== VERSION).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// 有網路就拿最新版，3 秒沒回應或離線才用存下來的
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const saved = () => caches.match(e.request, { cacheName: VERSION, ignoreSearch: true })
    .then(r => r || (e.request.mode === 'navigate' ? caches.match('./', { cacheName: VERSION }) : undefined));
  const fresh = fetch(e.request).then(r => { if (!r.ok) throw new Error(r.status); return r; });
  const slow = new Promise((_, no) => setTimeout(no, 3000));
  e.respondWith(Promise.race([fresh, slow]).catch(() => saved().then(r => r || fresh)).catch(() => Response.error()));
});
