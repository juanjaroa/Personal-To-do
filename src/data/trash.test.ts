import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import { projectRepository } from './projects'
import { taskRepository } from './tasks'
import { trashRepository } from './trash'

beforeEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()))
})

describe('trashRepository', () => {
  it('lista lo eliminado; las tareas eliminadas con su proyecto van con él', async () => {
    const project = await projectRepository.add({ name: 'Viaje' })
    await taskRepository.add({ title: 'Hotel', projectId: project.id })
    const loose = await taskRepository.add({ title: 'Suelta' })
    await taskRepository.remove(loose.id)
    await projectRepository.remove(project.id, 'delete-tasks')

    const trash = await trashRepository.list()

    expect(trash.projects).toHaveLength(1)
    expect(trash.projects[0]!.tasks.map((t) => t.title)).toEqual(['Hotel'])
    expect(trash.tasks.map((t) => t.title)).toEqual(['Suelta'])
    expect(await trashRepository.count()).toBe(2)
  })

  it('restaurar un proyecto devuelve también sus tareas eliminadas con él', async () => {
    const project = await projectRepository.add({ name: 'Viaje' })
    const task = await taskRepository.add({ title: 'Hotel', projectId: project.id })
    await projectRepository.remove(project.id, 'delete-tasks')

    await trashRepository.restoreProject(project.id)

    expect(await projectRepository.get(project.id)).toBeDefined()
    expect((await taskRepository.get(task.id))?.projectId).toBe(project.id)
    expect(await trashRepository.count()).toBe(0)
  })

  it('una tarea restaurada cuyo proyecto sigue eliminado queda sin proyecto', async () => {
    const project = await projectRepository.add({ name: 'Viaje' })
    const task = await taskRepository.add({ title: 'Hotel', projectId: project.id })
    await taskRepository.remove(task.id)
    await projectRepository.remove(project.id, 'keep-tasks')

    const restored = await trashRepository.restoreTask(task.id)

    expect(restored.deletedAt).toBeNull()
    expect(restored.projectId).toBeNull()
  })

  it('eliminar definitivamente borra la tarea y su historial', async () => {
    const task = await taskRepository.add({ title: 'x' })
    await taskRepository.update(task.id, { status: 'completed' })
    await taskRepository.remove(task.id)

    await trashRepository.deleteTask(task.id)

    expect(await db.tasks.get(task.id)).toBeUndefined()
    expect(await db.completionEvents.count()).toBe(0)
  })

  it('vaciar borra todo lo eliminado y nada más', async () => {
    const kept = await taskRepository.add({ title: 'activa' })
    const gone = await taskRepository.add({ title: 'borrada' })
    await taskRepository.remove(gone.id)
    const project = await projectRepository.add({ name: 'P' })
    await projectRepository.remove(project.id, 'delete-tasks')

    await trashRepository.empty()

    expect(await db.tasks.toArray()).toEqual([await db.tasks.get(kept.id)])
    expect(await db.projects.count()).toBe(0)
  })

  it('borra solo lo que lleva más de 30 días', async () => {
    const old = await taskRepository.add({ title: 'vieja' })
    const recent = await taskRepository.add({ title: 'reciente' })
    await taskRepository.remove(old.id)
    await taskRepository.remove(recent.id)
    const later = new Date(Date.now() + 31 * 24 * 60 * 60 * 1000)
    await db.tasks.update(recent.id, { deletedAt: new Date(later.getTime() - 1000).toISOString() })

    expect(await trashRepository.purgeExpired(later)).toBe(1)
    expect(await db.tasks.get(old.id)).toBeUndefined()
    expect(await db.tasks.get(recent.id)).toBeDefined()
  })
})
