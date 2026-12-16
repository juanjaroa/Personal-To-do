import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import { EntityNotFoundError } from './errors'
import { taskRepository } from './tasks'

beforeEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()))
})

describe('taskRepository', () => {
  it('crea y persiste una tarea con valores predeterminados', async () => {
    const task = await taskRepository.add({ title: 'Comprar pan' })

    expect(await db.tasks.get(task.id)).toEqual(task)
    expect(task).toMatchObject({ location: 'inbox', status: 'pending', priority: 'none' })
  })

  it('actualiza una tarea e incrementa su versión', async () => {
    const task = await taskRepository.add({ title: 'x' })
    const updated = await taskRepository.update(task.id, { priority: 'high' })

    expect(updated).toMatchObject({ priority: 'high', version: 2 })
    expect(await taskRepository.get(task.id)).toEqual(updated)
  })

  it('registra un evento por cada finalización, incluso tras reabrir', async () => {
    const task = await taskRepository.add({ title: 'x' })
    await taskRepository.update(task.id, { status: 'completed' })
    await taskRepository.update(task.id, { title: 'editada' })
    await taskRepository.update(task.id, { status: 'pending' })
    await taskRepository.update(task.id, { status: 'completed' })

    const events = await db.completionEvents.where('taskId').equals(task.id).toArray()
    expect(events).toHaveLength(2)
  })

  it('no guarda nada si la validación falla', async () => {
    const task = await taskRepository.add({ title: 'x' })
    await expect(taskRepository.update(task.id, { title: '' })).rejects.toThrow()
    expect((await taskRepository.get(task.id))?.version).toBe(1)
  })

  it('lista todas las tareas activas, también las que estaban en Inbox', async () => {
    await taskRepository.add({ title: 'en inbox', location: 'inbox' })
    const b = await taskRepository.add({ title: 'b', location: 'overview' })
    const c = await taskRepository.add({ title: 'c' })
    const d = await taskRepository.add({ title: 'd' })
    await taskRepository.update(b.id, { status: 'in_progress' })
    await taskRepository.update(c.id, { status: 'completed' })
    await taskRepository.update(d.id, { status: 'archived' })

    expect((await taskRepository.active()).map((t) => t.title).sort()).toEqual(['b', 'en inbox'])
  })

  it('recupera una tarea eliminada', async () => {
    const task = await taskRepository.add({ title: 'x' })
    await taskRepository.remove(task.id)
    await taskRepository.restore(task.id)

    expect(await taskRepository.get(task.id)).toMatchObject({ title: 'x', deletedAt: null })
  })

  it('deshacer una finalización recupera el estado y borra solo su evento', async () => {
    const task = await taskRepository.add({ title: 'x', status: 'in_progress' })
    await taskRepository.update(task.id, { status: 'completed' })
    await taskRepository.update(task.id, { status: 'in_progress' })
    await taskRepository.update(task.id, { status: 'completed' })
    await taskRepository.undoStatus(task.id, 'in_progress')

    expect((await taskRepository.get(task.id))?.status).toBe('in_progress')
    expect(await db.completionEvents.count()).toBe(1)
  })

  it('deshacer el archivado de una tarea hecha no cuenta otra finalización', async () => {
    const task = await taskRepository.add({ title: 'x' })
    await taskRepository.update(task.id, { status: 'completed' })
    await taskRepository.update(task.id, { status: 'archived' })
    await taskRepository.undoStatus(task.id, 'completed')

    expect((await taskRepository.get(task.id))?.status).toBe('completed')
    expect(await db.completionEvents.count()).toBe(1)
  })

  it('lista las hechas por su última finalización, no por la última edición', async () => {
    const a = await taskRepository.add({ title: 'a' })
    const b = await taskRepository.add({ title: 'b' })
    for (const t of [a, b]) await taskRepository.update(t.id, { status: 'completed' })
    const [eventA] = await db.completionEvents.where('taskId').equals(a.id).toArray()
    await db.completionEvents.update(eventA!.id, { completedAt: '2026-01-01T10:00:00.000Z' })
    await taskRepository.update(a.id, { notes: 'editada después' })

    const completed = await taskRepository.completed()
    expect(completed.map((c) => c.task.title)).toEqual(['b', 'a'])
    expect(completed[1]?.completedAt).toBe('2026-01-01T10:00:00.000Z')
  })

  it('elimina lógicamente: el registro se conserva pero no se lista', async () => {
    const task = await taskRepository.add({ title: 'x', projectId: 'p1' })
    await taskRepository.remove(task.id)

    expect((await db.tasks.get(task.id))?.deletedAt).not.toBeNull()
    expect(await taskRepository.get(task.id)).toBeUndefined()
    expect(await taskRepository.all()).toHaveLength(0)
    expect(await taskRepository.active()).toHaveLength(0)
    expect(await taskRepository.byProject('p1')).toHaveLength(0)
    await expect(taskRepository.update(task.id, { title: 'y' })).rejects.toThrow(EntityNotFoundError)
  })

  it('filtra por estado y por proyecto', async () => {
    const a = await taskRepository.add({ title: 'a', projectId: 'p1' })
    await taskRepository.add({ title: 'b', projectId: 'p2' })
    await taskRepository.update(a.id, { status: 'in_progress' })

    expect((await taskRepository.byStatus('in_progress')).map((t) => t.title)).toEqual(['a'])
    expect((await taskRepository.byProject('p2')).map((t) => t.title)).toEqual(['b'])
  })
})
