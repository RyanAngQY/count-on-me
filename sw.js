const cacheName = 'count-on-me-v1';
const appFiles = ['./', './index.html', './app.css', './app.js', './school.js', './manifest.webmanifest', './icon.png', './icon-large.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(appFiles)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(names
    .filter((name) => name.startsWith('count-on-me-') && name !== cacheName)
    .map((name) => caches.delete(name)))));
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const localFile = appFiles.some((file) => new URL(file, self.registration.scope).pathname === url.pathname);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !localFile) return;
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(event.request, { ignoreSearch: true })) || Response.error();
  }));
});
