/* ShorolMoney service worker.
   Goal: the app opens and every page works with no internet. Your data
   lives on the phone already, so we only need to keep the app files.

   - Built files (/_next/static, icons, OCR) never change for a given URL: cache first.
   - Pages: network first (so updates show up), fall back to the saved copy.
   - Every page is saved once after install, then refreshed at most once a day,
     so a page you never opened still opens offline.
   Bump VERSION to clear old copies. */

const VERSION = "v11";
const STATIC = `myfinance-static-${VERSION}`;
const PAGES = `myfinance-pages-${VERSION}`;
const STAMP = "/__precache-stamp";
const DAY = 24 * 60 * 60 * 1000;

/* Every real page. Keep in step with the app/ folder. */
const ROUTES = [
  "/dashboard", "/budget", "/money", "/money/transactions", "/accounts", "/ahead",
  "/bank-holidays", "/calculators", "/cash-flow", "/coach", "/debt-plan", "/goals",
  "/insights", "/investments", "/net-worth", "/occasions", "/privacy", "/profile",
  "/profile/badges", "/profile/edit", "/recurring", "/reminders", "/reports",
  "/retire", "/settings", "/settings/country", "/settings/currency",
  "/settings/language", "/somiti", "/tax", "/tax/summary", "/terms", "/trip-split", "/zakat",
  "/vision", "/opportunities",
];

/* A redirected answer cannot be used for a page load later, so rebuild it plain. */
async function plain(response) {
  if (!response.redirected) return response;

  return new Response(await response.blob(), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

async function saveAll() {
  const pages = await caches.open(PAGES);
  const files = await caches.open(STATIC);

  for (const route of ROUTES) {
    try {
      const response = await fetch(route, { cache: "reload" });

      if (!response.ok) continue;

      const copy = await plain(response);
      const html = await copy.clone().text();

      await pages.put(route, copy);

      /* The page's own script and style files, so it can run offline */
      const found = new Set(html.match(/\/_next\/static\/[^"'\\\s)<>]+/g) || []);

      for (const file of found) {
        if (await files.match(file)) continue;

        try {
          const asset = await fetch(file);

          if (asset.ok) await files.put(file, asset);
        } catch {
          /* try again next time */
        }
      }
    } catch {
      /* offline or one page failed: keep going */
    }
  }

  await pages.put(STAMP, new Response(String(Date.now())));
}

async function saveAllIfDue() {
  const pages = await caches.open(PAGES);
  const stamp = await pages.match(STAMP);

  if (stamp && Date.now() - Number(await stamp.text()) < DAY) return;

  await saveAll();
}

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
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
      .then(() => saveAllIfDue())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "precache") {
    event.waitUntil(saveAllIfDue());
  }
});

const isStatic = (url) =>
  url.pathname.startsWith("/_next/static/") ||
  url.pathname.startsWith("/ocr/") ||
  url.pathname.startsWith("/sounds/") ||
  url.pathname.startsWith("/covers/") ||
  url.pathname.startsWith("/promo/") ||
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
        .then(async (response) => {
          if (response.ok) {
            const copy = await plain(response);
            const cache = await caches.open(PAGES);

            cache.put(url.pathname, copy.clone());

            return copy;
          }

          return response;
        })
        .catch(async () => {
          const cache = await caches.open(PAGES);

          return (
            (await cache.match(url.pathname)) ||
            (await cache.match("/dashboard")) ||
            Response.error()
          );
        })
    );

    return;
  }

  /* Page data that Next.js asks for when you tap a link. Offline, let it fail
     so Next opens the page the normal way, which we have saved above. */
});
