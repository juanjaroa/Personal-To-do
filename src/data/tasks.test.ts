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

  it('confirma una tarea de Inbox y deja de aparecer en Inbox', async () => {
    const task = await taskRepository.add({ title: 'x' })
    expect(await taskRepository.inbox()).toHaveLength(1)

    await taskRepository.confirm(task.id)

    expect(await taskRepository.inbox()).toHaveLength(0)
    expect((await taskRepository.get(task.id))?.location).toBe('overview')
  })

  it('Inbox no incluye tareas completadas ni archivadas', async () => {
    const a = await taskRepository.add({ title: 'a' })
    const b = await taskRepository.add({ title: 'b' })
    await taskRepository.add({ title: 'c' })
    await taskRepository.update(a.id, { status: 'completed' })
    await taskRepository.update(b.id, { status: 'archived' })

    expect((await taskRepository.inbox()).map((t) => t.title)).toEqual(['c'])
  })

  it('elimina lógicamente: el registro se conserva pero no se lista', async () => {
    const task = await taskRepository.add({ title: 'x', projectId: 'p1' })
    await taskRepository.remove(task.id)

    expect((await db.tasks.get(task.id))?.deletedAt).not.toBeNull()
    expect(await taskRepository.get(task.id)).toBeUndefined()
    expect(await taskRepository.all()).toHaveLength(0)
    expect(await taskRepository.inbox()).toHaveLength(0)
    expect(await taskRepository.byProject('p1')).toHaveLength(0)
    await expect(taskRepository.update(task.id, { title: 'y' })).rejects.toThrow(EntityNotFoundError)
  })

  it('Overview incluye solo tareas activas confirmadas', async () => {
    const a = await taskRepository.add({ title: 'a', location: 'overview' })
    const b = await taskRepository.add({ title: 'b', location: 'overview' })
    const c = await taskRepository.add({ title: 'c', location: 'overview' })
    await taskRepository.add({ title: 'en inbox' })
    await taskRepository.update(b.id, { status: 'completed' })
    await taskRepository.remove(c.id)
    await taskRepository.update(a.id, { status: 'in_progress' })

    expect((await taskRepository.overview()).map((t) => t.title)).toEqual(['a'])
  })

  it('filtra por estado y por proyecto', async () => {
    const a = await taskRepository.add({ title: 'a', projectId: 'p1' })
    await taskRepository.add({ title: 'b', projectId: 'p2' })
    await taskRepository.update(a.id, { status: 'in_progress' })

    expect((await taskRepository.byStatus('in_progress')).map((t) => t.title)).toEqual(['a'])
    expect((await taskRepository.byProject('p2')).map((t) => t.title)).toEqual(['b'])
  })
})
