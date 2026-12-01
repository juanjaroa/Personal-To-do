import { readonly, ref } from 'vue'

export interface Toast {
  id: number
  message: string
  tone: 'info' | 'error'
}

const DEFAULT_DURATION_MS = 4000
const toasts = ref<Toast[]>([])
let nextId = 1

function dismiss(id: number) {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

/** Notificaciones breves y discretas (spec 11.6), compartidas por toda la app. */
export function useToast() {
  return {
    toasts: readonly(toasts),
    dismiss,
    show(message: string, tone: Toast['tone'] = 'info', durationMs = DEFAULT_DURATION_MS) {
      const id = nextId++
      toasts.value = [...toasts.value, { id, message, tone }]
      setTimeout(() => dismiss(id), durationMs)
      return id
    },
  }
}
