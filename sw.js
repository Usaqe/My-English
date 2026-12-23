// Keeps a complete copy of the app on the phone. VERSION changes with every update.
const VERSION = 'me-2e71e3df96';
const FILES = ["./", "app.js", "checker.js", "data.js", "figtree-latin-400-normal.woff2", "figtree-latin-600-normal.woff2", "figtree-latin-700-normal.woff2", "figtree-latin-ext-400-normal.woff2", "figtree-latin-ext-600-normal.woff2", "figtree-latin-ext-700-normal.woff2", "gabarito-latin-600-normal.woff2", "gabarito-latin-ext-600-normal.woff2", "icon2-192.png", "icon2-512.png", "icon2-mask.png", "index.html", "manifest.json", "native.js", "phone.js", "scenes.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('me-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./').then(p => p || fetch(e.request)) : fetch(e.request))));
});
