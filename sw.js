// Offline-Cache: Netzwerk zuerst (für Updates), sonst Cache.
const CACHE = 'einhorn-v27';
const ASSETS = ['./', 'index.html', 'css/style.css', 'js/ambient.js', 'js/landscape.js', 'js/landgen.js', 'js/landworker.js', 'js/app.js', 'js/net.js', 'js/engine.js', 'js/cards.js', 'js/vendor/mqtt.min.js', 'img/bg-s.jpg',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
