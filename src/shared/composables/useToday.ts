import { readonly, ref } from 'vue'
import { toDateKey } from '@/domain'

const CHECK_INTERVAL_MS = 30_000

const today = ref(toDateKey(new Date()))
let started = false

function refresh() {
  today.value = toDateKey(new Date())
}

/**
 * Fecha actual compartida. Se actualiza al pasar la medianoche y al volver a la
 * app, que puede quedar abierta varios días (PWA instalada).
 */
export function useToday() {
  if (!started) {
    started = true
    setInterval(refresh, CHECK_INTERVAL_MS)
    document.addEventListener('visibilitychange', refresh)
  }
  return readonly(today)
}
