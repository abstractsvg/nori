// Lightweight pass-through service worker enabling native PWA installation
// without intercepting live audio range streams or API responses.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', () => {
  // Network-first pass-through so audio streams and live search stay fresh
});
