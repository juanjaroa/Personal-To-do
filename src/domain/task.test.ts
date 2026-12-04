import { describe, expect, it } from 'vitest'
import { ValidationError } from './entity'
import {
  compareDueDate,
  comparePriority,
  completionEventFor,
  confirmTask,
  createTask,
  initialLocation,
  isActive,
  isOverdue,
  updateTask,
} from './task'

const T0 = new Date('2026-12-01T10:00:00.000Z')
const T1 = new Date('2026-12-01T11:00:00.000Z')

describe('createTask', () => {
  it('aplica los valores predeterminados de Quick Add', () => {
    const task = createTask({ title: 'Comprar pan' }, T0)

    expect(task).toMatchObject({
      title: 'Comprar pan',
      notes: '',
      status: 'pending',
      priority: 'none',
      dueDate: null,
      projectId: null,
      location: 'inbox',
      createdAt: T0.toISOString(),
      updatedAt: T0.toISOString(),
      deletedAt: null,
      version: 1,
    })
    expect(task.id).toMatch(/^[0-9a-f-]{36}$/)
  })

  it('permite indicar prioridad, fecha y proyecto al capturar', () => {
    const task = createTask(
      { title: 'Informe', priority: 'high', dueDate: '2026-12-24', projectId: 'p1' },
      T0,
    )
    expect(task).toMatchObject({ priority: 'high', dueDate: '2026-12-24', projectId: 'p1' })
  })

  it('permite crear la tarea ya en curso', () => {
    expect(createTask({ title: 'x', status: 'in_progress' }, T0).status).toBe('in_progress')
  })

  it('recorta el título y rechaza títulos vacíos', () => {
    expect(createTask({ title: '  Hola  ' }, T0).title).toBe('Hola')
    expect(() => createTask({ title: '   ' }, T0)).toThrow(ValidationError)
  })

  it('rechaza fechas inválidas', () => {
    expect(() => createTask({ title: 'x', dueDate: '2026-02-30' }, T0)).toThrow(ValidationError)
    expect(() => createTask({ title: 'x', dueDate: '24/12/2026' }, T0)).toThrow(ValidationError)
  })

  it('genera ids únicos', () => {
    expect(createTask({ title: 'a' }, T0).id).not.toBe(createTask({ title: 'b' }, T0).id)
  })
})

describe('initialLocation', () => {
  it('envía a Inbox las tareas con únicamente título', () => {
    expect(initialLocation({ title: 'x' })).toBe('inbox')
    expect(
      initialLocation({ title: 'x', status: 'pending', priority: 'none', dueDate: null, projectId: null }),
    ).toBe('inbox')
  })

  it.each([
    ['estado', { status: 'in_progress' as const }],
    ['prioridad', { priority: 'low' as const }],
    ['fecha', { dueDate: '2026-12-24' }],
    ['proyecto', { projectId: 'p1' }],
    ['notas', { notes: 'detalle' }],
  ])('envía a la vista general si se indica %s', (_, extra) => {
    expect(initialLocation({ title: 'x', ...extra })).toBe('overview')
    expect(createTask({ title: 'x', ...extra }, T0).location).toBe('overview')
  })

  it('respeta una ubicación explícita', () => {
    expect(initialLocation({ title: 'x', priority: 'high', location: 'inbox' })).toBe('inbox')
  })
})

describe('updateTask', () => {
  it('aplica cambios, actualiza updatedAt e incrementa version sin mutar el original', () => {
    const task = createTask({ title: 'Original' }, T0)
    const updated = updateTask(task, { priority: 'critical', title: ' Nuevo ' }, T1)

    expect(updated).toMatchObject({
      title: 'Nuevo',
      priority: 'critical',
      createdAt: T0.toISOString(),
      updatedAt: T1.toISOString(),
      version: 2,
    })
    expect(task.title).toBe('Original')
  })

  it('permite cambiar libremente entre estados, incluidos retrocesos', () => {
    let task = createTask({ title: 'x' }, T0)
    for (const status of ['completed', 'pending', 'archived', 'in_progress'] as const) {
      task = updateTask(task, { status }, T1)
      expect(task.status).toBe(status)
    }
  })

  it('permite quitar la fecha y el proyecto', () => {
    const task = createTask({ title: 'x', dueDate: '2026-12-24', projectId: 'p1' }, T0)
    expect(updateTask(task, { dueDate: null, projectId: null }, T1)).toMatchObject({
      dueDate: null,
      projectId: null,
    })
  })

  it('valida título y fecha', () => {
    const task = createTask({ title: 'x' }, T0)
    expect(() => updateTask(task, { title: '' }, T1)).toThrow(ValidationError)
    expect(() => updateTask(task, { dueDate: '2026-13-01' }, T1)).toThrow(ValidationError)
  })
})

