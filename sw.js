importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
// KS trig – Gadget Store service worker
// Network-first so site updates show immediately; cache is only an offline fallback.
// OneSignal push handling is imported above so this single worker serves both the
// PWA offline cache and OneSignal push (avoids two workers fighting over one scope).
const CACHE = 'kstrig-v2';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add('./')).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
