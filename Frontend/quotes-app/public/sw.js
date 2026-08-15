const CACHE_NAME = 'soulfulscroll-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(() => {});
    })
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
});

self.addEventListener('fetch', (e) => {
  // Only intercept HTTP/HTTPS get requests (not sockets or API posts)
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) {
    return;
  }

  // Handle SPA navigation requests - serve index.html from cache
  const isNavigation = e.request.mode === 'navigate' || 
                       (e.request.method === 'GET' && e.request.headers.get('accept')?.includes('text/html'));
  if (isNavigation) {
    e.respondWith(
      caches.match('/index.html').then((cachedResponse) => {
        return cachedResponse || fetch(e.request).catch(() => cachedResponse);
      })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(e.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(e.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch((err) => {
          // Gracefully catch network failures (e.g. offline/interrupted connection)
          console.warn('Fetch failed for resource:', e.request.url, err);
          
          // Self-healing fallback: If this was a page request, return the cached index.html
          if (e.request.headers.get('accept')?.includes('text/html')) {
            return caches.match('/index.html');
          }
          
          return new Response('Network error occurred', {
            status: 480,
            headers: { 'Content-Type': 'text/plain' }
          });
        });
    })
  );
});
