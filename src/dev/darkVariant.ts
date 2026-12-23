/**
 * Variante del tema oscuro aplicada a toda la app, solo en desarrollo, para
 * probarla con datos reales. Se guarda en localStorage y se marca en <html>.
 */
import { ref } from 'vue'

export const DARK_VARIANTS = [
  { value: 'actual', label: 'Actual', description: 'Canal P1: verde de marca de fondo, todo derivado por luminosidad.' },
  { value: 'grafito', label: 'Grafito', description: 'Casi negro neutro y frío, tarjetas más claras, títulos lima y acento amarillo.' },
  { value: 'noche', label: 'Noche', description: 'El reflejo de «papel»: neutro cálido, títulos y acciones en lima, sin amarillo.' },
  { value: 'bosque', label: 'Bosque', description: 'El mismo canal P1, más profundo y con menos croma.' },
  { value: 'relieve', label: 'Relieve', description: 'Propuesta: fondo más oscuro y tarjetas en el verde P1; títulos en amarillo suave.' },
] as const

export type DarkVariant = (typeof DARK_VARIANTS)[number]['value']

const KEY = 'dark-variant'
const stored = localStorage.getItem(KEY)
const variant = ref<DarkVariant>(
  DARK_VARIANTS.some((v) => v.value === stored) ? (stored as DarkVariant) : 'actual',
)

function apply() {
  if (variant.value === 'actual') delete document.documentElement.dataset.darkVariant
  else document.documentElement.dataset.darkVariant = variant.value
}

export function initDarkVariant() {
  apply()
}

export function useDarkVariant() {
  function setVariant(value: DarkVariant) {
    variant.value = value
    if (value === 'actual') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, value)
    apply()
  }
  return { variant, setVariant }
}
