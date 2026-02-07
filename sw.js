// Service Worker minimal për të lejuar instalimin (PWA)
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  return self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Mund të lihet bosh, por duhet të ekzistojë
});