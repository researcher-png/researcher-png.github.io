const CACHE_NAME = "snake-offline-v2";
const OFFLINE_PAGE = new URL("./offline.html", self.registration.scope).href;
const ASSETS = ["./banneroffline.png", "./icon.png", "./sounds/select.wav", "./sounds/lose.wav"]
    .map(path => new URL(path, self.registration.scope).href);

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(async cache => {
                await cache.add(OFFLINE_PAGE);
                await Promise.allSettled(ASSETS.map(asset => cache.add(asset)));
            })
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys.filter(key => key.startsWith("snake-offline-") && key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    const request = event.request;
    const url = new URL(request.url);

    if (url.origin !== self.location.origin) return;

    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request).catch(async () => {
                const cache = await caches.open(CACHE_NAME);
                return await cache.match(OFFLINE_PAGE) ||
                    new Response("Offline game unavailable.", {
                        status: 503
                    });
            })
        );
    } else if (ASSETS.includes(url.href)) {
        event.respondWith(
            fetch(request).catch(async () => {
                const cache = await caches.open(CACHE_NAME);
                return await cache.match(url.href) || Response.error();
            })
        );
    }
});
