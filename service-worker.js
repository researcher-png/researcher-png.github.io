
const CACHE_NAME = "snake-offline-v1";
const OFFLINE_PAGE = new URL("./offline.html", self.registration.scope).href;

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.add(OFFLINE_PAGE))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
    const request = event.request;

    if (request.mode !== "navigate") return;

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(request).catch(async () => {
            const cache = await caches.open(CACHE_NAME);
            return await cache.match(OFFLINE_PAGE) ||
                new Response("Offline game unavailable.", {
                    status: 503
                });
        })
    );
});
