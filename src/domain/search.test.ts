import { describe, expect, it } from 'vitest'
import { filterTasks, matchesQuery, normalizeText, sortTasks } from './search'
import { createTask, markDeleted, type NewTaskInput, updateTask } from './index'

const task = (input: NewTaskInput, minute = 0) =>
  createTask(input, new Date(2026, 11, 1, 9, minute))
const titles = (tasks: { title: string }[]) => tasks.map((t) => t.title)

describe('normalizeText', () => {
  it('quita tildes y mayúsculas', () => {
    expect(normalizeText('Reunión CON Ñandú')).toBe('reunion con nandu')
  })
})

describe('matchesQuery', () => {
  const t = task({ title: 'Preparar la Reunión', notes: 'Llevar el informe trimestral' })

  it('no distingue tildes ni mayúsculas', () => {
    expect(matchesQuery(t, 'reunion')).toBe(true)
    expect(matchesQuery(t, 'REUNIÓN')).toBe(true)
  })

  it('busca también en las notas', () => {
    expect(matchesQuery(t, 'informe')).toBe(true)
  })

  it('exige todas las palabras, en cualquier orden y campo', () => {
    expect(matchesQuery(t, 'informe preparar')).toBe(true)
    expect(matchesQuery(t, 'informe anual')).toBe(false)
  })

  it('una búsqueda vacía coincide con todo', () => {
    expect(matchesQuery(t, '   ')).toBe(true)
  })
})

describe('filterTasks', () => {
  const pending = task({ title: 'pendiente', projectId: 'p1' })
  const inProgress = task({ title: 'en curso', status: 'in_progress' })
  const completed = task({ title: 'hecha', status: 'completed', projectId: 'p1' })
  const archived = task({ title: 'archivada', status: 'archived' })
  const deleted = markDeleted(task({ title: 'eliminada' }), new Date())
  const all = [pending, inProgress, completed, archived, deleted]

  it.each([
    ['all', ['pendiente', 'en curso', 'hecha', 'archivada']],
    ['pending', ['pendiente', 'en curso']],
    ['in_progress', ['en curso']],
    ['completed', ['hecha']],
    ['archived', ['archivada']],
  ] as const)('estado %s', (status, expected) => {
    expect(titles(filterTasks(all, { status }))).toEqual(expected)
  })

  it('filtra por proyecto y por tareas sin proyecto', () => {
    expect(titles(filterTasks(all, { projectId: 'p1' }))).toEqual(['pendiente', 'hecha'])
    expect(titles(filterTasks(all, { projectId: null }))).toEqual(['en curso', 'archivada'])
  })

  it('combina texto, estado y proyecto', () => {
    expect(titles(filterTasks(all, { query: 'HECHA', status: 'completed', projectId: 'p1' }))).toEqual([
      'hecha',
    ])
  })

  it('nunca incluye las eliminadas', () => {
    expect(titles(filterTasks(all, { query: 'eliminada' }))).toEqual([])
  })
})

describe('sortTasks', () => {
  const a = task({ title: 'alta sin fecha', priority: 'high' }, 1)
  const b = task({ title: 'baja pronto', priority: 'low', dueDate: '2026-12-10' }, 2)
  const c = task({ title: 'sin nada' }, 3)
  const edited = updateTask(c, { notes: 'x' }, new Date(2026, 11, 5))

  it('por fecha límite, con las sin fecha al final', () => {
    expect(titles(sortTasks([a, b, c], 'due'))).toEqual(['baja pronto', 'alta sin fecha', 'sin nada'])
  })

  it('por prioridad', () => {
    expect(titles(sortTasks([c, b, a], 'priority'))).toEqual(['alta sin fecha', 'baja pronto', 'sin nada'])
  })

  it('por modificación más reciente', () => {
    expect(titles(sortTasks([a, b, edited], 'recent'))).toEqual(['sin nada', 'baja pronto', 'alta sin fecha'])
  })

  it('no modifica la lista original', () => {
    const list = [a, b, c]
    sortTasks(list, 'priority')
    expect(titles(list)).toEqual(['alta sin fecha', 'baja pronto', 'sin nada'])
  })
})
