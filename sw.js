// Keivory Store: service worker
// Halaman selalu diambil versi terbaru dari internet. Salinan dipakai hanya saat offline.
// Data toko (Supabase) tidak pernah disimpan di sini.
const CACHE = 'keivory-v1'
const AWAL = ['/', '/manifest.json', '/icon-192.png', '/icon-512.png']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(AWAL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((k) => Promise.all(k.filter((x) => x.startsWith('keivory-') && x !== CACHE).map((x) => caches.delete(x))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (e) => {
  const r = e.request
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return
  const halaman = r.mode === 'navigate'
  e.respondWith(
    fetch(r)
      .then((h) => {
        if (h.ok && h.type === 'basic') {
          const salinan = h.clone()
          e.waitUntil(caches.open(CACHE).then((c) => c.put(halaman ? '/' : r, salinan)))
        }
        return h
      })
      .catch(() => caches.match(halaman ? '/' : r).then((h) => h || Response.error()))
  )
})
