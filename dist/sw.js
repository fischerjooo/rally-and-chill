'use strict';
// Each Pages preview gets its own cache and worker. The separator after
// the scope keeps a stable release from deleting nested beta caches.
const scope = self.registration.scope;
const prefix = 'rally-rama:' + scope + '@';
const cacheName = prefix + 'BUILD_REVISION';
const files = [
  './', 'index.html', 'manifest.webmanifest', 'pwa.js',
  'icons/180.png', 'icons/192.png', 'icons/512.png', 'icons/maskable-512.png',
  'valley.webp', 'rally.webp', 'horizons.webp',
  'radio.js', 'type.js', 'motor.js', 'soft.js', 'inside.js', 'celica.js',
  'botany.js', 'route.js', 'terrain.js', 'skyline.js', 'cockpit.js', 'drive.js',
  'season.js', 'career.js', 'journey.js', 'service.js', 'bay.js', 'wheelbay.js', 'pit.js', 'special.js', 'rally.js', 'rally-ui.js', 'league.js', 'book.js', 'gamepad.js', 'hud.js'
];
const shell = new Set(files.map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  // Stage all resources together. Keep the existing worker in control
  // until the player accepts the update or closes all open game tabs.
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...shell].map(url => new Request(url, {cache:'reload'})));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = url.hash = '';
  // Live beta listings, screenshots and other projects remain untouched.
  if (!shell.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(url.href)) || fetch(event.request);
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'activate') event.waitUntil(self.skipWaiting());
});
