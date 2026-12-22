import { readonly, ref } from 'vue'
import { DEFAULT_THEME } from './themes'

/** Modo de color: el del sistema o uno forzado. Lo lee también index.html. */
export type ColorMode = 'light dark' | 'light' | 'dark'

const THEME_KEY = 'theme'
const MODE_KEY = 'color-scheme'

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Sin almacenamiento disponible: el cambio dura hasta recargar.
  }
}

const theme = ref(read(THEME_KEY) ?? DEFAULT_THEME)
const mode = ref((read(MODE_KEY) as ColorMode | null) ?? 'light dark')

/** Propuesta de color aplicada a toda la app y modo claro/oscuro, guardados en el dispositivo. */
export function useThemeProposal() {
  function setTheme(id: string) {
    theme.value = id
    if (id === DEFAULT_THEME) {
      delete document.documentElement.dataset.theme
      write(THEME_KEY, null)
    } else {
      document.documentElement.dataset.theme = id
      write(THEME_KEY, id)
    }
  }

  function setMode(value: ColorMode) {
    mode.value = value
    document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!.content = value
    write(MODE_KEY, value === 'light dark' ? null : value)
  }

  return { theme: readonly(theme), mode: readonly(mode), setTheme, setMode }
}
