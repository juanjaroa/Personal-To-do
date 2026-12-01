import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import { projectRepository } from './projects'
import { taskRepository } from './tasks'

beforeEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()))
})

describe('projectRepository', () => {
  it('crea, actualiza y lista proyectos ordenados por nombre', async () => {
    const b = await projectRepository.add({ name: 'Trabajo' })
    await projectRepository.add({ name: 'Casa' })
    await projectRepository.update(b.id, { color: '#ff0000' })

    const projects = await projectRepository.all()
    expect(projects.map((p) => p.name)).toEqual(['Casa', 'Trabajo'])
    expect(projects[1]).toMatchObject({ color: '#ff0000', version: 2 })
  })

  it('al eliminar conservando tareas, las deja sin proyecto', async () => {
    const project = await projectRepository.add({ name: 'Casa' })
    const task = await taskRepository.add({ title: 'x', projectId: project.id })

    await projectRepository.remove(project.id, 'keep-tasks')

    expect(await projectRepository.all()).toHaveLength(0)
    expect(await taskRepository.get(task.id)).toMatchObject({ projectId: null, version: 2 })
  })

  it('al eliminar con sus tareas, las elimina lógicamente', async () => {
    const project = await projectRepository.add({ name: 'Casa' })
    await taskRepository.add({ title: 'a', projectId: project.id })
    await taskRepository.add({ title: 'b', projectId: project.id })
    const other = await taskRepository.add({ title: 'otra' })

    await projectRepository.remove(project.id, 'delete-tasks')

    expect((await taskRepository.all()).map((t) => t.id)).toEqual([other.id])
    expect(await db.tasks.count()).toBe(3)
  })
})
