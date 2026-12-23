import { describe, expect, it } from 'vitest'
import { ValidationError } from './entity'
import { createProject, normalizeProject, type Project, updateProject } from './project'

const T0 = new Date('2026-12-01T10:00:00.000Z')
const T1 = new Date('2026-12-01T11:00:00.000Z')

describe('createProject', () => {
  it('crea un proyecto con valores predeterminados', () => {
    expect(createProject({ name: ' Casa ' }, T0)).toMatchObject({
      name: 'Casa',
      description: '',
      color: null,
      version: 1,
      deletedAt: null,
    })
  })

  it('normaliza el color y rechaza valores inválidos', () => {
    expect(createProject({ name: 'x', color: '#FF8800' }, T0).color).toBe('#ff8800')
    expect(() => createProject({ name: 'x', color: 'red' }, T0)).toThrow(ValidationError)
  })

  it('acepta un icono de la lista y rechaza los demás', () => {
    expect(createProject({ name: 'x' }, T0).icon).toBeNull()
    expect(createProject({ name: 'x', icon: 'viajes' }, T0).icon).toBe('viajes')
    expect(() => createProject({ name: 'x', icon: 'cohete' as never }, T0)).toThrow(ValidationError)
    const project = createProject({ name: 'x' }, T0)
    expect(updateProject(project, { icon: 'musica' }, T1).icon).toBe('musica')
  })

  it('completa sin icono los proyectos guardados antes de que existiera', () => {
    const { icon: _icon, ...legacy } = createProject({ name: 'Antiguo' }, T0)
    expect(normalizeProject(legacy as Project).icon).toBeNull()
  })

  it('exige un nombre', () => {
    expect(() => createProject({ name: '  ' }, T0)).toThrow(ValidationError)
  })
})

describe('updateProject', () => {
  it('aplica cambios e incrementa la versión', () => {
    const project = createProject({ name: 'Casa', color: '#112233' }, T0)
    const updated = updateProject(project, { name: 'Hogar', color: null }, T1)

    expect(updated).toMatchObject({
      name: 'Hogar',
      color: null,
      updatedAt: T1.toISOString(),
      version: 2,
    })
  })
})
