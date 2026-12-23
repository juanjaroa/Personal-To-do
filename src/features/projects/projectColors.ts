/**
 * Colores predefinidos para proyectos, como en la referencia color-icons.png
 * (su círculo negro es «Sin color»); el nombre acompaña siempre al color.
 * Los proyectos guardan `value`, el color original. El que se ve es el de la
 * paleta definida en src/styles/tokens.css (`--project-<key>`), así que
 * cambiar de paleta no modifica los datos guardados.
 */
export const PROJECT_COLORS = [
  { key: 'rojo', value: '#e5484d', name: 'Rojo' },
  { key: 'naranja', value: '#f76b15', name: 'Naranja' },
  { key: 'ambar', value: '#e2a336', name: 'Ámbar' },
  { key: 'verde', value: '#30a46c', name: 'Verde' },
  { key: 'azul', value: '#0090ff', name: 'Azul' },
  { key: 'violeta', value: '#6e56cf', name: 'Violeta' },
  { key: 'rosa', value: '#d6409f', name: 'Rosa' },
] as const

export type ProjectColorKey = (typeof PROJECT_COLORS)[number]['key']

export function projectColorKey(value: string | null | undefined): ProjectColorKey | undefined {
  const normalized = value?.toLowerCase()
  return PROJECT_COLORS.find((c) => c.value === normalized)?.key
}

/**
 * Atributos para un elemento que muestra el color de un proyecto: define
 * `--project-color` para él y sus descendientes. Un color de la paleta se
 * traduce a la paleta activa; uno desconocido se usa tal cual (también el
 * turquesa de versiones anteriores, que ya no está en la paleta).
 */
export function projectColorAttrs(
  value: string | null | undefined,
): Record<string, string | Record<string, string>> {
  if (!value) return {}
  const key = projectColorKey(value)
  return key ? { 'data-project-color': key } : { style: { '--project-color': value } }
}
