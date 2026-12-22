import { describe, expect, it } from 'vitest'
import { DEFAULT_PROJECT_ICON, PROJECT_ICONS } from '@/domain'
import { PROJECT_ICON_OPTIONS, projectIconFor } from './projectIcons'

describe('iconos de proyecto', () => {
  it('cada icono del dominio tiene dibujo y un nombre distinto', () => {
    expect(PROJECT_ICON_OPTIONS.map((o) => o.key)).toEqual([...PROJECT_ICONS])
    expect(new Set(PROJECT_ICON_OPTIONS.map((o) => o.name)).size).toBe(PROJECT_ICONS.length)
    expect(new Set(PROJECT_ICON_OPTIONS.map((o) => o.component)).size).toBe(PROJECT_ICONS.length)
  })

  it('sin icono se usa el de por defecto', () => {
    expect(projectIconFor(null)).toBe(projectIconFor(DEFAULT_PROJECT_ICON))
    expect(projectIconFor('viajes').name).toBe('Viajes')
  })
})
