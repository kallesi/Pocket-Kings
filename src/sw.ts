/// <reference lib="webworker" />
declare const CACHE_NAME: string, FILES: string[]
const worker = globalThis as unknown as ServiceWorkerGlobalScope
worker.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((c) => c.addAll(FILES.map((path) => new Request(path, { cache: 'reload' }))))
      .then(() => worker.skipWaiting()),
  ),
)
worker.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('pocket-kings-') && k !== CACHE_NAME).map((k) => caches.delete(k)),
        ),
      )
      .then(() => worker.clients.claim()),
  ),
)
worker.addEventListener('fetch', (event) => {
  if (event.request.method === 'GET')
    event.respondWith(
      caches.match(event.request, { cacheName: CACHE_NAME }).then((r) => r || fetch(event.request)),
    )
})
