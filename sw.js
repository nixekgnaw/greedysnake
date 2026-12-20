// Service worker for Greedy Snake.
// Strategy: network first, cache as a fallback. Players always get the newest
// release when they are online, and the last version they played when offline.
// Bump CACHE_VERSION when the list of core files changes.
const CACHE_VERSION = 'greedysnake-v1';

// Files needed to start the game with no network.
const CORE_FILES = [
  './',
  'index.html',
  'style.css',
  'game.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(CORE_FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  // Remove caches left by older versions of this service worker.
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  // Only handle same-origin GET requests; everything else goes to the network untouched.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        // Keep a copy of good responses for offline play.
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;
        // A page load with no network and no cached copy falls back to the game page.
        if (request.mode === 'navigate') return caches.match('index.html');
        return Response.error();
      }),
  );
});
