/** Propuestas de color definidas en src/styles/themes.css. */
export interface ThemeProposal {
  id: string
  name: string
  description: string
}

export const DEFAULT_THEME = 'actual'

export const themeProposals: ThemeProposal[] = [
  {
    id: DEFAULT_THEME,
    name: 'Actual',
    description: 'La paleta verde de ahora, como referencia.',
  },
  {
    id: 'inverso',
    name: 'Inverso',
    description:
      'Fondo #266210 en claro y #063B00 en oscuro, texto #E1E100. #90B800 para botones, bordes y foco.',
  },
  {
    id: 'amarillo',
    name: 'Acento amarillo',
    description:
      'Mismos fondos, texto blanco verdoso derivado de #E1E100. #E1E100 para botones y acentos; #90B800 solo en detalles.',
  },
  {
    id: 'canal',
    name: 'Tonos por canal',
    description:
      'Fondos #266210 y #063B00; superficies, campos, bordes y textos se generan cambiando solo la luminosidad de la paleta.',
  },
]
