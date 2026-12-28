// Keeps Pascal Pad on the device, so that it opens without the internet. A new version is fetched in the background and
// used the next time the page is opened.
const CACHE = 'pascalpad-eb758a641618', FILES = ["./", "app.js", "engine.js", "fonts/IBMPlexMono-Bold.woff2", "fonts/IBMPlexMono-Italic.woff2", "fonts/IBMPlexMono-Text.woff2", "fonts/IBMPlexSans-SemiBold-Latin1.woff2", "fonts/IBMPlexSans-Text-Latin1.woff2", "icon-192.png", "icon-32.png", "icon-512.png", "icon-apple.png", "icon-maskable.png", "index.html", "manifest.webmanifest"];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('pascalpad-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL('./', self.location);
  if (e.request.method !== 'GET' || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const kept = await c.match(e.request, { ignoreSearch: true });
    if (kept) return kept;
    return fetch(e.request);
  })());
});
