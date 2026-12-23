const CACHE_VERSION = '__CHOP_CACHE_VERSION__';
const API_ORIGIN = '__CHOP_API_ORIGIN__';
const SHELL_CACHE = `chop-shell-${CACHE_VERSION}`;
const STATIC_CACHE = `chop-static-${CACHE_VERSION}`;

const PRECACHE_URLS = [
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

const BYPASS_PATH_PREFIXES = ['/api', '/admin', '/vendor', '/waitlist', '/unsubscribe', '/account/oauth'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const SENSITIVE_QUERY = /(?:^|[?&])(?:token|access_token|refresh_token|code|tx_ref|transaction_id|status)=/i;

function isApiOrigin(url) {
  return API_ORIGIN.startsWith('http') && url.origin === API_ORIGIN;
}

function isBypassPath(pathname) {
  const path = pathname.toLowerCase();
  return BYPASS_PATH_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

function isStaticAsset(url) {
  const path = url.pathname.toLowerCase();
  if (path.startsWith('/assets/') || path.startsWith('/icons/') || path.startsWith('/fonts/') || path.startsWith('/images/')) return true;
  return path === '/chop-logo.png' || path === '/chop-logo.jpg' || path === '/favicon.ico' || path === '/manifest.webmanifest' || path === '/offline.html';
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.all(
        PRECACHE_URLS.map((assetUrl) =>
          fetch(new Request(assetUrl, { cache: 'reload' }))
            .then((response) => (response.ok ? cache.put(assetUrl, response) : undefined))
            .catch(() => undefined)
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL_CACHE, STATIC_CACHE]);
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name.startsWith('chop-') && !keep.has(name)).map((name) => caches.delete(name)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

async function networkFirstNavigation(request) {
  try {
    return await fetch(request);
  } catch {
    const offline = await caches.match('/offline.html');
    return (
      offline ||
      new Response("Looks like you're offline. Reconnect to continue using CHOP.", {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      })
    );
  }
}

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.type === 'basic') {
    const cache = await caches.open(cacheName);
    cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok && (response.type === 'basic' || response.type === 'cors')) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (isApiOrigin(url)) return;
  if (request.headers.has('Authorization')) return;

  if (FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (isBypassPath(url.pathname)) return;
  if (SENSITIVE_QUERY.test(url.search)) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (!isStaticAsset(url)) return;

  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
});
