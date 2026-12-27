/* Macht den Trainer offline nutzbar. Mit Internet wird immer zuerst die neueste Fassung geladen. */
const LAGER = 'fachgespraech-v2';
const DATEIEN = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(namen => Promise.all(namen.filter(n => n.startsWith('fachgespraech-') && n !== LAGER).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(e.request, {cache: 'no-cache'}).then(antwort => {
      if (antwort.ok) {
        const kopie = antwort.clone();
        e.waitUntil(caches.open(LAGER).then(c => c.put(e.request, kopie)));
      }
      return antwort;
    }).catch(() => caches.match(e.request, {ignoreSearch: true})
      .then(treffer => treffer || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
