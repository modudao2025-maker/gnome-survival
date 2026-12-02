/* GNOME SURVIVAL offline cache.
   - Page (index.html): network first, so every deploy shows up right away; cache only when offline.
   - Art / music / sfx: served from cache, refreshed in the background.
   - Never caches anything from other sites (RPC, Google, wallet). */
const CACHE = 'rift-runner-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html')) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./'))));
    return;
  }
  if (req.headers.has('range') || /\/assets\/(music|video)\//.test(url.pathname)) return;
  if (url.pathname.includes('/assets/') || /icon-\d+\.png$|manifest\.webmanifest$/.test(url.pathname)) {
    e.respondWith(caches.open(CACHE).then(ca => ca.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok && r.status === 200) ca.put(req, r.clone()).catch(() => {}); return r; }).catch(() => hit);
      return hit || net;
    })));
  }
});
