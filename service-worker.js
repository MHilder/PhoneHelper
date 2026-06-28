/* Phone Help — offline service worker
   ---------------------------------------------------------------
   IMPORTANT: when you update index.html (or any file below),
   change the version number on the next line (v1 -> v2 -> v3 ...).
   That tells phones to fetch the new version instead of the old
   cached one. If you forget, people may keep seeing the old app.
   --------------------------------------------------------------- */
const CACHE = 'phone-help-v1';

const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Install: pre-store the whole app so it works with no internet
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

// Activate: clean out any older cached versions
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

// Fetch: serve from cache first (works offline); fall back to network.
// For page loads when offline, fall back to the stored app.
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      return cached || fetch(event.request).catch(function () {
        if (event.request.mode === 'navigate') return caches.match('./index.html');
      });
    })
  );
});
