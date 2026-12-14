// Keeps every file of the app on the device, so it opens and works with no connection.
const VERSION = 'b9a58d5f4731';
const CACHE = 'lcx-' + VERSION, FONTS = 'lcx-fonts';
const FILES = ["./", "index.html", "manifest.webmanifest", "data.json", "figs/fig-0-2.png", "figs/fig-0-3.png", "figs/fig-1-1.png", "figs/fig-1-2.png", "figs/fig-1-3.png", "figs/fig-1-4.png", "figs/fig-1-5.png", "figs/fig-1-6.png", "figs/fig-1-7.png", "figs/fig-1-8.png", "figs/fig-10-1.png", "figs/fig-10-2.png", "figs/fig-10-3.png", "figs/fig-11-1.png", "figs/fig-12-1.png", "figs/fig-2-1.png", "figs/fig-2-2.png", "figs/fig-2-3.png", "figs/fig-2-4.png", "figs/fig-2-5.png", "figs/fig-2-6.png", "figs/fig-2-7.png", "figs/fig-3-1.png", "figs/fig-3-2.png", "figs/fig-3-3.png", "figs/fig-3-4.png", "figs/fig-3-5.png", "figs/fig-4-1.png", "figs/fig-4-2.png", "figs/fig-4-3.png", "figs/fig-5-1.png", "figs/fig-5-2.png", "figs/fig-5-3.png", "figs/fig-6-1.png", "figs/fig-6-2.png", "figs/fig-6-3.png", "figs/fig-7-1.png", "figs/fig-7-2.png", "figs/fig-7-3.png", "figs/fig-8-1.png", "figs/fig-8-2.png", "figs/fig-9-1.png", "figs/fig-9-2.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('lcx-') && k !== CACHE && k !== FONTS).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    // the app's own files: from the device first, the network only for anything not stored
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const page = (await cache.match('./')) || (await cache.match('index.html'));
        if (page) return page;
      }
      return fetch(req);
    })());
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    // the web font is kept once it has loaded; without it the phone's own font is used
    e.respondWith((async () => {
      const cache = await caches.open(FONTS);
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
        return res;
      } catch (err) {
        return Response.error();
      }
    })());
  }
});
