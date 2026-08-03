const CACHE = 'atelier-v4';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const IMGS = [
  './img/cin-0.jpg',
  './img/cin-1.jpg',
  './img/cm-0.jpg',
  './img/cm-1.jpg',
  './img/cp-0.jpg',
  './img/cp-1.jpg',
  './img/da-0.jpg',
  './img/da-1.jpg',
  './img/dc-0.jpg',
  './img/dc-1.jpg',
  './img/di-0.jpg',
  './img/di-1.jpg',
  './img/dm-0.jpg',
  './img/dm-1.jpg',
  './img/el-0.jpg',
  './img/el-1.jpg',
  './img/et-0.jpg',
  './img/et-1.jpg',
  './img/eto-0.jpg',
  './img/eto-1.jpg',
  './img/fm-0.jpg',
  './img/fm-1.jpg',
  './img/fp-0.jpg',
  './img/fp-1.jpg',
  './img/ht-0.jpg',
  './img/ht-1.jpg',
  './img/lca-0.jpg',
  './img/lca-1.jpg',
  './img/lcl-0.jpg',
  './img/lcl-1.jpg',
  './img/ma-0.jpg',
  './img/ma-1.jpg',
  './img/mi-0.jpg',
  './img/mi-1.jpg',
  './img/mp-0.jpg',
  './img/mp-1.jpg',
  './img/oi-0.jpg',
  './img/oi-1.jpg',
  './img/pc-0.jpg',
  './img/pc-1.jpg',
  './img/pp-0.jpg',
  './img/pp-1.jpg',
  './img/rb-0.jpg',
  './img/rb-1.jpg',
  './img/rh-0.jpg',
  './img/rh-1.jpg',
  './img/rj-0.jpg',
  './img/rj-1.jpg',
  './img/sdt-0.jpg',
  './img/sdt-1.jpg',
  './img/sq-0.jpg',
  './img/sq-1.jpg',
  './img/ta-0.jpg',
  './img/ta-1.jpg',
  './img/th-0.jpg',
  './img/th-1.jpg',
  './img/tv-0.jpg',
  './img/tv-1.jpg'
];

// addAll est atomique : un seul fichier manquant ferait echouer tout le cache.
// On met donc les fichiers en cache un par un, en tolerant les echecs.
async function fill(cache, list) {
  await Promise.all(list.map(u => cache.add(u).catch(() => {})));
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);          // le coeur doit reussir
    await fill(c, IMGS);           // les images sont tolerantes
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const hit = await caches.match(e.request);
    if (hit) return hit;
    try {
      const res = await fetch(e.request);
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      const fb = await caches.match('./index.html');
      return fb || Response.error();
    }
  })());
});
