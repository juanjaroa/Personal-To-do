import { readonly, ref } from 'vue'

export interface ToastAction {
  label: string
  run: () => unknown
}

export interface Toast {
  id: number
  message: string
  tone: 'info' | 'error'
  action?: ToastAction
}

const DEFAULT_DURATION_MS = 4000
/** Con una acción hace falta más tiempo para leer, decidir y pulsar. */
const ACTION_DURATION_MS = 8000

const toasts = ref<Toast[]>([])
const timers = new Map<number, ReturnType<typeof setTimeout>>()
let nextId = 1

function clearTimer(id: number) {
  clearTimeout(timers.get(id))
  timers.delete(id)
}

function dismiss(id: number) {
  clearTimer(id)
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

/** Inicia (o reinicia) la cuenta atrás de un aviso. */
function startTimer(id: number) {
  const toast = toasts.value.find((t) => t.id === id)
  if (!toast) return
  clearTimer(id)
  timers.set(id, setTimeout(() => dismiss(id), toast.action ? ACTION_DURATION_MS : DEFAULT_DURATION_MS))
}

/** Notificaciones breves y discretas (spec 11.6), compartidas por toda la app. */
export function useToast() {
  return {
    toasts: readonly(toasts),
    dismiss,
    /** Detiene la cuenta atrás mientras se usa el aviso (puntero o foco encima). */
    pause: clearTimer,
    resume: startTimer,
    show(message: string, tone: Toast['tone'] = 'info', action?: ToastAction) {
      const id = nextId++
      // Solo se puede deshacer lo último: un aviso nuevo sustituye al anterior.
      for (const previous of toasts.value) clearTimer(previous.id)
      toasts.value = [{ id, message, tone, action }]
      startTimer(id)
      return id
    },
  }
}
