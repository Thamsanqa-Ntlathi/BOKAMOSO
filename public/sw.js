/* Bokamoso service worker — network-first with a last-known-good HTML fallback. */
const CACHE = 'bokamoso-static-v2'
const INDEX_URL = new URL('index.html', self.registration.scope).toString()

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(['./manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png']),
    ),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  if (request.mode === 'navigate') {
    // Never prefer stale HTML: use the network first and save the last good
    // app shell so a later offline launch can still load the installed app.
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            event.waitUntil(caches.open(CACHE).then((cache) => cache.put(INDEX_URL, copy)))
          }
          return response
        })
        .catch(() => caches.match(INDEX_URL)),
    )
    return
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone()
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)))
        }
        return response
      })
      .catch(() => caches.match(request)),
  )
})
