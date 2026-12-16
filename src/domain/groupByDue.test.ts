import { describe, expect, it } from 'vitest'
import { createTask, groupByDue, type NewTaskInput } from './task'

const TODAY = '2026-12-15'
const task = (input: NewTaskInput, minute = 0) =>
  createTask(input, new Date(2026, 11, 1, 9, minute))
const titles = (tasks: { title: string }[]) => tasks.map((t) => t.title)

describe('groupByDue', () => {
  it('reparte por fecha límite', () => {
    const groups = groupByDue(
      [
        task({ title: 'ayer', dueDate: '2026-12-14' }),
        task({ title: 'hoy', dueDate: TODAY }),
        task({ title: 'mañana', dueDate: '2026-12-16' }),
        task({ title: 'sin fecha' }),
      ],
      TODAY,
    )
    expect(titles(groups.overdue)).toEqual(['ayer'])
    expect(titles(groups.today)).toEqual(['hoy'])
    expect(titles(groups.upcoming)).toEqual(['mañana'])
    expect(titles(groups.undated)).toEqual(['sin fecha'])
  })

  it('ordena por fecha, prioridad y creación más reciente', () => {
    const { upcoming } = groupByDue(
      [
        task({ title: 'lejana', dueDate: '2026-12-20', priority: 'critical' }),
        task({ title: 'antigua', dueDate: '2026-12-17' }, 1),
        task({ title: 'reciente', dueDate: '2026-12-17' }, 2),
        task({ title: 'alta', dueDate: '2026-12-17', priority: 'high' }),
      ],
      TODAY,
    )
    expect(titles(upcoming)).toEqual(['alta', 'reciente', 'antigua', 'lejana'])
  })

  it('omite las tareas hechas y archivadas', () => {
    const groups = groupByDue(
      [task({ title: 'a', status: 'completed' }), task({ title: 'b', status: 'archived' })],
      TODAY,
    )
    expect(Object.values(groups).flat()).toEqual([])
  })
})
