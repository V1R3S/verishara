// The service worker: after the first visit, the demo works with no connection.
// It keeps a copy of the site's own files, and never asks any other server for anything.
// The build fills in the list of files and a version.
const VERSION = "scam-ishara-/*VERSION*/";
const FILES = /*FILES*/;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(["./", ...FILES])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name !== VERSION).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});
// The network first, so a new version always wins. The kept copy only when there is no connection.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith(
    fetch(request).then((response) => {
      if (response.ok) { const copy = response.clone(); caches.open(VERSION).then((cache) => cache.put(request, copy)); }
      return response;
    }).catch(() => caches.match(request, { ignoreSearch: true }).then((kept) => kept ?? (request.mode === "navigate" ? caches.match(new URL("index.html", request.url.split("?")[0])) : Response.error()))),
  );
});
