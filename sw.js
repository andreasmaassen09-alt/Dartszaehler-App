const CACHE = 'dartszaehler-v10';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const ownOrFont = url.origin === location.origin || /(^|\.)(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!ownOrFont) return;
  const keep = res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return res; };
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(keep).catch(() => caches.match(req).then(r => r || caches.match('index.html')))); return; }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(keep)));
});
