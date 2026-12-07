// The site used to be a PWA. This replaces the old service worker for
// returning visitors: it clears its caches, unregisters itself and reloads
// open tabs so they get the current site from the network.
self.addEventListener("install", () => self.skipWaiting())
self.addEventListener("activate", (event) => {
    event.waitUntil(
        (async () => {
            for (const key of await caches.keys()) await caches.delete(key)
            await self.registration.unregister()
            const windows = await self.clients.matchAll({ type: "window" })
            for (const client of windows) client.navigate(client.url)
        })()
    )
})
