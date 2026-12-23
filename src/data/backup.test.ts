import { beforeEach, describe, expect, it } from 'vitest'
import { backupRepository } from './backup'
import { db } from './db'
import { projectRepository } from './projects'
import { taskRepository } from './tasks'

beforeEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()))
})

describe('backupRepository', () => {
  it('exporta todo, también lo eliminado y los eventos de finalización', async () => {
    const project = await projectRepository.add({ name: 'Casa' })
    const task = await taskRepository.add({ title: 'x', projectId: project.id })
    await taskRepository.update(task.id, { status: 'completed' })
    const gone = await taskRepository.add({ title: 'borrada' })
    await taskRepository.remove(gone.id)

    const backup = await backupRepository.export()

    expect(backup.tasks).toHaveLength(2)
    expect(backup.tasks.find((t) => t.id === gone.id)?.deletedAt).not.toBeNull()
    expect(backup.projects).toHaveLength(1)
    expect(backup.completionEvents).toHaveLength(1)
  })

  it('restaura una copia en un dispositivo vacío', async () => {
    await taskRepository.add({ title: 'x' })
    const backup = await backupRepository.export()
    await Promise.all(db.tables.map((table) => table.clear()))

    const result = await backupRepository.import(backup)

    expect(result.tasks).toEqual({ added: 1, updated: 0 })
    expect(await db.tasks.toArray()).toEqual(backup.tasks)
  })

  it('combina: conserva lo más reciente y no borra nada', async () => {
    const kept = await taskRepository.add({ title: 'original' })
    const older = await taskRepository.add({ title: 'antes' })
    const backup = await backupRepository.export()

    await taskRepository.update(kept.id, { title: 'editada después' })
    const local = await taskRepository.add({ title: 'solo en el dispositivo' })
    const newer = { ...backup.tasks.find((t) => t.id === older.id)!, title: 'nueva', version: 5 }

    const result = await backupRepository.import({ ...backup, tasks: [...backup.tasks.filter((t) => t.id !== older.id), newer] })

    expect(result.tasks).toEqual({ added: 0, updated: 1 })
    expect((await db.tasks.get(kept.id))?.title).toBe('editada después')
    expect((await db.tasks.get(older.id))?.title).toBe('nueva')
    expect(await db.tasks.get(local.id)).toBeDefined()
  })

  it('importar dos veces la misma copia no duplica nada', async () => {
    const task = await taskRepository.add({ title: 'x' })
    await taskRepository.update(task.id, { status: 'completed' })
    const backup = await backupRepository.export()

    await backupRepository.import(backup)
    const again = await backupRepository.import(backup)

    expect(again.tasks).toEqual({ added: 0, updated: 0 })
    expect(await db.completionEvents.count()).toBe(1)
  })
})
