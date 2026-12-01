import { describe, expect, it } from 'vitest'
import { ValidationError } from './entity'
import { createProject, updateProject } from './project'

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
