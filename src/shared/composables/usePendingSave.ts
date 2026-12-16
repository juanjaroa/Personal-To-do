import { readonly, ref } from 'vue'

/** Por debajo de este tiempo no se muestra nada, para evitar parpadeos. */
const VISIBLE_AFTER_MS = 400
const SLOW_AFTER_MS = 3000

/**
 * Estado de un guardado en curso. Nunca lo cancela ni lo repite: si el
 * almacenamiento tarda, la escritura puede terminar después y repetirla
 * crearía duplicados.
 */
export function usePendingSave() {
  const progress = ref<'idle' | 'saving' | 'slow'>('idle')
  let busy = false

  /** Ejecuta el guardado, o no hace nada si hay otro en curso. */
  async function run(save: () => Promise<void>): Promise<void> {
    if (busy) return
    busy = true
    const visible = setTimeout(() => (progress.value = 'saving'), VISIBLE_AFTER_MS)
    const slow = setTimeout(() => (progress.value = 'slow'), SLOW_AFTER_MS)
    try {
      await save()
    } finally {
      clearTimeout(visible)
      clearTimeout(slow)
      progress.value = 'idle'
      busy = false
    }
  }

  return { progress: readonly(progress), run }
}
