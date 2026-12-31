// keeps a copy of the app so it opens with no signal. It never sees your entries: those live in localStorage.
// the page itself is fetched fresh when there's a connection, so a deploy shows up on the next open
const CACHE = 'pocket-1';
const FILES = ['./', 'manifest.json', 'libre-franklin.woff2', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // only this app's own old caches: the rest of the site shares the same storage
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('pocket-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const fresh = async () => {
  const res = await fetch('./', { cache: 'no-cache', signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(res.status);
  const cache = await caches.open(CACHE);
  await cache.put('./', res.clone());
  return res;
};

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') e.respondWith(fresh().catch(() => caches.match('./')));
  else e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
