import { describe, expect, it } from 'vitest'
import { projectColorAttrs, projectColorKey } from './projectColors'

describe('colores de proyecto', () => {
  it('reconoce los colores de la paleta, sin importar mayúsculas', () => {
    expect(projectColorKey('#0090ff')).toBe('azul')
    expect(projectColorKey('#0090FF')).toBe('azul')
    expect(projectColorKey('#123456')).toBeUndefined()
    expect(projectColorKey(null)).toBeUndefined()
  })

  it('un color de la paleta se traduce por nombre a la paleta activa', () => {
    expect(projectColorAttrs('#6e56cf')).toEqual({ 'data-project-color': 'violeta' })
  })

  it('un color desconocido se usa tal cual y sin color no hay atributos', () => {
    expect(projectColorAttrs('#123456')).toEqual({ style: { '--project-color': '#123456' } })
    expect(projectColorAttrs(null)).toEqual({})
  })
})
