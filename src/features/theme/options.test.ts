import { describe, expect, it } from 'vitest'
import { appearanceAttributes, DEFAULT_APPEARANCE, parseAppearance } from './options'

describe('opciones de apariencia', () => {
  it('sin nada guardado usa las opciones por defecto', () => {
    expect(parseAppearance(null)).toEqual(DEFAULT_APPEARANCE)
  })

  it('conserva las opciones válidas e ignora las desconocidas o corruptas', () => {
    expect(parseAppearance('{"overdue":"vinotinto","priority":"rara"}')).toEqual({
      ...DEFAULT_APPEARANCE,
      overdue: 'vinotinto',
    })
    expect(parseAppearance('no es json')).toEqual(DEFAULT_APPEARANCE)
  })

  it('traduce las opciones a atributos data-*', () => {
    expect(appearanceAttributes({ overdue: 'rojo', projectStyle: 'franja' })).toEqual({
      'data-overdue': 'rojo',
      'data-project-style': 'franja',
    })
  })
})
