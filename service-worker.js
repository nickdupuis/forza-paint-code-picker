const CACHE_NAME = "forza-paint-codes-v3";
const APP_SCOPE = "/forza-paint-code-picker/";
const CORE_ASSETS = [
  `${APP_SCOPE}colors.json`,
  `${APP_SCOPE}favicon.ico`,
  `${APP_SCOPE}manifest.webmanifest`,
];

async function precacheShell() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(CORE_ASSETS);

  const shellResponse = await fetch(APP_SCOPE);
  await cache.put(APP_SCOPE, shellResponse.clone());
  const html = await shellResponse.text();
  const assetUrls = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)]
    .map((match) => new URL(match[1], self.location.origin).toString());

  await cache.addAll([...new Set(assetUrls)]);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    precacheShell()
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("forza-paint-codes-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await caches.match(request, { ignoreVary: true });
    if (cached) {
      return cached;
    }
    throw error;
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request, { ignoreVary: true });
  if (cached) {
    return cached;
  }

  const response = await fetch(request);
  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      networkFirst(request).catch(() => caches.match(APP_SCOPE)),
    );
  } else if (
    request.url.includes("/assets/")
    || request.url.endsWith("/favicon.ico")
    || request.url.endsWith("/icon-192.png")
    || request.url.endsWith("/icon-512.png")
  ) {
    event.respondWith(cacheFirst(request));
  } else if (request.url.endsWith("/colors.json")) {
    event.respondWith(networkFirst(request));
  }
});
