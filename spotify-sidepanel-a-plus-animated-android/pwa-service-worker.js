const CACHE_NAME = 'spotify-sidepanel-a-plus-pwa-v1';
const CORE = [
  './sidepanel.html?view=full&source=pwa',
  './sidepanel.html',
  './style.css',
  './sidepanel.js',
  './pwa-icons/icon-192.png',
  './pwa-icons/icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE)).catch(() => null));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
