// Offline-Cache: Netzwerk zuerst (für Updates), sonst Cache.
const CACHE = 'lionstar-v48';
const ASSETS = ['./', 'index.html', 'css/style.css', 'css/gold.css', 'css/rose.css', 'css/home2.css', 'css/world.css', 'css/savanne.css', 'js/native.js', 'css/explain.css', 'img/logo-gold.webp', 'img/logo-rose.webp', 'js/ambient.js', 'js/landscape.js', 'js/savanne.js', 'js/landgen.js', 'js/landworker.js', 'js/app.js', 'js/net.js', 'js/engine.js', 'js/cards.js', 'js/holo.js', 'js/i18n.js', 'i18n/en.js', 'i18n/fr.js', 'i18n/es.js', 'i18n/tr.js', 'js/bot.js', 'js/extras.js', 'js/explain.js', 'js/sound.js', 'js/soundkit.js', 'sounds/roar.mp3', 'js/config.js', 'js/legal.js', 'js/icons.js', 'js/plus.js', 'js/rose.js', 'js/world.js', 'js/world-data.js', 'js/world-shaders.js', 'js/store.js', 'js/clawshow.js', 'js/crownshow.js', 'js/haptic.js', 'js/isle.js', 'info.html', 'js/info-page.js', 'js/vendor/qrcode.js', 'js/vendor/paper-shaders/shader-mount.js', 'js/vendor/paper-shaders/vertex-shader.js', 'js/vendor/paper-shaders/shader-utils.js', 'js/vendor/paper-shaders/shader-sizing.js', 'js/vendor/paper-shaders/get-shader-color-from-string.js', 'js/vendor/paper-shaders/get-shader-noise-texture.js', 'js/vendor/paper-shaders/shaders/god-rays.js', 'js/vendor/mqtt.min.js',
  'fonts/cinzel7.woff2', 'fonts/cinzel7-ext.woff2', 'fonts/fred6-ext.woff2', 'fonts/fred7-ext.woff2', 'fonts/fred6.ttf', 'fonts/fred7.ttf', 'fonts/nun600.ttf', 'fonts/nun800.ttf', 'fonts/nun900.ttf',
  'manifest.webmanifest', 'icons/icon-64.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];
// Kartenbilder: nur das Standarddeck gleich mitnehmen, die anderen vier Decks kommen beim Aussuchen dazu
const DECK = ['back', 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 'wunschruf', 'brueller', 'finsternis', 'komet', 'pranke'].map(k => `img/decks/gold/${k}.webp`);
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll([...ASSETS, ...DECK]))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lionstar-') && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Kartenbilder ändern sich nur mit einer neuen Version: zuerst aus dem Cache, das hält den Spieltisch schnell
  if (u.pathname.includes('/img/')) { e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok && r.type === 'basic') c.put(e.request, r.clone()); return r; })))); return; }
  const key = e.request.mode === 'navigate' ? new Request('./') : e.request;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok && r.type === 'basic') { const cp = r.clone(); caches.open(CACHE).then(c => c.put(key, cp)); } return r; })
    .catch(() => caches.match(key, { ignoreSearch: true })));
});
