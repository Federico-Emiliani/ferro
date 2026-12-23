// Service worker di Ferro: rende l'app installabile e utilizzabile offline.
// Strategia: risponde dalla cache (veloce/offline) e aggiorna la cache in background,
// così una nuova versione pubblicata arriva al successivo avvio dell'app.
const CACHE = 'ferro-v12';
// Le immagini degli esercizi (circa 6 MB) stanno in una cache separata che non si svuota a ogni rilascio:
// si scaricano una volta sola. Cambiare IMG_CACHE solo se si sostituiscono immagini esistenti.
const IMG_CACHE = 'ferro-img-v1';
importScripts('./data/images.js'); /* global importScripts */
const IMAGES = self.FERRO_IMG_FILES.map(f => './' + f);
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
  './js/diary.js', './js/exercise.js', './js/photos.js',
  './js/progress.js',
  './js/charts.js',
  './js/settings.js',
  './data/exercises.js', './data/exercise-info.js', './data/images.js',
  './manifest.webmanifest',
  './icons/icon-192-v2.png',
  './icons/icon-512-v2.png',
  './icons/maskable-512-v2.png',
  './icons/apple-180-v2.png'
];

self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    // cache: 'reload' scavalca la cache HTTP del browser: tutti i file arrivano dalla stessa versione pubblicata
    caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))),
    // immagini: si scaricano solo quelle che mancano
    caches.open(IMG_CACHE).then(async c => {
      const have = new Set((await c.keys()).map(r => new URL(r.url).pathname));
      const missing = IMAGES.filter(u => !have.has(new URL(u, location.href).pathname));
      for (let i = 0; i < missing.length; i += 20) await c.addAll(missing.slice(i, i + 20));
    })
  ]).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== IMG_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (new URL(req.url).pathname.includes('/img/ex/')) {
    // immagini: dalla cache, senza ricontrollare la rete
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(IMG_CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }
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
