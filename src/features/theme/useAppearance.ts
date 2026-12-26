import { computed, readonly, ref } from 'vue'

/** Modo de color: el del sistema o uno forzado. Lo lee también index.html. */
export type ColorMode = 'light dark' | 'light' | 'dark'
/**
 * Densidad (spec §10.1). Individual por dispositivo: no se sincroniza (ver
 * docs/direccion.md). También la aplica index.html antes del primer render.
 */
export type Density = 'comfortable' | 'compact'

const MODE_KEY = 'color-scheme'
const DENSITY_KEY = 'density'

function readMode(): ColorMode {
  try {
    return (localStorage.getItem(MODE_KEY) as ColorMode | null) ?? 'light dark'
  } catch {
    return 'light dark'
  }
}

const mode = ref<ColorMode>(readMode())

const systemDarkQuery = matchMedia('(prefers-color-scheme: dark)')
const systemDark = ref(systemDarkQuery.matches)
systemDarkQuery.addEventListener('change', (event) => {
  systemDark.value = event.matches
})

/** Si se ve el tema oscuro, elegido a mano o por el sistema. */
const isDark = computed(
  () => mode.value === 'dark' || (mode.value === 'light dark' && systemDark.value),
)

function readDensity(): Density {
  try {
    return localStorage.getItem(DENSITY_KEY) === 'compact' ? 'compact' : 'comfortable'
  } catch {
    return 'comfortable'
  }
}

const density = ref<Density>(readDensity())

/** Modo claro/oscuro y densidad de la app, guardados en el dispositivo. */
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

  function setDensity(value: Density) {
    density.value = value
    if (value === 'compact') document.documentElement.dataset.density = value
    else delete document.documentElement.dataset.density
    try {
      if (value === 'comfortable') localStorage.removeItem(DENSITY_KEY)
      else localStorage.setItem(DENSITY_KEY, value)
    } catch {
      // Sin almacenamiento disponible: el cambio dura hasta recargar.
    }
  }

  return { mode: readonly(mode), isDark, setMode, density: readonly(density), setDensity }
}
