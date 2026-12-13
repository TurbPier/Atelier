/* Atelier · service worker : tout fonctionne hors ligne à la salle */
const CACHE = 'atelier-v12';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './js/figure.js', './js/data.js', './js/app.js', './js/vault.js', './fonts/unbounded.woff2', './fonts/manrope.woff2'];

// addAll est atomique : un fichier manquant ferait tout échouer, on ajoute un par un.
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(CORE.map(u => c.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Réseau d'abord pour les pages et scripts (mises à jour immédiates), cache en secours.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(e.request);
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); }
      return res;
    } catch (err) {
      const hit = await caches.match(e.request, { ignoreSearch: true });
      return hit || (await caches.match('./index.html')) || Response.error();
    }
  })());
});
