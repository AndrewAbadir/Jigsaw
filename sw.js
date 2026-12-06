// Only cache requested, versioned puzzle photos. Never cache game code or saves.
const CACHE = 'snapville-photos-v1';
const LIMIT = 80;
let pending = Promise.resolve();
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('snapville-photos-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const scope = new URL(self.registration.scope);
  if (event.request.method !== 'GET' || url.origin !== scope.origin ||
      !url.pathname.startsWith(scope.pathname) ||
      !/^assets\/images\/puzzle-\d+\.webp$/.test(url.pathname.slice(scope.pathname.length)) ||
      !/^[a-f0-9]{64}$/.test(url.searchParams.get('v') || '')) return;
  event.respondWith((async () => {
    let cache;
    try {
      cache = await caches.open(CACHE);
      const hit = await cache.match(event.request);
      if (hit) return hit;
    } catch {}
    const response = await fetch(event.request);
    if (cache && response.ok && response.headers.get('content-type')?.includes('image/webp')) {
      const copy = response.clone();
      pending = pending.catch(()=>{}).then(async () => {
        await cache.put(event.request, copy);
        const keys = await cache.keys();
        for (const key of keys.slice(0, Math.max(0, keys.length - LIMIT))) await cache.delete(key);
      });
      await pending.catch(()=>{});
    }
    return response;
  })());
});
