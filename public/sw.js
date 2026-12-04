/* MyFinance service worker.
   Goal: the app opens and works with no internet. Your data lives on the
   phone already, so we only need to keep the app files itself.

   - Built files (/_next/static, icons, OCR) never change for a given URL: cache first.
   - Pages: network first (so updates show up), fall back to the last copy.
   Bump VERSION to clear old copies. */

const VERSION = "v4";
const STATIC = `myfinance-static-${VERSION}`;
const PAGES = `myfinance-pages-${VERSION}`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.addAll(["/dashboard"]))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== STATIC && key !== PAGES)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

const isStatic = (url) =>
  url.pathname.startsWith("/_next/static/") ||
  url.pathname.startsWith("/ocr/") ||
  url.pathname.startsWith("/sounds/") ||
  /\/(icon|apple-icon)[^/]*\.png$/.test(url.pathname);

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (isStatic(url)) {
    event.respondWith(
      caches.open(STATIC).then(async (cache) => {
        const hit = await cache.match(request);

        if (hit) return hit;

        const response = await fetch(request);

        if (response.ok) cache.put(request, response.clone());

        return response;
      })
    );

    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();

            caches.open(PAGES).then((cache) => cache.put(request, copy));
          }

          return response;
        })
        .catch(async () => {
          const cache = await caches.open(PAGES);

          return (
            (await cache.match(request)) ||
            (await cache.match("/dashboard")) ||
            Response.error()
          );
        })
    );
  }
});
