import { getCurrentScope, onScopeDispose } from 'vue'

/**
 * Temporizador de inactividad: ejecuta `onTimeout` tras `timeoutMs`
 * sin llamadas a `reset()`. Se detiene automáticamente con el scope.
 */
export function useInactivityTimer(timeoutMs: number, onTimeout: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined

  function stop() {
    clearTimeout(timer)
    timer = undefined
  }

  function reset() {
    stop()
    timer = setTimeout(onTimeout, timeoutMs)
  }

  if (getCurrentScope()) onScopeDispose(stop)

  return { reset, stop }
}
