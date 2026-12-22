/** Opciones de apariencia en exploración; sus estilos están en src/styles/options.css. */
export interface AppearanceOption {
  id: string
  name: string
  description: string
}

export interface AppearanceGroup {
  key: AppearanceKey
  /** Atributo data-* que aplica la opción en <html> o en una vista previa. */
  attribute: string
  title: string
  options: AppearanceOption[]
}

export type AppearanceKey = 'overdue' | 'priority' | 'projectPalette' | 'projectStyle'
export type Appearance = Record<AppearanceKey, string>

export const appearanceGroups: AppearanceGroup[] = [
  {
    key: 'overdue',
    attribute: 'data-overdue',
    title: 'Vencidas',
    options: [
      { id: 'texto', name: 'Texto', description: 'Como ahora: texto en rojo claro, que se lee como salmón.' },
      { id: 'rojo', name: 'Rojo', description: 'Etiqueta roja con texto claro.' },
      { id: 'vinotinto', name: 'Vinotinto', description: 'Etiqueta vinotinto con texto claro.' },
    ],
  },
  {
    key: 'priority',
    attribute: 'data-priority',
    title: 'Prioridades',
    options: [
      { id: 'texto', name: 'Texto', description: 'Como ahora: texto de color, la baja sin color.' },
      { id: 'intensas', name: 'Intensas', description: 'Texto más saturado; la baja en azul.' },
      { id: 'etiquetas', name: 'Etiquetas', description: 'Píldoras de color: crítica roja, alta naranja, media amarilla.' },
    ],
  },
  {
    key: 'projectPalette',
    attribute: 'data-project-palette',
    title: 'Paleta de proyectos',
    options: [
      { id: 'actual', name: 'Actual', description: 'Los 8 colores de ahora.' },
      { id: 'vivos', name: 'Vivos', description: 'Más luminosos para fondos oscuros; el verde pasa a menta.' },
      { id: 'pastel', name: 'Pastel', description: 'Tonos suaves y claros.' },
    ],
  },
  {
    key: 'projectStyle',
    attribute: 'data-project-style',
    title: 'Protagonismo del proyecto',
    options: [
      { id: 'punto', name: 'Punto', description: 'Como ahora: un punto de color junto al nombre.' },
      { id: 'etiqueta', name: 'Etiqueta', description: 'Nombre en una píldora teñida; tarjetas con fondo teñido y franja.' },
      { id: 'franja', name: 'Franja', description: 'Franja de color al inicio de cada tarea, etiqueta y tarjetas teñidas.' },
    ],
  },
]

export const DEFAULT_APPEARANCE: Appearance = {
  overdue: 'texto',
  priority: 'texto',
  projectPalette: 'actual',
  projectStyle: 'punto',
}

/** Atributos data-* de una combinación de opciones, para <html> o una vista previa. */
export function appearanceAttributes(appearance: Partial<Appearance>): Record<string, string> {
  const attrs: Record<string, string> = {}
  for (const group of appearanceGroups) {
    const value = appearance[group.key]
    if (value) attrs[group.attribute] = value
  }
  return attrs
}

/** Lee la apariencia guardada, ignorando valores desconocidos. */
export function parseAppearance(raw: string | null): Appearance {
  const result = { ...DEFAULT_APPEARANCE }
  try {
    const stored = JSON.parse(raw ?? '{}') as Partial<Appearance>
    for (const group of appearanceGroups) {
      const value = stored?.[group.key]
      if (group.options.some((o) => o.id === value)) result[group.key] = value!
    }
  } catch {
    // Valor corrupto: se usan las opciones por defecto.
  }
  return result
}
