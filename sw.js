const prefix = 'mib-monitor-' + self.registration.scope + '-';
const cacheKey = prefix + 'v1';
const assets = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const paths = new Set(assets.map(path => new URL(path, self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheKey).then(cache => cache.addAll(assets)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(prefix) && k !== cacheKey).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  if (!paths.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheKey);
    try {
      const response = await fetch(event.request, {cache:'no-cache'});
      if (response.ok) await cache.put(url.href, response.clone());
      if (response.ok || response.status < 500) return response;
    } catch {}
    return (await cache.match(url.href)) || Response.error();
  })());
});
