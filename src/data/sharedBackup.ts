/**
 * Copia recibida desde el menú Compartir del sistema: el service worker
 * (public/share-target.js) la deja en la caché. Se lee una sola vez.
 */
const CACHE = 'vinnie-compartido'
const KEY = '/copia-compartida'

export async function takeSharedBackup(): Promise<string | null> {
  if (typeof caches === 'undefined') return null
  const cache = await caches.open(CACHE)
  const response = await cache.match(KEY)
  if (!response) return null
  const text = await response.text()
  await cache.delete(KEY)
  return text
}
