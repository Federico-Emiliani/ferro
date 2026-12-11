// Service worker di Ferro: rende l'app installabile e utilizzabile offline.
// Strategia: risponde dalla cache (veloce/offline) e aggiorna la cache in background,
// così una nuova versione pubblicata arriva al successivo avvio dell'app.
const CACHE = 'ferro-v7';
const ASSETS = [
  './',
  './index.html',
  './css/app.css',
  './js/main.js',
  './js/util.js',
  './js/store.js',
  './js/ui.js',
  './js/timer.js',
  './js/train.js',
  './js/program.js',
  './js/diary.js', './js/exercise.js',
  './js/progress.js',
  './js/charts.js',
  './js/settings.js',
  './data/exercises.js', './data/exercise-info.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-180.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    // cache: 'reload' scavalca la cache HTTP del browser: tutti i file arrivano dalla stessa versione pubblicata
    .then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const cached = await cache.match(key);
      const net = fetch(req).then(res => {
        if (res && res.ok) cache.put(key, res.clone());
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      if (list.length) return list[0].focus();
      return self.clients.openWindow('./');
    })
  );
});
