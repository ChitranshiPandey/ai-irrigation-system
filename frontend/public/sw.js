const CACHE_NAME = "ai-irrigation-cache-v1";
const API_ORIGIN = "http://localhost:8000";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(["/"])));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Never intercept API calls -- let real errors surface instead of
  // silently falling back to cached HTML, which breaks JSON parsing.
  if (url.origin === API_ORIGIN) {
    return;
  }

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request).then((r) => r || caches.match("/")))
  );
});

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : { title: "Irrigation Alert", body: "New update" };
  event.waitUntil(
    self.registration.showNotification(data.title, { body: data.body, icon: "/icons/icon-192.png" })
  );
});





















// const CACHE_NAME = "ai-irrigation-cache-v1";

// self.addEventListener("install", (event) => {
//   event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(["/"])));
//   self.skipWaiting();
// });

// self.addEventListener("activate", (event) => {
//   event.waitUntil(
//     caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
//   );
//   self.clients.claim();
// });

// self.addEventListener("fetch", (event) => {
//   event.respondWith(fetch(event.request).catch(() => caches.match(event.request).then((r) => r || caches.match("/"))));
// });

// self.addEventListener("push", (event) => {
//   const data = event.data ? event.data.json() : { title: "Irrigation Alert", body: "New update" };
//   event.waitUntil(
//     self.registration.showNotification(data.title, {
//       body: data.body,
//       icon: "/icons/icon-192.png",
//     })
//   );
// });














// const CACHE_NAME = "ai-irrigation-cache-v1";
// const OFFLINE_URL = "/";

// self.addEventListener("install", (event) => {
//   event.waitUntil(
//     caches.open(CACHE_NAME).then((cache) => cache.addAll(["/"]))
//   );
//   self.skipWaiting();
// });

// self.addEventListener("activate", (event) => {
//   event.waitUntil(
//     caches.keys().then((keys) =>
//       Promise.all(
//         keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
//       )
//     )
//   );
//   self.clients.claim();
// });

// self.addEventListener("fetch", (event) => {
//   event.respondWith(
//     fetch(event.request).catch(() => caches.match(event.request).then((res) => res || caches.match(OFFLINE_URL)))
//   );
// });