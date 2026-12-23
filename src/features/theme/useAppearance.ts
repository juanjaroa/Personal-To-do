import { readonly, ref } from 'vue'

/** Modo de color: el del sistema o uno forzado. Lo lee también index.html. */
export type ColorMode = 'light dark' | 'light' | 'dark'

const MODE_KEY = 'color-scheme'

function readMode(): ColorMode {
  try {
    return (localStorage.getItem(MODE_KEY) as ColorMode | null) ?? 'light dark'
  } catch {
    return 'light dark'
  }
}

const mode = ref<ColorMode>(readMode())

/** Modo claro/oscuro de la app, guardado en el dispositivo. */
export function useAppearance() {
  function setMode(value: ColorMode) {
    mode.value = value
    document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!.content = value
    try {
      if (value === 'light dark') localStorage.removeItem(MODE_KEY)
      else localStorage.setItem(MODE_KEY, value)
    } catch {
      // Sin almacenamiento disponible: el cambio dura hasta recargar.
    }
  }

  return { mode: readonly(mode), setMode }
}
