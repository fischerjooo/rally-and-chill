'use strict';
// Each Pages preview gets its own cache and worker. The separator after
// the scope keeps a stable release from deleting nested beta caches.
const scope = self.registration.scope;
const prefix = 'rally-and-chill:' + scope + '@';
const cacheName = prefix + 'BUILD_REVISION';
// Packaging inserts the exact track inventory. A code-only update can
// keep the music already heard, even when the next drive starts offline.
const musicName = prefix + 'music-' + 'MUSIC_REVISION';
const songs = new Map([/*MUSIC_FILES*/].map(([path,size])=>[new URL(path,scope).href,size]));
const files = [
  './', 'index.html', 'manifest.webmanifest', 'pwa.js',
  'icons/180.png', 'icons/192.png', 'icons/512.png', 'icons/maskable-512.png',
  'valley.webp', 'rally.webp', 'horizons.webp',
  'radio.js', 'type.js', 'motor.js', 'soft.js', 'inside.js', 'celica.js',
  'botany.js', 'route.js', 'terrain.js', 'skyline.js', 'cockpit.js', 'drive.js',
  'season.js', 'career.js', 'journey.js', 'service.js', 'bay.js', 'wheelbay.js', 'pit.js', 'special.js', 'rally.js', 'rally-ui.js', 'league.js', 'book.js', 'gamepad.js', 'guide.js', 'hud.js'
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
      if (key.startsWith(prefix) && key !== cacheName && key !== musicName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

// Check the decoded length when the host uses chunking or compression.
async function saveSong(cache,url,response) {
  const size = songs.get(url);
  const length = response.headers.get('content-length');
  if (length && !response.headers.get('content-encoding')) {
    if (Number(length)===size) await cache.put(url,response);
  } else {
    const data = await response.arrayBuffer();
    if (data.byteLength===size) await cache.put(url,new Response(data,{headers:{'Content-Type':'audio/mpeg'}}));
  }
}

// Never download a song during installation. A full Web Audio request
// can fill its one cache slot while playback receives the original stream.
async function track(request) {
  const url = request.url;
  let cache;
  try {
    cache = await caches.open(musicName);
    const saved = await cache.match(url);
    if (saved) return {response:saved};
  // Playback still works if the browser blocks storage.
  } catch {}
  const response = await fetch(request);
  if (cache && response.status===200 && !response.redirected &&
      /^(audio\/(mpeg|mp3)|application\/octet-stream)\b/i.test(response.headers.get('content-type'))) {
    return {response, write:saveSong(cache,url,response.clone())};
  }
  return {response};
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (songs.has(event.request.url) && !event.request.headers.has('range')) {
    const play = track(event.request);
    event.respondWith(play.then(result=>result.response));
    // Quota errors must not interrupt the song or retry its download.
    event.waitUntil(play.then(result=>result.write).catch(()=>{}));
    return;
  }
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
