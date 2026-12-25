// Bump CACHE_VERSION on every deploy so users get the new website version.
const CACHE_VERSION = 'lalit-store-v1';

const SHELL = [
  './',
  'index.html',
  'apps.html',
  'categories.html',
  'app-details.html',
  'favorites.html',
  'latest.html',
  'about.html',
  'contact.html',
  'privacy.html',
  'terms.html',
  'disclaimer.html',
  'styles.css',
  'app.js',
  'manifest.webmanifest',
  'data/apps.json',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first: fresh content when online, cached copy when offline.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // GitHub downloads and fonts go straight to network

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((cached) => cached || (req.mode === 'navigate' ? caches.match('index.html') : undefined))
      )
  );
});
