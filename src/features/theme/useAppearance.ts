import { readonly, ref } from 'vue'
import {
  type Appearance,
  appearanceAttributes,
  type AppearanceKey,
  DEFAULT_APPEARANCE,
  parseAppearance,
} from './options'

/** Modo de color: el del sistema o uno forzado. Lo lee también index.html. */
export type ColorMode = 'light dark' | 'light' | 'dark'

const APPEARANCE_KEY = 'apariencia'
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

const appearance = ref<Appearance>(parseAppearance(read(APPEARANCE_KEY)))
const mode = ref((read(MODE_KEY) as ColorMode | null) ?? 'light dark')

function apply(value: Appearance) {
  for (const [attribute, option] of Object.entries(appearanceAttributes(value))) {
    document.documentElement.setAttribute(attribute, option)
  }
}

/** Opciones de apariencia aplicadas a toda la app y modo claro/oscuro, guardados en el dispositivo. */
export function useAppearance() {
  function setOption(key: AppearanceKey, value: string) {
    appearance.value = { ...appearance.value, [key]: value }
    apply(appearance.value)
    const changed = Object.entries(appearance.value).some(
      ([k, v]) => DEFAULT_APPEARANCE[k as AppearanceKey] !== v,
    )
    write(APPEARANCE_KEY, changed ? JSON.stringify(appearance.value) : null)
  }

  function setMode(value: ColorMode) {
    mode.value = value
    document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!.content = value
    write(MODE_KEY, value === 'light dark' ? null : value)
  }

  return { appearance: readonly(appearance), mode: readonly(mode), setOption, setMode }
}