describe('confirmTask', () => {
  it('mueve la tarea de Inbox a la vista general sin cambiar su estado', () => {
    const task = createTask({ title: 'x' }, T0)
    const confirmed = confirmTask(task, T1)
    expect(confirmed).toMatchObject({ location: 'overview', status: 'pending', version: 2 })
  })

  it('no modifica una tarea que ya está en la vista general', () => {
    const task = createTask({ title: 'x', location: 'overview' }, T0)
    expect(confirmTask(task, T1)).toBe(task)
  })
})

describe('completionEventFor', () => {
  it('genera un evento al completar', () => {
    const task = createTask({ title: 'x' }, T0)
    const completed = updateTask(task, { status: 'completed' }, T1)

    expect(completionEventFor(task, completed, T1)).toMatchObject({
      taskId: task.id,
      completedAt: T1.toISOString(),
    })
  })

  it('genera un nuevo evento al completar de nuevo tras reabrir', () => {
    const task = createTask({ title: 'x' }, T0)
    const completed = updateTask(task, { status: 'completed' }, T1)
    const reopened = updateTask(completed, { status: 'pending' }, T1)
    const completedAgain = updateTask(reopened, { status: 'completed' }, T1)

    expect(completionEventFor(task, completed, T1)).not.toBeNull()
    expect(completionEventFor(reopened, completedAgain, T1)).not.toBeNull()
  })

  it('no genera evento si no hay transición a completada', () => {
    const task = createTask({ title: 'x' }, T0)
    const completed = updateTask(task, { status: 'completed' }, T1)
    const edited = updateTask(completed, { title: 'y' }, T1)

    expect(completionEventFor(task, updateTask(task, { status: 'in_progress' }, T1), T1)).toBeNull()
    expect(completionEventFor(completed, edited, T1)).toBeNull()
  })
})

describe('isActive / isOverdue', () => {
  const base = createTask({ title: 'x', dueDate: '2026-11-30' }, T0)

  it('solo pending e in_progress son activas', () => {
    expect(isActive(base)).toBe(true)
    expect(isActive(updateTask(base, { status: 'in_progress' }, T1))).toBe(true)
    expect(isActive(updateTask(base, { status: 'completed' }, T1))).toBe(false)
    expect(isActive(updateTask(base, { status: 'archived' }, T1))).toBe(false)
    expect(isActive({ ...base, deletedAt: T1.toISOString() })).toBe(false)
  })

  it('una tarea activa con fecha anterior a hoy está vencida', () => {
    expect(isOverdue(base, '2026-12-01')).toBe(true)
    expect(isOverdue(base, '2026-11-30')).toBe(false)
    expect(isOverdue(updateTask(base, { status: 'completed' }, T1), '2026-12-01')).toBe(false)
    expect(isOverdue(updateTask(base, { dueDate: null }, T1), '2026-12-01')).toBe(false)
  })
})

describe('ordenamiento', () => {
  it('ordena por prioridad de mayor a menor', () => {
    const tasks = (['none', 'critical', 'low', 'high', 'medium'] as const).map((priority) =>
      createTask({ title: priority, priority }, T0),
    )
    expect(tasks.sort(comparePriority).map((t) => t.priority)).toEqual([
      'critical',
      'high',
      'medium',
      'low',
      'none',
    ])
  })

  it('ordena por fecha ascendente con las tareas sin fecha al final', () => {
    const tasks = [null, '2026-12-24', '2026-12-02'].map((dueDate) =>
      createTask({ title: 'x', dueDate }, T0),
    )
    expect(tasks.sort(compareDueDate).map((t) => t.dueDate)).toEqual([
      '2026-12-02',
      '2026-12-24',
      null,
    ])
  })
})
