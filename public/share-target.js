/*
 * Destino de «Compartir» (Web Share Target, ver share_target en vite.config.ts).
 * Android envía el archivo compartido (p. ej. una copia desde WhatsApp) como POST
 * a /importar-copia. Se guarda en la caché y se abre Ajustes, que lo importa.
 * Se carga en el service worker con importScripts, antes de las rutas de Workbox.
 */
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'POST' || url.pathname !== '/importar-copia') return
  event.respondWith(
    (async () => {
      try {
        const data = await event.request.formData()
        const file = data.get('copia')
        if (file && typeof file !== 'string') {
          const cache = await caches.open('vinnie-compartido')
          await cache.put('/copia-compartida', new Response(file))
        }
      } catch {
        // Ajustes avisará de que no llegó ninguna copia
      }
      return Response.redirect('/ajustes?copia=compartida', 303)
    })(),
  )
})
