import { nextTick, onBeforeUnmount, watch, type Ref, type WatchSource } from 'vue'

interface AutoGrowOptions {
  minRows?: number
  maxRows?: number
}

/**
 * Ajusta la altura de un textarea a su contenido entre `minRows` y `maxRows`
 * líneas; por encima aparece el scroll. Si el usuario lo redimensiona a mano,
 * se respeta su altura hasta llamar a `reset()`.
 */
export function useAutoGrow(
  textarea: Readonly<Ref<HTMLTextAreaElement | null>>,
  value: WatchSource<string>,
  { minRows = 2, maxRows = 6 }: AutoGrowOptions = {},
) {
  let autoHeight = 0
  let userResized = false

  function bounds(el: HTMLTextAreaElement) {
    const style = getComputedStyle(el)
    const lineHeight = parseFloat(style.lineHeight)
    const extra =
      parseFloat(style.paddingBlockStart) +
      parseFloat(style.paddingBlockEnd) +
      parseFloat(style.borderBlockStartWidth) +
      parseFloat(style.borderBlockEndWidth)
    return { min: minRows * lineHeight + extra, max: maxRows * lineHeight + extra }
  }

  function fit() {
    const el = textarea.value
    if (!el || userResized || el.offsetParent === null) return
    const { min, max } = bounds(el)
    // Vacío: el texto de ejemplo (placeholder) no debe hacer crecer el campo
    if (el.value === '') {
      el.style.blockSize = `${min}px`
      autoHeight = el.offsetHeight
      return
    }
    el.style.blockSize = 'auto'
    // scrollHeight incluye el padding; se suman los bordes (box-sizing: border-box)
    const content = el.scrollHeight + (el.offsetHeight - el.clientHeight)
    const height = Math.min(Math.max(content, min), max)
    el.style.blockSize = `${height}px`
    autoHeight = el.offsetHeight
  }

  // Distingue el redimensionado manual de los ajustes propios y ajusta al hacerse visible.
  const observer = new ResizeObserver(() => {
    const el = textarea.value
    if (!el || el.offsetHeight === 0) return
    if (autoHeight === 0) fit()
    else if (Math.abs(el.offsetHeight - autoHeight) > 1) userResized = true
  })

  watch(
    textarea,
    (el, previous) => {
      if (previous) observer.unobserve(previous)
      if (el) {
        observer.observe(el)
        fit()
      }
    },
    { immediate: true },
  )
  watch(value, () => nextTick(fit))
  onBeforeUnmount(() => observer.disconnect())

  /** Vuelve al ajuste automático (p. ej. al abrir otra tarea). */
  function reset() {
    userResized = false
    autoHeight = 0
    nextTick(fit)
  }

  return { reset }
}
