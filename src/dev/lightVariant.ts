/**
 * Variante del tema claro aplicada a toda la app, solo en desarrollo, para
 * probarla con datos reales. Se guarda en localStorage y se marca en <html>.
 */
import { ref } from 'vue'

export const LIGHT_VARIANTS = [
  { value: 'actual', label: 'Actual', description: 'Canal P2: verde medio con texto claro.' },
  { value: 'blanco', label: 'Blanco', description: 'Más carga de blanco: casi blanco con velo verde y tarjetas blancas.' },
  { value: 'verde-claro', label: 'Verde claro', description: 'Lima pálido de fondo, superficies más claras y botones verdes.' },
  { value: 'canal', label: 'Canal P3', description: 'El canal parte de la lima (P3); botones P1 con texto P4, el par del oscuro invertido.' },
  { value: 'papel', label: 'Papel', description: 'Propuesta: neutro cálido, tarjetas blancas, verde solo en acciones; el amarillo queda para el oscuro.' },
] as const

export type LightVariant = (typeof LIGHT_VARIANTS)[number]['value']

const KEY = 'light-variant'
const stored = localStorage.getItem(KEY)
const variant = ref<LightVariant>(
  LIGHT_VARIANTS.some((v) => v.value === stored) ? (stored as LightVariant) : 'actual',
)

function apply() {
  if (variant.value === 'actual') delete document.documentElement.dataset.lightVariant
  else document.documentElement.dataset.lightVariant = variant.value
}

export function initLightVariant() {
  apply()
}

export function useLightVariant() {
  function setVariant(value: LightVariant) {
    variant.value = value
    if (value === 'actual') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, value)
    apply()
  }
  return { variant, setVariant }
}
