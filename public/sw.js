const BASE_PATH = '__BASE_PATH__';
const BUILD_VERSION = '__BUILD_VERSION__';
const PRECACHE_URLS = __PRECACHE_URLS__;

const SHELL_CACHE = `alimentos-shell-${BUILD_VERSION}`;
const RUNTIME_CACHE = `alimentos-runtime-${BUILD_VERSION}`;
const IMAGE_CACHE = `alimentos-images-${BUILD_VERSION}`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([SHELL_CACHE, RUNTIME_CACHE, IMAGE_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (!validCaches.has(key)) {
              return caches.delete(key);
            }
            return Promise.resolve(false);
          }),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function isSkippableRequest(url, request) {
  if (request.method !== 'GET') return true;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;
  if (url.pathname.includes('/api/')) return true;
  if (
    url.pathname.includes('/@vite') ||
    url.pathname.includes('/@react-refresh') ||
    url.pathname.includes('/__vite_ping') ||
    url.searchParams.has('t')
  ) {
    return true;
  }
  return false;
}

self.addEventListener('fetch', (event) => {
  const {request} = event;
  const url = new URL(request.url);

  if (isSkippableRequest(url, request)) {
    return;
  }

  // App navigation: Network first with instant offline App Shell fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            const copy = networkRes.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
          }
          return networkRes;
        })
        .catch(async () => {
          const cachedExact = await caches.match(request);
          if (cachedExact) return cachedExact;
          const cachedIndex = await caches.match(`${BASE_PATH}index.html`);
          if (cachedIndex) return cachedIndex;
          return caches.match(BASE_PATH);
        }),
    );
    return;
  }

  // Open Food Facts product API / proxy responses: Network first, cache fallback
  if (
    url.hostname.includes('openfoodfacts.org') ||
    url.hostname.includes('workers.dev')
  ) {
    event.respondWith(
      fetch(request)
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            const copy = networkRes.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          }
          return networkRes;
        })
        .catch(() => caches.match(request)),
    );
    return;
  }

  // Product photos & Google Fonts: Cache first / stale-while-revalidate
  if (
    request.destination === 'image' ||
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com')
  ) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((res) => {
            if (res && (res.ok || res.type === 'opaque')) {
              cache.put(request, res.clone());
            }
            return res;
          })
          .catch(() => cached);
        return cached || networkPromise;
      }),
    );
    return;
  }

  // Local static shell assets (JS, CSS, manifest, icons): Cache first with background refresh
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetchPromise = fetch(request)
          .then((networkRes) => {
            if (networkRes && networkRes.ok) {
              const copy = networkRes.clone();
              caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
            }
            return networkRes;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      }),
    );
  }
});
