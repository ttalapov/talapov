// Service worker: after the first visit the game also opens without a network.
// Code (HTML / CSS / JS) is fetched from the network when it answers quickly, so updates arrive at once;
// pictures are served from the cache. When you change a picture, bump VERSION so phones re-download it.
const VERSION = 'v1';
const CACHE = `autumn-forest-${VERSION}`;
const FILES = [
  './',
  'index.html',
  'manifest.json',
  'css/style.css',
  'js/assets.js',
  'js/audio.js',
  'js/config.js',
  'js/game.js',
  'js/input.js',
  'js/main.js',
  'js/render.js',
  'js/sprites.js',
  'js/ui.js',
  'assets/apple-touch-icon.png',
  'assets/armL.webp',
  'assets/armR.webp',
  'assets/bg.webp',
  'assets/body.webp',
  'assets/bushL.webp',
  'assets/bushR.webp',
  'assets/favicon.png',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/leaf1.webp',
  'assets/leaf2.webp',
  'assets/leaf3.webp',
  'assets/leaf4.webp',
  'assets/mush1.webp',
  'assets/mush2.webp',
  'assets/mush3.webp',
  'assets/star1.webp',
  'assets/star2.webp',
  'assets/star3.webp',
  'assets/star4.webp',
  'assets/star5.webp',
  'assets/star6.webp',
  'assets/star7.webp',
  'assets/star8.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('autumn-forest-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function fromNetwork(request, cache, timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), timeoutMs);
    fetch(request).then((response) => {
      clearTimeout(timer);
      if (response.ok) cache.put(request, response.clone());
      resolve(response);
    }, (err) => { clearTimeout(timer); reject(err); });
  });
}

async function respond(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true })
    || (request.mode === 'navigate' ? await cache.match('./') : undefined);
  const isPicture = new URL(request.url).pathname.includes('/assets/');
  if (isPicture && cached) return cached;
  try {
    return await fromNetwork(request, cache, cached ? 3000 : 15000); // slow Wi-Fi: fall back to the cache after 3 s
  } catch (err) {
    if (cached) return cached;
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(respond(request));
});
