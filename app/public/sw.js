// Offline support: app shell cached on install, pictures cached as they are viewed.
const V = 'wf-v6';
const SHELL = ['/', '/app.css', '/app.js', '/timer.js', '/content.json', '/manifest.webmanifest', '/fonts/cairo-ar.woff2', '/fonts/cairo-latin.woff2', '/icons/icon-192.png', '/privacy.html'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const isMedia = /\.(jpg|png|pdf|woff2)$/.test(u.pathname);
  if (isMedia) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(V).then((c) => c.put(e.request, cp)); } return r; })));
  } else {
    // pages, code and content: network first so updates show up, cache when offline
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(V).then((c) => c.put(e.request, cp)); } return r; })
      .catch(() => caches.match(e.request).then((hit) => hit || caches.match('/'))));
  }
});
