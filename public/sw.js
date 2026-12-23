/* CHOP Service Worker — Safe Static Shell & Offline Fallback */
const CACHE_VERSION = '__CHOP_CACHE_VERSION__';
const SHELL_CACHE = `chop-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `chop-static-${CACHE_VERSION}`;

const PRECACHE_URLS = /*__CHOP_PRECACHE_URLS__*/ [
  '/offline.html',
  '/manifest.webmanifest',
  '/chop-logo.png',
  '/chop-logo.jpg',
  '/favicon.ico',
  '/icons/favicon-16x16.png',
  '/icons/favicon-32x32.png',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/icon-maskable-512x512.png',
];

const SENSITIVE_PATH_PREFIXES = [
  '/auth',
  '/rest',
  '/storage',
  '/functions',
  '/realtime',
  '/api',
];

const BLOCKED_HOSTNAME_PARTS = [
  'supabase',
  'paystack',
  'flutterwave',
  'stripe',
  'accounts.google',
];

function isSensitiveRequest(request, url) {
  if (request.method !== 'GET') return true;
  if (request.headers && request.headers.has('Authorization')) return true;

  const pathname = url.pathname.toLowerCase();
  if (SENSITIVE_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return true;
  }

  const host = url.hostname.toLowerCase();
  if (BLOCKED_HOSTNAME_PARTS.some((part) => host.includes(part))) {
    return true;
  }

  const search = url.search.toLowerCase();
  if (
    search.includes('token=') ||
    search.includes('access_token=') ||
    search.includes('refresh_token=') ||
    search.includes('code=')
  ) {
    return true;
  }

  return false;
}

function isFontAsset(url) {
  return (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  );
}

function isStaticAsset(url) {
  const path = url.pathname.toLowerCase();
  return (
    path.startsWith('/assets/') ||
    path.startsWith('/icons/') ||
    path === '/chop-logo.png' ||
    path === '/chop-logo.jpg' ||
    path === '/favicon.ico' ||
    path === '/manifest.webmanifest' ||
    path === '/offline.html' ||
    /\.(?:js|css|woff2?|png|jpg|jpeg|webp|svg|ico)$/.test(path)
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(async (cache) => {
      const uniqueUrls = Array.from(new Set(PRECACHE_URLS));
      await Promise.all(
        uniqueUrls.map(async (assetUrl) => {
          try {
            const response = await fetch(new Request(assetUrl, { cache: 'reload' }));
            if (response && response.ok) {
              await cache.put(assetUrl, response);
            }
          } catch {
            // Skip individual optional precache failure cleanly rather than aborting install
          }
        })
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      const validNames = new Set([SHELL_CACHE, RUNTIME_CACHE]);
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith('chop-') && !validNames.has(name))
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') {
    return;
  }

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return;
  }

  if (isSensitiveRequest(request, url)) {
    return;
  }

  // Navigation requests: strictly network-first, falling back ONLY to branded offline page
  // so stale prices, vendor availability, auth state, or orders are never masqueraded as live.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);
          return networkResponse;
        } catch {
          const cachedOffline = await caches.match('/offline.html');
          if (cachedOffline) {
            return cachedOffline;
          }
          return new Response("Looks like you're offline. Reconnect to continue using CHOP.", {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        }
      })()
    );
    return;
  }

  // Google Fonts: safe stale-while-revalidate for typography
  if (isFontAsset(url)) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
    return;
  }

  // Same-origin static assets only: cache-first with network population
  if (url.origin === self.location.origin && isStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then(async (cached) => {
        if (cached) {
          return cached;
        }
        try {
          const response = await fetch(request);
          if (response && response.ok && response.type === 'basic') {
            const cache = await caches.open(
              url.pathname.startsWith('/assets/') ? SHELL_CACHE : RUNTIME_CACHE
            );
            cache.put(request, response.clone());
          }
          return response;
        } catch {
          if (url.pathname === '/offline.html') {
            return caches.match('/offline.html');
          }
          return new Response('', { status: 504, statusText: 'Offline' });
        }
      })
    );
  }
});
