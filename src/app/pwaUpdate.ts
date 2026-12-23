/**
 * Registro único del service worker y estado de las actualizaciones, compartido
 * por el aviso flotante (UpdatePrompt.vue) y Ajustes > Acerca de. useRegisterSW
 * solo debe llamarse una vez: cada llamada registra el service worker.
 */
import { useRegisterSW } from 'virtual:pwa-register/vue'

export type UpdateCheck = 'available' | 'latest' | 'unavailable' | 'offline'

let registration: ServiceWorkerRegistration | undefined
let state: ReturnType<typeof useRegisterSW> | undefined

const INSTALL_TIMEOUT_MS = 10_000

/** Espera a que termine de instalarse el service worker nuevo (con tope). */
function installed(worker: ServiceWorker): Promise<boolean> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), INSTALL_TIMEOUT_MS)
    const check = () => {
      if (worker.state === 'installed' || worker.state === 'activated') {
        clearTimeout(timer)
        resolve(true)
      } else if (worker.state === 'redundant') {
        clearTimeout(timer)
        resolve(false)
      }
    }
    worker.addEventListener('statechange', check)
    check()
  })
}

/** Pregunta al servidor si hay una versión nueva y la deja lista para aplicar. */
async function checkForUpdate(): Promise<UpdateCheck> {
  if (!registration) return 'unavailable'
  if (!navigator.onLine) return 'offline'
  try {
    await registration.update()
  } catch {
    return 'offline'
  }
  if (registration.waiting) return 'available'
  const installing = registration.installing
  if (installing && (await installed(installing))) return 'available'
  return 'latest'
}

export function usePwaUpdate() {
  state ??= useRegisterSW({
    onRegisteredSW(_url, reg) {
      registration = reg
    },
  })
  return { ...state, checkForUpdate }
}
