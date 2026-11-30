const CACHE_NAME = 'ethio-smart-store-v4'; // ቨርዥኑን ወደ v4 ከፍ አድርገነዋል
const ASSETS = [
  './',
  './index.html',
  './app.html',
  './manifest.json',
  './play_store_512.png'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  return self.clients.claim();
});

// ኢንተርኔት ሲኖር አዲሱን ፋይል አምጥቶ Cache ውስጥ የሚያድስ (Dynamic Cache Update)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  e.respondWith(
    fetch(e.request)
      .then((networkResponse) => {
        // አዲሱን ትክክለኛ ፋይል ወደ Cache ውስጥ ማስቀመጥ
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(e.request, responseClone);
        });
        return networkResponse;
      })
      .catch(() => {
        // ኢንተርኔት ከሌለ ከታደሰው Cache ውስጥ ማምጣት
        return caches.match(e.request);
      })
  );
});
