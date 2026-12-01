import { describe, expect, it } from 'vitest'
import { isSectionActive, navItems } from './navigation'

const projects = navItems.find((item) => item.name === 'projects')!

describe('isSectionActive', () => {
  it('marca la sección en su ruta y en sus subrutas', () => {
    expect(isSectionActive(projects, '/projects')).toBe(true)
    expect(isSectionActive(projects, '/projects/abc')).toBe(true)
  })

  it('no confunde secciones con prefijos parecidos', () => {
    expect(isSectionActive(projects, '/projectsx')).toBe(false)
    expect(isSectionActive(projects, '/overview')).toBe(false)
  })
})
